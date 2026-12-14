// Read-only, standalone listing probes. History counts attempts, never article or source scores.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { collectionEnabled, config } from "@aihot/backend/config";
import type { SourceRow } from "@aihot/backend/sources/types";
import { stableJson } from "@aihot/contracts/sync";
import { beijingDate } from "@aihot/contracts/time";

type Source = Omit<SourceRow, "uses" | "fail_count" | "cursor">;
const directory = join(config.dataDir, "source-audits");
const version = (s: Source) => createHash("sha256").update(stableJson([s.kind, s.config])).digest("hex").slice(0, 16);

export function auditTargets(sources: Source[], ids: string[]) {
  const eligible = sources.filter(({ enabled, kind, config: c }) => {
    if (!enabled && !(ids.length && kind === "web_list")) return false;
    if (!["rss", "web_list", "json_list"].includes(kind)) return false;
    const url = URL.parse(kind === "rss" ? c.feedUrl : c.url);
    return url && (url.protocol === "https:" || config.allowPrivateNetworkFetch && url.origin.startsWith("http://127.0.0.1:"))
      && url.hostname !== "r.jina.ai" && !url.username && !url.password
      && String(c.method ?? "GET").toUpperCase() === "GET" && !c.bodyJson && !c.headers;
  });
  for (const id of ids) assert.ok(eligible.some(s => s.id === id), id + " 不在可试抓的直连 GET 列表范围内");
  const targets = ids.length ? eligible.filter(s => ids.includes(s.id)) : eligible;
  assert.ok(targets.length, "没有符合条件的列表信源");
  return targets;
}

// No stored dates or titles: we want to know what today's source and rules can still recover.
async function probe(source: SourceRow) {
  const { assertSupportedConfig, UnsupportedConfig } = await import("@aihot/backend/sources/config-keys");
  const { HttpStatusError } = await import("@aihot/backend/lib/http-fetch");
  const { UnavailablePageError } = await import("@aihot/backend/lib/page-content");
  const { FetchError } = await import("@aihot/backend/sources/types");
  const { fetchRss } = await import("@aihot/backend/sources/rss");
  const { fetchWebList } = await import("@aihot/backend/sources/web-list");
  const { fetchJsonList } = await import("@aihot/backend/sources/json-list");
  const { admitListing, filterPublicationWindow } = await import("@aihot/backend/sources/filters");
  const { listingEntries, enrichDetails } = await import("@aihot/backend/sources/collect");
  try {
    assertSupportedConfig(source.kind, source.config);
    const raw = source.kind === "rss" ? (await fetchRss(source, { force: true })).candidates
      : source.kind === "web_list" ? await fetchWebList(source) : await fetchJsonList(source);
    const matched = admitListing(raw, source).length;
    const items = await listingEntries(source, raw);
    const after = source.config.publishedAfter;
    const reads = await enrichDetails(items, source, new Map(), {
      budget: Number(source.config.detail?.maxFetches ?? 0), datedOut: {}, retries: {},
      admits: c => filterPublicationWindow([c], after).length > 0,
    });
    const kept = filterPublicationWindow(items, after);
    const undated = items.filter(item => !item.publishedAt).length;
    const newest = kept.flatMap(item => item.publishedAt ? [item.publishedAt.toISOString()] : []).sort().at(-1) ?? null;
    return {
      error: null, parsed: raw.length, matched, duplicates: matched - items.length, undated,
      outsideWindow: items.length - kept.length - undated, kept: kept.length, newest,
      detailAttempts: reads.attempts, detailFailures: reads.failures.length, detailRefused: reads.refused.length,
      pending: reads.pending,
    };
  } catch (error) {
    // Responses can contain personal data or credentials. Persist only the category and HTTP code.
    if (error instanceof HttpStatusError) return { error: "http", httpStatus: error.status };
    if (error instanceof UnavailablePageError) return { error: "unavailable" };
    if (error instanceof UnsupportedConfig) return { error: "config" };
    if (error instanceof FetchError || error instanceof SyntaxError) return { error: "parse" };
    if (error instanceof Error && /fetch failed|dns lookup|no address|timeout|timed out|socket|ENOTFOUND|EAI_AGAIN|ECONN|ETIMEDOUT/i.test(error.message)) {
      return { error: "network" };
    }
    return { error: "other" };
  }
}

type Trial = { id: string; version: string; ms: number } & Awaited<ReturnType<typeof probe>>;
type Audit = { at: string; results: Trial[] };

export function summarizeAudits(sources: Source[], reports: Audit[], now = Date.now()) {
  const recent = reports.filter(r => Date.parse(r.at) >= now - 7 * 86400_000 && Date.parse(r.at) <= now)
    .sort((a, b) => a.at.localeCompare(b.at));
  return sources.map(source => {
    const hash = version(source);
    const days = new Set<string>();
    let attempts = 0, parsedRuns = 0, withItems = 0, advances = 0, latest: string | null = null;
    const errors: Record<string, number> = {};
    for (const { at, results } of recent) {
      const t = results.find(t => t.id === source.id && t.version === hash);
      if (!t) continue;
      attempts++;
      days.add(beijingDate(at));
      if (t.error !== null) {
        errors[t.error] = (errors[t.error] ?? 0) + 1;
        continue;
      }
      parsedRuns++;
      if (t.kept) withItems++;
      if (t.newest && (!latest || t.newest > latest)) {
        if (latest) advances++;
        latest = t.newest;
      }
    }
    return { id: source.id, days: days.size, attempts, parsedRuns, withItems, advances, latest, errors };
  });
}

export async function auditSources(sources: Source[], ids: string[]) {
  assert.equal(collectionEnabled(), true, "真实试抓需明确设置 COLLECT_ENABLED=true");
  const report: Audit = { at: new Date().toISOString(), results: [] };
  for (const source of auditTargets(sources, ids)) {
    const before = performance.now();
    const result = await probe({ ...source, cursor: null, uses: [], fail_count: 0 });
    report.results.push({ id: source.id, version: version(source), ms: Math.round(performance.now() - before), ...result });
  }
  return report;
}

export async function inspectSources(sources: Source[], mode: "--audit" | "--history", ids: string[]) {
  if (mode === "--history") {
    const targets = auditTargets(sources, ids);
    const now = Date.now();
    const names = existsSync(directory) ? readdirSync(directory) : [];
    const reports = names.filter(name => /^\d+\.json$/.test(name) && parseInt(name, 10) >= now - 7 * 86400_000)
      .map(name => JSON.parse(readFileSync(join(directory, name), "utf8")) as Audit);
    console.log(JSON.stringify({ windowDays: 7, sources: summarizeAudits(targets, reports, now) }, null, 2));
    return;
  }
  assert.equal(collectionEnabled(), true, "真实试抓需明确设置 COLLECT_ENABLED=true");
  const { closeDb } = await import("@aihot/backend/db");
  try {
    const report = await auditSources(sources, ids);
    if (report.results.some(t => t.error !== null || t.detailFailures || t.detailRefused)) process.exitCode = 1;
    const path = join(directory, Date.parse(report.at) + ".json");
    mkdirSync(directory, { recursive: true });
    writeFileSync(path, JSON.stringify(report), { mode: 0o600, flag: "wx" });
    console.log(JSON.stringify(report, null, 2));
    console.error("试抓记录已保存至", path, "。一次成功不能证明长期可靠，请结合 --history 和原文核对。");
  } finally {
    await closeDb();
  }
}

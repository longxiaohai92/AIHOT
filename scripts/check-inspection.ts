// Offline by default. --live previews articles. --audit checks listing quality without publishing.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COMPANIES } from "../industry/companies.ts";
import { BRIEFS } from "../industry/briefs.ts";
import type { Standard } from "../industry/standards.ts";
import type { SourceRow } from "@aihot/backend/sources/types";

const catalog = new URL("https://openstd.samr.gov.cn/bzgk/std/std_list");
catalog.search = new URLSearchParams({ "p.p1": "0", "p.p2": "微剂量X射线安全检查设备", "p.p90": "circulation_date", "p.p91": "desc" }).toString();

type Entry = Pick<Standard, "code" | "name" | "issued" | "effective" | "status">;
const normalized = (text: string) => text.replace(/\s/g, "").replace(/[—–－]/g, "-").replace(/:/g, "：");
const validDate = (text: string) => /^\d{4}-\d{2}-\d{2}$/.test(text) && Number.isFinite(Date.parse(text)) && new Date(text).toISOString().startsWith(text);

// This catalogue uses a button, not a permalink, for each row. Compare the visible Chinese editions only.
// A row leaving page one says nothing about withdrawal. Keep the current baseline intact.
export function compareGbTable(rows: string[][], baseline: readonly Entry[]) {
  const header = rows.find(row => row.includes("标准号"));
  const headings = ["标准号", "语种", "标准名称", "状态", "发布日期", "实施日期"];
  assert.ok(header && headings.every(key => header.includes(key)), "标准目录缺少必要列，需核对原页");
  const columns: number[] = headings.map(key => header.indexOf(key));
  const byCode = new Map(baseline.map(b => [normalized(b.code), b]));
  const changes: Array<{ current: Entry; previous?: Entry }> = [];
  let checked = 0;
  for (const row of rows) {
    const [code, language, name, state, issued, effective]: string[] = columns.map((column): string => row[column] ?? "");
    if (language && !/^(?:中文|CN|ZH)$/i.test(language)) continue;
    if (!/^GB(?:\/T)?15208(?:\.\d+)?-\d{4}$/.test(normalized(code))) continue;
    const status: string = state === "废止" ? "已废止" : state;
    assert.ok(status === "现行" || status === "即将实施" || status === "已废止", code + " 状态需核对");
    assert.ok(name && validDate(issued) && validDate(effective), code + " 名称或日期异常");
    const current: Entry = { code, name, issued, effective, status };
    const previous = byCode.get(normalized(code));
    if (!previous && issued < "2026-01-01") continue;
    checked++;
    if (!previous || previous.status !== status || previous.issued !== issued || previous.effective !== effective || normalized(previous.name) !== normalized(name)) {
      changes.push({ current, previous });
    }
  }
  assert.ok(checked, "当前页无可核对的中文 GB 15208 题录，不能据此判定没有变化");
  return { checked, changes };
}

async function readCatalog() {
  const { guardedFetch, requireOk } = await import("@aihot/backend/lib/http-fetch");
  const { contentDocument } = await import("@aihot/backend/lib/page-content");
  const { STANDARDS } = await import("../industry/standards.ts");
  const response = requireOk(await guardedFetch(catalog.href, { timeoutMs: 20_000, maxBytes: 2_000_000 }));
  assert.equal(new URL(response.url).origin, catalog.origin, "标准目录返回了非预期站点");
  const doc = contentDocument(response.text());
  const rows = Array.from(doc.querySelectorAll("tr"), row =>
    Array.from(row.querySelectorAll("th,td"), cell => (cell.textContent ?? "").trim().replace(/\s+/g, " ")));
  const { checked, changes } = compareGbTable(rows, STANDARDS);
  console.log(`GB 15208 检索首页比对 ${checked} 条，待核验 ${changes.length} 条。未写入台账。`, catalog.href);
  for (const { current, previous } of changes) {
    console.log(previous ? "题录变化" : "未收录版本", current.code, current.name, current.status, current.issued, current.effective);
    if (previous) console.log("原记录", previous.name, previous.status, previous.issued, previous.effective);
  }
}

const read = (name: string) => JSON.parse(readFileSync(new URL("../industry/" + name, import.meta.url), "utf8"));
const { sources }: { sources: Omit<SourceRow, "uses" | "fail_count" | "cursor">[] } = read("sources.json");
function validateSources(report: boolean) {
  const { topics }: { topics: { slug: string; entityId?: string }[] } = read("topics.json");
  const firstDay = Date.parse("2026-01-01T00:00:00+08:00");
  const applicants = new Set<string>();
  assert.equal(new Set(sources.map(s => s.id)).size, sources.length);
  for (const { id, kind, config } of sources) {
    assert.equal(Date.parse(config.publishedAfter) + 1, firstDay, id);
    for (const address of [config.url, config.feedUrl, ...config.allowUrlPrefixes].filter(Boolean)) {
      assert.equal(new URL(address).protocol, "https:", id);
    }
    for (const pattern of [config.publishedAtRegex, config.detail?.publishedAtRegex]) if (pattern) new RegExp(pattern);
    if (kind === "json_list" && id.startsWith("patents-cn-")) {
      const params = new URLSearchParams(new URL(config.url).searchParams.get("url") ?? "");
      assert.equal(params.get("after"), "publication:20251231", id);
      for (const name of params.getAll("assignee")) applicants.add(name);
    }
  }
  for (const company of COMPANIES) {
    assert.ok(topics.some(t => t.entityId === company.id && t.slug === company.id), company.name);
    assert.ok(applicants.has(company.legal), company.legal);
  }
  for (const brief of BRIEFS) {
    assert.ok(Date.parse(brief.date) >= firstDay, brief.title);
    if (brief.kind === "发明公开") assert.match(brief.fact, /CN\d+A\b/, brief.title);
    if (brief.kind === "发明授权") assert.match(brief.fact, /CN\d+B\b/, brief.title);
  }
  (report ? console.error : console.log)(`配置检查通过，${COMPANIES.length} 家企业，${sources.length} 个信源配置，${BRIEFS.length} 条核对记录。此检查未联网。`);
}

async function main() {
  const [mode, ...ids] = process.argv.slice(2);
  validateSources(mode === "--audit" || mode === "--history");
  if (!mode) return;
  if (mode === "--audit" || mode === "--history") {
    const { inspectSources } = await import("./inspection-audit.ts");
    return inspectSources(sources, mode, ids);
  }
  assert.ok((mode === "--live" && ids.length) || (mode === "--standards" && !ids.length), "用法：node scripts/check-inspection.ts [--live 信源ID ... | --standards | --audit [信源ID ...] | --history [信源ID ...]]");
  const { collectionEnabled } = await import("@aihot/backend/config");
  assert.equal(collectionEnabled(), true, "真实试抓需明确设置 COLLECT_ENABLED=true");
  if (mode === "--standards") return readCatalog();
  const drafts = ids.map(id => {
    const source = sources.find(s => s.id === id);
    assert.ok(source && source.kind !== "external", id + " 不能试抓，请指定列表信源");
    return source;
  });
  const { previewSource } = await import("@aihot/backend/admin/sources");
  const { closeDb } = await import("@aihot/backend/db");
  try {
    for (const source of drafts) {
      try {
        const result = await previewSource({ ...source, uses: [] });
        console.log(source.name, result.count ? `匹配 ${result.count} 条` : "未命中，请对照原站核验列表与日期");
        for (const item of result.items.slice(0, 5)) console.log(item.publishedAt, item.title, item.url);
      } catch (error) {
        console.error(source.id, error instanceof Error ? error.message : String(error));
        process.exitCode = 1;
      }
    }
  } finally {
    await closeDb();
  }
}

if (import.meta.main) await main();

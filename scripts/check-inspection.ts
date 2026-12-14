// Run offline first. --live <source-id>... uses the same preview as the collector, without publication.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COMPANIES } from "../industry/companies.ts";
import { BRIEFS } from "../industry/briefs.ts";
import type { SourceRow } from "@aihot/backend/sources/types";

const read = (name: string) => JSON.parse(readFileSync(new URL("../industry/" + name, import.meta.url), "utf8"));
const { sources }: { sources: Pick<SourceRow, "id" | "name" | "kind" | "config" | "enabled">[] } = read("sources.json");
const { topics }: { topics: { slug: string; entityId?: string }[] } = read("topics.json");
const firstDay = Date.parse("2026-01-01T00:00:00+08:00");
const applicants = new Set<string>();
assert.equal(new Set(sources.map(s => s.id)).size, sources.length);
for (const { id, kind, config } of sources) {
  assert.equal(Date.parse(config.publishedAfter) + 1, firstDay, id);
  for (const address of [config.url, ...config.allowUrlPrefixes].filter(Boolean)) {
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
console.log(`配置检查通过，${COMPANIES.length} 家企业，${sources.length} 个信源配置，${BRIEFS.length} 条核对记录。此检查未联网。`);

const [mode, ...ids] = process.argv.slice(2);
if (mode) {
  assert.ok(mode === "--live" && ids.length, "用法：node scripts/check-inspection.ts [--live 信源ID ...]");
  const { collectionEnabled } = await import("@aihot/backend/config");
  assert.equal(collectionEnabled(), true, "真实试抓需明确设置 COLLECT_ENABLED=true");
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
        const result = await previewSource(source);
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

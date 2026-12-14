import { readFileSync } from "node:fs";
import { CATEGORIES, IDENTITY_LEXICON } from "@aihot/industry/taxonomy";
import assert from "node:assert/strict";
import { test } from "node:test";
import { BRIEF_WEIGHTS, BRIEFS } from "@aihot/industry/briefs";
import { reviewedReports } from "@aihot/industry/reviewed";
import { RESEARCH } from "@aihot/industry/research";
import { STANDARDS } from "@aihot/industry/standards";
import { CHECKED_ON, FIELDS, matchesResearch, matchesStandard, PENDING_CODE, STANDARD_LEVELS, standardRows, XRAY_TOPICS } from "@aihot/industry/tracking";
import { COMPANIES } from "@aihot/industry/companies";

test("company filters identify a single legal entity with its own verification source", () => {
  assert.equal(new Set(COMPANIES.map(c => c.id)).size, COMPANIES.length);
  assert.equal(new Set(COMPANIES.map(c => c.legal)).size, COMPANIES.length);
  for (const company of COMPANIES) {
    assert.ok(company.legal.trim());
    assert.equal(new URL(company.evidence).protocol, "https:", company.name);
  }
});

test("each reviewed brief has an indexed company, a publication date since 2026 and separately sourced facts and R&D advice", () => {
  for (const brief of BRIEFS) {
    assert.ok(COMPANIES.some(c => c.id === brief.company), brief.title);
    assert.equal(new Date(brief.date).toISOString().slice(0, 10), brief.date);
    assert.ok(brief.date >= "2026-01-01", brief.title);
    assert.ok(brief.source.trim(), brief.title);
    assert.ok(CATEGORIES.some(c => c.key === brief.category), brief.title);
    if (brief.kind === "候选公示" || brief.kind === "品牌提及") {
      assert.equal(brief.category, "industry", brief.title);
    }
    assert.equal(new URL(brief.url).protocol, "https:", brief.title);
    assert.ok(brief.fact.trim() && brief.action.trim() && brief.fact !== brief.action, brief.title);
  }
});

test("reference scores follow the five dimensions and type weights in the industry prompt", () => {
  const prompt = readFileSync(new URL("../../../industry/prompts/selection-score.md", import.meta.url), "utf8");
  const itemTypes = {
    research: "technical_research", awards: "procurement_result", patents: "invention_patent", products: "product_launch",
    projects: "project_delivery", standards: "policy_standard", industry: "industry_event",
  };
  for (const category of CATEGORIES) {
    const row = prompt.split("\n").find(line => line.startsWith(`| ${itemTypes[category.key]} |`));
    assert.ok(row, category.key);
    assert.deepEqual(row.split("|").slice(2, -1).map(Number), BRIEF_WEIGHTS[category.key]);
  }
  for (const { title, category, ratings, score } of BRIEFS) {
    const weights = BRIEF_WEIGHTS[category];
    assert.equal(weights.length, 5, category);
    assert.equal(ratings.length, 5, title);
    assert.ok(ratings.every(value => Number.isInteger(value) && value >= 0 && value <= 10), title);
    assert.equal(score, ratings.reduce((sum, value, i) => sum + value * weights[i]!, 0), title);
    assert.ok(Number.isInteger(score) && score >= 0 && score <= 100, title);
  }
});

test("the reviewed feed separates picks and mentions, matches filters and links back to primary sources", () => {
  const filters = { category: null, channel: "all", selectedOnly: false };
  const all = reviewedReports(filters);
  assert.equal(new Set(all.map(item => item.url)).size, all.length);
  for (const source of [...BRIEFS, ...RESEARCH]) assert.ok(all.some(item => item.url === source.url));
  assert.deepEqual(all.map(item => item.date), all.map(item => item.date).sort().reverse());
  for (const row of all) {
    assert.equal(new URL(row.url).protocol, "https:");
    assert.ok(row.date >= "2026-01-01" && row.date <= CHECKED_ON);
    assert.equal(row.score, row.ratings.reduce((sum, value, i) => sum + value * BRIEF_WEIGHTS[row.category][i]!, 0));
  }
  for (const { key } of CATEGORIES) {
    const matches = reviewedReports({ ...filters, category: key, selectedOnly: true });
    assert.ok(matches.length > 0, key);
    assert.deepEqual(matches, all.filter(item => item.category === key && item.kind !== "品牌提及"));
  }
  assert.ok(reviewedReports({ ...filters, category: "standards" }).some(item => new URL(item.url).hostname === "xxgk.mot.gov.cn"));
  assert.ok(reviewedReports({ ...filters, query: "XRayClip 铁路" }).some(item => item.category === "research"));
  assert.ok(reviewedReports({ ...filters, query: "NUCTECH" }).some(item => item.company === "nuctech"));
  assert.deepEqual(reviewedReports({ ...filters, channel: "firstParty" }), all.filter(item => ["企业披露", "部令公布"].includes(item.kind)));
  assert.deepEqual(reviewedReports({ ...filters, channel: "x" }), []);
});

test("legal names and unambiguous aliases resolve to the intended entity, even for affiliated companies", () => {
  for (const company of COMPANIES) {
    for (const label of [company.legal, company.name, ...company.aliases]) {
      const matches = IDENTITY_LEXICON.filter(c => c.patterns.some(pattern => pattern.test(label)));
      assert.deepEqual(matches.map(m => m.id), [company.id], label);
    }
  }
});

test("the configured announcement window starts at midnight in Beijing for local dates", () => {
  const pack = JSON.parse(readFileSync(new URL("../../../industry/sources.json", import.meta.url), "utf8"));
  for (const source of pack.sources) {
    const cutoff = Date.parse(source.config.publishedAfter);
    const offset = source.config.publishedAtUtcOffset;
    assert.equal(cutoff + 1, Date.parse("2026-01-01T00:00:00+08:00"), source.id);
    assert.ok(Date.parse("2025-12-31T23:59:59" + offset) <= cutoff, source.id);
    assert.ok(Date.parse("2026-01-01T00:00:00" + offset) > cutoff, source.id);
    assert.equal(source.site_fulltext, false);
    assert.equal(source.syndicate_fulltext, false);
  }
});

test("research covers the equipment and X-ray topics with dated, separately attributed sources", () => {
  assert.equal(new Set(RESEARCH.map(r => r.url)).size, RESEARCH.length);
  for (const item of RESEARCH) {
    assert.equal(new URL(item.url).protocol, "https:");
    assert.equal(new Date(item.date).toISOString().slice(0, 10), item.date);
    assert.ok(item.date >= "2026-01-01" && item.date <= CHECKED_ON);
    assert.ok(item.source && item.kind && item.fact && item.action);
    assert.equal(item.ratings.length, 5);
    assert.ok(item.ratings.every(value => Number.isInteger(value) && value >= 0 && value <= 10));
  }
  for (const field of FIELDS.slice(0, 6)) assert.ok(RESEARCH.some(r => matchesResearch(r, field, "", "")), field);
  for (const topic of XRAY_TOPICS) {
    assert.ok(RESEARCH.some(r => matchesResearch(r, FIELDS[0], topic, "")), topic);
    assert.ok(!RESEARCH.some(r => matchesResearch(r, FIELDS[1], topic, "")));
  }
  assert.ok(RESEARCH.some(r => matchesResearch(r, FIELDS[0], "模型", "xrayclip 铁路")));
});

test("standards preserve official status and both editions until the announced transition needs review", () => {
  const rows = standardRows(STANDARDS, CHECKED_ON);
  assert.equal(new Set(rows.map(s => s.code)).size, rows.length);
  assert.ok(!rows.some(s => s.code === PENDING_CODE));
  for (const key of STANDARD_LEVELS) assert.ok(rows.some(s => s.level === key));
  for (const row of rows) {
    const source = new URL(row.url);
    assert.equal(source.protocol, "https:");
    assert.ok(source.hostname.endsWith(".gov.cn") || source.hostname.endsWith(".sacinfo.org.cn"));
    for (const date of [row.issued, row.effective]) if (date) assert.equal(new Date(date).toISOString().slice(0, 10), date);
    if (row.status === "现行") assert.ok(row.effective <= CHECKED_ON);
    if (row.status === "即将实施") assert.ok(row.effective > CHECKED_ON);
  }
  const editions = rows.filter(r => matchesStandard(r, "国标", "", "", FIELDS[0], "GB 15208.2"));
  assert.deepEqual(editions.map(s => s.code).sort(), ["GB 15208.2-2018", "GB 15208.2-2026"]);
  assert.equal(editions.find(s => s.status === "现行")?.next, "GB 15208.2-2026");
  assert.ok(standardRows(editions, "2027-08-31").every(r => !r.needsReview));
  assert.ok(standardRows(editions, "2027-09-01").every(r => r.status === "待核验" && r.needsReview));
  assert.ok(rows.some(r => matchesStandard(r, "地标", "现行", "湖南", "", "DB43/T3003—2024")));
  assert.ok(!rows.some(r => matchesStandard(r, "地标", "", "安徽", "", "DB43/T3003—2024")));
});

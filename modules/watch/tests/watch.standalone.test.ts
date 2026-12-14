import { readFileSync } from "node:fs";
import { CATEGORIES, IDENTITY_LEXICON } from "@aihot/industry/taxonomy";
import assert from "node:assert/strict";
import { test } from "node:test";
import { BRIEFS } from "@aihot/industry/briefs";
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
    awards: "procurement_result", patents: "invention_patent", products: "product_launch",
    projects: "project_delivery", standards: "policy_standard", industry: "industry_event",
  };
  for (const { title, category, ratings, score } of BRIEFS) {
    const row = prompt.split("\n").find(line => line.startsWith(`| ${itemTypes[category]} |`));
    assert.ok(row, category);
    const weights = row.split("|").slice(2, -1).map(Number);
    assert.equal(weights.length, 5, category);
    assert.equal(ratings.length, 5, title);
    assert.ok(ratings.every(value => Number.isInteger(value) && value >= 0 && value <= 10), title);
    assert.equal(score, ratings.reduce((sum, value, i) => sum + value * weights[i]!, 0), title);
    assert.ok(Number.isInteger(score) && score >= 0 && score <= 100, title);
  }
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

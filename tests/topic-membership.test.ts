// Failure cases: a single-topic count disagrees with the membership list; a null company pattern
// still depends on titles; a title match bypasses required tags; one subject differs from several;
// an original-title or case-insensitive match is lost; a company name matches inside another word;
// non-selected, withdrawn and unreleased reports change the selected list or pool count incorrectly.
import { tag } from "./setup.ts";
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { closeDb, sql } from "@aihot/backend/db";
import { findTopic, loadTopicPage, topicMembership } from "@aihot/backend/publication/topics";

after(closeDb);

test("topic lists and pool counts share the exact membership predicate", async () => {
  const prefix = `membership-${tag()}`;
  const at = new Date("2026-01-01T00:00:00Z");
  const now = new Date(+at + 1000);
  const cases = [
    { title: "", original: null, tags: ["集中判图"], topics: ["centralized"] },
    { title: "同方威视 集中判图", original: null, tags: [], topics: [] },
    { title: "", original: null, tags: ["entity:nuctech"], topics: ["nuctech"] },
    { title: "Unrelated", original: null, tags: ["entity:nuctech", "entity:hikvision"], topics: [] },
    { title: "Unrelated", original: "NUCTECH launches a scanner", tags: ["entity:nuctech", "entity:hikvision"], topics: ["nuctech"] },
    { title: "Eastimagedata", original: null, tags: ["entity:eastimage", "entity:hikvision"], topics: [] },
    { title: "发布Eastimage的新设备", original: null, tags: ["entity:eastimage", "entity:hikvision"], topics: ["eastimage"] },
    { title: "发明申请公开", original: null, tags: ["发明专利", "发明公开"], topics: ["applications"] },
    { title: "发明授权公告", original: null, tags: ["发明专利", "发明授权"], topics: ["grants"] },
    { title: "安检设备招标", original: null, tags: ["行业观察", "招标采购"], topics: ["notices"] },
    { title: "中标候选人公示", original: null, tags: ["行业观察", "候选公示"], topics: ["candidates"] },
    { title: "成交结果公告", original: null, tags: ["中标成交", "成交结果"], topics: ["awards"] },
    { title: "杭州睿影探测科技有限公司", original: null, tags: ["entity:hikrayin", "entity:rayin-detection"], topics: ["rayin-detection"] },
    { title: "杭州睿影科技有限公司", original: null, tags: ["entity:hikrayin", "entity:rayin-detection"], topics: ["hikrayin"] },
    { title: "Unselected", original: null, tags: ["集中判图", "entity:nuctech"], topics: ["centralized", "nuctech"], selected: false },
    { title: "Withdrawn", original: null, tags: ["集中判图", "entity:nuctech"], topics: ["centralized", "nuctech"], visibility: "withdrawn" },
    { title: "Future", original: null, tags: ["集中判图", "entity:nuctech"], topics: ["centralized", "nuctech"], future: true },
  ];
  await sql`INSERT INTO sources (id, name, kind, tier) VALUES (${prefix}, ${prefix}, 'rss', 'T1')`;
  for (const [i, row] of cases.entries()) {
    const id = `${prefix}-${i}`;
    await sql`INSERT INTO articles (id, source_id, identity_key, url, title, discovered_at, timeline_at)
      VALUES (${id}, ${prefix}, ${id}, ${`https://example.org/${id}`}, ${row.title}, ${at}, ${at})`;
    await sql`INSERT INTO publications (article_id, source_id, title, original_title, url, discovered_at, timeline_at,
      sort_at, visible_after, selected, eligible, visibility, channel, tags)
      VALUES (${id}, ${prefix}, ${row.title}, ${row.original}, ${`https://example.org/${id}`}, ${at}, ${at},
        ${at}, ${row.future ? new Date(+now + 1) : at}, ${row.selected ?? true}, true, ${row.visibility ?? "public"}, 'news', ${row.tags})`;
  }
  const topics = ["nuctech", "eastimage", "centralized", "applications", "grants", "notices", "candidates", "awards", "hikrayin", "rayin-detection"].map(slug => findTopic(slug)!);
  const membership = new Map((await sql<{ id: string; topics: string[] }[]>`
    SELECT p.article_id AS id, ${topicMembership(topics)} AS topics FROM publications p WHERE p.source_id = ${prefix}`)
    .map(row => [row.id, row.topics]));
  for (const [i, row] of cases.entries()) assert.deepEqual(new Set(membership.get(`${prefix}-${i}`)), new Set(row.topics));
  for (const topic of topics) {
    const page = await loadTopicPage(topic.slug, 1, now);
    assert.ok(page);
    const visible = cases.map((row, i) => ({ ...row, id: `${prefix}-${i}` }))
      .filter(row => row.topics.includes(topic.slug) && !row.visibility && !row.future);
    assert.equal(page.topic.poolTotal, visible.length, `${topic.slug} pool`);
    assert.deepEqual(page.items.map(row => row.id).sort(), visible.filter(row => row.selected !== false).map(row => row.id).sort(), `${topic.slug} selected`);
  }
});

// Topic pages: which articles a topic takes, and their counts.
// Written before the code, from the ways it can go wrong:
// - a company topic takes an article about another company that only mentions it (several subjects,
//   its name nowhere in the title), or drops one about it whose title names it in English, in another
//   case, next to Chinese text, or only by a product (it is the article's only subject);
// - a Latin name matches inside another word ("Eastimagedata" is not Eastimage); a headline naming a company
//   that is not a subject of the article gets in;
// - a technical-direction topic stops taking its tags;
// - withdrawn or not yet released articles appear in a list or a count;
// - an article or story page names a topic its reports do not belong to;
// - an article page cannot tell which of its tags are a topic's own, so they link to filtered lists;
// - a topic without content has no page, or an unknown slug or a page past the end has one.
import { fact, mediaSource as MEDIA, officialSource as OFFICIAL, report, story, topicTag as T } from "./topic-fixtures.ts";
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { ENGLISH } from "@aihot/contracts/english";
import { beijingDate, beijingMidnight } from "@aihot/contracts/time";
import type { TopicPageRow } from "@aihot/contracts/site";
import { closeDb, sql } from "@aihot/backend/db";
import { stopBoss } from "@aihot/backend/jobs/queue";
import { installModules } from "@aihot/backend/modules";
import { leadRowOf } from "@aihot/backend/publication/timeline";
import { TOPICS, loadTopicPage, listTopicSummaries, topicsOfStory } from "@aihot/backend/publication/topics";
import { buildApp } from "../apps/api/src/app.ts";

const app = await buildApp();

before(async () => {
  await sql`INSERT INTO sources (id, name, kind, tier, participation_mode, next_fetch_at) VALUES
    (${OFFICIAL}, 'Official', 'rss', 'T1', 'editorial', '2100-01-01'),
    (${MEDIA}, 'Media', 'rss', 'T2', 'editorial', '2100-01-01')`;
});
after(async () => {
  await app.close();
  await stopBoss();
  await closeDb();
});

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000);
const ids = (items: Array<{ id: string }>) => items.map((i) => i.id);
const page = async (slug: string, p = 1) => {
  const data = await loadTopicPage(slug, p, new Date());
  assert.ok(data, `${slug} page ${p}`);
  return data;
};
/** Every article of a topic, over all its pages. */
async function members(slug: string): Promise<string[]> {
  const first = await page(slug);
  const out = ids(first.items);
  for (let p = 2; p <= first.pageCount; p++) out.push(...ids((await page(slug, p)).items));
  return out;
}

test("a company topic takes the articles about it, not the ones that only mention it", async () => {
  const about = await report({ at: hoursAgo(30), title: `同方威视推出新设备 ${T}`, subjects: ["nuctech"] });
  const product = await report({ at: hoursAgo(31), title: `安检平台专利获授权 ${T}`, category: "patents", tags: ["发明授权"], subjects: ["nuctech"] });
  const english = await report({ at: hoursAgo(32), title: `新设备发布 ${T}`, originalTitle: `NUCTECH launches a scanner ${T}`, subjects: ["nuctech", "hikvision"] });
  const announcement = await report({ at: hoursAgo(33), title: `海康威视发布产品公告 ${T}`, subjects: ["hikvision", "nuctech", "telesound"] });
  const lowerCase = await report({ at: hoursAgo(34), title: `hikvision 公布新的安全框架 ${T}`, subjects: ["hikvision", "nuctech"] });
  const pact = await report({ at: hoursAgo(35), title: `二十余家科技公司签署安全协议 ${T}`, subjects: ["hikvision", "nuctech", "hikrayin"] });
  const metadata = await report({ at: hoursAgo(36), title: `Eastimagedata 标准发布，海康威视参与 ${T}`, subjects: ["eastimage", "hikvision"] });
  const adjacent = await report({ at: hoursAgo(37), title: `发布Eastimage的新设备 ${T}`, subjects: ["eastimage", "hikvision"] });
  const headline = await report({ at: hoursAgo(38), title: `同方威视被一篇盘点提到 ${T}`, subjects: ["hikrayin"] });
  const centralized = await report({ at: hoursAgo(39), title: `集中判图平台发布 ${T}`, tags: ["集中判图"] });

  const nuctech = await members("nuctech");
  for (const id of [about, product, english]) assert.ok(nuctech.includes(id), "about 同方威视");
  for (const id of [announcement, lowerCase, pact, headline]) assert.ok(!nuctech.includes(id), "only mentions 同方威视");
  const hikvision = await members("hikvision");
  for (const id of [announcement, lowerCase, metadata]) assert.ok(hikvision.includes(id), "about 海康威视");
  for (const id of [english, pact]) assert.ok(!hikvision.includes(id), "only mentions 海康威视");
  const eastimage = await members("eastimage");
  assert.ok(eastimage.includes(adjacent), "Eastimage next to Chinese text");
  assert.ok(!eastimage.includes(metadata), "Eastimagedata is not Eastimage");
  assert.ok((await members("centralized")).includes(centralized), "a technical direction takes its tag");

  // The article page names the topics it belongs to.
  const topicsOf = async (id: string) => {
    const res = await app.inject({ method: "GET", url: `/api/site/items/${id}` });
    return (JSON.parse(res.body) as { topics: Array<{ slug: string }> }).topics.map((t) => t.slug);
  };
  assert.deepEqual(await topicsOf(about), ["nuctech", "products"]);
  assert.deepEqual(await topicsOf(product), ["nuctech", "grants"]);
  assert.deepEqual(await topicsOf(announcement), ["hikvision", "products"]);
  assert.deepEqual(await topicsOf(pact), ["products"]);
  assert.deepEqual(await topicsOf(centralized), ["centralized", "products"]);
});

test("an article page says which of its tags are a topic's own", async () => {
  // A direction's or a form's tags, and the tag cards show for a company (its subject tag is never shown).
  const id = await report({ at: hoursAgo(3), title: `同方威视集中判图平台获授权 ${T}`, category: "patents", subjects: ["nuctech", "hikvision"], tags: ["发明授权", "集中判图", "轨道交通", "同方威视", "海康威视", "设备租赁"] });
  const res = await app.inject({ method: "GET", url: `/api/site/items/${id}` });
  const body = JSON.parse(res.body) as { tags: string[]; tagTopics: Record<string, string>; topics: Array<{ slug: string }> };
  assert.deepEqual(body.tags, ["发明专利", "发明授权", "集中判图", "轨道交通", "同方威视", "海康威视", "设备租赁"]);
  assert.deepEqual(body.tagTopics, { "发明授权": "grants", 集中判图: "centralized", "轨道交通": "rail", 同方威视: "nuctech", 海康威视: "hikvision" });
  // The company its title does not name is a topic of the tag, not of the article.
  assert.deepEqual(body.topics.map((t) => t.slug), ["nuctech", "centralized", "rail", "grants"]);
});

test("a company topic accepts both its current and historical legal names for search", async () => {
  const id = await report({at: hoursAgo(2), title: `安检平台专利获授权 ${T}`, category: "patents", tags: ["发明授权"], subjects: ['nuctech'], selected: false});
  for (const query of ['同方威视技术股份有限公司', '清华同方威视技术股份有限公司']) {
    const res = await app.inject({method: 'GET', url: `/api/site/pool?q=${encodeURIComponent(query)}`});
    assert.equal(res.statusCode, 200);
    assert.ok(ids(JSON.parse(res.body).items).includes(id), 'full company names must still find subject-tagged reports');
  }
});

test("a story page names the topics of its reports", async () => {
  const launch = await story(`集中判图平台发明获授权 ${T}`);
  await report({ source: OFFICIAL, at: hoursAgo(26), title: `集中判图平台发明获授权 ${T}`, category: "patents", tags: ["发明授权", "集中判图"], fact: await fact(launch.id, "发明授权") });
  assert.deepEqual(await topicsOfStory(launch.id), [{ slug: "centralized", name: "集中判图" }, { slug: "grants", name: "发明授权" }]);
});

test("withdrawn articles stay out of lists and counts", async () => {
  const kept = await report({ at: hoursAgo(5), title: `海深科技获发明授权 ${T}`, category: "patents", tags: ["发明授权"], subjects: ["haishen"] });
  const withdrawn = await report({ at: hoursAgo(4), title: `海深科技撤回的消息 ${T}`, subjects: ["haishen"] });
  await sql`UPDATE publications SET visibility = 'withdrawn' WHERE article_id = ${withdrawn}`;

  const data = await page("haishen");
  assert.deepEqual(ids(data.items), [kept]);
  assert.equal(data.topic.total, 1);
  const summary = (await listTopicSummaries()).topics.find((t) => t.slug === "haishen")!;
  assert.equal(summary.latest?.title, `海深科技获发明授权 ${T}`, "the index shows the newest public article");
});

// A page past the end once had content: as a topic's pages shrink, its address leads to the last page, for
// now only (307), since the page comes back as the topic grows; a permanent redirect would outlive it.
test("every topic has a page; unknown topics have none, and a page past the end leads to the last one", async () => {
  const empty = await page("huashi");
  assert.equal(empty.topic.indexable, false, "a topic without content is not indexed");
  assert.deepEqual(empty.items, []);
  assert.equal(await loadTopicPage("not-a-topic", 1, new Date()), null);
  assert.equal(await loadTopicPage("huashi", 2, new Date()), null);
  for (const base of ["/api/site", ...(ENGLISH ? ["/api/site/en"] : [])]) {
    const past = await app.inject({ method: "GET", url: `${base}/topics/huashi?page=2` });
    assert.equal(past.statusCode, 307, "for now, not for good");
    assert.equal(past.headers.location, `${base}/topics/huashi?page=1`);
    assert.deepEqual(JSON.parse(past.body), { mergedInto: "1" });
    assert.equal((await app.inject({ method: "GET", url: `${base}/topics/not-a-topic?page=2` })).statusCode, 404);
  }
  const index = await app.inject({ method: "GET", url: "/api/site/topics" });
  const body = JSON.parse(index.body) as { groups: Array<{ key: string }>; topics: Array<{ slug: string }> };
  assert.deepEqual(body.groups.map((g) => g.key), ["company", "field", "genre"]);
  assert.deepEqual(body.topics.map((t) => t.slug).sort(), TOPICS.map((t) => t.slug).sort(), "the index lists every topic");
});

// Failure cases: an event's facts of one day each taking a row on a topic page; its lead or counts other than
// home's when the topic keeps the whole row; a fact outside the topic listed under the topic's, or leading
// its row; the owner's own article folded away; totals and pages still counting reports rather than rows.
test("a topic page shows an event's day as one row, led and counted as home leads and counts it", async () => {
  const own = `${OFFICIAL}-own`;
  await sql`INSERT INTO sources (id, name, kind, tier, participation_mode, next_fetch_at) VALUES (${own}, 'Own', 'rss', 'T2', 'editorial', '2100-01-01')`;
  installModules([{ name: "test-presentation", independentSelectedSources: [own] }]);
  try {
    // 10:00 Beijing three days ago and the hours after it: one Beijing day.
    const base = beijingMidnight(beijingDate(new Date(Date.now() - 3 * 86_400_000))).getTime() + 10 * 3600_000;
    const at = (h: number) => new Date(base + h * 3600_000);
    const fiscan = (title: string) => ({ title: `${title} ${T}`, subjects: ["fiscan"] });
    // An event the topic keeps whole: the launch (two sources), its listing, and the owner's article on the launch.
    const whole = await story(`安检平台 ${T}`);
    const launch = await fact(whole.id, "launch"), listing = await fact(whole.id, "listing");
    const released = await report({ ...fiscan("中盾安民发布安检平台"), source: OFFICIAL, at: at(0), fact: launch });
    const covered = await report({ ...fiscan("中盾安民安检平台上线"), at: at(1), fact: launch });
    const listed = await report({ ...fiscan("中盾安民安检系统上架第三方平台"), at: at(2), fact: listing });
    const reviewed = await report({ ...fiscan("实测中盾安民安检平台"), source: own, at: at(3), fact: launch });
    // An event the topic keeps part of: home leads that day with a fact outside the topic.
    const partial = await story(`系统 ${T}`);
    const big = await fact(partial.id, "hikrayin"), small = await fact(partial.id, "fiscan");
    const hikrayin = await report({ title: `海康睿影发布新版系统 ${T}`, subjects: ["hikrayin"], source: OFFICIAL, at: at(4), fact: big });
    await report({ title: `新版系统上线 ${T}`, subjects: ["hikrayin"], at: at(5), fact: big });
    const joined = await report({ ...fiscan("中盾安民接入新版系统"), at: at(6), fact: small });
    // Reports of other days, one row each: 21 seats in 20 rows, one page as rows (two as seats were).
    for (let i = 1; i <= 17; i++) await report({ ...fiscan(`中盾安民动态 ${i}`), at: at(-24 * i) });

    const first = await page("fiscan");
    const rows = new Map<string, TopicPageRow>();
    for (let p = 1; p <= first.pageCount; p++) {
      const data = p === 1 ? first : await page("fiscan", p);
      data.items.forEach((it, i) => rows.set(it.id, data.rows![i]!));
    }
    const now = new Date();
    const home = (await leadRowOf(released, launch, now))!;
    assert.deepEqual(rows.get(released)?.developments?.map((d) => d.id), [listed], "the listing under the launch");
    assert.deepEqual(rows.get(released)?.group, home.group, "home's counts and members");
    assert.deepEqual(rows.get(released)?.developments, home.developments);
    assert.ok(!rows.has(listed) && !rows.has(covered), "neither a development nor a report its fact's seat does not hold takes a row");
    assert.ok(rows.has(reviewed) && !rows.get(reviewed)?.developments, "the owner's own article keeps a row of its own");
    assert.ok(!rows.has(hikrayin), "a fact outside the topic takes no row");
    assert.equal(rows.get(joined)?.developments, undefined, "nor sits under the topic's fact");
    assert.ok(Date.parse(rows.get(joined)!.anchorAt) >= at(6).getTime(), "placed by the topic's fact, not the earlier one outside it");
    assert.deepEqual((await leadRowOf(hikrayin, big, now))?.developments?.map((d) => d.id), [joined], "home leads that day with the other fact");
    assert.equal(rows.size, 20);
    assert.equal(first.topic.total, 20, "the total counts rows");
    assert.equal(first.pageCount, 1, "pages count rows");
    assert.equal(await loadTopicPage("fiscan", 2, new Date()), null);
  } finally { installModules([]); }
});

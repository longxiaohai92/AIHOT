// A paused external source must not accept new reports or look healthy after a rejected push.
import "./setup.ts";
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { closeDb, sql } from "@aihot/backend/db";
import { IngestError, ingestItems } from "@aihot/backend/ingest/items";
import { stopBoss } from "@aihot/backend/jobs/queue";
import { tag } from "./setup.ts";

after(async () => {
  await stopBoss();
  await closeDb();
});

test("a paused external source rejects pushed items without recording a successful fetch", async () => {
  const sourceId = `test-paused-ingest-${tag()}`;
  const lastOkAt = new Date("2026-09-01T00:00:00Z");
  await sql`
    INSERT INTO sources (id, name, kind, config, tier, participation_mode, enabled, health, last_ok_at)
    VALUES (${sourceId}, 'Paused external source', 'external', '{}'::jsonb, 'T2', 'editorial', false, 'paused', ${lastOkAt})`;

  await assert.rejects(
    ingestItems({ sourceId, items: [{ title: "New report", url: `https://example.org/${sourceId}` }] }),
    (error: unknown) => error instanceof IngestError && error.status === 409,
  );

  const [source] = await sql<{ last_ok_at: Date }[]>`SELECT last_ok_at FROM sources WHERE id = ${sourceId}`;
  const [articles] = await sql<{ count: number }[]>`SELECT count(*)::int AS count FROM articles WHERE source_id = ${sourceId}`;
  assert.equal(source!.last_ok_at.toISOString(), lastOkAt.toISOString());
  assert.equal(articles!.count, 0);

  await sql`UPDATE sources SET enabled = true WHERE id = ${sourceId}`;
  assert.deepEqual(await ingestItems({ sourceId, items: [{ title: "New report", url: `https://example.org/${sourceId}` }] }), { ok: true, created: 1 });
});

test("an externally reported calendar day stays date-only through storage", async () => {
  const sourceId = `test-date-ingest-${tag()}`;
  await ingestItems({ sourceId, items: [{ title: "Calendar day", url: `https://example.org/${sourceId}`, publishedAt: "2026-10-13" }] });
  const [row] = await sql`SELECT publication_time, published_at_claim FROM articles WHERE source_id=${sourceId}`;
  assert.equal(row!.publication_time, "2026-10-13");
  assert.equal(row!.published_at_claim.toISOString(), "2026-10-13T00:00:00.000Z");
});

test("an external bulletin feed applies its publication window and origin before URL deduplication", async () => {
  const sourceId = `test-bulletins-${tag()}`;
  const config = { publishedAfter: "2025-12-31T15:59:59.999Z", publishedAtUtcOffset: "+08:00", allowUrlPrefixes: ["https://example.org/notices/"] };
  await sql`INSERT INTO sources (id, name, kind, config, tier, participation_mode, enabled)
    VALUES (${sourceId}, 'Public notices', 'external', ${sql.json(config)}, 'T1', 'editorial', true)`;
  const url = `https://example.org/notices/${sourceId}`;
  const items = [
    { title: "Wrong date", url, publishedAt: "2025-12-31T15:59:59Z" },
    { title: "Missing", url: url + "-no-date" },
    { title: "Wrong host", url: `https://example.org.invalid/notices/${sourceId}`, publishedAt: "2026-01-01" },
    { title: "Wrong path", url: `https://example.org/notices-extra/${sourceId}`, publishedAt: "2026-01-01" },
    { title: "Userinfo", url: `https://user@example.org/notices/${sourceId}`, publishedAt: "2026-01-01" },
    { title: "Historic", url: url + "-historic", publishedAt: "2025-12-31" },
    { title: "First bulletin", url, publishedAt: "2026-01-01" },
  ];
  assert.deepEqual(await ingestItems({ sourceId, items }), { ok: true, created: 1 });
  const [row] = await sql`SELECT title, published_at_claim FROM articles WHERE source_id=${sourceId}`;
  assert.equal(row!.title, "First bulletin");
  assert.equal(row!.published_at_claim.toISOString(), "2025-12-31T16:00:00.000Z");
});

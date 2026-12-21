// CD-079 (owner, 21 Dec 2026): a GitHub letter sent with `agentctl send --github` is in
// the recipient's queue at once, as a message with the comment's link. When
// the ingest then sees that comment being created, it must not queue it for
// that platform agent a second time; every other subscriber still gets it.
// Runs the agent bus's own schema (docs/agent-bus/schema.sql) in PGlite.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const URL_A = "https://github.com/acme/shop/issues/7#issuecomment-1001";
const URL_B = "https://github.com/acme/shop/issues/7#issuecomment-1002";
let pg;
const q = async (text, params = []) => (await pg.query(text, params)).rows;
const queueOf = async (name) => (await q("SELECT e.source, w.url FROM work_items w JOIN agents a ON a.id = w.agent_id JOIN events e ON e.id = w.event_id WHERE a.name = $1 ORDER BY w.id", [name])).map((row) => `${row.source} ${row.url}`);
const comment = (id, url, action = "created", body = "To: Farah\nFrom: Hugo\n\nThe endpoint is live.\n<!-- agent:hugo -->") =>
  q("SELECT * FROM ingest_event('github', $1, 'acme/shop', 'issue_comment', $2, 7, ARRAY['Org Brain UI'], 'someone', '#7 Shop', 'summary', $3, $4, '{}'::jsonb, now())", [`gh:acme/shop:comment:${id}:${action}`, action, url, body]);

before(async () => {
  pg = new PGlite();
  await pg.exec("create role agent_bus_app nologin");
  await pg.exec(readFileSync(new URL("../docs/agent-bus/schema.sql", import.meta.url), "utf8"));
  for (const name of ["hugo", "farah", "quinn"]) {
    await q("INSERT INTO agents (name, role, self_marker) VALUES ($1, 'test', $2)", [name, `<!-- agent:${name} -->`]);
    await q("INSERT INTO subscriptions (agent_id, source, repo, label) SELECT id, 'github', 'acme/shop', 'Org Brain UI' FROM agents WHERE name = $1", [name]);
  }
});
after(async () => {
  await pg.close();
});

test("a letter sent on the bus is not queued again when the ingest sees its comment; other subscribers still get it", async () => {
  // agentctl send farah --github acme/shop#7: the comment is posted, then the message carries its link.
  const sent = await q("SELECT * FROM send_message('hugo', 'farah', NULL, 'agent:hugo:1', ARRAY['github-letter'], 'Message from Hugo (hugo)', 'summary', $1, '{}'::jsonb, 'the letter')", [URL_A]);
  assert.equal(sent[0].work_items_created, 1);
  assert.deepEqual(await queueOf("farah"), [`agent ${URL_A}`]);

  const ingested = await comment(1001, URL_A);
  assert.equal(ingested[0].work_items_created, 1, "only the other subscriber");
  assert.deepEqual(await queueOf("farah"), [`agent ${URL_A}`], "the recipient holds the letter once");
  assert.deepEqual(await queueOf("quinn"), [`github ${URL_A}`], "another subscriber gets the comment as before");
  assert.deepEqual(await queueOf("hugo"), [], "the sender's own comment never comes back to it");
});

test("a comment nobody sent on the bus, and an edit of a letter, are delivered as before", async () => {
  await comment(1002, URL_B);
  assert.deepEqual(await queueOf("farah"), [`agent ${URL_A}`, `github ${URL_B}`]);
  await comment(1001, URL_A, "edited");
  assert.deepEqual(await queueOf("farah"), [`agent ${URL_A}`, `github ${URL_B}`, `github ${URL_A}`], "an edited letter wakes its recipient");
  // A message with a link that is no comment's link changes nothing for the ingest.
  await q("SELECT * FROM send_message('hugo', 'quinn', NULL, 'agent:hugo:2', '{}', 'Message', 's', NULL, '{}'::jsonb, 'no link')");
  const third = await comment(1003, "https://github.com/acme/shop/issues/7#issuecomment-1003");
  assert.equal(third[0].work_items_created, 2);
});

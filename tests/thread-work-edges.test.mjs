// What a thread, the web's live updates and a client's PDF show at the edges:
// lib/thread-work.mjs, lib/web-events.mjs and lib/document-pdf.mjs.
import assert from "node:assert/strict";
import test from "node:test";
import { approverLine, breakableRuns, documentDefinition, documentId, documentType, markdownToContent, renderDocumentPdf } from "../lib/document-pdf.mjs";
import { READER_WINDOW_MS, activeReader, refsInThread, runPhaseWork, workRef, workingNotice } from "../lib/thread-work.mjs";
import { projectEvents, sseEvent } from "../lib/web-events.mjs";

// ── lib/thread-work.mjs ──────────────────────────────────────────────────

const NOW = 1_796_057_090_000;
const fromBot = (text, ageMs) => ({ bot_id: "B1", text, ts: String((NOW - ageMs) / 1000) });

test("a reader at work is found when its notice opens with the recorded decision", () => {
  // A button answer's notice carries an acknowledgement line above "Working on it."
  const notice = fromBot(workingNotice("a:int-1", "Approved: SRS (pull request #12).").text, 1_000);
  assert.deepEqual(activeReader([notice], NOW), { ref: "a:int-1", ts: notice.ts });
});

test("a reader counts as at work only inside its window", () => {
  const notice = (ageMs) => fromBot(workingNotice("m:1.2").text, ageMs);
  assert.equal(activeReader([notice(READER_WINDOW_MS - 1)], NOW)?.ref, "m:1.2");
  assert.equal(activeReader([notice(READER_WINDOW_MS)], NOW), null);
  assert.equal(activeReader([{ bot_id: "B1", text: workingNotice("m:1.2").text }], NOW), null, "a notice without a time is not trusted");
});

test("only the app's latest message says whether a reader is at work", () => {
  const working = fromBot(workingNotice("m:1.2").text, 5_000);
  const person = { user: "U1", text: "Working on it. (ref m:9.9)", ts: String(NOW / 1000) };
  assert.equal(activeReader([working, person], NOW)?.ref, "m:1.2", "a person's message neither starts nor ends a reader");
  assert.equal(activeReader([person], NOW), null);
  assert.equal(activeReader([working, fromBot("The SRS is ready.", 1_000)], NOW), null, "the reply was delivered");
  assert.equal(activeReader(null, NOW), null);
});

test("refs are read from every way the app's own messages are marked", () => {
  const messages = [{ bot_id: "B1", text: "x (ref m:1)" }, { isBot: true, text: "x (ref m:2)" }, { isMe: true, text: "x (ref m:3)" }, { isMe: true }, null];
  assert.deepEqual([...refsInThread(messages)], ["m:1", "m:2", "m:3"]);
  assert.deepEqual([...refsInThread(undefined)], []);
  assert.equal(workRef("m", null), "m:");
});

const phaseWork = (overrides) => runPhaseWork({ channelId: "C1", threadTs: "1.0", ref: "m:1.2", post: async () => ({ ts: "5.0" }), work: async () => {}, log: () => {}, ...overrides });

test("a message acknowledged on a later page of the thread does not run again", async () => {
  const slack = {
    async request(method, body) {
      assert.equal(method, "conversations.replies");
      return body.cursor
        ? { ok: true, messages: [{ ts: "3.0", bot_id: "B1", text: workingNotice("m:1.2").text }] }
        : { ok: true, messages: [{ ts: "1.0", user: "U1", text: "hello" }], response_metadata: { next_cursor: "page-2" } };
    },
  };
  const result = await phaseWork({ slack, post: async () => assert.fail("nothing is posted twice"), work: async () => assert.fail("nothing runs twice") });
  assert.deepEqual(result, { status: "duplicate" });
});

test("a thread Slack will not show does not stop the work", async () => {
  let runs = 0;
  const slack = { request: async () => ({ ok: false, error: "ratelimited" }) };
  assert.deepEqual(await phaseWork({ slack, work: async () => { runs += 1; } }), { status: "done" });
  assert.deepEqual(await phaseWork({ slack: null, work: async (status) => { runs += 1; assert.equal(status, null, "no Slack, no status message to edit"); } }), { status: "done" });
  assert.equal(runs, 2);
});

test("failed work turns its own status message into the failure, even when the reply cannot be posted", async () => {
  const edits = [];
  const logged = [];
  const slack = {
    async request(method, body) {
      if (method === "chat.update") edits.push(body);
      return { ok: true, messages: [] };
    },
  };
  let posts = 0;
  const result = await phaseWork({
    slack,
    post: async () => {
      posts += 1;
      if (posts > 1) throw new Error("Slack is down");
      return { ts: "5.0" };
    },
    work: async () => { throw new Error("boom"); },
    log: (line) => logged.push(line),
  });
  assert.deepEqual(result, { status: "failed" });
  assert.deepEqual(logged, ["[phase-work] m:1.2 boom"]);
  assert.equal(edits.length, 1);
  assert.equal(edits[0].ts, "5.0");
  assert.match(edits[0].text, /stopped with an error.*\(ref m:1\.2\)/s);
});

// ── lib/web-events.mjs ───────────────────────────────────────────────────

const row = (seq, body = `entry ${seq}`) => ({ seq, kind: "reply", agent: "specification", body, created_at: "2026-12-10T00:00:00Z" });

// Runs the stream one view per tick on a clock of its own.
async function events({ views = [], rows = [], ticks = Math.max(views.length, 1), ...input }) {
  const reads = [];
  let clock = 0;
  let tick = 0;
  const store = {
    async runMessages(projectKey, query) {
      reads.push({ projectKey, ...query });
      return rows.filter((entry) => entry.seq > query.after);
    },
  };
  const chunks = [];
  const view = async () => {
    const current = views[tick] ?? null;
    if (current instanceof Error) throw current;
    return current;
  };
  for await (const chunk of projectEvents({ store, projectKey: "acme", view, duration: ticks * 1_000, every: 1_000, viewEvery: 1_000, heartbeat: 1_000_000, now: () => clock, sleep: async (ms) => { clock += ms; tick += 1; }, ...input })) chunks.push(chunk);
  return { chunks: chunks.slice(1), reads };
}

const seen = (state, run = null) => ({ steps: [{ key: "srs", state }], run });

test("the first run of a project that had none is sent", async () => {
  const run = { state: "running", step: "srs", final: false };
  const { chunks } = await events({ views: [seen("active"), seen("active", run), seen("active", run)] });
  assert.deepEqual(chunks, [sseEvent({ event: "run", data: { state: "running", step: "srs", final: false } })]);
});

test("the run in the first view is the starting point, and a view that cannot be read changes nothing", async () => {
  const run = { state: "running", step: "srs", final: false };
  const { chunks } = await events({ views: [null, seen("active", run), new Error("database asleep"), null, seen("in_review", run)] });
  assert.deepEqual(chunks, [sseEvent({ event: "step", data: { step: "srs", state: "in_review" } })]);
});

test("an entry the caller may not see is left out and not read again", async () => {
  const { chunks, reads } = await events({ rows: [row(1), row(2), row(3)], ticks: 2, orgId: "org-1", visible: (entry) => entry.seq !== 3 });
  assert.deepEqual(chunks.map((chunk) => chunk.match(/^id: (\d+)$/m)?.[1]), ["1", "2"]);
  assert.deepEqual(reads, [
    { projectKey: "acme", after: 0, limit: 200, orgId: "org-1" },
    { projectKey: "acme", after: 3, limit: 200, orgId: "org-1" },
  ]);
});

test("a Last-Event-ID that is not a number starts from the beginning", async () => {
  const { reads } = await events({ after: "abc" });
  assert.equal(reads[0].after, 0);
});

test("a line break in an entry stays inside its one data line", () => {
  assert.equal(sseEvent({ data: { body: "a\n\nevent: fake" } }), 'data: {"body":"a\\n\\nevent: fake"}\n\n');
});

// ── lib/document-pdf.mjs ─────────────────────────────────────────────────

const words = (markdown) => markdownToContent(markdown)[0].text.map((run) => run.text).join("");

test("entities are read once in text and not at all in code", () => {
  assert.equal(words("a &lt;b&gt; &amp; c"), "a <b> & c");
  assert.equal(words("write &amp;lt; for it"), "write &lt; for it");
  assert.equal(words("`&lt;b&gt; &amp;&amp;`"), "&lt;b&gt; &amp;&amp;");
});

test("a task list shows which items are done, in characters the font has", () => {
  const [list] = markdownToContent("- [x] signed\n- [ ] open\n- plain");
  assert.deepEqual(list.ul.map((item) => item.text.map((run) => run.text ?? run).join("")), ["[x] signed", "[ ] open", "plain"]);
});

test("an ordered list keeps the number it starts at, zero included", () => {
  assert.deepEqual(["0. a", "1. a", "7. a"].map((markdown) => markdownToContent(markdown)[0].start), [0, 1, 7]);
});

test("only web links are live in the PDF, and raw HTML blocks are left out", () => {
  const [paragraph, ...rest] = markdownToContent("[a](javascript:alert) [b](file:///etc/passwd) [c](https://karant.ai)\n\n<script>x</script>\n");
  assert.deepEqual(paragraph.text.filter((run) => run.text.trim()).map((run) => [run.text, run.link]), [["a", undefined], ["b", undefined], ["c", "https://karant.ai"]]);
  assert.deepEqual(rest, []);
});

test("a table of short columns still fills the page width", () => {
  const widths = (markdown) => markdownToContent(markdown)[0].table.widths;
  assert.deepEqual(widths("| ID | State |\n|--|--|\n| R1 | done |"), ["auto", "*"]);
  assert.deepEqual(widths(`| ID | Text | N |\n|--|--|--|\n| R1 | ${"x".repeat(15)} | ${"y".repeat(14)} |`), ["auto", "*", "auto"]);
});

test("missing details show as a dash and never as undefined", () => {
  assert.equal(approverLine({}), "—");
  assert.equal(approverLine({ approver: { slackId: "U1", organisation: "Acme" } }), "U1, Acme");
  assert.deepEqual(breakableRuns(null), [{ text: "" }]);
  assert.deepEqual(documentType("other"), { code: "OTHER", name: "Project Document" });
  assert.equal(documentId({ projectId: "demo", stage: "srs" }), "DEMO-SRS");
  const definition = documentDefinition("# T", { projectId: "demo", stage: "srs", status: "approved" });
  assert.doesNotMatch(JSON.stringify(definition), /undefined|null/);
  assert.equal(definition.content.at(-1).text[0].text, "T");
});

test("a document with every kind of block renders to a PDF", async () => {
  const markdown = "# T\n\n0. zero\n1. one\n\n- [x] done\n- [ ] open\n-\n\n> quote\n\n---\n\n| A | B |\n|--|--|\n| `x` | y |\n\n```mermaid\ngraph TD\n```\n\n![logo](x.png)\n";
  const pdf = await renderDocumentPdf(markdown, { projectId: "demo", stage: "srs", status: "draft", pr: 3 });
  assert.equal(pdf.bytes.subarray(0, 5).toString(), "%PDF-");
  assert.equal(pdf.documentId, "DEMO-SRS-PR3");
  assert.equal(pdf.title, "T (DEMO-SRS-PR3)");
});

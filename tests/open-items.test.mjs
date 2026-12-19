import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { keptOpenItemsFile, openItemsFile } from "../lib/github.mjs";
import { addOpenItem, annotateGateCards, assertOpenItemsResolved, decisionCounts, decisionsSection, DEFAULTS_CATALOGUE, itemsDueAt, openItemsSection, parseOpenItems, registerLosses, resolveOpenItem, seedOpenItems, validateOpenItems, withRegister } from "../lib/open-items.mjs";
import { gateFailureText, handleGateClick, renderGateCard } from "../lib/slack-gate.mjs";
import { signSlackRequest } from "../lib/slack-signature.mjs";
import { gateGithub, pullFixture } from "./gate-harness.mjs";

const ANAK = "U0CFRUV378D";
const HEAD = "a".repeat(40);
const AGENTS = ["tor", "project-planner", "specification", "architecture", "planning", "implementation", "tester", "acceptance", "release", "closure"];

test("setup seeds the register from the defaults catalogue, all open, with proposals", () => {
  const seeded = seedOpenItems("demo");
  const checked = validateOpenItems(seeded);
  assert.deepEqual(checked.errors, []);
  assert.equal(checked.items.length, DEFAULTS_CATALOGUE.length);
  assert.ok(checked.items.every((item) => item.status === "open" && item.raisedIn === "setup"));
  const hosting = checked.items.find((item) => /UAT environment is hosted/.test(item.summary));
  assert.equal(hosting.neededBy, "architecture");
  assert.match(hosting.proposed, /Vercel/);
  assert.ok(checked.items.some((item) => item.neededBy === "project-plan" && /production deployment/.test(item.summary)));
});

test("an item is due at the gate of the phase that needs it and at every later gate", () => {
  const items = parseOpenItems(seedOpenItems("demo"));
  assert.deepEqual(itemsDueAt(items, "tor"), []);
  assert.ok(itemsDueAt(items, "project-plan").every((item) => item.neededBy === "project-plan"));
  assert.ok(itemsDueAt(items, "srs").some((item) => item.neededBy === "srs"));
  assert.equal(itemsDueAt(items, "srs").some((item) => item.neededBy === "architecture"), false);
  assert.equal(itemsDueAt(items, "closure").length, items.length);
  assert.deepEqual(itemsDueAt(items, "setup"), []);
});

test("only a person resolves an item, with the decision, their Slack id, and the date", () => {
  const seeded = seedOpenItems("demo");
  assert.throws(() => resolveOpenItem(seeded, "demo", { id: "OI-005", decision: "Node 24", decidedBy: "agent", on: "2026-12-01" }), /only by a person/);
  assert.throws(() => resolveOpenItem(seeded, "demo", { id: "OI-005", decision: " ", decidedBy: ANAK, on: "2026-12-01" }), /needs the decision/);
  const resolved = resolveOpenItem(seeded, "demo", { id: "OI-005", decision: "Node 24 | LTS", decidedBy: ANAK, on: "2026-12-01" });
  assert.equal(resolved.item.decision, "Node 24, LTS");
  assert.equal(resolved.item.decidedBy, `${ANAK} 2026-12-01`);
  assert.deepEqual(validateOpenItems(resolved.text).errors, []);

  const added = addOpenItem(resolved.text, "demo", { neededBy: "uat", summary: "Client feedback channel", raisedIn: "srs" });
  assert.equal(added.item.id, `OI-${String(DEFAULTS_CATALOGUE.length + 1).padStart(3, "0")}`);
  assert.throws(() => addOpenItem(resolved.text, "demo", { neededBy: "later", summary: "x" }), /unknown phase/);

  const forged = resolved.text.replace(`decided-by: ${ANAK} 2026-12-01`, "decided-by: the agent");
  assert.ok(validateOpenItems(forged).errors.includes("OI-005 is resolved without decided-by (the deciding person's Slack id and the date)"));
  assert.ok(validateOpenItems(`${resolved.text}- OI-099 broken line\n`).errors.includes("a line starting with - OI- is not in the register format"));
  assert.throws(() => openItemsFile("demo", forged), /Refusing the open-items register/);
  assert.deepEqual(openItemsFile("demo", resolved.text).map((file) => file.path), ["projects/demo/open-items.md"]);
  assert.deepEqual(openItemsFile("demo", ""), []);
});

test("the gate card shows the items due by its gate", async () => {
  const seeded = seedOpenItems("demo");
  assert.match(openItemsSection(seeded, "project-plan"), /Open items due by this gate: 3\.\* Approve is refused until they are resolved/);
  assert.match(openItemsSection(seeded, "tor"), /^\*Open items:\* none due at this gate \(15 for later gates\)\.$/m);
  assert.equal(openItemsSection(null, "tor"), null);
  const card = renderGateCard({ projectId: "demo", stage: "architecture", repo: "o/r", pr: 12, headSha: HEAD });
  const reads = [];
  const [annotated] = await annotateGateCards([card], async (target) => {
    reads.push(target);
    return seeded;
  });
  assert.deepEqual(reads, [{ stage: "architecture", pr: 12, headSha: HEAD, projectId: "demo", repo: "o/r" }]);
  const at = annotated.blocks.findIndex((block) => block.block_id === "gate:links");
  assert.match(annotated.blocks[at - 1].text.text, /OI-008 Where the UAT environment is hosted \(proposed: Vercel preview deployment \(D-1\)\)/);
  const [untouched] = await annotateGateCards([card], async () => null);
  assert.deepEqual(untouched, card);
  const [failed] = await annotateGateCards([card], async () => {
    throw new Error("GitHub down");
  });
  assert.deepEqual(failed, card);
});

test("an Approve is refused, and nothing recorded, while an item due by the gate is open", async () => {
  const seeded = seedOpenItems("demo");
  const read = async () => seeded;
  await assert.rejects(() => assertOpenItemsResolved(read, { projectId: "demo", stage: "project-plan", ref: HEAD }), /^Error: approval refused: open items due by the project-plan gate are not resolved: OI-001/);
  await assertOpenItemsResolved(read, { projectId: "demo", stage: "tor", ref: HEAD });
  await assertOpenItemsResolved(async () => null, { projectId: "demo", stage: "closure", ref: HEAD });
  await assertOpenItemsResolved(read, { projectId: "demo", stage: "setup", ref: HEAD });
  assert.match(gateFailureText("approval refused: open items due by the srs gate are not resolved: OI-004 Users"), /^Gate did not record the approval: .*Answer them in this thread/);

  const harness = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: "c".repeat(40) }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "draft" }, files: [] }] },
    contents: { [`${HEAD}:projects/demo/open-items.md`]: seeded },
  });
  const now = Date.parse("2026-11-14T08:00:00.000Z");
  const value = JSON.stringify({ projectId: "demo", stage: "project-plan", pr: 12, headSha: HEAD, action: "approve", repo: "o/r" });
  const timestamp = String(Math.floor(now / 1000));
  await assert.rejects(
    () =>
      handleGateClick({
        actionId: "gate:approve",
        value,
        actor: { id: ANAK, isBot: false, teamId: "T0TEAM" },
        channelId: "C0CG6SG8PNW",
        messageTs: "1700000000.000100",
        threadTs: "1700000000.000100",
        ciWait: { timeoutMs: 0 },
        rawBody: value,
        requestTimestamp: timestamp,
        signature: signSlackRequest({ signingSecret: "s", timestamp, rawBody: value }),
        now,
        env: { SLACK_SIGNING_SECRET: "s" },
        client: harness.client,
        allowedUserIds: [ANAK],
        allowedChannelIds: ["C0CG6SG8PNW"],
        loadProjectUsers: async () => [ANAK],
      }),
    /approval refused: open items due by the project-plan gate/,
  );
  assert.equal((harness.state.comments[12] ?? []).length, 0);
  assert.equal(harness.state.merges.length, 0);
});

test("every phase agent has the same open_items tool and is told to use it", async () => {
  const first = await readFile(`agents/${AGENTS[0]}/agent/tools/open_items.ts`, "utf8");
  for (const agent of AGENTS) {
    assert.match(await readFile(`agents/${agent}/agent/core.md`, "utf8"), /## Open items/, agent);
    if (agent === "specification") continue;
    assert.equal(await readFile(`agents/${agent}/agent/tools/open_items.ts`, "utf8"), first, agent);
  }
  assert.match(first, /^export \{ default \} from "\.\.\/\.\.\/\.\.\/\.\.\/lib\/tools\/open_items\.js";$/m);
  const shared = await readFile("lib/tools/open_items.ts", "utf8");
  // CD-045: an item is resolved only by someone who may work in the project.
  assert.match(shared, /\(await workersOf\(ctx, input\.projectId\)\)\.includes\(input\.decidedBy\)/);
  // Every read and change of the register goes through the queue.
  assert.match(shared, /return withRegister\(path, async \(\) => \{\n\s+const text = await read\(sandbox, path\);/);
  assert.equal(shared.match(/writeTextFile\(\{ path, content/g)?.length, 2);
});

// Live 2026-12-11 (lunch-poll-runner-1): the owner confirmed three items in
// one answer, the agent resolved them in three calls made together, and one
// stayed open, because each call wrote back the register it had read.
test("changes asked for together are all kept: one register change at a time", async () => {
  const base = seedOpenItems("demo");
  const ids = parseOpenItems(base).slice(0, 3).map((item) => item.id);
  const sandboxWith = (text) => {
    let content = text;
    const pause = () => new Promise((resolve) => setImmediate(resolve));
    return {
      readTextFile: async () => {
        await pause();
        return content;
      },
      writeTextFile: async ({ content: next }) => {
        await pause();
        content = next;
      },
      text: () => content,
    };
  };
  const resolveIn = (sandbox, id) => async () => {
    const text = await sandbox.readTextFile({ path: "projects/demo/open-items.md" });
    const resolved = resolveOpenItem(text, "demo", { id, decision: "As proposed", decidedBy: ANAK, on: "2026-12-11" });
    await sandbox.writeTextFile({ path: "projects/demo/open-items.md", content: resolved.text });
  };
  const statuses = (sandbox) => parseOpenItems(sandbox.text()).filter((item) => ids.includes(item.id)).map((item) => item.status);
  // Without the queue the last write wins.
  const racing = sandboxWith(base);
  await Promise.all(ids.map((id) => resolveIn(racing, id)()));
  assert.ok(statuses(racing).filter((status) => status === "resolved").length < ids.length);
  // Through the queue every change lands.
  const queued = sandboxWith(base);
  await Promise.all(ids.map((id) => withRegister("projects/demo/open-items.md", resolveIn(queued, id))));
  assert.deepEqual(statuses(queued), ["resolved", "resolved", "resolved"]);
});

test("a change that fails does not hold up the next one", async () => {
  const key = "projects/queue-failure/open-items.md";
  await assert.rejects(withRegister(key, async () => {
    throw new Error("no open item OI-999");
  }), /no open item OI-999/);
  assert.equal(await withRegister(key, async () => "next"), "next");
});

test("the Specification agent reads the register; only the SRS Writer changes it", async () => {
  // Live 2026-11-30: after the SRS pull request was open, the Specification
  // agent added an item and reported a block the gate never saw.
  const root = await readFile("agents/specification/agent/tools/open_items.ts", "utf8");
  assert.match(root, /action: z\.enum\(\["list"\]\)/);
  assert.doesNotMatch(root, /writeTextFile|addOpenItem|resolveOpenItem/);
  // The writer has the full tool: the shared file, re-exported from its deeper folder.
  const shared = await readFile(`agents/${AGENTS[0]}/agent/tools/open_items.ts`, "utf8");
  const writer = await readFile("agents/specification/agent/subagents/srs-writer/tools/open_items.ts", "utf8");
  assert.equal(writer, shared.replaceAll('"../../../../lib/', '"../../../../../../lib/'));
});

test("the SRS Writer's questions are limited per run, and an unknown count fails closed", async () => {
  const { admitQuestion, capReachedResult, countUnknownResult, QUESTION_CAP } = await import("../lib/question-budget.mjs");
  assert.equal(QUESTION_CAP, 24);
  assert.deepEqual(admitQuestion(0), { ok: true, asked: 1, remaining: 23 });
  assert.deepEqual(admitQuestion(23), { ok: true, asked: 24, remaining: 0 });
  assert.deepEqual(admitQuestion(24), { ok: false, asked: 24, remaining: 0, reason: "cap-reached" });
  // W0-4: a count that is missing or not a whole number is unknown, never 0.
  for (const unknown of [Number.NaN, undefined, null, -1, 2.5, "3"]) {
    assert.deepEqual(admitQuestion(unknown), { ok: false, asked: null, remaining: 0, reason: "count-unknown" }, String(unknown));
  }
  assert.match(capReachedResult().message, /Do not ask again\. Record each decision you still need with open_items add/);
  assert.match(countUnknownResult().message, /cannot be read, so whether you are still under the limit of 24 is unknown, and the question was not sent\. Do not ask again\. Record each decision/);
  assert.equal(countUnknownResult().status, "limit-reached");
  const tool = await readFile("agents/specification/agent/subagents/srs-writer/tools/ask_question.ts", "utf8");
  assert.match(tool, /if \(!admitted\.ok\) return admitted\.reason === "count-unknown" \? countUnknownResult\(\) : capReachedResult\(\);/);
  assert.match(tool, /text === null \? 0 :/, "only a counter file that does not exist yet counts as no question");
  assert.match(tool, /\} catch \{\n    return unknown;\n  \}/, "a count that cannot be read or written refuses the question");
  assert.doesNotMatch(tool, /return true;/);
});

test("a pull request may add and resolve items, never drop or replace the project's existing ones", async () => {
  // Live 2026-11-30 (pull request #167): the architecture agent had no
  // register in its workspace, started a new one, and its pull request
  // replaced eleven items with four.
  const base = seedOpenItems("demo");
  const fresh = addOpenItem("", "demo", { neededBy: "architecture", summary: "Runtime and version", raisedIn: "architecture" }).text;
  assert.match(registerLosses(base, fresh).join("; "), /OI-001 was replaced by a different item; OI-002 is missing/);

  const added = addOpenItem(base, "demo", { neededBy: "architecture", summary: "Web framework", raisedIn: "architecture" }).text;
  const resolved = resolveOpenItem(added, "demo", { id: "OI-001", decision: "The PM", decidedBy: ANAK, on: "2026-11-30" }).text;
  assert.deepEqual(registerLosses(base, resolved), []);
  // A recorded decision cannot be rewritten or reopened later.
  const rewritten = resolved.replace("decision: The PM", "decision: Someone else");
  assert.match(registerLosses(resolved, rewritten).join(), /OI-001 had its recorded decision changed/);
  assert.deepEqual(registerLosses("", base), []);

  const client = { owner: "o", repo: "r", request: async (method, path) => (path.includes("/contents/") ? { encoding: "base64", content: Buffer.from(base).toString("base64"), type: "file" } : null) };
  await assert.rejects(() => keptOpenItemsFile(client, { projectId: "demo", baseBranch: "main", openItems: fresh }), /does not keep the project's existing items .*Load the project's register first/);
  assert.equal((await keptOpenItemsFile(client, { projectId: "demo", baseBranch: "main", openItems: resolved })).length, 1);
  assert.deepEqual(await keptOpenItemsFile(client, { projectId: "demo", baseBranch: "main", openItems: "" }), []);
});

test("every phase loader puts the register in the agent's workspace", async () => {
  const { readdir } = await import("node:fs/promises");
  for (const agent of AGENTS) {
    const tools = (await readdir(`agents/${agent}/agent/tools`)).filter((name) => /^load.*\.ts$/.test(name));
    assert.ok(tools.length > 0, agent);
    for (const tool of tools) {
      const text = await readFile(`agents/${agent}/agent/tools/${tool}`, "utf8");
      // Either every project file is written, or the register is written by name.
      assert.match(text, /writeLoadedFiles\(|Object\.entries\(|REGISTER_FILE/, `${agent}/${tool}`);
    }
  }
});

test("a project needs a walkthrough link at UAT and a production link at closure, and the card shows what was decided", () => {
  // Owner's decision D-2: the approver gets a link to walk through the product.
  const seeded = seedOpenItems("demo");
  const items = parseOpenItems(seeded);
  const uat = items.find((item) => /UAT build can be walked through/.test(item.summary));
  const production = items.find((item) => /production deployment; or why/.test(item.summary));
  assert.equal(uat.neededBy, "uat");
  assert.equal(production.neededBy, "closure");
  // Open: the UAT gate is refused. The same item does not block an earlier gate.
  assert.ok(itemsDueAt(items, "uat").some((item) => item.id === uat.id));
  assert.ok(!itemsDueAt(items, "testing").some((item) => item.id === uat.id));
  // Resolved: the card shows the link, or the reason there is none.
  const answered = resolveOpenItem(seeded, "demo", { id: uat.id, decision: "https://demo-uat.example.app, sign in as demo@example.com", decidedBy: ANAK, on: "2026-12-01" }).text;
  // L-112: the card counts the decision; the list for the phase document holds it in full.
  assert.match(openItemsSection(answered, "uat"), /\*Decisions for this gate: 1\*  ·  1 had no default/);
  assert.match(decisionsSection(answered, "uat"), new RegExp(`- \\*\\*${uat.id}\\*\\* \\(no company default\\): The link where the UAT build can be walked through.*\\*\\*Decision:\\*\\* https://demo-uat\\.example\\.app, sign in as demo@example\\.com\\. Decided by`));
  // A decision for another gate is not counted on this one.
  assert.doesNotMatch(openItemsSection(answered, "testing"), /Decisions for this gate/);
  assert.equal(decisionsSection(answered, "testing"), null);
});

test("Neon is the proposed default for storage, still a proposal for the person to confirm", () => {
  // Owner's decision, 2026-11-30.
  const storage = parseOpenItems(seedOpenItems("demo")).find((item) => /stores its data/.test(item.summary));
  assert.equal(storage.neededBy, "architecture");
  assert.equal(storage.status, "open");
  assert.match(storage.proposed, /^Neon Postgres in Singapore, created by karant.ai for this project: a production branch for production and a preview branch for UAT and the other previews$/);
});

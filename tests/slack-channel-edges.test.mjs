// The Slack channel of the specification phase agent, run for real: who is
// refused, what they are told, and that nothing else happens. The other tests
// of that channel read its source text; these call its handlers. The database, the
// permission check, GitHub and Slack are fakes, put in place by module hooks.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { beforeEach, mock, test } from "node:test";
import { fileURLToPath } from "node:url";

const TEAM = "T1";
const CHANNEL = "C1";
const PERSON = "U1";
const THREAD = "1700000000.000100";
const PROJECT = "booking-page";
const WEB_CHANNEL = `web:${PROJECT}`;

// What the fakes answer and what they were asked, new for each test.
let world;
globalThis.slackChannelEdges = {
  store: () => world.store,
  policy: (input) => {
    world.asked.push(input);
    return world.decide(input);
  },
  setup: (method, args) => {
    world.setupCalls.push([method, ...args]);
    return world.setup[method]?.(...args) ?? null;
  },
  connections: () => world.connections,
  request: (method, body) => {
    world.sent.push({ method, body });
    return world.answer(method, body);
  },
  github: () => {
    world.githubCalls += 1;
    throw new Error("GitHub is not reachable in this test");
  },
};

const lib = (path) => new URL(`../lib/${path}`, import.meta.url).href;
// A module with the real one's exports, some of them replaced.
const replaced = (real, source) => `export * from ${JSON.stringify(`${real}?real`)};\nconst edges = globalThis.slackChannelEdges;\n${source}`;
const FAKES = new Map([
  [lib("platform-db.mjs"), "export const databaseConfigured = () => true;\nexport const platform = async () => edges.store();"],
  [lib("web-thread-live.mjs"), "export const webThreadRequest = async (method, body) => edges.request(method, body);"],
  [lib("github-token.ts"), "export const createGateGithubClient = async () => edges.github();"],
  [
    lib("access.ts"),
    `export const accessPolicy = () => async (input) => edges.policy(input);
     export const projectSetup = new Proxy({}, { get: (_, method) => async (...args) => edges.setup(method, args) });
     export const orgSettings = { connections: async () => edges.connections() };`,
  ],
]);
const CHANNEL_LIBRARY = "eve/channels/slack";

registerHooks({
  resolve(specifier, context, next) {
    // The channel library returns what it was given, so its handlers can be called.
    if (specifier === CHANNEL_LIBRARY && context.parentURL?.endsWith("/agents/specification/agent/channels/slack.ts")) return { url: "fake:channel-library", format: "module", shortCircuit: true };
    let wanted = specifier;
    if (specifier.startsWith(".") && specifier.endsWith(".js")) {
      const typescript = new URL(specifier.replace(/\.js$/, ".ts"), context.parentURL);
      if (!existsSync(new URL(specifier, context.parentURL)) && existsSync(typescript)) wanted = typescript.href;
    }
    return next(wanted, context);
  },
  load(url, context, next) {
    if (url === "fake:channel-library") return { format: "module", shortCircuit: true, source: "export const slackChannel = (handlers) => handlers;\nexport const defaultSlackAuth = () => ({ principalId: \"from-slack\" });" };
    // The build of a phase agent imports its instructions as text.
    if (new URL(url).pathname.endsWith(".md")) return { format: "module", shortCircuit: true, source: `export default ${JSON.stringify(readFileSync(fileURLToPath(url), "utf8"))};` };
    if (FAKES.has(url)) return { format: "module", shortCircuit: true, source: replaced(url, FAKES.get(url)) };
    return next(url, context);
  },
});

const { default: channel, webRuns, webSetup, agentSetup } = await import("../agents/specification/agent/channels/slack.ts");

// The channel writes trace lines and errors to the console; nothing may reach the network.
mock.method(console, "log", () => undefined);
mock.method(console, "error", () => undefined);
mock.method(globalThis, "fetch", async () => {
  throw new Error("no network in this test");
});

const allowed = { allowed: true, reason: null, org: { name: "Acme" } };
// A permission check that refuses one action and allows the rest.
const refusing = (action, reason = "your role does not include this") => (input) => (input.action === action ? { allowed: false, reason, org: { name: "Acme" } } : allowed);

beforeEach(() => {
  world = {
    asked: [],
    sent: [],
    setupCalls: [],
    setup: {},
    connections: { lines: [] },
    githubCalls: 0,
    // Rows written to the project's run record.
    records: [],
    decide: () => allowed,
    answer: () => ({ ok: true, ts: "1700000001.000100", messages: [] }),
    store: {
      audit: async () => undefined,
      openGateCard: async () => null,
      openStepQuestion: async () => null,
      latestRunMessageOfKind: async () => null,
      addRunMessage: async (entry) => void world.records.push(entry),
    },
  };
});

// ctx as the channel library gives it: request() is Slack.
const slackContext = ({ mentioned = false, threadTs = THREAD } = {}) => ({
  slack: { teamId: TEAM, channelId: CHANNEL, threadTs, request: async (method, body) => globalThis.slackChannelEdges.request(method, body) },
  defaultAuth: { principalId: "default" },
  isBotMentioned: () => mentioned,
  isSubscribed: async () => true,
});
const message = (more = {}) => ({ ts: "1700000000.000200", threadTs: null, channelId: CHANNEL, text: "hello", author: { userId: PERSON, isBot: false }, raw: {}, attachments: [], ...more });
// What people see: every call to Slack but the reads.
const messagesSent = () => world.sent.filter((call) => call.method.startsWith("chat."));
const actionsAsked = () => world.asked.map((input) => input.action);
const whispered = (text, threadTs = THREAD) => ({ method: "chat.postEphemeral", body: { channel: CHANNEL, user: PERSON, text, ...(threadTs ? { thread_ts: threadTs } : {}) } });

// ── Messages ─────────────────────────────────────────────────────────────

test("a message from a bot, from nobody, or in a direct message is ignored before any permission is asked", async () => {
  const ctx = slackContext({ mentioned: true });
  assert.equal(await channel.onMessage(ctx, message({ author: { userId: "B1", isBot: true } })), null);
  assert.equal(await channel.onMessage(ctx, message({ author: null })), null);
  assert.equal(await channel.onMessage(ctx, message({ raw: { channel_type: "im" } })), null);
  assert.equal(await channel.onDirectMessage(ctx, message()), null);
  assert.equal(await channel.onMessageEdited(ctx, message()), null);
  assert.deepEqual(world.asked, []);
  assert.deepEqual(world.sent, []);
});

test("someone who is not a member is told so privately, and only when they mentioned the app", async () => {
  world.decide = refusing("member", "you are not a member here");
  assert.equal(await channel.onMessage(slackContext(), message()), null);
  assert.deepEqual(world.sent, []);

  assert.equal(await channel.onMessage(slackContext({ mentioned: true }), message()), null);
  assert.equal(world.sent.length, 1);
  assert.equal(world.sent[0].method, "chat.postEphemeral");
  assert.equal(world.sent[0].body.user, PERSON);
  assert.match(world.sent[0].body.text, /not a member of Acme/);
  assert.deepEqual(actionsAsked(), ["member", "member"]);
});

test("a non-member whose private note Slack refuses is answered under their own message", async () => {
  world.decide = refusing("member", "you are not a member here");
  world.answer = (method) => ({ ok: method !== "chat.postEphemeral" });
  await channel.onMessage(slackContext({ mentioned: true, threadTs: null }), message());
  assert.deepEqual(world.sent.map((call) => call.method), ["chat.postEphemeral", "chat.postMessage"]);
  assert.equal(world.sent[1].body.thread_ts, "1700000000.000200");
});

test("the permission check is given the message's own place and person", async () => {
  world.decide = refusing("member", null);
  await channel.onMessage(slackContext(), message());
  assert.deepEqual(world.asked, [{ teamId: TEAM, channelId: CHANNEL, userId: PERSON, action: "member", projectId: null }]);
});

test("a debug run asked for by someone who may not start one starts nothing", async () => {
  world.decide = refusing("debug.start");
  assert.equal(await channel.onMessage(slackContext({ mentioned: true }), message({ text: `<@UBOT> debug implementation from ${PROJECT}` })), null);
  assert.deepEqual(actionsAsked(), ["member", "debug.start"]);
  assert.deepEqual(messagesSent().map(({ method, body }) => [method, body.text]), [["chat.postMessage", "Only an organisation admin can start a debug run. Nothing was started."]]);
  assert.equal(world.githubCalls, 0);
});

// A reply in the thread of a project: the project is named by the message.
const inProject = (text) => message({ threadTs: THREAD, text });
const binding = { ok: true, messages: [{ ts: THREAD, bot_id: "B1", text: `Project \`${PROJECT}\`` }] };

test("a reply by someone who may not reply in the project is refused privately and the project is not read", async () => {
  world.decide = refusing("thread.reply");
  assert.equal(await channel.onMessage(slackContext({ mentioned: true }), inProject(`Project \`${PROJECT}\` please continue`)), null);
  assert.deepEqual(world.asked.at(-1), { teamId: TEAM, channelId: CHANNEL, userId: PERSON, action: "thread.reply", projectId: PROJECT });
  assert.deepEqual(messagesSent(), [whispered("I can't act on that: your role does not include this.")]);
  assert.equal(world.githubCalls, 0);
});

test("a project that cannot be read is said in the thread, and the message reaches no one", async () => {
  assert.equal(await channel.onMessage(slackContext({ mentioned: true }), inProject(`Project \`${PROJECT}\` please continue`)), null);
  const said = messagesSent();
  assert.equal(said.length, 1);
  assert.equal(said[0].method, "chat.postMessage");
  assert.equal(said[0].body.thread_ts, THREAD);
  assert.match(said[0].body.text, /could not read project `booking-page` just now, so your message was not passed on \(GitHub is not reachable in this test\)/);
});

test("a thread in no project goes to the phase agent only when it is subscribed or mentions the app", async () => {
  const reply = message({ threadTs: THREAD });
  assert.deepEqual(await channel.onMessage(slackContext({ mentioned: true }), reply), { auth: { principalId: "from-slack" } });

  const subscribed = await channel.onMessage(slackContext(), reply);
  assert.equal(subscribed.status, "deferred");
  assert.match(subscribed.guidance, /^You are continuing an existing specification thread\./);

  assert.equal(await channel.onMessage({ ...slackContext(), isSubscribed: async () => false }, reply), null);
  assert.deepEqual(messagesSent(), []);
});

// ── Presses ──────────────────────────────────────────────────────────────

const optionPress = {
  actionId: "phase_answer:0",
  value: JSON.stringify({ kind: "phase-answer", agent: "specification", sessionId: "s1", interactionId: "s1-ask-1", optionId: "yes" }),
  label: "Yes",
  messageTs: "1700000000.000300",
  user: { id: PERSON },
};

test("an answer pressed by someone who is not a member changes nothing", async () => {
  world.decide = refusing("member");
  assert.equal(await channel.onInteraction(optionPress, slackContext()), undefined);
  assert.deepEqual(world.sent, []);
  assert.deepEqual(world.records, []);
});

test("an answer whose acted-for record cannot be written is not passed on, and the person is told", async () => {
  // The fake store has none of the methods the record needs, so writing it fails.
  world.answer = (method) => (method === "conversations.replies" ? binding : { ok: true, ts: "1700000001.000100" });
  assert.equal(await channel.onInteraction(optionPress, slackContext()), undefined);
  assert.deepEqual(messagesSent(), [whispered("Nothing was done: the record of who acted could not be saved. Try again in a minute.")]);
  assert.deepEqual(world.records, []);
});

test("answers sent from a question form need membership", async () => {
  const ctx = slackContext();
  assert.deepEqual(await channel.onAnswers(ctx, { user: { id: PERSON } }), { auth: { principalId: "default" } });
  world.decide = refusing("member");
  assert.equal(await channel.onAnswers(ctx, { user: { id: PERSON } }), null);
});

// ── A delegate agent's answer on the web ─────────────────────────────────

const webAt = { teamId: null, channelId: WEB_CHANNEL, threadTs: THREAD, slackUserId: PERSON, name: "Ann", projectId: PROJECT };
const openQuestion = (more = {}) => ({ agent: "specification", seq: 5, structured: { interactionId: "s1-ask-1", options: [{ id: "a", label: "Weekly" }] }, ...more });
const withQuestion = (question, card = null) => {
  world.store.latestRunMessageOfKind = async (_, kind) => (kind === "question" ? question : card);
};
const refusedAnswer = async (given, said) => {
  assert.deepEqual(await webRuns.answer({ ...webAt, choice: "", phase: "srs", ...given }), { said: [said], started: false });
  assert.deepEqual(world.sent, []);
  assert.deepEqual(world.records, []);
};
const NO_SUCH_CHOICE = "No open question of this step has that choice. Read the thread for the question and copy one of its choices exactly.";

test("an answer that is both a choice and typed is refused", async () => {
  withQuestion(openQuestion());
  await refusedAnswer({ choice: "Weekly", typed: "Weekly" }, "A phase agent's question takes either one of its choices or, when it offers none, a typed answer: send one of the two. Nothing was answered.");
});

test("a choice the open question does not offer, or that came before a newer card, answers nothing", async () => {
  withQuestion(openQuestion());
  await refusedAnswer({ choice: "weekly" }, NO_SUCH_CHOICE);
  withQuestion(openQuestion(), { seq: 6 });
  await refusedAnswer({ choice: "Weekly" }, NO_SUCH_CHOICE);
  withQuestion(null);
  await refusedAnswer({ choice: "Weekly" }, NO_SUCH_CHOICE);
});

test("an answer given for one step does not answer another step's question", async () => {
  const said = "The open question was asked by another step than architecture, which this answer was given for. Nothing was answered.";
  withQuestion(openQuestion());
  await refusedAnswer({ choice: "Weekly", phase: "architecture" }, said);
  withQuestion(openQuestion({ structured: { interactionId: "s1-ask-1", options: [] } }));
  await refusedAnswer({ typed: "Every week", phase: "architecture" }, said);
});

test("a typed answer needs an open question, and one that offers no choices", async () => {
  await refusedAnswer({ typed: "Every week" }, "No question of a phase agent is open in this project. Nothing was answered.");
  withQuestion(openQuestion());
  await refusedAnswer({ typed: "Every week" }, "The open question offers choices: answer with one of them, copied exactly, as choice. Nothing was answered.");
});

test("the step runner's question is answered only for its own step and with a choice it offers", async () => {
  world.store.openStepQuestion = async () => ({ project_key: PROJECT, stage: "closure", options: [{ label: "Close" }] });
  await refusedAnswer({ choice: "Close", phase: "srs" }, "The open question is of the Closure step, not srs, which this answer was given for. Nothing was answered.");
  await refusedAnswer({ choice: "Reopen", phase: "closure" }, "The open question of this step has no such choice. Copy one of its choices exactly. Nothing was answered.");
});

// ── Setting up a project on the web ──────────────────────────────────────

const setupAt = { teamId: "", channelId: "web:setup-1", slackUserId: PERSON };
const setupView = (setup = {}, more = {}) => ({
  workflow: "iso",
  steps: [{ stage: "srs", title: "SRS" }],
  team: [{ slackId: PERSON, stages: ["srs"] }],
  candidates: [],
  setup: { id: "set-1", status: "open", step: "create", workflow: "iso", web_input: "# Booking page", project_name: null, ...setup },
  ...more,
});
const setupChanges = () => world.setupCalls.filter(([method]) => method !== "view");

test("Create is refused without the terms of reference, without a first approver, and on a closed setup", async () => {
  world.setup.view = () => setupView({ web_input: null });
  assert.deepEqual(await webSetup.create(setupAt, THREAD, PROJECT), { problem: "Give the terms of reference first." });

  world.setup.view = () => setupView({}, { team: [{ slackId: PERSON, stages: [] }] });
  const { blocker, ...rest } = await webSetup.create(setupAt, THREAD, PROJECT);
  assert.match(blocker, /^Nobody is allowed to approve SRS, the first step\./);
  assert.deepEqual(rest, {});

  for (const status of ["creating", "done", "cancelled"]) {
    world.setup.view = () => setupView({ status });
    assert.deepEqual(await webSetup.create(setupAt, THREAD, PROJECT), { problem: "This setup is closed: the project is being created, was created, or the setup was cancelled." });
  }
  // A failed creation is tried again only under the name it failed with.
  world.setup.view = () => setupView({ status: "failed", step: "failed", project_name: "another-name" });
  assert.deepEqual(await webSetup.create(setupAt, THREAD, PROJECT), { problem: "This setup is closed: the project is being created, was created, or the setup was cancelled." });

  assert.deepEqual(setupChanges(), []);
  assert.equal(world.githubCalls, 0);
});

test("a setup is cancelled once: a closed one is left as it is", async () => {
  world.setup.view = () => setupView();
  assert.deepEqual(await webSetup.cancel(setupAt, THREAD), { cancelled: true });
  assert.deepEqual(setupChanges(), [["update", "set-1", { status: "cancelled" }]]);
  assert.deepEqual(world.sent.map((call) => call.method), ["chat.postMessage", "chat.update"]);

  world.setupCalls = [];
  world.sent = [];
  world.setup.view = () => setupView({ status: "cancelled" });
  assert.deepEqual(await webSetup.cancel(setupAt, THREAD), { problem: "This setup can no longer be cancelled: the project is being created or exists." });
  assert.deepEqual(setupChanges(), []);
  assert.deepEqual(world.sent, []);
});

test("a setup nobody knows is refused by every step that would change it", async () => {
  const unknown = { message: "this setup is not known any more" };
  await assert.rejects(webSetup.input(setupAt, THREAD, { text: "x", source: "a.md" }), unknown);
  await assert.rejects(webSetup.plan(setupAt, THREAD), unknown);
  await assert.rejects(webSetup.create(setupAt, THREAD, PROJECT), unknown);
  await assert.rejects(webSetup.cancel(setupAt, THREAD), unknown);
  await assert.rejects(webSetup.check(setupAt, THREAD), unknown);
  assert.equal(await webSetup.view(setupAt, THREAD), null);
  assert.deepEqual(setupChanges(), []);
  assert.deepEqual(world.sent, []);
});

test("a name with nothing usable in it is refused and not saved", async () => {
  world.setup.view = () => setupView();
  assert.deepEqual(await webSetup.plan(setupAt, THREAD, "!!!"), { problem: "That cannot be a name. Use letters, digits and hyphens, for example booking-page." });
  assert.deepEqual(setupChanges(), []);
});

test("a required connection that does not work keeps the setup at its first step", async () => {
  const lines = [{ key: "slack", label: "Slack", ok: true }, { key: "github", label: "GitHub", ok: false }];
  world.connections = { lines };
  world.setup.view = () => setupView({ step: "connections", workflow: null });
  assert.deepEqual(await webSetup.check(setupAt, THREAD), { threadTs: THREAD, setupId: "set-1", connections: lines, blocked: ["GitHub"] });
  assert.deepEqual(setupChanges(), []);

  world.connections = { lines: lines.map((line) => ({ ...line, ok: true })) };
  assert.deepEqual((await webSetup.check(setupAt, THREAD)).blocked, []);
  assert.deepEqual(setupChanges(), [["update", "set-1", { workflow: "iso", step: "input" }]]);
});

test("checking the connections again later does not move the setup back", async () => {
  world.connections = { lines: [{ key: "github", label: "GitHub", ok: true }] };
  world.setup.view = () => setupView({ step: "team" });
  await webSetup.check(setupAt, THREAD);
  assert.deepEqual(setupChanges(), []);
  assert.deepEqual(world.sent, []);
});

// ── A delegate agent finishing a setup ───────────────────────────────────

const complete = (workflow = "iso") => agentSetup.complete(webAt, { workflow });
const cardInThread = () => ({ ok: true, ts: "1700000001.000100", messages: [{ ts: "1700000000.000500", blocks: [{ type: "actions" }] }] });

test("a setup that is over, or was never there, is reported and nothing is pressed", async () => {
  assert.deepEqual(await complete(), { status: "unknown", steps: [], reason: "No project is being set up in this thread." });
  world.setup.view = () => setupView({ status: "done", project_name: PROJECT });
  assert.deepEqual(await complete(), { status: "created", steps: [], project: PROJECT });
  world.setup.view = () => setupView({ status: "cancelled" });
  assert.deepEqual(await complete(), { status: "cancelled", steps: [], reason: "This setup was cancelled." });
  world.setup.view = () => setupView({ status: "creating", project_name: PROJECT });
  assert.deepEqual(await complete(), { status: "creating", steps: [], project: PROJECT });
  assert.deepEqual(setupChanges(), []);
  assert.deepEqual(world.sent, []);
});

test("a setup a delegate agent cannot move says where it stands", async () => {
  world.setup.view = () => setupView({ step: "team" });
  assert.deepEqual(await complete(), { status: "stuck", steps: [], reason: 'The setup is at "team" and its card was not found in the thread.' });

  world.answer = cardInThread;
  world.setup.view = () => setupView({ step: "connections" });
  assert.deepEqual(await complete(), { status: "stuck", steps: [], reason: 'The setup is at "connections", which an AI agent does not do.' });
  world.setup.view = () => setupView({ step: "workflow" });
  assert.deepEqual(await complete("no-such-workflow"), { status: "stuck", steps: [], reason: 'There is no workflow "no-such-workflow".' });
  assert.deepEqual(setupChanges(), []);
});

test("a delegate agent names the person it acts for only on a team with no approvers", async () => {
  world.answer = cardInThread;
  const steps = [{ stage: "srs", title: "SRS" }, { stage: "architecture", title: "Architecture" }];
  // The AE role may approve the SRS and not the architecture.
  const candidates = [{ slackId: PERSON, role: "ae", stages: [] }];
  world.setup.setMember = () => ({ steps });

  // Someone chose an approver already: the first step has none, and that is said, not repaired.
  world.setup.view = () => setupView({ step: "team" }, { steps, candidates, team: [{ slackId: "U2", stages: ["architecture"] }] });
  const result = await complete();
  assert.equal(result.status, "stuck");
  assert.match(result.reason, /^Nobody is allowed to approve SRS/);
  assert.deepEqual(setupChanges(), []);

  world.setup.view = () => setupView({ step: "team" }, { steps, candidates, team: [] });
  await complete();
  assert.deepEqual(setupChanges(), [["setMember", { teamId: "", channelId: WEB_CHANNEL, userId: PERSON }, THREAD, PERSON, ["srs"]]]);
});

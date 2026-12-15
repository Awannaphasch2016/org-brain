// CD-043 (owner, 2026-12-05): how a request becomes a project.
//
//   1. Someone mentions the app in the channel and says what they want.
//   2. The app proposes a workflow definition. The person confirms it or
//      picks another. Naming the workflow in the message skips this step.
//   3. The chosen definition's onboarding says what it needs and ends at
//      Start. Nothing exists before Start: no project, no repository.
//
// This file is the part that no channel owns: which definitions a person may
// choose, what is proposed and why, and what each onboarding asks for. A
// channel (lib/onboarding-slack.mjs for Slack) only decides how that looks
// and how an answer comes back. It imports nothing that talks to a service.
import { ARMS, CAP_USD } from "./model-test-arms.mjs";
import { WORKFLOW_DEFINITIONS } from "./workflows.mjs";

// What each definition's onboarding tells the person. `start` says what
// pressing Start does. `needs` is shown before Start. `short` fits a
// dropdown option (75 characters at most in Slack).
export const ONBOARDING = Object.freeze({
  iso: Object.freeze({
    short: "Every phase with your approval, from terms of reference to release.",
    summary: "Every phase, each with your approval: terms of reference, requirements, design, plan, build, testing, acceptance, release.",
    needs: "The terms of reference (TOR), as a .md or .txt file or as text in this thread.",
    start: "Start opens the project's setup in this thread: the connections, the team, and the project's name. The project is created at the end of it.",
    adminOnly: false,
  }),
  prototype: Object.freeze({
    short: "Build straight from a short description, then test it.",
    summary: "Build straight from a short description, then test it. No documents first.",
    // Owner, 2026-12-06: it starts from a brief, which is saved as the
    // project's starting input. The build from it is not built yet (plan #324).
    needs: "A brief: what you want built, as text in this thread or as a .md or .txt file. Your message is the start; add anything else in this thread before you press Start.",
    start: "Start creates the project's repository and saves the brief in it. Nothing is built yet: how this workflow goes on from a brief is still to be decided.",
    adminOnly: false,
  }),
  // Owner, 2026-12-09: the two UI/UX workflows, offered side by side so the
  // same brief can be designed both ways and the Figma designs compared.
  "uiux-v1": Object.freeze({
    short: "Figma screens from a brief, drawn by the Claude Code designer.",
    summary: "UI/UX design from a brief, drawn in Figma by the designer (a Claude Code routine), then the hand-over and closure.",
    needs: "A brief: what the screens and flows are for, as text in this thread or as a .md or .txt file. Your message is the start; add anything else in this thread before you press Start.",
    start: "Start creates the project's repository, saves the brief in it, and starts the designer, which draws the screens in Figma from the brief. The approval card, with the Figma link, is posted in this thread when the design is ready.",
    adminOnly: false,
  }),
  uiux: Object.freeze({
    short: "Figma screens from a brief, designed and graded by Eve agents.",
    summary: "UI/UX design from a brief by Eve agents: a web design specification (SRS) for your approval, then the screens designed from it and graded, imported into Figma, then the hand-over and closure.",
    needs: "A brief: what the screens and flows are for, as text in this thread or as a .md or .txt file. Your message is the start; add anything else in this thread before you press Start.",
    start: "Start creates the project's repository, saves the brief in it, and starts the SRS: the agent writes the web design specification from the brief, has independent graders score it, and sends it to this thread for your approval. Once you approve it, the screens are designed and graded the same way, then imported into Figma, and their approval card comes with the Figma link.",
    adminOnly: false,
  }),
  // Owner, 2026-12-10: the UI/UX model test (lib/model-test.mjs), offered
  // only to those who may start a debug run, as a platform test is.
  ...Object.fromEntries(
    ARMS.map((arm) => [
      arm.workflow,
      Object.freeze({
        short: `Model test: UI/UX v2 with ${arm.label} in every step.`.slice(0, 75),
        summary: `UI/UX v2 (the SRS, then the screens, imported into Figma) with ${arm.label} in every step and subagent, through OpenRouter. Part of the UI/UX model test: its four workflows may spend at most $${CAP_USD} together. It ends when the screens are in Figma.`,
        needs: "A brief: what the screens and flows are for, as text in this thread or as a .md or .txt file. Use the same brief in all four model test workflows, and nothing confidential: some test models' hosts may keep what they are sent.",
        start: `Start creates the project's repository, saves the brief in it, and starts the SRS with ${arm.label}. A failed step is run again on its own, at most twice for this workflow, while the test's budget lasts.`,
        adminOnly: true,
      }),
    ]),
  ),
  debug: Object.freeze({
    short: "Run the build again on a copy of an existing project.",
    summary: "Run the build again on a copy of an existing project, to try the platform itself.",
    needs: "The project to copy. The run starts at Build.",
    start: "Start makes the copy and begins the build.",
    adminOnly: true,
  }),
});

// Plan #347: what the person who started a setup sent in its thread since a
// point in time: only their own messages count, and "Clear what I received"
// moves the point forward. messages: [{ ts, user, text, isBot, files }].
// Returns { text, files, firstTs, count }: count is the messages that hold text.
// user: one person, or the people whose messages count (owner, 2026-12-08,
// #379: anyone who may start a project can continue a setup).
export function setupRequestFrom(messages, { user, after = "" } = {}) {
  const from = Number(after) || 0;
  const users = new Set(Array.isArray(user) ? user : [user]);
  const mine = (messages ?? []).filter((message) => message && message.isBot !== true && users.has(message.user) && Number(message.ts) > from);
  const texts = mine.map((message) => writtenText(message.text)).filter(Boolean);
  return { text: texts.join("\n\n"), files: mine.flatMap((message) => message.files ?? []), firstTs: mine[0]?.ts ?? null, count: texts.length };
}

// The definitions a person may choose, in the order they are offered.
export function definitionsFor({ admin = false } = {}) {
  return Object.values(WORKFLOW_DEFINITIONS)
    .filter((definition) => ONBOARDING[definition.key] && (admin || !ONBOARDING[definition.key].adminOnly))
    .map((definition) => {
      const about = ONBOARDING[definition.key];
      const available = about.available !== false;
      return { key: definition.key, title: available ? definition.title : `${definition.title} (not available yet)`, short: about.short, summary: about.summary, available };
    });
}

function withoutMentions(text) {
  return String(text ?? "").replace(/<@[A-Z0-9]+(?:\|[^>]*)?>/gu, " ").replace(/\s+/g, " ").trim();
}

// What a person wrote, as a document: the mention of the app is taken out and
// the lines stay as they were written, so pasted terms of reference or a
// brief keep their headings and lists.
function writtenText(text) {
  return String(text ?? "").replace(/<@[A-Z0-9]+(?:\|[^>]*)?>/gu, "").split("\n").map((line) => line.replace(/[ \t]+$/g, "")).join("\n").replace(/^[ \t]+/, "").replace(/\n{3,}/g, "\n\n").trim();
}

const KEYS = Object.keys(ONBOARDING).sort((a, b) => b.length - a.length).join("|");
const NAMED = [
  new RegExp(`^(${KEYS})(?: workflow)?\\s*[:\\u2013\\u2014-]`, "i"),
  new RegExp(`\\b(${KEYS}) workflow\\b`, "i"),
  new RegExp(`\\bworkflow\\s*[:=]?\\s*(${KEYS})\\b`, "i"),
];

// The definition a message names outright ("Prototype: a booking page",
// "use the ISO workflow"), or null. Naming one skips the proposal.
export function namedDefinition(text) {
  const line = withoutMentions(text);
  for (const pattern of NAMED) {
    const match = line.match(pattern);
    if (match) return match[1].toLowerCase();
  }
  return null;
}

// What the app proposes for a message that names no workflow: { key, reason }.
// key is null when nothing in the message points to one; the person then
// chooses without a suggestion. Nothing is ever started from a proposal.
// Owner, 2026-12-10: words that point to a workflow win over an attached
// file. UI/UX and Prototype start from a brief, which can be a .md or .txt
// file, so "new UI/UX project" with its brief attached is offered UI/UX.
// A file with no other hint is taken for terms of reference.
export function proposeDefinition({ text, hasFile = false, admin = false } = {}) {
  const line = withoutMentions(text);
  if (/\b(tor|terms of reference|statement of work|requirements? document)\b/i.test(line)) return { key: "iso", reason: "your message mentions terms of reference" };
  if (admin && /\bdebug\b/i.test(line)) return { key: "debug", reason: "your message mentions a debug run" };
  // A definition that cannot start yet is never proposed.
  // Owner, 2026-12-09: two UI/UX workflows are offered; a message that asks
  // for screens is offered v1, the one that ran before v2, unless it names
  // Eve or v2. The person may choose the other.
  if (/\b(ui\s*\/?\s*ux|ux design|ui design|wireframes?|screen designs?|user flows?)\b/i.test(line)) {
    if (/\b(eve|v2)\b/i.test(line)) return { key: "uiux", reason: "your message asks for screens or flows, designed by Eve agents" };
    return { key: "uiux-v1", reason: "your message asks for screens or flows" };
  }
  if (ONBOARDING.prototype.available !== false && /\b(prototype|mock-?up|demo|proof of concept|poc|quick(?:ly)?|try out|experiment)\b/i.test(line)) return { key: "prototype", reason: "your message asks for something quick to try" };
  if (hasFile) return { key: "iso", reason: "your message has a file attached, which looks like terms of reference" };
  return { key: null, reason: null };
}

// Whether a definition's onboarding can end at Start today.
export function isDefinitionAvailable(key) {
  return Boolean(ONBOARDING[key]) && ONBOARDING[key].available !== false;
}

export function isDefinitionOffered(key, { admin = false } = {}) {
  return definitionsFor({ admin }).some((definition) => definition.key === key);
}

// What the person wrote for the project, from a thread: the first message
// and everything they or others added before Start, oldest first. Messages
// from apps are left out, and so is the mention itself.
// messages: [{ text, isBot, files }]. Returns { text, files }.
export function requestFrom(messages) {
  const written = (messages ?? []).filter((message) => message && message.isBot !== true);
  return {
    text: written.map((message) => writtenText(message.text)).filter(Boolean).join("\n\n"),
    files: written.flatMap((message) => message.files ?? []),
  };
}

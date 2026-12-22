import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { addedLines, avoidTerms, bannedMatchers, lintFile, linted, markdownProse, noAvoidTerms, scriptProse, undeclaredStatusWords } from "../lib/vocabulary-lint.mjs";

const GLOSSARY = `# Glossary

**Platform agent**:
A named AI worker that takes its work from the agent bus.
_Avoid_: agent (alone), bus agent, coding agent, session, bot

**Agent profile**:
A platform agent's own record.
_Avoid_: resume, agent memory

**Spend cap**:
_Avoid_: budget (alone), kill switch, quota

**Acted-for record**:
_Avoid_: ledger entry, audit row

**Spend reservation**:
_Avoid_: ledger entry (alone), pre-authorisation

**Suspend**:
_Avoid_: put to rest (for an identity), disable
`;

const matchers = bannedMatchers(GLOSSARY);
const hits = (text) => matchers.map((matcher) => matcher.test(text)).filter(Boolean);

test("the Avoid lists are read from the glossary, by how each entry is written", () => {
  const rules = Object.fromEntries(avoidTerms(GLOSSARY).map(({ term, rule }) => [term, rule]));
  assert.equal(rules.agent, "alone");
  assert.equal(rules["coding agent"], "everywhere");
  assert.equal(rules["agent memory"], "everywhere");
  assert.equal(rules.session, "contextual", "one common word is banned only as a name for one concept");
  assert.equal(rules["put to rest"], "contextual");
  assert.equal(rules["ledger entry"], "alone", "listed twice: the more permissive way wins");
});

test("the new form of an entry is read beside the old one, and gives the same terms", () => {
  const oldForm = "**Platform agent**:\nA named AI worker on the **agent bus**.\n_Avoid_: agent (alone), bus agent, session, bot (for a member)\n";
  const newForm = "### Platform agent\n\nA named AI worker on the [agent bus].\n\n- **Book:** 5. Infrastructure\n- **Avoid:** agent (alone), bus agent, session, bot (for a member)\n- **In code:** none yet\n";
  const plain = (terms) => terms.map(({ term, rule, entries }) => `${term}|${rule}|${entries.join()}`);
  assert.deepEqual(plain(avoidTerms(newForm)), plain(avoidTerms(oldForm)));
  assert.deepEqual(plain(avoidTerms(newForm)), ["agent|alone|Platform agent", "bus agent|everywhere|Platform agent", "session|contextual|Platform agent", "bot|contextual|Platform agent"]);
  // Both forms in one file, as the glossary is while it moves: each entry's words are read.
  const both = avoidTerms(`${oldForm}\n### Phase agent\n\nAn AI agent of one phase.\n\n- **Avoid:** step agent, agent (alone)\n`);
  assert.deepEqual(both.find((item) => item.term === "agent").entries, ["Platform agent", "Phase agent"]);
  assert.ok(both.some((item) => item.term === "step agent" && item.rule === "everywhere"));
  // A compound the new form links to is still allowed after "the".
  const matchers = bannedMatchers(newForm);
  assert.equal(matchers.find((matcher) => matcher.term === "agent").test("the agent bus is running"), null);
  assert.equal(matchers.find((matcher) => matcher.term === "agent").test("ask the agent to stop"), "the agent");
});

test("an entry that avoids nothing gives no term, and a glossary that gives none at all stops the lint", () => {
  assert.deepEqual(avoidTerms("### Record\n\nSomething written down.\n\n- **Avoid:** nothing\n"), []);
  assert.match(noAvoidTerms("### Record\n\nSomething written down.\n\n- **Avoid:** nothing\n"), /gives no avoided word/);
  assert.match(noAvoidTerms("### Record\n\nSomething written down.\n\n* **Avoid**: row, log entry\n"), /gives no avoided word/); // a form nobody reads
  assert.equal(noAvoidTerms("### Record\n\nSomething written down.\n\n- **Avoid:** log entry\n"), null);
  assert.equal(noAvoidTerms(readFileSync(new URL("../GLOSSARY.md", import.meta.url), "utf8")), null);
});

test("the real glossary's Avoid lists parse, with agent (alone) among them", () => {
  const glossary = readFileSync(new URL("../GLOSSARY.md", import.meta.url), "utf8");
  const terms = avoidTerms(glossary);
  assert.ok(terms.length > 100);
  assert.equal(terms.find(({ term }) => term === "agent")?.rule, "alone");
  assert.ok(bannedMatchers(glossary).length > 20);
});

test("agent alone after a determiner is flagged; a named kind of agent or a compound the glossary uses is not", () => {
  assert.deepEqual(hits("Then the agent opens a pull request."), ["the agent"]);
  assert.deepEqual(hits("An agent may answer."), ["An agent"]);
  assert.deepEqual(hits("each agents' queue"), ["each agents"]);
  assert.deepEqual(hits("The platform agent opens a pull request."), []);
  assert.deepEqual(hits("the phase agent and the delegate agent"), []);
  assert.deepEqual(hits("Read the agent bus first."), [], "agent bus is a compound the glossary itself uses");
  assert.deepEqual(hits("the agent that waits"), ["the agent"], "a word like 'that' never makes a compound");
  assert.deepEqual(hits("agent_grants and agents/ and reagent"), []);
});

test("phrases are flagged anywhere, any case; single common words are not", () => {
  assert.deepEqual(hits("Hit the Kill Switch."), ["Kill Switch"]);
  assert.deepEqual(hits("a coding agent"), ["coding agent"]);
  assert.deepEqual(hits("open a session, disable a key, over quota"), []);
  assert.deepEqual(hits("the budget"), ["the budget"]);
  assert.deepEqual(hits("the spend budget"), []);
});

test("markdown: fenced code, inline code and ignored lines are not prose", () => {
  const prose = markdownProse(["Ask the agent.", "```", "the agent", "```", "Run `the agent` now.", "Say the agent. vocab-lint: ignore"].join("\n"));
  assert.deepEqual(prose.map(({ line }) => line), [1, 5]);
  assert.equal(lintFile("docs/x.md", "Ask the agent.\nUse `the agent`.", matchers).length, 1);
});

test("scripts: comments and prose-like strings are read; identifiers and code are not", () => {
  const source = [
    "// Wakes the agent when a card opens.",
    'const agent = load("agent");',
    'say("Ask the agent to check.");',
    "/* a block",
    "   about the agent */",
    "const text = `a multi",
    "line for the agent`;",
    'const url = "http://x//y"; // trailing',
  ].join("\n");
  const prose = scriptProse(source);
  assert.deepEqual(
    prose.map(({ line, kind }) => `${line}:${kind}`),
    ["1:comment", "3:string", "4:comment", "5:comment", "6:string", "7:string", "8:comment"],
  );
  const found = lintFile("lib/x.mjs", source, matchers).map(({ line }) => line);
  assert.deepEqual(found, [1, 3, 5, 7]);
});

test("a status word must be declared in lib/vocabulary.mjs", () => {
  assert.deepEqual(undeclaredStatusWords('if (card.state === "decided") return;'), []);
  assert.deepEqual(undeclaredStatusWords('row.status = "finished";'), [{ field: "status", word: "finished" }]);
  assert.deepEqual(undeclaredStatusWords("{ outcome: 'great', stop_reason: 'verified' }"), [{ field: "outcome", word: "great" }]);
  assert.deepEqual(undeclaredStatusWords('const state = () => "x"; status => "y"'), []);
  assert.deepEqual(undeclaredStatusWords('row.status = "finished"; // vocab-lint: ignore'), []);
  assert.deepEqual(
    lintFile("lib/x.mjs", 'row.status = "finished";', matchers).map(({ kind, term }) => `${kind}:${term}`),
    ["status:finished"],
  );
});

test("only prompts, docs and scripts are linted: not tests, fixtures, generated files or the glossary", () => {
  for (const path of ["agents/tor/agent/core.md", ".claude/skills/x/SKILL.md", "lib/web-api.mjs", "docs/a.md", "agents/x/agent/tools/t.ts"]) assert.equal(linted(path), true, path);
  for (const path of ["tests/a.test.mjs", "scripts/x.test.mjs", "generated/vocabulary.ts", "GLOSSARY.md", "projects/p/README.md", "fixtures/a.md", "lib/a.d.mts", "package.json", ".claude/skills/typesafe-ai/SKILL.md"]) assert.equal(linted(path), false, path);
});

test("new lines are read from git diff -U0", () => {
  const diff = ["diff --git a/x.md b/x.md", "--- a/x.md", "+++ b/x.md", "@@ -3,0 +4,2 @@", "+a", "+b", "@@ -10 +12 @@", "-c", "+d", "diff --git a/gone.md b/gone.md", "--- a/gone.md", "+++ /dev/null", "@@ -1 +0,0 @@"].join("\n");
  const added = addedLines(diff);
  assert.deepEqual([...added.get("x.md")], [4, 5, 12]);
  assert.equal(added.has("gone.md"), false);
});

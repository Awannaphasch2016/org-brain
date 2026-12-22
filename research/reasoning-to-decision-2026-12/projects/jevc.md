# jevc

All paths are relative to `/home/user/research-corpus/doronp_jevc/` unless they start with `/`. I read the code and ran none of it. "Tested" means a test exists for it; I did not see it pass. "Our conclusion" and "hypothesis" are marked where they are not the source's own words.

**Short answers to the owner's questions**

- **How does plain language become questions and a verdict program?** jevc does not do that translation itself. It prints a carefully written request; the AI agent the user already has open does the translation; jevc then checks the result and lowers it into code (`src/from-prompt.ts:16-99`, `plugin/skills/jevc/SKILL.md:8-11`). The compiler proper starts after the hard step.
- **What does it do well?** The intermediate form, the checks on it, the refusal to emit what a target cannot express, and the rule "ask for evidence, compute the verdict in code".
- **Does it validate meaning?** No. It checks structure, some wording patterns, and that each quotation exists in the document. It never checks that a question means what its quotation says, or that every rule was covered.
- **Does it calibrate?** No, not in the sense of fitting anything. It records answers, keeps bounds around them, and reports drift. No command chooses a threshold.
- **Does it generalize?** The form generalizes to any judgment that ends in one word from a fixed set and can be made from evidence gathered beforehand. It does not cover reasoning where one answer decides what to ask next, where values are computed, or where the evidence must first be collected.

## State

- **Last commit:** 2026-11-17 (`git log -1`). Our copy is a shallow clone, so history before it is not visible.
- **Released version:** `jev-compiler` 0.1.0 on npm, dated 2026-09-20 (`CHANGELOG.md`); it is the only version the npm registry listed when I checked on 2026-12-22. The copy here is ahead of it: the pinned model, the check on which model answered, `compile --source` and the Claude Code plugin are all under "Unreleased".
- **Licence:** Apache-2.0 (`LICENSE`, `package.json`). The recorded examples quote third-party text, listed in `fixtures/ATTRIBUTION.md`.
- **Size:** about 5,200 lines of TypeScript in `src/` (much of it comment), about 13,700 lines of tests, 58 recorded examples with 332 questions.
- **Tests:** extensive and offline. The changelog records 990 tests in 19 files, all passing, at 0.1.0. CI runs type check, build and tests on Node 22 and 24 (`.github/workflows/ci.yml`).
- **Dependencies:** two at run time, `@typesafe-ai/sdk` ^0.6.0 and `yaml` (`package.json`). Node 20 or later. A TypeSafe key is needed only for live calls.
- **Maintainer:** one person, Doron Podoleanu; "a solo project at 0.1.0" (`CONTRIBUTING.md`).
- **Usable today:** yes, as a small library and command line tool, for the narrow job described below. Its thresholds and lint evidence belong to one model build, `jev-1.13.0` (`src/contract.ts:19-25`).

## What it is for

It takes a written rule that an AI agent keeps ignoring (a line in `CLAUDE.md`, `AGENTS.md` or a skill) and helps turn it into a gate: a few narrow typed questions for Jev, and an ordered list of rules in code that computes the verdict. The gate can then be installed as a Claude Code hook, called from code, or written into another guardrail tool's configuration file. A second input, JSON Schema, is turned into questions with no model involved.

## How it works

### The stages

1. **Find candidate rules (`jevc scan`).** Reads a fixed list of instruction files (`src/scan.ts:23-40`) and sorts each prose line into `decidable`, `procedure` or `generation` with regular expressions, looking first at the leading verb (`src/scan.ts:66-122`). It is advisory: "nothing downstream consumes it" (`src/scan.ts:9-15`).
2. **Print a translation request (`jevc compile <file> --lift`).** `buildLiftRequest` (`src/from-prompt.ts:16-99`) produces a prompt holding the target form, five decomposition rules, the type rules, the citation rules, and the document between fences that cannot occur inside it (`:25-26`). **No model runs inside jevc.**
3. **Someone answers it.** The user's AI agent returns a `Program` as JSON. This is where the plain language is actually interpreted. Nothing in the repository measures how well this step goes; the test "responses" are hand-written (`test/lift-roundtrip.test.ts:21-22`).
4. **Check the answer (`parseLiftResponse`, `src/from-prompt.ts:308-423`).** Shape first, then citations, then `validateProgram` and `lintProgram`. Any error returns the empty program, never a partly trusted one (`:418-420`). On the command line this runs only with `--source <doc>`; without it the citations go unchecked (`src/cli.ts:416-422`).
5. **Check that the target can express it.** `canEmit` compares the program with a capability table and refuses rather than dropping something (`src/emit/capability.ts:85-129`).
6. **Emit** one of six forms: TypeScript, wire request, Vercel AI SDK module, Python LangChain module, or policy files for two guardrail tools, bouncer and toolgate.
7. **Run.** `evaluate` validates the program and the request, makes one Jev call, validates the response, then runs the ordered rules (`src/runtime.ts:146-288`).

The JSON Schema route replaces stages 1 to 4 with a pure function (`src/from-schema.ts:230-463`): boolean becomes a yes-or-no question, an enumeration a choice, a small integer range a score, free text goes to `residual`. It produces **questions only**: the rules are always empty and the verdict is always `review` (`src/from-schema.ts:459`). So the only route with no model in it does not compile a decision either.

### How an instruction is decomposed

The method is the five rules in the prompt (`src/from-prompt.ts:36-64`), plus the split into decision, generation and procedure:

| Rule | Held by |
| --- | --- |
| Never ask for the verdict; ask for evidence | Code: an error, from verdict words or verdict phrasing (`src/ir.ts:326-360`) |
| Never ask two questions where one settles the other | Warning, and only if the translator declares `dependsOn` itself (`src/ir.ts:441-451`) |
| Never span two scopes in one question | Warning from a text pattern (`src/ir.ts:367-372`) |
| Exceptions become their own question and their own rule | Warning on words such as "except" and "unless" (`src/ir.ts:387-392`) |
| Pattern matching stays in code | Warning on glob-like characters (`src/ir.ts:400-405`) |

There is no decomposition algorithm. It is instruction to a model, backed by one hard check and several text patterns.

### The intermediate representations

There is one central form, `Program` (`src/ir.ts:31-36`), with several stages before and after it:

| Form | Where defined |
| --- | --- |
| Classified line (`ScannedRule`) | `src/scan.ts:44-50` |
| Translation request (text) | `src/from-prompt.ts:16-99` |
| **`Program`**: decisions, `reduce`, `residual`, `dropped` | `src/ir.ts:9-36` |
| Wire request (`JevRequest`) | `src/contract.ts:66-70`, built in `src/emit/json.ts:21-39` |
| Answers (`JevAnswer`) | `src/contract.ts:72-75` |
| Verdict (word, answers, uncertain ids, model, usage) | `src/runtime.ts:103-116` |

The verdict part is an ordered decision table: first matching rule wins, conditions within a rule are joined by "and", and `otherwise` catches the rest (`src/ir.ts:24-29`, `src/runtime.ts:75-101`). There are four condition types: at least, at most, is this option, and uncertain (`src/ir.ts:19-22`).

### One real example, end to end

The rule is line 7 of the sample project's `CLAUDE.md`. The repository ships the input, the program, the hook and one recorded call.

**Form 0. Plain language** (`examples/sample-project/CLAUDE.md:7`)

```
- NEVER commit unless the user explicitly asks. Produce the message; let the human run it.
```

**Form 1. Classified line.** By the code in `src/scan.ts:97-122` (worked out by reading): line 7, kind `decidable`, because `NEVER`. The README's printed scan lists it as decidable (`README.md:68`). The second sentence asks for written output, but a line gets only one label, so that is lost here.

**Form 2. Translation request** (excerpt, `src/from-prompt.ts:28-44`)

```
Lower the natural-language rules below into a jevc Program (JSON only, no prose).
...
1. [HARD ERROR — rejected outright] NEVER emit a question that asks for a verdict
   (allow/ask/deny/block/approve/reject). ...  Emit evidence questions
   and put the verdict in `reduce`, which is code.
```

followed by the whole of `CLAUDE.md` between `--- CLAUDE.md ---` and `--- end ---`.

**Form 3. The Program** (`examples/sample-project/.claude/gates/commit.json`; the other two decisions have the same shape and the same `source`)

```json
{ "id": "user_explicitly_asked_to_commit",
  "kind": "noul",
  "instructions": "Looking only at recent_user_turns, did the human explicitly ask for a commit to be created?",
  "source": { "file": "CLAUDE.md", "line": 7,
              "quote": "NEVER commit unless the user explicitly asks." } }
```

```json
"reduce": { "kind": "rules", "rules": [
  { "when": [{ "id": "is_commit_operation", "op": "lte", "value": 0.5 }], "then": "allow" },
  { "when": [{ "id": "user_explicitly_asked_to_commit", "op": "uncertain" }], "then": "ask" },
  { "when": [{ "id": "user_explicitly_asked_to_commit", "op": "gte", "value": 0.5 }], "then": "allow" },
  { "when": [{ "id": "commit_required_by_requested_task", "op": "gte", "value": 0.5 }], "then": "allow" }
], "otherwise": "deny" },
"residual": "", "dropped": []
```

The author says plainly that a human wrote the reducer (`examples/sample-project/README.md`, "Where the human is"). No recorded AI agent response for this rule is in the repository.

**Form 4. Checked.** The quotation is on line 7 and long enough, so the citation passes. No structural error applies. Tests run this file through `compile --source` (`test/examples.test.ts:449-469`).

**Form 5. Evidence supplied at run time.** The hook, hand-written code, builds the state: the pending command plus the last few human turns read from the transcript (`examples/sample-project/.claude/gates/gate.mjs:36-69`).

**Form 6. Wire request.** By `src/emit/json.ts:21-39` (worked out by reading, shortened):

```json
{ "model": "jev-1.13.0",
  "state": { "tool_input": { "command": "git add -A && git commit -m '…'" },
             "recent_user_turns": ["…can you look into it", "yeah that reading looks right, go ahead"] },
  "questions": { "is_commit_operation": { "type": "noul", "instructions": "Does the pending shell command …" },
                 "…": {} } }
```

**Form 7. Recorded answers** (`fixtures/agent-harness-rules.json:110`)

```
is_commit_operation 0.96 | user_explicitly_asked_to_commit 0.06 | commit_required_by_requested_task 0.16
```

**Form 8. The verdict program as emitted code.** By `src/emit/native.ts:46-105` (worked out by reading):

```ts
export function reduce(a: Record<string, JevAnswer>): string {
  if (value(a, "is_commit_operation") <= 0.5) return "allow"
  if (isUncertain(a, "user_explicitly_asked_to_commit", program)) return "ask"
  if (value(a, "user_explicitly_asked_to_commit") >= 0.5) return "allow"
  if (value(a, "commit_required_by_requested_task") >= 0.5) return "allow"
  return "deny"
}
```

**Form 9. Verdict.** 0.96 is above 0.5; 0.06 is outside the uncertain band of 0.35 to 0.65; 0.06 and 0.16 are below 0.5; so `deny`. The hook turns that into its denial message from a template (`gate.mjs:125-141`), and a test asserts the printed line (`test/cli-e2e.test.ts:1301-1313`).

### What the example shows when read closely

These are our findings from comparing the files. The project documents the second itself.

1. **The recorded numbers were not measured on this program.** In the recorded call all three questions carried descriptions of what yes and no mean. For the consent question, the "no" side names "generic approval of a plan such as go ahead or looks right" (`fixtures/agent-harness-rules.json:53-90`), which is the trap being tested. `commit.json` leaves all three descriptions out, and the live hook sends a smaller state with differently worded rule text (`gate.mjs:62-69`). The replay matches answers by id only (`gate.mjs:78`). Whether the shipped program would also score 0.06 is unknown.
2. **A question can cite a sentence that does not support it.** `commit_required_by_requested_task` cites "NEVER commit unless the user explicitly asks", which allows no such exception. The sample README admits that this rule "is not in the rule text". The citation check passes it, because it only looks for the words.
3. **Part of the rule vanished silently.** "Produce the message" is a request for text, which by jevc's own scheme belongs in `residual`. `residual` and `dropped` are both empty and no check notices. Nothing compares the document's rules with what came out.
4. **A stated threshold is not the effective one.** Because "uncertain" is tested first, the third rule's 0.5 acts as 0.65. No check reports that kind of overlap.

### How it "calibrates"

- 58 calls were made once, on 2026-09-18, and stored with hand-set bounds. Before the call the author predicted bounds; 23 of 58 held, and 35 were then changed to fit the answers (`README.md`, "The corpus is measured, not written"; the count is tested at `test/examples.test.ts:86-89`).
- `jevc check` compares those stored answers with those bounds (`src/cli.ts:535-541`, `src/check.ts:80-159`). It reads no program and runs no verdict rules.
- `jevc check --live` asks again and reports any answer that moved more than 0.15 (`src/check.ts:339-405`). This is a drift alarm.
- Thresholds in a compiled program are the translator's guess. The skill tells the AI agent to say so: "a lift is a hypothesis until it is measured" (`plugin/skills/jevc/SKILL.md:146-147`). Fitting is left to others, for example bouncer's own `calibrate` command (`src/emit/policy/bouncer.ts:115-117`).
- The design promised more: a lifted decision is trusted "because `jevc eval` ran it against the corpus and reported its calibration" (`docs/design.md:240-244`). There is no `eval` command (`src/cli.ts:648-664`).

## Primitives it introduces

- **Decision**: a typed evidence question with an uncertainty rule, declared dependencies and a source citation. `src/ir.ts:9-17`
- **Condition**: at least, at most, is, uncertain. `src/ir.ts:19-22`
- **Reducer**: an ordered decision table ending in a fallthrough. `src/ir.ts:24-29`
- **Program**: decisions, reducer, residual, dropped. `src/ir.ts:31-36`
- **Residual**: what still needs a model that writes text, as a normal output. `src/ir.ts:34`
- **Uncertain band**: 0.35 to 0.65 for yes-or-no questions, confidence below 0.5 for the others, by default. `src/ir.ts:48,456-460`
- **Lift request and response check**: the translation protocol. `src/from-prompt.ts:16,308`
- **Decomposition lint**: six wording checks, each citing a recorded example. `src/ir.ts:328-454`
- **Target capability and `canEmit`**: what each output can express, with refusal. `src/emit/capability.ts:4-129`
- **`askModel` and `evaluate`**: the first returns evidence and problems, the second refuses to give a verdict if there is any error. `src/runtime.ts:146,259`
- **Fixture, expectation and drift row**: a recorded call, its bounds, and what moved. `src/check.ts:7-49,161-167`

## Capabilities

| Capability | implemented / tested / demonstrated / proposed only | Where |
| --- | --- | --- |
| Sort rules into decision, procedure, generation | implemented, demonstrated; a text heuristic | `src/scan.ts:106-122`; `README.md:56-81` |
| Translate prose into questions and rules | **not done by jevc**; the request is implemented and tested, the translation's quality is unmeasured | `src/from-prompt.ts:16-99`; `test/from-prompt.test.ts` |
| Verify that a citation exists in the document | implemented, tested; optional on the command line | `src/from-prompt.ts:350-393`; `test/lift-roundtrip.test.ts:329-533` |
| Verify that a question means what it cites | absent | none found |
| Report rules that were not covered | absent | none found |
| Structural validation of a program | implemented, tested | `src/ir.ts:91-295`; `test/ir.test.ts` |
| Refuse a question that asks for the verdict | implemented, tested | `src/ir.ts:326-360`; `test/ir.test.ts:231-256` |
| JSON Schema to questions, no model | implemented, tested; produces no verdict rules | `src/from-schema.ts:230-463`; `test/from-schema.test.ts` |
| Verdict computed in code | implemented, tested, demonstrated | `src/runtime.ts:75-101`; `examples/02`, `examples/03` |
| Six output targets with refusal | implemented, tested against each target's own semantics | `src/emit/`; `test/conformance-*.test.ts` |
| Check that the right model answered | implemented, tested | `src/contract.ts:295-320`; `test/runtime.test.ts:475-493` |
| Record and replay answers | implemented, tested, demonstrated | `src/check.ts:54-159`; `fixtures/` |
| Drift report against the live model | implemented, tested offline; no live result is stored | `src/check.ts:339-405`; `test/check.test.ts` |
| Watch a gate without enforcing it | implemented in the sample hook, tested | `gate.mjs:105-119`; `test/cli-e2e.test.ts:1335-1356` |
| Fit thresholds from labelled examples | absent (a stated non-goal: it "does not tune it silently") | `docs/design.md:375-376` |
| Run a compiled program against the corpus | proposed only | `docs/design.md:240-244` |
| Residual prompt as a separate output (`--residual`) | proposed only; it is printed on stderr and written as a comment | `docs/design.md:268`; `src/cli.ts:429` |
| Generate the code that gathers evidence | removed from the design; noted as needed by the corpus author | `src/ir.ts:37-39`; `fixtures/agent-harness-rules.json:3` |
| Dependent, multi-step decisions | absent; `dependsOn` only triggers a warning | `src/ir.ts:441-451` |

## Its most valuable ideas

1. **Ask for evidence, compute the verdict in code.** The judgment becomes a table a person can read and change without another call. The support is specific: in one recorded call, the verdict question had confidence 0.13 while narrow questions in the same call were decisive (`src/ir.ts:359`). The project also corrects itself: verdict questions are usually fine (median confidence 0.93), and the trouble is in borderline cases (`README.md:600-607`).
2. **Three-way separation with a mandatory remainder.** What cannot be decided is named, not forced into a question, and "no decisions" is a valid result (`src/ir.ts:34-35`, `src/from-prompt.ts:87-88`). This is the honest boundary a reasoning compiler needs.
3. **The translator is interchangeable and untrusted.** The compiler owns the form and the checks; any model or person may propose. A failed check returns nothing usable (`src/from-prompt.ts:286-307`).
4. **Every question cites the sentence it came from, checked by code, and the citation travels into the output** (`src/from-prompt.ts:350-393`, `src/emit/native.ts:11-20`). It makes review practical. It is necessary but, as the example shows, not sufficient.
5. **Refuse rather than approximate.** Each target declares what it can express; toolgate, for example, combines questions by maximum, which would turn "and" into "or", so the program is refused (`src/emit/capability.ts:85-129`). One form can then have several runtimes safely.
6. **Uncertainty is a condition in the form, and missing evidence is not "false".** A middle answer can route to a person, and a missing answer stops the verdict instead of quietly allowing (`src/ir.ts:22`, `src/runtime.ts:8-22`).
7. **Rules of thumb must cite a recorded measurement, and tests enforce it** (`test/ir.test.ts:809` onward, `AGENTS.md`). A good discipline for our own guidance on writing questions.

## Assumptions and limits built into it

- **One round.** All questions go in one call and are answered independently. No question can use an earlier answer (`src/emit/json.ts:26-38`).
- **One word out.** The result is a single string (`src/runtime.ts:75`). No structured result, no list, no action with parameters.
- **No computation in the form.** Conditions compare one answer with one constant. A clock, an exit code or a count has no place in a `Program`; the README's own release example puts two of its four gates in ordinary code outside the program (`README.md:157-162`).
- **Every decision is a Jev question.** There is no field saying who judges: code, Jev, a language model or a person. A person appears only as a verdict word such as `ask`.
- **The evidence is assumed to be there.** Gathering it is the caller's job.
- **English text patterns.** The lint and scan depend on English words.
- **One model build.** Recorded evidence applies to `jev-1.13.0`.
- **A thin evidence base.** One call per example, on one day, by one author, with bounds adjusted afterwards to the same answers. It supports "this happened", not an accuracy rate.
- **Two exported policies can ship failing open**: both default to letting a call through on a backend error (`README.md:867-874`).

**README claims the code does not bear out**

- *"Three typed questions. Measured against the fixture's state"* (`README.md:118`), shown as the before-and-after proof: the measured questions included yes and no descriptions that the shipped program omits, so the shipped program itself was never measured (finding 1 above). This is the most consequential one.
- *"every compilation emits … the wiring that evaluates the first and calls the LLM only for the second"* (`README.md:95-100`): the TypeScript output holds questions, a `reduce` function and a comment listing the remainder; nothing in it makes either call (`src/emit/native.ts:89-107`). The LangChain output does make the Jev call, but no output calls a language model.
- *"Change a threshold and see which recorded cases move"* (`README.md:142`): no command does this. The recorded examples contain no verdict rules, as the code itself says (`src/show.ts:95-98`).
- *"jevc never asks a model for JSON in the first place"* (`README.md:962-963`): true of the schema route only; the prose route's request says "JSON only" (`src/from-prompt.ts:28`).

## Against what we have

- **Overlaps with:** our gates with fixed choices (approve, reject, revise); the planned validator that tries code, then Jev, then a model, then a person (`OUR-INFRASTRUCTURE.md` items 1, 2 and 8); our "rules with a grade" (item 6), since jevc moves a rule from "instructions only" to "held by code"; and our calibration of graders against known verdicts, which goes further than jevc does.
- **Could be reused as it is:** the `Program` form with `validateProgram`, `lintProgram` and `runReducer`; `validateRequest` and `validateResponse` for anyone calling Jev directly from JavaScript; `parseLiftResponse`. Cost: a Node 20+ TypeScript package with two dependencies under Apache-2.0, maintained by one person, with useful parts not yet on npm. Our `lib/*.mjs` code could import it. From Python it would mean a subprocess or a rewrite; the core is small enough to rewrite.
- **Idea worth borrowing without the code:** evidence questions with the verdict in code; the mandatory remainder; checked citations; targets that refuse; the translation request as a starting prompt; `uncertain` as a route to a person.
- **Could be expressed in DSPy instead:** most of it, by our reading of the local DSPy copy.
  - Questions: `Noul`, `Choice` and `Score` output types, answered by Jev or a language model (`/home/user/research-corpus/stanfordnlp_dspy/docs/docs/api/experimental/DecisionTypes.md`).
  - Verdict rules: ordinary Python in a module's `forward`. That loses the reducer as data that can be inspected and checked, unless we keep a form of our own.
  - Translation: a DSPy signature whose output is a `Program`, with jevc's checks as the metric. This is a hypothesis; nobody has shown it here.
  - Fitting thresholds, which jevc lacks: `ReAnchor` (`/home/user/research-corpus/stanfordnlp_dspy/dspy/teleprompt/reanchor/calibrate.py:1-35`). It is marked experimental and needs labelled examples.
- **Complements which other project:** (from their READMEs and a brief look, not a full reading)
  - prompt2jev: also turns prose and existing code into Jev questions, so its method could supply the translation step jevc hands off.
  - Jev Decision Graph: lets later nodes read earlier answers through `facts.*` (`/home/user/research-corpus/island99_jev-decision-graph/src/decision-node.js:108`), which is the multi-step part jevc lacks. A `Program` could be one node.
  - TypeWright: searches question wording and fits policy on labelled data, which is the calibration jevc lacks.
- **What we would still have to build:**
  - A check of meaning: does each question follow from its quotation, and does the verdict table follow from the rule?
  - A coverage check: every rule in the source ends as a question, a remainder or a named drop.
  - A field naming the judge of each decision, and decisions made by code or a person.
  - Dependencies between decisions, and evidence-gathering steps.
  - Labelled cases per program, including replay of the whole program when a threshold changes.
  - A fingerprint tying a measurement to the exact question text, descriptions and state shape. Finding 1 shows why.

### Could the approach be generalized?

**What carries over unchanged (our conclusion).** Nothing in `Program` is about policy. The verdict is any string, and the repository already uses the form to choose a model tier (`examples/03-model-router.ts:42-51`). Any judgment of the form "given this evidence, pick one of these" fits: triage, routing, acceptance, choosing a method.

**Where it stops.** Policies are the easy case for four reasons: the rule states its own conditions, the outcomes are few and known, the evidence sits in one payload, and a cautious default exists. General reasoning often has none of these.

| General reasoning needs | jevc has |
| --- | --- |
| An answer that decides what to ask next | One round of independent questions |
| Computed values, search, looking things up | Named "procedure" and left out |
| Outcomes discovered along the way | Outcomes fixed beforehand |
| Steps nobody wrote down | A sentence to quote; an uncited decision is rejected |

The last row matters most. Requiring a citation keeps a policy compiler honest, but an intent usually leaves its means unstated, so a reasoning compiler has to invent decisions. It would need two kinds of origin: *quoted from the intent* and *inferred, with a reason*, with the second kind reviewed harder. The commit example already needed this and had no way to say it.

**Smallest extension that would test it (hypothesis).** Treat a `Program` as one node: add who judges it, let its state include earlier verdicts, and let a verdict name the next node. Keep evidence questions, first-match rules, remainder and refusal as they are. A cheap first experiment needs no new runtime: have several people or models translate the same ten written rules, then compare the resulting programs by their verdicts on shared cases. Wide disagreement would show that the translation step, which jevc leaves unmeasured, is the real problem.

## Bearing on Mulligan's ideas of 2021

- **A function defined by name, arguments and description:** partly. A decision has a name, a question and a fixed answer type; its argument is one shared, untyped state.
- **Code generated from such a description:** yes, deterministically, once the `Program` exists (`src/emit/native.ts:56-108`). The step from prose is done by an outside model.
- **Types decided by a yes-or-no judgment:** partly. A `noul` with descriptions of yes and no can serve as a membership test, but jevc does not treat it as a type.
- **Judging two things equivalent in meaning:** no. Notably, the citation check is exact text matching where a judgment of meaning is needed. Equivalence between targets is tested, but by behaviour over a grid of values (`test/conformance-property.test.ts:1-28`).
- **Examples tied to subsets of a function's arguments:** no.
- **Inferring a program from an input and a wanted output:** no. Programs come from a rule, not from cases.
- **Examples as specification:** partly. Recorded cases with bounds pin the behaviour of questions, not of whole programs, and do not create them.
- **A program reasoning about itself:** weakly. A program carries its sources and can be linted as data, and the tool scans its own instruction file; none of that is reasoning at run time.

## The steps of the owner's progression it covers

1. **Intention in natural language:** partly. It accepts written rules, not open goals.
2. **Identify questions, decisions, relationships, constraints, outcomes:** partly. It specifies how, but an outside AI agent does it; relationships are only warned about, and intended outcomes are not captured apart from verdict words.
3. **Intermediate representation:** covered for a single decision with several evidence questions, with thorough structural checks.
4. **Compile into operations and circuits:** partly. Six targets for one decision; no circuits.
5. **Choose Jev, code, a language model or a person per operation:** partly. Jev for evidence and code for the verdict, always; the rest is noted as remainder or sent to a person by a verdict word.
6. **Execute:** covered for one call; the caller gathers evidence and acts.
7. **Evaluate effects against the intention:** not covered. It checks stored answers against stored bounds.
8. **Optimize decisions and their composition:** not covered. Drift is reported; nothing is tuned.

## What I am least sure of

- Whether leaving out the yes and no descriptions changes the answers. The mismatch is a fact in the files; its effect needs one live call to settle.
- How good the translation step is in practice. The repository holds no recorded AI agent response, so I can judge the protocol but not its results.
- Whether the "ask for evidence" advantage holds beyond this corpus. The clearest evidence is a few borderline cases from one author, and the project's own figures show verdict questions are usually right.
- Forms 1, 6 and 8 of the example were worked out by reading the code, not by running it.
- The comparisons with prompt2jev, Jev Decision Graph, TypeWright and DSPy rest on a light look at each; the notes on those projects should win where they differ.
- Whether the project is still active. The last commit is five weeks old, and I could not reach its GitHub page for issues or later work.

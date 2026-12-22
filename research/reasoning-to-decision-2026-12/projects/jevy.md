# jevy

Paths are relative to `/home/user/research-corpus/extra/sangddn_jevy/` unless they start with `sapho:`, which means `/home/user/research-corpus/extra/agent-ix_sapho/`. The project has a TypeScript version (`src/`) and a Rust version (`crates/jevy-core/`). I cite the TypeScript one, because our platform runs on Node. "We conclude" marks our inference; "hypothesis" marks what nobody has tested. I ran none of its code, so "tested" means a test exists and I read it.

## State

- **Last commit:** 2026-12-18 (`21b7bba`), version 0.5.0. The local copy is shallow and holds one commit.
- **Licence:** MIT.
- **Size:** 6,103 lines of TypeScript in `src/`, including 882 for drawing diagrams. The Rust version repeats the language and adds bindings for Python, WebAssembly and C.
- **Tests:** 13 TypeScript test files, plus 163 shared fixture files holding 305 cases that every version must reproduce (`conformance/`). I counted the 305; `conformance/README.md` still says 283.
- **Dependencies:** none at run time; Node 22 or later (`package.json`).
- **Maintainer:** Sang Doan, the only author visible.
- **Usable today:** yes. Version 0.5.0 is on npm as `@sangddn/jevy` (registry checked today). The first release was 2026-12-06 and 0.5.0 followed 13 days later, so expect the language to change.

## What it is for

It puts one decision flow in one small text file: exact rules, questions to a decision model such as Jev, and what happens for each answer. A checker reads the file and rejects a badly formed flow before any model is called. A flow can stop, be stored as JSON, and continue days later.

## How it works

There are five representations: the source text, the parsed tree, the checked flow, the trace and the checkpoint.

**1. The source text.** A complete real flow, `examples/pager-router.jevy`, in the compact form the README prints:

```jevy
flow PagerRouter 0.2.0 { max_calls: 1 }

input { alert: string  tier: number  deploy_age_min: number }
output: "page_security" | "page_oncall" | "roll_back" | "snooze" | "ticket"
start -> read_alert

judge read_alert {
  state: [input.alert]
  min_confidence: 0.6
  security: bool { ask: "Does this look like a security incident?" }
  data_loss: bool { ask: "Could data be lost or corrupted?" }
  customers_hit: bool { ask: "Are real customers failing right now?" }
  flapping: bool { ask: "Does this read like a noisy check that flaps on its own?" }

  on uncertain -> return "page_oncall"
  on error -> return "page_oncall"
  route {
    when security -> return "page_security"
    when data_loss -> return "page_oncall"
    when customers_hit and input.deploy_age_min <= 30 -> return "roll_back"
    when customers_hit and input.tier == 1 -> return "page_oncall"
    when flapping -> return "snooze"
    else -> return "ticket"
  }
}
```

Only `alert` reaches the model. The tier and deploy age are used by the rules and stay local.

**2. The whole grammar**, written by us from the parser (`src/parser.ts:99-591`). `*` means any number, `?` optional, `|` or. Commas between items are optional; comments start with `//`.

```
program  = "flow" NAME X.Y.Z "{" header* "}"
           ("type" NAME "=" type)*
           "input" fields   ("store" fields)?   "output" (":" type | fields)
           ("let" NAME "=" "first" "(" path "," NAME "=>" expr ")")*
           "start" "->" NAME   node+
header   = ("model" | "escalate_model") ":" STRING
         | ("max_calls" | "max_probes" | "max_resumes" | "max_cost_usd"
           | "max_state_tokens" | "max_scan_items") ":" NUMBER
         | "data_collection" ":" ("deny" | "allow")
fields   = "{" (NAME ":" type ("=" literal)?)* "}"
type     = part ("|" part)*
part     = ("(" type ")" | fields | STRING | NAME
           | "string" | "number" | "boolean" | "image" | "audio" | "video" | "pdf") "[]"* "?"?

node     = "guard"    NAME "{" when* else "}"
         | "leaf"     NAME "{" "return" expr "}"
         | "judge"    NAME "{" model? state threshold* question+ handlers? routing "}"
         | "escalate" NAME "{" model? state "ask" ":" STRING "returns" ":" ("output" | type)
                      ("max_output_tokens" ":" NUMBER)? ("then" arrow)? "on" "error" arrow "}"
         | "probe"    NAME "{" "source" ":" STRING "params" ":" values "returns" ":" type ("as" NAME)?
                      "on" "error" ("as" NAME)? arrow "then" arrow "}"      (these two in either order)
         | "wait"     NAME "{" ("after_seconds" ":" expr)? ("deadline" ":" expr)? wake* "}"

wake     = "on" ("timer" | "deadline" | "limit" | "cancel") arrow            ("cancel" is required)
         | "on" "event" STRING ("as" NAME ":" type)? arrow
handlers = "on" "uncertain" arrow ("on" "error" arrow)?  |  "on" "error" arrow
routing  = "route" "{" when* ("on" "uncertain" arrow when*)? else "}"
         | "match" NAME "{" (NAME "->" target)+ "}"
when     = "when" expr arrow          else = "else" arrow          arrow = "->" target
target   = "return" expr | NAME ("with" "{" (NAME ":" expr)+ "}")?
state    = "state" ":" values
values   = "[" ("input" "." NAME)* "]" | "{" (NAME ":" expr)* "}"

question = NAME ":" "bool"   "{" ask ("true" ":" STRING "false" ":" STRING)? option* "}"
         | NAME ":" "choice" "{" ask "options" "{" (NAME ":" STRING)* "}" option* "}"
         | NAME ":" "score"  "{" ask "levels" "[" STRING* "]" option* "}"
ask      = "ask" ":" STRING
option   = threshold | "default" ":" literal
threshold= ("min_confidence" | "min_margin") ":" NUMBER

expr, loosest first: or; and; not; == != < <= > >= in "not in"; + -; ??; .field
atoms    = literal | NAME | "(" expr ")" | list | record | "any" "(" path "," NAME "=>" expr ")"
         | one of starts_with ends_with contains lower len any_in "(" expr, ... ")"
```

Smaller rules the sketch leaves out: `on uncertain` inside `route` needs at least one `when` before it, and cannot be combined with an outer one (`parser.ts:361-366`). There are six node kinds and no loops, functions, imports or reusable parts.

**3. The parsed tree** is plain data (`src/ast.ts:53-76`), and `conformance/parse/` holds real ones as JSON. The checker's public functions accept source text only (`src/check.ts:935-945`). A program that builds flows must therefore write text, not hand over a tree.

**4. The checker** (`src/check.ts`). Each problem has a code and an exact position. An example from `conformance/check/jy101-cycle.json`:

```json
{"code": "JY101", "severity": "error", "message": "Cycle: a -> b -> a",
 "span": {"line": 6, "col": 19, "endLine": 6, "endCol": 20}}
```

Every check, grouped, with how it is worked out:

| Check | Code | How it is computed |
|---|---|---|
| Text can be read | 001-003 | Lexer and parser stop at the first fault |
| Duplicate, unknown or reserved names; self-referring types | 004-006, 009, 010 | Set lookups while resolving names |
| Sensible numbers; at least two answers per question | 008 | Range tests (`:299-319`, `:700`) |
| **Cycles** | 101 | Depth-first walk that marks nodes active, then done; meeting an active node is a cycle. Timer and event arrows out of a `wait` are left out (`:381-400`) |
| Unreachable node | 102 | Everything reachable from `start`, including through waits (`:369-379`) |
| Every choice handled once | 103 | Start with the set of options and remove each branch; anything left is missing (`:745-756`) |
| Arrow to a missing node | 104 | Name lookup (`:363-367`) |
| Threshold that cannot matter | 105 | Question has a threshold but no default, no `on uncertain`, and no rule reading `.confident` (`:717-720`) |
| **Missing fallback** | 106 | Question has no default, no `on error` and no `on uncertain` (`:721-722`) |
| Rule after `when true` | 107, warning | Flag set by a literal `true` (`:508-520`) |
| Incomplete wait | 108 | Timer and duration must come together, as must a deadline and its handler; a wait on a loop needs `on limit` (`:600-608`) |
| Names in scope, field exists | 201 | Type inference over each expression (`src/expr.ts`) |
| Types fit; a compared answer is a possible answer | 202 | Same; comparing with a label outside the question's options fails (`expr.ts:220`) |
| Value may be missing | 203 | Tracks which paths are known present after each test; where branches meet, keeps only facts true on every way in (`check.ts:191-280`, `expr.ts:43-60`) |
| Every return fits the output type; defaults fit | 204, 205 | Subtype test on every `return` (`:477-506`) |
| Host forbids data collection | 302 | Header against host policy (`:321-323`) |
| **Too many model calls** | 401 | Worst path, below |
| **Too much cost** | 402 | Worst path, below |
| Missing price | 403 error with a cost cap; 404 warning without | Price table lookup (`:328-350`) |
| Unbounded list scans | 405 | Scan count times the list limit must be a safe number (`:870-872`) |
| Too many outside lookups, too many wake-ups | 406, 407 | Worst path |
| `${…}` in a question; more than ten score levels | 501, 502, warnings | Text and count tests |

*The worst path.* Each node gets a row of figures: model calls, larger-model calls, lookups, cost, latency, wake-ups and scans (`:905-921`). Going backwards from the ends, a node's total is its own row plus the largest of each figure over its outgoing arrows (`:817-842`). Each figure is maximized separately, so the total calls are exact for the graph's shape. With waits, the sum is repeated once per allowed wake-up up to 1,024; above that it uses a simpler upper bound (`:811-866`).

*Cost* is state-size limit plus question size (one token per three bytes), times a price built into the package (`:905-921`, `src/pricing.ts`). It is an **estimate, not a bound**: the token rule and prices may be wrong, and retries made by the host's adapter are not counted. The project says so in `docs/reference.md`, "Model routing and cost".

**5. How one flow mixes four kinds of step.**

| Kind | Node | What happens |
|---|---|---|
| Exact rules | `guard`, and `when` lines in `route` | Tried in order; first true one wins; `else` is required |
| Jev questions | `judge` | One request holds all its questions; rules then combine the answers with local fields |
| Larger model | `escalate` | Prompt plus an answer type; the reply must fit it, otherwise `on error` |
| Outside event | `wait` | Stops, stores, and resumes on a timer, a named event, a deadline or a cancel |

A sixth node, `probe`, fetches outside facts through the host. From `examples/web-watch.jevy`, shortened where marked:

```jevy
guard check_empty {
  when len(batch.items) == 0 -> rest with { checks: store.checks + 1  cursor: batch.next_cursor ?? store.cursor }
  else -> assess
}
judge assess {
  state: { condition: input.condition, items: batch.items }
  min_confidence: 0.7
  matched: bool { ask: "Does items establish that condition is now true? …" }
  on uncertain -> rest with { checks: store.checks + 1, … }
  on error -> rest with { errors: store.errors + 1 }
  route { when matched -> return { status: "matched" … }  else -> rest with { … } }
}
wait rest {
  after_seconds: input.cadence_seconds
  deadline: input.deadline_at
  on timer -> fetch
  on event "monitor_batch" as batch: Batch -> check_empty
  on deadline -> finish_expired
  on limit -> finish_expired
  on cancel -> return { status: "cancelled", … }
}
```

None of the seven example flows uses `escalate`. A test fixture does (`conformance/eval/edge-escalation.json`):

```jevy
  on uncertain -> second_pass
  …
escalate second_pass { state: [input.x] ask: "Try again." returns: output on error -> return { value: "fallback" } }
```

**6. Confidence is worked out locally.** The provider's own confidence figure is ignored. For yes/no it is `|2p − 1|`, so `min_confidence: 0.6` means p of at least 0.8 or at most 0.2 (`src/normalize.ts:22-66`). Reading 0.6 as "60% sure" is an easy mistake.

**7. How it runs** (`src/runtime.ts:365-719`). The interpreter does no input or output itself. It is a generator that yields a request and is handed the answer; a driver calls the adapter (`:878-917`). Steps run one at a time. The host supplies an object with one `judge(request)` function (`src/adapters/types.ts:99-106`). A `wait` returns a JSON checkpoint with the node, input, stored counters, usage and a wait token (`:518-536`). The host stores it, watches the clock and calls `resumeFlow`. `isResumeCompatible` compares two versions and lists reasons why a sleeping flow could not move (`check.ts:975-1013`).

**8. Replay and tuning exist, though the README, reference and skill do not mention them** (`src/replay.ts`). This corrects the earlier account, which said jevy has nothing for improvement.

- `diffFlows` runs a changed flow over old cases, reuses recorded answers whose request is unchanged, and reports which outputs changed and where (`:30-84`).
- `tuneThresholds` tries a grid of thresholds against expected outputs. If a new threshold would need an answer never recorded, it says "unknown" rather than guessing (`:107-181`).

There is no split between tuning cases and test cases, and no fitted calibration.

### Gaps between what is claimed and what the code does

1. **"Uncertain or failed calls always route to an explicit fallback"** (README) is not so.
   - A question with only a `default` passes the check. A failed request or refusal then stops the run "with no failure branch". The project's own fixture records this (`conformance/eval/edge-default-without-error-path.json`; `runtime.ts:662`).
   - With no threshold, no answer counts as uncertain (`normalize.ts:73-76`). A 0.51 passes as a plain yes, and the checker does not warn, even if `on uncertain` is present and so can never fire for uncertainty.
   - The language has no way to say both must exist, except by placing `on uncertain` inside `route` (`check.ts:674-675`).
2. **The skill file says `q.entropy` can be used in rules** (`skills/jevy/SKILL.md:108`). The checker does not define it (`check.ts:724-735`), so by our reading that flow is rejected.
3. **Resuming trusts the host.** The runtime checks the checkpoint's shape and flow name, but compares neither its flow fingerprint nor its wait token (`runtime.ts:309-334`). Delivering the same event twice, or resuming on a changed flow, must be prevented by the caller. The changelog tells hosts to do this.

## Primitives it introduces

- **`judge`:** many questions, one call, ordered rules, `src/ast.ts:55-56`.
- **`on uncertain` and `on error`** as arrows, `ast.ts:56`.
- **Ordered uncertainty:** a safe rule may win before doubt is considered, `runtime.ts:194-220`.
- **`state` list:** only named values leave the process, `runtime.ts:599-621`.
- **`escalate`:** larger model with a typed answer, `ast.ts:57-58`.
- **`probe`:** read-only outside lookup with a repeat-safe key, `runtime.ts:539-597`.
- **`wait`, `store`, checkpoint:** `runtime.ts:420-537`.
- **Diagnostics with stable codes and positions:** `src/diagnostics.ts`.
- **Worst-path figures:** `check.ts:810-891`.
- **Upgrade check for sleeping flows:** `check.ts:975-1013`.

## Capabilities

| Capability | implemented / tested / demonstrated / proposed only | Where |
|---|---|---|
| Language and parser | implemented, tested, demonstrated | `src/parser.ts`; `test/parser.test.ts`; `examples/` |
| Checks before any call | implemented, tested: 128 fixtures covering 32 codes | `src/check.ts`; `conformance/check/` |
| Worst-case calls and cost | implemented, tested | `check.ts:810-883`; `test/check.test.ts:150`, `:233` |
| Rules mixed with Jev questions | implemented, tested, demonstrated | `examples/completion-gate.jevy`; `test/completion.test.ts` |
| Step to a larger model | implemented, tested; not in the examples | `conformance/eval/edge-escalation.json` |
| Wait and resume | implemented, tested, demonstrated | `test/durable.test.ts:143`; `examples/web-watch.jevy` |
| Upgrade check | implemented, tested | `test/durable.test.ts:417` |
| Replay across versions of a flow | implemented, tested, not documented | `src/replay.ts:30`; `test/replay.test.ts:10` |
| Threshold sweep | implemented, tested, not documented | `src/replay.ts:136`; `test/replay.test.ts:46` |
| Diagrams | implemented, tested | `src/svg.ts`, `src/mermaid.ts` |
| Writing a flow from a description | instructions for an AI agent only | `skills/jevy/SKILL.md` |
| Reusable parts, repeat samples, fitted calibration, held-out test | not present | — |
| Accuracy results | none found | — |

## Its most valuable ideas

1. **Make doubt and failure arrows in the graph.** A reader and a checker can both see where "not sure" goes (`check.ts:717-722`).
2. **A checker precise enough to correct a writer.** Codes, positions and messages let a language model write a flow and repair it from errors. We conclude this is a safer thing to generate than free code; that it works well is a hypothesis.
3. **Worst-case budget before the first call** (`check.ts:810-883`). It maps directly to our spend reservation.
4. **Name what leaves the process.** The `state` list limits what the model sees, so private fields stay in local rules (`runtime.ts:599-621`).
5. **A stopped decision is a small JSON record, not a sleeping process** (`runtime.ts:510-536`). That fits a gate that waits days for a person.
6. **An interpreter that does no input or output.** The same flow runs live, on recorded answers or on scripted ones (`runtime.ts:257-259`).
7. **Fixtures as the definition of the language.** 305 JSON cases let another implementation prove it behaves the same (`conformance/`).

## Assumptions and limits built into it

- One flow, one file, no reuse. Large circuits would repeat themselves.
- One step at a time; independent questions in different nodes cannot run together.
- No model question per item of a list.
- Loops exist only through a `wait` with a limit on wake-ups.
- Labels, options and prompts are fixed text; the options of a choice cannot come from data.
- The checker proves the flow is well formed. It cannot tell whether the questions are the right ones, or whether two rules contradict the intention.
- A `probe` is called read-only, but only the host can make it so.
- A person is not a kind of judge. An approval must be modelled as an event.

## Against what we have

- **Overlaps with:** our gates with fixed choices (`/home/user/org-brain/GLOSSARY.md`), runs with a stop reason, obligations with a due point, and spend reservation. A gate waiting for approve, reject or revise maps to a `wait` with a typed event, a deadline and a cancel. That mapping is ours, not a feature it names:

```jevy
// our sketch, not from the repository and not checked
wait approval {
  deadline: input.due_at
  on event "decided" as d: { choice: "approve" | "reject" | "revise", by: string } -> act
  on deadline -> remind
  on cancel -> return "withdrawn"
}
```

- **Could be reused as it is:** the npm package, as a checker and runner. Cost: low. It is TypeScript, has no dependencies, is MIT, and needs Node 22 (we run 24). We would write an adapter for our Jev route, store checkpoints in our database, and pin the version. The risk is one author and a language under three weeks old.
- **Idea worth borrowing without the code:** the check list itself, above all missing fallbacks, exhaustive choices and the worst path. In our own version both an unsure path and an error path should be required, which closes the gap described above.
- **Could be expressed in DSPy instead:** the steps, yes, as a hypothesis: a module with predictors and ordinary `if` statements. The checks, no: in free Python the branches are not data, so nothing can list missing ones. See `dspy-model.md`.
- **Compared with Sapho** (`sapho.md`). Sapho describes how values flow; jevy describes where control goes next. Sapho lets independent calls run together, asks per item of a list, has reusable subgraphs, names judges by slot (`sapho:crates/sapho-core/src/ports.rs:87-140`), and has fitted calibration and an acceptance test on held-out cases. It has no path for a failed call (`sapho:crates/sapho-runtime/src/engine.rs:489-497`), no wait, no worst-case figure, and it finds a misspelt question only after paying for the answer. A table is in `sapho.md`, "Against what we have".
- **Which to take as the model:** **jevy**, for three reasons. Its graph makes doubt, failure and waiting visible, which our gates need. Its checker does the "validate the compiled representation" step before any spend. And it is usable from Node under MIT, while Sapho is Rust under AGPL. We would change four things:
  1. Hold our form as JSON data, with text as a view, so a compiler, a page and a database can all read it.
  2. Name the judge as a slot (code, Jev, model, person) bound outside the flow, as Sapho does.
  3. Allow named reusable parts.
  4. Fingerprint the flow, and tie an acceptance record to that fingerprint, as Sapho's gate does.

  A cheap first step, before designing anything: write three of our real gates in jevy as it stands, and note what cannot be said.
- **Complements which other project:** Sapho for acceptance. SideQuestions for proposing questions, which jevy's README itself points to. jev-gates for clearer rules on how "unknown" passes through logic, going by discovery's account of it.
- **What we would still have to build:** a step from intent to flow; a link from each rule and question to the sentence of intent it serves; a person as a judge with authority checks; checkpoint storage with protection against double delivery; an acceptance test on held-out cases; reuse across flows.

## Bearing on Mulligan's ideas of 2021

- **A function defined by name, arguments and description:** realized. A question has a name, `state` as its arguments, and `ask` as its description. `escalate` adds a declared answer type.
- **Code generated from such a description:** no. A skill file helps an AI agent write flows.
- **Types decided by a yes-or-no judgment:** partly. A `bool` question decides which branch a value takes, but it does not become a type the checker knows.
- **Judging two things equivalent in meaning:** no mechanism; one could ask it as a question.
- **Examples tied to subsets of a function's arguments:** no.
- **Inferring a program from an input and a wanted output:** no. `tuneThresholds` infers only thresholds from expected outputs.
- **Examples as specification:** partly. Labelled cases drive the sweep, and fixtures define the language itself.
- **A program reasoning about itself:** no. The checker reasons about the program from outside, which is what we would want.

## The steps of the owner's progression it covers

1. Intention in natural language: **not.**
2. Identify questions, decisions, constraints and outcomes: **not.** The author does it; the skill file gives advice.
3. Intermediate representation: **covered** for one flow; no reuse between flows.
4. Compile to executable operations: **covered** from text to checked flow; not from reasoning to text.
5. Each step by Jev, code, model or person: **partly.** The first three are node kinds; a person only as an outside event.
6. Execution: **covered**, including waiting for days.
7. Independent evaluation against the intention: **not.** Only a comparison with expected outputs inside the threshold sweep.
8. Optimization: **partly.** Threshold sweep and replay; no change to questions or structure.

## What I am least sure of

- Whether the tests pass today: I ran nothing. The `q.entropy` finding is from reading, not from running the checker.
- How well a language model writes and repairs jevy files. No figures exist in the repository.
- Whether the undocumented replay and tuning functions are meant to stay. They are exported and tested.
- Whether the built-in prices are current; I did not check them.
- Whether control flow reads well once a circuit has fifty nodes. The largest example has six.
- My grammar is a summary of the parser. For edge cases the parser decides.

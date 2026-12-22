# Sapho

Paths are relative to `/home/user/research-corpus/extra/agent-ix_sapho/` unless they start with `jevy:`, which means `/home/user/research-corpus/extra/sangddn_jevy/`. "We conclude" marks our inference; "hypothesis" marks what nobody has tested. I ran none of its code, so "tested" means a test exists and I read it, not that I saw it pass.

## State

- **Last commit:** 2026-11-27 (`2580576`). The local copy is shallow and holds one commit, so earlier history is unknown.
- **Licence:** AGPL-3.0-or-later on everything, including documentation and the bundled skills (`CONTENT_RIGHTS.md`, `LICENSE`).
- **Size:** 545 tracked files; about 40,800 lines of Rust under `crates/`, tests included; 14 crates (`Cargo.toml:2`).
- **Tests:** 280 test functions under `crates/`, plus scenario tests under `tests/`. Many name the written requirement they check (for example `crates/sapho-evidence/src/gate.rs:650`).
- **Dependencies:** Rust 1.98 or later, tokio, serde and others from the public registry, plus one of the owner's own packages fetched from git, `ix-cli-kit` (`Cargo.toml:41`).
- **Maintainer:** Peter Krenesky, trading as Agent IX (`CLA.md`, `CONTENT_RIGHTS.md`). He is the only author visible in the clone.
- **Usable today:** yes as a Rust library or command-line tool built from source, at version 0.1.0. I found no JavaScript binding. The recorded examples are synthetic and make no accuracy claim (`docs/cli-guide.md:247`).

## What it is for

It makes one compound decision out of many small model questions and written rules. The decision is a graph in YAML or JSON. The same graph can be checked, run, recorded, replayed without a model, measured against labelled cases, and put through a pass-or-fail test on cases kept aside.

## How it works

There are five representations: the graph, the compiled graph, the recording, the calibration map, and the gate with its receipt.

**1. The graph is data** (`crates/sapho-graph/src/spec.rs:228-240`). It has typed inputs, ordered nodes, named outputs and named subgraphs. A node has an id, one operation, named inputs and an optional guard (`:201-211`). An input comes from a graph input, another node's output, or a typed literal (`:21-47`). There are no arrows: the order follows from which node reads which.

This is the core of a real graph, `examples/graphs/escalation.yaml`. A cheap model is always asked; an expert only when the first answer lies between 0.2 and 0.8.

```yaml
  - id: fast
    operation: {kind: ask, backend: fast}
    inputs:
      state: {kind: node, node: state, port: result}
      questions: {kind: node, node: questions, port: result}
  - id: fast_confidence
    operation: {kind: probability, question: accepted, labels: ["true"]}
    inputs: {answers: {kind: node, node: fast, port: answers}}
  # above_low (>= 0.2) and below_high (< 0.8) are two compare nodes, omitted here
  - id: uncertain
    operation: {kind: and}
    inputs:
      a: {kind: node, node: above_low, port: result}
      b: {kind: node, node: below_high, port: result}
  - id: expert
    guard: {kind: node, node: uncertain, port: result}      # the guard
    operation: {kind: ask, backend: expert}
    inputs:
      state: {kind: node, node: state, port: result}
      questions: {kind: node, node: questions, port: result}
  - id: chosen_answers
    operation: {kind: coalesce}                              # the branches meet again
    inputs:
      value: {kind: node, node: expert, port: answers}
      default: {kind: node, node: fast, port: answers}
```

**2. The operations are a closed set of 23** (`spec.rs:104-197`):

| Group | Operations |
|---|---|
| Build data | `record`, `list` |
| Ask a model | `questions` (yes/no, choice or score), `ask` (with a number of repeat samples), `shadow_ask` |
| Run host code | `code`, a Rust function registered by name |
| Collections | `map`, `filter`, `pairs`, `join`, `collect` |
| Exact logic | `and`, `or`, `not`, `compare` |
| Read an answer | `probability` (adds up the mass of named answers) |
| Calibration | `calibrate`, `calibrated_as_probability` |
| Heuristic strengths | `degree`, `reduce` (min, max, weighted mean), `complement` |
| Missing values | `coalesce`, `merge_present` |

A model's probability, a fitted probability and a heuristic strength are three different types (`crates/sapho-core/src/value.rs:135-169`). Moving between them needs an explicit node.

**3. Guards, reuse and joins.**

- *Guard:* a Boolean input. If false, the node does no work and each output is "absent" (`crates/sapho-runtime/src/engine.rs:290-310`). The compiler makes every output of a guarded node optional, so a later node cannot forget that it may be missing (`crates/sapho-graph/src/compile.rs:210-223`).
- *Meeting again after a branch:* `coalesce` takes the value or a default. `merge_present` takes 2 to 32 optional values and fails unless exactly one is present (`crates/sapho-runtime/src/operators.rs:21-46`).
- *Reuse:* a named subgraph can be called only through `map`, once per item of a list. It needs an input called `item` and one output called `result` (`compile.rs:507-529`). Using it once means wrapping the value in a one-item list. From `examples/reference/collections.yaml`, reformatted:

```yaml
- id: mask
  operation: {kind: map, graph: keep}
  inputs:
    items: {kind: input, name: left}
    cutoff: {kind: literal, value: {id: constant, value: {kind: number, value: 0.7}}, value_type: {kind: number}}
subgraphs:
  keep:
    inputs: {item: {kind: record, fields: {key: {kind: text}, score: {kind: number}}}, cutoff: {kind: number}}
    nodes:
    - id: test
      operation: {kind: compare, comparator: greater_equal}
      inputs: {a: {kind: input, name: item, path: [score]}, b: {kind: input, name: cutoff}}
    outputs: {result: {kind: node, node: test, port: result}}
```

- *`join`* is the database kind: pairs of records from two lists whose key fields are equal (`operators.rs:287-311`).

**4. Compiling checks the graph without calling anything** (`compile.rs:44-407`). It refuses:

- repeated ids, unknown nodes, ports or subgraphs, cycles, and subgraphs that call themselves;
- any input whose type differs from what the operation needs (`:202-205`);
- a guard that is not Boolean, or a graph with no outputs;
- a decision that depends on a shadow call, or a shadow call that depends on an ordinary one (`:145-167`, `:309-355`);
- more than 4,096 nodes or 16 levels of subgraph.

**What it does not check:**

- The question id and answer labels in a `probability` node. It tests only that they are filled in and distinct (`:614-629`). A misspelt question is found after the model has been paid, at `crates/sapho-core/src/model.rs:205-233`.
- Whether an unsure answer or a failed call has somewhere to go.
- The worst-case number of calls or the cost.

**5. Running** (`engine.rs`). Nodes run in stages by dependency. Independent model calls in one stage run together, four at a time by default. Limits cover nodes, items, 128 model calls, concurrency, bytes and 60 seconds (`:44-55`). Items of a `map` run one after another (`:1015-1029`). **Any failed node ends the whole run** (`:489-497`). There is no "on error" path in the format.

**6. Recording and replay** (`crates/sapho-recording/src/lib.rs`). The recorder stores each valid request and response pair (`:157-184`). Replay looks up the SHA-256 of the whole request: model, expected model, policy, state and ordered questions (`:193-196`). If nothing matches exactly it returns an error and never calls a live model (`:393-401`). Changing a threshold therefore costs no calls; changing a word in a question needs a new recording. Two different answers to the same request make the file unusable (`:299-311`). The trace is separate: every node's inputs, outputs, guard, status and exchange (`crates/sapho-runtime/src/trace.rs:60-82`).

**7. Calibration** (`crates/sapho-evidence/src/calibration.rs:80-239`). It fits isotonic regression (a step-shaped map that may only rise), using the pool-adjacent-violators method. Between fitted points it draws straight lines, and it is flat beyond the ends (`crates/sapho-core/src/calibration.rs:153-178`). It fits one yes/no output against true/false labels on the **development** cases only. It refuses:

- held-out cases (`:89-91`);
- labels made by a model that also answered in that run (`:109-115`);
- fewer than 20 cases, or fewer than 2 of either label (`:131-137`);
- answers from more than one model or binding (`:138-145`);
- any failed case, or an output fed by more than one model call (`crates/sapho-cli/src/command.rs:542-549`).

The map is a typed literal placed inside the graph, with fingerprints of the cases, observations, graph and model name. The command-line tool checks the model name at each use. The library leaves that check off unless asked (`engine.rs:102-118`).

**8. The pre-registered test on held-out cases** (`crates/sapho-evidence/src/gate.rs`).

*What is registered.* A gate file, written before the run (`:46-62`). The repository commits no example file, so this one is assembled by us from the type definition; the numbers are ours:

```json
{ "version": 1, "dataset": "my-cases", "dataset_content_digest": "dataset-v1:sha256:…",
  "split": "held_out", "graph_semantic_identity": "graph-v1:sha256:…",
  "outputs": { "risk": { "minimum_margin": 0.05, "maximum_ece": 0.1, "minimum_true_recall": 0.8,
    "minimum_false_recall": 0.8, "maximum_disagreement": 0.05, "minimum_scored_count": 100 } } }
```

`gate-register` checks that the file names exactly this dataset, this graph and **every** public output. It then writes a receipt holding the full gate and the SHA-256 of the file's bytes (`:176-201`; `command.rs:925-945`). The fingerprints ignore formatting but cover all cases, labels and label origins (`:168-174`), and the whole graph (`crates/sapho-graph/src/identity.rs:11-45`).

*What counts as passing.* One main run and at least two repeats, by default live. All six bars must pass for every output:

| Bar | Passes when |
|---|---|
| Margin | share correct minus the share a constant guess would get is **strictly** above the minimum |
| Calibration error (ECE) | at or below the maximum, over ten confidence bands |
| Recall on true cases | at or above a floor that must be more than zero |
| Recall on false cases | the same |
| Disagreement | share of cases where any run gives a different answer is at or below the maximum |
| Scored cases | at or above the minimum |

A missing number is "not computed" and never a pass (`:244-271`). A missing label, a failed case or fewer than two repeats makes the evidence incomplete (`:414`, `:484-494`). The command exits 0 for go, 1 for a complete no-go and 2 for incomplete or refused (`command.rs:1098-1104`).

*What stops someone changing the test after seeing results.* Within one receipt, quite a lot:

- Evaluation re-reads the gate file and refuses if one byte differs from the receipt (`gate.rs:203-218`).
- A changed case, label or graph changes a fingerprint and is refused.
- An existing receipt cannot be overwritten (`crates/sapho-cli/src/io.rs:167-180`).

Across receipts, **nothing stops it**:

- Anyone can lower a bar and register again under a new file name. The project's own test does the equivalent: it sees a "go", changes a bar, registers `receipt2.json` and evaluates again (`crates/sapho-cli/tests/invocation.rs:2474-2558`).
- `measure --split held_out` shows held-out results with no gate at all (`command.rs:775-883`).
- The receipt has no date, author or signature. The specification says so itself: it "SHALL not claim an externally trusted creation time" (`spec/modules/evidence/functional/FR-069.md:51`).
- Nothing counts how often a held-out set has been used.
- The gate does not name the model (`docs/cli-guide.md:290`), and a `code` node, in a custom Rust host, is fingerprinted by name, not by its contents. Either can change under a passed gate.

So it catches accidents and leaves a trail. It does not stop a person, or an AI agent, that wants to pass. **We conclude** the missing half is an append-only record outside the doer's control, which our platform has.

*A larger limit than the earlier account said.* Discovery reported that the bars apply to Boolean outputs. They are computed, but **a Boolean output can never pass**: it has no calibration error, so that bar is "not computed" (`gate.rs:498-501`; stated at `docs/cli-guide.md:297`). A fitted probability is not read as a prediction either, unless converted first (`:360-366`). Because every public output must pass, the README's own review rule, whose decision `needs_review` is Boolean, cannot get a "go" as written. Probabilities are always cut at 0.5, whatever threshold the graph uses.

## Primitives it introduces

- **Typed node with optional guard:** `spec.rs:201-211`.
- **Guard makes outputs optional:** `compile.rs:210-223`.
- **`merge_present`:** exactly one branch must have run, `operators.rs:21-46`.
- **`shadow_ask`:** a second model answers the same case and cannot affect the result, `spec.rs:136-141`, `compile.rs:309-334`.
- **Named backend:** the graph says `judge`; a separate file says which model that is, `crates/sapho-core/src/ports.rs:87-140`.
- **Graph fingerprint by meaning:** `identity.rs:11-45`.
- **Exact replay with no live fallback:** `crates/sapho-recording/src/lib.rs:393-401`.
- **Calibration map as a value in the graph:** `crates/sapho-core/src/calibration.rs:59-91`.
- **Label origin** (model, AI agent, human, deterministic check): `crates/sapho-evidence/src/lib.rs:131-151`.
- **Gate, receipt, six bars:** `gate.rs:14-27`, `:46-62`, `:112-119`.

## Capabilities

| Capability | implemented / tested / demonstrated / proposed only | Where |
|---|---|---|
| Graph as YAML or JSON | implemented, tested, demonstrated | `spec.rs:251-314`; `crates/sapho-graph/src/tests.rs:97`; `examples/graphs/` |
| Type and cycle checks before running | implemented, tested | `compile.rs`; `tests.rs:235` |
| Check of question ids and labels before running | not present | `compile.rs:614-629` |
| Worst-case cost before running | not present; run-time limits only | `engine.rs:44-55` |
| Fallback when a model call fails | not present | `engine.rs:489-497` |
| Guards and layered questions | implemented, tested, demonstrated | `tests/scenarios/router.rs:526`; `examples/graphs/escalation.yaml` |
| Record and replay | implemented, tested, demonstrated | `tests/scenarios/recording.rs:46`; `examples/recordings/` |
| Repeat samples with a disagreement figure | implemented, tested | `engine.rs:1370-1417`; `tests/scenarios/sampling.rs:138` |
| Calibration | implemented, tested on synthetic numbers | `calibration.rs:313`, `:488` |
| Comparing a second model silently | implemented, tested | `crates/sapho-evidence/src/shadow.rs:111-217`; `tests.rs:66` |
| Ranking candidate graphs on development cases | implemented, tested, demonstrated | `crates/sapho-evidence/src/lib.rs:755-815`; `examples/reports/` |
| Gate on held-out cases | implemented, tested; no worked example or committed report | `gate.rs`; `crates/sapho-cli/tests/invocation.rs:2361` |
| Writing a graph from a request in words | instructions for an AI agent only, no code | `plugins/sapho/skills/create/SKILL.md` |
| Proposing better graphs | not present; the user supplies candidates | `plugins/sapho/skills/tune/SKILL.md` |

## Its most valuable ideas

1. **Bind the acceptance test to exact fingerprints.** A pass means "these bars, these cases, this graph", and cannot drift onto a later version (`gate.rs:176-218`).
2. **Beat the best constant guess.** If 90% of cases are "no", 90% correct proves nothing. The margin bar and two separate recall floors catch that (`gate.rs:495-505`).
3. **"Not computed" is never a pass** (`gate.rs:244-271`). This is our rule about evidence, held by code.
4. **A model may not mark its own work.** Labels made by the answering model are left out of scoring and refused in calibration (`lib.rs:502-505`; `calibration.rs:109-115`).
5. **Separate the question from the rule.** Recorded answers are reused when only thresholds change, so comparing rules is free (`docs/improve-a-rule.md`, "When you need a new recording").
6. **Different kinds of number are different types.** A heuristic score cannot pass silently as a probability (`compile.rs:586-658`).
7. **A shadow judge that provably cannot affect the result** (`compile.rs:309-355`). This suits trying Jev beside today's judge.

## Assumptions and limits built into it

- Labels are Boolean only (`lib.rs:169`). A choice must be turned into yes/no outputs to be measured.
- No waiting and no person: a run is one call of up to 60 seconds by default, with nothing to resume.
- One failure ends the run. An unsure answer is handled only if the author builds the band by hand.
- `and` and `or` do not skip work, and unused nodes still run (`docs/graph-reference.md`).
- The format is long. One threshold takes a node with a typed, named literal; the escalation graph needs 11 nodes.
- The gate gives no confidence interval, and allows a minimum of one scored case. The strength of the test is the author's responsibility.
- Development and held-out are marked in the same file by whoever writes it.
- Model identity is the name the provider reports, not proof of which model ran.

## Against what we have

- **Overlaps with:** Org Brain's calibration against known verdicts and hypotheses written before a run (`/home/user/org-brain/knowledge/decisions/CD-070.md`), and the ruling that the doer does not accept its own work. We already require a hypothesis and a named judge first. Sapho adds the exact binding by fingerprint, the constant-guess bar and the repeat-run bar. We add what it lacks: a dated record in a database.
- **Could be reused as it is:** the command-line tool as a separate offline program. The cost is a Rust build in our pipeline, a second language, and AGPL duties. As a library inside our Node platform it would need a binding we would have to write. We advise against that.
- **What AGPL would mean** (our reading of the licence text, not legal advice):
  - *Used as a library in a hosted platform.* Section 13 says that if you modify the program, users who interact with it over a network must be offered the source of your version, free of charge (`LICENSE:540-551`). "Modify" includes adapting it into a work based on it (`LICENSE:72-75`), and such a work is licensed as a whole under AGPL (`LICENSE:210-216`). Linking Sapho into our server would probably make the combined server such a work, so we should expect to offer our own server source to every user.
  - *Run unmodified as a separate program.* Running it is freely permitted (`LICENSE:146-147`), and separate independent works are not covered (`LICENSE:223-231`). The risk is much lower, but how closely the two are tied matters and a lawyer should judge it.
  - *Only the ideas borrowed.* The licence covers the code and text, not the idea of fingerprinting a gate or requiring six bars. Our own implementation in our own words carries no AGPL duty. Copying source, test files, specification text or the skill files does.
  - *A bought licence may be possible.* The contributor agreement lets the maintainer offer commercial terms (`CLA.md`, section 2). None is advertised in the repository.
- **Idea worth borrowing without the code:** the gate, first; then label origin, the shadow judge, replay by exact request, and separate types for separate kinds of number.
- **Could be expressed in DSPy instead:** partly, as a hypothesis. The flow could be a DSPy module and the bars a metric. The checked, fingerprinted data file is the part ordinary module code would not give; `dspy-model.md` covers what DSPy itself saves.
- **Compared with jevy.** The two make opposite choices:

| | Sapho | jevy |
|---|---|---|
| Shape | values flow between nodes; order is worked out | control moves along named arrows |
| Failure or unsure answer | not in the format; failure ends the run | a branch; the checker asks for at least one (`jevy:src/check.ts:721`) |
| Misspelt question or answer | found after the call | found before (`jevy:src/check.ts:747-755`, `src/expr.ts:104`) |
| Worst-case calls and cost | not computed | computed (`jevy:src/check.ts:810-883`) |
| Waiting days for a person | no | yes, by saved checkpoint |
| Independent calls together | yes | no, one node at a time |
| Lists of items | `map`, `join`, `filter` | only `any` and `first`, without model calls |
| Reusable parts | subgraphs, through `map` | none |
| Who the judge is | named slot bound outside the graph | fixed by node kind; the host supplies the adapter |
| Acceptance test, fitted calibration | yes | no; threshold sweep only |
| Language and licence | Rust, AGPL | TypeScript for Node 22+, MIT |

- **Which to take as the model:** **jevy for the representation, Sapho for the acceptance step.** Our decisions wait for people, must have a way out when a judge is unsure or fails, and run in Node. jevy treats those three as part of the format; Sapho has none of them. From Sapho's format we would add three things: named judge slots bound outside the graph, reusable parts, and the fingerprint. For a circuit that fans out over many items with no person in it, Sapho's shape is better.
- **Complements which other project:** jevy, as above. Also trimset and DecisionOps, which discovery says can decline to certify when data is too thin; Sapho leaves that to the author's minimum count.
- **What we would still have to build:** a step that writes the graph from an intent; a link from each node to the part of the intent it serves; failure, unsure and waiting paths; a person as judge; an append-only gate record with a date, an author and a count of uses of each held-out set; model and code versions inside what is fingerprinted; bars for choices as well as yes/no.

## Bearing on Mulligan's ideas of 2021

- **A function defined by name, arguments and description:** partly. A question has an id, instructions and described answers; the state record is its arguments.
- **Code generated from such a description:** no. The `create` skill asks an AI agent to write the graph; no code does it.
- **Types decided by a yes-or-no judgment:** not as a type system. A yes/no question used as a guard has a similar effect.
- **Judging two things equivalent in meaning:** no. Its "semantic identity" means equal after normalizing the file, not equal in meaning.
- **Examples tied to subsets of a function's arguments:** no.
- **Inferring a program from an input and a wanted output:** no. It ranks candidates it is given.
- **Examples as specification:** partly, and this is its strongest link. Labelled cases plus six bars decide whether a graph is acceptable.
- **A program reasoning about itself:** no. The graph is data that another program could read and change.

## The steps of the owner's progression it covers

1. Intention in natural language: **not.** Only a skill text for an AI agent.
2. Identify questions, decisions, constraints and outcomes: **not.** The author does this.
3. Intermediate representation: **covered.** Typed, closed, independent of any framework.
4. Compile to executable operations: **covered** from graph to checked stages; not from reasoning to graph.
5. Each step by Jev, code, model or person: **partly.** Jev, other models and Rust code; no person.
6. Execution: **covered**, except waiting and recovery from failure.
7. Independent evaluation against the intention: **partly.** Strong evaluation against labels. Nothing checks that the labels express the intention.
8. Optimization: **partly.** Ranking supplied candidates and fitting calibration; no search.

## What I am least sure of

- Whether the tests pass today: I ran nothing.
- Whether the dependency `ix-cli-kit` can be fetched by outsiders. I did not check.
- How a court would treat a separate Sapho process called by a hosted platform. That needs a lawyer.
- Whether the 0.5 cut in the gate is deliberate policy or a first version. The specification states it (`FR-070.md`) without giving a reason.
- The README caption says the chosen rule "is measured once on held-out cases". Nothing in the code limits it to once. I read this as advice, not a promise of enforcement.

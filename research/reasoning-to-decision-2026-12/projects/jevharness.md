# JevHarness

Paths are relative to `/home/user/research-corpus/extra/TianyuCodings_JevHarness/`. I read the code and the published run archive and ran none of the project's code. Statements marked **(my count)** come from my own read-only script over the archived run, not from the project.

## State

- **Last commit:** 2026-12-18, `a6a46f0`. The clone holds one commit, so I cannot see its history.
- **Licence:** none. There is no LICENSE file, and no licence field in `pyproject.toml`, `CITATION.cff` or the plugin manifest. Assume no permission to copy. GEPA, the optimizer it depends on, is MIT.
- **Size:** 4,872 lines of Python in `auto_jev/`. The part that matters to us is small: format 240 lines (`spec.py`), dependency graph 169 (`flow.py`), runtime 274 (`runtime.py`), optimizer wrapper 556 (`evolution.py`). The clone is about 48 MB, mostly the Pokémon archive.
- **Tests:** 297 Python test functions in `tests/`, plus some JavaScript tests. No continuous-integration configuration in the clone. I did not run them. The sandbox tests have no skip for Linux, so I expect some to fail there.
- **Dependencies:** `gepa==0.1.4` (pinned), httpx, openai, anthropic, fastapi, uvicorn, python-dotenv (`pyproject.toml`). It does not use DSPy.
- **Maintainers:** one author, Tianyu Chen (`CITATION.cff`).
- **Usable today:** partly. On a Mac, yes, with Jev access. On Linux, by reading the code, pipelines made only of expressions and Jev questions (version 2) should run; any pipeline with a Python node (version 3) stops with an error.

## What it is for

A language model writes a task-specific pipeline of ordinary code and Jev questions, as one JSON document. A runtime runs that document without the language model. If there is a scoring function and a set of cases, GEPA repeatedly gives the language model the pipeline plus full records of scored runs, and asks for a better complete pipeline. The winner is frozen with fingerprints of everything it was tested with.

## Short answer to the owner's hypothesis

Yes, this is a working precedent for "reason expensively once, then run a cheap decision circuit", and it needs neither DSPy nor a new language. It covers steps 4 and 6 of the progression well, and parts of 3, 5 and 8. It leaves to a person, or to a coding assistant following written instructions, the two steps that are hardest for us: turning the intention into decisions and a success test (2), and checking the result against the intention independently (7).

The evidence that it works is thin: one game, 12 selection cases, and a gain that came almost entirely against an opponent that moves at random. In the winning pipeline almost all the reasoning became ordinary code. Jev changed the action on about one turn in ten.

## How it works

### 1. What the language model is asked to produce

There are two separate moments, and only the second is code.

**First pipeline: instructions, not a program.** No function takes an intention and returns a pipeline. `skills/jev-harness/SKILL.md` tells a coding assistant (Claude Code or Codex) how to do it, and `docs/task-authoring.md:15-26` shows the pattern: give the model the schema, the rules and examples, then call `validate_spec` on what comes back. The skill first requires a "task contract": outcome, inputs and outputs, evidence, evaluation, permissions, budget, data split (`SKILL.md:10-25`). The Pokémon starting pipeline is a hand-kept source file (`examples/pokemon/seed.py`); the repository does not say who or what wrote it.

**Every improved pipeline: a fixed prompt in code** (`auto_jev/evolution.py:442-449`). The prompt is one JSON object with five keys: `instruction`, `task`, `schema`, `parent`, `training_feedback`. The instruction as actually sent in round 1 of the published run:

> Evolve the complete Jev dependency graph on the stated task. Return ONLY a complete PipelineSpec JSON object, with no explanation. Use version 3. Evolve Python source functions run(obs, nodes, memory), expression nodes, Jev nodes, and the dependency graph together. Python nodes must declare explicit depends_on for every node output they read. Jev questions_expression may construct the complete runtime question map from preceding code outputs; keep provider question/criteria constraints and only select actions offered by the task. Python executes in isolation and cannot change the evaluator or access its private state. You are not restricted to one Jev call, the seed topology or small prompt edits. Independent nodes run in parallel; dependent nodes wait for their inputs. Inspect ALL supplied complete training trajectories including intermediate successes, failures, finalization, decisions and outcomes. Training episode outcomes are hindsight feedback, never runtime observations. Do not change the Jev model, task contracts or evaluator.

The intention appears only as `task.objective` and free-text `task.context`. For Pokémon the objective is one sentence: "Maximize average engine-confirmed battle reward: win=1, loss=0, draw=0.5." (`examples/pokemon/seed.py`, `TASK_CONTEXT`). The context also carries the validator's own source code, so the model can see exactly what will be rejected (`examples/pokemon/execution_contract.py:27,60-61`).

In the published run the model was `claude-opus-5` at effort `xhigh`. Prompts were 333 KB to 869 KB after removing repetition, from 3.2 MB to 9.9 MB of full records. Nearly all of the prompt is run records.

### 2. A real produced pipeline

`examples/pokemon/sample/selected-pipeline.json`, the winner of the published run. Code bodies are cut where marked; everything else is as written.

```json
{"version": 3, "name": "Pokemon race-aware risk calculator policy", "jev_model": "typesafe-ai/jev",
 "nodes": [
  {"id": "features", "kind": "python", "depends_on": [],
   "source": "def norm(txt): ... [CUT: about 700 lines, 32 functions] ... def run(obs, nodes, memory): ..."},
  {"id": "plan", "kind": "jev", "depends_on": ["features"],
   "state": "{'position': nodes['features']['summary'], 'options': nodes['features']['brief'], 'opponent_team': nodes['features']['foeview'], 'recent_log': obs['history'][-24:]}",
   "questions": {
     "switch_now": {"type": "noul", "instructions": "Given the position summary and the listed options, would switching the active Pokemon out this turn lead to a better final battle result than attacking with it? [CUT]"},
     "hidden_coverage": {"type": "noul", "instructions": "[CUT]"},
     "recover_now": {"type": "noul", "instructions": "[CUT]"},
     "setup_now": {"type": "noul", "instructions": "Is this a safe moment to use a stat boosting move instead of attacking, because the active Pokemon comfortably survives the predicted incoming damage and would then threaten the remaining opponent team?"}}},
  {"id": "pick", "kind": "jev", "depends_on": ["features"],
   "state": "{'position': nodes['features']['summary'], 'our_team': nodes['features']['teamview'], 'opponent_team': nodes['features']['foeview'], 'recent_log': obs['history'][-24:]}",
   "questions_expression": "nodes['features']['choice_questions']"},
  {"id": "decision", "kind": "python", "depends_on": ["features", "plan", "pick"],
   "source": "[CUT: about 100 lines]"}],
 "output": "nodes['decision']",
 "memory_update": "{'previous_action': nodes['decision'], 'previous_turn': obs['turn'], 'previous_phase': obs['phase'], 'switch_streak': (get(memory, 'switch_streak', 0) + 1) if (nodes['decision'][0:6] == 'switch' and obs['phase'] == 'move') else 0}"}
```

(`noul` is Jev's yes/no question, answered with a probability.)

The core of the `decision` node shows how the answers are combined:

```python
if isinstance(fin, str) and fin in byid:
    return fin                                  # code found a knockout: Jev's answers are not used
...
if cnd.get('is_switch') is True:
    val = val + 30.0 * (swn - 0.5)              # Jev's probability as a hand-set weight
...
if isinstance(pickid, str) and pickid in scored:
    if scored[pickid] >= bestval - 10.0:        # Jev's choice wins unless code scores it 10 points worse
        return pickid
return best
```

The 30, 26, 24 and 10 are numbers the language model wrote. Nothing in the project fits or calibrates them.

**What the reasoning became.** As JSON, the two Python nodes take about 36,900 characters and the two Jev nodes about 2,000 **(my count)**. The feature node contains a type chart and a table of base figures for 82 species. This confirms the earlier account.

**How often Jev mattered (my count).** Of 120 archived decisions by the winner on the selection set, 115 had more than one legal action. In 12 of those a code rule picked a knockout and ignored Jev. In the other 103 the final action matched Jev's choice 102 times, but it also matched what the code's own scores would have picked 92 times. So Jev changed the action on 11 of 115 turns. This does not show those 11 were unimportant. In the starting pipeline the final action was always Jev's choice, so improvement moved the judging from Jev into code.

### 3. The pipeline format in full

Defined by `validate_spec` (`auto_jev/spec.py:148-195`) and described to the model by `pipeline_schema` (`spec.py:219-240`).

| Field | Meaning |
|---|---|
| `version` | 1 = strictly in order; 2 = dependency graph; 3 = graph plus Python nodes and questions built at run time |
| `name`, `jev_model` | required text; the Jev model cannot be changed during improvement (`evolution.py:473`) |
| `nodes` | list, at most 64 |
| `output` | one expression that sees every node's result |
| `memory_update` | optional expression that returns the memory for the next step |

**Node kinds: three only.**

| Kind | Fields | Does |
|---|---|---|
| `expression` | `expression`, optional `depends_on` | one-line calculation in a restricted language |
| `jev` | `state`, and exactly one of `questions` or `questions_expression` (version 3), optional `depends_on` | sends state and questions to Jev; result is the answers |
| `python` | `source`, mandatory `depends_on` | a function `run(obs, nodes, memory)` in a sandbox; version 3 only |

There is no node for a language model and none for a person. There is no nesting of one pipeline in another, and no loop between nodes.

**Dependencies.** Found automatically by reading `nodes['some_id']` in expressions, and added to any `depends_on` list (`flow.py:28-58, 111-132`). Python nodes must declare theirs. A node sees only what it depends on.

**Conditions.** There are none at node level. Every node always runs. "If" exists only inside an expression (`a if b else c`), inside Python code, or in how `output` picks among results. So a branch cannot skip a Jev call, there is no "ask a stronger judge when unsure", and "I don't know" is not a built-in outcome. A pipeline can only offer it as an answer option.

**Expression language.** Arithmetic, comparison, if/else, indexing, lists and dictionaries, and eleven functions: min, max, abs, sum, len, mean, std, last, clip, get, column (`spec.py:48-67`). At most 12,000 characters and 512 syntax elements each.

**Other limits.** Whole pipeline 200,000 characters (`spec.py:194`); JSON nesting 30 levels; 1 to 255 questions per node, 1 to 255 choices, 2 to 10 score levels (`spec.py:129-145`). Python node: 64 KB source, 5 seconds, 2 CPU seconds, 512 MB, 1 MB output, 2 MB input (`python_nodes.py:17-23`), no imports or classes, only listed names and methods (`python_nodes.py:30-99`).

**What validation rejects.** Unknown fields or node kinds, duplicate ids, cycles, self-dependency, unknown dependencies, references that cannot be resolved by reading, malformed questions, disallowed Python, oversize.

**What validation does not notice** (from reading the code):
- a node whose result nobody uses;
- a reference to a question id that does not exist inside a real node;
- a Python node reading a node it did not declare. This fails only at run time, unless the code guards against it;
- a choice that is asked but never handled;
- total cost or number of Jev calls;
- anything about meaning.

### 4. How the runtime runs it and what it records

`PipelineRuntime.run` (`runtime.py:67-103`) takes an observation and a memory. Nodes start as soon as their dependencies finish, on up to 8 threads (`:117-159`). Each gets its own copy of its inputs (`:186`). After all nodes finish, `output` and then `memory_update` are evaluated; memory changes only if everything succeeded.

For every node it records id, kind, dependencies, status (`ok`, `error`, `blocked`, `cancelled`), start and end time, exact inputs, output, the code or expression, and for Jev nodes the exact state, questions and full response (`:162-214`). On failure it raises an error that carries the complete partial record (`:80-87`). One failed node stops the whole pipeline; there is no fallback path or per-node retry in the runtime. The TypeSafe transport retries some HTTP errors up to four times (`providers.py:109-112`).

Shape of one record, from the published run (long values shortened):

```json
{"id": "features", "kind": "python", "depends_on": [], "status": "ok",
 "started_ms": 0.7486669928766787, "ended_ms": 142.35829198150896, "elapsed_ms": 141.60962498863228,
 "input_context": {"...": "..."}, "output": {"...": "..."}, "source": "def norm(txt): ..."}
```

Jev responses can be cached by a fingerprint of model, state and questions, and replayed with network calls forbidden (`providers.py:64-91`).

### 5. How GEPA is used

- **What is changed:** the whole graph. The entire pipeline is one piece of text handed to GEPA as a single component, `{'pipeline': json}` (`evolution.py:496`). GEPA's own rewriting model is switched off (`reflection_lm=None`) and replaced by the project's `propose` function (`:434-491`). GEPA supplies the search bookkeeping: which parent, which batch, accept or not.
- **What drives it:** one number per case from a scoring function the user writes (`:378-380`). Higher is better. Cost and speed do not count unless that function includes them. A pipeline that crashes scores -1,000,000,000 (`:30, 388`).
- **One round:** pick a parent among those best on at least one selection case; run it on a small training batch with full records; ask for a new pipeline; validate it; run it on the same batch; keep it only if the summed score is strictly higher (`:499`; rule read in GEPA 0.1.4, `gepa/strategies/acceptance.py`); then run it on every selection case. The final winner has the highest selection average (`:510`).
- **Invalid proposals:** rejected and the round is spent (`:470-477`). The model is not shown the error and asked to repair it.

**Published run** (`examples/pokemon/sample/archive/`, `examples/pokemon/README.md`):

| Pipeline | Parent | Training batch of 2: parent, then child | Kept? | Selection set (12 games) | All training games seen |
|---|---|---|---|---|---|
| start `3119e57a` | none | none | start | 3 wins | 1 of 2 |
| round 1 `87511595` | start | 1, then 2 wins | yes | 7 wins | 10 of 14 |
| round 2 `809c0e2c` | round 1 | 1, then 1 | no | not run | 1 of 2 |
| **round 3 `0617b0bb`** | round 1 | 1, then 2 | yes, **winner** | **9 wins** | 2 of 4 |
| round 4 `a802df0d` | round 3 | 0, then 0 | no | not run | 0 of 2 |
| round 5 `c699bd0f` | round 1 | 0, then 1 | yes | 7 wins | 1 of 2 |

74 games and 1,032 decisions in total. Labelled cases: 18 training games defined, 14 of them ever used; 12 selection games. From the run name to its last update is about 48 minutes (my inference from timestamps). Median full decision time for the winner is 568 ms (`README.md`, Latency).

**How much weight the result can bear (my reading of the archive):**
- The 12 games are 6 match-ups, each played with two random seeds, so there are fewer independent cases than 12.
- Six games turned from loss to win and none the other way. **Five of those six were against an opponent that chooses moves at random.** The winner took 6 of 6 against the random opponent, 2 of 2 against the "heuristic" one (which the starting pipeline also won), and 1 of 4 against the "maximum power" one.
- The winner is the best of four pipelines measured on those same 12 games, so 9 of 12 is flattered by selection. The README says this openly (`README.md:50`).
- Each accept-or-reject decision rested on two games.

### 6. Guards against fitting the training cases

| Guard | State |
|---|---|
| Training and selection cases are separate, ids must differ | implemented, `evolution.py:279-280` |
| Selection cases never enter the improvement prompt | implemented; I found no selection-case id in the five archived prompts |
| Every kept pipeline is run on all selection cases | implemented, `:500` |
| Freeze first, then open a held-out test file, checked by fingerprint | implemented for the two supplied experiments: `auto_jev/experiment.py:142-165`, `examples/pokemon/run.py:370-375`. Not enforced by `run_evolution` itself |
| Time order respected | trading task only, `evolution.py:291-294` |
| Comparison with a code-only pipeline improved in the same way | implemented, `examples/pokemon/run.py:312-338, 377-380` |

**What is missing.** No minimum number of cases, no confidence interval, no repeated runs, no penalty for size or complexity, no rule that says "not enough evidence to accept".

**An important gap in the published evidence.** The Pokémon experiment program is written to play 12 sealed test games with four pipelines: the start, the improved, the code-only start and the code-only improved. No result of either comparison is in the repository. The archive's own note says it leaves out "other research runs and evaluation partitions" (`examples/pokemon/sample/README.md`), and the export script refuses to publish test routes (`scripts/export_pokemon_site.py:203-204`). I cannot tell whether those games were played. These are exactly the numbers that would show whether the gain holds on new cases, and whether Jev adds anything over code.

### 7. Is the pipeline checked against the original intent?

No, apart from the score. In code there are only two other checks: the output must be a legal action, which each task's own adapter enforces (`examples/pokemon/adapter.py:193-195`), and the evaluator, rules and data must not have changed (`auto_jev/frozen.py:102-178`). Nothing asks whether the questions express the intention, whether a node does what its name says, or whether the scoring function measures what was wanted. The skill tells the coding assistant to settle the evaluator with the user and not to invent one (`SKILL.md:10-25`; `references/evaluation.md`). That is instruction only.

It does hold one of our rules firmly: the pipeline cannot touch its own evaluator. The evaluator runs outside the pipeline, and its source file is fingerprinted.

## Primitives it introduces

- **PipelineSpec**: a whole decision pipeline as one JSON document. `auto_jev/spec.py:148`
- **Restricted expression language**: calculations that are data, not executable code. `spec.py:56-126`
- **`questions_expression`**: Jev questions and choices built at run time from earlier results. `spec.py:172-177`, `runtime.py:196-200`
- **Dependency inference**: the graph is read out of the references. `flow.py:28-58`
- **PipelineRuntime and node record**: `runtime.py:46, 162-214`
- **Full-trajectory feedback**: whole runs, never shortened; if too large, stop rather than cut. `reflection.py:19-29, 79-81`
- **Task contract**: fingerprints of evaluator, rules, data and engine. `frozen.py:85-99`
- **Frozen artifact**: the pipeline plus everything it was tested with; refuses to run if anything changed. `evolution.py:530-548`, `frozen.py:181-197`

## Capabilities

| Capability | State | Where |
|---|---|---|
| Pipeline of decisions as data, validated before use | tested | `spec.py:148-195`; `tests/test_flow.py`, `tests/test_pipeline_v3.py` |
| Parallel execution by dependency | tested | `runtime.py:117-159`; `tests/test_flow.py:97,137` |
| Complete record of every node, also on failure | tested | `runtime.py:162-232`; `tests/test_flow.py:209` |
| Choices built at run time | tested | `tests/test_pipeline_v3.py:170` |
| Language model rewrites the whole graph from scored runs | demonstrated | `evolution.py:434-502`; Pokémon archive |
| Works on a task that is not trading | tested with a toy case; demonstrated on Pokémon | `tests/test_engine.py:15` |
| Resume after a crash without paying twice for a recorded answer | tested | `tests/test_evolution_rounds.py:191` |
| Freeze and refuse if anything changed | tested | `tests/test_task_contract.py` |
| Sealed test after freezing | implemented, tested with fakes; **no result published** | `examples/pokemon/run.py:370-430`; `tests/test_pokemon_run.py` |
| Improved code-only comparison | implemented; **no result published** | `examples/pokemon/run.py:312-338` |
| Python nodes on Linux | not available | `python_nodes.py:102-105` |
| First pipeline from a plain-language intention | written instructions only | `skills/jev-harness/SKILL.md` |
| Skipping a node, falling back, escalating to a stronger judge | absent | `spec.py:162-184` |
| Fitting thresholds or checking calibration | absent; the skill warns to do it | `SKILL.md`, "Build the first pipeline" |
| Checking a pipeline against the intention | absent | none |

## Its most valuable ideas

1. **The whole circuit is one piece of text a model can rewrite.** An optimizer that only knows how to improve text can then change structure, not just wording. This is the simplest answer we have to "how do we optimize the composition?" `evolution.py:496`
2. **Validator first, and show the model the validator.** Proposals are checked by code before anything runs, and the prompt includes the validator's source. Cheap and general. `execution_contract.py:27`
3. **Code computes the choices, Jev picks among them.** `questions_expression` lets code offer only what is possible now, each option described with computed facts. This is our decision gate, "input, state, fixed set of choices", in working form. `runtime.py:196-200`
4. **Feedback is the full record, not a summary**, and too-large input stops the run instead of being silently cut. `reflection.py:79-81`
5. **Separate "the pipeline is bad" from "the environment broke".** An outage never counts as a losing pipeline. `evolution.py:385-398`
6. **Freeze with fingerprints of evaluator, rules, data and runtime.** Acceptance is tied to what was actually tested. `frozen.py:85-99`
7. **Improve a code-only version alongside.** It is the right question to ask of any circuit: does the judgment earn its place? `examples/pokemon/run.py:377-380`

## Assumptions and limits built into it

- A reliable numeric score exists for every case. Without one there is no improvement step.
- One number per case; several goals must be merged by the user.
- Two kinds of judge only: code and Jev.
- No node can be skipped, so every Jev question is paid for each time.
- Jev's probabilities are used through weights invented by the language model.
- Nothing limits growth: the feature code went from about 2,100 to 34,000 characters in the winner, and 45,000 in a rejected proposal.
- A person cannot easily review a 700-line generated function. The project itself needed hand-written notes to explain each pipeline (`examples/pokemon/flow_annotations.py`).
- A frozen artifact is tied to absolute paths and the exact Python installation, so it does not move between machines (`frozen.py:51-61, 94`).
- Defaults lean on the author's trading task: leaving out `evaluator` and `task_id` selects it (`evolution.py:277, 295`).
- **Caution:** proposer kind `azure` without an endpoint uses a hard-coded company address and reads `OPENAI_API_KEY` (`providers.py:188, 200`). Never use that default: it would send the key and the run records there.

## Against what we have

- **Overlaps with:** decision gates with fixed choices (item 1), "the doer does not accept its own work" (item 2), experiments and known verdicts (item 4), the write-check-revise loop (item 5), decision circuits (item 8), run records and grader fingerprints (item 12). It is the first complete, running version of item 8 that I have read, limited to two kinds of judge.
- **Could be reused as it is:** nothing yet, because there is no licence. The step is to ask the author for one; MIT or Apache-2.0 would do. With a licence, the best candidates are `spec.py`, `flow.py` and `runtime.py`: 683 lines of Python, which need the HTTP client only for Jev itself. Cost: Python beside our JavaScript `lib/`.
- **What the macOS limit really costs:** two functions. `_sandbox_command` builds the macOS sandbox command, and `_check_memory` uses a macOS library (`python_nodes.py:102-127, 289-307`). The rest of the worker is ordinary Python. A Linux replacement would need a real isolation layer, such as a locked-down container, and its own security review, because it runs code written by a model. The alternative is to forbid Python nodes and use version 2 only. That avoids the problem, but the published result depended on large Python nodes, so it says nothing about how well version 2 would do.
- **Idea worth borrowing without the code:** ideas 1 to 7. The format is simple enough to write our own from a description of its behaviour, without copying text.
- **Could be expressed in DSPy instead:** the improvement loop, probably. GEPA is also a DSPy dependency (`stanfordnlp_dspy/pyproject.toml:37`), and this project shows it can be used directly. A DSPy module could hold the pipeline text as one thing to optimize and call a runtime like this one. DSPy's usual use of GEPA rewrites instructions inside a fixed program, so whole-graph rewriting would still need a custom proposer like this one; the DSPy readers' reports should confirm that.
- **Complements which other project:** jevy (static checks for uncovered choices, missing fallback and worst-case cost, which this lacks); Sapho (an acceptance test written before evaluation, with minimum evidence); TypeWright, trimset and DecisionOps (fitting thresholds in place of invented weights); jevc and prompt2jev (getting from plain language to the first questions). The descriptions of jevy, Sapho, trimset and DecisionOps are from `discovery.md`; I did not check them.
- **What we would still have to build:**
  1. intention to decisions, and intention to success test;
  2. an independent check of the pipeline and its effects against the intention;
  3. nodes for a language model and for a person, including waiting for an answer;
  4. skipping, fallback and "unsure" as real outcomes;
  5. calibrated thresholds;
  6. an acceptance rule with enough evidence;
  7. a safe place to run generated code on Linux, or a decision not to allow it.

## Bearing on Mulligan's ideas of 2021

- **A function defined by name, arguments and description:** partly. A Jev node is a question with instructions and typed answers, but it has no reusable name or signature outside its pipeline.
- **Code generated from such a description:** yes, and most strongly here. The model writes real Python functions, checked and then run many times.
- **Types decided by a yes-or-no judgment:** the mechanism exists (`noul` questions), but it is not used as a type check.
- **Judging two things equivalent in meaning:** no. Two pipelines are the same only if their text is identical (`spec_hash`).
- **Examples tied to subsets of a function's arguments:** no.
- **Inferring a program from an input and a wanted output:** yes, in a modern form. The pipeline is inferred from scored runs instead of from input and output pairs alone.
- **Examples as specification:** yes in effect. The scored cases, not the prose, decide which pipeline wins. That is also the danger: whatever the cases do not show is not specified.
- **A program reasoning about itself:** partly. A model reads the pipeline's complete record and rewrites the pipeline, but only offline; the running pipeline never examines itself.

## The steps of the owner's progression it covers

| Step | Covered? | Why |
|---|---|---|
| 1. Intention in natural language | partly | Accepted as a one-sentence objective and free-text context, or as a conversation guided by the skill |
| 2. Identify questions, decisions, relationships, constraints, outcomes | not in code | Left to the coding assistant and user; no separate product that can be inspected |
| 3. Intermediate representation | partly | PipelineSpec is a good one for execution. It holds no trace of the intention, the reasons or the constraints |
| 4. Compile into executable operations and circuits | covered | Model writes the pipeline, code validates it, runtime runs it. The first version relies on instructions, later ones on code |
| 5. Each operation by Jev, code, a model or a person | partly | Code and Jev only. The language model chooses the split; nothing checks that the choice was right |
| 6. Execute | covered | Parallel, complete records, clean failure. Python nodes on macOS only |
| 7. Evaluate independently against the intention | partly, at best | The score is computed outside the pipeline, but a person must supply it; it stands in for the intention and is never checked against it |
| 8. Optimize decisions and composition | covered for composition, thin evidence | The whole graph is rewritten and selected. Single decisions are not tuned or calibrated separately |

**Where it stops:** at both ends. It begins once someone has already defined success, and it ends when the score goes up.

## What I am least sure of

- Whether the sealed test and the code-only comparison were ever run. I know only that the code exists and no result is published. The archive's "completed" status describes the improvement run, not the whole experiment (`examples/pokemon/presentation.py:213-217`).
- Whether version 2 really runs on Linux. I read the code and saw nothing that prevents it, but did not run it.
- My count that Jev changed 11 of 115 turns. It takes the pipeline's own scores with Jev's answers set to neutral. It does not say how a code-only pipeline would have done over whole games.
- Whether the author would grant a licence, and whether the online repository has changed since this clone. I did not check online.
- Who wrote the starting pipeline.
- How it behaves on a task with fuzzy success, which is our usual case. Pokémon has a perfect referee. The trading task in the code has no published result in this clone.

# Further projects found through the two lists

Read on 22 Dec 2026. Nothing was built and no code from any source was run. Code paths are relative to `/home/user/research-corpus/extra/`, where each repository was cloned as `<owner>_<repo>`. Results quoted from a README are the project's own claims; none was reproduced.

## The list

**hellogumbo/awesome-jev** (https://github.com/hellogumbo/awesome-jev, site awesomejev.com). The README says 1,798 entries, last refreshed 2026-12-22. The data file behind it, `data/projects.json`, holds 1,860 records, of which 62 are marked as gone and left out of the README. Each record has a name, repository, one-line description, category, language, stars, and dates added, created and last pushed. That file is the better thing to query; "last commit" in the table below comes from it when I did not clone the repository.

The list is flat inside eleven sections:

| Section | Entries |
|---|---|
| Agent tooling | 421 |
| Benchmarks and research | 419 |
| Applications | 232 |
| Demos and playgrounds | 184 |
| Browser and computer use | 147 |
| SDKs and clients | 117 |
| Games and simulations | 99 |
| Integrations | 56 |
| Articles and threads | 53 |
| Other lists | 50 |
| Official | 20 |

How I read it: I went through every section. For agent tooling, research, SDKs and integrations I read descriptions up to 170-230 characters; for applications, demos, browser use and games, about 100. The sections do not separate our concerns: decision-graph tools appear under research, agent tooling, applications and demos.

**jevlist.ai**. The home page answers scripts with a "One moment, please..." waiting page, which is what the saved copy holds. I did not try to get past it, and did not need to. The site publishes `https://jevlist.ai/llms.txt`, meant for machines, which says it lists 4,031 items and that they are "mirrored from the open Awesome Jev repository", https://github.com/AppitStudio/awesome-jev, named there as the source of truth. I cloned that repository (last commit 2026-12-22). Its README has 721 entries under apps and 3,315 under developer projects, with a short guide page per project under `community/projects/`.

The two lists overlap less than expected: only about 640 repositories named in the first list appear in the second, and about 3,350 in the second are not in the first. I did **not** read those 3,350 one by one. I filtered them by words for our problems (compile, decision graph, circuit, DSPy, GEPA, calibrate, contract, decision tree, state machine and similar) and read the roughly 140 that matched. A project described in other words could have been missed.

## What Jev offers natively

Source: https://docs.typesafe.ai (index at `/llms.txt`), plus our own copy of the vendor's skill at `/home/user/org-brain/.claude/skills/typesafe-ai/SKILL.md`.

**Four kinds of question** ([primitives](https://docs.typesafe.ai/primitives)):

| Type | Question it answers | Returns |
|---|---|---|
| Choice | Which of these options? | the option, a probability for every option, confidence |
| Score | Which of these ordered, described levels? | a position on the scale, a probability per level, the legend, confidence |
| Noul | Is this true? | one number from 0 to 1; no confidence field |
| Box | Where is it in this image? | four edges and confidence; needs Jev 1.14 or later |

Facts that constrain a design:

- Many questions can go in one request over one shared state. Each is [evaluated independently](https://docs.typesafe.ai/primitives); a question cannot see another's answer. So a dependent decision always needs a second request, or a speculative question whose answer code may ignore.
- [Confidence](https://docs.typesafe.ai/confidence) is a formula over the returned probabilities, not extra information and not the chance of being right.
- Choice always picks something, even when nothing fits. The vendor advises a [companion Noul](https://docs.typesafe.ai/patterns/companion-noul) asking whether any option fits, which it says works better than a "none of the above" option.
- Limits: 64k tokens per request and 32k per question by default, 262k behind an opt-in header; no limit on the number of questions ([models](https://docs.typesafe.ai/models)).
- Versions move. On the day read, `jev-latest` pointed to 1.14.0 and `jev-preview` to 1.16.0, the first version with a guaranteed 24-month life. The vendor says to pin a version and recheck thresholds before switching.
- [Known weaknesses](https://docs.typesafe.ai/model-jaggedness): literal reading, arithmetic and counting, comparing dates, several hops of reasoning, large irrelevant state, text written to steer it, and a lean toward the first option in a Choice.
- Answers are not identical on repeat. The vendor's [own test](https://docs.typesafe.ai/cookbooks/consistency_noul_cookbook) on borderline claims found the least stable decision of a claim changed 3.8% of the time on average, averaged over all cut-offs.

**Composing decisions: nothing native.** There is no graph, chain or workflow in the documented API. The docs offer [patterns](https://docs.typesafe.ai/patterns) (ask everything at once, screen first, route by probability, combine scores) and say the decision stays in your code.

**Calibrating thresholds: nothing native.** The docs give 0.7 and 0.3 as starting points for a Noul and tell you to test on your own data. Tuning is shown through DSPy in the [question tuning recipe](https://docs.typesafe.ai/cookbooks/question_tuning): one loop rewrites the question's text, DSPy's `ReAnchor` fits the threshold, and `SideQuestions` adds helper questions. Its reported result was 86% to 98% accuracy on 419 test messages. The recipe marks DSPy's `Noul` type and `ReAnchor` as experimental and SideQuestions as a prototype.

**Framework integrations: four documented** ([integrations](https://docs.typesafe.ai/integrations)): LangChain, Pydantic AI, DSPy and n8n (with a verified node that evaluates and routes). There are also official Python and JavaScript clients, an official adapter that answers the same request with a language model (https://github.com/typesafe-ai/system-one-adapter-python), and an agent skill. No native cache of decisions, evaluation harness or guard product is described on the pages I read; those exist only as recipes.

## Further projects worth knowing

Grouped by problem. "Checked in code" means I read the parts of the source that carry the claim, not the whole repository.

### Turning plain language into decisions, and composing them

| Name | Link | What it actually does | Problem of ours | Basis | Last commit |
|---|---|---|---|---|---|
| JevHarness | https://github.com/TianyuCodings/JevHarness | A language model writes a whole pipeline (code nodes, Jev nodes, dependencies) as JSON; a runtime executes it; GEPA (an optimizer that rewrites text from feedback) evolves the whole graph from scored runs | Compiler, representation, runtime and optimizer together | Checked in code | 2026-12-18 |
| jevy | https://github.com/sangddn/jevy | A small language for one decision flow: exact rules, Jev questions, a larger-model step, pauses for outside events. A checker rejects flows with missing fallbacks, cycles or a worst-case cost over budget | Representation of a circuit, checked before running | Checked in code | 2026-12-18 |
| Sapho | https://github.com/agent-ix/sapho | Decision graphs in YAML or JSON with a closed set of typed operations, guards, reusable subgraphs, recording and replay, fitted calibration, and a pre-registered test on held-out cases. Rust | Representation, runtime, and acceptance of a circuit | Checked in code | 2026-11-27 |
| jevchain | https://github.com/aj604/jev-chain | TypeScript nodes (ask, route, gate, parallel, cascade, step) that convert to JSON, code and a drawing; merges same-state questions; trace shows branches not taken. Its web studio can force a branch or ask again to see whether a decision flips | Observing and simulating a circuit | Checked in code (node, serialization and studio trace files) | 2026-11-15 |
| jev-gates | https://github.com/carlchou0dailyfresh/jev-gates | About 1,000 lines: JSON circuits over TRUE, FALSE and UNKNOWN, where "unknown" passes through and/or/not/k-of-n logic; circuits mount inside circuits | Smallest clear semantics for abstention in a circuit | Checked in code | 2026-09-19 |
| JevLang | https://github.com/TimMikeladze/JevLang | Policies as data (questions, gates, routes, actions) that run the same in TypeScript and Python, with a journal and replay | Representation plus guarded actions | Partly checked: decision engine only | 2026-12-21 |
| Discern | https://github.com/doeixd/discern | Pattern matching for the Effect library in which "uncertain" is a branch; layers for recording, replay, caching and call budgets | Runtime concerns as separable layers | Exported interface read, not internals | 2026-09-25 |
| Factbag | https://github.com/factbag/factbag | Jev labels passages as supporting or contradicting claims; written rules derive conclusions that are true, false, conflicted or unknown, each traceable to its passages. Early alpha | Evidence, belief and provenance | README only | 2026-11-18 |
| jevtree | https://github.com/qzqdz/jevtree | From a table plus a goal in words, a language model shapes the features and a decision tree is grown by information gain. Its runtime refuses to run Jev nodes, so today it is not a Jev runtime | Deriving a circuit from past cases instead of from prose | Checked in code | 2026-09-29 |
| Decision Graph Protocol | https://github.com/numerous-com/dgp | A specification: the application offers evidence and typed decisions, any assessor (code, model, person) answers, the application checks and issues a receipt | Interchangeable judges; person as a judge | README only | 2026-09-20 |
| HarnessMM | https://github.com/YuhuaJiang2002/HarnessMM | Research code that treats an agent harness as an executable decision graph and reuses a planned action when its preconditions still hold | Reuse of decisions; optimizing a graph | README, plus the start of the reuse controller | 2026-12-16 |
| Nudge | https://github.com/NekomyaDev/nudge | A full agent programming language with its own compiler and replayable traces | Shows the cost of a new language: about 100,000 lines | README and file sizes only | 2026-11-05 |
| Agency | https://github.com/egonSchiele/agency-lang | Agent language compiling to TypeScript; typed model calls can go to Jev | Representation | From the list only, not checked | not given (second list only) |
| judgment | https://github.com/chussenot/judgment | A decision as a `.jud` file or Rust types, testable without a key | Representation | From the list only, not checked | 2026-12-21 |
| jevpolicy | https://github.com/Sanoy24/jevpolicy | Versioned, replayable TypeScript decision runtime | Runtime | From the list only, not checked | 2026-10-10 |
| jev-flow | https://github.com/daltonrpj/jev-flow | Studio for typed Jev workflows | Composition | From the list only, not checked | 2026-09-25 |
| jevspresso | https://github.com/statelyai/jevspresso | Demo joining Jev to an XState state machine | Using an established state machine library as runtime | From the list only, not checked | 2026-10-23 |
| Reflex (Datadog Labs) | https://github.com/datadog-labs/reflex | A model recommends a transition; a state machine applies it only if guards and invariants hold | Separation of recommending from committing | README only | 2026-10-06 |
| composio-typesafe | https://github.com/ComposioHQ/composio | Turns tool definitions into Jev questions and returns a call, a partial call or an abstention | Generating questions from existing schemas | From the list only, not checked | not given (second list only) |

### Finding which steps should be decisions

| Name | Link | What it actually does | Problem of ours | Basis | Last commit |
|---|---|---|---|---|---|
| jevify (lucioamor) | https://github.com/lucioamor/jevify | An agent skill that audits model calls in a codebase into six classes: generation, Jev candidate, plain code, embedding search, human review, unknown. It judges by how the answer is consumed, then migrates one call at a time in shadow | Choosing the mechanism for each step | Skill text read; it is instructions, not a program | 2026-10-08 |
| Jev heuristic adapter | https://github.com/Ki-Seki/jev-heuristic-adapter | A language model writes a plain Python function for one fixed question; later calls run that function with no model. It checks syntax only and runs the code without a sandbox | Lowering a decision from model to code | Checked in code | 2026-11-25 |
| When Jev Helps and Hurts | https://github.com/0xCavaliers/Jev_Workflow, paper https://arxiv.org/abs/2611.39088 | Study of ten kinds of high-level agent decision handed to Jev on three benchmarks. It reports that delegation can help one host model and hurt another, and that more decision points do not reliably improve results | Direct caution for our plan | README only; paper not read | 2026-12-02 |
| jev-swap | https://github.com/0xjba/jev-swap | Finds model calls that are really decisions and estimates savings | Same as jevify | From the list only, not checked | 2026-10-13 |
| jevify (altryne) | https://github.com/altryne/jevify | Skill for finding opportunities and designing questions | Same | From the list only, not checked | 2026-09-26 |

### Calibrating, evaluating and testing decisions

| Name | Link | What it actually does | Problem of ours | Basis | Last commit |
|---|---|---|---|---|---|
| SideQuestions | https://github.com/cmpnd-ai/dspy-side-questions | A DSPy optimizer: a language model proposes extra yes/no questions from the failures, a small regression weighs the answers, a separate check set decides whether to keep them. In neither list by repository name; reached through the Jev docs | Decomposing one judgment automatically, inside DSPy | Checked in code | 2026-12-03 |
| trimset | https://github.com/trimset/trimset | Logs decisions, joins later outcomes, and compiles thresholds that meet a stated error target with statistical confidence, or says there are too few labels. Pre-alpha | Thresholds and when to send to a person | Checked in code (threshold compiler) | 2026-11-16 |
| DecisionOps | https://github.com/ellisgeeker/DecisionOps | From a contract naming which choices may run automatically and what a miss costs, certifies a threshold; audits a sample, watches drift, recertifies. Handles two-stage cascades | Same, plus drift | Checked in code (method, contract and drift interfaces) | 2026-11-16 |
| jev-align | https://github.com/sutro-sh/jev-align | Picks uncertain cases plus a random sample for a person to label, runs GEPA on the definition, and a person accepts or rejects the change | Getting labels cheaply | Partly checked: optimizer and session structure | 2026-11-04 |
| Prompt optimizers for decision models | https://github.com/BjBodner/decision-model-prompt-optimizers | Ten optimizers, including GEPA and DSPy's MIPROv2, connected to Jev on five datasets, with a ten-point checklist | Choosing an optimizer | README only; results not extracted | 2026-12-16 |
| jevcheck | https://github.com/sathariels/jevcheck | Pins expected answers and fails when a new model version flips them | Regression test for a circuit | README and evaluator outline | 2026-10-19 |
| JevTape | https://github.com/Hugo-DDT/JevTape | Records and replays Jev calls; a replay misses when the question has changed | Offline tests | README only | 2026-09-23 |
| jevcal | https://github.com/abhixhek/jevcal | Calibrates thresholds against a language-model teacher | Calibration | From the list only, not checked | 2026-09-18 |
| jeval | https://github.com/rlaope/jeval | Sets the hand-off line from the cost of a mistake | Calibration | From the list only, not checked | 2026-11-26 |
| HarnessJevBench | https://github.com/agentscope-ai/HarnessJevBench | Benchmark at agent harness decision points | Evaluation | From the list only, not checked | 2026-12-16 |
| evalr | https://github.com/alexnodeland/evalr | DSPy judges tuned with GEPA beside Jev, with experiments in Langfuse | Evaluation with DSPy | From the list only, not checked | 2026-12-15 |
| Typed Decision Spec | https://github.com/patrykorwat/typed-decision-spec | A machine-checked statement of what a typed decision engine promises | Contract for replaceable judges | From the list only, not checked | not given (second list only) |

### Caching, reusing and replacing decisions

| Name | Link | What it actually does | Problem of ours | Basis | Last commit |
|---|---|---|---|---|---|
| jevcache (hyperspaceai) | https://github.com/hyperspaceai/jevcache | Says it stores decisions keyed by model, question and cleaned state. The repository holds only a README and an image; the program is a downloaded binary | Cache keyed by context | README only; source not published there | 2026-09-19 |
| Jevstiller | https://github.com/tomerglick57/Jevstiller | A proxy that trains a small local model on Jev's answers, takes over when agreement is high enough, and keeps a random audit slice going to Jev | Replacing a mechanism safely over time | README and function outline | 2026-12-15 |
| System 1: Instinct | https://github.com/steph4n-gh/system1-instinct | Learns repeatable decisions from 3 to 10 examples per option on an ordinary processor; abstains when unsure | Cheaper judge below Jev | README only | 2026-11-18 |
| jevcache (kushals256) | https://github.com/kushals256/jevcache | Uses Jev to judge whether a new request has the same intent as a cached one | Cache by meaning | From the list only, not checked | 2026-12-10 |

### Routing, framework connections and guarding agents

| Name | Link | What it actually does | Problem of ours | Basis | Last commit |
|---|---|---|---|---|---|
| eve | https://github.com/vercel/eve | Vercel's agent framework; Jev is the default model in its experimental evaluation path | Jev inside a harness | From the list only, not checked | 2026-12-22 |
| langgraph-jev-router | https://github.com/JTankariya/langgraph-jev-router | A LangGraph conditional edge decided by Jev | Established graph runtime | From the list only, not checked | 2026-10-11 |
| JevRouter | https://github.com/BillionsBobby/JevRouter | Router for models, tools and subagents | Routing | From the list only, not checked | 2026-11-29 |
| jev-harness (TypeSafeAI) | https://github.com/TypeSafeAI/jev-harness | A model proposes, Jev answers narrow questions, code decides, each step leaves a receipt. The account name resembles the vendor's (`typesafe-ai`) but is a different account | Writer and verifier split | From the list only, not checked | 2026-12-22 |
| foreman | https://github.com/thruwire/foreman | Supervisor that keeps coding agents on task | Independent acceptance | From the list only, not checked | 2026-10-15 |
| Canny | https://github.com/qkal/Canny | Blocks "done" claims without evidence: hooks decide, Jev advises, append-only ledger | Doer does not accept its own work | From the list only, not checked | 2026-11-13 |
| jev-belay | https://github.com/valentynkit/jev-belay | Stop hook that asks Jev once whether "done" is supported | Same | From the list only, not checked | 2026-10-09 |
| permit-mcp | https://github.com/qinpei-dev/permit-mcp | Tool calls pass fixed policy, then Jev, then a person, and get a one-use permit | Code, then Jev, then person | From the list only, not checked | 2026-12-21 |
| jev-engineering | https://github.com/eugeniughelbur/jev-engineering | Fixed rules first, then one Jev request, as a hook for coding agents | Same order | From the list only, not checked | 2026-10-25 |
| toolgate | https://github.com/RiskAverseTech/toolgate | Tool-call firewall shipped as a Claude Code hook | Guarding actions | From the list only, not checked | 2026-11-03 |
| Vigil | https://github.com/leo-bone/vigil | Signed, append-only ledger of agent decisions with a stop on losses | Record of decisions | From the list only, not checked | not given (second list only) |

Licences matter for reuse: JevHarness and the heuristic adapter had no licence file in the clone, so assume no permission to copy. Sapho is AGPL-3.0, which carries strong sharing duties if it is built into a service. jevy, jevchain, jev-gates, JevLang and SideQuestions are MIT; trimset, DecisionOps and jev-align are Apache-2.0.

## The three that most change the picture

**1. JevHarness: the compile-then-run loop already exists, without DSPy.** The pipeline format allows three kinds of node, `expression`, `jev` and (in version 3) `python`, at most 64 of them, and validates the whole specification before use (`TianyuCodings_JevHarness/auto_jev/spec.py:148-196`). The runtime executes it by dependency and records every node's input, questions, answer and error (`auto_jev/runtime.py:67`, node execution around `:187-201`). For improvement, the entire pipeline is handed to GEPA as one piece of text (`auto_jev/evolution.py:496`). A language model gets the parent pipeline, the schema and full scored traces and returns a complete new pipeline, which is rejected if invalid (`evolution.py:434-481`). So "reason expensively once, then run cheaply" has a working precedent, and the central hypothesis is less novel than assumed. Three limits. First, its skill requires an evaluator, examples and permitted actions to be settled with the user before building (`skills/jev-harness/SKILL.md`, "Establish the task before building"): it does not derive the success test from the intention, which is our harder question. Second, Python nodes run only in the macOS sandbox and fail on Linux (`auto_jev/python_nodes.py:102-105`). Third, in the published Pokémon example the four-node pipeline is mostly code: the feature node's JSON is about 34,000 characters against about 2,000 for the two Jev nodes together (`examples/pokemon/sample/selected-pipeline.json`). There, compiling reasoning mostly produced ordinary code with a little judgment. The headline gain (3 of 12 wins to 9 of 12) was measured on the same set used to choose the winner, as the README itself says.

**2. Sapho: a representation independent of DSPy, and an acceptance test for a compiled circuit.** Its graph is a closed set of typed operations, including questions, model calls, exact comparisons, logic, joins, calibration, and a "shadow" call that is observed but cannot affect the result (`agent-ix_sapho/crates/sapho-graph/src/spec.rs:104-198`). Each node may carry a guard (`:210`), and named subgraphs are reusable (`:228-239`). What I saw nowhere else in this form is the acceptance step. A gate is written before evaluation and tied to the exact dataset and graph by fingerprint (`crates/sapho-evidence/src/gate.rs:48-62`). It sets six bars, including improvement over the best constant answer, separate recall for yes and no, and disagreement between repeats (`gate.rs:14-27`). It accepts only held-out cases (`gate.rs:87-92`) and needs at least two repeat runs to be complete (`gate.rs:414`). Calibration refuses held-out data (`calibration.rs:80-91`) and refuses labels produced by the model being judged (`:108-115`). This is close to our own rules: hypothesis first, known verdicts, no self-acceptance. It makes Option B (a representation separate from DSPy) look practical. The bars apply to yes/no outputs (Boolean, or a probability cut at 0.5: `gate.rs`, `prediction`). Because of the AGPL licence and Rust, borrowing the design is likelier than adopting the code. Its `create` skill has an agent write the graph from a request, but there is no automatic search.

**3. jevy: much of "validate the compiled representation" can be done by a checker, before any model call.** One text file holds exact rules, Jev questions, a step to a larger model, and the outcomes. The checker reports cycles (`sangddn_jevy/crates/jevy-core/src/check.rs:781`), a question with no path for uncertainty or failure (`:1259`), a threshold that cannot affect the result (`:1256`), choices not fully covered (`:1303-1318`), and a worst path that exceeds the call budget (`:1511-1517`). Only fields named in `state` go to the model. A `wait` step saves a small JSON checkpoint and resumes on a timer or outside event (`docs/reference.md`, section "wait"), and a separate check says whether a sleeping flow can move to a new version (`check.rs:1640`). That fits decisions waiting days for a person, although a person's approval is our use of it, not a feature it names. A language model could write such a file and be corrected by the checker's error codes, which is a narrower and safer target than generated Python. It has no optimizer or calibration of its own; its README points to SideQuestions for that. It does not prove that the questions express the intention; it only proves the flow is well formed.

**Taken together.** Representation, execution, static checks, replay, threshold fitting and graph evolution each have at least one public implementation. jevy and Sapho overlap, so at most one would be a model for us. For thresholds, trimset and DecisionOps go further than either: both can decline to certify when the data is insufficient (`trimset_trimset/stats/src/trimset_stats/compiler.py:324-363`). What I did not find in any project I checked is a step that derives the success test from the intention and then verifies the effects against it independently. That is an observation over the projects read here, not proof that none exists. Most of these projects are weeks old, with one or few authors, so the ideas are safer to rely on than the packages.

## What I could not reach

- The jevlist.ai home page as a browser shows it. Its underlying data was read through the public repository it names, as described above.
- About 3,350 entries found only in that second repository were filtered by keyword, not read individually.
- Jev's machine-readable API description at `api.typesafe.ai/openapi.json`: this environment's network settings block that host. The statements above come from the documentation pages.
- Licence details beyond the files in each clone; for JevHarness the GitHub lookup was refused for this session.
- The source of hyperspaceai/jevcache, which is not in its repository.
- The papers named above (HarnessMM, When Jev Helps and Hurts, prompt optimization for decision models) were not read; only their repositories' README files were.
- The posts on X in the articles section were read as list descriptions only.

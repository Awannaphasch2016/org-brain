# DAF-JEV

Paths are relative to `/home/user/research-corpus/docxology_daf-jev/`. "We conclude" marks our inference and "hypothesis" marks what nobody has tested. I ran none of its code. Where I give recomputed numbers, they come from a short script of my own that reads one committed result file.

## State

- **Last commit:** 2026-12-17, by Daniel Ari Friedman, the only visible author. The local copy is shallow and shows one commit. Version `2026.12.12` (`pyproject.toml`).
- **Licence:** MIT (`LICENSE`).
- **Size:** 71 MB on disk. **55 MB of it is generated output:** verification logs and coverage files (23 MB), study reports (21 MB, of which two JSON files are 19.5 MB), PDFs (8.9 MB) and figures (2 MB). Git data is 9.1 MB, documentation 2.7 MB, tests 1.3 MB and source 1.1 MB.
- **Source:** 20,120 lines of Python in 52 files. Most of it runs benchmarks and keeps accounts. **The part the owner asks about is about 2,900 lines:** `graphical.py` (1,097), `graphical_elicitation.py` (843), `bayesnet_posteriors.py` (521), `benchmark_graphical.py` (277), `reask.py` (164).
- **Tests:** many. The author's retained record of 2026-11-29 shows 2,501 passed with 92.95% coverage (`output/verification/2026-11-29-public-linux-python3.14-board/unit.txt`). I did not rerun them. The two live tests do not touch the graphical part (`tests/live/test_live_api.py:39`, `:66`).
- **Dependencies:** `httpx` and `pyyaml`; Python **3.14 or later** (`pyproject.toml`). The inference engine uses only the standard library.
- **Usable today:** yes, as a library. The arithmetic can be trusted. The probabilities fed into it have not been shown to be right.

## What it is for

It is a Python toolkit around Jev: question builders, confidence gates, a fail-safe decision loop, an evaluator, a benchmark system and a server for AI assistants. One part uses Jev to fill in the tables of a Bayesian network, a graph of uncertain facts and how each depends on others. Ordinary code then computes exactly how observing one fact changes belief in the rest.

## How it works

There are two separate halves, and the code does not join them. `compose.py`, `decider.py` and `evaluate.py` contain no reference to the graphical part.

### Half one: composable decision functions

- `confidence_gate` returns the answer if confidence reaches a threshold, otherwise "review" (`src/daf_jev/compose.py:128-175`).
- `tiered_gate` has two thresholds: automate, review, escalate (`compose.py:241-281`).
- `route` calls the handler for the chosen option, or a fallback (`compose.py:178-218`).
- `composite_score` is the probability-weighted average of a score's levels (`compose.py:40-125`).
- `Decider` wraps one decision point: describe the state, ask, gate, act. Every failure goes to a fixed fallback action with a reason from a closed list, such as `no_key`, `budget`, `ask_error` or `gate` (`src/daf_jev/decider.py:1-36`, `:342-435`).

These are ordinary control flow. No probability passes from one decision to the next.

### Half two: Jev and a Bayesian network

**Step 1. Declare the uncertain facts.** A `Variable` has a key, a plain-language description and at least two states (`src/daf_jev/graphical.py:50-63`). From `examples/asia_bayes.py`:

```python
Variable("tub", "Has tuberculosis", ("false", "true")),
Variable("xray", "Abnormal X-ray result", ("false", "true")),
```

**Step 2. Give the dependencies, or ask Jev for them.** An `Edge("either", "xray")` says the second depends directly on the first (`graphical.py:66-71`). `propose_structure` asks one three-way question per pair: `a->b`, `b->a` or `no-edge` (`graphical_elicitation.py:735-747`). It scores each chosen edge by log(p of the edge) − log(p of no edge), minus a penalty, and searches for the best ordering without cycles (`:769-798`). Above eight variables it adds edges greedily (`:799-821`).

**Step 3. Ask Jev for every table row.** For each fact and each combination of its parents' states, `elicit_cpts` asks one choice question (`graphical_elicitation.py:540-553`). The question's name and text follow a fixed pattern (`:271-296`):

```
id:   cpt::tub|asia=false
text: ...Question: given that asia = false, what is the probability distribution
      over tub (Has tuberculosis)? Options are the states of tub in the listed order.
```

Jev's returned distribution is **copied into the table unchanged** (`:327-350`, `:579-582`).

**Step 4. The result is plain data.** The format is called GraphSpec, `dafjev.bayesnet/1` (`graphical.py:359-418`). This is part of a real elicited file, `output/experiments/asia/asia_graphspec.json`:

```json
{ "format": "dafjev.bayesnet/1",
  "variables": [ {"key": "tub", "description": "Has tuberculosis", "states": ["false", "true"]} ],
  "edges": [ {"parent": "asia", "child": "tub"} ],
  "cpts": { "tub": { "child": "tub", "parents": ["asia"], "rows": [
      {"assignment": {"asia": "false"}, "probabilities": [0.88, 0.12]},
      {"assignment": {"asia": "true"},  "probabilities": [0.63, 0.37]} ] } } }
```

**Step 5. Compute beliefs from evidence.** `posterior({"asia": "false", "xray": "true"})` returns the probability of every state of every fact, computed exactly by summing out what is unknown (`graphical.py:452-471`, `:700-727`, `:932-950`). No model is called. The same object also gives the single most probable full story (`:488-535`), random samples (`:562-612`) and what-if tables (`:614-653`).

**Step 6. Choose the next question.** `reask_plan` picks the unasked fact whose current probabilities are most spread out (`src/daf_jev/reask.py:105-150`):

```python
ReAskPlan(next_question="category", entropy=2.0, queue=(("category", 2.0), ...), evidence={...})
```

**Where the loop is left open.** In the example, Jev's answer to that next question triggers an action and marks the fact as asked. It never enters the network and no belief changes (`examples/reask_policy.py`, main loop). The planner reads a fixed file of beliefs. The one loop that does update beliefs, `acquire_evidence`, takes its answers from a **known answer key**, not from Jev (`src/daf_jev/benchmark_graphical.py:65-103`).

## What exactly is a Jev probability used as?

| Place | Role in the model | Where |
|---|---|---|
| Row of a fact with no parents | a **prior** | `graphical_elicitation.py:292-296`, `:579-582` |
| Row of a fact with parents | a **conditional probability**, P(child given parents). It acts as a **likelihood** once the child is observed | `:281-291`, `:579-582` |
| Answer about a pair of facts | a **score for ranking graphs**, not a quantity in the final model | `:353-402`, `:776-780` |
| Answer to a re-asked question in the experiment | a **figure to compare** with the exact answer; it feeds nothing | `benchmark_graphical.py:236-246` |
| Observation or evidence | **never** | `graphical.py:669-687` accepts only a named state |

So Jev supplies the *rules* of the model, not the *evidence* about the case. Evidence must be a hard fact such as `{"xray": "true"}`. There is no way to say "the note probably describes an abnormal X-ray, 0.8". The same tables would also serve every case, since they do not depend on the case at hand.

### Is that use justified in the repository?

**No, and its deeper documents say so plainly.**

- **By derivation:** none. "Exactness concerns the calculation under the supplied factorization, not whether the factors describe the world" (`docs/manuscript/02_the_jev_model.md`, "Graphical contract").
- **By its own statement:** "elicited CPTs are model judgments, not measured frequencies … individual CPT entries carry no ground truth, and exact arithmetic downstream does not make elicited probabilities correct" (`docs/models.md:433-436`). The experiment record adds that a native answer's origin "does not attest calibrated probabilities, posterior meaning or CPT truth" (`benchmark_graphical.py:199`).
- **By tests:** the arithmetic is well tested against full enumeration (`tests/unit/test_graphical.py:1019-1048`; `tests/unit/test_graphical_methods.py:243`). The elicitation tests use a local stand-in that returns textbook values (`tests/unit/test_graphical_elicitation.py:239-247`, `:388`). They show that numbers are carried correctly, not that Jev's numbers are good.
- **By a designed experiment:** weak by design, and not run against Jev in the selected evidence. The prompt *discloses* the true graph and its probabilities, so it measures copying them back (`benchmark_graphical.py:3-6`, `:190-191`). Even so, the hosted study lists the graphical phase as planned 1, completed 0 (`output/reports/native-hosted-capability-20261009-v2/summary.json`, `phase_counts`).
- **By its calibration benchmark:** six states, five repeats, where "correct" means agreeing with Jev's own most common answer. The document says it does not establish calibration against the truth (`output/manuscript/05_results.md`, "Historical proxy-agreement").

### The one real result, checked

The README reports one real run on the textbook "Asia" medical example and shows the tuberculosis belief climbing from 0.120 to 0.371 to 0.434. **It does not say that the textbook answer is very different**, although the textbook tables are in the repository's own tests (`tests/unit/test_graphical.py`, `_asia_cpts`). I recomputed both by enumeration. The elicited column matches the README.

| Evidence | Tuberculosis, Jev / textbook | Lung cancer, Jev / textbook | Bronchitis, Jev / textbook |
|---|---|---|---|
| none | 0.157 / 0.010 | 0.130 / 0.055 | 0.227 / 0.450 |
| no Asia visit | 0.120 / 0.010 | 0.130 / 0.055 | 0.228 / 0.450 |
| + abnormal X-ray | 0.371 / 0.089 | 0.389 / 0.490 | 0.244 / 0.507 |
| + breathlessness | **0.434 / 0.110** | **0.460 / 0.624** | **0.322 / 0.683** |

At the last step the textbook ranks bronchitis first and tuberculosis a distant third. The elicited network ranks bronchitis last and puts tuberculosis about level with lung cancer. **The direction of each change is mostly right; the sizes and the final ranking are wrong.**

Three cautions about reading this:

- One run and one toy problem prove little either way.
- The questions never say which population is meant, so a base rate has no single right answer.
- One fact, "has tuberculosis or lung cancer", is true by definition whenever either is. Jev gave 0.03, 0.90, 0.86 and 0.87 where the answers must be 0, 1, 1, 1. That is a rule for code, not a judgment.

On structure, Jev's proposal had 7 of the 8 reference edges, missed 1 and added 3 (`output/experiments/asia/receipts.json`). That run then discarded the proposal and used the reference edges (`scripts/bayes_experiment.py:201`, `:215`). The receipt still says `"proposed_structure_used": true`.

### A fault for facts with three or more states

Jev's rows are rounded to two decimals, so three states can add up to 0.99. The client allows for that, but table rows must add up to 1 within 0.000001 (`src/daf_jev/_types.py:203-212`; `graphical.py:352-357`). `elicit_cpts` offers no step to rescale, so one such row would make the whole request fail. Two-state facts, the only kind in the examples, rarely show it. This comes from reading the code; I did not observe it.

## Could it take our circuits beyond sequence and control flow?

**We conclude: yes as an idea, for a narrow class of problems, and not with Jev's raw probabilities as the tables.**

A circuit of gates passes on a *choice* and forgets the doubt. A network keeps doubt alive and lets later evidence revise an earlier belief. The relations would be:

| Term | What it would be | In DAF-JEV |
|---|---|---|
| Hypothesis | a fact we cannot see, with a few states: "the work meets the intent: yes / no" | a `Variable` never given as evidence |
| Evidence | something observed: a test result, a file present, an answer from Jev | hard states only |
| Relation | how likely each observation is under each hypothesis | a table row |
| Belief | the current probability of each hypothesis | `posterior()` |
| Uncertainty | how spread out the belief is | `entropy_bits()` (`reask.py:63-102`) |
| Decision | an action chosen from belief and the cost of each mistake | **missing**: no action, cost or utility type exists |

Those relations would change later reasoning in four ways:

1. **An early judgment can be revised.** A failed test lowers belief in an earlier "looks complete" without rerunning it. *Implemented for hard evidence.*
2. **Causes compete.** Once one explanation is confirmed, belief in the others falls. *Implemented by the arithmetic.*
3. **The next question is chosen, not scripted.** *Implemented in a simple form:* it asks about the most uncertain fact, which may not matter to the decision. Its manuscript says it optimizes neither expected information nor decision value (`output/manuscript/03_methodology.md`, "Evidence acquisition").
4. **Asking stops when no answer could change the action.** *Hypothesis; not in the repository.*

**A sounder place for Jev is as a witness, not as the author of the rules.** This is our hypothesis:

- Add an observed fact `jev_says_complete` as a child of the hidden fact `is_complete`.
- Fill its table by **counting** on labelled cases: how often Jev says yes when the work is complete, and when it is not.
- At run time, enter Jev's actual answer as hard evidence.

The existing GraphSpec and engine can hold this without change. It also means Jev need not be calibrated, because its error rates are measured. A worked example with made-up numbers: suppose 10% of cases are true, and Jev says yes on 80% of true and 10% of false cases. After a yes, belief is 0.47. Treating a Jev answer of 0.8 directly as a likelihood gives 0.31. Counting the same yes twice, as if two similar questions were independent, gives 0.88.

That last figure is the main danger. **Several Jev questions about the same text are not independent witnesses**, and a network that assumes they are will become falsely sure.

## Primitives it introduces

- **Variable, Edge, CPT, BayesNet:** a fact, a dependency, a table of conditional probabilities, and the whole network. `src/daf_jev/graphical.py:50-107`
- **GraphSpec** (`dafjev.bayesnet/1`): the network as JSON. `graphical.py:359-450`
- **elicit_cpts:** Jev fills all tables. `graphical_elicitation.py:420-474`
- **propose_structure:** Jev suggests dependencies. `graphical_elicitation.py:610-683`
- **posterior, query, most_probable_explanation, sample, conditional_scenarios:** exact questions to the network. `graphical.py:452-653`
- **ReAskPlan:** the queue of facts by uncertainty. `reask.py:44-60`
- **acquire_evidence:** a simulated loop of observing and updating. `benchmark_graphical.py:65-103`
- **confidence_gate, tiered_gate, route, pick, composite_score:** decision functions. `compose.py:40-281`
- **Decider, DecisionEvent, Budget:** one guarded decision point. `decider.py:68-560`
- **calibrate_gate:** picks a threshold from labelled data under a cap on error. `src/daf_jev/benchmark_policies.py:108`

## Capabilities

| Capability | Status | Where |
|---|---|---|
| Exact inference on small networks of discrete facts | implemented, tested | `graphical.py:452-486`; `tests/unit/test_graphical.py:1019-1058` |
| Most probable explanation, sampling, what-if | implemented, tested | `graphical.py:488-653`; `tests/unit/test_graphical_methods.py` |
| Jev fills the tables | implemented, tested with a stand-in, demonstrated once on real Jev | `graphical_elicitation.py:420-596`; `output/experiments/asia/` |
| Jev proposes the graph | implemented, tested with a stand-in, demonstrated once | `graphical_elicitation.py:610-826`; `receipts.json` |
| Elicited tables are accurate | **not shown**; the one real run differs widely from the textbook | table above |
| Next question by uncertainty | implemented, tested | `reask.py:105-150`; `tests/unit/test_reask.py:142-202` |
| Belief updated from Jev's own later answers | absent | `examples/reask_policy.py` |
| Uncertain evidence | absent | `graphical.py:669-687` |
| Decisions with costs, value of information | absent; described as beyond the present rule | `output/manuscript/03_methodology.md` |
| Learning tables from data | absent in the graphical modules | `graphical.py`, `graphical_elicitation.py` |
| Gates and routing | implemented, tested | `compose.py`; `tests/unit/test_compose.py` |
| Fail-safe decision point | implemented, tested | `decider.py`; `tests/unit/test_decider.py` |
| Real Jev on the graphical experiment | proposed only in the selected study | `summary.json`, `phase_counts.graphical` |
| Hand-over to a Julia inference tool | reported by the README; the full Asia network stalled there | `README.md`, "Jev to RxInfer.jl pipeline" |

## Its most valuable ideas

1. **Belief kept as data, separate from the model that supplied it.** Once built, the network answers any number of questions exactly, for free and repeatably (`graphical.py:452-486`).
2. **All table rows in one request.** The eight-fact example needed 18 questions and one call (`graphical_elicitation.py:540-565`). Batching like this is what Jev is good at.
3. **The next question chosen by current uncertainty** (`reask.py:138-150`). Even a crude form is better than a fixed order when questions cost time or a person's attention.
4. **Origin and meaning of a probability recorded separately, with "unknown" as the default** (`docs/providers.md`, "Probability meaning and confidence"). We should copy this rule: where a number came from does not say what it means.
5. **No repair and no invention.** A missing distribution is refused, and a chosen label is never turned into certainty (`benchmark_graphical.py:145-161`). Jev Decision Graph does the opposite.
6. **A fail-safe decision point with a closed list of reasons** (`decider.py:10-36`). It sits close to our stop reasons.
7. **A network can be rewritten without changing its meaning** (`decompose_single_parent`, `graphical.py:730-873`, tested at `tests/unit/test_graphical.py:1282`). It is a small, real compiler step whose result is checked for equal behaviour.

## Assumptions and limits built into it

- Every fact has a few fixed states. Quantities and free text do not fit.
- The number of table rows multiplies with each parent: five two-state parents need 32 rows.
- It assumes someone knows the right facts and dependencies. The list of facts is always written by hand.
- No cycles, and nothing about time.
- The search over orderings grows very fast; it is limited to eight variables by default (`graphical_elicitation.py:616`).
- `pair_for_calibration` scores Jev against beliefs from the network (`bayesnet_posteriors.py:407-521`). If Jev also filled that network, this compares Jev with itself, not with the truth.
- `Decider.calibration_pairs()` records whether the *gate accepted*, which follows from the confidence itself (`decider.py:330-340`, `:409-415`). The code labels it a proxy and not correctness.

## Against what we have

- **Overlaps with:** gates and routing (items 1, 7, 8 of our sheet); graders and calibration against known verdicts (item 4), where ours use real verdicts and are the sounder basis; closed stop reasons and spend control (item 12).
- **Could be reused as it is:** `graphical.py`, which is MIT, one file and standard library only. The cost is Python 3.14 beside our JavaScript, or rewriting about 300 lines of inference. Its tests against full enumeration would transfer as test cases. The rest is too tied to its own benchmark system.
- **Idea worth borrowing without the code:** separate origin from meaning for every probability; choose the next question by what is uncertain; refuse invented distributions; closed reasons for falling back.
- **Could be expressed in DSPy instead:** the gates, routing and elicitation, yes: they are typed Jev questions plus `if`. The inference is ordinary arithmetic that a DSPy program can call as a function. DSPy's documented decision types do not include belief updating.
- **Complements which other project:** labelled-data calibration from TypeWright or DSPy's ReAnchor could give the measured error rates it lacks. For Jev Decision Graph it could replace a fixed order of questions with a chosen one.
- **What we would still have to build:** measured tables from labelled cases; a decision step with costs; the closed loop from Jev's answer back into belief; a rule for questions that are not independent; and the step from an intent to a list of facts.

**When it would be worth it for us.** One candidate is acceptance of work: one hidden fact ("meets the intent"), several imperfect signals, a high cost of a wrong yes, and known verdicts to count from. For routing with one or two questions, a threshold is enough and a network would be needless machinery.

## Bearing on Mulligan's ideas of 2021

- **A function defined by name, arguments and description:** partly. A table row is asked for by the fact's name, its description and its parents' values (`graphical_elicitation.py:281-296`). The model supplies the value.
- **Code generated from a description:** no. A probability model is generated from descriptions, not code.
- **Types decided by a yes-or-no judgment:** no.
- **Judging two things equivalent in meaning:** no.
- **Examples tied to subsets of arguments:** no.
- **Inferring a program from input and output:** no.
- **Examples as specification:** no.
- **A program reasoning about itself:** weakly. The planner inspects the model's own uncertainty to choose the next question (`reask.py`).
- **Reversible inference** (named in the owner's request): this is its closest link. Tables are given from cause to effect, and the network answers from effect back to cause (`graphical.py:452-471`).

## The steps of the owner's progression it covers

1. **Intent in natural language:** not covered.
2. **Identify questions and relationships:** partly. Jev proposes relations between facts that a person has already listed.
3. **Intermediate representation:** partly. GraphSpec is real, checked data, but it describes beliefs, not actions.
4. **Compile into executable operations:** partly. Descriptions become a network that can be run.
5. **Right mechanism for each operation:** partly. Jev judges and code computes, but the split is fixed by the author.
6. **Execution:** covered for inference and for single guarded decisions, not for the two joined.
7. **Independent evaluation against the intent:** not covered.
8. **Optimization:** partly. `calibrate_gate` sets thresholds from labelled data. Tables are not improved from outcomes.

## What I am least sure of

- **How good Jev is at conditional probabilities when the population is stated.** The only real run did not state one. A small test would settle it: 20 to 30 table rows with known frequencies, asked with and without the population described.
- Whether measured error rates hold steady across kinds of work. If they do not, the "witness" design needs a separate table for each kind.
- Whether we have enough known verdicts to fill even a small table.
- How often three-state rows would really be refused for rounding. I did not observe it.
- I read the graphical modules, `compose.py`, `reask.py` and the calibration code closely, and the 1,000-line benchmark files only in part. I did not open the large data files beyond their summaries.

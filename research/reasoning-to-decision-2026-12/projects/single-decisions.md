# Making single decisions trustworthy and cheap

Eleven projects, read on 22 Dec 2026. No code from any of them was run. I read result files that ship with a repository with a small reader of my own; no result was reproduced.

Paths without a prefix are inside `/home/user/research-corpus/extra/<owner_project>/`. "Ours" is `/home/user/org-brain/`. "DSPy" is `/home/user/research-corpus/stanfordnlp_dspy/`. Each clone holds one commit, so history and activity cannot be judged. Test counts are my count of `def test` lines.

Status words: **implemented** (in the code), **tested** (a test covers it), **demonstrated** (a saved result shows it), **proposed only**. **Conclusion** marks what I infer.

## Main findings

1. **Threshold fitting with a stated error target exists, in good form, twice** (trimset, DecisionOps), and a third time inside Jevstiller. All three use the same idea: test thresholds from strictest to loosest against an exact binomial bound, stop at the first failure, and refuse when there are too few cases. It is a small amount of code.
2. **It needs more labelled cases than we have.** With 95% confidence and no errors at all: 59 cases for a 5% error rate, 149 for 2%, 299 for 1%. A realistic Jev decision that makes some errors needs several times that.
3. **Wording does change Jev's accuracy**, shown by two independent projects on held-out cases. The size varies from nothing to about 18 points, and is largest where the plain question starts out weak. Part of it disappears once the threshold is re-fitted.
4. **Training a cheaper model on Jev's answers may breach the vendor's terms.** Jevstiller's own README quotes the clause (`README.md:238`). Treat that route as closed until the vendor or a lawyer says otherwise.
5. **No project routes through all four of exact rules, Jev, a larger model and a person.** Each covers two or three.
6. **Ours is stronger on who may say what the right answer is, and weaker on numbers**: no fitted threshold, no error bound, no held-out check, no random audit after go-live, no cache.

## Each project in five lines

**dspy-side-questions** (`cmpnd-ai_dspy-side-questions`)
- State: 3 Dec 2026, version 0.2.0, alpha, about 2,000 lines of package code, 1 test file. Needs Python 3.11+, `dspy>=3.5,<3.6`, `gepa`, scikit-learn (`pyproject.toml:26-32`). Usable today.
- What: improves one Jev decision by adding yes/no questions beside it and weighing all the answers.
- Mechanism: a language model writes questions from the failures (`src/dspy_side_questions/reflection.py:43-145`); a small regression that drives useless questions to zero weighs them (`combiner.py:111-143`); a separate check set picks student, re-fitted threshold or side questions (`optimizer.py:352-366`).
- Evidence: demonstrated on Jev. Hotel reviews 57.3% to 79.5% on 640 test cases (`experiments/ablation/results/opspam.json`, `experiments/opspam/results/user/result.json`).
- Licence: MIT.

**decision-model-prompt-optimizers** (`BjBodner_decision-model-prompt-optimizers`)
- State: 16 Dec 2026, about 6,900 lines, dry-run tests only. Research code for a paper. Usable, with three separate Python environments.
- What: compares ten ways of rewriting a question's instruction and option descriptions, all on Jev 1.14.
- Mechanism: one shared scorer with shuffled options, a disk cache and a spending cap (`decision_opt/decision_model.py:155-252`, `:281-287`); text rules (`decision_opt/core.py:7-9`).
- Evidence: demonstrated, and the strongest here on wording: five datasets, 5,035 held-out cases, per-case scores shipped (`paper/reference/paperV2_stats.json`).
- Licence: MIT for the code; the datasets keep theirs.

**trimset** (`trimset_trimset`)
- State: 16 Nov 2026, "pre-alpha" by its own README, about 21,400 lines (Python and a Rust proxy), 336 tests. Not on PyPI; needs Docker and Postgres. The statistics package is separate and small (1,232 lines).
- What: records decisions, joins later outcomes, fits a policy that meets a stated error target, and applies it in the application.
- Mechanism: `stats/src/trimset_stats/compiler.py:324-356` (certify), `:401-420` (refuse), `sdk/python/src/trimset/client.py:422-484` (apply).
- Evidence: tested on generated data. The end-to-end demos use a stand-in model that answers from a hash (`examples/agent-gate/README.md`, "The stand-in model"). I found no result on real Jev answers.
- Licence: Apache-2.0.

**DecisionOps** (`ellisgeeker_DecisionOps`)
- State: 16 Nov 2026, v0.1.3 by its README, about 21,400 lines including scripts, 289 tests. Python 3.12+, installed from GitHub. Usable today as a library or command line.
- What: certifies a confidence threshold for a decision with named automatic choices, applies it, audits a random sample, watches for drift, certifies again.
- Mechanism: `src/decisionops/conformal/risk_control.py:514-722` and `:769-884`, `decide.py:307-362`, `recertify.py:249-300`.
- Evidence: demonstrated on real Jev answers: 500 bank messages (`docs/findings.md:294-376`) and 3,096 CPython pull requests (`docs/findings.md`, section 14).
- Licence: Apache-2.0.

**Jevstiller** (`tomerglick57_Jevstiller`)
- State: 15 Dec 2026, "alpha", about 8,600 lines plus tests, 309 tests, on PyPI and as a container. The most finished operationally.
- What: a proxy that trains a small local model on Jev's answers for one question and takes over when agreement is high enough.
- Mechanism: training `jevstiller/_training.py:84-114`; threshold `_calibrate.py:96-140`; trial beside live traffic `_core.py:950-1006`; permanent audit and fallback `_core.py:1008-1055`.
- Evidence: demonstrated on five public tasks with Jev's recorded answers (`docs/benchmarks.md:30-60`).
- Licence: Apache-2.0 for the code. The vendor's terms are a separate obstacle; see question 3.

**jevcache** (`hyperspaceai_jevcache`)
- State: 19 Sep 2026. **No source**: a README and one image. The program is a downloaded binary.
- What it says it does: stores decisions keyed by model, question and cleaned state.
- Mechanism: README only (`README.md:3-15`). Nothing can be verified.
- Evidence: none.
- Licence: "free to use" (`README.md:124`), no licence file.

**Jev heuristic adapter** (`Ki-Seki_jev-heuristic-adapter`)
- State: 25 Nov 2026, v0.1.2, about 2,100 lines with tests, 63 tests, 100% coverage required (`pyproject.toml`). Usable, not safe for untrusted input.
- What: a language model writes one Python function that answers a fixed question; later calls run the function.
- Mechanism: generate `src/jev_heuristic_adapter/_compiler.py:102-119`; syntax check only `:62-99`; run in the same process `_program.py:56-71`.
- Evidence: one notebook with six new tickets, no accuracy measurement.
- Licence: none found, so assume no permission to copy.

**jev-align** (`sutro-sh_jev-align`)
- State: 4 Nov 2026, "experimental", about 19,700 lines including a website, 218 Python tests, on PyPI.
- What: chooses cases for a person to label, rewrites the question from the labels, and asks the person to accept or reject.
- Mechanism: choice of cases `src/jev_align/acquisition.py:34-61`; rewriting with GEPA `optimizer.py:806-927`; decision `session.py:574-606`.
- Evidence: tested; I found no published accuracy result.
- Licence: Apache-2.0.

**jevcheck** (`sathariels_jevcheck`)
- State: 19 Oct 2026, v0.2.2, about 5,100 lines, 130 tests, on PyPI, with a GitHub Action.
- What: a regression test that fails when a new Jev version changes pinned answers.
- Mechanism: exact version identity `src/jevcheck/pinning.py:53-94`; comparison `eval.py:178-384`; record a baseline and compare `compare.py:67-85`, `:158-199`.
- Evidence: tested with hand-written answers. Its example version names are "unverified" by its own words (`pinning.py:23-25`).
- Licence: MIT.

**jev-gates** (`carlchou0dailyfresh_jev-gates`)
- State: 19 Sep 2026, v0.1.0, about 1,700 lines of TypeScript with tests, no runtime dependencies.
- What: circuits of rules and Jev questions over TRUE, FALSE and UNKNOWN. Mostly about composition, so only its handling of a single answer matters here.
- Mechanism: an answer becomes one of three values through a stated policy (`src/logic.ts:44-74`); every failure becomes UNKNOWN (`src/engine.ts:72-111`).
- Evidence: tested with invented answers; no live call to hosted Jev (`docs/verification.md`).
- Licence: MIT.

**Intent-Router** (`angel291592_Intent-Router`)
- State: 21 Dec 2026, now called dsh-myintent 3.0.0, MIT.
- **Not a Jev project.** Jev appears only as a planned, optional tier (`README.md:695-707`). What ships is a prompt-only skill and a plugin that turn a vague request into a written specification.
- Its confidence is "self-reported ordinal, not calibrated" (`skills/intent-router/schema/intentspec.schema.json:217`).
- It belongs with the intent work: look up what can be looked up, ask only what the person must decide. I leave it out of most comparisons below.

## 1. How a threshold is fitted and checked

| Project | Error target | Labelled cases | Method | Check on unused cases | Status |
|---|---|---|---|---|---|
| trimset | wrong among those the rule fires on, at most α (alpha, the allowed error rate), with chosen confidence (default 95%) | 200 labelled minimum in all (`dataset.py:101`), then as many as the bound needs | strict to loose, exact binomial test, stop at first failure (`compiler.py:324-356`) | 40% fit, 40% tune, 20% report, split by hash (`dataset.py:27-51`) | implemented, tested on generated data |
| DecisionOps, default | share of **all** traffic automated and wrong, at most α **on average** | at least 99 for 1%, 19 for 5% (`risk_control.py:128-139`) | conformal risk control: smallest threshold whose penalized error fits (`:644-652`) | three-way: about 6% temperature, 24% threshold, 70% test with the defaults (`certify.py:96-97`, `:188-213`) | implemented, tested, demonstrated on Jev |
| DecisionOps, `selective` | wrong among those automated, with 90% confidence by default | at least 45 accepted cases for 5% at 90% (`risk_control.py:173-181`); its docs say plan for thousands | same method as trimset (`:769-884`) | same split | implemented, tested |
| Jevstiller | share of all requests answered locally and different from Jev, default 2% | 1,000 training and 500 calibration rows minimum (`_task.py:211-213`); Jev is the label | same method on a grid fixed in advance (`_calibrate.py:89-140`) | live trial of 1,000 requests, then a permanent 2% audit | implemented, tested, demonstrated |
| dspy-side-questions | none; maximizes a metric | its runs used 100s: hotel reviews 640 train, 320 validation | regression with five-fold cross-fitting (`fitting.py:96-106`, `:133-149`) | half the validation set decides (`optimizer.py:287-303`) | implemented, tested, demonstrated |
| DSPy ReAnchor (for comparison) | none; maximizes a metric | any | tries the gaps between seen probabilities; keeps a change only if it holds across five folds (DSPy `dspy/teleprompt/reanchor/calibrate.py:235-280`) | optional validation set, reported only | implemented, tested, experimental |
| jev-align | none | 5 labels a round by default | fixed at 0.5 (`optimizer.py:724-737`) | not applicable | no fitting |
| jevcheck, jev-gates | none | none | hand-set: 0.85 and 0.5 (jevcheck, `src/jevcheck/gate.py:31-32`); 0.2 and 0.8 in the jev-gates example | none | no fitting; jev-gates says so plainly (`docs/evaluation.md`) |

**The shared method in plain steps**
1. Sort cases by Jev's confidence, highest first.
2. Lower the threshold step by step. At each step count the cases above it (n) and the wrong ones (k).
3. Ask: if the true error rate were α, how likely is it to see only k errors in n? If that is unlikely enough, keep going.
4. Stop at the first step that fails and keep the last one that passed.
5. If no step had enough cases, say how many are missing. If there were enough and none passed, say the target cannot be met.

Because the order is fixed before any label is seen, looking at many thresholds does not weaken the promise. DecisionOps measured the alternative: keeping the loosest threshold that passes, without the stop, broke its promise 14.9% of the time against an allowed 10%; the fixed order broke it 1.4% of the time (`docs/findings.md`, section 11).

**Why the naive way fails.** Picking the threshold that just meets the target on the same cases selects lucky noise.
- DecisionOps: at a 1% target, four of five models exceeded it on new cases (`docs/findings.md:117-140`). None of those five was Jev.
- Jevstiller: the naive rule broke a 2% budget on 6 to 12 of 20 splits per task; the bounded rule once in 100 (`docs/benchmarks.md:30-47`, `:64`).

**Three differences that matter**
- *Of what is the error rate a share?* "5% of all traffic" and "5% of what we automated" are different promises. DecisionOps measured that the first, set at 5%, left about 10.6% of automated cases wrong (section 11). For a gate, the second is what a person would assume. trimset uses the second; DecisionOps defaults to the first.
- *On average, or this time?* The DecisionOps default holds on average over many fittings; it says itself that about half of single certificates land slightly above (`risk_control.py:35-37`). For one gate, the "with 95% confidence" form is the honest one.
- *Unlabelled cases.* trimset counts a case the rule fired on but nobody labelled as wrong (`compiler.py:338`), so missing labels cannot flatter the result.

**What Jev reached.** On 500 bank messages with 77 options, Jev 1.13 was right 79.4% of the time. A certificate at 5% of all traffic covered 65.4% of messages on average over 20 splits (`docs/findings.md:305`, `:346`). On CPython pull requests, asked whether a merged change would be reverted, Jev ranked with an AUC of 0.715 (0.5 is chance, 1.0 perfect), and one certificate's coverage moved between 25% and 99.8% from split to split, because each split held about six real incidents (section 14). **Conclusion:** the count of *failures* in the set matters more than the count of cases.

**A weak spot in Jevstiller's check.** The trial before promotion adds the fresh cases to the calibration cases that already chose the threshold (`_core.py:978-985`). Those are not unused cases, so the check is easier than "1,000 fresh requests" suggests. The 2% audit afterwards is clean.

**A weak spot in side-questions' check.** The winner among three options is picked on the check set, and any gain counts, however small (`optimizer.py:362`). In the hotel run the check set of 160 showed 86.9%; the test set showed 79.5%. Its README warns about small check sets. A separate test set remains necessary.

## 2. How wording is improved, and whether it changes Jev's accuracy

**Yes, wording changes accuracy. Demonstrated by two projects, on cases not used for rewriting.**

*Optimizer study, Jev 1.14, held-out cases, percent correct* (`paper/reference/paperV2_stats.json`):

| Dataset (options) | Names only | One-line descriptions | Best rewrite |
|---|---|---|---|
| MTOP (113) | 84.9 | 89.2 | 93.3 |
| Banking77 (77) | 79.9 | 84.7 | 87.3 |
| CLINC150 (150) | 92.9 | 93.6 | 96.4 |
| MASSIVE (60) | 81.0 | 84.9 | 86.6 |
| MetaTool (199) | 54.8 | 58.6 | 74.2 |

- Writing one line per option, instead of only its name, gave +3.5 points (95% interval 2.6 to 4.4) over 5,035 cases. That is the cheapest step and needs no optimizer.
- The best optimizer gave a further +5.3 (4.5 to 6.2). GEPA, the one DSPy uses, gave +1.3. MIPROv2, which could edit only the instruction and not the descriptions, gave 0.0.
- **Conclusion:** for multiple-choice questions, the option descriptions carry the gain, not the instruction.
- On a second, fresh set the pattern held overall but not everywhere. On Banking77, against 84.5 for the one-line descriptions, five of the six optimizers showed no real gain (MIPROv2 84.5, GEPA 84.3, Trace 84.1, TextGrad 84.7, FAPO 84.5); only ReAPO held (87.2). The bundled summary for users (`skills/optimize-decision-descriptions/references/paper-results.md`) does not show the fresh results.
- The gain partly carries to other decision models, but one-line descriptions did not help on Perplexity's model (-0.5, interval crossing zero). Wording found on one model must be checked on the next.

*Side-questions, one question rewritten to include what the side questions had found, same test cases* (`experiments/ablation/results/rewrite_*.json`):

| Task (measure) | Original | Rewritten | Original, threshold re-fitted | Rewritten, re-fitted |
|---|---|---|---|---|
| Hotel reviews (accuracy) | 57.3 | 73.1 | 65.8 | 75.9 |
| Legal question (accuracy) | 72.5 | 85.3 | 77.5 | 86.3 |
| Student essays (accuracy) | 51.2 | 69.0 | 96.7 | 99.7 |
| Human or model text (accuracy) | 50.2 | 50.3 | 72.0 | 78.5 |
| Severity (agreement score) | 0.407 | 0.466 | 0.505 | 0.474 |

- After re-fitting, the wording gain is clear of chance on three of five; on the legal question the interval touches zero, and on severity wording did not help.
- **Look at the threshold first.** On student essays, moving the cut-off alone took Jev from 51% to 97%. The question was fine; the line at 0.5 was wrong. Re-wording first would have hidden that.
- These rewrites are not neutral paraphrases. They add knowledge learned from labelled failures. No project here measures the effect of a paraphrase with the same meaning.
- Splitting one judgment into several questions did better still on four of the five than folding everything into one question (`program` arm in the same files; human-or-model text is the exception). The README puts the cost at about twice one call; the hotel program with 11 questions cost 2.27 times one question, at almost the same speed (`experiments/opspam/results/user/cost.json`).

**How each one rewrites**

| Project | What is rewritten | What feeds it | Who accepts | Safeguards |
|---|---|---|---|---|
| dspy-side-questions | adds questions; leaves the original alone | up to 60 cases, worst first | the check set | drops duplicates, caps the number, zero weight removes useless ones |
| Optimizer study | instruction and option descriptions | errors with chosen and correct option | validation accuracy | at most 30 words per description, no five words copied from a training case, options shuffled per case |
| jev-align | instruction, criteria, levels | the person's labels and reasons | **a person** | names and number of options locked (`optimizer.py:770-803`) |

jev-align's rewriting scores candidates on the same labels it learned from (`dataset=examples, valset=examples`, `optimizer.py:880-881`). A held-out set exists but is off by default (`cli.py:3262-3270`). With 5 labels a round, the shown improvement is weak evidence. Its "random audit sample" is one case per round (`session.py:373`).

The question-writing advice in `reflection.py:103-124` is worth keeping as text: one judgment per question, yes means present, no counting or dates, name the field, make the border between yes and no clear.

## 3. Replacing a costly judgment with a cheaper one, and testing sameness

| | From | To | How sameness is tested | After go-live |
|---|---|---|---|---|
| Jevstiller | Jev | one linear layer over a local text encoder, per question | bound on "answered and different" over held-out cases; then a live trial; then an audit | 2% of requests always go to Jev; confident breach of the target sends everything back to Jev |
| Heuristic adapter | Jev or a model | generated Python | **not tested**: syntax, function shape, and type of answer only (`_compiler.py:62-99`, `_program.py:68-69`) | nothing |
| DecisionOps cascade | expensive path | a cheap model, then a middle one | certified pair of thresholds (`conformal/cascade_risk.py:1-36`) | audit sample and new certificate |
| jevcheck | one Jev version | another | pinned cases; any flip or confidence drop fails | re-run by hand or in CI |

**Jevstiller, in detail.** Implemented, tested, demonstrated.
- It learns from Jev's full probabilities, not only the winning answer (`_training.py:84-97`).
- Input unlike anything seen goes to Jev whatever the local model says (`_core.py:554`, `_ood.py`). So does any class with too few examples.
- Results against Jev's recorded answers: 61.7% of bank messages answered locally at 99.4% agreement; 19.3% and 21.3% on two tweet tasks (`README.md`, benchmark table). Where Jev itself wavers, little can be taken over.
- Sameness with Jev is not correctness, and the README says so. A wrong Jev answer is copied faithfully.

**The terms problem.** `README.md:238` quotes the vendor's customer agreement, section 2.3(b): output may not be used to "perform model distillation, train a model to imitate the output of the Services". The author argues the clause does not reach a small per-question classifier, and adds that the vendor has not reviewed that view. I read the quotation, not the agreement. **Conclusion:** do not plan on this. What stays open, as far as that sentence goes: learning a cheap judge from *people's* confirmed answers, and replacing Jev with code written from the rule itself. A lawyer or the vendor should confirm.

**The heuristic adapter, in detail.** The idea fits "code first": pay once for a program, then decide for free. The code stops short of trust:
- Its examples are shown to the writing model but never run as tests; its notebook says so (`example.ipynb`, step 1).
- It answers with probability 0 or 1 always, so nothing downstream can tell a guess from a certainty (`_client.py:70-97`). A threshold on it is meaningless.
- It runs generated code with full rights, and says so (`_program.py:57`).

**Conclusion:** the missing step is the one Jevstiller has. Run old and new side by side on real cases, bound the disagreement, keep the old one for the rest, and audit a random slice for good.

**What jevcheck does not cover.** It asks each case once. The vendor's own test found that answers near the line change between repeats (reported in `discovery.md`), so a single flip can be noise. It has no repeats and no allowance for a share of flips: one flip fails the run (`eval.py:80-82`). For a short list of cases that must never change, that is right. For judging a new version overall, count flips over many cases.

## 4. How earlier decisions are cached, and what the key is

| Where | Key | Stored | Notes |
|---|---|---|---|
| dspy-side-questions, while optimizing | hash of the inputs, plus the **whole ordered list** of question texts and criteria (`backend.py:68-69`, `:133-147`) | probabilities | one model per run, so the model is not in the key; saved in checkpoints |
| Optimizer study | SHA-256 of address and full request body (`decision_model.py:200-202`) | raw response on disk | covers model, wording, option order and input; rejects an answer served by another model (`:130-134`) |
| jev-align | question definition, model, data hash, columns (`session.py:238-284`) | predictions for the whole pool | all or nothing |
| Heuristic adapter | SHA-256 of provider settings and full generation messages, examples included (`_compiler.py:122-131`) | the program, not decisions | checks its own hashes on load (`_program.py:41-53`) |
| Jevstiller | tenant, question type, question hash, requested model (`_manager.py:100-112`) | training rows and a local model | identifies the *question*, not one decision; class order is ignored |
| jevcache | model, question and state after removing emails, phones, ids and timestamps (`README.md:11-14`) | answers | **claimed only**; no source |
| trimset, DecisionOps | not a cache of decisions; key a *policy* by question hash and served model | thresholds | see below |
| jev-gates | records a digest of each request but never reuses it: "results are never cached across runs" (`engine.ts:48`) | trace | implemented as stated |

**What the good keys agree on:** exact text, never tidied. trimset states the reason: two wordings the model sees differently must not collide (`docs/adr/0010-question-id.md`). It hashes everything the model sees, ignores the question's nickname, and changing one word starts a new question with no history.

**Two unresolved points**
- *Do neighbouring questions belong in the key?* side-questions says yes, because a general language model writes all answers together (`backend.py:75-78`). Jev's documentation says each question is evaluated independently, so for Jev alone a per-question key should be safe. That is an inference; nobody here tested it.
- *A cached answer is one draw.* Jev varies near the line. Caching makes a borderline answer look settled. Keep the probability, not only the verdict, so a borderline case can be seen as one.

jevcache's idea of removing ids and dates before hashing raises the hit rate but can merge two cases that differ in something that matters. Its shared public index is not something our data should go near, even as hashes.

## 5. How Jev is connected to DSPy in dspy-side-questions

The package never calls Jev itself. DSPy 3.5 does, and the package adds questions to an ordinary DSPy program.

**Step 1: the program names Jev as its model** (`experiments/opspam/run_user.py`, shortened):

```python
Review = dspy.Signature({"review": (str, dspy.InputField(desc="A review of a Chicago hotel.")),
                         "verdict": (annotation(core), dspy.OutputField(desc=QUESTION))},
                        "Decide whether an online hotel review is a genuine guest review or a fake one.")
student = dspy.Predict(Review)
student.set_lm(dspy.LM("typesafe:jev-latest"))
```

**Step 2: each question becomes one more typed output field** (`src/dspy_side_questions/decisions.py:32-36`):

```python
def with_questions(signature, questions: list[Question]):
    for q in questions:
        signature = signature.append(q.name, dspy.OutputField(desc=q.instructions), type_=annotation(q))
    return signature
```

`annotation(q)` returns DSPy's `Noul`, `Choice[...]` or `Score[...]` (`:21-29`).

**Step 3: DSPy turns the fields into one Jev request.** In DSPy `dspy/adapters/decision.py` (`DecisionAdapter._prepare`), the instructions, field descriptions and inputs become the state, and the output fields become the questions:

```python
state = {
    "instructions": signature.instructions,
    "input_fields": get_field_description_string(signature.input_fields),
    "inputs": {k: v for k, v in inputs.items() if k in signature.input_fields},
}
...
config=Config(response_format=response_format, extensions={"questions": questions})
```

Whether the model takes typed questions is decided by `resolve(self).provider == "typesafe"` (DSPy `dspy/clients/lm.py:309`).

**Step 4: the answers are combined outside the model** (`program.py:126-139`, shortened):

```python
side = np.array([getattr(answers, q.name).probability for q in self.questions]).reshape(1, -1)
raw = np.array(answer_vector(original, getattr(answers, name)))
corrected = comb.predict(raw[None, :], side)[0]
out[name] = decide(kind, original, decision_config(self, name), corrected, raw)
```

**Points that matter to us**
- The result is itself a `dspy.Predict` (`program.py:24`), so it drops into a larger program, and saves to JSON with questions and weights.
- It warns if instructions, questions or examples changed after fitting (`program.py:106-112`; tested, `tests/test_side_questions.py:310-337`). It only warns. **The model is not in that identity** (`:96-104`), and the examples use `jev-latest`, so a version change passes silently.
- Only one decision step per program is supported (`program.py:188-202`).
- The confidence it returns for a yes/no answer is distance from the threshold (`decisions.py:120-123`), not a chance of being right. There is no "unsure" outcome.

## 6. Routing between exact rules, Jev, a larger model and a person

| Project | Exact rules | Jev | Larger model | Person | Default when something fails |
|---|---|---|---|---|---|
| jev-gates | yes, `rule` nodes | yes | no | no: UNKNOWN is returned to the application | UNKNOWN |
| trimset | no | yes | no | yes, as "ESCALATE"; the review queue is not built (README, "Not yet") | ask a person, for its tool-call hook (`hook.py`) |
| DecisionOps | no | yes, as one stage | named by the contract's costs | yes, as a choice such as `human_review` | escalate, one-sided on purpose (`decide.py:18-20`) |
| Jevstiller | no | yes, as the expensive judge | no | no | send to Jev |
| jevcheck `Gate` | no | yes | no | middle band | below 0.5 means **reject**, not "ask" (`src/jevcheck/gate.py:54-58`) |
| Intent-Router | looks up first | planned only | the assistant itself | asked only what lookups cannot answer | stops |

- **No project implements the full chain.** Our planned order (code, Jev, model, specialized AI agent, person) would be ours to write.
- **Not every choice should be automatic.** DecisionOps' contract names which options may run by themselves (`contract.py:44-52`). A confident "send to a person" still goes to a person. It also lets a miss cost more depending on what the truth was.
- **Every added stage costs certainty.** The two-stage certificate splits its allowance across the combinations tried; in its bank-message test the cascade automated 80.2% and the better model alone 86% (README, "Cascade"). A longer chain is not automatically cheaper.
- **A rule does not save a call unless wired to.** In jev-gates a question is skipped only if it names a condition (`engine.ts:72`). Its own support example asks Jev three questions even when the exact rule has already settled the result.
- **Fail towards the more careful judge.** trimset's hook, DecisionOps and jev-gates all do this. trimset's hook is also stricter-only by default: it can add a question to a person, never remove one, unless switched on.

**After go-live, only a random sample shows the truth.** Implemented in trimset (`client.py:472-477`), DecisionOps (`decide.py:63-66`, `:345-350`) and Jevstiller (`_core.py:546`). DecisionOps simulated what happens without it (`docs/findings.md`, section 10, 200 repeats, generated data, 5% target):
- after a drift, the real error rose from 4.9% to 9.5%;
- fitting again on about 150 random audited cases brought it back to 4.6%;
- fitting again on the cases people had looked at anyway made it **worse**, 12.2%, because those are only the doubtful ones;
- watching the scores alone said "ok" in 190 of 200 runs where the model had got worse.

## 7. What our graders, calibration and fingerprints already do

| Capability | Ours | Where | Compared |
|---|---|---|---|
| Decision rule fixed before the run | **Yes**, in code | `lib/grader-calibration.mjs:84-119`, `evals/grader-calibration/README.md` | as strict as any project here |
| Only an authorized person's label counts | **Yes** | `lib/known-verdicts.mjs:60-86` | none of the eleven has this |
| Planted defects and trick cases | **Yes**, six defect or trap items per domain | same README | none has this |
| Repeats to see whether a judge agrees with itself | **Yes**, three | `lib/grader-calibration.mjs:88-105` | the fitting projects ask once |
| Version of a judge, void when anything changes | **Yes**: instructions, skills, company knowledge, model, effort | `lib/grader-fingerprint.mjs:116-124` | broader than side-questions' (no model); like trimset's question plus served model |
| Refusing an unproven judge | **Partly**: refused if once calibrated, only logged if never | `lib/grader-gate.mjs:57-74` | trimset and DecisionOps have no policy without a certificate |
| Fixed lines with a middle band for a person | **Written, not built**: 0.7 and 0.3 | `experiments/PROTOCOL.md:45` | the vendor's starting values |
| Threshold fitted from labelled cases | **No** | pass mark 8 of 10 is set by policy, `lib/loop-policy.mjs:26` | trimset, DecisionOps |
| An error rate with a bound | **No**: a share, no interval | `lib/grader-calibration.mjs:113-116` | trimset, DecisionOps, Jevstiller |
| Check on cases not used for correcting | **No**: a corrected grader is calibrated again on the same nine items | README, findings file | most fitting projects keep some back |
| Random audit after go-live | **No** | | three projects |
| Watch for drift | **Partly**: a changed fingerprint is caught; changed input or a silently changed model is not | | DecisionOps, Jevstiller |
| Cache of judgments | **No** (`OUR-INFRASTRUCTURE.md`) | | see question 4 |
| Wording improved from failures | **By hand** | | three projects |

**What our numbers can support.** Our 20 Dec run found no false pass on any broken item, for any grader (`results/2026-12-20-findings.md`). Each grader saw six distinct items that should fail. Zero errors in six is compatible with a true false-pass rate of up to 39% (95% bound, my arithmetic: 1 - 0.05^(1/6)). Repeats do not add much, since they repeat the same item. Our README already calls the sample small; this puts a number on it.

**The two things called calibration.** Ours asks "may this judge be trusted?" and gives yes or no. Theirs asks "at what confidence may this answer be acted on?" and gives a number. We need both, under different names. Our glossary tells us not to use "tune" for ours; "fit a threshold" suits theirs.

**One finding of ours points the same way as theirs.** All three graders failed good work and none passed bad work. With a pass mark fixed at 8, that could be a badly placed line rather than bad judgment, as with the student essays above. That is a **hypothesis**; it could be checked against the stored scores without a new model call.

## What we could reuse, borrow, or already have

**Reuse as it is**
- *DecisionOps*, as an offline Python tool beside our JavaScript. It takes two JSONL files (cases with labels, predictions with probabilities) and returns a threshold or a refusal. Apache-2.0. Use `--risk selective` with `--confidence-level 0.95`, not the default. Pin the commit: one author, a few months old. Cost: a Python environment and an export.
- *trimset's `stats` package* alone (1,232 lines, numpy and scipy) as the alternative for the same job, with a clearer refusal message and a wrong-if-unlabelled rule. The full service (Docker, Postgres, proxy) is more than we need.
- *jevcheck* for pinned cases when Jev's version moves. MIT, small. Only once we have a live Jev decision.

**Borrow the idea, write it ourselves**
1. The strict-to-loose test with a refusal. In JavaScript this is under 100 lines; Jevstiller's version uses only the standard maths library for the bound (`_calibrate.py:13-40`).
2. "Too few cases: you need N more" as a normal answer.
3. A random audit chosen by hashing the decision's id, sent to the stricter judge even when Jev was sure. Fit again **only** from those.
4. A list of which options may run without a person, kept with the question.
5. Question identity: hash exactly what the model sees, plus the version that answered. Our fingerprint already does this for graders; the same function shape would serve a Jev question.
6. Sameness as a budget: replace a judge only when "answered and different" is bounded, and keep a slice going to the old one.
7. One line of description per option, from the start. No optimizer needed.

**Already have**
- Rules written before the run, confirmed right answers, trick cases, repeats, versions that void a result, spending caps.

**Leave out for now**
- *Jevstiller as a product*: the terms, and a volume (thousands of the same question) we do not have.
- *The heuristic adapter's code*: no licence, no sandbox, no test of sameness. Keep the idea, with a test added.
- *jevcache*: no source.
- *Automatic rewording* (side-questions, jev-align, the optimizers): it needs hundreds of labelled cases. The owner's direction of 21 Dec 2026 is to use Jev as it is, with no accuracy gate up front, and to improve only when evidence asks for it. Wording and thresholds sit outside Jev, so they do not conflict with that, but they are a second step.

**An order that fits that direction** (**my recommendation**)
1. Start a Jev decision only where a mistake can be recovered, with the fixed lines 0.7 and 0.3.
2. From the first day record: exact question, served version, probability, action taken, and later outcome. Send a small random share to a person.
3. When about 60 audited cases exist in the automatic band, run the threshold test on the recorded probabilities. It costs no model call. Sixty is the floor for a 5% error rate at 95% confidence with no errors; with errors, it will ask for more.
4. Only if it refuses or performs badly: first move the line, then improve the option descriptions, then split the question.

Step 2 is the one that cannot be added afterwards.

## What I am least sure of

- **The vendor's terms.** I read the clause as quoted in Jevstiller's README, not the agreement. Whether small per-question models, or models trained on people's labels, are allowed is a question for the vendor or a lawyer.
- **Whether any of these results carry to our decisions.** The evidence is about sorting short messages and spotting fakes. Ours would be about long documents and gates. The nearest case, the CPython pull requests, gave modest ranking (AUC 0.715).
- **How large the wording effect is for Jev's yes/no question type.** The large study covers only multiple choice with 60 to 199 options. The other evidence uses two-option choices and one ordered scale, and comes from the authors of the optimizer being measured. I found no direct measurement for the yes/no type.
- **Assumption behind every bound: new cases resemble the old ones.** Our projects differ from customer to customer, so this may fail, and the bound then means nothing. Only the random audit would show it.
- **Whether trimset works end to end.** I read its statistics, the gate and the hook, not the server or the Rust proxy. Its tests were not run.
- **jevcache.** Everything said about it is its README's claim.
- **Whether a per-question cache key is safe for Jev.** It rests on the documentation saying questions are judged independently.
- **The badly placed line hypothesis about our own graders.** I did not re-analyse the stored scores.
- **Maintenance.** Nearly all are weeks or months old, with one visible author. The methods come from published statistics and will outlast the packages.

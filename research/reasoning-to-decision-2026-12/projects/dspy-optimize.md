# DSPy: optimizers, evaluation and calibration

All `path:line` references without a prefix are inside `/home/user/research-corpus/stanfordnlp_dspy/`. "Paper" is `/home/user/research-corpus/web/dspy-paper-html.txt`, cited by line. "Ours" is `/home/user/org-brain/`. Nothing was run; every statement about behaviour comes from reading code and tests. Sentences marked **Conclusion** are mine; **Hypothesis** means nobody has shown it.

**The five results that matter most**

1. DSPy's "compile" starts from a program that already exists and searches for better settings. It does not take an intent and does not produce the first circuit.
2. One part breaks that rule, and it is new since the paper: `dspy.Flex` with GEPA. There the thing being searched is the source code of a small program, including how many model calls it makes and what plain Python does. It starts from a typed signature, not an intent.
3. DSPy does fit thresholds. `ReAnchor` (experimental) fits a yes/no threshold, score cut points and choice weights against a metric, for Jev or a language model. It does not measure calibration, and it has no notion of abstaining or handing a case on.
4. For a Jev predictor, no built-in optimizer changes the two texts that matter most: the wording of the question and the descriptions of the choices.
5. DSPy has nothing that checks a judge against known verdicts. Ours does.

## State

| Item | Value |
| --- | --- |
| Last commit | 2026-12-21, `58e19f9`. The clone is shallow (one commit), so history cannot be read from it |
| Version | 3.5.1 (`pyproject.toml`), released 2026-12-18 (`CHANGELOG.md:45`). Classified "Development Status :: 3 - Alpha" |
| Licence | MIT |
| Size | about 81,700 lines of Python under `dspy/` (including a bundled provider library, `dspy/_vendor/lm15`), about 56,600 under `tests/`. The optimizers and evaluation read here: about 6,200 lines at the top level, plus 2,200 for GEPA and 440 for ReAnchor |
| Tests | Yes, uneven; see the optimizer table |
| Dependencies | Python 3.10 to 3.15. GEPA's search engine is a separate package, `gepa>=0.1.4,<0.2.0`, not installed on Python 3.15. MIPROv2 needs the optional `optuna`; SIMBA needs `numpy`. Running a `Flex` needs Deno by default |
| Maintainers | Package author: Omar Khattab (Stanford). The one visible commit is by Isaac Miller |
| Usable today | Yes. The Jev types and ReAnchor are marked experimental and "may change without warning" (`docs/docs/api/experimental/DecisionTypes.md:3-5`, `ReAnchor.md:3-4`) |

## What it is for

DSPy lets a person write a program made of model calls with typed inputs and outputs, then improves that program automatically against examples and a scoring function. This report covers the improving half: the optimizers, the evaluation harness, and whether they can calibrate and improve decisions with a fixed set of choices.

## How it works

### 1. What "compile" means in DSPy

The paper defines it as optimization: "its ability to compile—or automatically optimize—any program in this programming model. Compiling relies on a teleprompter, which is an optimizer for DSPy programs that improves the quality (or cost) of modules via prompting or finetuning" (Paper:495). Its inputs are "the program, a few training inputs with optional labels, and a validation metric" (Paper:187).

The code agrees. The one shared entry point is documented as "Optimize the student program" (`dspy/teleprompt/teleprompt.py:64-76`):

```python
def compile(self, student: Module, *, trainset: list[Example], teacher: Module | None = None,
            valset: list[Example] | None = None, **kwargs) -> Module:
    """
    Optimize the student program.
```

| | Owner's "compile" | DSPy's "compile" |
| --- | --- | --- |
| Goes in | an intent, in plain language | a working program, examples, and a metric |
| Comes out | a circuit of small decisions, each given to code, Jev, a model or a person | the same program with better settings |
| Who chose the parts and their order | the compiler | the programmer, beforehand |
| Needs a metric and examples first | no; it should help produce them | examples always (except `Ensemble`); a metric nearly always |
| How it works | understanding, decomposing, choosing a mechanism | generate candidates, run them, keep the best score |
| What "correct" means | the circuit does what was intended | the metric's average went up |

The paper does say compiling can go further: "A different type of optimization that the DSPy compiler supports is modifying the control flow of the program" (Paper:515). Its only example is an ensemble: several copies of one program and a vote. Automatic backtracking is put in "future work". `Flex` (section 3) is the first real structural search.

**Conclusion.** In the owner's eight steps, DSPy's compile is step 8. Our plan should say "optimize" for this and keep "compile" for intent to circuit.

### 2. Every optimizer in this version

The search is the same three stages throughout: generate candidates, score them, keep the best (Paper:497-513). "Program runs" below means running the whole program on one example, so multiply by the number of model calls inside it. Counts are my arithmetic from the defaults.

| Optimizer (file in `dspy/teleprompt/`) | What it changes | What it needs | Cost at defaults | Structure? | Tested |
| --- | --- | --- | --- | --- | --- |
| LabeledFewShot (`vanilla.py:6-25`) | demonstrations: up to 16 training examples copied in | examples; no metric | no model calls | no | used in other tests |
| BootstrapFewShot (`bootstrap.py:36-274`) | demonstrations: up to 4 taken from runs that passed the metric, filled up with labelled ones to 16 | examples; metric optional (without one every run counts, `:208-215`) | at most one run per example; stops after 4 successes | no; teacher and student must have the same structure (`:115-134`) | yes |
| BootstrapFewShotWithRandomSearch (`random_search.py:27-158`) | demonstrations: best of 19 candidates (seeds -3 to 15) | metric; validation set, else the training set is reused (`:59`) | 19 × validation set, plus bootstrapping | no | yes |
| BootstrapFewShotWithOptuna (`teleprompt_optuna.py:22-100`) | one demonstration per predictor | metric, optuna | 16 × validation set | no | yes. Deprecated, removal planned for 4.0 (`:33-40`) |
| KNNFewShot (`knn_fewshot.py:11-69`) | demonstrations, chosen for each input as it arrives | examples, an embedder | bootstraps again on every call (`:58-66`) | replaces `forward`, not the parts | yes |
| COPRO (`copro_optimizer.py:60-330`) | instructions, and the last field's prefix | metric, examples | 10 candidates × 3 rounds × predictors, each over the whole training set; more with several predictors, which re-score all earlier candidates (`:195-200`) | no | yes |
| MIPROv2 (`mipro_optimizer_v2.py:59-868`) | instructions and demonstrations together, chosen by Bayesian search (`:660-674`) | metric; at least 2 examples; without a validation set it takes 80% of the training set for one (`:322-328`) | "light", 1 predictor, 100 validation examples: about 650 program runs (formula `:387-389`) | no | one test (seed handling) and a timing test |
| SIMBA (`simba.py`, `simba_utils.py`) | adds a demonstration, or appends a written rule to the instructions | metric; at least 32 examples (`:105`) | up to about 3,300 program runs plus a final pass over the training set | no | timing test only |
| InferRules (`infer_rules.py:12-123`) | demonstrations, plus rules inferred from the examples, appended to the instructions | metric; half the training set becomes validation | 10 candidates × validation set | no | timing test only |
| AvatarOptimizer (`avatar_optimizer.py:67-217`) | one tool-using program's instruction | metric with clear passes and failures | 10 rounds × training set | no | none. Cannot be constructed; see below |
| GEPA (`gepa/`) | instructions; for a `Flex` part, its whole source code | metric (ideally with written feedback), a strong model to reflect | "light", 1 part, 100 validation examples: 780 program runs; 10 parts: 5,835 | **yes, for `Flex` only** | yes, well |
| ReAnchor (`reanchor/`) | thresholds, cut points, choice weights | labelled examples, a metric | up to about 40 passes per setting, mostly from cache | no | yes, well, with stand-in models |
| BootstrapFinetune (`bootstrap_finetune.py:35-192`) | the model's weights | examples, a model that can be fine-tuned; metric optional | one teacher run per example, plus a training job | no; structure must match the teacher (`:307-321`) | partly, no real training |
| GRPO (`grpo.py`) | the model's weights, by reinforcement learning | metric, one model for the whole program | 100 training steps | no | data handling only. No provider in this repository supports it (`clients/provider.py:215`, `clients/lm.py:458`). Not exported |
| BetterTogether (`bettertogether.py:33-306`) | runs other optimizers in sequence and keeps the best | metric, a model set on every predictor | the sum of its parts | no | yes |
| Ensemble (`ensemble.py:10-40`) | runs several programs and combines their answers, for example by vote | finished programs | nothing now; multiplies running cost | **yes, one fixed pattern** | yes |

`SignatureOptimizer` (`signature_opt.py`) is a deprecated name for COPRO. `bootstrap_trace_data` is a helper, not an optimizer.

**So: does an optimizer ever change a program's structure?** Two do. `Ensemble` wraps finished programs in a vote. GEPA rewrites a `Flex` part. All the others change only settings of predictors the programmer already placed. Note that optimizers also skip any part already marked as compiled (`primitives/base_module.py:42-47`).

Findings where documents and code disagree:

- `docs/docs/diving-deeper/choosing-an-optimizer.md:11-13` says "Every optimizer tunes one or more of: instructions, demos, or weights". Flex under GEPA and ReAnchor are both outside that list, so the selection guide hides the two parts most relevant to us.
- The same page, line 17, says every optimizer copies the program first. `BootstrapFinetune` edits the one it is given (`bootstrap_finetune.py:119-133`).
- `gepa-in-depth.md:70` says GEPA marks its result as compiled. `gepa.py:685-691` does not, so an outer optimizer would change it again.
- `AvatarOptimizer` calls `dspy.TypedPredictor` (`avatar_optimizer.py:90`), which is defined nowhere in the package. From reading, constructing it raises an error.

### 3. GEPA

GEPA improves text by having a strong model read failures and rewrite the text. The DSPy side is `gepa/gepa.py`; the search loop itself lives in the external `gepa` package, which I could not read. Statements about that loop come from DSPy's calls and documentation.

1. **Starting point.** A dictionary from part name to text: each predictor's instructions, and each `Flex` part's source (`gepa.py:649-651`).
2. **Choose** a candidate from the Pareto front, meaning candidates that are best on at least one validation example (`gepa.py:255-257`), and a part to work on, in turn by default (`:305-312`).
3. **Run** it on 3 examples by default (`:405`), recording what every predictor saw and answered.
4. **Collect feedback.** For each example: inputs, outputs, and the metric's written comment (`gepa_utils.py:341-473`).
5. **Rewrite.** The reflecting model proposes a new instruction, or a complete new source for a `Flex` part (`gepa_utils.py:147-206`).
6. **Score** on the validation set, and repeat until the budget is spent. It may also merge two good candidates (`gepa.py:414-415`).
7. **Return** the candidate with the best average (`:685`).

**Feedback it takes.** The metric is called as `metric(gold, pred, trace, pred_name, pred_trace)` and returns a number, or a score with text (`gepa.py:32-65`). With only a number, the reflecting model sees "This trajectory got a score of 0.0." and nothing more (`:620-625`). Feedback can be specific to one predictor; the score cannot: "Currently, GEPA does not support predictor level scoring" (`gepa_utils.py:457`). A metric can also return several named scores, such as quality and cost, and the search can keep a front across them (`gepa_utils.py:70-79`; tested, `tests/teleprompt/test_gepa.py:743`).

**What it can optimize.** Only `signature.instructions` (`gepa_utils.py:219-221`) and `Flex` source (`gepa_flex_utils.py:158-167`). Not field descriptions, demonstrations, thresholds or choice descriptions.

**Flex.** `dspy.Flex(signature)` holds a program as source text. It starts as a single predictor (`predict/flex/flex.py:127-162`):

```python
class SolveModule(dspy.Module):
    def __init__(self):
        super().__init__()
        self.extract = dspy.Predict("invoice: str -> qty: int, unit_price_cents: int")

    def forward(self, **inputs):
        e = self.extract(invoice=inputs["invoice"])
        return dspy.Prediction(total_cents=int(e.qty) * int(e.unit_price_cents))
```

(example of a rewritten part, from `predict/flex/primitives_doc.py:26-33`). The proposer is told to use a model "ONLY for a step that genuinely needs a language model" and plain Python for the rest (`primitives_doc.py:9-18`). The code runs in a sandbox (`flex/bridge.py:102-127`), is limited to 100 model calls per run (`flex.py:51`), and scores as a failure if it does not parse (`gepa_utils.py:229-239`). A metric can ask for the run's trace and charge for each model call (`gepa.py:50-53`; example in `docs/docs/api/modules/Flex.md:68-81`). One end-to-end test exists, using a scripted model (`tests/flex/test_flex_gepa.py:605`). I found no published result for Flex in the repository.

### 4. Evaluation

**A metric** is any callable taking an example and a prediction and returning a boolean, a number, or a score with feedback. From `tests/teleprompt/reanchor/test_reanchor.py:44-45`:

```python
def metric(gold, pred, trace=None):
    return float(pred.match == gold.match)
```

**`Evaluate`** (`dspy/evaluate/evaluate.py:64-242`) runs the program on each example in parallel, calls the metric, and returns the average as a percentage plus one row per example (`:186-196`, `:239-242`). Rows can be saved as CSV or JSON. It gives no repeats, spread, confidence interval, error breakdown, or comparison of two programs. A crash counts as a score of 0 by default, until an error limit stops the run (`:194`, `:81`, `:179`), so an outage and a wrong answer look alike in the average.

**A metric can itself be a DSPy program.** The paper says so (Paper:403) and two ship: `SemanticF1` and `CompleteAndGrounded` (`evaluate/auto_evaluation.py:42-62`, `:102-123`), both tested. Their pass mark of 0.66 is a constant with no source given (`:50`, `:109`).

**Checking a judge against known verdicts: not supported.** I searched the package, documentation and tests for agreement, kappa and calibration of a judge and found nothing. One could build it from the parts, because a judge is a program: put work and known verdicts in the examples and run `Evaluate` on the judge. That gives one percentage. False passes, repeat consistency, who confirmed each verdict, and which version was tested would all be ours to add.

### 5. Calibration

**Fitting a threshold: yes, `ReAnchor`** (`dspy/teleprompt/reanchor/calibrate.py`). It is not exported with the other optimizers; it is `dspy.experimental.ReAnchor`.

1. It finds every predictor whose output is a yes/no, a choice or a score (`:59-61`).
2. It runs the program once and records the raw probabilities (`:161-165`). For Jev, a yes/no answer arrives as `{"noul": 0.8}`; a choice as `{"probabilities": {"billing": 0.7, "technical": 0.3}, "confidence": 0.6}` (shape from `adapters/decision.py:33-51`; my numbers).
3. It tries settings midway between neighbouring observed probabilities, at most 40 or so (`:177-195`). Any setting in the same gap gives the same decisions.
4. It keeps a new setting only if the training score is strictly better and the gain also holds when choosing on four fifths of the examples and scoring on the rest (`:235-250`).
5. It stores the result with the predictor, where it can be read, saved and loaded (test `test_reanchor.py:286-291`):

```python
{"match": {"threshold": 0.8}}
```

The settings are applied after the answer comes back (`adapters/decision_state.py:174-219`), so Jev itself is untouched and the request is unchanged (test `test_reanchor_calibrate.py:155`). With caching, trying 40 thresholds costs almost nothing, unless an early decision changes what later ones are asked.

Its limits, from the code:

- **It maximizes a metric; it does not calibrate probabilities.** It never asks whether answers given at 0.8 are right 80% of the time.
- **It does not refuse a result that fails validation.** Its own test shows the validation score falling from 1.0 to 0.6 with the fitted threshold still returned (`test_reanchor.py:58-63`). The caller must read the report.
- **Decisions are fitted one after another, once** (`calibrate.py:127-149`), so the order can matter.
- **There is no minimum number of examples** beyond one.
- **All evidence is from stand-in models.** No result with real Jev or a real model is in the repository.

**Measuring calibration: no.** There is no reliability curve, calibration error or rescaling of probabilities. The code warns that a yes/no "confidence" is "a distance from the decision boundary, not a calibrated probability" (`adapters/types/decision.py:45-48`). For a choice from an ordinary language model, probability and confidence are numbers the model writes (`adapters/decision.py:33-51`), so they carry no guarantee at all.

**Abstaining or handing a case on: no.** The word "abstain" does not occur in the package or its documentation. A yes/no output has one threshold and two outcomes (`decision_state.py:179-186`). A choice always picks something; the documentation advises a separate yes/no question for "none fits" (`DecisionTypes.md:148-151`). A band such as "above 0.7 yes, below 0.3 no, otherwise a person" must be written in Python, and numbers written there are invisible to ReAnchor.

**Hypothesis.** A band could be fitted by asking the same question through two predictors, one threshold for "clearly yes" and one for "clearly no", with a metric that gives a hand-over partial credit. Both requests would be identical, so the second should come from the cache.

### 6. Distilling into something cheaper

**Into a smaller language model: yes.** `BootstrapFinetune` runs a teacher, keeps the runs that pass the metric, and trains the student's model on them (`bootstrap_finetune.py:59-133`, filter at `:169-172`). It needs a teacher with the same structure, unlabelled or labelled examples, and a model that can be fine-tuned through OpenAI, Databricks or a local GPU (`clients/openai.py:46`, `databricks.py:43`, `lm_local.py:25`). It does not check that the student behaves like the teacher; one must evaluate afterwards.

The best evidence for a decision task is a tutorial on a 77-way classification (`docs/docs/tutorials/classification_finetuning/index.ipynb`, saved outputs): a 1B model reached 51.5% when trained on 500 unlabelled examples, and 86.7% when 500 labels filtered the training runs. The teacher (GPT-4o-mini) scored 55%. That is one run on 100 test cases, with one or two dropped as errors.

**Into a conventional classifier or a lookup: no.** Nothing trains a non-language model.

**Into plain code: possible through Flex**, when the metric charges for model calls. Implemented, not demonstrated.

**Into Jev: possible by hand.** The same signature can be pointed at Jev by changing the model (`DecisionTypes.md:42-44`), if every output has fixed choices. No optimizer tries such a swap and checks that behaviour held. **Conclusion:** "replace this model call with Jev where it does as well" is a small loop worth building, and `Evaluate` can score it.

### 7. Optimizing a program that writes programs

There are two different things here.

**(a) Search for the best program for one task.** This is Flex with GEPA, and it exists.

**(b) Improve a compiler that turns many intents into programs.** An example would be an intent plus its acceptance cases; the prediction would be a program; the metric would build it, run it on the cases, and return a score with a written account of the failures. Nothing in the interfaces forbids this: a metric is any callable, and `Flex.load_state({"module_src": ...})` loads source text (`flex.py:97-100`). No example, helper or test does it.

What stands in the way of (b):

- **Cost multiplies.** GEPA at its lightest, with 1 part and 100 validation intents, makes 780 metric calls (`gepa.py:510-540`). If each runs the produced program on 20 cases, that is 15,600 program runs, times the decisions in each. With 20 validation intents the budget is 460 calls and 9,200 runs. Jev's price may make this bearable; a language model's may not.
- **Credit assignment is weak.** When a produced program fails, the cause may be the reading of the intent, the decomposition, one question's wording, or a threshold. GEPA has one score for the whole. For Flex it shows the proposer only whole-program inputs, outputs and feedback, not the steps inside (`gepa_flex_utils.py:170-194`). A metric can declare `program_trace` and write "step 3 answered no, expected yes" into its feedback, if it knows what step 3 should have said.
- **The metric is the hard part.** It needs acceptance cases for every intent, made by someone other than the compiler. Otherwise the compiler learns to satisfy its own tests. DSPy offers nothing for this.
- **Failures are swallowed.** A metric that crashes scores 0 for that example with a warning (`gepa_flex_utils.py:246-252`). An outage while running produced programs would teach the compiler the wrong lesson.
- **A Flex program has one model.** The host refuses a `model` option from generated code (`docs/docs/diving-deeper/flex.md:86`) and the author is told not to construct models (`primitives_doc.py:86-89`). So one Flex cannot send decisions to Jev and text to a language model. **Hypothesis:** a Jev question could be passed in as a tool, since tools run on the host.
- **ReAnchor cannot see inside a Flex.** Its predictors are rebuilt on every run and hidden from other optimizers (`flex.py:114-116`). A circuit found this way would have to be written out as an ordinary program before its thresholds could be fitted.
- **The proposer is not told about decisions.** The catalogue it works from (`primitives_doc.py`) never mentions the yes/no, choice or score types, nor thresholds. Such types survive only if the outer signature has them (tested, `tests/flex/test_flex_output_types.py:198`).

### 8. If the predictor is Jev

DSPy supports Jev directly: `dspy.LM("typesafe:jev-latest")`. Its documentation says "generative optimizers, and fine-tuning are unsupported with Jev" and names ReAnchor as the one that applies (`DecisionTypes.md:290-294`). What would actually happen, from the request builder (`adapters/decision.py:83-133`):

| Setting | Reaches Jev? | Changed by |
| --- | --- | --- |
| Program instructions | yes, as `state.instructions`: background, not the question | GEPA, MIPROv2, COPRO, SIMBA, InferRules |
| Demonstrations | yes, as `state.demos` | the bootstrap family, MIPROv2, SIMBA |
| **The question itself** (output description, or per-field `instructions`) | yes, as the question | **no optimizer** |
| **Descriptions of the choices** (`criteria`) | yes | **no optimizer** (`set_criteria` is by hand, `predict/predict.py:279-283`) |
| Threshold, cut points, weights | no; applied to the answer afterwards | ReAnchor |
| Model weights | not available | none |

- **What breaks.** Any optimizer that uses the program's own model to write text needs a separate language model, because Jev writes none. SIMBA relies on repeated runs giving different answers; the Jev connector drops temperature (`_vendor/lm15/providers/typesafe.py:232-237`), so this has little to work with. Fine-tuning is out.
- **What works but is doubtful.** An instruction optimizer would run, but it would be editing background text. Adding demonstrations fills the state, and Jev's own guidance says irrelevant detail there reduces accuracy (Ours: `.claude/skills/typesafe-ai/SKILL.md`, "Design the state").

**What is left to optimize when Jev is used as it is:** which questions are asked and in what order; what goes into the state; the wording of questions and choices; thresholds; when to hand on; and which decisions go to Jev at all. DSPy automates only the thresholds. GEPA could reach the wording if someone wrote an adapter that treats question and choice text as parts; its interface is a dictionary of names to texts, so that looks modest in size. The TypeWright report should say whether that project already does this.

### 9. The paper's own evidence

The paper tested two tasks (2023 models: GPT-3.5 and Llama2-13b-chat), and only demonstration-choosing optimizers, ensembles, and one fine-tuned model.

| Task | Program | Uncompiled or plain few-shot | Bootstrapped | With ensemble |
| --- | --- | --- | --- | --- |
| Grade-school maths (GSM8K), GPT-3.5, test | one step | 25.2 (none) | 61.7 (twice) | 61.9 |
| same, development | with reasoning | 50.0 (none), 63.0 (few-shot) | 80.3 | 88.3 |
| same, test | with reasoning | not reported | 72.9 | 81.6 |
| Multi-hop questions (HotPotQA), GPT-3.5, test, exact match | multi-hop | 31.2 (few-shot) | 39.6 | 45.6 (half the test set) |
| same, Llama2-13b, test | multi-hop | 31.3 (few-shot) | 36.4 | 41.0 |

(Tables 1 and 2, Paper:595-707 and 858-985.) A 770M-parameter model fine-tuned from the multi-hop program scored 39.3% on development data, using 200 labelled and 800 unlabelled questions (Paper:989). The headline is "from 4–20% accuracy to 49–88%" (Paper:595), but that spans different programs as well as compiling, so it is not the gain from compiling alone.

**What it shows:** choosing demonstrations automatically usually beat random ones clearly on those models, with a few hundred examples and a few thousand program runs (Paper:755).

**What it does not show:**

- Nothing about decisions with a fixed set of choices. Both tasks have open answers, scored by matching a number or a phrase.
- Nothing about probabilities, thresholds, abstaining or cost per correct decision.
- Nothing about instructions, GEPA, ReAnchor or Flex, all of which came later.
- How sure the differences are. The two results tables give no intervals. For the maths task the development set was also used to pick the best candidate (`valset=devset`, Paper:731), and scores fell on the test set: 80.3 to 72.9, and 88.3 to 81.6.
- Part of the one-step gain came from the model learning to reason inside the answer field, which the metric allowed (Paper:759). Jev has no such field.

Evidence in this repository's tutorials that is closer to us: the 77-way classification above, and GEPA raising a three-part support-message task from 75.4% to 87.0% on 68 cases, in one run (`docs/docs/tutorials/gepa_facilitysupportanalyzer/index.ipynb`).

## Primitives it introduces

- **Optimizer ("teleprompter")**: takes a program, examples and a metric, returns an improved program. `dspy/teleprompt/teleprompt.py:53-76`
- **Metric**: any callable scoring one prediction, optionally with written feedback. `gepa.py:32-65`
- **Evaluate / EvaluationResult**: runs a program over examples; average and rows. `evaluate/evaluate.py:48-242`
- **Trace**: the list of (predictor, inputs, outputs) from one run. `predict/predict.py:240-250`
- **Bootstrapping**: keep the steps of successful runs as examples for each step. `bootstrap.py:185-259`
- **Teacher and student**: a costly program supplies examples for a cheap one. `bootstrap.py:99-109`
- **Reflective examples**: inputs, outputs and feedback packaged for a model to rewrite a text. `gepa_utils.py:341-473`
- **Flex**: a part whose source code is what gets optimized. `predict/flex/flex.py:17-179`
- **Decision settings (`fields`)**: threshold, cuts, weights, question and choice text, stored with the predictor. `decision_state.py:57-62`, `:85-127`
- **Evidence recorder**: collects raw probabilities from every decision in a run. `adapters/decision.py:21-30`
- **ReAnchor**: fits those numeric settings. `reanchor/reanchor.py:15-87`

## Capabilities

| Capability | implemented / tested / demonstrated / proposed only | Where |
| --- | --- | --- |
| Turn an intent into a circuit of decisions | absent | no code found |
| Improve demonstrations | tested; demonstrated in the paper | `bootstrap.py`, `random_search.py`; Paper Tables 1 and 2 |
| Improve instructions from scores | implemented; COPRO tested, MIPROv2 barely | `copro_optimizer.py`, `mipro_optimizer_v2.py` |
| Improve instructions from written feedback | tested; demonstrated in tutorials | `gepa/`; `tests/teleprompt/test_gepa.py` |
| Search over a program's structure | tested with a scripted model; no published result found | `gepa_flex_utils.py`; `tests/flex/test_flex_gepa.py:605` |
| Charge for model calls while optimizing | tested | `gepa_flex_utils.py:197-204`; `test_flex_gepa.py:153` |
| Optimize several goals at once | tested | `test_gepa.py:743` |
| Fit thresholds, cuts and choice weights | tested with stand-ins; no real result | `reanchor/calibrate.py`; `tests/teleprompt/reanchor/` |
| Measure whether probabilities are calibrated | absent | |
| Abstain, or hand a case to another mechanism | absent as a feature; write it in Python | |
| Fit when to hand on | absent | |
| Improve question wording or choice descriptions | absent; set by hand | `predict/predict.py:279-283` |
| Judge written as a program | tested | `evaluate/auto_evaluation.py` |
| Check a judge against known verdicts | absent | |
| Distil into a smaller language model | implemented; demonstrated in a tutorial | `bootstrap_finetune.py` |
| Distil into a classifier | absent | |
| Reinforcement learning on weights | implemented without a provider in the repository | `grpo.py`, `clients/provider.py:215` |
| Improve a compiler by running what it produces | possible with a custom metric; not shown | section 7 |

## Its most valuable ideas

1. **Keep numeric decision settings outside the model call.** Because thresholds are applied after the answer, many can be tried against stored answers at almost no cost. `calibrate.py:3-7`
2. **Only the settings that change a decision are worth trying.** Midpoints between observed probabilities cover every outcome, and the widest gap leaves the most room for error. `calibrate.py:16-20`, `:177-195`
3. **A change must earn its place on held-out cases**, or the original is restored exactly. This gives a default of "leave it alone". `calibrate.py:235-250`, `:145-148`
4. **Feedback in words, not only a score.** A metric that explains the failure gives the rewriting step something to act on. `gepa.py:55-63`
5. **Label the end, infer the middle.** Runs that end well supply examples for each step, so nobody labels intermediate steps. Paper:401, `bootstrap.py:226-257`
6. **A program's source as the thing to improve, with a charge per model call.** This is the owner's idea of moving work from models to code over time, as a search. `Flex.md:68-81`
7. **Keep every candidate, its parent and its score per example**, so one can see how a result was reached. `gepa.py:68-113`

## Assumptions and limits built into it

- A program exists and a metric can score it. Without a trustworthy metric every optimizer improves the wrong thing.
- One average score decides. A rule such as "all mandatory checks must pass" has to be built into the metric.
- Parts are assumed to be generative language models that respond to instructions and examples. The decision types are a later, experimental addition.
- Optimizing and selecting often use the same examples: random search, COPRO, SIMBA and GEPA reuse the training set when no validation set is given (`random_search.py:59`, `gepa.py:587-591`). None has a separate final test.
- Results depend on the model version. Nothing marks a tuned program as stale when the model behind it changes; `typesafe:jev-latest` is a moving name.
- A failed run is scored, not separated from a wrong answer.
- Runs that change decisions early in a circuit cause new requests later in it, so costs are only predictable for single decisions.

## Against what we have

- **Overlaps with:**

| Ours | DSPy | Difference |
| --- | --- | --- |
| **Calibrate**: check a grader against known verdicts with a rule written beforehand (`GLOSSARY.md`; `lib/grader-calibration.mjs:84-119`) | "Calibrate" in ReAnchor: fit a threshold | **Different things under one word.** Ours asks "can this judge be trusted?"; theirs "which setting scores best?". Ours forbids "tune" for calibrate. We should call theirs "fit thresholds" |
| Verdict rule: right in 2 of 3 repeats on every item, consistent on 5 of 6 artifacts, false passes reported (`grader-calibration.mjs:88`, `:104-116`) | an average | ours is stricter and says how a judge fails |
| Known verdicts, confirmed by an authorized person, every rater kept (CD-058; `lib/known-verdicts.mjs`) | labels in a list of examples | DSPy records no source for a label |
| A grader's version is a hash of its instructions, skills, model and effort; a change makes it uncalibrated (CD-058) | none | ours only |
| Experiments with a hypothesis, a judge named beforehand, grounded cases and invalid runs kept (CD-070; `experiments/PROTOCOL.md`) | an optimizer run is a search | see the caution below |
| Writer-and-verifier unit and grade-and-revise loop: threshold 8 of 10, 3 rounds (`lib/intelligent-unit.mjs`, `lib/grade-refine-loop.mjs`) | GEPA | ours improves one piece of work now; GEPA improves the instructions behind all later work. They complement each other |

- **A concrete fit.** Our calibration run of 20 December 2026 found that no grader passed: each failed every bad item, but passed good work in only 0, 1 and 6 of 9 repeats (`evals/grader-calibration/results/2026-12-20-findings.md`). The next step noted there is to correct the scoring sheets by hand. That is GEPA's kind of problem: the instructions are the setting, known verdicts are the examples, the grader's written evidence is the feedback. **Hypothesis:** GEPA could propose better grader instructions. Nine items per grader is too few: the items used to improve a grader may not be used to calibrate it.
- **A caution on thresholds.** Our protocol fixes Jev's lines beforehand: yes at 0.7 or above, no at 0.3 or below, a person in between. The Jev guidance we hold lists "thresholds fitted to particular cases" as a yellow flag. ReAnchor produces one fitted line with no middle band. Using it changes how an answer is read, not Jev itself, but it should wait until fixed lines are shown to fail, and the fitted line then needs a check on unused cases.
- **A caution on evidence.** An optimizer tries tens to hundreds of candidates and reports the best score. By our protocol that score is not evidence. The optimized program must enter an experiment as one arm, on fresh grounded cases.

- **Could be reused as it is:**
  - *GEPA*, offline, to improve instructions for language-model steps. Cost: Python beside our JavaScript, a strong model for rewriting, and an adapter to our graders. MIT licence for DSPy; the `gepa` package's licence was not checked.
  - *ReAnchor*, only for programs expressed in DSPy with cached answers. Experimental.
  - *Evaluate* adds little: our calibration and experiment records hold more.
- **Idea worth borrowing without the code:** fitting thresholds over stored answers. ReAnchor's core is about 350 lines, and for a single yes/no decision the method reduces to a loop over saved probabilities. Add what it lacks: a middle band, separate costs for false passes and false failures, and refusal when validation gets worse. Also borrow written feedback alongside every score, and the per-call charge.
- **Could be expressed in DSPy instead:** a grader as a DSPy program, its calibration set as examples. This would open it to GEPA. The authority over verdicts, the fingerprints and the block on uncalibrated graders would stay ours.
- **Complements which other project:** TypeWright (its README says it uses DSPy and GEPA at compile time only; not checked here) is the nearest match for question wording plus thresholds; compare it with section 8 before building anything. jevc and prompt2jev address producing the first circuit, which DSPy does not. Jev Decision Graph has the hand-over paths DSPy lacks a type for.
- **What we would still have to build:**
  1. The step from intent to a first circuit.
  2. Acceptance cases for each intent, from someone other than the compiler.
  3. Fitting of a hand-over band, and the hand-over itself.
  4. A measure of whether Jev's probabilities hold on our cases.
  5. The swap test: replace a model decision with Jev or code, and prove behaviour held.
  6. Staleness: a fitted setting expires when the model, question or state changes. Our grader fingerprint is the pattern to extend.
  7. The link from an optimizer run to an experiment on fresh cases.

## Bearing on Mulligan's ideas of 2021

- **A function defined by name, arguments and description**: yes; a signature is this, and an optimizer improves how it is carried out while its definition stays fixed.
- **Code generated from such a description**: partly; Flex with GEPA produces code from a signature, given examples and a metric.
- **Types decided by a yes-or-no judgment**: the yes/no output with criteria can express it; nothing treats it as a type check.
- **Judging two things equivalent in meaning**: partly; `SemanticF1` scores overlap of meaning, and ReAnchor's own example is "same item or not" with a fitted threshold.
- **Examples tied to subsets of a function's arguments**: partly; the paper allows incomplete examples (Paper:401), and bootstrapping fills in the missing steps. No example is tied to chosen arguments.
- **Inferring a program from an input and a wanted output**: partly; Flex with GEPA, starting from a working baseline and needing many pairs.
- **Examples as specification**: yes, in effect; examples and metric are the only statement of what is wanted that an optimizer obeys.
- **A program reasoning about itself**: partly; GEPA and SIMBA show a model the program's own runs, and SIMBA also its source (`simba_utils.py:143`), to propose changes. A separate process does this, not the running program.

## The steps of the owner's progression it covers

1. **Intent in natural language**: not covered. It starts from a typed signature.
2. **Identify questions, decisions, constraints and outcomes**: not covered.
3. **Intermediate representation**: partly. Settings are saved as readable data and Flex source as text; there is no representation of a circuit apart from Python.
4. **Compile into operations and circuits**: partly. Flex with GEPA searches for a structure, given examples and a metric.
5. **Choose Jev, code, a model or a person for each operation**: partly. Flex can move work from a model to code; no optimizer chooses Jev, and a person is never an option.
6. **Execute**: covered by the other DSPy report.
7. **Evaluate independently against the original intent**: partly. `Evaluate` measures against a metric someone wrote; it cannot say whether the metric matches the intent, nor whether a judge is sound.
8. **Optimize decisions and their composition**: covered best. Instructions, demonstrations and thresholds, yes; composition only through Flex and ensembles; question wording and hand-over, no.

## What I am least sure of

- **GEPA's search loop.** It is in a package I could not read. Its order of steps, acceptance rule and merging come from DSPy's documentation and calls.
- **Whether prompt optimizers fail outright with Jev or merely help little.** The documentation says unsupported; my reading is that some would run. Nobody has shown either.
- **Whether demonstrations or background instructions change Jev's answers for the better.** This needs a small test on real cases.
- **How well Flex finds good decompositions.** I found one test with a scripted model and no published result. This matters most for the owner's hypothesis, and deserves the first experiment: one known task, about 50 grounded cases, a hand-written circuit as the rival.
- **The two hypotheses about Jev**: a hand-over band from two predictors, and Jev as a tool inside a Flex. Both look allowed by the code; neither was run.
- **Cost figures** are arithmetic from formulas and defaults, not measurements.
- **AvatarOptimizer being broken** is read from a missing name, not from running it.

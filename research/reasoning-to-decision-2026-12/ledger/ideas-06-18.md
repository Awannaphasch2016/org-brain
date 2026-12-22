# Idea 6: Constraint variables

## Ledger
- Original concept: The author wanted an imaginary function (one a language model answers from its name and description) to give answers in a steady form by putting earlier examples in front of the new prompt. He saw that one shared history for all functions would fill the prompt with unrelated material, and that one history per exact set of arguments would never be reused. So he said the history must be kept per *subset* of the arguments, and called the arguments that pick the history "constraint variables". What they constrain is which examples are shown; it has nothing to do with constraint solving.
- Generalized meaning: Past cases should be looked up by the few inputs that make them comparable, not by the function alone (too broad) nor by every input (too narrow). Somebody has to say which inputs those are.
- Primary sources read:
  - `/home/user/research-corpus/text/posts/constraint-variables-for-imaginary-programming.txt:19-24`: "I must keep track of history, or assertions on a 'partial function basis' (i.e. per subset of arguments, rather than function name alone or the full set of arguments)."
  - same file, 26-31: a single history "would pollute and inundate prompts with too much context"; a unique set per set of parameters "would be completely useless."
  - same file, 36-37: "rather than specifying these inside the .prompt format, I need to do so when the prompt function is actually called"; with `idefun` "this happens in the background".
  - `/home/user/research-corpus/text/posts/consistency-in-imaginary-programming-functions.txt:14-17` (the day before): "I add consistency to results for prompting functions by remembering the previous output to that function and prepending it".
  - `/home/user/research-corpus/semiosis__pen.el/src/ilambda.el:169-256`: `idefun` and `ilambda` take a name, arguments, a task and code. No parameter names a subset of the arguments.
- Sources named in the handoff that were missing, empty or different: Both posts exist. The constraint-variables post is a one-minute note (its own count: 176 words) with no code, no example and no result. The thesis (`gobbletown_imaginary-programming-thesis/thesis.org`, 905 lines) does not mention the idea, and `algorithms.org`, `experiments.org` and `todo.org` beside it do not either.
- Historical implementation: None found. The Pen.el snapshot is dated 1 Dec 2021 and the post 9 Dec 2021, so the snapshot could not show it. Later copies do not show it either: `gobbletown_ilambda/` (20 Dec 2021) has no such parameter, and no prompt file in `gobbletown_prompts/` (4 Jan 2022) has a field for it. Later Pen.el commits are not in our corpus, so "never built" is not established, only "not found".
- Evidence of implementation or experiment: proposed. The post says "When building this functionality into ilambda", which claims work in progress; nothing we hold shows it.
- Technological limits of the time: Prompts were short, so every example displaced something else. Completion models were steered mostly by examples, because output formats could not be enforced.
- Limits that remain today:
  - Gone: examples are no longer needed to hold a *format*; structured outputs do that.
  - Much weaker: prompt length as a hard limit.
  - Still true: irrelevant material lowers accuracy. The Jev guide we keep says so: "Irrelevant detail clutters the context and reduces accuracy" (`/home/user/org-brain/.claude/skills/typesafe-ai/SKILL.md:99-101`).
  - Still true: nothing works out by itself which inputs matter. The post leaves this open.
- How it could be realized today: Write beside a decision's definition the names of the inputs that select its past cases, for example `step` and `artifact kind`, but not `project`. Code then filters confirmed cases on those fields and passes a few to the judge. For Jev, the selected knowledge goes into the state or the criteria. The filter is an ordinary database query. Similarity search is an alternative when nobody can name the fields, at the price that nobody can say why a case was chosen.
- Where we already have it: Explicitly for instructions and knowledge, not for past cases.
  - Harness layers: `layersFor` in `/home/user/org-brain/lib/harness.mjs:208-227` picks components by step, workflow, step within a workflow, and organization, each a chosen subset of the full context.
  - Company knowledge: each entry carries `phases:`, and an AI agent gets "the approved delivery entries tagged for its phase or for all phases" (`/home/user/org-brain/scripts/prepare-knowledge.mjs:72-75`).
  - Calibration: a grader is calibrated on the items of its own domain (`/home/user/org-brain/evals/grader-calibration/run.mjs:350`).
- What it adds that we lack: Three things. (1) Selection of earlier *verdicts* as examples for a judge; we store known verdicts but never show them to a grader. (2) A stated list, per decision, of the inputs that make two cases comparable. (3) A question to ask of calibration: a pass is looked up by grader and fingerprint only (`/home/user/org-brain/lib/platform-store.mjs:1110-1116`), so a grader used in a context its items never covered still counts as calibrated.
- Relations to our concepts:
  - Generalizes the harness layers and the `phases:` tag: both are one rule, "select by a subset of the context".
  - Strengthens Calibrated grader, by asking over which context the calibration holds.
  - Close to the split in SS Automation's sameness testing between identity criteria and incidental properties: the constraint variables are the identity criteria of "a comparable case".
  - Fits the vocabulary work: one general definition, with examples per context.
- Kind of thing it is for us: a principle (how to choose context), carried out by an ordinary filter.
- A small controlled experiment that would show its use: Take one fixed yes/no question that occurs in several steps ("does this document contradict its source?"), with about 120 cases whose labels rest on records. Hold the question, the judge and the number of examples fixed. Compare five arms on the same held-out cases:
  1. no examples;
  2. examples drawn from all steps;
  3. examples matched on the chosen fields;
  4. the same number matched on a randomly chosen field;
  5. the same number chosen by text similarity.

  Measure agreement with the labels, false passes separately, and cost. It counts against the idea if arm 3 does not beat arm 4 (then only the number of examples matters), or does not beat arm 1 (then examples are not needed). If arm 5 equals arm 3, naming the fields buys explanation, not accuracy. Examples and test cases must come from different projects, or the arms leak answers. We do not have 120 such cases today; our calibration set has 9 items per domain.
- Assumptions, limits and ways it fails:
  - It assumes someone can name the right inputs. A missing one mixes cases that differ; an extra one leaves too few cases.
  - Each added field divides the cases further, so calibration per subset soon has too few items to show anything.
  - Examples carry their errors forward: an unconfirmed or wrong earlier verdict is taught to the next one.
  - If a grader is shown past verdicts, they become part of what decides its judgment, so its fingerprint would have to cover them. Today it covers instructions, skills, company knowledge, model and reasoning effort only.
  - Showing a grader items from its own calibration set would make the calibration worthless.
- Contribution to turning an intent into something executable and checkable: It lets one decision definition serve many contexts by stating which parts of the context select its knowledge and cases. It does not produce or check the decision.
- Related work since 2022: DSPy's `KNNFewShot` attaches the most similar training examples to each call (read in our copy: `/home/user/research-corpus/stanfordnlp_dspy/dspy/teleprompt/knn_fewshot.py:12-21`; https://github.com/stanfordnlp/dspy). It selects by similarity, not by named inputs. Retrieval filtered on metadata fields, common in vector databases, is the nearest match in form (not checked).
- Recommended disposition: Incorporate into an existing mechanism (the calibration set and the harness layers), because we already select by a subset of the context and the missing part is one stated list of fields, first used to say where a calibration holds; showing past verdicts to a judge should wait for the experiment.

## What I am least sure of
- Whether the author ever built it. Our corpus has no Pen.el commit after 1 Dec 2021.
- Whether he meant the programmer to name the variables or `idefun` to work them out. "This happens in the background of the idefun definition" can be read either way.
- The handoff's extension from examples to knowledge, constraints and calibration is the owner's, not the author's. I find it reasonable, but the post speaks only of "history, or assertions" and prompt "training".
- Whether examples help Jev at all. I found no statement on it in the guide we keep, and nothing here was run.

# Idea 18: Memoization and contextual consistency

## Ledger
- Original concept: Two separate mechanisms with one aim, that an imaginary function should behave steadily. *Memoization* stores the first answer to a call and returns it again. *Prepend-previous* puts the previous prompt and its answer in front of the next, different call, so that the new answer takes the same form.
- Generalized meaning: An earlier answer can be reused in two ways: returned as it is when the question is the same, or shown as an example when the question is only similar. The first is safe only if the key holds everything that could change the answer; neither makes the earlier answer correct.
- Primary sources read:
  - `/home/user/research-corpus/text/posts/consistency-in-imaginary-programming-functions.txt:24-29`: "the previous prompt as well as its generated result are prepended before the new prompt to obtain consistency in output."
  - same file, 98-141: `(colour-of-thing "Sea")` gives `"0x0000FF"`; then "Navy blue", with the Sea call in front, gives `"0x000080"`: "the same format as previous is used."
  - `/home/user/research-corpus/web/emacsconf-talk.txt:108`: "The first time a function is run with given parameters, the results are remembered. I use the memoize library."
  - same file, 116: "The functions are memoised, so they technicaly do the same thing every time if you want them to. Also, if you use a temperature of 0 [...] it will be deterministic too".
  - `/home/user/research-corpus/semiosis__pen.el/src/pen-memoize.el:83-136`: "Return the memoized version of FUNC."
  - `/home/user/research-corpus/semiosis__pen.el/src/pen-cacheit.el:7-31`: "Caches something. Saves an expression."
  - `/home/user/research-corpus/semiosis__pen.el/docs/using-prompt-functions-in-bash.org:58-63`: `pen-update`, "This updates the disk memoization."
  - `/home/user/research-corpus/gobbletown_prompts/prompts/imagine-evaluating-emacs-lisp-2.prompt:12-16`: `cache: on`, `prepend-previous: on`.
- Sources named in the handoff that were missing, empty or different: All exist. The constraint-variables post, listed for this idea, says nothing about caching; it is about choosing examples. `ilambda.el` contains no caching or history code of its own. The thesis discusses neither mechanism; it only shows `PEN_CACHE` and `upd lm-complete` inside one expanded macro (`thesis.org:315-318`).
- Historical implementation: Read from the code; none of it was run.
  - *Main cache.* The example configuration memoizes `pen-prompt-snc`, the function that sends a prompt (`src/pen-example-config.el:241-242`). The key is the whole command, with the prompt text, model, temperature and other settings, plus the result's number (`src/pen.el:607-612`, `1880-1928`, `1965-1992`). The table is named after the function's own text, hashed when long (`pen-memoize.el:90-97`), so changing the function starts a new table. Tables are kept on disk per host.
  - *Expression cache.* `pen-ci` in `pen-cacheit.el` uses the written expression, turned into a file name, as its key. The model, the prompt version and the values of variables are not in it.
  - *Shell cache.* `scripts/pen-ci:3` keys on its command-line arguments. `scripts/lm-complete:163` gives it only the name of the completion script, while the prompt travels in environment variables. As written, every prompt with `cache: on` that uses the same script would share one cache file.
  - *Refresh.* `upd` and `pen-update` force a new call. A refresh also sets `cache` to nil (`src/pen.el:934-936`), which is part of the main key, so for a prompt with `cache: on` the refreshed answer appears to be stored under a different key from the one an ordinary call reads.
  - *Prepend-previous.* No code for it in the snapshot, which is a week older than the post. Only the prompt file and the post show it.
- Evidence of implementation or experiment: Memoization: a prototype in the author's daily tool, described in the talk; we have no evidence of production use by others. Prepend-previous: demonstrated once, with one pair of calls and no comparison without it, so the post does not show that it caused the matching format. The talk's slides show a similar function, `hex-for-colour`, answering `"0x6f3d9c"` in the same form with no earlier call shown (`/home/user/research-corpus/web/emacsconf-talk-slides.txt:471-476`), so the model may have favoured that form anyway.
- Technological limits of the time: Each call was slow and paid for; sampled answers varied; no way to enforce an output format; and a function "defined" only by its name had nothing else to hold its behaviour still.
- Limits that remain today:
  - Gone: format consistency through examples; structured outputs do it.
  - Reduced: cost and delay per call.
  - Still true: the same input can give different judgments. In our own calibration of 20 Dec 2026, `srs-verifier` agreed with itself on only 4 of 6 artifacts over three repeats (`/home/user/org-brain/evals/grader-calibration/results/2026-12-20-full.md`).
  - The author's claim that temperature 0 makes a call deterministic is too strong. A vendor cookbook in our corpus reports that model answers "move from run to run, at temperature `0` too" (`/home/user/research-corpus/sumleo_prompt2jev/docs/cookbooks/consistency_noul_cookbook.md`; the vendor's own measurement).
- How it could be realized today: Store each judgment under a key made of the exact input (artifact hash), the question and its choices, the judge's fingerprint, and the versions of the knowledge it was given. On an exact match return the stored judgment with its date and origin, marked as reused. A change to any part of the key is a miss. Things the key cannot hold, such as the passage of time or a model changed behind the same name, need an expiry. Similar but unequal cases are never returned as answers, only offered as examples (idea 6).
- Where we already have it: The key exists in parts; the reuse does not.
  - `graderFingerprint` (`/home/user/org-brain/lib/grader-fingerprint.mjs`) hashes the grader's name, instructions, skills, company knowledge, model and reasoning effort. A stored *calibration* is reused while the fingerprint is unchanged and stops counting when it changes (CD-058). This is reuse of an earlier result under a proper key, applied to the judge.
  - `calibration_verdicts` (`/home/user/org-brain/lib/platform-schema.mjs:1732-1751`) stores a verdict with its item, model, reasoning effort, `harness_fingerprint` and `repeat`; `calibration_items` holds the artifact's sha256. Together these are nearly a full key for one judgment.
  - Two differences from what I was told to expect: only a *grading* must carry a fingerprint (a person's label has none), and the table covers calibration items only, not verdicts on real project work.
  - A gate decision holds only for the commit it was made on: "head SHA moved after approval" (`/home/user/org-brain/lib/gate-decision.mjs:241`).
  - A hypothesis becomes `stale` when its scope changes (`/home/user/org-brain/experiments/schema.sql`, view `hypothesis_status`).
  - Grader prompt: the exact text, stored once and named by its hash.
  - Karant's Resource algebra permits the substitution "fresh→cached" only if a certificate shows that quality survives it (`/home/user/awannaphasch2016/karant/CONTEXT.md:2494-2502`).
- What it adds that we lack: Returning a stored judgment instead of asking again, and the measurement that says whether that is worth doing. It also shows that our expiry rules (fingerprint, commit, scope) are three cases of one rule: a result counts only while everything it depended on is unchanged.
- Relations to our concepts:
  - Generalizes Calibrated grader, the commit check on gate decisions, and `stale` for hypotheses.
  - Strengthens the decision gate (item 8 of the infrastructure sheet): input, state, choices and judge are exactly what a key needs.
  - Limited by Calibrate: calibration repeats the same judgment on purpose, so it must never read from such a store.
  - Consistency is not correctness, and we have measured it. In the same run `web-design-spec-grader` agreed with itself on 6 of 6 artifacts and still failed all three good references in every repeat, 67% agreement overall.
- Kind of thing it is for us: a computational primitive (exact reuse under a complete key), resting on a principle (a result counts only while what it depended on is unchanged).
- A small controlled experiment that would show its use: Two parts, the first with no model calls.
  1. *Is there anything to reuse?* From existing records, count how many past judgments had the same artifact hash, question and judge fingerprint as an earlier one, leaving out deliberate repeats. Below about 5% (a line I propose; set it before counting), stop: a store would save nothing.
  2. *Is the key complete?* Take 40 judged cases. Ask each five times with an identical key to get the rate at which answers change by themselves. Then change one part at a time: an irrelevant field, a relevant field, the model, one sentence of the grader prompt. Compare each change rate with the first.

  It counts against exact reuse if answers with an identical key often differ near the pass mark, because storing one would then freeze a chance result. It counts against leaving a part out of the key if changing it moves answers more than repetition does.
- Assumptions, limits and ways it fails:
  - An incomplete key returns a wrong answer without any sign. Pen.el's shell cache, as written, is an example.
  - A complete key may almost never match, since most artifacts change between rounds.
  - Storing the first answer hides variation; it does not remove it. A wrong first verdict becomes permanent.
  - Prepend-previous makes an answer depend on the order of calls. If the earlier call is part of the prompt, it also changes the memoization key, so the same function with the same arguments can give different answers. The two mechanisms work against each other (my conclusion; the author does not discuss it).
  - Prepending unchecked output teaches its mistakes to later calls.
  - A model can change behind an unchanged name; no key made on our side detects that.
  - Reuse must not cross organizations, and a reused verdict must not stand in for the independent check of new work.
- Contribution to turning an intent into something executable and checkable: It makes a repeated check cheap and traceable, by tying each result to exactly what it was made from. It adds nothing to deciding what to check.
- Related work since 2022: DSPy caches model calls under a hash of the request and has a `rollout_id` to ask for a fresh answer to the same request (read in our copy: `/home/user/research-corpus/stanfordnlp_dspy/dspy/clients/cache.py:106-114`, `clients/lm.py:210-212`; https://github.com/stanfordnlp/dspy). GPTCache returns stored answers for *similar* questions, the kind of reuse I advise against for verdicts (not checked; https://github.com/zilliztech/GPTCache). Prompt caching by model vendors reuses computation, not answers, so it is a different thing.
- Recommended disposition: Incorporate into an existing mechanism (the grader fingerprint and the verdict records), because the key is mostly there; extend it to verdicts on real work first, for tracing, and return stored verdicts only if part 1 of the experiment finds enough repeats. Prepend-previous, as a way to hold a format, is superseded by structured outputs.

## What I am least sure of
- The two faults I describe in Pen.el's caches (the shared shell file, and the refresh stored under another key) come from reading code I was not allowed to run. The author's own setup may have differed.
- How the `memoize` library itself behaves, such as its default expiry. It is not in our corpus.
- How often our own judgments repeat with an identical key. I did not query the database; I expect it to be rare, which would make tracing the main benefit and saving money a small one.
- Whether production grade-and-revise verdicts are stored with the artifact's hash and the grader's fingerprint anywhere. I saw the harness fingerprint on a step's request (`/home/user/org-brain/lib/step-execution.mjs:80`) but did not trace every record.

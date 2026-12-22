Paths of the author's files are relative to `/home/user/research-corpus/`. "Outline 9" is `/tmp/claude-0/s/394193438995/scratchpad/outlines/out/09-the-algebra.md`. None of the author's code was run: statements about what the code does come from reading it. "LM" is his short form for language model. The marks **[author]**, **[code]** or **[shown]**, **[conclusion]** and **[hypothesis]** keep the four kinds of statement apart.

# Idea 4: a computational vocabulary for semantic operations

## Ledger

- **Original concept:** [author] To give programmers in ordinary languages a small library of functions and macros whose results a language model infers. "Think of it a bit like a functional programming library" (the design post, line 13). It names seven syntax forms (`ieval`, `imacro`, `idefun`, `ilist`, `ilambda`, `ifilter`, `iparse`) and mentions an eighth (`itransform`). At the conference he narrowed this: "The ilambda.el primitives are ieval, imacro and idefun" (slides, line 252). He does not claim to have a set of operations of reasoning.

- **Generalized meaning:** [conclusion] Asking a model is not one act. Name the few acts that differ in what their result can be, and make every other operation by joining those acts with ordinary code.

- **Primary sources read:**
  - `gobbletown_ilambda/README.org:12-29`: "This project contains basic libraries with a basic set of functions for doing imaginary programming" (lines 3-6)
  - `gobbletown_ilambda/ilambda.el:1-331` (whole file): "Interestingly, these tests do not work very well" (line 294)
  - `semiosis__pen.el/src/ilambda.el:1-428` (whole file): "TODO Have an NL predicate and also an expression predicate" (line 368)
  - `gobbletown_ilambda/hs/src/Main.hs:1-137`: "Even better, make it return True, False or Unknown" (line 59)
  - `gobbletown_ilambda/clojure/src/ilambda_clj/core.clj:1-32`: "TODO Then implement ilambda" (line 31)
  - `gobbletown_ilambda/common-lisp/src/main.lisp:1-19`: "TODO Second, implement ilambda thin client"
  - `gobbletown_ilambda/TODO.org`, `design-ideas.org`: "Haskell should also have an IList data type"; "Reversibility of functions"
  - `text/posts/designing-an-imaginary-programming-ip-library-for-emacs.txt:8-358`: "I design and build an imaginary programming (IP) library" (line 12)
  - `text/posts/ilambda.txt`: the same article under a second address; I compared the two
  - `text/posts/ilm-the-imacro-lambda-generate-code-and-run-in-one-command.txt:14-59`: "come up with the code, and run it immediately" (line 17)
  - `text/posts/imaginary-equivalence-needs-blockchain.txt:26-165`: "Confidence: .90" (line 99)
  - `text/posts/consistency-in-imaginary-programming-functions.txt:12-141`: "the same format as previous is used" (line 113)
  - `web/emacsconf-talk-slides.txt:246-510`: "ilambda is a useful primitive of the ilambda.el library" (line 378)
  - `web/emacsconf-talk.txt:88-290`: "I broke ilambda, i think" (line 264)
  - `gobbletown_prompts/prompts/`: `imagine-evaluating-emacs-lisp-2`, `imagine-an-emacs-function-3`, `list-of-2`, `fact-checker-1`, `test-imaginary-equivalence-2`, `textual-semantic-search-filter-2`, `classification-of-item-1`, `transform-prose-2`

- **Sources named in the handoff that were missing, empty or different:**
  - **Filtering and parsing do not exist in the code.** `ifilter`, `iparse` and `itransform` have no definition in either copy of `ilambda.el`, nor anywhere else in the Pen.el snapshot. `ifilter` appears in the README table, in posts as one example line, and in the file's opening comment (line 7 of both copies). In the design post `iparse` is a heading with nothing under it, and `itransform` is a heading over an empty function (lines 342-358). The README still marks Emacs Lisp as complete (line 26).
  - **"Comparison" is in name only.** `iequal/m` has the same body as `itest/m`: it applies a test to one value. The function `iequal (a b)` ignores both its arguments and refers to two names that are not defined there, so by reading it must fail when called (`ilambda.el:322-323`; Pen.el copy 419-420).
  - The Clojure folder holds three text helpers and a list of TODOs, and its one test is the template's "FIXME, I fail". The Common Lisp folder holds a `main` that calls an undefined function. The Haskell folder has real calls, but none of the `i…` functions.
  - The post links to `pen-imaginary-library.el`, which is not in the snapshot.

- **Historical implementation:** [code] A form builds a text from code, a comment and a call. A named prompt sends the text to Codex, and the reply is read back as Lisp data. Everything rests on **three calls to a model**: imagine the result of evaluating an expression, write a function, and list n things. At the lowest level these three are also one act, continuing a text.

  "Basic" below means that the form calls a model directly. "Built" means that it is made from other forms. Line numbers are those of the Pen.el copy.

  | Name and signature | Lines | Basic or built |
  |---|---|---|
  | `ieval/m (expression &optional code-sexp-or-raw)`, macro | 343-362 | **Basic.** Prompt `imagine-evaluating-emacs-lisp/2` |
  | `ieval (expression &optional code-sexp-or-raw)`, function | 364-366 | Built: calls `ieval/m` |
  | `imacro/3 (name args docstr)`, macro | 52-66 | **Basic.** Prompt `imagine-an-emacs-function/3`; returns code |
  | `imacro/2 (name args)`, macro | 68-81 | **Basic**: the same act with less given |
  | `imacro/1 (name)`, macro | 83-94 | **Basic**: the same act with less given |
  | `defimacro (name &rest body)`, also named `imacro` | 29-44 | Built: picks one of the three by the number of parts given |
  | `ilist (n type-of-thing)`, function | 327-333 | **Basic.** Prompt `list-of/2` |
  | `iλ-list (n type)`, function | 23-27 | A duplicate of `ilist`; only in the Pen.el copy |
  | `ilambda (&optional args task-or-code more-code &key name-sym)`, macro, also named `iλ` | 184-225 | Built: picks one of the variants below |
  | `ilambda/args-task (args task &optional name-sym)` | 227-240 | Built on `ieval/m` |
  | `ilambda/task-code (args task code &optional name-sym)` | 243-256 | Built on `ieval/m`; by reading, one argument is unquoted at the wrong level (line 253, against line 290) |
  | `ilambda/name (&optional name-sym)` | 258-268 | Built on `ieval/m` |
  | `ilambda/name-args (name-sym args)` | 270-279 | Built on `ieval/m`; `ilambda` can never reach it, because an earlier condition takes its case (lines 203-212) |
  | `ilambda/code (args code &optional name-sym)` | 281-292 | Built on `ieval/m` |
  | `idefun (name-sym &optional args task-or-code &rest more-code)`, macro, also named `ifun` | 169-182 | Built: `ilambda` with a name bound to it |
  | `itest/m (predicate value)`, macro; `itest (predicate value)`, function | 369-377 | Built on `ieval` |
  | `iequal/m (predicate value)`, macro | 412-417 | Built on `ieval`; the same body as `itest/m` |
  | `iequal (a b)`, function | 419-420 | Broken, as said above |
  | `ilm (name &rest body)`, macro, also named `γ` | the post of 13 Jan 2022, lines 41-53 | Built: `imacro`, then run. Later than both copies of the file |

  - Haskell (`hs/src/Main.hs`): every function that asks a model starts a named Pen.el prompt as an outside program.
    - The general callers are `pena :: String -> [String] -> IO String` (line 84) and `penau`, which forces a fresh answer (line 87).
    - The single uses are `factChecker :: String -> IO Bool` (60), `factQuery :: String -> IO String` (74), `listOf :: Integer -> String -> IO String` (93), `listOfUpdate` (96), `newListOf` (107), `transpile :: String -> String -> String -> IO String` (110), `pickUpLine` (113) and `askAnyQuestion` (119).
    - The list type `Ilist` has its Functor, Applicative and Monad written out (lines 16-38), and no function uses it.
  - The operations that the handoff attributes to iλ existed next to it, as prompts: a true-or-false check, a sameness check, a filter by meaning, a classifier, an extractor and a rewriter (`gobbletown_prompts/prompts/`). They were never brought into the vocabulary.
  - Two README rows disagree with the code. It types `idefun` and `ilambda` as functions (both are macros), and it says that `idefun` depends on `ieval` and `imacro` (it uses `ilambda`, which uses `ieval/m`).

- **Evidence of implementation or experiment:** **prototype** for the library, with parts **demonstrated**:
  - `idefun` was shown in the tutorial and the slides, and `ilambda` inside an ordinary `-reduce` in the slides (line 403).
  - `ilist` is used in one of the author's own commands, a menu of Linux distributions (`semiosis__pen.el/src/pen-example-config.el:271`). That is use by its author, not production.
  - `ifilter`, `iparse` and `itransform`: **proposed**. `itest`: prototype, with his own note that "these tests do not work very well".
  - In the live questions after the talk a two-argument function failed: "I need to fix the 2-ary argument thing" (`web/emacsconf-talk.txt:254`).
  - **One published example has two different answers.** `(double-number 5)`, over a body that multiplies the number by itself, gives 25 in the post, offered as proof that the model follows the code and not the misleading name (lines 182-207). The slides give "10" for the same body (lines 369-375), which follows the name. [conclusion] The first result was a sample, not a property.
  - The sameness prompt was sampled 30 times for one pair. It answered TRUE 27 times to "Moses" being the same as "Semerkhet, the Egyptian king who ruled during the First Dynasty" (post, lines 81-99). [conclusion] Agreement between samples was reported as confidence, although the answer was very probably wrong.

- **Technological limits of the time:**
  - A model could only continue a text. Every operation therefore had to be disguised as a document to continue: a Lisp session, or a quoted list.
  - Form was held by stop marks and shell filters. The evaluation prompt stops at the first line break and at 200 tokens; the list prompt splits its answer at commas.
  - Nothing could restrict an answer to a given set, so a test and a free answer were the same kind of call.
  - Lisp shaped the vocabulary: `ieval`, `imacro`, `ilambda` and `idefun` are the parts of a Lisp system with an "i" in front, not a list of acts of judgment.

- **Limits that remain today:**
  - Gone: form can be guaranteed by a schema; a choice can be restricted to its options; a decision model returns a probability with its answer.
  - Still true: a well-formed answer can be wrong, whatever the operation is called. Naming an operation does not make it reliable.
  - Still true: when parsing fails, a caller has to be told. `ieval/m` hides the error and returns the raw text (lines 360-362).

- **How it could be realized today:** [hypothesis] Two acts of judgment, with code around them, may be enough:
  - **Pick**: one of a set that is given beforehand (yes or no, one of several, a level on a scale). The result is always a member of the set, and "none fits" is asked separately. Suited to Jev, or to a model with a schema.
  - **Write**: something that was not in any set (a text, a plan, a list of candidates). Nothing is guaranteed except its form, so a check must follow. Suited to a model or an AI agent.
  - **Code** does the rest: apply to each, count, compare numbers, branch, join, look up, repeat, stop.

  The handoff's thirteen candidates, sorted this way:

  | Candidate | Reading |
  |---|---|
  | Deciding | Several picks and a rule in code. The TypeSafe skill advises against asking for the decision itself (`org-brain/.claude/skills/typesafe-ai/SKILL.md:27-37`) |
  | Classifying | Pick, over kinds |
  | Selecting | Pick, over things |
  | Comparing | Code where a value can be read; otherwise a pick from a fixed list of relations (outline 11, section 11.14) |
  | Filtering | One yes-or-no pick for each item, then code keeps or drops |
  | Validating | Code first; then a pick for each criterion; then a rule in code |
  | Extracting | Code finds candidates and a pick chooses one. Failing that, write, and code checks that the words stand in the source |
  | Generating | Write |
  | Transforming | Write with a source, then a check that the meaning was kept (picks) |
  | Decomposing | Write the parts, then check that together they cover the whole (picks) |
  | Generalizing | Write, under the limits of outline 9, section 9.16; a person rules before it binds (9.26) |
  | Specializing | "Instantiate" in outline 9, section 9.14: a pick when the possible values are known, otherwise write |
  | Inferring | Not an operation. It is what a model does in every pick and every write |

  A person can do either act, and so can a model. Who judges is a second question, separate from which act it is. iλ mixes the two questions, because each of its forms fixes the judge as a model.

- **Where we already have it:**
  - **The reasoning operations: explicitly, and richer than iλ.** SS Automation's `.claude/commands/metadata.yaml` declares, for each command, a slot, a mode and a check that ends it. Its modes include extract, divergent, convergent, causal, decompose, define, compare and two kinds of verify (lines 150-361). It sorts commands into those that "cannot be decomposed", chains, and other names for them (lines 61-67). Its thinking tuple has six modes: diverge, converge, decompose, compare, reframe, escape (`docs/guides/thinking-tuple-protocol.md:151-158`). These are instructions to a model, not callable operations with a fixed kind of result.
  - **The test of a starting set: explicitly.** Karant's generativity test: "If every new concept requires a new name, you have a glossary, not an algebra" (`karant/docs/record/bending-semantic-space.md:44-61`), carried into outline 9, section 9.11.
  - **Pick: in part.** Jev's question types are exactly this, and Org Brain does not use Jev in the product. Our graders are models asked for a score on a scale, with a schema (`org-brain/lib/intelligent-unit.mjs:16-50`).
  - **Generalize and instantiate:** outline 9, sections 9.14 and 9.16.
  - **Nowhere:** one list that says, for every operation of ours that asks a model, which act it is and what always holds of its result.

  Compared with outline 9 as a whole:

  | Outline 9 | iλ |
  |---|---|
  | Tests for what may be undefined (9.6) | None: the forms are listed, and no reason is given why these |
  | Operation: a named, fixed way (9.9) | Yes: names with signatures. This is its real strength |
  | Joining must give new words (9.11) | In part: `idefun`, `ilambda` and `itest` do come out of `ieval`, and `ilm` came out of `imacro` later without a new basic act |
  | Law: what always results, or is refused (9.12) | **None.** Nothing is said to hold of any result, and no form can refuse |
  | A general form is the same as its cases under a named test (9.17) | None; the two answers to `double-number` show why it matters |

  Our outline is about making and placing words, and its operations act on words and records. Operations that a model performs are a different domain. Outline 9 says how such a set would have to be tested, but it does not contain one.

- **What it adds that we lack:**
  - An example of operations with a signature that ordinary code can call: `(mapcar (iλ (x) "double it") …)`. Ours are texts that a model follows.
  - The degrees of definition: name only, name and arguments, plus a description, plus code. The same call works with little or much given.
  - A warning of our own making out of it: a set of names without laws does not tell the user what may be relied on.

- **Relations to our concepts:** It gives outline 9 (9.9, 9.11, 9.12) a second domain to be tested on. It simplifies any future decision circuit if two acts are enough, since a circuit then has only a few kinds of node. It connects to the decision gate, which is a pick with abstention. In the eleven concepts, each operation is a Function; the judge is a property of it. The word "operation" already collides with an Avoid line on Command (outline 9, line 451), so this use would add a third meaning; "act of judgment" is available in plain words.

- **Kind of thing it is for us:** knowledge about the historical library; the pair pick and write would be a candidate for a computational primitive, if the experiment supports it.

- **A small controlled experiment that would show its use:**
  - **Hypothesis:** the judging steps we already run can be written as pick, write and code, and two readers will write them the same way.
  - **Run:** Take 40 real steps in which a model judges or produces something, each with its place in our files: criteria from our graders, checks before a gate, commands of SS Automation. Two readers who do not see each other's work rewrite each step using only the three. A second pair does the same with the handoff's thirteen names. No model calls are needed.
  - **Measure:** the share of steps that cannot be expressed; how often the two readers agree on the act; how many steps were joined out of others without a new name.
  - **Counts against it:** more than 4 of 40 steps cannot be expressed; or the thirteen names give equal or better agreement between readers; or readers split mostly on whether a step is a pick or a write, which would mean that the line is not real.
  - The judge is code for the counts; a person settles what "cannot be expressed" means before the run.

- **Assumptions, limits and ways it fails:**
  - The line between pick and write moves: writing candidates and then picking among them turns one into the other. The claim is only that the two results have different guarantees.
  - A pick over the wrong options is always well formed and always wrong. Making the options is itself a write.
  - Joining many picks multiplies errors and hides them; each joined operation needs its own test against known verdicts.
  - A vocabulary can be adopted as decoration: steps get a name and nothing becomes checkable. The guard is the rule of 9.12, that a law enters only if something keeps it.
  - Two acts may be too few to say anything useful to a designer, even if they are enough in principle.

- **Contribution to turning an intent into something executable and checkable:** It could limit what a circuit may be made of. If every step is code, a pick or a write followed by a check, a script can find the steps whose result nothing checks.

- **Related work since 2022:**
  - LOTUS, operators such as filter, join, rank and map by meaning over tables: https://github.com/lotus-data/lotus (not checked)
  - SGLang, a language whose basic calls include `gen` and `select`, close to write and pick: https://github.com/sgl-project/sglang (not checked)
  - Marvin, functions for classify, extract, cast and generate, and a decorator close to `idefun`: https://github.com/PrefectHQ/marvin (not checked)
  - DSPy, a module declared by its inputs and outputs: https://github.com/stanfordnlp/dspy (local copy seen, `stanfordnlp_dspy/dspy/predict/`)
  - JEVDB, filter, join, classify and score by Jev inside SQL. Its catalogue card says "It does not generate text" and puts extraction and summarising out of scope, which is the same line between pick and write: https://github.com/PDAIS/JEVDB (only the card in `extra/AppitStudio_awesome-jev/community/projects/tools/jevdb.md` read)

- **Recommended disposition:** **Investigate through an experiment**, because iλ gives us no set worth taking over (three model calls, no laws, filtering and parsing never built), while the smaller claim it leads to, that two acts and code are enough, can be tested on our own steps without spending.

# Idea 20: hybrid computation

## Ledger

- **Original concept:** [author] Code whose behaviour depends on a language model is "imaginary"; all other code is "ordinary". The two should be told apart, as functional programming tells pure code from impure, and then woven together. He calls the mixture "complex programming", after complex numbers: "real instructions (completely independent of language models) are intermixed with imaginary". "Hybrid computation" is the handoff's name, not his.

- **Generalized meaning:** [conclusion] Let each part of a computation be done by whatever suits it, and keep visible which results rest on a judgment, because everything worked out from them rests on it too.

- **Primary sources read:**
  - `gobbletown_imaginary-programming-thesis/thesis.org:1-906`: "Impure imaginary code is where ordinary code intersects with pure imaginary code" (lines 57-58)
  - `text/posts/imaginary-programming-with-gpt-3.txt:23-368`: "the result of ordinary code is not polluted by a LM" (lines 173-174)
  - `text/posts/imaginary-real-codex-complex.txt:12-154`: "A complex terminal has braided imaginary programming with real programming" (lines 142-143)
  - `text/posts/imaginary-computing.txt:12-101`: "impure imaginary reality … one's experience of another's imagination" (lines 63-65)
  - `text/posts/purity-and-reality.txt:12-160` (6 April 2022, not named in the handoff): "Real means that functions do not rely on the output of a LM, human or external source of entropy" (lines 59-61)
  - `gobbletown_glossaries-gh/imaginary-programming.txt:164-258`: "base operations may be part imaginary and part real" (lines 175-176)
  - `web/emacsconf-talk-slides.txt:1-524` and `web/emacsconf-talk-captions.vtt`: "you can define functions without having a body, and they run an inference instead" (captions, lines 568-574)
  - `web/emacsconf-talk.txt:73-290`: "weaving the real with the imaginary" (lines 80-81); "IP needs a rigid complimentary code" (line 150)
  - `text/posts/pen-human-the-macro-to-run-code-with-a-human-prompter.txt` and `text/posts/human-engine-for-training-pen-el.txt`: "The human engine substitutes a prompting API … with an actual human" (lines 22-23)
  - `semiosis__pen.el/src/pen.el:600-620, 2040-2180`

- **Sources named in the handoff that were missing, empty or different:**
  - **The slides say nothing about pure and impure code.** I searched the slides and the captions for "pure", "impure", "grounded", "tethered" and "ordinary": none occurs. "Complex" occurs only in an example that multiplies complex numbers. They support the idea only by showing `ilambda` inside ordinary Lisp.
  - **The thesis defines the relationship and does not investigate it.** Its section on pure imaginary code says "I demonstate that collaborative pure imaginary programming is useful" (line 616; his spelling) and is followed by two example expressions and no demonstration (lines 618-629). "Find a useful impure imaginary algorithm" is still a TODO (line 603). Beside it, `data-structures.org` is empty and `algorithms.org` is one link.
  - **"Pure" has at least three meanings in his texts, and none is "deterministic".**
    - Thesis: the original models "may not even be known" (lines 613-614).
    - Post of April 2021 and the glossary: the code relies on earlier model output and no longer says which model (post lines 156-160). There a function can be "tethered" and "pure" at once.
    - Post of April 2022: it depends on only one person or AI, and outside effects cannot reach it (lines 47-48).

- **Historical implementation:** [code]
  - *Ordinary code calling a model like a function:* `(mapcar (ilambda/args-task (x) "double it") '(12 4))` (`semiosis__pen.el/src/ilambda.el:309-312`). The ordinary part evaluates the arguments first, so the model sees values (line 236).
  - *Reading the reply back as data:* the later code puts a quote in front of the model's text, so it is read and not run (line 361). The version in the design post evaluates the text directly (post, line 174). In the later code the crossing from inferred to ordinary is a little safer.
  - *Model steps between ordinary steps:* a prompt runs through templates, preprocessors, the model, cuts at stop marks, a postprocessor that may be a shell command **or another prompt**, a validator that may be Lisp or a shell command, and a choice by the user (`pen.el:2040-2175`).
  - *Kept answers:* he says that a repeated call returns the first answer until an update is forced (`web/emacsconf-talk.txt:108`). [conclusion] This makes a call repeatable, not right.
  - *A person in place of the model:* `pen-human` sends the same call to a person (post of 13 January 2022, later than the snapshot).
  - *The mark was not implemented.* Nothing in `ilambda.el` marks a returned value as inferred. After the call it is an ordinary number or text. The distinction lives only in the glossary and in the "i" of the function's name.

- **Evidence of implementation or experiment:**
  - Mixing model calls with ordinary code: **demonstrated** (posts, talk, and a tutorial with `idefun`).
  - The complex terminal: **demonstrated** by the author in a recorded post. It suggests and completes; a person acts.
  - The theory of pure and impure imaginary code: **proposed**. No code uses the words, and no experiment tests them.
  - "The future of imaginary programming is one in which almost all of computing is inferred" (`web/emacsconf-talk.txt:81-82`): **proposed**. In the questions he is more careful: the value is "not in replacing emacs entire … but in combining real and imaginary" (line 160).
  - Results shown at the crossing are weak. The colour returned for "watermelon" is `0x6f3d9c` (slides, line 476), a well-formed code for a purple. The generated function for multiplying complex numbers takes the texts "a", "b" and "c" as its arguments (slides, lines 501-517).

- **Technological limits of the time:** One kind of judge, a model that continues text. No typed answers and no usable measure of how sure it was. Reading the answer back was guesswork with quotes and stop marks. Repeating a call was slow and paid, so keeping the first answer also served as the way to be consistent.

- **Limits that remain today:**
  - No longer true: that the crossing from text to value must be guessed; that the only judge is a general model; that how sure an answer is cannot be had.
  - Still true: the value is only as good as the judgment. Keeping an answer still hides how much the judge varies. Ordinary code still accepts an inferred value without knowing that it is one.
  - Never true in general: "All requests take the same amount of time to run" (post, line 88) and "It runs broken code" (line 94) as a benefit. It also returns plausible answers for code that has no right one.

- **How it could be realized today:** [hypothesis]
  - Code owns the order, the limits and the acceptance. Inside that order each step names its judge: code, Jev, a model, an AI agent or a person, the first that is enough.
  - Every crossing has a declared kind of result and an outcome for "cannot tell". A failed call is an error, never a "no".
  - Every result carries a small mark: who or what gave it, how sure, and whether something independent has checked it. A value that code works out from marked values takes over the weakest mark among them. A check by another judge, or a person's ruling, adds a line to the mark and does not erase it.
  - A step that cannot be undone may refuse a value whose mark says that nobody checked it.

- **Where we already have it:** Explicitly, in rules and in running code.
  - **Mixed steps in one unit:** `org-brain/lib/intelligent-unit.mjs`. "The loop is code, not a prompt" (line 4): a writer, then a check by code, then a second model that scores, then a rule in code, then a person's gate.
  - **When a loop stops:** `decideStop` in `org-brain/lib/loop-policy.mjs` is a pure function with a closed list of reasons, and its policy may be to stop until a person decides.
  - **Naming the judge, enforced:** an experiment that tests a hypothesis must name `code`, `jev`, `model` or `person`, and the command refuses it otherwise (`org-brain/lib/commands/experiments.mjs:30-45`; `experiments/PROTOCOL.md:38-49`; CD-070). [conclusion] This is a small built piece of "the cheapest judge that suffices", beyond what our infrastructure sheet lists as built. It covers experiments only, not the steps of a project.
  - **The principle in words:** Karant, "a NULL UNIT is a deterministic station — never spend an LLM where a script suffices" (`CONTEXT.md:737-738`); outline 12, section 12.5, "Only code can refuse; a model can only advise"; the owner's ruling of 22 December 2026 on the validator (planned).

- **What it adds that we lack:**
  - **That inference is passed on.** For him ordinary code is code whose *result* is "not polluted by a LM", so a sum over guessed numbers is not ordinary, although the adding is exact. We name the judge of a step. We do not follow what is later worked out from its answer: a median of three graders' scores is computed by code (`lib/grade-refine-loop.mjs`) and is still a judgment.
  - A counterweight: his 2022 definition counts a *person's* answer as not "real" either. That fits our axiom that saying something is so does not make it so (outline 9, section 9.4), and it warns against treating a person as the place where uncertainty ends.

- **Relations to our concepts:**
  - It connects 9.4 and 9.20 (a statement is kept with its author) to values inside a computation, where authorship is lost today.
  - It strengthens rules with a grade: a rule held by a check that rests on a judgment is held less strongly than one held by code alone.
  - It is the general form behind the decision gate, whose judge can be exchanged while the choices stay fixed. His `pen-human` shows the same exchange with one call.
  - It overlaps with the missing provenance inside a generated text, which is another idea's subject.

- **Kind of thing it is for us:** an architectural pattern that we already follow, with one principle inside it that we do not: a result inherits the standing of what it was worked out from.

- **A small controlled experiment that would show its use:**
  - **Hypothesis:** when code combines separate narrow judgments, the result agrees with people's recorded decisions more often, and varies less, than when one model gives the whole verdict on the same material.
  - **Run:** Take at least 30 past gate decisions where a person approved or asked for a revision, each with the exact version judged and the recorded reason. First count whether that many exist. Arm A: one model reads the work and gives the verdict. Arm B: checks by code, then one yes-or-no question for each criterion to the same model, then a fixed rule in code. Three repeats each, the same model in both arms, the rule fixed before the run. Our calibration set cannot replace these cases: its web specifications and broken twins were written for the test, and CD-070 does not count such cases.
  - **Measure:** agreement with the person; share of cases where the three repeats differ; cost; and, for each wrong result, whether the record shows which part was wrong.
  - **Counts against it:** arm A agrees as often and varies no more; or in arm B the wrong part can be named in fewer than half of the errors, since that is the benefit claimed for a visible structure.
  - Needs the owner's go-ahead for spending. If Jev is wanted, it comes as a third arm, used as it is.

- **Assumptions, limits and ways it fails:**
  - Exact code around a judgment can make a guess look like a fact, because the output has a clean form. The mark exists to prevent this.
  - If nearly everything ends up marked as judged, the mark says nothing. It has to separate at least: worked out, judged, judged and checked by another, ruled by a person.
  - Splitting a judgment can lose what only the whole shows. The narrow questions may all be right and the verdict wrong.
  - Keeping the first answer hides variation. A kept judgment needs the conditions it was made under.
  - His analogy to pure functions misleads if taken literally: a kept or zero-temperature answer is repeatable and still not something one can reason about from its definition.

- **Contribution to turning an intent into something executable and checkable:** It gives the shape of the whole: an ordinary, inspectable structure with judgments in named places. The mark would let a final check ask which parts of the effect rest on judgments that nobody confirmed.

- **Related work since 2022:**
  - PAL, the model writes the program and an interpreter computes the answer: https://arxiv.org/abs/2211.10435 (not checked)
  - LMQL, a query language mixing prompts, constraints and ordinary code: https://arxiv.org/abs/2212.06094 (not checked)
  - DSPy, programs of ordinary Python and model modules, tuned against a metric: https://arxiv.org/abs/2310.03714 (local copy present, not examined for this idea)
  - CaMeL, a design against prompt injection in which values carry marks of their origin and code decides what may be done with them; the nearest I know to the mark described here: https://arxiv.org/abs/2503.18813 (not checked)
  - JevLang and jevchain, Jev answers typed questions and code owns the branch: https://github.com/TimMikeladze/JevLang and the local copy `extra/aj604_jev-chain/` (READMEs read, claims not tested)

- **Recommended disposition:** **Already covered by what we have**, because our writer-and-verifier unit, stop rule and named judges already do what he demonstrated, and only the inherited mark is new; it belongs with the work on provenance and is not a reason for a new mechanism.

## What I am least sure of

- That pick and write are the right line. It is my hypothesis. It matches the limits that JEVDB and Jev state for themselves, but no source of Mulligan's draws it.
- That `ilambda/task-code` fails when called, and that `ilambda/name-args` cannot be reached. Both come from reading nested Lisp quoting and conditions without running them. That `iequal` is broken is much clearer.
- Whether later versions of `ilambda.el` added filtering or parsing. I had two copies: the Pen.el snapshot of 1 December 2021 and the iλ repository of 20 December 2021. A post of January 2022 already goes beyond both.
- How often his examples worked. The posts show single results, and the recordings themselves were not available to me.
- Whether we have 30 past gate decisions with the exact version and a usable reason. I did not query the database, so the experiment for idea 20 may have to shrink.
- Whether the inherited mark is worth its cost. It is an old idea in computer security, where such marks tend to spread until everything carries them.
- The works marked "not checked" are named from general knowledge, links included.

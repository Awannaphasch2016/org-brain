# Synthesis: what exists, what we have, and the smallest foundation

Written by Zoe on 23 Dec 2026 from twenty-five readers' reports. **Status: Hugo has checked sections 2, 7 and 8 against the code on `main` and corrected them (see "Hugo's check" in section 2). Ivy has traced twelve statements to the readers' reports and said where the conclusions go beyond them; her corrections are applied and listed under "Ivy's check" below. She could not check the reports against the primary sources, which her session does not have.** Research and planning only. Nothing here is a decision, and nothing has been built.

## How to read this

- **What the readers did.** Each read one source from its code or text and cited file and line. None ran any code. Their reports are in `projects/` (the existing projects) and `ledger/` (Mulligan's ideas).
- **What I did.** I read the two DSPy reports in full and the core sections of the others, spot-checked that eight cited papers exist under the numbers given, and checked three statements about Org Brain in our own code.
- **What is mine.** Sections 1, 2, 7 and 11 to 14 are my conclusions. They are marked where they go beyond a reader's finding.
- **Ivy's check (23 Dec 2026).** Ten of twelve statements held against the reports; one was overstated and is corrected (who can wait for a person); one she could not find, and it is now cited (section 10, point 1). Three findings were prompted by my briefs and should be read with that in mind:
  - **The column "What its README overstates" in section 3.** The brief asked every reader for one such mismatch. A full column shows that they looked, not that these projects exaggerate more than others.
  - **The table in section 4.** The brief had every reader judge a project by your eight steps. "Step 7 not covered" partly reflects that the projects were not built for your step 7.
  - **The shape in section 2 and the order "code, then Jev, then a model, then a person".** Both were in the sheet given to every reader, and both come from text you passed on. The readers did not discover them.
  
  Not prompted, and stronger for it: the DAF-JEV recomputation, the canned benchmark, the wins against a random opponent, the callback that cannot refuse a call, and the one-model limit of generated programs.
- **Limits.** The readers ran on a substitute model. Most of the Jev projects are weeks old with one author. "Tested" means a test exists, not that anyone here saw it pass.

## 1. The answer in short

1. **No existing project turns an intent into a circuit of decisions by itself.** In every project read, an AI agent or a person does that step by following written instructions, and nothing measures how well it goes. Two papers that come closest list it as future work.
2. **Everything after that step exists somewhere, at least once:** a checked form for one decision, a checked form for a circuit of decisions, running, pausing for a person, replay, fitting thresholds, rewording questions, rewriting a whole circuit.
3. **DSPy is a good optimizer and a poor representation.** It has a Jev client of its own, marked experimental. A DSPy program is not data that can be inspected, cannot ask a person, cannot answer "cannot tell", and lives in Python while our platform is Node.
4. **The step no project read has is the check against the intent.** None derives the test of success from the intent and then has it judged independently. In the wider field such checks exist only where the result is formal, such as access-control policy; for a circuit that mixes code and judgments none was found. Our acceptance rule, known verdicts and experiment protocol already do part of this.
5. **My recommendation: do not build a compiler. Extend the obligations and judgments we already have.** Section 2 explains why, and how Hugo's check changed what I first wrote.

## 2. One form under all of it

**Whose idea this is.** The shape below is the building block from the text you passed on, and every reader was given it. What is mine is the claim about where it already lives in our code, which Hugo then corrected.

The following are the same shape:

| Where | What it is called |
|---|---|
| Org Brain | a gate at the end of a step, decided approve, reject or revise by a person or a delegate agent |
| Org Brain | a grader's verdict against a rubric, valid only while the grader is calibrated |
| Karant | a decision gate, which "the agent must not be able to answer" for itself |
| Jev | a typed question: yes or no, a choice, a score |
| jevc | a `Program`: evidence questions and a verdict rule in code |
| Jev Decision Graph, jevy | a node with a fallback |
| DSPy | a `Predict` whose output is a `Choice` or `Noul` |

The shape: **a question with a closed set of answers, put to a judge over a stated state, with a place to go when the judge cannot tell, recorded with who judged and on which version.**

**Hugo's check (23 Dec 2026): my first version of this section was wrong about where the shape lives in our code.** I wrote that a decision circuit is a workflow definition at a finer grain and that `lib/gate-*.mjs` is the thing to extend. I had read file headers, not the code. What the code says:

- **A workflow definition is not a circuit.** It is a constant in a module: a key, a title and an ordered list of phases. The next phase is the next item in the list (`lib/workflows.mjs:157-164`). No branch, no route for "cannot tell", no route for failure.
- **The gate in `lib/gate-*.mjs` is a decision on a pull request shown as a card.** It requires a pull request, a commit and a signed decision by a person on Slack or the web, and an approval merges the commit (`lib/platform-schema.mjs:403-418`; `lib/gate-decision.mjs:165-185`). A judge that is code, Jev or a model has no valid place in it. It is the most security-sensitive code we have and should not be made generic.
- **`execution.mechanism` says how a step's team runs.** It is not a slot for a judge.

**Where the shape does live, at the fine grain:**

| What we have | Where | What it already gives |
|---|---|---|
| Obligations | `lib/platform-schema.mjs:1089-1181` | A kind (check, answer, decision, confirmation, evidence); who may discharge it, of four kinds (person, delegate agent, platform, phase agent); a due point; whether it blocks the step's gate; state changed only by appended events; **the database refuses a discharge by the one who made the claim** |
| The judgment values | `lib/vocabulary.mjs:75` | pass, fail, not addressed, input missing, input pending, **cannot judge**, defined as "a non-claimant's verdict on evidence" |
| The grade-and-revise loop | `lib/grade-refine-loop.mjs`, `lib/loop-policy.mjs` | Judges return a closed verdict with scores; code takes the medians and decides; "cannot judge" has its own stop reason |
| Calibration verdicts | `lib/platform-schema.mjs:1732-1750` | Who judged, of which kind, with which model and on which fingerprint |
| Step questions | | The wait for a person |
| Spend reservation | | Every model call is metered and can be refused |

**So the unifying statement is: a small gate is an obligation with a judgment.** Your acceptance rule, that the one who does the work does not accept it, is already held by the database at this grain.

**What is still missing for the four properties:**

- **A judge slot for Jev and for a language model.** There is no such kind of discharger today.
- **Small size.** Obligations are created for a few things, not for each narrow question.
- **A route for "cannot tell".** The value exists; a route per gate does not.
- **The record.** No probability is stored anywhere (graders give scores from 0 to 10), an obligation has a subject but no question text, and nothing ties a verdict to what happened later.
- **A form for a circuit of gates, as data.** None exists.
- **Something that walks a circuit of small gates.** What runs today is a fixed list of phases, each a whole session ending in a pull request.

Two of your rulings bear on the order of any work: no database change in the vocabulary stage, and a new table is built with its first reader.

## 3. Each project in three lines

| Project | What it does well | Usable today | What its README overstates |
|---|---|---|---|
| **jevc** | A checked form for one decision: narrow evidence questions for Jev, the verdict computed by ordered rules in code, a mandatory list of what could not be expressed, quotations checked against the source | Narrowly: an npm package, Apache-2.0, one maintainer. TypeScript, so it fits our code | "Three typed questions. Measured": the shipped example is not the program that was measured. The plain-language step is done by the user's own AI agent |
| **prompt2jev** | A written method for splitting a prompt into six destinations (choice, yes or no, score, code, keep for a language model, drop), a decision contract, and a checker of shape and wording | As a skill plus one Python file, MIT | A wording check is said to enforce more than it does. It covers one request, not a circuit |
| **DSPy** | Declaring typed operations; one question answerable by Jev or a language model; tuning prompts and thresholds against a metric | Yes: version 3.5.1, MIT, Python only. Its Jev types are marked experimental | The docs say optimizers tune only instructions, examples and weights; two also change code and thresholds |
| **Jev Decision Graph** | Four ideas: no node without a fallback, dependencies declared by name, the model answers and code routes, tests that check the path taken | Only as a readable example: 409 lines, no licence | "Replay decisions, compare model versions": no replay exists. Its benchmark uses canned answers |
| **DAF-JEV** | Sound arithmetic for networks of beliefs; choosing the next question by current uncertainty | Yes as a Python 3.14 library, MIT | "Calibration" compares Jev with itself. Its one real run reports 0.434 where the textbook tables in its own tests give 0.110 (the reader's recomputation; the README does not mention the gap) |
| **TypeWright** | The discipline: four separate files of labelled cases (train, validate, calibrate, test), a review flag when evidence is thin, a frozen file that runs without DSPy | From source only. Its live path needs DSPy 3.4.0 exactly; DSPy has since removed the class it builds on | "Alignment with DSPy is done" holds for one old version |
| **The Intent Compiler** | A checkable plan between the sentence and the action; a closed list turns inventing into choosing | No: an article with no code and no results | Its "reliability bound" is a definition of average error, not a bound |
| **JevHarness** (found in the lists) | The whole circuit as one text a model can rewrite; the validator shown to the writer; an outage never counted as a bad circuit | Partly: no licence, some nodes run on macOS only | Its diagram shows a model writing the first circuit; no code does that. Five of six newly won games were against a random opponent |
| **jevy** (found in the lists) | A small checked language for one circuit: doubt and failure as visible routes, a worst-case cost before the first call, a stopped circuit stored as a small record | Yes from Node 22: npm, MIT, no dependencies. First released 6 Dec 2026 | "Uncertain or failed calls always route to an explicit fallback": a failed request can stop the run |
| **Sapho** (found in the lists) | An acceptance test tied to exact fingerprints; a result must beat the best constant guess; a model may not mark its own work | As a Rust tool built from source, AGPL | "Measured once on held-out cases": nothing limits it to once |
| **DecisionOps, trimset** (found in the lists) | Fitting a threshold to a stated error rate, or refusing when the cases are too few | Yes offline. DecisionOps is Apache-2.0 | Not examined for overstatement |

## 4. Your eight steps against what exists

| Step | Who covers it | How well |
|---|---|---|
| 1. An intent in plain language | prompt2jev, jevc, JevHarness accept one | Accepted as text. None keeps it as a checked record. One paper (AutoCedar) completes and freezes it first, in one narrow domain |
| 2. Find the questions, decisions, relations, limits and outcomes | jevc's five rules; prompt2jev's split table | Written methods only, carried out by an AI agent, **never measured** |
| 3. A form in between | jevc (one decision); jevy and Sapho (a circuit); TypeWright (Jev only); JevHarness | Good forms exist. None holds the intent, the reasons or what was left out, except jevc's list of the remainder |
| 4. Turn the form into something that runs | jevc (six targets), JevHarness, jevy | Covered |
| 5. Each operation by Jev, code, a model or a person | DSPy swaps Jev and a model by hand; prompt2jev has a rubric | **Nobody chooses among all four from evidence.** Only jevy can wait for a person's answer; Jev Decision Graph and DAF-JEV can only end by handing a case to one |
| 6. Run it | all of them | Covered. Only jevy can stop and continue days later |
| 7. Judge the result against the intent, independently | none | **Not covered in any project read.** Sapho and our own protocol have the discipline; nobody derives the test from the intent |
| 8. Improve the decisions and how they are joined | DSPy, DecisionOps, TypeWright, JevHarness | Covered for wording and thresholds. For the joining, one project with thin evidence |

## 5. DSPy at the six levels you named

| Level | Verdict | Why |
|---|---|---|
| The language for semantic operations | **Yes, and good** | A signature is a name, typed inputs and outputs, and an instruction. This is Mulligan's imaginary function done properly |
| The mechanism that turns reasoning into circuits | **Not offered** | Its "compile" takes a program someone wrote and tunes it. In your steps it is step 8 |
| The representation of a circuit | **No** | Order, branches and thresholds exist only as Python source. The saved file holds settings, not structure, and matches fields by position |
| The runtime | **Partly** | Runs in one process's memory. No waiting for a person, no "cannot tell", no durable record, and a callback cannot refuse a call, so our spending check could not stop one |
| Optimization and calibration | **Yes for wording, partly for thresholds** | Its threshold fitter maximizes a score. It does not measure calibration, has no middle band and returns a result even when validation got worse. Nothing checks a judge against known verdicts; ours does |
| Improving the compiler itself | **Possible on paper, costly** | A light run with 100 test intents means about 780 scorings; if each runs the produced program on 20 cases, about 15,600 program runs. It also needs acceptance cases for every intent, made by someone other than the compiler |

## 6. A compiler in DSPy that produces DSPy programs

**It exists in a narrow form, and I advise against building on it.**

- **What exists.** `dspy.Flex` holds a program as source text, runs it in a sandbox, and an optimizer asks a model for a better complete source. That is a DSPy program writing a DSPy program.
- **Why it does not carry your idea:**
  - It starts from a typed signature and examples, not from an intent.
  - The generated program may use only one model, so it cannot send some steps to Jev and others to a language model.
  - The model that writes it is not told that Jev or decision types exist.
  - Its inner steps are hidden from the threshold fitter.
  - The result is generated Python, which is the hardest thing to check against an intent.
- **What I would keep from it.** The two levels you describe are right: spend more once to find a circuit, then run it cheaply many times. The boundary between them should be a form that is data, not source code.

## 7. The architectures compared (my conclusion)

- **A. All in DSPy.**
- **B. DSPy writes and tunes; a form of our own in between.**
- **C. Join the existing projects.**
- **D. A small foundation of our own, borrowing ideas.**
- **E. Extend the obligations and judgments we already have** (section 2). E is D with one more claim: that the records, the rule on who may decide, calibration and spending control are already built in Org Brain. Hugo's check: E is cheaper than D, by less than I first wrote.

| Measure | A | B | C | D | E |
|---|---|---|---|---|---|
| Custom infrastructure | least code, most gaps | a form, a checker, a bridge to Python | glue between six code bases | a form, a checker, a runner | a form, a checker and a small runner; records, authority, calibration and spending control exist |
| Complexity | hidden in Python source | two languages | highest | moderate | lowest |
| Works across domains | yes | yes | no, each project is narrow | yes | yes |
| Fit with what we have | poor: Python, no person, no record | fair | poor | good | best |
| Expressiveness | highest | high | uneven | enough | enough |
| Joining decisions | free Python, not checkable | checkable | two rival forms | checkable | checkable |
| Seeing what happened | in memory only | ours | uneven | ours | ours, already append-only |
| Testing and checking | weak: branches are not data | strong | uneven | strong | strong |
| Calibration and tuning | built in for wording | built in, offline | scattered | borrowed, small | borrowed, small; known verdicts exist |
| Cost and delay | a Python service per decision | none at run time | several runtimes | low | low |
| Upkeep | breaks between versions | one offline tool to pin | many young projects | ours | ours |
| Room to grow | bound to DSPy | open | brittle | open | open |
| Dependence on a vendor or framework | high | low at run time | high | low | low |
| Swapping one judge for another | Jev or a model only | any | uneven | any | any |

**I recommend E, with B's offline tuning as an option for later.** A fails on representation and on the person. C fails on age and licences: of the projects read, at least two have no licence and one is AGPL, and several are under a month old. The ideas are safer to rely on than the packages.

## 8. Reuse or build, part by part

| Part | What to do | From where |
|---|---|---|
| Asking Jev a typed question | **Reuse** | Jev's own JavaScript client. jevc's request and response validators are a candidate |
| The gate: question, closed answers, state, fallback | **Use what we have, and extend it** | Obligations and judgments, not `lib/gate-*.mjs` (Hugo). Borrow from jevc: ask for evidence, compute the verdict in code, list what could not be expressed |
| A form for a circuit of gates | **Borrow the idea; build small** | jevy's routes for doubt, failure and waiting. Held as data, with the judge named as a slot |
| A checker of that form | **Borrow the list of checks; try jevy's package** | Missing fallbacks, loops, worst-case cost, unknown names. jevc's wording checks |
| Running a circuit, waiting for a person | **Build small; use what we have around it** | Waiting, stop reasons and records exist at the grain of a step. Nothing walks a circuit of small gates (Hugo): that needs a small runner, or runs as code inside one step |
| Writing the first circuit from an intent | **Borrow the method** | jevc's translation request and prompt2jev's split table, carried out by an AI agent in our harness and corrected by the checker. No framework |
| Choosing the judge for each gate | **Build: missing everywhere** | Start by rule, by hand and on record: code first, then Jev, then a model, then a person |
| The record of each decision | **Extend what we have** | Add the exact question, the version, the probability, the action and the later outcome. This cannot be added afterwards. Hugo agrees |
| Fitting a threshold | **Reuse offline, later** | DecisionOps, or under 100 lines of our own. Only once recorded cases exist |
| Rewording questions automatically | **Avoid for now** | Needs hundreds of labelled cases |
| Rewriting a whole circuit automatically | **Avoid for now** | One project, thin evidence |
| Networks of beliefs | **Avoid; borrow one rule** | Record where a probability came from apart from what it means |
| Judging the result against the intent | **Build: missing everywhere** | On our known verdicts and experiment protocol, which today cover graders only (Hugo). Borrow Sapho's binding to fingerprints and its rule that a result must beat the best constant guess |
| A new language, an optimizer, a calibration library | **Avoid entirely** | |

## 9. Mulligan's ideas, judged by what they would change for us

**Overall.** His work of 2021 named several things early. Its evidence is thin, and most of the reasons your handoff gives for each idea are your own extensions, which the readers marked one by one. What his prototypes reached for is now done properly by typed outputs and by DSPy's signatures. I would keep his work as history that explains the direction, not as a foundation.

| No. | Idea | Reader's disposition | Evidence in his work |
|---|---|---|---|
| 1 | Functions defined by a description | Incorporate into how a step names its mechanism | Prototype. His own sources give two different answers for the same call |
| 2 | Types decided by a judgment | Investigate | About 17 lines in one post; no result |
| 3 | Code generated from a description | Investigate | The only output found is broken code |
| 4 | A vocabulary of semantic operations | Investigate | Filtering, parsing and comparison have no working code |
| 5 | Equivalence by judgment | Already covered (sameness) | Showed the model agreeing with itself, not being right |
| 6 | Examples tied to chosen arguments | Incorporate into the calibration set | A one-minute post; reduced code found in the latest version |
| 7 | Inferring a program from a wanted output | Investigate | One case; the "exact replica" claim does not follow from the code shown |
| 8 | Examples as specification | Incorporate into dictionary entries and calibration | The repository named for it holds an unrelated interpreter |
| 9 | A program reasoning about itself | Investigate | One truncated test he calls not accurate enough |
| 10 | A model standing in for an interpreter | Incorporate into scenario tests, after an experiment | His linter caught the error in 7 of 20 tries |
| 11 | Provenance inside generated text | Incorporate: our documents already carry source lines and a hash | Selective re-evaluation is a stated goal only |
| 12 | A person behind the same interface | Already covered | In personal use; says nothing on permission |
| 13 | Parsers and actions | Already covered | The safety boundary is your extension |
| 14 | A templating language | Retain as knowledge | Prototype |
| 15 | Creation pipelines | Already covered | A loader stub only |
| 16 | Glossary definitions in place | Investigate | Nothing feeds a definition into a later prompt |
| 17 | Finding a capability from a description | Investigate | The model invents names; a person picks |
| 18 | Reusing earlier results | Incorporate into fingerprints and verdict records | One pair of calls |
| 19 | Swapping the mechanism behind an operation | Investigate | Only switching between model providers was shown |
| 20 | Code and inference in one program | Already covered | Defined, not shown |

**My cut of the eight "investigate" items.** Readers reach for an experiment by default. Judged by what would change our work, three earn one:

- **19, swapping the judge while keeping the meaning.** It is the whole of "cheaper over time".
- **2, a dictionary word as a yes-or-no test.** It is the bridge between the vocabulary and the gates.
- **16, fetching a definition when a word comes up.** It tests directly whether the vocabulary helps an AI agent.

Items 3 and 7 fold into the experiment on writing a first circuit. Item 9 folds into tuning. I would drop 4 and 17 as separate studies: his operation vocabulary gives us nothing our gate and plain code do not, and discovery needs a set of gates to search first.

**The sixteen further topics:** four are superseded by today's technology, six are already covered, two are kept as knowledge, one goes into the calibration set, and three could be tried (alternative reasoning paths, symbols read in context, discovery, which is item 17 again).

**The archive sweep found seventeen more ideas.** Three matter:
- Each missing input names the judgment that supplies it, with a person last. This is the smallest rule for joining gates in his archive.
- Break a passage into parts joined by a closed list of relations such as condition, cause and exception. This addresses the step from intent to circuit.
- A translated intent can pick up limits nobody stated. So check what was added, not only what is missing.

**One conflict that needs your ruling.** Your handoff proposes calibrating on examples a tool generates. Our decisions of record require grounded cases and verdicts confirmed by an authorized person. My view: keep our rule. Generated examples may be used to probe, never as known verdicts. **The owner ruled this way on 23 Dec 2026.**

## 10. What the field has already learned

From the wider-field reader, each with its source in `ledger/related-work.md`. I checked that the papers exist; I did not read them.

1. **Put everything code can settle into code first.** In one study code checks alone reached 68%, decision-model questions alone 57%, both 72%, neither 50%. In another (DeciderGraph, `ledger/related-work.md:156`), every edge condition in two hand-built graphs turned out to have a code rule.
2. **A checker cannot repair an intent nobody stated.** Complete it, have it approved in small pieces, then freeze it before generating anything.
3. **Write the first circuit from a real run, not from the description alone.** Flows made without evidence of a run were brittle.
4. **Always include the plain baseline.** For 37% to 63% of 35 techniques from one 2026 conference, a newer model with a single prompt did better.
5. **A decision that helps in one workflow can hurt in another.** Test the whole, with a control.
6. **Replace a judge only through a gate that can say no.** Agreement with the old judge is not correctness.
7. **Passing an unsure case to a bigger model is not automatically better.** Only a narrow band around the middle never did harm.
8. **Name what a decision is judged against, then calibrate against that.** About 200 labels per question were enough in one study; a few dozen could do harm on rare cases.

## 11. Small experiments (proposals only; none uses Jev until you say so)

| No. | What it would settle | What to run | What would count against it |
|---|---|---|---|
| 1 | Does the vocabulary help at all? | The same tasks by the same AI agent with the dictionary entries and without, scored by a judge named beforehand | No gain in accuracy, or a gain smaller than the added reading |
| 2 | How much of a real workflow can code decide? | List every judgment in one existing step, and mark which a rule could settle | Few can, which would raise the worth of Jev and lower that of plain code |
| 3 | Can an AI agent write a first circuit that holds up? | From the record of one real run, write the gates by the borrowed method; compare with a circuit written by hand; count limits it added and missed | It adds limits nobody stated, or misses more than the hand-written one |
| 4 | Is the circuit better than one prompt? | The same cases through the circuit and through a single prompt to a strong model | The single prompt is as good |
| 5 | Is "the same form at two grains" true in our code? **Done, 23 Dec 2026.** | Hugo read the gate code, the workflow definition, obligations, judgments and the loop policy | Result: false for the gate code and the workflow definition, where the change would be large. True for obligations and judgments, where it is small. Option E stands with its base changed |

| 6 | Does a judge decide better when the text it is given stands on its own? (Proposed by the owner, 23 Dec 2026.) | The same cases with confirmed verdicts, given to the same judge as first written and after being rewritten to stand on their own. A language model as judge first; Jev when it enters | No gain, or a gain that comes only from the text being longer. Jev's own guidance warns that irrelevant detail lowers accuracy, so clearer must be kept apart from longer |

Experiments on swapping a judge and on fitting thresholds need recorded Jev answers, so they come later. Every experiment here is to answer the six setup questions about its classes of case before any run (journal entry of 23 Dec 2026).

## 12. The smallest foundation I would establish

1. **One definition of a small gate, as an obligation with a judgment.** Its parts: question, closed answers, state, judge slot, the route for "cannot tell", the route for failure. The approval of a step by a person stays as it is.
2. **One record per decision**, extended as in section 8.
3. **One form for a circuit of gates, as data**, and one checker for it.
4. **One written method for writing a first circuit**, borrowed from jevc and prompt2jev, used by an AI agent and corrected by the checker. The result is an artifact like any other: an independent judge accepts it, and its writer does not.
5. **One acceptance test per intent**, written by someone other than the writer of the circuit, fixed before the circuit is written.

That is five things, plus a small runner for a circuit (section 8). A language, an optimizer and a calibration library are not among them.

## 13. Where I disagree with proposals of yours and with earlier work of mine

- **"Compiler" is the wrong word for the step that matters.** Karant's glossary already warns against "semantic compiler" because it "promises soundness over natural language that nothing can provide". DSPy uses "compile" for tuning. jevc itself separates the two honestly: an AI agent "lifts" plain language into the form, and only the checked steps after that are compiling. I would say "writing a circuit" for the first and keep "compile" for steps a checker can refuse. (I first wrote "flow" for the thing itself. Our glossary lists "flow" written alone as a word to avoid, because it is taken for a user journey, so I use your word, circuit.)
- **DSPy as the foundation.** See sections 5 to 7.
- **Mulligan as a foundation.** See section 9.
- **Networks of beliefs as the next step for circuits.** The one project that does it feeds unvalidated numbers into exact arithmetic and reports 0.434 where the textbook tables give 0.110.
- **My own first version of section 2 was wrong** about where the gate lives in our code. Hugo corrected it.
- **My own summary sheet was wrong** to say we keep no provenance inside generated text.
- **My own interim note was wrong** to say JevHarness has a model write the first circuit.
- **My acceptance criteria for the books counted coverage.** Experiment 1 is the correction.

## 14. Open questions and decisions

**All eight were answered by the owner on 23 Dec 2026, each as recommended:** 1 yes, as the working basis; 2 "write a circuit"; 3 Python offline only; 4 reword by hand until evidence asks for more; 5 probes only; 6 a grader's verdict on one phase document; 7 a test of use replaces the coverage criteria; 8 Jev after the experiments that need none. His note on 8 is `OWNER-NOTE-idea-integration-circuit.md`.

1. Do you accept "a small gate is an obligation with a judgment" as the unifying statement? (Hugo's correction of my first wording.)
2. Which word for the plain-language step?
3. May a Python tool run offline beside our Node code (for fitting thresholds, and later for tuning)?
4. Is automatic rewording of a question within "use Jev as it is"?
5. Generated examples: probes only, as I propose? **Ruled by the owner on 23 Dec 2026: yes, our rule stands.**
6. Which real step is the first to be written out as small gates?
7. Does a test of use replace the coverage criteria for the vocabulary?
8. When, if at all, does Jev enter an experiment?

## 15. The files

- `projects/`: jevc, prompt2jev, dspy-model, dspy-optimize, jev-decision-graph, daf-jev, typewright, intent-compiler, jevharness, jevy, sapho, single-decisions, discovery.
- `ledger/`: ideas-01-03 through ideas-15-16, topics-A, topics-B, topics-C, missing-code, archive-sweep, related-work.
- `HANDOFF.md`, `HANDOFF-2.md`: your two requests, word for word.

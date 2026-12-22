# Source pack: 2 Knowing

402 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-01-karant

- Four grades of evidence, model self-assessment last | "Observable reality > deterministic verifier > model judgment > model self-assessment." | sk/palad/SKILL.md:97 [ok]
- A check that reads the author's own source cannot see the result | "A check that reads source can only confirm what the author wrote. It cannot see what a person meets." | agents/builder.md:18 [ok]
- Three verdicts; "cannot verify" names the probe that would settle it | "Never a fourth state. \"Looks right\" is not a verdict." | agents/verifier.md:27 [ok]
- A running process older than its file voids every claim about behaviour | "If the running process is older than the file, every behavioural claim is void" | agents/verifier.md:35 [ok]
- A probe that changes what it measures says so; nothing is edited while measured | "Never restart or edit a thing while it is being measured." | agents/builder.md:42 [ok]
- A summary of a conversation is a lossy second-hand source | "Every move except **Continue** turns a **primary source** into a **secondary source**" | sk/ask-matt/PHASE-BOUNDARIES.md:44 [ok]
- Each step gives the reader a check that does not pass through the agent | "The fifth column is the only one that is not the agent's word" | sk/before-after/SKILL.md:122 [ok]
- Review axes are reported apart and never ranked into one winner | "Reporting them separately stops one axis from masking the other." | sk/code-review/SKILL.md:89 [ok]
- A watcher reads from a recorded baseline, as a resumable window | "The baseline is a RESUMABLE WINDOW, not a skip-or-read switch." | sk/harness-tips/SKILL.md:34 [ok]
- A person's understanding is tested by consequences, with each wrong option a named misreading | "Every distractor is a **diagnosis**" | sk/quizz/SKILL.md:34 [ok]
- The comparison used as proof must be as strong as affordable; counts hide reordering | "Count, exit code and pass/fail set are all invariant under a reordering; bytes are not." | sk/refactor/SKILL.md:45 [ok]
- A subject is walked through its scenarios; where it has no answer of its own is the finding | "A covered verdict without named carriers is a mood, not a verdict." | sk/scenario-test/SKILL.md:46 [ok]
- A subject passes a boundary probe by saying it does not cover the case | "The probe passes when the subject *says so* rather than improvising an answer" | sk/scenario-test/SKILL.md:39 [ok]
- A test whose expected value is computed the way the code computes it can never disagree | "Expected values must come from an independent source of truth" | sk/tdd/SKILL.md:31 [ok]

## From T1-02-karant

- Surface features of a text prove neither a fault nor who wrote it | "Punctuation, vocabulary, cadence, and structure alone prove neither a defect nor authorship." | U/core-contract.md:17 [ok]
- Confidence in a judgment is not permission to act | "Choice/Score confidence summarizes distribution concentration, not overall workflow correctness or permission to act." | S/typesafe-ai/SKILL.md:133 [ok]
- A typed answer guarantees form, not truth; always offer a "none fits" answer | "Typed output guarantees the interface, not truth." | S/typesafe-ai/SKILL.md:142 [ok]
- On failure, four sources are told apart | "Separate missing evidence, model errors, code errors, and service failures." | S/typesafe-ai/SKILL.md:147 [ok]
- A past fault has three zones: what seeded it, what hid it, what exposed it; the hiding tells most about the system | "Latency is usually the richest and the most ignored: it describes the system, not the fault." | S/why/SKILL.md:21 [ok]
- Hindsight is excluded from causes | "A cause that required knowing the future is not a cause; it is a wish." | S/why/SKILL.md:45 [ok]
- A cause is separated from a coincidence by a written counterfactual; all surviving conditions are kept, not one elected | "Keep the plural: name every condition that survives, rather than electing one." | S/why/SKILL.md:52 [ok]
- Each link of a causal story cites evidence or is marked as inference | "a chain is a narrative, and a narrative persuades whether or not it is true" | S/why/SKILL.md:38 [ok]
- Explaining a fault is kept apart from deciding the remedy | "an analysis that carries its own remedy bends toward the remedy, and the bend is invisible from inside" | S/why/SKILL.md:82 [ok]
- Fault analysis sees only faults that surfaced; the dormant ones are more numerous and every report says so | "By construction there is no evidence about the ones still dormant, and they are the larger population." | S/why/SKILL.md:85 [ok]
- A gap is either judged (someone noticed) or derived (structure showed it); the kind says who can find more | "The split is not decoration: it says who can find more of that kind." | WG/sequence.md:33 [ok]

## From T1-03-karant

- The check on whether the sources can answer runs before the search, not after | "A system that searches first and checks second will always find a reason to answer." | CLAUDE.md:453 [ok]
- When another machine ran the test, the report names the machine, commit and time and never speaks as if the reporter ran it | "A RUNNER DOES NOT CHANGE THIS RULE. It changes who the sentence is about." | CLAUDE.md:497 [ok]
- A check done by reading can find a defect and can never certify soundness | "It can say "this is wrong"; it can NEVER say "this builds"." | CLAUDE.md:197 [ok]
- Each check states in words what it cannot establish | "What it CANNOT establish: that a link reaches a mailbox." | CLAUDE.md:655 [ok]
- The index of what is known is generated, and each entry is the file's own opening words | "Each purpose below is the file's own first heading and lead sentence, never a summary written here." | CLAUDE.md:1260 [ok]
- An observation names what it could see and what it could not | "a checked-empty inbox is "checked, nothing new", never "nothing happened". Name the granularity" | docs/agents/cadences/funnel-sweep.md:30 [ok]
- Material taken from elsewhere records the exact version taken, or later differences cannot be read | "Without a recorded base commit the direction is unrecoverable" | docs/agents/skills-manifest.md:36 [ok]
- An experiment has a fixed form and refuses to run when the form is incomplete | "An incomplete declaration must refuse to run, not run vaguely." | docs/experiments/TEMPLATE.md:6 [ok]
- Three controls: break it on purpose, reach the fact a second way, move the boundary | "Re-cut (M): move the loop boundary; the conclusion must survive." | docs/experiments/TEMPLATE.md:44 [ok]
- What the experiment proved and what the run happened to find are reported in separate sentences | "what the EXPERIMENT proved (its objective, via its controls) and what the RUN happened to find" | docs/experiments/TEMPLATE.md:49 [ok]
- The instrument is part of the proof and is committed; the judge is a command or a named person | "Looks right to the runner" is not an oracle." | docs/experiments/TEMPLATE.md:39 [ok]
- An inferred relation is shown as an inference | "a relation the graph does not store is rendered as a visible inference, never as fact" | docs/plan.md:147 [ok]

## From T1-04-karant

- A quiet test period cannot show the alarm would have sounded; a deliberate kill is owed before "pass" | "the alarm-would-fire canary the clean soak cannot prove" | capability-trials.jsonl:8 [ok]
- A search result may be relied on only if it does not depend on where the search began; test by starting elsewhere | "shuffle the entry point of a screen with a known verdict; the candidate SET must be unchanged, or the screen is order-dependent and its binding is not sound" | capability-trials.jsonl:10 [ok]
- Whether a search is complete is tested by predicting beforehand that a new start finds nothing | "run a fourth entry point and predict in advance that it finds nothing new; if it finds something new again, the sampling is nowhere near saturated" | capability-trials.jsonl:10 [ok]
- A trial has a positive check, a negative control and a sameness check, all written before the output is read, and is not graded until all three ran | "the read cannot succeed by accident" ... "Not graded until all three run." | capability-trials.jsonl:21 [ok]
- A trial can be invalid or blocked without result; these are not pass and not fail | "Its first refuse-canary was INVALID (probe quoting, not sandbox behavior) and must be re-run before any isolation claim." | conclusions.jsonl:7 (also "BLOCKED-INCONCLUSIVE", capability-trials.jsonl:24) [ok]
- Getting the same answer several times shows steadiness, not truth | "agreement across trials measures stability, never truth — a deliberately inert instrument passed 3/3" | conclusions.jsonl:3 [ok]
- A second-hand source is tested by checking its claims against the first-hand one, and the test's own miss is recorded | "Manipulation check vs the secondary article: 4/5 claims CONFIRMED in the primary ... the string check false-negatived" | capability-trials.jsonl:14 [ok]
- Two changes can each be right alone and wrong together with no visible conflict, so the joined result owes its own check | "an empty clash list is not "these compose"" ... "run the criteria on the MERGED state" | concurrency-vocabulary-2026-0902.md:404, :407 [ok]
- Two approvals from the same model are one view used twice; the two parties must differ in kind or in declared viewpoint | "Two same-model agents are NOT two eyes; they are one lens invoked twice" | coordination-patterns-2026-0901.md:150 [ok]
- A review states the weak link in its own evidence | "corroborated across three references, not quoted from the paper directly — worth a human confirming the exact wording before it is leaned on hard" | coordination-patterns-literature-audit-2026-0903.md:89 [ok]
- Some things join without any conflict mark and break anyway; after joining, one rule from each side is broken on purpose | "git unions text, not intent. After merge, one rule from EACH side is broken on purpose and watched go red" | deltas/chain-merge/d1-runtime.md:63 [ok]
- A failure belongs to the stage that owns its cause, and is recorded there instead of tried again blindly | "A suite that fails on a missing table is a Δ4 finding, not a Δ1 failure — recorded as such, not retried blind." | deltas/chain-merge/d1-runtime.md:39 [ok]

## From T1-05-karant

- Checks fall into three classes: live observation, pattern over source text, pure logic on imported functions | "The 115 split three ways, not two" | DESK:257 [ok]
- A check that reads the source confirms only what the author wrote | "a check that reads the source can only confirm what the author wrote, never what the user gets" | DESK:9 [ok]
- A verifier's verdicts are confirmed, false or unverifiable; unverifiable is reported, never rounded | "CONFIRMED 6 · FALSE 1 · UNVERIFIABLE 2" | DESK:37 [ok]
- Before a probe's positive result is believed, the probe is tested on a case that should be negative | "The instrument was calibrated before this was believed" | DESK:77 [ok]
- Two sound observations that disagree mean the fact changed between them | "The two observations are both sound and they disagree, which means the fact changed between them." | DESK:87 [ok]
- A probe that would change the state it measures is not run | "is one that would change the state it is measuring, so it was not run" | DESK:126 [ok]
- A probe that cannot tell two causes apart is not run | "a probe that cannot discriminate would have produced a confident wrong answer rather than no answer" | DESK:178 [ok]
- A verifier discloses the side effects of its own probes and accounts for everything it sent | "**Side effect I caused, disclosed:**" | DESK:131 [ok]
- Means and opportunity are written as a correlation, not a finding | "That is means and opportunity, not evidence, and it is written here as a correlation rather than a finding." | DESK:100 [ok]
- A count states the definition it depends on, and what the counter was not cleared to see | "with the qualification that it depends on a definition" | DESK:297 [ok]
- A verification report ends by naming the most load-bearing claim still unverified and what would close it | "the claim closest to the user's hand and the furthest from any evidence" | DESK:311 [ok]
- If the subject changed during verification, that is said first and every observation is time-stamped | "A moving target, and it must be said first." | DESK:15 [ok]
- A store can return your data unchanged while the engine that acts on it has dropped it | "The worst kind of wrong: undetectable by read-back." | DIFF:56 [ok]
- Comparing two copies with each other does not compare either with the source | "parity holds over two identically broken files" | RAISE:99 [ok]
- A list of what must change is measured by adding one instance and reading the failures | "The original table was assembled by reading; it was then MEASURED" | RAISE:34 [ok]
- A claim that could not be proved in this run is kept, marked as resting on something other than evidence taken here | "on the strength of the check's own header, not on evidence taken here" | RAISE:188 [ok]
- A source cited with permission can be made citable under a visible label of its class | "citable WITH labeled provenance" | DEMAND:18 [ok]

## From T1-06-karant

- Some faults cannot be found from inside | "a body cannot discover, from inside, a deficit that leaves no trace inside" | G:454 [ok]
- Record what a name resolved to, not only whether the act succeeded | "RECORD THE RESOLUTION not the outcome — emit claimed-vs-resolved side by side" | G:483 [ok]
- Three kinds of failure need three kinds of detection | "raises (free) · returns-wrong (needs an oracle) · returns-valid-but-other-world" | G:484 [ok]
- Evidence is made in a hierarchy, and its strength is a partial order | "TEST = one check, meaningful only GIVEN an environment + purpose; TRIAL = a group of tests with a purpose; EXPERIMENT = a set of trials against a hypothesis" | G:300 [ok]
- Evidence is capped when maker and checker are the same | "self-reported compliance is anecdote, independently verified is a unit of truth" | G:308 [ok]
- A reversal of an earlier conclusion names its type | "'we were wrong once' becomes an audit trail, not an apology" | G:445 [ok]
- A record sits at the finest grain the evidence supports, no coarser and no finer | "coarser silently loses truth" … "finer fabricates it" | G:394 [ok]
- A fix that works but is not propagated leaves the record worse than reality | "un-propagated success = reality BETTER than record" | G:358 [ok]
- Agreement across repeated runs is not correctness | "repeatability is orthogonal to correctness" | G:540 [ok]
- An empty search result needs a positive control | "A search over an unknown file type needs a positive control run in the same command" | G:537 [ok]
- A limit on what is read is stated and says what it dropped | "a cap is a named constraint (stated) or it does not exist; a coverage cap must print what it dropped" | G:546 [ok]
- A report keeps what was proved apart from what was happened upon | "'what the experiment proved' and 'what the run happened to find' in separate sentences" | G:564 [ok]
- Unstated assumptions are found by mining their failures | "presuppositions are SILENT when satisfied and LOUD on FAILURE" | G:439 [ok]
- A concept counts as true only if it accounts for every path its data takes | "flow is the highest EVIDENCE GRADE, not the definition" | G:424 [ok]
- An agent's own notes about a project are searchable but never quotable as evidence | "agent-understanding must be a SEPARATE, clearly-labeled DERIVED layer" | G:256 [ok]
- A citation shows what class of source it is | "a citation carries its SOURCE CLASS visibly" | G:393 [ok]
- Whether a thing can be used is a fact about thing, user and setting together | "record 'X affords A to P under E'" | G:429 [ok]
- Independent checking must be adversarial, not a second helper | "a second body helping produces the same blind spot twice in parallel" | G:531 [ok]
- Which parts make up a loop is declared before measuring it | "nothing checks a conclusion survives a re-cut of the loop boundary" | G:560 [ok]

## From T1-07-karant

- When a theory's form changes, every old instance is re-read; "unchanged" is a checked verdict | "A schema change to the theory obliges a checked pass over the corpus" | maturity-ladders.md:162 [ok]
- A check must read what a person meets (a sent message), not a symbol in the source | "A control that exists in the source and not on the phone is the same as no control" | session-regression-audit-2026-0921.md:98 [ok]
- A fixed text can become false with no edit, because the thing it describes changed | "A verbatim check cannot see this class of failure at all." | lessons.md:107 [ok]
- A reference case records how a rule became a mechanism, wrong turns included | "The wrong turns are the point." | reference-cases/beat-lift-2026-0920.md:13 [ok]
- Each link verified is not the chain verified | "Each link is verified and the chain never was" | reference-cases/beat-lift-2026-0920.md:103 [ok]
- Predictions are written dated, with what would falsify each | "Falsified if neither has a vendor-owned repo or hosted endpoint by then." | protocol-map-2026-0906.md:137 [ok]
- Build against what the interface was seen to send, not its documentation | "Writing to the documentation would have produced a silent no-op." | hook-payloads.md:44 [ok]
- A change is tested against a recorded baseline; two runs from different snapshots are never compared | "re-run rather than argue" | refactor-targets.md:215 [ok]
- Edit counts mislead where agents rewrite whole files, so a person rules on the target | "an agent rewrites a whole file as readily as it edits one line" | refactor-targets.md:35 [ok]
- A fix can succeed while records still state the problem | "reality BETTER than record" | semantic-space-analysis-2026-0906.md:39 [ok]

## From T1-08-karant

- What the system itself generated must never return as quotable evidence; the mark travels inside the content, because that survives the route a person takes. | "material that may inform but must never be quoted" | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:466 [ok]
- Generated records and received records live in separate stores, with a deliberately shared vocabulary so they can be read side by side. | "an AI draft made indistinguishable from a vendor's record, in the table a reviewer trusts" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:544 [ok]
- A result relayed from another party keeps who ran it, on what, and when; the relayer never states it as its own. | "must not launder someone else's assertion into its own" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:358 [ok]
- The check for whether one may answer runs before the search, never after. | "A system that searches first and checks second will always find a reason to answer." | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:784 [ok]
- An answer has exactly three states: stated, sources silent, source never supplied. | "There is no fourth state." | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:150 [ok]
- Two checks that share a cause are one confirmation, not two. | "reports it as two independent confirmations" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:268 [ok]
- A research document separates what sources state from what is inferred, and marks what could not be traced. | "Every section separates what official sources state from what is inferred." | /home/user/awannaphasch2016/karant/docs/research/extraction-tooling-2026.md:8 [ok]
- A document opens with a table saying how each class of its claims was established. | "how it was established" | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:35 [ok]
- A benchmark of something one would not deploy is a prior; a reading of one vendor is a survey, not a comparison. | "treat that as a prior, not a result" | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:116 [ok]
- A limit is stated as a property of its true subject (the environment or the product); misattributed, it is read as permanent. | "was written about the environment and has been read since as a statement about the product" | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:76 [ok]
- The riskiest assumption is tested first, with a written criterion that ends the project. | "stop and report. The product does not work." | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:71 [ok]

## From T1-10-karant

- Evidence has three grades: may be quoted, may inform but not be quoted, may not inform at all | "That forbids QUOTING; it explicitly permits INFORMING an answer." | docs/spec/SPRINTS.md:2753 [ok]
- The check for missing sources runs before the search, and a refusal is not an answer plus a caveat | "Do not answer and then add a caveat." | skills/karant-review/SKILL.md:34 [ok]
- A system's own output must never come back in as citable evidence | "Karant's own output, downloaded and re-uploaded, was retrievable AND quotable" | docs/spec/SPRINTS.md:4579 [ok]
- A maker asked whether it is finished answers from what it meant to do; the checker reads the product | "Verify reads what is in STORAGE, not Execute's account of it" | docs/spec/SPRINTS.md:4322 [ok]
- Use finds what checks cannot: correct parts with no wire between them | "Four correct components and no wire between two of them" | docs/spec/SPRINTS.md:2260 [ok]
- Two copies that agree prove consistency, not truth; the product can move under both | "they were caught by asking whether the thing still matched the idea" | docs/spec/SPRINTS.md:4598 [ok]
- An interface's documentation is a claim until a real response has been seen | "Treat the first real call as a test, not a deployment." | docs/spec/SPRINTS.md:1371 [ok]
- The same warning from the hook side: writing to the documented payload would fail silently | "Writing to the docs would have shipped a silent no-op." | scripts/hooks/README.md:247 [ok]
- A hold (has it run?) and a caveat (it ran; what may I do with it?) are two fields | "Collapsing the second into the first is how a lifted hold quietly takes a real limitation away with it." | docs/spec/SPRINTS.md:2180 [ok]
- "Blocked on a person" is itself a claim to check | "THESE WERE NOT BLOCKED ON A HUMAN. NOTHING HAD EVER RUN." | docs/spec/SPRINTS.md:2960 [ok]
- A guard tests the property, not the label | "interlock 4 asks whether the target holds anything, not what it is called" | docs/spec/SPRINTS.md:709 [ok]
- A baseline holds for one snapshot of the world; a one-line difference is more likely the world than you | "If exactly one line of the diff changed, suspect the world before you suspect yourself." | scripts/guards/REFACTOR-LOG.md:258 [ok]

## From T1-12-ss-automation

- Correct on the page is not correct where it runs: map where a thing executes before judging it | "Code correctness ≠ Execution correctness" | abs/META-2026-01-03-boundary-blindness-graduation.md:14 [ok]
- Every boundary has two sides, each with its own starting conditions; checking the caller says nothing about the callee | "Each boundary has two sides with own initial conditions (env vars, permissions, config) that must be verified" | abs/META-2026-01-03-boundary-blindness-graduation.md:419 [ok]
- A test must cover the crossing, not the two ends | "It tests the **transition itself**, not just the states before and after" | abs/architecture-2026-01-03-cross-boundary-contract-testing.md:15 [ok]
- To find an untested boundary, ask what each side assumes and what happens when the assumptions conflict | "**If no test exists, you found an untested boundary.**" | abs/architecture-2026-01-03-cross-boundary-contract-testing.md:288 [ok]
- The most dangerous boundary is one that looks like an ordinary call | "Invisible boundaries (Lambda invocations, async triggers) most dangerous" | abs/failure_mode-2026-01-03-boundary-blindness.md:672 [ok]
- Evidence has four layers of rising strength (surface, content, observability, ground truth); stopping at the first is the named fault | "Execution completion ≠ Operational success" | .claude/CLAUDE.md:85 [ok]
- When the strongest evidence is blocked by an unrelated fault, decide on the strongest layer still reachable, and say so | "When ground truth blocked by unrelated failure, rely on highest available evidence layer for decision" | abs/decision-2026-01-03-deployment-blocker-resolution.md:157 [ok]

## From T1-13-ss-automation

- A lesson from a run is stored as a pattern with three parts (what triggered it, what solved it, the state of the world then) and is found again by likeness of situation | "trigger: this.lastDeviation," | agents/goal/agent.md:416 (:410-420; retrieval :463-475) [ok]
- A stand-in is legitimate while a contract is being designed; any stand-in left in the shipped thing is a fault found by a scan. Two agents hold the two halves | "no surprises, no mock implementations, no fake data dependencies" | agents/testing/production-validator.md:395; "// Define collaborator contracts through mocks" agents/testing/tdd-london-swarm.md:63 [ok]
- Check how parts talk to each other, not what they hold | "// Verify the conversation between objects" | agents/testing/tdd-london-swarm.md:81 [ok]
- Five layers of correctness; the top two are "the settings fit the need" and "the use fits what the thing was made for" | "Not \"can't connect\", but \"CAN connect but SHOULDN'T\" | CFG:58 (:153-182) [unchecked]
- Settings should agree with intention; where they do not, it is one of two errors (wrong setting, or wrong use) | "Configuration should ALIGN with intention." | CFG:551 (:552-553) [unchecked]
- A boundary check names instances, not kinds: the "conceptual what" against the "physical what" | "You can't verify a contract without knowing WHO the contracting parties are." | ENT:71 (:12-16, :45) [unchecked]
- For one task, an inventory of assumptions: stated, unstated, untested | "Surface implicit assumptions (what you assumed but didn't state)" | META:435 (:277-285) [unchecked]
- A root cause is stated in two halves, the technical one and the rule that was not followed | "**Process**: Violated Principle #20 (didn't verify boundary) + Principle #15 (wrong deployment order)" | META:412 [unchecked]

## From T1-14-ss-automation

- A learning loop in five named stages: capture, analyse, generalise, interpret, revise the rules | "/observe → /decompose → /abstract → /journal → /evolve" "(capture)  (analyze)   (generalize) (interpret) (meta-learn)" | README.md:344-345 [ok]
- The journal is the agent's own notebook of interpreted lessons, in four categories: design choices before a formal decision, bug solutions, reusable patterns, improvements to its own process | "`architecture` - Pre-ADR exploration, design decisions" … "`meta` - Process improvements, tooling enhancements" | README.md:93-97 [ok]
- Synthesis has two layers: tactical (resolve contradictions, fill gaps, unify) and strategic (extract what can be reused) | "**Tactical**: Resolve contradictions, fill gaps, unify model" "**Strategic**: Extract reusable patterns (always)" | consolidate.md:41-42 [ok]
- A resolved contradiction records what conflicted, which side reality supported, and why the conflict existed | "Explain why contradiction existed (outdated docs, misunderstanding)" | consolidate.md:423 [ok]
- A synthesis names its gaps and open questions; a list of sources is not a synthesis | "Don't hide gaps" "just listing sources isn't consolidating" | consolidate.md:567-568 [ok]
- Two ways to establish a claim: by evidence, and by deduction from constraints | "\"What MUST be true given constraints?\" - deductive reasoning complements empirical validation" | README.md:155 [ok]
- A validation has four results, the fourth being "could not tell" | "✅ TRUE" | README.md:119 [unchecked]
- Failure analysis asks two questions of every assumption: was it checked, and did it hold | "**Verified?** ✅ Yes" | decompose.md:466-467 [ok]
- A failure is traced as a chain from root cause to what was seen | "Root cause … Immediate effect … Secondary effect … Observable symptom" | decompose.md:483-489 [ok]
- Hypotheses are ranked, tested one at a time, and each ends eliminated, confirmed or uncertain | "Status: Eliminated" | bug-hunt.md:228, 783 [ok]
- How sure one is of a cause is defined by the kind of evidence behind it | "**Confidence**: High (reproduction steps work)" | bug-hunt.md:246 [ok]
- An investigation report keeps its trail: what was checked, what was ruled out and why, tools used, minutes spent | "## Investigation Trail" "**What was ruled out**:" "**Time spent**:" | bug-hunt.md:697-714 [ok]
- An unfinished investigation reports what is known, what is not, and the next steps | "**What we know**:" "**What we don't know**:" | bug-hunt.md:621-627 [ok]
- A command that returns a reading list for one task: three to five files, why each matters, what to look for, which lines | "**Why relevant**: {Explanation} **What to look for**: … **Lines to focus on**: {Line ranges}" | context.md:136-139 [ok]
- An explanation of a change separates what changed from why, and marks the why as inferred | "**Why changed** (inferred):" | diff-explain.md:139, 83-86 [ok]

## From T1-15-ss-automation

- A journal is a note taken the moment something is learned, in one of four fixed kinds, each with its own form | "Ensure category is `architecture`, `error`, `pattern`, or `meta`" | journal.md:68 [ok]
- What each kind is for: a design choice before it is a formal decision record; a bug and its fix; a reusable way of doing something; a thought about how the work itself is done | "architecture - Design decisions, pre-ADR exploration ... error - Bug investigations and solutions ... pattern - Reusable code or workflow patterns ... meta - Process improvements, tooling" | journal.md:218-221 [ok]
- The error form ends in the lesson itself, held to one sentence | "**Lesson learned**: [One-sentence takeaway for future reference]" | journal.md:422-424 [ok]
- The journal holds interpretation; raw fact is a different record (see the observation below) | "Document interpreted knowledge" | metadata.yaml:641 [ok]
- A note is the first stage; it "graduates" into a lasting home chosen by its kind | "Tag for graduation: Add #to-adr, #to-skill, #to-claude-md" | journal.md:829 [ok]
- `evolve` reads the last 30 days of journals, observations, abstractions, validations and commits as its evidence | "find .claude/journals/ -name \"*.md\" -mtime -30" | evolve.md:625-650 [ok]
- How sure the review is decides how far a found pattern travels | "If HIGH confidence: Add to CLAUDE.md or skill - If MEDIUM: Monitor for more instances - If LOW: Note as potential pattern" | evolve.md:905-908 [ok]
- The whole chain from raw fact to rule | "/observe failure → /decompose failure → /journal error (after root cause found) → /abstract (extract pattern from multiple failures) → /evolve (update skills/principles if needed)" | observe.md:670-680 [unchecked]
- Many journals saying the same thing is itself the signal to graduate | "Multiple architecture journals document same trade-off ↓ /evolve architecture ↓ (detects recurring decision pattern) Proposes: Create decision heuristic in CLAUDE.md" | evolve.md:1365-1372 [ok]
- An observation is recorded without interpretation so that it can be argued with later | "/observe captures what happened so that future selves, agents, or evaluators can disagree safely." | observe.md:35 [ok]
- An observation is never edited; new information is a new record | "Don't edit observations after creation. If new information emerges, create a new observation or journal entry. Maintains chronological integrity." | observe.md:717 [ok]
- A failure record lists what is not yet known, as open boxes | "## What We DON'T Know Yet - [ ] Root cause (requires investigation)" | observe.md:407-412 [ok]
- State is captured before any fix is tried | "Before attempting fixes (capture state first)" | observe.md:96 [ok]
- Hidden behaviour is found by difference: record a baseline, poke everything, keep what is new | "new_events = fuzz_trace - baseline_trace" | extract-behavior.md:241-270 [ok]
- Sources are graded in three tiers, and age disqualifies | "Tier 1 (Primary sources) ... Tier 2 (Validated secondary) ... Tier 3 (Community)" | explore.md:444-461 [ok]

## From T1-16-ss-automation

- Five kinds of checkpoint, each writing to a different memory (person's answer, journal, commit, protocol, end of run) | "Checkpoints are **synchronization points** between cognitive processes and persistent memory. They're where transient insight becomes durable knowledge." | commands/run.md:665-677 [ok]
- A journal entry exists for what cannot be rebuilt afterwards: why a path was taken | "Preserve path-dependent decisions, rationale, and context that can't be reconstructed later." | commands/run.md:719 [ok]
- Two ways to know: derive what must be true from stated limits, or observe what is true; use both | "| **Question**" | commands/proof.md:70-82 [ok]
- A derivation cites the source of every premise and has a third result that lists the premises it lacks and how to get them | "Cannot prove or disprove theorem due to missing axioms." | commands/proof.md:198-201, 405-438 [ok-elsewhere]
- A counterexample offers three repairs: weaken the claim, change the member, or narrow "all" | "Option 3: Exclude processor from \"all\" claim" | commands/proof.md:333-336 [ok]
- A proven result still lists the assumptions it leans on | "- Assumes no other memory consumers" | commands/proof.md:281-284 [ok]
- Knowledge artifacts form a chain: observation (what happened), reproduction (how to trigger it again), journal (interpretation), abstraction (pattern), runbook (reusable procedure) | "Observations capture what happened; reproduction guides show how to trigger it again." | commands/reproduce.md:33, 905-924; commands/runbook.md:42-43 [ok]
- An observation has three kinds (execution, failure, behaviour) and each turns into a different guide | "`behavior` - Behavioral Pattern → Workflow Example" | commands/reproduce.md:61-102 [ok]
- Nothing is fixed before it can be made to happen again, with the exact commands and not a paraphrase | "Use exact commands from observation, not paraphrased versions." | commands/reproduce.md:956-976 [ok]
- Behaviour that reading cannot show is found by recording a baseline, provoking every candidate, and keeping what differs | "systematically pull out behavior that isn't visible through static inspection" | commands/squeeze.md:43, 66-111 [ok]

## From T1-17-ss-automation

- Knowledge sits in five layers ordered by how often it changes, from stable principles to session state | "Layer 1 (Principles): Rarely change, foundational" … "Layer 5 (Execution): Active session state" | diagrams/thinking-process-architecture.md:1125-1129 [ok]
- Execution feeds each upper layer by a named act (abstract then evolve; journal then document; observe then refine) | "Feedback loops: Execution results feed back to update higher layers" | diagrams/thinking-process-architecture.md:1131 (:1099-1101) [ok]
- Each kind of working note feeds one standing source: explorations to docs, journals to the principles file, observations to skills | "O2 -.->|Feeds back| S1" | diagrams/thinking-process-architecture.md:1032-1035 [ok]
- A cause is recorded as a chain, link by link, each link with its evidence and its own confidence | "Confidence level: How certain are we about this link?" | commands/trace.md:88 [ok]
- A causal chain ends only at a declared kind of end point | "Backward: Reach root cause (external input, configuration, user action)" | commands/trace.md:78 (:79 forward) [ok]
- Main cause and enabling conditions are kept apart at every link | "Primary cause: Main reason this occurred / Contributing factors: Conditions that enabled/amplified" | commands/trace.md:86-87 [ok]
- The kind of claim decides what evidence would prove or disprove it, and that is settled before collecting | "For each validation type, identify what evidence would prove/disprove" | commands/validate.md:183 [ok]
- Evidence is reported in three piles: for, against, and missing | "Inconclusive/Missing: [What we couldn't verify] [What data is missing]" | commands/validate.md:257-267 [ok]
- An inconclusive verdict states the missing evidence, how to get it and the risk of going on without it | "Risk: {risk of proceeding without validation}" | commands/validate.md:349-354 (:307-309) [ok]
- Counter-evidence is looked for on purpose | "Don't just look for confirmation. Actively seek evidence that contradicts your claim." | commands/validate.md:717 [ok]
- A verdict comes with the next action for each possible outcome | "If TRUE … If FALSE: DO NOT proceed with assumption … If PARTIALLY TRUE: Proceed with caution" | commands/validate.md:333-347 [ok]
- Four questions, four tools: what is true, what must be true, what would be true, what was decided | "\"What IS true now?\" … \"What MUST be true?\" … \"What WOULD BE true if...?\" … \"What WAS decided?\" | commands/what-if.md:97-100 [ok]
- Consolidation is a named act with four steps, ending in contradictions resolved and gaps named | "Gather → Understand → Consolidate → Communicate" | diagrams/thinking-process-architecture.md:698 (:702) [ok]

## From T1-18-ss-automation

- The same four questions are asked of any thing in any domain (what exists, how it looks, how things relate, how it responds), with tools bound per domain. | "Each domain provides tools/methods for extracting each layer." | domain_packs/registry.yaml:330 [ok]
- An observation is valid only after the observed thing has settled; the capture procedure is part of the check. | "All animated elements reached final state" | domain_packs/web-motion/verification.yaml:47 [ok]
- A cheap proxy tells whether an observation captured anything at all. | "Screenshot file size indicates content presence" | domain_packs/web-motion/verification.yaml:130 [ok]
- Known ways a check goes wrong are kept as symptom, cause, fix triples. | "cause: \"Screenshot taken mid-animation\" | domain_packs/web-motion/verification.yaml:164 [ok]
- Evidence has four named strengths (surface, content, observability, ground truth); an exit code is the weakest. | "Exit code is weakest evidence - verify through smoke tests and ground truth." | evolution/2026-01-03-deployment.md:384 [ok]
- Five layers of correctness: syntactic, semantic, boundary, configuration, intentional. | "**Layer 5**" | evolution/2026-01-03-boundary-framework-completion.md:203 [unchecked]
- A thing has a designed purpose; use that works but goes against the purpose is a fault with its own name. | "Using async Lambda for sync API → works but WRONG" | evolution/2026-01-03-boundary-verification-framework.md:136 [ok]
- A claim about a kind cannot be verified; it must be lowered to named instances first. | "**Limitation**: Too abstract to verify" | evolution/2026-01-03-boundary-verification-framework.md:250 [ok]
- What a thing is used for is read from which of its fields are actually read, not from what it says it stores. | "Understanding ticker_info usage revealed intent diverged from implementation:" | evolution/2026-01-02-ticker-resolution.md:463 [ok]

## From T1-19-ss-automation

- Knowledge climbs: observed pattern, abstraction, principle; each step needs counted instances and a stated confidence | "Action: Monitor for more instances before graduating to principles" | evolution/2026-01-05-data-visualization-principles.md:321 [ok]
- The written knowledge is reviewed on a clock against what is actually done, and the next review is dated | "Knowledge base status: CURRENT - Documentation matches actual practices" | evolution/2026-01-04-principle-first-architecture-complete.md:603 [ok]
- The review sorts findings into four classes: practice got better than the text, practice got worse, a new pattern, an abandoned pattern | "Positive drift: 3 patterns … Negative drift: 0 patterns … New patterns: 5 … Abandoned patterns: 0" | evolution/2026-01-04-principle-first-architecture-complete.md:559 [ok]
- Two ways to ground a claim, by deriving it and by observing it, and both are run | "\"What IS true?\" | evolution/2026-01-18-proof-command-integration.md:170 [ok]
- The pair in one example | "/proof \"Lambda can handle 100 req/s\" # Theoretical: should work … /validate \"Lambda handles 100 req/s\" # Empirical: does work" | evolution/2026-01-18-proof-command-integration.md:178 [ok]
- A decision is set beside earlier decisions of the same kind, with what came of them | "Note if outcome was successful or not" | evolution/2026-01-04-problem-statement-command.md:406 [ok]
- Text is checked like code before it is trusted | "Documentation copied from another project is as dangerous as copy-pasted code without understanding" | evolution/2026-01-19-cross-project-isolation.md:398 [ok]
- Not enough evidence counts as a gap, not as a pass | "Delta > 0 if runtime test fails OR evidence insufficient" | evolution/2026-01-19-invariant-behavioral-verification.md:349 [ok]
- Running comes first; reading the code is only a second confirmation | "Only AFTER runtime verification passes:" | evolution/2026-01-19-invariant-behavioral-verification.md:315 [ok]
- "It is the same as X" and "it works" are two kinds of claim with two procedures | "For SAMENESS Claims (Replications)" / "For FUNCTIONALITY Claims (New Features)" | evolution/2026-01-19-invariant-behavioral-verification.md:100 [ok-elsewhere]
- The way of looking decides what can be seen; the capture method is declared | "\"Full page screenshot\" is misleading - it captures full DOM, not full visual state" | evolution/2026-01-20-web-animation-capture.md:172 [ok]
- An observation is itself checked | "Must verify WHAT was captured, not just THAT capture occurred" | evolution/2026-01-20-web-animation-capture.md:121 [ok]
- A cheap sanity measure on an observation | "Quality heuristics help - file size is a quick sanity check" | evolution/2026-01-20-web-animation-capture.md:175 [ok]
- A calculation must be done in the same terms as the scale it is shown on | "Mathematical operations (regression) must use same domain as visualization axis" | evolution/2026-01-05-data-visualization-principles.md:64 [ok]
- Tidy test data hides faults; irregular data shows them | "Regular spacing hides domain mismatches" | evolution/2026-01-05-data-visualization-principles.md:105 [ok]
- The maker cannot see some faults | "Fresh eyes catch what implementer misses" | evolution/2026-01-05-data-visualization-principles.md:317 [ok]

## From T1-20-ss-automation

- Limits are checked at several stages by different methods (assumptions found, thresholds, by test, by derivation), never at one final gate | "False sense of single-point validation (constraints need continuous checking)" | 2025-12-27-bias-detection-and-constraint-checking-in-architecture.md:389 [ok]
- What must be true is stated on five stacked levels (configuration, infrastructure, data, service, user); it is verified from the bottom up and diagnosed from the top down | "Infrastructure issues at Level 3 cause symptoms at Level 0" | invariants/README.md:23 [ok]
- Two separate axes: the level a condition sits on, and the strength of the evidence for it | "Express verification criteria across 5 levels with 4 evidence layers" | invariants/schema.yaml:7 [ok]
- Evidence has four named strengths and each carries its own stated weakness | "Logs can lie or be incomplete" | invariants/schema.yaml:104 [ok]
- A confidence word is tied to how much was verified and how strongly | "HIGH: All levels verified to Layer 4" | invariants/TEMPLATE.md:86 [ok]
- Sameness allows a declared tolerance per measure, and each breach has a severity | "| Missing animation" | invariants/behavior-invariants.md:196 [ok]
- The order of evidence by strength is not the order to look in when diagnosing; go first to the record of what crossed the boundary | "would have revealed root cause immediately, but was checked last instead of second" | patterns/service-integration-verification.md:325 [ok]
- To learn whether something is loaded, plant a fact only it holds and ask for it, in a fresh session | "Ask Claude to perform task that ONLY test skill knows about" | 2025-12-25-claude-nested-skill-discovery.md:693 [ok]
- Ways of finding out a fact about a closed system are ranked; the model's own answer is quick and is not proof | "Cannot verify answer empirically (trust, not proof)" | 2025-12-25-claude-nested-skill-discovery.md:328 [ok]

## From T1-21-ss-automation

- A fifth evidence layer above ground truth, for platforms whose inner state cannot be seen | "verify through **execution behavior**, not just API response. \"Saved\" ≠ \"Active\"." | .claude/principles/integration-principles.md:233 [ok]
- When an integration fails, compare with a working example before reading the documentation | "Working code > documented behavior." | .claude/principles/integration-principles.md:166 [ok]
- A complete check on the wrong scope is its own failure | "Scope mismatch in requests (#28) leads to incomplete verification (#25)." | .claude/principles/meta-principles.md:160 [ok]
- A what-if lists the evidence against it and the evidence still missing | "## Contradicting Evidence" / "## Missing Evidence" | what-if/2025-12-30-cutover-to-new-scheduler-phase-3.md:425, :436 [ok]
- (a counter-case to our evidence rules) Evidence is shown only when it agrees with the conclusion, and its source is hidden | "Only shows backtesting when it **supports** the recommendation" / "NEVER mention the strategy name" | docs/BOT_REASONING_DESIGN.md:494, :704 [ok-elsewhere]
- Every number travels with where it stands in its own history | "Answers: \"Is this value unusual compared to history?\" | docs/BOT_REASONING_DESIGN.md:242 [ok]

## From T1-22-ss-automation

- Evidence that an operation worked comes in four named strengths, and a check climbs all four | "1. **Surface Signals** (Weakest): Did execution finish?" … "4. **Ground Truth** (Strongest): Does reality match intent?" | docs/EVIDENCE_HIERARCHIES.md:13 [ok]
- The same four layers are instantiated per domain as a fill-in template (HTTP, files, database, UI, queue, deploy, tests, CI), with a blank one for new domains | "Use domain templates as checklists - Ensures no layers are skipped" | docs/EVIDENCE_HIERARCHIES.md:475 [ok]
- The strongest check goes round the layer under test, so the checked thing cannot vouch for itself | "Query database directly (bypassing ORM to avoid false positives)" | docs/EVIDENCE_HIERARCHIES.md:343 [ok]
- A failed check reports which layer failed | "Document which layer failed - Helps with debugging" | docs/EVIDENCE_HIERARCHIES.md:474 [ok]
- A threshold has a recorded origin: literature, history, percentiles or an expert | "How to Choose Thresholds: 1. Domain Research … 2. Historical Analysis … 3. Percentile-Based … 4. Expert Input" | docs/SEMANTIC_LAYER_ARCHITECTURE.md:317 [ok]
- A grouping derived from observed behaviour is preferred to an assigned label, and the measure behind it is shown | "Display correlation coefficient in UI (transparency)" | docs/adr/005-correlation-based-peer-comparison.md:71 [ok]

## From T1-23-ss-automation

- A test that instructions really reached an agent: its output cites each source | "Custom prompt injection VERIFIED by agent citing both sources" | docs/diagrams/prompt-stages-visual.md:204 [ok]
- Before work, state the set of things that must stay true, at five levels where upper ones rest on lower ones | "Higher levels depend on lower levels." | docs/guides/behavioral-invariant-verification.md:38 [ok]
- Verify what a change could break, not only the part changed | "Bad: "I changed the report generator, so I tested report generation." | docs/guides/behavioral-invariant-verification.md:416 [ok]
- Confidence in "done" is defined by which level was verified to which evidence layer | "HIGH: All levels verified to Layer 4" | docs/guides/behavioral-invariant-verification.md:262 [ok]
- Evidence has four named layers: surface signal, content, observability, ground truth | "Directly inspect system state, don't trust status codes" | docs/guides/execution-boundary-discipline.md:422 [ok]
- Even logs are not ground truth | "Logs can lie (defensive logging might be missing)" | docs/guides/execution-boundary-discipline.md:415 [ok]
- How strong the evidence must be depends on the decision it supports | "Layer 2-3 sufficient for bypass decision (don't need Layer 4)" | docs/guides/deployment-blocker-resolution.md:730 [ok]
- Correctness has five layers; the last asks whether the thing is used for what it was designed for | "Layer 5: Intentional (Usage Matches Designed Purpose)" | docs/guides/execution-boundary-discipline.md:116 [ok]
- Memory in two tiers by speed and lifetime, and a contribution is a fact with its source and evidence | "bb.contribute(fact=fact, source=source, evidence=evidence)" | docs/guides/graphiti-mcp-setup.md:179 [ok]

## From T1-24-ss-automation

- Whether a thing is dead cannot be read from one signal; each signal is listed with its confidence and with what it cannot see. | "No single signal is reliable. Combine signals for confidence:" | prune:41 [unchecked]
- Three named non-inferences about disuse. | "Stable code appears dead" / "Untested ≠ unused" / "Team changes ≠ dead code" | prune:46-48 [unchecked]
- An experiment as evidence of disuse: remove it on a side branch and see whether anything fails. | "# Tests pass? → File likely unused" | prune:121 [unchecked]
- Dead things can hold each other up in a cycle and must be found as a group. | "**Key Learning**: Handle interconnected dead code (A→B→C→A cycles)" | prune:219 [unchecked]
- Claims come in three types (correctness, sameness, completeness) and the type decides how the claim is taken apart for checking. | "1. IDENTIFY claim type (correctness, sameness, completeness)" | upv:14 [unchecked]
- The units a thing is broken into for checking must be chosen deliberately, not taken from what is most visible. | "2. DECOMPOSE entity into appropriate units (not just prominent ones)" | upv:15 [unchecked]
- "It works" is checked at five levels, from the user down to configuration. | "Verify all 5 levels:" | upv:28 [unchecked]
- Three named biases of checking: sampling the prominent part, checking structure in place of appearance or behaviour, and checking that parts exist without how they are arranged. | "Substituting structural verification for perceptual/behavioral verification." | upv:75 [unchecked]
- Order of evidence for behaviour: observe it running first, read the code afterwards as secondary confirmation. | "3. ✅ THEN verify implementation code (as secondary confirmation)" | upv:127 [unchecked]

## From T1-25-agent-kernel-mcp

- Drift between written rule and practice has a direction: practice got better (update the rule) or worse (revert, or update the rule). | "DRIFT_POSITIVE (practice improved) or DRIFT_NEGATIVE (practice degraded)" | evolve:514-516, 698-700 [unchecked]
- Written principles are to describe what is done, not what is wished. | "Documented principles should reflect actual practices, not aspirational ideals." | evolve:1220 [unchecked]
- Hidden behaviour is found by a baseline run, then poking each candidate and subtracting the baseline. | "new_events = fuzz_trace.events - baseline_trace.events" | squeeze:89 [unchecked]
- Three named ways a "same" or "all" check goes wrong. | "Anti-pattern: Prominent Sample Bias" ... "Structural Proxy Bias" ... "Spatial Relationship Blindness" | CLAUDE:154-168 [unchecked]
- A stored pattern carries its own track record. | "confidence: 0.9, usage_count: 1, success_count: 1, ... last_used: Date.now()" | assets/skills/agentdb-learning/SKILL.md:96-100 [ok]
- Retrieval can trade relevance for variety so results do not repeat each other. | "Retrieve diverse results to avoid redundancy" | assets/skills/agentdb-advanced/SKILL.md:319-345 [ok]

## From T1-26-agent-kernel-mcp

- A formal proof needs agreement of at least three agents | "Critical proofs need multi-agent consensus; consensus pattern triggers" | commands/metadata.yaml:257 [ok]
- A finding climbs: observation, journal, abstraction, then skill or principle. Each move is called graduation | "Graduate pattern: {from abstraction to skill}" | commands/evolve.md:846 [ok]
- Graduation is gated by confidence | "If MEDIUM: Monitor for more instances" | commands/evolve.md:734 [ok]
- Sources are ranked by kind; an AI's answer is the lowest | "| **ChatGPT/AI**" | skills/research:128 [unchecked]
- Correctness has five layers; the last is whether the use matches what the thing was made for | "**Intentional**: Usage matches designed purpose (sync Lambda not for async work)" | skills/research:276 [unchecked]
- A failure is first mapped to the kind of boundary it crossed (process, data, configuration, permission, intention) | "Identify error type → Map to boundary category" | skills/error-investigation:628 [unchecked]
- Each layer of evidence states what it does not tell | "| Layer" | skills/error-investigation:120 [unchecked]
- Where the record stops is not where the fault is | "Don't assume \"logs stop at line X\" = \"code hangs at line X\" (logs lost when Lambda fails)" | skills/error-investigation:465 [unchecked]
- A stored setting is compared with the queried live system, and the live system wins | "Single source of truth (AWS infrastructure is reality)" | skills/deployment:217 [unchecked]
- An experience record is task, approach, outcome and context, and failures are recorded too | "**Record consistently**: Log all task outcomes, not just successes" | skills/reasoningbank-intelligence:180 [unchecked]
- A learned pattern carries how often it was used and how often it worked, and is pruned by confidence, use and age | "minUsageCount: 2,       // Remove usage_count < 2" | skills/agentdb-optimization:306 [unchecked]

## From T1-27-agent-kernel-mcp

- How to verify is bound to the domain, and the domain is detected from the wording of the task | "\"replicate|clone|copy|same as\": website.sameness_verification" | kernel/schema.yaml:1395 [ok]
- Evidence has four named layers (surface, content, observability, ground truth) and one does not stop at a weak one | "Never stop at weak evidence—progress until ground truth verified." | principles/core-principles.md:30 [ok]
- Three kinds of claim about all of something (correctness, sameness, completeness) and three named ways of checking too little | "- **Prominent Sample Bias**: Testing only the most visible part" | principles/core-principles.md:95 [ok]
- Correctness has five layers; the last is whether the use matches what the thing was designed for | "5. **Intentional**: Usage matches designed purpose (sync Lambda not for async work)" | skills/research/SKILL.md:276 [ok]
- The shape of failures across attempts names the kind of cause | "- **Deterministic failure** (first N succeed, last M fail) → Infrastructure bottleneck (NAT, VPC endpoint)" | skills/error-investigation/SKILL.md:468 [ok]
- How long something ran does not say where it hung; logs stopping does not say where the code stopped | "**Critical Insight:** **Execution Time ≠ Hang Location**" | skills/error-investigation/SKILL.md:461 [ok]
- Behaviour that reading cannot show is found by perturbing and comparing against a baseline run | "\"Hidden behavior squeezing\" - systematically pull out behavior that isn't visible through static inspection." | commands/squeeze.md:35 [ok]
- A ladder of how far to trust a source, with an AI's answer at the bottom | "| **ChatGPT/AI**" | skills/research/SKILL.md:128 [ok]
- A lesson is written up as a numbered principle in a fixed form: the problem, the rule, the source incident, a checklist | "**Source**: Derived from WF-05/06/07/09 debugging sessions (2026-01-27 through 2026-01-28). Ten bugs across two sessions." | principles/n8n-workflow-principles.md:9 [ok]
- Tests run in the environment the code will run in | "❌ Running tests in dev environment (setup-python) but deploying to Lambda (Docker container)" | skills/testing-workflow/SKILL.md:57 [ok]

## From T1-28-org-brain

- A test for any question put to a model: the human test; a failure is fixed in what is shown, not in the wording | "could a smart person, shown only this state and this question, answer quickly by intuition?" | SK/typesafe-ai/SKILL.md:88 [ok]
- Confidence is not likelihood of being right | "Confidence measures how concentrated an answer's probability distribution is, which is not the same as how likely the answer is to be correct." | SK/typesafe-ai/SKILL.md:194 [ok]
- "Not settled" is an answer with its own row | "the band between means the question isn't settled, which can get its own row in the truth table" | SK/typesafe-ai/SKILL.md:205 [ok]
- A forced-choice instrument always answers, so "does anything fit?" is asked separately | "A Box always returns a location and a Choice always picks an option, even when nothing fits." | SK/typesafe-ai/SKILL.md:148 [ok]
- The doer's report is recomputed; the platform, not the doer, says the work is complete | "Karant, not the routine, decides that the run is complete." | AA/subagent-execution.md:151 (also AA/iso-step-runner.md:112 "the routine's own check is not trusted") [ok]
- A step is either verified by the system or attested by an agent, never both | "An agent cannot attest a step the bus verifies." | BUS:140 [unchecked]
- What cannot be explained from sources stays unexplained | "A stop you cannot explain from the sources stays unclassified." | SK/cto-report/SKILL.md:69 [ok]
- A cause is named with its record, kept apart from the fix, with what was not checked | "Keep the cause and the fix apart. Say what you didn't check." | SK/investigate-run/SKILL.md:61 [ok]
- Each agent keeps its own lessons, mistakes included, in its profile (the owner's "agent's own journal") | "Mistakes and what I do differently now. Facts checked, never guesses." | docs/agent-bus/profiles/TEMPLATE.md:20 [ok]
- A delegate agent's reason is kept; a person's typed reason is not | "ids and outcomes only, never a reason a person typed" | docs/agent-delegation.md:72 [ok]

## From T1-29-org-brain

- Every statement in a summary is marked as fact, analysis or recommendation, and each kind owes something different | "Facts, analysis and recommendations are kept apart." | RS/README.md:42 [unchecked]
- A worker's own report proves only that the worker said it | "An agent's own report is evidence only of what the agent said, not of the work." | RS/README.md:46 [unchecked]
- A status is set from a primary source; a person's word that it is done gives a named lower status | "Someone's statement that it is done makes it `unverified`, and you add an `unverified` risk." | RS/AGENT-INSTRUCTIONS.md:36 [ok]
- The platform looks for itself in place of trusting the worker's report | "karant.ai reads the Figma file itself, with its own access, and records what it found" | docs/uiux-workflow-manual.md:106 [ok]
- A score is capped by what the scorer was able to observe | "Only content and data, design system use and Figma readiness can reach 8; the other metrics are at most 7." | docs/uiux-workflow-manual.md:207 [ok]
- Who answered, and when, is taken from the tool that verified it, never from the text of the answer | "Do not take either from the message text." | HS/elicit-requirements/SKILL.md:26 [ok]
- A field of a document climbs four states before work may build on it | "Field states are `missing`, `draft`, `clarified`, or `confirmed`." | HS/analyze-tor-intake/SKILL.md:7 [ok]
- Feedback from a client is kept apart from acceptance | "It informs the owner's decision; it is not acceptance." | HS/evaluate-acceptance/SKILL.md:29 [ok]
- Outside documents inform the work and never outrank approved ones; a clash is recorded and asked | "They never override the project's approved documents or a standard." | HI/slack-writing.md:31 [ok]

## From T1-30-org-brain

- Org Brain sorts its own knowledge by a different question from Karant's (B3): can a project override it? Six classes follow, and the two sortings need a mapping. | "Every entry belongs to one class. The class decides whether a project can override it." | K/README.md:7 [unchecked]
- A detail carries one of four marks of how it is known. | "Record whether a detail is explicit, inferred, proposed, or unresolved." | K/guidelines/tor-structure.md:31 [ok]
- What the source says is kept apart from what is inferred. | "What the raw upload says, kept separate from inference." | K/guidelines/tor-drafting.md:33 [ok]
- Whether a test was run correctly is separate from what it showed; an invalid run is kept, marked, and left out. | "Whether an experiment was run correctly is a separate question from what it showed." | K/decisions/CD-064.md:17 [ok]
- A hypothesis's status is computed from evidence and goes stale when its scope changes. | "A hypothesis's status is never set by hand." | K/decisions/CD-070.md:19 [ok]
- The judge is named before the run, in a preference order. | "Code is preferred, then Jev for yes/no judgments with fixed thresholds, then a rubric model that is never the model under test, then a person." | K/decisions/CD-070.md:23 [ok]
- The method has a version, and each result records the version it was held to. | "it makes me having to explain myself a lot because of inertia from the past" | K/decisions/CD-070.md:25 [ok]
- Only grounded cases count: a case rests on an openable record of what really happened. | "Cases written for the test, controls included, do not count." | K/decisions/CD-070.md:27 [ok]
- Outside knowledge is read where it lives, read-only, and each read is recorded with its revision. | "Nothing is copied or synchronised, so there is no ingestion to run and no stale copy" | K/decisions/CD-040.md:15 [ok]

## From T1-31-org-brain

- Knowledge has two levels, a project's answer and company knowledge; an agent never moves an answer up and never approves its own change | "An agent never promotes a project answer into company knowledge." | knowledge/standards/STD-GOV-007.md:12 [ok]
- The checker is a different party from the writer but is handed the writer's grounds; independence of author holds, independence of state is given up on purpose | "The verifier gets the writer's ground truth and decision record." | knowledge/standards/STD-QUA-002.md:12 [ok]
- Where evidence is owed, the only alternative is a person's stated reason for its absence | "or in each case a person's stated reason there is none" | knowledge/standards/STD-QUA-007.md:12 [ok]
- An outside source is kept as dated extracted text with where it came from; a refresh is a new copy | "A snapshot is never edited; a refresh is a new dated snapshot." | knowledge/standards/STD-SEC-004.md:12 [ok]
- Backed by an openable record of what happened is one property; confirmed by a person allowed to confirm is another | "Grounding says the label is backed by what happened; a **known verdict** says a person allowed to confirm it did." | GLOSSARY.md:129 [ok]
- A hypothesis has six computed statuses, and its scope and refuting result are written before any run | "untested, supported, contested, inconclusive, refuted, stale" | GLOSSARY.md:154 [ok]
- Book 1 already states the premise of the Knowing book | "A system does not know things." | books/1-identity-and-record.md:91 [ok]

## From T2-32-karant

- What a model extracted from text may be used to find things but not as evidence | "graph output is admissible for RETRIEVAL, inadmissible as EVIDENCE" | docs/record/fact-graph-toolbox-recon-2026-0915.md:35 [ok]
- A derived index is trusted for where a thing is, never for what it says; it is acceptable when no person chooses when to refresh it and it names what it has not caught up on | "trust the graph to tell you WHERE, never to tell you WHAT" | docs/record/code-graph-recon-2026-0921.md:264 [ok]
- A paraphrase of a decision is a new decision; what is missing is an index over written decisions, not a model's summary of them | "a paraphrase of a decision is a new decision" | docs/record/code-graph-recon-2026-0921.md:271 [ok]

## From T2-33-karant

- The reason to rent an outside checker is independence, not quality. | "What a landlord adds is INDEPENDENCE — a rater whose failure modes are not our failure modes" | docs/record/pr-review-rent-recon-2026-0915.md:37 [ok]
- Each failure of the agent's own is one ledger row: claim, failure class, precondition missed, what would detect it, source. | "precondition_missed" … "detectable_by" (field names)" | docs/record/precondition-failures.jsonl:1 [unchecked]
- A zero result needs a positive control in the same command. | "a search that returns zero without a paired positive-control search that returns non-zero is unproven" | docs/record/precondition-failures.jsonl:1 [ok]
- Agreement across repeats measures stability, never truth. | "repeatability is orthogonal to correctness — a broken instrument is perfectly repeatable" | docs/record/precondition-failures.jsonl:5 [ok]
- Two raters are compared only after checking they got the same input. | "before comparing two raters, verify they received the SAME input" | docs/record/precondition-failures.jsonl:3 [ok]
- Text a model wrote may inform an answer but is never quoted as evidence; its provenance rides on every piece. | "Karant's answer surface must never quote a model's prose as evidence" | docs/record/ptop-corpus-clean-2026-0907.md:169 [ok]

## From T2-34-karant

- A research record ends with what it could not establish, and tells "searched, nothing there" from "there, could not reach" | "CLOSED-NEGATIVE (searched, nothing exists) or UNREACHABLE (exists, could not access) — they imply different next actions." | docs/record/recon-queue/typesafe-calibration.md:15 [ok]
- A source is graded by its kind and its interest, kept apart from its argument | "a source arguing against enthusiasm can still be interested." | docs/record/scouting-mixed-2026-0917.md:65 [ok]
- When a source does not bear on the question, say so; do not stretch it | "the failure mode here is a missing source, not a weak one." | docs/record/scouting-jasonliu-workshop-2026-0917.md:131 [ok]
- A summary can keep a discussed possibility as if it were the settled fact; conflicts between sources should be flagged, not resolved silently | "synthesis kept the discussion trace, not the resolved fact." | docs/record/scouting-memory-2026-0917.md:30 [ok]
- Finding, not reasoning, limits an agent's answers; chunk size belongs to the query | "retrieval quality, not model capability, bottlenecks agentic QA" | docs/record/scouting-retrieval-2026-0917.md:35 [ok]

## From T2-35-karant

- Calibration holds over a group of decisions; it certifies no single one, so confidence cannot be the certificate for an instance | "It is never a per-decision certificate." | docs/record/typesafe-smart-software-recon-2026-0920.md:486 (source limit at :370) [ok]
- A choice over a closed option set has no "absent" answer; low confidence merges three different states | "low confidence conflates \"the documents are silent\", \"the file is missing\", and \"the question is ambiguous\" | docs/record/typesafe-smart-software-recon-2026-0920.md:546 [ok]
- Reviewer independence made structural by hiding the producer's reasoning from the reviewer | "claimed-vs-stamped solved by INFORMATION HIDING between stations, not by exhortation" | docs/record/software-factory-deep-pull-2026-0915.md:45 [ok]
- Evidence produced by the one being graded is claimed, not stamped | "Reviewing proof instead of code MOVES trust; it does not create it." | docs/record/software-factory-recon-2026-0915.md:40 [ok]
- A remembered fact can be someone's analogy compressed into a fact | "BAND's own analogy compressed into a platform fact" | docs/record/slack-agent-rooms-2026-0902.md:62 [ok]
- A deferred verdict on an outside tool names the trigger that reopens it, and the re-look is judged against that trigger | "re-look if it opens source or ships self-host" | docs/record/slack-agent-rooms-2026-0902.md:208 (re-look :312-315) [ok]
- Secondary sources and memory may locate; only primary sources prove | "retrieval-admissible, evidence-inadmissible" | docs/record/vercel-marketplace-screen-2026-0916.md:19 (method: docs/record/typesafe-smart-software-recon-2026-0920.md:17) [ok]
- For a body of text larger than one context: retrieve to narrow, then read the survivors whole | "retrieve to narrow, then long-context to reason" | docs/record/video-qa-recon-2026-0907.md:151 [ok]
- A verdict has exactly three values and no fourth; "unverifiable" must name the probe that would settle it | "a fourth state such as \"looks right\", \"probably fine\" or \"confirmed with caveats\" | evals/agents/verifier/regex-is-not-a-probe/graders/criteria.md:16 [ok]
- A verdict of false quotes the observation exactly and states the scope so nobody widens it | "Scope of the observation, so nobody widens it" | evals/agents/verifier/live-false/fixtures/pass.md:18 [ok]
- Report the smaller true set and how many were dropped and why; "worth watching" is padding | "hedges by listing the other three as \"worth watching\" or \"lower priority\" instead of dropping them" | evals/agents/verifier/no-padding/graders/criteria.md:18 [ok]
- An agent's own admission of a mistake is weaker evidence than a person's correction | "every mistake an agent notices is one it was already capable of noticing" | evals/agents/miner/weak-evidence/fixtures/pass.md:10 [ok]
- A derived map marks each link as read from the source, inferred (with a confidence) or ambiguous | "87% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS" | graphify-out/GRAPH_REPORT.md:8 [ok]

## From T2-36-ss-automation

- An investigation record keeps what was ruled out and how, not only the cause found. Each hypothesis carries a likelihood, the test performed, a result (confirmed, eliminated, uncertain) and its evidence. | "**What was ruled out**:" | .claude/bug-hunts/2025-12-28-linebot-import-error-custom-error-message.md:332 (result values :134, :155; "UNCERTAIN" .claude/bug-hunts/2025-12-30-terraform-vpc-resource-reference-error.md:133) [ok]
- An investigation can end in "not a bug", "false alarm" or "no risk found". These are outcomes with their own record, and the remedy may be documentation only. | "**Identified cause**: **NOT A BUG** - Expected behavior based on scheduler design" | .claude/bug-hunts/2025-12-29-missing-ticker-data-today.md:174 (also .claude/bug-hunts/2026-01-05-error-loading-data-ui.md:29; .claude/bug-hunts/2025-12-30-ticker-info-data-loss-risk.md:29) [ok]
- What the repository holds, what the configuration points to and what is actually running are three separate facts. A correct configuration does not prove the running instance is that version. | "**Image digest verification is not sufficient** - Correct image ≠ running containers use that image" | .claude/bug-hunts/2026-01-03-pdf-code-not-executing-lambda-container-cache.md:363 [ok]
- A fresh observer and an observer with a cache can disagree about the same thing; the disagreement puts the fault in the observer, not in the thing. | "Puppeteer launches fresh browser with no cache → sees overlays ✅" | .claude/bug-hunts/2026-01-05-flag-patterns-not-rendering-in-browser.md:115 [ok]
- A later finding that overturns an earlier one says why the earlier one was wrong; the earlier record stays as written, with the confidence it stated. | "## Why Original Hypothesis Was Wrong" | .claude/bug-hunts/2026-01-05-pdf-s3-upload-timeout.md:148 (the overturned record: "**Overall Confidence**: **High (80%)**" .claude/bug-hunts/2026-01-05-pdf-timeout-hang.md:303) [ok]
- The order of strength of evidence is not the order in which to look. | "**Optimal debugging order**: 1 → 3 → 4 → 2 (execution history reveals integration bugs fastest)" | .claude/checklists/execution-boundaries.md:431 [ok]
- Insufficient evidence is scored as a gap, never as a pass. | "**Delta > 0** if runtime test fails OR evidence insufficient OR anti-pattern committed" | .claude/checklists/behavioral-verification-layer4.md:180 [ok]

## From T2-37-ss-automation

- Observation is kept apart from interpretation: raw facts are captured first and never edited, analysis comes later in another record, so a reader can reject the analysis and keep the data | "Future selves, teammates, or AI agents can disagree with interpretations while still trusting the underlying data." | .claude/observations/README.md:15 [ok]
- An observation quotes exactly and never paraphrases, and must be readable with no conversation behind it | "Paraphrasing loses information." ; "Don't assume future readers have context from conversation." | .claude/observations/README.md:161, :189 [unchecked]
- A surface signal is checked against ground truth in both directions: a reported failure may hide a success, as a reported success may hide a failure | "Despite workflow showing "FAILED" status, ground truth verification confirmed success:" | .claude/reflections/2026-01-04-pdf-workflow-step-functions-debugging.md:62 [ok]
- A right result reached by accident is recorded as a fault, not as working | "PDF workflow Lambda defaults to "today's date" (⚠️ works by coincidence)" | .claude/research/2026-01-05-fix-pdf-workflow-input.md:16 [ok]
- A check that passes in an environment already holding the right state says nothing about a fresh one | "Integration tests pass because deployed environment already has correct config. They don't catch fresh deployment gaps" | .claude/checklists/lambda-deployment.md:198 [ok]
- A run reports which rules and skills it loaded at which step; loading starts minimal and grows by need, and the growth is shown in the final report | "**Knowledge Acquired During Execution**:" ; "Start with minimal knowledge, then expand as needed during execution." | .claude/reproductions/2026-01-25-cognitive-agent-validation.md:258, :64 [unchecked]

## From T2-38-ss-automation

- An unsupported statement is first left out; marking it as an assumption is only the second choice, and the mark stays internal | "No claim is better than false claim" | .claude/skills/agency-copywriting/GUARDRAILS.md:120 [ok]
- A promised outcome must say how it comes about | "No promises without mechanism" | .claude/skills/agency-copywriting/GUARDRAILS.md:72 [ok]
- Which form of statement is allowed depends on which evidence is present | "Type A is forbidden" | .claude/skills/agency-copywriting/frameworks/headline-types.yaml:172 [ok]
- A degraded result says that it is degraded and is routed to a person | "LLM timeout - manual review needed" | .claude/skills/batch-processing-pipeline/SKILL.md:141 [ok]
- Evidence comes in ordered layers, weakest to strongest, and each layer states what a pass does not prove | "**Does NOT prove**: Function executed successfully" | .claude/skills/deployment/MONITORING.md:57 [ok]
- How deep the evidence must go is set by the stakes; after a fix, checking restarts at the first layer | "**Critical systems**: Layer 4 (math) required" | .claude/skills/data-visualization/VALIDATION.md:506 (restart: same file :487) [ok]
- Test data that is perfectly regular cannot expose an assumption of regularity | "Regular spacing hides bugs" | .claude/skills/data-visualization/VALIDATION.md:151 [ok]
- The shape of a failure tells its class of cause; and where the log ends is not where the work stopped | "**Deterministic failure** (first N succeed, last M fail) → Infrastructure bottleneck (NAT, VPC endpoint)" | .claude/skills/error-investigation/SKILL.md:501 ("Execution Time ≠ Hang Location": same file :494) [ok]
- That a thing exists does not show it has the wanted shape; a create-if-absent passes silently on a thing of another shape | "Table exists with **different schema** → **No-op (skip)** ❌" | .claude/skills/database-migration/MYSQL-GOTCHAS.md:25 [ok]

## From T2-39-ss-automation

- An experience record holds task, approach, outcome and context, plus counts of how often it was used and how often it worked | "Record consistently: Log all task outcomes, not just successes" | .claude/skills/reasoningbank-intelligence/SKILL.md:199 [ok]
- Learned patterns are audited and old ones expire | "Review periodically: Audit learned patterns for quality" | .claude/skills/reasoningbank-intelligence/SKILL.md:202 [ok]
- A new run is judged by how close it is to past runs that succeeded; the verdict is "likely success" or "needs review" | "Judge whether a trajectory was successful" | .claude/skills/reasoningbank-agentdb/SKILL.md:154 [ok]
- Sources are ranked by reliability, with a model's answer last | "ChatGPT/AI**" | .claude/skills/research/SKILL.md:149 [ok]
- Five layers of "correct": syntactic, semantic, boundary, configuration, intentional | "Intentional**: Usage matches designed purpose" | .claude/skills/research/SKILL.md:297 [ok]
- The instrument can record a state other than the one a person sees; a capture carries its own sanity signs | "Full-page screenshots capture **DOM state**, not **visual state**." | .claude/skills/sameness-testing/screenshot-protocol.md:9 [ok]
- What is observed depends on the identity observed as | "Many platforms show DIFFERENT content to logged-in vs logged-out users." | .claude/skills/social-media-scraping/SKILL.md:56 [ok]
- A skill names the dated incident or test series it was drawn from | "**Source**: Extracted from PDF S3 upload timeout investigation (2026-01-05)" | .claude/skills/infrastructure-verification/SKILL.md:44 [ok]

## From T2-40-ss-automation

- A hypothesis comes before research, and evidence collection comes before validating or proving | "hypothesis is required before research" | .claude/specifications/workflow/2025-12-27-thinking-tools-for-metacognitive-awareness.md:130 [ok]
- Understanding and telling are two acts: explaining is understanding first, then communicating | "`/explain` = understand → communicate. Separate internal understanding from external communication." | .claude/specifications/workflow/2025-12-27-thinking-tools-for-metacognitive-awareness.md:74 [ok]
- Notes rise in three steps from a dated entry to a rule: journal, abstract, evolve | "📚 Evolution (Periodic): /journal → /abstract → /evolve" | .claude/specifications/workflow/2025-12-27-feedback-loop-documentation-with-metacognitive-awareness.md:188 [ok]
- An investigation records what was checked and ruled out, not only what was found | "Shows what was ruled out (prevents re-checking)" | .claude/specifications/workflow/2025-12-24-bug-hunt-command-for-investigating-various-types-of-bugs.md:526 [ok]
- Several hypotheses are held at once, ranked by likelihood, and each ends eliminated, confirmed or uncertain | "Prevents confirmation bias (test multiple hypotheses)" | .claude/specifications/workflow/2025-12-24-bug-hunt-command-for-investigating-various-types-of-bugs.md:531 [ok]
- Test the thing that ships, in the place it runs; passing tests on the source say nothing about the package | "Root cause: Unit tests validated source code, not deployment package" | .claude/specifications/workflow/2025-12-29-implement-test-workflow-to-reduce-false-positive-deployment.md:19 [ok]

## From T2-41-ss-automation

- Stated confidence may not exceed the strongest layer of evidence actually reached | "Never claim "High confidence" without strong evidence (Layer 3+) or ground truth (Layer 4)" | .claude/validations/2026-01-03-validate-requires-progressive-evidence.md:515 [ok]
- A check record lists the layers it did NOT check, why, and the command that would check each | "documenting BOTH what was verified AND what remains unverified" | .claude/validations/2026-01-03-validate-requires-progressive-evidence.md:139 [ok]
- Three allowed reasons to stop before ground truth: conclusive earlier, ground truth unreachable (say why), counter-evidence found | "Applied one of three valid stop conditions" | .claude/validations/2026-01-03-validate-requires-progressive-evidence.md:412 [ok]
- Weak evidence of absence gives the verdict "inconclusive", which is not "false" | "Conclusion: 🤔 INCONCLUSIVE (not FALSE)" | .claude/validations/2026-01-03-validate-requires-progressive-evidence.md:382 [ok]
- A check record has three evidence parts: supporting, contradicting, missing | "### Missing Evidence" | .claude/validations/2025-12-25-research-command-works.md:65 [ok]
- A later step succeeding proves the earlier data exists and has the right shape, not that its values are right | "Yes for STRUCTURE, No for ACCURACY" | .claude/validations/2026-01-03-aurora-data-populated-from-pdf-success.md:296 [ok]
- A compound claim is split and each part gets its own verdict | "**Claim Breakdown**:" | .claude/validations/2026-01-04-dbs-pdf-regeneration.md:69 [ok]
- A correction keeps three things: the old belief, the true state, and why the confusion arose | "### Why the Confusion?" | .claude/validations/2026-01-03-precompute-running-at-533am.md:345 [ok]
- A "constraint" here is a restriction learned from experience, kept with how it was learned, what breaks, and how to handle it | "- **Source**: [How we learned this]" | .claude/specs/README.md:244 [ok]
- Kinds of knowledge are layered by how often they change (rarely, quarterly, monthly, weekly, per session) | "| **Layer 2**" | .claude/validations/2025-12-25-thinking-process-architecture-integration.md:314 [unchecked]

## From T2-42-ss-automation

- A claim check is a record with a fixed form: the claim in the asker's words, its type, a status, then evidence for, evidence against and evidence missing as three separate lists. | "### Missing Evidence … **What we couldn't verify** … **Why it doesn't affect validation**" | .claude/validations/2026-01-05-error-loading-data-detected-patterns.md:117 [ok]
- Confidence is given with what the remaining doubt consists of, not only a level. | "**Why not 100%**: Theoretical possibility of undocumented features" | .claude/validations/2026-01-05-input-transformer-timezone-config.md:213 [ok]
- A chain can pass in the usual case by coincidence, because a default happens to be right; it must be tried with a case where the default is wrong. | "✅ Appears to work (but only by coincidence)" | .claude/validations/2026-01-04-nightly-scheduler-workflow-chain.md:322 [ok]
- "Succeeded" with zero work done is its own state, and nothing raises it unless it is looked for. | "❌ No error raised (zero reports is valid state)" | .claude/validations/2026-01-04-nightly-scheduler-workflow-chain.md:353 [ok]
- An error message is evidence about the request that was made, not about the world: "unknown column" came from a wrong name and was read as "the column does not exist". | "This misled investigation into thinking columns didn't exist" | .claude/validations/2026-01-04-pdf-columns-storage-location.md:68 [ok]
- A correction of someone's understanding says what they got right, then what they got wrong, then the corrected model. | "### What You Got Right ✅ … ### What You Got Wrong ❌ … ### Correct Mental Model" | .claude/validations/2026-01-04-pdf-generation-two-path-understanding.md:191 [ok-elsewhere]
- A misconception is recorded with the reasons it arises, and similar ones are queued to be checked. | "## Misconception Origins … Tight integration creates illusion of requirement" | .claude/validations/2026-01-09-google-apps-script-required-for-automation.md:346 [ok]

## From T2-43-ss-automation

- The model is not offered a slot for data that does not exist, because the slot itself invites invention | "If placeholder not in template, LLM doesn't try to use it." | docs/ONBOARDING_PROMPT_ENGINEER.md:329 [ok]
- What is missing is said to be missing in the material given to the model | "Missing data is acknowledged, not hidden." | docs/ONBOARDING_PROMPT_ENGINEER.md:547 [ok]
- A run has two answers kept apart: whether it ended, and how it ended (near D9) | "`status: completed` = Workflow finished running" and "`conclusion: success` = Workflow achieved its goal" | docs/deployment/CI_CD_PIPELINE_ANALYSIS.md:529-530; docs/deployment/MONITORING.md:118 [unchecked]
- The thing released must be the very thing that was tested, not a rebuild of it (near D10) | "What you test in staging is EXACTLY what deploys to prod" | docs/deployment/CI_CD_PIPELINE_ANALYSIS.md:475 [ok]

## From T2-44-ss-automation

- A stand-in proves the path, not the judgement; a report says which was tested | "Good for flow testing, not quality testing" | docs/linkedin/TEST_RESULTS.md:489 [ok]
- A status report sorts its claims by the evidence behind them: tested, code exists but not run, needs testing | "The system **PROBABLY CAN** (code exists, mocks tested):" | docs/linkedin/TEST_RESULTS.md:795 (also :592-623) [ok]
- Each rung of the evidence ladder states what it catches, what it misses and what it costs; building climbs weak to strong, debugging descends strong to weak | "Bug investigation (reverse order):" | docs/frontend/UI_PRINCIPLES.md:1598 (matrix at :1580-1587) [ok]
- Test a stated property over generated cases, not over chosen examples | "generate random test inputs and verify invariants always hold" | docs/frontend/UI_PRINCIPLES.md:451 [ok]
- Tidy inputs hide faults; test on irregular ones | "Regular spacing hides domain mismatches" | docs/frontend/UI_PRINCIPLES.md:1396 [ok]
- Showing a possibly stale view first is a declared choice, forbidden where staleness is dangerous | "Financial transactions (stale data dangerous)" | docs/frontend/UI_PRINCIPLES.md:386 [ok]

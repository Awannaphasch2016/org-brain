# 15. The manual

- Poles: the question in hand | the route to its answer
- Question: For the question I have in hand, what are the steps to its answer, in order, and which passage in another book justifies each step?
- Opening quote: "if I say task A and you keep picking path A, B, C when it can be done in just path A, there's a level where I have to debug all the time. I don't want that." | karant/docs/agents/routes.md:3-5
- After reading: A reader with a question in hand can find its one route, follow the steps in order, check each step against the passage it cites, and file the absence when no route exists.
- Uses words from: 0, 1, 2, 3, 4, 5, 6, 8, 12, 13
- Parts: A. Using the manual (15.1 to 15.2) · B. Reading and the dictionary (15.3 to 15.6) · C. Notes (15.7 to 15.8) · D. Doing the work (15.9 to 15.14) · E. When something is wrong (15.15 to 15.17) · F. Keeping the manual (15.18 to 15.19)

## Sections

### 15.1 One kind of question has one route
- Asks: I have a question in hand. Which steps do I follow, and how will anyone know afterwards which way I went?
- Situation: Someone is asked for the same thing a third time and does it a third way. Whoever asked must now work out which way was taken before they can trust the result.
- Structure: 1. Say the question in plain words; the contents table of this book lists questions, not route names, so no route name has to be known first (Book 0). 2. Find the one route whose Asks line matches; if two seem to match, say which one was taken and why, ask when unsure, and let the person overrule the choice (Book 3). 3. Follow its steps in order; each step names the passage that justifies it, so a step can be checked without trusting this book (Books 1 to 14). 4. Name the route in what is handed back, so the receipt says which way was taken (Book 4). 5. If no route matches, go to 15.2. Underneath: a route says when and why; the command or tool a step names says how, and the first only calls the second.
- Arrives at: route (new; from Karant; Karant's table gives one "door" per class of task, and this book widens the word from one door to the ordered steps behind it)
- Ideas: b15-006, b15-007, b15-023
- Gaps: F5, A16
- Sources: karant/docs/agents/routes.md:1-28; karant/docs/agents/routes.md:40-48; ss-automation/docs/PROJECT_CONVENTIONS.md:158; ss-automation/.claude/commands/decompose.md:139-167
- Analogy: "the operator's one door" | karant/docs/agents/routes.md:1
- State: part: a few single entries are named in rules today (a decision record is written only through the ob command, and a hook refuses a direct edit). There is no table from question to route, and nothing handed back names its route.
- Links: 15.2; 15.18; Book 4 (receipt); Book 12 (how strongly each route is enforced)

### 15.2 A question with no route is filed, never improvised
- Asks: Nothing in this book matches what I have to do. What now?
- Situation: A new kind of task arrives. The one doing it makes up a way. It works once, and nobody else ever learns that the way exists or that it was made up.
- Structure: 1. Check that no route really fits: test the question against the existing routes, and prefer extending one to adding one (15.1). 2. Before acting, file the absence as a dated record: what was asked and that no route existed. It records the noticing, so a later route does not make it untrue (Book 1). 3. Do the work by the nearest justified steps, saying at each step which passage it leans on; where a step is not known, say so and ask, and never invent one (Book 2). 4. Write down how it was done as a note (15.7). 5. When the same question has come back, write the route (15.18). The place where absences are filed carries one worked example, so that the first one to file does not face an empty form.
- Arrives at: the route-gap route (new; from Karant; a route's name, not a dictionary entry; Karant's words are "ROUTE GAP")
- Ideas: b15-002, b15-018
- Gaps: F5
- Sources: karant/docs/agents/routes.md:5-7; karant/docs/agents/routes.md:44-46; karant/docs/record/gaps.jsonl:314; ss-automation/.claude/evolution/2026-01-03-metacognition-phase2-phase3-complete.md:19
- Analogy: none
- State: planned: Org Brain has no place where a missing route is filed. One near case is built: a blocked read of an old session transcript is logged as a tool gap (decision CD-069).
- Links: 15.1; 15.7; 15.18; Book 1 (a noticed absence is a record)

### 15.3 A passage is found by the question it answers
- Asks: Where is the passage that answers my question, and how much of it must I read?
- Situation: A reader knows what they want to ask but not what the answer is called. Searching for a word finds nothing, and reading everything costs a day.
- Structure: 1. If you have a word, open its dictionary entry; its Book line names the book that introduces it (Book 0). 2. If you have a question, read the contents table at the head of the likeliest book: every line gives a section, the question a reader brings to it and the word it arrives at, and every document in a set says when to use it (Book 0; the form is shown in Book 1). 3. Read in three depths and stop at the first that answers: the line in the table, the section, the passages the section cites (Book 0). 4. If you arrived by a citation, read that one passage; it is written to make sense to someone who arrives there alone (15.5). 5. Planned: for one kind of reader, follow a reading path, a named order of passages ("read A first, then B, then C").
- Arrives at: reading path (new; from Org Brain; the owner's phrase of 22 Dec 2026; reading in depths is borrowed from interface design, where it is called progressive disclosure)
- Ideas: b15-020, b15-028, b15-039
- Gaps: H2, A11
- Sources: org-brain/docs/vocabulary-stage/ENTRY-FORM.md:94; org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:75; ss-automation/SETUP_SUMMARY.md:16; agent-kernel-mcp/resources/.claude/skills/README.md:295
- Analogy: "It's going to be more like encyclopedia, but are well organized into into books" | org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:75
- State: part: the dictionary, its links and a contents table with a question on every line are built (Book 1 shows them). Reading paths are planned; the owner marked them as later on 22 Dec 2026.
- Links: 15.4; 15.5; Book 0

### 15.4 A newcomer does one small thing end to end before any real one
- Asks: I have just arrived in work I do not know. What do I do first, and in what order?
- Situation: A new session, or a new person, starts on a real task at once. It works under the wrong name, uses the wrong word for a thing and takes a path that was closed last week, and the first real task carries all three mistakes.
- Structure: 1. Find out who you are here and join under that name before anything else (Book 1). 2. Check that you can reach what the work needs: tools, access, setup (Book 5). 3. Read in a fixed order: the dictionary before naming anything, then the rules that bind your kind of work, then the known pitfalls (Book 0; Book 3; Book 2). 4. Do one trivial task from start to finish through the real routes, naming the route used at each step (15.1; Book 4). 5. Only then take one real task. 6. Write down what was unclear or hard, and put it back into this route (15.19).
- Arrives at: the joining route (new; from SS Automation; a route's name, not a dictionary entry)
- Ideas: b15-013, b15-014
- Gaps: H1
- Sources: ss-automation/.claude/commands/onboard.md:42; ss-automation/.claude/commands/onboard.md:788-799; org-brain/docs/agent-bus/README.md:54-63; karant/docs/agents/harness-handover-card.md:14-22
- Analogy: none
- State: part: built as rules: a session finds out which platform agent it is and joins the bus first, and reads the dictionary before naming anything. Not built: a fixed reading order, the trivial first task, and feeding a newcomer's trouble back.
- Links: 15.3; 15.14 (taking over is arriving with a brief); 15.19

### 15.5 A citation is an address that carries its name
- Asks: How do I point at a passage so that a reader a year from now lands on the same words?
- Situation: A report says "see option 2" and "per the third finding". The page it pointed into is rewritten, the numbers now mean something else, and the report quietly cites the wrong thing.
- Structure: 1. Cite the passage, not the file: book, section and the passage's fixed address, as law and scripture are cited (Book 0). 2. On first use give the address together with the name of what it points to; after that the name carries the sentence (Book 0). 3. Make the citation a link to the paragraph it cites, by the owner's ruling (Book 0). 4. Never put a number that is good on one page only into a lasting record: the next page reuses it (Book 1). 5. Cite a source outside the books by repository, path and line at a named commit, and quote it word for word (Book 2). 6. Check that the link leads to exactly one passage before sending.
- Arrives at: the citing route (new; from Org Brain; a route's name, not a dictionary entry; borrowed from legal and biblical citation, by the owner's ruling)
- Ideas: none
- Gaps: H3
- Sources: org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:71; org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:90; karant/CONTEXT.md:3961-3963; karant/preferences/self-describing-references.md:10-12
- Analogy: "Just reference the book like how they do with law and bible to cite from source" | org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:71
- State: planned: citing by fixed address is decided as a direction, and that a citation is a link to its paragraph is ruled. Whether every paragraph carries a visible number is not settled. Today a book links only to dictionary entries and to its own sections.
- Links: 15.3; 15.13; Book 0

### 15.6 A word changes in the dictionary first, and everything tied to it is read again
- Asks: The word I need is missing, or is being used in two ways. How do I add or change its entry?
- Situation: A builder needs a name for a new table, picks a word that sounds right and ships. A month later the word means one thing in the code and another in the books, and nobody can say which is wrong.
- Structure: 1. Look the word up, and its neighbours; a word listed under Avoid is not used (Book 0). 2. If the word is missing or used two ways, stop before building on it and settle it with the owner, who rules on conflicts (Book 3). 3. Say which it is: borrowed with its meaning and its field named, narrowed with the narrowing stated, or coined; a borrowed word is never redefined (Book 0). 4. Write the entry in the fixed form, every labelled line once: a definition of one or two sentences, Book, Is a, Differs from, Avoid, In code, From; link only to words of the same book or an earlier one (Book 0). 5. Run the dictionary checks and the vocabulary lint (Book 12). 6. If the definition, Is a or Differs from changed, read again every entry, book section and place in code tied to it, and confirm each one (Book 2). 7. Ship the entry in the same change as the work that needed it (Book 4).
- Arrives at: the dictionary-entry route (existing; from Org Brain; a route's name, not a dictionary entry; the practice is carried today by the domain-modeling skill)
- Ideas: none
- Gaps: A1, A14, C6
- Sources: org-brain/docs/vocabulary-stage/ENTRY-FORM.md:38-63; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:98-109; org-brain/.claude/skills/domain-modeling/SKILL.md:44-66; org-brain/CLAUDE.md:46-51
- Analogy: none
- State: part: built: the entry form, the dictionary check script with its seven checks and its confirm step, and the vocabulary lint. Not built: nothing runs the dictionary check by itself on every change (gap F4), and the line that says borrowed, narrowed or coined is agreed and not yet written on the entries (gap A1).
- Links: 15.5; 15.19; Book 0; Book 12

### 15.7 A note is written at once, with its kind and its reason
- Asks: In the middle of work I have just noticed, decided or fixed something. Where do I write it, and how, so that it is neither lost nor mistaken for settled knowledge?
- Situation: Deep in a task, someone finds out why a thing failed and means to write it up afterwards. By the time the task is done the reason has faded, and the next one to meet the failure starts from nothing.
- Structure: 1. Write the note at once, in a few minutes, while the reason is fresh; a note is what was noticed, good enough to get through, and it binds nobody (Book 2). 2. Give it one kind from a closed list, each kind with its own short template: a choice between options; a failure and its fix; something that could be used again; an observation about how the work goes (Book 2; Book 1 for the closed list). 3. If the kind is guessed from the words, say the guess and how sure it is; when unsure, ask, and never file under a guess (Book 2). 4. Put in the reason, the evidence (the error text, the number) and what did not work; the reason is the part most often left out (Book 2). 5. Date it and never edit it afterwards; a correction is a second note (Book 1). 6. Decide when it is made how long it must last, by what it is; a note that a lasting record points to is kept somewhere at least as lasting (Book 13). 7. For a piece of work on the bus, the dated progress entries on the work item are the journal today.
- Arrives at: journal (new; from SS Automation; the owner confirmed its `/journal` command as the tool he meant; tradition: Andy Matuschak's working notes, where a daily working log stands beside lasting notes)
- Ideas: b15-009, b15-010, b15-011
- Gaps: G7, B10, C10
- Sources: ss-automation/.claude/commands/journal.md:36-72; ss-automation/.claude/commands/journal.md:151-203; ss-automation/.claude/commands/journal.md:848-858; ss-automation/.claude/journals/README.md:1-93
- Analogy: "Think of journals as lightweight, fast decision logs" | ss-automation/.claude/journals/README.md:5
- State: planned: Org Brain has no journal with kinds and templates. Built today: dated, append-only progress entries on a bus work item, lesson records and decision records. A store for the journal is built with its first reader, by the owner's ruling of 22 Dec 2026 on new tables.
- Links: 15.8; Book 2 (note and knowledge); Book 1 (record); Book 13 (how long a thing must last)

### 15.8 A note becomes knowledge only when it has come back
- Asks: This note has come back, or something now depends on it. What does it become, and who makes it binding?
- Situation: A journal fills with good notes that nobody reads again. The same failure is noted four times by four sessions, and each time it is fixed as if it were new.
- Structure: 1. Review the journal on a fixed rhythm and mark the notes that have come back or been used; a note seen once stays a note (Book 2). 2. Ask of each marked note what would make it untrue; the answer says what kind of writing it must become (Book 1). 3. Place it by questions asked in a fixed order: a choice that changes a rule becomes a decision record; a failure seen more than once becomes a lesson record; a way of working used several times becomes a route here or a skill; a meaning becomes a dictionary entry (15.6); a statement of how things are goes to the book that owns the subject (Book 2; Book 3). 4. Carry the evidence across: the dated runs that showed it and what they cost; a technique with no run behind it does not enter (Book 2). 5. Record where the knowledge came from (Book 1). 6. Nothing binds until someone with the authority promotes it (Book 3). 7. Leave the note as written and add a line saying what it became (Book 1). 8. Move anything a lasting record now cites to a place at least as lasting (Book 13).
- Arrives at: the graduation route (new; from SS Automation; a route's name, not a dictionary entry; SS Automation says a note "graduates", and Org Brain's word for the act that makes it binding is "promote")
- Ideas: b15-003, b15-005, b15-021, b15-035
- Gaps: G7, E6, B10
- Sources: ss-automation/.claude/journals/README.md:79-91; karant/docs/agents/storage.md:7-25; ss-automation/.claude/explorations/2025-12-25-skills-vs-mcp-modularity-principles.md:691-709; org-brain/knowledge/decisions/CD-014.md:13
- Analogy: "Graduation path" | ss-automation/.claude/journals/README.md:24
- State: part: built: a closure report proposes lessons, the owner promotes one by merging a pull request, and a lesson binds only once a decision promotes it. Planned: journal notes graduating, the review rhythm, and the line on a note that says what it became.
- Links: 15.6; 15.7; 15.18; Book 2; Book 3 (promote); Book 13

### 15.9 A person is asked only what is theirs, with everything needed to answer
- Asks: I have reached something that is a person's to decide. What do I put in front of them?
- Situation: A builder stops and asks "which approach should I use?" The person cannot tell what the question is about, what turns on it or how to answer, and either guesses or asks three questions back.
- Structure: 1. Decide whether it is theirs at all: a person is asked about intent, about anything outward-facing or hard to undo, and about a step marked decided by a person only; how a thing is built stays with the builder (Book 3; Book 4). 2. If the work can go on, do not stop: record a default marked Proposed, build on it and list it for the person; not yet answered is not the same as accepted (Book 3). 3. Write the ask in three passes: the situation, then the things involved and what each one is, then the question with its options (Book 6). 4. Give each option a name, a one-line cost and the way to pick it; say which one you recommend and mark that as yours (Book 2). 5. When asking for approval of work, show the requirement and the criteria that can fail, with the evidence for each, and not the steps of building (Book 4). 6. Check that the message stands on its own before sending (Book 6). 7. An answer that arrives by a side channel is a claim until it is confirmed where decisions are recorded (Book 2; Book 3).
- Arrives at: the decision-brief route (new; from Karant; a route's name, not a dictionary entry; named after Karant's preference file on decision briefs)
- Ideas: none
- Gaps: E5, E8, C8, H4
- Sources: karant/preferences/decision-briefs.md:69-90; karant/preferences/decision-briefs.md:123-144; org-brain/.claude/skills/self-contained-message/SKILL.md:10-29; org-brain/harness/instructions/karant-team.md:19
- Analogy: "the reader is handed a glossary for a book whose title they were never told" | karant/preferences/decision-briefs.md:130-131
- State: part: built: the stands-on-its-own check before every reply, the rule to record a Proposed default in a step that runs in one go, and the mark "decided by a person only". Not built: approval that shows only criteria that can fail (gap E5), and the two states not yet answered and default accepted (gap C8).
- Links: 15.11; 15.13; Book 3; Book 4 (criterion); Book 6

### 15.10 A change carries its way back
- Asks: I am about to change something others rely on. How do I make the change so that it can be undone, and what do I do if it was the wrong change?
- Situation: A large change is run in the wrong project. Sixty files are gone before anyone notices, and for an hour nobody can say what is lost for good and what can be restored.
- Structure: 1. Before a large change, confirm where you are: which project, which branch, which store (Book 5). 2. Write the proposal, and say plainly that it is a proposal and not the change itself: the intent, the kind of change, the risk, what it breaks, the checks a reviewer runs, the way back, and the numbers that will count as success (Book 4). 3. Make the change through the one route for changes, on a branch and never straight onto the main line; a person, or a rule the owner made, decides the merge (Book 3; Book 4). 4. Run the checks before sending (15.12). 5. If it went wrong, stop; list every change made; sort each into keep, discard or restore; say what can be recovered and what cannot; restore; then write the note (15.7). 6. Nothing is put right by editing what was recorded; the correction is a new record (Book 1).
- Arrives at: the change route (new; from SS Automation; a route's name, not a dictionary entry; Karant's nearest word is "changework")
- Ideas: b15-004, b15-037, b15-038
- Gaps: none
- Sources: ss-automation/.claude/analyses/2026-01-04-architecture-diagram-changes.md:36; ss-automation/.claude/specifications/workflow/2026-01-03-add-pdf-generation-to-sqs-workers.md:534; ss-automation/.claude/validations/2026-01-02-wrong-directory-damage-assessment.md:280-292; karant/docs/agents/changework.md:27-37
- Analogy: none
- State: part: built: work on a branch, a pull request, the checks run before pushing, and a merge by a person or where the owner allowed it. Not built: a written way back and success numbers on a change, and the sorting of damage as a named step.
- Links: 15.7; 15.12; Book 4; Book 1

### 15.11 Work is revised against one judge until it passes or the rounds run out
- Asks: My work has been judged and it fell short. How do I revise it without chasing the judge or fooling myself?
- Situation: A writer revises after every comment. Round after round the score wanders, the best version is buried under later edits, and in the end the last version is sent because it is the last.
- Structure: 1. Name one grader with a fixed set of measures before starting, and never change it during the run (Book 8). 2. Keep a copy of every version (Book 1). 3. Each round, three independent copies of the grader score the same version without seeing each other or earlier rounds; the middle score counts for each measure (Book 2; Book 8). 4. Stop when every measure reaches the pass mark or the round limit is reached, whichever comes first (Book 4). 5. Otherwise revise in a fixed order: measures below the mark, then findings raised by two or more, then the rest; fix what the author can fix, and where a finding needs the owner's choice record a Proposed default (15.9). 6. Never change the criteria to make the work pass (Book 4). 7. Keep the version with the highest total, the earliest on a tie; the unrevised first version can win. 8. Report the scores for each round and why the run stopped, and say plainly when the mark was not met (15.13).
- Arrives at: the grade-and-revise route (existing; from Org Brain; a route's name, not a dictionary entry; the harness skill is named grade-refine-loop)
- Ideas: none
- Gaps: D4, D8, G4
- Sources: org-brain/harness/skills/grade-refine-loop/SKILL.md:46-65; org-brain/harness/skills/grade-refine-loop/SKILL.md:67-94; org-brain/harness/skills/grade-refine-loop/SKILL.md:96-100; org-brain/harness/skills/grade-refine-loop/SKILL.md:102-113
- Analogy: none
- State: built: the skill is loaded by the product's steps, and the round limit is a setting of each step.
- Links: 15.9; 15.12; 15.13; Book 8 (grader, calibrated grader); Book 11 (kinds of trying again); Book 14

### 15.12 Done is said only from a check that ran
- Asks: May I say this is done?
- Situation: The code reads right, the document has every heading, the command returned without an error. "Done" is reported. The thing does not work, because nobody ran it.
- Structure: 1. Find the criterion written before the work began and the named check that goes with it; if there is none, say so, because done cannot be claimed without one (Book 4; Book 2). 2. Run the check; reading a thing is not running it (Book 2). 3. Give each criterion one of the fixed results (met, partly met, not met) with its evidence beside it; a check you could not run is reported as not run, with the reason, and never as passed (Book 2; Book 1). 4. A partial result on a condition that matters counts as not met (Book 2). 5. For a claim about all of something, count all of it and report "X of Y checked" (Book 0; Book 2). 6. Go down the list of shortcuts, each of which must stay unticked: only saw that the code exists, only read it, assumed it; if any is ticked, stop and run the thing (Book 2). 7. Do not be your own judge where another is named: stopping is not finishing, and only a judge other than the doer makes the work verified (Book 4; Book 2). 8. Say done only with the receipt: which check, which run, what it showed (Book 4).
- Arrives at: the done-check route (new; from Karant and SS Automation; a route's name, not a dictionary entry; Karant's name for the rule is never-claim-completion)
- Ideas: b15-034
- Gaps: D9, D6, D7, D8, C4
- Sources: karant/docs/agents/routes.md:23; ss-automation/.claude/checklists/behavioral-verification-layer4.md:152-163; org-brain/harness/instructions/karant-team.md:21; org-brain/harness/skills/evaluate-acceptance/SKILL.md:19-24
- Analogy: "A finished line is not a delivered obligation." | karant/CONTEXT.md:951-952
- State: part: built: the three results in an acceptance report with approved tests as the only evidence; a check not run reported as not run; the stop reason "verified" given only by a judge other than the run. Not built: a record that says, for each kind of work, which check makes "done" true (gap D9).
- Links: 15.11; 15.13; Book 2; Book 4 (criterion, receipt, stop reason)

### 15.13 A report says what was decided alone and what was not checked
- Asks: The work is checked. What must my report carry, so that the reader can correct what I never asked them?
- Situation: A tidy report arrives: a verdict and three points. The reader approves. The most important choice in the work was made silently on the way, and the reader never learns there was a choice.
- Structure: 1. Lead with the answer, or with the decision that is needed (Book 6). 2. Say what was done and name the route taken for each part (15.1; Book 4). 3. Keep facts, assumptions and recommendations apart; each fact carries its source and each number its date (Book 2; Book 0). 4. Name the choices made alone: for each, the fork, the branch taken and the branch not taken; when there were none worth naming, say so in one line (Book 3). 5. List what was not checked and what could not be established, and why; absent, zero and "I could not look" are three different facts (Book 2). 6. List the Proposed defaults that wait for the person (15.9). 7. Explain or remove every id and internal label, and cite by address with name (15.5). 8. Run the stands-on-its-own check, then send (Book 6).
- Arrives at: the report route (new; from Karant; a route's name, not a dictionary entry; Karant's heading is "the forks resolved alone")
- Ideas: b15-033
- Gaps: E8, C5, C7
- Sources: karant/preferences/decision-briefs.md:170-197; karant/docs/record/settings-sync-recon-2026-0921.md:905; org-brain/.claude/skills/self-contained-message/SKILL.md:10-29; org-brain/.claude/skills/investigate-run/SKILL.md:53-61
- Analogy: "A report is a compression built around a decision the agent already knows how to pose" | karant/preferences/decision-briefs.md:176-177
- State: part: built: the stands-on-its-own check, the three-part investigation report that says what was not checked, and the list of Proposed decisions at the end of a grading run. Planned: every report naming the choices made alone (gap E8).
- Links: 15.5; 15.9; 15.12; 15.14; Book 2; Book 6

### 15.14 The one who takes over sees only what was written
- Asks: I am giving this work to someone else, or leaving it. What must they receive, so that nothing is lost and no two of us act at once?
- Situation: A session ends in the middle of a task with everything in its head. Its successor reads the last message, guesses the rest and repeats an action that had already been taken.
- Structure: 1. Assume the receiver sees only what you write: what is known in one conversation reaches nobody else except by an explicit act (Book 6). 2. Write the brief: the goal and why; where the work is; the criteria and how to check each one; what not to touch (Book 4; Book 6). 3. When leaving, add the decisions already made, what is outstanding, and every open item with a named owner and a next step (Book 3; Book 4). 4. Record progress before and after every outside action, so the receiver sees what was already done and does not do it twice (Book 1). 5. The receiver restates the task in its own words before accepting, and the restatement is kept (Book 6). 6. Change over in one step, so that two never act as the same one; the giver stays ready until the receiver is seen working (Book 1; Book 5). 7. When no receiver is waiting, bring the lasting profile up to date, finish or park each claimed item, and end the session on purpose (Book 13). 8. When a part was given out and comes back, read the result and run the checks before accepting it (15.12).
- Arrives at: the handover route (existing; from Org Brain; a route's name, not a dictionary entry; the bus's word is "handoff" and Karant's is "handover")
- Ideas: none
- Gaps: S7, B11
- Sources: org-brain/docs/agent-bus/README.md:104-118; org-brain/docs/agent-bus/README.md:120-131; org-brain/harness/instructions/team-lead.md:39-44; org-brain/harness/skills/write-closure-report/SKILL.md:16-19
- Analogy: "Calling it back is rehiring it." | org-brain/GLOSSARY.md:29
- State: part: built for a platform agent's session: a handoff in tracked steps that the bus checks itself, putting a platform agent to rest, the brief template for subagents, and the closure report's handed-over items with an owner each. Not built: nothing measures that the work showed no gap across the change (gap S7).
- Links: 15.4; 15.12; 15.13; Book 6; Book 13

### 15.15 When two rules conflict, the declared order decides and a tie goes to a person
- Asks: Two rules both apply and they say different things. Which do I follow, and what do I record?
- Situation: The customer's answer in a meeting contradicts the signed scope. The builder quietly follows the newer one. At acceptance nobody can say who allowed the scope to change.
- Structure: 1. Check that both really apply: the same subject, inside the same scope (Book 0; Book 3). 2. Sort each by kind: a rule about how work is done (a standard) stands outside the order and no source overrides it; only a decision of the owner waives it (Book 3). 3. For what a project must contain, apply the declared order: the frozen scope, then a person's approved decisions for that project, then approved reusable knowledge, then a model's suggestion, which is only a proposal; a later source never overrides an earlier one (Book 3). 4. Inside one level the declared priority decides; two of equal priority are reported and never merged (Book 3). 5. On a fact the more direct observation wins; on a value the person in charge does (Book 2; Book 3). 6. Record the conflict as a conflict, take it to the person, and follow the higher rule until they rule; never accept the lower one silently (Book 3; Book 4). 7. If the order itself is silent, a rule is missing: file it (15.2).
- Arrives at: the precedence route (existing; from Org Brain; a route's name, not a dictionary entry)
- Ideas: none
- Gaps: F6, C3
- Sources: org-brain/knowledge/guidelines/precedence-and-conflicts.md:6-13; org-brain/knowledge/guidelines/precedence-and-conflicts.md:17-19; org-brain/knowledge/guidelines/precedence-and-conflicts.md:21-27; org-brain/knowledge/README.md:27-31
- Analogy: none
- State: part: the order is declared in text for a project's sources and for standards. Nothing applies it, and there is no general statement for any two rules (gap F6).
- Links: 15.2; 15.9; Book 3; Book 2

### 15.16 A missing record is a fault only when one was owed
- Asks: I looked for a record and found none. Is something broken, or was there nothing to record?
- Situation: A page shows no approval for a step. One reader takes it as "not approved", another as "the system lost it", and a third fills in "approved" because the next step has started.
- Structure: 1. Say what you searched and how far: an absence means something only inside a stated reach, and "I could not look" is a third answer (Book 2). 2. Ask whether a record was owed: is there an obligation for it, with a due point? (Book 4). 3. No record and nothing owed: nothing is wrong; say "none" (Book 1). 4. No record, and an obligation open past its due point: a fault; report it with the obligation, the due point and today's date (Book 1; Book 4). 5. A record that says "not known", written by an act: that is an answer; show it as Unknown (Book 1). 6. In none of the three cases fill in a value: not "approved", not 0, not a default (Book 1). 7. If no obligation covers records of this kind, the question cannot be answered today; file that as an absence (15.2).
- Arrives at: the absence route (new; from Org Brain; a route's name, not a dictionary entry; Karant's entry for the rule is "explicit state")
- Ideas: none
- Gaps: B7, C7
- Sources: karant/CONTEXT.md:150-154; org-brain/GLOSSARY.md:98-101; org-brain/GLOSSARY.md:231-234; org-brain/.claude/skills/investigate-run/SKILL.md:26
- Analogy: none
- State: part: built: obligations with a due point and a state, and the value Unknown in every closed set. Not built: which kinds of record are owed is not settled kind by kind, so step 2 can be answered today only for what obligations already cover.
- Links: 15.2; 15.17; Book 1 (status, unknown); Book 4 (obligation); Book 2 (reach)

### 15.17 The cause is named with the record that shows it
- Asks: A piece of work failed, went quiet or cost too much. How do I find the cause without guessing?
- Situation: A run stops. Three people offer three causes from memory and from chat. One is acted on. It was not the cause, and the real one strikes again the next day.
- Structure: 1. Do not answer from memory: a confident account produced from habit is not a finding (Book 2). 2. Read the merged story of the work first: every record about it in one timeline, oldest first (Book 1; Book 5). 3. Ask first whether anything is broken at all: work that waits on a person has not failed; say who is waited on and for what (Book 4; 15.16). 4. Match what you see to the named kinds of stop, each with its evidence and its usual next step (Book 4). 5. If the failure is at an outside service, check the layers in a fixed order from nearest to farthest: your own client, your permission, the near network, the far network, the service itself (Book 5). 6. Go deeper only where the story points; read what was recorded and never change it (Book 1). 7. If no named kind fits, read the timeline from the end backwards to the first thing that went wrong. 8. Report in three parts, with the cause and the fix kept apart: what failed; the evidence, with dates, ids and the quoted error; what would fix it and who must act. Say what you did not check (15.13).
- Arrives at: the investigation route (existing; from Org Brain; a route's name, not a dictionary entry; the skill is named investigate-run)
- Ideas: b15-041
- Gaps: C9, E9
- Sources: org-brain/.claude/skills/investigate-run/SKILL.md:8-30; org-brain/.claude/skills/investigate-run/SKILL.md:47-61; ss-automation/docs/AWS_OPERATIONS.md:373 (DO NOT QUOTE: this file holds a plain-text secret)
- Analogy: none
- State: part: built for the product's runs: the script that merges a run's records into one story, and the skill. Not built: the fixed order of layers for an outside service is written nowhere in Org Brain.
- Links: 15.13; 15.16; Book 4 (stop reason); Book 5; Book 2

### 15.18 A route is written from several runs, for a stranger
- Asks: The same question has come back several times. How do I write its route so that someone who was never there can follow it?
- Situation: Someone who did a thing once writes down how. The next one to follow it meets a step that says "check that it looks right", a step only a person with a certain login can do, and a step that fails with nothing said about what to do then.
- Structure: 1. Write a route only from several observed runs; one run gives a reproduction, not a route. Do the thing by hand before turning it into a tool (Book 2). 2. State the question in hand, when to use the route and when not to (15.1). 3. Write the steps in order, and for each one: what it is for, what to do, what to expect, what goes wrong if it is skipped, and what to do when it fails, by symptom (Book 4). 4. Mark each step by who can do it; a step only a person can do is written as a guided sequence and confirmed before anything that cannot be undone (Book 3). 5. Never invent a step; where the present state is not known, say so and find out (Book 2). 6. Give each step the address of the passage that justifies it (15.5); a step with no passage behind it is marked as habit (Book 12). 7. Name what must be in hand before the route starts, and the routes that go with it. 8. Add the real cases it came from, with what each cost. 9. Test it: a stranger runs it without help, and no step needs judgement. 10. Enter it in the contents table and everywhere a reader is sent from, and give it an owner and the date it was last run (15.1; 15.19).
- Arrives at: the route-writing route (new; from SS Automation and Karant; a route's name, not a dictionary entry; SS Automation's word for the written thing is "runbook" and Karant's is "procedure")
- Ideas: b15-001, b15-008, b15-015, b15-017, b15-019, b15-024, b15-026, b15-031, b15-032, b15-036, b15-042
- Gaps: F2, F1
- Sources: ss-automation/.claude/commands/runbook.md:767-796; ss-automation/docs/deployment/RUNBOOK_AURORA_DATA_VERIFICATION.md:7; karant/.claude/skills/wizard/SKILL.md:27-31; ss-automation/.claude/skills/sameness-testing/screenshot-protocol.md:106-108
- Analogy: "one run is an anecdote" | karant/docs/agents/harness-handover-card.md:44
- State: planned: no route of this book is written yet. The nearest built thing is the harness registry's skills, each with a description that says when to use it.
- Links: 15.1; 15.2; 15.8; 15.19; Book 1 (a procedure as a kind of writing); Book 12

### 15.19 A route nobody has run lately is not trusted
- Asks: Is this route still right, and what do I do when it fails under me?
- Situation: A route written in spring names a command that was renamed in summer. It still reads well. The first one to follow it in autumn loses an afternoon, fixes it for themselves and tells nobody.
- Structure: 1. A route is made untrue by the next one who runs it and fails, so each route carries its owner, the date it was last run through and how often it is reviewed, the critical ones most often (Book 1; Book 13). 2. When a step fails under you: finish by the nearest justified steps, note what failed (15.7), and correct the route in the same piece of work (Book 4). 3. When a passage that a step cites has changed, the route is flagged with everything else tied to that passage; read the step again and confirm it (15.6; Book 2). 4. The moments for review are written on the route: after a failure, after a change to what it touches, and on the calendar, with who is responsible and where an overdue review goes (Book 12). 5. A newcomer's trouble goes back into the route they followed (15.4). 6. A route that is no longer current is marked so, with what replaced it, and is kept; it is not deleted (Book 1). 7. Count the routes that only habit keeps, each with what would lift it; the manual is judged by how few remain (Book 12).
- Arrives at: the route-upkeep route (new; from SS Automation and Karant; a route's name, not a dictionary entry)
- Ideas: b15-016, b15-022, b15-027
- Gaps: C6, F4, B8
- Sources: karant/CONTEXT.md:2974-2976; ss-automation/.claude/commands/runbook.md:165-169; ss-automation/.claude/processes/cli-justfile-maintenance.md:26-366; agent-kernel-mcp/assets/skills/README.md:457
- Analogy: "Kept alive by use and deleted when nobody runs it" | karant/CONTEXT.md:2975-2976
- State: planned: the tie check covers dictionary entries and the book sections that link to them today; a route's steps become tied once routes are written with links. No route carries an owner or a last-run date.
- Links: 15.4; 15.6; 15.7; 15.18; Book 12; Book 13

## Fates

b15-001 placed 15.18
b15-002 placed 15.2
b15-003 placed 15.8
b15-004 placed 15.10
b15-005 placed 15.8
b15-006 placed 15.1
b15-007 placed 15.1
b15-008 placed 15.18
b15-009 placed 15.7
b15-010 placed 15.7
b15-011 placed 15.7
b15-012 merged b15-011
b15-013 placed 15.4
b15-014 placed 15.4
b15-015 placed 15.18
b15-016 placed 15.19
b15-017 placed 15.18
b15-018 placed 15.2
b15-019 placed 15.18
b15-020 placed 15.3
b15-021 placed 15.8
b15-022 placed 15.19
b15-023 placed 15.1
b15-024 placed 15.18
b15-025 merged b15-035
b15-026 placed 15.18
b15-027 placed 15.19
b15-028 placed 15.3
b15-029 merged b15-026
b15-030 merged b15-027
b15-031 placed 15.18
b15-032 placed 15.18
b15-033 placed 15.13
b15-034 placed 15.12
b15-035 placed 15.8
b15-036 placed 15.18
b15-037 placed 15.10
b15-038 placed 15.10
b15-039 placed 15.3
b15-040 merged b15-023
b15-041 placed 15.17
b15-042 placed 15.18

## Entries

route | new | 15.1 | The ordered steps from one kind of question to its answer, each step naming the passage that justifies it; one kind of question has one route.
reading path | new | 15.3 | A route whose every step is a passage to read, in a stated order, for one kind of reader (planned).
journal | new | 15.7 | The dated notes one keeps while working, each of a stated kind and none of them binding, from which knowledge is later drawn (planned).

## Disagreements and doubts

- The names of the other seventeen routes (the citing route, the handover route and so on) are names of routes, not dictionary entries. I list only three entries, to keep to "fewest words". If the owner wants every route to have an entry, the Arrives-at lines give the names.
- "Route" is widened from Karant. In `karant/docs/agents/routes.md` a route is one entry point (a "door") per class of task, a table row that names a script. Here it is the ordered steps behind the question, each citing a passage. Rule A1 says a borrowed word is never redefined, so I marked it new, taken from Karant; the owner may prefer "narrowed" or another word. Karant's glossary has no entry for route; its entry for the written thing is "Procedure" (`karant/CONTEXT.md:2974`), which gap B3 places in Book 1. A route is then a procedure whose steps cite.
- Karant lists "runbook", "how-to" and "workflow" as words to avoid for a procedure (`karant/CONTEXT.md:2977-2983`); SS Automation's word for the same thing is "runbook". I used neither as a term.
- Two sources disagree on a dead route. Karant: a procedure is "deleted when nobody runs it". SS Automation: a skill no longer current is marked legacy, not deleted. Org Brain's own rule for knowledge records is append, never rewrite. Section 15.19 follows SS Automation and Org Brain (mark and keep); the Karant line is still used there as the analogy, which may confuse and may need trimming to its first half.
- Reading paths: the transition plan records that the owner marked them as later on 22 Dec 2026 (`org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:93`), while this book's notes name them as a route. I kept the route (15.3) and marked the reading-path step as planned.
- Decision circuit and Jev: noted as later, not planned, as the owner asked. Where it would attach: 15.1 step 2 (which route matches), 15.7 step 3 (guessing a note's kind with a score and acting, asking or stopping by band), 15.8 step 3 (placing a note by questions in fixed order) and 15.15 (which rule wins). Each of these is already written as a closed set of answers, which is what a typed decision needs. The entry form says the same: a decision tree "could branch on it later. No such tree is built in this stage" (`org-brain/docs/vocabulary-stage/ENTRY-FORM.md:65`). The 65 reader notes on this subject in the input carry no idea ids and got no fate.
- Gap F2 cuts against the whole book: knowing a rule is not applying it, and "the fix is always a MECHANISM in the firing path, never restatement of the doctrine" (`karant/CONTEXT.md:3167-3171`). A manual in prose is a restatement unless each route is loaded where the work happens. The fill for F2 says the manual must arrive as checks and, later, skills. The outline writes prose routes and says in each State line what carries the route today; it does not plan the skills.
- Every step cites a book by number only, because no other outline existed when this was written. The numbers follow the "Where" fields of the merged gap list. They must be replaced by section addresses once Books 0 to 14 are outlined, and some will move.
- "Receipt" is leaned on in 15.1, 15.12 and 15.13 and assumed to be defined in Book 4 (gap D9). A word search of all the input files found no idea line that names it, so Book 4 may not have it.
- "Journal" is listed as an entry here. Gap G7 gives note and knowledge to Book 2; if Book 2 also defines journal, it leaves this book's entries.
- Handover or handoff: the bus says handoff, Karant says handover, and neither is a glossary entry. Book 6 has four ideas on it and should settle the word. Section 15.14 also joins two acts, giving out a part (a brief to a subagent) and leaving the whole (a handoff to a successor), because both rest on the same fact: the receiver sees only what was written. They could be two routes.
- Nineteen routes is more than the usual eight to sixteen. The owner and the gap list named eleven; the rest come from Org Brain's harness and session skills (15.11 from grade-refine-loop, 15.17 from investigate-run, 15.9 and 15.13 from self-contained-message and karant-team) and from the input's ideas (15.4, 15.10). First to cut if fewer are wanted: 15.11, which may be a pattern and belong to Book 14; 15.4, which could fold into 15.3; 15.10, which could go to Book 4.
- Harness material left out as not general: the skills that draft, revise and grade the product's own documents (the terms of reference, the plan, the specification, the architecture, the issues, the tests, the delivery and closure papers, the web design specification), the owner's project report, the gate reviewer, the TypeSafe integration notes and the Slack writing rules. They are procedures of the product and belong with Book 7 if anywhere.
- b15-020 has two halves: an explanation names its reader and its form at the top (placed in 15.3), and it ends with things to try. The second half meets the owner's rule of no exercises, so it is not carried.
- b15-006, b15-007 and b15-023 are habits of command interfaces in their sources (say what was inferred, plain words first, an intent layer over a mechanism layer). I read them as habits of picking a route. If the later tools phase gets its own writing, they belong there too.
- b15-004 had no file in the input. I found the words in `ss-automation/.claude/analyses/2026-01-04-architecture-diagram-changes.md` at line 36 and placed it. b15-036 was marked short; the table it names is at `ss-automation/.claude/skills/sameness-testing/screenshot-protocol.md:106-108`.
- b15-041 comes from a file marked as containing a plain-text secret. I did not open it; 15.17 gives the idea in my own words and cites the line the input gave.
- Opening quote: I chose the sentence quoted in Karant's routes file as the sponsor's own complaint, because it is the reason one question should have one route. Two alternatives a writer may prefer: "an act with no route is a ROUTE GAP to file, never an improvisation" (`karant/docs/agents/routes.md:6-7`), and "A passage made untrue by the next person running it and failing." (`karant/CONTEXT.md:2975`), which says what sets this book apart from the others: it is true only while it works.
- Gap B10 names "the time book"; I read that as Book 13 and cite it for how long a note must last.

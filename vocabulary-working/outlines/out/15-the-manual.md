# 15. The manual

- Poles: the question in hand | the route to its answer
- Question: For the question I have in hand, what are the steps to its answer, in order, and which passage in another book justifies each step?
- Opening quote: "if I say task A and you keep picking path A, B, C when it can be done in just path A, there's a level where I have to debug all the time. I don't want that." | karant/docs/agents/routes.md:3-5
- After reading: A reader with a question in hand can find its one route, follow the steps in order, check each step against the section it cites, and file the absence when no route exists.
- Uses words from: 0, 1, 2, 3, 4, 5, 6, 8, 10, 11, 12, 13, 14
- Parts: A. Using the manual (15.1 to 15.2) · B. Reading and the dictionary (15.3 to 15.6) · C. Notes (15.7 to 15.8) · D. Doing the work (15.9 to 15.14) · E. When something is wrong (15.15 to 15.17) · F. Keeping the manual (15.18 to 15.19)

## Sections

### 15.1 One kind of question has one route
- Asks: I have a question in hand. Which steps do I follow, and how will anyone know afterwards which way I went?
- Situation: Someone is asked for the same thing a third time and does it a third way. Whoever asked must now work out which way was taken before they can trust the result.
- Structure: 1. Say the question in your own plain words; the contents table of this book lists questions, not route names, because a reader looks under their own word (0.17; 0.18). 2. Find the one route whose Asks line matches; if two seem to match, say which one was taken and how sure you are, ask when a wrong pick would cost more than the stop, and let the person overrule (11.9; 4.12; 3.7). 3. Follow its steps in order; each step names the section that justifies it, so the step can be checked without trusting this book (0.10; 0.23). 4. Say in the handback which route was taken, beside the receipt that points to the evidence (4.16; 4.20; that the handback names the route is in no section, see the list under Disagreements and doubts). 5. If no route matches, go to 15.2. Underneath: a route keeps to what to do, when and why; the command or tool a step names says how, and the first only calls the second (0.19; 6.16).
- Arrives at: route (new; from Karant; Karant's table gives one "door" per class of task, and this book widens the word from one door to the ordered steps behind it)
- Ideas: b15-006, b15-007, b15-023
- Gaps: F5, A16
- Sources: karant/docs/agents/routes.md:1-28; karant/docs/agents/routes.md:40-48; ss-automation/docs/PROJECT_CONVENTIONS.md:158; ss-automation/.claude/commands/decompose.md:139-167
- Analogy: "the operator's one door" | karant/docs/agents/routes.md:1
- State: part: a few single entries are named in rules today (a decision record is written only through the ob command, and a hook refuses a direct edit). There is no table from question to route, and nothing handed back names its route.
- Links: 15.2; 15.18; 0.17; 0.18; 0.19; 0.23; 3.7; 4.12; 4.16; 4.20 (receipt); 6.16; 11.9; 12.6 (how strongly each route is kept); 12.9
- Leans on: book (0.8); person (1.12); evidence (2.7); ask (4.12); handback (4.16); step (7.7); cost (10.3)

### 15.2 A question with no route is filed, never improvised
- Asks: Nothing in this book matches what I have to do. What now?
- Situation: A new kind of task arrives. The one doing it makes up a way. It works once, and nobody else ever learns that the way exists or that it was made up.
- Structure: 1. Check that no route really fits: look for what already exists before making anything, first in this book and this repository, then in the harness, then outside, and prefer extending a route to adding one (14.29; 10.8). 2. A route that names a helper you do not have is not a missing route: do that step yourself and say so in the handback (no section justifies this; see the list). 3. Before acting, file the absence as a dated note with its case: what was asked, and that no route existed. It records the noticing, so a later route does not make it untrue (6.15; 2.26; 1.1). 4. Do the work by the nearest justified steps, writing at each step which section it leans on; where a step is not known, say so and ask, and never invent one (0.23; 2.9; 4.12). 5. Write down how it was done as a note (15.7; 2.26). 6. When the same question has come back, write the route (15.18; 14.29). 7. The place where absences are filed carries one worked example, so that the first one to file does not face an empty form (no section justifies this; see the list).
- Arrives at: the route-gap route (new; from Karant; a route's name, not a dictionary entry; Karant's words are "ROUTE GAP")
- Ideas: b15-002, b15-018, b04-014, b04-213
- Gaps: F5
- Sources: karant/docs/agents/routes.md:5-7; karant/docs/agents/routes.md:44-46; karant/docs/record/gaps.jsonl:314; ss-automation/.claude/evolution/2026-01-03-metacognition-phase2-phase3-complete.md:19
- Analogy: none
- State: planned: Org Brain has no place where a missing route is filed. One near case is built: a blocked read of an old session transcript is logged as a tool gap (decision CD-069). The rule in step 2 is built as an instruction to the product's step leads.
- Links: 15.1; 15.7; 15.18; 1.1; 2.9; 2.26; 6.15; 6.16; 10.8; 14.29
- Leans on: book (0.8); record (1.1); check (2.8); note (2.26); ask (4.12); handback (4.16); done (4.20); step (7.7); route (15.1)

### 15.3 A passage is found by the question it answers
- Asks: Where is the passage that answers my question, and how much of it must I read?
- Situation: A reader knows what they want to ask but not what the answer is called. Searching for a word finds nothing, and reading everything costs a day.
- Structure: 1. If you have a word, open its dictionary entry; its Book line names the book that introduces it, and every use of the word links there (0.5; 0.7). 2. If you have a question, read the contents table at the head of the likeliest book: every line gives a section, the question a reader brings to it and the word it arrives at; a text says who it is for and when to use it (0.17; 0.18; 0.8). 3. Read in three depths and stop at the first that answers: the line in the table, the section, the sections it cites. What is needed from elsewhere is summarised and linked, so stopping early loses nothing that was promised, and what is not read is not paid for (0.19; 10.6). 4. If you arrived by a citation, read that one passage; it is written for a reader who saw nothing that came before (0.9; 0.10; 0.20). 5. Planned: for one kind of reader, follow a named order of passages, "read A first, then B, then C"; such a path names its reader and that reader's question (0.18; 0.15).
- Arrives at: none (links to route, 15.1)
- Ideas: b15-020, b15-028, b15-039
- Gaps: H2, A11
- Sources: org-brain/docs/vocabulary-stage/ENTRY-FORM.md:94; org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:75; ss-automation/SETUP_SUMMARY.md:16; agent-kernel-mcp/resources/.claude/skills/README.md:295
- Analogy: "It's going to be more like encyclopedia, but are well organized into into books" | org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:75
- State: part: the dictionary, its links and a contents table with a question on every line are built (Book 1 shows them). A named order of passages for one kind of reader is planned; the owner marked reading paths as later on 22 Dec 2026.
- Links: 15.4; 15.5; 0.5; 0.7; 0.8; 0.9; 0.15; 0.17; 0.18; 0.19; 0.20; 10.6
- Leans on: dictionary (0.4); entry (0.5); link (0.7); book (0.8); citation (0.10); planned (0.13); ask (4.12); reading (8.1); cost (10.3)

### 15.4 A newcomer does one small thing end to end before any real one
- Asks: I have just arrived in work I do not know. What do I do first, and in what order?
- Situation: A new session, or a new person, starts on a real task at once. It works under the wrong name, uses the wrong word for a thing and takes a path that was closed last week, and the first real task carries all three mistakes.
- Structure: 1. Find out who you are here and join under that name before anything else; one identity acts through one session at a time (1.13; 1.14; 5.8). 2. Check that you can reach what the work needs: the surroundings, the keys, the permissions; nothing named means nobody may (5.9; 5.15; 3.3). 3. Read in a fixed order: the dictionary before naming anything, then the rules that are in force for your kind of work, then what those before you wrote down; check what you were given before building on it (0.15; 12.3; 13.14; 13.18). 4. Do one small task from start to finish through the real routes, naming the route at each step; reading the rules is not running them, and a small step is cheap to undo (2.8; 10.4; 15.1). 5. Only then take a real unit of work, as a recorded assignment (4.6). 6. Write down at once what was unclear or hard, and propose the change to this route; a person adopts it (14.16; 15.19).
- Arrives at: the joining route (new; from SS Automation; a route's name, not a dictionary entry)
- Ideas: b15-013, b15-014
- Gaps: H1
- Sources: ss-automation/.claude/commands/onboard.md:42; ss-automation/.claude/commands/onboard.md:788-799; org-brain/docs/agent-bus/README.md:54-63; karant/docs/agents/harness-handover-card.md:14-22
- Analogy: none
- State: part: built as rules: a session finds out which platform agent it is and joins the bus first, and reads the dictionary before naming anything. Not built: a fixed reading order, the small first task, and feeding a newcomer's trouble back.
- Links: 15.1; 15.3; 15.14; 15.19; 0.15; 1.13; 1.14; 2.8; 3.3; 4.6; 5.8; 5.9; 5.15; 10.4; 12.3; 13.14; 13.18; 14.16
- Leans on: dictionary (0.4); given (0.16); person (1.12); identity (1.13); check (2.8); reach (2.10); rule (3.18); unit of work (4.3); assignment (4.6); session (5.8); step (7.7); reading (8.1); route (15.1)

### 15.5 A citation is an address that carries its name
- Asks: How do I point at a passage so that a reader a year from now lands on the same words?
- Situation: A report says "see option 2" and "per the third finding". The page it pointed into is rewritten, the numbers now mean something else, and the report quietly cites the wrong thing.
- Structure: 1. Cite the passage, not the file: an address that names one passage and nothing else, can be said aloud, and stays fixed when the text around it moves (0.9). 2. On first use give the address together with the name of what it points to; after that the name carries the sentence (0.9; 0.20). 3. Make the citation a link to the paragraph it cites; a citation that leads nowhere is left out (0.10). 4. Never put a number that is good on one page only into lasting writing; a decision is cited by an address that never moves (0.9; 3.25). 5. Cite a source outside the books by repository, path and line at a named commit, and quote it word for word, from the first-hand source (0.10; 2.16; 1.8). 6. Check before sending that the link leads to exactly one passage and that the passage says what you claim (0.10; 2.8).
- Arrives at: the citing route (new; from Org Brain; a route's name, not a dictionary entry; borrowed from legal and biblical citation, by the owner's ruling)
- Ideas: none
- Gaps: H3
- Sources: org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:71; org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:90; karant/CONTEXT.md:3961-3963; karant/preferences/self-describing-references.md:10-12
- Analogy: "Just reference the book like how they do with law and bible to cite from source" | org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:71
- State: planned: citing by fixed address is decided as a direction, and that a citation is a link to its paragraph is ruled. Whether every paragraph carries a visible number is not settled. Today a book links only to dictionary entries and to its own sections.
- Links: 15.3; 15.13; 0.9 (address); 0.10 (citation); 0.20; 1.8; 2.8; 2.16; 3.25
- Leans on: link (0.7); book (0.8); address (0.9); citation (0.10); claim (2.1); check (2.8); decision (3.7); report (6.26)

### 15.6 A word changes in the dictionary first, and everything tied to it is read again
- Asks: The word I need is missing, or is being used in two ways. How do I add or change its entry?
- Situation: A builder needs a name for a new table, picks a word that sounds right and ships. A month later the word means one thing in the code and another in the books, and nobody can say which is wrong.
- Structure: 1. Look the word up, and its neighbours; one word has one meaning here, and a word listed under Avoid is not used (0.3; 0.5). 2. If the word is missing or used two ways, stop before building on it; two sound uses that disagree are a finding, and the choice counts only from the one who may make it, the owner (2.21; 3.7). 3. Say which it is: borrowed with its meaning and its field named, narrowed out loud, or coined; a borrowed word is never redefined, and it brings its whole field with it (0.11; 0.12). 4. Write the entry in the fixed form, every labelled line once and each there for a reason: a definition that says what the thing is and not what carries it today, then Book, Is a, Differs from, Avoid, In code, From; lean only on words of the same book or an earlier one (0.5; 0.6; 0.15; 6.15). 5. Run the dictionary checks and the vocabulary lint; code decides here, not a reading (12.5; 2.8). 6. If the definition, Is a or Differs from changed, read again every entry, book section and place in code tied to it, and confirm each one: what rests on a changed thing must be found, and dated writing keeps its old words (2.20; 0.14). 7. The change of word is made in the entry first, and it lands in the same change as the work that needed it (0.14; 0.15).
- Arrives at: the dictionary-entry route (existing; from Org Brain; a route's name, not a dictionary entry; the practice is carried today by the domain-modeling skill)
- Ideas: none
- Gaps: A1, A14, C6
- Sources: org-brain/docs/vocabulary-stage/ENTRY-FORM.md:38-63; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:98-109; org-brain/.claude/skills/domain-modeling/SKILL.md:44-66; org-brain/CLAUDE.md:46-51
- Analogy: none
- State: part: built: the entry form, the dictionary check script with its seven checks and its confirm step, and the vocabulary lint. Not built: nothing runs the dictionary check by itself on every change (gap F4), and the line that says borrowed, narrowed or coined is agreed and not yet written on the entries (gap A1).
- Links: 15.5; 15.19; 0.3; 0.5 (entry); 0.6; 0.11; 0.12; 0.14; 0.15; 2.20; 2.21; 3.7; 6.15; 12.5
- Leans on: dictionary (0.4); entry (0.5); definition (0.6); book (0.8); borrowed word (0.11); check (2.8); run (4.7); reading (8.1)

### 15.7 A note is written at once, with its kind and its reason
- Asks: In the middle of work I have just noticed, decided or fixed something. Where do I write it, and how, so that it is neither lost nor mistaken for settled knowledge?
- Situation: Deep in a task, someone finds out why a thing failed and means to write it up afterwards. By the time the task is done the reason has faded, and the next one to meet the failure starts from nothing.
- Structure: 1. Write the note at once, in a few minutes, while the reason is fresh: what was lived through is kept only if it was written before the end. Collecting comes first and commits to no structure; shaping it is a later, separate act (2.26; 13.14; 2.4; 15.8). 2. Give it one kind from a small closed list, each kind with its own short form (2.26; 2.25; 6.15). 3. If the kind is guessed from the words, say the guess and how sure it is; how sure chooses among filing it, filing it and asking, and stopping to ask, and a note is never filed under a guess (11.9; 2.19). 4. Put in the reason, the evidence (the error text, the number) and what did not work, keeping what was seen apart from what it is taken to mean (2.4; 2.7; 2.23). 5. Date it and never edit it afterwards; a correction is a second note that keeps the reason (1.1; 2.23). 6. Decide when it is made how long it must last, by what it is, and keep it in a place that lasts at least as long as every promise made about it; a note that lasting writing points to has such a promise on it (13.6; 13.7; 5.3).
- Arrives at: none (links to journal, 2.26)
- Ideas: b15-009, b15-010, b15-011, b00-011
- Gaps: G7, B10, C10
- Sources: ss-automation/.claude/commands/journal.md:36-72; ss-automation/.claude/commands/journal.md:151-203; ss-automation/.claude/commands/journal.md:848-858; ss-automation/.claude/journals/README.md:1-93
- Analogy: "Think of journals as lightweight, fast decision logs" | ss-automation/.claude/journals/README.md:5
- State: planned: Org Brain has no journal with kinds and short forms. Built today: lesson records, decision records, and the dated, append-only progress entries on a bus work item, which are the nearest thing to a journal. A store for the journal is built with its first reader, by the owner's ruling of 22 Dec 2026 on new tables.
- Links: 15.8; 2.26 (note, journal); 1.1; 2.4; 2.7; 2.19; 2.23; 2.25; 5.3; 6.15; 11.9; 13.6; 13.7; 13.14
- Leans on: evidence (2.7); note (2.26); knowledge (2.28); ask (4.12); done (4.20)

### 15.8 A note that has come back is moved up by the stated path
- Asks: This note has come back, or something now depends on it. What does it become, and who makes it binding?
- Situation: A journal fills with good notes that nobody reads again. The same failure is noted four times by four sessions, and each time it is fixed as if it were new.
- Structure: 1. Read the journal at set times and mark the notes that have come back or been used; many notes saying the same thing are the signal to move one up, and a note seen once stays a note (2.27; 2.29; 13.10). 2. Ask of each marked note what would make it untrue; the answer says what kind of writing it must become and how it is kept (1.17; 13.17). 3. Place it by questions asked in a fixed order, each kind of content in its one place: a choice that changes a rule becomes a decision record; a failure seen more than once joins the register of kinds of mistake; a way of working that worked more than once becomes a route here, a pattern or a skill; a meaning becomes a dictionary entry; what is known goes to the book that owns the subject, apart from what happened (0.19; 3.24; 2.25; 14.1; 15.6; 2.28). 4. Carry the evidence across: the counted cases, dated, and what they cost; a technique with no run behind it does not enter (14.4; 2.27). 5. What arrives names the note or incident it came from (2.27; 14.28). 6. Nothing binds until one who may decide promotes it, and the one who wrote the note does not approve its own move (3.20; 3.8; 3.9; 2.27). 7. Leave the note as written and add a line saying what it became (1.1; 1.11). 8. Move anything that lasting writing now cites to a place at least as lasting (13.7; 5.3).
- Arrives at: the graduation route (new; from SS Automation; a route's name, not a dictionary entry; the word is defined at 2.27, and the act that makes a note binding is "promote", 3.20)
- Ideas: b15-003, b15-005, b15-021, b15-035
- Gaps: G7, E6, B10
- Sources: ss-automation/.claude/journals/README.md:79-91; karant/docs/agents/storage.md:7-25; ss-automation/.claude/explorations/2025-12-25-skills-vs-mcp-modularity-principles.md:691-709; org-brain/knowledge/decisions/CD-014.md:13
- Analogy: "Graduation path" | ss-automation/.claude/journals/README.md:24
- State: part: built: a closure report proposes lessons, the owner promotes one by merging a pull request, and a lesson binds only once a decision promotes it. Planned: journal notes graduating, the reading at set times, and the line on a note that says what it became.
- Links: 15.6; 15.7; 15.18; 2.27 (graduation); 3.20 (promote); 0.19; 1.1; 1.11; 1.17; 2.25; 2.28; 2.29; 3.8; 3.9; 3.24; 5.3; 13.7; 13.10; 13.17; 14.1; 14.4; 14.28
- Leans on: dictionary (0.4); entry (0.5); book (0.8); record (1.1); evidence (2.7); note (2.26); journal (2.26); decision (3.7); rule (3.18); promote (3.20); decision record (3.24); run (4.7); ask (4.12); session (5.8); signal (6.12); binding (6.16); cost (10.3); pattern (14.1); route (15.1)

### 15.9 A person is asked only what is theirs, with everything needed to answer
- Asks: I have reached something that is a person's to decide. What do I put in front of them?
- Situation: A builder stops and asks "which approach should I use?" The person cannot tell what the question is about, what turns on it or how to answer, and either guesses or asks three questions back.
- Structure: 1. Decide whether it is theirs at all: a person is asked what the inputs do not settle, which is intent, anything outward-facing or dear to undo, and what is never handed over; how a thing is built stays with the doer (4.12; 3.10; 4.4; 10.4; 3.17). 2. If the work can go on, do not stop, because the steps that wait for a person are the dearest: record a default marked Proposed, build on it and list it for the person; not yet answered is not a yes (10.5; 3.14). 3. Ask once, late, with everything prepared, in the fixed form: what is being decided, how we got here, why it is asked and what the answer changes, the realistic options, the recommendation, and what happens next (4.12; 6.24). 4. Give each option a name, what it gives up and the way to pick it; mark the recommendation as yours (6.24; 10.2; 3.8). 5. When asking for approval of work, show what must be true and the checks that can fail, with the evidence for each, and not the steps of building; a yes covers what was shown, in one exact version (4.4; 3.12; 3.11). 6. Check that the message stands on its own, since the receiver has only the message (0.20; 6.1). 7. An answer is recorded with its question before anyone acts on it, and one that arrives by a way the system cannot see enters as a claim until it is checked (6.25; 6.29).
- Arrives at: the asking route (new; from Karant; a route's name, not a dictionary entry; the thing sent is an "ask", defined at 4.12 with its form at 6.24)
- Ideas: none
- Gaps: E5, E8, C8, H4
- Sources: karant/preferences/decision-briefs.md:69-90; karant/preferences/decision-briefs.md:123-144; org-brain/.claude/skills/self-contained-message/SKILL.md:10-29; org-brain/harness/instructions/karant-team.md:19
- Analogy: "the reader is handed a glossary for a book whose title they were never told" | karant/preferences/decision-briefs.md:130-131
- State: part: built: the stands-on-its-own check before every reply, the rule to record a Proposed default in a step that runs in one go, and the mark "decided by a person only". Not built: approval that shows only criteria that can fail (gap E5), and the two states not yet answered and default accepted (gap C8).
- Links: 15.11; 15.13; 4.12 (ask); 6.24; 0.20; 3.8; 3.10; 3.11; 3.12; 3.14; 3.17; 4.4; 6.1; 6.25; 6.29; 10.2; 10.4; 10.5
- Leans on: record (1.1); person (1.12); claim (2.1); evidence (2.7); check (2.8); approval (3.11); default (3.14); doer (4.6); ask (4.12); message (6.1); step (7.7)

### 15.10 A change carries its way back
- Asks: I am about to change something others rely on. How do I make the change so that it can be undone, and what do I do if it was the wrong change?
- Situation: A large change is run in the wrong project. Sixty files are gone before anyone notices, and for an hour nobody can say what is lost for good and what can be restored.
- Structure: 1. Before starting, look for what was already agreed about the thing: what must be true and how it will be checked; if nothing was agreed, ask the person whether to write it (4.4; 4.12). 2. Confirm where you are: which project, which branch, which surroundings; a mistake should stay in one (5.9; 5.12). 3. Find what the change touches, in both directions: from the task to the files, and from each file to what depends on it (5.4; 4.8; 3.17). 4. Write the proposal, and say plainly that it is a proposal and not the change itself: how things are now, the intent, the kind of change, the risk, what it breaks, the checks a reviewer runs, the way back, and the numbers that will count as success, written before the run; how much is studied beforehand follows the cost to undo (3.8; 10.4; 2.11; 4.4). 5. Make the change through the one path for changes: tested where nobody depends on it, decided at the gate by someone other than the doer, with going back a single move (3.16; 4.17; 14.25). 6. If that path is broken, keep the order of the steps: mend the path, or go round it by a recorded override with its reason and the proper fix scheduled; never by dropping or swapping a step (12.25; 3.28; 14.11). 7. Run the checks before sending (15.12; 2.8). 8. If it went wrong, stop; list every change made; sort each into keep, discard or restore; say what can be recovered and what cannot; restore; then write the note (15.7; the sorting is in no section, see the list). 9. Nothing is put right by editing what was recorded; the correction is a new record that keeps the reason (1.1; 2.23).
- Arrives at: the change route (new; from SS Automation; a route's name, not a dictionary entry; Karant's nearest word is "changework")
- Ideas: b15-004, b15-037, b15-038, b04-080, b04-169, b14-057
- Gaps: none
- Sources: ss-automation/.claude/analyses/2026-01-04-architecture-diagram-changes.md:36; ss-automation/.claude/specifications/workflow/2026-01-03-add-pdf-generation-to-sqs-workers.md:534; ss-automation/.claude/validations/2026-01-02-wrong-directory-damage-assessment.md:280-292; ss-automation/docs/guides/universal-property-verification.md:195
- Analogy: none
- State: part: built: work on a branch, a pull request, the checks run before pushing, and a merge by a person or where the owner allowed it. Not built: a written way back and success numbers on a change, looking for what a change touches as a named step, and the sorting of damage.
- Links: 15.7; 15.9; 15.12; 1.1; 2.11; 2.23; 3.8; 3.16; 3.17; 3.28; 4.4; 4.8; 4.12; 4.17; 5.4; 5.9; 5.12; 10.4; 12.25; 14.11; 14.25
- Leans on: record (1.1); person (1.12); check (2.8); note (2.26); proposal (3.8); gate (3.16); doer (4.6); run (4.7); ask (4.12); project (7.3); step (7.7); cost (10.3)

### 15.11 Work is revised against one judge until it passes or the rounds run out
- Asks: My work has been judged and it fell short. How do I revise it without chasing the judge or fooling myself?
- Situation: A writer revises after every comment. Round after round the score wanders, the best version is buried under later edits, and in the end the last version is sent because it is the last.
- Structure: 1. Name one grader, its fixed set of metrics and the pass line before starting, and never change them during the run (8.10; 8.3; 8.12; 8.17). 2. Keep every version unchanged under its own name, so that the one approved is the very one that was scored (14.25; 3.11; 1.8). 3. Each round, three copies of the grader score the same version alone, without seeing each other or earlier rounds, and the middle score counts for each metric. This steadies the reading against the grader's own spread; it is not three independent judges, since copies of one model are one voice (8.13; 8.7; 8.15; 2.14). 4. Stop when every metric reaches the line or the limit on rounds is reached, whichever comes first; the limit is set beforehand, and the stop says which of the two it was (8.12; 10.10; 4.14). 5. Otherwise revise, worst first: metrics below the line, then findings raised by two or more, then the rest; fix what the author can fix, and where a finding needs the owner's choice record a Proposed default (3.17; 11.16; 3.14; 15.9). 6. Never change the criteria to make the work pass: a number that is aimed at stops measuring, and a criterion shown to be wrong is reopened aloud with the person (8.4; 4.13; 4.4). 7. Keep the version with the highest total, the earliest on a tie, since a difference smaller than the spread is no difference; the unrevised first version is the fixed earlier reading and can win (8.9; 8.7). 8. Report the scores for each round and why the run stopped, and say plainly when the line was not met: stopping is not finishing (4.14; 0.22; 6.26; 15.13).
- Arrives at: the grade-and-revise route (existing; from Org Brain; a route's name, not a dictionary entry; the harness skill is named grade-refine-loop)
- Ideas: none
- Gaps: D4, D8, G4
- Sources: org-brain/harness/skills/grade-refine-loop/SKILL.md:46-65; org-brain/harness/skills/grade-refine-loop/SKILL.md:67-94; org-brain/harness/skills/grade-refine-loop/SKILL.md:96-100; org-brain/harness/skills/grade-refine-loop/SKILL.md:102-113
- Analogy: none
- State: built: the eight steps are in `harness/skills/grade-refine-loop/SKILL.md`, and the parts that must not rest on judgment run as code in `runGradeRefineLoop` (`lib/grade-refine-loop.mjs`: three graders in parallel, medians, the stop rule, the kept version, the report); tests "the loop stops as soon as every metric's median is at 8 or more" and "the loop runs at most three rounds, keeps the best total, puts it back, and reports every round's scores" (`tests/uiux-workflow-steps.test.mjs`). The skill is loaded by the `web-team` profile (`harness/profiles.mjs`), so by the UI/UX workflow's two graded steps and not by every step; the limit on rounds is a step's `loop.maxRounds` (`harness/bindings.mjs`).
- Links: 15.9; 15.12; 15.13; 8.10 (grader); 0.22; 1.8; 2.14; 3.11; 3.14; 3.17; 4.4; 4.13; 4.14; 6.26; 8.3; 8.4; 8.7; 8.9; 8.12; 8.13; 8.15; 8.17; 10.10; 11.16; 14.8; 14.15; 14.25
- Leans on: record (1.1); person (1.12); reach (2.10); default (3.14); revise (3.26); run (4.7); report (6.26); reading (8.1); metric (8.3); grader (8.10); score (8.11)

### 15.12 Done is said only from a check that ran
- Asks: May I say this is done?
- Situation: The code reads right, the document has every heading, the command returned without an error. "Done" is reported. The thing does not work, because nobody ran it.
- Structure: 1. Find what was agreed before the work began and the named check that goes with each criterion; if there is none, say so, because done is read from one named record and cannot be claimed without it (4.4; 2.11; 4.20). 2. Run the check; reading a thing is not running it (2.8). 3. Give each criterion one value from the closed list, with its evidence beside it; a check that could not run says so, with the reason, and is never reported as passed (2.18; 2.10; 1.10). 4. A partial pass on a condition that matters counts as a failure (2.18). 5. For a claim about all of something, count all of it and report "X of Y checked" (0.21; 8.5). 6. Use the fill-in list for the kind of thing being checked (a web call, a file, a database row, a screen, a deployment), so that no layer of evidence is skipped; each layer says what a pass on it does not show, and a blank list serves a new kind (2.7). 7. Go down the list of shortcuts, each of which must stay unticked: only saw that the code exists, only read it, assumed it. If any is ticked, stop and run the thing, because a check must touch what it is about (2.8; 12.16; 12.17). 8. Do not be your own judge: the one who did it is not the one who accepts it, and stopping is not finishing (2.14; 4.17; 4.14; 3.9). 9. Say done only with the receipt, the pointer to where the evidence is, and hand back what was done, what shows it and what was not done (4.20; 4.16).
- Arrives at: the done-check route (new; from Karant and SS Automation; a route's name, not a dictionary entry; "done" is defined at 4.20, and Karant's name for the rule is never-claim-completion)
- Ideas: b15-034, b02-228
- Gaps: D9, D6, D7, D8, C4
- Sources: karant/docs/agents/routes.md:23; ss-automation/.claude/checklists/behavioral-verification-layer4.md:152-163; org-brain/harness/instructions/karant-team.md:21; org-brain/harness/skills/evaluate-acceptance/SKILL.md:19-24
- Analogy: "A finished line is not a delivered obligation." | karant/CONTEXT.md:951-952
- State: part: built: the three results in an acceptance report with approved tests as the only evidence; a check not run reported as not run; the stop reason "verified" given only by a judge other than the run. Not built: a record that says, for each kind of work, which check makes "done" true (gap D9), and fill-in lists by kind of thing.
- Links: 15.11; 15.13; 4.20 (done, receipt); 0.21; 1.10; 2.7; 2.8; 2.10; 2.11; 2.14; 2.18; 3.9; 4.4; 4.14; 4.16; 4.17; 8.5; 12.16; 12.17
- Leans on: record (1.1); claim (2.1); evidence (2.7); check (2.8); run (4.7); done (4.20); report (6.26); reading (8.1); value (10.1)

### 15.13 A report says what was decided alone and what was not checked
- Asks: The work is checked. What must my report carry, so that the reader can correct what I never asked them?
- Situation: A tidy report arrives: a verdict and three points. The reader approves. The most important choice in the work was made silently on the way, and the reader never learns there was a choice.
- Structure: 1. Lead with the answer, or with the decision that is needed: a person's attention is the scarcest thing spent, and each kind of content sits in the same place every time (6.26; 10.5). 2. Say what was done, what shows it, and which route was taken for each part (4.16; 6.20; 4.20; 15.1). 3. Keep fact, analysis and recommendation apart: a fact names who observed it, a number travels with its date and what limits it, and a claim that reaches past what was checked writes down the step (6.26; 2.3; 8.8; 0.23). 4. A recommendation is marked as yours and sorted by when it would be done; each says what, why, how, the effort, the risk and the priority (3.8; 10.2; 10.3). 5. Name the choices made alone: for each, the fork, the branch taken and the branch not taken; when there were none worth naming, say so in one line (no section justifies this; see the list). 6. List what was looked for and not found, what was not checked and what could not be looked at, in a part that is always present, even when it is empty (0.21; 2.10; 4.16). 7. List the Proposed defaults that wait for the person (3.14; 15.9). 8. Explain or remove every id and internal label, and cite by address with name (0.20; 0.9; 15.5). 9. Check that it stands on its own, then send; work that does not reach a report did not happen (0.20; 6.1; 6.26).
- Arrives at: the report route (new; from Karant; a route's name, not a dictionary entry; "report" is defined at 6.26, and Karant's heading for step 5 is "the forks resolved alone")
- Ideas: b15-033, b04-100
- Gaps: E8, C5, C7
- Sources: karant/preferences/decision-briefs.md:170-197; karant/docs/record/settings-sync-recon-2026-0921.md:905; org-brain/.claude/skills/self-contained-message/SKILL.md:10-29; org-brain/.claude/skills/investigate-run/SKILL.md:53-61
- Analogy: "A report is a compression built around a decision the agent already knows how to pose" | karant/preferences/decision-briefs.md:176-177
- State: part: built: the stands-on-its-own check, the three-part investigation report that says what was not checked, and the list of Proposed decisions at the end of a grading run. Planned: every report naming the choices made alone (gap E8).
- Links: 15.1; 15.5; 15.9; 15.12; 15.14; 6.26 (report); 0.9; 0.20; 0.21; 0.23; 2.3; 2.10; 3.8; 3.14; 4.16; 4.20; 6.1; 6.20; 8.8; 10.2; 10.3; 10.5
- Leans on: address (0.9); person (1.12); claim (2.1); fact (2.3); check (2.8); reach (2.10); verdict (2.18); decision (3.7); default (3.14); done (4.20); report (6.26); step (7.7); route (15.1)

### 15.14 The one who takes over sees only what was written
- Asks: I am giving this work to someone else, or leaving it. What must they receive, so that nothing is lost and no two of us act at once?
- Situation: A session ends in the middle of a task with everything in its head. Its successor reads the last message, guesses the rest and repeats an action that had already been taken.
- Structure: 1. Assume the receiver has only the message: what is known in one conversation stays there (6.1; 6.2). 2. Write the brief in its four parts: the goal and why; the places it may touch; the exact criteria and the commands that check them; what to leave alone (6.19; 4.4). 3. When leaving, write what a handoff owes: the task, the context, the decisions made, what is outstanding and why you are leaving, and for every open item whose hands it is in and the next step; the work itself carries its reason and where it stands (6.21; 4.15; 4.5). 4. Write a note before and after every act on the outside world, so that the receiver reads it before repeating the act (5.20). 5. The receiver restates the task in its own words before accepting, and the restatement is kept: delivered is not understood (6.11; 13.18). 6. Change over in one step, so that two sessions never act as one identity; the giver stays ready until the receiver shows a sign of life, and when the one behind a name changes, it says so (5.8; 13.18; 13.9; 6.22). 7. When no receiver is waiting, write what was lived through before the end, finish each claimed item or put it off with the reason and what would bring it back, and end the session on purpose (13.14; 4.10; 13.5). 8. When a part was given out and comes back, read the handback, run the checks and accept it only then; the one who did it is not the one who accepts it (4.16; 4.17; 15.12).
- Arrives at: the handoff route (existing; from Org Brain; a route's name, not a dictionary entry; "handoff" is defined at 4.15, with its form at 6.21)
- Ideas: none
- Gaps: S7, B11
- Sources: org-brain/docs/agent-bus/README.md:104-118; org-brain/docs/agent-bus/README.md:120-131; org-brain/harness/instructions/team-lead.md:39-44; org-brain/harness/skills/write-closure-report/SKILL.md:16-19
- Analogy: "Calling it back is rehiring it." | org-brain/GLOSSARY.md:29
- State: part: built for a platform agent's session: a handoff in tracked steps that the bus checks itself, putting a platform agent to rest, the brief template for subagents, and the closure report's handed-over items with an owner each. Not built: nothing measures that the work showed no gap across the change (gap S7).
- Links: 15.4; 15.12; 15.13; 4.15 (handoff); 6.21; 6.19 (brief); 4.4; 4.5; 4.10; 4.16; 4.17; 5.8; 5.20; 6.1; 6.2; 6.11; 6.22; 13.5; 13.9; 13.14; 13.18
- Leans on: given (0.16); identity (1.13); check (2.8); note (2.26); decision (3.7); goal (4.2); run (4.7); handoff (4.15); handback (4.16); session (5.8); message (6.1); brief (6.19); step (7.7); context (11.4)

### 15.15 When two rules conflict, the declared order decides and a tie goes to a person
- Asks: Two rules both apply and they say different things. Which do I follow, and what do I record?
- Situation: The customer's answer in a meeting contradicts the signed scope. The builder quietly follows the newer one. At acceptance nobody can say who allowed the scope to change.
- Structure: 1. Check that both really apply: the same subject, inside the same stated scope; two rules that collide may each be right at its own place once the missing dimension is named (2.2; 2.22). 2. Sort each by class, because the class says who may set it aside: a standard about how work is done stands outside the order, and only the owner sets it aside, by a recorded decision that leaves a debt (3.19; 3.28). 3. For what a project must contain, apply the order named beforehand: the frozen terms, then a person's approved decisions for that project, then approved reusable knowledge, then a model's suggestion, which is only a proposal; a later source never overrides an earlier one (3.21; 3.8). 4. Inside one level the declared priority decides; two of equal priority are reported as a finding and never merged (3.21; 2.21). 5. On what is so, the more direct observation wins; on what is wanted, the principal does (3.22; 2.7). 6. Record the conflict as a conflict, ask the person, and follow the higher rule until one who may decide rules; never accept the lower one silently (3.21; 6.24; 3.7). 7. If the order itself is silent, a rule is missing: file it (15.2; 3.18).
- Arrives at: the precedence route (existing; from Org Brain; a route's name, not a dictionary entry; "precedence" is defined at 3.21)
- Ideas: none
- Gaps: F6, C3
- Sources: org-brain/knowledge/guidelines/precedence-and-conflicts.md:6-13; org-brain/knowledge/guidelines/precedence-and-conflicts.md:17-19; org-brain/knowledge/guidelines/precedence-and-conflicts.md:21-27; org-brain/knowledge/README.md:27-31
- Analogy: none
- State: part: the order is declared in text for a project's sources and for standards. Nothing applies it, and there is no general statement for any two rules (gap F6).
- Links: 15.2; 15.9; 3.21 (precedence); 2.2; 2.7; 2.21; 2.22; 3.7; 3.8; 3.18; 3.19; 3.22; 3.28; 6.24
- Leans on: term (0.3); level (0.19); record (1.1); person (1.12); scope (2.2); observation (2.4); check (2.8); knowledge (2.28); decision (3.7); proposal (3.8); rule (3.18); standard (3.19); ask (4.12); acceptance (4.17); done (4.20); project (7.3)

### 15.16 A missing record is a fault only when one was owed
- Asks: I looked for a record and found none. Is something broken, or was there nothing to record?
- Situation: A page shows no approval for a step. One reader takes it as "not approved", another as "the system lost it", and a third fills in "approved" because the next step has started.
- Structure: 1. Say what you searched and how far: finding nothing means something only inside limits declared beforehand, and "I could not look" is a third answer (2.10). 2. Ask whether a record was owed: is there an obligation for it, with a due point? (1.10; 4.5). 3. No record and nothing owed: the blank means nothing; say "none" (1.10). 4. No record, and an obligation open past its due point: a fault; report it with the obligation, the due point and today's date (1.10; 4.5; 13.11). 5. A record that says "not known", written by an act: that is an answer; show it as Unknown (1.10; 1.9). 6. In none of the three cases fill the blank with a likely value, and conclude nothing from a view of the records: read the records again (1.10; 1.5; 12.11). 7. If no obligation covers records of this kind, the question cannot be answered today; file that as an absence (15.2; which kinds of record are owed is in no section, see the list).
- Arrives at: the absence route (new; from Org Brain; a route's name, not a dictionary entry; the three cases are at 1.10, and Karant's entry for the rule is "explicit state")
- Ideas: none
- Gaps: B7, C7
- Sources: karant/CONTEXT.md:150-154; org-brain/GLOSSARY.md:98-101; org-brain/GLOSSARY.md:231-234; org-brain/.claude/skills/investigate-run/SKILL.md:26
- Analogy: none
- State: part: built: obligations with a due point and a state, and the value Unknown in every closed set. Not built: which kinds of record are owed is not settled kind by kind, so step 2 can be answered today only for what obligations already cover.
- Links: 15.2; 15.17; 1.10 (unknown); 1.5; 1.9; 2.10; 4.5; 12.11; 13.11
- Leans on: record (1.1); unknown (1.10); approval (3.11); obligation (4.5); ask (4.12); report (6.26); step (7.7); value (10.1)

### 15.17 The cause is named with the record that shows it
- Asks: A piece of work failed, went quiet or cost too much. How do I find the cause without guessing?
- Situation: A run stops. Three people offer three causes from memory and from chat. One is acted on. It was not the cause, and the real one strikes again the next day.
- Structure: 1. Do not answer from memory: a confident account of something never fetched is not a finding, and why it happened is a claim like any other (2.9; 2.24). 2. Read the merged story of the work first: every record about it in one timeline, oldest first, worked out from the records and not from a stored copy (1.4; 1.5; 4.7). 3. Ask first whether anything is broken at all: work that waits on a person has not failed; say on what it waits, from whom and since when (4.10; 12.23). 4. Describe the fault before fixing it and match it to the named ways of stopping, each with its evidence and its next move; list several explanations before testing any (4.14; 11.15; 4.18). 5. If the failure is at an outside service, place it first at the line it crossed and check from nearest to farthest: your own client, your key and permission, the near network, the far network, the service itself; the cheapest evidence is tested first (5.5; 5.4; 11.15; 10.21). 6. Go deeper only where the story points; read what was recorded and never change it (1.1; 10.21). 7. If no named kind fits, read the timeline from the end backwards to the first thing that went wrong (2.24; 11.15). 8. Report in three parts, with the cause and the fix kept apart: what failed; the evidence, with dates, ids and the quoted error; what would fix it and who must act. Say what you did not check (2.24; 2.10; 6.26; 15.13).
- Arrives at: the diagnosis route (existing; from Org Brain; a route's name, not a dictionary entry; "diagnosis" is defined at 11.15, and the skill is named investigate-run)
- Ideas: b15-041
- Gaps: C9, E9
- Sources: org-brain/.claude/skills/investigate-run/SKILL.md:8-30; org-brain/.claude/skills/investigate-run/SKILL.md:47-61; ss-automation/docs/AWS_OPERATIONS.md:373 (DO NOT QUOTE: this file contains a plain-text secret)
- Analogy: none
- State: part: built for the product's runs: the script that merges a run's records into one story, and the skill. Not built: the order of layers for an outside service is written nowhere in Org Brain.
- Links: 15.13; 15.16; 11.15 (diagnosis); 1.1; 1.4; 1.5; 2.9; 2.10; 2.24; 4.7; 4.10; 4.14; 4.18; 5.4; 5.5; 6.26; 10.21; 12.23
- Leans on: record (1.1); person (1.12); claim (2.1); evidence (2.7); check (2.8); run (4.7); ask (4.12); report (6.26); cost (10.3); memory (11.5)

### 15.18 A route is first written from one real run, for a stranger, and firmed up as more runs agree
- Asks: The same question has come back several times. How do I write its route so that someone who was never there can follow it?
- Situation: Someone who did a thing once writes down how. The next one to follow it meets a step that says "check that it looks right", a step only a person with a certain login can do, and a step that fails with nothing said about what to do then.
- Structure: 1. Write a route from runs that were really made: the first real run founds it and stays beside it, false starts included, and it is trusted as a route only once the same question has come back; one run alone is a reproduction. Do the thing by hand before turning it into a tool (14.28; 14.29; 10.7). 2. State the question in the words of the one who has it, when to use the route and when not to (14.2; 2.2). 3. Write the steps in order, each there for a reason, and for each one: what it is for, what to do, what to expect, what goes wrong if it is skipped, and its next move when it fails, by symptom; a step that waits names the thing it waits for and asks for it, never a guessed length of time (6.15; 2.11; 4.18; 13.4). 4. Mark each step by who can do it: mapped to a tool, marked as a person's, or written as not yet bound; a person's step is written as a guided sequence and confirmed before anything dear to undo (6.16; 3.10; 10.4; 3.12). 5. Never invent a step; where the present state is not known, say so and look (2.9; 2.8). 6. Give each step the address of the section that justifies it; a step with none is marked as kept by habit only (0.10; 0.23; 12.6). 7. Name what must be closed or in hand before the route starts, and the routes that go with it (4.8; 14.2). 8. Keep the real cases it came from beside it, counted, with what each cost (14.28; 14.4). 9. Test it on a reader who was not there: they run it without help, and no step needs judgement; the test shows agreement on what was tried and nothing more (2.15; 0.20). 10. Enter it in the contents table and in every list that sends a reader to it, because a thing that exists is not in force until it is entered where it is routed from; give it an owner and the date it was last run (12.3; 12.1; 4.6; 15.19).
- Arrives at: the route-writing route (new; from SS Automation and Karant; a route's name, not a dictionary entry; SS Automation's word for the written thing is "runbook" and Karant's is "procedure")
- Ideas: b15-001, b15-008, b15-015, b15-017, b15-019, b15-024, b15-026, b15-031, b15-032, b15-036, b15-042, b04-279
- Gaps: F2, F1
- Sources: ss-automation/.claude/commands/runbook.md:767-796; ss-automation/docs/deployment/RUNBOOK_AURORA_DATA_VERIFICATION.md:7; karant/.claude/skills/wizard/SKILL.md:27-31; ss-automation/.claude/skills/sameness-testing/screenshot-protocol.md:106-108
- Analogy: "one run is an anecdote" | karant/docs/agents/harness-handover-card.md:44
- State: planned: no route of this book is written yet. The nearest built thing is the harness registry's skills, each with a description that says when to use it.
- Links: 15.1; 15.2; 15.8; 15.19; 1.17 (a procedure as a kind of writing); 0.10; 0.20; 0.23; 2.2; 2.8; 2.9; 2.11; 2.15; 3.10; 3.12; 4.6; 4.8; 4.18; 6.15; 6.16; 10.4; 10.7; 12.1; 12.3; 12.6; 13.4; 14.2; 14.4; 14.28; 14.29
- Leans on: address (0.9); person (1.12); check (2.8); run (4.7); ask (4.12); step (7.7); cost (10.3); route (15.1)

### 15.19 A route nobody has run lately is not trusted
- Asks: Is this route still right, and what do I do when it fails under me?
- Situation: A route written in spring names a command that was renamed in summer. It still reads well. The first one to follow it in autumn loses an afternoon, fixes it for themselves and tells nobody.
- Structure: 1. A route is the kind of writing made untrue by the next one who follows it and fails, and it can go false without being touched; so each route carries its owner, the date it was last run through and the review that is due, the critical ones most often (1.17; 13.17; 13.15; 4.6). 2. When a step fails under you: finish by the nearest justified steps, write the fault down at once, and propose the correction in the same piece of work; whoever answers for the route adopts it. Repair in this order: the thing itself, then the writing, then the check that the two now agree (14.16; 2.23; 2.29; 2.8). 3. When a section that a step cites has changed, the route is flagged with everything else that rests on it; read the step again and confirm it (2.20; 0.14; 15.6). 4. The moments for review are written on the route: at a change to what it touches, after a failure, and on a clock from outside, with who answers for it and what happens when the date passes (12.19; 13.10; 2.29; 13.11). 5. A newcomer's trouble goes back into the route they followed (14.16; 15.4). 6. A route that is no longer current is ended by a later record that names it and what replaced it; it stays, and it is not deleted (1.11; 3.26; 13.13). 7. Count the routes that only habit keeps, each with the breach that would earn it a mechanism; the count should fall (12.6; 12.26; 12.24).
- Arrives at: the route-upkeep route (new; from SS Automation and Karant; a route's name, not a dictionary entry)
- Ideas: b15-016, b15-022, b15-027, b04-151
- Gaps: C6, F4, B8
- Sources: karant/CONTEXT.md:2974-2976; ss-automation/.claude/commands/runbook.md:165-169; ss-automation/.claude/processes/cli-justfile-maintenance.md:26-366; agent-kernel-mcp/assets/skills/README.md:457
- Analogy: "Kept alive by use and deleted when nobody runs it" | karant/CONTEXT.md:2975-2976
- State: planned: the tie check covers dictionary entries and the book sections that link to them today; a route's steps become tied once routes are written with links. No route carries an owner or a last-run date.
- Links: 15.4; 15.6; 15.7; 15.18; 0.14; 1.11; 1.17; 2.8; 2.20; 2.23; 2.29; 3.26; 4.6; 12.6; 12.19; 12.24; 12.26; 13.10; 13.11; 13.13; 13.15; 13.17; 14.16
- Leans on: record (1.1); check (2.8); run (4.7); step (7.7); mechanism (12.1); clock (13.1); route (15.1)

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

## Received

b00-011 placed 15.7
b02-228 placed 15.12
b04-014 placed 15.2
b04-080 placed 15.10
b04-100 placed 15.13
b04-151 placed 15.19
b04-169 placed 15.10
b04-213 placed 15.2
b04-279 placed 15.18
b04-284 merged b15-004
b14-057 placed 15.10

## Entries

route | new | 15.1 | The ordered steps from one kind of question to its answer, each step naming the section that justifies it; one kind of question has one route.

## Disagreements and doubts

Steps that no section in any book justifies (route, step, what is missing):

- 15.1, step 4: the handback names the route that was taken. Section 4.16 says a handback carries the result, the evidence and what was not done; section 4.20 says the receipt points to where the evidence is. Neither says that the way taken is named. Karant has the rule in one line: "Receipts name the route" (`karant/docs/agents/routes.md:42`). Missing: one sentence in 4.16 or 4.20.
- 15.2, step 2: when a route names a helper that is absent, the doer does that step itself and says so. Section 6.16 says that what a binding names must exist; no section says what the doer does when it does not. This is also the one place where Org Brain's own rule (`org-brain/harness/instructions/karant-team.md:14`) and gap F5 pull apart: F5 says a missing route is filed, never improvised. The route treats them as two cases, a missing helper and a missing route.
- 15.2, step 7: a place where things are filed carries one worked example. Section 6.15 gives a form its slots, each with a reason; no section says a new form ships with one filled-in case.
- 15.10, step 8: after a wrong change, every change is listed and sorted into keep, discard or restore, and what cannot be recovered is said. Sections 2.23 and 1.11 cover putting records right, 13.13 careful removal, 12.25 going round a check in an emergency. None covers assessing damage to things that are not records.
- 15.13, step 5: a report names the choices made alone, each with the branch not taken (the second half of gap E8). Section 3.14 covers a default that was proposed, 3.10 what is never handed over, and 6.26 lists the fixed questions a report answers without this one. Missing: a line in 6.26, or a short section in Book 3.
- 15.16, step 7: which kinds of record are owed. Section 1.10 says a fault is found "by looking for what is owed" and 4.5 defines the obligation; no section says, kind by kind, which records are owed and by when. The gap list leaves this to the database work, so the route cannot be completed from the books.

Steps that are cited but where the cited section says less than the step does:

- 15.3, step 3: reading in three depths. Sections 0.19 and 10.6 give the reasons; no section states the practice, which the sources call progressive disclosure.
- 15.4, step 4: one small task from start to finish before any real one. Sections 2.8 and 10.4 give the reasons; no section states it.
- 15.11, step 7: keeping the best-scoring version, the earliest on a tie. Sections 8.7 and 8.9 support it; neither states it.
- 15.17, step 5: the order from nearest to farthest. Section 5.5 says a failure is first placed at the line it crossed and 11.15 says the cheapest evidence is tested first; the order of layers itself is in no section.
- 15.19, step 1: a route carries the date it was last run through. Section 13.15 says writing can go false untouched, and 1.17 says a procedure is made untrue by failing; no section says a procedure carries that date.

Entries demoted in this pass:

- "reading path" is no longer an entry. Nothing treats a reading path differently from a route whose steps are passages, and section 0.18 already says in plain words that different readers take different paths. Section 15.3 now arrives at no word.
- "journal" is no longer an entry here. Book 2 defines it at 2.26, and section 15.7 links there.
- "route" is kept. The test: a check would treat it differently from its nearest neighbours, the procedure of 1.17 and the pattern of 14.1. Each step of a route cites a section, so the tie check flags a route when a cited section changes (15.19, step 3); one kind of question has exactly one, where patterns are chosen among; and a handback is to name it. The seventeen other route names in the Arrives-at lines are names of routes and not entries.

Where this book disagrees with another, or two sources disagree:

- 15.18 against 14.28. Section 14.28 (Karant) draws a procedure from one real run and keeps that run beside it. SS Automation's rule is that one run gives a reproduction and a procedure needs several (`ss-automation/.claude/commands/runbook.md:789-796`). Step 1 joins them: the first run founds the route, and it is trusted only once the question has come back. The owner may prefer one of the two outright. The heading of 15.18 still says "several runs".
- 15.11 against 8.13 and 14.8. The harness skill grades with three copies of one grader and takes the middle score. Section 8.13 says copies of one model are one voice, and 14.8 says a second judge counts only if it differs. Step 3 therefore claims only a steadier reading, not three judges. The skill's own text calls the copies "independent".
- 15.8 against 2.27. The heading of 15.8 says a note becomes knowledge only when it has come back; the heading of 2.27 says it does so by a stated path, not by being repeated. They agree in substance: coming back is the signal, and the path, the evidence and the promotion are what make it knowledge. A writer should not let the two headings read as a contradiction.
- 15.19, step 2. SS Automation lets the one who followed a guide update it. Section 14.16 says the one nearest the fault writes it down and a person decides what changes. The step follows 14.16.
- A dead route. Karant: a procedure is "deleted when nobody runs it". SS Automation marks it and keeps it, and sections 1.11 and 13.13 say nothing is removed on one sign. Section 15.19 keeps the route; the Karant line is still its analogy and may need trimming to its first half.
- "Route" is widened from Karant, where it is one entry point (a "door") per class of task. Rule 0.11 says a borrowed word is never redefined, so it is marked new, taken from Karant; the owner may prefer "narrowed" or another word. The word also appears as an ordinary word in sections 3.12 and 12.17.
- "Receipt": section 4.20 defines it as the pointer from an acceptance to its evidence. Karant's receipt is wider (it also names the route). This book uses the word in the sense of 4.20 only.
- Gap F2, now sections 12.1 and 11.24: a rule that is known does not act by itself. A manual in prose is such knowledge unless each route is loaded where the work happens (12.3). The outline writes prose routes and says in each State line what carries the route today; it does not plan the skills or checks.

Other doubts carried over from the first pass:

- Three route names changed to the words the other books now define: the asking route (was decision-brief; "brief" is the helper's brief of 6.19), the handoff route (was handover; 4.15), the diagnosis route (was investigation; 11.15). No address changed.
- Section 15.14 joins two acts that Book 6 keeps in two sections, the brief to a helper (6.19) and the handoff to a successor (6.21). They could be two routes.
- Reading paths: the transition plan records that the owner marked them as later on 22 Dec 2026 (`org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:93`). Step 5 of 15.3 is marked planned.
- Decision circuit and Jev: noted as later, not planned, as the owner asked. Where it would attach: 15.1 step 2, 15.7 step 3 (both lean on 11.9, where how sure chooses among acting, asking and stopping), 15.8 step 3 and 15.15. The entry form says a decision tree "could branch on it later. No such tree is built in this stage" (`org-brain/docs/vocabulary-stage/ENTRY-FORM.md:65`). The 65 reader notes on this subject in the input carry no idea ids and got no fate.
- Nineteen routes is more than the usual eight to sixteen. First to cut if fewer are wanted: 15.11, which may be a pattern beside 14.15; 15.4, which could fold into 15.3; 15.10, which leans mostly on Book 4.
- Harness material left out as not general: the skills that draft, revise and grade the product's own documents, the owner's project report, the gate reviewer, the TypeSafe integration notes and the Slack writing rules. They belong with Book 7 if anywhere.
- b15-020 has two halves; the second (an explanation ends with things to try) meets the owner's rule of no exercises and is not carried.
- b15-006, b15-007 and b15-023 are habits of command interfaces in their sources; they are read here as habits of picking a route.
- Source places corrected by opening the files: b15-004 is at `ss-automation/.claude/analyses/2026-01-04-architecture-diagram-changes.md:36`; b15-036 at `ss-automation/.claude/skills/sameness-testing/screenshot-protocol.md:106-108`; the received b04-169 at `ss-automation/docs/guides/universal-property-verification.md:195`; the received b04-284 at `ss-automation/docs/prompting/IMPLEMENTATION_PLAN.md:65` and `:78`, and it says the same as b15-004.
- b15-041 comes from a file marked as containing a plain-text secret. I did not open it; 15.17 gives the idea in my own words.
- Other books are changing three words that some of the cited sections arrive at (6.10, 1.14, 8.9). This book cites those sections by address and does not use the words.
- Opening quote: two alternatives a writer may prefer are "an act with no route is a ROUTE GAP to file, never an improvisation" (`karant/docs/agents/routes.md:6-7`) and "A passage made untrue by the next person running it and failing." (`karant/CONTEXT.md:2975`).

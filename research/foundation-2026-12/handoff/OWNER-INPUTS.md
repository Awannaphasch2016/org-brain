# Owner inputs received during the research (after the compaction)

## 22 Dec 2026, about 06:10 ICT: where the goal comes from

Asked "Do you already have a concrete goal in mind for the plan to be organised around?", the owner sent the three pages and wrote:

"I'm not sure which one is the last one, but goal is pretty much in this plan, which is not yet complete, and it is the reason why we have to include our existing research to then finalize the plan."

The three pages, oldest to newest (by file time of the local copies):
1. Master plan, version 2 — https://claude.ai/artifact/5y2Mxg6Y2h434msbACNFup — `/home/user/org-brain-decisions/plan/MASTER-PLAN.md`
2. Org Brain foundation plan, version 3 — https://claude.ai/artifact/87PD5He3zLZVStLsoyY5Pj — `/home/user/org-brain-decisions/plan3/REPORT.md` (the latest PLAN)
3. Org Brain foundations, research report version 2 — https://claude.ai/artifact/7FLon5KLraxu2gkbuoEiZS — `/home/user/org-brain-decisions/foundation/REPORT.md` (the latest document; research, not a plan)

Zoe's reading of the goal those pages already state (to confirm with the owner):
- Master plan: "The one problem this plan is organised around: platform agents and phase agents report work as 'done' when nothing shows it is."
- Foundation plan v3: "Your thesis is right, and it can be proven on one command." Closing a work item becomes a declared state change whose precondition is evidence, checked by someone other than the doer (the finish check; record-only, then enforced).
- Foundations report section 12: recommended goal = merge "earned autonomy" (the platform's own change process runs under rules R1-R6) with "one hard build that must escalate"; measured by false "done" among audited units, the owner's minutes per accepted unit, planted defects caught.

Consequence for Stage D: do NOT invent new goals from nothing. Start from this goal, complete it with the batch 2 research (Work Graph, roles, signals, knowledge), and test whether pursuing it forces the vocabulary and schema to be built. Other candidates are compared against it, not instead of it.

## 22 Dec 2026, 13:49 ICT: new working process (owner's message)
Double usage allowance until 25 Dec. Use platform agents to coordinate and execute. Bootstrap first: never build a bootstrap layer and what depends on it at the same time; when in doubt, improve the lower layer. Order: vocabulary, then database schema, then the rest of core infrastructure. Per stage: questions in manageable batches, progressive refinement, agreement (scope, approach, dependencies, deliverables, acceptance criteria), delegation to platform agents, back to planning the next stage while they work, verification against the acceptance criteria before dependents proceed. "For now, focus exclusively on the vocabulary and semantic foundation stage."

## 22 Dec 2026, about 13:55 ICT: vocabulary stage, batch 1 answers
1. Scope: the whole core set (about 80 concepts) enters the glossary now. (Changes the glossary rule "nothing is defined ahead of need".)
2. Home: Org Brain's GLOSSARY.md, each entry recording its source; Karant's and SS Automation's glossaries stay untouched as sources.
3. Renames: "Rename everything now" (code, commands and tables), NOT my recommendation of new lines only.
4. Approval: the owner rules on the conflicts only (about 15), on one page with sources; his own words unchanged are adopted without review.

## 22 Dec 2026, about 14:00 ICT: vocabulary stage, batch 2 answers
5. Databases: renamed in THIS stage too (stored states such as discharged/waived, columns such as claimant/discharger), not deferred to the schema stage. NOT my recommendation.
6. Old command names: removed at once (fail with a message naming the new one), no alias period. NOT my recommendation.
Stated by me before the questions and not objected to (to be confirmed in the stage agreement): three changes are structural, not renames, and wait for the schema stage: work item splits into notification and claim; "done" stops being a state; "expired" becomes computed "overdue".
Next: build the conflicts page (owner rules on about 15 to 20 term conflicts with sources), then draft the stage agreement (scope, approach, dependencies, deliverables, acceptance criteria, roster).

## 22 Dec 2026, about 14:05 ICT
Owner interrupted the building of the rulings page: "let's plan this set out first. So I know what is going on." I presented the five-step stage plan in chat (rule on conflicts; agree the stage; words only; renames outermost first with the bus last; verify). Not yet agreed.
Owner then added a standing preference: where a decision allows it, prefer the option that is simpler in its END STATE (easier to think about, understand, review), not the one that is easier to do.

## 22 Dec 2026, about 14:20 ICT: vocabulary design principle (owner)
The distance in meaning between the words should be maximized, for the simplest set. Where two words describe roughly similar things, an option is to keep ONE word: generalize the two, leave out the parts specific to or dependent on either side, keep the independent part they share (an abstraction of both).
My proposed test (not yet confirmed by the owner): merge two words unless some rule, record or check treats the two things differently; what was specific to each side becomes a stated property or kind of the general word, never a second word.

## 22 Dec 2026, about 14:25 ICT
Owner confirmed the merge test ("Yeah, I would consider that as a simpler end state. It's like two sides of the same coin"): a simple end state is the object; the fewest words, furthest apart, no two words for one thing, is how the vocabulary expresses it.
Rulings page created: "Vocabulary rulings", https://claude.ai/artifact/6QmhkRxYderAvdWkV63XWk (slug 2bcf5954-718c-42a4-9072-c3200ea8e355), source /home/user/org-brain-decisions/rulings/index.html, answers in db collection "rulings" (doc id = ruling id: claim, unit, end, parties, rater, sponsor, body, criterion, banked, enforce, evidence, signals, charter, grant, fit, config, handback, new, rule, wait).
Picks that CHANGED from the finalized plan under the new test: oracle and judge retire into "rater"; sponsor and person of record merge into "sponsor"; key result / goal evidence / acceptance criterion merge into "criterion" (no "key result"); "signal rule" retires into Karant's "tripwire" and "observation" folds into "event" (less sure); "loadout" and "admission" not added; Infinitary's evidence grade dropped for SS Automation's four evidence layers; charter generalised; banked generalised.

## 22 Dec 2026, about 14:30 ICT
Owner's reflection: the vocabulary exercise is a first exercise in identifying the boundaries of identities and establishing identities by their properties, "the atomic primitive of the thinking process". My reply: proposed that each glossary entry carry two fixed fields, "Is a" (its kind) and "Differs from" (nearest neighbour and the rule that separates them); noted two sorts of identity (a concept's, by properties; an individual's, by an assigned id that survives change). Awaiting his answer.

## 22 Dec 2026, about 14:35 ICT
Owner's observation: obligation against unit showed an objective thing first, then "subjectivity" added (the one who asked may not do it) giving a different meaning. My reply: the pattern is "the thing itself" plus "a rule about who may stand where"; it separates cards 2, 5, 6, 17 and the central acceptance rule; in the schema the thing becomes a table and the who-rule a check. Proposed: every separating rule is written as either a rule about what the thing is or a rule about who.

## 22 Dec 2026, about 14:40 ICT: ORDER of the vocabulary (owner, long voice message)
The order in which the words are worked on and read matters: reading a word shapes the level of abstraction you think at. First understand the levels of abstraction this semantic layer involves and its components; then order the words like a maths course: fundamentals first, each lesson building intuition for the next. The glossary should read as a lesson "written by someone who gets it", not only a lookup dictionary; the set is closed ("no semantic leaks out"), so ordering the words turns it into an epistemology lesson. "We have to do that first before I'm confident to have you work on it." He asked what I think we should do.
My proposal in reply: order by dependency (each entry defined only with plain words and entries above it; a script checks closure and cycles); six layers: 1 what is there and what is written (identity, record, event, statement); 2 knowing (criterion, evidence, rater, verdict); 3 authority (decision, grant, charter, sponsor, role); 4 work (unit of work ... goal); 5 running it (body, setting, configuration, tripwire, notification); 6 the product and measuring it. I write the primer (all words, one line each, in order) before any platform agent starts; the rulings page is re-ordered by layer. Awaiting his answer on the layers.

## 22 Dec 2026, about 14:50 ICT: finding interface and deeper layers (owner, voice)
The ordered vocabulary must live in a physical, computable object (file or database) and needs an interface so an intelligent reader (person or agent) with a question finds the right word quickly: like chapters in a book or lectures in a course. Arrange the meaning once, well, and search is already optimised by the order. "That's the thing we have to design." Also: the layers can go deeper (he went from early philosophy to modern when he worked on the semantic space); deeper reading, same understanding at the end.
My reply: one ordered file, four depths of reading (six questions; layer introductions; one line per word; full entry) and three ways in (by question, by word including avoided words, by neighbour: is a / differs from / used by), all generated from the one file by the script that checks the order; no new tool yet. Proposed a layer 0 "taken as given": same, happen, say, so, may, want (undefined, named, never linted); observed each of layers 1-4 adds givens and layers 5-6 add none (my reading, to be tested). Awaiting his answer on layer 0; next deliverable is the primer.

## 22 Dec 2026, about 14:55 ICT: books (owner, voice)
Turn the ordered vocabulary into something like written books, one per aspect (he named: linguistics, metaphysics, truth, identity, organisation and communication), each going from fundamentals to full understanding of that aspect. The repeated introductions across books let an intelligent reader see the connections and know what they are missing. Aim: agents that are proactive about understanding instead of assuming they know; able to see things the way the owner does, connect the dots and raise each other ("synergy"), not agreeable sameness. "So from there I think we get a plan to do this one."
My reply: books = the layers (book 0 how to read + six givens; 1 identity and record; 2 knowing; 3 authority; 4 work; 5 running it; 6 product and measurement). Design fork put to him: each word defined ONCE in one source, books are reading paths over it (introduction written by hand, entries pulled in, prerequisites shown not rewritten), so the repetition is in presentation only. Plan: Book 1 in full as the pattern; then all books at one line per word with rulings in reading order; then agents write full entries, a second checks sources, a script checks order and builds index and books; renames after, bus last. Karant's Tradition / Where we depart lines carry the deeper philosophical reading, added later.

## 22 Dec 2026, about 15:03 ICT: infrastructure book (owner)
"I think at least you should introduce a book on infrastructure, of the company and product... I feel like this aspect is missing, but I'm not sure. Do you already take this into consideration?"
Checked: Org Brain's glossary has no entry for repository, database, deployment, credential, secret, schedule or the agent bus (only Environment update, Account key, Spend cap, Model price touch it); my 80-word core set had body, configuration, permission, spend cap scattered, not as an aspect. So: only partly considered. Proposed a new Book 5 "Infrastructure" (new given: "can", against "may"), with communication split out as its own book. Sources in Karant and SS Automation for these words not yet read.

## 22 Dec 2026, about 15:05 ICT: wiki style (owner, voice)
Use wiki style: books and the dictionary are written separately, as society does (books to understand an aspect; lessons or lectures that follow or re-slice books; a dictionary for a word you do not know). In text, a word in double brackets (as in Obsidian) is the ONE kind of link: a reader clicks it, an agent knows it can "take a peek". The link makes looking a word up the shortest possible step. He asked me to rephrase, then respond. (He did not answer the infrastructure question; I take the default "what things run on" until he says otherwise.)

## 22 Dec 2026, about 15:20 ICT: GitHub-clickable links, ontology, change propagation (owner, voice)
1. Links must be readable AND clickable on GitHub: use a format that gives that (so not Obsidian double brackets).
2. Ontology: the world has a discipline for it; use ontology for the project. Is the format the dictionary is stored in enough to reconstruct the ontology, or is another file needed?
3. Linking must make it verifiable that when a word changes meaning, every piece connected to it changes too: semantically (text) and concretely (the code that implements it). "When a meaning changes, how does the expression of the world change."
He asked me to rephrase, say how, then plan from there.

## 22 Dec 2026, about 15:25 ICT: no lessons; skills from books (owner, voice)
Lessons are not needed. Books and dictionary are enough. Skills can be generated from them: code prepares the data; something (an agent, maybe none, maybe Jev in decision-tree style) says "to learn this skill, this is what you have to read"; an agent who knows how to be good at it writes "how to be good at this skill", which is the skill agents then use. Full circle: everything benefits from well-constructed representations that are efficient to understand and to compute. He asked: rephrase; say whether it is a good idea; if not, why; discuss; conclude; then plan.

## 22 Dec 2026, about 15:27 ICT: Jev as a decision tree for retrieval (owner, voice)
For "what to read", Jev can hold a decision tree that decides on the properties shown in the vocabulary entries, builds a graph from them, and retrieves by deciding what the asker wants to know ("our interpretation of it, because that's how we design Jev"): the angles in the tree select the meaning, to help the asker understand "better, more efficiently, more precisely".
My reply: good, because the dictionary's fixed lines are the closed option sets Jev needs; Jev classifies the question, code does the lookup; unsure falls back to the book's introduction. Requirement for THIS stage: the properties are closed sets (book, is a, differs by what or who, in code). The tree itself is tested after the books exist, as the already planned question-routing experiment, against "the agent reads the nine questions itself".

## 22 Dec 2026, about 15:30 ICT: the outcome wanted, and a transition plan asked for (owner)
"I think we can structure the dictionary in a way that makes it ready to support graph construction in the future. However, we're not testing or implementing JEV yet. I'm only highlighting it as a potential use case that we should accommodate in our design." Then he asked for a systematic transition plan from the current state to the target state, with milestones, dependencies, acceptance criteria and verification, before any implementation, answering eight questions: how the current state compares with the wanted one; how the acceptance criteria are shown met; where each type of data is stored and what its single source of truth is; how duplicates and conflicting meanings are found and removed; how they are kept from coming back; how to migrate without losing knowledge or breaking what works; the right order without circular dependencies; how each milestone is verified.
My reply: the plan in `vocabulary-stage/TRANSITION-PLAN.md` (ten milestones, 0 to 9).

## 22 Dec 2026, about 15:40 ICT: plan approved; three agents; all three agree at each step (owner, voice)
"I want 3 agents to work on this, to help you work on this. I want you to be the main guy, and then, you know, tell the other 2 to help you confirm on stuff, or help you review things for you, or have them do things for you regarding, you know, the plan, to speed things up. Because we have, you know, double token under 25." "Before I conclude, you know, at each steps at least, like, have all 3 of you agree on it. Just make sure each of you guys stand your ground, you know. Don't be persuaded easily. Stand your ground. If something you don't think is true, go prove for yourself." "Alright, I approve of this transition plan. Let's do it."
What I did: Zoe leads; Hugo (engineer) and Ivy (agent-evaluator) are the other two. Milestone 0 opened as issue 733 of Awannaphasch2016/org-brain. A step is concluded only when each of the three has posted its own verdict with what it checked itself.

## 22 Dec 2026, about 16:27 ICT: research in the database (owner)
"Can we just put research in database? So the Git repo is not so cluttered, you know. And later on we can join it with our OP CLI to expose by having JV as a decision tree to see what to expose."
My reply: agreed as the end state. No existing table fits (the decisions table takes only decision records), so it needs a new table and `ob` commands. Recommended doing it in the schema stage, because tables come after words by his own order, and keeping the research record out of `main` until then, on a branch that is never merged. Asked him which: schema stage, or build the table now.

## 22 Dec 2026, about 16:30 ICT: the nine books (owner)
Shown the nine books beside the six aspects he named, with my recommendation to keep the nine because organisation is too large for one book. His answer, quoting that recommendation: "I take your recommendation."

## 22 Dec 2026, about 16:32 ICT: research goes into the database in the schema stage (owner)
Asked "Should the research go into the database in the schema stage, or should I have the table built now?", his answer: "Schema stage".
So: the research record is not merged into `main`; it stays on a branch, fixed by a tag, until the schema stage designs its table and the `ob` commands that read it. Each document then gets properties from closed lists (kind, subject, date, source project) so that a decision tree can branch on them later. Jev is not built or tested in this stage.

## 22 Dec 2026, about 16:40 to 16:55 ICT: what comes next, and how the books are judged (owner)
- "In the meantime, so after this, what are we doing next? And can you also plan the transition? Create transition plan for the once we done with this vocabulary too. So while waiting for work, let's do some work, and if the work come back and we need to change the plan, that's fine. At least keep things moving."
  My reply: a draft transition plan for the schema stage, in chat only (S0 measure, S1 a safe way to change a database, S2 the form, S3 the whole design at one line per entry, S4 to S6 build in book order, S7 UI, S8 agent bus, S9 verified). Asked: build every table now, or reshape what exists and add each new table with its first reader. Not yet answered.
- He asked what "one line per word" meant: "I thought we were writing a book that like intellectual person just read to learn about stuff." Answer given: milestone 2 is only the outline used for his rulings; the books are full prose, written in milestone 4, with Book 1 in full as the sample in milestone 1.
- On how the books are judged: "when you start writing, I want to have another agent that just read and just be kind of like from a reader point of view, and another one is from like editor point of view, you know, and then you know you are the writer, the editor, the reader. Just kind of don't have to know what other people do, just from their point of view evaluate the outcome and give feedback. And then when all of them said things were good, then we have books that are verified by the first reader. He likes it, the editor likes it, and that the writer is so happy with it."

## 22 Dec 2026, about 17:06 ICT: the style of the books (owner)
Shown two sample paragraphs on "obligation": A starts from a situation and lets the definition arrive as its answer; B starts from the structure and derives the word. His answer: "Start from a situation. Could be, style A and B, I think both are very useful. So, and it's help balance each other out too, because style B pretty much is a use case, right, of how you express things. So I think both of them should be combined,"
So: each idea opens with a situation, then states the structure plainly, and the definition follows from the two.

## 22 Dec 2026, about 17:10 ICT: a book with an algebraic lens (owner)
"I think there is another book I want to write about almost like a algebraic perspective, lens on the semantic, I think I did this work somewhere in probably either SS Automations or KARNT-agent repo. But the idea is kind of like, if you look into this semantic deeply enough, right, it's almost there's algebraic properties, and then this kind of set the foundations of how to express a certain paragraph of prose in a more in a semantically precise way, which also expose kind of like which apply like a properties of objects and operations, and I feel like we can write that in more like a book format where there's an axiom and we build it from there up to and lemma and all that"
What I found (read as sources, not run):
- SS Automation at `2850b3d`: `.claude/kernel/axioms.yaml` (eight axioms A1 to A8, each with a statement, a justification, a formal expression and the principles derived from it); `.claude/kernel/principles.yaml` (principles, each with the axioms it derives from and the reasoning); `.claude/commands/proof.md` (a command that builds a proof from axioms through lemmas); `.claude/explorations/2026-02-01-traceable-derivation-pattern.md`; `docs/adr/011-eleven-primitive-ontology.md` (Entity, Property, Relation, Constraint; State, Event, Process, Context; Function, Identity, Modality); `docs/adr/012-semantic-inheritance-framework.md`.
- Karant at `1738a6a`: `CONTEXT.md` entries Substrate algebra (:585), Merge type (:560), Resource algebra (:2494), Visual algebra (:988); `docs/record/bending-semantic-space.md`, finding F-002 ("If every new concept requires a new name, you have a glossary, not an algebra").
Not yet decided: where the book sits and when it is written. The seven givens proposed for Book 0 and his own eleven primitives are two candidate sets of starting notions and must be reconciled in milestone 1.
Decided, about 17:08 ICT: asked "Should the algebra book be a tenth book written after your rulings, or the foundation the other nine are built on?", his answer: "Yes the tenth book".


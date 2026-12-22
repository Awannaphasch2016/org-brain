# 1. Identity and record

- Poles: the one who acts | what stays written
- Question: Who is there, and what is on record?
- Opening quote: "decisions by five humans write one name" | karant/docs/record/gaps.jsonl:421
- After reading: A reader can take any line, row, name or blank in Org Brain and say what kind of thing it is, whom it is written against and how they were recognised, and what may and may not be worked out from it.
- Uses words from: 0
- Parts: What is written (1.1 to 1.2); What it is about and how it is now (1.3 to 1.8); Where it stands and how it ends (1.9 to 1.11); Who acts and who says (1.12 to 1.16); Sorting and closing (1.17 to 1.19)

## Sections

### 1.1 What was written stays written
- Asks: Why may a line that says what happened never be edited?
- Situation: On Monday a customer approves a design and a line says so; on Tuesday they reject it and someone changes Monday's line to show the latest. By Wednesday nobody can explain why the developer started building. (The written book's case, kept.) Added case: the same record is kept in two places, or is added on a side copy nobody reads, and two readers count different totals.
- Structure: What happened and how things stand age differently: the first can never be made untrue, the second is overtaken by the next thing that happens. So a line that says what happened is dated, written as it happens, never edited, and put right only by adding another. Added: it has one home that every reader reads; a second copy, or a line left on a side copy, is not kept.
- Arrives at: record (existing; from Karant)
- Ideas: b01-024, b01-068
- Gaps: none
- Sources: org-brain/books/1-identity-and-record.md:19; karant/CONTEXT.md:2962; org-brain/knowledge/lessons/L-113.md:11; karant/docs/record/lens-runs.md:426
- Analogy: none
- State: part: named tables refuse every change through their own triggers (`acted_for_records_no_change`, `obligation_events_no_change`, `spend_reservations_no_change`, `model_prices_no_change`, `authority_records_no_change`, `retirements_no_change` in `lib/platform-schema.mjs`), and `scripts/check-database-copies.mjs` fails on a second copy of a database's rows in the repository; other tables that say what happened (`audit_events`, `run_events`, `model_calls`) have no such trigger, so "never edited" is not the rule for every record.
- Links: 1.2, 1.16, 1.17, 2.23, 5.2, 9.2, 9.18
- Leans on: book (0.8)

### 1.2 Most of what happens is never written
- Asks: Which happenings get a record, and who decides that?
- Situation: A program's change breaks the site. Someone asks what the program read before it made the change and finds no line at all; the run before it went well and left no line either, so nothing written shows how a good run goes.
- Structure: A happening and the record of it are two things, and most happenings leave no record. Which kinds of happening are recorded is settled ahead of time as a closed list of types, so that nobody decides case by case whether to save, and widening the list is a decision. Such a record says only that the thing happened, with what it was decided on at that moment; that it worked, and what followed from it later, are happenings with records of their own, and a row filled in afterwards says that it was.
- Arrives at: event (new; from Karant; borrowed from CloudEvents, the cloud computing standard for describing events)
- Ideas: b01-008, b01-027, b01-028, b01-029, b01-033, b01-055, b01-078, b01-087
- Gaps: B4, W6
- Sources: karant/CONTEXT.md:3055-3066; ss-automation/.claude/abstractions/architecture-2026-01-03-logging-as-storytelling.md:204; org-brain/docs/agent-delegation.md:76; ss-automation/.claude/kernel/glossary.yaml:584
- Analogy: "An event is a *budgeted* vocabulary, not a log line" | karant/CONTEXT.md:3063-3064
- State: part: closed lists of types exist for obligations and stop reasons, an acted-for record is written before the effect, and a later effect is its own row; the bus's event kind is free text, so a bus event is not yet an event in this sense
- Links: 1.1, 1.16, 3.6, 6.4, 6.5, 12.8
- Leans on: record (1.1); decision (3.7); run (4.7); ask (4.12)

### 1.3 What the writing is about
- Asks: What makes a thing the same thing when everything about it has changed?
- Situation: A project is renamed, its people change, its deadline moves twice and no word of its first brief survives; everyone still says it is the same project, and every answer to "what makes it the same" fails. (The written book's case, kept.)
- Structure: A thing is the same one only because it was set up once as one thing and has been kept as that one since: it carries a mark that means nothing and is never given to another, and everything written about it carries that mark at its head. Changed: not everything about it is free to change. For each kind of thing, whoever sets the kind up says which change makes it another one (a requirement keeps its mark when its wording changes and gets a new one when what it demands changes). The word is a narrowed borrow, and the section says so: from domain modelling, narrowed from SS Automation's "anything that exists" to "what is kept as one"; Karant avoids the word and gives its reason.
- Arrives at: entity (narrowed; from SS Automation; borrowed from domain modelling in software design)
- Ideas: b01-040, b01-062
- Gaps: B1
- Sources: org-brain/GLOSSARY.md:316; karant/CONTEXT.md:3242-3252; org-brain/knowledge/guidelines/traceability.md:51; ss-automation/.claude/evolution/2026-01-19-cross-project-isolation.md:166
- Analogy: none
- State: part: rows carry an id that means nothing (uuid keys), a run's identity is written once (trigger `runs_identity`, function `runs_identity_kept`, `lib/platform-schema.mjs`), and a requirement keeps its id on rewording and gets a new one when the obligation changes (`knowledge/guidelines/traceability.md`, "Revisions"; test "every requirement carries category, priority, verification, and status; a withdrawn one keeps its ID", `tests/srs-structure.test.mjs`); no kind other than the requirement says which change makes a thing another one, and `GLOSSARY.md` gives Entity "In code: none yet".
- Links: 1.1, 1.4, 1.8, 1.11, 0.11, 9.3, 9.19
- Leans on: book (0.8); given (0.16); brief (6.19); project (7.3); requirement (7.5)

### 1.4 How things are now
- Asks: Where does a thing's current name, price or set of keys come from?
- Situation: The project was named "Acme site" in March and "Acme and Bolt portal" in May. Its name in May is not a third thing kept somewhere; it is what you get by reading the two records in order and taking the last. (The written book's case, kept.)
- Structure: How things are now is never written down as such: it is worked out from the records, sometimes with the clock, and can change the moment a record is added. Where the answer is stored for speed, adding the record and updating the stored answer are one step that happens whole or not at all; a stored answer changed by hand is Monday's edited line again.
- Arrives at: projection (existing; from Karant; borrowed from the Elm architecture's rule that a view is worked out from the model)
- Ideas: none
- Gaps: none
- Sources: org-brain/books/1-identity-and-record.md:43; karant/CONTEXT.md:2038-2044; org-brain/knowledge/standards/STD-QUA-004.md:12; org-brain/docs/commands.md:70
- Analogy: "a hand-synced view is a stored belief wearing a screen" | karant/CONTEXT.md:2042
- State: part: built for obligations (trigger `obligation_events_projected` updates `obligations.state` in the step that adds the event, and trigger `obligations_no_change` refuses a direct change, `lib/platform-schema.mjs`; test "state changes are an append-only history; obligations.state is only their projection", `tests/obligations.test.mjs`) and for views worked out on reading (`hypothesis_status` and `experiment_validity` in `experiments/schema.sql`; `workflow_findings_current`, `authority_periods`); other stored answers (`runs.status`, `step_runs.status`, `design_runs.status`) are updated in place, not worked out from records.
- Links: 1.1, 1.3, 1.5, 1.6
- Leans on: book (0.8); record (1.1); project (7.3); step (7.7); reading (8.1); clock (13.1)

### 1.5 Nothing is concluded from a projection
- Asks: May a check, a decision or a new record rest on what a page shows?
- Situation: A gate reads a label on a page to decide whether work may go on. The label was set by whoever touched the page last, so the gate checks what someone happened to write; and a copy of the page sent out last week still reads as if it were today's.
- Structure: The direction runs one way: a projection is worked out from records, and no record, check or decision is worked out from a projection; whoever needs the answer reads the records again, and where a copy and the records disagree the records are right. Nobody owes a projection a refresh, because it is rebuilt when asked. A copy that leaves the store carries the moment it describes, written on it as a date; a projection declares which records it reads, and one that cannot be worked out again says it is stale. What no record can yield, such as a plan or the reason for a direction, is not a projection and needs a record of its own.
- Arrives at: none (said in plain words; the word for it is valid time, defined later at 13.2)
- Ideas: b01-001, b01-002, b01-004, b01-010
- Gaps: D1
- Sources: karant/CONTEXT.md:2224-2233; karant/CONTEXT.md:2038-2056; karant/.claude/skills/palad/SKILL.md:234-243; karant/CONTEXT.md:1294-1301
- Analogy: "Projection is not a witness" | karant/CONTEXT.md:2224
- State: part: some answers are already worked out and never stored by hand (a hypothesis's status, a finding's current state); the date a copy describes, the declared list of records a projection reads, and the stale notice are planned
- Links: 1.4, 2.3, 12.16, 13.15
- Leans on: record (1.1); projection (1.4); check (2.8); decision (3.7); gate (3.16); run (4.7); store (5.1); stale (13.15)

### 1.6 What a row is about settles how it is kept
- Asks: Why do some tables change in place while others only grow?
- Situation: A table of settings and a table of what was done under them are designed side by side. For each, four questions are argued as if they were free choices: who may write it, how often it changes, how it is read, and how long it is kept.
- Structure: A stored row is about one of two things: a standing thing as it is now, which is a stored projection of an entity, or a finished happening, which is a record. That one answer fixes the other four: a standing row is changed rarely and only in the step that adds a record, is read whole and shows the present; a happening row is added as things happen, is read from the newest back, and is never changed. The pair is borrowed from formal ontology (the continuant and occurrent of BFO), applied to what a row is about and never to the row itself.
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: B5
- Sources: karant/CONTEXT.md:3512-3537; org-brain/lib/platform-schema.mjs:1170; org-brain/GLOSSARY.md:98
- Analogy: none
- State: part: the pairs exist unnamed (obligations with obligation_events; organization_settings with acted_for_records); saying for each table which of the two it is, is planned for the schema stage
- Links: 1.1, 1.4, 5.1
- Leans on: record (1.1); entity (1.3); projection (1.4); done (4.20); setting (5.11); step (7.7)

### 1.7 One thing has many names
- Asks: How is a thing found when each system and each speaker calls it something else?
- Situation: A program hears a man's name spoken, writes it down as it sounded, and for days treats that spelling as a different man; it nearly writes to the wrong person. In another system a lookup under one naming scheme answers "not found" for a thing that is there under another scheme, and "not found" reads the same as "does not exist".
- Structure: A name is not part of the thing; one thing carries several at once, each belonging to a system or a speaker. Every such name is kept as a statement that this name, in this system or from this speaker, means that entity. At each edge where a name comes in it is looked up to the mark before anything else is done, work inside uses the mark, and the person is shown the name they used. A weak match is asked about and never guessed, a newly heard form is added and not written over the old, and how far each thing known about a person can be trusted is kept piece by piece.
- Arrives at: alias (new; from Karant)
- Ideas: b01-021, b01-038, b01-073, b01-075, b01-081
- Gaps: none
- Sources: karant/docs/record/gaps.jsonl:277; karant/docs/record/phantom-roster-2026-0901.md:92; ss-automation/.claude/evolution/2026-01-02-ticker-resolution.md:146; ss-automation/.claude/bug-hunts/2025-12-30-linebot-returns-errors-symbol-resolution-issue.md:437
- Analogy: "Outward reach resolves through the WRITTEN name, never the agent's accent." | karant/docs/record/phantom-roster-2026-0901.md:92
- State: part: a person's Slack, GitHub and sign-in names are joined to one person (external_identities), and a renamed field keeps its old name as a deprecated alias; a kept list of heard or foreign names, with the rule to ask on a weak match, is planned
- Links: 1.3, 1.4, 1.10, 1.14, 1.16
- Leans on: entity (1.3); person (1.12); statement (1.16); done (4.20)

### 1.8 What cannot change is named by what it contains
- Asks: When are two texts the same text, and what exactly did an approval approve?
- Situation: A customer approves a design on Monday; on Wednesday a page of it is altered and the design is about to be delivered under Monday's approval. Elsewhere a score is on record, and nobody can say which wording of the instructions produced it.
- Structure: An entity's mark means nothing because what is said about the entity may change. A text that must never change is named the other way: by a mark worked out from its content, so the same content is the same thing wherever it is stored, and one changed character makes another thing. A record that approves, scores or points at such content names that mark, never a label that could later be moved to other content; changing the content therefore means a new thing and a new approval.
- Arrives at: fingerprint (new; from Org Brain; borrowed from content addressing in computing, where the hash of a content is its name)
- Ideas: b01-061, b01-066, b01-067, b01-071, b01-086
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-078.md:17; org-brain/GLOSSARY.md:119; org-brain/docs/uiux-workflow-manual.md:180; ss-automation/.claude/skills/deployment/ZERO_DOWNTIME.md:479
- Analogy: none
- State: part: built for grader prompts (table `grader_prompts`, whose check holds the hash to the text, and `experiment_runs.grader_prompt`, `experiments/schema.sql`; CD-078), for a grader's version (`lib/grader-fingerprint.mjs`, table `grader_calibrations`) and for approvals, which name the commit (test "merge is refused when the head SHA moved after approval", `tests/merge-guard.test.mjs`); it is not the rule for every text that must not change: a decision record is cited by its id `CD-nnn`, and `ob decisions revise` puts new text under the same id.
- Links: 1.1, 1.3, 2.13, 3.11, 5.13
- Leans on: record (1.1); entity (1.3); approval (3.11); score (8.11)

### 1.9 Where it stands
- Asks: Why must "where is it now?" be answered with one word from a fixed list?
- Situation: A piece of work is asked for, taken up, handed in and sent back. Three people with the same four records in front of them are asked where it is: one says "nearly done", one says "fine, I think", one says nothing. (The written book's case, kept.) Added case: a stored row says "idle" for a worker when nothing is running that could be idle.
- Structure: For the one question of where an entity stands, the answer is one word from a short closed list that covers every case exactly once and includes unknown. It is read from records alone, so it changes only when something happens; "stuck" and "silent" need the clock and are projections of another kind. Added: the list also declares which moves from one word to another are allowed, so a record that would make a move outside them is refused.
- Arrives at: status (existing; from Org Brain)
- Ideas: b01-046, b01-057, b01-088
- Gaps: S3
- Sources: org-brain/lib/vocabulary.mjs:18; org-brain/lib/platform-schema.mjs:1178; org-brain/docs/agent-bus/README.md:210; karant/CONTEXT.md:1288
- Analogy: none
- State: part: closed lists that include unknown are built; allowed moves are declared and refused for obligations and declared for two product workflows, not for the other lists; the bus reads "silent" and "lost" from the clock and calls them statuses
- Links: 1.4, 1.10, 4.20, 5.19, 13.9
- Leans on: book (0.8); record (1.1); entity (1.3); projection (1.4); unknown (1.10); done (4.20); clock (13.1)

### 1.10 A missing record means one of three things
- Asks: What does it mean when nothing is written where a record could be?
- Situation: A report has an empty space where a customer's words should be quoted, and the writer, sure of what was said, fills it with a likely sentence. Elsewhere a piece of work was put right weeks ago but never closed, and every count still lists it as open.
- Structure: Where no record is found, three cases are possible and the blank does not say which: nothing was owed, so the blank means nothing; a record was owed and its due point has passed, which is a fault that can be found by looking for what is owed; or someone wrote, by an act, that the thing is not known. None is assumed. A blank is never filled with a likely value, and made-up content standing where a record would be is marked as made up. Where a record is owed at a steady beat, the missed beat is itself the finding, and no "gone" is written in its place.
- Arrives at: unknown (existing; from Org Brain)
- Ideas: b01-012, b01-026, b01-063, b01-080
- Gaps: B7
- Sources: karant/CONTEXT.md:150-153; org-brain/GLOSSARY.md:231; karant/docs/record/seatworthiness-battery-v1.md:70; karant/evals/agents/miner/weak-evidence/fixtures/pass.md:15
- Analogy: "absence IS the signal, no alive:false is ever written" | karant/docs/record/seatworthiness-battery-v1.md:70
- State: part: unknown is a value of every closed list and is never replaced by a guess, and what is owed and by when is kept wherever an obligation exists; telling the three cases apart for every kind of record is planned
- Links: 1.7, 1.9, 2.10, 4.5, 5.19, 13.9, 15.16
- Leans on: record (1.1); report (6.26); value (10.1)

### 1.11 No record is removed
- Asks: How does a thing stop counting if no line may be deleted?
- Situation: A price that is no longer right is deleted from its table, and next month nobody can explain a cost that was reckoned with it. A closing line written about one open item mentions its neighbour in passing; the count of open items falls by one too many, and nothing can open the neighbour again.
- Structure: A thing stops counting by a later record that names exactly that thing and says why, and the record is refused while anything still open points at the thing. The thing and all that was written about it stay, its mark is never given to another, and "withdrawn" or "retired" is a status read from that record. Because an ending cannot be edited away, the record that ends a thing names that one thing and no other.
- Arrives at: retirement (new; from Org Brain)
- Ideas: b01-005, b01-006, b01-015, b01-035, b01-056, b01-065
- Gaps: none
- Sources: org-brain/docs/commands.md:71; org-brain/knowledge/guidelines/requirement-quality.md:24; karant/docs/record/gaps.jsonl:320; karant/.claude/skills/work-graph/write-ops.md:57
- Analogy: none
- State: part: retirement is built for a model price, and a withdrawn requirement keeps its mark by rule; other kinds of thing have no retirement yet
- Links: 1.1, 1.3, 1.9, 3.26, 3.27, 4.19, 13.13
- Leans on: given (0.16); record (1.1); status (1.9); cost (10.3)

### 1.12 The one who is there
- Asks: Who can, in the end, be asked to answer for what was done?
- Situation: Mali signs in with a work email on her laptop, a phone number in the chat, and "mali-w" in the code repository; to the software these are three accounts with nothing in common. Something she approved turns out badly and someone has to be asked why. (The written book's case, kept.)
- Structure: The question goes to a human being, who can explain, be wrong, put it right and be told not to do it again; an account can do none of this. A program can act under a name, but it cannot be the last one asked: behind everything a program does there is a human being who answers for it. The word is not "user", which names one sign-in.
- Arrives at: person (existing; from Org Brain)
- Ideas: none
- Gaps: none
- Sources: org-brain/books/1-identity-and-record.md:63; org-brain/GLOSSARY.md:339; karant/docs/record/gaps.jsonl:169
- Analogy: "An account is a door, and she is the one who walks through it." | org-brain/books/1-identity-and-record.md:67
- State: part: every controlled action names the person it was for (`acted_for_records.for_user_id`, not null, `lib/platform-schema.mjs`), and an `ob` command acts for the person whose account key it carries (function `command_account_by_key`); a platform agent on the agent bus has no person recorded behind it (table `agents` in `docs/agent-bus/schema.sql` has no such column), and the people table is still named `users`.
- Links: 1.13, 1.14, 3.1, 16.2
- Leans on: book (0.8); done (4.20)

### 1.13 The same one, each time
- Asks: How is it known that the same one acted, across accounts, keys and machines?
- Situation: Three records say that "Mali", "mali-w" and account 4471 each did something, and nothing says whether the same one did. A program that works under the name "Hugo" runs on one machine today and another tomorrow; a record reads "Hugo promised to fix this", and someone must answer for it tomorrow. (The written book's case, kept.)
- Structure: Whoever acts, a person or a program, a background job included, is kept as an entity set up once and outlasting every account, name, key and machine, and everything done is written against it. The machine is never part of who it is: if it were, a move to a new machine would end one and begin another. Changed: the sense of the word is stated (who it is that acts, as kept; not "sameness over time" and not the inner life, which are SS Automation's senses). The paragraphs on accounts and on how an identity is recognised move to 1.14.
- Arrives at: identity (existing; from Karant; borrowed from identity and access management)
- Ideas: b01-019, b01-059, b01-070, b01-076, b01-077
- Gaps: W1
- Sources: karant/CONTEXT.md:3297-3304; org-brain/docs/agent-bus/README.md:114; karant/docs/record/gaps.jsonl:458; org-brain/GLOSSARY.md:14
- Analogy: "because if it were, moving would be dying" | karant/CONTEXT.md:3371
- State: part: a platform agent keeps one name across sessions and machines on the bus, and a person is one row however they sign in; no one table keeps an identity for every one who acts
- Links: 1.3, 1.12, 1.14, 1.15, 5.7, 5.8, 13.5
- Leans on: book (0.8); record (1.1); entity (1.3); person (1.12); sameness (2.13); run (4.7); done (4.20)

### 1.14 Who it was is known in three ways
- Asks: When a record says who did it, how much is that worth?
- Situation: Five people do real work through one sign-in, and every decision they make is written under one name. On another day a session becomes "Hugo" by typing a start command, and what it then writes looks exactly like what a signed-in Hugo would write.
- Structure: An identity is never met bare; it is recognised, in one of three ways: declared (someone says who it is), authenticated (a secret or key is shown, sometimes through another party's sign-in), and attributed (the name the record itself writes down). Each way has its own grade of trust, and the grade is always named: a record of who did something says which way carried it and sets what the writer claimed beside what the store itself saw. A declared recognition is honest as long as it is called declared. An account is one way of being authenticated, kept as an entity while its keys change; many who act through one account, or one account speaking as many, both cut the tie between the one who acted and the name written.
- Arrives at: recognition (new; from Org Brain; the three ways are Karant's "bindings", borrowed from identity and access management)
- Ideas: b01-003, b01-009, b01-017, b01-018, b01-058, b01-079
- Gaps: B2
- Sources: karant/CONTEXT.md:3297-3320; karant/docs/record/gaps.jsonl:421; karant/CONTEXT.md:3380; karant/docs/record/events.jsonl:2
- Analogy: "KARANT must NOT know who pulls the strings behind a seat" | karant/docs/record/gaps.jsonl:201
- State: part: an acted-for record says who acted, through which key and for whom; no record carries a grade, and a session takes a platform agent's name by a typed command, a declared recognition that is not named as one; naming the grades is planned
- Links: 1.12, 1.13, 1.16, 3.2, 3.6, 5.15, 6.16
- Leans on: record (1.1); entity (1.3); identity (1.13); decision (3.7); store (5.1); session (5.8); secret (5.14); grade (12.6)

### 1.15 An identity is the outside view
- Asks: Is an identity everything there is to the one who acts?
- Situation: A file kept about a colleague mixes what they answer for with notes on how they like to be approached, and the notes come to be read as facts about who they are. A program's standing instructions say "who it is and what it values", and that too gets called its identity.
- Structure: An identity is what is kept from outside so that acts can be written against the same one. It leaves three things out, each with another home: the machine it runs on; what others have noticed about how it behaves, which is kept beside the identity as their statements and never inside it; and what it is like to be the one who acts, with its character, which is its self. This book says only that the self is not the identity and that personality belongs to the self; Book 16 takes self, soul, mind and body in full.
- Arrives at: self (new; from SS Automation; narrowed from its "Self layer" to the inside view of an identity, by the owner's ruling)
- Ideas: b01-020
- Gaps: W1
- Sources: karant/docs/record/gaps.jsonl:220; ss-automation/docs/guides/consciousness-architecture.md:11-16; org-brain/GLOSSARY.md:23
- Analogy: "like humans note things about each other" | karant/docs/record/gaps.jsonl:220
- State: part: a platform agent's profile is kept apart from its name and its accounts; nothing in Org Brain is called a self, and where personality is kept is planned and is Book 16's to settle
- Links: 1.13, 1.16, 11.2, 16.1, 16.3, 16.10
- Leans on: book (0.8); identity (1.13); statement (1.16); fact (2.3); note (2.26); run (4.7); body (5.7); value (10.1); soul (16.1); mind (16.1)

### 1.16 Who said so
- Asks: What is kept when someone tells us that something is so?
- Situation: A line in a file reads "The deployment is healthy." Two days later the site is down and the line is still there; nothing says who said it, when, or whether they had looked. (The written book's case, kept.) Added case: a row said a machine had no access to the code; it was true when written, the machine was given access a day later, and the row, undated, went on being read as true.
- Structure: A system does not know things; what it has is that, at some moment, an identity said something was so. That saying is kept, tied to its author, and may be false. Added: the rule between the two kinds of record. An event says a thing happened and cannot be mistaken about it; a statement says someone takes a thing to be so, and its making is kept as its author and date, not as a second record. A statement about something that can change also says as of when and by whom or what it was measured; what was seen is kept apart from what was made of it, so it can be read again when the reading proves wrong; and a report that code wrote from a run is the code's word, not the word of the one who did the work. The author named on a text follows who wrote it, in both directions: a program's draft is not passed off as a person's, and a text a person rewrote is not left marked as a program's draft.
- Arrives at: statement (existing; from Org Brain)
- Ideas: b01-022, b01-031, b01-060, b04-069
- Gaps: B4
- Sources: karant/docs/record/gaps.jsonl:453; ss-automation/.claude/commands/README.md:367; org-brain/README.md:16; karant/docs/spec/SPRINTS.md:4549
- Analogy: "Nobody touched the row; the world moved under it." | karant/docs/record/gaps.jsonl:453
- State: part: knowledge records and acted-for records carry author and date; a statement record that also says as of when and measured by whom is planned
- Links: 1.1, 1.2, 1.14, 2.1, 2.3, 2.4, 13.2, 13.15
- Leans on: book (0.8); given (0.16); record (1.1); event (1.2); person (1.12); identity (1.13); rule (3.18); run (4.7); report (6.26); reading (8.1)

### 1.17 What would make it untrue decides how it is kept
- Asks: Given any passage of writing, how do I know how it must be kept?
- Situation: A file calls itself a specification and a newcomer follows it; it is in fact an account of how the thing was built last spring, and the product has since moved. In another file one paragraph is a rule that carries its own measured number: half of it is fixed for ever and half of it is ageing.
- Structure: The test of the first section, put to any passage, sorts all writing by one question: what would make this untrue? Nothing (a record); the product changing under it (a rule); the next one who follows it failing (a procedure); someone choosing otherwise (a preference); the work it belongs to ending (a working note); its condition being met (a tripwire). The answer, never the passage's own title, fixes how it is kept. The question is put to a passage, not to a file, and a passage that is two kinds at once is split. Only the first kind is this book's word; the others are named here in plain words and get their entries in later books.
- Arrives at: age test (new; from Karant)
- Ideas: b01-023, b01-032
- Gaps: B3
- Sources: karant/docs/agents/storage.md:7-25; karant/CONTEXT.md:2955-2971; karant/docs/record/shelve-runs.md:26; org-brain/GLOSSARY.md:275
- Analogy: "a record wearing a rule's clothes" | karant/docs/agents/storage.md:24
- State: planned
- Links: 1.1, 2.26, 3.18, 3.23, 3.27, 13.17, 15.1
- Leans on: book (0.8); given (0.16); record (1.1); fact (2.3); note (2.26); rule (3.18); preference (3.23)

### 1.18 What the later books build on
- Asks: What kinds of thing are there in these books?
- Situation: A later book brings a new word, and the reader cannot tell whether it names someone who is there, something kept as one, something written, or something worked out.
- Structure: The four kinds stay as written: a person is someone who is there; an entity is kept as the same one; a record is written and stays written; a projection is worked out from what was written. Changed: fourteen words, not seven. Identity is an entity; event, statement and retirement are records; status and fingerprint are projections; unknown is a value of a status. Recognition, age test and self are not kinds of kept thing, and the section says of each what it is said of (one act by an identity; a passage; the one who acts).
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: none
- Sources: org-brain/books/1-identity-and-record.md:101; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:53
- Analogy: none
- State: not a behaviour: it says how the book's words are sorted into kinds; for reference, `GLOSSARY.md` holds seven of the fourteen words in the new form (entity, identity, person, projection, record, statement, status), each with its "Is a" line.
- Links: 0.16, 9.7, 9.21, 16.1
- Leans on: book (0.8); record (1.1); event (1.2); entity (1.3); projection (1.4); fingerprint (1.8); status (1.9); unknown (1.10); retirement (1.11); person (1.12); identity (1.13); recognition (1.14); self (1.15); statement (1.16); age test (1.17); value (10.1)

### 1.19 What this book takes for granted
- Asks: Which words and sentences does this book assume without argument?
- Situation: A reader asks what "same" and "happen" mean, and finds that every section has leaned on them without saying.
- Structure: Four words are used without being built from anything else (same, happen, say, so), and three sentences are taken as true: what has happened cannot be made not to have happened; the same one stays the same one whatever is said about it; saying that something is so does not make it so. Changed: the section now admits two things it had passed over. "Happen" is no longer silent, since 1.2 tells the happening from its record; and "same" is used in two ways, kept as one (1.3) and same in content (1.8). It also names one more plain word it borrows ahead of its book: "owed" (1.10).
- Arrives at: none (connecting section)
- Ideas: none
- Gaps: none
- Sources: org-brain/books/1-identity-and-record.md:112; org-brain/docs/vocabulary-stage/ENTRY-FORM.md:36
- Analogy: none
- State: not a behaviour: it lists the words and sentences the book assumes.
- Links: 0.16, 2.13, 4.5, 9.2, 9.3, 9.4
- Leans on: book (0.8); record (1.1); ask (4.12)

## Fates

b01-001 placed 1.5
b01-002 placed 1.5
b01-003 placed 1.14
b01-004 placed 1.5
b01-005 placed 1.11
b01-006 placed 1.11
b01-007 out duplicate-of-book: the written record section already corrects by adding, never by editing
b01-008 placed 1.2
b01-009 placed 1.14
b01-010 placed 1.5
b01-011 out duplicate-of-book: the written book keeps Monday's line so that it explains itself
b01-012 placed 1.10
b01-013 moved 4: when half-done work may be closed is a judgment about work
b01-014 merged b01-007
b01-015 placed 1.11
b01-016 moved 3: whose judgement binds is a question of authority
b01-017 placed 1.14
b01-018 placed 1.14
b01-019 placed 1.13
b01-020 placed 1.15
b01-021 placed 1.7
b01-022 placed 1.16
b01-023 placed 1.17
b01-024 placed 1.1
b01-025 moved 13: replacing a machine and counting its deaths is mortality
b01-026 placed 1.10
b01-027 placed 1.2
b01-028 placed 1.2
b01-029 placed 1.2
b01-030 merged b01-037
b01-031 placed 1.16
b01-032 placed 1.17
b01-033 placed 1.2
b01-034 out duplicate-of-book: glossary Knowledge record: a change is a new record that supersedes
b01-035 placed 1.11
b01-036 out local: the way one project merges branches in git
b01-037 moved 5: what a resource is for and why it is set so is infrastructure
b01-038 placed 1.7
b01-039 merged b01-038
b01-040 placed 1.3
b01-041 merged b01-040
b01-042 moved 2: checking another project's method before reuse is knowing
b01-043 moved 3: how a decision record is reasoned and prepared is governing
b01-044 merged b01-043
b01-045 merged b01-087
b01-046 placed 1.9
b01-047 moved 5: release, build and logic versions say what is running
b01-048 moved 5: where a credential works is a fact about infrastructure
b01-049 merged b01-048
b01-050 merged b01-056
b01-051 merged b01-043
b01-052 merged b01-031
b01-053 merged b01-083
b01-054 merged b01-065
b01-055 placed 1.2
b01-056 placed 1.11
b01-057 placed 1.9
b01-058 placed 1.14
b01-059 placed 1.13
b01-060 placed 1.16
b01-061 placed 1.8
b01-062 placed 1.3
b01-063 placed 1.10
b01-064 merged b01-062
b01-065 placed 1.11
b01-066 placed 1.8
b01-067 placed 1.8
b01-068 placed 1.1
b01-069 out duplicate-of-book: the written projection section already works answers out from records
b01-070 placed 1.13
b01-071 placed 1.8
b01-072 merged b01-058
b01-073 placed 1.7
b01-074 merged b01-073
b01-075 placed 1.7
b01-076 placed 1.13
b01-077 placed 1.13
b01-078 placed 1.2
b01-079 placed 1.14
b01-080 placed 1.10
b01-081 placed 1.7
b01-082 out duplicate-of-book: glossary Request trace id already says it
b01-083 moved 2: a note that later becomes knowledge is Knowing (gap G7)
b01-084 merged b01-083
b01-085 merged b01-083
b01-086 placed 1.8
b01-087 placed 1.2
b01-088 placed 1.9
b01-089 moved 2: drawing a lesson from a check is knowing
b01-090 out duplicate-of-book: glossary Mechanism: a rule and its file cite each other

## Received

b04-069 placed 1.16

## Entries

record | existing | 1.1 | A dated line, written as something happens and kept in one home, that nothing later can make untrue; it is put right only by adding another.
event | new | 1.2 | A record that a happening took place, of a type from a closed list; it says the thing happened and nothing about whether it worked.
entity | narrowed | 1.3 | Something set up once and kept as the same one, which records are about; it carries a mark that means nothing, and its kind says which change would make it another one.
projection | existing | 1.4 | What the records about an entity add up to on one question, worked out and never written by hand.
fingerprint | new | 1.8 | The mark of a content that must not change, worked out from the content itself, so the same content is the same thing and any change is another.
status | existing | 1.9 | The projection that says where one entity stands: one word of a closed list that includes unknown, read from records alone, with its allowed moves declared.
unknown | existing | 1.10 | The value shown when the records do not say; it is never replaced by a guess, and under it lies one of three cases (nothing owed, an owed record missing, or a record that says "not known").
retirement | new | 1.11 | The record that ends a thing: it names that one thing and the reason, and nothing is deleted.
person | existing | 1.12 | A human being: the only one who can, in the end, be asked to answer for what was done.
identity | existing | 1.13 | The entity kept for one who acts, a person or a program; everything done is written against it, never against an account or a machine.
recognition | new | 1.14 | The way an identity was recognised in one act (declared, authenticated or attributed), with its named grade of trust; the word replaces "binding", which Book 6 keeps.
self | new | 1.15 | The inside view of an identity: what it is like to be the one who acts; its character belongs here, not to the identity.
statement | existing | 1.16 | A record that an identity said something is so, with its date and, where the thing can change, as of when and how it was measured; what was said may be false.
age test | new | 1.17 | The one question that sorts any passage of writing: what would make this untrue? The answer fixes how the passage is kept.
alias | new | 1.7 | A record that a given name, in one system or from one speaker, means a given entity.

## Disagreements and doubts

What changes against the written book

- Added sections (ten): 1.2 event, 1.5 (a projection is not a source; no word), 1.6 (connecting, gap B5), 1.7 (names; no word), 1.8 fingerprint, 1.10 unknown, 1.11 retirement, 1.14 recognition, 1.15 self, 1.17 age test. The nine written sections keep their headings and their order relative to each other (now 1.1, 1.3, 1.4, 1.9, 1.12, 1.13, 1.16, 1.18, 1.19). The opening lines change from "seven words" to fourteen, the contents table gains ten rows, and the book gains five parts and an opening quotation.
- New entries (seven): event, fingerprint, unknown (it has an entry in the old form under "Status words"; here it gets its book and the three cases), retirement, recognition, self, age test.
- 1.1, changed claim: adds "one home" (a second copy or a line on an unread side copy is not kept). The sentence "it is written as the thing happens" stays, but 1.2 now says a row filled in afterwards must say so (b01-008 shows such rows exist).
- 1.3, changed claim: the written sentence "Everything that can be said about it may change" and the entry's "nothing else about it is fixed" are too strong. Org Brain's own rule gives a requirement a new mark when what it demands changes (traceability.md:51). The outline says each kind of entity states which change makes a new one. The entry's From line changes from "new" to a narrowed borrow, and its Tradition line gains Karant's objection ("entity" is under Avoid at karant/CONTEXT.md:3252, because it "drops the finite-set discipline"). "Domain modelling" is the field named in gap B1; I did not find a source that names the author borrowed from, so the writer must confirm it before the dictionary names one.
- 1.4, changed entry line only: the glossary says projection is "From: new"; Karant has the projection law with a stated tradition (CONTEXT.md:2038-2051), so From should name Karant. The entry's Avoid line lists "cache" and "snapshot"; Karant uses "cache" for a published copy that carries its date. The Avoid line can stay, but the writer should know the source uses the word.
- 1.9, changed claims: adds "covers every case exactly once" and the declared allowed moves (gap S3). The written sentence that unknown is "for when the records do not say" now points on to 1.10.
- 1.13, changed claims: the last three written paragraphs (the account as a door that is also an entity; how an identity is recognised; "the ways are not equally strong") move to 1.14 and are replaced there by the three ways of being recognised, with named grades. 1.13 states which sense of "identity" is meant (gap W1).
- 1.16, changed claims: adds the rule between event and statement (gap B4), "as of when, measured by whom or what" for a statement about something that can change, and the rule that the author named on a text follows who wrote it (b04-069, received from Book 4). The written paragraph "Not every record is a statement … It was the approval" now uses the word event.
- 1.18 and 1.19: the list of kinds and the list of givens are revised as their Structure lines say.

Second pass: words demoted, and the word that had to change

- Demoted from entries (two): as-of and alias. As-of: its nearest neighbour is a record's own date, and nothing built treats the two differently; 1.5 now says "the moment it describes, written on it as a date", and Book 13 has valid time (13.2) and stale (13.15) for the rest. Alias: a kept name is a statement that this name means that entity, with its author and how far it is trusted; no table, rule or check of ours treats it differently from a statement today (the one table that joins names, external_identities, joins sign-ins, which is recognition). If a general table of names is built, with the rule to ask on a weak match, alias would earn its entry back.
- Kept after the same test: retirement (its own table, its own command, and a check that refuses it while anything open points at the thing); recognition (a record of an act must say which way was used, and a declared one uses no credential at all, so it is not Book 5's credential, 5.15); event, fingerprint, unknown, self and age test stay because other books link to them (6.4, 5.13, 2.10, 16.1, 13.17).
- "Binding" is Book 6's word (6.16), so this book's sense needs another. Proposed: recognition. Reasons: the written book and the Identity entry already say "recognised" ("a record of who did something says which way was used"), Book 3 uses the same plain word in 3.2 ("Being recognised is not being allowed"), and it covers all three ways. Considered and set aside: credential (Book 5's word, and it names only the authenticated way: a declaration shows no credential); attestation (Karant uses it for the store vouching for a claim, again one way only); way in (the written book's phrase for an account; it does not cover the name a record writes down); tie and link (link is Book 0's word, 0.7). Karant itself uses "binding" for both senses, so whichever word the owner rules, one of the two departs from the source and its entry should say so.

Where sources disagree with each other or with Org Brain today

- Event: SS Automation uses it for the happening (glossary.yaml:584), Karant for the record (CONTEXT.md:3055-3066). Taken as ruled in gap B4. Two glossary entries of ours (Acted-for record, Decision) list "event" under Avoid, and the entry form forbids an avoided word that is another entry's term; those two Avoid lines must change, and someone must say whether an acted-for record is an event.
- Avoid lines of this book's entries that other books now run into: Statement avoids "fact" and "note", which Book 2 defines (2.3, 2.26); Identity avoids "principal", which Book 3 defines (3.1); Record avoids "log" and "history". From this book's side, "fact" is the hard one: 2.3 calls what is on record a fact, while 1.16 says that keeping a statement does not make it so. If "fact" is allowed, it must mean an event or a statement as kept, never what a statement says.
- Overlap to settle between books: 1.5 and 2.3 both carry Karant's "Projection is not a witness" (1.5 for projections, 2.3 for facts); 1.1's "one home" and 5.2 (copy); 1.1's "put right by adding" and 2.23 (correction); 1.11 and 3.26 (supersede), 4.19 (drop), 13.13 (tombstone). Each pair should end as one claim in one book and a link from the other.
- Missing records: Karant says "State is always stored, never implied by absence" (CONTEXT.md:150) and also "absence IS the signal, no alive:false is ever written" (seatworthiness-battery-v1.md:70). 1.10 reconciles them through the owed case: a beat is owed, so its absence is a fault that can be found, not a meaning read into a blank. The owner should check that this reading is his.
- Status and the clock: the bus calls "silent", "unresponsive" and "lost" statuses and reads them from a heartbeat's age (docs/agent-bus/README.md:210). The book says a status never reads the clock. Either the bus words become projections of another kind, or "lost" becomes a status only once the bus writes the record that ends the session. The outline assumes the second.
- No reopen: Karant's ledger has no record that reopens (gaps.jsonl:320); Org Brain's obligations allow expired to become discharged (platform-schema.mjs:1178). Both fit 1.9's "allowed moves are declared", but they are different choices.
- Identity: the glossary has three uses in one file: the new-form entry (an entity kept for one who acts), "Agent identity" (a platform agent's accounts outside Org Brain, which 1.14 would call ways of being recognised), and "The name is the identity" (line 14). The entry "Agent identity" needs another name or a note once recognition exists.
- Grades of trust: the sources name the three ways but give no closed list of grades. Karant's event log uses declared, authenticated with the provider named, and system (events.jsonl), and its vocabulary adds attested for a machine (CONTEXT.md:3384). The owner must fix the list before the entry is written.
- Karant says the product must not know who is behind a party while the log must know the whole chain (gaps.jsonl:201). Org Brain is both product and log. 1.14 keeps only the second half; the first half belongs with the two-party rule (3.6, gap E2).

Doubts about placement and form

- Self (least sure; the owner will rule). It is defined here, in the one short section 1.15, as the inside view of an identity, and Book 16 links to it. It fits none of the four kinds of 1.18. It is not a person (a program has an identity and, on the ruling, an inside view, and is not a human being). It is not an entity, because nothing is set up and kept: what is kept for the one who acts is the identity. It is not a record, because it says nothing. It is not a projection, because a projection is worked out from records by anyone who reads them, which is the outside view again. A fifth root would mean four things. First, 1.18 would name five kinds, and the fifth would be the only one besides person that is there whether or not anything is kept. Second, Book 9's rule that every "Is a" chain ends at a root (9.7, 9.21) gains a root that nothing in the store can carry: its "In code" line would read "none" by nature, not "none yet". Third, the words of Books 11, 13 and 16 about character, values and what was lived through would hang from it, where today they hang from records about an identity (a tendency read from the record, 11.2). Fourth, it would say in the dictionary that a program has an inside, which 16.10 ("they do not make it a person") must then bound. The alternatives: keep four roots and give self the line "Is a: nothing" with the note "said of an identity", which is a root in form if not in name; or rule that self is only a plain word for what Book 16 describes, and drop the entry.
- Recognition fits the four kinds badly as well: a declaration is a record, an account is an entity, and attribution is a field of a record. 1.18 treats it as something said of one act, with no kind; its "Is a" line is not settled by the sources.
- "Owed" in 1.10. Gap B7 puts "a record is owed, and by when" on the obligation, which is Book 4's word (4.5). Book 1 says "owed" and "due point" in plain words and links forward. If that is not acceptable, 1.10 must move to Book 4 or the obligation must move down to Book 1.
- "Program". The written book uses it for anyone who acts and is not a person; the glossary's words are platform agent, phase agent and delegate agent, all later books' words. I kept "program" as a plain word (b01-072 flags it). It reads oddly for a platform agent that has a name and a profile; the owner may want a ruling.
- Account, key and mark stay plain words. Account is explained in 1.14 as one way of being authenticated; "Account key" exists in the glossary. If account should be an entry, it is an entity and belongs in 1.14.
- The six kinds in 1.17 name rule, procedure, preference, working note and tripwire before the books that define them (3.18, 15.1, 3.23, 2.26, 3.27). They are written there in plain words. Karant's own run of the test found it leaks: "a rule carrying its own measurement has no type" (shelve-runs.md:26), which 1.17 handles by splitting the passage; a rule whose subject was deleted has no answer in the sources. Our "Retirement trigger" (3.27) looks like Karant's tripwire; I did not merge them. Book 13 also has a section on the age test (13.17), which now links here.
- Fingerprint as "a projection" in 1.18 is my reading (it is worked out from what was written). It could equally be left with no kind.
- Fourteen words is twice the written seven, against the owner's rule of fewest words. If more must go, age test could become a plain question (the section stays), but Book 13 links to it as a word.
- The opening quotation carries the recognition half of the book best. A candidate for the record half is "Nobody touched the row; the world moved under it." (karant/docs/record/gaps.jsonl:453), used here as the analogy of 1.16.
- Poles: the input proposed "the one who acts | what is written about it". I dropped "about it": most records are about things that do not act (a project, a price), and many are written by the one who acts, not about it. "Stays" carries the first section's claim.
- Moved ideas I am unsure of: the two on writing a thing's intention on the thing itself (b01-030, b01-037) went to Book 5 because every case is a cloud resource; they could instead sit in 1.3 as "a record made when the entity is set up". The journal ideas (b01-053, b01-083 to b01-085) went to Book 2 after gap G7.
- b01-003 (only text of evidenced authorship counts as a person's writing) is placed in 1.14 as a case of attribution; it is thin there and could be `out local`. It now has a neighbour in 1.16 (b04-069), and the two could sit together.
- Quote checks corrected by opening the source: b01-057 is at org-brain/docs/agent-bus/README.md:210, b01-059 at the same file line 114, b01-060 at org-brain/README.md:16. Of the merged ones: b01-030 is at ss-automation/.claude/analyses/2026-01-03-entity-configuration-intention-analysis.md:640, b01-050 at ss-automation/docs/guides/speculative-pruning.md:289, b01-051 at agent-kernel-mcp/resources/.claude/commands/evolve.md:1246, b01-054 at ss-automation/.claude/skills/database-migration/SKILL.md:405.
- Gaps not in my input that touch this book: C7 (absence inside a declared reach) continues 1.10 at 2.10; B8 (a record's two times, and when a statement stops being quotable) continues 1.16 at 13.2 and 13.15; E2 (the one who ruled and the hand that carried it out) continues 1.14 at 3.6; A10 and D10 take 1.19's givens to 9.2 to 9.4 and 2.13; F1 notes that Book 1 states rules without saying what makes them fail when broken, which the State lines here answer only in part.
- No place in the set: b01-036 (keeping git history in one line), which is a habit of one project.

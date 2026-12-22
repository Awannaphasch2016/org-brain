# Step two: where does Org Brain rely on a shared reading of this word?

122 words: the 52 that both evaluators would give no entry, and the 70 on which they disagree. Each block: the word; its definition today or as proposed; its uses as uses/files in Karant, SS Automation, Org Brain; and what each evaluator said.

## alias
- Group: the two disagree
- Definition: Book 1, section 1.7, new: A record that a given name, in one system or from one speaker, means a given entity.
- In code: -
- Uses: Karant 26/13; SS Automation 229/44; Org Brain 30/13
- First evaluator: refine (narrower: yes: rules out a nickname that nothing ties to one entity)
- Second evaluator: drop (narrower: no: ordinary word (another name for the same thing; the outline itself took it out of its entries))

## allowance
- Group: both would give no entry
- Definition: Book 10, section 10.11, new: A budget with a window: an amount for a stated stretch of time, a count of what is left, and a known moment when it comes back.
- In code: -
- Uses: Karant 5/5; SS Automation 0/0; Org Brain 5/3
- First evaluator: drop (narrower: no: ordinary word (an amount allowed for a period is already the ordinary meaning; ten uses in all))
- Second evaluator: drop (narrower: no: ordinary word (an amount that comes back each period))

## answer key
- Group: both would give no entry
- Definition: Book 2, section 2.11, new: The expected results and the judge, written down before a run by someone other than the one tested.
- In code: -
- Uses: Karant 3/3; SS Automation 0/0; Org Brain 5/2
- First evaluator: drop (narrower: yes: rules out a key written after the run or by the one tested)
- Second evaluator: drop (narrower: yes: rules out expected results written after the run or by the one tested)

## anti-pattern
- Group: both would give no entry
- Definition: Book 14, section 14.2, new: A named wrong answer that keeps coming back, written with how to detect it and how to put it right.
- In code: -
- Uses: Karant 17/11; SS Automation 396/144; Org Brain 0/0
- First evaluator: drop (narrower: no: ordinary word (the software field's word with its usual meaning; the rest is a rule about how one is written up, and Org Brain never uses it))
- Second evaluator: drop (narrower: no: ordinary word in its field (a known wrong answer that keeps coming back), used as the field uses it)

## arm
- Group: the two disagree
- Definition: Book 8, section 8.19, new: One setting compared in an experiment; arms differ in exactly one thing.
- In code: -
- Uses: Karant 79/22; SS Automation 1/1; Org Brain 371/28
- First evaluator: refine (narrower: yes: rules out every sense but the experimenter's, one of the settings compared)
- Second evaluator: keep (narrower: yes: rules out arms that differ in more than one thing)

## arrival
- Group: the two disagree
- Definition: Book 6, section 6.10, new: That a message reached the place it was sent to, shown by the channel's own answer; it says nothing about attention or about the work asked for.
- In code: -
- Uses: Karant 15/9; SS Automation 1/1; Org Brain 3/3
- First evaluator: drop (narrower: no: ordinary word (reaching a place never meant being read, so the entry only says what the plain word already leaves out))
- Second evaluator: merge into delivery (narrower: no: ordinary word, and Org Brain's own word for a message reaching its place is delivered (card delivery))

## authority pattern
- Group: the two disagree
- Definition: Book 14, section 14.7, new: One of five named arrangements of who decides, written as a value on the work.
- In code: -
- Uses: Karant 9/6; SS Automation 0/0; Org Brain 0/0
- First evaluator: merge into pattern (narrower: yes: rules out an arrangement of who decides that is not on the named list)
- Second evaluator: keep (narrower: yes: one of a closed list of five named arrangements of who decides)

## Authority record
- Group: the two disagree
- Definition: A record that gives someone authority: a person's membership of an organisation, their role or job role, what a job role is eligible for, being named to approve a step of a project, or a **delegate agent** and the grant it acts under. Every allowed action names the authority record that allowed it, and each one is kept with when it started and ended, so who could decide can be read as of any time after the history began; before that it is **unknown**. Named in the owner-approved foundations plan (W2-2, 19 Dec 2026).
- In code: the `authority_records` table and the `authority_periods` view (migration 045); `mayDecide` and `via` in `lib/authority.mjs`.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 49/7
- First evaluator: generalize (narrower: yes: rules out authority that no record gives, such as authority assumed from a job title)
- Second evaluator: keep (narrower: yes: rules out a permission held without a kept line saying when it began and ended)

## backing
- Group: the two disagree
- Definition: Book 14, section 14.4, new: What entitles a pattern to its place, as one of three grades: a quotable source with evidence that it works, a source without such evidence, or ours alone.
- In code: -
- Uses: Karant 9/5; SS Automation 3/2; Org Brain 0/0
- First evaluator: generalize (narrower: yes: rules out support given without saying where it comes from)
- Second evaluator: merge into evidence (narrower: yes: only the grounds of a pattern, in three grades)

## behaviour
- Group: both would give no entry
- Definition: Book 11, section 11.1, new: What an observer can record of what one who acts did; read from records and from running, never from its own account.
- In code: -
- Uses: Karant 116/65; SS Automation 0/0; Org Brain 137/80
- First evaluator: drop (narrower: no: ordinary word (the second half is a rule about where to read it from))
- Second evaluator: drop (narrower: no: ordinary word (what a thing is seen to do); never from its own account is a rule of evidence)

## body
- Group: the two disagree
- Definition: Book 5, section 5.7, new: The machine and process an identity runs in at one time, with what that machine was given.
- In code: -
- Uses: Karant 424/95; SS Automation 278/100; Org Brain 2770/275
- First evaluator: rename to machine (narrower: yes: rules out the body of a message or request, which is what the word means nearly every time in Org Brain's code (2770 uses))
- Second evaluator: split (narrower: yes: only what something runs in: a machine, a process and what they were given)

## book
- Group: the two disagree
- Definition: Book 0, section 0.8, new: Prose that leads a reader through part of the dictionary in learning order, for one subject; it uses terms and never defines them.
- In code: -
- Uses: Karant 46/20; SS Automation 23/14; Org Brain 177/9
- First evaluator: keep (narrower: yes: rules out a book that defines its own terms or is made for looking things up)
- Second evaluator: drop (narrower: no: ordinary word; that a book never defines a term is a rule about our books)

## borrowed word
- Group: both would give no entry
- Definition: Book 0, section 0.11, new: A term taken from a field together with the meaning it has there.
- In code: -
- Uses: Karant 6/4; SS Automation 0/0; Org Brain 0/0
- First evaluator: drop (narrower: yes: rules out a word taken from a field with a changed meaning)
- Second evaluator: drop (narrower: no: ordinary phrase)

## boundary
- Group: the two disagree
- Definition: Book 5, section 5.5, new: A line between two parts across which what each may assume changes.
- In code: -
- Uses: Karant 183/86; SS Automation 1246/121; Org Brain 4/4
- First evaluator: keep (narrower: yes: rules out a line that changes nothing in what either side may assume)
- Second evaluator: refine (narrower: yes: rules out a mere edge: it is where what may be assumed changes)

## buffer
- Group: the two disagree
- Definition: Book 10, section 10.17, new: The part of the slack kept back for surprises and never spent on wants.
- In code: -
- Uses: Karant 33/11; SS Automation 33/18; Org Brain 161/67
- First evaluator: drop (narrower: no: ordinary word (a reserve against surprises is the ordinary planning meaning; the count is mostly the Buffer of the code))
- Second evaluator: refine (narrower: yes: rules out any reserve: only the part kept back for surprises and never spent on wants)

## capability rent
- Group: the two disagree
- Definition: Book 10, section 10.8, new: Getting a capability by depending on another who already has it; the price is the dependence.
- In code: -
- Uses: Karant 12/5; SS Automation 0/0; Org Brain 0/0
- First evaluator: merge into dependency (narrower: yes: rules out getting a capability by building it)
- Second evaluator: keep (narrower: yes: a coined name: rules out a capability one builds and holds oneself)

## charter
- Group: both would give no entry
- Definition: Book 3, section 3.29, new: The written act that sets up something permitted to act: its purpose, what it may do and what it owes.
- In code: -
- Uses: Karant 89/28; SS Automation 0/0; Org Brain 1/1
- First evaluator: drop (narrower: no: ordinary word (a founding text that says what a body is for and may do; applying it to an agent does not change the meaning, and Org Brain uses it once))
- Second evaluator: drop (narrower: no: ordinary word in the outline's sense (a founding document that says what something may do))

## claim
- Group: the two disagree
- Definition: Book 2, section 2.1, new: What a statement says is so, taken with its scope and its grounds as the thing to be checked; several statements may make one claim.
- In code: -
- Uses: Karant 812/192; SS Automation 494/136; Org Brain 251/110
- First evaluator: refine (narrower: yes: rules out a bare assertion taken without its scope and grounds)
- Second evaluator: split (narrower: yes: taken with its scope and its grounds as the thing to be checked)

## clock
- Group: the two disagree
- Definition: Book 13, section 13.1, new: The one source of the present moment, read by code in one named time zone; the one who acts never supplies the time.
- In code: -
- Uses: Karant 42/18; SS Automation 4/3; Org Brain 56/18
- First evaluator: refine (narrower: yes: rules out any source of the time but the one the system reads)
- Second evaluator: drop (narrower: no: ordinary word; one source of the present moment is a rule)

## concept
- Group: the two disagree
- Definition: Book 0, section 0.2, new: A set of properties that belong together and have been given one name.
- In code: -
- Uses: Karant 242/66; SS Automation 234/75; Org Brain 15/8
- First evaluator: keep (narrower: yes: rules out an idea that has no name yet)
- Second evaluator: drop (narrower: no: ordinary word)

## confabulation
- Group: both would give no entry
- Definition: Book 2, section 2.9, new: A confident account produced from habit when the real value was never fetched, about what is so or about how something works.
- In code: -
- Uses: Karant 13/5; SS Automation 0/0; Org Brain 0/0
- First evaluator: drop (narrower: no: ordinary word (psychology's word with its own meaning; thirteen uses, none in Org Brain))
- Second evaluator: drop (narrower: no: a borrowed word used with its field's meaning)

## configuration
- Group: the two disagree
- Definition: Book 5, section 5.12, new: The full set of settings a body was given for one unit of work, read once at the start and recorded with the run.
- In code: -
- Uses: Karant 77/28; SS Automation 1120/282; Org Brain 86/30
- First evaluator: merge into setting (narrower: no: ordinary word (the full set of settings of a thing))
- Second evaluator: drop (narrower: no: ordinary word; read once and recorded with the run is a rule)

## consent
- Group: the two disagree
- Definition: Book 3, section 3.12, new: A person's yes to specific words or one specific act, recorded with what was shown.
- In code: -
- Uses: Karant 42/22; SS Automation 8/4; Org Brain 28/28
- First evaluator: keep (narrower: yes: rules out blanket or implied consent, and consent given by a program)
- Second evaluator: drop (narrower: no: ordinary word (a person's own yes to something done to them or in their name))

## contradiction
- Group: both would give no entry
- Definition: Book 2, section 2.21, new: Two readings, each with grounds, that cannot both be so as stated; kept and flagged, never silently resolved.
- In code: -
- Uses: Karant 16/14; SS Automation 44/20; Org Brain 58/38
- First evaluator: drop (narrower: no: ordinary word (the rest is a rule: kept and flagged; and "readings" is used against the reading entry))
- Second evaluator: drop (narrower: no: ordinary word; kept and flagged is a rule (and it says readings where it means statements))

## cost
- Group: both would give no entry
- Definition: Book 10, section 10.3, new: What doing something takes, in one of its kinds: money, tokens, time, a person's attention, risk, or what it would take to undo.
- In code: -
- Uses: Karant 654/141; SS Automation 907/173; Org Brain 384/83
- First evaluator: drop (narrower: no: ordinary word (what a thing takes; the list of kinds adds no narrowing))
- Second evaluator: drop (narrower: no: ordinary word (the list of kinds widens it and does not narrow it))

## definition
- Group: the two disagree
- Definition: Book 0, section 0.6, new: The one or two sentences of an entry that say what the thing is, so that only a change in the thing could make them untrue.
- In code: -
- Uses: Karant 143/58; SS Automation 416/151; Org Brain 786/135
- First evaluator: keep (narrower: yes: rules out defining by example, by rule or by how-to)
- Second evaluator: drop (narrower: no: ordinary word; only a change in the thing could make it untrue is a rule)

## Delegate agent
- Group: the two disagree
- Definition: An AI agent that a person registered in the product and gave some of their own gate decisions to, through a key and grants. Its decisions count as that person's.
- In code: the `agents`, `agent_keys` and `agent_grants` tables of the platform database; the `/web/agents` routes; `docs/agent-delegation.md`.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 402/67
- First evaluator: refine (narrower: yes: rules out an agent whose decisions count as its own)
- Second evaluator: keep (narrower: yes: rules out an AI agent acting on authority of its own: its decisions count as its person's)

## dependency
- Group: both would give no entry
- Definition: Book 4, section 4.8, new: Something that must be there or be closed first for another thing to start or to work.
- In code: -
- Uses: Karant 88/57; SS Automation 217/89; Org Brain 53/41
- First evaluator: drop (narrower: no: ordinary word)
- Second evaluator: drop (narrower: no: ordinary word)

## dictionary
- Group: the two disagree
- Definition: Book 0, section 0.4, new: The set of all entries: the one language in which Org Brain's books, rules and names in code are written and read.
- In code: -
- Uses: Karant 38/18; SS Automation 11/4; Org Brain 48/2
- First evaluator: refine (narrower: yes: rules out a general dictionary; it is one closed set of entries)
- Second evaluator: drop (narrower: no: ordinary word (and the file itself is called the glossary))

## doer
- Group: the two disagree
- Definition: Book 4, section 4.6, new: The position of the one who does the work under an assignment, whether a person or a program.
- In code: -
- Uses: Karant 1/1; SS Automation 0/0; Org Brain 31/4
- First evaluator: keep (narrower: yes: rules out one who works with no assignment)
- Second evaluator: drop (narrower: no: ordinary word (one who does), and code's own word is actor)

## economies of scope
- Group: both would give no entry
- Definition: Book 10, section 10.9, new: The saving when two pieces of work need the same part, so that building it first makes the second a matter of settings.
- In code: -
- Uses: Karant 1/1; SS Automation 0/0; Org Brain 0/0
- First evaluator: drop (narrower: no: ordinary word (economics' term with its own meaning; one use))
- Second evaluator: drop (narrower: no: a borrowed phrase used with its field's meaning)

## entry
- Group: both would give no entry
- Definition: Book 0, section 0.5, new: The one place where a term's meaning is written.
- In code: -
- Uses: Karant 276/87; SS Automation 198/102; Org Brain 2428/335
- First evaluator: drop (narrower: no: ordinary word (one item of a kept list; the context says which list))
- Second evaluator: drop (narrower: no: ordinary word (one item of a kept list))

## envelope
- Group: both would give no entry
- Definition: Book 6, section 6.17, new: The fixed outer fields every message carries whatever its content, read by code to route it and place it.
- In code: -
- Uses: Karant 20/4; SS Automation 138/12; Org Brain 18/6
- First evaluator: drop (narrower: no: ordinary word (messaging's word with its usual meaning))
- Second evaluator: drop (narrower: no: a borrowed word used with its field's meaning)

## environment
- Group: the two disagree
- Definition: Book 5, section 5.9, new: One complete surrounding for running code, with its own stores, values and network, kept apart from the others.
- In code: -
- Uses: Karant 177/61; SS Automation 1615/269; Org Brain 334/159
- First evaluator: keep (narrower: yes: rules out a partial set of values, and surroundings in the loose sense)
- Second evaluator: drop (narrower: no: ordinary word in its field)

## estimate
- Group: both would give no entry
- Definition: Book 8, section 8.6, new: A figure worked out from assumptions and not read from an instrument, given as a range with a confidence.
- In code: -
- Uses: Karant 64/27; SS Automation 77/39; Org Brain 98/48
- First evaluator: drop (narrower: no: ordinary word (the range and confidence are a rule, and the Spend reservation entry charges "at an estimate" that is one figure))
- Second evaluator: drop (narrower: no: ordinary word; a range with a confidence is a rule (and a spend reservation's estimate is a single figure))

## experience
- Group: both would give no entry
- Definition: Book 13, section 13.14, new: What one who acts went through in a session; none of it outlasts the session except what was written down.
- In code: -
- Uses: Karant 32/19; SS Automation 119/60; Org Brain 2/2
- First evaluator: drop (narrower: no: ordinary word (the entry is a rule about sessions: nothing outlasts one unless it was written down))
- Second evaluator: drop (narrower: no: ordinary word)

## expiry
- Group: both would give no entry
- Definition: Book 13, section 13.11, new: The passing of the time up to which a time-bound thing counts; what the thing then does (end, or turn into something named) is said in advance.
- In code: -
- Uses: Karant 27/11; SS Automation 5/4; Org Brain 22/11
- First evaluator: drop (narrower: no: ordinary word (the rest is a rule about saying beforehand what happens then))
- Second evaluator: drop (narrower: no: ordinary word)

## fallback
- Group: both would give no entry
- Definition: Book 5, section 5.21, new: A stand-in chosen in advance for when a part fails, used in a declared order and named in the result.
- In code: -
- Uses: Karant 77/42; SS Automation 304/109; Org Brain 126/93
- First evaluator: drop (narrower: no: ordinary word (software's word; "declared order" and "named in the result" are rules))
- Second evaluator: drop (narrower: no: ordinary word; a declared order and naming it in the result are rules)

## feedback loop
- Group: the two disagree
- Definition: Book 11, section 11.16, new: Trying again after a check; its kinds are told apart by what is changed.
- In code: -
- Uses: Karant 11/7; SS Automation 158/58; Org Brain 0/0
- First evaluator: rename to loop (narrower: yes: rules out a repeat with no check between rounds)
- Second evaluator: drop (narrower: no: a borrowed phrase (the definition cuts it down to trying again, which the sources' own word loop covers))

## fingerprint
- Group: the two disagree
- Definition: Book 1, section 1.8, new: The mark of a content that must not change, worked out from the content itself, so the same content is the same thing and any change is another.
- In code: -
- Uses: Karant 6/5; SS Automation 0/0; Org Brain 159/47
- First evaluator: refine (narrower: yes: rules out a mark given by hand or taken from anything but the content)
- Second evaluator: keep (narrower: yes: rules out a mark given from outside: it is worked out from the content itself)

## gate
- Group: the two disagree
- Definition: Book 3, section 3.16, new: The point where work stops until a decision is recorded.
- In code: -
- Uses: Karant 1009/155; SS Automation 208/55; Org Brain 2525/821
- First evaluator: refine (narrower: yes: rules out a stop that lifts by itself or with time)
- Second evaluator: keep (narrower: yes: rules out a check that work passes without a decision: work stops there until one is recorded)

## generalize
- Group: both would give no entry
- Definition: Book 9, section 9.16, new: To move a statement one level up by dropping what belongs to single cases and keeping what holds across them.
- In code: -
- Uses: Karant 20/8; SS Automation 25/15; Org Brain 0/0
- First evaluator: drop (narrower: no: ordinary word (the owner and the brief use it in its plain sense))
- Second evaluator: drop (narrower: no: ordinary word)

## given
- Group: both would give no entry
- Definition: Book 0, section 0.16, new: A word used without a definition, because every chain of definitions must end somewhere.
- In code: -
- Uses: Karant 93/59; SS Automation 43/25; Org Brain 553/217
- First evaluator: drop (narrower: no: ordinary word (the count is the participle; as a noun it is plain English for something taken without argument))
- Second evaluator: drop (narrower: no: ordinary word (the counts cannot tell the noun from the verb form))

## grant
- Group: the two disagree
- Definition: Book 3, section 3.3, new: A written act by which a person gives another a named part of their own authority, never more than they have at that moment.
- In code: -
- Uses: Karant 162/40; SS Automation 30/18; Org Brain 782/74
- First evaluator: refine (narrower: yes: rules out giving more authority than the giver holds)
- Second evaluator: keep (narrower: yes: rules out giving more than the giver holds at that moment)

## Grounded case
- Group: both would give no entry
- Definition: A case in an experiment whose label rests on a record anyone can open that shows what really happened: an incident's pull request, a lesson, a decision record, a deployment record or a database row. The case names its record. A case written for the test, or known only from one session's log, is not grounded and is not counted (CD-070, owner 21 Dec 2026). Grounding says the label is backed by what happened; a **known verdict** says a person allowed to confirm it did.
- In code: not yet; `experiments/PROTOCOL.md` ("Curate the cases").
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 2/1
- First evaluator: drop (narrower: yes: rules out a case written for the test or known only from one session's log)
- Second evaluator: drop (narrower: yes: rules out a case written for the test or known only from one session's log)

## handback
- Group: both would give no entry
- Definition: Book 4, section 4.16, new: What a doer returns to whoever gave it the work: the result, the evidence, and what was not done.
- In code: -
- Uses: Karant 11/4; SS Automation 0/0; Org Brain 1/1
- First evaluator: drop (narrower: yes: rules out returning the result without saying what was not done)
- Second evaluator: drop (narrower: yes: what is returned to whoever gave the work: the result, the evidence and what was not done)

## heartbeat
- Group: both would give no entry
- Definition: Book 5, section 5.19, new: A report, sent on an interval by whatever is running, that it is still running.
- In code: -
- Uses: Karant 64/21; SS Automation 0/0; Org Brain 94/10
- First evaluator: drop (narrower: no: ordinary word (distributed systems' word with its usual meaning; and it is "a report" against the report entry))
- Second evaluator: drop (narrower: no: a borrowed word used with its field's meaning)

## hook
- Group: the two disagree
- Definition: Book 12, section 12.4, new: Code the runtime calls at a named moment of a session, before or after an act, without being asked by the one who acts.
- In code: -
- Uses: Karant 312/49; SS Automation 173/69; Org Brain 118/34
- First evaluator: drop (narrower: no: ordinary word (software's word; the entry only narrows it to one runtime's session hooks))
- Second evaluator: keep (narrower: yes: rules out a git hook or a webhook: only code the agent runtime calls around a session's acts)

## instantiate
- Group: both would give no entry
- Definition: Book 9, section 9.14, new: To move a statement one level down by fixing one thing it left open.
- In code: -
- Uses: Karant 1/1; SS Automation 44/14; Org Brain 0/0
- First evaluator: drop (narrower: no: ordinary word (logic's word with its own meaning; none in Org Brain))
- Second evaluator: drop (narrower: no: a borrowed word used with its field's meaning)

## integration event
- Group: both would give no entry
- Definition: Book 6, section 6.5, new: An event published across a boundary, as against one that stays inside the part that raised it.
- In code: -
- Uses: Karant 2/1; SS Automation 2/2; Org Brain 0/0
- First evaluator: drop (narrower: yes: rules out an event that stays inside the part that raised it)
- Second evaluator: drop (narrower: no: a borrowed phrase used with its field's meaning)

## intelligent unit
- Group: the two disagree
- Definition: Book 14, section 14.12, narrowed: Something called by name that takes work in and hands a deliverable back under a contract the caller can check, with its staffing hidden from the caller.
- In code: -
- Uses: Karant 42/8; SS Automation 0/0; Org Brain 150/66
- First evaluator: keep (narrower: yes: rules out a helper whose inner staffing the caller must know)
- Second evaluator: refine (narrower: yes: rules out a helper whose result the caller cannot check: it works under a contract)

## intuition
- Group: both would give no entry
- Definition: Book 11, section 11.8, new: A judgment reached in one pass on one narrow question, with no steps written down.
- In code: -
- Uses: Karant 11/6; SS Automation 12/7; Org Brain 0/0
- First evaluator: drop (narrower: no: ordinary word (every use sampled in Karant is the plain one; the narrowing to one pass on one narrow question is not in the sources))
- Second evaluator: drop (narrower: no: ordinary word)

## journal
- Group: both would give no entry
- Definition: Book 2, section 2.26, new: One worker's notes kept in order, each of a stated kind with its own short form.
- In code: -
- Uses: Karant 23/11; SS Automation 601/102; Org Brain 0/0
- First evaluator: drop (narrower: no: ordinary word (dated notes kept in order; SS Automation's use, none in Org Brain))
- Second evaluator: drop (narrower: no: ordinary word (dated notes kept in order); the Karant uses I sampled are academic journals and SS Automation's are one command)

## Knowledge debt
- Group: the two disagree
- Definition: A rule the owner decided that no **mechanism** carries yet, or an owner decision that exists only in a code comment with no **decision record**. It is declared, never hidden: the record says `mechanism: debt`, and an uncited owner comment stays on a list that only shrinks.
- In code: `grade: debt`; `scripts/check-knowledge.baseline.json`.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 3/3
- First evaluator: merge into grade (narrower: yes: rules out a missing rule that nobody decided)
- Second evaluator: refine (narrower: yes: rules out a hidden gap: the debt is declared on the rule's own record)

## Known verdict
- Group: the two disagree
- Definition: The pass or fail an example in a calibration set should get, as confirmed by a **rater** allowed to confirm it: the owner, or a person the owner gave the `known_verdict_confirmer` role. A **grader** is calibrated only against known verdicts. A verdict written by anyone else is kept and compared, but it is not a known verdict.
- In code: `knownVerdicts` in `lib/known-verdicts.mjs`; `calibration_verdicts` rows with role `label`; the action `platform.confirm_known_verdict`.
- Uses: Karant 1/1; SS Automation 0/0; Org Brain 46/8
- First evaluator: refine (narrower: yes: rules out an expected verdict that nobody allowed to confirm it has confirmed)
- Second evaluator: keep (narrower: yes: rules out a verdict written by anyone not allowed to confirm it)

## lease
- Group: both would give no entry
- Definition: Book 5, section 5.18, new: A claim on a piece of work given for a stated time, renewed by signs of life and returned when it runs out.
- In code: -
- Uses: Karant 9/7; SS Automation 0/0; Org Brain 9/5
- First evaluator: drop (narrower: no: ordinary word (distributed systems' word with its usual meaning; and it uses claim against the claim entry))
- Second evaluator: drop (narrower: no: a borrowed word used with its field's meaning)

## lifetime
- Group: both would give no entry
- Definition: Book 5, section 5.3, new: How long a store keeps what is put in it and what ends it; settled for a thing when the thing is made.
- In code: -
- Uses: Karant 9/6; SS Automation 2/2; Org Brain 6/4
- First evaluator: drop (narrower: no: ordinary word)
- Second evaluator: drop (narrower: no: ordinary word)

## link
- Group: both would give no entry
- Definition: Book 0, section 0.7, new: A use of a term, in a book or in another entry, that leads to that term's entry.
- In code: -
- Uses: Karant 220/84; SS Automation 373/127; Org Brain 762/229
- First evaluator: drop (narrower: no: ordinary word (the entry's own narrowing, term to entry only, is broken by the citation entry and by every web link))
- Second evaluator: drop (narrower: no: ordinary word)

## memory
- Group: the two disagree
- Definition: Book 11, section 11.5, new: Whatever can be brought back into view that is not in view now; it has kinds, told apart by how they come back.
- In code: -
- Uses: Karant 247/81; SS Automation 492/127; Org Brain 22/18
- First evaluator: keep (narrower: yes: rules out what is in view now, and a computer's working store)
- Second evaluator: drop (narrower: no: ordinary word)

## message
- Group: both would give no entry
- Definition: Book 6, section 6.1, new: What one party gives another in order to tell it something; it is all the receiver has of what the sender knew.
- In code: -
- Uses: Karant 475/110; SS Automation 1360/267; Org Brain 3040/402
- First evaluator: drop (narrower: no: ordinary word (the second half is a principle, not a meaning))
- Second evaluator: drop (narrower: no: ordinary word)

## metacognition
- Group: both would give no entry
- Definition: Book 11, section 11.20, new: Thinking about one's own thinking, which is possible only for thinking that has been written down and named.
- In code: -
- Uses: Karant 24/8; SS Automation 75/14; Org Brain 0/0
- First evaluator: drop (narrower: no: ordinary word (psychology's word; the second half is a thesis; none in Org Brain))
- Second evaluator: drop (narrower: no: a borrowed word used with its field's meaning, with a claim attached)

## mind
- Group: the two disagree
- Definition: Book 16, section 16.1, new: The knowledge and memory of the one who acts, the model that reasons with them, and its metacognition. A change to any of these is a change of mind, even when the body and the identity are the same.
- In code: -
- Uses: Karant 57/14; SS Automation 5/3; Org Brain 0/0
- First evaluator: drop (narrower: no: ordinary word carried over by metaphor, which is not a narrowing (Org Brain's own files never use it and say model, instructions, skills and knowledge))
- Second evaluator: refine (narrower: yes: rules out the machine it runs on and the record of what it did; takes in the model that reasons)

## Model price
- Group: the two disagree
- Definition: What one model costs per million tokens (input, output and cached input) through one vendor, the platform a call goes through (AI Gateway or OpenRouter), as that vendor publishes it. The platform's database holds the only copy: a model with no price there is not called, and there is no default price. A changed price is a new record; the current price is the newest. Prices are refreshed by hand. The owner's decision, 20 Dec 2026 (CD-057).
- In code: the `model_prices` table (migration 049); `lib/model-prices.mjs` (`currentPrice`); `scripts/prices.mjs refresh`; `ob prices add`. A price recorded before its model's latest row in `retirements` (migration 051, `ob retire model_price`) is not current.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 145/26
- First evaluator: refine (narrower: yes: rules out a list price that is not recorded in the platform's database)
- Second evaluator: keep (narrower: yes: rules out a list price or a default: the recorded price of one model through one vendor)

## note
- Group: the two disagree
- Definition: Book 2, section 2.26, new: What the one doing the work learned or noticed in passing, written at once, good enough to get through and not yet checked.
- In code: -
- Uses: Karant 484/166; SS Automation 307/151; Org Brain 846/183
- First evaluator: drop (narrower: no: ordinary word (written at once and not yet checked are rules; the glossary bans note in four entries and the code still says notes))
- Second evaluator: rename to working note (narrower: yes: rules out checked or approved text: only what was noticed in passing and not yet checked)

## Obligation
- Group: the two disagree
- Definition: Something that must be done by someone other than the one who claimed it is needed: a check the platform runs, an answer to a phase agent's question, a person's **decision**, a confirmation that a decision took effect, or a piece of **evidence**. Each names its subject, its claimant, who may discharge it (a person, a **delegate agent**, the platform or a **phase agent**), its due point (a time, a step's gate, or both), whether it blocks that gate, and its state: open, discharged, expired, waived or **unknown**. The claimant never discharges its own obligation, and a gate does not open while an obligation that blocks it is open. An open item of a project's register is an obligation of kind decision; the merge after an approval is confirmed by one of kind confirmation, which expires and is said if it is not confirmed in time. Named in the owner-approved foundations plan (W1-4, 19 Dec 2026).
- In code: the `obligations` and `obligation_events` tables (migration 040); `lib/obligations.mjs`; `obligationKind`, `dischargerKind` and `obligationState` in `lib/vocabulary.mjs`.
- Uses: Karant 110/37; SS Automation 12/8; Org Brain 270/53
- First evaluator: generalize (narrower: yes: rules out a duty that the one who raised it may settle)
- Second evaluator: keep (narrower: yes: rules out a duty that the one who raised it may settle)

## observation
- Group: the two disagree
- Definition: Book 2, section 2.4, new: A statement by one who looked, saying what was looked at, how, as whom and when, with nothing of what it is taken to mean.
- In code: -
- Uses: Karant 85/42; SS Automation 610/82; Org Brain 8/4
- First evaluator: keep (narrower: yes: rules out an observation mixed with what it is taken to mean, or given without how it was looked at)
- Second evaluator: refine (narrower: yes: rules out hearsay and anything of what it is taken to mean)

## opportunistic
- Group: both would give no entry
- Definition: Book 10, section 10.20, new: Said of work that turns up from contact and not from the agreed goals; it is taken only after being weighed against the planned work.
- In code: -
- Uses: Karant 2/2; SS Automation 2/1; Org Brain 0/0
- First evaluator: drop (narrower: no: ordinary word)
- Second evaluator: drop (narrower: no: ordinary word)

## pattern
- Group: the two disagree
- Definition: Book 14, section 14.1, new: A named answer to a trouble that comes back, written from more than one dated case, with the settings that mattered and free of any one tool.
- In code: -
- Uses: Karant 506/152; SS Automation 4849/462; Org Brain 145/56
- First evaluator: keep (narrower: yes: rules out a regularity seen once, without a name, or tied to one tool)
- Second evaluator: refine (narrower: yes: rules out a mere regularity: it is a named answer to a trouble that comes back)

## planned
- Group: the two disagree
- Definition: Book 0, section 0.13, new: The mark on a passage or an entry that describes what Org Brain does not do yet; whatever is unmarked is claimed as built.
- In code: -
- Uses: Karant 23/14; SS Automation 26/19; Org Brain 142/66
- First evaluator: keep (narrower: yes: rules out "intended"; it is a mark whose absence claims the thing is built)
- Second evaluator: drop (narrower: no: ordinary word; marking what is not built yet is a rule)

## Playground run
- Group: the two disagree
- Definition: One try in the **Agent Playground**: a subagent pair, such as the SRS writer and verifier, run once on an input and settings someone chose, with its output, scores, findings and cost kept. It belongs to no customer project and leaves nothing in any project.
- In code: `run_events` rows with project key `agent-playground`, and `model_calls` rows whose agent starts with `playground:`.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 7/4
- First evaluator: refine (narrower: yes: rules out a run inside a customer's project)
- Second evaluator: merge into run (narrower: no: ordinary compound (a run in the Agent Playground))

## primary source
- Group: both would give no entry
- Definition: Book 2, section 2.16, new: The thing itself, a record of it, or the word of one who looked, as against any account that has passed through another hand.
- In code: -
- Uses: Karant 76/35; SS Automation 4/4; Org Brain 3/3
- First evaluator: drop (narrower: no: ordinary word (the historian's term with its own meaning))
- Second evaluator: drop (narrower: no: a borrowed phrase used with its field's meaning)

## priming
- Group: the two disagree
- Definition: Book 11, section 11.6, new: Setting on purpose what one who acts starts from, so that what it has already seen shapes what it does next.
- In code: -
- Uses: Karant 14/6; SS Automation 4/1; Org Brain 0/0
- First evaluator: keep (narrower: yes: rules out priming that happens by accident)
- Second evaluator: refine (narrower: yes: rules out influence nobody intended: it is done on purpose)

## project
- Group: the two disagree
- Definition: Book 7, section 7.3, new: One bounded piece of work for one customer inside one organization, created by one act and kept as the same one whatever its name.
- In code: -
- Uses: Karant 1032/144; SS Automation 950/194; Org Brain 9690/1083
- First evaluator: refine (narrower: yes: rules out work with no fixed bounds or work that spans organizations)
- Second evaluator: keep (narrower: yes: rules out an internal effort with no customer, and a goal that spans projects)

## Project team
- Group: the two disagree
- Definition: The people assigned to a project during setup, each with a job role and the steps they approve.
- In code: `lib/project-team.mjs`; step 4 of project setup.
- Uses: Karant 5/1; SS Automation 0/0; Org Brain 18/14
- First evaluator: refine (narrower: yes: rules out people who work on a project without being assigned to it)
- Second evaluator: keep (narrower: yes: rules out the agents that do the project's work: only the people assigned, with their job roles and the steps they approve)

## proposal
- Group: both would give no entry
- Definition: Book 3, section 3.8, new: Something put forward for a decision; it changes nothing until one who may decide accepts it.
- In code: -
- Uses: Karant 109/41; SS Automation 75/24; Org Brain 244/117
- First evaluator: drop (narrower: no: ordinary word (a proposal never changed anything until it was accepted))
- Second evaluator: drop (narrower: no: ordinary word)

## Put to rest
- Group: the two disagree
- Definition: To close a **platform agent**'s session on purpose so that it can be called back later in a new session: first its **agent profile** is brought up to date and its work finished or set aside. Calling it back is rehiring it.
- In code: `agentctl end`; the "Put an agent to rest" section of `docs/agent-bus/README.md`.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 6/5
- First evaluator: refine (narrower: yes: rules out ending the agent for good)
- Second evaluator: merge into pause / resume (narrower: yes: rules out ending the agent: only its session closes, after its profile is brought up to date)

## Rater
- Group: the two disagree
- Definition: Whoever gave a verdict on an example in a calibration set: a person, a **delegate agent**, a **platform agent** or a **grader**. Every verdict is recorded with its rater, and a rater that is a model also with its model, reasoning effort and harness fingerprint, so each one's taste can be compared.
- In code: `rater_kind`, `rater_id`, `rater_tenant` in `calibration_verdicts`; `evals/grader-calibration/taste.mjs` compares raters.
- Uses: Karant 14/6; SS Automation 0/0; Org Brain 35/6
- First evaluator: generalize (narrower: yes: rules out a verdict kept without who gave it)
- Second evaluator: drop (narrower: no: ordinary word (one who rates))

## reader test
- Group: both would give no entry
- Definition: Book 2, section 2.15, new: A check of a text by a fresh reader against questions and a key written beforehand by someone else; it shows agreement on those questions only.
- In code: -
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0
- First evaluator: drop (narrower: yes: rules out a reading by someone who wrote or saw the text before)
- Second evaluator: drop (narrower: yes: a coined name for one kind of check of a text)

## reading
- Group: the two disagree
- Definition: Book 8, section 8.1, new: What one instrument showed about one thing at one moment, kept as a record with its instrument, subject and date.
- In code: -
- Uses: Karant 298/113; SS Automation 99/60; Org Brain 113/48
- First evaluator: refine (narrower: yes: rules out a figure kept without its instrument, subject and date)
- Second evaluator: keep (narrower: yes: rules out an interpretation (my reading of it) and the act of reading a text)

## recognition
- Group: the two disagree
- Definition: Book 1, section 1.14, new: The way an identity was recognised in one act (declared, authenticated or attributed), with its named grade of trust; the word replaces "binding", which Book 6 keeps.
- In code: -
- Uses: Karant 5/4; SS Automation 83/41; Org Brain 0/0
- First evaluator: merge into binding (narrower: yes: rules out taking an identity as known without saying how)
- Second evaluator: drop (narrower: no: cannot be stated from use: the sense is newly proposed, and the uses I sampled are pattern recognition)

## reference reading
- Group: both would give no entry
- Definition: Book 8, section 8.9, new: The fixed earlier reading of a metric that later readings are compared with; it moves only by a recorded act with a cause.
- In code: -
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0
- First evaluator: drop (narrower: yes: rules out a comparison point that moves without a recorded act)
- Second evaluator: drop (narrower: yes: a coined name for what code and the sources call a baseline)

## relay
- Group: the two disagree
- Definition: Book 6, section 6.28, new: A message that reports what someone else said; it does not carry that person's authority.
- In code: -
- Uses: Karant 140/25; SS Automation 0/0; Org Brain 3/2
- First evaluator: keep (narrower: yes: rules out passing on a person's words as if with their authority)
- Second evaluator: drop (narrower: no: cannot be stated from use: in the Karant uses I sampled a relay is a relay server, and Org Brain has 3 uses)

## report
- Group: both would give no entry
- Definition: Book 6, section 6.26, new: An account of work for a reader who saw none of it, answering fixed questions in fixed places, finished when the reader acknowledges it.
- In code: -
- Uses: Karant 719/184; SS Automation 2521/335; Org Brain 1391/322
- First evaluator: drop (narrower: no: ordinary word (fixed questions and waiting for an acknowledgement are house rules))
- Second evaluator: drop (narrower: no: ordinary word; fixed questions in fixed places is a rule)

## request
- Group: the two disagree
- Definition: Book 4, section 4.1, new: The recorded act of asking for work, kept as it was given, which someone who was not there can find later.
- In code: -
- Uses: Karant 332/92; SS Automation 761/214; Org Brain 3579/733
- First evaluator: generalize (narrower: yes: rules out an asking that was not kept as given)
- Second evaluator: drop (narrower: no: ordinary word)

## requester
- Group: the two disagree
- Definition: Book 4, section 4.1, new: The position of the one who asks: the one whose request the work answers.
- In code: -
- Uses: Karant 7/4; SS Automation 0/0; Org Brain 30/5
- First evaluator: keep (narrower: yes: rules out one who merely passes a request on)
- Second evaluator: drop (narrower: no: ordinary word (one who asks))

## resource
- Group: the two disagree
- Definition: Book 5, section 5.17, new: Anything that, once started, goes on costing or taking up room until someone ends it.
- In code: -
- Uses: Karant 114/49; SS Automation 746/181; Org Brain 54/30
- First evaluator: refine (narrower: yes: rules out what is simply used up, such as money or time)
- Second evaluator: split (narrower: yes: only what goes on costing or taking up room until someone ends it)

## Retirement trigger
- Group: the two disagree
- Definition: The condition, written on a **knowledge record**, that would make its rule unnecessary, so the rule is retired by a new **decision record** instead of lingering unenforced.
- In code: the `retireWhen` front matter field.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0
- First evaluator: merge into retirement (narrower: yes: rules out an end date; it is a condition)
- Second evaluator: refine (narrower: yes: rules out an end date: it is a condition that would make the rule unnecessary)

## root
- Group: both would give no entry
- Definition: Book 9, section 9.7, new: An entry that is a kind of nothing; every other entry is, in the end, a kind of a root.
- In code: -
- Uses: Karant 112/35; SS Automation 696/191; Org Brain 785/130
- First evaluator: drop (narrower: no: ordinary word (the count is root cause and root folder; this sense is new and no source uses it))
- Second evaluator: drop (narrower: no: ordinary word (the top of a tree of kinds); the Org Brain uses I sampled are file roots)

## Run crew
- Group: the two disagree
- Definition: The **phase agent** leading a run together with the **subagents** it has started, as the working card shows them.
- In code: `lib/run-team.mjs` (`TEAM_STATES`, `state.team`), named before this entry.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 2/2
- First evaluator: rename to run team (narrower: yes: rules out the project team)
- Second evaluator: drop (narrower: no: ordinary phrase (those working on a run), used twice in prose, and code says team)

## Run findings
- Group: the two disagree
- Definition: What a **phase agent** reported at the end of a run, kept with the run's record.
- In code: `recordNotes` in `lib/orchestrator.mjs`.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0
- First evaluator: rename to run notes (narrower: yes: rules out a grader's findings)
- Second evaluator: drop (narrower: no: ordinary phrase, never used in prose, and code says notes)

## safe to repeat
- Group: both would give no entry
- Definition: Book 5, section 5.20, new: Said of a step that leaves the same result whether it is done once or several times.
- In code: -
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 2/2
- First evaluator: drop (narrower: no: ordinary word (plain words that already say it))
- Second evaluator: drop (narrower: no: plain words for what the field calls idempotent)

## sameness
- Group: the two disagree
- Definition: Book 2, section 2.13, new: The claim that nothing on a declared list of observations tells two things apart.
- In code: -
- Uses: Karant 19/5; SS Automation 154/37; Org Brain 0/0
- First evaluator: keep (narrower: yes: rules out "the same" said without the list of observations it holds under)
- Second evaluator: refine (narrower: yes: rules out being one and the same thing: two things that no listed observation tells apart)

## score
- Group: the two disagree
- Definition: Book 8, section 8.11, new: A reading whose instrument is a grader: a rank on one named metric.
- In code: -
- Uses: Karant 181/56; SS Automation 659/110; Org Brain 597/143
- First evaluator: refine (narrower: yes: rules out a figure not tied to one named metric)
- Second evaluator: keep (narrower: yes: rules out a count read off without judgment: a score comes from a grader, on one named metric)

## secret
- Group: the two disagree
- Definition: Book 5, section 5.14, new: A setting whose value must not be seen; it has one home and is referred to elsewhere, never copied.
- In code: -
- Uses: Karant 181/49; SS Automation 882/130; Org Brain 234/78
- First evaluator: keep (narrower: yes: rules out private information in general; it is a setting whose value must not be seen)
- Second evaluator: drop (narrower: no: ordinary word in its field; one home and never copied is a rule)

## self
- Group: both would give no entry
- Definition: Book 1, section 1.15, new: The inside view of an identity: what it is like to be the one who acts; its character belongs here, not to the identity.
- In code: -
- Uses: Karant 3/3; SS Automation 708/80; Org Brain 4/2
- First evaluator: drop (narrower: no: ordinary word (philosophy's word; the count is the word self in code samples, and Org Brain uses it four times))
- Second evaluator: drop (narrower: no: cannot be stated from use: the SS Automation uses I sampled are Python's self, and Karant has 3 uses and Org Brain 4)

## session
- Group: the two disagree
- Definition: Book 5, section 5.8, new: One stretch, from start to end, during which one identity acts in one body.
- In code: -
- Uses: Karant 1703/192; SS Automation 458/123; Org Brain 1255/229
- First evaluator: refine (narrower: yes: rules out a stretch that spans two machines or two identities)
- Second evaluator: keep (narrower: yes: rules out the identity itself and the work done: one stretch in which one identity acts in one place)

## setting
- Group: the two disagree
- Definition: Book 5, section 5.11, new: One value a body is given from outside instead of having it written into what it runs.
- In code: -
- Uses: Karant 223/54; SS Automation 109/63; Org Brain 660/151
- First evaluator: generalize (narrower: yes: rules out a value written into what runs)
- Second evaluator: drop (narrower: no: ordinary word)

## shared fate
- Group: both would give no entry
- Definition: Book 12, section 12.20, new: Said of a check that goes down together with the thing it checks, and so is silent exactly when it is needed.
- In code: -
- Uses: Karant 3/2; SS Automation 0/0; Org Brain 0/0
- First evaluator: drop (narrower: yes: rules out a check that keeps running when its subject is down)
- Second evaluator: drop (narrower: yes: a coined name for a check that fails together with what it checks)

## signal
- Group: the two disagree
- Definition: Book 6, section 6.12, new: What a rule makes of events for one receiver: something to be told, which may or may not wake them.
- In code: -
- Uses: Karant 252/87; SS Automation 283/76; Org Brain 60/29
- First evaluator: drop (narrower: no: ordinary word (Karant's uses are the plain one, an indication, and a kind of line in a stream; none matches the entry))
- Second evaluator: refine (narrower: yes: rules out a raw event: it is worked out by a rule for one receiver)

## Sitemap
- Group: the two disagree
- Definition: A map of the pages a person moves through and how they get from one to the next: where they come in, the pages and the states or panels on them, what they click, and where it leads. A design has one sitemap per user journey and one that joins them all, on its "User Journeys & Sitemaps" page in Figma.
- In code: `design/journeys.html` and `JOURNEYS_PAGE` in `lib/uiux-step.mjs`.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 42/8
- First evaluator: refine (narrower: yes: rules out a bare list of pages; it shows the ways between them)
- Second evaluator: keep (narrower: yes: rules out a bare list or tree of pages: it shows how a person moves between them, one map for each user journey)

## soul
- Group: both would give no entry
- Definition: Book 16, section 16.1, new: What a thing, or the one who acts, is for and keeps to: the part of its charter that cannot be amended without it becoming a different one. For an act it is who did it and by what right.
- In code: -
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0
- First evaluator: drop (narrower: no: ordinary word carried over by metaphor (no use at all in the three places))
- Second evaluator: drop (narrower: no: cannot be stated from use: no source uses the word)

## Spend reservation
- Group: the two disagree
- Definition: What one paid model call holds against the **spend cap** before it is sent: the most it could cost. It is refused when it would pass the cap, and the call is then not sent. Afterwards it is settled with what the call cost, or released when the call failed before the provider answered. A cost the provider did not report is **unknown** (null), never 0, and is charged against the cap at an estimate. Every reservation, refusal, settlement and release is a row of its own, written once. Named in the owner-approved foundations plan (W2-3, 19 Dec 2026).
- In code: the `spend_reservations` table (migration 042); `lib/spend-reservation.mjs` (`reserve`, `settle`, `release`); generalised from the UI/UX model test's reserve-then-settle (`lib/model-test.mjs`).
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 75/16
- First evaluator: refine (narrower: yes: rules out charging a call only after it was sent)
- Second evaluator: keep (narrower: yes: rules out a charge made afterwards: it is held before the call is sent)

## stale
- Group: both would give no entry
- Definition: Book 13, section 13.15, new: Said of a statement or stored answer that was right when made and may no longer be, because what it is about has changed since.
- In code: -
- Uses: Karant 154/81; SS Automation 133/51; Org Brain 89/43
- First evaluator: drop (narrower: no: ordinary word)
- Second evaluator: drop (narrower: no: ordinary word in its field)

## standard
- Group: the two disagree
- Definition: Book 3, section 3.19, new: A rule every project follows, which only the owner can set aside.
- In code: -
- Uses: Karant 153/58; SS Automation 184/112; Org Brain 978/436
- First evaluator: generalize (narrower: yes: rules out a usual way of working that a project may set aside)
- Second evaluator: keep (narrower: yes: rules out an outside standard such as ISO's, and a norm a project may set aside)

## stop switch
- Group: the two disagree
- Definition: Book 3, section 3.29, existing: An organization's switch that pauses all of its delegate agents at once.
- In code: -
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 14/9
- First evaluator: refine (narrower: yes: rules out a switch that stops people or runs; it only takes authority from delegate agents)
- Second evaluator: merge into pause / resume (narrower: yes: only delegate agents stop; runs and other agents go on)

## store
- Group: the two disagree
- Definition: Book 5, section 5.1, new: A place whose job is to keep things of stated kinds, which says who may write there and whether it records who wrote; a thing has one store as its home.
- In code: -
- Uses: Karant 201/59; SS Automation 302/111; Org Brain 3677/194
- First evaluator: drop (narrower: no: ordinary word (a place that keeps things; the rest is rules about writers and homes, and in code store is the data handle))
- Second evaluator: refine (narrower: yes: rules out a place things only pass through or are copied to: its job is to keep them)

## Subagent log
- Group: both would give no entry
- Definition: What each **subagent** of a run was asked and what it found, kept so the working card and later sessions can show it.
- In code: the team notes marker in the Slack message work.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0
- First evaluator: drop (narrower: yes: rules out the run's own notes)
- Second evaluator: drop (narrower: no: ordinary phrase, never used in prose, and code says team notes)

## subscription
- Group: both would give no entry
- Definition: Book 6, section 6.9, new: A lasting tie of a receiver to one kind of event, made on the receiving side, that decides where such events land.
- In code: -
- Uses: Karant 61/27; SS Automation 9/9; Org Brain 78/6
- First evaluator: drop (narrower: no: ordinary word (messaging's word with its usual meaning))
- Second evaluator: drop (narrower: no: a borrowed word used with its field's meaning)

## supersede
- Group: the two disagree
- Definition: Book 3, section 3.26, new: To change a rule by a new decision that names the old one, which is kept.
- In code: -
- Uses: Karant 28/16; SS Automation 4/4; Org Brain 110/57
- First evaluator: keep (narrower: yes: rules out replacing a thing by editing or deleting the old one)
- Second evaluator: generalize (narrower: yes: rules out overwriting or deleting what is replaced: the old one is named and kept)

## tendency
- Group: both would give no entry
- Definition: Book 11, section 11.2, new: What one who acts is seen to do again and again, shown by dated incidents and not by what it says of itself.
- In code: -
- Uses: Karant 7/3; SS Automation 1/1; Org Brain 0/0
- First evaluator: drop (narrower: no: ordinary word (the rest is a rule about how it is shown))
- Second evaluator: drop (narrower: no: ordinary word)

## term
- Group: the two disagree
- Definition: Book 0, section 0.3, new: A word or phrase that names exactly one concept everywhere inside Org Brain.
- In code: -
- Uses: Karant 345/107; SS Automation 118/44; Org Brain 336/94
- First evaluator: keep (narrower: yes: rules out a word used with two meanings)
- Second evaluator: drop (narrower: no: ordinary word)

## thinking mode
- Group: both would give no entry
- Definition: Book 11, section 11.12, new: The named way of thinking a step is run in, such as widening or narrowing, with the moves allowed between the ways.
- In code: -
- Uses: Karant 0/0; SS Automation 9/4; Org Brain 0/0
- First evaluator: drop (narrower: yes: rules out thinking in no named way)
- Second evaluator: drop (narrower: yes: a named way of thinking a step is run in)

## threshold
- Group: both would give no entry
- Definition: Book 3, section 3.15, new: A level fixed beforehand at which a count, a score or a degree of sureness becomes a decision.
- In code: -
- Uses: Karant 114/42; SS Automation 237/83; Org Brain 180/50
- First evaluator: drop (narrower: no: ordinary word ("fixed beforehand" is a rule))
- Second evaluator: drop (narrower: no: ordinary word; fixed beforehand is a rule)

## truth
- Group: the two disagree
- Definition: Book 2, section 2.20, new: What the verdicts on record add up to about a claim, within its scope and as of a date; a projection, which a later fact can overturn.
- In code: -
- Uses: Karant 135/63; SS Automation 434/132; Org Brain 93/58
- First evaluator: merge into status (narrower: yes: rules out truth apart from what was checked and recorded)
- Second evaluator: redefine (narrower: yes: only what the verdicts on record add up to)

## universal claim
- Group: the two disagree
- Definition: Book 0, section 0.21, new: A sentence about all of something; it states how many there are and how many were checked.
- In code: -
- Uses: Karant 1/1; SS Automation 13/7; Org Brain 0/0
- First evaluator: merge into claim (narrower: yes: rules out "all" said without the count of what there is and what was checked)
- Second evaluator: drop (narrower: no: ordinary phrase in logic; stating the counts is a rule)

## User journey
- Group: the two disagree
- Definition: The path one kind of person takes through the product to get one thing done: who they are, what starts it, what they want to know or do, and when it is done. A project's specification lists its journeys; its design shows each one through the screens.
- In code: section 4 "User journeys" of the web design specification (`harness/formats/web-design-spec.mjs`); the older "## Flows" section of `docs/uiux-design.md`.
- Uses: Karant 0/0; SS Automation 2/2; Org Brain 53/39
- First evaluator: keep (narrower: yes: rules out a path through pages with no one thing to get done)
- Second evaluator: drop (narrower: no: a borrowed phrase used with its field's meaning (and it says user, which the Person entry puts under Avoid))

## valid time
- Group: both would give no entry
- Definition: Book 13, section 13.2, new: The time a recorded fact is about, kept apart from the time it was written down.
- In code: -
- Uses: Karant 10/3; SS Automation 0/0; Org Brain 1/1
- First evaluator: drop (narrower: yes: rules out the time a fact was written down)
- Second evaluator: drop (narrower: no: a borrowed phrase used with its field's meaning)

## value
- Group: both would give no entry
- Definition: Book 10, section 10.1, new: The weight a thing puts on one side of a choice, by which that side outweighs the other.
- In code: -
- Uses: Karant 417/100; SS Automation 1080/252; Org Brain 1769/299
- First evaluator: drop (narrower: no: ordinary word)
- Second evaluator: drop (narrower: no: ordinary word)

## volatile fact
- Group: both would give no entry
- Definition: Book 2, section 2.6, new: A reading of something that keeps moving; it is true of its moment and is kept with the way to take it again.
- In code: -
- Uses: Karant 3/2; SS Automation 0/0; Org Brain 0/0
- First evaluator: drop (narrower: yes: rules out a reading kept without the way to take it again)
- Second evaluator: drop (narrower: yes: a reading of something that keeps moving (which the fact entry says is not a fact))

## Waiting on you
- Group: the two disagree
- Definition: Everything that waits on one person, in every organization they belong to, each item labelled with its organization: cards on steps they approve, phase agents' questions a run waits on, and, for a platform owner, platform agents' work parked for the owner and the **spend cap** once it is reached. It is about the person, not an organization; the page looks like the organization chosen in the switcher.
- In code: `GET /eve/v1/web/waiting` (`lib/web-waiting.mjs`); item kinds `approval`, `question`, `platform_agent_request`, and `spend_cap` (the **spend cap** reached, for a platform owner; W2-3). The older `waitingOnYou` of `GET /web/projects` lists one organization's cards only.
- Uses: Karant 36/25; SS Automation 0/0; Org Brain 11/10
- First evaluator: refine (narrower: yes: rules out an inbox of messages; only what cannot move until this person acts)
- Second evaluator: keep (narrower: yes: the proper name of one page and its list: rules out notifications and one organization's own list)

## waiver
- Group: both would give no entry
- Definition: Book 3, section 3.28, new: A recorded decision to set a rule or a gate aside once, with its reason and what it owes afterwards.
- In code: -
- Uses: Karant 1/1; SS Automation 0/0; Org Brain 0/0
- First evaluator: drop (narrower: yes: rules out setting a rule aside without a record and a reason)
- Second evaluator: drop (narrower: no: ordinary word)

## workflow definition
- Group: the two disagree
- Definition: Book 7, section 7.9, new: A named, ordered list of steps; a project names exactly one, and the definition owns the order while the project owns its progress.
- In code: -
- Uses: Karant 1/1; SS Automation 15/6; Org Brain 210/53
- First evaluator: rename to workflow (narrower: yes: rules out a list of steps made up for one project)
- Second evaluator: keep (narrower: yes: rules out a project's own progress: only the named, ordered list of steps)

Final draft for your decision, 22 Dec 2026. Research and planning only: nothing in this plan has been built, and no repository or database was changed in making it.

**It replaces** the master plan (version 2) and the foundation plan (version 3). The foundations research report (version 2) remains as the reasoning behind the vocabulary and the schema.

**Words used here.** A *platform agent* is one of the named AI sessions that build the platform (Zoe, Hugo, Ivy, Farah). A *phase agent* produces one step of a client project's documents. A *subagent* is a child session a phase agent starts; a *grader* is a subagent that judges work against a scoring sheet. The *ISO workflow* is the product: a project's documents produced step by step, each graded. *TOR* is the terms of reference; *SRS* is the software requirements specification, the step after it. The *agent bus* is the system platform agents use to pass work to each other, driven by the command `agentctl`; `ob` is the command line for the platform's database. The *Playground* is the page that runs one phase agent and its grader alone, outside any project. *Karant* and *SS Automation* are your two earlier projects. *Jev* is TypeSafe's small judgment model. *Doppler* is where secrets are kept; *Neon* hosts the databases; *Vercel* hosts the deployment.
## 1. Summary

**What you asked for.** Two research briefs, ending in one plan that is finalized and validated: consolidate the vocabulary across your projects, design the schema from it, organise the work around a concrete goal that forces the foundations to be built, and check the whole. No implementation until you agree.

**The goal.** The SRS step of the ISO workflow is reliable: at least 8 of 10 runs pass both layers within 3 rounds, at a recorded cost, on a test set you accept as the standard. The earlier plans' rule, no work reported finished unless someone else accepted it on evidence, becomes the rule for how the work toward that goal is done, and is tested as an experiment on that work.

**The first week.** Repair the measuring instrument (no grader is calibrated today, so the goal's number cannot yet be read), take a baseline of ten runs, put the existing sweep on the existing schedule so nothing waits unseen, clear the repeated queue items, and start recording acceptances in one new table that blocks nothing.

**What three critics changed.** I wrote a vocabulary, a schema and a goal, then had each attacked. The attacks were right on the points that matter, and the plan is different because of them:

| I had | The critic showed | Now |
|---|---|---|
| One goal with seven key results gated together, due 31 January | The main number cannot be measured today; my own sizes ran to late February; the realistic range was 15 March to 30 April | One goal with four key results. The instrument and baseline by 31 January. The reliability target dated after the baseline. |
| "Accepted by someone who holds no claim on it" | A doer who has just handed back holds no claim, so could accept its own work | "By an identity that never claimed it", with that case planted as a test |
| Judge and doer separated by identity everywhere | A grader is a subagent of the phase agent it grades: one identity | Your Karant entry, independence declared per axis, adopted whole |
| Eleven new tables in the first slice, including a table for the unit of work | The slice was not purely additive, and the unit table was decided before the one-week test an earlier critic had asked for | Two tables. The rest is agreed design, built when named evidence appears |
| Database rules that would stop one platform agent writing another's acceptance | Every platform agent's session holds the logins and can reach every key, so the rule would be believed and untrue | Each rule marked real or convention. What makes it real is named, and built only if 14 days of records show a need |
| A scheduler to build | One already runs every two minutes on the deployment | The sweep is added to it |
| New words where yours existed (take, licence, a third set of grade words) | Two of your three projects already say "claim"; "grant" is in your tables; Karant's grades were being displaced | Your words kept |
| Fifteen foundations "forced" by the goal | Seven were not needed to reach it | Eight forced, seven waiting, each with a trigger |

**What is not built, on purpose.** Enforcement, charters and grants, a single actor id across databases, typed dependencies and a computed queue, a closed event vocabulary with tripwires, compiled lessons, context rules and loadouts, intake of discovered work. Each is designed, so it will fit, and each has a named trigger in section 8.

**No outside tool is installed.** A critic tested whether that was a reflex. It was not, and the test found two things already in place that I had planned to build.

**What I need.** Five decisions (section 9), then about an hour of your time in the first week.
## 2. What the research found, and how the findings connect

Nine readers each studied one source and wrote a note with file and line references. The table gives what they found, where, and what it changes. "Karant" and "SS Automation" are your two earlier projects. "Infinitary", "Paperclip", "Windmill", "Fortémi", "mcp-roles" and "Triagepipeline" are the outside projects you linked.

| # | Finding | Where it comes from | What it means for the plan |
|---|---|---|---|
| 1 | **Store what was done; compute the status.** Karant never stores a priority and says "a task is never doable; only its move is". Infinitary stores four states (open, active, done, dropped) and computes ready, blocked and held. | Karant's work graph; Infinitary's task store | Org Brain has six status columns that are simply overwritten, with no record of the act behind them. New records are acts; status is computed from them. |
| 2 | **A goal being achieved is a different fact from its tasks being closed.** Only Karant separates them: each key result names the check that proves it, and "banked" (all proven) differs from "delivered". Paperclip lets any actor set a goal to achieved. Infinitary has no goal at all. | Readers of Karant, Paperclip, Infinitary | Org Brain shows a goal as "n of m verified" (`lib/web-goals.mjs:66`) with no record that anyone declared it achieved, and no link from a goal to any work. The plan adds both. |
| 3 | **One piece of work exists in thirteen forms in Org Brain**, across three databases, Git and GitHub, joined only by web addresses and names. | Reader of Org Brain's own code | This is the fragmentation you asked the schema to stop. It is solved in slices, not by one large move. |
| 4 | **"The doer is not the judge" holds only where a database refuses the alternative.** It holds for obligations in the platform database. It does not hold on the agent bus, where any platform agent's login can write any row and `agentctl done` updates the row directly. | `lib/platform-schema.mjs`; `scripts/agentctl.mjs:1307` | Every later design choice about acceptance follows from this. |
| 5 | **Work discovered along the way needs a cheap entry and a gated promotion.** Karant has gaps (anyone appends, nothing is promised) and an intake that a person confirms. Infinitary lets discovered work in as inert, linked to where it was found. | Karant; Infinitary | Org Brain's findings ledger already does the cheap half. The gated half waits for a trigger (section 8). |
| 6 | **For signals, the missing part is meaning, not plumbing.** Your Triagepipeline is deterministic, moves baselines only after validation, and never lets "pending" count as the top severity. Windmill's queue triggers are enterprise-only and its licence is AGPL. Org Brain's sweep already ends lost sessions and releases their work; nothing runs it when nobody is online. | SS Automation; Windmill's repository; `docs/agent-bus/schema.sql:441` | Add the sweep to the schedule that already runs on the deployment. Do not install a workflow engine. |
| 7 | **A knowledge base that maintains itself is a method, not a product.** The "LLM wiki" idea is: keep sources as rows, compile pages from them, and mark a page stale when a source changes. Org Brain's decisions already work this way. Fortémi is a whole application with its own database, licensed for a single user's workstation. | The gist you linked; Fortémi's licence; decision record CD-071 | Keep four stores (raw records, findings, compiled entries, rules) with an explicit act that promotes from one to the next. Borrow Fortémi's ideas, not its code. |
| 8 | **Identity, role, body and loadout are four things.** Who is acting, what position they hold, which running session they are, and what tools and context that session was given. Org Brain's bus documentation says "Identity is the agent's name and role", which merges two of them. In mcp-roles a "role" is a named set of tool servers, which is a loadout. | `docs/agent-bus/README.md:65`; mcp-roles | The vocabulary separates them. None of the four needs a new table in the first slice. |
| 9 | **No reader recommended installing any of the linked tools.** A critic was told to test whether that was a reflex; the result is in section 3. | All nine readers | See section 3. |
| 10 | **The same words mean different things across your three projects.** "Claim" has three meanings; "task", "done", "signal", "fact" and "role" each have at least two. | The vocabulary stage | Section 4. |

**How they connect.** Findings 1, 2 and 4 are one idea seen three times: a status that anyone can write is a report, and a report is not evidence. A unit of work is finished when someone other than its doer accepts it on evidence; a goal is achieved when its holder declares it on proven key results; a rule is enforced when a check has been seen to fail. Findings 3, 5 and 8 say where the records for that idea must live and who the "someone" is. Findings 6 and 7 are what keeps the records useful when nobody is watching: something has to notice what is overdue, and something has to turn repeated failures into a change in how the work is done.
## 3. What to reuse, what to borrow, what to leave

You asked that this not be a list of tools to install. Each row says what is taken, in what form, and why.

| Source | Take as it stands | Borrow the idea only | Leave |
|---|---|---|---|
| **Karant** (yours) | Glossary entries: independence of verification, acceptance rule, refusal, enforcement grade, sponsor, gap, intake, key result and banked, answer key, canary, configuration, correction / corrective / preventive. Work graph rules: a dependency is confirmed by a person; priority is never stored. | The tripwire: a watched condition that starts a response with nobody online. | Its storage (GitHub issues as nodes): Org Brain's work is in databases. |
| **SS Automation** (yours) | Triagepipeline's three disciplines: rules decide, not a model; a baseline moves only after validation; "pending" is never the top severity. | Progressive evidence, to be compared with the three evidence grades. The eleven kernel primitives, as a checklist. | None |
| **Agent Kernel** (yours) | None | A general stopping rule with Jev as the fast judge. Waits for stored three-round grading runs. | None |
| **blackboard-mcp** (yours) | None | Shared notes kept per subject. | The code: one commit, no tests, and a "fact" there is a claim with a confidence its author gave itself. |
| **Org Brain** (yours) | The obligations table, whose database rule already refuses "the same party claims and discharges", with records that cannot be edited or deleted: the model for every new act table. The record of who acted for whom. The grader calibration harness. The Playground. The experiments ledger. The findings ledger. Decisions kept as database rows with a parity test. The sweep function. | None | Status columns that are overwritten with no act behind them: tolerated as transport state, never read as the truth about work. |
| **Infinitary** | None | Four stored states with readiness computed. A hand-back in five headings (intent, what changed, verified, risk, not done). Discovered work linked to where it was found. Revisions of a specification that are only ever added. | The component: a single-user SQLite store. Your fork is identical to upstream. |
| **Paperclip** | None | Atomic checkout of a task. A budget with a hard limit that pauses work. | The component: 319 migrations, work pushed to assignees, roles as labels with no authority, and any actor can mark a goal achieved, which is the failure this plan exists to stop. |
| **Windmill** | None | None | Everything: queue triggers are enterprise-only, the licence is AGPL, and it has no vocabulary of event kinds or rules, which is the part actually missing. |
| **Fortémi** | None | Vocabulary tables shaped like SKOS (broader, narrower, related terms). Text and vector search merged by rank. Provenance tables. | The component: a full application with its own PostgreSQL 18 and Redis, licensed "solely as a single-user workstation tool" until 2030. |
| **mcp-roles** | None | A loadout may only narrow what an identity is already allowed. | The tool: it switches sets of tool servers, which is not what "role" means here. |
| **The LLM wiki gist; Grokbot's Notion** | None | Compile pages from source rows and mark them stale when a source changes. A hand-off in six fields: input, output, responsible, completion, failure, retry. | A separate wiki store. |

**Was "install nothing" a reflex?** I asked the schema critic to test it, item by item, against what building in-house really costs. Its answer: still no installs, with two corrections to my own plan.

| I had planned to build | Better |
|---|---|
| A scheduler, so the sweep runs with nobody online | It is already there. A schedule runs every two minutes on the deployment with a monitor that raises an alarm if a run is missed (`agents/specification/agent/schedules/phase-watch.ts`, decision CD-062). The bus sweep becomes one more block in it. Neon's own scheduler runs only while the database is awake, so it would not do. |
| Functions inside the database that check each platform agent's key | Two database logins and a review rule on the repository do the same with less code, for a handful of identities. |

One cost the readers under-counted: the page where decisions reach you is real work that no reader sized. It extends the existing "Waiting on you" page.
## 4. The vocabulary: one set of words across your three projects

Four builders each took one family of concepts (work, actors, signals, knowledge) and wrote an entry for every concept in a fixed form, quoting the definition in Karant, in SS Automation and in Org Brain's glossary. I merged them. A critic then opened about seventy of the quotations against the sources and found none misquoted, but found four faults serious enough to fix before any table is designed. The version below has those fixes.

### The backbone, in ten sentences

1. An **occurrence** is something that happened. An **observation** is an instrument's reading of it. An **event** is the record that an occurrence of a known kind happened. Every look leaves a row, and "found nothing" is a value.
2. A **statement** is a record that a named actor said something. The platform, not the author, records whether it was written with an instrument's credential. A **note** is a statement posted on a subject.
3. **Evidence** is a record that can be reopened, produced by an **instrument**, and linked to a statement or a criterion. A **verdict** is a recorded judgment of one version of one thing against one criterion. Every verdict is kept, so a grader run again cannot quietly replace a fail with a pass.
4. A **decision** is a recorded choice by an actor who holds the power to make it. Things become established by two routes that never merge: by evidence, or by declaration.
5. The **unit of work** is the one node of the work graph: one request and one acceptance criterion in, one decision out. It is stored as open, met or dropped. Ready, claimed, blocked, overdue and awaiting acceptance are computed.
6. A **claim** is an identity's recorded commitment to perform one unit. A **run** is one attempt under a claim. A **hand-back** ends the claim and never closes the unit. Only an **acceptance** makes the unit met, and it must come from an identity that has **never claimed that unit**.
7. A **goal** is a dated condition defined by **key results**, each naming its check, who produces the evidence and who judges it. A goal is **banked** when every key result is proven, and **achieved** only when its holder declares it. An **invariant** is the standing counterpart: it is never met, only holding or breached at each reading.
8. An **identity** is who an actor is: an id, a kind, a name. A **role** is a position. A **body** is one running session with its machine and credentials. A **loadout** is what a body was given for one unit, and it may only narrow what the identity is allowed.
9. **Authority** is what an identity may do, held as records (membership, role assignment, **grant**) that trace back to a founding **charter**, and computed at each use. **Permission** is what a credential can do. Every "may" must be backed by a "can" at least as narrow.
10. **Independence of verification** is declared per axis (compute, state, operation, authorship, incentive). An axis that does not hold is stated, never hidden. This is your Karant entry, adopted whole.

### Where your projects disagreed, and how each was settled

| Conflict | Settled as | Why |
|---|---|---|
| "Claim" meant taking work (Karant's `toc claim`, the bus's `claim_work`), an assertion, and a party to an obligation | **Claim** is the taking of work. An assertion is a **statement**. The party who asks is the **requester**. | Two of your three projects already use it for taking work. My first merge invented "take"; the critic showed that once the other two meanings have their own words, "claim" is free, and keeping it avoids renaming every command. |
| The bus "work item" is at once a delivery to one recipient and a commitment to do the work | It splits into a **notification** and a **claim**. | This fusion is why one comment produces many copies of one item. |
| What is the general thing: Org Brain's obligation, or a unit of work? | The **unit of work** is the general thing. An **obligation** is the kind whose requester may not perform it. | An obligation's rule (requester is not doer) is the wrong rule for general work, which needs doer is not accepter. |
| "Done", "discharged", "closed", "verified", "accepted" | A unit is **met** or **dropped**. "Done" is not a state. | Your Org Brain glossary already lists "done" among words to avoid. |
| "Role" meant a position, a set of tools, and a way of thinking | **Role** is a position only. The set of tools and context is a **loadout**. | Your own rule: identity and role are separate. |
| "Session" against "body" | **Body** is the concept; "session" stays the everyday word for a platform agent's body. | An audit needs the machine and the credentials, which "session" does not name. |
| How firmly a rule holds: Karant has structural, gradient, evidential, habitual; Org Brain has tested, coded, prompted, debt | Keep **Karant's four words**, and add one fact per rule: has its check been seen to fail, yes or no. Org Brain's four are mapped onto them in the glossary change, for you to confirm. | My first merge invented a third set. The critic showed it dropped your "gradient" rung, which you described as where most of what gets built lands. |
| "Grant" against my proposed "licence" | **Grant**. | It is already your word, in the glossary and in the tables. |
| "Calibrate" and "evaluate" | Kept exactly as you defined them on 20 Dec 2026: a **grader** is calibrated; a **phase agent**, a **platform agent** or a setting is evaluated. | My first merge blurred both into "admission". |
| "Sponsor" (Karant) against "person of record" (Org Brain) | Both kept, as different things: the sponsor is the person whose confirmation a write travels under; the person of record is the person answerable for a platform agent. | They answer different questions. |
| "Oracle" | Keeps Karant's meaning (who or what pronounces on one criterion). The thing that picks context for a piece of work is **context selection**. | The word was already taken. |
| "Signal" as a link in a chain | The chain is occurrence, observation, event, **signal rule**, route, reaction. A subscription and a **tripwire** are two configurations of one signal rule. | Karant reached the same conclusion: one evaluator with several configurations. |
| Priority | Never stored. The **queue** is computed for each actor. | Karant refused a stored priority and recorded why. |

### What the critic found, and what changed

| Fault found | Fix |
|---|---|
| The central rule read "accepted by someone who holds no claim on it". A doer who has just handed back holds no claim, so the doer could accept its own work. | Reworded to "never claimed that unit", and "hand back, then accept" is added as a planted test that must be refused. |
| "The judge is not the doer, by identity" cannot apply to a graded SRS run: in your glossary a grader is a subagent that the phase agent itself starts, so both are one identity. | Independence is recorded per axis, as in Karant. Between platform agents, authorship is enforced by identity. Between a phase agent and its grader, the verdict states which axes hold (a different prompt, a different model or not, a calibration in force) and which do not. |
| Acceptance, the act the whole plan turns on, had no entry of its own. "Refusal" appeared twice with two meanings. | Three entries added: **acceptance**, **refusal** (Karant's: it always carries its reason, and the reason decides where the work goes next) and **acceptance rule** (Karant's: agreed before the outcome is known; silence never counts). The platform's own "no" to a command is a "refused command". |
| The product had no vocabulary, though the goal is about the product. | A fifth family, almost all from entries you already wrote: workflow, step, gate, artifact version, round, setting, calibrate, evaluate, calibration set, known verdict, grounded case, rater, answer key, experiment, error type, cost of a run. Only five words are new: artifact version, round, error type, gold reference, run reliability. |

**Counts, stated honestly.** 107 entries were proposed. The critic counted 63 kinds of stored record and 19 computed views in my core list, where I had written "about 45 and 15". For the goal in section 6, about fifteen words are needed first. The rest are agreed as design and enter the glossary when the work that uses them starts.

**Words retired:** task (as a stored thing), done, fact, confidence a writer gives itself, reviewer, blackboard.

**What this vocabulary still cannot say:** two authorities that disagree; how good a split of work into parts was; that one change caused one result (this is why fixes are run as experiments, one at a time); a goal that is partly achieved (a key result therefore carries a measure and a threshold); whether a record given to a phase agent was actually read.
## 5. The schema: the agreed shape, and the small part built first

A schema designer mapped the vocabulary onto the tables that exist. A critic then checked thirty of its statements about the code (twenty-five held) and attacked its engineering judgement. I checked the critic's main claims in the code and accept them. This section gives the design as corrected.

### Principles

| Principle | In the tables |
|---|---|
| Store acts; compute status | An act (a claim, a hand-back, an acceptance) is a row that can never be edited or deleted. A status shown on a page is computed from acts, or cached by the same database change that writes the act. |
| Two times on every act | When the actor says it happened, and when the database recorded it. Every ordering rule reads the second, so nothing can be backdated. |
| Unknown, pending and absent are values | "Not recorded" never reads as "none". Two unknown actors are treated as the same actor, so an unknown can never satisfy "someone else". |
| Organisation on every new row | Cheap insurance for a second organisation later. |
| Nothing a status depends on can be deleted | No new table deletes rows when a parent row is deleted. |
| A rule that says "must not" can be made impossible. A rule that says "must, by a time" can only be detected. | So prohibitions go into the database, and duties go to the scheduled sweep. |

### The finding that changes the most

**Today, one platform agent cannot be made unable to write another's acceptance.** What the critic found, and what I can confirm at first hand:

- The commands `ob` and `agentctl` are not servers. Each platform agent's session opens the database login itself and runs the permission check in its own process (`lib/commands/db.mjs:50`, `lib/commands/index.mjs:89`).
- The keys of all platform agents sit in one Doppler configuration. The call that loads mine takes the name as a parameter. I have not tried another name, and nothing in the call is specific to me.
- This session holds Neon tools that can run SQL against the project. I did not use them in this round.
- A platform agent may merge to `main`, which deploys production, and schema changes apply by themselves on first use.

So between two platform agents, "someone else accepted it" is true by convention and not by construction. Using your Karant entry: the authorship axis holds, and the state and operation axes do not. The plan says so on every acceptance record, and does not pretend otherwise.

What makes the rule real, in order of cost:

| Who accepts | Is the doer truly unable to write it? | Cost |
|---|---|---|
| Code running on the deployment (plain checks: is the commit live, did the calibration pass under the rule written first) | Yes, once the acceptance table can be written only by a login that exists only on the deployment | Small |
| You, through a page behind your own sign-in | Yes, on the same condition | Your time |
| A second platform agent | Only once the two run in separate cloud environments, each with access to its own key and no other | Larger: it also means changes to the schema file, the acceptance route and the repository's settings folder would need your review, which narrows two permissions you gave on 19 and 21 Dec (platform agents may merge their own green pull requests; they may deploy and change settings) |

Of the ten hardest rules in the design, the critic's reading of which hold today:

| Rule | Today |
|---|---|
| At most one open claim per unit | Real |
| No cycle among dependencies | Real |
| A baseline moves only after validation | Real once built |
| An obligation's doer is not its requester | Real for phase agents, which hold no database login |
| A unit is met only by an acceptance that cites the criterion | The structure is real; who accepted is as weak as the next row |
| The accepter never claimed the unit, and the doer cannot write the acceptance | Convention only, between platform agents |
| A goal's achievement needs a judge who did not produce the evidence | Real on the judge's side (you); convention on the producer's side |
| Whether a statement was written by an instrument | Convention while the instrument's login is on every machine |
| A grant cannot exceed its giver's authority | Convention: the check runs in the caller's own process |
| A loadout only narrows | Convention: the fingerprint is reported by the party it describes |

### The first slice: two tables

The designer proposed eleven tables in the first slice, including a new table for the unit of work. The critic showed that this slice was not purely additive (it put a link on the users table that every existing writer would then have to satisfy), that the mechanism for applying schema changes runs one statement at a time with no transaction, and that the unit table was being fixed before the one-week test an earlier critic had asked for. I accept all three.

**Table 1: acceptances.** One row per acceptance or refusal, in the platform database, never edited or deleted.

| Column | Meaning |
|---|---|
| What it is about | A bus work item or an obligation, by its stable id, and which attempt |
| The doer | Read by the server from the work row itself, never taken from the caller |
| The criterion | What "finished" was agreed to mean. "Not stated" is allowed, and counted |
| The hand-back | The doer's five-heading report as the server read it, and where the evidence is |
| The outcome | Accepted or refused. A refusal must carry its reason |
| The accepter | Who, of which kind (code, you, a platform agent), and which independence axes hold |
| Two times | Said and recorded |
| One database rule | The accepter is not the doer |

Nothing reads this table to block anything during the 14 days. It attaches to two kinds of work on purpose: if the second kind needs states the first does not, "one acceptance fits every kind of work" is false, and that is learned in a week for the price of one table.

**Table 2: the link from a key result to its work.** Which work serves which key result, with the criterion and the accepter named before the work starts. This is the first stored link between a goal and work in Org Brain.

### The agreed shape, built when evidence asks for it

The full design stays as the target, so each later piece fits. Nothing in this table is built until its evidence appears.

| Concept | Exists today as | Target | Built when |
|---|---|---|---|
| Unit of work | Thirteen forms: bus work items, obligations, runs, gate cards, feature issues, GitHub issues, and others | One table that the others point to; obligations kept and mirrored, not rewritten | The second kind of work needed states the first did not, or about one accepted thing in ten had no row to attach to, or one piece of work had several bus rows |
| Criterion and its revisions | Free text, or missing | Revisions that are only ever added; an acceptance cites one | Criteria are seen to change after work began |
| Claim and hand-back | The bus work item's status and result | Their own act rows | The bus row could not say something the acceptance needed |
| Identity, binding, body | Users, bus agents, delegate agents, sessions, in three places with different ids | One registry reusing the existing ids | A second kind of accepter exists |
| Goal, key result | `goals`, `goal_evidence` | The same tables with a date, a holder and an organisation | Stage 1, as columns |
| Achievement | Not recorded | One row: who declared it, citing which verdicts | Stage 5 |
| Dependencies, gaps, intake, grants, charters | Not recorded, or text | As designed in the schema note | Section 8 |
| Events, observations, signal rules | One bus events table doing three jobs | Split, with a rule that events cannot be altered | Section 8 |
| Statements, evidence, verdicts, compiled entries | Findings, decisions, calibration and grading tables | Kept; mapped, not merged | Section 8 |

### The database boundary

Org Brain has four databases: the platform, the agent bus, experiments and developer reports. The designer recommended moving the bus into the platform database later. The critic's case against is stronger, and I follow it: **keep all four where they are.**

| Option | Gains | Costs |
|---|---|---|
| **Keep four; refer across by stable id; a scheduled count of references that no longer resolve** (chosen) | Nothing moves. The acceptance record sits beside the authority records it needs. | A cross-database reference cannot be enforced, only checked on a schedule |
| Move the bus into the platform database | Enforced references; one transaction across a claim and a platform record | A cutover of twelve tables and about forty functions with every platform agent's session ended, and every connection setting changed. The designer's own note says the security requirement does not depend on it |
| One database for everything | The same, wider | The same, wider |

What would reopen it: a month of the scheduled check showing broken references, an incident traced to two separate leases, or a rule that must hold in one transaction across the bus and the platform.

### Corrections the critic made that carry into any later slice

- **The key check to be copied was unsafe.** The existing function takes the key's hash as its argument, so anyone who can read the keys table could act as any holder without knowing a key. Any new function takes the key itself and hashes it inside.
- **Schema changes need a safer way in.** They run one statement at a time, with no transaction, the first time any server instance touches the database. A larger slice needs them applied at deploy, in one transaction, under a separate login.
- **Mirroring obligations would create two truths or break the gate.** An obligation's parties are text such as "phase agent of step X", which resolve to no identity. The mirror waits until that is settled.
- **Every rule gets a planted violation.** Your own standard: a check never seen to fail is not a check. No rule in the design had one. The test tools exist (`tests/ob-harness.mjs`, `scripts/ob-refusal-check.mjs`).
- **Splitting defeats a per-unit rule.** An accepter could have done every part of the thing it accepts. The audit samples for this.
## 6. The goal, and how it forces the foundations

### Where the goal comes from

You said the goal is already in the earlier plans and that the research exists to complete it. Those plans state one problem: platform agents and phase agents report work as finished when nothing shows it is. You also said, on 18 Dec, that infrastructure between platform agents is "secondary to getting the ISO workflow working end-to-end", and on 20 Dec you set the bar for a step of that workflow: mandatory checks that must all pass, then a quality score, with "reliably" meaning at least 8 of 10 runs pass both within 3 loops, the cheapest setting that meets the bar preferred, and the main effort on the SRS step (the software requirements specification).

My first draft joined these as one goal with seven key results that all had to be proven together. The critic of the goal showed three faults in it, each of which I checked and accept:

1. **The main number cannot be measured today.** No grader has passed calibration (`evals/grader-calibration/results/2026-12-20-findings.md`: "No grader is calibrated"; the SRS verifier passed good work in 6 of 9 repeats). There is no approved list of mandatory checks for an SRS. The Playground, the tool that can run the SRS writer and verifier ten times, runs them with no tools and defaults to 2 rounds, not 3 (`lib/agent-playground.mjs:55` and `:80`). The fixed test set is three variants of one toy product.
2. **Gating everything together lets the hardest, least bounded part fail the rest.**
3. **Several foundations I had listed were not needed to reach the goal.** Building them now would be exactly the premature infrastructure you asked to avoid.

### The goal

**The SRS step is reliable: at least 8 of 10 runs pass both layers within 3 rounds, at a recorded cost, on a test set you accept as the standard.**

In code and prompts "8 of 10" already means "every criterion scores at least 8 out of 10" (`agents/specification/agent/core.md:26`). To stop the two being confused, the goal's bar is called **run reliability** and is always written "8 of 10 runs".

The earlier plans' rule, no work reported finished without someone else accepting it on evidence, is kept as **the rule for how the work toward this goal is done**. It is measured as an experiment with its hypothesis written down first, and it does not gate the goal. The work it is tested on is the real platform work of reaching the goal (calibrating graders, writing checks, fixing prompts) plus confirmations that a merged change is live. There is no separate backlog invented to exercise it.

### Key results

Each names its check, who produces the evidence and who judges.

| # | Key result | Check | Produces the evidence | Judges |
|---|---|---|---|---|
| G1 | **The instrument works.** You have confirmed the known verdicts in the calibration set. The list of mandatory checks for an SRS is approved and runs as code. The SRS verifier passes calibration under the rule written before the run. The Playground runs the real loop: tools on, 3 rounds, both layers. | The calibration run; a Playground run that shows both layers | Platform agents | Code, against your confirmed verdicts |
| G2 | **A baseline exists.** Ten SRS runs are recorded with the grade of every round, the cost, and a link from each model call to its run. | A query: ten runs, each with rounds, grades and cost | Phase agent runs | Code |
| G3 | **Run reliability is reached:** at least 8 of 10 runs pass both layers within 3 rounds. The target date is set after G2, not before. | The same ten-run measurement, repeated | Phase agent runs | The calibrated graders, code first |
| G4 | **Every failure teaches something.** Each failed run in the window has a finding with an error type. Each change to a prompt, a check or a skill cites the finding it answers and is tried as one arm of an experiment, one fix at a time. | Two queries: failures without a finding; changes without a cited finding | Platform agents | Code; you sample 5 |

The goal is **banked** when G1 to G4 are proven and **achieved** when you declare it. If G3 is not reached by its date, the page says exactly that, and G1, G2 and G4 still stand as results.

### The experiment that runs alongside: does independent acceptance catch anything?

Written in the form your experiment protocol already uses (`experiments/PROTOCOL.md`).

- **Hypothesis.** Among hand-backs of work toward the goal and confirmations that a merge is live, an accepter who never claimed the unit refuses some that the doer would have closed, and an audit confirms those refusals were right.
- **Method.** For 14 days every such unit is closed through a hand-back in five headings and an acceptance or refusal by another identity. Nothing is blocked during this time: the records are only kept. Ten hand-backs with a known defect are planted by a platform agent who is not the accepter. At the end you audit 20 accepted units against their evidence.
- **Refuted if** no refusal is confirmed right by the audit and the planted defects are caught by plain code checks alone. In that case the acceptance step stays as a record and nothing more is built on it.
- **Supported if** at least 3 refusals are confirmed right, or at least 9 of 10 planted defects are caught and at least one of them only by the independent accepter. In that case enforcement (stage 4 in section 7) is built.
- **Limit.** With 20 to 40 units, only large effects can be seen. A tie means "could not tell", and is reported as that.

### Two operating measures

- **Nothing waits unseen.** A claim whose session died and a hand-back nobody has answered are each detected within 15 minutes with no platform agent online.
- **Your load.** At most 5 open decisions at any time, and a measured number of your minutes per accepted unit.

### Which foundations the goal forces

Test applied to each: could the key results be proven without it?

| Foundation | Verdict | Reason |
|---|---|---|
| About fifteen words: unit of work, claim, hand-back, acceptance, refusal, evidence, instrument, verdict, key result, run reliability, round, error type, calibrate, evaluate, independence | **Forced** | The key results cannot be stated without them |
| A goal row with key results and a record of achievement | **Forced, and cheap** | It is how G1 to G4 are shown; the tables exist |
| An acceptance record with one database rule: the accepter is not the doer | **Forced** | It is the experiment |
| A written account of which login and key each session can reach | **Forced, and cheap** | Without it nobody can say which rules are real and which are convention |
| A sweep that runs on a schedule | **Forced** | "Nothing waits unseen"; the function exists and only the schedule is missing |
| Findings with error types for SRS failures | **Forced** | G4 and your method of one fix at a time |
| Per-round grades stored, and model calls linked to runs | **Forced** | G2. A reading on 20 Dec found no per-round grades stored and none of 8,164 stored model calls linked to a run (`evals/stop-policy/results/2026-12-20.md`). The columns for the link have since been added; whether new runs fill them is the first thing to check |
| Independence recorded per axis on a verdict | **Forced** | A grader and the phase agent it grades are one identity |
| Separated credentials; charters, grants and narrower keys for platform agents | **Waits for evidence** | Needed only to enforce. Built if the experiment is supported, and then in the smallest form: one login that exists only on the deployment |
| One actor id across all four databases | **Waits** | The experiment needs doer and accepter in one database only |
| Typed dependencies, readiness, a computed queue, estimates | **Waits** | No key result reads them |
| A closed list of event kinds, signal rules, routes | **Waits** | "Nothing waits unseen" passes with the scheduled sweep |
| Compiled lessons that go stale when a finding changes | **Waits** | No key result tests staleness |
| Context rules with receipts; loadouts | **Waits** | One step has one context; a grader's fingerprint already records what it loaded |
| Gaps and a confirmed intake | **Waits** | A failure already becomes a finding |

"Waits" means for this goal, not for ever. Each has a named trigger in section 8. The vocabulary and the schema for all of them are agreed now, so that when a trigger fires the piece fits what is already there. That is how the plan keeps both things you asked for: one consistent design, and nothing built before use shows it is needed.

### The alternatives considered

| Option | Why not |
|---|---|
| Only the rule (no work closed without acceptance), on the platform's own backlog | Can be passed with easy work, and delivers nothing to the product |
| Only SRS reliability | Repeats the failure the earlier plans were written to stop |
| Both, gated together as seven key results (my first draft) | The unbounded half can fail the bounded half |
| The whole ISO workflow end to end, with a light bar | Errors in early steps flow downstream; you chose SRS as where requirements can be stopped |
| A second organisation, to prove plural authority | Nothing in your three projects models it and no customer is waiting |
| A self-maintaining knowledge base first | With no work flowing through it there is nothing to compile |
## 7. The order of work

Sizes: S is under a day, M is two to three days, L is about a week, for one platform agent. They are estimates, not measurements.

| Stage | Work | Ends when | Establishes | Size |
|---|---|---|---|---|
| **0. Agree** | Your five decisions (section 9). About fifteen words and the product-and-measurement family go into the glossary. | The glossary change is merged | The vocabulary for the first slice; the full vocabulary and schema as agreed design | Yours, plus S |
| **1. Instrument and baseline** | (a) Check that no platform agent can read another's key, and write down what each database login can actually do. (b) Add the bus sweep to the schedule that already runs every two minutes on the deployment; collapse about 140 repeated queue items after a dry run. (c) You confirm the known verdicts; the mandatory checks for an SRS are approved and coded; the SRS verifier is recalibrated; the Playground runs the real loop. (d) Ten baseline runs are recorded. (e) The goal and its four key results become rows. (f) The two tables of section 5 exist. Acceptances are recorded, blocking nothing, on goal work and on merge confirmations. | G1 and G2 are proven. A session killed on purpose is noticed within 15 minutes with nobody online. The first hand-back has been accepted or refused by someone else. | A written account of who can reach which credential; the sweep on a schedule; the measuring instrument; goal and key result records; the acceptance record | About a week with two platform agents |
| **2. The SRS loop** (runs throughout) | Each failed run becomes a finding with an error type. One fix at a time, each tried as an arm of an experiment and re-measured. | G4 holds at every reading; G3 is measured each week | Findings with error types; experiments as the way a fix is shown to work | Continuous |
| **3. Nothing waits unseen** | A hand-back nobody answered is added to the sweep. The alarm is tested with nobody online. Decision requests reach you through one queue, each with options, a recommendation, a default and a date. | Both operating measures have an instrument | The first two signal configurations; the cap on your attention | S to M |
| **4. Enforce** (only if the experiment is supported) | The acceptance table becomes writable only by a login that exists only on the deployment. The accepter is code where a plain check can decide, and you where it cannot. On the bus, a platform agent can hand back a task but no longer close it. | From a platform agent's session, with every credential it can reach, an attempt to write an acceptance fails, and you see it fail once. "Hand back, then accept" is refused. | An acceptance the doer cannot forge | L |
| **5. Judge** | G3 is read. The experiment is reported. Each "waits" row in section 8 is checked against its trigger. | You declare the goal achieved, or the page shows exactly what is not proven | An achievement record; the first invariants | M |

### Dates

- **By 31 January 2027:** stages 0, 1 and 3 complete; at least 14 days of acceptance records; G1, G2 and G4 proven; G3 measured and reported truthfully, whatever the number is.
- **G3's own date** is set once the baseline exists. Nobody can say today how far the SRS step is from the bar, because the instrument that would say so is not yet working.
- **Stage 4,** if the experiment supports it, follows the 14 days: mid to late February.

The critic's estimate for my first draft, with all seven key results gated, was 15 March to 30 April. The dates above hold only because that draft's enforcement, event vocabulary, compiled lessons, context rules and cross-database identity were moved to "waits".

### Why this order

1. **The instrument before the target.** A reliability figure from an uncalibrated grader is noise. With a grader that fails good work a third of the time, a perfect writer would still miss the bar.
2. **Record before enforce.** While nothing is blocked, a forged record gains nobody anything, so the records can be gathered at once with today's logins. Enforcement needs separated credentials, which is real work, and should be built only if the records show it would have caught something.
3. **The sweep in week one.** It is small, it clears the queues the rest of the work depends on, and a duty to act by a time can only ever be detected, never prevented.
4. **Words before tables, design before slices.** The whole schema is designed once so the slices fit together, then built one slice at a time, each when the goal needs it.
5. **The goal's own work is the test load.** The rule is tried on calibration, checks and prompt fixes: real work with real evidence, so passing it cannot be done with easy cases.

### What happened to the earlier plan's steps

| Earlier step (foundation plan v3, section 11) | Now |
|---|---|
| Renew the OpenRouter key (expires 27 Dec, 13:18) and the 14 account keys (28 Dec) | Unchanged. Yours. Stage 1(c) and (d) cost model calls and need the key. |
| Check key isolation; record the bus login's real permissions | Stage 1(a). The first half is largely answered already: the keys are not isolated (section 5) |
| Words into the glossary | Stage 0, with the corrected words |
| Scheduled sweep; collapse repeated queue items | Stage 1(b) |
| Finish check, record-only, with hard checks | Stage 1(f): the acceptance record, with the five-heading hand-back |
| Report-checker model | Waits (section 8) |
| Enforce through the server route | Stage 4, conditional |
| Decision requests with defaults; the daily page | The queue of decision requests moves up to stage 3. The daily page waits for the UI. |
| Report lint on the closing reply | Kept as a small independent item; it is one of the plain code checks the experiment compares against |
| A `/version` route and the after-merge live check | Kept: it is the evidence for "a merge is live", the second kind of work in the experiment |
| Tripwires T1, T4, T5; `wake` | Wait, behind the signals trigger in section 8 |
| Experiments E1 to E4 (does a closing report overclaim; which check cuts it) | Folded into the acceptance experiment. E7 (audit 20) is its audit. |
| Experiments E5 (routing) and E6 (knowledge lookup) | Wait, behind their triggers |
| The roster cut to four | Decision in section 9 |
| The merge guard while a phase is running | Waits; raised again if a merge strands a run |
## 8. What is deliberately not built yet, and what starts each piece

| Not built now | Starts when |
|---|---|
| Enforcement: a unit cannot be closed except through a server route that checks the acceptance | 14 days of records exist and the experiment in section 6 is supported |
| Charters, grants and narrower keys for platform agents | The first kind of decision is taken off your desk and given to a platform agent |
| One actor id across all four databases | A second database needs to refuse something by identity |
| Typed dependencies between units, readiness, a computed queue | Two units of goal work block each other and it is missed once |
| Estimates, slack, "will this goal fit its date" | You ask that question about a goal, and the measure (turns, money or time) is chosen |
| A closed list of event kinds, signal rules, routes, tripwires beyond the sweep | A second polled source is added, or a missed or doubled event is traced to the current mechanism |
| Invariants with readings | The goal is achieved and "SRS stays reliable" must be watched weekly. The first candidate before that: "the sweep ran in the last 30 minutes" |
| Compiled lessons that go stale when a finding changes | The same error type is fixed twice |
| Context rules and receipts; loadouts as stored rows | A second step is brought to the bar and its context differs from the first |
| Gaps and a confirmed intake | Findings are being used to request work that nobody agreed to do |
| Notes shared per subject between platform agents | A hand-back is refused because the next platform agent lacked something the last one knew |
| A report-checker model in the acceptance step | Record-only shows that plain code checks miss false hand-backs |
| Jev as a judge or router | A Jev key exists and a test shows at least a 15% gain |
| A generated wiki for people | One database command beats searching files on 20 real questions |
| The bus database moved into the platform database | Not planned. Reopened only by broken cross-database references, an incident from two separate leases, or a rule that must hold in one transaction across both |
| A second platform agent as a true accepter | Stage 4 is running and your time as accepter is the bottleneck. Needs separate cloud environments, each with its own key |
| The other ISO steps | The SRS goal is achieved, or you redirect |
## 9. What I need from you

The critic counted at least 24 questions open on the day my first draft would have started, against the cap of 5 that the earlier plan promised you. They are staged here by that plan's own rules.

### Five decisions before anything is built

| # | Decision | Options | My recommendation | What happens next |
|---|---|---|---|---|
| 1 | **The goal** | (a) One goal, SRS run reliability, with "accepted by someone else" tested alongside as an experiment. (b) My first draft: seven key results gated together. (c) A different goal. | (a). It keeps your bar, cannot be passed with easy work, and one half cannot fail the other. | Stage 0 starts |
| 2 | **Who accepts during the 14 days of records** | (a) Plain code checks first, then another platform agent, each record stating which independence axes do not hold; you audit 20 at the end. (b) You accept each one on a page. (c) Code only. | (a). It costs you one audit, and it is honest about being convention until stage 4. | The acceptance record is built to match |
| 3 | **What the test set is** | (a) The toy product set that exists, for the instrument and the baseline; one real WeWeb+ project added before G3's target is set. (b) A real project from the start. | (a). The instrument can be repaired this week on what exists. A target set on a toy alone would not be your standard. | Stage 1(c) starts |
| 4 | **Queues and roster** | (a) Collapse about 140 repeated queue items after a dry run you see, and cut the roster to engineer, UI developer, coordinator and one tester. (b) Collapse only. (c) Neither. | (a). Both were recommended in the earlier plan and nothing since argues against them. | Stage 1(b) |
| 5 | **The unit of work as the one general concept**, with an obligation as one kind of it | Yes, or keep obligation as the general thing | Yes. It goes into the glossary now; no table is built for it until the evidence in section 5 appears. | The glossary change |

### Naming: taken as recommended, shown once, undone on your word

Claim (taking work). Grant. Body, with "session" as the everyday word. Met and dropped. Notification. Requester and doer. Statement (for an assertion). Karant's four enforcement grades plus "proven by a failing run". Sponsor and person of record both kept. "Subagent" spelled as in your glossary. Oracle keeps Karant's meaning. Run reliability, round, error type, artifact version, gold reference as new words. "Key result" is used as Karant uses it; your Org Brain glossary bans "OKR", so say if you want another word.

### Your time in stage 1 (work, not decisions)

- Confirm about nine known verdicts in the SRS calibration set.
- Approve the list of mandatory checks for an SRS. I draft it from the TOR, the specification and the reasons you gave on earlier verdicts.
- Renew the OpenRouter key (expires 27 Dec, 13:18) and the 14 account keys (28 Dec, 23:59). Stage 1 makes model calls; I show an estimate before any spend.

### Held until stage 4 is near

- May the acceptance step refuse to close work? (From the earlier plan.)
- May changes to three paths (the schema file, the acceptance route, the repository's settings folder) require your review? This narrows the permissions of 19 and 21 Dec for those paths only.
- Are platform agents members of the organisation with charters, acting under grants?
- Who may arm a tripwire?
- May a default apply to a reversible decision request after its date?

### Held behind a trigger in section 8

Which computed order the queue uses. Who may add a dependency between units. A standing grant to admit small work. Whether a standard can be adopted from a lesson not yet proven. Who approves a new term. Jev's reading rule. The merge guard. Whether next month's aim is your own platform or a product for other organisations (default taken: your own, with organisation on every new row).

### Still open from before, separate from this plan

- Your yes or no to replacing the `ingest_event` function in the live bus database. The new version is merged in the schema file and not applied.
- A GitHub token is recorded in a Notion page about the Grokbot machine, inside a repository address. I told you when I found it and did not copy the value. It should be revoked and replaced.
## 10. Assumptions and risks

### Assumptions

| Assumption | If it is wrong |
|---|---|
| Two platform agents are working. Several are reported offline. | The dates move; the order does not. |
| About $20 of OpenRouter budget remains, as last reported. Not re-read in this round. | Stage 1(c) and (d) wait for budget. |
| The Playground can be changed to run the real loop (tools on, 3 rounds, both layers) in days, not weeks. | G1 slips, and with it everything measured. |
| 14 days of goal work produce at least 20 units to accept. | The experiment is reported as "could not tell" and extended. |
| The deployment's schedule can carry the bus sweep. The server already reads and writes the bus database. | A separate scheduled job is needed. |

### Risks

| Risk | Handling |
|---|---|
| **G3 is not reached.** Nobody knows the distance until the baseline exists. | Its date is set after the baseline. A truthful "not yet, and here is which error types remain" is a result. |
| **A grader runs on the same model as the writer it grades.** One independence axis fails. | Stated on the verdict. The lift is a verifier on a different model, tried as one experiment arm. |
| **The test set is a toy,** and the WeWeb+ examples are a workshop seed set without the clients' original TORs. | Decision 3. |
| **Acceptance between platform agents is convention until stage 4.** | Stated on every record. Plain code checks come first. You audit 20. |
| **The acceptance step slows the work you ranked first.** | It blocks nothing for 14 days. Enforcement is built only if the records show it would have caught something. |
| **Work is split into units too small to refuse.** | The audit samples for an accepter who did the parts. |
| **Your attention.** Stage 1 needs you for verdicts, the checks list and keys. | Listed in section 9 as work, with the five decisions capped. |
| **The research folder is not in any repository.** | It lasts while this session can be resumed. Say the word and I will propose where it should live. |
| **Believing a rule that is not real.** The largest risk the critics found. | Section 5 marks each rule as real or convention, and every rule built later gets a planted violation that you see fail. |
## 11. How this was made, and its limits

**How.** Seventeen sub-agents worked across five stages (nine readers, four builders, one schema designer, three critics), each writing a note with file and line references, and I read the key sections of every note and checked the claims the plan rests on against the sources myself.

| Stage | Who | Output |
|---|---|---|
| A | Nine readers, one source each | `notes/W1` to `W9` |
| B | Four vocabulary builders, then my merge | `notes/B1` to `B4`; `handoff/STAGE-B-merge.md` |
| C | One schema designer | `notes/C-schema.md` |
| D | My draft of the goal | `handoff/STAGE-D-goal.md` |
| E | Three critics (vocabulary, schema, goal), then my rulings | `notes/E1` to `E3`; `handoff/STAGE-E-rulings.md` |

All of it is in `/home/user/org-brain-decisions/foundation/` on the machine this session runs on. **That folder is not in any repository.** It survives this session being resumed, but not a new session, unless you ask me to put it somewhere durable.

**This page replaces** the master plan (version 2) and the foundation plan (version 3). The foundations research report (version 2) stays as the reasoning behind sections 4 and 5.

**Limits.**

- Nothing here was built, and no database was queried or changed in this round. Every statement about live data (queue counts, key custody, which logins can do what) comes from the code and schema files or from earlier readings, not from a fresh look.
- The outside projects were read from their repositories, not run. Their licences and feature limits are as their own files state them on the day they were cloned.
- The vocabulary critic opened about seventy Karant entries and five SS Automation entries. "Not your word" was tested only against the two glossaries and your second brief. A term of yours that lives elsewhere may have been missed.
- The schema designer and the schema critic read the schema files, not the live databases. A column added by hand in production would not be seen.
- The sizes and dates are estimates from the stage table. No pace has been measured for this kind of work.
- With 20 to 40 units of work in the experiment, only large effects are visible.
- One earlier claim of mine was wrong and is corrected here: I said bus events are purged after 30 days. A recorded decision (CD-055) had already stopped the purge; the function is still in the schema file, unused, and two comments there are out of date.

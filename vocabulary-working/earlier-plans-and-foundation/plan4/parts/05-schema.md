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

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

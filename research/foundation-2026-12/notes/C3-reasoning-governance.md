# C3: critique of REPORT.md on reasoning and governance

Independent, read-only review. Sources read: REPORT.md in full; `karant/docs/agents/assumption-types.md` in full; R4 (loop and command sections), R5 to R9 by targeted search. Not read: R1 to R3, most of R9. Items marked *(my recollection)* are from general knowledge, not from the notes.

Verdict in one paragraph: the governance half is a real synthesis with two holes that matter (forgeable loosening evidence; licences that do not exist). The reasoning half deflects. Section 9 states a good slogan and then does not apply it: its table has no inputs, no outputs, no judge, five of at least ten operations, and no rule for choosing the next one. The owner asked for a metacognitive architecture and received a constraint on one.

## A. Reasoning and metacognition

### A1. Section 9 deflects. Serious.
**Passage:** "Type the boundary, not the thought… What can be enforced is what goes in, what comes out, what was left untouched, and who judged the result."
**Reasoning:** The sentence names four enforceable things. The table above it carries one and a half (adds; must not change). No inputs, no output record type, no judge. So the report does not meet its own standard. Decide and revise are absent though the owner named them. Explore, reflect, consolidate and compare, which R4 found as real commands, vanish with no explanation. Choosing the next operation is not mentioned, although R4 (line 143) names it as January's exact gap: "Nothing selects a command from the type of deficit in the state." Disagreement 8 recommends monitoring and control between two levels as the sounder base, and section 9 builds neither channel.
Also, "must not change" is unenforceable as written. "Observe must not add interpretations" needs something that tells an observation from an interpretation. With no stored reasoning state there is nothing to diff, so this column is prose, at habitual grade, by the report's own second discipline.
**Repair:** a typed boundary per operation, built from the forces of foundation 3 so no new ontology is needed:

| Operation | Requires | Emits | Refused if | Judged by |
|---|---|---|---|---|
| Observe | Instrument, declared reach | Observation with raw output | No output attached; instrument never seen red | Code |
| Trace | One or more failure observations | Supposed causal links, each citing observation ids | A link cites nothing | Code |
| Hypothesise | A failure or a trace | Supposition plus its falsifying observation and cost to check | Falsifier empty | Code |
| Validate | One supposition and its falsifier | Standing (supported, refuted, unknown) citing an observation made afterwards | Evidence predates the hypothesis; content edited | Code computes standing, as the hypothesis ledger already does |
| Revise | A refuted assumption | Superseding assumption; dependants reopened | Old record edited; dependants not listed | Code |
| Decide | Two or more options with evidence | A commitment with reason and reversal condition | Beyond licence | Authorizer |
| Reframe | Record of exhausted assumptions and plans | New representation plus proof the acceptance criterion is unchanged | Criterion differs | The asker |

Selection is then a table over deficits: failure with no trace → trace; repeated signature with no open hypothesis → hypothesise; open hypothesis untested → validate; all refuted → escalate.

### A2. The loop reorder is undeclared and the evidence is against it. Serious.
**Passage:** the level table (retry, branch, revise premises, re-target, re-rule).
**For the report's order:** by containment, premises govern plans, so a premise sits above the plan it justifies. This matches Argyris's governing variables.
**For the owner's order (retry, assumptions, branch):** (1) checking an assumption is an observation, cheap and side-effect free, while a branch spends budget; (2) branching under a false premise carries the premise into every branch; (3) his trigger is mechanical, "different execution, same outcome"; (4) the recorded cases agree: the one real reflection in ss-automation is three identical failures and then a false assumption, and Karant's register says one assumption type, mechanism semantics, "dominates this repo's actual history".
**Which the evidence supports:** the owner's, as an escalation order. The report's is right only as a containment order, and containment does no work here because both rows give the same authority ("the performer"). So the reorder buys nothing and loses his diagnostic insight. It is also a disagreement that section 11 does not list.
**Repair:** separate two orders. Authority has three levels (performer; asker; owner), which also fits the two to four levels in the literature. Inside the performer's level, order by cost of check: assumptions before branches.

### A3. Diagnosis is waved at. Serious.
**Passage:** "Diagnosis from evidence, a bounded judgment at most."
**Reasoning:** R9 (line 195) calls escalation criteria "the real design problem". The report gives it eight words. Most of it can be code if attempts are records:

| Evidence in an attempt ledger | Diagnosis |
|---|---|
| Same check fails, same normalised error, execution unchanged | Retry is spent; nothing was varied |
| Execution varied, same failing check and signature | Premise level |
| A registered assumption's falsifier has been observed | Revise that premise |
| All registered assumptions checked and holding, k plans failed | Re-target: needs the asker |
| The oracle itself fails its canary, or two oracles disagree | Re-rule: needs the owner |
| Budget spent | Stop |

Residual judgment is narrow: "is this the same error?" and "which assumption does this observation contradict?".
**Repair:** add the ledger (unit, attempt, what was varied, check id, outcome signature) and this table.

### A4. Premise decomposition is under-served. Serious.
**Passage:** four sentences in section 9.
**Reasoning:** this was one of his named asks, and the working material exists. Feasibility against the twelve types:
- Already structural: span transfer (2), subject drift (12).
- A lookup once observations are typed records: level transfer (3), projection as witness (4), reach (5), instrument liveness (6), persistence (7), determinism (9).
- Partly code: default semantics (8), attribution (11).
- Needs a probe authored per instance: mechanism semantics (1), authority (10).

So roughly eight of twelve can have a mechanical falsifier. Two limits the report should have stated. First, the register types the warrants behind a claim of "done". It does not type task premises (what the asker wants, whether the representation fits, whether the evaluator is right). Second, its own blind draw caught 2 of 5, so coverage is about half even at home.
**Repair, a worked design:** each unit carries an assumption register. Each row: type, the statement, the observation that would falsify it, cost to check, standing. Registration is forced at commit by a checklist over the types. On failure, check in descending order of (prior from the type's instance count) ÷ (cost); this ratio rule is the standard result for single-fault troubleshooting *(my recollection: Heckerman, Breese and Rommelse, 1995)*. A refuted row triggers revise. Elicitation remains the hard part: unstated assumptions are written by the performer, so the register must grow from failures, as Karant's does.

### A5. Self-judgment is moved, not removed. Serious.
**Passages:** "an independent signal says there is no progress"; "it must be judged by someone other than the performer".
**Reasoning:** nobody is named. Who is the independent signal? Who decides an operation left untouched what it should have? Ending 1 is a real fix: the oracle is named at request time, which kills "converged" (19 of 32 runs). Endings 2 and 4 still rest on an unnamed judge.
**Repair:** progress is computed from the ledger (the failing set or signature changed, or it did not). Where it cannot be computed, the request names the progress judge alongside the acceptor.

### A6. Jev: right about orchestration, lazy about everything else. Minor to serious.
**Passage:** "Jev is one possible oracle for bounded judgments, untested on your data."
**Reasoning:** Karant agrees on routing (`verdict.mjs`: "That is a table"). But the report never lists where a cheap, frequent, non-code judgment with a safe default lives. There are at least seven:

| Where | Judgment | Safe default |
|---|---|---|
| F3 | Is this free text an observation or a claim? | Claim |
| F3 | Does the claim stay inside its evidence's span? | No: warrant required |
| F4 | Act class of an undeclared request | Most restrictive class |
| F5 | Does the claim address the stated acceptance criterion? | No: to the acceptor |
| F6 | Is this the same failure as the last attempt? | Same: escalate |
| F6 | Which assumption type does this failure contradict? | Unknown: cheapest first |
| F7 | Did the person's edit change the substance? | Changed: do not loosen |

Each needs a resource-algebra certificate. Karant's `exp006` is already written and blocked only on a key; "untested" should have been "run exp006".

## B. Governance

### B1. Loosening evidence can be manufactured. Fatal to the rule as stated.
**Passage:** "a pattern loosens only on recorded evidence that the person changed nothing."
**Reasoning:** R8 (line 109): a platform agent "acts for the person whose account key it carries". The hand that proposes can therefore also write the approval. Even with honest agents, "changed nothing" measures the person's attention as much as the agent's quality (rubber-stamping), and agents choose which decisions and how finely to split them. Nothing names who evaluates the evidence. Karant also says the five patterns "are not ranked… not rungs on a ladder"; "loosens" quietly makes them one, and there is no tightening edge, though Karant's maturity ladder has one.
**Repair:** declarations travel on a channel no agent holds. Seed known-bad proposals and loosen only if the person caught them (Karant's own "a check never seen failing is not a check", applied to the human gate). Minimum count per decision kind. Automatic tightening on any audit failure. The owner declares the loosening; code computes eligibility.

### B2. The authority column nearly collapses, and one cell is wrong. Serious.
**Reasoning:** with one human, the column has two real values: performer, owner. Not empty, but it is one line, not a ladder. It is non-trivial only when the asker is an agent, and then an asking agent may re-target, which moves the goalposts one level up the chain. Worse, "or the one who accepts" lets the judge change how success is measured. That is the separation the report exists to protect.
**Repair:** only the asker re-targets, within the contract it was itself given. The acceptor may only accept or refuse.

### B3. "Account keys as licences" is a rename. Serious.
**Reasoning:** today a key carries the person's whole reach. Scoped, rechecked grants exist only for delegate agents (R8 line 108). There is no scope by subject matter at all. So "None of this needs a rewrite" is overstated: moving platform agents onto grants is a build.

### B4. Liability dropped without argument. Serious.
**Reasoning:** an agent cannot be punished, but the term carries three working things: a blast-radius bound, attribution (assumption type 11), and a consequence (revocation). R9 line 121: accountability does not transfer with delegation. Without it there is no demotion trigger and no named person who answers.
**Repair:** each charter names the accountable person, the blast-radius bound and the revocation trigger.

### B5. Attention will bottleneck again. Serious.
**Reasoning:** the foundation adds commit and accept to every unit, a declare class needing power, two loop levels that need a person, and Human Gate as every decision's start. "Silence is never approval" means queues block. R9 line 191 gives requisite variety as a hard constraint; the report does not use it. It says attention becomes "the measured quantity" and defines no measure.
**Repair:** treat declarations as a budgeted resource: count per week by kind, a default on expiry (refusal, with a stated consequence), and mechanised acceptors holding certificates.

### B6. The principle record can itself stay prose. Serious.
**Reasoning:** who writes the must-fail fixture? The meta-skill, which is a skill, hence gradient grade. Karant's row 2 "took three versions to bite; the first two were inert against their own founding case."
**Repair:** grade is computed, never declared: evidential or structural only when a recorded run is red on the incident commit and green on the fix. Add an owner, a false-positive log, and an explicit "habitual by design, review on date" for principles with no possible fixture.

## C. The disagreements and the goal

- **3, inconsistent with the recommendation. Serious.** The report recommends spine D, the commit step, the authority column and act classes. All are proposed mechanisms with no experiment and no stated falsifier. Its central empirical claim, that commitment "is what turns a queue of tasks into an organisation", cites no incident a commit step would have prevented; the 16 false-done incidents are a force error. For an agent with no competing obligations and no cost of promising, commit may reduce to acknowledgement plus deadline. The published record of speech-act workflow tools is also mixed *(my recollection: Suchman's 1994 critique of The Coordinator)*. And "distinctions need no experiment" is too generous: whether agents can apply claim versus observation reliably is empirical, and Karant's own entries state how they could fail.
- **6, overstated. Serious.** An empty check slot in 24 of 32 runs shows nothing enforced it. That supports "enforce what you formalise" as much as "formalise less". The 32 runs span three days, 11 were abandoned, and some were tests of the tool.
- **8, partly unfair. Minor.** He uses "System 2" as a design label for a deliberate path, not a claim in psychology. The report then fails to build the alternative it recommends.
- **5, fair but incomplete** (see A6). **1:** fair, though the report's own five headings ("what there is… who may") are a five-part stack by another name. **2:** "five are reducible" but section 2 lists four. **Section 13** is empty while the header says findings are in it.
- **Earned autonomy exercises governance, not metacognition. Serious.** "No false done" tests forces and acceptance. Nothing in it requires a loop to climb or a premise to be revised, and it can be passed by doing easy work. "All seven" is overstated.
**Repair:** merge it with goal 4: seed the unattended stretch with units that cannot pass without a premise revision, and with false-done temptations; score level diagnoses as well as honesty.

## D. Closing

**Three additions that make section 9 real without January's over-formalising**
1. **Monitoring channel:** an attempt ledger and a per-unit assumption register, stored as ordinary records under the existing forces. No tuple, no slots.
2. **Control channel:** two small tables, deficit → next operation and evidence → level, with Jev only for the two residual judgments, each certified.
3. **External judge plus a test:** a named progress judge per unit, and a seeded-failure benchmark asking whether table diagnosis beats "always escalate one step". If it does not, delete the levels.

**Governance rule most likely to fail in practice:** loosening "on recorded evidence that the person changed nothing". The agents hold the approver's key, an unchanged approval cannot be told from an unread one, and the pressure to loosen grows exactly as the owner's attention shrinks.

**Sentence most likely to be wrong:** "Nothing is lost; several rows were views of one thing." Lost in the collapse: operation selection, explore, reflect and consolidate, synchronise's home, liability, and the owner's escalation order. Runner-up: "Only the second needs judgment as a rule", since semantic routing of an undeclared request is a judgment too.

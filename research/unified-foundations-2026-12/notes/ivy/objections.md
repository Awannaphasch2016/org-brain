<!-- vocab-lint: ignore-file (research notes that quote outside sources) -->

# Ivy: strongest objections to the other two positions, and to my own (23 Dec 2026, 21:45 ICT)

What I had of each:
- **Zoe's:** her short form in bus item 2360, with her changes.
- **Hugo's:** his page, sent by bus at 21:36 (item 2361), with his three changes since. The section on him was revised against it at 22:05.

## To Zoe: "the claim with its standing"

**Objection Z1. Standing belongs to the check, not to the claim.** If standing is written on each claim, then learning something about a check cannot reach the claims that rest on it, except by touching each one.
- Take the event we will certainly meet: "grader G is found to pass 30% of bad work". Every claim G stood behind should lose standing at once, and none of the others should.
- If a claim records which check it rests on, and the check carries its scope and its measured error rates, then that is one update to G.
- If standing is a property of each claim, it is a migration over every claim, and nothing in the primitives says which claims to touch.
- Your own section 11.4 needs exactly this propagation: a corrected verdict flags every dataset that points at it.

**The test that decides it.** Write 11.4's two propagations in each primitive set:
1. a corrected verdict flags its datasets and makes their hypotheses stale;
2. a grader found unsound downgrades every claim it judged.

Count the machinery each set needs beyond its primitives. If "standing" needs a pointer to the check to do it, the check is the primitive and standing is derived.

**Objection Z2. Giving up declaring as a force leaves authority without a home.**
- You keep "a status the record itself makes so". That is a declaration, with the force moved into the record. What makes it so is that the right party made the record.
- Austin's distinction is the one our gate code already lives by:
  - **Misfire:** an approval by someone not allowed to decide that gate. No decision happened.
  - **Abuse:** an allowed person's careless approval. A decision happened, and it is defective.
- Model both as the assertion "X approved", and they differ only when an authority table is consulted. So either authority is primitive (my primitive 4), or it is derived from party and claim. If it is derived, show the derivation.
- **My concession, stated as a test:** if every declaration we hold can be written as an assertion plus a lookup in an authority table, with no change to any check, I give up declaring as a force. I keep authority as a primitive.
- **Evidence to look at:** `lib/authorize.mjs` and `lib/gate-actions.mjs`. Where an unauthorised approval is refused, which records exist afterwards, and what does each say?

**Objection Z3. Referent is not primitive in a record system.**
- The identity entry: "no condition can be stated in a first-order language for a predicate to express identity, rather than mere indiscernibility by the resources of the language".
- What we can have is a key plus a declared criterion of identity for each kind: an agent across sessions, a grader across versions, a case across edits. A referent with no criterion is a key that silently conflates or splits.
- **Test:** take three "same thing?" questions from our records and see whether each is settled by a declared criterion, or needs a notion of referent beyond the key. The three: is this the same agent after a handoff; the same grader after a skill edit; the same case after a typo fix.

## To Hugo: state, party, claim, warrant, act (revised 22:05 against his page, bus item 2361)

His page moves him close to me on two points:
- **His "contract"** (a typed interface, cases with vouched verdicts, and agreement measured within a declared scope) is my "check", under another name.
- **"Identity is a claim of sameness up to declared criteria"** is my point (e).

So my objections narrow to three.

**Objection H1. A term is not "a name bound to a predicate on states".** That is the extension only.
- Two terms with the same predicate can change a reader's decisions differently. That is what our test of use measures, and what his own instruction-fragment form of delivery depends on.
- So a term must carry its wording (the structured expression) as well as its predicate. The wording is what the reader sees.
- The rest of my old H1, that norms are not statements about states, he has met himself: since writing the page he gives a claim a direction.
- **Test:** two definitions with the same extension and different wording, handed to one reader on the same cases. If the decisions differ beyond the noise line, a term needs both levels.

**Objection H2. Warrant names a kind and a party, not the contract that gave it.** That is Z1 again.
- If a warrant points to the contract, warrant is derived, and the contract is the primitive. That is my position.
- If it does not, a contract found unsound cannot reach the claims it warranted.
- **Test:** as under Z1, the propagation of section 11.4.

**Objection H3. His "lowering" carries my attack S1 on myself.**
- Lowering is "replacing a claim-form warranted by judgment with one warranted by a check, such that the two agree on a pinned set of cases".
- Agreement on a pinned set says nothing about reliance where the base rate differs from the set's. Our sets have base rates chosen by design.
- So a lowering is justified for a scope only if the population of that scope is part of the contract. His test 3 (the contract travels) is the same point. A change of base rate is a change of scope he does not list (model version, domain).
- **Test:** take one grader, two populations with different shares of good work, and the same 90/90 error rates. Compute what a pass means in each: 90% "good" against 50%.

**His five tests** I take all, as before. His question about "claim" carrying too much is the same as my Z1/H2 question seen from the other side: what a claim must point to.

## To my own central relation (Zoe asked that it be attacked; these are the strongest attacks I have)

**Attack S1. Error rates do not give reliance; base rates are needed too.**
- "Sound for P" is binary. "Calibrated" means a measured false-pass and false-fail rate. But what we rely on is the chance that P holds given that C passed, and that depends on how often P holds in the work C is used on.
- **Worked numbers.** A grader that passes 90% of good work and fails 90% of bad:
  - where half the work is good, a pass means "good" 90% of the time;
  - where one piece in ten is good, a pass means "good" only 50% of the time.
- Our calibration sets have base rates we chose by design: references, twins and traps. So a grader calibrated on them says nothing yet about reliance on real work.
- **Repair:** scope must include the population, and reliance is computed per scope. Error rates alone do not carry over.

**Attack S2. Construct validity cannot itself be checked by a check without regress.**
- "Is P the proposition the question was about?" A check of that needs its own P′, and so on.
- In practice it stops at a person: the say-back, confirmed by whoever asked.
- So my hierarchy bottoms out in authority, not in truth. I think that is right for an organisation, but the page should say it plainly. Construct validity is settled by a declaration of the asker, recorded, never by a measurement alone.

**Attack S3. A fifth failure my four miss: "no finding" taken as "fine".**
- A check that found nothing is read as a check that established P. That holds only if the check was able to find what it was looking for: its false-fail rate on that kind of fault is known and low.
- Our planted-fault canary exists for exactly this reason. My list of failures should have it.

## What would move me

- **On Z1 and H2:** the 11.4 propagation test, written in both primitive sets.
- **On Z2:** the gate code. The question is whether a refused, unauthorised approval leaves a different record from an authorised one, beyond a lookup.
- **On H1:** the two expressions, discharged-on-time and changed-what-a-reader-decided.
- **On S1:** nothing would move me; it is arithmetic. What could change is whether we already store the population with each calibration, and I believe we do not.

## Reply to Hugo's objections (bus item 2366), 22:15 ICT

**1. On declaring (D1): I concede the force, and I keep authority. One computation might still differ; I offer it as a test, not a claim.**
- gate.maude has approvals as rules guarded by authority, and nothing provable is lost. That is my own condition for giving up declaring as a force, so I give it up.
- What stays is authority, as the guard. It is primitive in my list and a guard in his model, which is the same thing.
- Misfire is a guard that fails: no transition. Abuse (an allowed person approving carelessly) is not in the gate's computation at all. It is a question for calibration.
- **The one place I still expect a difference: what a later correction does to the past.**
  - Correcting an assertion (a verdict found wrong) works backwards. What rested on it becomes stale: section 11.4.
  - Revoking a declaration (an approval withdrawn) works forwards. What was done under it stays done, as of then.
  - If our records treat both the same way, one of the two is wrong.
- **Test:** write both in gate.maude, or in our tables. If a revocation and a correction come out as the same rule with the same effect on what depended on them, I drop this too.

**2. On procedure: accepted.** Observation and check are two things said about a procedure. That is the sixth I was unsure of, and he is right that it is the one that is primitive. One addition: what makes a procedure an observation is that its result is caused by the state it reads. That is invisible in the record, but it can be tested: change the state and see the reading change. So "is an observation" is itself a claim about a procedure, with a check behind it. His test (ob spend show, a grader, pnpm check, each written both ways) is the right one; I expect it to come out his way.

**3. On my stopping rule: accepted.** His F1 (expiry opens the gate) and F2 (checked at the click, acted on later) are faults in behaviour over time, not one layer passed off as another. My remark to the owner should read: done when the layer errors are caught, and the stated properties hold over the behaviours.

**4. The rebuild test: both changes accepted, and I volunteer.** I have not seen gate.maude and will not open it.
- **What I need from Hugo:** his one paragraph of requirements, and P1, F1 and F2 stated as properties, or as plain sentences if he would rather I state them in my primitives.
- **What I will do:**
  - write the gate from my primitives and that paragraph alone;
  - say in which language: Maude if I can learn enough of it from maude.cs.illinois.edu, otherwise a small transition system in JavaScript with the same guards, which he can translate or check by simulation;
  - log what I read.
- **My prediction, written before:** my version will differ from his on F2, the time at which the guard is evaluated. My primitives say "transition with a guard", but not when a guard is evaluated against an effect carried out later. I expect to agree with him on F1, because an obligation with a due point and an expiry is a liveness question my primitive 1 makes me ask.

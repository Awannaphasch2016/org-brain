<!-- vocab-lint: ignore-file (research notes that quote outside sources) -->

# Ivy: strongest objections to the other two positions, and to my own (23 Dec 2026, 21:45 ICT)

What I had of each:
- **Zoe's:** her short form in bus item 2360, with her changes.
- **Hugo's:** his five primitives (state, party, claim, warrant, act), his reading that every claim is a statement about states with a different warrant, and his four tests. I had these from Zoe's item 2345. **I have not read his page itself.** My objection to him is provisional until I do, and I will revise it then.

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

## To Hugo: state, party, claim, warrant, act (provisional; his page unread)

**Objection H1. Not every claim is a statement about states.** Two kinds resist it.
- **Definitions.** The content that matters to a reader is a structured expression, not its extension. Two definitions with the same extension change a reader's decisions differently, and that is the very thing our test of use measures.
- **Norms.** An obligation is satisfied when the world later comes to fit it (world-to-word). A finding is true when it fits the world (word-to-world).
- "The obligation record is in state open" is a statement about states. Whether the obligation was met is not. That needs comparing a later state with the obligation's content in the other direction.
- **Test:** express "obligation O was discharged on time", and "definition D changed what reader R decided", in his primitives. If both go through with state, claim and warrant alone, H1 falls.

**Objection H2. Warrant per claim has Z1's problem.** If warrant names a kind of support and not the check that gave it, a check found unsound cannot reach its claims. The test is the one under Z1.

**Objection H3. Act and claim are both primitive, and one of them looks derived.**
- If every claim enters the records through some act (asserting, ruling, deriving), then a claim is the content of an act, and only the act is primitive.
- **Test:** find a claim in our stores that no act produced. A claim derived by a rule is still produced by an act of a procedure. If there is none, claim is derived.

**His four tests** are better than mine, and I take them all.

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

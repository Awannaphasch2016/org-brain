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

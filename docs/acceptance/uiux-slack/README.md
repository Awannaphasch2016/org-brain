# Karant.ai Slack UI/UX workflow: acceptance criteria and state-transition verification

Scope: the UI/UX workflow through the karant.ai Slack app only, from Setup to Closure. Out of scope: ISO, the web interface, fixes. As of 8 December 2026, 16:00 UTC, main at a8e759d.

## Readiness

- **Update, 9 Dec 2026, 15:00 UTC.** 15 gaps and verifications are now fixed and verified live, 1 fixed and not yet seen live. **Release blockers (P0) still open: none.** P1 gaps still open: 16 (T-BR-06, T-BR-08, T-BR-09, T-ER-02, T-ER-04, T-ER-05, T-ER-06, T-UX-09, T-MF-02, T-MF-03, T-MO-02, T-VE-07, T-VE-08, T-VE-09, T-VE-10, T-VE-11). The UI/UX workflow ran from Setup to Closure on clinic-booking-uiux on 9 Dec, and Slack User retested setup, help, revision and the channel message the same day. The coverage figures and the transition matrix below are still as of 8 Dec.
- **Also fixed on 9 Dec:** #401: help names the approver; a closed card no longer shows '.".' after a note that ends its own sentence. #402: suggested project names end on a whole word; the closed Create line says 'created by'; help for a finished project says it is complete. #405: a project title keeps its end ('…by doctor', not '…by docto'). #407 (owner's decision on #362): only a request for a project starts a setup; a question gets the help answer. #408 (open): Try again on a run that stopped with an error (#364).
- **As written on 8 Dec:**
- **Verdict: not ready for release.** 5 of 34 critical-path transitions are verified; the journey has never run past the design card's Approve button.
- **Works today, verified live:** the designer starts, reads the brief, checks in, reports; karant.ai reads Figma itself, opens the pull request and the approval card, and the card becomes approvable when the check passes (8 Dec, 15:31 UTC).
- **Release blockers (5).** Failed live: T-BR-02 Typed messages in a UI/UX project's thread are dropped; T-BR-10 Request revision on the design card did nothing when tested live. Confirmed by reading the code, untested: T-BR-01 Create project pressed by someone other than the starter: no team or approvers applied, setup stuck; T-BR-03 A typed Reject or Request revision reason is ignored, silently, on projects with their own repository; T-BR-12 A decision card is not recognised in thread history, so a waiting card never holds messages.
- **Never run:** Approve → Release → Closure → completion, every Reject, a complete revision, and the agent-run states on a UI/UX project.
- **Setup** was seen working end to end on 7 Dec, before #383 changed who may act; it needs one more run on the current build (T-VE-01).

## Coverage at a glance

- Transitions: 🟢 8 · 🔴 3 · 🟠 29 · ⚪ 87 of 127
- Critical path: 🟢 5 · 🔴 1 · 🟠 13 · ⚪ 15 of 34
- States: 🟢 8 · 🔴 0 · 🟠 15 · ⚪ 48 of 71
- Underlying operations verified: 38 of 175; checklist items verified: 169 of 1497
- Gaps: 39 (P0 5, P1 12, P2 16, P3 6); verifications to run: 13; owner decisions: 12

## Contents

| # | Deliverable | File |
|---|---|---|
| 1 | Ideal journey (J-01) and the other journeys | [journey.md](journey.md) |
| 2 | High-level state diagram | [diagrams.md#lifecycle](diagrams.md#lifecycle) |
| 3 | Detailed and shared state diagrams | [diagrams.md](diagrams.md) |
| | Sequence diagrams of the gaps, Setup to Release | [sequences.md](sequences.md) |
| 4 | Visual Slack walkthrough: before, during, after; expected, as built, observed, differences | [site/index.html](site/index.html) (open locally, or the published review page) |
| 5 | Per-transition checklists | [checklists/](checklists/) |
| 6 | Underlying execution verification (operations and how each is checked) | in each checklist; summary in [matrix.md](matrix.md#coverage) |
| 7 | Coverage and traceability matrix | [matrix.md](matrix.md), [matrix.csv](matrix.csv) |
| 8 | Gap analysis | [gaps.md](gaps.md) |
| 9 | Remaining work in dependency order | [tasks.md](tasks.md) |
| 10 | Readiness summary | this page; [decisions.md](decisions.md) for the owner's choices |
| | Evidence register | [evidence.md](evidence.md) |

## Status rules

🟢 **PASS**: Observed live in Slack on production, with every required underlying operation checked independently (database, GitHub, Figma or logs), on code that has not changed since the evidence was taken.

🔴 **FAIL**: Tested (live or by an automated test) and the result was wrong. Failure-handling transitions are red when the failure was handled wrongly.

🟠 **PARTIAL**: Partly verified: seen live on an earlier build whose code has since changed; or only automated tests pass; or the Slack UI was seen but an underlying operation was not checked.

⚪ **UNTESTED**: No test evidence. Code reading alone, including a suspected defect found by reading the code, stays gray.

## IDs

PH-* phases · SU/DS/RL/CL-* states of Setup, design, Release, Closure · GT-* shared approval card · AR-* shared agent run · TR-* transitions (TR-X-* prohibited) · V-* Slack visuals · E-* evidence · T-* gaps and tasks · D-* owner decisions · J-* journeys.

## Rebuilding

`node docs/acceptance/uiux-slack/build.mjs` (Node 24). Edit `model/*.mjs`; every other file is generated. The Slack visuals call the app's own message builders, so they follow the code.

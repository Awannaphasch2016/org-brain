# E1: stop-policy replay (W3-2)

Pre-registered record. Written on 20 Dec 2026 (Bangkok) before any per-step history was replayed or looked at. Only table-level counts had been seen (how many gate cards, step runs and run events exist, and their date ranges). This file is not edited after the first results; changes after that go under "Amendments" at the end with the reason.

## Question

W2-1 (#674) put every loop karant.ai runs behind one pure function, `decideStop(history, policy)` in `lib/loop-policy.mjs`. It kept the old caps of four loops (intelligent unit and grade-refine loop: 3 rounds; step runner fixes: 2 fixes; automatic send-back: 2) and added one new cap: a step of a project may be sent back by Request revision at most `HUMAN_SEND_BACK_LIMIT = 3` times in a row; the next Request revision is refused and a person approves or rejects.

Had the current policies been in force over the histories karant.ai has stored, where would each loop have stopped differently, and how many steps that eventually passed would the new policy have stopped before they passed?

The owner fixed the caps (3 rounds) so that reliability is read as the pass rate within three rounds and compared over time. This replay does not propose new constants; it reports whether the current ones lose passes on past data.

## Data

Production platform database (Neon `neondb`), read with SELECT only, exported once to a fixture with no personal data, and replayed from that fixture.

| Loop | Where its history is stored | Expected |
|---|---|---|
| Send-back by Request revision (`humanSendBack`) | `gate_cards`: one row per card, with its step (`stage`), `state` and `decision` (`approved`, `revise`, or none when replaced or open). Who decided: `audit_events` `gate.decision` (delegate agent or person, from 15 Dec) and `slack.press-result` (a person on Slack, 8 to 12 Dec). | The main data. |
| Automatic send-back of failed checks (`autoRevision`) | Comments on the project's pull requests on GitHub (`lib/readiness-watch.mjs`), not the database. Its revisions also land in `gate_cards` as `revise`, with no audit row. | Not separable in the database. |
| Step runner fixes (`stepRunFixes`) | `step_runs.fixes`, `step_runs.status`, `runs.stop_reason`. | Few or no fixes. |
| Intelligent unit, grade-refine loop | `run_events` (`unit.round.started`, `unit.stopped`), only when the telemetry sink was on. | Possibly none. |

Fields exported per card: an anonymised project label (P01, P02, … by first card), step, pull request number, state, decision, decision time (`updated_at`), and the decider's kind (person, delegate agent, or unknown). No user ids, Slack ids, names, reasons, commit hashes or texts.

## Units

A **unit** of the send-back loop is an episode of one step of one project, exactly as `sendBackHistory` (`lib/send-back.mjs`) counts it: the decided cards of the step in decision order, from just after an approval or rejection (or the first card) up to and including the next approval or rejection. An episode with no closing decision at the end of the data is **open**. Cards replaced without a decision are not rounds (the code does not count them either). A round is one card that was decided; rounds used = send-backs + 1 for a closed episode.

## Replay

`evals/stop-policy/replay.mjs` feeds each episode's decisions, one at a time, through `sendBackDecision` (which calls `decideStop` with `LOOP_POLICIES.humanSendBack`). Before each Request revision it asks whether the policy would have refused it. The first refused Request revision is where the new policy would have stopped the episode. Every other loop with stored rounds is replayed the same way through its own wrapper (`fixDecision`, `autoRevisionDecision`) or directly through `decideStop`. Deterministic: the same fixture always gives the same output; no network.

## Metrics

Set before results:

1. **Pass rate within three rounds** (primary, the owner's measure): episodes approved on card 1, 2 or 3 (at most 2 send-backs), divided by closed episodes. Also reported over all episodes, open ones included.
2. **Pass rate within the cap**: approved with at most 3 send-backs (the most the policy allows), divided by closed episodes.
3. **Rounds used**: cards per closed episode: mean, median, max, and the distribution.
4. **Would have stopped earlier**: episodes where the replay refuses a Request revision that actually happened.
5. **Would have stopped later**: episodes the old rules stopped where the new policy would have gone on. For the send-back loop this is 0 by construction (there was no cap); for the other loops W2-1 claims 0 and the replay checks it where data exist.
6. **Lost passes**: episodes the new policy stops (metric 4) that were eventually approved. An upper bound: under the cap a person might have approved or rejected the third revision instead.
7. **Cost of extra rounds**: model cost (`model_calls.cost_usd` linked by `step_run_id`) of the step runs that produced the revised work after the cap. Reported only where that link is recorded; otherwise "not recorded", never 0.

Sensitivity: Request revisions whose decider is unknown may be automatic send-backs, which the human loop does not count. Primary analysis counts every `revise` card (the conservative reading: more send-backs, more lost passes). Secondary analysis drops `revise` cards whose decider is unknown.

## Decision rule

- **Keep** the policy if lost passes ≤ 5% of episodes that were eventually approved.
- Otherwise **report**, and propose to the owner a revert of the send-back cap or a change; this replay does not change the constants (the owner set them).
- **Too thin**: the rule is applied only if at least 20 episodes were eventually approved (so that one lost pass is 5%). Below that, the result is reported as too thin to apply the rule, with the counts and a 95% Wilson upper bound on the lost-pass rate, and a proposal of what to log so a later replay can apply it.
- The other loops: any "stopped later" or "stopped earlier" case where the caps did not change is a W2-1 regression and is reported as such, whatever the rule says.

## Files

- `replay.mjs`: the replay. `node evals/stop-policy/replay.mjs [fixture] [--date YYYY-MM-DD]` writes `results/<date>.json` and `results/<date>.md`.
- `export.sql`: the read query the fixture was made from.
- `fixtures/<date>.json`: the exported rows (no personal data).
- `results/<date>.md`, `results/<date>.json`: the numbers, the rule's outcome, the caveats.

## Amendments

None yet.

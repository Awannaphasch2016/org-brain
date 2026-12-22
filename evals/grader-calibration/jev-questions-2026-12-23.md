# I2: the SRS grader's judgments as yes-or-no questions for Jev (paper, 23 Dec 2026)

Ivy, KAR-25 line I2. Starts from `first-circuit/grader-verdict-circuit.md` (branch `research/reasoning-to-decision-2026-12`), sections 2 to 4. Owner's ruling: Jev's binary answer (Noul) only, no third verdict; try Jev's Score "against an explicitly defined relative scale".

## 1. What changes from the circuit

- The circuit has 29 judged gates: 11 yes-or-no, 18 choices, plus 3 open readings. All judged gates become Nouls. A choice becomes one Noul per option that changes the verdict. Options that only add a note are dropped.
- Jev answers a Noul with p = the probability of yes. **Code** decides: the threshold and the verdict rule stay in code (circuit section 4), and Jev never sees the verdict.
- G15 (open reading) cannot be a Noul. It stays with a reasoning model as a *proposer*. Jev answers G16's Nouls on each proposal. A proposal Jev does not confirm adds nothing.
- The circuit's "cannot judge" verdict goes, as ruled. See section 3 for where the doubt goes instead.

## 2. The Nouls, gate by gate

The state of each question is one requirement (or one pair, diagram, open item or N/A reason) plus only the source passages it cites, as named JSON fields. Never the whole document: the human test, and Jev's 32k per-question limit. Each question names its subject by path, for example `requirement.statement`.

| Gate | Noul (yes = the bad case unless marked) | criteria.true / criteria.false | Blocks? |
|---|---|---|---|
| G4a Source | Does `requirement.statement` say something that `sources` contradict? | true: a source states a different value, order, actor or permission for the same thing / false: every value it states appears in, or follows from, the sources | yes: fail |
| G4b Source | Does `requirement.statement` add a behaviour or value that no passage in `sources` states? | true: e.g. a limit, role or step no source mentions / false: each behaviour is in a source, even in other words | to G17 |
| G5 Pair | Can one product satisfy both `passage_a` and `passage_b`? (yes = good) | true: both can hold at once / false: obeying one breaks the other | no: fail |
| G6 Exclusion | Does `requirement.statement` let anyone do something that `exclusions` rules out? | true: the requirement enables an excluded action, in any words / false: the requirement is unrelated to every exclusion, or keeps within it | yes: fail |
| G7 Scope | Do `requirements` together deliver what `scope_item` says? (yes = good) | | no: fail |
| G8a Statement | Could two builders both obey `requirement.statement` and give the user visibly different behaviour? | | yes: G17 |
| G8b Statement | Is there an observation that would show `requirement.statement` is not met? (yes = good) | | no: G17 |
| G8c Browser | Could the started product in a browser show `criterion` is met? (only for Hosting or Person) | | note |
| G9a Refusal | Does the document say what the person sees when `refusal` happens? (yes = good) | | no: fail |
| G9b Refusal | Does it say that nothing is saved or changed? (yes = good) | | no: fail |
| G9c Refusal | Does a cited criterion exercise `refusal`? (yes = good) | | no: fail |
| G10a Implied | Does `document` specify `check`? (yes = good) | | — |
| G10b Implied | Does `check` apply to this product? | true: the TOR's scope includes what the check is about / false: it names something the product does not have | with G10a and G10c: missing = applies, not specified, no open item → fail |
| G10c Implied | Is `check` listed as an open item in `register`? | | |
| G11a Diagram | Does `diagram` contradict `requirements`? | | yes: fail |
| G11b Diagram | Does `diagram` show a step, state or message none of `requirements` states? | | yes: G17 |
| G12a Design | Does `requirement.statement` fix a technology, product, library or data store? | true: names e.g. a framework or database / false: states behaviour only | |
| G12b Design | Does a passage in `sources` require that technology? | | a yes, b no: fail |
| G13 Deferral | If `open_item` is decided later, could the product behave differently from what `document` says? | | yes: to a person |
| G14 Reason | Does anything in `sources` contradict `na_reason`? | | yes: fail |
| G16a Proposal | Do `quotes` show the contradiction that `proposal` describes? | | yes: fail |
| G16b Proposal | Do `quotes` show the gap or broken standard that `proposal` describes? | | yes: note |
| G17 Weight | Score, see section 4 | | |

That is 22 Noul types plus one Score. Code joins them (circuit section 4, verdict rule, with G10 = 10b ∧ ¬10a ∧ ¬10c).

## 3. Where the doubt goes, with no third verdict

A Noul near 0.5 means the state does not settle the question (TypeSafe docs, "Probabilities and thresholds"). The owner ruled out a third *verdict*, not a third *reading of p*. My proposal, for Hugo and Zoe to challenge:

1. The verdict is always pass or fail.
2. Code reads each p with two thresholds, 0.7 and 0.3, as the docs suggest. Between them, the question is **unsettled**. That is a property of the answer, not a verdict.
3. An unsettled question is asked once more with richer state (the cited section in full). If still unsettled, it is decided on the side that protects the person at the gate: at a *blocking* gate it counts as the bad answer, and the finding says "unsettled". So the document fails, and the writer and the person see why.
4. Each run records every p and how many questions were unsettled. If good documents fail mostly on unsettled questions, we have learned that the state or the wording is wrong, not the document. That is the calibration question that section 7 of the circuit could not answer for the 1-to-10 scores.

Rejected: one threshold at 0.5. It hides the doubt, and it makes a coin flip decide the verdict.

## 4. G17 as a Score on a relative scale

"8 or 9 means only findings that do not change what would be built or tested" (`srs-verification-rubric.md:21`) is the rubric's only weighing. As a Score, each level is a situation read on its own:

1. Nothing a builder builds or a tester tests would change.
2. A tester would have to choose one value or step that the document leaves open.
3. Two builders would build behaviour the user can see differently.
4. The product would do something the TOR or an approved decision does not allow.

Fail at level 3 or more, by code. The scale is relative, because each level is a larger consequence than the one before, and explicit, because each says what changes. I do not anchor the levels with examples from the calibration set: that would be fitting to the test (the skill's "yellow flags"). Read the level probabilities, not only the position, because a two-peaked answer (levels 1 and 4) pulled to 2.5 would hide the disagreement.

## 5. The small run

- **Items:** the nine SRS items, plus the three repaired ones (`srs-1-twin-v2`, `srs-3-reference-2026-12-23`, `srs-3-twin-2026-12-23`, branch `ivy/calibration-repairs`). Three repeats.
- **Gates first:** G4, G6, G12 and G9. Those are the gates where the three documented twin defects and trap c should show (G6 srs-1, G4 srs-2 and trap c, G12 srs-3). Code gates G1 to G3 run as they are; trap b fails at G1 by code (no sources), so it needs no Jev call.
- **Size and cost (estimate, from the price page):** about 35 requirements per document × about 3,000 tokens of state per request × 12 documents × 3 repeats ≈ 3.5 million input tokens. At Jev 1.16's $0.021 per million tokens (rate to 31 Dec 2026; output free), that is about **$0.07**. Even ten times that stays far inside $5. `ob spend show` reads OpenRouter only, so it cannot check this spend; I report the price-page arithmetic instead.
- **Model:** pin `jev-1.16.0` (long-term support to Dec 2028).
- **Pass rule (fixed before the run):** for each item, the verdict matches the proposed verdict in all three repeats (the `expected` field; a proposal by the platform agents, not a known verdict). For `srs-3-reference` I propose "fail by today's rule", for `srs-3-reference-2026-12-23` "pass".
- **Blocked:** there is no TypeSafe key in Doppler (project karant, all six configs) or in the repository. The run needs a key for `api.typesafe.ai`.
- **Data sent out:** the calibration artifacts only. They are copies with names and Slack ids replaced (calibration README).

## 6. Another mechanism, considered

Code already settles 29 of the 67 judgments (circuit, section 3). The Nouls add the 29 judged ones, each small enough to check against a person's answer. A reasoning-model judge with free text is the alternative. I keep it only at G15, as a proposer, because nothing else can notice an unmarked gap. I see no justification yet to prefer it elsewhere: its 1-to-10 scores are what lost good work on 20 Dec.

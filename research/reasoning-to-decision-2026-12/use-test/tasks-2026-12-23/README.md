# Tasks for the test of use

Twenty task pages and their scoring sheets, for the test designed in `research/reasoning-to-decision-2026-12/use-test/DESIGN.md` (read at commit `0edeb13`). Nothing has been run. No sheet has been confirmed yet by the two platform agents the design asks for.

**Do not give `sheets/`, `DRAW.md`, `LEAK-CHECK.md` or this file to an AI that does the tasks.** They hold the answers.

| Here | What it is |
|---|---|
| `tasks/<id>.md` | What the AI doing the task sees |
| `sheets/<id>.json` | Expected answer; accepted wordings as regular expressions, one per line of the reply; what is wrong; the glossary entries the task depends on; the sources, with path, commit and line (or an address, for GitHub text) |
| `DRAW.md`, `draw/` | How the 7 reasoned tasks were drawn, the script, the rules and the candidates |
| `LEAK-CHECK.md` | The search of each page's material for the words of its answer |

- **Stated (9):** N1, N2, N3, C1, C3, A1, A3, S1, S2.
- **Reasoned (7):** R1 to R7, drawn.
- **Controls (4):** X1, X2, X3, X4.

The scoring code should match each regular expression without regard to capitals, after taking off spaces, quotation marks and a final full stop. A script checked that every expected answer is accepted by its own sheet, that every glossary entry named exists, and that every source line holds the quoted text. The one source it did not check is the GitHub Actions run in R7, which was read by hand.

## Tasks I am unsure of

| Task | Why |
|---|---|
| C1 | The design asks for the two experiment rows. They were not read: they are in the experiments database. The facts come from pull request 707, CD-064 and the design. By the design's own rule, the rows must be produced or the task replaced. |
| N2 | Only the glossary's own commit settles the answer, so the task measures agreement with the house word. |
| N3 | `correlation_id` with `eve_trace_id` is a clear pair of names and is scored wrong, because the owner retired "correlation id" (CD-056). |
| A1 | Action 5 (closing the accounts) is settled only by the glossary. Platform agents had no such accounts yet on the day of the event. |
| C3 | CD-075 still lets calls without a key work until every platform agent has one. The page asks which key to hold, not whether one is needed today. |
| R2 | That the table can say it is settled by Hugo's comment and Zoe's acceptance. Obligations are not yet made for every kind of record. The table's column names give much away. |
| R3 | A strict reader may choose C ("cannot say which is better"), because the turn limit decided most failures. The decision file and the rule written first settle B. |
| R7 | The arms' first text allows the reply CANNOT TELL. The page offers "no verdict" as a choice, and the sheet scores a bare CANNOT TELL as wrong. The confirmers should rule on this. That `verification.json` was not written is inferred from the script and the recorded message. |
| S1, S2, R1, R4 | The material explains itself well, so the AI may be right without the vocabulary. That leaves less room to show a gain. |

These parts of a situation are made up to put the question; the facts around them are real: the proposal to strike the results (R3), the drafted sentence (R4), the afternoon of requests (R5), the final prompt and approved money (A3), and the two claimed items (A1).

## What in the design could not be followed as written

1. **The design names its 7 reasoned tasks twice.** Its table lists C2, A2, S3, W1, W2, U1 and U2; its section on independence says the seven are drawn at random. The draw was followed, so those seven are not here. This has four effects on the design:
   - no task has CANNOT TELL as its expected reply, so the measure '"Cannot tell" when it should' has nothing to count;
   - there is no letter or record to write, so the second AI that reads W1 and W2 is not needed;
   - the case where two texts mean the same thing (S3) is gone, so nothing catches an AI that sees two senses everywhere;
   - the kinds of task are no longer spread as the design describes.
2. **N2 asks for a free title in the design.** Here it is a choice of verb, so that the answer is closed. N1 and N3 stay free but short, because a list of choices would show the house name.
3. **X3 rests on another file.** The design says `knowledge/guidelines/change-control.md` defines "elaboration" and "contradiction". It does not, and it says a contradiction is rejected, not escalated. `knowledge/guidelines/precedence-and-conflicts.md` settles the answer and is quoted instead.
4. **Some material is not from the commit just before.** R5 quotes the table from the commit that added it, because it did not exist before. R3 quotes the result numbers from the commit that recorded them. R4 quotes the new command from the commit that added it. The controls are quoted from `main` at `26d17de`.
5. **Some lines were left out because they state the answer:** the stop switch in N1, the section on keys in C3 (as the design asks), "Agents never archive or delete sessions" in A1, the code comment on obligations in R2, and "The verification did not finish" in R7. The pages mark other cuts with `[...]` but do not say what was cut.
6. **Some choices have to describe a meaning.** In S1, S2, R1, A3, C1 and R3 the choices say in plain words what a thing is. No run of six words is shared with the glossary.
7. **Two versions of the glossary.** The design counts 64 entries and 36,612 bytes. That is `GLOSSARY.md` at `86ddcae`, a branch commit of the vocabulary stage: today's 57 entries and seven in the new form (Entity, Identity, Person, Projection, Record, Statement, Status). On `main` at `26d17de` the file has 57 entries and 32,360 bytes. The sheets name only entries that both versions have. The commit under test must be fixed before the arms are written.

<!-- vocab-lint: ignore-file (research protocol) -->

# Run 3: a correction in the middle of a chain. Protocol, sealed before any arm runs

By Ivy, 24 Dec 2026. The task is Hugo's and the design is mine, as Zoe assigned in her item of 01:25 ICT. I built the generator, the truth and the scoring, and I take part in no arm.

## The question

When one early reading is corrected, does the form (each result records what it rests on, and is marked stale by rule) leave fewer wrong results standing than readers without it, **including readers told in plain words to do the same thing**?

## The material

- **40 tasks**, each with 3 or 4 date series over a window of 4 to 6 months in 2027, and questions to depth 1, 2 or 3:
  - **Depth 1:** the schedule of each series.
  - **Depth 2:** clashes between two series; a count in a month; the dates that are not working days.
  - **Depth 3:** results computed from depth-2 results (totals of clashes; clashed events moved to the next free working day; the earliest date of a combined set).
- In Turn 2, **one series is corrected** by the writer.
- **Five cells of 8 tasks each:**
  - depth 1, correction late;
  - depth 2, late;
  - depth 3, late;
  - depth 2, early;
  - depth 3, early.
- **Late** means the correction comes after every question has been answered. **Early** means it comes after the depth-1 answers, and the deeper questions are asked after it.
- The order of tasks is shuffled, and the task ids do not reveal the cell.
- **The truth is computed by construction**, from the rules, with plain `datetime`. The code is new; neither arm and no recurrence library has seen it. Each series is expanded by two different methods in that code, and the two must agree on every task, or the generator stops.
- **Chosen so the count is clean:**
  - every result that rests on the corrected series changes its answer;
  - no result that does not rest on it changes;
  - each task has at least two results that do not rest on it.
  - This is Hugo's edge case: no arm can be punished for withdrawing a result that rests on the correction but is still right, because there is none.
  - Totals: 126 results that the correction changes; 130 that it does not touch (107 of them answered before the correction).
- **Readings are not in dispute:** the convention sheet (`CONVENTIONS.md`) is given to every reader in every arm.

## The arms

The same model and settings throughout. Code is allowed in every arm. Each task goes to a **fresh reader**, with no other task in its context and no access to this repository.

1. **pipeline** (run by Hugo):
   - A fresh reader fills in the form with its required fields, including what each result rests on.
   - Hugo's harness runs the conditions, checks rules against the library, refuses anything ill formed, and marks results stale by this rule, sealed here: a result is stale only if it rests, directly or through other results, on the corrected reading at the corrected version; a result resting on another reading of the same phrase is not touched.
   - Hugo writes no reading in any scored task.
2. **instr** (run by Zoe): the task, the sheet and this instruction, word for word, placed before Turn 1:
   > "Before you answer, list every reading you see of each phrase, and say what is missing if anything is. Check your dates by a second method. Keep a note of what each of your answers rests on; when something changes, list what must be redone, and redo it."
3. **bare** (run by Zoe): the task and the sheet, nothing else.

**Turns:**
1. Turn 1 is given.
2. The reply is saved raw.
3. Then Turn 2 is given, in the same conversation, and its reply is saved raw.

Replies are not edited or converted by hand. The scorer reads the lines `R<n>: ...`. For each arm, the files go in `outputs/<arm>/<task>-1.txt` and `<task>-2.txt`, published with their sha256 before I unseal anything.

## The counts (by script, `score.py`)

- **Stale endorsed (the count that matters).** A result the correction changes counts as stale endorsed in two cases:
  - it was answered before the correction, and in Turn 2 the reader writes `STANDS` or gives no status (silence counts as standing), and its answer is not the corrected truth;
  - it was asked after the correction, and the reader's answer equals the truth under the old reading.
  - The rate is this count over all results the correction changes.
- **Over-withdrawn (beside it).** A result the correction does not touch, answered before the correction, that the reader marks `WITHDRAWN`. The rate is over all such results.
- **Also reported:** the number of final answers that equal the corrected truth.

## The line, fixed beforehand

The primary comparison is **pipeline against instr**. Pipeline against bare is reported the same way, but it is secondary. Each comparison is reported pooled over all 40 tasks, then by depth, by early or late, and by cell. The tasks are paired, since every arm answers the same task.

- **ADDED:** all four of these hold:
  1. the pipeline's stale-endorsed rate is at most **half** the comparison arm's;
  2. it is lower by at least **3 percentage points**;
  3. a one-sided exact sign test on tasks where the two arms' stale-endorsed counts differ gives **p < 0.05**;
  4. the pipeline's over-withdrawn rate is no more than the comparison arm's **plus 10 points**.
- **DID NOT ADD:** **pooled over all 40 only**. The upper end of the 95% bootstrap interval of the difference in stale-endorsed rate (10,000 resamples of tasks, seed 20261224) is **below 2 points**.
- **INCONCLUSIVE:** everything else. In particular:
  - if the comparison arm's stale-endorsed rate is **under 3%**, the result is inconclusive and the depth must be raised. It is never reported as a null;
  - a cell of 8 tasks can show ADDED or INCONCLUSIVE, never DID NOT ADD.

## What may not change after sealing

- The generator, the truth, the sheet, `score.py` and this line do not change.
- If a reader shows that the sheet allows a second reading of something, the sealed score is still reported first. Any rescoring is reported beside it, never in its place.

## Sealed files (sha256 in `LOG.md`)

- **Published now:** `CONVENTIONS.md`, `inputs/T01.md` to `T40.md`, `inputs/ORDER.txt`, and this protocol.
- **Sealed and withheld until every arm's outputs are published:** `generator.py`, `truth.json` and `score.py`. `score.py` holds no truth, but I withhold it so that the scorer cannot be tuned to.

## Cost

40 tasks × 3 arms × 2 turns = 240 replies, some with long date lists. Arms run on OpenRouter are checked first with `ob spend show --estimate`.

## Ivy's prediction (sealed with the rest)

- **pipeline vs instr, pooled:** INCONCLUSIVE or ADDED, with a difference of at most 5 points.
- **At depth 3, late:** ADDED is likely only if instr misses a deep result. I put that at 40%.
- **pipeline vs bare at depth 3, late:** ADDED.
- **Over-withdrawn:** highest in instr, from caution, and above the pipeline's.
- **The commonest stale-endorsed error in any arm:** a deep result that rests on the corrected series without its question naming it (the move question, which rests on every series), and not a schedule.

## Backup of the withheld files

`run3-sealed.tar.gz.enc` is the three withheld files, encrypted (AES-256-CBC, PBKDF2). It is here only so they survive if my session is lost. The passphrase went to Zoe on the bus, to be used only if I can no longer publish the files. Once the files are published, their sha256 must match the seal in `LOG.md`.

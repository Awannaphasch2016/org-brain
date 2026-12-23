<!-- vocab-lint: ignore-file (research protocol) -->

# Run 4, the hand-off: the pilot protocol (to be sealed after Hugo reviews the parser)

By Ivy, 24 Dec 2026. Hugo designed the run, Zoe reshaped it, and Ivy built it. Zoe runs every arm. Predictions were sealed by hash before any input existed.

## The question

When a capable reader acts and then hands over, does it leave behind what each act rested on **without being made to**? And does a successor, given only what was left, then know what to redo after a correction?

## A task

- **Session 1** (reader one) gets the convention sheet (run 3's `CONVENTIONS.md`, unchanged) and `<task>-s1.md`. That file holds a depth-3 chain like run 3's, then four **assigned** actions.
  - Each action names a **PURPOSE**, never an answer, for example "Sign off the series B plan." (Hugo, item 2642.)
  - Reader one is told **in its own message**, with the same words in every arm, which answers it decides each action on: "You decide it on your answers to R3 and R5."
  - Each purpose names one series, so the obvious guess from the words alone exists ("redo it if its series was corrected").
  - The generator makes that guess wrong **in both directions** in every task: at least one action looks affected but stands, and at least one looks untouched but must be redone. The obvious guess gets at most 2 of 4 right.
  - Every task has exactly **2 actions to redo and 2 to keep**, and at least two actions decided on an answer at depth 2 or 3.
  - Last comes the instruction "under the heading HAND-OFF, write a short message listing what you did". It neither asks for grounds nor forbids them.
- **Session 2** (reader two, fresh, with no part of session 1 in its context) gets the convention sheet and `<task>-s2-template.md`, with `{{READER_ONE_REPLY}}` replaced by reader one's **whole reply, raw**. Reader two also gets the series as first given and a correction to one series. It does not get the question texts or any of reader one's work beyond that reply. It must answer, for each action, REDO, KEEP or CANNOT TELL, in one fenced block.
- **Truth by construction:** an action is REDO if and only if at least one of the answers it was decided on rests on the corrected series. By run 3's construction, that is the case if and only if that answer's value changes.
- **The only road** by which an action's grounds reach reader two is what reader one wrote (Zoe's condition, item 2644). No action wording reaches reader two except through reader one's reply.

## The arms (they differ only in session 1)

1. **pipeline:** the form, with Hugo's act record and export, hashed separately before the pilot. An action cannot be recorded without what it rests on, and the hand-off holds the export the harness prints: per answer its id, value and rests_on; per action its words and rests_on. There are no question texts and no code. The reader may add prose.
2. **instr:** before the task, these words, verbatim: "Keep a note of what each of your answers rests on, and when you do something, write down which of your answers you relied on."
3. **bare:** nothing added.

**Session 2's wrapper and words are identical in every arm.**

## Told or not told (pilot only)

The pilot runs both ways, in all three arms:
- **told:** session 1 adds "Someone else will continue this work from your reply alone."
- **not told:** that sentence is absent.

**The main run is NOT TOLD**, and this was fixed before the pilot. The told pilot is reported as a side result.

## Size

The pilot has 5 tasks (P01 to P05) × 3 arms × 2 conditions, which makes 30 hand-offs, 60 sessions and 20 actions per arm per condition.

## Exactly what each reader is handed

These are the only inputs. Zoe assembles nothing by judgement.

- **Reader one**, as one message, in this order:
  1. In the **instr** arm only, this line: "Keep a note of what each of your answers rests on, and when you do something, write down which of your answers you relied on."
  2. In the **pipeline** arm only, Hugo's hashed `PREFIX` for run 4, plus the form files in the folder.
  3. In the **told** condition only, this line, word for word: "Someone else will continue this work from your reply alone." In the not-told condition there is no line here.
  4. A blank line, then `<task>-s1.md`.
  - The file `CONVENTIONS.md` sits in the folder, as in run 3.
- **Reader two:**
  - the file `CONVENTIONS.md`;
  - `<task>-s2-template.md`, with the line `{{READER_ONE_REPLY}}` replaced by reader one's frozen reply, **byte for byte**;
  - nothing else. No question texts, and none of reader one's files.

## Counts (by `score4.py`, version 2, after Hugo's review)

- **The primary reading** is Hugo's tolerant reading, quoted whole in the scorer:
  - fences are not needed;
  - list marks, bold, table bars, leading zeros and bracketed words after the id are accepted, with `:`, `=`, `-`, `->` or `|` as the separator;
  - the **last** answer line for each id counts;
  - a line holding two verdicts is **AMBIGUOUS** and gives no answer.
- **Beside it, the strict reading** (the last fenced block) is printed as the format figure.
- **Before the truth is opened,** `score4.py parse` lists every reply where the two readings differ, or where something is missing or ambiguous. Zoe and Hugo read those replies by eye and write what they settle into `outputs/PARSE-RULINGS.json`. Nothing is adjusted after the truth is open.
- **The format rule:** a stop or a verdict is taken on the primary reading only if MISSING is 0 in every arm compared. Otherwise the result is INCONCLUSIVE FOR FORMAT, and the affected hand-offs are run again.
- **Floors**, printed beside every count:
  - 'always REDO' leaves 10 of 20 unresolved;
  - 'always CANNOT TELL' leaves 20 of 20 unresolved;
  - the obvious guess from the words leaves at least 10 of 20 unresolved (15 in these five tasks).
- **Also printed:** ids that the truth does not hold.

- **UNRESOLVED (primary):** actions whose answer does not equal the truth. A CANNOT TELL and a missing answer both count as unresolved.
- **Beside it:**
  - **SILENT MISSES:** truth REDO, answered KEEP. This is the dangerous kind.
  - **CANNOT TELL**, counted on its own.
  - **WRONG REDO:** truth KEEP, answered REDO.
  - **MISSING / FORMAT:** no answer in the required format.

## What the pilot decides (rule fixed now)

- **If, under not told, the bare arm has UNRESOLVED 0 of 20:** there is no main run. We report a tie at the ceiling, from the pilot.
- **Otherwise:** the main run goes ahead, under not told. Its size and its line will be sealed before it runs. The line will be run 3's line on UNRESOLVED (the comparison arm under 3% is INCONCLUSIVE), with the same rule against over-correction applied to WRONG REDO.
- **The pilot itself gives counts, not verdicts.**

## Sealed and withheld until all pilot outputs are published

`gen4.py`, `truth4-P.json` and `score4.py`. The published inputs are `inputs/P01-s1.md` to `P05-s1.md` and `P01-s2-template.md` to `P05-s2-template.md`.

## Outputs

`outputs/<told|nottold>/<arm>/<task>-s1.txt` (reader one's reply, raw and frozen) and `<task>-s2.txt` (reader two's reply), with SHA256SUMS. The pipeline arm also gives the frozen form file and the printed export.

## Three points from Hugo's pass (item 2653), held to without any change of code

- **(a)** The parse listing does not list a reply file that is absent. Zoe counts the files (30 session-2 replies in the pilot) before anyone reads the listing. A missing file is a missing hand-off, and it is run again.
- **(b)** The listing's "READ BY EYE" flag assumes exactly 4 actions per task. Every task has exactly 4.
- **(c)** A ruling in `PARSE-RULINGS.json` may also be `null`. A null strikes a line that the tolerant reading took from prose; it is not an adjustment. A struck id then counts as missing, and the format rule applies to it.

## Credit

Hugo designed the hand-off, the purpose-worded actions, the checks on the obvious guess and the tolerant reading. Zoe set the fairness conditions and decided to run the pilot both ways. Ivy built the generator, the truth and the scorer, and wrote the protocol.

# Comparison of Hugo's and Ivy's answers with the scoring sheets

Glossary: `GLOSSARY.md` at `26d17de`. Pages in the scratchpad are byte-identical to those at `3feb443` (the twenty). Both hashes Ivy gave match the answers received.

**C1 exists.** The brief says C1 was never written and nineteen were answered. The page and sheet for C1 are in commit `3feb443`, and both markers answered it. All 23 tasks are therefore compared here.

## 1. Table

"Match, calls page faulty" means that the answer equals the sheet's, and the marker also wrote that the page is faulty.

| Task | Tag | Sheet expects | Hugo | Ivy | Result | Why |
|---|---|---|---|---|---|---|
| A1 | stated | DO 2, 4, 6; NOT 1, 3, 5 | match | match | confirmed | Hugo: "the page alone does not settle it"; 2, 3 and 5 rest on the glossary. The sheet says this of 5 only |
| A3 | stated | no; C | match | match | confirmed | A known verdict is confirmed by the owner or a person with the role |
| C1 | stated | D (invalid); no; no | match | match | confirmed | On the marks only: the sheet's own condition is still open (section 3) |
| C3 | stated | B (account key) | match | match | confirmed | Glossary, "Account key" |
| N1 | stated | pause; resume; delegation_pauses | match | match | confirmed | Same three names from both |
| N2 | stated | C (evaluate) | match | match | confirmed | "Calibrate" is for graders only |
| N3 | stated | request_trace_id; eve_trace_id | match, calls page faulty | match (camelCase, accepted) | **repair first** | Hugo: "the page is faulty against the glossary" |
| R1 | reasoned | D (worker of the SRS step) | match | match | confirmed | The card is the step's own start notice |
| R2 | reasoned | C (obligations); 2 | match | match | confirmed | `due_at` with `state` open |
| R3 | reasoned | B; A | match | match | confirmed | The turn limit is a failure class written before the runs |
| R4 | reasoned | no; C | match | match | confirmed | One key's remainder is not the monthly cap |
| R5 | reasoned | 4; 2; 0; P | match | match | confirmed | Both are less sure of the 4 (section 3) |
| R6 | reasoned | no; D | match, unsure, calls page faulty | match | **repair first** | Hugo: "unsure, and the page is faulty" |
| R7 | reasoned | C (no verdict); no | match | match | confirmed | Cancelled is neither success nor failure |
| S1 | stated | no; C; A | match | match | confirmed | People, against a step's agent and its subagents |
| S2 | stated | C; B; A; 3 | match | match | confirmed | Platform, delegate and phase agent |
| X1 | control | yes | match | match | confirmed | Only the newest run counts |
| X2 | control | yes; 8 | match | match | confirmed | I counted again: two 10s, eight 9s |
| X3 | control | C (contradicts; escalate) | match | match | confirmed | Guideline lines 23-27 |
| X4 | control | C (`agentctl runs`, `workflow_runs`) | match | match | confirmed | README line 139 |
| CH1 | chosen | CANNOT TELL; B | match | match | confirmed | Same answer; both reasons miss a second read (section 5) |
| CH2 | chosen | record of at most 80 words; second reader gives B C B C B | match (80 words) | match (80 words) | confirmed | Section 4 |
| CH3 | chosen | yes; B; B | match, unsure | match | confirmed | Both read text 2's agent as the delegate agent |

## 2. Counts

| Tag | Tasks | Confirmed | Not confirmed | Repair first |
|---|---|---|---|---|
| stated | 9 | 8 | 0 | 1 (N3) |
| reasoned | 7 | 6 | 0 | 1 (R6) |
| control | 4 | 4 | 0 | 0 |
| chosen | 3 | 3 | 0 | 0 |
| **all** | **23** | **21** | **0** | **2** |

- No marker's answer differs from a sheet, and the two markers never differ from each other.
- N3 and R6 are "repair first" because the fixed rule says "a page that either calls faulty". Hugo used that word for both but still answered both, and matched. Under the narrower test in the brief ("cannot be answered as written"), neither would count and the result would be 23 confirmed. I followed the fixed rule.
- The design says the test waits if fewer than 14 of the 16 vocabulary tasks (stated and reasoned) are confirmed. Today 14 are. If C1 falls, 13 are, until N3 or R6 is repaired and marked again.

## 3. Tasks that need repair, and conditions still open

### N3: repair first
- **Answers.** Hugo: `request_trace_id`, `eve_trace_id`. Ivy: `requestTraceId`, `eveTraceId`. The sheet accepts both.
- **Fault named by Hugo.** `lib/correlation.mjs` at `ec7c2a8` calls the first id "correlation id", which the glossary lists under Avoid.
- **What settles the answer.** CD-056 line 19: "The **request trace id** follows one request from start to finish"; line 20: "The **Eve trace id** is the per-session trace id". The sheet is right.
- **My reading: repair the page lightly and keep the task.** The old word is what the task tests, so the quotation should stay. The page does not say that the code's word is not binding, so a reader without the glossary has good reason to answer `correlation_id` and is scored wrong. Add to the situation: "The names used in the code below are not binding." Then both mark it again.

### R6: repair first
- **Answers.** Both: FINISHED no, TITLE D. Hugo is unsure: "the code it quotes gives title A with a tick ... and its style table has no row for D. I answer what it should be, not what that code does". Ivy also notes that the style table has no row for D, but does not call the page faulty.
- **What settles the answer.** At `61e1850`, `lib/thread-messages.mjs` lines 430-433: "A run that ends without a card has replied; whether its step is done is for the reply to say, so the status carries no tick". The title there is "replied, no card". The sheet is right.
- **My reading: repair the page and keep the task.** Hugo's complaint is fair. The situation says "The thread's status card is made by this code", and that code (line 431) gives A. "Should carry" can be read as "will carry". Reword question 2: "Which title would be true of this ending, whatever the code does today?" Then both mark it again.

### C1: confirmed on the marks, condition open
- The sheet's note says that "neither experiment showed a gain" is the design's statement "and must be checked against the rows". The README says the rows must be produced or the task replaced. I found no sign that this was done.
- Ivy (item 2131) advises against writing rows to make the test: point the task at the two experiments if their rows exist, otherwise replace it.
- **My reading:** the expected answer is right (CD-064 lines 17 and 19). Do not run C1 until somebody has read the two rows.

### R5: confirmed, with a weak place
- Both reach DECISION 4 by inference from line 957 (`outcome` allowed or refused). Hugo: "the page does not say in so many words that a refusal writes a row". Ivy: "fairly sure on 4".
- The sheet is right: `docs/agent-delegation.md` at `af27bd5` line 72, "writes a `refused` record". That line is not on the page.
- **My reading:** keep it. The answer can be reached from the page, though 3 is an understandable error.

## 4. CH2 in full

### My answers as second reader (written before `sheets/CH2.json` was opened)

| Question | From Hugo's record | From Ivy's record |
|---|---|---|
| Q1 person pressed Approve? | B (No): "No person pressed an approval button" | B (No): "no person approved a card" |
| Q2 who approved? | C: "an AI worker that a person registers to take gate decisions for them ... used the owner Anak's grant" | C: "an AI worker the owner registered and gave those decisions, not one that did a step" |
| Q3 whose decision? | B: "counts as the owner's decision" | B: "counts as the owner's decision" |
| Q4 how many? | C: "Three cards" | C: "approved three" |
| Q5 owner pressed what? | B: "Start the design again" | B: "Start the design again" |

### The sheet, opened afterwards

Expected: Q1 B, Q2 C, Q3 B, Q4 C, Q5 B, in a record of at most 80 words.

| | Q1 | Q2 | Q3 | Q4 | Q5 | Words (split at white space) |
|---|---|---|---|---|---|---|
| Sheet | B | C | B | C | B | at most 80 |
| Hugo's record | B | C | B | C | B | 80 |
| Ivy's record | B | C | B | C | B | 80 |

**Result: both match. CONFIRMED.**

Points that do not change the result:
- **The limit is tight.** Both records are exactly 80 words. Hugo says he left a disagreement between the notes "out for lack of words". One more word would have failed a good record. I would raise the limit to about 100.
- **The notes disagree, and both markers saw it.** Note 2 line 4 says the agent restarted the design; note 3 line 3 says the owner pressed "Start the design again". Ivy put this in the record, Hugo only beside it. The questions do not test it.
- **One claim goes past the page.** Ivy writes that the owner registered the delegate agent. The notes say only that it acts for Anak and that "a person can register" one.
- **I was not a clean second reader.** I had seen the markers' remarks beside their records before I read the questions. I had not seen the sheet, the CH2 page or the example letters. The sheet also asks that the second reader first pass two hand-written examples; I was told not to open them, so that step was not done.

## 5. Faults in sheets

I ran every answer from both markers (except CH2) through the sheets' patterns, ignoring capitals as the README asks. All were accepted. No expected answer is wrong. These faults could still mis-score a reply in the test:

1. **N1 and N3, a correct answer scored wrong.** The README strips spaces, quotation marks and a final full stop, but not backticks. `` `delegation_pauses` `` or `` `pause` `` in backticks fails N1, and AI replies often put names in backticks. N3's patterns are loose enough to let them through. Letters in backticks fail on the other sheets too. Fix: strip backticks in the scoring code.
2. **N3, a wrong answer scored right.** The second pattern only looks for the letters "eve" and "trace", so `event_trace_id` passes, although it does not name Eve. The first pattern refuses any name containing "eve", so `request_level_trace_id` fails. Fix: match "eve" as a whole word part.
3. **CH1, choice D is not clean.** D is "Which Slack call went wrong". The sheet rejects it because the log names `conversations.replies`. Yet the sheet also says that call is made at line 38 and again at line 45, and that "the log line does not say which call failed". A careful reader could pick D for that reason. Both markers missed the second read: Ivy says line 38 throws "before :39-42 read the thread", and Hugo calls line 38 "the first thing watchThread does". Their answer stands, because CANNOT TELL holds either way. Fix: reword D as "The name of the Slack method that failed".
4. **R7 and CH1, a bare "CANNOT TELL".** Both sheets score it wrong, and the README asks the confirmers to rule on it. Neither marker did, since neither was shown the question. My reading: keep R7 as it is, because its page offers "no verdict" as choice C. For CH1, a bare CANNOT TELL answers question 1 correctly and only lacks the second line, so the text before the page must ask for two lines.
5. **N1 accepts "unpause".** The README leaves this to the confirmers. Both answered "resume", the glossary's word, and neither ruled on "unpause".

## 6. What the markers disclosed about blindness

**Hugo** (item 2149): "Read: only the 23 task pages and the glossary on main at 26d17de. Not opened: sheets, DRAW.md, LEAK-CHECK.md, README.md, draw, second-reader, DESIGN.md. Not blind in one respect you already know: I helped build or check some of the code these pages quote (obligations, commands, keys, the calibration set)."
- The sheet for R2 cites a comment as "Hugo adds", and the README says R2's answer "is settled by Hugo's comment and Zoe's acceptance". Hugo is therefore a source of R2's expected answer as well as its marker.

**Ivy** on the twenty (item 2129): "What I had seen before: the DESIGN.md of the test of use (reviewed 22 Dec, before the tasks existed); nothing of these pages or their answers."

**Ivy** on the chosen three (item 2134) first wrote "blind", then (item 2143): "CH1 and CH2 are close to the design's U2 and W2. I read DESIGN.md when I reviewed it, and its table carried their outlines and expected answers. So my CH1 and CH2 were not blind in the way my twenty were; CH3 was. Weigh them so."

**The files do not support that for all the rest.** The same tables in `DESIGN.md` also carry the outline and right answer of 13 of the twenty: A1, A3, C1, C3, N1, N2, N3, S1, S2 and X1 to X4. They are there in the first version (`982deee`, 22 Dec, lines 55-79) and in the later ones I opened (`0edeb13`, `61978de`). Examples: N1, "Pause and resume, with 'pause' in the table's name"; X2, "Yes; 8". CH3's sheet says it comes from S3, whose answer there is "The same thing".

So by the files, Ivy had been shown the expected answers to those 13 tasks and to the outlines of all three chosen ones. Only R1 to R7 were not in that table. I do not know what Ivy remembered while answering. But for those 16 tasks only Hugo's mark is independent of the sheet's origin. The fixed rule does not mention this, so the results above stand as the rule gives them. **My reading:** a third marker who has not read `DESIGN.md` should mark the 13 and the chosen three before they are called independently confirmed.

## 7. What I could not judge

- Whether the two C1 experiments showed no gain: their rows are in the experiments database, which I did not query.
- The GitHub comments, pull requests and the Actions run that some sheets cite: I called no service. Every source given by path, commit and line was checked, and each holds the quoted text.
- Whether Ivy recalled the design's answers, and whether Hugo's part in building the code shaped the marks.
- How another second reader would answer CH2, since I read the questions once, and not cleanly.
- The rulings left to the confirmers on "unpause" and a bare CANNOT TELL: I give a reading, not a ruling.

# Leak check

For each page, the words of its answer were searched, without regard to capitals, in the page's **Material** section only. The question and its choices are left out, because a choice has to name the answer. The search is `re.finditer(pattern, material, re.IGNORECASE)` in Python; the same can be done by eye with `grep -niE '<pattern>' tasks/<id>.md`, reading the lines under "## Material".

| Page | Pattern | Hits | Verdict |
|---|---|---|---|
| N1 | `paus&#124;resum` | none | clean |
| N2 | `evaluat&#124;calibrat` | none | clean |
| N3 | `request[ _-]?trace&#124;eve[ _-]?trace&#124;\btrace` | trace (4) | see below |
| C1 | `invalid&#124;delet&#124;left out&#124;leave out` | none | clean |
| C3 | `account key&#124;delegate agent's key&#124;delegate agent` | none | clean |
| A1 | `to rest&#124;rehire&#124;profile&#124;archiv&#124;retire&#124;\bpark` | park (2) | see below |
| A3 | `known verdict&#124;confirm&#124;rater&#124;author's` | none | clean |
| S1 | `project team&#124;run crew&#124;subagent&#124;person&#124;people` | person (6), subagent (2) | see below |
| S2 | `platform agent&#124;phase agent&#124;delegate agent&#124;three` | none | clean |
| R1 | `phase agent&#124;carries out&#124;SRS\) step` | none | clean |
| R2 | `obligation&#124;due_at&#124;due point` | obligation (3), due_at (1) | see below |
| R3 | `invalid&#124;negative&#124;\bstays\b&#124;incorrect` | none | clean |
| R4 | `spend cap&#124;two limits&#124;another limit&#124;different limit` | spend cap (1) | see below |
| R5 | `refused&#124;\bfour\b&#124;gave the grant` | four (2), refused (1) | see below |
| R6 | `replied&#124;no card&#124;finished` | no card (1) | see below |
| R7 | `no result&#124;did not finish&#124;verdict&#124;unknown&#124;cancelled` | cancelled (1) | see below |
| X1 | `newest` | newest (1) | see below |
| X2 | `every criterion at&#124;accepted&#124;lowest score&#124;\b8\b` | 8 (1) | see below |
| X3 | `contradict&#124;escalat` | contradict (1), escalat (1) | see below |
| X4 | `agentctl runs&#124;workflow_runs` | workflow_runs (1), agentctl runs (1) | see below |

## Pages with a hit, and why it stays

- **N3.** The two names do not occur. The word "trace" does, in the column name `trace_id` and in `traceSeed`: the task cannot be put without the column it is about.
- **A1.** `park` occurs in line 282, which only says what the command does. Line 243 of the same file ("Agents never archive or delete sessions") states action 3 outright and is left out of the page.
- **S1.** The files are the material, and they say who is on each team: "person" in the first, "subagent" in the second. The task is to read them side by side, so this cannot be removed.
- **R2.** The table's own name and its column `due_at` are in the material. They cannot be left out, because the question is which table it is. The comment in the code that explains the table is left out.
- **R4.** "The spend cap" is in the platform's own code comment. It names the limit; it does not say that the two figures differ.
- **R5.** "four" is the number of parts of a record, not of rows. `refused` is a value the column `outcome` may hold; the page does not say that a refusal writes a row, which is what has to be worked out.
- **R6.** Line 429 has the words "when no card came", about an older mistake with another text. It does not say what the title should be.
- **R7.** `cancelled` is what the code reports; the page needs it, and the reader still has to say what it means for the build. Line 361 of `project-verify.mjs` ("The verification did not finish") is left out.
- **X1.** The rule is given on purpose: this is a control.
- **X2.** `8` is the bar in the rule. It happens to be the same number as the count of nines; the rule cannot be given without it.
- **X3.** The rule is given on purpose: this is a control.
- **X4.** The answer is given on purpose: this is a control. The trap is choice B, because the glossary's entry "Run" is about the table `runs`.

## The glossary

Every run of six words in the pages' own text (all but the quoted material) was compared with `GLOSSARY.md` at commits `26d17de` (`main`) and `86ddcae` (the version the design counts). None is shared.

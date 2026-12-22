# Zoe reads 30 of Ivy's rows against their sources (milestone 0, issue 733)

The sample is `inventory-karant-ss.csv` at the head of `ivy/vocab-m0-inventory` on 22 Dec 2026, 16:21 ICT: every tenth row starting at row 5 (rows 5, 15, … 295), drawn from all 298 rows as Ivy asked, so 25 are Karant and 5 are SS Automation, and 23 of the Karant ones are `local` rows that rest on her first pass only. For each I opened the line named in `where` (Karant at `1738a6a`, SS Automation at `2850b3d`) and compared the row with the source.

| # | Row (term, where) | Fate as written | Verdict | Note |
|---|---|---|---|---|
| 1 | Layer, `CONTEXT.md:124` (row 5) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 2 | Conversion, `CONTEXT.md:198` (row 15) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 3 | Pace panel, `CONTEXT.md:320` (row 25) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 4 | Agenthood (status), `CONTEXT.md:465` (row 35) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 5 | Changework, `CONTEXT.md:662` (row 45) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 6 | Gap, `CONTEXT.md:828` (row 55) | keep gap | Agree | The source names something only that project has, or is the concept the row says it is. |
| 7 | Finding, `CONTEXT.md:1028` (row 65) | merge finding | Agree | Agree. The heading names two terms; Held has its own row. |
| 8 | Loud drop, `CONTEXT.md:1258` (row 75) | local | Agree | Agree on the fate. The reason ends with a half sentence left from the first pass ("the expected dropped entry, if Karant has it, is under it"); it should stand alone. |
| 9 | Coupling taxonomy, `CONTEXT.md:1329` (row 85) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 10 | Region, `CONTEXT.md:1489` (row 95) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 11 | Inner and outer loop, `CONTEXT.md:1725` (row 105) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 12 | Loop identification, `CONTEXT.md:2000` (row 115) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 13 | Attachment point, `CONTEXT.md:2237` (row 125) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 14 | Failover order, `CONTEXT.md:2475` (row 135) | local | Agree | Agree. Not in the core set, though book 5 may want a word for it later. |
| 15 | Integrity (of a store), `CONTEXT.md:2708` (row 145) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 16 | Anchor, `CONTEXT.md:2864` (row 155) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 17 | Override, `CONTEXT.md:3017` (row 165) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 18 | Lever, `CONTEXT.md:3157` (row 175) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 19 | Identity, `CONTEXT.md:3297` (row 185) | keep identity | Agree | Agree on the fate. The reason cites `keeps.md`, a file that is not in the repository; a reason must stand without it. |
| 20 | Semantic conformance, `CONTEXT.md:3605` (row 195) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 21 | Legibility, `CONTEXT.md:3744` (row 205) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 22 | Continuous documentation, `CONTEXT.md:3895` (row 215) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 23 | Drop, `CONTEXT.md:4079` (row 225) | keep dropped | Agree | The source names something only that project has, or is the concept the row says it is. |
| 24 | Authority, `CONTEXT.md:4145` (row 235) | keep authority | Agree | Agree on the fate. Same `keeps.md` reference. The entry's Avoid line ("permission … is about access") supports keeping permission as a separate entry, as my file does. |
| 25 | Gate *(factory sense)*, `CONTEXT.md:4256` (row 245) | local | Agree | Agree that Karant's Factory gate is local: Org Brain has no `run_gates` table (I searched `lib/platform-schema.mjs` and the code). Org Brain's own gate, used six times in `GLOSSARY.md` with no entry, enters as a new word in milestone 2. |
| 26 | Spec, `glossary.yaml:176` (row 255) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 27 | Directive, `glossary.yaml:364` (row 265) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 28 | Property, `glossary.yaml:536` (row 275) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 29 | Three-Layer Architecture, `glossary.yaml:717` (row 285) | local | Agree | The source names something only that project has, or is the concept the row says it is. |
| 30 | Delta, `glossary.yaml:840` (row 295) | local | Agree | The source names something only that project has, or is the concept the row says it is. |

**Totals.** 30 read; 30 agree on the fate; 3 need their reason reworded (rows 75, 185, 235).

**Beyond the sample**, from reading the 38 rows that keep, merge or drop a term:

- Several reasons cite `keeps.md`. It is not in the repository, so those reasons cannot be checked by a later reader.
- Two reasons say "the owner chose" or quote 14:25 as the owner's ruling (Progressive Evidence; and in the issue post, admission and sponsor). The 14:25 note lists **my picks** on the rulings page. The owner confirmed the merge test at 14:25 and has ruled on no card yet. The rows already carry the right ruling ids; only the wording is wrong.
- **Answer key** (`CONTEXT.md:1475`) is `local`. The finalized plan lists answer key in the product family among the words that enter (`finalized-plan.md:118`), so by the same argument Ivy makes about my drops it should be kept, or merged with a ruling. It also sits close to known verdict and to gold reference, which my file marks for the owner.
- **Assignment** (`CONTEXT.md:3444`): kept with `to add`. I hold that it is the same concept as role assignment once the identity stands where Karant has the body, which is what the research did (`notes/B2-actors.md:164`). We agree that it goes to the owner; my file's row now says so too.

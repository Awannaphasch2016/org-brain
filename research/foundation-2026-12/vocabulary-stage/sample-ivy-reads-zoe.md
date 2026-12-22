# Ivy reads 30 of Zoe's rows against their sources (milestone 0, issue 733)

The sample is `inventory-orgbrain-research.csv` at commit `cd2a49d`: every sixth row starting at row 3 (rows 3, 9, 15, … 177), so I did not choose which rows. For each one I opened the line named in `where` and compared the row with what the source says. "Agree" means the fate, entry and reason hold on the source. Disagreements give the source's words.

| # | Row (term, where) | Fate as written | Verdict | What I found in the source |
|---|---|---|---|---|
| 1 | Agent profile, `GLOSSARY.md:23` | keep, book 5 | **Disagree on the reason** | The source keeps "its lessons and its track record" in the profile. The reason says "the computed track record is not part of the entry". That narrows an existing entry, so it needs a ruling (`to add`), or the reason should keep the source's meaning. |
| 2 | Account key, `GLOSSARY.md:53` | keep, is a credential | Agree | "A secret a person mints … acts with its person's own permissions and no more". |
| 3 | Command, `GLOSSARY.md:83` | keep, book 3 | Agree | "One named change to Org Brain's data that a platform agent … may ask for". |
| 4 | Calibrate, `GLOSSARY.md:113` | keep, book 8, ruling fit | Agree | The owner's definition of 20 Dec, word for word. |
| 5 | Evaluate, `GLOSSARY.md:143` | keep, book 8, ruling fit | Agree | The owner's definition of 20 Dec. |
| 6 | Run, `GLOSSARY.md:177` | keep, book 4, ruling new | Agree as a proposal | The source says "by the platform"; the widening to any identity rightly waits for a ruling. |
| 7 | Model price, `GLOSSARY.md:207` | keep, book 5 | Agree | "What one model costs per million tokens … through one vendor". |
| 8 | Sitemap, `GLOSSARY.md:243` | keep, book 7 | Agree | "A map of the pages a person moves through". |
| 9 | Knowledge record, `GLOSSARY.md:275` | keep, book 3, to add | Agree | "One entry of the organizational brain (`knowledge/`)". |
| 10 | Live, `GLOSSARY.md:307` | keep, book 7 | Agree | "The work topic for Org Brain UI running on a customer's real Org Brain data". |
| 11 | GOAL, `B1-work.md:61` | merge into goal | Agree | Same concept, with a date and criteria. |
| 12 | FRONTIER, `B1-work.md:126` | drop | **Disagree** | The core set lists frontier among its projections (`STAGE-B-merge.md` section 3), and the owner ruled at 13:55 that "the whole core set (about 80 concepts) enters the glossary now". "Nothing in Org Brain names it" is the old "nothing ahead of need" rule that ruling changed. Karant defines it (`CONTEXT.md:137`), so my file keeps it there and this row should merge into it. |
| 13 | HAND-BACK, `B1-work.md:200` | merge into handback | Agree | My file keeps handback at Karant `CONTEXT.md:800`. |
| 14 | BUFFER, `B1-work.md:251` | drop | Agree | Buffer is not in the core set. (The same heading holds ESTIMATE and SLACK: see the note below.) |
| 15 | IDENTITY, `B2-actors.md:39` | merge into identity | Agree | My file keeps identity at Karant `CONTEXT.md:3297`. |
| 16 | CHARTER, `B2-actors.md:114` | merge into charter, ruling charter | Agree | The research's "founding record that brings a standing thing into being" is the generalised charter; Karant's is a skill's rules document, so the ruling is needed. |
| 17 | SEAT, `B2-actors.md:189` | drop | Agree | The research adopted none of seat, station, lane or stream. My file keeps Karant's as local. |
| 18 | ADMISSION, `B2-actors.md:220` | drop, ruling fit | Agree | Zoe's proposal on the rulings page (card fit), recorded at 14:25; the owner has not ruled on it, and the row rightly carries the ruling id. |
| 19 | AUTHORITY, `B2-actors.md:293` | merge into authority | Agree | My file keeps authority at Karant `CONTEXT.md:4145`. |
| 20 | ACCOUNTABILITY, `B2-actors.md:368` | merge into sponsor | Agree | Zoe's proposal on the rulings page (card sponsor); the owner has not ruled on it, and the row rightly carries the ruling id. |
| 21 | PHASE COUPLING, `B3-signals.md:49` | drop | Agree | A property of how a watch looks; not in the core set. |
| 22 | EVENT KIND, `B3-signals.md:129` | merge into event | Agree | "One entry in the closed, budgeted vocabulary": a property of an event. |
| 23 | MESSAGE, `B3-signals.md:207` | keep, book 6 | **Agree on the entry, disagree with the rule it breaks** | `INVENTORY.md` puts the keep row in the first source in the order "Org Brain, Karant, SS Automation, Research, New". SS Automation defines Message (`glossary.yaml:761`), so by that rule the keep row would be SS Automation's. But SS Automation's definition is about its tuple slots and is the worse one to adopt. I merged SS Automation's row into this one. The order rule should say that the keep row is the definition adopted, and that the order only breaks ties. |
| 24 | STATE, `B3-signals.md:285` | keep status, book 1 | Agree | Org Brain's glossary has no Status entry, so the research row is the first source. |
| 25 | PENDING, `B3-signals.md:350` | drop | Agree | A value. Unknown is kept because Org Brain has an entry for it (`GLOSSARY.md:231`). |
| 26 | HYPOTHESIS, `B4-knowledge.md:61` | merge into hypothesis | Agree | Same concept as Org Brain's entry. |
| 27 | EVIDENCE, `B4-knowledge.md:139` | merge into evidence | Agree | Same concept, narrowed under the ruling. |
| 28 | COMPILED ENTRY, `B4-knowledge.md:218` | drop | **Disagree** | In the core set ("compiled entry with revisions and per-sentence sources"). "Part of a knowledge design that is not built" is the old rule; the 13:55 ruling brings the core set in now. Either keep it, or get the owner to take it out of the core set. |
| 29 | KNOWLEDGE CUSTODIAN, `B4-knowledge.md:298` | drop | Agree | Not in the core set. |
| 30 | acceptance, `STAGE-B-merge.md:44` | keep, book 4, ruling end | Agree | Named in the core set, with no entry of its own anywhere. |

**Totals.** 25 agree; 3 disagree on the fate or reason (1, 12, 28); 1 agrees on the entry but shows a fault in the order rule (23). One more row I disagreed with turned out to be right once I checked further: PENDING (25).

**Beyond the sample.** Rows 12 and 28 are one pattern. Zoe's file drops 17 research rows whose word is in the core set. Some carry a rulings-page proposal (admission). Others give "nothing in Org Brain uses it" as the reason: FRONTIER, PUSH, ESTIMATE, SLACK, PROGRESS, REMAINING WORK, TRACK RECORD, WATCH, BASELINE, COMPILED ENTRY, CONTEXT, AUTHORITY PATTERN, STANCE. Under the 13:55 ruling that reason no longer decides. Five of these conflict with my file, which keeps them from Karant: frontier, push, slack, watch and authority pattern. By `INVENTORY.md`, both rows are settled together.

**Corrections after Zoe's answer (22 Dec, 16:25).** (1) The 14:25 picks are Zoe's proposals on the rulings page, not the owner's rulings: `OWNER-INPUTS.md:46` lists them after the page was made, and the owner has ruled on no card. Rows 18 and 20 above are reworded. (2) STANCE should not be in the list above: the core set's stance is the stance of an evidence link (`STAGE-B-merge.md:47`), not the actor entry at `B2-actors.md:196`, so dropping that row is right.

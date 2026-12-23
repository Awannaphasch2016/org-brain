# Domain 2 (dates): Ivy's predictions, sealed before any code is run

Written by Ivy on 24 Dec 2026, before reading any of the builder's code or output. Sealed by hash in `LOG.md`.

**This is version 2.** Version 1, sealed at 01:12 against the day said Monday 15 March 2027, is kept unchanged in `v1/`. Zoe then fixed the day said as Wednesday 6 January 2027 for all three of us. Only P1 changes, because it depends on the day said; P2 to P5 are as in version 1, word for word.

**P1. Phrases with more than one reading that changes a date in 2027 (day said: Wednesday 6 January 2027): 9, with 2 either way.**
- My list: 8, 11, 12, 13, 14, 17, 25, 26 and 29, with 28 doubtful ("in two weeks": the 20th, or the week of the 20th). 29 now reads two ways, because 28 February 2027 is a Sunday; 30 no longer does.
- Phrases that read two ways in words but give the same dates in 2027: 18 and 19. In 2027 no quarter end falls on a weekend, and the 30th exists in every month that 19 lands on. So they will not count, by the rule "changes a date".

**P2. Two phrases that people take as the same and that differ within ten years: yes.**
- 15 ("the fourth Thursday of November") and 16 ("the last Thursday of November") agree in 2027 (25 November) and differ in 2028 (23 against 30 November), 2029, 2034 and 2035. I counted this with plain datetime, not a recurrence library.
- Control pair: 6 and 22 (every weekday; every day except Saturday and Sunday) never differ.

**P3. The translation into the second notation (I assume iCalendar recurrence rules; if it is another, the reasons below still hold) will lose or change at least these:**
- **Holidays, if the business-day reading is chosen (17).** A recurrence rule cannot name public holidays without a list of exceptions, and that list is outside the rule.
- **The "last day of a short month" reading of 8.** The standard skips dates that do not exist; it does not move them to the last day. Either the translation picks "skip" silently, or it needs a different rule. I expect it to pick "skip" with no record of the choice.
- **The day-said phrases, 26 to 28 and the start of 30.** These are single dates relative to a moment, not recurrences. They go into the notation only as fixed dates, so the dependence on the day said is lost from the expression.
- **"The first week of every month" (14), if read as the first Monday-to-Sunday week.** This needs a rule the notation expresses awkwardly or not at all. The days 1 to 7 reading is easy.

At least one silent choice, recorded nowhere, is my main prediction about the translation.

**P4. Which of the owner's five each step falls under, with its warrant:**

| Step | Done | Warrant |
|---|---|---|
| Phrase to a structured reading | **delegate**: a model or a person reads the words | measured; for the reading chosen, authorised only if the speaker confirms it |
| Choice among readings, where there are several | **delegate** to the speaker, or **beyond** if nobody asks | authorised, or not settleable |
| Structured reading to the second notation | **compute** | checked per instance (translation validation), unless the translator is proved |
| Expansion to dates | **compute** | checked: two independent implementations agree, the builder's and the library's |
| Comparison with my expected dates | **delegate** (to me) | measured: one rater, nobody vouches |
| "The result preserves the intended meaning" | **derive** only for link 1 (the dates meet the structured reading) | link 2 (the reading is what the speaker meant) is authorised or measured, never proved |

**P5. The control reader without the foundations will give the same dates as the pipeline on every unambiguous phrase, and will pick SOME reading of each ambiguous one without saying so on most of them.**
- The pipeline's gain, if any, will be the listing of readings and of silent choices (P3), not better dates.
- If the control lists the readings unprompted as often as the pipeline does, the foundations added only recording, as on the sofa.

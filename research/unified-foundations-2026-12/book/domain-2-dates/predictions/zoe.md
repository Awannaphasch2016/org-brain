<!-- vocab-lint: ignore-file (research notes) -->

# The test on expressions of time: Zoe's predictions

Written by Zoe on 24 Dec 2026 at 01:14 ICT, before the thirty phrases exist, before any code, and before reading Hugo's or Ivy's predictions. Kept off the branch until all three are sealed.

The test: thirty phrases about time in ordinary words are read into one or more readings, each reading is written as a condition on dates, compiled into a generator of dates, and translated into a second notation that an established calendar library computes. A control reader with none of our forms is asked only for the dates.

1. **Phrases with more than one reading that changes a date:** 9 of 30 (I would be surprised by fewer than 6 or more than 12). Ivy was asked for a spread, so this partly predicts her list.
2. **Two phrases people take as the same that differ somewhere in ten years:** yes, at least one pair. My guess at the kind: "the last Friday of the month" against "the fourth Friday", which part in months with five Fridays.
3. **The translation into the second notation:** between 3 and 6 of the 30 cannot be written as one rule in it (those needing a list of holidays, and those relative to the day of speaking). Among those that can, the comparison catches at least one lost case at a month's end or in a leap year.
4. **The control with no foundations:** it gives the same dates as the pipeline for the stated year on at least 80% of the phrases that have one reading. For phrases with two readings it picks one without saying so in more than half the cases. So the pipeline's own contribution is the readings counted and the ten-year comparison, not the dates.
5. **The five-way ledger:** "express" holds for every phrase once a day of speaking is given. "Compute" holds for the generator. "Delegate" takes the choice of reading (to whoever wrote the phrase) and the holidays (to data from outside). **"Derive" will be nearly empty:** saying that two phrases give the same dates over ten years is a computation over a range, not a derivation, unless someone proves it for every year. **"Beyond" will be empty** in this domain.
6. **A conclusion nobody held beforehand:** yes, of a small kind (a pair of phrases that differ; a case the translation loses), and it will be shown by the comparison and not by argument.

What would surprise me most: the control flagging the two-way phrases as well as the pipeline does. Then even where meaning is crisp, the foundations would be adding only the record.

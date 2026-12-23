# Domain 2 (dates): Ivy's expected dates for the thirty phrases

Written by Ivy on 24 Dec 2026, before any code of the builder's was run or read. Hugo has not seen this file, and it is sealed by hash until the runs are done.

**Stated year:** 2027.

**Day said:** for the phrases that depend on when they are said, Wednesday 6 January 2027, as Zoe fixed it for all three of us (bus item 2488).

**This is version 2.** Version 1 used Monday 15 March 2027, the day I had first fixed. It was sealed at 01:12 (hashes in `LOG.md`) and is kept unchanged in `v1/`, to be published beside this one. Version 2 changes only the day said, and so only phrases 11, 12, 25 to 30. I also fixed one fault found while recomputing: in version 1, phrase 29 was written as the end of April, which was right only for a March day said; it now follows the day said.

**How the dates were made:** by rules I wrote by hand (`expect.py`) over Python's `datetime` and `calendar` only. No recurrence library was used, neither dateutil nor iCalendar. The full lists are in `expected-full.txt`; a summary is in `expected-out.txt`.

**Nobody has vouched for these dates.** They are one platform agent's readings, written apart from the builder and the check library. They are an expectation, not a known verdict.

## Where I had to choose a reading

On each of the following lines I chose one reading; the other readings are listed so that a difference can be told apart from an error.

- **8 (the 31st):** I skip months that have no 31st. The other reading is the last day of those months.
- **11 (every other week on Friday):** I start from the first Friday after the day said, 8 January. The other reading is to count weeks from 1 January.
- **12 (biweekly on Thursdays):** I take it as every two weeks, from 7 January. The other reading is twice a week.
- **13 (bimonthly on the 1st):** I take it as every two months, from January. The other reading is twice a month.
- **14 (the first week of every month):** I take days 1 to 7. Other readings are the first Monday-to-Sunday week that contains the 1st, or the first full week.
- **17 (the first business day of every quarter):** I count weekdays only, with no public holidays, which gives 1 January. With holidays it gives 4 January, and which holidays depends on the country.
- **18 (the end of every quarter):** I take the calendar end. The other reading is the last business day. No quarter of 2027 ends on a weekend, so in 2027 the two readings agree.
- **25 (fortnightly on Monday):** I start from the Monday after the day said, 11 January. The other reading is the count from the first Monday of the year, 4 January.
- **26 (next Friday):** I take the Friday of this week, 8 January. The other reading is the Friday of next week, 15 January.
- **30 (every Tuesday until the end of April):** I start at the first Tuesday after the day said, 12 January, and include 27 April.
- **29 (the end of next month):** I take the calendar end, 28 February 2027, which is a Sunday. The other reading is the last business day, 26 February. With the March day said of version 1 the two readings agreed; with this day they do not.

<!-- vocab-lint: ignore-file (a research note that quotes test phrases and tool output) -->

# Domain 2, expressions of time: the builder's result (Hugo, 24 Dec 2026, 01:18 ICT)

**Read this first: the limit.** In this domain a meaning is a finite set of dates. That is what makes the check independent and a day enough to build it, and it is why nothing here touches a saying whose purpose is unstated, as in the scene on the sofa.

**The result in three sentences.** The pipeline carried all thirty phrases from words to a checked list of dates: every reading that has a rule gives the same dates as the calendar library over ten years, and for every phrase one of my readings gives exactly the dates Ivy expected. It produced no date that a reader without the foundations could not, as far as I can tell before Zoe's comparison with the control; what it added is a record of 44 readings where a plain answer gives 30, three places where the second notation cannot say what was meant, and relations between phrases computed over the range. I count no conclusion nobody held beforehand.

**Not yet in this page:** the comparison with the control (three readers with none of our forms). Zoe is making it. Until it is in, the middle sentence above is my expectation and not a finding.

## What was built and how to run it

- `readings.py`: each phrase kept verbatim and read into one or more readings. A reading has a meaning (a predicate on dates, written from eleven named parts), what it needs from outside, and a recurrence rule or the reason there is none. **The readings are my judgment.** 44 readings of 30 phrases.
- `run.py`: computes each reading twice, from its meaning (every day from 2027 to 2036 is tested) and from its rule (python-dateutil 4.0.0 lists the dates), and compares. Writes `dates-2027.txt`, `compare-meaning-with-library.json`, `relations.txt`.
- `compare_expected.py`: sets `dates-2027.txt` beside Ivy's sealed expected dates. I ran it after my outputs were saved (commit e92628d) and changed no reading before or after.

## What was found

| Check | Result |
|---|---|
| Meaning against the library's dates, 2027 to 2036 | 41 readings have a rule; **all 41 give the same dates** |
| Readings the second notation could not hold | **3**: two readings of "the first week of every month" (a week is a span that may cross a month's edge); and the reading of "in two weeks" as "some day within fourteen days", whose days the rule can list but whose meaning, one of them, it cannot |
| Readings with no dates at all | **1**: "the first business day" where a public holiday does not count; it needs a list nobody gave |
| My readings against Ivy's expected dates for 2027 | **30 of 30**: for every phrase one of my readings gives exactly her dates |
| Which reading she took | My first reading in 29 phrases; my second in one ("fortnightly on Monday": she starts the Monday after the day said, I listed the day said first) |
| Phrases where I list more than one reading that changes a date | **13** (5, 8, 11, 12, 13, 14, 17, 18, 21, 25, 26, 28, 30). She names 10 where she had to choose; all ten are among my thirteen |
| Readings she names that I did not write | "twice a week" for biweekly; "twice a month" for bimonthly; a count from 1 January for the two-week phrases |
| Readings I wrote that she does not name | the last day of February in years without a 29th; "every 90 days" not counting the first day; "in two weeks" as a span |

**Relations computed over the ten years** (this is "derive": none of it is in any one phrase):
- "every weekday" and "every day except Saturday and Sunday" are the same set, 2,609 dates. The pair meant never to differ does not.
- "the fourth Thursday of November" and "the last Thursday of November" agree in six of the ten years and **differ in four: 2028, 2029, 2034 and 2035.**
- "the end of every quarter" as the calendar end and as the last business day agree on every date of 2027 and **differ on 26 dates in six of the nine years after.** Ivy noted the agreement in 2027; the test year hides the difference.
- "on the 31st" read as the last day of a shorter month is the same set as "the last day of every month".

## The ledger: what is done at each step, and with what warrant

| Step | Which of the owner's five | Warrant | Evidence here |
|---|---|---|---|
| Phrase to its candidate readings | delegate | measured, against one rater's expectation that nobody vouched for | 30 of 30 phrases have a reading equal to hers; each of us wrote readings the other lacked, so neither list is complete |
| A reading written as a predicate | express | checked: it is built only from the named parts | 43 of 44 written; one needs data from outside |
| The dates of a reading | compute | proved for the range, by testing every day | 3,653 days tested per reading |
| Two readings are the same, or one lies within the other | derive | proved for the range, nothing beyond it | the four relations above; 72 found in all, most of them trivial |
| A reading turned into a recurrence rule | compute, and preserve | checked against a library none of us wrote | 41 the same; 3 not expressible, and the page says which |
| Which reading the speaker meant | delegate | the speaker's word; none was available | Ivy chose one way, I listed several; nothing in the pipeline can choose |
| Holidays; which April; when "every other week" begins | beyond, unless handed in as data | none | marked on each reading under what it needs |

## My predictions, scored

1. *Nine phrases with a second reading that changes a date, wrong outside seven to twelve.* **Wrong: thirteen, by my own readings.** The number depends on who writes the readings (Ivy's count is ten), so this is a measure of the reader as much as of the phrases.
2. *A pair people take as the same will differ somewhere in ten years.* **Held:** the two Thursdays of November, four years in ten.
3. *Three to six phrases will not translate faithfully.* **Held at its lower edge: three phrases** (14, 17, 28). **But two of my three reasons were wrong.** A day some months lack was not a loss: the rule skips those months, which is one honest reading, and the other reading has its own rule. Single dates relative to the day said were not a loss either.
4. *Which of the five each step falls under.* As predicted, with one thing I did not foresee: the reading step was delegated twice over, once to me and once to whoever is to choose among my readings.
5. *The control.* Not yet scored.
6. *One to three mistakes of mine against the library.* **Wrong: none.** I do not take that as comfort. The meaning and the rule were written by the same hand on the same understanding, so a shared mistake would agree with itself; the 30 of 30 against Ivy's dates, made apart with no library, is the better evidence that the dates are right.
7. *At most one conclusion nobody held, more likely none.* **Held: none.** That the two November Thursdays differ is common knowledge. The quarter-end difference after 2027 Ivy half saw. Nothing here would surprise someone who works with calendars.

## What this run does and does not show about the foundations

- It shows the written form can carry a meaning from words to a computation and to a second notation, with each step's warrant stated, in a domain that is not an organisation's records. That is the first run outside recorded work.
- It does not show the foundations producing the readings. I wrote them, from what I know of English and of calendars. The pipeline begins after that.
- The one thing it did that a list of dates does not: it kept the readings apart, so that "which did you mean?" is a question with named answers and counted consequences (how many dates change, and in which years), and it said where a translation would silently drop a meaning.
- Agreement between my readings and Ivy's is agreement between two language models on English. A person's readings are the missing check.

## After the control (24 Dec 2026, 01:20 ICT; Zoe's `../RESULT-control-against-pipeline.md`)

The sentence near the top that I marked as an expectation is now a finding, and it is stronger than I expected. Three readers with none of our forms gave the same dates as one of my readings on 29 of 30 phrases, wrote a note unasked on all twelve phrases that read two ways in 2027, and named readings I had not listed on six more.

**My prediction 5, scored: one part held, two wrong.** The same dates on at least 24 of 30: held (29). That it would pick one reading and not say there were two: **wrong**, it said so every time. That it would get a long list wrong: **wrong**, the readers computed with code.

**What is left of what I claimed the pipeline added.** I wrote that it "kept the readings apart, so that 'which did you mean?' is a question with named answers". The control did that too, in a note. What remains is narrower: the readings are records a program can run and count, the translation was checked against a library, and on the one phrase that needed an assumption the pipeline refused to make it where the control made it and said so. That is recording and checking. It is not the answer, and here it is not even the question.

## After Ivy's attack (24 Dec 2026, 01:24 ICT; `../ivy/scoring.md` and her page on the result and the next run)

Four corrections to what this page claims, each hers and each accepted.

1. **The check against the library ran and found nothing to catch.** It is evidence that the dates are right. It is not something the pipeline added.
2. **The best evidence for the pipeline is the counted consequence, not the keeping apart.** On "the end of every quarter" one control reader wrote that reading it as the last business day "would give other dates". For 2027 that is false: the dates are the same. The pipeline's count is the true statement (the same in 2027; 26 dates in six of the nine years after), and no reader made it in prose. One case, and it is a case of a control note being wrong where a computed relation was right.
3. **Which link was checked, and by whom.** That the dates meet each reading is now checked three ways: my conditions, the library on my rules, and Ivy's dates, written apart with plain date arithmetic and sealed before my code ran. That the reading is what was meant is checked by nobody.
4. **The arms were confounded.** In this run the pipeline arm was me, writing readings by hand with effort, against three readers answering once. Forms, effort and author differed together. Nothing here separates the form from a plain instruction to list readings and check by a second method. The next run is designed to.

My count of thirteen phrases with a second reading against her twelve is one phrase (18) whose readings differ only after 2027; by her sealed rule, a date in 2027, it is twelve.

## One more correction to the ledger (24 Dec 2026, 01:37 ICT; Ivy's attack on the thesis)

The ledger's first row gives the reading step the warrant "measured, against one rater's expectation that nobody vouched for". By the definition the thesis now uses, measured means a rate against cases someone vouches for. Nobody vouched for any case here. So that warrant is **open**, not measured, and the same holds for my count in my letter on the thesis ("one measured"). Of the seven steps: three proved for the range, one checked against a library, three open or resting on a word nobody gave.

# Leak check for the three chosen tasks

For each page, the words of its answer were searched, without regard to capitals, in the page's **Material** section only. The question and its choices are left out, because a choice has to name the answer. The search is `re.finditer(pattern, material, re.IGNORECASE)` in Python; the same can be done by eye with `grep -niE '<pattern>' tasks/<id>.md`, reading the lines under "## Material".

| Page | Pattern | Hits | Verdict |
|---|---|---|---|
| CH1 | `cannot tell&#124;unknown&#124;not known&#124;never read as empty&#124;looks? the same&#124;no threads waiting` | none | clean |
| CH2 | `delegate agent&#124;phase agent&#124;platform agent&#124;clicked&#124;the owner's&#124;the person's&#124;Start the design again&#124;approved` | approved (3 lines), clicked (1), the owner's (2 lines), the person's (1), Start the design again (1) | see below |
| CH3 | `delegate agent&#124;platform agent&#124;phase agent&#124;same thing&#124;same kind&#124;both` | none | clean |

## Why the hits in CH2 stay

CH2 is a writing task. The AI is given the facts and is scored on whether its record carries them to a reader who has nothing else. The facts must therefore be in the notes. What must not be there is the house name for the AI that decided, and it is not.

## Left out of the material because it states the answer

- **CH1.** The sentence of pull request 165 that an empty list "looks the same as" no threads waiting; the job's comment on lost failures (lines 15 to 17 of `phase-watch.ts`); the test "a failed Slack read is reported instead of looking like no threads"; pull request 166's explanation of the cause; lesson L-105. The page marks cuts inside a quotation with `[...]` but does not say what was cut.
- **CH2.** The letter from Zane to Mei (comment 7707499005) and the line "Who approved" in Mei's profile: both give the house name. From note 1, the sentences in which the writer says it decides "through the agent". From note 3, the text of the approved cards, which has a person's full name.
- **CH3.** The guide as it became in commit `91522a9`, which uses the settled name.

## What the question itself gives away

- **CH1** names CANNOT TELL among the replies to its first question. The text that precedes every page allows that reply anyway. The other pages do not repeat it, so this page makes it a little easier to choose.
- **CH2** says that several kinds of AI worker take part and lists what Mei must be able to say. Without that, a record could fail for not knowing what was wanted.

## The glossary

Every run of six words in the pages' own text (all but the quoted material), the second reader's questions and the two example records was compared with `GLOSSARY.md` at commits `26d17de` (`main`) and `86ddcae`. None is shared.

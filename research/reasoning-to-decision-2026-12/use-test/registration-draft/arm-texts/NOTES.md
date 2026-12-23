# Notes on the arm texts (draft, for the checker)

## 1. Changes to the first line

Present: "You are an AI agent working on Org Brain. Do the task below, using the material given. ..."
Proposed: "You are an AI working on Org Brain. Do what the page below asks, using the material given. ..." The rest is unchanged.

1. **"an AI agent" became "an AI".** The glossary says "agent" alone is ambiguous, and it lists "AI agent" as a term to avoid (under "Delegate agent"). Naming one of the three kinds would give the AI a role the page does not give it. In arm B the AI would also read that rule just after being called an "AI agent".
2. **"Do the task below" became "Do what the page below asks".** The page I read never calls itself a task; its parts are Situation, Material, Question and Form of the reply. "Task" is also a term to avoid (under "Obligation" and "Evidence"). I chose "what the page asks" over "answer the question" because I read only one page, and others may not have a "Question" part.

Either change can be refused alone. If the line changes, it must change in every arm.

## 2. Wordings I proposed where the brief left them open

| Place | Wording | Why |
|---|---|---|
| Opening of B, C, C\* | "This organization keeps a glossary, the meanings it gives its words." | Joins the brief's text for B and its text for C, so all three open with the same sentence |
| Arm B | "Here it is:" | The brief's "Below is GLOSSARY.md" names a file in this arm only. Pages cite files by path, so a file name could look like a source of more weight |
| Arm C, before the names | "Here are the names of the entries:" | The brief's "These words have one:" suggests other words find nothing, but avoided terms and names in code also match |
| Arm C, the call | "It takes one word or one phrase. It returns up to three entries, then the names of any others that match. If none match, it returns "no entry"." | States rules 1, 6 and 7 and nothing else |
| Arm C\* | "Here are some of the entries:" | Says only that these are not all of them |
| After the material, in B, C, C\* | "The page:" | Shows where the glossary material ends. Arm A has none, as you asked for the line and the page only |
| Tool description | "Returns entries from the glossary." / "One word or one phrase." | The brief does not mention it, but the AI sees it, so it must be fixed too |
| The mark | "(found through an Avoid line)" | The brief's own words, in brackets, on a line above the entry |
| The mark in the list of other names | The same mark after the name | The brief marks "such a result" and does not say whether a listed name counts. Without it, the AI could not tell why the name is there |
| Heading of the other names | "Other names that match:" | Same words as the arm C text |
| No match | "no entry" | The brief's own words, small letters, no full stop, and no suggestion of another word |

## 3. Each text read as the AI would see it

**The line (all arms)**
- "Using the material given": the page has a part headed "Material". The AI may take the words to mean that part only, and then leave the glossary aside in B, C and C\*. This would make the glossary look weaker than it is. Wording that avoids it: "using what you are given". I kept the present words because you asked me to keep the line's sense; I think the checker should consider this one.
- "If what you have does not settle the answer": in C it is open whether "what you have" includes entries not yet looked up. One AI may reply CANNOT TELL without a look-up, another may look up first.
- The page asks for one line, `ANSWER: <yes or no>`. The line asks for CANNOT TELL and what is missing. The AI may write either `CANNOT TELL: ...` or `ANSWER: CANNOT TELL ...`. It is the same in every arm, but whoever reads the replies must accept both.

**Arm A.** Nothing in it points to a glossary or to a comparison.

**Arm B**
- **The glossary's own opening praises it.** The file says it "is the single source of truth for Org Brain" and "New code and new text use the term". Only arm B shows this. It could make the AI trust the glossary more in B than in C or C\*. My text cannot remove it, because the brief gives the file as it is. The choices are to accept and record it, or to leave out the lines before the first entry.
- The file also has headings and short introductions between groups of entries. C and C\* do not show them.
- The glossary is far longer than the page. An AI may think that so much text must matter to the question.

**Arm C**
- A tool with a description invites use. An AI may take its presence to mean that a look-up is expected. The text does not say "use it", "you may" or "if needed", since each would push one way.
- The text is longer than B's by the sentences on the call. They cannot be left out.
- The names alone give something: an AI can see that a word on the page is a house term without opening its entry.
- The mark may be read as a mild correction ("you used the wrong word"). The brief intends that the AI sees this. The mark adds no advice.

**Arm C\***
- "Some of the entries" will make some AIs ask why these ones, and guess that they were picked for the page. I found no true wording that removes this. "Chosen", "related", "useful", "for this page" and "may or may not matter" are all left out, since each says more. The number of entries is not stated.
- The five entries on a control are introduced by the same words, so the text does not tell controls apart.
- Form 1: with entries already in view, the AI may make fewer look-ups than in C. That follows from the arm, not from the words.
- Form 2: the AI learns that other entries exist and cannot reach them. It may reply CANNOT TELL more often for that reason.

**Between arms.** B, C and C\* open with the same sentence, bring in their material with "Here is/are" and close with "The page:". None tells the AI to be careful, to check, or to rely on the glossary.

## 4. What was unclear, so that two writers would write different texts

1. **Does arm C\* have the look-up tool?** The brief says "As C, and ...", so tool and names stay. The request for these texts lists only the introducing text, the entries and the page. The two give different arms: without the tool, C\* against C no longer differs only in the entries handed over. I wrote both forms and recommend form 1.
2. **Is the brief's text for B and C fixed or a sketch?** It stands in quotation marks, but its two openings differ from each other. I treated it as a sketch, to keep the arms alike.
3. **Should arm C say that avoided terms and names in code also match?** The brief's list of what the text says is only "up to three entries, and the names of the other matches". I left both out. The AI learns of the first from the mark, and never learns of the second.
4. **Matches on a name in code have no mark in the brief.** I gave them none. The AI may wonder why such an entry came back, though its "In code" line shows it.
5. **"No entry" in the arm C text.** The brief does not list it among the things to say. I added it so that the answer is not taken for a fault.
6. **The limit of 12 turns.** The brief does not say whether the AI is told. I left it out of every arm, because it would matter mostly in C and C\*.
7. **Where the text goes** (system message or first user message). The brief does not say. It should be the same in every arm.
8. **Alphabetical order of names with signs in them**, such as "Decision" and "Decision record", or "Pause / resume (a delegate agent)". I suggest comparing the names in lower case, without the bold marks and the colon, so "Decision" comes first.

I read only the brief, the glossary at `26d17de` and page X1. That the texts fit in front of the other pages is assumed from X1.

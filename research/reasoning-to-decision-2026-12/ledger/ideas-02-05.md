Paths beginning `posts/`, `pen.el/`, `prompts/`, `thesis/` and `talk/` are short for, in order: `/home/user/research-corpus/text/posts/`, `/home/user/research-corpus/semiosis__pen.el/`, `/home/user/research-corpus/gobbletown_prompts/prompts/`, `/home/user/research-corpus/gobbletown_imaginary-programming-thesis/` and `/home/user/research-corpus/web/`. Nothing was run; code findings come from reading.

# Idea 2: Imaginary types

## Ledger
- Original concept: The author had Codex generate a jq program from a JSON document and asked what "the type of the output is JSON" means when the output may be a mixture that no known compiler recognises. He proposed that a type be a prompt to a language model that answers yes or no to "is this one of those". Everyone would have to agree on which model answers, so he wanted that model on a blockchain.
- Generalized meaning: A category can be used in a program even when no grammar or schema defines it, if a named judge can say of any given thing whether it belongs. The type is then the written question together with the judge that answers it.
- Primary sources read:
  - `posts/codex-is-reversible-computing-exemplified.txt:239-256`: "A type would then be a prompt to that LM, which validates the type by binary classification. I'll call this an imaginary type". This is the whole of the idea: about 17 short lines at the end of a post on another subject.
  - `posts/imaginary-equivalence-needs-blockchain.txt:48-59`: "I just want to run predicates for prompt functions to determine if they should be made available as functions." A close relative (a yes or no judgment deciding whether a function is offered), but the author does not call it a type.
  - `pen.el/src/ilambda.el:368-410`: "TODO Have an NL predicate and also an expression predicate", and "these tests do not work very well".
  - `pen.el/src/pen-core.el:173-190` and `prompts/get-language-1.prompt`: "Given some text, return the language."
  - `pen.el/src/pen.el:2121-2141` and `prompts/fact-checker-1.prompt:35`: the `validator` field, `grep -qP "('True'|'False)"`.
  - `talk/emacsconf-talk.txt:118-130`: asked how he ensures he gets Lisp back, he answers "good prompt design, filtering the results, and validating the results". Asked to compare with Haskell's search for functions by type, he does not mention imaginary types.
- Sources named in the handoff that were missing, empty or different:
  - `thesis/thesis.org` says nothing about imaginary types. Its only uses of "type" are ordinary ones (a shell flag at lines 223 and 282, "a type of programming" at 613). Its last commit is 14 Oct 2021, three days before the post.
  - The imaginary-equivalence post does not define or mention imaginary types; it holds only the predicate passage above.
  - So the idea rests on one source, not three.
- Historical implementation: None under this name. Three nearby things exist in the code, and connecting them to the idea is my reading, not the author's:
  - `itest` (`ilambda.el:369-377`) asks the model to imagine evaluating a predicate on a value.
  - `pen-detect-language-lm` asks a model for the language of a text and merges the answer with ordinary detection. It returns names for a person to choose from, not a yes or no.
  - `validator` drops generated results that fail a shell or Lisp check. In the fact-checker it is a pattern match on form, not a judgment of meaning.
- Evidence of implementation or experiment:
  - Imaginary type: **proposed** only. The post has no prompt, result or demonstration for it; the section "Demo of above" is empty.
  - `itest`: **prototype**, reported by its author as working poorly ("𝑖λ seems only suited for code when it comes to elisp").
  - Language detection by a model: **prototype** in the 2021 code; I found no measured results.
- Technological limits of the time: Models returned free text, so a yes or no had to be cut out of it. No probability was read from the model. No stable shared model could be cited, which is why he reached for a blockchain. Every check cost another slow call.
- Limits that remain today:
  - Gone: getting a yes or no in a fixed form; getting a probability with it.
  - Largely gone: cost and delay, for a small decision model.
  - Still holds: a judgment can be wrong, and nothing outside the judge proves it right. The type also changes when the model changes.
  - Replaced: agreement on the judge needs a recorded model version, question text and set of known answers. It does not need a blockchain.
- How it could be realized today: Code checks form first (a schema, a parser). For what code cannot read, a decision model such as Jev answers a yes or no question with a probability, and code applies fixed lines: yes at 0.7 or above, no at 0.3 or below, in between to a person. TypeSafe's guidance says to ask one observable thing per question, so a rich category becomes several small questions combined in code rather than "is this a complete specification?".
- Where we already have it:
  - Implicitly, in graders: a grader says whether a piece of work passes, which is membership in "acceptable work". Org Brain is stricter than the proposal, since a grader's version is a hash of its instructions, skills, knowledge, model and effort, and it is checked against known verdicts (`/home/user/org-brain/GLOSSARY.md`, Grader, Calibrate, Calibrated grader, Known verdict).
  - As a written rule for experiments: `/home/user/org-brain/experiments/PROTOCOL.md`, "The judge" (code, then Jev, then a model, then a person, with the 0.7 and 0.3 lines).
  - As text only: dictionary entries with "Differs from" and "Avoid" lines. A person can test membership with them; nothing runs them.
- What it adds that we lack: One step we have not taken, which is using a dictionary definition itself as the question a program asks. Today a grader judges whole pieces of work, and no definition in the glossary is executable by meaning. It also gives a test of the dictionary: if a judge given only the entry cannot sort real cases, the entry may be too loose.
- Relations to our concepts:
  - Strengthens the vocabulary work, by giving an entry a way to fail.
  - Connects the dictionary to the decision gate: a membership question is a gate whose choices are yes, no and abstain.
  - Generalizes Grader from "does this work pass" to "is this one of those".
  - Is bounded by Karant's Semantic conformance (`/home/user/awannaphasch2016/karant/CONTEXT.md:3605-3627`): passing probes is evidence of agreement on the probes, "never a proof of shared meaning".
- Kind of thing it is for us: a decision mechanism (one yes or no gate about membership).
- A small controlled experiment that would show its use:
  - Run: pick three dictionary entries that draw a line against a neighbour, for example hypothesis against a mere note, or grounded case against a case written for the test. For each, collect about 40 real items from our records, half on each side, each naming its record, with labels confirmed by a person allowed to confirm them. Arms: (a) the whole definition as one question; (b) the definition split into observable questions combined in code; (c) a plain code check where one is possible. Same judge for (a) and (b).
  - Measure: wrong yes, wrong no, and share sent to a person; also whether two people disagree on the same items the judge gets wrong.
  - Counts against it: neither (a) nor (b) beats (c), or more than about one confident answer in ten is wrong, or most items land in the middle. The one-in-ten line is my proposal and must be fixed before any run.
  - Precondition: Jev is outside this phase, and live calls need the owner's go-ahead.
- Assumptions, limits and ways it fails:
  - It assumes the definition carries enough for a stranger to judge by. Many good definitions rely on context the judge will not have.
  - It gives no guarantee. Two checks in a row multiply their errors, so a long chain of them is weak.
  - The word "type" invites people to trust it as they trust a compiler.
  - The thing judged may contain text that steers the judge.
  - A category people themselves dispute gives noise, which code will read as signal.
  - Generating a thing and checking it with the same model repeats that model's mistakes.
- Contribution to turning an intent into something executable and checkable: It lets a condition written in ordinary words ("the requirement is unambiguous") stand as a check before or after a step. The check is probabilistic, so it narrows what a person must look at and does not replace acceptance.
- Related work since 2022:
  - Instructor's `llm_validator`: a field in a typed structure is accepted or refused by a model against a sentence. The nearest match to the proposal. https://github.com/567-labs/instructor (not checked)
  - LOTUS semantic operators: filter and join table rows by a sentence in ordinary language. https://arxiv.org/abs/2407.11418 (not checked)
  - TypeChat: the model's output is checked against a TypeScript type. Shows the formal half only. https://github.com/microsoft/TypeChat (not checked)
  - TypeWright: declares a decision and labelled examples, and compiles Jev questions with thresholds. Its README, read locally at `/home/user/research-corpus/Jev-Engineering_TypeWright/README.md`, says it is alpha and claims no measured accuracy gain.
- Recommended disposition: **Investigate through an experiment**, because the mechanism can now be bought ready-made and the open question is ours alone: whether our definitions are precise enough to be asked as questions.

# Idea 5: Imaginary equivalence

## Ledger
- Original concept: The author wanted to ask a language model whether two arbitrary things are the same, whatever form they come in. He called this an Imaginary Hash Function and described it as less robust than a neural hash but able to compare more kinds of thing. His practical wish was modest: decide whether a function such as "explain solidity code" suits what is on the screen.
- Generalized meaning: Whether two differently written things count as the same can be asked as a yes or no question. Asking many times shows how settled the judge is, which is not the same as whether it is right.
- Primary sources read:
  - `posts/imaginary-equivalence-needs-blockchain.txt:28-46`: "I create an Imaginary Hash Function (𝑖HF) for testing equivalence between arbitrary ontological things within a LM."
  - Same file, `:72-185`, five worked pairs: "some comparisons have a very strong mode (TRUE or FALSE), where others do not."
  - Same file, `:354-361`: "such a thing needs a consensus mechanism".
  - `posts/inquiring-codex-about-pharaohs.txt:18-23`: "There was also a lot of cherry picking. This is a very unscientific examination."
  - Same file, `:161-162`: "Codex is giving false equivalence because it's testing against the grammar, rather than the entities."
  - `prompts/test-imaginary-equivalence-2.prompt:1-78`: "This is an imaginary neural hash collision test".
  - `pen.el/scripts/pen-analyse-true-or-false` and `pen.el/scripts/pen-analyse-x-or-y`: count the lines matching True and False and divide.
  - `pen.el/src/ilambda.el:412-426`: `iequal`.
  - `talk/emacsconf-talk-slides.txt:152`: one line, "Imaginary equivalence testing - Beyond neural hashes".
  - `talk/emacsconf-talk.txt:106-108`: asked whether two functions defined without a body are "the same", he answers that results are remembered, not that sameness is tested.
- Sources named in the handoff that were missing, empty or different:
  - `thesis/algorithms.org` is 111 bytes: the name "Imaginary Hash Function (𝑖HF)" and a link back to the post. It adds nothing.
  - `thesis/thesis.org` contains neither "hash" nor "equivalen". The post says "I plan on experimenting with this in my thesis"; no such experiment is in the repository as we hold it.
  - Not named in the handoff but important: the pharaohs post, written the next day, where the author reports the failures.
- Historical implementation: A prompt with four worked examples (three TRUE, one FALSE), sent to Codex at temperature 0.3 for 3 rounds of 10 completions. The first word of each is kept, and a shell script prints the share that say TRUE. That share is the "Confidence". `iequal` in iLambda is a separate, unfinished stub: `iequal/m` repeats the body of `itest/m`, and `iequal` takes `a` and `b` but uses `predicate` and `value`, which it never receives, so as written it cannot compare its two arguments.
- Evidence of implementation or experiment:
  - The equivalence prompt: **demonstrated**, on five pairs in one post and ten names in the next, with selected results.
  - `iequal`: **prototype**, broken as read.
  - Semantic, relational, ideological and mathematical equivalence: **proposed** ("may be used for"). He did not test them as separate kinds.
  - Choosing available functions by this predicate: **proposed**. The two Solidity pairs were a first try.
  - What the numbers show. I recounted the printed answers and they match his figures:

    | Pair | TRUE of 30 | His figure | Is it so? |
    |---|---|---|---|
    | Moses = Semerkhet | 27 | .90 | no accepted basis |
    | Solidity = Ethereum's language for writing smart contracts | 19 | .63 | yes, nearly by definition |
    | solidity-mode = Ethereum's language | 18 | .60 | no, but related |
    | 8 = 10 | 5 | .16 | no |
    | Morgan Freeman = God | 2 | .06 | no |

  - My conclusions from this:
    - The least supported claim scored highest, so the share of TRUE measured agreement of the model with itself, not correctness.
    - All ten candidates in the pharaohs post scored .63 or more as "the same as Moses" with the list prompt. An equivalence would make them all one person. The relation he measured therefore does not carry across from one pair to the next.
    - The same pair moved between runs (.80, .93, .83 for Hor-Aha; .76 and .90 for Narmer).
- Technological limits of the time: The code read no probability from the model, so he sampled 30 times and counted. Codex was a completion model that followed the pattern of the examples. There was no way to declare in what respect two things should be the same.
- Limits that remain today:
  - Gone: sampling to obtain a probability; parsing free text.
  - Reduced, not gone: judging by surface form.
  - Still holds: a settled answer can be wrong. "The same" has no meaning until someone says in what respect. Yes answers need not chain. In general, equivalence of programs cannot be decided by any procedure.
- How it could be realized today:
  - Exact sameness: a hash or an identifier, in code.
  - Same behaviour: run both on the same inputs and compare, in code.
  - Same meaning of two texts: one yes or no question for each declared respect ("does each apply to the same cases?", "does either forbid something the other allows?"), asked in both orders, with the answers combined in code.
  - Finding candidates in a large set: a cheap similarity search first, then those questions on the few that remain.
- Where we already have it: Explicitly, and in a more careful form.
  - The planned dictionary section 2.13, "Same means that nothing on a stated list of observations tells them apart" (`/tmp/claude-0/s/394193438995/scratchpad/outlines/out/02-knowing.md:168-180`; the entry and layered check are planned).
  - `/sameness` and its skill, four layers with a score of the difference; the behaviour layer has code (`/home/user/awannaphasch2016/ss-automation/.claude/commands/sameness.md` and `.claude/skills/sameness-testing/`). It is built for comparing web pages.
  - Karant's false compression rule: every "A is B" owes a pass on where A is not B (`/home/user/awannaphasch2016/karant/docs/record/bending-semantic-space.md:154-174`).
  - Karant's Seatworthiness: "no test we ran distinguishes them", dated and never identity (`/home/user/awannaphasch2016/karant/CONTEXT.md:3692-3703`).
  - The earlier survey `/home/user/awannaphasch2016/karant/docs/record/recon-identity-equivalence-2026-0904.md:117-137`, which already chose equivalence within a stated scope.
  - Exact sameness of texts: the grader prompt named by its own hash (`/home/user/org-brain/GLOSSARY.md`, Grader prompt).
- What it adds that we lack: One narrow thing, a cheap way to propose that two texts may be the same. In the code I searched, Org Brain detects repeated identifiers and exact database keys (`lib/issues-validate.mjs:44`, `lib/srs-validate.mjs:217`, `lib/commands/hypotheses.mjs:121`), and I found nothing that notices two differently worded rules or requirements saying one thing. His work also gives us a clear documented case of high agreement on an unsupported answer.
- Relations to our concepts:
  - Section 2.13 corrects it, by requiring the list of observations he left out.
  - His Moses result strengthens the false compression rule: a judge primed by matching form says "same".
  - It connects the dictionary's "Avoid" and "Differs from" lines to something testable, since each records a judgment that two words are or are not to be merged.
  - It supports calibrating against known verdicts: repeating a judge is no substitute.
- Kind of thing it is for us: knowledge (a worked warning), with a possible small decision mechanism for proposing duplicates.
- A small controlled experiment that would show its use:
  - Run: collect about 60 real pairs of short texts from our records. Same: superseded decisions that only restate, and ideas merged in the book outlines, each naming its record. Not the same but close: neighbours separated by a "Differs from" line, and recorded false compressions such as the one in `bending-semantic-space.md:154`. Labels confirmed by a person. Arms: (a) one question, "do these say the same thing?"; (b) one question per declared respect, combined in code; (c) embedding similarity with one cut-off. Ask (a) and (b) in both orders.
  - Measure: close neighbours wrongly called the same (the costly error); true duplicates missed; how often swapping the order changes the answer; how often A=B and B=C come with A≠C.
  - Counts against it: (b) does not beat (c) on wrongly merged neighbours, or order changes more than about one answer in ten. That line is my proposal and must be fixed before any run.
- Assumptions, limits and ways it fails:
  - "Hash" is the wrong word. A hash gives one thing a key that can be stored and looked up; this compares two things and gives no key. Comparing everything in a set grows with the square of its size.
  - Joining yes answers into groups can merge a whole set through a chain of near matches.
  - The question hides its respect: "Solidity" and a description of Solidity are the same thing referred to, but not the same text.
  - Three of the four examples in the prompt are TRUE, which may push answers that way. That is a hypothesis; he did not test it.
  - Using it to swap one mechanism for another would be unsafe on its own. Two circuits whose descriptions match may act differently, so replacement needs their outputs compared.
- Contribution to turning an intent into something executable and checkable: It can raise the question "does this result still say what was asked?", one declared respect at a time. It cannot settle it; a check on behaviour or a person must.
- Related work since 2022:
  - Semantic entropy (Kuhn, Gal, Farquhar): groups a model's answers by whether each implies the other, and uses the spread as a sign of uncertainty. A more careful form of both halves of his method. https://arxiv.org/abs/2302.09664 (not checked)
  - Self-consistency (Wang and others): samples many answers and takes the majority. https://arxiv.org/abs/2203.11171 (not checked)
  - "Can Foundation Models Wrangle Your Data?" (Narayan and others): prompts a model to say whether two records are the same entity. https://arxiv.org/abs/2205.09911 (not checked)
  - LOTUS semantic join: joins rows of two tables by a sentence. https://arxiv.org/abs/2407.11418 (not checked)
- Recommended disposition: **Already covered by what we have**, because our sameness rule already demands the declared observations his method lacks; the one leftover, proposing duplicate texts for a person to check, is worth the small experiment above if duplicates prove to be a real cost.

## What I am least sure of
- Whether the author developed either idea after our copies end (Pen.el at 1 Dec 2021, prompts at 4 Jan 2022, thesis at 14 Oct 2021). I had a single snapshot of each, not the history.
- Whether `semiosis/ink.el`, `semiosis/dni` or `semiosis/creation` bear on these ideas. They could not be fetched; nothing I read points to them for types or equivalence.
- How much of the poor 2021 result is Codex and how much is the method. A current model may well get Moses and Solidity right. The missing "in what respect" and the failure to chain are faults of the method, not of the model.
- Whether one definition can serve both people and a judge. Rewriting an entry so that Jev answers it well could make it worse to read.
- Whether enough confirmed, grounded cases exist for either experiment. I did not count them, nor look in the databases.
- Whether undetected duplicates cost us anything. I found no mechanism that notices them, and did not look for harm they caused.

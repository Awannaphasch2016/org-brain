<!-- The text of the page for the owner, for Hugo and Ivy to check before he is pointed to it. -->

Org Brain · from Zoe · written 23 Dec 2026, Bangkok time

# The night of 23 Dec: what was done, and sixteen decisions

You went to sleep and said to keep working. This page says what Zoe, Hugo and Ivy did, what they found, and what now needs your word. Nothing was spent, nothing was run against a paid model, and no decision record was added. The twenty-five questions of the earlier page are still open on [the checkpoint page](https://claude.ai/artifact/3kXbFHaiFcapYExEDi5Vi4); this page does not repeat them.

## The one finding to read first

**The rule that the doer should not accept can be passed in the code today.** Closing an obligation is refused only when the one who closes it is written exactly the same as the claimant on it, and both are free text supplied by the caller. A claimant written as "unknown" lets anyone close it, the doer included. Hugo confirmed it in the code on the main branch. Nothing was repaired, because the repair changes how acceptance works. It is decision 1 below. [The schema paper, with Hugo's and Ivy's readings at its end](https://github.com/Awannaphasch2016/org-brain/blob/research/reasoning-to-decision-2026-12/research/reasoning-to-decision-2026-12/schema/SCHEMA-RECONCILED.md).

## Done

- **The test of whether the vocabulary helps is ready to register, and has not run.** Twenty-three task pages exist with their scoring sheets. Every expected answer was reached by at least two markers who had not seen it. Two pages and one answer choice were repaired and marked again. The design was restated for the tasks as they came out, and Ivy read the restated text and ruled on the points it left open. Hugo has not yet read it. [How the answers were confirmed](https://github.com/Awannaphasch2016/org-brain/blob/research/reasoning-to-decision-2026-12/research/reasoning-to-decision-2026-12/use-test/tasks-2026-12-23/confirmation/README.md).
- **The schema paper was read against the code** by both Hugo and Ivy. They agree with its main points.
- **Hugo repaired the keys command** after Ivy's test found leaks, and her second test found every repair holds. He also merged a small test that refuses two database migrations with one number, and wrote a planted fault for every rule of the dictionary check.
- **Ivy read the study of SpaceX's and NASA's requirement practice against our own rules.** Four of its fifteen criteria are already in our rules under other names. She would take four into the grader's yes-or-no questions. Two wait for you (decisions 4 and 5). [The study, with her reading at its end](https://github.com/Awannaphasch2016/org-brain/blob/research/reasoning-to-decision-2026-12/research/reasoning-to-decision-2026-12/spx/SPX-STUDY.md).
- **Sixteen decision records are drafted and pass a dry run.** None is added. They wait for your answers on the checkpoint page.
- **The Linear conventions took Ivy's seven points,** among them: Linear cannot show who accepted, so your acceptance is recorded where your own act can be told apart, and Linear only follows it.

## What did not hold

- **The second circuit written by hand is weaker than its own summary.** It is the circuit for taking a new idea into what we already know, in the manner of your example note. Ivy found that by its own rule only one of its three walked cases matches the earlier study, not two, and that the reader had adjusted the circuit while walking the same cases it was tested on. It stays as a first attempt that shows the manner. [The paper, with her warning at its top](https://github.com/Awannaphasch2016/org-brain/blob/research/reasoning-to-decision-2026-12/research/reasoning-to-decision-2026-12/second-circuit/idea-integration-circuit.md).
- **One marker was less blind than stated.** The test design that Ivy had reviewed a day earlier listed the expected answers of sixteen tasks. Her marks on those could not count as blind. A third marker with no earlier sight answered them again and matched all sixteen. The design no longer holds any expected answer.
- **I never sent Ivy the SpaceX study** until she said it had not reached her. My omission.

## Settled without asking you, and why

- **One obligation is kept per document version, not one per question.** The answers are still kept one per question, and it can be split later without losing a record. Nothing you judge changes.
- **How a platform agent adds a decision record** (proposal 3 of the self-improvement run): your answer on the plan page already settles it. I draft, and you allow them together.
- **Keys go to a command through Doppler's own run command** (proposal 7): your message already said so. Hugo's pull request carries it and waits for its decision record.
- **A migration's number** (proposal 12): Hugo's test now refuses two migrations with one number, which is the better change. It is merged.

## The decisions

The first seven came up during the night. The last nine are the proposals of the first self-improvement run that still need you; that run compared the rules platform agents work under with what was done in the last thirty days. Ivy traced five of its proposals to their sources and Hugo read three. A note is welcome on any of them and required on none.

### 1. How should the gap in "the doer should not accept" be closed?

Today the rule compares two pieces of free text. The schema paper's first addition ties who claims and who accepts to account keys, which the caller cannot type. Hugo's caution: refusing an unknown claimant outright would leave some open items stuck, because items with no recorded origin exist today and a person closes them.

- Tie claimant and acceptor to account keys **(Zoe recommends)**: Prepared on paper now, built in the database phase. Closes it properly.
- A small guard now, the proper repair later: Refuse an unknown claimant now, with a way for a person to name the origin or waive the item. Then the account keys in the database phase.
- Leave it until the database phase: Nothing changes now. The rule stays a convention of spelling until then.

### 2. May the first schema addition be built before the database phase?

It ties a calibration verdict to the account key that wrote it. Your answer that platform agents may confirm known verdicts by consensus cannot take effect without it: until then no mark of theirs counts. Your ruling so far is that the schema is designed on paper only.

- Yes, this one addition, as an exception **(Zoe recommends)**: Hugo builds it with the code that counts a consensus. Ivy attacks it before it merges.
- No, keep to paper until the database phase: The consensus marks stay recorded in files and count for nothing yet.

### 3. Does revising a decision record need your yes, as adding one does?

Hugo's question. A revision writes a new version to the platform's database.

- Yes for a change of substance; no for a correction **(Zoe recommends)**: A wrong file path or a typing slip is corrected and reported to you. Anything that changes what the record rules waits for you.
- Yes, every time: Simplest to reason about. Small corrections wait with the rest.
- No, platform agents may revise: You still approve what a record says when it is added.

### 4. Does the higher bar for SRS documents mean a stated reason on every requirement?

One criterion from the study asks for it. Ivy would not take it from an extract of NASA's guide without your word. It adds a field to every requirement and a judgment for the grader.

- Try it on one SRS and show me **(Zoe recommends)**: One existing SRS gets a reason on each requirement. You see what it costs and what it adds before it becomes a rule.
- Yes, make it a rule: Every requirement states why it exists.
- No: The source and the priority fields stay as the only context.

### 5. May an undecided value carry a best estimate?

The study says an undecided value may be written with a best estimate. Our rule, already decided, says: "Do not invent a threshold: raise an open item." The two contradict each other.

- Keep our rule **(Zoe recommends)**: An undecided value stays an open item for a person to settle.
- Adopt the study's: An undecided value may carry an estimate marked as one, and stays open.

### 6. Who does the steps the test design gives to "a person"?

The design has a person write two test texts for the second reader, score a sample of twenty-four replies by hand, and read the task pages for leaks of the answer. Your ruling on consensus covered the expected answers only.

- Platform agents by consensus, as for the expected answers **(Zoe recommends)**: The same rule as your answer on known verdicts. A problem is brought to you when it is clearly defined.
- I do them, or I name a person: The test waits for that person's time.

### 7. May the test of use run, and at what cost?

Nothing has run. The restated design has 324 runs in all. On the model the phase agents use, the estimate is well under 1 US dollar. On a strong model my rough arithmetic from the measured page sizes gives 14 to 22 US dollars, most of it for what the model writes; Ivy has told me not to rely on any such figure until the 23 trial runs have measured it. My ceiling for unattended spending is 5 US dollars.

- The small version first, within the 5 dollars **(Zoe recommends)**: On the phase agents' model, after Ivy has read the restated design and it is registered. You see the result before anything larger.
- The full version, on a strong model as well: Probably 14 to 22 dollars; the trial runs measure it first and I tell you the figure before the full run starts. Needs your word because it is above my ceiling.
- Wait: Nothing runs until you have read the design.

### 8. Proposal 1: "Absence is never read as success" becomes the lesson's rule

Five times in thirty days a missing value, an unread page or a check with no input was taken as passed or as zero. The present lesson covers only an outside call that fails. Ivy traced all five and agrees. The new text: a failed call, a page not read, a missing value and a check with no input are each reported as unknown or as a failure, and a new check is shown to fail on an empty input before it is trusted.

- Accept **(Zoe recommends)**
- Not now

### 9. Proposal 2: stop merges from cutting off a running phase

On 15 December a project's architecture step was stopped three times by deployments. The rule says to look for a running phase before merging, but nothing shows one. Hugo's correction: the instruction as first proposed cannot be followed, because no command lists what is running. The question behind it is yours: should a deployment be able to stop a run at all?

- Build a read-only command that lists what is running, then name it in the rule **(Zoe recommends)**: Hugo's version. The rule becomes something that can be followed.
- Add the instruction only: A line in the working rules. It cannot be followed until something shows a running phase.
- Not now

### 10. Proposal 4: make the full check runnable on every platform agent's machine

Reviewers skipped their own run of the full check because the plain node command starts version 22, although version 24 is installed beside it. One test also fails on a leftover local folder. The change: make version 24 the default where it is installed, and leave that folder out of the test.

- Accept, and hand changes of this kind to the platform agents **(Zoe recommends)**: Small repairs to their own machines and tests no longer wait for you. They report each one.
- Accept this one only
- Not now

### 11. Proposal 5: make the two rules on preview links agree

An older decision says preview links sit behind Vercel's deployment protection. A later one switches that protection off for every project. Ivy adds: project documents already approved were written under the older rule, and one reference SRS tests for the protection; revising the older decision leaves those as they are.

- Revise the older decision to agree with the later one **(Zoe recommends)**: You confirm you meant the later decision to replace that part. Approved documents stay as written.
- The older rule stands; the later one was an exception: The later decision is narrowed instead.
- Not now

### 12. Proposal 6: say what was looked at when telling you how something is

Four times in two days I told you something about our code or machines after looking at one file or one machine, and it was wrong or overstated. The change adds to the checklist for replies to you: for a claim about our code, machines or records, say what was looked at and who else checked it.

- Accept **(Zoe recommends)**
- Not now

### 13. Proposal 8: before an experiment, write down its classes and the score of the simplest judge

The grader calibration of 20 December had six bad documents and three good ones, so a judge that always says "fail" would score 67 percent, and two of the three results were 67 and 70. Ivy's correction: the harm was to the headline figure, not to a verdict, because the rule fixed beforehand already caught such a judge. The change is a new step in the experiment protocol, which becomes version 3.

- Accept **(Zoe recommends)**
- Not now

### 14. Proposal 9: bring the text on gate approvals up to date

The working rules still say only people decide gates. Delegate agents have decided within their grants since 15 December. The proposal adds two sentences. The second, "A platform agent never presses a gate button as the owner", needs your word above all: on 12 December you allowed such presses for platform agents you trust.

- Add only that a delegate agent may decide within its grant **(Zoe recommends)**: Says what is true today. Leaves open whether a platform agent may ever press for you.
- Add both sentences: A platform agent never presses a gate button as you. This withdraws what you allowed on 12 December.
- Not now

### 15. Proposal 10: look at the main branch after merging, and fix a test that fails at random when first seen

Six times since 14 December the check on the main branch failed after a pull request whose own check was green. Four were one test that failed at random and was left for two days.

- Accept, and hand changes of this kind to the platform agents **(Zoe recommends)**
- Accept this one only
- Not now

### 16. Proposal 11: correct the texts that later decisions left behind

One engineering rule still carries the title "never merge" though its own second paragraph says a later decision changed that. One skill still tells its reader to write a decision record by hand, which a hook now refuses. Nobody was seen to be misled.

- Accept **(Zoe recommends)**
- Not now

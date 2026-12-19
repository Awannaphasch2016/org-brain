# Slack message style

Owner's choice, 12 December 2026, after three design rounds on the "Agent message styles" canvas:

- Messages in a project thread use **B2, compact list** (first B3c; the owner changed to B2 the same day because Slack space is expensive).
- Replies to a top-level mention use **R3, one line plus buttons**.
- While agents work: **T1** by default, **rule A** for which view when, **S3** for a slow or stuck agent (13 December 2026).

This file is the spec. The code that builds karant.ai's Slack messages follows it.

## Why

The owner found the old messages hard to read. Each one was a single paragraph that mixed what happened, what comes next and refs. On a phone, the one thing a reader needs first, whether it is their turn, sat somewhere in the middle. B2 puts it in a fixed place, the bold last row, and keeps each message short.

## B2: messages in a project thread

Slack space is expensive, so every message is one compact card:

1. **Title.** One bold line: the step and its state, for example `Project plan · question 1 of 3`.
2. **Intro.** Optional, one line, only when the rows need it (for example `Effort per weekly build cycle, in person-days. Suggested:`).
3. **Rows.** One fact per line, at most five, as `Label  value`. The last row is always **Waiting on**, in bold: `@person`, `You: press Try again`, `Nobody: the agent is working` or `Nobody`.
4. **Buttons.** Only when there is something to press. The answer choices of a question stand one under the other, one choice per line (owner, 12 December 2026). A decision's Approve, Request revision and Reject stay side by side.
5. **Footer.** One short grey line, only when it says something the rows don't (a ref on an error, what follows next).

### Kinds and colours

| Kind | Colour bar | Title, for example | Waiting on |
|---|---|---|---|
| Working | blue `#1d6fe0` | Project plan · working | Nobody: the agent is working |
| Question | purple `#8a4fd8` | Project plan · question 1 of 3 | @person |
| Done / answered | green `#2eb67d` | Project plan · 3 of 3 answered | Nobody |
| Replied, no card | blue `#1d6fe0` | Release · replied, no card | Nobody |
| Needs a decision | orange `#e8912d` | Project plan · needs your decision | @deciders |
| Stopped with an error | red `#e01e5a` | Project plan · stopped | You: press Try again |

### How it maps to Slack

- The colour bar is a message attachment with `color`, holding the blocks.
- The title, intro and rows are one `section` in mrkdwn: the title in bold, then one line per row, with the Waiting on line in bold. Slack cannot colour text, so labels are not grey there; they are separated from their values by spacing, as in the example below.
- Buttons are an `actions` block. The primary action gets `style: "primary"`, and Reject gets `style: "danger"`. A question's choices get one `actions` block each, so Slack shows them one under the other; the recommended choice comes first and is primary.
- The footer is a `context` block.
- The message's `text` fallback, which notifications show, is the title followed by the Waiting on line.
- A coloured card is sent as two parts: its title line is the message's own block, and the rest sits in the colour bar below it. Slack shows a message's `text` whenever the message has no block of its own, so a card sent wholly inside the bar showed the readers' text, with its markers and record, above the card (found on 14 December 2026).

### Example: a question

```
Project plan · question 1 of 3
Effort per weekly build cycle, in person-days. Suggested:
Cycle 1     Sign-in, day and week views: 3
Cycle 2     Booking, no overlaps: 4
Cycle 3     Cancelling, admin removal: 3
Waiting on  @User
[Use 3 · 4 · 3 (recommended)]
[Enter my own]
```

## Visual hierarchy: reading like a book

Owner, 12 and 13 December 2026: not every message carries the same weight. The thread should read like a high-end book, where the reader knows without thinking when a chapter begins, when a decision is needed, and when something is only a note. Style H2 (native blocks, minimal), with C2 chapter headings.

### The signal score

Each kind of message carries default values for five factors, each 0 to 3:

- **Transition**: does it open or close a phase? A 3 makes the message a chapter, whatever its score.
- **Decision impact**: does the reader decide something, and can it be undone?
- **Urgency**: does work wait on it, or is there a deadline?
- **Relevance**: is the reader the one who must act, or who was asked?
- **New information**: is it new, or progress on something already known?

Score = 3 × decision impact + 2 × urgency + 3 × relevance + 2 × new information, at most 30. The weights and thresholds are a first setting, to be tuned on real threads.

| Tier | When | How it looks | Notifies |
|---|---|---|---|
| 1 Chapter | transition is 3 | Text heading with a coloured square, italic opening line, the most space above | Posted to the channel too |
| 2 Act now | score 18 or more | Card with the decision or question colour bar, bold title, underlined words to act on | @mention of whoever acts |
| 3 Notable | score 9 to 17 | One plain line | No |
| 4 Ambient | under 9 | Small italic grey line, no name or picture | No |

### Type rules

Each tool has one job, so emphasis always means the same thing:

- **Colour**: the square before a chapter's number, in its phase colour, and the bar on decision and question cards. Other text is never coloured (Slack cannot colour text).
- **Size**: two sizes. The chapter heading is the larger one; everything else is body size.
- **Bold**: titles only, never inside a sentence.
- **Italic**: the quiet voice: a chapter's opening line, reasons, assumptions, progress notes.
- **Underline**: at most once per message, on the words the reader must act on ("needs your decision", "@person").
- **Space**: the most space before a chapter; progress lines sit close together.

### Chapter headings (C2)

Owner, 15 December 2026, after reading a real thread: an image heading (C3, chosen 13 December) does not look clean in Slack, where an image sits in a frame. A chapter's heading is text (C2, coloured marker):

1. A thin rule.
2. One small line: a square in the phase's colour, then the chapter's number, for example `Chapter three of four`. Chapters are numbered by the phase's position in the project's workflow, not by a fixed order, so Release in a four-phase workflow is chapter three.
3. The heading: the phase name and "begins", for example `Release begins`.
4. The opening line, in italic.

Slack cannot colour text, so the phase colour appears only as the square: the nearest of Slack's nine square emoji to the phase colour below.

Phase colours: TOR `#3a5ba0`, Project plan `#0b7a75`, SRS `#5243c2`, Architecture `#b5541c`, Planning `#8a6d00`, Build `#2e7d32`, Release `#a3093f`.

In Slack, italic and underline are styles of the `rich_text` block. Underline is listed in Slack's SDK references but not in its main formatting guide, so it is checked in a real thread on desktop and phone before it is relied on.

## While agents work

Owner, 13 December 2026, after three rounds on the canvas pages "While the agent works": the waiting time should show real work, not a spinner. The reader sees which agents are running, what each is doing, what they have found, and what they are saying to each other.

### The working card (T1, the default)

One message, edited in place, with the blue bar:

1. **Title.** `Project plan · 3 working`, then `· done` at the end.
2. **Progress bar and one italic line.** The bar counts output, not tasks: `3 of 5 sections written · 640 words · 13 min so far · about 6 min left`. An agent's tasks are not known in advance, so a task count would mislead.
3. **The team.** One line per agent: a dot, the agent's name in bold, and one grey line below.
   - Filled green dot, pulsing: running. Empty green dot: idle. Grey ring: not started.
   - A running agent's line rotates through its last three entries: what it is doing, what it found (`Found:`), and messages to or from other agents (`to Estimator:`, `Risk analyst:`).
   - An idle agent's line shows its last finding (`Done:`).
4. **Latest.** The last three findings and agent messages, each with its time, so an important one is not missed between rotations.
5. **Show conversation** button: opens the full agent conversation in the thread (T3).
6. At the end, one line: `Done in 21 min. Your decision is needed on the card below.`, with "Your decision" underlined.

### Rule A: which view when

| Situation | View |
|---|---|
| One agent, or a short step | **T2**: title, bar and the team lines only |
| A team on a normal step (default) | **T1**: the working card above |
| Agents disagree, or their discussion leads to a decision the owner must make | **T3** for that part: the agents' messages are posted in the thread as separate speakers, followed by a V2 decision card; the card then returns to T1 |

The Show conversation button opens T3 at any time.

### A slow or stuck agent (S3)

- **Slow:** the agent's dot turns amber and its line says why and for how long (`Slow: the model provider is busy. Retrying, 2 of 3 tries. 3 min on this.`). The time left updates, with the old estimate struck through. Nothing is asked of anyone.
- **Stuck:** after 3 failed tries and 10 minutes (starting values, to be tuned), the dot turns red, the work pauses on that agent, and a V2 card asks the owner: wait 10 more minutes (recommended) or try again now. It never offers another model platform.
- **Back:** the dot turns green and the line says the agent is back.

### How it maps to Slack

- The card is one message updated with `chat.update`. Slack limits how often an app may edit, so the rotation and updates run every few seconds, not every second.
- Dots are emoji (`:large_green_circle:`, an empty circle, `:large_orange_circle:`, `:red_circle:`), since Block Kit has no drawn shapes; the progress bar is a text bar, as in `lib/run-progress.mjs`.
- T3 posts each agent under its own name and icon, which needs the `chat:write.customize` scope. The app asks for it (owner added it to the Slack app on 2026-12-14); nothing posts under another name yet.

### What is built, and what is not yet

Built (13 December 2026):

- Every run status is a B2 card in its colour bar (`lib/b2-card.mjs`, `lib/thread-messages.mjs`).
- The agent's dot: green while it moves, orange when it runs longer than its usual time, red when it may have stopped, with the Check now button.
- The team (`lib/run-team.mjs`): each subagent the lead starts (`task.started` with kind `agent` in the session stream) gets a line with its dot. The lead's line rotates through its last three activities, one per refresh of the status (about once a minute, by the phase watch).
- Subagent sessions a step's own tool opens, such as the grading loop's graders, are team members too (`child.opened` in the lead's stream, 14 December 2026). They carry no brief or report, so their line reads working or done, and one that started in an earlier read stays working until the step's status ends.
- What the team says (14 December 2026, `lib/run-team.mjs`): a running subagent's line shows what the lead asked it (`Asked:`), a finished one what it reported (`Found:`), and **Latest** lists the last three of these exchanges with their times. Both halves come from the lead's own stream: the call that starts a subagent carries the brief, and settles with the report. Each is cut to one plain line of 110 characters, with markup, links and mentions removed. The status keeps them between refreshes in a `(notes …)` marker that is never shown.
- A phase agent's question (`lib/phase-actor.mjs`, 15 December 2026): a purple card titled `<Step> · question`, the choices one under the other with the first one primary, and each choice's reason on the small line under its button. The reasons were always asked of the phase agent (`lib/tools/ask_question.ts`) and were dropped on the way to Slack. A step runner's question (`lib/step-runs.mjs`) is drawn separately and is not changed by this.
- Chapter headings (`lib/chapters.mjs`), the signal score (`lib/signal-score.mjs`) and the R3 router (`lib/top-router.mjs`).

Not yet built:

- **What a subagent does between its brief and its report**, and messages between two subagents. Those are in the subagent's child session's stream, which karant.ai does not read. A running subagent's line therefore shows what it was asked, not what it is doing now, and does not rotate.
- **T3** (agents as separate speakers in the thread) and the **Show conversation** button. The owner chose T1 alone on 14 December 2026; the Slack app already holds the `chat:write.customize` permission T3 would need.
- **The S3 stuck card** with Wait 10 more minutes or Try again. A run that may have stopped still offers Check now.
- **Signal tiers on other messages.** The score decides the chapter today; other messages keep their current look.

## Questions and decisions: the principle

Owner, 12 December 2026. A card that asks the user something must never feel like a quiz. It has one of two purposes, and says which:

1. **A genuine question.** The agent needs to understand the user's preferences or intentions. It asks an open question, says why it is asking (what the answer changes), and says what would help in the answer. It does not dress the question up as a list of choices.
2. **A recommendation.** The agent presents a decision for the user to make, and does the evaluating itself:
   - It thinks from the decision-maker's side: what matters to them, their priorities, preferences and constraints.
   - Options are not equally weighted. The agent recommends one and says why. Where it fits, it makes a case for each of the others too: when that option would be the better choice.
   - Each reason says what it rests on: the user's earlier preferences or decisions, technical feasibility, implementation complexity and trade-offs, risks and limits, or fit with the user's broader goals.
   - An important caveat or concern is shown as a warning beside the option it applies to.
   - Facts and assumptions are labelled apart.
   - The user makes the final decision. Accepting the recommendation takes one tap; choosing another option takes no more effort than that.

The aim is a card that lowers the decision-maker's effort, instead of handing them the work of evaluating every option.

### How a recommendation looks: V2, ranked with a case for each

Owner's choice, 12 December 2026, from three clickable drafts:

- The title says the step and the question number. The question text follows, including any context the person needs.
- Every option stands on its own line, in the agent's order, with the recommended option first. Each option shows:
  - its number and label, and the agent's verdict: *Recommended*, *Good if* or *Not recommended*
  - its case in one or two sentences: for the recommended option, why, and what that rests on; for the others, when they would be the better choice, or why not
  - an important caveat as a warning (:warning:) on the option it applies to
  - a **Choose this** button beside it, primary on the recommended option
- A reply in the thread still answers, for anything the options don't cover.
- A genuine question has no options. Its text says why it asks and what would help in the answer.

In a step's report, an option carries `label`, `description` (its case, at most 300 characters), `verdict` (`recommended`, `good_if` or `not_recommended`) and `warning` (at most 200 characters). Only one option may be recommended, and it comes first. A label ending "(Recommended)" still counts as recommended. In Slack, each option is a `section` with the button as its accessory.

## R3: replies to a top-level mention

Every top-level mention that is not a fixed command (menu, `/help`, `access`, `approval rules` (which only says there is no switch: CD-049), admin or debug commands) gets exactly one of seven decisions. The reply is one line: the decision, then one reason. Buttons offer the alternatives. Only the person who asked sees it.

| Decision | When | Reply, for example | Buttons |
|---|---|---|---|
| Start | It asks for something to be built, names a workflow, or carries a brief | Starting a project setup. You asked for something to be built. | Continue setup in the thread |
| Answer | It asks a question about karant.ai itself: how to use it, its steps, or the organization's roles and members (owner, 15 December 2026) | Natthapon is Dev. `roles` lists everyone's role; an organization admin changes one in Organization settings. | Help |
| Out of scope | Not about software projects | Can't help: out of scope. karant.ai only runs software projects (TOR, plan, SRS, build, tests). | Start a project · Help |
| Not allowed | In scope, but the person's role does not allow it | Can't do this: your role doesn't allow it. Starting a project needs the PM role or organisation admin. You are Dev. | (none) Ask an organisation admin. |
| Wrong place | It is about a project that already has a thread | This belongs in the salon-booking thread. Changes to a project are made in its own thread. | Open the salon-booking thread |
| Unclear | No project is named and nothing is asked to be built | Not sure what you want. Your message names no project and asks for nothing to be built. | Start a project · Find a project · Help |
| Failed | The router itself errored or timed out | Couldn't answer: an error on karant.ai's side. The router did not finish (ref 9c21). Nothing was started. | Try again |

Each reason is at most 15 words. Each decision is traced with its reason.

### How the router decides

Keyword rules decide the obvious cases. A message they cannot place goes to one short model call with a fixed prompt that answers only with a decision and a reason (owner, 12 December 2026). If that call fails, the reply is the Failed decision; the router never switches to another model provider.

An Answer takes a second model call, with up to 20 seconds. It is given only the top-level help as the asker sees it, what each step produces, and the organization's member list (what `roles` already shows every member), and it answers from those alone: when they do not hold the answer it says so. It only reads: it starts, changes and approves nothing. If that call fails, the reply is the Failed decision too.

## Document PDFs

Each card's document (the draft for a decision, and the approved baseline copy) is a PDF in the thread. Today it is shared as a file, so Slack shows a large preview. The owner asked for one compact link line instead (15 December 2026, option A): the PDF is uploaded without being shared into the channel, and karant.ai posts `For your decision: <title> (draft PDF). Open the PDF` with the link.

This is tried first on a test project, which sets `pdf_delivery: link` in its `project.yaml`. The test passes when a channel member other than the bot opens the link and sees the PDF. Then the link line becomes the default for every project.

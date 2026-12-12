# Slack message style

Owner's choice, 12 December 2026, after three design rounds on the "Agent message styles" canvas:

- Messages in a project thread use **B2, compact list** (first B3c; the owner changed to B2 the same day because Slack space is expensive).
- Replies to a top-level mention use **R3, one line plus buttons**.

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
| Needs a decision | orange `#e8912d` | Project plan · needs your decision | @deciders |
| Stopped with an error | red `#e01e5a` | Project plan · stopped | You: press Try again |

### How it maps to Slack

- The colour bar is a message attachment with `color`, holding the blocks.
- The title, intro and rows are one `section` in mrkdwn: the title in bold, then one line per row, with the Waiting on line in bold. Slack cannot colour text, so labels are not grey there; they are separated from their values by spacing, as in the example below.
- Buttons are an `actions` block. The primary action gets `style: "primary"`, and Reject gets `style: "danger"`. A question's choices get one `actions` block each, so Slack shows them one under the other; the recommended choice comes first and is primary.
- The footer is a `context` block.
- The message's `text` fallback, which notifications show, is the title followed by the Waiting on line.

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

Every top-level mention that is not a fixed command (menu, `/help`, `access`, `approval rules`, admin or debug commands) gets exactly one of six decisions. The reply is one line: the decision, then one reason. Buttons offer the alternatives. Only the person who asked sees it.

| Decision | When | Reply, for example | Buttons |
|---|---|---|---|
| Start | It asks for something to be built, names a workflow, or carries a brief | Starting a project setup. You asked for something to be built. | Continue setup in the thread |
| Out of scope | Not about software projects | Can't help: out of scope. karant.ai only runs software projects (TOR, plan, SRS, build, tests). | Start a project · Help |
| Not allowed | In scope, but the person's role does not allow it | Can't do this: your role doesn't allow it. Starting a project needs the PM role or organisation admin. You are Dev. | (none) Ask an organisation admin. |
| Wrong place | It is about a project that already has a thread | This belongs in the salon-booking thread. Changes to a project are made in its own thread. | Open the salon-booking thread |
| Unclear | No project is named and nothing is asked to be built | Not sure what you want. Your message names no project and asks for nothing to be built. | Start a project · Find a project · Help |
| Failed | The router itself errored or timed out | Couldn't answer: an error on karant.ai's side. The router did not finish (ref 9c21). Nothing was started. | Try again |

Each reason is at most 15 words. Each decision is traced with its reason.

### How the router decides

Keyword rules decide the obvious cases. A message they cannot place goes to one short model call with a fixed prompt that answers only with a decision and a reason (owner, 12 December 2026). If that call fails, the reply is the Failed decision; the router never switches to another model provider.

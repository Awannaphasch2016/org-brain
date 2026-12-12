# Slack message style

Owner's choice, 12 December 2026, after three design rounds on the "Agent message styles" canvas:

- Messages in a project thread use **B3c, action first, lean**.
- Replies to a top-level mention use **R3, one line plus buttons**.

This file is the spec. The code that builds karant.ai's Slack messages follows it.

## Why

The owner found the old messages hard to read. Each one was a single paragraph that mixed what happened, what comes next and refs. On a phone, the one thing a reader needs first, whether it is their turn, sat somewhere in the middle.

## B3c: messages in a project thread

Every message is one card with the same four parts, in this order:

1. **Who acts.** This is the biggest line, with a coloured dot for the kind of message:
   - `Your turn: @person` when someone has to do something.
   - `Your turn` alone when it is the reader who must act (for example, press Try again).
   - `No action needed` or `FYI, no action needed` otherwise.
2. **Step and state.** A small grey line, for example `Project plan: question 1 of 3`.
3. **Facts.** Short label and value pairs in two columns, at most six. An optional one-line intro may sit above them.
4. **Buttons.** Each button names its verb and its object: `Approve plan`, `Ask for changes`, `Reject plan`, `Use 3 · 4 · 3 (recommended)`, `Type my own figures`, `Try again`.

Refs, commit hashes and similar details go in a grey footer only when the message is an error. Everywhere else they are left out, or reachable through a link in the facts.

### Kinds and colours

| Kind | Colour bar | Dot | Who acts |
|---|---|---|---|
| Working | blue `#1d6fe0` | 🔵 | No action needed |
| Question | purple `#8a4fd8` | 🟣 | Your turn: @person |
| Done / answered | green `#2eb67d` | 🟢 | FYI, no action needed |
| Needs a decision | orange `#e8912d` | 🟠 | Your turn: @deciders |
| Stopped with an error | red `#e01e5a` | 🔴 | Your turn |

### How it maps to Slack

- The colour bar is a message attachment with `color`, holding the blocks.
- Who acts is a `section` with bold mrkdwn, starting with the dot emoji.
- Step and state is a `context` block.
- Facts are one `section` with `fields`. Slack shows fields in two columns.
- Buttons are an `actions` block. The primary action gets `style: "primary"`, and Reject gets `style: "danger"`.
- The footer, for errors only, is a `context` block.
- The message's `text` fallback, which notifications show, starts with the who-acts line.

### Example: a question

```
🟣 Your turn: @User
Project plan: question 1 of 3
Effort per weekly build cycle, in person-days. Suggested:
Cycle 1  Sign-in, day and week views: 3    Cycle 2  Booking, no overlaps: 4
Cycle 3  Cancelling, admin removal: 3      Total    10 person-days
[Use 3 · 4 · 3 (recommended)]  [Type my own figures]
```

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

### Open question

Should the router use one short model call for messages the keyword rules cannot place, or rules only? The owner has not decided yet.

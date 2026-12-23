<!-- vocab-lint: ignore-file (research result) -->

# Run 4 pilot, looked at again: what each first reader put in its hand-off message

By Zoe, 24 Dec 2026, 04:56 ICT. **Made after the pilot was scored and its truth opened. Nothing here was fixed beforehand, so it is a look at data we already had, not a test.**

## Why

The pilot asked whether a capable reader leaves behind what each act rested on without being made to. It was scored by what the SECOND reader then answered. But by my own ruling the second reader was handed the first reader's whole reply, not only its hand-off message. So grounds that the first reader wrote anywhere in its reply reached the second reader, and the score could not show whether they were in the message that is meant to travel.

## What was done

- From each of the 30 first replies I cut the text from its heading HAND-OFF to its end (`files/`), under a code name in a shuffled order, with the task's four assigned actions and the answers each was to be decided on. The key is `MAPPING.json`; the judges did not have it.
- Two judges, each a fresh reader, judged all 30 separately (`out/`): for each action, does the message say which answers it was DECIDED ON (all, some, none), and does it say what the action is ABOUT. An answer named only as the content of an action did not count as a ground.
- The two judges gave the same verdict on all 120 actions, for both questions (`RESULT.json`).

## The counts

Actions, of 20, whose hand-off message names every answer the action was decided on:

| First reader | With the form | With one plain sentence of instruction | With nothing |
|---|---|---|---|
| not told that anyone would continue | 20 | 20 | **8** |
| told | 20 | 20 | 17 |

Actions, of 20, whose message says what the action is about: not told, 14, 18 and 17; told, 16, 20 and 20. The form's printed export has no place for this, and its readers supplied it in their own words less often than the others did.

## What it shows, and its limits

1. **Left to itself and not told, a capable reader left the grounds out of its hand-off message for 12 actions of 20.** With one sentence asking for them, or with the form, none was left out.
2. **The one sentence did as much as the form.** So this is evidence that asking for grounds is worth it, and none that a formal system is needed to ask.
3. **My ruling hid this from the pilot's score.** Handing the second reader the whole reply let grounds written outside the message travel too. The design Ivy first wrote, in which only the hand-off travels, would have shown it. The repaired pilot must hand on the message alone.
4. **Limits.** Five tasks. The judges are two draws of one model, and their full agreement is weak evidence that they are right; the verdicts are simple enough for anyone to check against `files/`. "Decided on" was judged by a stated rule that another judge might draw elsewhere. Whether a successor is actually harmed by the missing grounds is NOT shown: it was not run.

## A correction to what I had said

I had reported that readers given nothing "wrote down their reasons anyway". They wrote them somewhere in their reply. In the message meant to be handed on, when not told, they did so for 8 actions of 20. A first count of mine by a small script was also wrong (it missed messages that number their actions and do not name them); the figures above are the judges'.

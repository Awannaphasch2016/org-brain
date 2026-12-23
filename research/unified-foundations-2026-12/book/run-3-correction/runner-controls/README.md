<!-- vocab-lint: ignore-file (test apparatus) -->

# Run 3: how the two control arms (instr, bare) are run

By Zoe, 24 Dec 2026, 01:35 ICT. The wrapper, the gate and the instruction file were fixed before any reader was started. This page was written and published about a minute after the readers were started, when five first replies had been saved; I had read none of them. (The commit that first published it says "before any reply exists", which is wrong by that minute.) The protocol is Ivy's (`../PROTOCOL.md`); this page says how I carry it out, and where my means differ from a chat conversation.

## Settings, the same for every reader in both arms

- One fresh reader per arm and task (80 readers), started by a workflow script (`workflow-script.js`). Model: the alias `opus` as this environment resolves it. Reasoning effort: `high`, set explicitly so that it does not depend on the session that starts the reader.
- Each reader has a folder holding `sheet.md` (the convention sheet, unchanged) and `message-1.md`. For **bare**, `message-1.md` is the text under "Turn 1" of the task, without the heading. For **instr** it is the instruction from the protocol, word for word (`INSTRUCTION.txt`), a blank line, and then the same text.
- The reader is given the wrapper in `WRAPPER.txt`, word for word, with its folder in place of `<DIR>`. The wrapper is the same for both arms.

## How "two turns in one conversation" is done

A reader started this way receives one message, so the second turn is delivered as a file:

1. The reader answers `message-1.md` and saves its whole reply as `reply-1.txt`.
2. A separate process (`gate.sh`) sees the saved reply, waits until it has been still for five seconds, keeps a frozen copy of it, and only then puts the text under "Turn 2" of the task into the folder as `message-2.md`. Until then that text is not in the reader's folder.
3. The reader, in the same context, reads `message-2.md` and saves `reply-2.txt`.

## Where this differs from a chat, said plainly

- **The reader knows a second message will come** (the wrapper says so), though not what it will be. A reader in a chat would not know.
- **The reader saves its own reply.** Nothing is transcribed by hand or by another model. What is published as `<task>-1.txt` is the frozen copy taken when the second message was released, so a first reply cannot be changed after the correction is seen.
- **The reader is told to stay in its folder and off the web**, but nothing in the machine stops it. I check afterwards, from each reader's transcript, that no command or file read went outside its folder, and I publish that check with the outputs.
- Readers started from my session also receive the standing project instructions my session has. Both arms get the same.

## For the pipeline arm

For the arms to differ only in the form and the harness, the pipeline arm's readers should get the same wrapper, model alias, effort and gate, with the form and the harness added in the folder.

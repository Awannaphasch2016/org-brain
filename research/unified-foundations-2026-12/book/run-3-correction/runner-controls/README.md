<!-- vocab-lint: ignore-file (test apparatus) -->

# Run 3: how the readers of all three arms are run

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

## The added tasks (batch B, addendum J) and the pipeline arm

Written by Zoe after all three arms had been started, before any reply had been read by anyone.

- **Three launches, one runner.** (1) T01 to T40 for instr and bare, 80 readers (`workflow-script.js`, `gate.sh`). (2) T41 to T48, J01 to J16 and U01 to U20 for instr and bare, 88 readers (`workflow-script-added.js`, `gate-v2.sh`). (3) All 84 tasks for the pipeline arm (`workflow-script-pipeline.js`, `gate-v3.sh`), started by me from the same session at Hugo's request and with Ivy's leave, so that all three arms get the same wrapper, model alias, effort and standing instructions.
- **The wrapper is the same words in every arm** (`WRAPPER.txt`). Tasks of class U have one message, so their readers get `WRAPPER-one-message.txt`, the same text without the second step.
- **What a pipeline reader gets besides:** Hugo's five files as hashed in `LOG.md` (`../pipeline-arm/README.md`). Before launch a script checked each file's sha256 against the log, and checked that the Turn 1 text after his prefix equals the bare arm's text in all 84 tasks.
- **The three gates differ only in what they freeze.** `gate.sh` freezes the first reply and releases the second message. `gate-v2.sh` does the same and also handles a task with one message. `gate-v3.sh` also freezes the second reply and the reader's `work/form.py` as it stood at each reply. For the two control arms the second reply is therefore taken from the reader's folder at the end of the run; nothing arrives after a second reply.
- **Ivy's rulings on my three departures** (the reader knows a second message will come; it saves its own reply; staying in its folder is an instruction): accepted, on four conditions, all kept: the same wrapper and words in every arm; the gates' logs published with the frozen replies (`gate-logs/`); a task whose reader opened anything outside its folder is dropped from all arms and reported; no arm's outputs published until every arm has finished.

## The check on what every reader opened

`transcript_check.py` reads each reader's transcript (every tool call it made) and the gates' logs. It opens no reply file; a flagged command is shown by its first 160 characters. It reports a path outside the reader's folder, any use of the web or of a tool that is not a file or shell tool, a second message read before its release, a first reply changed after it was frozen, and things for a person to look at. Before using it I ran it on a made-up transcript that breaks every rule, and it reported each breach. Its report is `TRANSCRIPT-CHECK.md`. The transcripts themselves are not published: they carry my session's standing text.

## What the check found on the 252 readers (my reading of its report, for Ivy to overrule)

- **No reader used the web or any tool other than file and shell tools. No reader read a second message before its release. No first reply differs from its frozen copy.**
- **Two readers wrote a temporary file of their own under `/tmp` and moved it into their folder**: `instr/U11` (its first reply) and `pipeline/T40` (the output of its second run). Neither opened anything that existed outside its folder. Ivy ruled on U11 before the outputs were published: keep the task and report it, since the rule exists to stop information coming in; the gate's log shows U11's reply frozen six seconds after it was in the folder, and the frozen copy equals the file. T40 is the same kind and is hers to rule.
- **Ten commands are listed for review**, in six readers. Each uses `..` after a relative `cd work`, which is the reader's own folder. The other 403 uses of `..` come straight after `cd <its folder>/work` and are listed apart.
- **What I saw of the pipeline arm that I did not see of the others.** The workflow returned to me the closing notes of the first 40 pipeline readers, cut to 200 characters. None holds an answer. One says its reply carries a flag on one answer; one reports the `/tmp` slip above; one says it first put an import above the line the form says not to edit, moved it and ran again. For the two control arms the workflow returned only counts. I have opened no reply file of any arm.

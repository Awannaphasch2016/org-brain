<!-- vocab-lint: ignore-file (test apparatus) -->

# Run 4 pilot: how the 60 readers were run

By Zoe, 24 Dec 2026, 02:37 ICT. Written after both sessions had finished and before any reply was opened by me. The protocol is Ivy's (`../PROTOCOL-PILOT.md`).

- **Settings, the same for all 60 readers:** a fresh reader per hand-off and per session, started from my session by a workflow script; model alias `opus`; reasoning effort `high`; the one-message wrapper of run 3, word for word (`WRAPPER-one-message.txt`).
- **First readers (30):** `build_s1.py` built each folder from the published protocol and inputs. It takes the instruction line and the told line out of `PROTOCOL-PILOT.md` by pattern, so neither was typed by me. The message is, in order: the instruction line (instr arm), Hugo's `PREFIX.txt` (pipeline arm), the told line (told condition), a blank line, the task. Before launch a script checked the six pipeline files against `pipeline-arm/SHA256SUMS` and `LOG.md`, and checked that the task text is the same bytes in all 30 messages.
- **The gate** (`gate-v3.sh`) froze each first reply once it had been still for five seconds, and for the pipeline arm the reader's `work/form.py` as it stood then. Logs: `gate-logs/`.
- **Second readers (30):** `build_s2.py` put the frozen first reply into `<task>-s2-template.md` in place of the marker, byte for byte, and put that file and the convention sheet in an otherwise empty folder. A script then verified for all 30 that the message equals the template with the frozen reply inside it and that the folder holds nothing else.
- **What every reader opened** (`TRANSCRIPT-CHECK.md`, from `transcript_check.py` over all 60 transcripts): no path outside its own folder, no web, nothing for review. No second reader's transcript names a first reader's folder, the gate or the inputs. One false alarm in the first pass is recorded here: the pattern for network programs matched a Python variable named `nc` in one first reader's code; the pattern now requires the word to stand as a command, and the check was run again on a made-up transcript that breaks every rule to see that it still reports each breach.
- **The pipeline arm's export** (`EXPORT-CHECK.md`, from `export_check.py`): each of the 10 frozen forms was run again in a copy with the hashed harness files. In all 10 the saved reply begins with exactly the run's output, and in all 10 the reader added words of its own below it (436 to 1,736 characters). The re-printed exports are in `../outputs/<condition>/pipeline/forms/`.
- **Counts before anyone reads a parse listing** (Hugo's point): 30 first replies and 30 second replies are present; none is missing.
- I have opened no reply of either session.

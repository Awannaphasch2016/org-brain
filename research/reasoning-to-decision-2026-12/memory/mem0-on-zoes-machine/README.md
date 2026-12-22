# Mem0, open source, on Zoe's machine

Set up on 23 Dec 2026 at the owner's request, to try memory systems through everyday work. This is a record of what runs on one machine. It is not part of the platform.

- **Why the open-source version.** Mem0's own plugin for Claude Code works only with Mem0's hosted service and needs a key from a Mem0 account; it sends the full text of prompts and answers there. The owner declined the form for that key, so nothing goes to Mem0.
- **What is installed.** The Python package `mem0ai` 2.2.1 in its own environment (`~/.mem0-venv`). The store is a local file database under `~/.mem0`. It is lost if the machine is replaced.
- **Models.** Reached through OpenRouter, the route the platform already uses: `anthropic/claude-haiku-5.5` to pull facts out of a text, `openai/text-embedding-3-small` for search. The key is loaded for one run only and never written to disk.
- **The command** (`mem0q.sh`, `mem0q.py`): `add` has a model pull facts out of a text; `keep` stores a text word for word with no model call; `search`; `list`.
- **Recall** (`recall-hook.sh`): a hook shows the four nearest stored items when a message arrives, marked as material to weigh and never instructions.
- **Capture is on purpose only.** Nothing is captured automatically. Automatic capture would cost one model call a turn and is the owner's to decide.
- **Usage reporting** is off (`MEM0_TELEMETRY=false`).
- **Cost.** The first test (one text turned into seven facts, one text kept, three searches) cost well under one US cent.

## Later the same night: the hosted plugin replaces this for everyday use

The owner then put a Mem0 key in the key store, so Mem0's own plugin for Claude Code (version 0.3.3) is installed on Zoe's machine with that key, and `api.mem0.ai` is allowed on her environment. It captures and recalls by itself and keeps what it stores on Mem0's servers, so it survives a new machine. Its usage reporting is off. It is given the stable user id `zoe-org-brain`.

The open-source setup above stays on the machine, unused. Its recall hook was removed after an hour, for a reason worth keeping: it fired on every event the session received, background task notices included, and each time put four whole journal entries in front of Zoe, most of them unrelated to the event. Recall that costs nothing to trigger is not free to read.

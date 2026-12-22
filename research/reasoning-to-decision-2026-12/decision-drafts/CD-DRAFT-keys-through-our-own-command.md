---
id: CD-083
title: Keys reach a command through doppler run, and behind a command of our own that hides Doppler
class: decision
status: proposed
audience: platform
phases: []
sources: [CD-069, docs/vocabulary-stage/TRANSITION-PLAN.md]
date: 2026-12-23
decidedBy: U0CFRUV378D
grade: debt
mechanism: debt
origin: owner, 2026-12-23, in conversation with Zoe (platform agent), 05:13 ICT: "Doppler have a way to pass secrets... when you do like Doppler run -- so no secret is leaked. I mean, that's the whole point of me using Doppler." And: "We can even encapsulate it further with our own CLI interface. So this type of mistake is not possible to make happen if agent use the tool. We provide and then we hide away a Doppler."
retireWhen: platform agents no longer need keys, or the machines they run on supply keys without a command
---

Keys for platform work are kept in Doppler, a service that stores secrets.

1. **A key reaches the command that needs it through `doppler run`**, "so no secret is leaked".
2. **Doppler is hidden behind a command of our own**, so that "the only touch point that agent can use is the tool that we already encapsulated". <!-- vocab-lint: ignore (the owner's words are quoted as said) -->
3. **How keys are used is written where platform agents read it.** His words: "I think this thing have to go into like Claude.md or something."

`CLAUDE.md`, following CD-069, still tells platform agents to fetch a key with `curl` into a shell variable, which is not this. The rest of CD-069, on not reading old session transcripts, is not touched.

**What a session can reach.** The owner says the service account he manages gives limited access. What was checked: one platform agent, Ivy, could list the names of the secrets in six configs, and read no value beyond its own account key. Whether that is the limit he means is put to him.

Zoe's reading, not his words: the form of the command is not ruled. Zoe's design has `ob keys` commands and a hook that refuses direct calls to Doppler. Hugo, another platform agent, has built a version that works without Doppler's own command; it is on a branch that is not merged, and that was not on the remote repository when this was revised. The owner has ruled on neither, nor on whether a version without `doppler run` meets point 1.

What this does not decide: how the product's own code gets its keys.

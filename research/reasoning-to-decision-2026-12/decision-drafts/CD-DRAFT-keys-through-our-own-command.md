---
id: CD-TBD
title: A key reaches a command without a platform agent ever holding it, and in the end only through a command of our own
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

1. **A key is handed to the command that needs it by `doppler run`.** The platform agent does not read the value, print it or put it in a shell variable.
2. **Org Brain gets a command of its own that wraps Doppler.** Once it exists, it is the only way a platform agent reaches a key, and Doppler is hidden behind it, so that this kind of mistake cannot be made. The owner: "the only touch point that agent can use is the tool that we already encapsulated". <!-- vocab-lint: ignore (the owner's words are quoted as said) -->
3. **The instructions every platform agent reads say how keys are used.** The owner's place for this is `CLAUDE.md`.

This changes how the keys that CD-069 points to are loaded. `CLAUDE.md` still tells platform agents to fetch a key with `curl` into a variable; that instruction is replaced. The rest of CD-069, on not reading old session transcripts, stands.

Nothing carries this yet: the command is not built.

What this does not decide: the name and form of the command, whether a hook refuses direct calls to Doppler, and how the product's own code gets its keys.

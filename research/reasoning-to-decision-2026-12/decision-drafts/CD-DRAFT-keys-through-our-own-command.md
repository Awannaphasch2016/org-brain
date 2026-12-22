---
id: CD-083
title: A key reaches a command without a platform agent ever holding it, and in the end only through a command of our own
class: decision
status: proposed
audience: platform
phases: []
sources: [CD-069, docs/vocabulary-stage/TRANSITION-PLAN.md]
date: 2026-12-23
decidedBy: U0CFRUV378D
grade: tested
mechanism: [lib/keys.mjs, scripts/ob.mjs, scripts/keys-guard.mjs, tests/keys.test.mjs, CLAUDE.md]
origin: owner, 2026-12-23, in conversation with Zoe (platform agent), 05:13 ICT: "Doppler have a way to pass secrets... when you do like Doppler run -- so no secret is leaked. I mean, that's the whole point of me using Doppler." And: "We can even encapsulate it further with our own CLI interface. So this type of mistake is not possible to make happen if agent use the tool. We provide and then we hide away a Doppler."
retireWhen: platform agents no longer need keys, or the machines they run on supply keys without a command
---

Keys for platform work are kept in Doppler, a service that stores secrets.

1. **A key reaches the command that needs it, and never the platform agent's shell or screen.** The platform agent does not read the value, print it or put it in a shell variable.
2. **Org Brain has a command of its own in front of Doppler, and it is the only way a platform agent reaches a key.** The owner: "the only touch point that agent can use is the tool that we already encapsulated". <!-- vocab-lint: ignore (the owner's words are quoted as said) -->
   - `ob` reads its own keys inside its own process: the account key of the platform agent the session is on the agent bus, and the keys its commands use. Nobody loads a key to run `ob`.
   - `ob keys run --keys NAME[,NAME] -- <command>` gives one command the named keys as environment variables and replaces any of their values in what the command prints with the key's name.
   - `ob keys has NAME` says whether a key exists and where it was looked for. It reads names only, and answers "could not look" when Doppler cannot be reached, never "absent".
   - An account key is handed over only to the platform agent it names.
3. **A hook refuses a direct call to Doppler** from a platform agent's command, and names the commands above.
4. **The instructions every platform agent reads say how keys are used.** The owner's place for this is `CLAUDE.md`; its line that fetched a key with `curl` into a variable is replaced.

**Where this differs from the owner's words, for him to accept or change.** He named `doppler run`. What is built does the same handover without Doppler's own command: `ob` asks Doppler's service over the session's signed connection and puts the values into the child command's environment. The reasons: nothing to install on any machine, no new download host, and no step that can fail while a machine is being set up. Using `doppler run` itself is a change inside one function (`runWithKeys` in `lib/keys.mjs`).

**What this does not do, said plainly.**
- It does not contain a key. Every session's connection to Doppler can read every key of both configs, and a command that is given a key can write it to a file or print it in another form. It makes printing a key by accident hard; it does not stop a deliberate act.
- "Its own account key" rests on honesty: a session's name on the agent bus is the name it joined under.
- `agentctl` takes no key from Doppler; it reads the agent bus's address from the machine's environment.

This changes how the keys that CD-069 points to are loaded. The rest of CD-069, on not reading old session transcripts, stands.

What this does not decide: how the product's own code gets its keys.

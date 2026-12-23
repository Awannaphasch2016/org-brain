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
grade: tested
mechanism: [lib/keys.mjs, scripts/ob.mjs, scripts/keys-guard.mjs, tests/keys.test.mjs, CLAUDE.md]
origin: owner, 2026-12-23, in conversation with Zoe (platform agent), 05:13 ICT: "Doppler have a way to pass secrets... when you do like Doppler run -- so no secret is leaked. I mean, that's the whole point of me using Doppler." And: "We can even encapsulate it further with our own CLI interface. So this type of mistake is not possible to make happen if agent use the tool. We provide and then we hide away a Doppler."
retireWhen: platform agents no longer need keys, or the machines they run on supply keys without a command
---

Keys for platform work are kept in Doppler, a service that stores secrets.

1. **A key reaches the command that needs it through `doppler run`**, "so no secret is leaked".
2. **Doppler is hidden behind a command of our own**, so that "the only touch point that agent can use is the tool that we already encapsulated". <!-- vocab-lint: ignore (the owner's words are quoted as said) -->
3. **How keys are used is written where platform agents read it.** His words: "I think this thing have to go into like Claude.md or something."

`CLAUDE.md`, following CD-069, still tells platform agents to fetch a key with `curl` into a shell variable, which is not this. The rest of CD-069, on not reading old session transcripts, is not touched.

**What a session can reach.** The owner says the service account he manages gives limited access. What was checked: one platform agent, Ivy, could list the names of the secrets in six configs, and read no value beyond its own account key. Another, Hugo, read every key of the config `platform-defaults` from his session and did not try any other platform agent's account key. Whether that is the limit he means is put to him.

**Built by Hugo, not ruled by the owner** (pull request 747, not merged). What the command of our own does:

- `ob` reads its own keys inside its own process: the account key of the platform agent the session is on the agent bus, and the keys its commands use. Nobody loads a key to run `ob`.
- `ob keys run --keys NAME[,NAME] -- <command>` gives one command the named keys as environment variables and replaces any of their values in what the command prints with the key's name.
- `ob keys has NAME` says whether a key exists and where it was looked for. It reads names only, and answers "could not look" when Doppler cannot be reached, never "absent".
- An account key is handed over only to the platform agent it names.
- A hook refuses a direct call to Doppler from a platform agent's command, and names the commands above.

**Where what is built differs from point 1, for the owner to accept or change.** He named `doppler run`. What is built does the same handover without Doppler's own command: `ob` asks Doppler's service over the session's signed connection and puts the values into the child command's environment. Hugo's reasons: nothing to install on any machine, no new download host, and no step that can fail while a machine is being set up. Using `doppler run` itself is a change inside one function (`runWithKeys` in `lib/keys.mjs`).

**What it does not do, said plainly by its builder.**
- It does not contain a key. A command that is given a key can write it to a file or print it in another form. It makes printing a key by accident hard; it does not stop a deliberate act.
- "Its own account key" rests on honesty: a session's name on the agent bus is the name it joined under.
- `agentctl` takes no key from Doppler; it reads the agent bus's address from the machine's environment.

What this does not decide: how the product's own code gets its keys.

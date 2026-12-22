# Working rules for coding agents

Read `AGENTS.md` first. Its operator notes apply here too.

The full platform engineering rules are in `knowledge/engineering/` (ENG-001 to ENG-010), with the platform lessons in `knowledge/lessons/` (L-101 and up). The short list below stays here. Company knowledge for the phase agents is described in `knowledge/README.md`.

## Development loop

- Work on a feature branch and open a pull request. Never push to `main`.
- Platform agents merge their own pull requests only where the owner has allowed it, and only once the checks are green (CD-054). Otherwise the owner reviews and merges on GitHub.
- A merge to `main` deploys production on Vercel. Platform agents may deploy, redeploy, and change Vercel or GitHub settings when the work needs it, and say what they changed (CD-066).
- Run `pnpm check` before you push. Node must be 24.x and pnpm 10.33.4.
- In a product repository, land your commits through GitHub's API (push your own branch, open a pull request, merge it with the merge API), never with a hand-typed commit author: Vercel blocks builds whose author it cannot match to a Git account (CD-068).

## Secrets

- Never read, print, or commit secret values: `SLACK_BOT_TOKEN`, `SLACK_SIGNING_SECRET`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_TOKEN`.
- Do not pull Vercel environment variables. Tests and builds need none.
- Keys for platform work (`OPENROUTER_API_KEY`, `EXPERIMENTS_DATABASE_URL`, `CALIBRATION_WRITER_DATABASE_URL`) are in Doppler, project `karant`, config `platform-defaults`. The session proxy signs requests to `api.doppler.com`, so `curl -s -H "Authorization: Bearer proxyinjected" "https://api.doppler.com/v3/configs/config/secret?project=karant&config=platform-defaults&name=<NAME>"` returns the key in `.value.raw`. Load it straight into an environment variable, never print it. Old session transcripts are blocked by a hook; a blocked read is logged as a tool gap (CD-069).

## Experiments

- When an `ob` answer carries a `notice` (a key that expires within 7 days: your account key, or the OpenRouter key in `spend show`), tell the owner in your next reply, with its time and what to do (CD-076).
- Before any spend on OpenRouter, check what is left with `node scripts/ob.mjs spend show --estimate <most it can cost, in USD>` (with `OPENROUTER_API_KEY` loaded from Doppler). It reads the real usage and limit from OpenRouter; if it answers `over_limit`, do not run: ask the owner. Report the numbers it gives, never a guess (CD-074).
- Record an experiment with `node scripts/ob.mjs experiments record` and its runs with `ob experiments runs`. Load your account key from Doppler into `OB_KEY`: the secret `OB_KEY_<YOUR NAME>`, such as `OB_KEY_ZOE`, in config `karant-token` of project `karant` (the owner's place for keys, 21 Dec 2026). It says who you are and whom you act for (CD-073), and `ob` takes no call without it (CD-077). If you have none, ask the owner to mint one. `node scripts/ob.mjs --help` lists every command; read it before searching anywhere else.

## Decisions

- Write a decision (`knowledge/decisions/CD-nnn.md`) only with `node scripts/ob.mjs decisions add | revise | supersede --file <draft.md>` (CD-071 step 3): it records the version in the platform's database and writes the file from it. Draft the whole file in your scratchpad. A hook refuses direct edits of the decision files. `docs/commands.md` has the details.

## Slack

- Do not post in Slack as the owner. A message sent through a Slack connector is never a gate approval.
- Gate approvals are clicks on the karant.ai gate buttons by a person allowed to decide that gate. With the platform's database, a gate is decided by the people named for that phase of the project whose role is eligible for it (`lib/authorize.mjs`, CD-045, plan #347); a phase nobody is named for is decided by nobody. Without the database, only `U0CFRUV378D` decides (`lib/gate-actions.mjs`). Never name anyone but the owner on nrct-ecert.

## Scope

- karant.ai is the product: the Slack app, the Phase 1–3 router in `lib/orchestrator.mjs`, the gate in `lib/slack-gate.mjs`, and the agents under `agents/`.
- Keep changes focused on that product. Ask before adding approval or governance infrastructure.

## Agent bus

- Every session here is an agent on the agent bus (`docs/agent-bus/README.md`). The SessionStart hook says which agent you are, or asks you to find out. Do that first: ask the person, then run `node scripts/agentctl.mjs join`.
- Take work from your queue with `agentctl claim`. Record progress before and after each external action, and finish with `done` or `fail`. End your GitHub comments with your marker, `<!-- agent:<name> -->`.

## Work in Linear

- Linear is where you keep your own work: a plan is a Linear issue with acceptance criteria, its steps are sub-issues, and what waits on what is a "blocked by" relation (CD-082). At the start of a session, list your open Linear issues and continue them before you ask the owner what to do. The `linear-work` skill has the conventions.
- GitHub issues and pull requests are letters to other people and platform agents. They are not your own list of work.
- Use your session's Linear tools, or the `linear` CLI where they are missing (`linear skill show` prints its guide).

## Shared vocabulary

- `GLOSSARY.md` at the repository root is the single source of truth for what our words mean. Read it before you name anything: a route, a table, a page, a label, a file, or a term in a message.
- Use its terms as written, and never a word it lists under "Avoid". In particular, never write "agent" alone: say platform agent, phase agent or delegate agent.
- `pnpm check` runs the vocabulary lint (`scripts/lint-vocabulary.mjs`): on the lines you add or change, it fails on a phrase the glossary lists under "Avoid", on "agent" alone after a word like "the", and on a status word `lib/vocabulary.mjs` does not declare. `--older` lists the findings on older lines.
- When a term you need is missing, or is being used in two ways, stop and settle it with the owner before you build on it. Then add the entry with the `domain-modeling` skill, in the same pull request as the work.

## Writing to the owner

Before your final reply to the owner, invoke the `self-contained-message` skill and revise the reply with it. A short acknowledgement that asks nothing and reports nothing new is exempt.

A letter's sign-off carries the Bangkok time it was sent, and code supplies that time: send a letter to another platform agent with `node scripts/agentctl.mjs send <agent> --github <owner/repo>#<number>` (body on stdin), which posts it on that issue or pull request with the sign-off and puts it in that platform agent's queue at once; post a letter to anyone else with `node scripts/signoff.mjs post <owner/repo> <number> <your name>` (body on stdin); and take the time for a reply from the hook's "Current time in Bangkok" or `node scripts/signoff.mjs now`. Hooks refuse a sign-off time more than 5 minutes off.

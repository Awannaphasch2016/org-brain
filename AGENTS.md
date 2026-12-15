# Operator notes

- Read `node_modules/eve/docs/` before changing Eve APIs. This agent targets eve `1.0.0-rc.7`.
- Do not add a root `agent/` directory. The Specification Agent lives at `agents/specification/agent/`.
- Do not commit PDF binaries, tokens, or `{ auth: null }`.
- Do not merge pull requests from agent tools. The GitHub client rejects any `/merge` request.
- Reusable guidelines stay project-agnostic. Project requirements live under `projects/`.
- `pnpm prepare:knowledge` packages approved knowledge into the sandbox seed. It does not copy `projects/`.
- Each step agent's instructions, skills, subagents, model and reasoning effort come from the harness registry (`harness/README.md`). An agent's own rules are in `agents/<agent>/agent/core.md`; do not add an `agent/instructions.md` or an agent-local skill. After changing `harness/` or a `core.md`, run `pnpm prepare:harness` and commit what it writes.
- `pnpm build` skips sandbox prewarm so it runs without Vercel credentials. Deploy with `pnpm build:release` or the `vercel.json` build command.
- Vercel builds a preview of the app only when the commit message contains `[preview]` (`scripts/vercel-ignore-build.sh`, issue #441). Production builds of `main` are unchanged. Vercel cost work is tracked in issues labelled `cost-optimizer` (#440); comment there before changing `vercel.json`, the ignore script or Vercel build settings.
- `pnpm build:agents` (part of `pnpm check`) also builds each agent as Vercel does, up to its sandbox templates, with Vercel's token set empty. Eve checks the agent's sandbox graph there, so a graph Vercel would refuse fails the check. It never makes a sandbox.
- The organizational brain is `knowledge/` (`knowledge/README.md`). Platform rules: `knowledge/engineering/`. Platform lessons: `knowledge/lessons/` L-101 and up. `pnpm knowledge:report` lists the standards no code enforces.
- Platform agents have email through AgentMail: the `agentmail` CLI and skill are on every machine (`cloud-env/updates/0002-agentmail-cli.sh`). A platform agent's own email and Slack member account (its agent identity) are managed with `scripts/agent-identity.mjs` (`docs/agent-identity/README.md`). Never use the owner's Gmail for an agent's mail.
- Credentials: `secrets/registry.json` lists every integration and secret name, with no values, and `node scripts/secrets.mjs` checks, lists and injects them (`docs/secrets/README.md`). A new secret is added in Doppler by the owner, then its name goes in the registry.

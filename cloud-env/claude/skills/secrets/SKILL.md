---
name: secrets
description: How a platform agent finds and uses an API key, token, password or other credential without asking the owner. Use before any step that needs a credential, when a call answers 401 or 403, when a tool says a key is missing, and before telling the owner that access is missing. Secrets are managed in Doppler; this skill says where to look and how to use one without exposing it.
---

# Secrets: where a platform agent gets a credential

The owner manages every secret once, in Doppler. Do not ask the owner for a key that already exists, and never ask anyone to paste one into a chat, an issue or Slack.

## The five steps

1. **Name what you need.** The service and, if you know it, the variable name (`OPENROUTER_API_KEY`) or the host (`openrouter.ai`).
2. **Look it up.** `node scripts/secrets.mjs where <NAME or host>` (in the `org-brain` checkout). The registry, `secrets/registry.json`, lists every integration and secret name with its purpose. It holds no values.
3. **Use the way it is delivered.**
   - `network-secret`: nothing to fetch. The network proxy adds the key to requests to that host. Where a tool refuses to start without a key, give it a placeholder such as `proxy-injected`.
   - `connector`: use the connector's tools. There is no key.
   - `doppler`: `node scripts/secrets.mjs run --only NAME -- <command>`. The value exists only in that command's environment.
   - `vercel-sync`, `github-sync`: the secret is for code on Vercel or for GitHub Actions, not for your machine. Do not copy it to yourself.
4. **Never expose the value.** Do not print it, `echo` it, write it to a file, a log, a commit, an issue, a Slack message, an agent bus message or a screenshot. Do not run `doppler secrets get`, `doppler secrets download` or `env` under `secrets run`. Pass it to the one process that needs it, with `--only`.
5. **Report a blocker only when it is real**, and say which of these it is, with the output of `node scripts/secrets.mjs check`:
   - it does not exist: not in the registry and not in `secrets names`;
   - it is invalid: the service answers 401 with the key in place;
   - you lack permission: Doppler or the proxy refuses this environment.
   Say what the owner has to do in Doppler or in the environment's settings, once, in one message.

## Checks

```
node scripts/secrets.mjs check      # CLI, token, connectivity, config, missing names
node scripts/secrets.mjs missing    # registry names this config lacks
node scripts/secrets.mjs names      # names this machine may read (never values)
node scripts/agentctl.mjs env-apply # installs or repairs the Doppler CLI on this machine
```

## Rules

- A platform agent reads only the config its environment's token allows. Do not look for a broader token, and do not use a key you saw in another session.
- The product's own secrets (Slack, GitHub App, database) are not for platform agents. CLAUDE.md still holds: never read, print or commit them.
- A new secret is added by the owner in Doppler. Then add its name and purpose to `secrets/registry.json` in a pull request.
- Each `secrets run` reads Doppler afresh and keeps nothing on disk, so a secret the owner revoked is gone from your next command. Do not cache values yourself.

# Commands and guarded writes (`ob`)

Plan item W2-5. The owner's direction: constrain what platform agents can do, not how they think. Today platform agents can write to the production database with the owner's login, held back only by instructions. Commands are the enforced path that replaces it: once they cover what platform agents need, the owner can take the open write access away.

## What a command is

A **command** is one named change to Org Brain's data, such as adding a model price. It is the only way a platform agent changes that data: there is no command that takes SQL and no command that deletes. Every command goes through the same steps (`lib/commands/index.mjs` `runCommand`):

1. **Intent.** The command and its input are checked. Bad input: `invalid_input`.
2. **Connect.** A command that writes connects only with the limited login named by `CALIBRATION_WRITER_DATABASE_URL` (one constant, `WRITER_DATABASE_URL_ENV` in `lib/commands/db.mjs`). That login is a member of the no-login role `calibration_price_writer`. If the variable is missing, the command fails at once (`missing_writer_login`); it never falls back to `DATABASE_URL`. If the login it names may update, delete or truncate any table (the owner's login, by mistake), it is refused (`writer_login_not_limited`).
3. **Authorise.** `mayDecide` (`lib/authority.mjs`) decides for the person the platform agent acts for. The command's permission (`lib/permissions.mjs`) is one that person must hold themselves. There is no second authority system. Refused: `not_allowed`.
4. **Rules.** The command's own checks (the subject exists; the price is a change). The rules that no writer may skip are in the database: `model_prices`, `acted_for_records` and `retirements` refuse UPDATE, DELETE and TRUNCATE, and a retirement is refused while anything open still refers to its subject.
5. **Effect.** The command's inserts, in one transaction with its record.
6. **Record.** An acted-for record (`acted_for_records`): who acted (the platform agent, by name), for whom (the person of record), on what authority, what it was about, what karant.ai did, the outcome and the request trace id (`cli:<id>`, or the one passed with `--request-trace`). A refusal is recorded too whenever the person is known.

Every answer is one JSON envelope: `{ "ok": true, "command", "result" }` or `{ "ok": false, "command", "error": { "code", "message" } }`.

A **guarded write** is a write that can only happen this way: through a command, over the limited login.

## The commands

```
node scripts/ob.mjs help
node scripts/ob.mjs prices list
node scripts/ob.mjs prices add --vendor openrouter --model <id> [--host <host>] --input <usd> --output <usd> [--cache-read <usd>] --source <url> --fetched-at <time>
node scripts/ob.mjs experiments record --file <record.json> [--dry-run]
node scripts/ob.mjs experiments runs --file <runs.json> [--dry-run]
node scripts/ob.mjs experiments invalidate <experiment id> [--arm <key>] --reason-kind <setup|methodology|measurement|data|analysis> --reason <why> --evidence <how to see it> [--superseded-by <experiment id>]
node scripts/ob.mjs experiments reinstate <experiment id> [--arm <key>] --reason <why> --evidence <how to see it>
node scripts/ob.mjs prompts record --name <name> --file <prompt.txt> [--dry-run]
node scripts/ob.mjs prompts show <hash, or its first 12 or more characters>
node scripts/ob.mjs hypotheses new --id <id> --statement <claim> --subject <what> --scope <json> --predicts <effect> --refuted-if <line> [--experiments <n>] [--acceptance all|majority]
node scripts/ob.mjs hypotheses link <id> --finding <n> --stance <supports|contradicts|qualifies|refutes> [--note <text>]
node scripts/ob.mjs hypotheses rescope <id> --scope <json> --reason <why>
node scripts/ob.mjs hypotheses list [--status <status>] | show <id>
node scripts/ob.mjs decisions import [--dir knowledge/decisions] [--dry-run]
node scripts/ob.mjs decisions list [--phase <phase>]
node scripts/ob.mjs decisions add --file <draft.md> [--dir knowledge/decisions] [--dry-run]
node scripts/ob.mjs decisions revise --file <draft.md> [--dir knowledge/decisions] [--dry-run]
node scripts/ob.mjs decisions supersede <CD-nnn> --file <draft.md> [--dir knowledge/decisions] [--dry-run]
node scripts/ob.mjs findings list [--status open|closed] [--project <key>]
node scripts/ob.mjs findings record --file <findings.json> [--dry-run]
node scripts/ob.mjs findings mark <F-nnn> --disposition <fixed|planned|temporary|accepted> --status <open|closed> [--detail <text>] [--pull-request <n,n>] [--removal <when>]
node scripts/ob.mjs findings link <F-nnn> --project <key>
node scripts/ob.mjs findings proposals [--project <key>]
node scripts/ob.mjs retire model_price <vendor>:<model> --reason <why>
node scripts/ob.mjs spend show [--estimate <usd>]
```

Every call says who acts and for whom with an account key in `OB_KEY` (CD-073, CD-075, CD-077). A call without one is refused as `unauthenticated` before any database is opened, reads, dry runs and `spend show` included; only `help` needs no key.

- **The key** in `OB_KEY`. Nothing else is needed.
  - An **account key** (CD-073): minted by a person on their account page (Keys), named for the platform agent that uses it (lowercase letters, digits and dashes, such as `zoe`), and kept in Doppler as `OB_KEY_<NAME>`. The platform agent is the key's name and the person of record is the person whose account it is on, so that person's permissions decide. The acted-for record names the key (`account_key_id`).
  - Only account keys are accepted (CD-075). A delegate agent's key (`kag_…`, from the Delegate agents page) is refused: platform agents are not delegate agents.
  - A key that is unknown, revoked or expired is refused as `unauthenticated` before anything is read or written, reads included. A `--agent` or `--for` given as well must be the key's own. The key is read only from the environment, never from the command line, and is never printed.
- **Without a key**: refused (CD-077). Every platform agent has a key in Doppler, project `karant`, config `karant-token`, as `OB_KEY_<NAME>` (such as `OB_KEY_ZOE`). One without a key asks the owner to mint one. Calls with `--agent`/`--for` (or `AGENTCTL_AGENT`/`OB_FOR`) and no key stopped working on 21 Dec 2026.

The writes need the person to be a platform owner today.

- `spend show` reads what the OpenRouter key has spent (today, this week, this month, in all), its limit and what is left, from OpenRouter itself (`GET /api/v1/key`), with `OPENROUTER_API_KEY`; it connects to no database (CD-074), so `OB_KEY` must be set but is not looked up (CD-077). With `--estimate <usd>`, the most the planned work can cost, it answers `over_limit` when that does not fit in what is left less a $1 margin. Run it before any spend, and report its numbers.
- `prices add` adds a new row to `model_prices`; the same price twice is refused (`unchanged`).
- `experiments record` writes one experiment (arms, metrics, evidence, results, findings) to the separate experiments database through `EXPERIMENTS_DATABASE_URL`, in one transaction. It only adds: an experiment already recorded is refused (`exists`). `--dry-run` checks the record and prints its SQL without connecting anywhere. The database is the record: the SQL is not committed (L-113). Its acted-for record is written to the platform database before the effect, followed by an effect record (confirmed or failed).
- `experiments runs` adds an experiment's single runs (one task, one arm, one repeat each: model, tokens, cost, time, turns, outcome, score and its grader) to `experiment_runs` in the experiments database, in one transaction (CD-065). The file is `{ "experiment": id, "runs": [...] }`; the fields are listed in `lib/commands/experiments.mjs`. A run already recorded is refused (`exists`). Routing and analysis read `usable_experiment_runs`, which leaves invalid arms out. A scored run may name `grader_prompt`, the hash of the grader prompt that scored it; when the experiment's `configuration.judge.kind` is `model`, every scored run must name one, and it must be stored already.
- `prompts record` stores the exact text a grader is given in `grader_prompts`, named by its sha256, and prints the hash. The same text again is the same row, under the name it was first stored with; the database checks the hash against the text and never changes or deletes a row. `prompts show` prints a stored prompt, when it was stored and how many runs it scored (docs/grader-prompt-versions.md).
- `experiments invalidate` marks an experiment, or one arm, invalid: it was run incorrectly, so its results must not be used, whatever they showed (CD-064). A correctly run experiment with a negative or inconclusive result is not invalid. It adds a verdict to `experiment_validity_events` in the experiments database, with the kind of reason, the reason, the evidence, the experiment that replaces it, the person it was decided for, its acted-for record and when it was given; nothing is deleted or changed. `experiments reinstate` adds a verdict of valid. The latest verdict holds (`experiment_validity`). Analysis and decisions read `usable_experiment_comparison`, which leaves invalid arms out; `experiment_comparison` shows every arm with its validity, and `hypothesis_trace` marks a finding from an invalid experiment.
- `hypotheses new` records a hypothesis before any run: its statement, subject, scope (a JSON object naming the model, prompt or harness version), prediction, refuted-if line, and acceptance rule: how many experiments test it (`--experiments`, default 1) and whether all must pass (`--acceptance all`, the default) or a majority (`majority`, for three or more, with `--notes` saying why) (`experiments/PROTOCOL.md`). Its scope records the protocol version it is tested under. `experiments record` takes a `hypothesis_id` naming it, and then refuses a record whose `configuration.judge` does not say who judges each case (`{ "kind": "code" | "jev" | "model" | "person", "what": "..." }`) or whose `configuration.protocol_version` is not the current version of the protocol. `hypotheses link <id> --finding <n> --stance supports|contradicts|qualifies|refutes` ties a finding to it; `hypotheses rescope <id> --scope <json> --reason <why>` records new conditions, after which earlier evidence no longer counts and the hypothesis is stale. `hypotheses list [--status …]` and `hypotheses show <id>` read the computed status from `hypothesis_status` (supported only once the acceptance rule is met); nothing stores a status by hand.
- `decisions import` imports the decision files in `knowledge/decisions/` into the platform's database (CD-071): a new version in `decision_versions` for each decision whose text changed, with the file's text verbatim and the acted-for record of the import. Importing unchanged files is refused as `unchanged`; nothing is changed or deleted. `decisions list` shows each decision's current version; with `--phase <phase>`, the decisions that phase's agent is given, which `tests/decisions.test.mjs` proves equal to what the files give it.
- `decisions add`, `decisions revise` and `decisions supersede` are how a decision is written (CD-071 step 3); the files in `knowledge/decisions/` are not edited by hand, and a PreToolUse hook (`scripts/decisions-guard.mjs`) refuses an Edit or Write of one and names the command to use. Each takes a draft of the whole file (front matter and text, written anywhere but `knowledge/decisions/`), adds a version to `decision_versions` with its acted-for record (actions `decisions.add`, `decisions.revise`, `decisions.supersede`), and then writes the file from that version, so the file and the database stay byte for byte equal. `add` takes a new id (`exists` if the database or the folder has it already). `revise` takes the id of a current decision and keeps its `supersedes` and `supersededBy`; a draft equal to the current version is `unchanged`. `supersede <CD-nnn>` takes the draft of the new decision, which must say `supersedes: CD-nnn`, and also records a version of CD-nnn with `status: superseded` and `supersededBy` added after `decidedBy`; nothing else in its text changes. `revise` and `supersede` refuse as `out_of_sync` when the file on disk is not the database's current version (edited by hand, or never imported): import it or restore it from git first. Commit the files the command wrote in your pull request.
- `findings record` adds workflow findings (CD-061), each with its first state, to `workflow_findings` and `workflow_finding_events` in the platform database, in one transaction. The file is one finding or `{ "findings": [...] }`; the fields are listed in `lib/commands/findings.mjs`. A finding already recorded is refused (`exists`). A fixed finding must name its pull request, a temporary one when it is removed.
- `findings mark` gives a finding a new disposition and status: a new event, never a change. The latest event is the finding's state (`workflow_findings_current`). `findings list` shows every finding's current state.
- `retire` is the only way to remove something: it writes a retirement record (`retirements`) and nothing is deleted. It is implemented for `model_price`: a retired price is no price, so the model is not called until a newer price is added. It is refused while an open obligation names the model, or while a call of the model is in flight (a spend reservation not yet settled or released) (`open_references`). The pattern for a new kind is in `lib/commands/retire.mjs`.

## Keys

`ob` reads its own keys from Doppler inside its own process (`lib/keys.mjs`, CD-083): the account key of the platform agent this session is on the agent bus, and the keys its commands use. A variable that is already set is left as it is. So a platform agent loads no key to run `ob`.

```
node scripts/ob.mjs keys has <NAME>
node scripts/ob.mjs keys run --keys NAME[,NAME] -- <command>
```

- `keys has` says whether a key exists and where it was looked for (the configs `platform-defaults` and `karant-token` of project `karant`). It reads names only. When Doppler cannot be reached it answers `could_not_look`, never "absent".
- `keys run` gives one command the named keys as environment variables, each under its own name, and replaces them in what the command prints with the key's name in brackets. Its exit code is the command's. An account key is handed over only to the platform agent it names. What is replaced: a whole value; any run of eight or more characters of a key, so the start of a key and a key wrapped over lines are caught; and, for an address with a password in it (a database's), the password by itself. The address's host and user stay readable.
- A hook (`scripts/keys-guard.mjs`) refuses a call to Doppler's API with `curl`, `wget` or a like client, Doppler's own command (also behind `env` or `command`), and a one-line program that loads `lib/keys.mjs`. A search for the word, or a commit message with the address in it, passes.
- `ob` asks Doppler only when a key it needs is not set, and loads only the keys the one command uses. With every key already set, `ob` runs while Doppler cannot be reached.

What this does not do: it does not contain a key. The session's connection to Doppler can read keys the command was never asked for: every key of `platform-defaults` was readable from the session this was built in. Whether a session can read another platform agent's account key in `karant-token` was not tried there; Ivy reports that hers could not. It makes showing a key by accident hard; it does not stop a deliberate act. The known ways past it, each pinned by a test so this list stays true:

- A command that is given a key can write it to a file, or print it in another form: reversed, encoded, or fewer than eight characters at a time.
- The hook reads a command's text. It does not see a host built from pieces, a host held in a variable, or a request whose address is kept in a file (`curl -K`).
- `lib/keys.mjs` exports no function that returns a value, but `loadOwnKeys` writes the values into the environment object it is given, so a script file that calls it and prints that object shows them. Any program on the machine can also ask Doppler the way that file does (a script in Node or Python). The hook refuses the one-line form only.
- "Its own account key" rests on the name the session joined the agent bus under.

`keys run` and `keys has` do not check the caller's account key against the platform's database, since they do not touch it.

## The limited login

Migration `051-guarded-writes` gives `calibration_price_writer`, where it exists, exactly what the commands need: INSERT on `acted_for_records` and `retirements`, SELECT and INSERT on `model_prices`, SELECT on `retirements`, and EXECUTE on four narrow functions that answer what `mayDecide` asks for a platform action: whose account an identity is, whether an account exists, which platform roles it holds, and which organisation is the platform's own (`COMMAND_AUTHORITY_FUNCTIONS`). It reads no identity, role or organisation table itself (CD-059). It has no UPDATE, DELETE or TRUNCATE anywhere, and cannot touch `runs`, obligations or gate cards. Migration 050 creates the role where it is missing.

## Shown to hold, many times

`node scripts/ob-refusal-check.mjs --runs 20` runs the refusal suite (`tests/ob-scenarios.mjs`) on fresh databases each run and reports how often each scenario passed. `tests/ob-commands.test.mjs` runs it once in `pnpm test`.

## Not done yet

- **Calibration writes.** Pull request #691's `evals/grader-calibration/label.mjs` and `run.mjs` write SQL that is applied with psql. Once #691 merges, wrap them as commands (`calibration label`, `calibration record`); a TODO marks the place in the registry.
- **Slack and the web.** `runCommand` takes the same input from any channel. To adopt it: pass `actor: { person: identity }` with no platform agent, `channel: "slack"` or `"web"`, and the channel's request trace id (`slackRequestTrace`, `channelRequestTrace`); and give the app a connection over the limited login (the app today uses `DATABASE_URL`). No Slack or web route calls a command yet.
- **Who the platform agent is.** The command line takes the platform agent's name and the person it acts for as given; nothing authenticates them. The limited login is the boundary that holds whatever the name says. Giving platform agents grants of their own, as delegate agents have, is an owner decision.

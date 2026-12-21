# Plan: record each grader prompt version, linked to its runs

Status: the first step is built (work item 1916; Zoe approved the plan on the bus, 22 Dec 2026). The steps under "After the first step" are not.

**One change from the plan.** The plan required every new scored run to name its grader prompt. A run scored by a script has no prompt, so the rule is narrower: when the experiment says a model judges its cases (`configuration.judge.kind` is `model`), each scored run names a stored grader prompt; otherwise naming one is optional. `ob experiments runs` enforces it, not a database constraint. The database also checks that each hash is its text's own sha256.

The owner's request: store each version of a grader's prompt in the database and link it to the runs it graded, so that any result can be traced to the exact prompt that produced it.

## Where grader prompts live today

"Grader" is the glossary's word for any scoring step that judges work (GLOSSARY.md, **Grader**); "judge" and "reviewer" are on its avoid list. Found by searching `harness/`, `lib/`, `agents/`, `evals/` and `experiments/` on `main` at 553aca7.

| Grader | Prompt text lives in | Version recorded today | Linked to its runs today |
| --- | --- | --- | --- |
| 4 loop and unbound graders: `web-design-spec-grader`, `figma-design-grader`, `srs-grader`, `code-grader` | `harness/subagents/<name>.md` plus the shared method `harness/skills/web-app-grader/SKILL.md` | A fingerprint (`lib/grader-fingerprint.mjs`): sha256 over each source's sha256, the model and reasoning effort. Only hashes are stored, never the text. | Calibrations, yes: `grader_calibrations.fingerprint` and `calibration_verdicts.harness_fingerprint` (platform database). Production grading rounds, no: a run of a step records only its variant's harness fingerprint (`lib/step-execution.mjs:80`). |
| 3 fixed graders: `srs-verifier`, `architecture-verifier`, `build-reviewer` | `agents/<agent>/agent/subagents/<name>/instructions.md`, the guidelines under `knowledge/guidelines/` they load, and generated company knowledge (`generated/company-knowledge/<phase>.mjs`) | Same fingerprint | Same as above |
| Agent Playground's verifier | `srs-verifier`'s texts plus a playground note, the reply shape and the extra instructions a person types (`lib/agent-playground.mjs:118`) | None | The run's settings, including the typed text, are kept inline with the run (`playground.run` note, `attrs.settings`); the assembled prompt is not. |
| Experiment graders, such as claim-attack-v1's grader that checked whether a review named the real gap | In the session that ran the experiment only | None | `experiment_runs.grader` is free text; the arm's `configuration` keeps a one-line summary, not the prompt. |

Not graders: `evals/knowledge` and `evals/stop-policy` are scored by scripts, with no model judging.

**The gap.** For the 7 platform graders, the text of any version can be found again only if someone knows the commit it came from; the database holds hashes. For experiment and playground graders, nothing durable holds the exact prompt. Production grading rounds do not record which grader version graded them at all.

## The smallest thing that closes it

### One table, in the experiments database

```sql
-- Each exact text given to a grader, stored once and named by its hash.
create table if not exists grader_prompts (
  hash text primary key check (hash ~ '^[0-9a-f]{64}$'),  -- sha256 of text, UTF-8
  name text not null check (length(btrim(name)) between 1 and 200),  -- e.g. srs-verifier, claim-attack-v1/gap-grader
  text text not null check (length(text) between 1 and 200000),
  created_at timestamptz not null default clock_timestamp()
);
-- Added only, never changed: the same append-only triggers as experiment_runs.
```

The key is the text's own hash, so recording the same text twice is a no-op, and a hash in any row or file finds its text again. The model and reasoning effort are not part of it: runs already record their model.

### Runs point at it

```sql
alter table experiment_runs add column if not exists grader_prompt text references grader_prompts (hash);
```

Runs already recorded keep a null `grader_prompt`. `experiment_runs` is append-only, and adding a column changes no row. The view `usable_experiment_runs` is dropped and made again, so it shows the new column.

### One `ob` command, and one option

- `ob prompts record --name <name> --file <path>`: reads the file, computes the sha256, inserts the row if it is new, and prints the hash. Running it twice prints the same hash.
- `ob prompts show <hash>`: prints the name, the creation time and the text.
- `ob experiments runs` takes `grader_prompt` on each run and refuses a hash that `grader_prompts` does not hold.

### What a grader's prompt is

It is the exact text the grader receives, assembled the way the platform assembles it: for a platform grader, its sources in `GRADER_SOURCES` order. One helper builds that text, and both the calibration runner and production use it. The existing fingerprint stays as the calibration key; it can be computed from the same texts.

## After the first step (each one presented separately, nothing built yet)

1. **Experiment graders** record their prompt before any run (the next attack-step test, hypothesis `attack-step-doer`, would be the first).
2. **Calibrations** (`evals/grader-calibration/run.mjs`) record their grader's prompt and write its hash next to the fingerprint.
3. **Production grading rounds** record the grader's prompt hash on each round, which closes the "which version graded this" gap for real runs.
4. **The Agent Playground** records the assembled verifier prompt of each run.

## Questions to settle first

1. **Which database.** Experiment runs are in the experiments database; calibrations and production rounds are in the platform database. My recommendation: start in the experiments database (where `ob` writes, and where the next experiment runs), and let the platform tables carry the hash as text, with no cross-database foreign key. The alternative is one table in each database, holding the same rows.
2. **The term.** "Grader prompt" (the exact text a grader receives) is not in GLOSSARY.md yet, and "version" there means the fingerprint, which includes the model. I propose adding **Grader prompt** with the `domain-modeling` skill in the same pull request that builds the table, after Zoe agrees with the meaning.

Estimated size of the first step (my estimate, not measured): the table and column in `experiments/schema.sql`, the `ob prompts` command with tests, and the `grader_prompt` option on `ob experiments runs`, in one pull request. Nothing in it calls a model, so it costs nothing to run.

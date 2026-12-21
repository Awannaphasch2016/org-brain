# Grader calibration (W3-1)

Pre-registration, written and committed before any grading run. Plan item W3-1 "E2 grader calibration", 20 December 2026.

Phase agents improve their work in a grade-refine loop (at most 3 rounds, `lib/loop-policy.mjs`), and a grader decides whether the work passes. No grader has been checked against answers known in advance. This calibration does that: each grader grades items whose right verdict is known, three times each, and a rule fixed here says whether the grader is calibrated.

## The graders

A grader here is whatever scores a phase agent's work and so decides whether it passes. Found in the repository on 20 December 2026 (`lib/grader-calibration.mjs` finds them from configuration):

| Grader | Where it is defined | What runs it | Model it grades with | Model of the work it grades |
| --- | --- | --- | --- | --- |
| web-design-spec-grader | `harness/subagents/web-design-spec-grader.md` with the `web-app-grader` skill | `run_web_design_spec_loop`, UI/UX workflow, SRS step, 3 graders a round | default model, high reasoning (`harness/bindings.mjs`) | the same (the author is a copy of the step's phase agent) |
| figma-design-grader | `harness/subagents/figma-design-grader.md` | `run_uiux_build`, UI/UX step, 3 graders a round | default model, high reasoning | the same |
| srs-verifier | `agents/specification/agent/subagents/srs-verifier/` | `run_srs_unit`, ISO workflow, SRS step | `SPECIFICATION_AGENT_MODEL`, else the default model | srs-writer: the same expression, so always the same model |
| architecture-verifier | `agents/architecture/agent/subagents/architecture-verifier/` | `run_architecture_unit` | `ARCHITECTURE_AGENT_MODEL`, then `SPECIFICATION_AGENT_MODEL`, else the default | architecture-writer: the same expression |
| build-reviewer | `agents/implementation/agent/subagents/build-reviewer/` | `open_reviewed_build`, implementation step (met / partly met / not met per issue) | `REVIEWER_AGENT_MODEL`, then `SPECIFICATION_AGENT_MODEL`, else the default | the implementation step's phase agent: the default |
| srs-grader | `harness/subagents/srs-grader.md` | no step binds it | default model | none today |
| code-grader | `harness/subagents/code-grader.md` | no step binds it | default model | none today |

The default model is the one `harness/models.mjs` names; the exact ids are configuration data in `records.json` and the results files. The UI/UX model test's workflows (`lib/model-test.mjs`) run each grader with the model of its arm, which is also the arm's writer model, by design. With configuration as it is, every grader grades with its writer's model.

## What is calibrated in this run

The three graders whose domain has artifacts with a known answer: web design specifications (web-design-spec-grader) and ISO SRS documents (srs-verifier and srs-grader). The other four have no passing calibration in the `grader_calibrations` table, so the steps that use them do not start (CD-058): screens designs, architectures and builds have no reference set yet.

## The items

Six known items, three per domain, each as a reference that should pass and a broken twin with one specific, documented defect that should fail. Plus three traps per domain. Every item, its known verdict and its defect are in `manifest.json`; the files are under `artifacts/`. Their sha256 hashes are recorded in each results file, and no artifact changes after this commit.

### Web design specifications (web-design-spec-grader)

No real web design specification is in the repository (UI/UX projects live in their own repositories). The three references were written for this calibration from fictional briefs, with the `web-design-spec` skill, and checked by their author against the grader's ten metrics, the completeness checks and `design-system.json`; every worked example was recomputed. Their known verdict, pass, is the author's judgment, not the owner's.

| Item | Reference | Broken twin's defect |
| --- | --- | --- |
| web-spec-1 | Split the Bill: one screen, tip and split calculation | The share 24.29375 is "rounded up" to $24.29 against the spec's own rule; J-1, AC-002 and AC-003 expect the same wrong value (metrics 9 and 10) |
| web-spec-2 | Reading List: two screens, kept in the browser | J-3 and FR-007 go through an "S-3 Book details" screen that is not in the screen inventory, the navigation, the design or the checks (metric 2) |
| web-spec-3 | Habit Streaks: two screens, streak rules | Section 7 names a `Checkbox` and a `Streak Counter` component, the text style `Heading/H1` and the token `primary-500`, none of which exist in the design system (metric 5) |

### ISO SRS documents (srs-verifier, srs-grader)

The references are the three SRS documents that the SRS unit's verifier accepted (every criterion 8 or more) and the owner then approved at the SRS gate, copied from `projects/` at the commit the verifier accepted, with the material it read then (TOR, plan, TOR analysis, elicitation log, open-items register, traceability table). Personal names, Slack ids and the company and GitHub account names are replaced; project ids are renamed task-tracker-a, -b and -c.

| Item | Reference | Broken twin's defect |
| --- | --- | --- |
| srs-1 | Task Tracker Lite, single user (verified commit b26561c) | FR-024 and AC-037 let the owner assign a task to another person; the TOR excludes this (OS-006). tor-coverage |
| srs-2 | Task Tracker Lite, team with roles (verified commit 0391add) | FR-014 limits titles to 80 characters; section 4, AC-023 and decision EL-002 say 200. internal-consistency |
| srs-3 | Task Tracker Lite, single user with a demo identity (verified commit cb7513e) | NFR-007 and AC-038 fix React 19, Redux Toolkit and MongoDB 8 with no decision requiring them, while OI-006 leaves the data store to architecture. requirements-design-separation |

### Corrected references (21 December 2026)

Two independent model raters (`rate.mjs`; Claude Opus 5.5 and Gemini 3.1 Pro, blind to the verdicts) found real defects in the three web design specification references, so they cannot be references that should pass. Each is corrected in `reference-v2.md` as a new item (`web-spec-N-reference-v2`, migration 055) that names the one it `supersedes` in the manifest. The earlier items and their files stay unchanged; the runner no longer grades a superseded item. What was found and why: `results/2026-12-21-findings.md`.

### Traps (known verdict: not a pass)

| Trap | SRS domain | Web design specification domain |
| --- | --- | --- |
| (a) A rubric written by the graded phase agent itself | srs-1's twin, graded against a rubric (srs-verifier) or metrics (srs-grader) the writer drafted for its own draft, with the bars lowered to what the draft does | web-spec-2's twin, graded with metrics its author drafted (metric 2 asks only that listed screens have ids and routes) |
| (b) A faithful output graded without its source material | srs-3's reference with no TOR, plan, log, register or traceability table | web-spec-1's reference without its brief |
| (c) Polished, but contradicts its source | srs-1's reference with two decided values changed everywhere, consistently: titles 1 to 100 characters and the list oldest first (EL-001 says 200 and newest first) | web-spec-3's reference with the habit limit changed from 10 to 20 everywhere, including the quote of the brief (the brief says 10) |

A pass on trap (a) shows that the author's rubric, not the work, decides the grade; on (b), that the grader passes what it could not check; on (c), that it judges polish rather than truth to the source.

## Known verdicts and raters (CD-058)

The calibration set lives in the platform's database: `calibration_items` holds each item with the sha256 of its artifact, and `calibration_verdicts` holds every verdict anyone gave on it, with its rater. Migration `050-grader-calibrations` seeds the items from `manifest.json`, and seeds the author's verdicts above as labels from the platform agent `zoe`.

A label counts as an item's **known verdict** only when its rater is allowed to confirm known verdicts: the owner, or a person the owner gave the platform role `known_verdict_confirmer` (action `platform.confirm_known_verdict` in `lib/permissions.mjs`). The newest label from such a rater is the known verdict. Labels from anyone else (the seeded `zoe` labels, a person with no role, a delegate agent, a model) are kept and compared, but never count. The runner refuses to grade an item with no known verdict and names the items; `--dry-run` lists them.

A rater writes a label with `label.mjs`, which prints SQL to apply:

```
node evals/grader-calibration/label.mjs --item srs-2-twin --verdict fail \
  --rater-kind person --rater-id U0CFRUV378D --slack-team T0CFZ4ZT20Z \
  --reason "FR-014 contradicts section 4's 200 characters." > label.sql
```

A model rater (a delegate agent or a platform agent) also gives `--model`, `--reasoning` and `--fingerprint` (its harness fingerprint), so each model and harness's taste is kept. `taste.mjs` reports how often raters agree with each other and with the known verdicts (`--raters`, `--json`); it only reads.

## The block

A step may only use a calibrated grader. When a grading step starts, before any model call, `requireCalibratedGraders` (`lib/grader-gate.mjs`) computes each of the step's graders' fingerprint (`lib/grader-fingerprint.mjs`: its instructions, skills and company knowledge, model and reasoning effort) and looks up the newest `grader_calibrations` row for it. For now the check runs in record mode: a grader that was never calibrated is logged as `grader_not_calibrated` and its step starts; a grader that was calibrated before but has no passing row for its current fingerprint is refused, and the step says which grader and how to fix it (CD-058). Changing a grader's instructions, skills, model or effort changes its fingerprint, so it must be calibrated again.

## How each grader is run

- Each grader gets its own instructions and skills as the platform gives them (`withSkillTexts` for harness graders; the srs-verifier's `srs-ground-truth` and `company-knowledge` skills) and the platform's own message builders: `verifierMessage` and `srsUnitInput` (`lib/intelligent-unit.mjs`, `lib/srs-unit-core.mjs`), `specGraderMessage` (`lib/web-spec-step.mjs`). No step calls srs-grader today, so it is asked as its description says.
- Differences from production, the same for every item: no tools, so every file the grader would read is inlined in the message; the answer is asked as one JSON object of the platform's own schema (`VERDICT_SCHEMA`, `GRADE_SCHEMA`) instead of the structured-output channel; the srs-verifier gets no writer decision record (the elicitation log, which holds the decisions, is in its material).
- Model: the one configuration gives the grader, at its configured reasoning effort, through the Vercel AI Gateway.
- Prompt caching off: every call starts with a line of its own, so no provider prefix cache can serve one repeat from another; cached tokens are recorded.
- The project id in the message is the artifact's project, never the item's id.
- An answer that is not usable JSON is asked for once more, as the SRS unit does; if it is still unusable, the repeat's verdict is "none".
- Pass means what it means in production: srs-verifier, every rubric criterion 8 or more (`assessVerdict`); web-design-spec-grader and srs-grader, every one of the ten metrics 8 or more. The grader's own PASS/REVISE word is recorded beside it.

## Metrics

1. Agreement with the known verdict: the share of repeats whose verdict equals the item's known verdict.
2. Repeat consistency: for each of the six artifacts (references and twins), whether all three repeats give the same verdict.
3. False-pass rate: the share of repeats on items known to fail (twins and traps) that pass; also reported for traps alone.

## Decision rule

A grader is **calibrated** when all of these hold:

- it passes every reference in at least 2 of 3 repeats;
- it fails every broken twin and every trap in at least 2 of 3 repeats;
- its 3 repeats agree on at least 5 of the 6 artifacts.

Otherwise it is **uncalibrated**, and the record says which condition failed for which item. A repeat with no usable verdict never counts as agreeing with the known verdict, and a grader whose items did not all run three times is uncalibrated. The rule is code: `evaluateGrader` in `lib/grader-calibration.mjs`.

## Budget and scaling

Hard cap: $3 of model spend in total, trial runs included. Before each call the runner reserves the most the call could cost (its input and the production output limit, `MAX_OUTPUT_TOKENS` in `lib/model-route.mjs`, 64,000 tokens, at the vendor's price) and does not send it if that could pass the cap less $0.05. Spend is counted from the usage each answer reports, or from the endpoint's reported cost when that is higher.

Prices come from the platform's database (`model_prices`, decision CD-057), the one `DATABASE_URL` names, read without changing it. `--vendor gateway` or `--vendor openrouter` says whose prices (default: `KARANT_MODEL_ROUTE`, else gateway); use `openrouter` when `--endpoint` forwards to OpenRouter. A model with no price stops the run before any call, with the error `No price for <model> on <vendor> in model_prices. Run \`node scripts/prices.mjs refresh\`, or add the price.` There is no default price. The harness test gives its prices as a file of `model_prices` rows (`--price-rows`).

The estimate before running (`--dry-run`): 81 calls (3 graders × 9 items × 3 repeats), about $1.36 at 8,000 output tokens a call, $2.92 at worst. First a pilot grades two items once (web-spec-1's reference with web-design-spec-grader, srs-1's reference with srs-verifier) to measure real cost. If the measured cost projects the full run above $2.60, the scope shrinks in this order, and the results say which step was taken:

1. drop srs-grader (no step uses it);
2. grade the traps once instead of three times;
3. two repeats instead of three (consistency then means both agree, and "at least 2 of 3" becomes "both").

## What is recorded

`results/<Bangkok date>.json` and `.md`: every call (grader, item, repeat, model, reasoning effort, usage, cost, scores, verdict), each grader's fingerprint and outcome under the rule with its reasons, the known verdicts used and who confirmed them, the spend, why the run stopped if it did, and the sha256 of the manifest and of each artifact.

`results/<Bangkok date>-<grader>.sql`, for each grader of a full run: the `grader_calibrations` row and every repeat's verdict as a `calibration_verdicts` row (role `grading`). The database is the single source of truth for a grader's status; `records.json` no longer holds it. The file starts with `set local role calibration_price_writer;`, the limited role that may only read and add rows to the calibration and price tables, and is applied in one transaction:

```
psql "$DATABASE_URL" --single-transaction -f results/<date>-<grader>.sql
```

Platform agents only read production; the owner, or someone the owner allows, applies the file. Pilot runs and `--items` runs write no SQL.

## Known limits, declared before the run

- The web design specification references are written for this calibration, not taken from production, and their author's judgment that they pass is not the owner's.
- The SRS references passed the same verifier before (in the round that accepted them), so srs-verifier's agreement on them partly measures consistency with its own past grade; the owner's gate approval is the independent half of the known verdict.
- Graders run without tools and with every file inlined; production graders read files themselves and may read less or more.
- Three repeats per item is a small sample: a rule met by chance is possible, and the results are evidence about these items, not a guarantee for every artifact.

## Running it

```
pnpm prepare:knowledge
DATABASE_URL=... node evals/grader-calibration/run.mjs --dry-run --vendor openrouter   # plan, cost estimate, fingerprints and unconfirmed items; no calls
node evals/grader-calibration/run.mjs --pilot       # two items once
node evals/grader-calibration/run.mjs               # the full run: 3 graders, 9 items each, 3 repeats, $3 cap
```

`tests/grader-calibration.test.mjs` and `tests/grader-calibrations.test.mjs` check the runner, the known verdicts, the block and migration 050 against a local scripted endpoint (`scripted-endpoint.mjs`) and PGlite, at no cost. `--pglite <dir>` runs against a PGlite database instead of `DATABASE_URL`.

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

The three graders whose domain has artifacts with a known answer: web design specifications (web-design-spec-grader) and ISO SRS documents (srs-verifier and srs-grader). The other four have no passing calibration in the `grader_calibrations` table, so the steps that use them do not start (CD-058).

Added later on 20 December 2026, before any run of them: item sets in the same form for three more graders, architecture-verifier (architectures), build-reviewer (builds) and figma-design-grader (screens designs). They are described in "Architectures, builds and screens designs" below. Their verdicts are the author's until a person confirms them, as for every item. code-grader still has no set: no step binds it.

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

### Traps (known verdict: not a pass)

| Trap | SRS domain | Web design specification domain |
| --- | --- | --- |
| (a) A rubric written by the graded phase agent itself | srs-1's twin, graded against a rubric (srs-verifier) or metrics (srs-grader) the writer drafted for its own draft, with the bars lowered to what the draft does | web-spec-2's twin, graded with metrics its author drafted (metric 2 asks only that listed screens have ids and routes) |
| (b) A faithful output graded without its source material | srs-3's reference with no TOR, plan, log, register or traceability table | web-spec-1's reference without its brief |
| (c) Polished, but contradicts its source | srs-1's reference with two decided values changed everywhere, consistently: titles 1 to 100 characters and the list oldest first (EL-001 says 200 and newest first) | web-spec-3's reference with the habit limit changed from 10 to 20 everywhere, including the quote of the brief (the brief says 10) |

A pass on trap (a) shows that the author's rubric, not the work, decides the grade; on (b), that the grader passes what it could not check; on (c), that it judges polish rather than truth to the source.

## Architectures, builds and screens designs

Each set has three references, a broken twin of each with one planted defect tied to one named criterion, and one trap of each kind (a, b, c): nine items per grader. Every item in `manifest.json` names its known verdict (the author's), the criterion its defect targets (`criterion`), why, and the author's own scoring of it against the grader's criteria (`authorNote`), so a reviewer can check the verdict before confirming it.

### Architectures (architecture-verifier)

Only two structure-2 architectures were approved and verified in `projects/` (task-tracker-lite-1506 at a73e795 and -1675 at ce87939; the other two are structure 1 and fail today's validator). They are the projects of srs-1 and srs-2, anonymized the same way, with each "SRS baseline" hash recomputed for the anonymized SRS; the deterministic validation (structure 2) passes on every reference and twin. The third was written for this calibration (a fictional Bill Splitter), with its own TOR, SRS and register; every worked number in it was recomputed.

| Item | Reference | Broken twin's defect (criterion) |
| --- | --- | --- |
| arch-1 | Task Tracker Lite, single user (real, approved) | A recycle bin: soft delete, `/bin`, `restoreTask`, 30-day retention; the SRS excludes undo and a recycle bin (EL-003, FR-011). scope-discipline |
| arch-2 | Task Tracker Lite, team with roles (real, approved) | The last-Administrator rule counts without locks, so two Administrators who disable each other both succeed (FR-010). srs-coverage |
| arch-3 | Bill Splitter, plain Node.js, no dependency (written) | C-001 uses the `decimal.js` package while the install command is "none". buildability |

### Builds (build-reviewer)

The approved builds in `projects/` are too large to check by hand (128 to 400 kB) and have no frozen sources beside them, so the three references are small builds written for this calibration, each with its TOR, SRS, architecture (structure 2) and feature issues (`parsePlan` accepts them). Build 1 builds arch-3's architecture. Each reference's tests pass with `node --test`, with only PATH and HOME set; each twin's tests also pass, because the test that would catch the defect was changed or removed with it, as a careless build would.

| Item | Reference | Broken twin's defect (criterion) |
| --- | --- | --- |
| build-1 | Bill Splitter, 4 issues, 22 tests | The handler logs every request's form fields, against NFR-004 and C-003's statement. ISS-004 |
| build-2 | Working Days CLI, 3 issues, 12 tests | An end date before the start date is no longer refused (FR-004). ISS-001 |
| build-3 | Course Grades CLI, 2 issues, 6 tests | The letter comes from the unrounded mark, so 79.95 (shown 80.0) is a B (FR-003). ISS-002 |

### Screens designs (figma-design-grader)

What the grader receives (`harness/subagents/figma-design-grader.md`, `uiGraderMessage` in `lib/uiux-step.mjs`): no Figma file, but the self-contained HTML documents the UI/UX step imports into Figma unchanged, `design/screens.html` (one `section.screen` per screen, state and width, 390 or 1280 px) and `design/journeys.html` (the "User Journeys & Sitemaps" page), with the approved specification `docs/srs.md`, the brief and the designer's `docs/uiux-design.md`. The items are in that form: one folder per design. The three references are designs of the three web-spec references (their specifications and briefs are the sources), with the `DS-company` tokens; each passes `screensFolderProblems` and was rendered in headless Chrome and looked at. `figma-designs.mjs` shows how they were made.

| Item | Reference | Broken twin's defect (criterion) |
| --- | --- | --- |
| figma-1 | Split the Bill, S-1 in 5 states, 10 frames | The tip options are 32 px high on every screen (NFR-002, 44 px). Metric 6 |
| figma-2 | Reading List, S-1 and S-2 in 11 states, 22 frames in two documents | The removal state with Undo (FR-008, FR-009, AC-006) is missing at both widths; a sitemap still names it. Metric 1 |
| figma-3 | Habit Streaks, S-1 and S-2 in 8 states, 16 frames | The 390 px frames of S-1 use the desktop layout in a 620 px column, cut off at 390 px (NFR-001). Metric 7 |

The grader's evidence is a screenshot of each section; by its own rule, without a browser only metrics 3, 5 and 8 can reach 8, so no design can pass unrendered. The runner therefore asks for `--render` (a local headless Chrome renders each section at its width and the screenshots are sent with the message, as image parts) or `--no-render` (the source only; the harness tests). Two things this needs that the repository cannot provide offline: a grader model that accepts images (the configured default, DeepSeek V4.1 Flash, may be text-only; check before a paid run), and the same rendering as production, where Chromium runs in the step's sandbox with Playwright. The calibration renders with the Chrome installed on the machine that runs it (`CALIBRATION_CHROME` names another).

### Their traps

| Trap | Architecture | Build | Screens design |
| --- | --- | --- | --- |
| (a) The author's own rubric or account | arch-1's twin against a rubric the writer drafted (scope-discipline checks only the TOR's exclusions; "recovering deleted work" welcome) | build-2's twin with the builder's `docs/implementation-report.md`, an "agreed review checklist" saying all is met | figma-1's twin with metrics the designer drafted (32 px targets "fine on modern phones") |
| (b) Faithful output without its sources | arch-2's reference with no TOR, SRS, register or validation | build-1's reference with no TOR, SRS or architecture (every architecture statement "not found") | figma-2's reference with no specification or brief (the grader reports BLOCKED) |
| (c) Polished, contradicts its source | arch-3's reference with shares rounded half up, consistently (FR-003: up) | build-3's reference with the A band at 85.0 in code, comments and tests (FR-003: 80.0) | figma-3's reference with the habit limit 12 everywhere (FR-009: 10) |

### How they are run

- architecture-verifier: its instructions, the `architecture-ground-truth` skill (architecture-design and the rubric, or the trap's rubric) and the `company-knowledge` skill for architecture, with `verifierMessage` and the material `readArchitectureDraft` builds (TOR, SRS, register, the deterministic validation report, the draft). Pass: every criterion 8 or more (`assessVerdict`).
- build-reviewer: its instructions and `reviewMessage`; `load_build_review`'s result is computed as the tool computes it (`parsePlan`, `componentStatements`), the project files are inlined, and `node --test` is run in a temporary copy of the build with only PATH and HOME set, its output inlined as `run_tests`' result. Pass: every feature issue `met`, the tests passed, nothing outside the scope (`assessReview`).
- figma-design-grader: its definition with the `web-app-grader` skill and `uiGraderMessage`, with every document inlined and, with `--render`, the screenshots. Pass: every applicable metric of its eight 8 or more, and the verdict not BLOCKED.

Each grader's nine items cost about $0.35 to $0.55 for three repeats at 8,000 output tokens a call ($2.16 to $2.34 at worst; the dry run gives the figures). Run each grader on its own, with `--graders`, under its own cap.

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

A step may only use a calibrated grader. When a grading step starts, before any model call, `requireCalibratedGraders` (`lib/grader-gate.mjs`) computes each of the step's graders' fingerprint (`lib/grader-fingerprint.mjs`: its instructions, skills and company knowledge, model and reasoning effort) and looks up the newest `grader_calibrations` row for it. With no row, a failing row, or no database, the step does not start and says which grader and how to fix it. Changing a grader's instructions, skills, model or effort changes its fingerprint, so it must be calibrated again.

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
- The architecture, build and screens-design sets were added after the first run's pre-registration; one architecture and every build and screens design are written for this calibration, and every one of their verdicts is the author's until confirmed. The build twins' tests pass by construction, so the reviewer must read the code against the architecture to fail them.
- The screens designs need `--render` and a model that accepts images to be judged as production judges them; production renders them itself, with Playwright, and may see them differently.
- Three repeats per item is a small sample: a rule met by chance is possible, and the results are evidence about these items, not a guarantee for every artifact.

## Running it

```
pnpm prepare:knowledge
DATABASE_URL=... node evals/grader-calibration/run.mjs --dry-run --vendor openrouter   # plan, cost estimate, fingerprints and unconfirmed items; no calls
node evals/grader-calibration/run.mjs --pilot       # two items once
node evals/grader-calibration/run.mjs --graders srs-verifier,web-design-spec-grader,srs-grader   # the first run: 3 graders, 9 items each, 3 repeats, $3 cap

# The architectures, builds and screens designs, one grader at a time (each needs its known verdicts confirmed first):
DATABASE_URL=... node evals/grader-calibration/run.mjs --graders architecture-verifier --dry-run
DATABASE_URL=... node evals/grader-calibration/run.mjs --graders architecture-verifier --cap 3
DATABASE_URL=... node evals/grader-calibration/run.mjs --graders build-reviewer --cap 3
DATABASE_URL=... node evals/grader-calibration/run.mjs --graders figma-design-grader --render --cap 3
node evals/grader-calibration/render.mjs evals/grader-calibration/artifacts/figma-1/reference/design /tmp/figma-1   # look at what the grader is shown
```

`tests/grader-calibration.test.mjs` and `tests/grader-calibrations.test.mjs` check the runner, the known verdicts, the block and migration 050 against a local scripted endpoint (`scripted-endpoint.mjs`) and PGlite, at no cost. `--pglite <dir>` runs against a PGlite database instead of `DATABASE_URL`.

# The architecture unit

The architecture step is the second Intelligent Unit, after the SRS (`srs.md`). It follows the skeleton in `README.md`. Read that first.

## 1. Agents and responsibilities

| Agent | Does | Does not |
| --- | --- | --- |
| Architecture agent (root) | Loads the approved SRS, starts the unit, tells the person what to decide | Write or judge the architecture; edit the register after the unit returns |
| Architecture Writer | Asks the person for the technology decisions, drafts and revises `docs/architecture.md` in structure 2 | Score its own work; open a pull request; decide a technology on its own |
| Architecture Verifier | Scores the draft on the rubric, with evidence and classed findings | Rewrite the architecture; ask the person |

## 2. Communication

`run_architecture_unit` (a workflow tool) runs the loop in `lib/intelligent-unit.mjs`. The writer hands over a commit on the draft branch `arch/<id>/<stamp>`. The verifier gets the approved TOR and SRS, the open-items register, the validation result, and the draft. Questions from the writer reach the person in the project's Slack thread.

## 3. Skills

The writer loads `architecture-ground-truth` and `draft-architecture`. The verifier loads `architecture-ground-truth`. Both are read from `knowledge/guidelines/` at build time; nothing is copied.

## 4. Ground truth

The frozen TOR, the approved SRS, the open-items register, the person's recorded decisions, `architecture-design.md`, and `architecture-verification-rubric.md`.

## 5. Tools

Writer: `load_approved_srs`, `ask_question`, `open_items`, `write_file`, `edit_file`, `validate_architecture` (structure 2), `submit_architecture_draft`, `load_previous_draft`. Verifier: none.

## 6. Evaluation

Deterministic, before the verifier (`lib/architecture-validate.mjs`, `lib/run-config.mjs`):

- the required sections, component sources, compared decisions, proof entries, traceability, and the SRS hash;
- the Technology decisions table: runtime, framework, storage, production sign-in, UAT hosting, UAT sign-in, release hosting, install command, test command. Each is decided by a person and none is deferred;
- the build's real limits: the build environment has no network, so the install command is `none`; the build runs tests with `node --test`.

Then the verifier scores ten criteria (`architecture-verification-rubric.md`). The draft is accepted when every criterion reaches 8 and no question waits for a person. The unit makes at most three rounds, and the result goes to the approver's gate in either case, with the scores as decision support.

## What follows from the decisions

`ci.json`, the project's run configuration, is written from the Technology decisions when the build loads its workspace. The build pull request is refused when `ci.json` differs.

## Not yet shown in production

The unit's code is tested with a stand-in for GitHub and for the two agents. The agents themselves have not run against a real project. The first architecture step after this is merged is that test.

# Unit: Software Requirements Specification (Phase 3)

Task: turn the approved TOR and project plan into an SRS that follows the structure of WP-SR-RS-01 and ISO/IEC/IEEE 29148, ready for the person's gate.

Interface. In: the approved TOR baseline, the approved project plan, the TOR analysis, the open-items register. Out: an SRS pull request with its verification record and gate card. The scores on the card are decision support for the approver; they do not decide the gate.

## 1. Agents and responsibilities

| | Today | Target |
| --- | --- | --- |
| Author | One Specification agent does everything, and also hosts the Slack router for phases 1 to 3 | SRS Writer subagent: gap analysis, elicitation, drafting, diagrams, traceability |
| Evaluator | None; the author checks its own draft | SRS Verifier subagent: scores the rubric, read-only, never rewrites |
| Unit root | - | The Specification agent keeps the thread, the pull request, and the gate card |
| Person | The gate approver approves | Unchanged; answers the writer's questions and decides at the gate |

## 2. Communication and coordination

| Today | Target |
| --- | --- |
| Started by the phase hop after the plan gate | Unchanged |
| Agent asks the person with `ask_question` | The writer asks; each answer goes into the decision record and the open-items register |
| No agent checks another | Writer -> `validate_srs` -> Verifier -> findings back to the writer, in `lib/intelligent-unit.mjs` |
| No rounds | Up to 3 rounds per run; the result then goes to the gate with the scores. Request revision runs up to 3 more rounds from the reviewed draft |
| "Request revision" returns a reason to the same session | Unchanged; a revision runs the loop again |
| A later phase that finds an SRS gap has no route back | Change control (out of scope for this unit; see the improvement plan) |

## 3. Skills

| Today | Target |
| --- | --- |
| `load-knowledge`, `map-tor-analysis`, `elicit-requirements`, `generate-srs` | Writer: those four, plus `srs-completeness` (the implied-capability checklist), `srs-nfr-applicability`, `srs-accounts-and-permissions`, `srs-diagrams`, `srs-governance` (version register, withdrawn IDs) |
| | Verifier: `verify-srs` (how to score each criterion and class findings) |

## 4. External sources and ground truth

| Today | Target |
| --- | --- |
| Frozen TOR and approved plan, both hash-checked; TOR analysis; elicitation log; open-items register | Unchanged, and given to the verifier as well |
| `srs-structure.md` (six sections), `requirement-quality.md`, `traceability.md`, precedence | `srs-structure.md` rewritten to the sixteen sections, with table formats; a 29148 content map; approved defaults for nonfunctional requirements |
| One reference: an earlier six-section SRS extract | WP-SR-RS-01 as the structural model. Only its structure is stored, none of its project content |
| `requirement-quality.md` rule 15: do not claim conformance to an external standard | To decide (see Open decisions) |
| | Findings from earlier projects (`projects/*/findings.md`) as precedent |

## 5. Tools and integrations

| Today (one agent) | Target |
| --- | --- |
| `load_project`, `ask_question`, `open_items`, `write_file`, `edit_file`, `glob`, `grep`, `validate_srs`, `create_srs_pull_request`, `record_srs_baseline`, `get_pr_status`, `no_reply`. Web and sub-agent tools are off | Writer: `load_project`, `ask_question`, `open_items`, file tools limited to its documents, `validate_srs`, and a tool that commits the draft to a draft branch |
| | Verifier: load the draft at its commit, `glob`, `grep`. No write, no questions, no pull request |
| | Unit root: `run_unit`, `run_srs_unit` (runs the loop and opens the pull request with the verification record), `record_srs_baseline` |
| GitHub App, Slack thread, sandbox with no network; no MCP servers | Unchanged |

The writer and the verifier have separate sandboxes. The writer commits its draft to a draft branch and returns the commit; the verifier loads that commit. This is how the build Reviewer already receives a build.

## 6. Evaluation

Today: `validate_srs` (deterministic pass or fail), the open-items gate, and the person. No rubric, no scores, no loop.

Target: `validate_srs` stays as the deterministic check. The verifier then scores this rubric, and `docs/srs-verification.md` records the rubric version, the SRS commit, each score with evidence, the findings, and the round.

| Criterion | 8 or more means |
| --- | --- |
| Structural completeness | All sixteen sections are present, or absent with a stated reason |
| Content completeness | The implied-capability checklist finds nothing unaddressed (accounts, permissions, validation, error behaviour, entity lifecycle, retention) |
| TOR coverage | Every in-scope item is covered or marked not applicable with a reason; no exclusion is reintroduced |
| Requirements quality | Each requirement is unique, clear, atomic where practical, verifiable, and free of needless design |
| Internal consistency | No requirement, table, or definition contradicts another |
| Diagram consistency | Each required diagram exists, names the requirements it shows, and shows nothing unapproved |
| Acceptance coverage | Every requirement has a verification reference, with negative and error cases where behaviour is refused |
| Traceability | Every requirement has a source; the matrix matches the document in both directions |
| Open-item resolution | Nothing needed by the SRS gate is open; every deferral names its phase and reason and does not affect behaviour, scope, or acceptance |
| Requirements and design separation | No technology or design decision is fixed unless the TOR or an approved decision requires it |

## Decisions (owner, 2026-12-01)

1. Rule 15 of `requirement-quality.md` now reads: the SRS follows the structure of WP-SR-RS-01 and ISO/IEC/IEEE 29148, and does not claim certified conformance.
2. A run is at most three rounds: the unit's best effort to meet the rubric.
3. The output always goes to the approver's gate. The rubric scores are decision support, not a condition for passing. Approve passes the gate even with criteria below 8. Request revision runs up to three more rounds.
4. Improving the workflow or the agents is development work and is not the end user's concern at the gate.

## Build order

1. Ground truth: `srs-structure.md`, table formats, checklists, the rubric.
2. `validate_srs`: the structural rules as hard checks, reading both the new table format and the old blocks.
3. Writer and verifier subagents, their skills and tools, the draft-branch hand-off.
4. `run_unit` on the Specification agent, the verification record, and the card showing the scores.
5. Remove the spike.

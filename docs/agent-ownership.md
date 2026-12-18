# Agent ownership

Anak approves every guideline change, directly (PR review/merge) or through Grokbot as his authorized representative on his explicit approval; agents never approve their own guideline changes.

Roles named here: Spec Writer Agent, Coding Agent, Grokbot, and Anak.

Phase 4 and later agents are not covered.

## TOR

| Paths | Gate stages | Tools | Slack access |
| --- | --- | --- | --- |
| projects/<id>/docs/tor.md | setup, tor | ask_question, create_tor_pull_request, edit_file, get_pr_status, glob, grep, load_tor_workspace, no_reply, open_items, knowledge, read_file, record_tor_baseline, reject_project, validate_intake, write_file | allowedUserIds and allowedChannelIds in generated/config.ts; gate approvers are the phase's named, eligible people (U0CFRUV378D without the database); FACTORY_GATE_APPROVER_IDS cannot widen them |
| projects/<id>/docs/tor-analysis.md | | | |
| projects/<id>/docs/tor-elicitation-log.md | | | |

## Project Planner

| Paths | Gate stages | Tools | Slack access |
| --- | --- | --- | --- |
| projects/<id>/docs/project-plan.md | project-plan | ask_question, create_project_plan_pull_request, edit_file, get_pr_status, glob, grep, load_plan_workspace, no_reply, open_items, knowledge, read_file, record_project_plan_baseline, validate_project_plan, write_file | allowedUserIds and allowedChannelIds in generated/config.ts; gate approvers are the phase's named, eligible people (U0CFRUV378D without the database); FACTORY_GATE_APPROVER_IDS cannot widen them |
| projects/<id>/docs/plan-elicitation-log.md | | | |
| projects/<id>/docs/plan-feedback.md | | | |
| projects/<id>/docs/project-plan-validation.md | | | |

## Specification

| Paths | Gate stages | Tools | Slack access |
| --- | --- | --- | --- |
| projects/<id>/docs/srs.md | srs | agent, ask_question, create_srs_pull_request, edit_file, get_pr_status, glob, grep, load_project, no_reply, open_items, knowledge, record_srs_baseline, run_srs_unit, run_web_design_spec_loop, validate_srs, web_fetch, web_search, write_file | allowedUserIds and allowedChannelIds in generated/config.ts; gate approvers are the phase's named, eligible people (U0CFRUV378D without the database); FACTORY_GATE_APPROVER_IDS cannot widen them |
| projects/<id>/docs/traceability.md | | | |
| projects/<id>/docs/elicitation-log.md | | | |
| projects/<id>/docs/validation-report.md | | | |

## Shared: the open-items register

`projects/<id>/open-items.md` is shared by every phase agent through the same `open_items` tool. Setup seeds it from the defaults catalogue in `lib/open-items.mjs`. An agent adds items and records a person's resolution; it never resolves an item itself (the tool requires the deciding person's Slack id from the allowlist). Each phase pull request carries the register, and the gate refuses an Approve while an item needed by that gate is open.

# SRS verification record: task-tracker-lite-1506

- Verified commit: b26561c78048f240d4d86d06e2ba071d659ec62b
- Rubric: srs-verification-rubric, version 1
- Result: every criterion at 8 or more. The approver decides at the gate; these scores are decision support.
- Rounds: 2 of 3
- Verifier: independent SRS Verifier agent. This record is evidence for the approver; it is not the approval.

## Scores

| Criterion | Score | Evidence |
| --- | --- | --- |
| structural-completeness | 10/10 | All sixteen sections are present and in order, and section 1 says 'SRS structure: 2'. The version register now has rows 0.1 and 0.2, and 0.2 lists the round-2 changes. Every FR, NFR and AC block has its required fields, including the new FR-022, FR-023 and AC-033 to AC-036. FR-015 still has 'Account provisioning' and 'Account type: both'. |
| content-completeness | 9/10 | The round-1 gaps are closed. Deleting a task already deleted elsewhere is covered (FR-022, EL-006). Server or storage errors on every change are covered (FR-023, EL-006). FR-009 and FR-017 now say what the refused person sees. The other implied capabilities remain covered: the account lifecycle (section 6 and the new diagram), sessions and expiry (FR-015 to FR-020), validation (FR-002 to FR-004, FR-010), the status lifecycle, the list order and empty list (FR-006, FR-007), concurrent changes (FR-013), retention and recovery (FR-014, NFR-009), external interfaces (section 8) and the TOR 4.3 demonstration (SC-001). |
| tor-coverage | 9/10 | IS-001 to IS-005 are all covered (section 16 and docs/traceability.md). No TOR 3.2 exclusion is reintroduced. The UAT demo identities in FR-021 are simulated test identities, not the multi-user feature excluded by OS-006. Edit and delete come from the approved elaboration in EL-002. Minor: the section 3 exclusion 'Filtering, searching or sorting...' is inferred from EL-001 and was not decided explicitly. |
| requirements-quality | 8/10 | Requirement IDs are unique and statements are verifiable. FR-022 and FR-023 match EL-006 word for word. One minor point: FR-009 now requires 'a message saying the status is not allowed together with the task list showing the stored status'. Its only source is EL-001, which settles invalid form input with a message beside the field, so this display detail is the writer's elaboration, marked Approved. FR-011, FR-017 and FR-019 still each combine several behaviours. None of this changes what would be built. |
| internal-consistency | 9/10 | The 'Session' definition in section 4 now includes the allowed-account change, matching section 6 and FR-020. The section 8 diagram and table both include deployment protection. The Reliability row in section 11 adds FR-022 and FR-023. Section 15 adds EL-006. FR-019 (input lost after the session expires) and FR-023 (input kept on a server error) cover different cases and do not conflict. |
| diagram-consistency | 9/10 | There is a context diagram, task lifecycle, access/session, the new 'Allowed account lifecycle' (Shows: FR-015, FR-016, FR-020), the main journey, and the edit/status/delete flow (Shows: FR-008, FR-010, FR-011, FR-012, FR-022, FR-023). The edit flow now shows outcomes as alternatives and says no check order is implied, which removes the design ordering found in round 1. It also shows status changes on a deleted task. Minor: the context diagram shows only the Owner passing deployment protection. In UAT the demo identities sign in, and the not-allowed identity also has to pass protection to reach the refusal in AC-024. |
| acceptance-coverage | 9/10 | Every FR and NFR has a verification reference (NFR-009: Inspection). The new cases are AC-033 (delete of an already-deleted task), AC-034 (server error on create, edit, status change and delete), AC-035 (last save wins on title and description) and AC-036 (too-long edit inputs). AC-026 now covers every function through SC-001 and SC-003. Refusals and errors each have their own case (AC-002 to AC-004, AC-009, AC-011, AC-014, AC-018, AC-019, AC-021, AC-022, AC-024, AC-033, AC-034, AC-036). |
| traceability | 10/10 | Every requirement has a Source field. Section 16 and docs/traceability.md list the same 32 requirements (FR-001 to FR-023, NFR-001 to NFR-009) with the same IS sources and verification references. That includes FR-022 → AC-033, FR-023 → AC-034, FR-010 → AC-036 and FR-013 → AC-035. Every AC's Verifies line names an existing requirement. |
| open-item-resolution | 9/10 | The items the SRS phase needs (OI-004, OI-007) are resolved, and the round-1 person findings were settled by EL-006, decided by U0CFRUV378D. The only open items are OI-012 (needed by uat) and OI-013 (needed by closure). Section 15 gives each one's phase and reason, and neither affects behaviour, scope or acceptance. |
| requirements-design-separation | 9/10 | Vercel, Neon and Node 24 appear only in section 14, labelled as architecture inputs from TEL-001 and OI-005 to OI-010. Google sign-in, deployment configuration, deployment protection, hosting logs and the provider's backup all come from approved decisions (TEL-007, EL-004, EL-005). The edit flow no longer sets a check order. The FR-009 display detail is a small UI elaboration, not a technology choice. |

## Findings in the last round

- [writer] FR-009 / AC-009: no decision sets the added refusal display ('a message saying the status is not allowed together with the task list showing the stored status'); EL-001 covers form input only. Either cite EL-001's invalid-input rule explicitly as the basis, or reduce the requirement to what is decided (refused, task unchanged, a message saying what is wrong) and mark any further display detail Proposed.
- [writer] Section 8 context diagram: only the Owner is drawn passing deployment protection. Show that the UAT demo identities (including the not-allowed one used in AC-024) also pass it, or label the edge 'UAT users'.
- [writer] Section 3: the exclusion 'Filtering, searching or sorting the task list other than newest first' is attributed to EL-001, but EL-001 decided only the newest-first order. Either word it as following from EL-001's single-list decision, or confirm it is intended as an exclusion.

## Rounds

- Round 1: commit c9053e43b4383504e2d66d65e67f261daf479537; lowest score 7/10; not accepted
- Round 2: commit b26561c78048f240d4d86d06e2ba071d659ec62b; lowest score 8/10; accepted

## Findings by round

### Round 1

- [person] Deleting a task that was already deleted in another tab has no specified behaviour. FR-012 and EL-003 cover only saving an edit or changing the status. The owner needs to decide what happens: for example, the same 'This task no longer exists' message plus the current list, or a silent success. Then add or extend a requirement, an AC and the edit/delete flow.
- [person] What the owner sees when a create, edit, status change or delete fails because of a server or storage error is not specified: the message, whether the input is kept, and whether a retry is offered. NFR-008 assumes such errors occur. This needs the owner's decision, then a requirement and an AC.
- [writer] FR-009: state what the refused submitter sees when a status value is not allowed (for example an error response or message), in addition to 'task unchanged', and extend AC-009 to match.
- [writer] FR-017: state what is shown when a change is submitted without a session (for example, sent to the sign-in page, as FR-019 already says for an expired session), and extend AC-019 to match.
- [writer] Add a state diagram to s9 for the allowed account's lifecycle (configured, usable at first Google sign-in, changed/removed with the open session ending at its next request, set back), with a Shows line naming FR-015, FR-016 and FR-020.
- [writer] Section 8: add Deployment protection (UAT only) to the context diagram so it matches the external-interfaces table.
- [writer] Edit/delete flow in s9: either drop the order 'task still exists?' before 'valid?', which no approved requirement sets, or state it in a requirement. Either show the status-change path for a deleted task or narrow the FR-012 claim in the Shows line.
- [writer] Section 4: extend the 'Session' definition to include ending when the allowed account is changed or removed (FR-020), to match s6.
- [writer] AC-026 does not fully verify NFR-001 ('every function'), because SC-001 leaves out edit and delete. Have it cover every function in each browser, as AC-027 does, or cover SC-001 and SC-003.
- [writer] Add acceptance coverage for FR-013 when title/description edits are made from two tabs, and for FR-010 with a too-long title (201 characters) and a too-long description (5,001 characters) when editing.
- [writer] SC-002's precondition says only 'SC-001 has been run', but SC-001 ends with the owner signed in. Add 'the owner has signed out' (or 'no session') so step 1 holds.

### Round 2

- [writer] FR-009 / AC-009: no decision sets the added refusal display ('a message saying the status is not allowed together with the task list showing the stored status'); EL-001 covers form input only. Either cite EL-001's invalid-input rule explicitly as the basis, or reduce the requirement to what is decided (refused, task unchanged, a message saying what is wrong) and mark any further display detail Proposed.
- [writer] Section 8 context diagram: only the Owner is drawn passing deployment protection. Show that the UAT demo identities (including the not-allowed one used in AC-024) also pass it, or label the edge 'UAT users'.
- [writer] Section 3: the exclusion 'Filtering, searching or sorting the task list other than newest first' is attributed to EL-001, but EL-001 decided only the newest-first order. Either word it as following from EL-001's single-list decision, or confirm it is intended as an exclusion.

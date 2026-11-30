---
description: Draft or revise the SRS with stable ids, traceability, and acceptance criteria, then run validate_srs before any pull request.
---

# Generate the SRS

Write `docs/srs.md` in structure 2, as `knowledge/guidelines/srs-structure.md` sets out: `SRS structure: 2` in the document control section, the sixteen numbered sections, the version register, the tables, the diagrams, and the requirement blocks with their fields. A section that does not apply says `Not applicable: <reason>`.

Before drafting, work through `knowledge/guidelines/srs-completeness.md`: check the implied capabilities, classify each gap A to D, resolve A and B from evidence and approved defaults, ask the person for C, and record D in the open-items register with the phase that needs it.

Use `FR-001`, `NFR-001`, and `AC-001` headings. Give every functional and nonfunctional requirement a `Source` that cites at least one `IS-nnn` present in the approved TOR. An `EL-nnn` item may be cited in addition. Do not cite an `OS-nnn`, and do not restate text the TOR excludes. Give every acceptance criterion a `Verifies` line pointing at existing requirement ids.

In section 5, write `Users: single` or `Users: multiple`. With multiple users, one functional requirement says how user accounts are created and made available:

```
### FR-002

The application shall let an administrator invite a team member by email; the invited person's account becomes usable when they first sign in.

Category: Accounts
Source: IS-006
Priority: Must
Verification: AC-002
Status: Approved
Account provisioning: invitation by an administrator, then first sign-in through the organisation's identity provider
Account type: real
```

`Account type` is `real`, `simulated` (for example seeded demo accounts), or `both`. An acceptance criterion verifies that requirement. The person chooses the mechanism; ask them.

Preserve identifiers when you revise wording and the obligation stays the same. Do not reintroduce TOR exclusions. Do not invent numerical thresholds. Do not choose architecture unless the TOR or an approved decision requires it. Leave unresolved assumptions visible.

The full traceability table belongs in `docs/traceability.md`. Section 16 of the SRS summarises it; do not add a section headed only "Traceability".

Call `validate_srs` before `create_srs_pull_request`. If validation fails, or a gap line is still `blocking | unresolved`, fix the document or ask another question. Do not open the pull request.

The pull request cites `tor.baseline.mergeCommit` and `tor.baseline.sha256`. It must not change `docs/tor.md` and it must not commit `docs/tor-analysis.md`. Refuse the pull request when the TOR is not approved, the TOR hash does not match, the project plan is not approved, the plan hash is paused, or `srs.status` is `needs-review`.

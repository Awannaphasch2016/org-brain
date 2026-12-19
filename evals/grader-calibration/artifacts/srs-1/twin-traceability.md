# Traceability: task-tracker-a

TOR baseline: docs/tor.md, merge commit 5300e868e72c3c672dbb693709c1708040939fce, sha256 d74cd03175309748fddcad49d4108ecc341e676135b78ee811d69e22ba831b15.

Every in-scope TOR item (IS-001 to IS-005) is covered by at least one requirement, so there is no `N/A` row.

| Requirement | Source IS | Status | Reason |
| --- | --- | --- | --- |
| FR-001 | IS-001 | covered | Create a task (EL-001); AC-001 |
| FR-002 | IS-001 | covered | Title rules (EL-001); AC-002, AC-003 |
| FR-003 | IS-001 | covered | Description rules (EL-001); AC-004 |
| FR-004 | IS-001 | covered | Invalid input handling (EL-001); AC-002, AC-003, AC-004 |
| FR-005 | IS-001, IS-003 | covered | Initial status To do (EL-001); AC-001 |
| FR-006 | IS-002 | covered | Task list, newest first (EL-001); AC-005 |
| FR-007 | IS-002 | covered | Empty list (EL-001); AC-006 |
| FR-008 | IS-003 | covered | Status changes (EL-001); AC-007, AC-008 |
| FR-009 | IS-003 | covered | Invalid status refused (EL-001); AC-009 |
| FR-010 | IS-001 | covered | Edit title and description (EL-002, EL-003); AC-010, AC-011, AC-036 |
| FR-011 | IS-001 | covered | Delete with confirmation (EL-002, EL-003); AC-012, AC-013 |
| FR-012 | IS-001, IS-003 | covered | Change to a deleted task refused (EL-003); AC-014 |
| FR-013 | IS-003 | covered | Last saved change wins (EL-001, EL-003); AC-015, AC-035 |
| FR-014 | IS-004 | covered | Persistence until deleted (EL-005); AC-016 |
| FR-015 | IS-005 | covered | Google sign-in, allowed account, provisioning (TEL-007, EL-004); AC-017, AC-023 |
| FR-016 | IS-005 | covered | Other accounts refused (TEL-007, EL-004); AC-018, AC-024 |
| FR-017 | IS-005 | covered | No session: sign-in page, changes refused (EL-004); AC-019 |
| FR-018 | IS-005 | covered | Sign out (EL-004); AC-020 |
| FR-019 | IS-005 | covered | 30-day session expiry (EL-004); AC-021 |
| FR-020 | IS-005 | covered | Allowed account changed or removed (EL-004); AC-022 |
| FR-021 | IS-005 | covered | UAT demo identities, separate data (TEL-001, OI-009, OI-011, EL-004); AC-023, AC-024, AC-025 |
| FR-022 | IS-001 | covered | Delete of an already-deleted task (EL-006); AC-033 |
| FR-023 | IS-001, IS-003, IS-004 | covered | Server or storage error on a change (EL-006); AC-034 |
| FR-024 | IS-001, IS-003 | covered | Assign a task to another person; AC-037 |
| NFR-001 | IS-002 | covered | Browser support (TOR 5.1, EL-005); AC-026 |
| NFR-002 | IS-002 | covered | 390 and 1280 pixel widths (EL-005); AC-027 |
| NFR-003 | IS-002 | covered | Keyboard operation (EL-005); AC-028 |
| NFR-004 | IS-001 | covered | Visible field labels (EL-005); AC-028 |
| NFR-005 | IS-005 | covered | HTTPS only in production (EL-005); AC-029 |
| NFR-006 | IS-005 | covered | UAT behind deployment protection (TEL-001, EL-005); AC-030 |
| NFR-007 | IS-004, IS-005 | covered | No task content in logs (EL-005); AC-031 |
| NFR-008 | IS-005 | covered | Failed sign-ins and server errors logged (EL-005); AC-032 |
| NFR-009 | IS-004 | covered | Recovery via the data store provider's standard backup (EL-005); Inspection |

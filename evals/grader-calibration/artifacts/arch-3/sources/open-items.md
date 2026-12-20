# Open items: bill-splitter

Every item names the phase that needs it. The gate for that phase cannot be approved while the item is open.
Only a person resolves an item: `decision:` says what was decided and `decided-by:` gives that person's Slack id and the date.
A `proposed:` value is a default for the owner to confirm, not a decision.

- OI-001 | needed-by: project-plan | resolved | Who owns work left open after closure, and where it is tracked | decision: Sam owns it; tracked in the project documentation. | decided-by: U0APPROVER1 2026-12-01 | raised-in: setup
- OI-002 | needed-by: srs | resolved | Whether the product has one user or many, and how accounts are made | decision: No accounts; anyone in the office who opens the page uses it (OS-001). | decided-by: U0APPROVER1 2026-12-01 | raised-in: setup
- OI-003 | needed-by: architecture | resolved | Runtime and version the product is built and tested on | proposed: Node 24 | decision: Node 24 (default accepted). | decided-by: U0APPROVER1 2026-12-03 | raised-in: setup
- OI-004 | needed-by: architecture | resolved | Where the product stores its data in UAT and in production | proposed: Neon Postgres in Singapore | decision: No storage: the product keeps no data (FR-006, OS-002), so no database is created. | decided-by: U0APPROVER1 2026-12-03 | raised-in: setup
- OI-005 | needed-by: architecture | resolved | Sign-in provider for real users in production | decision: None: the product has no accounts or sign-in (OS-001). | decided-by: U0APPROVER1 2026-12-03 | raised-in: setup
- OI-006 | needed-by: architecture | resolved | Where the UAT environment is hosted, and how people sign in there | proposed: Vercel preview deployment with deployment protection | decision: Vercel preview deployment behind Vercel deployment protection; no sign-in in the product. | decided-by: U0APPROVER1 2026-12-03 | raised-in: setup
- OI-007 | needed-by: architecture | resolved | Where the release (production) is hosted | proposed: Vercel production deployment | decision: Vercel production deployment. | decided-by: U0APPROVER1 2026-12-03 | raised-in: setup
- OI-010 | needed-by: architecture | resolved | Application framework, and the install, build, start and test commands | proposed: no framework (Node built-ins); no install; no build; start `node server.mjs`; test `node --test` | decision: As proposed: a plain request handler with Node built-ins, run as a Vercel Node.js function; no packages, so no install or build; `node server.mjs` starts it; `node --test` runs the tests. | decided-by: U0APPROVER1 2026-12-03 | raised-in: architecture
- OI-008 | needed-by: uat | open | The link where the UAT build can be walked through | raised-in: setup
- OI-009 | needed-by: closure | open | The link to the production deployment | raised-in: setup

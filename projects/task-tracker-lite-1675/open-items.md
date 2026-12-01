# Open items: task-tracker-lite-1675

Every item names the phase that needs it. The gate for that phase cannot be approved while the item is open.
Only a person resolves an item: `decision:` says what was decided and `decided-by:` gives that person's Slack id and the date.
A `proposed:` value is a default for the owner to confirm, not a decision.

- OI-001 | needed-by: project-plan | open | Who owns work left open after closure, and where it is tracked | raised-in: setup
- OI-002 | needed-by: project-plan | open | Which role, and which Slack user, triggers the production deployment | proposed: The gate approver (D-4) | raised-in: setup
- OI-003 | needed-by: project-plan | open | Who carries out UAT, and who may give client feedback | proposed: The gate approver | raised-in: setup
- OI-004 | needed-by: srs | open | Whether the product has one user or many; with many, who they are, their roles, and how user accounts are created and made available (registration or provisioning, real or simulated) (D-5) | raised-in: setup
- OI-005 | needed-by: architecture | open | Runtime and version the product is built and tested on | proposed: Node 24 | raised-in: setup
- OI-006 | needed-by: architecture | open | Where the product stores its data in UAT and in production | proposed: Neon Postgres in Singapore, created by ISO Workflows for this project: a production branch for production and a preview branch for UAT and the other previews | raised-in: setup
- OI-007 | needed-by: architecture | open | Sign-in provider for real users in production | raised-in: setup
- OI-008 | needed-by: architecture | open | Where the UAT environment is hosted | proposed: Vercel preview deployment (D-1) | raised-in: setup
- OI-009 | needed-by: architecture | open | How people sign in on the UAT walkthrough link | proposed: Named demo identities behind deployment protection (D-3) | raised-in: setup
- OI-010 | needed-by: architecture | open | Where the release (production) is hosted | proposed: Vercel production deployment (D-1) | raised-in: setup
- OI-011 | needed-by: architecture | open | How user accounts are provisioned in UAT and in production (D-5) | proposed: UAT: seeded demo accounts (simulated); production: as the SRS requires, through the production sign-in | raised-in: setup
- OI-012 | needed-by: uat | open | The link where the UAT build can be walked through, and how to sign in there; or why this project has none (D-2) | raised-in: setup
- OI-013 | needed-by: closure | open | The link to the production deployment; or why this project has none (D-2) | raised-in: setup

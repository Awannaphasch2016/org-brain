# ISO Workflows improvement plan after the first full run

The first full run (task-tracker-lite, TOR to closure, 2026-11-29 to 2026-11-30) left 17 open findings in `projects/task-tracker-lite/findings.md`. This plan groups them into five themes. Each theme is one pull request, in this order. A fresh project in a new thread then exercises all five.

## Owner's decisions (2026-11-30)

- **D-1 Hosting.** (`knowledge/decisions/CD-004.md`) Vercel is the default for both the UAT environment and the release (production). A project may choose a different host for UAT, for release, or for both. That choice is made in the discussion at the TOR, SRS, and architecture steps, and the architecture gate records it.
- **D-2 Walkthrough links.** (`knowledge/decisions/CD-005.md`) The next run gives users a link to walk through the product at UAT and at release. This replaces the 13 Nov decision that the pilot delivers source and docs only.
- **D-3 Sign-in on walkthrough links.** (`knowledge/decisions/CD-006.md`) Until a project's real identity provider is in place, the links use named demo identities, behind deployment protection so only people the owner allows can open them. The release requires the sign-in decided at the architecture gate.
- **D-4 Who triggers production.** (`knowledge/decisions/CD-007.md`) The production deployment is triggered from Slack by the user who holds the role the approved project plan names for it. The plan gate records that role and its Slack user.
- **D-5 User accounts.** (`knowledge/decisions/CD-008.md`) Whenever the SRS says the product has more than one user, it must also say how user accounts are created and made available: the registration or provisioning mechanism, and whether the accounts are real, simulated, or both. How it is implemented depends on the project, but it is never left unspecified. The SRS gate checks it, and the architecture says how accounts are provisioned in UAT (for example seeded demo accounts, D-3) and in production.

D-4 adds a second kind of approval beside the pinned gate approver (Q6 in `lib/gate-actions.mjs`). It is scoped to the production deployment of one project, and the gate approver still approves the plan that names the role.

## Themes

### T1 Open items as gate criteria

Findings: F-001, F-002, F-003, F-005, F-026, F-027. Decision: D-5.

- Every gap or open item records the phase that needs it. A gate's card lists the open items due at that gate, and the agent keeps asking until none is left.
- A defaults catalogue proposes the usual answer (for example Vercel hosting, D-1) for the owner to confirm. A decision that must appear in the SRS or the architecture needs explicit confirmation.
- The TOR interview asks about the delivery context: hosting for UAT and release, sign-in, and who owns work after closure.
- The plan names the role that triggers production (D-4) and the owner of work after closure.
- The plan's document index points to project.yaml for document status.
- The SRS states `Users: single` or `Users: multiple`; with multiple users, a requirement states the account provisioning mechanism and whether the accounts are real or simulated, and an acceptance criterion verifies it (D-5).

### T2 Technology decisions at the architecture gate

Findings: F-004, F-022.

- The architecture decides runtime and version, framework, storage, sign-in, and the hosting for UAT and for release. The gate refuses while any of them is deferred.
- The build writes the project's ci.json from those decisions.
- Built as the second Intelligent Unit: `docs/agent-architecture/architecture.md`. The gate also refuses a stack the build cannot install or test, which is where the second run failed.

### T3 Environments with walkthrough links

Findings: F-021, F-024. Decisions: D-1 to D-4.

- UAT deploys the approved, tested build to the UAT environment. The UAT card carries the walkthrough link and the user-journey videos recorded in a real browser, refusal screens included.
- After the delivery gate, the role holder named in the plan triggers the production deployment from Slack. The delivery record and the closure report carry the production link.
- The deploy credentials and the per-project hosting setup are added by the owner. The platform does not change Vercel settings on its own.
- First part, built: every new project has two open items, the UAT walkthrough link (due at the UAT gate) and the production link (due at closure). A person answers each with the link, or with the reason there is none, and the gate card shows the answer. Deploying is still done by a person.
- Second part, not built: the platform deploying to UAT and to production itself, the named demo identities (D-3), and the production trigger by the role the plan names (D-4). It needs deploy credentials and a hosting setup for each project from the owner, and it cannot be tested without them.

### T4 Reviews and cards

Findings: F-014, F-015, F-019, F-025.

- The Reviewer runs before the build card is posted and checks each issue against the architecture statements it implements.
- The build card shows acceptance status, not a commit count.

### T5 Platform reliability

Findings: F-009, F-017, F-029. (F-020 is closed: the development session reads Vercel logs.)

- A gate pull request merged by hand is detected, and the gate can record the decision, or the merge is prevented.
- The 2-minute schedule is diagnosed from Vercel logs with a token scoped to the team.
- A session that stops without a result or a notice, for example when production is deployed mid-run, is detected and resumed or reported (F-029).

### T6 Agent architecture, starting with the SRS

Decision: every step is an Intelligent Unit described on six dimensions, with a rubric scored by an independent verifier (`docs/agent-architecture/README.md`). Finding: F-028.

- The SRS step is rebuilt first (`docs/agent-architecture/srs.md`): a writer and a verifier under the Specification agent, the sixteen-section structure modelled on WP-SR-RS-01, and a ten-criterion rubric.
- T6 comes before T2, because the SRS comes before the architecture. The same skeleton is then applied to the other steps.


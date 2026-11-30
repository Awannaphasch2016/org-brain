# Release notes: Task Tracker Lite (task-tracker-lite-7655)

This delivery is the project's source code, tests and documents, taken from the approved UAT baseline (`83870fe276904682dbff37fea406ef980394de93`). **It does not include a deployment.** This release does not deploy anything, change any hosting setting or provide a live address.

## What is delivered

### Software (TOR 4.1)

A small internal web app (Next.js App Router, Node.js 24, Postgres). The code is in `src/` and the tests are in `tests/`. It covers each in-scope TOR item:

| TOR item | What the client receives | UAT result |
| --- | --- | --- |
| IS-001 Create tasks with a title and description | A create-task form. The title is required and holds 1 to 200 characters. The description is optional and holds up to 2000 characters. If a field fails, the form shows a message next to it and keeps what you typed. | met |
| IS-002 View tasks and their current status | A task list, newest first, with each task's status. An empty list shows "No tasks yet". Each task has a detail page with its title, description, status and creation date. | met |
| IS-003 Update task status | A status control with "To do", "In progress" and "Done". You can change between any of the three. If you save in two tabs, the last save wins. | met |
| IS-004 Persist task information between sessions | Postgres storage with versioned migrations that only add structure. Tasks stay through sign-out, session expiry and redeploys. Nothing deletes tasks automatically. | met |
| IS-005 Personal internal use by one user | One account, created by the provisioning step at deploy from `ACCOUNT_EMAIL` and `ACCOUNT_PASSWORD`. The app has no registration page. | met |
| IS-006 Restrict access through sign-in | Email and password sign-in. The password is stored only as a salted scrypt hash. Sessions end after 8 hours with no activity, and there is a "Sign out" action. Every page and action except sign-in needs a valid session. | met |

### Documents (TOR 4.2)

All of these are approved baselines in `docs/`:

- TOR: `docs/tor.md` (`49934bec50b85ba1a37903062161d07978d4b7c0`)
- Project plan: `docs/project-plan.md` (`a95b53a6e8da5653cb49fc2c30c07118f5ec9c3b`)
- SRS: `docs/srs.md` (`928fb43ae5d8dff4d36be806eadd35d67a1e4242`), with `docs/traceability.md`
- Architecture: `docs/architecture.md` (`f460be2d20de6a17fd51c3d0cd2b8fd427f24421`)
- Feature issues: `docs/feature-issues.md` (`6fde9a30e74205a9d3bead233be17611b306c897`)
- Implementation report: `docs/implementation-report.md` (`68e5150277938b76d17dfced77547ddfda8596af`). It includes the operator checklist for the Vercel dashboard.
- Test report: `docs/test-report.md` (`2026b938a9a3cb8f7e80bbc4042ff98dba603ffd`), with `docs/test-cases.md` and `docs/defects.md`
- UAT report: `docs/uat-report.md` (`83870fe276904682dbff37fea406ef980394de93`)
- Open-items register: `open-items.md`. All items are resolved.

## How to run

These steps come from the project's `ci.json` (`{ "runtime": "node", "version": "24", "install": "", "test": "node --test" }`) and `package.json`.

- Runtime: Node.js 24 (`engines.node` is `24.x`).
- Install for the tests: none. The tests use only Node's built-in test runner and in-memory stand-ins, so they need no packages and no network.
- Test, from `projects/task-tracker-lite-7655/`: `node --test`. Result for this release: 130 tests, 130 passed, 0 failed.
- Run the application. This is outside the CI check and needs network access and a Postgres database:
  1. `npm install` (installs `next`, `react`, `react-dom` and `pg`).
  2. Set the environment variables `DATABASE_URL` (Postgres over TLS), `ACCOUNT_EMAIL` and `ACCOUNT_PASSWORD`. Set `ACCOUNT_REMOVE=true` only when you want to remove the account.
  3. `npm run build`. This runs the provisioning step (`node src/scripts/provision.js`: migrations and account reconciliation) and then `next build`. If provisioning fails, the build fails.
  4. `npm start`.
- To host it on Vercel, follow the operator checklist in `docs/implementation-report.md` (ISS-001). It covers Node 24.x, the Preview and Production values of the variables above, and Deployment Protection on previews. This release does not do any of these steps.

## Known limitations

UAT rated 9 of the 37 SRS acceptance criteria as **partly met**. Each of them needs a check on a live deployment, which the approved automated tests cannot do. The owner reported that each live check passed (under OI-005 or OI-006). **No logs, table snapshots or screenshots were attached** (proofs P-001 and P-002). This means only the sandbox logic is proven by evidence. The live behaviour rests on the owner's report alone, and the client accepts it on that basis. To close each gap, the client attaches the missing evidence or repeats the check on their own deployment.

- AC-020 (partly met): Tasks surviving a redeploy is shown only against the sandbox stand-in database (TC-027). No deploy logs or table snapshots from the UAT environment are attached (P-001). Persistence on a real redeploy has not been demonstrated with evidence.
- AC-023 (partly met): TC-036 checks only the markup and CSS. The run of AC-003, AC-008, AC-012, AC-016 and AC-005 in current Chrome, Edge, Firefox and Safari was a manual owner check with no record. No automated test covers real browsers, so a browser-specific problem would not be caught by the delivered tests.
- AC-024 (partly met): The single-column phone layout is checked only in CSS (TC-036). The portrait phone check was a manual owner check with no record.
- AC-025 (partly met): The HTTP-to-HTTPS redirect, the Secure cookie and TLS-only database connections are proven only in the sandbox (TC-034). HTTPS on the live UAT and production addresses was not shown with evidence.
- AC-031 (partly met): Changing the password through a deploy is proven only in the sandbox (TC-002). No deploy logs from a real redeploy are attached (P-001).
- AC-032 (partly met): Removing the account through a deploy (`ACCOUNT_REMOVE=true`) is proven only in the sandbox (TC-004). No deploy logs from a real redeploy are attached (P-001).
- AC-033 (partly met): Re-creating the account with every earlier task keeping its latest status is proven only in the sandbox (TC-004). No deploy logs or table snapshots are attached (P-001).
- AC-036 (partly met): The separation between the UAT demo identity and the production account, and demo credentials failing in production, are proven only in the sandbox (TC-005). There is no evidence from the two live deployments. This depends on the client keeping separate Preview and Production values in Vercel.
- AC-037 (partly met): Deployment Protection on UAT previews is a Vercel setting that no test can exercise. TC-035 checks only the scope mapping. The P-002 screenshots were not attached. Until it is confirmed, the client must not assume the UAT preview is protected.

Other limitations that follow from how the project was built:

- The automated tests run the application logic against an in-memory Postgres stand-in and do not load the real `pg` driver or the Next.js runtime. The real build and database were exercised only in the owner-reported runs above (OI-006, OI-005).
- On purpose, the app has no task edit or delete, no in-app password change or reset, no email change and no account lockout (approved SRS scope).

Open defects: none. `docs/defects.md` records no defects.

## Not delivered

- Out of scope under the frozen TOR, so not built and not evaluated: OS-001 external customer access, OS-002 payment processing, OS-003 third-party project-management integrations, OS-004 advanced analytics, OS-005 mobile-native applications, OS-006 multiple users and assigning tasks to team members.
- Deployment: this is a source and docs delivery only. This release does not deploy anything, configure hosting or provide a live address.

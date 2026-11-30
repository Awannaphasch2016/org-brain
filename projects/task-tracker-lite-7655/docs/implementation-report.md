# Task Tracker Lite — Implementation Report

| Field | Value |
| --- | --- |
| Project id | task-tracker-lite-7655 |
| Derived from feature issues | `docs/feature-issues.md`, merge commit 6fde9a30e74205a9d3bead233be17611b306c897 |
| Derived from architecture | `docs/architecture.md`, merge commit f460be2d20de6a17fd51c3d0cd2b8fd427f24421 |
| Build branch | `impl/task-tracker-lite-7655/20261130T160640Z` |
| Test command | `node --test` (run from `projects/task-tracker-lite-7655`) |

## Build approach (owner decision)

The build sandbox has no network and the project check has no install step, so `next`, `react` and the Postgres driver `pg` cannot be installed or run in tests. The owner chose (Slack thread 1796038729.527199, `ask_question`, responder U0CFRUV378D, 2026-11-30T16:09:39.239Z): **plain-Node core + thin Next.js layer**.

- All behaviour (migrations, provisioning, sign-in, sessions, the access guard, the task service, the action handlers and the UI view helpers) lives in dependency-free modules under `src/lib/` and `src/scripts/`. The tests exercise them with Node's built-in test runner against an in-memory fake of the SQL client (`tests/helpers/fake-db.js`), which runs the same SQL statements the application sends to Postgres.
- The Next.js App Router files (`src/app/`, `src/middleware.js`) and the `pg` wiring (`src/lib/db/pg.js`) are thin adapters that the tests do not load. Tests check their source statically. They are built and run for real on Vercel, which installs the dependencies in `package.json`. Open item OI-006 tracks the real build, the browser checks and the run against Postgres for the testing phase.
- Steps that only a person can do in the Vercel dashboard (Node version, scoped environment variables, Deployment Protection) and proofs P-001 and P-002 are tracked as open item OI-005, needed by UAT.

## Issues

### ISS-001 — Vercel project, Node.js 24, environment scopes and UAT Deployment Protection

- GitHub issue: #171
- Requirements: FR-021, FR-022, NFR-003
- Paths changed: `package.json`, `ci.json`, `src/lib/config.js`, `src/lib/http/https.js`, `src/middleware.js`, `src/app/layout.js`, `src/app/globals.css`, `tests/iss-001-hosting.test.js`
- Delivered:
  - `package.json` pins `engines.node` to `24.x`, so Vercel builds on Node.js 24. It declares Next.js (App Router), React and `pg`. The `build` script is `node src/scripts/provision.js && next build`, so provisioning runs before `next build` and a failed step fails the deploy.
  - `ci.json` for the project check: Node 24, no install, `node --test`.
  - `src/lib/config.js` names the four scoped variables (`DATABASE_URL`, `ACCOUNT_EMAIL`, `ACCOUNT_PASSWORD`, `ACCOUNT_REMOVE`) with no defaults, and maps `VERCEL_ENV` `preview` to UAT (Preview scope) and `production` to production (Production scope).
  - `src/middleware.js` (Node.js runtime) redirects any plain HTTP request to HTTPS with a 308 and sets `Strict-Transport-Security` on every response (AC-025), on top of Vercel's own HTTPS redirect.
  - The App Router root layout sets the device-width viewport; `globals.css` gives a single column with no sideways overflow.
- Operator checklist in the Vercel dashboard (OI-005): set Node.js version 24.x; set `DATABASE_URL` (UAT database), `ACCOUNT_EMAIL` and `ACCOUNT_PASSWORD` (demo identity) in the **Preview** scope only; set `DATABASE_URL` (production database), `ACCOUNT_EMAIL` and `ACCOUNT_PASSWORD` (real account) in the **Production** scope only; set `ACCOUNT_REMOVE` only when removing the account; turn on Deployment Protection → Vercel Authentication for preview deployments (AC-037, proof P-002).
- Test result: `node --test` — 7 tests, 7 pass, 0 fail.

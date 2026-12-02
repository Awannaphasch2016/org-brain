# Task Tracker Lite: operations notes

An internal web application in which Members and Administrators track tasks and Administrators manage accounts. Built on Node.js 24 with Next.js 15 (App Router), Auth.js (`next-auth` 5) and the `pg` driver, as the approved architecture decides.

## Layout

The project folder is the application root. Next.js uses its `src/` directory convention.

| Architecture path | Path in this project |
| --- | --- |
| `lib/domain/*`, `lib/services/*`, `lib/repo/*`, `lib/server/*` | `src/lib/...` |
| `app/...` | `src/app/...` |
| `auth.js`, `middleware.js` | `src/auth.js`, `src/middleware.js` |
| `scripts/migrate.js`, `migrations/NNN-name.sql` | `src/scripts/migrate.js`, `src/migrations/NNN-name.sql` |
| `test/unit/*.test.js` | `tests/unit/*.test.js` (plain modules only, no packages) |
| `checks/pg/*.check.js`, `checks/browser/*.check.js` | `tests/checks/pg/*.check.js`, `tests/checks/browser/*.check.js` |

`node --test` loads only `tests/unit/*.test.js` (no default pattern matches `*.check.js`), so it runs with no `node_modules`.

## Hosting (C-008)

- Vercel project with the Next.js framework preset. Previews are behind Vercel deployment protection (OI-009).
- The product is served only over HTTPS by Vercel: Vercel redirects plain HTTP to HTTPS (NFR-003). This is verified on the live deployment by AC-047.
- Data recovery relies on Neon's standard backups and point-in-time restore of the production branch; no recovery time target is set (NFR-008).

## Environment

| Variable | Where | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Vercel production and preview; project check | Pooled connection used by the application |
| `DATABASE_URL_UNPOOLED` | Vercel production and preview; project check | Direct connection used by `src/scripts/migrate.js` (advisory lock) |
| `AUTH_SECRET` | Vercel production and preview (OI-014, OI-015); project check (test-only value in `ci.json`) | Signs the session cookie |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Vercel production (OI-014) | Google sign-in; the provider is registered only when both are set |
| `FIRST_ADMIN_EMAIL`, `FIRST_ADMIN_NAME` | Vercel production (OI-014) | First Administrator, created by the production build only when no account exists |
| `DEMO_SIGN_IN=1` | Project check only | Demo seed and demo sign-in outside Vercel; ignored when `VERCEL_ENV=production` |
| `AUTH_TRUST_HOST=true` | Project check only | Auth.js host trust outside Vercel |

## Commands

- `npm ci`: install (needs `package-lock.json`, see the implementation report).
- `npm run build`: migrate and seed (`src/scripts/migrate.js`), then `next build`.
- `npm run start`: `next start` on `PORT` (default 3000).
- `node --test`: unit tests, no packages.
- `npm run check:pg`: Postgres port tests and the last-Administrator concurrency check (P-002); needs `DATABASE_URL`.
- `npm run check:browser`: Playwright and axe walkthroughs against `http://localhost:3000` (P-006, P-007).

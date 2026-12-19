# Plan: the first admin account and public walkthrough sites

Status: plan for the owner's review. Nothing here is built yet. Owner decisions it rests on: "yes on the first admin" and "I think we should make it public" (19 Dec 2026, recorded in `knowledge/decisions/CD-051.md`).

## The problem

A generated project such as nrct-ecert has its own sign-in. Its first account, the Super Admin, is created only when someone sets two Vercel environment variables (`SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_TEMP_PASSWORD`) and runs `pnpm run bootstrap` by hand. Nothing in the platform does either. So acceptance testing (UAT) stops and waits for a person, although the account could be made by the platform and changed by its owner later.

Today (facts, from `lib/vercel-previews.mjs` and nrct-ecert's source at PR #49):

- At plan approval the platform creates the Vercel project and sets only the database variables (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`).
- The project's build runs `next build` only: no migration, no bootstrap, no seed.
- `bootstrap-super-admin.mjs` creates the Super Admin only if none exists, stores a scrypt hash, and forces a password change at first sign-in. The database allows one Super Admin (`accounts_single_super_admin`).
- The demo seed has fallback passwords written in the code. With a public site, anyone who reads the repository could sign in with them.

## The standard (every generated project)

1. **One way to start.** Every generated project has a bootstrap step that creates its **first admin account** only when no admin exists, from two settings the platform provides: `FIRST_ADMIN_EMAIL` and `FIRST_ADMIN_TEMP_PASSWORD`. The password is stored only as a hash. The account must change its password at first sign-in. When an admin already exists, the step does nothing, so running it twice is safe.
2. **Run at deploy.** The build (or a post-deploy step) runs the migration and then the bootstrap, so a fresh walkthrough site is ready to sign in to with no manual step. This joins the open item "Vercel build runs each project's migration" (Option A from 18 Dec).
3. **No passwords in code.** Demo accounts, when a project has them, read their passwords from platform settings and have none in the code. The seed creates no second Super Admin; demo accounts take other roles.

The architecture phase agent's checklist and the build guard check these three points, so the platform does not have to trust that each project remembered them.

## What the platform does

At plan approval, where `ensureVercelProject` creates the Vercel project and its database:

1. Generate a strong random temporary password (at least 24 characters from a secure random source).
2. Set `FIRST_ADMIN_EMAIL` to the email of the person who started the run, and `FIRST_ADMIN_TEMP_PASSWORD` to the generated password, as **sensitive** Vercel variables (not readable back through the API or dashboard).
3. Keep the temporary password in the platform's database, encrypted, for the one-time reveal below. Never in Slack, GitHub, logs or run findings.
4. After the first deploy has created the account, delete `FIRST_ADMIN_TEMP_PASSWORD` from Vercel. The account's hash is in the project's database; the setting is no longer needed.

## How the person gets the password

1. The project's Slack thread says that the first admin account is ready and links to a page on Org Brain. The message holds no password.
2. The page shows the site link, the email and the temporary password once, only to the person who started the run, signed in to Org Brain. After it is shown, the stored copy is deleted. A second visit says it was already shown and offers a new one.
3. "New password" makes a new temporary password, sets it on the account through the project's own reset path, and shows it once in the same way. This is also how a lost password is recovered before the project has email.
4. Every reveal and reset is written to the audit trail with who did it and when, without the password.

## Who can make themselves admin

Anyone who can write to a project's database or its Vercel settings can already create an admin. The plan does not change that; it narrows who can:

- Database access stays with the platform (its Neon key) and the owner.
- The platform's Vercel token can set variables only in the team's projects.
- No password is ever in the repository, Slack, GitHub or logs, and the temporary one stops working after the first sign-in.

## Public walkthrough sites

Per CD-051, walkthrough links are public for now. The platform turns Vercel Authentication off when it creates the project (`ssoProtection: null` through the Vercel API), so nobody has to change it by hand. The project's own sign-in is what protects it.

## Out of scope here

- Crons on generated projects (the build guard refuses them today; nrct-ecert's open item OI-046).
- Custom domains.
- Real identity providers for release: still decided at the architecture gate.

## Order of work, after approval

1. Platform: generate, store and set the first admin settings at project creation; remove the temporary setting after the first sign-in; turn protection off.
2. Org Brain page: the one-time reveal and "New password", owner-only, audited.
3. Standard: the architecture checklist and build guard checks; the phase agents' knowledge entry.
4. nrct-ecert: rename its settings to the standard ones, remove the seed's fallback passwords, and run migration and bootstrap at deploy. Then UAT can continue.

Each step is its own pull request with tests, for the owner to review and merge.

# Defects: Task Tracker Lite

- Project: task-tracker-lite-1675
- Tested build: implementation baseline merge commit 94fe5f6b9338d41b0b48333a6d85c16a9472b9d2

The system tests (`node --test`, 2026-12-02: 223 pass, 0 fail, of which 65 are system tests) found no defect. The project check on GitHub found the one below.

### D-001 The product's build fails in the project check, so no browser scenario runs

Severity: major
Status: open
Issue: ISS-001, ISS-006
Requirements affected: none shown to fail. The browser-only acceptance criteria (AC-001, AC-004, AC-006, AC-008, AC-010 to AC-012, AC-015, AC-018, AC-022, AC-025, AC-028 to AC-033, AC-036, AC-038, AC-039, AC-044, AC-048, AC-049, AC-050) and SC-001 and SC-002 have no browser evidence, because none of the 7 scenarios ran in any browser.
Steps:
1. The project check ran `npm ci`, then the build command `npm run build` (`node src/scripts/migrate.js && next build`) on pull request #294, commit ba36812aa6747be72c56bcef2cdd00fc5c67afe1.
2. The build stopped with exit 1, before the product started. Result: "build failed (exit 1)", 0 of 0 scenario runs. Run and log: https://github.com/Awannaphasch2016/org-brain/actions/runs/46940282817 (the first verification, on #287, never posted a result).
What the sandbox shows:
- `next build` on the same code with `DEMO_SIGN_IN=1`, `AUTH_TRUST_HOST=true` and `AUTH_SECRET` completes and lists all 13 routes, so the Next.js half of the build is not the failure.
- `node src/scripts/migrate.js` exits 1 in exactly two cases. If `DATABASE_URL_UNPOOLED` is not set, it fails with "DATABASE_URL_UNPOOLED must be set: the build migrates the database before building", even when `DATABASE_URL` is set. If the Postgres it names cannot be reached, it fails with "[migrate] connect ECONNREFUSED".
- The architecture (C-007, Interfaces) runs migrations only on `DATABASE_URL_UNPOOLED` and says the project check provides it. If the project check gives only `DATABASE_URL`, the migration step fails every time. Which of the two cases happened is in the run log above. Either the build falls back to `DATABASE_URL` when `DATABASE_URL_UNPOOLED` is absent (a product change), or the project check sets `DATABASE_URL_UNPOOLED` (an environment change).
Retest: (open) a project check run on the test pull request where the build passes and the 7 scenarios run.

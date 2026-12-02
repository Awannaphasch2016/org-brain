# Defects: Task Tracker Lite

- Project: task-tracker-lite-1675
- Tested build: implementation baseline merge commit 94fe5f6b9338d41b0b48333a6d85c16a9472b9d2

The system tests (`node --test`, 2026-12-02: 223 pass, 0 fail, of which 65 are system tests) found no defect in the product.

### D-001 The build fails in the project check, so no browser scenario runs (not a product defect)

Severity: major
Status: closed
Issue: ISS-001, ISS-006
Steps: on pull requests #294 and #295, the project check's `npm run build` (`node src/scripts/migrate.js && next build`) stopped with exit 1 before the product started, so 0 scenario runs took place (runs 46940282817 and 46942141011). In the sandbox, `next build` completes, and `src/scripts/migrate.js` exits 1 only when `DATABASE_URL_UNPOOLED` is not set or the database cannot be reached.
Resolution: not a product defect. The project check did not set `DATABASE_URL_UNPOOLED`, which the approved architecture (C-007, Interfaces) says the check provides. The product behaves as designed. The project owner (U0CFRUV378D) decided this in the gate revision of pull request #295, 2026-12-02: not a product defect; fixed in the platform.
Retest: the project check run on the pull request that replaces #295, with the platform fix (see the test report and the pull request notes for the per-scenario results).

# Defects: Task Tracker Lite

- Project: task-tracker-lite-1675
- Tested build: implementation baseline merge commit cdd397e20423a1f64bd9c34323eee358c231d02c (pull request #309, the build run that fixed D-002 and D-003). D-001 to D-003 were found on build 94fe5f6b9338d41b0b48333a6d85c16a9472b9d2.

The system tests (`node --test`, 2026-12-02: 223 pass, 0 fail, of which 65 are system tests) found no defect in the product. The project check run on pull request #301 (https://github.com/Awannaphasch2016/org-brain/actions/runs/46961567806) passed 16 of 23 scenario runs and found D-002 and D-003, both on refusal screens.

Retest on build cdd397e (2026-12-04): `node --test` passes 242 of 242 (8 system test files, 71 system tests, including the new retest file `tests/system/refusal-redirects.test.mjs`). The project check on test pull request #312 (commit e64fb54, run https://github.com/Awannaphasch2016/org-brain/actions/runs/47361062811) passed 23 of 23 scenario runs, so D-002 and D-003 are closed. No new defect was found. No defect is open.

### D-001 The build fails in the project check, so no browser scenario runs (not a product defect)

Severity: major
Status: closed
Issue: ISS-001, ISS-006
Steps: on pull requests #294 and #295, the project check's `npm run build` (`node src/scripts/migrate.js && next build`) stopped with exit 1 before the product started, so 0 scenario runs took place (runs 46940282817 and 46942141011). In the sandbox, `next build` completes, and `src/scripts/migrate.js` exits 1 only when `DATABASE_URL_UNPOOLED` is not set or the database cannot be reached.
Resolution: not a product defect. The project check did not set `DATABASE_URL_UNPOOLED`, which the approved architecture (C-007, Interfaces) says the check provides. The product behaves as designed. The project owner (U0CFRUV378D) decided this in the gate revision of pull request #295, 2026-12-02: not a product defect; fixed in the platform.
Retest: project check run 46961567806 on pull request #301, with the platform fix: the build passed and all 7 scenarios ran (23 runs).

### D-002 A disabled Member's next request lands on an https address the product does not serve, instead of sign-in with "You do not have access"

Severity: major
Status: closed
Issue: ISS-009
Requirements: FR-008, FR-003 (AC-014; SRS 13 SC-002 step 4)
Scenario: SC-002 "Refusals and account control", step 4. Failed in chromium (desktop), firefox (desktop), webkit (desktop) and chromium (phone).
Steps:
1. Member B signs in; the scenario keeps Member B's session cookie.
2. Admin One disables Member B. The account list then shows Member B as Disabled: this check (AC-015) passed, the 9th of 9 passing checks.
3. With Member B's session cookie, open `/tasks` on the started product (plain HTTP).
Expected: the request is not carried out, Member B ends at `/signin?error=denied` with "You do not have access", and the cookie is removed (architecture C-005: `getActor()` redirects to `/api/session/end?reason=denied`, which answers 303 to `/signin?error=denied`).
Actual: the navigation fails with a TLS error in every browser: chromium "net::ERR_SSL_PROTOCOL_ERROR at https://localhost:4000/tasks", firefox "SSL_ERROR_UNKNOWN", webkit "Error performing TLS handshake: An unexpected TLS packet was received". The browser was sent to an `https://` address on a product that serves plain HTTP, so Member B sees an error, not the sign-in page with "You do not have access". The rest of SC-002 did not run: refused sign-in, "Member B (disabled)", last Administrator, re-enable.
Notes: replaying a saved session cookie works in the session scenario (its role-change checks passed in all three browsers), so the fault is on the disabled-account path. The step that builds an absolute address there is the session-end handler (`new URL('/signin?error=denied', request.url)`) after `getActor()` redirects. The middleware redirect for requests with no session, built the same way, worked in every browser (all AC-045 checks passed). Videos: SC-002-chromium.webm, SC-002-firefox.webm, SC-002-webkit.webm, SC-002-chromium-phone.webm in the run above.
Reproduced: run 46963479206 on pull request #302 failed the same way in the same four runs.
Fix: build run 20261204T075855Z (pull request #309, merge commit cdd397e): the session-end handler answers a relative `Location`.
Retest: system test `tests/system/refusal-redirects.test.mjs` passes on cdd397e (node --test, 2026-12-04); project check run https://github.com/Awannaphasch2016/org-brain/actions/runs/47361062811 on pull request #312 (commit e64fb54): SC-002 passed 19 of 19 checks in chromium, firefox and webkit (desktop) and chromium (phone), including step 4: Member B at `/signin?error=denied` with "You do not have access", cookie removed, sign-in again refused.

### D-003 Signing in with an email that has no account does not show "You do not have access" at sign-in

Severity: major
Status: closed
Issue: ISS-009
Requirements: FR-003 (AC-007)
Scenario: E2E-SESSION "Sign-in, sign-out and the session gate", step AC-007. Failed in chromium, firefox and webkit (desktop). The other 12 checks of the scenario passed in each browser.
Steps:
1. On `/signin` (no session), enter `nobody@example.test` in the Email field and choose "Sign in with email".
Expected: the person is at `/signin`, sees "You do not have access", and has no session cookie (architecture C-005: a refused demo sign-in ends at `/signin?error=denied`).
Actual: the check "\"You do not have access\" is shown and no session starts (AC-007)" failed in all three browsers. The page left plain `/signin`, but did not show `/signin` with the message and no session cookie. Which part failed (address, message or cookie) is in the video. Like D-002, this refusal ends with a redirect the product builds itself (Auth.js credentials refusal, then `redirect('/signin?error=denied')`).
Notes: signing in as a seeded identity, sign-out, and the redirect to sign-in without a session all passed in the same scenario. Videos: E2E-SESSION-chromium.webm, E2E-SESSION-firefox.webm, E2E-SESSION-webkit.webm in the run above.
Reproduced: run 46963479206 on pull request #302 failed the same check in the same three browsers.
Fix: build run 20261204T075855Z (pull request #309, merge commit cdd397e): the demo sign-in forms are plain HTML form POSTs to `/api/auth/demo-signin`, which refuses before Auth.js and answers relative 303s.
Retest: system test `tests/system/refusal-redirects.test.mjs` passes on cdd397e (node --test, 2026-12-04); project check run https://github.com/Awannaphasch2016/org-brain/actions/runs/47361062811 on pull request #312 (commit e64fb54): E2E-SESSION passed 13 of 13 checks in chromium, firefox and webkit, including AC-007 ("You do not have access" at sign-in, no session); SC-002 step 4 (a Disabled Member signing in again is refused) passed in all four runs.

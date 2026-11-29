# Defects: Task Tracker Lite

Build under test: implementation baseline merge commit fd0051fba256f1928ee59256d8f643f2a926348e.
System tests: `projects/task-tracker-lite/tests/system/`. Each open defect has a matching `todo` test that runs and reports its current result without failing the run.

No critical or major defect was found. Every FR and NFR in the approved SRS passed its system test cases.

### D-001 Session cookie outlives closing the browser

Severity: minor
Status: open
Issue: ISS-002
Steps: Start the server (`src/main.mjs`). Sign in as a team member through `/auth/login` and the identity provider callback. Look at the `Set-Cookie` header for `ttl_session`. It is `Path=/; HttpOnly; SameSite=Lax; Max-Age=28800` (plus `Secure` by default). Because it has `Max-Age`, the browser keeps it as a persistent cookie, so the session stays active for up to 8 hours after the browser is closed. Architecture C-002 says "Signing out, or closing the browser, ends the session", and SRS 2.1 defines a session the same way. No FR or NFR fails: sign-out ends the session on the server (TC-004), and the session belongs to the identified team member. Expected: a session cookie with no `Max-Age` or `Expires`, with the server-side expiry kept. Test: `tests/system/access-control.test.mjs`, "TC-004 closing the browser ends the session" (todo D-001).
Retest: (when closed) the test run or commit that shows the fix

### D-002 Malformed percent-encoding in the session cookie or task id gives 500 internal error

Severity: minor
Status: open
Issue: ISS-002
Steps: Start the server. (1) Send `GET /api/tasks` with header `Cookie: ttl_session=%E0`. The response is 500 `{"error":{"code":"internal"}}` instead of 401 `not_signed_in`. (2) Send `GET /` with the same cookie. The response is 500 instead of a redirect to sign-in. (3) As a signed-in member, send `POST /api/tasks/%E0/status`. The response is 500 instead of a 4xx. The cause is `decodeURIComponent` throwing a `URIError` in `parseCookies` (src/http.mjs) and in the API route matching (src/api.mjs). No task data is returned and nothing changes, so AC-001 and NFR-002 still hold. A server cookie is always base64url, so this happens only when the cookie has been tampered with. Expected: 401 or a redirect to sign-in for a bad cookie, and 400 or 404 for a bad task id. Test: `tests/system/access-control.test.mjs`, "TC-001 a malformed session cookie or task id ..." (todo D-002).
Retest: (when closed) the test run or commit that shows the fix

---
description: Write system tests, test cases traced to requirements and issues, and a defect log for an approved build.
---

# Write system tests

`docs/test-cases.md` holds one entry per test case:

```markdown
### TC-001 A team member creates a task

Requirements: FR-001, FR-002
Issues: ISS-001
Test: projects/<id>/tests/system/create-task.test.mjs
Expected: the task is stored with its title and creator, and a later session lists it.
```

Every `FR-nnn` and `NFR-nnn` of the approved SRS appears in at least one test case. Every proof entry (`P-nnn`) of the approved architecture appears in `docs/test-cases.md` on a `Proof:` line: the test case that shows it, or why no test here can (for example, it needs the deployed hosting). `Test` is a file under `tests/system/` in this pull request.

`docs/defects.md` holds one entry per defect found:

```markdown
### D-001 Status change by a non-assignee is accepted

Severity: critical
Status: open
Issue: ISS-004
Steps: ...
Retest: (when closed) the test run or commit that shows the fix
```

Severity is `critical` (a requirement fails or data is lost), `major` (a requirement works only partly), or `minor` (cosmetic or wording). A closed defect cites its retest. Do not reintroduce anything the TOR excludes, and do not test it.

## Browser scenarios

A browser scenario is `projects/<id>/tests/e2e/<name>.scenario.mjs`. It imports nothing. The project check (`scripts/project-verify.mjs`) builds and starts the product, then calls it once per browser and screen size, with an empty database each time:

```js
export const scenario = { id: "SC-01", title: "UAT acceptance walkthrough", criteria: ["AC-003", "AC-008"], phone: true };

export default async function run({ page, baseUrl, env, step, check, redeploy }) {
  await page.goto(`${baseUrl}/`);
  await check("1. a visitor is sent to the sign-in page", async () => page.url().endsWith("/sign-in"));
  await step("Step 1 · FR-002", "Open the task list without signing in: the sign-in page is shown.");
  // ...
}
```

- `page` is a Playwright page. Use what a person sees: labels, button text, headings.
- `check(label, fn)` records one result. It passes when `fn` returns true or finishes without returning anything, and fails when `fn` throws or returns false. Write one check per expected result in the SRS, and name the step and what is expected.
- `step(title, line)` puts a caption on the video. Use the SRS step number and requirement ids.
- `redeploy()` stops the product, runs its build command again, and starts it, as a redeploy would.
- `env` holds the non-secret values from `ci.json`, such as the UAT demo identity.
- `phone: true` also runs the scenario at phone width.
- `now: "2026-12-14T09:00:00+07:00"` fixes the time for that scenario: the product starts with that instant in `KARANT_NOW`, and the browser's clock shows it. Use it for every scenario whose result depends on the date, the weekday, or the time of day, with a time inside the window the SRS describes (and a second scenario outside it when the SRS says what happens then), so the check gives the same result on any day it runs. The verification shows the time it was set to. Write the offset the TOR's office time uses.
- After an action that saves, check what the page shows, including controls such as a selected option: a person reads those too.


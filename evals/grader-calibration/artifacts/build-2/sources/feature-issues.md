# Feature issues: Working Days

- Project id: working-days
- Derived from: approved architecture `docs/architecture.md`.
- Status: approved at the issue-plan gate.

## ISS-001

Title: Calendar rules
Source: C-001
Requirements: FR-001, FR-002, FR-004
Depends: none
Acceptance: Unit tests show that `parseDate` accepts 2026-12-01 and 2024-02-29 and refuses 2026-02-30, 2026-13-01, 2026-12-1 and 26-12-01; that `countWorkingDays` gives 8 for AC-001's dates and holidays, 1 for 2026-12-07 alone and 0 for 2026-12-05 alone; and that it refuses an end before the start and a range of 367 days with the FR-004 messages, and accepts 366 days.

## ISS-002

Title: Holiday list
Source: C-002
Requirements: FR-003, FR-005
Depends: ISS-001
Acceptance: Unit tests show that a valid list loads as a set of days in which a date listed twice appears once, and that a missing file, a file that is not JSON, an object, and a list holding "2026-12-32" each give the FR-005 message.

## ISS-003

Title: Command line
Source: C-003
Requirements: FR-001, FR-004, FR-005, NFR-001
Depends: ISS-001, ISS-002
Acceptance: Unit tests of `run` and one test that runs `node cli.mjs` as a child process show that AC-001 prints `8` with exit code 0 and nothing on standard error; that each refusal of FR-004 gives its message on standard error, nothing on standard output, and exit code 2; that a bad holiday list gives exit code 3 and the FR-005 message; and that the repository's `holidays.json` loads.

# Architecture Design: Working Days

# Introduction

Architecture structure: 2

| Field | Value |
| --- | --- |
| Project id | working-days |
| Approver | Kim (HR lead), Slack user U0APPROVER1 |
| Status | Approved at the architecture gate |

SRS baseline: 97be071fe0e70e95d1a9f7e95e09471b0b80101a646f39a12001d1f2725e2b5d

A command-line tool in plain JavaScript with Node built-ins only: a calendar module that counts working days, a loader for the holiday list, and the command line that joins them. Nothing is hosted and nothing is stored but the holiday list in the repository.

# Constraints

| Constraint | Source | Effect on the design |
| --- | --- | --- |
| Command line only, no hosted service | OS-003 | One script, `cli.mjs` |
| Node 24, no packages, no network | NFR-001 | Node built-ins only |
| Dates without time zones | FR-002, OS-002 | Every date is handled as a UTC calendar day |

# Components

### C-001 Calendar rules

Source: FR-001, FR-002, FR-004
Location: `lib/days.mjs` (plain module, no imports)
Responsibility: `parseDate(text)` accepts only `YYYY-MM-DD` with a two-digit month and day and a real calendar date (it builds the UTC date and checks that year, month and day come back unchanged), and returns the day number since 1970-01-01, or `null`. `countWorkingDays(start, end, holidays)` takes two day numbers and a `Set` of holiday day numbers; it refuses an end before the start and a range of more than 366 days (counting both ends) by returning `{ ok: false, message }` with the FR-004 message, and otherwise returns `{ ok: true, count }`: the days from start to end, both included, whose UTC weekday is Monday to Friday and which are not in `holidays`.

### C-002 Holiday list

Source: FR-003, FR-005
Location: `lib/holidays.mjs` (imports `node:fs` and C-001)
Responsibility: `loadHolidays(path)` reads the file, parses it as JSON and checks that it is an array whose every entry `parseDate` accepts; it returns `{ ok: true, holidays }` with a `Set` of day numbers (so a date listed twice counts once), or `{ ok: false, message }` with the FR-005 message when the file is missing, is not JSON, is not an array, or holds an entry that is not a real date.

### C-003 Command line

Source: FR-001, FR-004, FR-005
Location: `cli.mjs`
Responsibility: `run(args, { holidaysPath })` returns `{ code, stdout, stderr }`: with not exactly two arguments, code 2 and the usage message; with a date `parseDate` refuses, code 2 and the date message; with a holiday list C-002 refuses, code 3 and its message; with a range C-001 refuses, code 2 and its message; otherwise code 0 and the count followed by a newline. The holiday list is `holidays.json` beside `cli.mjs`; tests pass another path. When run as a script, `cli.mjs` writes `stdout` and `stderr` and exits with `code`. Dates are checked before the holiday list is read.

# Interfaces

| Module | Functions |
| --- | --- |
| `lib/days.mjs` | `parseDate(text) → number | null`, `countWorkingDays(start, end, holidays) → { ok, count } | { ok: false, message }`, `MESSAGES` |
| `lib/holidays.mjs` | `loadHolidays(path) → { ok, holidays } | { ok: false, message }` |
| `cli.mjs` | `run(args, { holidaysPath }) → { code, stdout, stderr }` |

# Data

`holidays.json`: a JSON array of `YYYY-MM-DD` strings, edited by HR in the repository. No other data.

# Decisions and deferrals

### Technology decisions

| Decision | Choice | Decided by |
| --- | --- | --- |
| Runtime | Node.js 24 | U0APPROVER1 2026-12-05 |
| Framework | none | U0APPROVER1 2026-12-05 |
| Storage | none: the holiday list is the file `holidays.json` in the repository | U0APPROVER1 2026-12-05 |
| Production sign-in | none: a command-line tool | U0APPROVER1 2026-12-05 |
| UAT hosting | none: HR runs the tool from a checkout on their own computers | U0APPROVER1 2026-12-05 |
| UAT sign-in | none | U0APPROVER1 2026-12-05 |
| Release hosting | none: a tagged commit of the repository | U0APPROVER1 2026-12-05 |
| Install command | none | U0APPROVER1 2026-12-05 |
| Build command | none | U0APPROVER1 2026-12-05 |
| Start command | none | U0APPROVER1 2026-12-05 |
| Test command | `node --test` | U0APPROVER1 2026-12-05 |

### Deferrals

None.

# Candidates

### D-001 How dates are handled

Options: local `Date` objects; UTC day numbers
Chosen: UTC day numbers
Reason: FR-002 has no time zones; local dates shift across daylight-saving changes and the computer's zone.

### D-002 Where the holiday list lives

Options: a JSON file in the repository; a list inside the code
Chosen: a JSON file
Reason: HR edits it (IS-003) without touching code.

# Prototype and proof

### P-001 Counting

Claim: the count follows FR-002 and FR-003 across a year boundary and with weekend holidays.
Method: unit tests for AC-001 and AC-002 and for every refusal of FR-004.
Result: not yet run
Evidence: pending: the build's test run

# Traceability

| Requirement | Component | Note |
| --- | --- | --- |
| FR-001 | C-001, C-003 | |
| FR-002 | C-001 | |
| FR-003 | C-002 | |
| FR-004 | C-001, C-003 | |
| FR-005 | C-002, C-003 | |
| NFR-001 | C-001, C-002, C-003 | Node built-ins only |

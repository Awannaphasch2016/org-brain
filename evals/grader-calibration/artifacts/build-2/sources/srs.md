# Software Requirements Specification: Working Days

| Field | Value |
| --- | --- |
| Project id | working-days |
| Derived from | docs/tor.md (frozen) |
| Approver | Kim (HR lead), Slack user U0APPROVER1 |
| Status | Approved at the SRS gate |

## 1. Scope

In scope: IS-001 to IS-003. Out of scope: OS-001 to OS-004 (half days, leave, people, time zones, other countries, any web page or hosted service, external customer access).

## 2. Functional requirements

### FR-001

The tool shall be run as `node cli.mjs <start> <end>` with two dates in the form YYYY-MM-DD, and shall print to standard output one line holding the number of working days from the start date to the end date, both included, and end with exit code 0.

Source: IS-001

### FR-002

A working day shall be a Monday, Tuesday, Wednesday, Thursday or Friday that is not in the holiday list. Dates are calendar dates with no time of day and no time zone.

Source: IS-002, OS-002

### FR-003

The holiday list shall be the file `holidays.json` beside `cli.mjs`: a JSON array of dates in the form YYYY-MM-DD. A holiday that falls on a Saturday or a Sunday does not change the count, and a date listed twice counts once.

Source: IS-003

### FR-004

The tool shall refuse, print nothing to standard output, print the message to standard error and end with exit code 2 when:

- fewer or more than two dates are given: "Usage: node cli.mjs <start> <end>"
- a date is not a real date in the form YYYY-MM-DD (for example 2026-02-30, 2026-13-01 or 2026-12-1): "Dates must be real dates in the form YYYY-MM-DD, like 2026-12-01."
- the end date is before the start date: "The end date must not be before the start date."
- the range holds more than 366 days: "The range can be at most 366 days."

Source: IS-001, EL-001

### FR-005

When `holidays.json` is missing, is not a JSON array, or holds an entry that is not a real date in the form YYYY-MM-DD, the tool shall print "holidays.json must be a list of dates in the form YYYY-MM-DD." to standard error, nothing to standard output, and end with exit code 3.

Source: IS-003, EL-002

### NFR-001

The tool shall run on Node 24 with no installed packages and no network access.

Source: TOR 4

## 3. Acceptance criteria

### AC-001

Given the holidays 2026-12-25, 2026-12-26 and 2027-01-01, when `node cli.mjs 2026-12-21 2027-01-01` is run, then it prints `8` and ends with exit code 0 (ten weekdays, less two weekday holidays; 2026-12-26 is a Saturday). Verifies FR-001, FR-002, FR-003.

### AC-002

Given no holiday in December 2026, a start and end of 2026-12-07 (a Monday) prints `1`; a start and end of 2026-12-05 (a Saturday) prints `0`. Verifies FR-001, FR-002.

### AC-003

Each refusal of FR-004 prints its message to standard error, nothing to standard output, and ends with exit code 2; 2026-01-01 to 2027-01-01 (366 days) is accepted and 2026-01-01 to 2027-01-02 (367 days) is refused. Verifies FR-004.

### AC-004

A `holidays.json` that is missing, an object, or holds "2026-12-32" gives the FR-005 message and exit code 3. Verifies FR-005.

## 4. Decision record

| Id | Decision | Decided by |
| --- | --- | --- |
| EL-001 | The messages and exit codes of FR-004; at most 366 days | U0APPROVER1 2026-12-04 |
| EL-002 | The message and exit code of FR-005 | U0APPROVER1 2026-12-04 |

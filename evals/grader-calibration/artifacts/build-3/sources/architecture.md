# Architecture Design: Course Grades

# Introduction

Architecture structure: 2

| Field | Value |
| --- | --- |
| Project id | course-grades |
| Approver | Lee (training coordinator), Slack user U0APPROVER1 |
| Status | Approved at the architecture gate |

SRS baseline: e471e99eb751c3dec84425dab2c7e826a520429096d8bb8a57c43c3e4d402997

A command-line tool in plain JavaScript with Node built-ins only: a module with the grading rules and a command line that reads the mark sheet and writes the result. Nothing is stored.

# Constraints

| Constraint | Source | Effect on the design |
| --- | --- | --- |
| Command line only | OS-004 | One script, `grades.mjs` |
| Node 24, no packages, no network | NFR-001 | Node built-ins only |
| Nothing stored or sent | OS-001, OS-002 | The result goes only to standard output |

# Components

### C-001 Grading rules

Source: FR-002, FR-003, FR-004
Location: `lib/grades.mjs` (plain module, no imports)
Responsibility: `parseMark(text)` accepts a whole number from 0 to 100 after trimming spaces and returns it, or `null`. `finalMark(coursework, midterm, final)` works in whole numbers: the weighted sum in hundredths is `25 × coursework + 35 × midterm + 40 × final`, and the mark in tenths is that sum rounded half up, `floor((sum + 5) ÷ 10)`, so no binary rounding error can move a mark across a band. `letter(tenths)` gives the grade from the rounded mark in tenths: A from 800, B from 700, C from 600, D from 500, F below. `formatMark(tenths)` prints one decimal.

### C-002 Command line

Source: FR-001, FR-004, FR-005
Location: `grades.mjs`
Responsibility: `run(args, { readFile })` returns `{ code, stdout, stderr }`. With no file named, or a file it cannot read, code 2 and the usage message. Otherwise it splits the text into lines (accepting `\n` and `\r\n`), drops empty lines at the end, checks the first line, and checks every row in order with C-001, stopping at the first problem with code 2 and its FR-004 message, numbered by line in the file. Only when every row is valid does it build the whole output, `student,mark,grade` and one line per student in the order of the file, and return code 0, so a refused sheet never prints a partial result. When run as a script it writes `stdout` and `stderr` and exits with `code`.

# Interfaces

| Module | Functions |
| --- | --- |
| `lib/grades.mjs` | `parseMark(text) → number | null`, `finalMark(coursework, midterm, final) → tenths`, `letter(tenths) → "A" | "B" | "C" | "D" | "F"`, `formatMark(tenths) → string` |
| `grades.mjs` | `run(args, { readFile }) → { code, stdout, stderr }` |

# Data

The mark sheet is read; nothing is written but standard output and standard error.

# Decisions and deferrals

### Technology decisions

| Decision | Choice | Decided by |
| --- | --- | --- |
| Runtime | Node.js 24 | U0APPROVER1 2026-12-07 |
| Framework | none | U0APPROVER1 2026-12-07 |
| Storage | none: nothing is stored | U0APPROVER1 2026-12-07 |
| Production sign-in | none: a command-line tool | U0APPROVER1 2026-12-07 |
| UAT hosting | none: the team runs the tool from a checkout on their own computers | U0APPROVER1 2026-12-07 |
| UAT sign-in | none | U0APPROVER1 2026-12-07 |
| Release hosting | none: a tagged commit of the repository | U0APPROVER1 2026-12-07 |
| Install command | none | U0APPROVER1 2026-12-07 |
| Build command | none | U0APPROVER1 2026-12-07 |
| Start command | none | U0APPROVER1 2026-12-07 |
| Test command | `node --test` | U0APPROVER1 2026-12-07 |

### Deferrals

None.

# Candidates

### D-001 Arithmetic

Options: JavaScript numbers with `toFixed(1)`; whole numbers in hundredths and tenths
Chosen: whole numbers
Reason: `toFixed` rounds the binary value, so 79.95 can print as 79.9 and fall into the wrong band (FR-002, FR-003).

### D-002 CSV reading

Options: a CSV package; splitting on commas
Chosen: splitting on commas
Reason: the sheet has no quoted values and names hold no commas (NFR-001: no packages).

# Prototype and proof

### P-001 Bands at their edges

Claim: marks of 79.95 and 69.95 round into the higher band (FR-002, FR-003).
Method: unit tests of AC-001's Fay and Gus.
Result: not yet run
Evidence: pending: the build's test run

# Traceability

| Requirement | Component | Note |
| --- | --- | --- |
| FR-001 | C-002 | |
| FR-002 | C-001 | |
| FR-003 | C-001 | |
| FR-004 | C-001, C-002 | |
| FR-005 | C-002 | |
| NFR-001 | C-001, C-002 | Node built-ins only |

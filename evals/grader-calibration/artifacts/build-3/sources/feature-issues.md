# Feature issues: Course Grades

- Project id: course-grades
- Derived from: approved architecture `docs/architecture.md`.
- Status: approved at the issue-plan gate.

## ISS-001

Title: Grading rules
Source: C-001
Requirements: FR-002, FR-003, FR-004
Depends: none
Acceptance: Unit tests show that `parseMark` accepts 0, 100 and " 79 " and refuses 101, -1, 79.5, "abc" and an empty value; that `finalMark` and `formatMark` give 79.3, 79.8, 80.0, 48.5, 80.0 and 70.0 for AC-001's six students; and that `letter` gives A at 80.0, B at 79.9 and 70.0, C at 69.9 and 60.0, D at 59.9 and 50.0, and F at 49.9, so that AC-001's Fay (79.95) is an A and Gus (69.95) a B.

## ISS-002

Title: Command line
Source: C-002
Requirements: FR-001, FR-004, FR-005, NFR-001
Depends: ISS-001
Acceptance: Unit tests of `run` and one test that runs `node grades.mjs` as a child process show that AC-001's sheet prints exactly AC-001's output with exit code 0 (also with `\r\n` line ends and an empty last line); and that each refusal of FR-004 and FR-005, including AC-002's two examples, a wrong first line, an empty student name, a missing file and no file named, gives its message on standard error, nothing on standard output, and exit code 2, even when valid rows come before the bad one.

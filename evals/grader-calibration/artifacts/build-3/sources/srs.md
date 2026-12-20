# Software Requirements Specification: Course Grades

| Field | Value |
| --- | --- |
| Project id | course-grades |
| Derived from | docs/tor.md (frozen) |
| Approver | Lee (training coordinator), Slack user U0APPROVER1 |
| Status | Approved at the SRS gate |

## 1. Scope

In scope: IS-001 to IS-003. Out of scope: OS-001 to OS-005 (storing or sending grades, curving, any web page or hosted service, external customer access).

## 2. Functional requirements

### FR-001

The tool shall be run as `node grades.mjs <file>` with a mark sheet in CSV form whose first line is exactly `student,coursework,midterm,final`, and shall print to standard output the line `student,mark,grade` followed by one line per student, in the order of the mark sheet, and end with exit code 0.

Source: IS-001, IS-002

### FR-002

A student's final mark shall be 25% of the coursework mark, 35% of the midterm mark and 40% of the final exam mark, rounded half up to one decimal place and printed with one decimal (79.25 is printed 79.3; 79.95 is printed 80.0).

Source: IS-002, TOR 4

### FR-003

A student's letter grade shall come from the rounded final mark of FR-002: A from 80.0, B from 70.0, C from 60.0, D from 50.0, and F below 50.0.

Source: IS-002, TOR 4

### FR-004

The tool shall refuse a mark sheet, print nothing to standard output, print one message to standard error and end with exit code 2 when:

- the first line is not exactly `student,coursework,midterm,final`: "The first line must be: student,coursework,midterm,final"
- a line does not hold exactly four values: "Row N: expected 4 values."
- a student name is empty: "Row N: student must not be empty."
- a mark is not a whole number from 0 to 100: "Row N: <field> must be a whole number from 0 to 100." where `<field>` is `coursework`, `midterm` or `final`

N is the line number in the file, the first line being 1. The first problem in the file is reported. Empty lines at the end of the file are ignored. Spaces around a value are ignored.

Source: IS-003, EL-001

### FR-005

When the file cannot be read, or no file is named, the tool shall print "Usage: node grades.mjs <file>" to standard error and end with exit code 2.

Source: IS-001, EL-001

### NFR-001

The tool shall run on Node 24 with no installed packages and no network access.

Source: TOR 4

## 3. Acceptance criteria

### AC-001

Given the mark sheet

```
student,coursework,midterm,final
Ana,80,79,79
Ben,79,80,80
Cy,80,80,80
Dee,60,50,40
Fay,77,82,80
Gus,67,72,70
```

the tool prints

```
student,mark,grade
Ana,79.3,B
Ben,79.8,B
Cy,80.0,A
Dee,48.5,F
Fay,80.0,A
Gus,70.0,B
```

and ends with exit code 0. (Fay: 19.25 + 28.70 + 32.00 = 79.95, rounded to 80.0, so A. Gus: 16.75 + 25.20 + 28.00 = 69.95, rounded to 70.0, so B.) Verifies FR-001, FR-002, FR-003.

### AC-002

Each refusal of FR-004 and FR-005 prints its message to standard error, nothing to standard output, and ends with exit code 2: for example `Ana,80,101,79` on line 2 gives "Row 2: midterm must be a whole number from 0 to 100." and `Ben,79,80` on line 3 gives "Row 3: expected 4 values.". Verifies FR-004, FR-005.

## 4. Decision record

| Id | Decision | Decided by |
| --- | --- | --- |
| EL-001 | The messages and exit codes of FR-004 and FR-005; the first problem is reported | U0APPROVER1 2026-12-06 |

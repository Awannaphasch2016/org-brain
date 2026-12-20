# Terms of Reference: Course Grades

## 1. Document Information

| Field | Value |
| --- | --- |
| Project id | course-grades |
| Project name | Course Grades |
| Owner | Lee (training coordinator), Slack user U0APPROVER1 |
| Status | Frozen |

## 2. Project Background and Objectives

The training team grades the internal certification course in a spreadsheet, and the final marks and letter grades are sometimes wrong when a formula is copied badly.

Purpose: a small command-line tool that turns the course's mark sheet into final marks and letter grades, the same way every time.

## 3. Project Scope

### 3.1 In Scope

- IS-001: Read the mark sheet: one row per student with the coursework, midterm and final exam marks.
- IS-002: Work out each student's final mark with the course's weights, and their letter grade from the course's bands.
- IS-003: Refuse a mark sheet with a missing or impossible mark, and say which row.

### 3.2 Out of Scope

- OS-001: Storing grades, or any history of them.
- OS-002: Sending grades to anyone, or any other system.
- OS-003: Curving or adjusting marks.
- OS-004: A web page or hosted service.
- OS-005: External customer access.

## 4. Constraints

- Node 24 on the team's computers, with no network access needed.
- The weights and bands are the course's: coursework 25%, midterm 35%, final exam 40%; A from 80, B from 70, C from 60, D from 50, F below 50.

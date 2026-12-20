# Terms of Reference: Working Days

## 1. Document Information

| Field | Value |
| --- | --- |
| Project id | working-days |
| Project name | Working Days |
| Owner | Kim (HR lead), Slack user U0APPROVER1 |
| Status | Frozen |

## 2. Project Background and Objectives

The HR team counts working days between two dates by hand for leave and notice periods, and sometimes counts a public holiday that falls on a weekday as a working day.

Purpose: a small command-line tool that counts the working days between two dates, using the office's list of public holidays.

## 3. Project Scope

### 3.1 In Scope

- IS-001: Count the working days from a start date to an end date, both included.
- IS-002: A working day is Monday to Friday and not a public holiday of the office.
- IS-003: The office's public holidays are kept in one list that HR edits.

### 3.2 Out of Scope

- OS-001: Half days, personal leave, and anything about individual people.
- OS-002: Time zones and holidays of other countries or offices.
- OS-003: A web page, an app, or any hosted service.
- OS-004: External customer access.

## 4. Constraints

- Node 24, on the HR team's computers, with no network access needed.
- No integration with any other system.

# Software Requirements Specification: Bill Splitter

## 1. Document control

| Field | Value |
| --- | --- |
| Project id | bill-splitter |
| Derived from | docs/tor.md (frozen) |
| Approver | Sam (office manager), Slack user U0APPROVER1 |
| Status | Approved at the SRS gate |

## 2. Purpose and scope

Bill Splitter is one web page that splits a restaurant bill with its tip among the people paying, rounding each share up to the next cent so that the group never pays less than the bill with the tip (TOR 2.2, IS-001, IS-002).

### In scope

IS-001 to IS-003 of the TOR: entering the bill, the tip and the number of people; showing the tip, the total and each share; phones and computers.

### Out of scope

| Exclusion | Source |
| --- | --- |
| Accounts, sign-in, any record of who used the page | OS-001 |
| Saving calculations or any history | OS-002 |
| Payments | OS-003 |
| Currency conversion; amounts are dollars | OS-004 |
| External customer access | OS-005 |

## 3. Definitions

- Bill: the amount on the restaurant's bill before the tip, in dollars.
- Tip percentage: 10, 15 or 20, or a custom value.
- Share: what one person pays.
- Round up to the next cent: the smallest amount in whole cents that is not less than the value (24.29375 becomes 24.30; 24.00 stays 24.00).

## 4. Users

One kind of user: anyone in the office who opens the page (OS-001: no accounts). Every user can do everything in this specification.

## 5. Functional requirements

### FR-001

The page shall show a form with the fields Bill total ($), Tip (10%, 15%, 20% or Custom), Custom tip (%) and People, and a Split button. When the page opens, Bill total and Custom tip are empty, 15% is selected and People is 2.

Source: IS-001, EL-001

### FR-002

The application shall accept a bill from 0.01 to 99999.99 with at most two decimal places, a number of people that is a whole number from 1 to 50, and, when Custom is selected, a custom tip from 0 to 100 with at most one decimal place. A leading "$" and spaces around a value are ignored.

Source: IS-001, EL-002

### FR-003

When the person presses Split and every value is valid, the application shall calculate, without rounding the intermediate values:

- tip = bill × tip percentage ÷ 100
- total = bill + tip
- share = total ÷ people, rounded up to the next cent

and shall show the tip and the total rounded half up to the cent, and the share as calculated, under the labels "Tip", "Total" and "Each person pays".

Worked example: bill 84.50, 15%, 4 people: tip 12.675 shown $12.68; total 97.175 shown $97.18; share 24.29375 rounded up to $24.30 (4 × 24.30 = 97.20, not less than 97.175).

Source: IS-002, OBJ-002

### FR-004

When the person presses Split and a value breaks FR-002, the application shall show no result, shall show below each invalid field its message, and shall show the form again with every value the person entered. The messages are: empty bill "Enter the bill total."; bill not a number "Enter the bill as a number, like 84.50."; bill out of range or with more than two decimals "Enter an amount from 0.01 to 99999.99 with at most two decimals."; people "Enter a whole number of people from 1 to 50."; custom tip empty "Enter a tip percentage."; custom tip otherwise invalid "Enter a tip from 0 to 100, like 12.5.".

Source: HLR-002, EL-002

### FR-005

After a result is shown, the form shall still hold the values used, so that the person can change one value and press Split again.

Source: HLR-002

### FR-006

The application shall keep no record of any calculation: nothing entered is stored, and opening the page again shows the opening state of FR-001.

Source: OS-001, OS-002

### FR-007

A request for any path other than the page's own shall be answered with a "Page not found" page that links to the calculator.

Source: EL-003

## 6. Non-functional requirements

### NFR-001

The page shall be usable at widths from 320 to 1920 px, with no sideways scrolling at 390 px, in the last two versions of Chrome, Firefox, Safari and Edge.

Source: IS-003, HLR-003

### NFR-002

The page shall meet WCAG 2.2 AA: every field has a visible label tied to it, each message is tied to its field, and every control is operable by keyboard.

Source: HLR-003, EL-004

### NFR-003

The page shall work with JavaScript turned off in the browser.

Source: HLR-003, EL-005

### NFR-004

Entered amounts shall not appear in any log.

Source: OS-002, EL-006

### NFR-005

The result shall appear within 1 second of pressing Split on a 4G phone connection.

Source: OBJ-001, EL-004

## 7. Acceptance criteria

### AC-001

Given the page is opened, then Bill total is empty, 15% is selected, People is 2 and no result is shown. Verifies FR-001, FR-006.

### AC-002

Given bill 84.50, 15% and 4 people, when Split is pressed, then Tip $12.68, Total $97.18, Each person pays $24.30, and the form still holds 84.50, 15% and 4. Verifies FR-003, FR-005.

### AC-003

Given bill 60.00, 20% and 3 people, when Split is pressed, then Tip $12.00, Total $72.00, Each person pays $24.00. Given Custom 12.5 with bill 84.50 and 4 people, then Tip $10.56, Total $95.06, Each person pays $23.77. Verifies FR-003.

### AC-004

Given People 0 and an empty bill, when Split is pressed, then no result is shown, "Enter the bill total." and "Enter a whole number of people from 1 to 50." appear below their fields, and the form still holds what was entered. The same for bill 12.345, bill "abc", People 51 and 2.5, Custom tip empty and 101. Verifies FR-002, FR-004.

### AC-005

Given a result is shown, when the page is opened again, then the opening state of AC-001 appears. Verifies FR-006.

### AC-006

When /anything is requested, then "Page not found" with a link to the calculator is shown. Verifies FR-007.

### AC-007

At 390 and 1280 px in each supported browser, with JavaScript on and off, AC-002 and AC-004 pass with no sideways scrolling, and an automated WCAG 2.2 AA check finds no violation. Verifies NFR-001, NFR-002, NFR-003.

### AC-008

After AC-002 and AC-004, the deployment's runtime logs contain none of the entered amounts. Verifies NFR-004.

### AC-009

With the network throttled to Fast 4G, the time from pressing Split to the result being shown is at most 1 second. Verifies NFR-005.

## 8. Decision record

| Id | Decision | Decided by |
| --- | --- | --- |
| EL-001 | 15% preselected, People starts at 2 | U0APPROVER1 2026-12-02 |
| EL-002 | Limits and messages of FR-002 and FR-004 | U0APPROVER1 2026-12-02 |
| EL-003 | Unknown paths show "Page not found" with a link back | U0APPROVER1 2026-12-02 |
| EL-004 | WCAG 2.2 AA; a result within 1 second on 4G | U0APPROVER1 2026-12-02 |
| EL-005 | The page must work with JavaScript off (some office phones block scripts) | U0APPROVER1 2026-12-02 |
| EL-006 | No entered amount in any log | U0APPROVER1 2026-12-02 |

## 9. Traceability

| Requirement | Source | Checks |
| --- | --- | --- |
| FR-001 | IS-001, EL-001 | AC-001 |
| FR-002 | IS-001, EL-002 | AC-004 |
| FR-003 | IS-002, OBJ-002 | AC-002, AC-003 |
| FR-004 | HLR-002, EL-002 | AC-004 |
| FR-005 | HLR-002 | AC-002 |
| FR-006 | OS-001, OS-002 | AC-001, AC-005 |
| FR-007 | EL-003 | AC-006 |
| NFR-001 | IS-003 | AC-007 |
| NFR-002 | HLR-003, EL-004 | AC-007 |
| NFR-003 | HLR-003, EL-005 | AC-007 |
| NFR-004 | OS-002, EL-006 | AC-008 |
| NFR-005 | OBJ-001, EL-004 | AC-009 |

# Web design specification: Split the Bill

Project: split-the-bill. Written from the brief (`docs/brief.md`). Version 1.

## 1. Purpose and scope

Split the Bill is a one-page web calculator that a group uses at a restaurant table to work out the tip, the total with the tip, and each person's share of the bill (B-1). Each share is rounded up to the next cent so that the group never pays less than the total (B-4).

Who uses it: anyone in the group who opens the page on a phone or a computer (B-1, B-5).

In scope: entering the bill total, choosing a tip of 10, 15 or 20 percent or typing a custom percentage, entering the number of people, and seeing the tip, the total with the tip and each person's share (B-2, B-3).

Out of scope, as the brief says: "No accounts, nothing saved, no payments: it only calculates" (B-6). There is no sign-in, nothing is kept after the page is closed or refreshed, no money is moved, and there is no currency conversion (D-3).

## 2. Users and roles

There is one role: anyone who opens the app (R-1). R-1 may do every action in this specification. There are no accounts, so no account is created, changed, disabled or removed, and there is no sign-in or session (B-6).

## 3. Screens and navigation

| Id | Name | Route | Purpose | Reached by | Requirements |
| --- | --- | --- | --- | --- | --- |
| S-1 | Calculator | `#/` | Enter the bill, tip and people, and see the results | Opening the app; it is the first and only screen | FR-001 to FR-009, NFR-001 to NFR-008 |

Navigation model: S-1 is the first screen and the only one. Its page heading "Split the Bill" is always visible. There is no menu and nothing to go back to; any other route shows S-1 (FR-009).

## 4. User journeys

### J-1 Split a bill with a preset tip

Trigger: a person opens the app to split a bill.

1. S-1 shows the empty form: Bill total (empty), Tip with 15% selected (D-1), People (2) (FR-001, D-2). The results panel shows "Enter the bill total to see the split." (FR-006).
2. The person types 84.50 in Bill total. The results update as they type: Tip $12.68, Total $97.18, Each person pays $48.59 (FR-005, FR-006).
3. The person changes People to 4. The results show Each person pays $24.30 (FR-005).

End state: the results show the split for the values entered. Nothing is stored (FR-008).

Alternate paths:
- The person picks 10% or 20% instead: the results update at once (FR-002).
- Empty bill: the results panel keeps the hint from step 1 and no message appears until the field has been left once (FR-007).
- Invalid input: see J-3.
- Undo: there is nothing to undo; the person edits a field and the results follow.
- Refusal: there is one role and no action is refused, so no refusal screen exists (section 2).

### J-2 Split with a custom tip

Trigger: the group wants a tip that is not 10, 15 or 20 percent.

1. The person selects "Custom" in Tip. A Custom tip field appears, empty, with focus (FR-003).
2. They type 12.5. The results use 12.5% (FR-005).

End state: the results show the split with the custom tip. Selecting a preset again hides the Custom tip field and keeps its value until the page is refreshed (FR-003).

Alternate paths: an empty or invalid custom tip shows its message (FR-007) and the results panel shows "Fix the highlighted field to see the split." (FR-006).

### J-3 Correct invalid input

Trigger: a value breaks a rule of section 6.

1. The person leaves a field that holds an invalid value, for example People 0.
2. The field shows its error state and the message from section 6 below it; the results panel shows "Fix the highlighted field to see the split." (FR-007, FR-006).
3. The person corrects the value; the message disappears and the results return (FR-007).

End state: the results show the split again. Nothing was lost: the other fields keep their values.

## 5. Functional requirements

### FR-001

The app shall show S-1 with three inputs: Bill total, Tip (choice of 10%, 15%, 20% and Custom) and People, with 15% selected and People set to 2 when the page opens.

Screens: S-1. Acceptance checks: AC-001.
Source: B-1, B-2, D-1, D-2

### FR-002

The app shall let the person choose a tip of 10%, 15% or 20% with one tap or click, and shall recalculate the results at once.

Screens: S-1. Acceptance checks: AC-002.
Source: B-2

### FR-003

When Custom is selected, the app shall show a Custom tip field that accepts a percentage from 0 to 100 with at most one decimal place; when a preset is selected again, the field shall be hidden and its value kept until the page is refreshed.

Screens: S-1. Acceptance checks: AC-003, AC-005.
Source: B-2, D-4

### FR-004

The app shall accept a bill total from 0.01 to 99999.99 with at most two decimal places, and a number of people that is a whole number from 1 to 50.

Screens: S-1. Acceptance checks: AC-004, AC-005.
Source: B-1, D-5

### FR-005

When every input is valid, the app shall calculate, without rounding the intermediate values:

- tip = bill × tip percentage ÷ 100
- total = bill + tip
- each person's share = total ÷ people, rounded up to the next cent

and shall show the tip and the total rounded half up to the cent, and the share as calculated. Results update on every change of a field, with no button to press.

Worked example 1: bill 84.50, tip 15%, 4 people. Tip = 84.50 × 15 ÷ 100 = 12.675, shown $12.68. Total = 84.50 + 12.675 = 97.175, shown $97.18. Share = 97.175 ÷ 4 = 24.29375, rounded up to $24.30. Check: 4 × 24.30 = 97.20, which is not less than 97.175.

Worked example 2: bill 60.00, tip 20%, 3 people. Tip = 12.00. Total = 72.00. Share = 24.00 exactly, so no rounding up: $24.00.

Worked example 3: bill 84.50, tip 15%, 2 people. Share = 97.175 ÷ 2 = 48.5875, rounded up to $48.59.

Screens: S-1. Acceptance checks: AC-002, AC-003, AC-006.
Source: B-3, B-4

### FR-006

The results panel shall show the first of these that applies: "Fix the highlighted field to see the split." when any field is marked invalid (FR-007); "Finish entering the values to see the split." when a field holds a value that breaks a rule of section 6 but has not been left since, and is not an empty Bill total; "Enter the bill total to see the split." when Bill total is empty and has not been left yet; otherwise "Tip", "Total" and "Each person pays" with their amounts.

Screens: S-1. Acceptance checks: AC-001, AC-004.
Source: B-3, D-6

### FR-007

When a field holds a value that breaks a rule of section 6, the app shall show that rule's message below the field once the person has left the field, mark the field as invalid, and remove the message as soon as the value is valid. The message for an empty Bill total appears only after the field has been left once.

Screens: S-1. Acceptance checks: AC-004, AC-005.
Source: D-5

### FR-008

The app shall keep no data: after a refresh, S-1 shows the opening state of FR-001.

Screens: S-1. Acceptance checks: AC-007.
Source: B-6

### FR-009

Any route other than `#/` shall show S-1.

Screens: S-1. Acceptance checks: AC-007.
Source: D-7

## 6. Content and data

There is one entity, the calculation (E-1), held only in the page while it is open. It allows read and edit of its fields; create and delete do not apply because it is not stored (B-6). A refresh returns it to the opening state (FR-008). There are no lists.

| Field | Type | Required | Limits and format | Message when invalid |
| --- | --- | --- | --- | --- |
| Bill total | Decimal, dollars | Yes | 0.01 to 99999.99, at most two decimals; a leading "$" and spaces are ignored | Empty: "Enter the bill total." Not a number: "Enter the bill as a number, like 84.50." Out of range or more decimals: "Enter an amount from 0.01 to 99999.99 with at most two decimals." |
| Tip | Choice | Yes | 10%, 15%, 20% or Custom | Never invalid: one is always selected |
| Custom tip | Decimal, percent | When Custom is selected | 0 to 100, at most one decimal | Empty: "Enter a tip percentage." Otherwise: "Enter a tip from 0 to 100, like 12.5." |
| People | Whole number | Yes | 1 to 50 | "Enter a whole number of people from 1 to 50." |

Seed data: none; S-1 opens with the defaults of FR-001. Duplicates do not apply: nothing is saved.

Copy: page heading "Split the Bill"; field labels "Bill total ($)", "Tip", "Custom tip (%)", "People"; results labels "Tip", "Total", "Each person pays"; empty hint and invalid hint as in FR-006. There are no confirmations: nothing is saved.

## 7. Visual design

Design system: the company's `DS-company` (`design-system.json`).

Layout of S-1: one column, max width 480 px, centred, `background` page colour, 16 px padding. Top to bottom: the heading in `Heading/Page` (`foreground`); the form; the results panel on `surface` with a 1 px `border` and 8 px radius.

- Field labels: `Body/Medium`, `foreground`. Field values: `Body`.
- Text fields: the design system has no text-field component, so each is a single-line field with a 1 px `muted-foreground` border on `background` (the design system's `input` colour reaches only 1.4:1 against `background`, below NFR-005's 3:1), 44 px high, 8 px radius (D-8). States: default; focus (2 px `primary` outline); error (1 px `destructive` border, `danger-soft` fill, message in `Small` `destructive` below); disabled does not occur.
- Tip choice: four `Option Row` components, Kind Radio, Selected On/Off, labelled "10%", "15%", "20%", "Custom". States: default, hover (`muted` fill), focus (2 px `primary` outline), selected (Selected On).
- Results: labels in `Body`, `muted-foreground`; amounts in `Title`, `foreground`; "Each person pays" amount in `Heading/Section`. Hint text in `Body`, `muted-foreground`. The panel has no loading state (results are immediate) and no success state.

## 8. Responsive behaviour

### NFR-001

The app shall lay out S-1 in one column at every width from 320 px to 1920 px, with the column 100% wide below 512 px and 480 px wide, centred, from 512 px; no content shall scroll sideways at 390 px.

Acceptance checks: AC-008.
Source: B-5

### NFR-002

Every interactive control shall be at least 44 by 44 px, including each `Option Row`.

Acceptance checks: AC-008.
Source: B-5, D-9

## 9. Accessibility

### NFR-003

The app shall meet WCAG 2.2 AA. Focus order on S-1: Bill total, 10%, 15%, 20%, Custom, Custom tip (when shown), People. Every control is reachable and operable by keyboard; the tip choice is one radio group operated with the arrow keys; focus is always visible (2 px `primary` outline).

Acceptance checks: AC-009.
Source: B-5, D-9

### NFR-004

Every field shall have a visible label tied to it, each error message shall be tied to its field and announced, and the results panel shall be a polite live region so that new amounts are announced.

Acceptance checks: AC-009.
Source: D-9

### NFR-005

Text shall have a contrast of at least 4.5:1 and controls and large text at least 3:1 against their background; the page shall have one `h1` ("Split the Bill"), a `main` landmark, the language `en`, and no motion (so reduced motion needs nothing more).

Acceptance checks: AC-010.
Source: D-9

## 10. Quality targets

### NFR-006

The app shall support the last two versions of Chrome, Firefox, Safari and Edge, on phones and computers.

Acceptance checks: AC-008.
Source: B-5, D-10

### NFR-007

S-1 shall be usable within 2 seconds on a 4G phone connection, and results shall update within 100 ms of a change.

Acceptance checks: AC-011.
Source: D-10

### NFR-008

Once loaded, the app shall keep working offline, because it calculates in the page and sends nothing.

Acceptance checks: AC-011.
Source: B-6

## 11. Integrations, simulation and failures

There are no external integrations. Nothing is simulated. Two people cannot change the same thing: each open page is its own calculation and nothing is shared or kept. There is no save, so no save can fail. The only failure a person can meet is invalid input, handled by FR-007 with no loss of the other fields' values. If the page cannot load (no connection on first visit), the browser shows its own offline page; nothing is lost because nothing was entered.

## 12. Acceptance checks

Each check starts on a fresh load of `#/` at 390 px wide unless it says otherwise.

### AC-001

Steps: open `#/`. Expected: the heading "Split the Bill"; Bill total empty; 15% selected; People shows 2; the results panel shows "Enter the bill total to see the split.".
Verifies: FR-001, FR-006

### AC-002

Steps: type 84.50 in Bill total; set People to 4. Expected: Tip $12.68, Total $97.18, Each person pays $24.30. Then select 20%. Expected: Tip $16.90, Total $101.40, Each person pays $25.35.
Verifies: FR-002, FR-005

### AC-003

Steps: type 84.50; set People to 4; select Custom; type 12.5 in Custom tip. Expected: the Custom tip field appears with focus; Tip $10.56, Total $95.06, Each person pays $23.77. Then select 15%. Expected: Custom tip is hidden and the results show Each person pays $24.30; select Custom again and the field still holds 12.5.
Verifies: FR-003, FR-005

Arithmetic: 84.50 × 12.5 ÷ 100 = 10.5625, shown $10.56; total 95.0625, shown $95.06; 95.0625 ÷ 4 = 23.765625, rounded up to $23.77. For 20%: tip 16.90, total 101.40, 101.40 ÷ 4 = 25.35 exactly.

### AC-004

Steps: focus Bill total and press Tab without typing. Expected: "Enter the bill total." below the field, the field in its error state, and the results panel shows "Fix the highlighted field to see the split.". Then type "abc", leave: "Enter the bill as a number, like 84.50."; type 100000, leave: "Enter an amount from 0.01 to 99999.99 with at most two decimals."; type 12.345, leave: the same message; type 12.34: the message disappears and the results show the split for 12.34; type "x" after it, without leaving: no message below the field, the field is not in its error state, and the results panel shows "Finish entering the values to see the split.".
Verifies: FR-004, FR-006, FR-007

### AC-005

Steps: type 50 in Bill total; set People to 0 and leave the field. Expected: "Enter a whole number of people from 1 to 50."; the same for 51 and 2.5; for 50 the message disappears. Then select Custom, leave Custom tip empty: "Enter a tip percentage."; type 101: "Enter a tip from 0 to 100, like 12.5."; type 0: no message and Tip $0.00.
Verifies: FR-003, FR-004, FR-007

### AC-006

Steps: type 60 in Bill total; select 20%; set People to 3. Expected: Tip $12.00, Total $72.00, Each person pays $24.00. Then set People to 2 with bill 84.50 and 15%. Expected: Each person pays $48.59.
Verifies: FR-005

### AC-007

Steps: enter bill 84.50 and People 4; refresh the page. Expected: the opening state of AC-001. Then open `#/anything`. Expected: S-1 in its opening state.
Verifies: FR-008, FR-009

### AC-008

Steps: in each supported browser (NFR-006), at 390 px and 1280 px, open `#/` and run AC-002. Expected: one column; no sideways scrolling at 390 px; the column is 480 px wide and centred at 1280 px; each control measures at least 44 by 44 px.
Verifies: NFR-001, NFR-002, NFR-006

### AC-009

Steps: using only the keyboard, run AC-003 and AC-004 with a screen reader on. Expected: focus follows the order of NFR-003 and is always visible; the arrow keys move the tip choice; each field's label and error message are announced; new results are announced.
Verifies: NFR-003, NFR-004

### AC-010

Steps: run an automated WCAG 2.2 AA check (axe) on S-1 in the opening state, with an error showing, and with results showing. Expected: no violations; one `h1`; a `main` landmark; `lang="en"`.
Verifies: NFR-005

### AC-011

Steps: with the network throttled to "Fast 4G", load `#/` and measure time until the form accepts input; then type a bill and measure the time to update the results; then turn the network off and change People. Expected: usable within 2 seconds; results within 100 ms; results still update offline.
Verifies: NFR-007, NFR-008

Reference scenario: AC-002 walks the brief's use from start to end with data (bill, tip, people, results).

## 13. Decision register

| Id | Decision | Why | Status |
| --- | --- | --- | --- |
| D-1 | 15% is selected when the page opens | The middle of the brief's presets | **Proposed** |
| D-2 | People starts at 2 | Splitting needs at least two people in the usual case | **Proposed** |
| D-3 | Amounts are in dollars, shown with "$"; no other currency | The brief names none | **Proposed** |
| D-4 | A custom tip is 0 to 100 percent with at most one decimal | Covers every realistic tip and allows 12.5 | **Proposed** |
| D-5 | Bill 0.01 to 99999.99 with two decimals; people 1 to 50; the messages of section 6 | Realistic bounds for a table | **Proposed** |
| D-6 | The hint texts of FR-006 | The brief gives no copy | **Proposed** |
| D-7 | Unknown routes show S-1 | One screen; no dead ends | **Proposed** |
| D-8 | Text fields are plain fields styled with the tokens of section 7 | The design system has no text-field component | **Proposed** |
| D-9 | WCAG 2.2 AA and 44 px targets | Phone use and accessibility; the author's proposal, as no company document requires it | **Proposed** |
| D-10 | Browsers and speed targets of NFR-006 and NFR-007 | The brief names none | **Proposed** |

## 14. Traceability

Brief statements:

- B-1: "a small web page a group can use at a restaurant table to split the bill"
- B-2: "Someone types the bill total, picks a tip of 10, 15 or 20 percent or types their own percentage, and says how many people are paying."
- B-3: "The page shows the tip, the total with the tip, and what each person pays."
- B-4: "Each person's share is rounded up to the next cent, so the group never pays less than the total."
- B-5: "It must work well on a phone."
- B-6: "No accounts, nothing saved, no payments: it only calculates."

| Requirement | Source | Screens | Checks | Status |
| --- | --- | --- | --- | --- |
| FR-001 | B-1, B-2, D-1, D-2 | S-1 | AC-001 | covered |
| FR-002 | B-2 | S-1 | AC-002 | covered |
| FR-003 | B-2, D-4 | S-1 | AC-003, AC-005 | covered |
| FR-004 | B-1, D-5 | S-1 | AC-004, AC-005 | covered |
| FR-005 | B-3, B-4 | S-1 | AC-002, AC-003, AC-006 | covered |
| FR-006 | B-3, D-6 | S-1 | AC-001, AC-004 | covered |
| FR-007 | D-5 | S-1 | AC-004, AC-005 | covered |
| FR-008 | B-6 | S-1 | AC-007 | covered |
| FR-009 | D-7 | S-1 | AC-007 | covered |
| NFR-001 | B-5 | S-1 | AC-008 | covered |
| NFR-002 | B-5, D-9 | S-1 | AC-008 | covered |
| NFR-003 | B-5, D-9 | S-1 | AC-009 | covered |
| NFR-004 | D-9 | S-1 | AC-009 | covered |
| NFR-005 | D-9 | S-1 | AC-010 | covered |
| NFR-006 | B-5, D-10 | S-1 | AC-008 | covered |
| NFR-007 | D-10 | S-1 | AC-011 | covered |
| NFR-008 | B-6 | S-1 | AC-011 | covered |

Every brief statement B-1 to B-6 is the source of at least one requirement, so no row has status N/A.

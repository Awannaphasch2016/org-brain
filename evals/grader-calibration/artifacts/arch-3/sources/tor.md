# Terms of Reference: Bill Splitter

## 1. Document Information

| Field | Value |
| --- | --- |
| Project id | bill-splitter |
| Project name | Bill Splitter |
| Owner | Sam (office manager), Slack user U0APPROVER1 |
| Status | Frozen |

## 2. Project Background and Objectives

### 2.1 Project Background

Staff of the office go out for team lunches and split the bill at the table. Today someone works it out on a phone calculator, and the group often pays a few cents less than the bill because each share was rounded down.

### 2.2 Project Purpose

Give the staff a small web page that splits a restaurant bill, with the tip, so that the group never pays less than the bill.

### 2.3 Project Objectives

- OBJ-001: A person can split a bill in under a minute on a phone.
- OBJ-002: The shares always add up to at least the bill with the tip.

## 3. Project Scope

### 3.1 In Scope

- IS-001: Enter the bill total, a tip of 10, 15 or 20 percent or a custom percentage, and the number of people paying.
- IS-002: Show the tip, the total with the tip, and what each person pays, each share rounded up to the next cent.
- IS-003: Use the page in the browsers of phones and computers.

### 3.2 Out of Scope

- OS-001: Accounts, sign-in, or any record of who used the page.
- OS-002: Saving calculations, or any history of them.
- OS-003: Payments or moving money.
- OS-004: Currency conversion; amounts are in dollars.
- OS-005: External customer access.

### 3.3 High-Level Requirements

- HLR-001: The page calculates the tip, the total and the share per person from the bill, the tip and the number of people (IS-001, IS-002).
- HLR-002: Wrong input is explained and can be corrected without typing everything again (IS-001).
- HLR-003: The page works on a phone and a computer (IS-003).

## 4. Deliverables and Acceptance

### 4.1 Software Deliverables

The web page, deployed for UAT and for release.

### 4.2 Documentation Deliverables

SRS, architecture, test report and release notes.

### 4.3 Acceptance Criteria

The owner walks the main journey on a phone and a computer in UAT and approves.

## 5. Constraints and Commitments

### 5.1 Technical and Organizational Constraints

- Delivery defaults: hosting on Vercel, Node 24.
- No integration with any other system.

### 5.2 Timeline and Milestones

No delivery date is set.

### 5.3 Responsibilities and Dependencies

Sam approves every gate and carries out UAT.

## 6. References

None.

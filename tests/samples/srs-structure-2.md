# Software Requirements Specification: Demo

## 1. Document control

- Document: SRS for demo
- SRS structure: 2
- Status: Draft for review
- TOR baseline: docs/tor.md

| Version | Date | Change | Change request | Verification | Validation | Author |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | Not yet issued | First issue: FR-001 to FR-002, NFR-001 | None | Pending (docs/srs-verification.md) | Not yet reviewed | Specification Agent |

A requirement ID is never reused. A removed requirement stays, marked Withdrawn, with its change request.

## 2. Purpose, background and scope

The product lets a team record notes. The design, the test cases, and the traceability matrix are checked against this document. Sources: "TOR" cites an in-scope item; "Decision" cites an approved elicitation answer.

## 3. In scope and out of scope

| In scope | Source |
| --- | --- |
| Record a note | IS-001 |
| Team use | IS-002 |

| Exclusion | Source |
| --- | --- |
| Mobile application | TOR out of scope |

## 4. Definitions

| Term | Meaning | Source |
| --- | --- | --- |
| Note | A text entry with an author | TOR |
| Must, Should | Must: required by the TOR. Should: a proposed decision, binding once approved | This document |

## 5. Users, actors and responsibilities

Users: multiple

| User | Account | What they do |
| --- | --- | --- |
| Member | Yes, internal | Writes and reads notes |
| Administrator | Yes, internal | Invites members |

## 6. Account lifecycle and access control

An administrator invites a member; the account is usable at first sign-in; an administrator disables it. See FR-002.

## 7. Permission matrix

| Action | Member | Administrator | Source |
| --- | --- | --- | --- |
| Write a note | Yes | Yes | IS-001 |
| Invite a member | No | Yes | EL-001 |

## 8. System context and external interfaces

```mermaid
flowchart LR
  Member --> App[Notes application]
  Administrator --> App
```

| External party | Interface | Source |
| --- | --- | --- |
| Member's browser | Web pages over HTTPS | IS-002 |

## 9. Behaviour and interaction diagrams

```mermaid
stateDiagram-v2
  [*] --> Invited
  Invited --> Active: first sign-in
  Active --> Disabled: administrator disables
```

Shows: FR-002

## 10. Functional requirements

### FR-001

The application shall let a signed-in member record a note.

Category: Notes
Source: IS-001
Priority: Must
Verification: AC-001
Status: Approved

### FR-002

The application shall let an administrator invite a member, whose account becomes usable at first sign-in.

Category: Accounts
Source: IS-002, EL-001
Priority: Must
Verification: AC-002
Status: Approved
Account provisioning: invitation by an administrator
Account type: real

## 11. Non-functional requirements

| Category | Decision | Reference or reason |
| --- | --- | --- |
| Performance | Not applicable | The TOR sets no figures; none are invented |
| Capacity and scalability | Not applicable | One small team |
| Availability | Open item | OI-012 |
| Reliability | Not applicable | No figure agreed |
| Security | Specified | NFR-001 |
| Authentication and authorization | Specified | FR-002, section 7 |
| Privacy and data protection | Default | Organisational default: no personal data beyond names |
| Usability and accessibility | Not applicable | No standard agreed |
| Browser and device compatibility | Default | Current desktop browsers |
| Data retention and recovery | Open item | OI-013 |
| Logging and monitoring | Not applicable | Not requested |
| Maintainability and operational support | Not applicable | Not requested |

### NFR-001

Only signed-in members shall read or change notes.

Category: Security
Source: IS-002
Priority: Must
Verification: Test
Status: Approved

## 12. Acceptance criteria and verification

### AC-001

Given a signed-in member, when they record a note, then it appears in their list.

Checked by: Browser

Verifies: FR-001

### AC-002

Given an invited person, when they first sign in, then their account is active; a person who was not invited is refused with a message that says why.

Checked by: Automated test

Verifies: FR-002

## 13. End-to-end reference scenarios

Not applicable: the TOR names no end-to-end demonstration for this product.

## 14. Constraints, assumptions and dependencies

| Constraint or assumption | Source | If it does not hold |
| --- | --- | --- |
| Browser-based | TOR | Change request |

## 15. Open items and decisions

Open items are kept in open-items.md. Due after this gate: OI-012, OI-013.

## 16. Traceability and references

| Requirement | Source | Verification |
| --- | --- | --- |
| FR-001 | IS-001 | AC-001 |
| FR-002 | IS-002 | AC-002 |
| NFR-001 | IS-002 | Test |

The full matrix is docs/traceability.md.

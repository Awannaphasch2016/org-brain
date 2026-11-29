# Introduction

Fixture architecture for the approved fixture SRS. Not a project baseline.

SRS baseline: 1272e5f41a02f5cf041be44e5c3d5d38721d98fe9a8189d89273f726b235105a

# Constraints

Internal browser use only. External customer access stays out of scope. No payment processing.

# Components

### C-001

Records a task with a title and description.

Source: FR-001

### C-002

Stores task records so they remain available in a later session.

Source: NFR-001

# Interfaces

A person uses a browser. No external customer interface is in scope.

# Data

A task has a title, a description, and a status. The allowed status values stay an open decision.

# Decisions and deferrals

The storage mechanism is deferred. It is not chosen here.

# Candidates

### D-001 Where task records are kept

Options: one shared store for the team; a separate store per person
Chosen: one shared store for the team
Reason: every team member needs a consistent view of the same tasks.

# Prototype and proof

### P-001 Records survive a new session

Claim: a task saved in one session is shown in the next.
Method: save a task, end the session, open a new one, and list tasks.
Result: the saved task is listed.
Evidence: pending — run with the first prototype build.

# Traceability

| Requirement | Component | Note |
| --- | --- | --- |
| FR-001 | C-001 | |
| FR-002 | N/A | Status values stay an open decision until design approves them. |
| NFR-001 | C-002 | |

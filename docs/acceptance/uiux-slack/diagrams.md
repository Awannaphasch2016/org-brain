# State diagrams

Generated (8 December 2026, 16:00 UTC, main at a8e759d). Nodes and edges are coloured by status: 🟢 Verified, passed, 🔴 Tested, failed, 🟠 Partially verified, ⚪ Untested or insufficient evidence. Each diagram is given twice: as a state diagram, and as a flowchart whose edges carry the transition's colour (Mermaid cannot colour state-diagram edges). Dashed edges are failure paths or refusals; thick edges are on a critical journey.

## Lifecycle

```mermaid
stateDiagram-v2
  direction LR
  state "PH-0 No project" as PH_0
  state "PH-1 Setup" as PH_1
  state "PH-2 UI/UX design" as PH_2
  state "PH-3 Release" as PH_3
  state "PH-4 Closure" as PH_4
  state "PH-5 Complete" as PH_5
  state "PH-X Setup cancelled" as PH_X
  state "PH-R Rejected at a gate" as PH_R
  [*] --> PH_0
  PH_0 --> PH_1 : TR-L0-01
  PH_1 --> PH_2 : TR-L0-02
  PH_2 --> PH_3 : TR-L0-03
  PH_3 --> PH_4 : TR-L0-04
  PH_4 --> PH_5 : TR-L0-05
  PH_1 --> PH_X : TR-L0-06
  PH_2 --> PH_R : TR-L0-07
  PH_3 --> PH_R : TR-L0-08
  PH_4 --> PH_R : TR-L0-09
  PH_5 --> [*]
  PH_X --> [*]
  PH_R --> [*]
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class PH_0 green
  class PH_1,PH_2 orange
  class PH_3,PH_4,PH_5,PH_X,PH_R gray
```

<details><summary>Same graph with coloured edges</summary>

```mermaid
flowchart LR
  PH_0["PH-0 No project"]
  PH_1["PH-1 Setup"]
  PH_2["PH-2 UI/UX design"]
  PH_3["PH-3 Release"]
  PH_4["PH-4 Closure"]
  PH_5["PH-5 Complete"]
  PH_X["PH-X Setup cancelled"]
  PH_R["PH-R Rejected at a gate"]
  PH_0 -->|TR-L0-01| PH_1
  PH_1 -->|TR-L0-02| PH_2
  PH_2 -->|TR-L0-03| PH_3
  PH_3 -->|TR-L0-04| PH_4
  PH_4 -->|TR-L0-05| PH_5
  PH_1 -->|TR-L0-06| PH_X
  PH_2 -->|TR-L0-07| PH_R
  PH_3 -->|TR-L0-08| PH_R
  PH_4 -->|TR-L0-09| PH_R
  linkStyle 0 stroke:#bc4c00,stroke-width:3px,color:#bc4c00
  linkStyle 1 stroke:#bc4c00,stroke-width:3px,color:#bc4c00
  linkStyle 2 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 3 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 4 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 5 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 6 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 7 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 8 stroke:#6e7781,stroke-width:2px,color:#6e7781
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class PH_0 green
  class PH_1,PH_2 orange
  class PH_3,PH_4,PH_5,PH_X,PH_R gray
```

</details>

## Setup

```mermaid
stateDiagram-v2
  direction LR
  state "PH-0 No project" as PH_0
  state "SU-01 Checking connections" as SU_01
  state "SU-00 Menu shown" as SU_00
  state "SU-03 Choosing the workflow" as SU_03
  state "SU-02 Connections blocked" as SU_02
  state "SU-05 Brief received" as SU_05
  state "SU-04 Waiting for the brief" as SU_04
  state "SU-06 Brief refused" as SU_06
  state "SU-07 Team and approvals" as SU_07
  state "SU-08 One member's approvals" as SU_08
  state "SU-09 Ready to create" as SU_09
  state "SU-10 Changing the name" as SU_10
  state "SU-11 Creating the project" as SU_11
  state "SU-13 Project created" as SU_13
  state "SU-12 Creation failed" as SU_12
  state "PH-X Setup cancelled" as PH_X
  [*] --> PH_0
  PH_0 --> SU_01 : TR-SU-01
  PH_0 --> SU_00 : TR-SU-02
  SU_00 --> SU_01 : TR-SU-03
  SU_01 --> SU_03 : TR-SU-04
  SU_01 --> SU_02 : TR-SU-05
  SU_02 --> SU_01 : TR-SU-06
  SU_03 --> SU_03 : TR-SU-07
  SU_03 --> SU_05 : TR-SU-08
  SU_04 --> SU_05 : TR-SU-09
  SU_04 --> SU_06 : TR-SU-10
  SU_05 --> SU_04 : TR-SU-11
  SU_05 --> SU_07 : TR-SU-12
  SU_07 --> SU_08 : TR-SU-13
  SU_08 --> SU_08 : TR-SU-14
  SU_08 --> SU_07 : TR-SU-15
  SU_08 --> SU_07 : TR-SU-16
  SU_07 --> SU_09 : TR-SU-17
  SU_09 --> SU_10 : TR-SU-18
  SU_10 --> SU_09 : TR-SU-19
  SU_10 --> SU_10 : TR-SU-20
  SU_09 --> SU_11 : TR-SU-21
  SU_11 --> SU_13 : TR-SU-22
  SU_11 --> SU_12 : TR-SU-23
  SU_12 --> SU_11 : TR-SU-24
  SU_02 --> PH_X : TR-SU-25
  SU_09 --> SU_09 : TR-SU-26
  SU_11 --> SU_13 : TR-SU-27
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class PH_0 green
  class SU_01,SU_03,SU_05,SU_07,SU_08,SU_09,SU_11,SU_13 orange
  class SU_00,SU_02,SU_04,SU_06,SU_10,SU_12,PH_X gray
```

<details><summary>Same graph with coloured edges</summary>

```mermaid
flowchart LR
  PH_0["PH-0 No project"]
  SU_01["SU-01 Checking connections"]
  SU_00["SU-00 Menu shown"]
  SU_03["SU-03 Choosing the workflow"]
  SU_02["SU-02 Connections blocked"]
  SU_05["SU-05 Brief received"]
  SU_04["SU-04 Waiting for the brief"]
  SU_06["SU-06 Brief refused"]
  SU_07["SU-07 Team and approvals"]
  SU_08["SU-08 One member's approvals"]
  SU_09["SU-09 Ready to create"]
  SU_10["SU-10 Changing the name"]
  SU_11["SU-11 Creating the project"]
  SU_13["SU-13 Project created"]
  SU_12["SU-12 Creation failed"]
  PH_X["PH-X Setup cancelled"]
  PH_0 -->|TR-SU-01| SU_01
  PH_0 -->|TR-SU-02| SU_00
  SU_00 -->|TR-SU-03| SU_01
  SU_01 -->|TR-SU-04| SU_03
  SU_01 -.->|TR-SU-05| SU_02
  SU_02 -->|TR-SU-06| SU_01
  SU_03 -->|TR-SU-07| SU_03
  SU_03 -->|TR-SU-08| SU_05
  SU_04 -->|TR-SU-09| SU_05
  SU_04 -.->|TR-SU-10| SU_06
  SU_05 -->|TR-SU-11| SU_04
  SU_05 -->|TR-SU-12| SU_07
  SU_07 -->|TR-SU-13| SU_08
  SU_08 -->|TR-SU-14| SU_08
  SU_08 -->|TR-SU-15| SU_07
  SU_08 -->|TR-SU-16| SU_07
  SU_07 -->|TR-SU-17| SU_09
  SU_09 -->|TR-SU-18| SU_10
  SU_10 -->|TR-SU-19| SU_09
  SU_10 -.->|TR-SU-20| SU_10
  SU_09 -->|TR-SU-21| SU_11
  SU_11 -->|TR-SU-22| SU_13
  SU_11 -.->|TR-SU-23| SU_12
  SU_12 -->|TR-SU-24| SU_11
  SU_02 -->|TR-SU-25| PH_X
  SU_09 -.->|TR-SU-26| SU_09
  SU_11 -->|TR-SU-27| SU_13
  linkStyle 0 stroke:#bc4c00,stroke-width:3px,color:#bc4c00
  linkStyle 1 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 2 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 3 stroke:#bc4c00,stroke-width:3px,color:#bc4c00
  linkStyle 4 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 5 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 6 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 7 stroke:#bc4c00,stroke-width:3px,color:#bc4c00
  linkStyle 8 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 9 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 10 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 11 stroke:#bc4c00,stroke-width:3px,color:#bc4c00
  linkStyle 12 stroke:#bc4c00,stroke-width:3px,color:#bc4c00
  linkStyle 13 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 14 stroke:#bc4c00,stroke-width:3px,color:#bc4c00
  linkStyle 15 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 16 stroke:#bc4c00,stroke-width:3px,color:#bc4c00
  linkStyle 17 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 18 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 19 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 20 stroke:#bc4c00,stroke-width:3px,color:#bc4c00
  linkStyle 21 stroke:#bc4c00,stroke-width:3px,color:#bc4c00
  linkStyle 22 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 23 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 24 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 25 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 26 stroke:#6e7781,stroke-width:2px,color:#6e7781
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class PH_0 green
  class SU_01,SU_03,SU_05,SU_07,SU_08,SU_09,SU_11,SU_13 orange
  class SU_00,SU_02,SU_04,SU_06,SU_10,SU_12,PH_X gray
```

</details>

## UI/UX design

```mermaid
stateDiagram-v2
  direction LR
  state "SU-13 Project created" as SU_13
  state "DS-01 Design start requested" as DS_01
  state "DS-03 Waiting for the designer" as DS_03
  state "DS-02 Designer start refused" as DS_02
  state "DS-06 Designer working" as DS_06
  state "DS-04 Retried automatically" as DS_04
  state "DS-05 Never started, twice" as DS_05
  state "DS-07 Quiet" as DS_07
  state "DS-08 Designer disconnected" as DS_08
  state "DS-09 Designer over time" as DS_09
  state "DS-10 Design reported" as DS_10
  state "DS-12 Design card checks running" as DS_12
  state "DS-11 Hand-over failed" as DS_11
  state "DS-15 Design card ready to decide" as DS_15
  state "DS-13 Design card checks late" as DS_13
  state "DS-14 Design card checks failed" as DS_14
  state "DS-18 Revision requested" as DS_18
  state "DS-16 Design card writing a reason" as DS_16
  state "DS-21 Design rejected" as DS_21
  state "DS-17 Design card approvals partial" as DS_17
  state "DS-19 Design approved, recording" as DS_19
  state "RL-01 Release agent running" as RL_01
  state "DS-20 Recording blocked" as DS_20
  SU_13 --> DS_01 : TR-DS-01
  DS_01 --> DS_03 : TR-DS-02
  DS_01 --> DS_02 : TR-DS-03
  DS_03 --> DS_06 : TR-DS-04
  DS_03 --> DS_04 : TR-DS-05
  DS_04 --> DS_06 : TR-DS-06
  DS_04 --> DS_05 : TR-DS-07
  DS_06 --> DS_06 : TR-DS-08
  DS_06 --> DS_07 : TR-DS-09
  DS_07 --> DS_06 : TR-DS-10
  DS_07 --> DS_08 : TR-DS-11
  DS_08 --> DS_06 : TR-DS-12
  DS_06 --> DS_09 : TR-DS-13
  DS_05 --> DS_01 : TR-DS-14
  DS_06 --> DS_10 : TR-DS-15
  DS_06 --> DS_06 : TR-DS-16
  DS_08 --> DS_10 : TR-DS-17
  DS_10 --> DS_12 : TR-DS-18
  DS_10 --> DS_11 : TR-DS-19
  DS_12 --> DS_15 : TR-DS-20
  DS_12 --> DS_13 : TR-DS-21
  DS_13 --> DS_15 : TR-DS-22
  DS_12 --> DS_14 : TR-DS-23
  DS_14 --> DS_18 : TR-DS-24
  DS_15 --> DS_16 : TR-DS-25
  DS_16 --> DS_15 : TR-DS-26
  DS_16 --> DS_18 : TR-DS-27
  DS_18 --> DS_01 : TR-DS-28
  DS_16 --> DS_21 : TR-DS-29
  DS_15 --> DS_17 : TR-DS-30
  DS_15 --> DS_19 : TR-DS-31
  DS_19 --> RL_01 : TR-DS-32
  DS_19 --> DS_20 : TR-DS-33
  DS_10 --> DS_12 : TR-DS-34
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class DS_06,DS_10,DS_12,DS_15,DS_13 green
  class SU_13,DS_01,DS_03,DS_02,DS_04,DS_05 orange
  class DS_07,DS_08,DS_09,DS_11,DS_14,DS_18,DS_16,DS_21,DS_17,DS_19,RL_01,DS_20 gray
```

<details><summary>Same graph with coloured edges</summary>

```mermaid
flowchart LR
  SU_13["SU-13 Project created"]
  DS_01["DS-01 Design start requested"]
  DS_03["DS-03 Waiting for the designer"]
  DS_02["DS-02 Designer start refused"]
  DS_06["DS-06 Designer working"]
  DS_04["DS-04 Retried automatically"]
  DS_05["DS-05 Never started, twice"]
  DS_07["DS-07 Quiet"]
  DS_08["DS-08 Designer disconnected"]
  DS_09["DS-09 Designer over time"]
  DS_10["DS-10 Design reported"]
  DS_12["DS-12 Design card checks running"]
  DS_11["DS-11 Hand-over failed"]
  DS_15["DS-15 Design card ready to decide"]
  DS_13["DS-13 Design card checks late"]
  DS_14["DS-14 Design card checks failed"]
  DS_18["DS-18 Revision requested"]
  DS_16["DS-16 Design card writing a reason"]
  DS_21["DS-21 Design rejected"]
  DS_17["DS-17 Design card approvals partial"]
  DS_19["DS-19 Design approved, recording"]
  RL_01["RL-01 Release agent running"]
  DS_20["DS-20 Recording blocked"]
  SU_13 -->|TR-DS-01| DS_01
  DS_01 -->|TR-DS-02| DS_03
  DS_01 -.->|TR-DS-03| DS_02
  DS_03 -->|TR-DS-04| DS_06
  DS_03 -.->|TR-DS-05| DS_04
  DS_04 -->|TR-DS-06| DS_06
  DS_04 -.->|TR-DS-07| DS_05
  DS_06 -->|TR-DS-08| DS_06
  DS_06 -->|TR-DS-09| DS_07
  DS_07 -->|TR-DS-10| DS_06
  DS_07 -.->|TR-DS-11| DS_08
  DS_08 -->|TR-DS-12| DS_06
  DS_06 -.->|TR-DS-13| DS_09
  DS_05 -->|TR-DS-14| DS_01
  DS_06 -->|TR-DS-15| DS_10
  DS_06 -.->|TR-DS-16| DS_06
  DS_08 -->|TR-DS-17| DS_10
  DS_10 -->|TR-DS-18| DS_12
  DS_10 -.->|TR-DS-19| DS_11
  DS_12 -->|TR-DS-20| DS_15
  DS_12 -.->|TR-DS-21| DS_13
  DS_13 -->|TR-DS-22| DS_15
  DS_12 -.->|TR-DS-23| DS_14
  DS_14 -->|TR-DS-24| DS_18
  DS_15 -->|TR-DS-25| DS_16
  DS_16 -->|TR-DS-26| DS_15
  DS_16 -->|TR-DS-27| DS_18
  DS_18 -->|TR-DS-28| DS_01
  DS_16 -->|TR-DS-29| DS_21
  DS_15 -->|TR-DS-30| DS_17
  DS_15 -->|TR-DS-31| DS_19
  DS_19 -->|TR-DS-32| RL_01
  DS_19 -.->|TR-DS-33| DS_20
  DS_10 -->|TR-DS-34| DS_12
  linkStyle 0 stroke:#bc4c00,stroke-width:3px,color:#bc4c00
  linkStyle 1 stroke:#1a7f37,stroke-width:3px,color:#1a7f37
  linkStyle 2 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 3 stroke:#1a7f37,stroke-width:3px,color:#1a7f37
  linkStyle 4 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 5 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 6 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 7 stroke:#1a7f37,stroke-width:2px,color:#1a7f37
  linkStyle 8 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 9 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 10 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 11 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 12 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 13 stroke:#bc4c00,stroke-width:3px,color:#bc4c00
  linkStyle 14 stroke:#1a7f37,stroke-width:3px,color:#1a7f37
  linkStyle 15 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 16 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 17 stroke:#1a7f37,stroke-width:3px,color:#1a7f37
  linkStyle 18 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 19 stroke:#1a7f37,stroke-width:3px,color:#1a7f37
  linkStyle 20 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 21 stroke:#1a7f37,stroke-width:2px,color:#1a7f37
  linkStyle 22 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 23 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 24 stroke:#cf222e,stroke-width:3px,color:#cf222e
  linkStyle 25 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 26 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 27 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 28 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 29 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 30 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 31 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 32 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 33 stroke:#6e7781,stroke-width:3px,color:#6e7781
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class DS_06,DS_10,DS_12,DS_15,DS_13 green
  class SU_13,DS_01,DS_03,DS_02,DS_04,DS_05 orange
  class DS_07,DS_08,DS_09,DS_11,DS_14,DS_18,DS_16,DS_21,DS_17,DS_19,RL_01,DS_20 gray
```

</details>

## Release

```mermaid
stateDiagram-v2
  direction LR
  state "RL-01 Release agent running" as RL_01
  state "RL-03 Release card" as RL_03
  state "RL-02 Release refused design changed" as RL_02
  state "RL-04 Release revision requested" as RL_04
  state "RL-05 Release approved, recording" as RL_05
  state "CL-01 Closure agent running" as CL_01
  state "RL-06 Release rejected" as RL_06
  RL_01 --> RL_03 : TR-RL-01
  RL_01 --> RL_02 : TR-RL-02
  RL_01 --> RL_02 : TR-RL-03
  RL_03 --> RL_03 : TR-RL-04
  RL_03 --> RL_04 : TR-RL-05
  RL_04 --> RL_03 : TR-RL-06
  RL_03 --> RL_05 : TR-RL-08
  RL_05 --> CL_01 : TR-RL-09
  RL_03 --> RL_06 : TR-RL-11
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class RL_01,RL_03,RL_02,RL_04,RL_05,CL_01,RL_06 gray
```

<details><summary>Same graph with coloured edges</summary>

```mermaid
flowchart LR
  RL_01["RL-01 Release agent running"]
  RL_03["RL-03 Release card"]
  RL_02["RL-02 Release refused design changed"]
  RL_04["RL-04 Release revision requested"]
  RL_05["RL-05 Release approved, recording"]
  CL_01["CL-01 Closure agent running"]
  RL_06["RL-06 Release rejected"]
  RL_01 -->|TR-RL-01| RL_03
  RL_01 -.->|TR-RL-02| RL_02
  RL_01 -.->|TR-RL-03| RL_02
  RL_03 -->|TR-RL-04| RL_03
  RL_03 -->|TR-RL-05| RL_04
  RL_04 -->|TR-RL-06| RL_03
  RL_03 -->|TR-RL-08| RL_05
  RL_05 -->|TR-RL-09| CL_01
  RL_03 -->|TR-RL-11| RL_06
  linkStyle 0 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 1 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 2 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 3 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 4 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 5 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 6 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 7 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 8 stroke:#6e7781,stroke-width:2px,color:#6e7781
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class RL_01,RL_03,RL_02,RL_04,RL_05,CL_01,RL_06 gray
```

</details>

## Closure

```mermaid
stateDiagram-v2
  direction LR
  state "CL-01 Closure agent running" as CL_01
  state "CL-03 Closure card" as CL_03
  state "CL-02 Closure refused" as CL_02
  state "CL-04 Closure revision requested" as CL_04
  state "CL-05 Closure approved, recording" as CL_05
  state "PH-5 Complete" as PH_5
  state "CL-06 Closure rejected" as CL_06
  CL_01 --> CL_03 : TR-CL-01
  CL_01 --> CL_02 : TR-CL-02
  CL_03 --> CL_04 : TR-CL-05
  CL_04 --> CL_03 : TR-CL-06
  CL_03 --> CL_05 : TR-CL-08
  CL_05 --> PH_5 : TR-CL-09
  CL_03 --> CL_06 : TR-CL-11
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class CL_01,CL_03,CL_02,CL_04,CL_05,PH_5,CL_06 gray
```

<details><summary>Same graph with coloured edges</summary>

```mermaid
flowchart LR
  CL_01["CL-01 Closure agent running"]
  CL_03["CL-03 Closure card"]
  CL_02["CL-02 Closure refused"]
  CL_04["CL-04 Closure revision requested"]
  CL_05["CL-05 Closure approved, recording"]
  PH_5["PH-5 Complete"]
  CL_06["CL-06 Closure rejected"]
  CL_01 -->|TR-CL-01| CL_03
  CL_01 -.->|TR-CL-02| CL_02
  CL_03 -->|TR-CL-05| CL_04
  CL_04 -->|TR-CL-06| CL_03
  CL_03 -->|TR-CL-08| CL_05
  CL_05 -->|TR-CL-09| PH_5
  CL_03 -->|TR-CL-11| CL_06
  linkStyle 0 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 1 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 2 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 3 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 4 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 5 stroke:#6e7781,stroke-width:3px,color:#6e7781
  linkStyle 6 stroke:#6e7781,stroke-width:2px,color:#6e7781
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class CL_01,CL_03,CL_02,CL_04,CL_05,PH_5,CL_06 gray
```

</details>

## Shared: approval card

```mermaid
stateDiagram-v2
  direction LR
  state "GT-01 Card checks running" as GT_01
  state "GT-02 Card ready" as GT_02
  state "GT-03 Card checks failed" as GT_03
  state "GT-04 Card writing a reason" as GT_04
  state "GT-06 Card approved" as GT_06
  state "GT-05 Card approvals partial" as GT_05
  state "GT-07 Card revision requested" as GT_07
  state "GT-08 Card rejected" as GT_08
  state "GT-09 Card replaced stale" as GT_09
  GT_01 --> GT_02 : TR-GT-01
  GT_01 --> GT_03 : TR-GT-02
  GT_02 --> GT_04 : TR-GT-03
  GT_04 --> GT_02 : TR-GT-04
  GT_02 --> GT_06 : TR-GT-05
  GT_02 --> GT_05 : TR-GT-06
  GT_04 --> GT_07 : TR-GT-07
  GT_04 --> GT_08 : TR-GT-08
  GT_02 --> GT_09 : TR-GT-09
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class GT_01,GT_02 green
  class GT_03,GT_04,GT_06,GT_05,GT_07,GT_08,GT_09 gray
```

<details><summary>Same graph with coloured edges</summary>

```mermaid
flowchart LR
  GT_01["GT-01 Card checks running"]
  GT_02["GT-02 Card ready"]
  GT_03["GT-03 Card checks failed"]
  GT_04["GT-04 Card writing a reason"]
  GT_06["GT-06 Card approved"]
  GT_05["GT-05 Card approvals partial"]
  GT_07["GT-07 Card revision requested"]
  GT_08["GT-08 Card rejected"]
  GT_09["GT-09 Card replaced stale"]
  GT_01 -->|TR-GT-01| GT_02
  GT_01 -.->|TR-GT-02| GT_03
  GT_02 -->|TR-GT-03| GT_04
  GT_04 -->|TR-GT-04| GT_02
  GT_02 -->|TR-GT-05| GT_06
  GT_02 -->|TR-GT-06| GT_05
  GT_04 -->|TR-GT-07| GT_07
  GT_04 -->|TR-GT-08| GT_08
  GT_02 -->|TR-GT-09| GT_09
  linkStyle 0 stroke:#1a7f37,stroke-width:2px,color:#1a7f37
  linkStyle 1 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 2 stroke:#cf222e,stroke-width:2px,color:#cf222e
  linkStyle 3 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 4 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 5 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 6 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 7 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 8 stroke:#6e7781,stroke-width:2px,color:#6e7781
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class GT_01,GT_02 green
  class GT_03,GT_04,GT_06,GT_05,GT_07,GT_08,GT_09 gray
```

</details>

## Shared: agent run

```mermaid
stateDiagram-v2
  direction LR
  state "AR-01 Agent starting" as AR_01
  state "AR-02 Agent running" as AR_02
  state "AR-03 Agent asked a question" as AR_03
  state "AR-04 Agent may have stopped" as AR_04
  state "AR-05 Agent failed" as AR_05
  state "AR-06 Agent replied, no card" as AR_06
  state "AR-07 Agent posted its card" as AR_07
  AR_01 --> AR_02 : TR-AR-01
  AR_02 --> AR_03 : TR-AR-02
  AR_03 --> AR_02 : TR-AR-03
  AR_03 --> AR_02 : TR-AR-04
  AR_02 --> AR_04 : TR-AR-05
  AR_04 --> AR_02 : TR-AR-06
  AR_02 --> AR_05 : TR-AR-07
  AR_05 --> AR_02 : TR-AR-08
  AR_02 --> AR_06 : TR-AR-09
  AR_02 --> AR_07 : TR-AR-10
  AR_06 --> AR_02 : TR-AR-11
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class AR_01,AR_02,AR_03,AR_04,AR_05,AR_06,AR_07 gray
```

<details><summary>Same graph with coloured edges</summary>

```mermaid
flowchart LR
  AR_01["AR-01 Agent starting"]
  AR_02["AR-02 Agent running"]
  AR_03["AR-03 Agent asked a question"]
  AR_04["AR-04 Agent may have stopped"]
  AR_05["AR-05 Agent failed"]
  AR_06["AR-06 Agent replied, no card"]
  AR_07["AR-07 Agent posted its card"]
  AR_01 -->|TR-AR-01| AR_02
  AR_02 -->|TR-AR-02| AR_03
  AR_03 -->|TR-AR-03| AR_02
  AR_03 -->|TR-AR-04| AR_02
  AR_02 -.->|TR-AR-05| AR_04
  AR_04 -->|TR-AR-06| AR_02
  AR_02 -.->|TR-AR-07| AR_05
  AR_05 -->|TR-AR-08| AR_02
  AR_02 -->|TR-AR-09| AR_06
  AR_02 -->|TR-AR-10| AR_07
  AR_06 -->|TR-AR-11| AR_02
  linkStyle 0 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 1 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 2 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 3 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 4 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 5 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 6 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 7 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 8 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 9 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 10 stroke:#6e7781,stroke-width:2px,color:#6e7781
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class AR_01,AR_02,AR_03,AR_04,AR_05,AR_06,AR_07 gray
```

</details>

## Help and typed messages

```mermaid
stateDiagram-v2
  direction LR
  state "PH-0 No project" as PH_0
  state "SU-03 Choosing the workflow" as SU_03
  state "DS-12 Design card checks running" as DS_12
  state "RL-01 Release agent running" as RL_01
  state "PH-5 Complete" as PH_5
  PH_0 --> PH_0 : TR-HP-01
  SU_03 --> SU_03 : TR-HP-02
  DS_12 --> DS_12 : TR-HP-03
  RL_01 --> RL_01 : TR-HP-04
  PH_5 --> PH_5 : TR-HP-05
  DS_12 --> DS_12 : TR-TM-01
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class PH_0,DS_12 green
  class SU_03 orange
  class RL_01,PH_5 gray
```

<details><summary>Same graph with coloured edges</summary>

```mermaid
flowchart LR
  PH_0["PH-0 No project"]
  SU_03["SU-03 Choosing the workflow"]
  DS_12["DS-12 Design card checks running"]
  RL_01["RL-01 Release agent running"]
  PH_5["PH-5 Complete"]
  PH_0 -->|TR-HP-01| PH_0
  SU_03 -->|TR-HP-02| SU_03
  DS_12 -->|TR-HP-03| DS_12
  RL_01 -->|TR-HP-04| RL_01
  PH_5 -->|TR-HP-05| PH_5
  DS_12 -->|TR-TM-01| DS_12
  linkStyle 0 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 1 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 2 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 3 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 4 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 5 stroke:#cf222e,stroke-width:2px,color:#cf222e
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class PH_0,DS_12 green
  class SU_03 orange
  class RL_01,PH_5 gray
```

</details>

## Prohibited transitions

```mermaid
stateDiagram-v2
  direction LR
  state "SU-03 Choosing the workflow" as SU_03
  state "SU-00 Menu shown" as SU_00
  state "SU-11 Creating the project" as SU_11
  state "SU-07 Team and approvals" as SU_07
  state "SU-08 One member's approvals" as SU_08
  state "DS-12 Design card checks running" as DS_12
  state "DS-15 Design card ready to decide" as DS_15
  state "DS-06 Designer working" as DS_06
  state "DS-05 Never started, twice" as DS_05
  state "DS-18 Revision requested" as DS_18
  state "CL-03 Closure card" as CL_03
  state "RL-01 Release agent running" as RL_01
  SU_03 --> SU_03 : TR-X-01
  SU_00 --> SU_00 : TR-X-02
  SU_11 --> SU_11 : TR-X-03
  SU_07 --> SU_07 : TR-X-04
  SU_08 --> SU_08 : TR-X-05
  DS_12 --> DS_12 : TR-X-06
  DS_15 --> DS_15 : TR-X-07
  DS_15 --> DS_15 : TR-X-08
  DS_06 --> DS_06 : TR-X-09
  DS_06 --> DS_06 : TR-X-10
  DS_05 --> DS_05 : TR-X-11
  DS_18 --> DS_18 : TR-X-12
  DS_12 --> DS_12 : TR-X-13
  CL_03 --> CL_03 : TR-X-14
  RL_01 --> RL_01 : TR-X-15
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class DS_12,DS_15,DS_06 green
  class SU_03,SU_11,SU_07,SU_08,DS_05 orange
  class SU_00,DS_18,CL_03,RL_01 gray
```

<details><summary>Same graph with coloured edges</summary>

```mermaid
flowchart LR
  SU_03["SU-03 Choosing the workflow"]
  SU_00["SU-00 Menu shown"]
  SU_11["SU-11 Creating the project"]
  SU_07["SU-07 Team and approvals"]
  SU_08["SU-08 One member's approvals"]
  DS_12["DS-12 Design card checks running"]
  DS_15["DS-15 Design card ready to decide"]
  DS_06["DS-06 Designer working"]
  DS_05["DS-05 Never started, twice"]
  DS_18["DS-18 Revision requested"]
  CL_03["CL-03 Closure card"]
  RL_01["RL-01 Release agent running"]
  SU_03 -.->|TR-X-01| SU_03
  SU_00 -.->|TR-X-02| SU_00
  SU_11 -.->|TR-X-03| SU_11
  SU_07 -.->|TR-X-04| SU_07
  SU_08 -.->|TR-X-05| SU_08
  DS_12 -.->|TR-X-06| DS_12
  DS_15 -.->|TR-X-07| DS_15
  DS_15 -.->|TR-X-08| DS_15
  DS_06 -.->|TR-X-09| DS_06
  DS_06 -.->|TR-X-10| DS_06
  DS_05 -.->|TR-X-11| DS_05
  DS_18 -.->|TR-X-12| DS_18
  DS_12 -.->|TR-X-13| DS_12
  CL_03 -.->|TR-X-14| CL_03
  RL_01 -.->|TR-X-15| RL_01
  linkStyle 0 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 1 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 2 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 3 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 4 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 5 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 6 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 7 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 8 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 9 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 10 stroke:#bc4c00,stroke-width:2px,color:#bc4c00
  linkStyle 11 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 12 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 13 stroke:#6e7781,stroke-width:2px,color:#6e7781
  linkStyle 14 stroke:#6e7781,stroke-width:2px,color:#6e7781
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef red fill:#ffebe9,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f,stroke-width:2px
  class DS_12,DS_15,DS_06 green
  class SU_03,SU_11,SU_07,SU_08,DS_05 orange
  class SU_00,DS_18,CL_03,RL_01 gray
```

</details>

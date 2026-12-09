# Sequence diagrams of the gaps, Setup to Release

Generated (8 December 2026, 16:00 UTC, main at a8e759d). Shaded blocks: green verified live, orange partly verified, grey untested, red a gap (its ID links to [gaps.md](gaps.md)).

## SQ-01 Setup: from a request to a project

Workflow step 0: Setup, 5 steps. Gaps: [T-BR-01](gaps.md#t-br-01), [T-ST-02](gaps.md#t-st-02), [T-ST-03](gaps.md#t-st-03), [T-BR-04](gaps.md#t-br-04), [T-UX-06](gaps.md#t-ux-06)

```mermaid
sequenceDiagram
  autonumber
  actor P as Person in Slack
  participant S as Slack
  participant K as karant.ai on Vercel
  participant W as Phase watch, Vercel cron every 2 min
  participant D as Platform database Neon
  participant G as GitHub
  Note over P,G: Workflow step 0 Setup
  rect rgb(255, 241, 229)
  Note right of P: Partly verified, seen live on 7 Dec before PR 383 changed the handlers
  P->>S: mention karant.ai with a UI/UX request and brief
  S->>K: app_mention event
  K->>D: open project_setups row, step connections
  K->>G: check the organization's GitHub access
  K->>S: project message in channel, step 1 record, step 2 workflow card
  P->>S: Continue with UI/UX
  S->>K: block_actions
  K->>D: workflow uiux, step input
  K->>S: step 3 brief card counts the request text
  P->>S: Use this text, choose people, tick approvals, Save, Done
  S->>K: block_actions, one per press
  K->>D: step team, team JSON, step create
  K->>S: step 5 Create card
  end
  rect rgb(255, 214, 210)
  Note over P,D: GAP T-ST-03 - an old card can move the step back, no step check
  Note over P,D: GAP T-UX-06 - the workflow card has no Cancel setup
  Note over P,D: GAP T-BR-04 - the brief is read again at Create, not frozen at Use this text
  end
  P->>S: press Create project
  S->>K: block_actions
  K->>D: move setup create to creating, once
  K->>G: create repository, commit project.yaml and docs/brief.md
  K->>D: insert project, claim setup where started_by is the person who pressed
  rect rgb(255, 214, 210)
  Note over K,D: GAP T-BR-01 - since PR 383 anyone may press Create. If it is not the starter, no setup is claimed
  Note over K,D: so no team and no approvers are applied and the setup stays creating. Confirmed in code, live test in issue 386 part C
  Note over K,D: GAP T-ST-02 - the claim is not tied to the thread
  end
  K->>S: created record with the repository link
  K->>S: channel line names the project
```

## SQ-02 UI/UX design: the designer draws in Figma, the card is posted

Workflow step 1 of 3: UI/UX design. Gaps: [T-ER-02](gaps.md#t-er-02), [T-BR-08](gaps.md#t-br-08), [T-UX-10](gaps.md#t-ux-10), [T-ER-04](gaps.md#t-er-04), [T-UX-11](gaps.md#t-ux-11), [T-DC-03](gaps.md#t-dc-03), [T-MO-01](gaps.md#t-mo-01)

```mermaid
sequenceDiagram
  autonumber
  actor P as Person in Slack
  participant S as Slack
  participant K as karant.ai on Vercel
  participant W as Phase watch, Vercel cron every 2 min
  participant D as Platform database Neon
  participant C as Claude Code designer task
  participant F as Figma
  participant G as GitHub project repository
  participant A as GitHub Actions platform check
  Note over P,A: Workflow step 1 of 3 UI/UX design
  rect rgb(218, 251, 225)
  Note right of P: Verified live on 8 Dec, run a18f1526
  K->>D: design_runs row started, one-time key hash
  K->>C: fire the routine with the run's three addresses
  C-->>K: accepted, session URL stored
  K->>S: status message, this run's single status
  C->>K: GET inputs with the run key
  K-->>C: brief and instructions
  K->>D: status inputs-read
  C->>F: draw the screens with scripts
  C->>K: POST progress check-ins
  W->>D: read open runs
  W->>F: read the file's last edit
  W->>S: edit the status message, working, latest note
  C->>K: POST report with file key, document, scripts
  K->>F: read version and pages itself
  K->>D: store the result once, status reported
  K->>G: commit design document, provenance, scripts on uiux branch, open PR
  K->>A: repository_dispatch for the project check
  K->>S: approval card with Open in Figma, approvers, checks running
  A->>G: check run Repository layout passes
  W->>G: read check runs
  W->>S: redraw the card with Approve
  end
  rect rgb(255, 214, 210)
  Note over K,C: GAP T-ER-02 - a refused start offers a button that fails the same way until an admin fixes the token
  Note over K,C: GAP T-BR-08 - two runs can be live at once on one Figma file
  Note over K,C: GAP T-UX-10 - after a restart a late design from the old run is refused, the notice says it is used
  Note over K,G: GAP T-ER-04 - if GitHub refuses the hand-over, no retry and no button
  Note over W,S: GAP T-UX-11 - a card rebuilt after new commits loses Open in Figma
  Note over W,S: GAP T-DC-03 - a failed check sends the design back to the designer, who cannot fix it
  Note over K,S: GAP T-MO-01 - the channel line does not follow the design
  end
```

## SQ-03 Decision on the design card: revision and reject

Workflow step 1 of 3: UI/UX design, decision. Gaps: [T-BR-10](gaps.md#t-br-10), [T-BR-03](gaps.md#t-br-03), [T-BR-09](gaps.md#t-br-09), [T-ER-01](gaps.md#t-er-01), [T-MF-03](gaps.md#t-mf-03), [T-UX-01](gaps.md#t-ux-01)

```mermaid
sequenceDiagram
  autonumber
  actor P as Person in Slack
  participant S as Slack
  participant K as karant.ai on Vercel
  participant W as Phase watch, Vercel cron every 2 min
  participant D as Platform database Neon
  participant G as GitHub project repository
  participant C as Claude Code designer task
  Note over P,C: Workflow step 1 of 3 UI/UX design, waiting for a decision
  rect rgb(255, 214, 210)
  P->>S: press Request revision
  S--xK: block_actions, none seen in the logs on 8 Dec
  Note over P,K: GAP T-BR-10 - failed live twice in issue 385, nothing shown. Cause not known yet, test in issue 386 part A
  end
  rect rgb(234, 238, 242)
  Note right of P: Untested from here
  K->>S: swap the buttons for a reason field and Cancel
  P->>S: type the note, press Enter
  S->>K: block_actions, value is the typed text, target only in block_id
  end
  rect rgb(255, 214, 210)
  K->>K: read the repository from the typed text, finds none, uses the platform repository
  K->>K: project repo is not the platform repo, ignored as button repo does not match
  K--xS: nothing, that reason is hidden from the person
  Note over K,S: GAP T-BR-03 - every typed revision and reject note is dropped on a UI/UX project. Confirmed in code
  end
  rect rgb(234, 238, 242)
  Note right of P: Intended path, never run
  K->>G: signed decision comment
  K->>S: card closed Revision requested, decision notice
  K->>D: design_runs row kind revision with the note
  K->>C: start the designer on the same Figma file
  C->>K: report the revised design
  K->>G: new commit on the same PR
  K->>S: a new card
  end
  rect rgb(255, 214, 210)
  Note over K,C: GAP T-BR-09 - if a run is still drawing, the note is lost and nobody is told
  Note over K,S: GAP T-ER-01 - the message promises a retry that does not exist
  Note over K,S: GAP T-UX-01 - the card says the agent where it means the designer
  Note over K,G: GAP T-MF-03 - after Reject the PR is closed and nothing lets anyone go on
  end
```

## SQ-04 Approve: the design is recorded and Release runs

Workflow steps 1 to 2 of 3: approval, then Release. Gaps: [T-ER-05](gaps.md#t-er-05), [T-ST-07](gaps.md#t-st-07), [T-MO-02](gaps.md#t-mo-02), [T-MF-02](gaps.md#t-mf-02), [T-BR-06](gaps.md#t-br-06), [T-UX-09](gaps.md#t-ux-09), [T-BR-02](gaps.md#t-br-02)

```mermaid
sequenceDiagram
  autonumber
  actor P as Person in Slack
  participant S as Slack
  participant K as karant.ai on Vercel
  participant W as Phase watch, Vercel cron every 2 min
  participant D as Platform database Neon
  participant G as GitHub project repository
  participant A as GitHub Actions platform check
  participant R as Release agent on Vercel
  participant F as Figma
  Note over P,F: Workflow step 1 of 3 approved, step 2 of 3 Release. Never run, test in issue 386 part D
  rect rgb(234, 238, 242)
  P->>S: press Approve
  S->>K: block_actions
  K->>K: check signature, approver, checks passed, idempotency key
  K->>G: signed decision comment, merge the design PR
  K->>S: card closed Approved, decision notice, Release starts next
  K->>G: recording PR with the hash of docs/uiux-design.md in project.yaml
  K->>A: wait for its check, up to 5 minutes
  A->>G: check passes
  K->>G: merge the recording PR, transition comment next release
  end
  rect rgb(255, 214, 210)
  Note over K,A: GAP T-ER-05 - if the check is not green in 5 minutes the chain stops, nothing retries
  Note over K,G: GAP T-ST-07 - provenance.json is not part of the recorded baseline
  Note over K,S: GAP T-MO-02 - if starting Release fails, it still looks done
  end
  rect rgb(234, 238, 242)
  K->>R: start the Release session
  R->>S: status message, Release running, stage k of 4
  R->>G: read the recorded design and its hash
  R->>F: read the file again, compare every page with provenance.json
  end
  rect rgb(255, 214, 210)
  Note over R,F: GAP T-MF-02 - if a page changed after approval Release refuses, with no way back to the design step
  Note over R,G: GAP T-BR-06 and T-UX-09 - the Release skills are written for ISO and may ask for tests or a production link
  end
  rect rgb(234, 238, 242)
  R->>S: may ask a question with buttons
  P->>S: answer by typing, or reply continue after an error
  S->>K: app_mention in the project's thread
  end
  rect rgb(255, 214, 210)
  K--xR: never passed on, the reply says the workflow is still to be decided
  Note over K,R: GAP T-BR-02 - every typed message in a UI/UX thread is dropped. Confirmed in code, live test in issue 386 part B
  end
  rect rgb(234, 238, 242)
  R->>G: release PR with release notes and verification
  R->>S: Release card
  P->>S: Approve the Release
  K->>G: decision comment, merge, release baseline
  Note over P,F: Goal reached when this Release card is approved
  end
```

## SQ-05 A typed message while a decision card waits: why it is not held

Any step with an open card. Seen live 9 Dec 07:06 UTC on the Closure card, pull request 6. Gaps: [T-BR-11](gaps.md#t-br-11), [T-BR-12](gaps.md#t-br-12)

```mermaid
sequenceDiagram
  autonumber
  actor P as Anak in Slack
  participant S as Slack
  participant K as karant.ai on Vercel
  participant E as eve thread reader
  participant D as Platform database Neon
  participant G as GitHub project repository
  participant A as Closure agent
  Note over P,A: Closure card for pull request 6 is waiting for a decision
  P->>S: @karant.ai status?
  S->>K: message event in the project thread
  K->>E: thread refresh
  E->>S: conversations.replies with limit 50 and no cursor
  S-->>E: the oldest 50 replies and the root
  rect rgb(255, 214, 210)
  Note over E,S: GAP T-BR-11 - a thread longer than 50 messages loses its newest ones, the open card among them
  end
  E->>E: for each message, text built from its blocks replaces the text when the blocks are much longer
  rect rgb(255, 214, 210)
  Note over K,E: GAP T-BR-12 - a card's text no longer ends with ready for your decision, pull request 6
  end
  K->>K: look for the newest card by its text, none found
  K->>D: slack.lock-check row, messages 51, no card, nothing pending
  rect rgb(255, 214, 210)
  K->>A: the message is passed to the Closure agent
  A->>S: asks the owner question again
  K->>S: next-step line says nothing is waiting for you
  end
  rect rgb(234, 238, 242)
  Note right of P: Intended, after the fix
  K->>S: read the newest messages of the thread
  K->>K: find the card by the raw Slack text
  K->>G: pull request 6 open, no decision for its head commit
  K-->>P: private note, use the card's buttons
  K->>D: message logged as refused
  end
```

## FC-01 The gate-lock check on a typed message

Flowchart. Gaps: [T-BR-11](gaps.md#t-br-11), [T-BR-12](gaps.md#t-br-12)

```mermaid
flowchart TD
  M["Typed message in a project's thread"] --> R["karant.ai asks eve to read the thread"]
  R --> W{"Thread longer than 50 messages?"}
  W -->|yes| X1["T-BR-11: only the oldest 50 are read, the newest card is missing"]
  W -->|no| T["Each app message and its text"]
  X1 --> T
  T --> B{"Blocks much longer than the text? Every card"}
  B -->|yes| X2["T-BR-12: eve swaps the text for text built from the blocks"]
  B -->|no| C
  X2 --> C{"Text ends with ready for your decision, pull request N?"}
  C -->|no| N["No card waiting"]
  C -->|yes| PR{"Pull request open, no decision for its head?"}
  PR -->|yes| L["Hold the message, tell the sender privately, log it as refused"]
  PR -->|no| N
  N --> F["Message goes to the running agent; next-step line says nothing is waiting"]
  FIX["Fix: read the newest messages and the raw Slack text"] -.-> W
  FIX -.-> C
  classDef red fill:#ffd6d2,stroke:#cf222e,color:#5c0a10,stroke-width:2px
  classDef orange fill:#fff1e5,stroke:#bc4c00,color:#4d1f00,stroke-width:2px
  classDef green fill:#dafbe1,stroke:#1a7f37,color:#0b3d1a,stroke-width:2px
  classDef gray fill:#eaeef2,stroke:#6e7781,color:#24292f
  class X1,X2 red
  class N,F orange
  class L green
  class FIX gray
```

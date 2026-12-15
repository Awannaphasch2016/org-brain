# UI/UX Workflow User Manual

karant.ai offers two UI/UX workflows. Both take a short brief to screens in Figma in one Slack thread, and you choose one when you start a project. They are offered side by side so the same brief can be designed both ways and the two Figma designs compared (owner, 2026-12-09).

| | UI/UX v1 (Claude routine) | UI/UX v2 (Eve) |
|---|---|---|
| Steps | Setup, UI/UX design, Release, Closure | Setup, SRS, UI/UX design, Release, Closure |
| Who designs | the designer: a Claude Code routine that draws the screens in Figma from the brief | Eve agents: the Specification agent writes a web design specification (the SRS) for your approval, then the UI/UX agent designs the screens from it as HTML documents |
| Scored before you see it | no | yes: the SRS on 10 metrics and the screens on 8, each by 3 independent graders, for up to 3 rounds |
| How the screens get into Figma | drawn there with Figma's own tools | imported unchanged from the graded documents with Figma's HTML import; each screen becomes a frame |
| The design's approval card | the Figma link | the Figma link and the scores |
| Request revision on the design | the designer edits the same Figma file | the UI/UX agent designs the screens again; they are scored and imported into a new Figma file |
| Gates you decide | UI/UX design, Release, Closure | SRS, UI/UX design, Release, Closure |

```text
v1:  Setup -> UI/UX design (the designer draws in Figma) ------------------------------------------> Release -> Closure
v2:  Setup -> SRS (agent + 3 graders) -> UI/UX design (agent + 3 graders, then imported into Figma) -> Release -> Closure
```

Every step after Setup ends with a **gate card** in the thread. Nothing moves on until someone who is allowed that step presses **Approve**. Neither workflow has an architecture, build, test or acceptance step, and nothing is deployed: what is delivered is the design in Figma, with its documents in the project's repository.

## Which one to choose

- **UI/UX v1** when you want screens in Figma soon and will judge them yourself. One design approval before the hand-over.
- **UI/UX v2** when you want the requirements agreed first and the screens scored against them. It takes longer and asks for one more approval, the SRS.
- To compare the two approaches, start one project of each from the same brief.

## The steps at a glance

### UI/UX v1 (Claude routine)

| Step | Who does the work | What it produces | Your decision | Expected time (estimate) |
|---|---|---|---|---|
| 0. Setup | karant.ai itself | the repository, `docs/brief.md` (your brief, unchanged), `project.yaml` | **Create project** (nobody approves Setup) | your 2-5 minutes |
| 1. UI/UX design | the designer, a Claude Code routine with Figma's tools | a Figma file with the screens and a "User Journeys & Sitemaps" page; in the repository, `docs/uiux-design.md` (the design document), `docs/figma/provenance.json` (the Figma file, its version, and a fingerprint of each page) and `docs/figma/scripts/` (what was run in Figma to draw it) | Approve, Request revision, or Reject | usually within 15 minutes; a designer still working after 60 minutes is stopped |
| 2. Release | Release agent | `docs/release-notes.md`, `docs/release-verification.md` | Approve, Request revision, or Reject | about 6 minutes |
| 3. Closure | Closure agent | `docs/closure-report.md` | Approve closes the project | about 5 minutes |

### UI/UX v2 (Eve)

| Step | Who does the work | What it produces | Your decision | Expected time (estimate) |
|---|---|---|---|---|
| 0. Setup | karant.ai itself | as in v1 | **Create project** | your 2-5 minutes |
| 1. SRS | Specification agent: an Opus lead at high reasoning effort, with a Haiku coder and a Sonnet coder; 3 independent web design specification graders (Opus, high) | `docs/srs.md`, the web design specification; `docs/srs-grading.md`, every round's scores | Approve, Request revision, or Reject | 15-45 minutes |
| 2. UI/UX design | UI/UX agent: an Opus builder at high reasoning effort, with the same coders; 3 independent Figma design graders (Opus, high); then the designer imports the kept screens into Figma | `design/screens.html` and up to three more screens documents; `design/journeys.html`, the "User Journeys & Sitemaps" page; `docs/uiux-design.md`; `docs/uiux-grading.md`; a new Figma file; `docs/figma/provenance.json`, which also gives the sha256 of each document imported | Approve, Request revision, or Reject | 30-60 minutes, then a few minutes for the import |
| 3. Release | Release agent | as in v1 | Approve, Request revision, or Reject | about 6 minutes |
| 4. Closure | Closure agent | as in v1 | Approve closes the project | about 5 minutes |

### The User Journeys & Sitemaps page

Every Figma file a UI/UX workflow makes has a page named "User Journeys & Sitemaps" next to the screens (owner, 15 Dec 2026). It shows the design as one experience, not as separate pages:

- a table of the user journeys: who, what starts each one, what the person wants to get done, when it is done, and how often;
- one sitemap per journey, from where the person comes in to where the goal is met, with what they click at each step;
- one sitemap that joins every journey, so you can see where they share pages;
- the pieces the journeys share, so each is designed once.

On v2 the UI/UX agent draws it as `design/journeys.html`, the graders check it against the specification's journeys and the screens, and the import puts it on its own page. On v1 the designer draws it in Figma from the brief.

### Who can approve each step

Each person on a project has one role, and a project allows each person individual steps (CD-046). A role limits what can be allowed:

| Step | PM | SA | AE | Dev |
|---|---|---|---|---|
| SRS (Requirements, v2 only) | yes | yes | yes | no |
| UI/UX design | yes | yes | yes | yes |
| Release | yes | yes | yes | yes |
| Closure | yes | no | no | no |

A role only makes a step possible; Closure is for the PM only. During Setup you tick, for each person, the steps they may approve on this project. A project cannot be created until someone is allowed to approve its first step: the UI/UX design on v1, the SRS on v2.

## Before you start

- The karant.ai app is in your channel, and your role allows starting a project.
- The organisation's Slack, GitHub and knowledge base connections work. Setup checks them first and says how to fix one that does not.
- A brief. A good brief is half a page to two pages and says:
  - what the product is for, and who uses it;
  - the main things people do with it;
  - what must be true (brand, content, languages, devices, anything fixed);
  - what is out of scope, if you know.

  Anything the brief leaves open is decided for you as a sensible default. On v2 it is marked **Proposed** in the SRS and the design document, so you can accept or change it at the gate. You do not need to answer every question in advance.

## Working through each step in Slack

### Step 0: Setup (both versions)

1. In the channel, mention the app: `@karant.ai` on its own opens the menu; `@karant.ai new UI/UX project` with your brief attached (or pasted) starts Setup with it. A message that asks for screens is offered UI/UX v1; one that also names "Eve" or "v2" is offered UI/UX v2. You can choose the other one.
2. Setup runs in a thread, in five parts:
   1. **Connections**: Slack, GitHub and the knowledge base must all work.
   2. **Workflow**: choose **UI/UX v1 (Claude routine)** or **UI/UX v2 (Eve)**.
   3. **Starting input**: your brief, as text or as one `.md` or `.txt` file. It is saved exactly as given, with its SHA-256 fingerprint.
   4. **Team and approvals**: who is on the project and which steps each person may approve.
   5. **Create project**: the name comes from the brief's title; change it if you like.
3. Press **Create project**. karant.ai creates the repository and saves the brief and the project file as the first commit. Then, in the same thread, v1 starts the designer and v2 starts the SRS.

Do not edit `docs/brief.md` afterwards. Every later step checks it against the fingerprint recorded at Setup and refuses to read a brief that changed. To change the brief, start a new project.

### UI/UX v1, step 1: the designer draws the screens in Figma

What happens:

1. karant.ai starts a design run: it asks the designer, a Claude Code routine with Figma's tools, to draw the screens from the brief. The designer reads the brief from karant.ai with a key that works only for this run.
2. The designer creates a Figma file, draws the screens, writes the design document, and reports back.
3. karant.ai reads the Figma file itself, with its own access, and records what it found: the design document, `docs/figma/provenance.json` and the scripts, in one commit on the design's pull request.

What you see in the thread:

- A status message while the designer works: when it last showed a sign of life and its latest note.
- The approval card, with the Figma link and a link to the pull request.

What to check before you decide: open the Figma file from the card, and read `docs/uiux-design.md` in the pull request: the screens, the flows, and what the design leaves open.

Your decision:

- **Approve** starts Release.
- **Request revision** opens a field on the card. Your words go to the designer, who edits the same Figma file. A new approval card follows when it reports.
- **Reject** stops the step.

If the designer stops (nothing read 5 minutes after the request, no sign of life for 15 minutes, or still working after 60 minutes), the status message says so and shows **Start the design again**. Anyone on the project can press it. A design that still arrives from the stopped run is used.

### UI/UX v2, step 1: SRS, the web design specification

What happens:

1. The Specification agent loads the brief and the company knowledge, including the company design system (`DS-company`) and the UX baseline.
2. It asks you a question only if the brief leaves open something no default can cover, such as what the product is for. It asks once, lists every question with a proposed answer, and records your answers as decided by you.
3. It writes `docs/srs.md` with 14 sections: purpose and scope, users and roles, screens and navigation, user journeys, functional requirements, content and data, visual design, responsive behaviour, accessibility, quality targets, integrations and failures, acceptance checks, decision register, and traceability. The company's completeness checks and traceability rules (`knowledge/guidelines/srs-completeness.md` and `traceability.md`) apply within that layout (owner, 2026-12-09): for example, a permission matrix when there is more than one role, what each list shows when it is empty, how long data is kept, `FR-001`-style ids with a `Source:` line on each requirement, and a `Verifies:` line on each acceptance check.
4. It starts the grading run (`run_web_design_spec_loop`). Three graders score the specification independently on ten metrics: scope and traceability; screens and navigation; journeys and behaviour; content, data and validation; visual design and components; responsive behaviour; accessibility; roles, integrations and failures; acceptance testability; build readiness and consistency. The graders also work through the completeness checks and traceability rules, and count what is missing under the metric it belongs to. A metric's score for a round is the median of the three. If any metric is below 8, an author revises the specification from the graders' merged findings, and the graders score it again. This repeats until every metric is at 8 or more, or three rounds have run. The version with the highest total is kept.

What you see in the thread:

- A working notice with a progress bar and a time estimate while it runs.
- The agent's reply: the number of rounds, one line per round (its total and the metrics below 8), the round kept and each metric's score in it, why the loop stopped, and the decisions marked **Proposed**.
- The gate card, with the scores, the number of Proposed decisions, and a link to the pull request.

What to check before you decide:

- In the pull request, read `docs/srs.md`: the screens, the journeys, the acceptance checks, and the decision register (section 13). Every **Proposed** decision is a default you accept by approving.
- `docs/srs-grading.md` has every metric's score in every round, and what each revision changed.

Your decision:

- **Approve** accepts the specification and its Proposed decisions. The UI/UX design step starts.
- **Request revision** opens a field on the card. Write what to change, for example "D-3: use a weekly calendar view, not a list" or "Add an admin role that can cancel any booking". The run continues on the same pull request: the author applies your request first and records it as your decision, then the graders score the result again.
- **Reject** stops the step.

The scores are evidence, not the decision. A specification with a metric below 8 still reaches you, and a specification with every metric at 8 or more still needs your Approve.

### UI/UX v2, step 2: the screens, scored, then imported into Figma

What happens:

1. The UI/UX agent loads the approved specification and checks that it matches its approval.
2. It starts the design run (`run_uiux_build`). A builder designs the screens as self-contained HTML documents in `design/`: `design/screens.html` and up to three more. Each screen, in each state and at each width, is one `<section class="screen">` with its own name (`aria-label`) and width (`data-width`, 390 or 1280 px), styled with the company design system's tokens. The documents use no scripts and no outside files, so Figma imports them exactly as they were scored. When the sandbox has a browser, the builder and the graders also render every screen at its width. The builder hands small, exact changes to the Haiku coder and larger parts to the Sonnet coder, and reviews what they return.
3. karant.ai checks that Figma can import the documents as they are. A document that breaks a rule goes back to the builder, at most twice.
4. Three Figma design graders score the screens independently on eight metrics, against the approved specification: specification coverage; flows; content and data; layout and hierarchy; design system use; accessibility as designed; responsive frames; Figma readiness. The builder revises until every metric is at 8 or more, or three rounds have run. The version with the highest total is kept and checked once more.
5. karant.ai opens the pull request, then starts a design run that imports the kept documents into a new Figma file, unchanged. The designer sends each document to Figma's HTML import; each screen becomes a frame named after it.
6. karant.ai checks that every document imported is the exact one scored (by its sha256), reads the new Figma file itself, records the import in `docs/figma/provenance.json` on the same pull request, and posts the approval card.

What you see: the same working notice, then the agent's reply (rounds, one line per round, the kept round's scores, whether the screens were rendered in a browser, the Proposed decisions, and whether the import into Figma started), then a status message while the designer imports, then the approval card with the Figma link, the scores and a link to the pull request.

What to check:

- Open the Figma file from the card. Each frame is one screen, state and width, named "Section - " and the screen's name.
- Read `docs/uiux-design.md`: screens, flows, components and states, accessibility, responsive behaviour, what is in Figma, and the decision register.
- `docs/uiux-grading.md` has every round's scores. `design/screens.html` opens in any browser: it is what was imported.

Your decision:

- **Approve** starts Release.
- **Request revision** sends your words to the UI/UX agent. It designs the screens again on the same pull request, starting from the version you saw, with your words as the first thing to fix; the graders score the result, and the new version is imported into a new Figma file. A new approval card follows, with the new link.
- **Reject** stops the step.

If the import could not start, the reply says why, and the card comes without a Figma link. Release hands over only a design that is in Figma, so use **Request revision** to run the step and the import again. If the designer stops during the import, the status message shows **Start the design again**, which imports the same documents into a new Figma file.

### Release (both versions)

The Release agent hands over the approved design. It first checks that the Figma pages have not changed since you approved them: a design changed after its approval needs a new design run and a new approval, not a delivery. It then writes:

- `docs/release-notes.md`: what is delivered (the Figma file, the version approved, its pages, the design document, and on v2 the screens documents in `design/`) and the known limitations: what the design leaves open, and on v2 every metric the grading record reports below 8 and every decision still **Proposed**.
- `docs/release-verification.md`: the Figma pages and the checks.

Read the known limitations, then **Approve**.

### Closure (both versions)

The Closure agent writes `docs/closure-report.md`: what was delivered (the approved Figma file link), every open item handed over with an owner, and the lessons from the run. A UI/UX project is not deployed, so it does not ask for a production link. **Approve** closes the project.

## Reading a gate card

- **Figma link** (the design card): the file the approval is for. On v2 each revision is a new file, so open the link on the newest card.
- **Scores** (v2): the median of three independent graders, per metric, for the version kept. 8 is the bar. A metric two graders mark not applicable is left out.
- **Kept round** (v2): if a later revision scored a lower total, the earlier version is the one in the pull request and in Figma.
- **Proposed decisions** (v2): product choices the agent made because the brief or specification left them open. Approve accepts them. To change one, use Request revision and name it.
- **Buttons**: Approve, Request revision (opens a field for your reason), and Reject. A click counts only from a person allowed that step on this project. A message typed in the thread is never an approval.

## When something goes wrong

| What you see | What it means | What to do |
|---|---|---|
| "the project's brief no longer matches the fingerprint" | `docs/brief.md` was changed after Setup | Put the brief back as given, or start a new project with the new brief |
| "UI/UX design ... did not start" or "... stopped", with **Start the design again** | The designer never started, stopped responding, or ran over 60 minutes | Press **Start the design again**. If it says the designer never started twice, an admin checks the Karant designer routine first |
| The approval card opens with "The designer did not follow ... of its instructions" | karant.ai read the Figma file and found a deviation: a missing page, frames on the wrong page or missing, or a designer prompt older than the one karant.ai expects (`docs/routines/karant-designer.md`) | Open the file and decide: approve if it is still right, or Request revision. If the card names the prompt version, an admin sets the Karant designer routine's prompt to the text in `docs/routines/karant-designer.md` |
| The v2 run says "failed" and nothing went to the gate | No round could be scored, or the screens still broke Figma's import rules after two fixes | Ask in the thread to run the step again |
| The v2 card has no Figma link | The import did not start; the agent's reply says why | Request revision to run the step and the import again |
| "The screens could not be rendered" on the v2 card | The sandbox could not install Chromium, so the graders read the screens' source only | Only content and data, design system use and Figma readiness can reach 8; the other metrics are at most 7. Open the Figma file yourself before you approve |
| Release stops and names the Figma pages that changed | The Figma file was edited after the design was approved | Restore the approved version from the file's version history in Figma, then ask in the thread for Release to run again |
| The notice says "longer than the usual N min" | A run is slow | Wait; the run continues, and the thread is updated when it ends |
| You requested a revision and nothing happened | The revision did not reach the agent or the designer | karant.ai's phase watch re-sends a recorded revision that was not delivered, a few minutes later |
| A button does nothing for a colleague | They are not allowed that step on this project | A PM changes their steps on the project's team card |

## An end-to-end example

This is an illustration of a run, not a recording: the project, the names and the scores are made up.

**The brief** (`salon-booking.md`):

> # Salon booking page
>
> A small hair salon wants a page where customers book a haircut. They pick a service (cut, colour, or cut and colour), a stylist (Mia or Tom, or "anyone"), and a free time in the next two weeks, then leave their name and phone number. The salon owner sees the day's bookings and can cancel one. Thai and English. Works on phones first. No payments.

To compare the approaches, you start two projects from this brief: "Salon booking v1" with UI/UX v1 and "Salon booking v2" with UI/UX v2. In each Setup you tick yourself (PM) for every step and a colleague (Dev) for UI/UX design and Release, and press **Create project**.

**v1.** The designer starts in the thread at once. Fifteen minutes later the approval card arrives with the Figma link. You open the file: a phone and a desktop frame for each screen, and the staff view behind a PIN. You request a revision ("The staff view is a separate page, no PIN"), the designer edits the same file, and you approve the next card.

**v2, SRS.** About 25 minutes after Create project, the Specification agent replies:

> Web design specification for salon-booking-v2: 2 rounds.
> - Round 1: total 74/100, 6 of 10 metrics at 8 or more; below: Content, data and validation 7, Responsive behaviour 7, Accessibility 6, Acceptance testability 7
> - Round 2: total 86/100, 10 of 10 metrics at 8 or more
>
> Kept round 2. Every metric is at 8 or more (Accessibility 8, Acceptance testability 9, ...). Stopped: all medians at 8 or more in round 2.
> Proposed decisions (Approve accepts them): D-1 bookings start on the hour and half hour; D-2 the owner's view is a separate page at #/staff; D-3 Thai is the default language.
> Every metric's score in every round is in docs/srs-grading.md.

You read the decision register and press **Approve**.

**v2, UI/UX design.** The UI/UX agent starts in the same thread. Fifty minutes later it replies with 3 rounds (totals 52/80, 61/80, 66/80), keeps round 3, and says the import into Figma has started. A few minutes later the approval card arrives with the Figma link: one frame per screen, state and width. Two metrics are at 7, both about the Thai date format; you request a revision ("Use Buddhist-era years in Thai dates"), and the next card links to a new Figma file. You approve it.

**Release and Closure.** For each project, Release checks that the approved Figma pages have not changed and writes the notes; you read the limitations and approve. Closure writes the report with the Figma link, and you approve. You now have two Figma files from the same brief to compare.

## Testing both workflows from Slack

After a change to these workflows is merged and deployed, run one small project through each, from the same brief:

1. Setup: mention the app, choose UI/UX v1 (then, in a second thread, UI/UX v2), give a short brief, allow yourself every step, Create project.
2. v1: expect the designer's status message in the same thread within a minute, then the approval card with a Figma link. In the pull request: `docs/uiux-design.md`, `docs/figma/provenance.json` and `docs/figma/scripts/`. Approve.
3. v2, SRS: expect the agent's reply with one line per round and the gate card. In the pull request, `docs/srs-grading.md` names the grader `web-design-spec-grader`. Approve.
4. v2, UI/UX design: expect the UI/UX agent to start by itself, its reply saying the import started, then the approval card with a Figma link. In the pull request: `design/screens.html`, `docs/uiux-design.md`, `docs/uiux-grading.md` (grader `figma-design-grader`) and `docs/figma/provenance.json` with an `imported` entry for each document. Approve.
5. Release and Closure, in each thread: expect release notes without How to run, and no question about a production link. Approve each.
6. Compare the two Figma files.

Which harness each v2 step ran with is in `harness/resolved.json` (the step's variant for the `uiux` workflow); the platform's tests check it (`tests/uiux-workflow-steps.test.mjs`, `tests/design-imports.test.mjs`).

## How I Use It Every Day

This is a suggested routine, written in the first person so it can be kept as your own; change it to match how you actually work.

**Morning, 15 minutes: decisions first.** I open the channel and go through the threads with a gate card waiting for me. For each card I open the Figma link or the pull request: on v2, the decision register first, then the parts the scores point at. If the design and the Proposed decisions are right, I approve. If one is wrong, I request a revision that names it and says what I want instead, in one or two sentences. Approving early matters most: every step after it waits for me.

**When a new idea or request comes in: a brief, not a meeting.** I write the brief in ten minutes, in the client's words where I can: what it is for, who uses it, what they do, what is fixed, what is out. For a quick look I start UI/UX v1; when the requirements need agreeing first, UI/UX v2. I do not try to answer every question in the brief.

**Midday: look at the screens, not just the scores.** For each design card I open the Figma file and follow the main task through the frames, phone width first, as the user would. The scores tell me where to look; my own walk-through tells me whether it is right.

**Afternoon: hand-over.** When a design is approved, Release and Closure take a few minutes each. I read the known limitations before I approve the release, and I send the client the Figma link with the release notes.

**Weekly: learn from the runs.** I compare v1 and v2 designs of the same brief, and look at which metrics often stay below 8 and which revisions I keep asking for. A revision I ask for on every project belongs in the brief template, the company knowledge, or the specification skill, so I propose that change instead of repeating it.

**What I never do:** approve from a message in the thread (only the card's buttons count), edit a brief after Setup, edit an approved Figma file by hand, or approve a design I have not opened.

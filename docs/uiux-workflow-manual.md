# UI/UX Workflow User Manual

The UI/UX workflow takes a short brief to a working, graded web UI in one Slack thread. You write the brief and make the decisions; karant.ai's agents write the specification, build the screens, and grade both before you see them.

```text
Setup  ->  SRS (web design specification)  ->  UI/UX design (the screens)  ->  Release  ->  Closure
  you          agent + 3 graders, your gate        agent + 3 graders, your gate      your gate     your gate
```

Every step after Setup ends with a **gate card** in the thread. Nothing moves on until someone who is allowed that step presses **Approve**.

## The steps at a glance

| Step | Who does the work | What it produces (in the project's repository) | Your decision | Expected time (estimate) |
|---|---|---|---|---|
| 0. Setup | karant.ai itself | the repository, `docs/brief.md` (your brief, unchanged), `project.yaml` | **Create project** (nobody approves Setup) | your 2-5 minutes |
| 1. SRS | Specification agent: an Opus 5.5 lead at high reasoning effort, with a Haiku coder and a Sonnet coder; 3 independent web design specification graders (Opus 5.5, high) | `docs/srs.md`, the web design specification; `docs/srs-grading.md`, every round's scores | Approve, Request revision, or Reject | 15-45 minutes |
| 2. UI/UX design | UI/UX agent: an Opus 5.5 builder at high reasoning effort, with the same coders; 3 independent code graders (Opus 5.5, high) | `ui/`, the screens as a static web app with tests; `docs/uiux-design.md`; `docs/uiux-grading.md` | Approve, Request revision, or Reject | 30-60 minutes |
| 3. Release | Release agent | `docs/release-notes.md`, `docs/release-verification.md` | Approve, Request revision, or Reject | about 6 minutes |
| 4. Closure | Closure agent | `docs/closure-report.md` | Approve closes the project | about 5 minutes |

This workflow has no architecture, build, test or acceptance step, and nothing is deployed. The screens are a front end: data stays in the browser, and roles are switched in the interface. The design document says what is simulated.

### Who can approve each step

Each person on a project has one role, and a project allows each person individual steps (CD-046). A role limits what can be allowed:

| Step | PM | SA | AE | Dev |
|---|---|---|---|---|
| SRS (Requirements) | yes | yes | yes | no |
| UI/UX design | yes | yes | yes | yes |
| Release | yes | yes | yes | yes |
| Closure | yes | no | no | no |

A role only makes a step possible; Closure is for the PM only. During Setup you tick, for each person, the steps they may approve on this project. A project cannot be created until someone is allowed to approve its first step, the SRS.

## Before you start

- The karant.ai app is in your channel, and your role allows starting a project.
- The organisation's Slack, GitHub and knowledge base connections work. Setup checks them first and says how to fix one that does not.
- A brief. A good brief is half a page to two pages and says:
  - what the product is for, and who uses it;
  - the main things people do with it;
  - what must be true (brand, content, languages, devices, anything fixed);
  - what is out of scope, if you know.

  Anything the brief leaves open is decided for you as a sensible default and marked **Proposed**, so you can accept or change it at the gate. You do not need to answer every question in advance.

## Working through each step in Slack

### Step 0: Setup

1. In the channel, mention the app: `@karant.ai` on its own opens the menu; `@karant.ai new UI/UX project` with your brief attached (or pasted) starts Setup with it.
2. Setup runs in a thread, in five parts:
   1. **Connections**: Slack, GitHub and the knowledge base must all work.
   2. **Workflow**: choose **UI/UX**.
   3. **Starting input**: your brief, as text or as one `.md` or `.txt` file. It is saved exactly as given, with its SHA-256 fingerprint.
   4. **Team and approvals**: who is on the project and which steps each person may approve.
   5. **Create project**: the name comes from the brief's title; change it if you like.
3. Press **Create project**. karant.ai creates the repository, saves the brief and the project file as the first commit, and starts the SRS step at once in the same thread.

Do not edit `docs/brief.md` afterwards. Every later step checks it against the fingerprint recorded at Setup and refuses to read a brief that changed. To change the brief, start a new project.

### Step 1: SRS, the web design specification

What happens:

1. The Specification agent loads the brief and the company knowledge, including the company design system (`DS-company`) and the UX baseline.
2. It asks you a question only if the brief leaves open something no default can cover, such as what the product is for. It asks once, lists every question with a proposed answer, and records your answers as decided by you.
3. It writes `docs/srs.md` with 14 sections: purpose and scope, users and roles, screens and navigation, user journeys, functional requirements, content and data, visual design, responsive behaviour, accessibility, quality targets, integrations and failures, acceptance checks, decision register, and traceability.
4. It starts the grading run (`run_web_design_spec_loop`). Three graders score the specification independently on ten metrics: scope and traceability; screens and navigation; journeys and behaviour; content, data and validation; visual design and components; responsive behaviour; accessibility; roles, integrations and failures; acceptance testability; build readiness and consistency. A metric's score for a round is the median of the three. If any metric is below 8, an author revises the specification from the graders' merged findings, and the graders score it again. This repeats until every metric is at 8 or more, or three rounds have run. The version with the highest total is kept.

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

### Step 2: UI/UX design, the screens

What happens:

1. The UI/UX agent loads the approved specification and checks that it matches its approval.
2. It starts the build run (`run_uiux_build`). A builder builds the screens in `ui/` as a static web app (HTML, CSS and JavaScript, no build step), using the company design system's tokens, with tests for the logic (`node --test`). When the sandbox has a browser, it also walks every flow in Chromium at 390 px and 1280 px wide. The builder hands small, exact changes to the Haiku coder and larger parts to the Sonnet coder, and reviews what they return.
3. Three code graders score the screens independently on eight behaviour metrics, against the approved specification and its acceptance checks. The builder revises until every metric is at 8 or more, or three rounds have run. The version with the highest total is kept.

What you see: the same working notice, the agent's reply (rounds, one line per round, the kept round's scores, whether the browser checks ran, the Proposed decisions), and the gate card.

What to check:

- Open the screens: check out the pull request's branch and follow `projects/<id>/ui/README.md`. It is usually `python3 -m http.server 8080 --directory projects/<id>/ui`, then http://localhost:8080/.
- Try them at phone width (390 px) and at desktop width.
- Read `docs/uiux-design.md`: screens, flows, states, accessibility, what is simulated, and the decision register.
- `docs/uiux-grading.md` has every round's scores.

Your decision: **Approve** starts Release. **Request revision** runs the build again on the same pull request, starting from the version you saw, with your words as the first thing to fix. **Reject** stops the step.

### Step 3: Release

The Release agent hands over the approved screens as source and documents. It runs the screens' tests again, checks every approved document (the brief, the specification, the design) against the delivered files, and writes:

- `docs/release-notes.md`: what is delivered, how to open and test the screens, and known limitations: every metric the design document reports below 8, every check that did not run, and every decision still **Proposed**.
- `docs/release-verification.md`: the file manifest and the checks.

Read the known limitations, then **Approve**.

### Step 4: Closure

The Closure agent writes `docs/closure-report.md`: what was delivered (the `ui/` folder and how to open it), every open item handed over with an owner, and the lessons from the run. A UI/UX project is not deployed, so it does not ask for a production link. **Approve** closes the project.

## Reading a gate card

- **Scores**: the median of three independent graders, per metric, for the version kept. 8 is the bar. A metric two graders mark not applicable is left out.
- **Kept round**: if a later revision scored a lower total, the earlier version is the one in the pull request.
- **Proposed decisions**: product choices the agent made because the brief or specification left them open. Approve accepts them. To change one, use Request revision and name it.
- **Buttons**: Approve, Request revision (opens a field for your reason), and Reject. A click counts only from a person allowed that step on this project. A message typed in the thread is never an approval.

## When something goes wrong

| What you see | What it means | What to do |
|---|---|---|
| "the project's brief no longer matches the fingerprint" | `docs/brief.md` was changed after Setup | Put the brief back as given, or start a new project with the new brief |
| The run says "failed" and nothing went to the gate | No round could be graded (for example, the graders could not read the work) | Ask in the thread to run the step again |
| "Browser checks did not run" on the UI/UX card | The sandbox could not install Chromium | The tests still ran; the metric that needs a browser is capped at 7. Check the screens in your own browser before you approve |
| The notice says "longer than the usual N min" | A run is slow | Wait; the run continues, and the thread is updated when it ends |
| You requested a revision and nothing happened | The revision did not reach the agent | karant.ai's phase watch re-sends a recorded revision that was not delivered, a few minutes later |
| A button does nothing for a colleague | They are not allowed that step on this project | A PM changes their steps on the project's team card |

## An end-to-end example

This is an illustration of a run, not a recording: the project, the names and the scores are made up.

**The brief** (`salon-booking.md`):

> # Salon booking page
>
> A small hair salon wants a page where customers book a haircut. They pick a service (cut, colour, or cut and colour), a stylist (Mia or Tom, or "anyone"), and a free time in the next two weeks, then leave their name and phone number. The salon owner sees the day's bookings and can cancel one. Thai and English. Works on phones first. No payments.

**Setup.** You post `@karant.ai new UI/UX project` with `salon-booking.md` attached. In the thread you choose UI/UX, confirm the brief, tick yourself (PM) for every step and a colleague (Dev) for UI/UX design and Release, keep the name "Salon booking page", and press **Create project**. karant.ai replies that the repository `salon-booking-page` exists and the SRS has started.

**SRS.** About 25 minutes later the Specification agent replies:

> Web design specification for salon-booking-page: 2 rounds.
> - Round 1: total 74/100, 6 of 10 metrics at 8 or more; below: Content, data and validation 7, Responsive behaviour 7, Accessibility 6, Acceptance testability 7
> - Round 2: total 86/100, 10 of 10 metrics at 8 or more
>
> Kept round 2. Every metric is at 8 or more (Accessibility 8, Acceptance testability 9, ...). Stopped: all medians at 8 or more in round 2.
> Proposed decisions (Approve accepts them): D-1 bookings start on the hour and half hour; D-2 the owner's view is reached with a PIN, simulated; D-3 Thai is the default language.
> Every metric's score in every round is in docs/srs-grading.md.

You open the pull request, read the screens and the decision register, and decide that D-2 should be a separate staff page. You press **Request revision** and write "D-2: the owner's view is a separate page at #/staff, no PIN". Twenty minutes later a new card arrives with the change recorded as decided by the approver, and you press **Approve**.

**UI/UX design.** The UI/UX agent starts in the same thread. Fifty minutes later it replies with 3 rounds (totals 52/80, 61/80, 66/80), keeps round 3, and reports that the browser checks ran at 390 px and 1280 px. Two metrics are at 7. You check out the branch, run `python3 -m http.server 8080 --directory projects/salon-booking-page/ui`, book a cut on your phone's width in the browser, and cancel it from `#/staff`. The two metrics at 7 are about the Thai date format on one screen; you request a revision ("Use Buddhist-era years in Thai dates") and approve the next version.

**Release and Closure.** Release writes the notes (how to open the screens, the limitations: data is kept in the browser, the staff page is not protected) and you approve. Closure writes the report and you approve. The project is closed, and the screens are in `projects/salon-booking-page/ui/` of its repository.

## Testing the whole workflow from Slack

After a change to this workflow is merged and deployed, run one small project through it:

1. Setup: mention the app, choose UI/UX, give a short brief, allow yourself every step, Create project. Expect the SRS working notice in the same thread within a minute.
2. SRS: expect the agent's reply with one line per round and the gate card. In the pull request, `docs/srs-grading.md` names the grader `web-design-spec-grader` and shows a column per round. Press Request revision once, and expect the same pull request to get new commits and a new card. Approve.
3. UI/UX design: expect the UI/UX agent to start by itself. In the pull request, `ui/index.html`, `ui/tests/`, `ui/README.md`, `docs/uiux-design.md` and `docs/uiux-grading.md` (grader `code-grader`). Open the screens. Approve.
4. Release: expect the release notes with How to run, and the tests run. Approve.
5. Closure: expect no question about a production link. Approve, and the project is closed.

Which harness each step ran with is in `harness/resolved.json` (the step's variant for the `uiux` workflow); the platform's tests check it (`tests/uiux-workflow-steps.test.mjs`).

## How I Use It Every Day

This is a suggested routine, written in the first person so it can be kept as your own; change it to match how you actually work.

**Morning, 15 minutes: decisions first.** I open the channel and go through the threads with a gate card waiting for me. For each card I read the agent's reply, then the pull request: the decision register first, then the parts the scores point at. If the Proposed decisions are right, I approve. If one is wrong, I request a revision that names the decision and says what I want instead, in one or two sentences. Approving early matters most: every step after it waits for me.

**When a new idea or request comes in: a brief, not a meeting.** I write the brief in ten minutes, in the client's words where I can: what it is for, who uses it, what they do, what is fixed, what is out. I start a UI/UX project with it straight away. I do not try to answer every question in the brief; the specification turns every open point into a Proposed decision that I can accept or change at the gate.

**Midday: look at the screens, not just the scores.** For each UI/UX card I open the screens on my phone's width and do the main task once, as the user would. The scores tell me where to look; my own run tells me whether it is right.

**Afternoon: hand-over.** When a design is approved, Release and Closure take a few minutes each. I read the known limitations before I approve the release, and I send the client the screens with the release notes.

**Weekly: learn from the runs.** I look at which metrics often stay below 8 and which revisions I keep asking for. A revision I ask for on every project belongs in the brief template, the company knowledge, or the specification skill, so I propose that change instead of repeating it.

**What I never do:** approve from a message in the thread (only the card's buttons count), edit a brief after Setup, or approve a design I have not opened.

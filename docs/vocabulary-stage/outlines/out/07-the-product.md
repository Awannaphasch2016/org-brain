# 7. Promise and delivery

- Poles: what is promised | what is delivered
- Question: What does a customer's project go through, from what is promised at its start to what is handed over at its end, and how are the two compared?
- Opening quote: "That last behaviour is not a nice-to-have. It is the product." | karant/docs/spec/PHASE-1.md:12
- After reading: A reader can take any project and say what was promised and in which frozen document, what each step handed over and who accepted it, and what was delivered, with what was left out named.
- Uses words from: 1, 2, 3, 4, 5, 6
- Parts: none

## Sections

### 7.1 A project is always some organization's
- Asks: Whose is a project, and what keeps one organization's people, rules and knowledge out of another's?
- Situation: Mali is a member of the owner's company and also of its first client. She asks for a new project from the client's channel. If the project followed Mali, it could pick up the other company's approvers and knowledge, and the client's work would be approved under rules that are not the client's.
- Structure: An organization is set up once and is independent of every other: its own members, roles, projects, knowledge sources, approval rules and brand. A request belongs to the organization of the place it was made in, never to whoever made it; a person is a separate member of each organization they are in, and is in it as a member beside the AI agents that work there, not above it as their operator. What every organization rests on (the platform's standards, a record that can be relied on, one shared vocabulary) is not one more organization competing for attention, and no stored rule ranks one organization above another.
- Arrives at: organization (new; from Org Brain)
- Ideas: b07-010, b07-011, b07-042
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-038.md:13; org-brain/knowledge/decisions/CD-038.md:23; karant/docs/record/demand-register.jsonl:10; karant/docs/outreach/yuanta/venue-crib.md:34
- Analogy: "the driver's seat" | karant/docs/outreach/yuanta/venue-crib.md:29
- State: part: organizations, memberships and the separation between them are built and enforced by the database; technical defaults and hosting accounts are still one set shared by all organizations.
- Links: 1.3 (entity); 1.12 (person); 1.13 (identity); 3.2 (membership as an authority record); 3.4 (role); feeds 7.3 and 7.14
- Leans on: record (1.1); person (1.12); knowledge (2.28); role (3.4); approval (3.11); rule (3.18); standard (3.19); request (4.1); ask (4.12); channel (6.6); project (7.3); brand (7.14)

### 7.2 What is promised is what the organization will be able to do, not the tool or the screen
- Asks: Why is a promise never written as the name of a tool, and if the screen can be replaced, why does it matter which screens exist?
- Situation: A customer asks "should we use this tool or that one?" Both claim to do the job and nobody can say which is better. A year later a new chat tool appears and the customer believes everything must be bought again. Meanwhile the database already allows a person to do a thing that no screen offers, so for that person it does not exist.
- Structure: What an organization needs is something it must be able to do, stated as what and never as how. A tool is one replaceable way of doing it, chosen by a bounded trial whose pass rule is written first, and an interface is one replaceable place to reach it: a workflow's logic (its states, who may act, its guards and its outcomes) is described once, apart from where it is shown, and the Slack cards and the web pages are two presentations that need not offer the same things. So the promise outlives the tool and the interface, and an interface that already exists is used before a new one is built. The other half is as true: what no interface reaches, or what needs a setting-up that nobody ever did, has been promised and not delivered.
- Arrives at: capability (new; from Karant; borrowed from business capability modelling in enterprise architecture)
- Ideas: b07-013, b07-015, b07-016, b07-021, b07-026, b07-041, b04-065, b04-210
- Gaps: none
- Sources: karant/CONTEXT.md:4118; karant/docs/record/gaps.jsonl:462; org-brain/knowledge/decisions/CD-043.md:27; org-brain/docs/state-transitions/iso-slack-state-transitions.md:8
- Analogy: "REPLACEABLE PIECES sitting on top" | karant/docs/record/gaps.jsonl:460
- State: part: one described workflow with two presentations (Slack and the web) is built, and a goal of kind capability can be recorded; choosing a tool for a customer's capability by a recorded trial, and the standing loop that looks for what each session lacked, are planned.
- Links: 7.1; 4.2 (goal, whose kinds are capability, deliverable and outcome); 5.6 (seam: the part made to be replaced, b05-023); 6.6 (channel); 6.13 (surface); feeds 7.12, 8.22 (evaluate) and 10.8 (capability rent)
- Leans on: person (1.12); claim (2.1); reach (2.10); rule (3.18); ask (4.12); organization (7.1); slack (10.16)

### 7.3 A project is one bounded piece of work for one customer
- Asks: What comes into being when someone presses Create project, and what makes it this project and not another?
- Situation: A project lead runs the same terms of reference a second time, to compare two attempts. If a project were known by its name or by the document it started from, the second run would land on top of the first, and the first run's approvals would seem to cover work they never saw.
- Structure: Nothing exists until one act creates the project: before it there is no repository, no run, and nothing left behind by a card nobody answered. From then on the project is kept as the same one whatever its name. It belongs to one organization and is made for one customer, the party its starting document is agreed with, who is the requester of the project and the recipient of what it delivers. It has its own repository, its own project team and its own progress. Starting again from the same document makes a second project.
- Arrives at: project (new; from Org Brain)
- Ideas: none
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-047.md:27; org-brain/knowledge/decisions/CD-043.md:21; org-brain/knowledge/decisions/CD-047.md:31; org-brain/GLOSSARY.md:172
- Analogy: none
- State: part: one act creates the project and nothing exists before it (`setupProject` in `lib/project-start.mjs`, CD-047; tests "what cannot be set up is refused before anything is made" and "a free name is kept, and a taken name gets a random number added", `tests/project-start.test.mjs`); the project belongs to one organization and has its own repository (table `projects`: `org_id`, `repository`, `lib/platform-schema.mjs`) and its own project team (`lib/project-team.mjs`); no customer is kept: table `projects` has no column for the party the starting document is agreed with (`created_by` is who started it).
- Links: 1.3 (entity: the renamed project of Book 1 is this one); 4.1 (requester); 6.3 (recipient); 7.1; feeds 7.4 and 7.9
- Leans on: term (0.3); approval (3.11); requester (4.1); run (4.7); organization (7.1); terms of reference (7.4)

### 7.4 The promise is written once and then frozen
- Asks: When the customer and the builder disagree months later about what was agreed, what settles it?
- Situation: Halfway through the build the customer's contact writes "let outside customers sign in too". The terms of reference had excluded that. A helpful phase agent adds it to the requirements. At acceptance nobody can say what was promised: the document everyone points to has quietly become a description of what was built.
- Structure: What is promised is written in one document of fixed structure: objectives, what is in scope and what is out, deliverables, acceptance criteria. Each detail is marked as said by the customer, inferred, proposed or unresolved, and an inferred detail stays a proposal until the person it concerns confirms it. On approval the document is frozen and never edited. Every later document is governed by it in a fixed order (the frozen terms, then approved project decisions, then company knowledge, then a model's suggestions); later feedback is either an elaboration or a contradiction, a contradiction is refused, and a real change of promise is a new project.
- Arrives at: terms of reference (new; from Org Brain; borrowed from procurement and consulting practice, where the TOR is the buyer's statement of what a contract covers)
- Ideas: b07-008, b07-009, b07-044
- Gaps: none
- Sources: org-brain/knowledge/guidelines/tor-structure.md:25; org-brain/knowledge/guidelines/precedence-and-conflicts.md:6; org-brain/knowledge/guidelines/change-control.md:10; karant/docs/record/demand-register.jsonl:1
- Analogy: "one agreement governs the other" | karant/docs/record/scouting-agent-behaviour-2026-0917.md:125
- State: part: the structure, the freeze, the order of sources and change control are built for the ISO workflow; a typed link that says which document governs which is planned (today the order is instruction text only, STD-DOC-002).
- Links: 3.11 (approval and baseline, b03-204); 3.21 (precedence: the order of sources); 3.26 (an elaboration or a contradiction, b03-188); 3.14 (default: a proposal until confirmed); 4.4 (contract: the terms of reference are a project's contract); 1.8 (b01-067); 7.3; feeds 7.5 and 7.11
- Leans on: term (0.3); person (1.12); scope (2.2); contradiction (2.21); knowledge (2.28); decision (3.7); proposal (3.8); approval (3.11); acceptance (4.17); project (7.3); requirement (7.5); phase agent (7.7); deliverable (7.8)

### 7.5 A requirement is a promise that can fail
- Asks: How is a promise written so that, at the end, someone can say whether it was kept?
- Situation: The terms of reference say "the system supports staff management". The build delivers a list of staff. Was the promise kept? Nobody can say, because the sentence could never have failed. In the same week someone promises that an appendix "cannot be removed" from an exported file, which is false of any file a person can open and edit.
- Structure: Each in-scope item of the frozen terms is restated as requirements. A requirement has an identifier that is never reused, a source in the terms, a priority and a named way of being verified, and each of its acceptance criteria says who or what can check it: an automated test, a browser, the hosting, or a person. Every requirement is traced onward to what builds it and what tests it, or is marked as not applying, with a reason. A requirement being written does not make the list complete: completeness is tested by what the stated things imply (when the product has more than one user, the list must say how accounts are made; when it refuses, what the refused person sees). And a requirement is worded as what can honestly be checked (the product cannot produce the thing without it, and its removal can be detected); it is a promise about the system around the model, never about the model.
- Arrives at: requirement (new; from Org Brain; borrowed from requirements engineering, ISO/IEC/IEEE 29148)
- Ideas: b07-022, b07-033, b07-034, b07-048, b11-130
- Gaps: E5
- Sources: org-brain/knowledge/guidelines/srs-structure.md:40; org-brain/knowledge/guidelines/srs-completeness.md:6; org-brain/knowledge/standards/STD-QUA-003.md:12; karant/docs/spec/SPRINTS.md:3126
- Analogy: "a requirement with no box is a wish" | karant/docs/spec/PHASE-1.md:1120
- State: part: `lib/srs-structure.mjs` and `lib/srs-validate.mjs` hold the form (tests "every requirement carries category, priority, verification, and status; a withdrawn one keeps its ID" and "with more than one user, the account lifecycle and the permission matrix are required", `tests/srs-structure.test.mjs`; "FR without IS source fails", `tests/spec-gate.test.mjs`; "every acceptance criterion says who or what checks it, and the card shows the ones the workflow cannot", `tests/srs-unit.test.mjs`; "an uncovered IS and an N/A without a reason fail", `tests/traceability.test.mjs`); of the implied-capability checks only accounts and permissions are in code, the rest (what a refused person sees) are in the guideline `knowledge/guidelines/srs-completeness.md`; wording a requirement as what can honestly be checked, a promise about the system and never about the model, is Karant's and not built.
- Links: 7.4; 4.4 (contract: what must be true and the checks that can fail, b04-064); 4.2 (tracing, b04-060 and b04-214); 2.7 (evidence); 2.8 (check); feeds 7.6, 7.10 and 7.11
- Leans on: term (0.3); person (1.12); check (2.8); acceptance (4.17); terms of reference (7.4)

### 7.6 A design is promised as the paths people take
- Asks: When the thing promised is a design, what is the requirement?
- Situation: A design is approved one screen at a time, and every screen looks right. At the walkthrough a visitor signs in and cannot find the way to the one thing they came to do. No screen was wrong. Nobody had promised the path.
- Structure: A specification for a design lists its user journeys: who the person is, what starts them, what they want to know or do, and when it is done. The design shows each journey through the screens, with one sitemap for each journey and one that joins them all. A choice of style is deduced from the customer's starting document and recorded with its reason, like any other decision, so that it can be questioned later.
- Arrives at: user journey (existing; from Org Brain; borrowed from user experience design)
- Ideas: b07-027
- Gaps: none
- Sources: org-brain/GLOSSARY.md:238; org-brain/GLOSSARY.md:243; org-brain/knowledge/decisions/CD-024.md:13; ss-automation/docs/guides/brand-style-matching.md:27
- Analogy: none
- State: part: journeys, sitemaps and the recording of a design choice are built in the UI/UX workflows; deducing a style through ordered frameworks, each choice with a stated confidence, is SS Automation's practice and is planned here.
- Links: 7.5; 3.7 (decision); feeds 7.14
- Leans on: person (1.12); decision (3.7); done (4.20); requirement (7.5)

### 7.7 The work is cut where a person can decide
- Asks: Why is a project a row of steps and not one long run?
- Situation: Someone asks where the project is and is told "in design". Design is two pieces of work, with two documents and two different approvers, and the approver whose turn it is does not learn that it is their turn.
- Structure: A step is defined once and has three things: one phase agent that does the work, one document it leaves, and one gate at which a named person decides. Nothing moves to the next step on a message or a score, and no step is skipped; work moves on that decision alone. Where the cuts belong is found by asking the people whose work it is two mirror questions: what must never be automated, and what feels beneath their judgement. The first answer lists the gates and the second the stretches a phase agent can take. Steps are listed under headings such as Initiation, Design and Closure; such a heading, often called a phase, decides nothing itself. Setup comes before every first step, is run by the platform, and is approved by nobody.
- Arrives at: step (new; from Org Brain)
- Ideas: b04-092, b04-236
- Gaps: S3
- Sources: org-brain/lib/phases.mjs:6; org-brain/knowledge/standards/STD-GOV-001.md:12; org-brain/knowledge/decisions/CD-047.md:17; karant/docs/outreach/yuanta/discovery-questions.md:94
- Analogy: "Each gate groups stations." | karant/docs/spec/FACTORY.md:242
- State: part: each step is defined once with its phase agent, its deliverable and its gate stage, under a group heading that decides nothing (`PHASES` in `lib/phases.mjs`; tests "every step names itself, its agent, and its deliverable", `tests/step-registry.test.mjs`, and "router, gate chain, and phase hop all follow the one table", `tests/phases.test.mjs`); work moves only on a person's Approve (STD-GOV-001, `tests/gate.test.mjs`); Setup is run by the platform and approved by nobody (`setupProject` in `lib/project-start.mjs`; test "the old ways of making a project are gone: no setup pull request, no setup approval, no agent tool", `tests/project-start.test.mjs`); the two mirror questions for finding where the cuts belong come from Karant's customer work and are not in Org Brain.
- Links: 3.16 (gate); 3.7 (decision); 3.11 (approval); 4.3 (unit of work: a step is a kind of unit, defined once); 4.7 (run); 7.3; feeds 7.8, 7.9, 14.11 (assembly line), 14.12 (intelligent unit) and 14.23 (step core)
- Leans on: person (1.12); decision (3.7); gate (3.16); run (4.7); ask (4.12); message (6.1); project (7.3); score (8.11)

### 7.8 Each step hands a person one document to judge
- Asks: What does a step leave behind, and when does it count?
- Situation: A phase agent finishes the requirements, is sure they are good, and merges its own work. The next step starts from a document no person has read. When it later turns out wrong there is no decision to go back to, and nobody who answers for it.
- Structure: A step's output is its deliverable: one document at a known place in the project, with a code and a name. The phase agent's part ends at a draft put in front of a person, and it never merges. The person's Approve at the gate merges exactly the commit that was approved, and that approved version is the baseline the next step reads. A deliverable is finished work; it is not yet evidence that a promise was kept, until someone checks it against the requirement.
- Arrives at: deliverable (new; from Org Brain; borrowed from project management)
- Ideas: b07-036
- Gaps: none
- Sources: org-brain/lib/phases.mjs:8; org-brain/knowledge/standards/STD-GOV-002.md:12; org-brain/knowledge/sources/srs-reference/2026-11-10/3. Software Requirements Specification.txt:111; org-brain/GLOSSARY.md:269
- Analogy: none
- State: built: each step's deliverable has a path, a code and a name (`PHASES[].deliverable` in `lib/phases.mjs`; test "a complete run produced every step's deliverable where the registry says", `tests/step-registry.test.mjs`); phase agents open pull requests and never merge, and Approve merges exactly the approved commit (STD-GOV-002; tests "merge is refused without a decision" and "merge sends sha=headSha and merge_method=merge for a verified decision", `tests/merge-guard.test.mjs`); the approved version is recorded as the baseline the next step loads (`recordBaseline` in `lib/baseline.mjs`; test "an approved gate records one baseline, merges it, and writes one transition", `tests/gate-chain.test.mjs`).
- Links: 7.7; 3.11 (approval and baseline); 3.16 (gate); 2.7 (evidence); 4.16 (handback); feeds 7.10, 7.11 and 7.12
- Leans on: person (1.12); evidence (2.7); check (2.8); decision (3.7); baseline (3.11); gate (3.16); project (7.3); requirement (7.5); step (7.7); phase agent (7.7)

### 7.9 A project follows one named order of steps, designed before anything runs
- Asks: Who decides which steps a project goes through, and what is the product called if not by its workflow?
- Situation: The app had one workflow and was named after it. Then one customer wanted only a design and another only a fix to a build. Every project was still pushed through all ten steps, under a name that now fitted one case in three, and in the files the product had five names.
- Structure: Steps are building blocks, and every workflow is a subset and a sequence of the same few. A workflow definition is a named, ordered list of them, and a project names exactly one; there is no default, and a project that names none starts nothing. The definition owns the order and the project owns its progress. The platform under every definition is one thing with one name, and a workflow's name is only the name of one definition: the architecture and one instance of it are two levels, and requirements are written for each. The order, the responsibilities, the failure paths and the checks are designed first and only then given to phase agents.
- Arrives at: workflow definition (new; from Org Brain)
- Ideas: b07-030, b07-035, b07-050, b04-066, b04-221
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-037.md:13; org-brain/knowledge/decisions/CD-044.md:13; org-brain/knowledge/sources/srs-reference/2026-11-10/3. Software Requirements Specification.txt:82; org-brain/README.md:27
- Analogy: "The conveyor is the easy half." | karant/docs/spec/FACTORY.md:94
- State: part: the ISO, Debug and UI/UX definitions run; Prototype is defined and cannot be started yet.
- Links: 7.7; 7.3; feeds 7.10, 7.13 and 14.11 (assembly line)
- Leans on: definition (0.6); given (0.16); level (0.19); check (2.8); default (3.14); run (4.7); project (7.3); requirement (7.5); step (7.7); phase agent (7.7)

### 7.10 An outside standard is answered one requirement at a time
- Asks: What may honestly be said when a customer asks whether the work follows a standard?
- Situation: A customer asks, "Is this done to ISO 29110?" Saying yes because the documents carry the usual headings claims more than anyone has checked. Saying no throws away work that was in fact done.
- Structure: Each requirement of the outside standard is restated in the company's own words and governs one named thing a project produces. Each has one kind of checker (gate, grader, check, record or review) and one step that answers for it, and the requirements no step answers for are counted. A workflow definition either claims the standard, and then a check fails when a requirement goes unanswered, or is only reported against it. No document claims certified conformance.
- Arrives at: none (links to deliverable, 7.8)
- Ideas: b07-031, b07-032
- Gaps: none
- Sources: org-brain/harness/standards-resolved.md:111; org-brain/harness/standards-resolved.md:18; org-brain/harness/README.md:182; org-brain/knowledge/guidelines/requirement-quality.md:22
- Analogy: none
- State: part: the coverage table and its check are built for the ISO workflow; the standard's text is a draft taken from public summaries, so no phase agent is told its requirements yet.
- Links: 7.5; 7.8; 7.9; 3.19 (standard); 2.8 (check); feeds 12.1 (mechanism) and 12.6 (grade)
- Leans on: definition (0.6); record (1.1); claim (2.1); fact (2.3); check (2.8); gate (3.16); standard (3.19); ask (4.12); done (4.20); project (7.3); requirement (7.5); step (7.7); workflow definition (7.9); grader (8.10)

### 7.11 Acceptance is a person's decision, item by item, against what was frozen
- Asks: When is the product accepted, and by whom?
- Situation: All the tests pass, and the customer's contact writes "looks good" in the thread. The team treats the project as accepted. Two in-scope items were never built, and the message was about the home page.
- Structure: Every in-scope item of the terms of reference and every acceptance criterion gets one result (met, partly met or not met), and a result of met or partly met must cite approved test cases. What the customer says is recorded as feedback and informs the decision; it is not the decision. Acceptance is the Approve of the person named for that step, a score never stands in for it, and an open critical defect blocks the way to it.
- Arrives at: none (links to acceptance, 4.17)
- Ideas: none
- Gaps: D8
- Sources: org-brain/harness/skills/evaluate-acceptance/SKILL.md:19; org-brain/knowledge/standards/STD-QUA-006.md:12; org-brain/knowledge/standards/STD-QUA-001.md:12; org-brain/README.md:17
- Analogy: none
- State: built: `lib/uat.mjs` refuses an incomplete report (tests "every in-scope item and acceptance criterion gets one result backed by approved test cases", "out-of-scope items are not evaluated, a Critical defect blocks UAT, and the tests must pass" and "the Acceptance Evaluator writes only the UAT report and the feedback log", `tests/uat-phase.test.mjs`; STD-QUA-006); acceptance is the Approve on the UAT gate card by the person named for the step, and a score never stands in for it (STD-GOV-001, STD-QUA-001).
- Links: 4.17 (acceptance: this section is that word applied to a whole project); 2.18 (verdict: the three results); 2.7 (evidence); 3.16 (gate); 3.7 (decision of kind acceptance); 7.4; 7.5; 7.8; feeds 7.12
- Leans on: term (0.3); person (1.12); decision (3.7); acceptance (4.17); message (6.1); project (7.3); terms of reference (7.4); step (7.7); score (8.11)

### 7.12 What is delivered says what is missing
- Asks: What does the customer receive, and how do they learn what they did not get?
- Situation: The release notes list what works. Two items were only partly met and one defect is still open, and the customer finds all three in the first week of use.
- Structure: A delivery is the accepted build handed over with its record: what is delivered, item by item of the frozen terms; how to run it; every result that was partly met or not met and every open defect, by id and severity; and what was not delivered, with what was out of scope. Nothing is claimed that did not happen: no deployment, environment or address is named unless it exists, and production is deployed only by a person's Approve at the release gate, for the commit that was approved. Naming what is missing, and refusing by name where the thing that would answer is absent, is what the product is for.
- Arrives at: delivery (new; from Org Brain)
- Ideas: b07-020
- Gaps: none
- Sources: org-brain/harness/skills/prepare-delivery/SKILL.md:7; org-brain/knowledge/standards/STD-QUA-006.md:12; org-brain/knowledge/standards/STD-GOV-010.md:12; karant/docs/spec/PHASE-1.md:9
- Analogy: none
- State: built: `lib/release.mjs` refuses release notes without "What is delivered", "How to run" and "Known limitations", notes that leave out an item partly met or not met at UAT or an open defect, and notes that claim a deployment (tests "the notes name every limitation and open defect, and never claim a deployment" and "the delivery record lists baselines, acceptance, the test run, and a hashed file manifest", `tests/release-phase.test.mjs`); production is deployed only for the commit approved at the release gate (`lib/vercel-previews.mjs`, STD-GOV-010; test "release Approve records the approved commit and deploys it to production", `tests/vercel-previews.test.mjs`).
- Links: 7.11; 7.8; 7.2; 4.16 (handback: the result, the evidence, and what was not done); 6.26 (report, b06-159); feeds 7.13
- Leans on: term (0.3); address (0.9); record (1.1); person (1.12); scope (2.2); note (2.26); gate (3.16); run (4.7); environment (5.9)

### 7.13 A finished project leaves the product better than it found it
- Asks: What stays with the company after the customer has their delivery?
- Situation: The third project stumbles exactly where the first one did: a question the workflow should have asked at the start is asked at testing. Each team remembered the trouble, and nobody wrote it where the next project would start from it.
- Structure: What a project's run teaches about the workflow itself is recorded as a workflow finding, tied to the project: where the workflow went wrong or asked too late, the step that should have caught it, and what was done about it. Closure cites every finding and proposes lessons, which bind only when the owner promotes them into company knowledge. Complaints heard on any channel belong in a record of the same kind, so that "what troubles the people we serve" is a query and not a recollection. In this way every project deposits something the next one starts from.
- Arrives at: workflow finding (new; from Org Brain)
- Ideas: b07-006, b07-012
- Gaps: S5, S9
- Sources: org-brain/README.md:53; org-brain/knowledge/standards/STD-QUA-008.md:12; karant/docs/record/gaps.jsonl:463; karant/docs/record/complaints.jsonl:1
- Analogy: "THE PRODUCT IS THE RESIDUE OF CONSULTING" | karant/docs/record/gaps.jsonl:463
- State: part: findings are recorded for each project and the closure report cites them; one record for complaints from every channel is planned.
- Links: 7.12; 7.9; 3.20 (promote: a lesson binds only once promoted); 2.26 (note); 2.27 (graduation); 2.28 (knowledge)
- Leans on: record (1.1); knowledge (2.28); promote (3.20); run (4.7); done (4.20); channel (6.6); project (7.3); step (7.7); delivery (7.12)

### 7.14 A page may look different for each organization and must mean the same for all
- Asks: What may a customer change about what they see, and what may a page claim?
- Situation: A customer's house colour is red, and their pages are turned red. On the status page red already meant failed. In the same week a spinner turns on a page while nothing is running, and four true numbers are printed beside a refusal that none of them caused.
- Structure: An organization has one brand: values for colour, typeface and shape, kept as data that every page reads. A brand changes how a page looks, never what it does or what a mark means; the meaning of every mark is declared once, and the words sent between systems are kept apart from the words a page displays. What a page shows is a claim like any other. A colour is earned by data, activity is shown only while something is happening, a summary that cannot be true of every item it covers is dropped, a page showing several true measures says which one decided the outcome, and a page says which records it drew on. The test for any display is what it can show from the records without inventing a fact.
- Arrives at: brand (existing; from Org Brain; borrowed from marketing and design)
- Ideas: b07-001, b07-005, b07-017, b07-018, b07-028, b07-029, b07-037, b07-043, b07-046, b07-051
- Gaps: none
- Sources: org-brain/GLOSSARY.md:248; karant/docs/spec/FACTORY.md:732; karant/docs/record/ui-shell-scout-2026-0903.md:104; org-brain/docs/letters/w1-1-ui-vocabulary.md:41
- Analogy: "instruments, not alarms" | karant/.claude/skills/work-graph/lens.md:108
- State: part: the brand, and the split between words sent and words displayed, are built in Org Brain UI; the rules for what a page may claim come from Karant and are not yet checked on Org Brain's pages.
- Links: 7.1; 7.6; 1.4 (projection); 1.5 (nothing is concluded from a projection); 1.9 (status); 1.10 (unknown: a blank is never an answer); 6.13 (surface, and the standing view of b06-058)
- Leans on: record (1.1); status (1.9); claim (2.1); fact (2.3); refusal (3.13); organization (7.1); value (10.1)

## Fates

b07-001 placed 7.14
b07-002 merged b07-004
b07-003 out later: how a recurring page opens; a page rule for the interface stage
b07-004 moved 6: the standing view rebuilt whole is carried there (b06-058)
b07-005 placed 7.14
b07-006 placed 7.13
b07-007 merged b07-015
b07-008 placed 7.4
b07-009 placed 7.4
b07-010 placed 7.1
b07-011 placed 7.1
b07-012 placed 7.13
b07-013 placed 7.2
b07-014 merged b07-041
b07-015 placed 7.2
b07-016 placed 7.2
b07-017 placed 7.14
b07-018 placed 7.14
b07-019 out later: a reader's own display setting; interface stage
b07-020 placed 7.12
b07-021 placed 7.2
b07-022 placed 7.5
b07-023 out local: a style data file of one SS Automation domain pack
b07-024 out later: when a screen asks for a choice; interface stage
b07-025 moved 3: a standing preference belongs with the preference entry (gap E7)
b07-026 placed 7.2
b07-027 placed 7.6
b07-028 placed 7.14
b07-029 placed 7.14
b07-030 placed 7.9
b07-031 placed 7.10
b07-032 placed 7.10
b07-033 placed 7.5
b07-034 placed 7.5
b07-035 placed 7.9
b07-036 placed 7.8
b07-037 placed 7.14
b07-038 out later: a rubric for comparing interfaces; interface stage
b07-039 out later: how the progress of a long run is displayed; interface stage
b07-040 out later: staging a person's input while a run works; interface stage
b07-041 placed 7.2
b07-042 placed 7.1
b07-043 placed 7.14
b07-044 placed 7.4
b07-045 moved 2: a claim with no evidence behind it is a hypothesis
b07-046 placed 7.14
b07-047 merged b07-046
b07-048 placed 7.5
b07-049 merged b07-028
b07-050 placed 7.9
b07-051 placed 7.14
b07-052 out duplicate-of-book: Book 1 and the Unknown entry say a blank is never an answer

## Received

b04-065 placed 7.2
b04-066 placed 7.9
b04-092 placed 7.7
b04-210 placed 7.2
b04-221 placed 7.9
b04-236 placed 7.7
b11-130 placed 7.5

## Entries

organization | new | 7.1 | A company or body set up once on the platform, with its own members, roles, projects, knowledge, approval rules and brand, separate from every other.
capability | new | 7.2 | Something an organization must be able to do, stated as what and never as how; a tool or an interface is one replaceable way of doing or reaching it.
project | new | 7.3 | One bounded piece of work for one customer inside one organization, created by one act and kept as the same one whatever its name.
project team | existing | 7.3 | The people assigned to a project at setup, each with a job role and the steps they approve.
terms of reference | new | 7.4 | The one document that says what a project promises: objectives, scope in and out, deliverables and acceptance criteria; frozen on approval and never edited.
requirement | new | 7.5 | One numbered statement, drawn from the frozen terms, of what the product must do or be, written so that a named check can fail it.
user journey | existing | 7.6 | The path one kind of person takes through the product to get one thing done; a design's specification lists them.
sitemap | existing | 7.6 | A map of the pages a person moves through and how they get from one to the next; one for each user journey and one joining them all.
step | new | 7.7 | One piece of a project's work, defined once: one phase agent, one deliverable, and one gate at which a named person decides.
phase agent | existing | 7.7 | The AI agent that carries out one step of a customer's project and ends its work at an approval card.
deliverable | new | 7.8 | The one document a step leaves for a person to judge at its gate; once approved, that version is the baseline the next step reads.
workflow definition | new | 7.9 | A named, ordered list of steps; a project names exactly one, and the definition owns the order while the project owns its progress.
delivery | new | 7.12 | The accepted build handed over to the customer with its record: what is delivered, how to run it, what is limited or open, and what was not delivered.
workflow finding | new | 7.13 | A record of what one project's run taught about the workflow itself: what went wrong, the step that should have caught it, and what was done.
brand | existing | 7.14 | One organization's values for colour, typeface and shape, which change how pages look and never what they do or what a mark means.

## Disagreements and doubts

- Demoted in the second pass (four words; the entry count went from 19 to 15). Each is now said in plain words in its section.
  - customer: no record or rule treats it apart from two words earlier books already have. The customer is the requester of the project (4.1) and the recipient of its delivery (6.3). Org Brain keeps it only as a text field, "Customer contact", in the terms of reference. The book says "customer" as a plain word; "client" should not be used beside it.
  - phase: since plan #347 a phase is only a heading that steps are listed under (`group` in lib/phases.mjs). No gate, approver, record or check belongs to a phase; all of them belong to a step. So step is the entry. This also settles the older disagreement between the glossary's Phase agent entry and CD-037, which use "phase" for the unit: the unit is the step. The existing name "phase agent" stays, and its entry should say "one step".
  - work product: the outside standard's word (ISO/IEC 29110) for anything a project produces. The only code that knows it is the coverage table of a standard that is still a draft, and a deliverable (7.8) is the kind that matters to a customer. 7.10 says "one named thing a project produces".
  - user acceptance: it is acceptance (4.17) applied to a whole project, at the step named "User acceptance (UAT)". Its three results are verdict values (2.18). No rule treats it apart from any other gate's acceptance, so 7.11 arrives at no word.
- Kept though close to a neighbour, with the reason. Capability: it is a stored kind of goal (4.2 lists capability, deliverable and outcome), and 10.8 (capability rent) is built on it; if the owner wants fewer words still, it can become "a goal of kind capability". Terms of reference: it is a project's contract (4.4), but a guard treats it apart from every other approved document: it alone is never revised, and a change to it means a new project. Delivery: it has the shape of a handback (4.16), but it has its own gate, its own record and the rule about production; the coordinator ruled that the word stays here and Book 6 says "arrival". Project team (existing): it is close to a set of authority records (3.2) and assignments (4.6); I left the existing entry alone.
- Poles: kept as proposed. Every section sits between them: the terms of reference and the requirement are the promise, the deliverable and the delivery are what is handed over, and acceptance is the act that compares the two. The pages of 7.14 are a promise too, which is why the display ideas fit this book at all.
- Opening quote: "that last behaviour" is the refusal, by name, when the document that would answer was never uploaded (the sentence just before it, PHASE-1.md:9-10). The writer must make that clear in the first lines, or use the two sentences together. Two alternatives were found: "a requirement with no box is a wish" (karant/docs/spec/PHASE-1.md:1120), which Book 4 placed at 4.4 as b04-064 and which I used as the analogy of 7.5; and "Finished work is not evidence until someone checks that it shows what the goal needs." (org-brain/GLOSSARY.md:269).
- Who accepts: the task notes say "acceptance by the customer". Org Brain today says acceptance is the Approve of the person named for the step inside the organization (README.md:17, "Acceptance is the owner's Approve"), and that what the client says "informs the owner's decision; it is not acceptance" (evaluate-acceptance/SKILL.md:29). The draft outside standard asks for the customer's own acceptance to be recorded (standards-resolved.md, 29110B-PM4-01). 7.11 states today's rule; the owner should say whether the customer is ever the one who presses Approve.
- Organization and customer are two things and the sources sometimes blur them: an organization is a company on the platform; a customer is whom one project is for. The owner's company runs projects for its customers, and its first client is also an organization of its own (CD-038.md, line 25).
- Where a person decides: two sources disagree. The model in b04-066 (received from Book 4) keeps the places a person must decide as a separate axis from the functions of a workflow, and Karant's factory lets one gate cover several stations (FACTORY.md:242). Org Brain ties exactly one gate to each step (7.7). 7.9 takes "every workflow is a subset and a sequence of the same building blocks" from b04-066 and leaves the separate axis out; the owner may want it said.
- The names of the product: the brief calls the platform Org Brain; CLAUDE.md says "karant.ai is the product"; CD-044 keeps "ISO" for one workflow definition; "software factory" survives in the reference documents and addresses; Karant is the earlier project. 7.9 tells the story but I proposed no entry for a proper name. The owner should rule which name the books use for what, and whether names are entries.
- Baseline is claimed by two books with two meanings: 3.11 (an approved version, frozen) and 8.9 (the earlier reading a later one is compared with). This book uses only 3.11. Org Brain's harness adds a third use, "baseline standard", for the standard the company works to (harness/baseline.mjs); 7.10 avoids it.
- Deliverable has two meanings in Org Brain: what the customer receives under the terms of reference (tor-structure.md, section 4) and the document a person reviews at a step's gate (lib/phases.mjs:8). 7.8 takes the second and gives the first to delivery (7.12). It is also a kind of goal (4.2). Book 6's entry recipient (6.3) uses "deliverable" before this book defines it.
- Collisions with existing Avoid lines: "requirement" is on Obligation's Avoid line and "deliverable (for a piece of evidence)" on Evidence's; check 4 of the entry form forbids an avoided word that is another entry's term. Both lines need a note or a change when these entries are added.
- Plain words that other books use differently. "Interface" has no entry in any book: 7.2 and 7.14 use it as a plain word, with seam (5.6), channel (6.6) and surface (6.13) as the entries behind it. "Brief" is Book 6's word (6.19) for what a helper is given, so 7.6 says "the customer's starting document" for what the UI/UX workflows call a brief. "Residue" is Book 14's word (14.17) for something else; in 7.13 it appears only inside the quoted analogy.
- Karant's product and Org Brain's are not the same product. Karant promised a knowledge layer that cites its source or refuses; Org Brain promises a project carried from terms of reference to delivery. I placed Karant's ideas where Org Brain does the same thing in another form (b07-020 with known limitations, b07-022 and b07-048 with requirements, b07-012 with findings and lessons). The owner may think these are stretched.
- b07-016 (do not build an interface when one exists) disagrees with Org Brain today, which builds its own web interface beside Slack. 7.2 states the rule as "an existing interface is used first".
- Delivery: the delivery skill and the closure skill still say "source and docs only, not deployed" (prepare-delivery/SKILL.md:7, write-closure-report/SKILL.md:14), from CD-003, which CD-005 superseded and CD-022 changed: the release gate's Approve deploys production. 7.12 follows the decisions.
- The frozen source is the terms of reference only in the ISO workflow. The UI/UX workflows freeze a brief, and CD-047 calls both "starting input". If the owner wants one word for what a project is frozen to, starting input is the candidate and terms of reference becomes one kind of it.
- 7.10 describes a way of working whose standard is still a draft "not yet checked against the standard" (standards-resolved.md:9). The section is marked part; the book must not read as a claim of conformance.
- Two sections (7.3 project, 7.11 acceptance of a project) carry no idea from any input. They rest on Org Brain's own decisions, standards and skills, because the readers' ideas came mostly from Karant and SS Automation and this book's subject is Org Brain's own product. 7.7 had none in the first pass and now carries two received from Book 4.
- Received ideas: all seven are placed. b04-092 is thin (four words from a list of practices in an SS Automation template); it is placed at 7.7 because Org Brain's own rules say the same more strongly. b04-210 says for Org Brain what b07-026 and b07-013 say for the earlier projects, and gives 7.2 its built instance.
- Eight ideas of my own input are out, seven of them as later: they are craft for building screens (b07-003, 019, 024, 038, 039, 040) and the set of books has no place for them. They should be kept for the interface stage, where they are worth reading again in full.
- 7.14 carries ten ideas under the existing word brand. If that is too much for one section, the second half (what a page may claim) can stand alone as a connecting section, or go to Book 1 beside 1.5 (nothing is concluded from a projection) or to Book 6 beside 6.13 (surface).
- b07-042 (a person is a member, not an operator) may sit better in Book 3 beside 3.1 (principal). b07-050 is one example line in a sales skill and is thin; it is placed in 7.9 because it says why the order is designed first.
- Gaps: the merged list names no gap for this book. I attached five that touch it: E5 (a person approves requirements and tests that can fail) at 7.5; D8 (three results, partly met) at 7.11; S3 (legal moves between statuses, already declared for two product workflows) at 7.7; S5 and S9 (what a finding records, and whether it follows the ISO cut) at 7.13. Each has its main home elsewhere.
- Glossary words near the product that this book does not define, with where they went: goal (4.2), evidence (2.7), decision (3.7), run (4.7), stop reason (4.14), decided by a person only (3.10), delegate agent (3.6). Six existing glossary words are in no book's Entries list after the first pass: waiting on you, live, Agent Playground, playground run, run findings and subagent. None is a product word in this book's sense, so I did not claim them, but each still needs a book.
- Spelling: the glossary and decisions write both "organisation" and "organization". The entry needs one.

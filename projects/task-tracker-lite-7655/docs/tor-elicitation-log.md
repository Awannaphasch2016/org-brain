# TOR elicitation log: task-tracker-lite-7655

Source: `intake/tor-source.md` (sha256 07f23728766dd63577d238dd018e3d5d1d000c0629f0e33b90311488dd3c5c72). Slack thread 1796038729.527199.

## TEL-001

class: clarification
resolution: answered
field: owner
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T12:08:21.011Z

Question: The TOR names no document owner, only "a designated human reviewer". Who owns this TOR, by role and organisation?
Answer: "Anak owes TOR. Anak is PM in wewebplus organization." Recorded as: Owner is Anak, PM, wewebplus.

## TEL-002

class: clarification
resolution: answered
field: customer contact; 5.3
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T12:08:38.073Z

Question: Who is the customer contact, by role and organisation? Is the designated reviewer in 5.3 the same person as the owner?
Answer: "PM, wewebplus; reviewer is Anak".

## TEL-003

class: conflict
resolution: escalated
field: stakeholders; 2.3; 3.1; 3.3
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T12:09:33.037Z

Question: Who else takes part, which user roles exist, and how many users are there (also OI-004)?
Answer: "just me. TOR was written in wrong."
Conflict: the upload describes several users. It includes "Assign tasks to team members", "distinguish users and enforce appropriate task permissions", and "authorized users". A single user contradicts these. The conflict is escalated to the owner and to the Gate 1 reviewer. It is not recorded as a silent elaboration. See TEL-004.

## TEL-004

class: clarification
resolution: answered
field: conflict handling for TEL-003
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T12:10:09.863Z

Question: How should the TEL-003 conflict be resolved? The options were to re-upload a corrected TOR, keep the TOR multi-user, or draft single-user and escalate to Gate 1.
Answer: "Draft single-user, escalate to Gate 1". The draft lists every deviation from the upload in `docs/tor-analysis.md`. Gate 1 approval or rejection is the decision on them.

## TEL-005

class: clarification
resolution: answered
field: 2.3; 3.1; 3.2; 3.3
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T12:10:26.269Z

Question: Confirm the single-user changes:
(1) Remove "Assign tasks to team members" and add multi-user and assignment to Out of Scope.
(2) User Access becomes "restrict access to the single owner through sign-in".
(3) "authorized users" becomes "the user".
(4) "Support internal team use" becomes "Support personal internal use by one user".
Answer: "Confirm all four changes". The single user must sign in.

## TEL-006

class: clarification
resolution: answered
field: delivery context (OI-008, OI-010)
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T12:11:06.586Z

Question: Where are UAT and the release hosted?
Answer: "Vercel preview + Vercel prod". UAT is on a Vercel preview deployment and the release is on Vercel production.

## TEL-007

class: clarification
resolution: answered
field: delivery context (OI-009, OI-011 UAT)
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T12:11:33.675Z

Question: How does the user sign in on the UAT link?
Answer: "Demo identity behind protection". One seeded demo account (simulated) sits behind Vercel deployment protection.

## TEL-008

class: clarification
resolution: answered
field: delivery context (OI-007, OI-011 production)
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T12:11:47.452Z

Question: Which production sign-in provider is used, and how is the production account created?
Answer: "Email + password, seeded account". Built-in email and password sign-in. The single account is created by a seed/provisioning step at deploy.

## TEL-009

class: clarification
resolution: answered
field: delivery context (OI-002, OI-003)
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T12:12:05.025Z

Question: Who carries out UAT and gives client feedback, and who triggers the production deployment?
Answer: "Me for both". Anak, the gate approver, does both.

## TEL-010

class: clarification
resolution: answered
field: delivery context (OI-001)
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T12:13:42.618Z

Question: Who owns work left open after closure, and where is it tracked?
Answer: "Me, in the closure report only". Anak owns it, and it is listed in docs/closure-report.md.

## TEL-011

class: clarification
resolution: answered
field: project id; TOR scope summary; 1.1
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T12:14:47.481Z

Question: Confirm three items:
(a) Project id "task-tracker-lite-7655". The upload's "Baseline ID: TOR-001" stays.
(b) The single-user scope summary.
(c) Remove "Status: Frozen for Prototype 1 testing" from 1.1.
Answer: "Confirm (a), (b) and the 1.1 change".

## TEL-012

class: clarification
resolution: answered
field: purpose; 2.1; 2.2; 2.3; 3.3; 4.3
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T12:15:59.947Z

Question: Confirm the consequential single-user edits:
- Keep 2.1 as is.
- 2.2: "team tasks" becomes "the user's tasks".
- 3.3: drop "assignment".
- 4.3: drop "assignment".
- 2.3: "team members" becomes "the user".
Answer: "Confirm all".

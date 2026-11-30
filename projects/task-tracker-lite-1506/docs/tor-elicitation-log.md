# TOR elicitation log: task-tracker-lite-1506

Every question was asked through `ask_question` in Slack thread 1796068083.667059.

## TEL-001

class: decision
resolution: answered
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T19:56:09.237Z
fields: open items OI-002, OI-003, OI-005, OI-006, OI-008, OI-009, OI-010, OI-011

Question: Delivery context. Accept all proposed defaults: UAT on a Vercel preview deployment, release on a Vercel production deployment, UAT sign-in with named demo identities behind deployment protection, seeded demo accounts in UAT and SRS-defined provisioning in production, Neon Postgres (separate UAT and production databases), Node 24, gate approver does UAT and gives feedback, gate approver triggers the production deployment? Or change some?

Answer: Accept all defaults (Recommended).

## TEL-002

class: clarification
resolution: answered
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T20:00:05.382Z
fields: owner (1.1), 5.3

Question: Who owns this TOR? The upload names only "a designated human reviewer".

Answer: "Anak. PM."

## TEL-003

class: conflict
resolution: escalated
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T20:06:29.665Z
fields: customer contact (1.1), stakeholders, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 4.3, 5.1

Question: Who is the customer contact (role and organisation only)?

Answer: "Anak is one man operations. just me. todo task for me. and only me."

Conflict: the upload describes a multi-user team tool ("small team", "team members", task assignment, "distinguish users and enforce appropriate task permissions"). The answer makes it a single-user tool. It was not taken as an elaboration. It was escalated to the owner in TEL-004.

## TEL-004

class: decision
resolution: answered
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T20:08:55.075Z
fields: customer contact (1.1), stakeholders, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 4.3, 5.1; open item OI-004

Question (one question listing every passage that changes, with its new wording): 2.1 single-operator background; 2.2 "the operator's own tasks"; 2.3 "the user" instead of team members or authorized users; 3.1 remove "Assign tasks to team members" and use "Support internal use by a single user (the owner)"; 3.2 add an exclusion for multi-user features, assignment, and permissions; 3.3 drop "assignment", User Access becomes "restrict access to the single authorized user"; 4.3 drop "assignment"; 5.1 "internal use by a single user"; 1.1 customer contact is Anak (PM, sole operator) with no other stakeholders; OI-004 becomes one user and one provisioned account. Apply all, or keep the TOR as written?

Answer: Apply all changes (Recommended). The owner, who uploaded the TOR, decided this escalation, and docs/tor.md uses the wording above.

## TEL-005

class: clarification
resolution: answered
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T20:09:44.385Z
fields: project id, project name, purpose, TOR scope summary, 1.1, 5.2, 6

Question: Confirm project id task-tracker-lite-1506, project name Task Tracker Lite, the drafted purpose and scope summary, no delivery date, references "none", removal of "Status: Frozen for Prototype 1 testing" from 1.1, and IS/OS numbering.

Answer: Confirm all (Recommended).

## TEL-006

class: decision
resolution: answered
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T20:12:01.337Z
fields: open item OI-001

Question: When the project closes, who owns work still open, and where is it tracked?

Answer: "Anak, as docs." This is recorded as: Anak owns it, and it is tracked in the project documentation.

## TEL-007

class: decision
resolution: answered
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-11-30T20:12:31.354Z
fields: open item OI-007

Question: How should the only user sign in to production? Options: Sign in with Google (only your account allowed), email magic link, or Vercel deployment protection only.

Answer: Sign in with Google.

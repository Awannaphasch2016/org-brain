# TOR elicitation log: task-tracker-lite-1675

## TEL-001

class: clarification
resolution: answered
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-12-01T07:33:52.960Z

Question: Delivery context defaults — UAT hosting on a Vercel preview deployment; release on a Vercel production deployment; UAT sign-in through named demo identities behind deployment protection; UAT accounts seeded demo accounts, production accounts as the SRS requires; the gate approver carries out UAT, gives client feedback and triggers the production deployment; data in Neon Postgres in Singapore (production and preview branches); runtime Node 24. Accept all, or change some?

Answer: Accept all defaults. Recorded in the open-items register as OI-002, OI-003, OI-005, OI-006, OI-008, OI-009, OI-010, OI-011 (resolved). These are delivery decisions and are not written into the TOR.

## TEL-002

class: clarification
resolution: answered
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-12-01T07:34:25.701Z

Question: Who are the customer contact, the TOR owner, the designated reviewer (section 5.3), and any other stakeholders?

Answer: "it's me for all, no others" — the project requester (the uploader) is customer contact, owner and designated reviewer; no other stakeholders.

## TEL-003

class: clarification
resolution: answered
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-12-01T07:35:04.998Z

Question: Who owns work left open after closure, and where is it tracked?

Answer: The requester, tracked as GitHub issues in the project repository. Recorded as OI-001 (resolved).

## TEL-004

class: clarification
resolution: answered
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-12-01T07:35:39.253Z

Question: Confirm the changes from the uploaded TOR, all other text unchanged: (1) section 1.1 drops "Status: Frozen for Prototype 1 testing", keeps Document ID TOR-001, and adds project id, customer contact and owner; (2) section 5.3 names the project owner as the designated reviewer with no other stakeholders; (3) in-scope items numbered IS-001 to IS-006 and exclusions OS-001 to OS-005, wording unchanged; (4) section 1.2 References moves to section 6 and reads "none".

Answer: Confirm all changes.

## TEL-005

class: clarification
resolution: answered
responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
answeredAt: 2026-12-01T07:37:21.183Z

Question: Add to section 1.1 — Purpose: section 2.2 word for word; TOR scope summary: "An internal, browser-based task tracker where team members create tasks with a title and description, assign them, view them and their status, and update status, with data kept between sessions; no external access, payments, third-party integrations, advanced analytics or mobile-native apps."; Stakeholders: "None besides the project requester."

Answer: Use these.

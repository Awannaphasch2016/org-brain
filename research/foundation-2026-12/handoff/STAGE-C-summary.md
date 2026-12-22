# Stage C summary: schema design (`notes/C-schema.md`, about 7,100 words)

Designer's hand-back:

Boundary: option (ii), in two steps: new work records go into the platform database now (schemas `actor`, `work`); the bus moves in as schema `bus` at slice 5; experiments and reports stay. Key finding: all platform agents share one login per database, so "the doer cannot write the acceptance" needs key-authenticated `SECURITY DEFINER` functions on tables no login can write, wherever the bus lives.

Counts (57 entries): new 15, mapped or kept 23, split 2 (`work_items` into notification and take; messages out of `events`), deferred 17.

Not enforceable by the database:
- Credential custody (a doer's body holding the decider's key or the owner's login): detected by a body-and-key audit check.
- Basis "observed" while the ingest shares the bus login, or an instrument runs inside the doer's body: detected by a non-author's verdict.
- That a body really ran under its recorded loadout: detected by comparing run events with declared reach.
- Any duty to act by a time: only the sweep, which needs a scheduler.

First slice (purely additive): actor registry reusing existing UUIDs, bindings, bodies, `account_keys.holder_id`; units, criterion revisions, takes, hand-backs, acceptances; `unit_serves` linking units to key results (`goal_evidence`); nullable columns on `runs`, `goals`, bus `work_items`. Makes constraints 1, 2 and 3 enforceable.

Top disagreements with the vocabulary:
- X14's reason is stale: CD-055 stopped the purge; the real gap is that bus events have no append-only trigger.
- X3 is followed by mirroring `obligations` into units, not widening it: the due sweep has no kind filter (`lib/platform-store.mjs:1898`).
- O9 collides with R1: phase agents under one identity cannot be independent of each other.
- Execution and acted-for record are one row.

Unverified risk for the owner: which machines hold the owner's database login. If a platform agent's body does, every separation is advisory.
Not read: any database; lib/authority.mjs as a whole; bus handoff functions; most platform migrations beyond DDL lines.

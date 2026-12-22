# Stage B summary: vocabulary consolidation (four builders)

Full outputs: `/home/user/org-brain-decisions/foundation/notes/B1-work.md`, `B2-actors.md`, `B3-signals.md`, `B4-knowledge.md`. Shared instructions: `STAGE-B-brief.md`. Below: each builder's short hand-back as it arrived (their claims, not yet checked by Zoe unless marked).

## B4 Knowledge, evidence, decisions (`notes/B4-knowledge.md`, 27 concepts)

1. "Authoritative" is not a fourth rung. The evidence route is posted → supported → verified (acts: cite, verify). Adoption by declaration can happen from any rung, so a statement has two derived properties: rung and standing.
2. Oracle keeps Karant's meaning (the designated judge of a criterion). The owner's context builder becomes "context selection" under a versioned "context rule", leaving a "context receipt".
3. Enforcement grade becomes four computed words (prose, habitual, checked, enforced) replacing both projects' sets; checked and enforced need a recorded failing run.
4. A lesson is a compiled entry (revisions, sentence-level sources, derived staleness). A glossary entry is not: a definition holds by declaration.
5. "Fact" and "confidence" are retired as stored values; evidence is always produced by an instrument; the Goals page's "verified" is an acceptance.

Open questions for the owner: finding kinds (broad set or Karant's two); may a standard be adopted from an unverified lesson; accept the four grade words; confirm the Oracle ruling and the name "context selection"; who may approve a term; rename the Goals page state.
To check: bus events are purged after 30 days (docs/agent-bus/schema.sql:246), so W5's notes-as-events, and produced goal evidence, would vanish.
Not read: most of CONTEXT.md; code bodies; experiments/PROTOCOL.md; most decision records and lessons; Fortémi and the gist beyond passages; R9, C1, C3 beyond one section each.

CORRECTION (06:5x ICT): the purge is NOT active. Decision CD-055 stopped it; the function remains unused and the comments are stale. Real gap: no append-only trigger on bus events. Earlier line, kept for the record: the 30-day purge is real ("Retention: events are kept 30 days (called by every ingest run)", docs/agent-bus/schema.sql:246). Nothing that must last may be stored as a bus event.

## B3 Signals, events, operations, loops (`notes/B3-signals.md`, 28 entries for about 45 words)

1. Event means the record only; the happening is an Occurrence, and the bus message is a Notification (platform-made) or a Message (actor-written).
2. "Signal" is retired as a link in the chain; it survives only in "Signal layer" and "Signal rule".
3. Subscription and tripwire are configurations of one stored Signal rule; only an actor who may take the route's action may arm a tripwire, never the performer it bounds.
4. Coordination messages are a separate kind of record, not events; the bus work item is a Notification that today also carries a claim.
5. Operation is the declared meaning and Command is narrowed to an actor's request; an Execution is of an operation, a Run of a unit of work.
Loops: "standing" and "bounded"; a Target refers to a goal's acceptance criterion and never copies it.

Open questions for the owner: which events may the 30-day purge remove, if state is derived from events; may a platform agent arm a tripwire whose route executes an operation; lift "operation" from Org Brain's Avoid list; is Karant's Ask a Request or an obligation; who is "promised" a standing loop's invariant.
Not read: most of CONTEXT.md outside cited entries; SS loop taxonomy, DSLP files; agent-kernel-mcp; agentctl.mjs and most bus function bodies; most of lib/commands/.

## B2 Actors, roles, authority (`notes/B2-actors.md`, 31 entries)

1. Identity is an id, kind, name and bindings only; role, body, loadout and key are separate records, so "Identity is the agent's name and role" must go.
2. A commitment is owed by an identity through an assignment; Karant's "this BODY plays this ROLE" becomes identity-plays-role, with the body recorded on each act.
3. Role means position only; the other meanings become clearance, part, unit definition, database login and server set.
4. Three of reader W6's words are replaced by the owner's own: capability by Admission, tool set by Reach, session by Body; loadout, part and stance stay.
5. A platform agent's command is recorded as `own_right` (lib/commands/index.mjs:171) and account keys have no scope; the acted-for basis becomes own right, by hand or under licence, and a key is capped by a licence.
Reporting line: ruled out. Seat, station, lane, stream: one block.

Open questions for the owner: "licence" or "grant" as the one noun; "Admission" or qualified "capability"; should platform agents be recorded members of the internal organisation; is the accountable person the act's sponsor or the person on the charter; do phase agents need lasting identities or is a fingerprint enough; keep "seat" for a platform agent paired with a person.
Not read: most of CONTEXT.md outside cited entries; SS Automation skill bodies; agentctl.mjs, authorize.mjs, control-records.mjs, delegation-controls.mjs.

## B1 Work and goals (`notes/B1-work.md`, 21 entries absorbing about 40 words)

1. The one node is the Unit of work (Karant's acceptance-span definition). Org Brain's obligation is a species of it, not the genus: its constraint (claimant ≠ performer) is the wrong one for general work, where R1 needs performer ≠ accepter. W9's table mechanics are kept.
2. Stored lifecycle is open, met, dropped only. "Done" is a performer's claim; blocked, parked, expired, ready and taken are derived.
3. Take replaces "claim" for taking work; "claim" stays for statements. The bus work item becomes a take; a run executes under it.
4. Goal (achieved, dated) and Invariant (maintained) are two concepts. Work attaches to a Key result by one stored link. Achievement is the holder's declaration, refused until every committed key result is verified.
5. No stored priority. The Queue is a per-actor projection of the frontier; the only stored personal input is a Push. Discovered work is a Gap (ungated), admitted by Intake under a sponsor.

Open questions for the owner: may a goal be held by a role; may a performer add a blocks edge without a person's confirm; is the seven-move catalogue right for platform agents; are goal dates plus pushes enough or is a stored per-person ordering wanted; may a platform agent hold a standing licence to admit small work; what is the measure for estimates.
Not read: reader notes R5, R6, R7; most of CONTEXT.md outside the named ranges; agentctl.mjs, lib/commands/, experiments schema; SS Automation beyond the kernel schema and glossary spans.

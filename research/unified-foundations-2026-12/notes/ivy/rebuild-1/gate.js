// Finite model of one approval gate with one blocking obligation.
// Decision numbers (D1..) refer to DECISIONS.md.
'use strict';

// D2: two abstract parties. A holds authority over the gate's decisions and
// over waiving; B holds no authority. Either may be claimant or discharger.
const PARTIES = ['A', 'B'];
const DECIDE_AUTH = { A: true, B: false };   // authority to approve/reject/revise
const WAIVE_AUTH = { A: true, B: false };    // D9: waiving is a ruling, needs authority
const DECISIONS = ['approve', 'reject', 'revise'];

const MAX_REVISIONS = 2; // D12: bound on confirmed revisions (work/gate rounds)
const MAX_REFUSALS = 2;  // D12: refusal record count saturates here

const initial = {
  phase: 'work',      // work | gate | closed | stopped                 (D1)
  pending: null,      // null | approve | reject | revise: allowed, effect not yet resolved (D4)
  ob: 'none',         // none | open | expired | discharged | waived     (D7, D8)
  claimant: null,     // null | A | B
  lapsed: false,      // record: the due point passed while the obligation was open (D8)
  revisions: 0,       // confirmed revisions so far
  refusals: 0,        // refusal records (saturating)                    (D3, D12)
};

// Counterfactual switches, off by default, used only to show what D8/D10 buy:
//   GATE_VARIANT=no_recheck      approval confirm does not re-check the obligation (D10 reversed)
//   GATE_VARIANT=expired_frees   an expired obligation no longer blocks (D8 reversed)
const VARIANT = process.env.GATE_VARIANT || '';
const blocks = (s) => s.ob === 'open' || (s.ob === 'expired' && VARIANT !== 'expired_frees'); // D8
const terminal = (s) => s.phase === 'closed' || s.phase === 'stopped';
const put = (s, patch) => Object.assign({}, s, patch);
const refuse = (s) => put(s, { refusals: Math.min(s.refusals + 1, MAX_REFUSALS) });

function successors(s) {
  const out = [];
  if (terminal(s)) return out; // D11: closed and stopped are final

  // Work on the step, then come to the gate.
  if (s.phase === 'work') out.push({ rule: 'arrive_at_gate', state: put(s, { phase: 'gate' }) });

  // Decision attempts: only at the gate, and only while no effect is in flight (D5).
  if (s.phase === 'gate' && s.pending === null) {
    for (const p of PARTIES) {
      for (const d of DECISIONS) {
        if (d === 'revise' && s.revisions >= MAX_REVISIONS) continue; // D12 bound
        if (!DECIDE_AUTH[p]) {
          out.push({ rule: `attempt_${d}_${p}_refused_no_authority`, state: refuse(s) });
        } else if (d === 'approve' && blocks(s)) {
          // D6: the obligation guard refuses like the authority guard does.
          out.push({ rule: `attempt_${d}_${p}_refused_blocked`, state: refuse(s) });
        } else {
          out.push({ rule: `allow_${d}_${p}`, state: put(s, { pending: d }) });
        }
      }
    }
  }

  // Effect resolution (D4, D10).
  if (s.pending !== null) {
    const d = s.pending;
    // D10: an approval is confirmed only if nothing blocks at confirmation time.
    if (!(d === 'approve' && blocks(s) && VARIANT !== 'no_recheck')) {
      let next;
      if (d === 'approve') next = put(s, { pending: null, phase: 'closed' });
      else if (d === 'reject') next = put(s, { pending: null, phase: 'stopped' });
      else next = put(s, { pending: null, phase: 'work', revisions: s.revisions + 1 });
      out.push({ rule: `confirm_${d}`, state: next });
    }
    out.push({ rule: `fail_${d}`, state: put(s, { pending: null }) }); // stays at gate
  }

  // The one obligation (D7). Raise: any party, once, any non-final time.
  if (s.ob === 'none') {
    for (const p of PARTIES) out.push({ rule: `raise_${p}`, state: put(s, { ob: 'open', claimant: p }) });
  }
  if (s.ob === 'open' || s.ob === 'expired') {
    for (const p of PARTIES) {
      if (p === s.claimant) continue; // requirement: a party other than the claimant
      out.push({ rule: `discharge_${p}`, state: put(s, { ob: 'discharged' }) }); // D9: no authority needed
      if (WAIVE_AUTH[p]) out.push({ rule: `waive_${p}`, state: put(s, { ob: 'waived' }) });
      else out.push({ rule: `waive_${p}_refused_no_authority`, state: refuse(s) });
    }
  }
  // D8: the due point is relative to raising; it can pass once, while open.
  if (s.ob === 'open') out.push({ rule: 'due_point_passes', state: put(s, { ob: 'expired', lapsed: true }) });

  return out;
}

module.exports = { initial, successors, blocks, terminal, PARTIES, MAX_REVISIONS, MAX_REFUSALS };

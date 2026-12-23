'use strict';
// Finite model of one project at one gate, with one blocking obligation.
// Built from the primitives: state/transition with guards, acts by parties
// guarded by authority, procedures (effects) whose result is observed later,
// obligations with a due point, and append-only records.
//
// Variants (for the "what if chosen otherwise" column of DECISIONS.md), via
// process.env.GATE_VARIANT:
//   default            - D7/D8 as chosen
//   guard-at-decision  - block checked only when approve is decided, not when it takes effect
//   expired-unblocks   - an expired obligation no longer blocks the gate

const VARIANT = process.env.GATE_VARIANT || 'default';

// Parties (D2). A: has authority over the gate's decisions and over waiving.
// B: no authority. Both may raise; either may discharge if not the claimant.
const PARTIES = ['A', 'B'];
const AUTHORITY = {
  A: new Set(['approve', 'reject', 'revise', 'waive']),
  B: new Set(),
};
const may = (party, act) => AUTHORITY[party].has(act);

const DECISIONS = ['approve', 'reject', 'revise'];
const REFUSAL_CAP = 2; // D10: saturating count of refusal records

// Obligation status is derived from its append-only record list (D9):
// the last record supersedes the earlier ones.
function oblStatus(s) {
  if (s.obl.length === 0) return 'none';
  const last = s.obl[s.obl.length - 1][0];
  return { raise: 'open', expire: 'expired', discharge: 'discharged', waive: 'waived' }[last];
}
function claimant(s) {
  return s.obl.length ? s.obl[0][1] : null;
}
function blocks(s) {
  const st = oblStatus(s);
  if (VARIANT === 'expired-unblocks') return st === 'open';
  return st === 'open' || st === 'expired'; // D7
}
const terminal = (s) => s.phase === 'closed' || s.phase === 'stopped';

// phase: work | gate | effect | closed | stopped
// pending: the decision whose effect is being carried out (phase = effect)
const initial = { phase: 'work', pending: null, obl: [], refusals: 0 };

function next(s, patch) {
  return Object.assign({ phase: s.phase, pending: s.pending, obl: s.obl, refusals: s.refusals }, patch);
}

function successors(s) {
  const out = [];
  if (terminal(s)) return out; // D12: closed and stopped are absorbing

  // --- the step's work ---
  if (s.phase === 'work') out.push({ rule: 'submit', state: next(s, { phase: 'gate' }) });

  // --- decisions at the gate (acts guarded by authority) ---
  if (s.phase === 'gate') {
    for (const p of PARTIES) {
      for (const d of DECISIONS) {
        if (may(p, d)) {
          // D8: in the default model an approve may be decided while blocked;
          // the block guards the gate opening (confirm), not the decision.
          if (VARIANT === 'guard-at-decision' && d === 'approve' && blocks(s)) continue;
          out.push({ rule: `decide_${d}_by_${p}`, state: next(s, { phase: 'effect', pending: d }) });
        } else {
          // Misfire: refused, refusal recorded, nothing else changes (D3).
          out.push({
            rule: `refuse_${d}_by_${p}`,
            state: next(s, { refusals: Math.min(REFUSAL_CAP, s.refusals + 1) }),
          });
        }
      }
    }
  }

  // --- carrying out the effect: a procedure, its result observed (D5) ---
  if (s.phase === 'effect') {
    const d = s.pending;
    const openOk = d !== 'approve' || VARIANT === 'guard-at-decision' || !blocks(s);
    if (openOk) {
      const to = { approve: 'closed', reject: 'stopped', revise: 'work' }[d];
      out.push({ rule: `confirm_${d}`, state: next(s, { phase: to, pending: null }) });
    }
    out.push({ rule: `fail_${d}`, state: next(s, { phase: 'gate', pending: null }) });
  }

  // --- the obligation (D6, D7, D11) ---
  const st = oblStatus(s);
  if (st === 'none') {
    for (const p of PARTIES) out.push({ rule: `raise_by_${p}`, state: next(s, { obl: [['raise', p]] }) });
  }
  if (st === 'open') {
    // Due point passing: an environment event, not an act (D11).
    out.push({ rule: 'due_point_passes', state: next(s, { obl: s.obl.concat([['expire']]) }) });
  }
  if (st === 'open' || st === 'expired') {
    for (const p of PARTIES) {
      if (p === claimant(s)) continue;
      out.push({ rule: `discharge_by_${p}`, state: next(s, { obl: s.obl.concat([['discharge', p]]) }) });
      if (may(p, 'waive')) {
        out.push({ rule: `waive_by_${p}`, state: next(s, { obl: s.obl.concat([['waive', p]]) }) });
      }
    }
  }
  return out;
}

module.exports = { initial, successors, oblStatus, blocks, terminal, VARIANT };

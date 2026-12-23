'use strict';
const { initial, successors, terminal } = require('./gate.js');

const key = (s) => JSON.stringify(s);
const states = new Map(); // key -> { state, parent, rule, edges }
const order = [];
states.set(key(initial), { state: initial, parent: null, rule: null });
order.push(key(initial));
for (let i = 0; i < order.length; i++) {
  const k = order[i];
  const node = states.get(k);
  node.edges = successors(node.state).map(({ rule, state }) => {
    const nk = key(state);
    if (!states.has(nk)) { states.set(nk, { state, parent: k, rule }); order.push(nk); }
    return { rule, to: nk };
  });
}
const pathTo = (k) => { const p = []; while (states.get(k).parent !== null) { p.unshift(states.get(k).rule); k = states.get(k).parent; } return p; };
const firstViolation = (bad) => order.find((k) => bad(states.get(k).state));
const fmt = (p) => (p.length ? p.join(' -> ') : '(initial state)');

console.log(`Variant: ${process.env.GATE_VARIANT || '(base model)'}`);
console.log(`Reachable states: ${order.length}`);
console.log(`Transitions: ${order.reduce((n, k) => n + states.get(k).edges.length, 0)}`);

function report(name, bad) {
  const v = firstViolation(bad);
  if (v === undefined) console.log(`${name}: HOLDS`);
  else console.log(`${name}: FAILS, shortest path: ${fmt(pathTo(v))}\n   state: ${v}`);
}
report('P1  (never closed while obligation open)', (s) => s.phase === 'closed' && s.ob === 'open');
report('P1  variant (open read as open-or-expired)', (s) => s.phase === 'closed' && (s.ob === 'open' || s.ob === 'expired'));
report('P1s (closed => never raised | discharged | waived)', (s) => s.phase === 'closed' && !['none', 'discharged', 'waived'].includes(s.ob));
report('extra: closed with a lapsed record (discharged/waived late)', (s) => s.phase === 'closed' && s.lapsed);

// P2 part 1: deadlock = no successors, not closed/stopped.
const dead = order.find((k) => states.get(k).edges.length === 0 && !terminal(states.get(k).state));
console.log(`P2 deadlock: ${dead === undefined ? 'none' : 'FOUND, path: ' + fmt(pathTo(dead)) + '\n   state: ' + dead}`);

// P2 part 2: reachable cycle avoiding closed/stopped. For each state in BFS order,
// look for the shortest return to it through non-final states; report the first found
// (shortest prefix), and separately the shortest cycle that is not a self-loop.
function shortestCycleFrom(start, allowSelf) {
  const prev = new Map(); const q = [];
  for (const e of states.get(start).edges) {
    if (terminal(states.get(e.to).state)) continue;
    if (e.to === start) { if (allowSelf) return [e.rule]; continue; }
    if (!prev.has(e.to)) { prev.set(e.to, { from: null, rule: e.rule }); q.push(e.to); }
  }
  for (let i = 0; i < q.length; i++) {
    const k = q[i];
    for (const e of states.get(k).edges) {
      if (terminal(states.get(e.to).state)) continue;
      if (e.to === start) { const c = [e.rule]; let x = k; while (x !== null) { c.unshift(prev.get(x).rule); x = prev.get(x).from; } return c; }
      if (!prev.has(e.to)) { prev.set(e.to, { from: k, rule: e.rule }); q.push(e.to); }
    }
  }
  return null;
}
for (const allowSelf of [true, false]) {
  let found = null;
  for (const k of order) {
    if (terminal(states.get(k).state)) continue;
    const c = shortestCycleFrom(k, allowSelf);
    if (c) { found = { prefix: pathTo(k), cycle: c }; break; }
  }
  const label = allowSelf ? 'P2 non-termination (any cycle)' : 'P2 non-termination (cycle of length >= 2)';
  console.log(found ? `${label}: FOUND\n   prefix: ${fmt(found.prefix)}\n   cycle:  ${found.cycle.join(' -> ')} -> (back)` : `${label}: none`);
}
// Necessary condition for any fairness assumption to rescue P2: from every reachable
// state some closed or stopped state is still reachable (AG EF final).
const rev = new Map(order.map((k) => [k, []]));
for (const k of order) for (const e of states.get(k).edges) rev.get(e.to).push(k);
const canEnd = new Set(order.filter((k) => terminal(states.get(k).state)));
const work = [...canEnd];
while (work.length) { const k = work.pop(); for (const p of rev.get(k)) if (!canEnd.has(p)) { canEnd.add(p); work.push(p); } }
const trapped = order.find((k) => !canEnd.has(k));
console.log(`P2 helper, AG EF (closed|stopped): ${trapped === undefined ? 'HOLDS (every reachable state can still end)' : 'FAILS at ' + fmt(pathTo(trapped))}`);
const canClose = new Set(order.filter((k) => states.get(k).state.phase === 'closed'));
const w2 = [...canClose];
while (w2.length) { const k = w2.pop(); for (const p of rev.get(k)) if (!canClose.has(p)) { canClose.add(p); w2.push(p); } }
const noClose = order.filter((k) => !canClose.has(k) && !terminal(states.get(k).state));
console.log(`   non-final states from which closed is no longer reachable: ${noClose.length}${noClose.length ? ', e.g. ' + fmt(pathTo(noClose[0])) : ''}`);
const nonFinal = order.filter((k) => !terminal(states.get(k).state)).length;
console.log(`P2: FAILS if any deadlock or cycle above was found (non-final reachable states: ${nonFinal})`);

// QUESTION: raise after an approval is allowed and before its effect is confirmed.
let q = null;
for (const k of order) {
  const s = states.get(k).state;
  if (s.pending !== 'approve') continue;
  const e = states.get(k).edges.find((e) => e.rule.startsWith('raise_'));
  if (e) { q = { path: [...pathTo(k), e.rule], to: e.to }; break; }
}
console.log(`QUESTION (raise between allow_approve and confirm_approve): ${q ? 'YES, path: ' + fmt(q.path) : 'NO'}`);
if (q) {
  const after = states.get(q.to).edges.map((e) => e.rule);
  console.log(`   successors after that raise: ${after.join(', ')}`);
}

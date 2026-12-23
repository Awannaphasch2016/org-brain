'use strict';
// Breadth-first explicit-state check of gate.js.
const { initial, successors, oblStatus, terminal, VARIANT } = require('./gate.js');

const key = (s) => JSON.stringify(s);
const seen = new Map(); // key -> { state, parent, rule }
const order = [];
seen.set(key(initial), { state: initial, parent: null, rule: null });
const queue = [initial];
const edges = new Map();
while (queue.length) {
  const s = queue.shift();
  const k = key(s);
  order.push(k);
  const succ = successors(s);
  edges.set(k, succ.map((x) => ({ rule: x.rule, k: key(x.state) })));
  for (const { rule, state } of succ) {
    const k2 = key(state);
    if (!seen.has(k2)) {
      seen.set(k2, { state, parent: k, rule });
      queue.push(state);
    }
  }
}

function pathTo(k) {
  const rules = [];
  while (seen.get(k).parent !== null) {
    rules.unshift(seen.get(k).rule);
    k = seen.get(k).parent;
  }
  return rules;
}
// BFS order => first violating state found is at minimal depth.
function firstViolation(bad) {
  for (const k of order) if (bad(seen.get(k).state)) return k;
  return null;
}
function report(name, bad) {
  const k = firstViolation(bad);
  if (!k) console.log(`${name}: HOLDS`);
  else console.log(`${name}: FAILS  shortest path: ${pathTo(k).join(' -> ')}\n    state: ${k}`);
}

console.log(`variant: ${VARIANT}`);
console.log(`reachable states: ${order.length}`);

// P1: never (closed and obligation open)
report('P1 ', (s) => s.phase === 'closed' && oblStatus(s) === 'open');
// P1s: never (closed and not (never raised or discharged or waived))
report('P1s', (s) => s.phase === 'closed' && !['none', 'discharged', 'waived'].includes(oblStatus(s)));

// P2: every behaviour ends closed or stopped.
const done = (s) => terminal(s);
const deadlock = firstViolation((s) => !done(s) && successors(s).length === 0);
if (deadlock) console.log(`P2 deadlock: YES  shortest path: ${pathTo(deadlock).join(' -> ')}`);
else console.log('P2 deadlock (non-terminal state with no successor): none');

// Shortest lasso avoiding closed/stopped: prefix (BFS path) + shortest cycle back.
function shortestCycle(start) {
  const prev = new Map([[start, null]]);
  const q = [start];
  while (q.length) {
    const k = q.shift();
    for (const e of edges.get(k)) {
      if (done(seen.get(e.k).state)) continue;
      if (e.k === start) {
        const rules = [e.rule];
        let c = k;
        while (c !== start) { rules.unshift(prev.get(c).rule); c = prev.get(c).from; }
        return rules;
      }
      if (!prev.has(e.k)) { prev.set(e.k, { from: k, rule: e.rule }); q.push(e.k); }
    }
  }
  return null;
}
let best = null;
for (const k of order) {
  if (done(seen.get(k).state)) continue;
  const cyc = shortestCycle(k);
  if (!cyc) continue;
  const pre = pathTo(k);
  if (!best || pre.length + cyc.length < best.pre.length + best.cyc.length) best = { pre, cyc };
}
if (best) {
  console.log('P2 cycle avoiding closed/stopped: YES');
  console.log(`    prefix: ${best.pre.join(' -> ') || '(initial)'}`);
  console.log(`    cycle : ${best.cyc.join(' -> ')}`);
} else console.log('P2 cycle avoiding closed/stopped: none');
// A second, more telling cycle: one with no refusal self-loop, through a decision by A.
function cycleThrough(prefixRule) {
  for (const k of order) {
    const s = seen.get(k).state;
    if (done(s)) continue;
    const cyc = shortestCycle(k);
    if (cyc && cyc[0].startsWith(prefixRule)) return { pre: pathTo(k), cyc };
  }
  return null;
}
for (const r of ['decide_revise', 'decide_approve']) {
  const c = cycleThrough(r);
  if (c) console.log(`    example via ${r}: prefix [${c.pre.join(' -> ') || '(initial)'}] cycle [${c.cyc.join(' -> ')}]`);
}
console.log(`P2: ${deadlock || best ? 'FAILS' : 'HOLDS'}`);

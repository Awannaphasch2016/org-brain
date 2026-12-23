'use strict';
// Question asked after the model was written: can the obligation be raised after an
// approval is decided and before its effect is confirmed? BFS for the shortest path
// whose last rule is a raise taken in a state with phase=effect, pending=approve.
const { initial, successors } = require('./gate.js');
const key = (s) => JSON.stringify(s);
const seen = new Map([[key(initial), null]]);
const q = [{ s: initial, path: [] }];
let hit = null;
while (q.length && !hit) {
  const { s, path } = q.shift();
  for (const { rule, state } of successors(s)) {
    const p = path.concat(rule);
    if (rule.startsWith('raise_') && s.phase === 'effect' && s.pending === 'approve') { hit = { state, path: p }; break; }
    const k = key(state);
    if (!seen.has(k)) { seen.set(k, null); q.push({ s: state, path: p }); }
  }
}
if (!hit) { console.log('answer: NO'); process.exit(0); }
console.log('answer: YES');
console.log(`shortest path: ${hit.path.join(' -> ')}`);
console.log(`state after raise: ${key(hit.state)}`);
console.log('successors:');
for (const { rule, state } of successors(hit.state)) console.log(`  ${rule.padEnd(18)} -> ${key(state)}`);

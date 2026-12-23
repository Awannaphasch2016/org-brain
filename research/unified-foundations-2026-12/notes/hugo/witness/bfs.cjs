// Hugo's own search over a rebuilt gate: node bfs.js <path to gate.js>
const path = require('path');
const g = require(path.resolve(process.argv[2]));
const key = (s) => JSON.stringify(s);
const seen = new Map([[key(g.initial), { prev: null, rule: null, s: g.initial }]]);
const queue = [g.initial];
while (queue.length) {
  const s = queue.shift();
  for (const { rule, state } of g.successors(s)) {
    const k = key(state);
    if (!seen.has(k)) { seen.set(k, { prev: key(s), rule, s: state }); queue.push(state); }
  }
}
const pathTo = (k) => { const out = []; for (let e = seen.get(k); e.prev; e = seen.get(e.prev)) out.unshift(e.rule); return out; };
const closed = (s) => s.phase === 'closed';
const st = (s) => (g.oblStatus ? g.oblStatus(s) : s.ob);
const first = (pred) => { for (const [k, e] of seen) if (pred(e.s)) return pathTo(k); return null; };
console.log('variant', process.env.GATE_VARIANT || '(default)', 'states', seen.size);
console.log('P1  closed with obligation open:      ', JSON.stringify(first((s) => closed(s) && st(s) === 'open')) );
console.log('P1s closed with obligation expired:   ', JSON.stringify(first((s) => closed(s) && st(s) === 'expired')) );
console.log('P1s closed, open or expired (any):    ', JSON.stringify(first((s) => closed(s) && ['open','expired'].includes(st(s)))) );
// the question: an obligation raised while an approval's effect is pending
let q = null;
for (const [k, e] of seen) { if (e.s.pending === 'approve' && st(e.s) === 'none') for (const n of g.successors(e.s)) if (/^raise/.test(n.rule)) { q = pathTo(k).concat(n.rule); break; } if (q) break; }
console.log('Q   raise while approval pending:     ', JSON.stringify(q));

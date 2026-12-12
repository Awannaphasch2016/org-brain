#!/usr/bin/env node
// Builds the two activity charts of section 6 from GitHub data:
//   activity.json  phase timeline: when an agent worked on each phase, and why it stopped
//   topics.json    event-topic swimlanes: per GitHub label, the user side and the developer side,
//                  and every time both sides stopped, valid or not
//
// Usage:
//   node tools/activity.mjs collect <config.json> <workdir>      fetch issues, PRs, comments and labels with gh
//   node tools/activity.mjs gaps    <config.json> <workdir>      list phase stops that still need a cause
//   node tools/activity.mjs build   <config.json> <workdir> <causes.json>
//                                                                 write <workdir>/activity.json and topics.json
// The config names the repositories, agents, phases and topics (see the cto-report skill).
// causes.json holds this cycle's stop causes and fixes, each with evidence; nothing is guessed.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [, , cmd, cfgPath, work, causesPath] = process.argv;
if (!cmd || !cfgPath || !work) {
  console.error('Usage: node tools/activity.mjs collect|gaps|build <config.json> <workdir> [causes.json]');
  process.exit(2);
}
const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
const H = 36e5;
const ms = (s) => Date.parse(s);
const iso = (t) => new Date(t).toISOString().slice(0, 16) + 'Z';
const read = (f) => JSON.parse(readFileSync(join(work, f), 'utf8'));
const write = (f, d) => writeFileSync(join(work, f), JSON.stringify(d));
const gh = (path) => JSON.parse(execFileSync('gh', ['api', path], { encoding: 'utf8', maxBuffer: 1 << 28 }));
const pages = (path) => {
  const out = [];
  for (let p = 1; ; p++) {
    const sep = path.includes('?') ? '&' : '?';
    const batch = gh(`${path}${sep}per_page=100&page=${p}`);
    out.push(...batch);
    if (batch.length < 100) return out;
  }
};
const expand = (list) => (list || []).flatMap((x) => {
  if (typeof x === 'number') return [x];
  const [a, b] = String(x).split('-').map(Number);
  return Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i);
});
const T0 = ms(cfg.window.start);
const T1 = cfg.window.end ? ms(cfg.window.end) : Date.now();
const MERGE = (cfg.merge_minutes ?? 90) * 60e3;
const MIN_GAP = (cfg.min_gap_minutes ?? 60) * 60e3;

// ---------- collect ----------
if (cmd === 'collect') {
  mkdirSync(join(work, 'comments'), { recursive: true });
  const since = new Date(T0 - 24 * H).toISOString();
  for (const r of cfg.repos) {
    const items = pages(`repos/${r.owner}/${r.name}/issues?state=all&since=${since}`);
    write(`items_${r.key}.json`, items);
    for (const it of items) {
      if (!it.comments) continue;
      write(join('comments', `${r.key}_${it.number}.json`), pages(`repos/${r.owner}/${r.name}/issues/${it.number}/comments?since=${since}`));
    }
    const labels = {};
    for (const t of cfg.topics) for (const l of t.labels) {
      if (t.repo !== 'both' && t.repo !== r.key) continue;
      labels[l] = pages(`repos/${r.owner}/${r.name}/issues?state=all&labels=${encodeURIComponent(l)}`)
        .map((i) => ({ n: i.number, state: i.state, created_at: i.created_at, closed_at: i.closed_at, title: i.title }));
    }
    write(`labels_${r.key}.json`, labels);
    console.log(`${r.key}: ${items.length} items`);
  }
  process.exit(0);
}

// ---------- events ----------
const repoOf = Object.fromEntries(cfg.repos.map((r) => [r.key, r]));
const phaseOf = {};
for (const p of cfg.phases) for (const [rk, list] of Object.entries(p.items)) for (const n of expand(list)) phaseOf[`${rk}#${n}`] = p.id;
function agentOf(body, rk, k) {
  const b = body || '';
  for (const m of cfg.agents.markers) if (b.includes(m.match)) return m.agent;
  const f = b.match(/From:\s*`?@?([\w\- ]+)/);
  if (f) {
    const s = f[1].toLowerCase();
    for (const m of cfg.agents.from_line) if (m.all.every((w) => s.includes(w))) return m.agent;
  }
  for (const m of cfg.agents.leading_text || []) if (new RegExp(m.regex, 'i').test(b.slice(0, 160))) return m.agent[rk] || m.agent;
  for (const m of (cfg.agents.by_phase || {})[phaseOf[k]] || []) if (new RegExp(m.regex, 'i').test(b)) return m.agent;
  return cfg.agents.default_by_repo[rk];
}
function loadAll() {
  const items = {}, labels = {};
  for (const r of cfg.repos) {
    for (const it of read(`items_${r.key}.json`)) items[`${r.key}#${it.number}`] = { ...it, rk: r.key };
    labels[r.key] = read(`labels_${r.key}.json`);
  }
  const ev = [];
  const skip = new Set(cfg.agents.ignore || []);
  for (const it of Object.values(items)) {
    const k = `${it.rk}#${it.number}`;
    const a = agentOf(it.body, it.rk, k);
    ev.push({ t: it.created_at, a, k, kind: 'opened', text: it.title });
    const merged = it.pull_request && it.pull_request.merged_at;
    if (merged) ev.push({ t: merged, a, k, kind: 'merged', text: it.title });
    else if (it.closed_at) ev.push({ t: it.closed_at, a, k, kind: 'closed', text: it.title });
  }
  const dir = join(work, 'comments');
  if (existsSync(dir)) for (const f of readdirSync(dir)) {
    const [rk, num] = f.slice(0, -5).split(/_(?=\d+$)/);
    for (const c of JSON.parse(readFileSync(join(dir, f), 'utf8'))) {
      if (c.user?.type === 'Bot' || (c.body || '').startsWith('[vc]')) continue;
      ev.push({ t: c.created_at, a: agentOf(c.body, rk, `${rk}#${num}`), k: `${rk}#${num}`, kind: 'comment', text: (c.body || '').replace(/\s+/g, ' ').slice(0, 300), url: c.html_url });
    }
  }
  const out = ev.filter((e) => ms(e.t) >= T0 && ms(e.t) <= T1 && !skip.has(e.a)).sort((x, y) => ms(x.t) - ms(y.t));
  return { items, labels, ev: out };
}
function clusters(es) {
  const out = [];
  let cur = null;
  for (const e of es) {
    const x = ms(e.t);
    if (cur && x - cur.e <= MERGE) { cur.e = x; cur.n++; cur.items.add(e.k); cur.agents.add(e.a); }
    else { if (cur) out.push(cur); cur = { s: x, e: x, n: 1, items: new Set([e.k]), agents: new Set([e.a]) }; }
  }
  if (cur) out.push(cur);
  return out.map((c) => ({ s: iso(Math.max(T0, c.s - 10 * 60e3)), e: iso(Math.min(T1, c.e + 10 * 60e3)), n: c.n, items: [...c.items], agents: [...c.agents] }));
}
function holes(segs, from) {
  const iv = segs.map((s) => [ms(s.s), ms(s.e)]).sort((a, b) => a[0] - b[0]);
  const out = [];
  let x = from;
  for (const [a, b] of iv) { if (a > x) out.push([x, a]); x = Math.max(x, b); }
  if (x < T1) out.push([x, T1]);
  return out;
}
const { items, labels, ev } = loadAll();
const url = (k) => { const [rk, n] = k.split('#'); const r = repoOf[rk]; return `https://github.com/${r.owner}/${r.name}/issues/${n}`; };

// ---------- phase timeline ----------
const phaseRows = cfg.phases.map((p) => {
  const es = ev.filter((e) => phaseOf[e.k] === p.id);
  const active = clusters(es);
  return { id: p.id, name: p.name, es, active, gaps: active.length ? holes(active, ms(active[0].s)).filter(([a, b]) => b - a >= MIN_GAP) : [] };
});

if (cmd === 'gaps') {
  // Print every stop that needs a cause, with the last thing said before it, for the reporter to classify.
  for (const r of phaseRows) for (const [a, b] of r.gaps) {
    const last = r.es.filter((e) => ms(e.t) <= a).at(-1);
    console.log(`${r.id}\t${iso(a)}\t${iso(b)}\t${((b - a) / H).toFixed(1)} h\tlast: ${last ? `${last.a} on ${last.k}: ${last.text.slice(0, 140)}` : '-'}`);
  }
  process.exit(0);
}

if (cmd !== 'build' || !causesPath) { console.error('Unknown command, or build needs causes.json'); process.exit(2); }
const causes = JSON.parse(readFileSync(causesPath, 'utf8'));
const PHASE_CAUSES = new Set(['agent', 'busy', 'block', 'notask', 'owner', 'unknown', 'done']);
for (const c of causes.phase_stops || []) {
  if (!PHASE_CAUSES.has(c.cause)) throw new Error(`phase stop cause must be one of ${[...PHASE_CAUSES]}: ${c.cause}`);
  if (!c.note) throw new Error(`phase stop ${c.phase} ${c.start} has no note`);
}
const activity = {
  t0: iso(T0), t1: iso(T1), built_at: iso(Date.now()), events: ev.length,
  rows: phaseRows.map((r) => {
    const segs = r.active.map((s) => ({ s: s.s, e: s.e, cause: 'active', note: `${s.n} actions on GitHub by ${s.agents.join(', ')}.`, link: null }));
    const given = (causes.phase_stops || []).filter((c) => c.phase === r.id).map((c) => ({ s: iso(ms(c.start)), e: iso(ms(c.end || cfg.window.end || Date.now())), cause: c.cause, note: c.note, link: c.link || null }));
    segs.push(...given);
    // Any stop of an hour or more that the reporter did not classify shows as "cause not visible".
    for (const [a, b] of holes(segs, segs.length ? Math.min(...segs.map((s) => ms(s.s))) : T1)) {
      if (b - a >= MIN_GAP) segs.push({ s: iso(a), e: iso(b), cause: 'unknown', note: 'No GitHub activity; the cause is not visible on GitHub.', link: null });
    }
    segs.sort((x, y) => ms(x.s) - ms(y.s));
    return { id: r.id, name: r.name, segs };
  }),
};
const tot = {};
for (const r of activity.rows) for (const s of r.segs) tot[s.cause] = (tot[s.cause] || 0) + (ms(s.e) - ms(s.s)) / H;
const f0 = (x) => (x || 0).toFixed(0);
activity.summary = `${f0(tot.active)} phase-hours with an agent working, ${f0((tot.agent || 0) + (tot.busy || 0) + (tot.block || 0) + (tot.notask || 0))} phase-hours stopped with nothing waiting on you, ${f0(tot.owner)} phase-hours waiting on you.`;
activity.takeaways = causes.phase_takeaways || [];
write('activity.json', activity);

// ---------- event topics ----------
const labelsOf = (k) => new Set((items[k]?.labels || []).map((l) => l.name));
const FAIL = new Set(['wdev', 'wuser', 'block', 'unknown']);
const topics = cfg.topics.map((tp) => {
  const inRepo = (k) => tp.repo === 'both' || k.startsWith(`${tp.repo}#`);
  const es = ev.filter((e) => inRepo(e.k) && tp.labels.some((l) => labelsOf(e.k).has(l)));
  const names = [...new Set([...tp.user, ...tp.dev, ...es.map((e) => e.a)])];
  const rows = names.map((a) => {
    const side = tp.user.includes(a) ? 'user' : tp.dev.includes(a) ? 'dev' : 'other';
    const mine = es.filter((e) => e.a === a);
    return { agent: a, side, n: mine.length, segs: clusters(mine).map((s) => ({ s: s.s, e: s.e, n: s.n, items: s.items.map((k) => k.split('#')[1]) })) };
  }).filter((r) => r.side !== 'other' || r.n >= 2);
  const lab = [];
  for (const r of cfg.repos) if (tp.repo === 'both' || tp.repo === r.key) for (const l of tp.labels) for (const i of labels[r.key][l] || []) lab.push({ ...i, k: `${r.key}#${i.n}` });
  const openAt = (x) => [...new Set(lab.filter((i) => ms(i.created_at) <= x && (!i.closed_at || ms(i.closed_at) > x)).map((i) => i.k))];
  const overrides = (causes.topic_stops || []).filter((o) => o.topics === '*' || o.topics.includes(tp.id));
  const act = rows.flatMap((r) => r.segs);
  const pauses = [];
  for (const [a, b] of holes(act, act.length ? Math.min(...act.map((s) => ms(s.s))) : T0)) {
    const cuts = new Set([a, b]);
    for (const o of overrides) for (const c of [ms(o.start), ms(o.end)]) if (c > a && c < b) cuts.add(c);
    for (const i of lab) for (const c of [i.created_at, i.closed_at]) if (c && ms(c) > a && ms(c) < b) cuts.add(ms(c));
    const cs = [...cuts].sort((x, y) => x - y);
    for (let j = 0; j + 1 < cs.length; j++) {
      const p = cs[j], q = cs[j + 1], mid = (p + q) / 2;
      const open = openAt(mid);
      const ov = overrides.find((o) => ms(o.start) <= mid && mid < ms(o.end));
      const last = es.filter((e) => ms(e.t) <= p).at(-1);
      let cause, note, fix = null;
      if (!open.length) { cause = 'done'; note = 'No open item carries this label: the work is finished.'; }
      else if (ov) { cause = ov.cause; note = ov.note; fix = ov.fix ?? null; }
      else if (last && tp.user.includes(last.a)) { cause = 'wdev'; note = `Last word was from the user side (${last.a}, ${last.t.slice(8, 10)} Dec ${last.t.slice(11, 16)}: “${last.text.slice(0, 90)}”). The ball is with the developer side.`; }
      else if (last && tp.dev.includes(last.a)) { cause = 'wuser'; note = `Last word was from the developer side (${last.a}, ${last.t.slice(8, 10)} Dec ${last.t.slice(11, 16)}: “${last.text.slice(0, 90)}”). The ball is with the user side.`; }
      else { cause = 'unknown'; note = 'No conversation yet under this label.'; }
      if (fix === null) fix = (causes.topic_fix_rules || []).find((r) => r.topic === tp.id && r.cause === cause)?.fix ?? null;
      const prev = pauses.at(-1);
      if (prev && prev.cause === cause && prev.note === note && prev.e === iso(p)) prev.e = iso(q);
      else pauses.push({ s: iso(p), e: iso(q), cause, note, open: open.slice(0, 8), link: last ? url(last.k) : null, ...(fix && FAIL.has(cause) ? { fix } : {}) });
    }
  }
  const openNow = openAt(Date.now());
  return {
    id: tp.id, title: tp.labels.join(' · '), repo: tp.repo, labels: tp.labels, desc: tp.desc, rows, events: es.length,
    pauses: pauses.filter((p) => ms(p.e) - ms(p.s) >= 30 * 60e3 || p.cause === 'done'),
    open_now: openNow, status: openNow.length ? 'open' : 'finished',
  };
});
const unl = ev.filter((e) => labelsOf(e.k).size === 0);
topics.push({
  id: 'none', title: 'No label', repo: 'both', labels: [], desc: 'Work on issues and pull requests that carry no label, so no agent is subscribed to them as an event.', events: unl.length, pauses: [],
  rows: [...new Set(unl.map((e) => e.a))].map((a) => { const m = unl.filter((e) => e.a === a); return { agent: a, side: 'none', n: m.length, segs: clusters(m).map((s) => ({ s: s.s, e: s.e, n: s.n, items: s.items.map((k) => k.split('#')[1]) })) }; }),
  open_now: Object.values(items).filter((i) => i.state === 'open' && !(i.labels || []).length).map((i) => `${i.rk}#${i.number}`), status: 'unlabelled',
});
// Rank the fixes by the hours of red stops they would remove.
const hours = {};
for (const t of topics) for (const p of t.pauses) if (p.fix && FAIL.has(p.cause)) hours[p.fix] = (hours[p.fix] || 0) + (ms(p.e) - ms(p.s)) / H;
const fixes = (causes.fixes || []).map((f) => ({ ...f, hours: +(hours[f.id] || 0).toFixed(1) })).filter((f) => f.hours > 0).sort((a, b) => b.hours - a.hours).map((f, i) => ({ ...f, n: i + 1 }));
const num = Object.fromEntries(fixes.map((f) => [f.id, f.n]));
for (const t of topics) for (const p of t.pauses) { if (p.fix && num[p.fix]) p.fix = num[p.fix]; else delete p.fix; }
write('topics.json', { t0: iso(T0), t1: iso(T1), built: iso(Date.now()), topics, fixes });

// Report what is left unexplained, so the reporter can classify it or say it is unknown.
const red = {};
for (const t of topics) for (const p of t.pauses) if (FAIL.has(p.cause) && !p.fix) red[`${t.id}/${p.cause}`] = (red[`${t.id}/${p.cause}`] || 0) + (ms(p.e) - ms(p.s)) / H;
console.log(`activity.json: ${activity.rows.length} phases, ${ev.length} events. topics.json: ${topics.length} groups, ${fixes.length} ranked fixes.`);
for (const [k, v] of Object.entries(red).sort((a, b) => b[1] - a[1])) console.log(`red stop with no fix: ${k} ${v.toFixed(1)} h`);

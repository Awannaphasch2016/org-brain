#!/usr/bin/env node
// Checks a project report against report.schema.json and the rules in README.md.
// Usage: node tools/check-report.mjs <report.json>
// Exit code 0 when the report passes, 1 when it does not. No dependencies.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const schema = JSON.parse(readFileSync(join(here, '..', 'report.schema.json'), 'utf8'));

// ---------- 1. Schema (the subset of JSON Schema the report schema uses) ----------
const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);
const typeOk = (v, t) => (t === 'number' ? typeof v === 'number' : t === 'integer' ? Number.isInteger(v) : typeOf(v) === t);
const resolve = (s) => (s.$ref ? { ...s.$ref.split('/').slice(1).reduce((o, k) => o[k], schema), ...Object.fromEntries(Object.entries(s).filter(([k]) => k !== '$ref')) } : s);

function validate(value, sub, path, errors) {
  const s = resolve(sub);
  if (s.$ref) return validate(value, s, path, errors);
  if (s.const !== undefined && value !== s.const) errors.push(`${path}: must be ${JSON.stringify(s.const)}`);
  if (s.enum && !s.enum.includes(value)) errors.push(`${path}: "${value}" is not one of ${s.enum.join(', ')}`);
  if (s.type) {
    const types = [].concat(s.type);
    if (!types.some((t) => typeOk(value, t))) { errors.push(`${path}: expected ${types.join(' or ')}, got ${typeOf(value)}`); return; }
  }
  if (typeof value === 'number') {
    if (s.minimum !== undefined && value < s.minimum) errors.push(`${path}: below ${s.minimum}`);
    if (s.maximum !== undefined && value > s.maximum) errors.push(`${path}: above ${s.maximum}`);
    if (s.exclusiveMinimum !== undefined && value <= s.exclusiveMinimum) errors.push(`${path}: must be above ${s.exclusiveMinimum}`);
  }
  if (typeof value === 'string') {
    if (s.minLength && value.length < s.minLength) errors.push(`${path}: empty`);
    if (s.format === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(value)) errors.push(`${path}: not a date (YYYY-MM-DD)`);
    if (s.format === 'date-time' && Number.isNaN(Date.parse(value))) errors.push(`${path}: not a date-time`);
  }
  if (Array.isArray(value)) {
    if (s.minItems && value.length < s.minItems) errors.push(`${path}: needs at least ${s.minItems} item(s)`);
    if (s.items) value.forEach((v, i) => validate(v, s.items, `${path}[${i}]`, errors));
  }
  if (typeOf(value) === 'object') {
    for (const k of s.required || []) if (!(k in value)) errors.push(`${path}: missing "${k}"`);
    for (const [k, v] of Object.entries(value)) {
      if (s.properties && s.properties[k]) validate(v, s.properties[k], `${path}.${k}`, errors);
      else if (s.additionalProperties === false) errors.push(`${path}: unknown field "${k}"`);
    }
  }
}

// ---------- 2. Rules from README.md ----------
const round1 = (n) => Math.round(n * 10) / 10;
export function phaseCompletion(p) {
  const total = p.criteria.reduce((a, c) => a + c.weight, 0);
  const met = p.criteria.filter((c) => c.status === 'met').reduce((a, c) => a + c.weight, 0);
  return total ? (met / total) * 100 : 0;
}
export function overallCompletion(phases) {
  const live = phases.filter((p) => p.status !== 'discontinued');
  const w = live.reduce((a, p) => a + p.weight, 0);
  return w ? live.reduce((a, p) => a + p.weight * phaseCompletion(p), 0) / w : 0;
}
export function counts(r) {
  return {
    phases_complete: r.phases.filter((p) => p.status === 'complete').length,
    phases_blocked: r.phases.filter((p) => p.status === 'blocked').length,
    phases_total: r.phases.filter((p) => p.status !== 'discontinued').length,
    open_conflicts: r.relationships.filter((x) => ['conflicting', 'duplicated'].includes(x.type) && x.status !== 'resolved').length,
    open_decisions: r.decisions.filter((d) => d.status === 'open').length,
  };
}

function rules(r, errors, warnings) {
  const ev = new Set(r.evidence.map((e) => e.id));
  const people = new Set(r.participants.map((p) => p.id));
  const phases = new Map(r.phases.map((p) => [p.id, p]));
  const blockers = new Set([...r.bottlenecks.map((b) => b.id), ...r.risks.map((x) => x.id)]);
  const ids = (list, set, path, what) => (list || []).forEach((id) => set.has(id) || errors.push(`${path}: unknown ${what} "${id}"`));
  const dup = (arr, what) => { const s = new Set(); for (const x of arr) { if (s.has(x.id)) errors.push(`duplicate ${what} id "${x.id}"`); s.add(x.id); } };
  dup(r.evidence, 'evidence'); dup(r.participants, 'participant'); dup(r.phases, 'phase'); dup(r.relationships, 'relationship'); dup(r.bottlenecks, 'bottleneck'); dup(r.decisions, 'decision'); dup(r.risks, 'risk');

  // Every evidence reference resolves.
  const walk = (o, path) => {
    if (Array.isArray(o)) return o.forEach((v, i) => walk(v, `${path}[${i}]`));
    if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) {
      if (k === 'evidence' && Array.isArray(v) && path !== '') ids(v, ev, `${path}.evidence`, 'evidence');
      else walk(v, `${path}.${k}`);
    }
  };
  walk({ ...r, evidence: undefined }, '');

  // Change effects only on progress and scope entries.
  r.changes.forEach((c, i) => {
    if (c.progress_effect_pct !== undefined && !['progress', 'scope'].includes(c.kind)) errors.push(`changes[${i}]: progress_effect_pct only belongs on kind progress or scope`);
    if (c.scope_effect_pct !== undefined && c.kind !== 'scope') errors.push(`changes[${i}]: scope_effect_pct only belongs on kind scope`);
    if (c.novelty === 'carried' && c.first_reported && c.first_reported >= r.period.start.slice(0, 10)) errors.push(`changes[${i}]: carried over, but first reported inside this period`);
  });

  // Facts carry evidence; statements say what they are.
  for (const [k, s] of Object.entries(r.summary)) if (s.basis === 'fact' && !s.evidence.length) errors.push(`summary.${k}: a fact with no evidence`);
  r.changes.forEach((c, i) => { if (c.basis === 'fact' && !c.evidence.length) errors.push(`changes[${i}]: a fact with no evidence`); });

  // Phases: references, arithmetic, status consistency.
  for (const p of r.phases) {
    const at = `phase ${p.id}`;
    if (!people.has(p.owner)) errors.push(`${at}: owner "${p.owner}" is not a participant`);
    ids(p.contributors, people, `${at}.contributors`, 'participant');
    ids(p.depends_on, new Set(phases.keys()), `${at}.depends_on`, 'phase');
    ids(p.blockers, blockers, `${at}.blockers`, 'bottleneck or risk');
    const calc = phaseCompletion(p);
    if (Math.abs(calc - p.progress_pct) > 0.5) errors.push(`${at}: progress_pct ${p.progress_pct} but its met criteria give ${round1(calc)}`);
    for (const c of p.criteria) if (c.status === 'met' && !c.evidence.length) errors.push(`${at} criterion ${c.id}: met with no evidence`);
    if (p.status === 'complete' && calc < 100) errors.push(`${at}: complete but only ${round1(calc)}% of criteria met`);
    if (calc === 100 && !['complete', 'discontinued'].includes(p.status)) warnings.push(`${at}: every criterion met but status is ${p.status}`);
    if (p.status === 'blocked' && !p.blockers.length) errors.push(`${at}: blocked with no blocker named`);
    if (['in_progress', 'waiting'].includes(p.status) && p.blockers.some((b) => r.bottlenecks.find((x) => x.id === b && x.status !== 'resolved'))) errors.push(`${at}: status ${p.status} but an open bottleneck stops it; use blocked`);
    if (p.status === 'waiting' && p.depends_on.some((d) => phases.get(d)?.status === 'blocked')) errors.push(`${at}: waiting on a blocked phase; use blocked`);
    if (p.remaining_effort.known === false && !p.remaining_effort.reason) errors.push(`${at}: unknown effort needs a reason`);
    if (p.status === 'complete' && p.remaining_effort.known && p.remaining_effort.high_hours > 0) errors.push(`${at}: complete but effort remains`);
  }
  const calcAll = round1(overallCompletion(r.phases));
  if (Math.abs(calcAll - r.overview.completion_pct) > 0.5) errors.push(`overview.completion_pct ${r.overview.completion_pct} but phases give ${calcAll}`);

  // Dependency cycles.
  const seen = new Map();
  const visit = (id, stack) => {
    if (seen.get(id) === 'done') return; if (seen.get(id) === 'open') { errors.push(`dependency cycle: ${[...stack, id].join(' → ')}`); return; }
    seen.set(id, 'open'); for (const d of phases.get(id)?.depends_on || []) visit(d, [...stack, id]); seen.set(id, 'done');
  };
  for (const id of phases.keys()) visit(id, []);
  ids(r.critical_path, new Set(phases.keys()), 'critical_path', 'phase');

  // Unknown estimates say why; a range is ordered.
  const range = (e, path) => {
    if (!e) return;
    if (e.known === false && !e.reason) errors.push(`${path}: unknown with no reason`);
    if (e.known && e.low_hours !== undefined && e.high_hours < e.low_hours) errors.push(`${path}: high below low`);
    if (e.known && e.earliest && e.latest < e.earliest) errors.push(`${path}: latest before earliest`);
    if (e.known && !e.confidence) errors.push(`${path}: a known estimate needs a confidence`);
  };
  range(r.overview.time_to_completion, 'overview.time_to_completion'); range(r.overview.remaining_effort, 'overview.remaining_effort');
  r.phases.forEach((p) => { range(p.remaining_effort, `phase ${p.id}.remaining_effort`); range(p.time_to_completion, `phase ${p.id}.time_to_completion`); });
  const cpUnknown = r.critical_path.filter((id) => phases.get(id)?.remaining_effort.known === false && phases.get(id)?.status !== 'complete');
  if (cpUnknown.length && r.overview.time_to_completion.known) errors.push(`overview.time_to_completion is known, but critical-path phase(s) ${cpUnknown.join(', ')} have no estimate`);

  // Relationships, people, decisions.
  for (const x of r.relationships) {
    ids(x.participants, people, `relationship ${x.id}.participants`, 'participant');
    ids(x.phases, new Set(phases.keys()), `relationship ${x.id}.phases`, 'phase');
    if (['conflicting', 'duplicated'].includes(x.type) && x.status !== 'resolved' && !x.escalate) errors.push(`relationship ${x.id}: open ${x.type} work must be escalated`);
    if (x.type === 'conflicting' && !x.evidence.length) errors.push(`relationship ${x.id}: a conflict needs evidence`);
  }
  for (const d of r.decisions) {
    if (!d.options.some((o) => o.name === d.recommended)) errors.push(`decision ${d.id}: recommended "${d.recommended}" is not one of its options`);
    ids(d.consult, people, `decision ${d.id}.consult`, 'participant');
  }
  for (const b of r.bottlenecks) ids(b.affects, new Set(phases.keys()), `bottleneck ${b.id}.affects`, 'phase');
  for (const pr of r.priorities) if (pr.kind === 'recommended_change' && !pr.reason) errors.push(`priority "${pr.action}": a recommended change needs a reason`);
  for (const a of r.activity) if (!people.has(a.participant)) errors.push(`activity: unknown participant "${a.participant}"`);

  // Health follows the rules in README 5.4.
  const h = r.overview.health;
  const cpBlocked = r.critical_path.some((id) => phases.get(id)?.status === 'blocked');
  const c = counts(r);
  if (h === 'on_track' && (cpBlocked || c.open_conflicts)) errors.push('overview.health is on_track, but a critical-path phase is blocked or a conflict is open');
  if (r.overview.evidence_confidence === 'low' && h !== 'unknown') errors.push('overview.health must be unknown when evidence confidence is low');

  // Quality gate.
  const q = r.quality;
  const low = Object.entries(q.scores).filter(([, v]) => v < 8).map(([k]) => k);
  if (q.passed && (low.length || q.auto_fail.length)) errors.push(`quality.passed is true, but ${low.length ? 'scores below 8: ' + low.join(', ') : 'an automatic failure is recorded'}`);
  if (!q.passed) warnings.push('quality.passed is false: the report must be revised before it is shown');
}

// ---------- 3. Run ----------
export function check(report) {
  const errors = [], warnings = [];
  validate(report, schema, 'report', errors);
  if (!errors.length) rules(report, errors, warnings);
  return { errors, warnings, computed: errors.length ? null : { completion_pct: round1(overallCompletion(report.phases)), ...counts(report) } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) { console.error('Usage: node tools/check-report.mjs <report.json>'); process.exit(2); }
  const { errors, warnings, computed } = check(JSON.parse(readFileSync(file, 'utf8')));
  for (const w of warnings) console.log(`warning: ${w}`);
  for (const e of errors) console.log(`error: ${e}`);
  if (computed) console.log('computed:', JSON.stringify(computed));
  console.log(errors.length ? `FAIL: ${errors.length} error(s)` : 'PASS');
  process.exit(errors.length ? 1 : 0);
}

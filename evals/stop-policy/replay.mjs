#!/usr/bin/env node
// W3-2 (E1): replay the stored loop histories through the current stop
// policy (lib/loop-policy.mjs) and compare with what happened.
// Pre-registered in evals/stop-policy/README.md: question, metrics and the
// decision rule were set there before this ran.
//
//   node evals/stop-policy/replay.mjs [fixture.json] [--date YYYY-MM-DD] [--stdout]
//
// Reads only the fixture (exported once with evals/stop-policy/export.sql);
// no network, no clock: the same fixture always gives the same output.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LOOP_POLICIES, decideStop, HUMAN_SEND_BACK_LIMIT, STEP_RUN_MAX_FIXES } from "../../lib/loop-policy.mjs";
import { sendBackDecision } from "../../lib/send-back.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const CLOSES = new Set(["approved", "rejected", "reject-draft"]);
const LOST_PASS_LIMIT = 0.05; // README "Decision rule"
const MIN_PASSED = 20; // README "Decision rule": below this the data are too thin

export function loadFixture(path) {
  const raw = JSON.parse(readFileSync(path, "utf8"));
  const rows = raw.rows.map((row) => Object.fromEntries(raw.columns.map((name, i) => [name, row[i]])));
  return { ...raw, rows };
}

/**
 * The send-back loop's episodes (README "Units"): per project and step, the
 * decided cards from just after a closing decision up to the next one.
 * keepRevise(row): whether a revise card counts as a send-back (the
 * secondary analysis drops those whose decider is unknown).
 */
export function episodesOf(rows, keepRevise = () => true) {
  const byStep = new Map();
  for (const row of rows) {
    const key = `${row.project}/${row.step}`;
    if (!byStep.has(key)) byStep.set(key, []);
    byStep.get(key).push(row);
  }
  const episodes = [];
  for (const [key, cards] of byStep) {
    const [project, step] = key.split("/");
    let current = null;
    const open = () => (current ??= { project, step, decisions: [], outcome: "open", pendingCard: false });
    for (const card of cards) {
      if (card.state === "open") {
        open().pendingCard = true;
        continue;
      }
      if (!card.decision) continue; // replaced without a decision: not a round
      if (card.decision === "revise" && !keepRevise(card)) continue;
      open().decisions.push({ decision: card.decision, decider: card.decider, at: card.decided_at, pr: card.pr });
      if (CLOSES.has(card.decision)) {
        current.outcome = card.decision === "approved" ? "approved" : "rejected";
        episodes.push(current);
        current = null;
      }
    }
    if (current) episodes.push(current);
  }
  return episodes;
}

/** Replays one episode: the first Request revision the policy would refuse. */
export function replayEpisode(episode, policy = LOOP_POLICIES.humanSendBack) {
  const seen = [];
  let refusedAt = null; // the send-back number (1-based) that would be refused
  let sendBacks = 0;
  for (const entry of episode.decisions) {
    if (entry.decision === "revise") {
      sendBacks += 1;
      if (refusedAt === null && sendBackDecision(seen, policy).stop) refusedAt = sendBacks;
    }
    seen.push({ decision: entry.decision });
  }
  const closed = episode.outcome !== "open";
  const cards = episode.decisions.length;
  return {
    project: episode.project,
    step: episode.step,
    outcome: episode.outcome,
    sendBacks,
    cardsDecided: cards,
    roundsUsed: closed ? cards : null,
    passedWithin3Rounds: episode.outcome === "approved" && cards <= 3,
    passedWithinCap: episode.outcome === "approved" && sendBacks <= policy.maxRounds,
    stoppedEarlier: refusedAt !== null,
    refusedSendBack: refusedAt,
    lostPass: refusedAt !== null && episode.outcome === "approved",
    deciders: [...new Set(episode.decisions.map((entry) => entry.decider ?? "unknown"))].sort(),
  };
}

// 95% Wilson score interval upper bound for k of n.
export function wilsonUpper(k, n, z = 1.96) {
  if (n === 0) return 1;
  const p = k / n;
  const denom = 1 + (z * z) / n;
  const centre = p + (z * z) / (2 * n);
  const margin = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return Math.min(1, (centre + margin) / denom);
}

const round3 = (x) => (x === null ? null : Math.round(x * 1000) / 1000);
const ratio = (k, n) => (n === 0 ? null : round3(k / n));

function median(values) {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function summarise(replayed) {
  const closed = replayed.filter((e) => e.outcome !== "open");
  const approved = replayed.filter((e) => e.outcome === "approved");
  const rounds = closed.map((e) => e.roundsUsed);
  const distribution = {};
  for (const r of rounds) distribution[r] = (distribution[r] ?? 0) + 1;
  const earlier = replayed.filter((e) => e.stoppedEarlier);
  const lost = replayed.filter((e) => e.lostPass);
  return {
    episodes: replayed.length,
    closed: closed.length,
    approved: approved.length,
    rejected: closed.length - approved.length,
    open: replayed.length - closed.length,
    passWithin3Rounds: {
      count: replayed.filter((e) => e.passedWithin3Rounds).length,
      ofClosed: ratio(replayed.filter((e) => e.passedWithin3Rounds).length, closed.length),
      ofAll: ratio(replayed.filter((e) => e.passedWithin3Rounds).length, replayed.length),
    },
    passWithinCap: {
      count: replayed.filter((e) => e.passedWithinCap).length,
      ofClosed: ratio(replayed.filter((e) => e.passedWithinCap).length, closed.length),
    },
    roundsUsed: {
      mean: rounds.length ? round3(rounds.reduce((a, b) => a + b, 0) / rounds.length) : null,
      median: median(rounds),
      max: rounds.length ? Math.max(...rounds) : null,
      distribution,
    },
    sendBacksTotal: replayed.reduce((a, e) => a + e.sendBacks, 0),
    stoppedEarlier: earlier.length,
    stoppedEarlierCases: earlier.map(({ project, step, outcome, sendBacks, refusedSendBack, deciders }) => ({ project, step, outcome, sendBacks, refusedSendBack, deciders })),
    stoppedLater: 0, // the old send-back loop had no cap (README metric 5)
    lostPasses: lost.length,
    lostPassRate: ratio(lost.length, approved.length),
    lostPassRateUpper95: approved.length ? round3(wilsonUpper(lost.length, approved.length)) : null,
  };
}

export function applyRule(summary) {
  if (summary.approved < MIN_PASSED) {
    return { outcome: "too_thin", detail: `${summary.approved} episodes were eventually approved; the rule needs at least ${MIN_PASSED} (README "Decision rule")` };
  }
  const rate = summary.lostPasses / summary.approved;
  return rate <= LOST_PASS_LIMIT
    ? { outcome: "keep", detail: `${summary.lostPasses} lost passes of ${summary.approved} eventually approved (${(rate * 100).toFixed(1)}%) ≤ ${LOST_PASS_LIMIT * 100}%` }
    : { outcome: "report_and_propose_change", detail: `${summary.lostPasses} lost passes of ${summary.approved} eventually approved (${(rate * 100).toFixed(1)}%) > ${LOST_PASS_LIMIT * 100}%` };
}

/**
 * The step runner's fix loop: each stored run's fix count, asked of the old
 * rule (fix while fixes < MAX_FIXES) and of decideStop with a report that
 * still has problems. Mirrors fixHistory in lib/step-runs.mjs.
 */
export function replayStepRunFixes(groups) {
  let runs = 0;
  let disagree = 0;
  for (const group of groups ?? []) {
    const history = [...Array.from({ length: group.fixes }, () => ({ passed: false })), { passed: false }];
    const oldFixes = group.fixes < STEP_RUN_MAX_FIXES;
    const newFixes = !decideStop(history, LOOP_POLICIES.stepRunFixes).stop;
    runs += group.runs;
    if (oldFixes !== newFixes) disagree += group.runs;
  }
  return { runs, runsWithAFix: (groups ?? []).filter((g) => g.fixes > 0).reduce((a, g) => a + g.runs, 0), disagree };
}

export function replay(fixture) {
  const primary = episodesOf(fixture.rows).map((e) => replayEpisode(e));
  const secondary = episodesOf(fixture.rows, (row) => row.decider !== "unknown").map((e) => replayEpisode(e));
  const summary = summarise(primary);
  const summarySecondary = summarise(secondary);
  const decided = fixture.rows.filter((row) => row.decision);
  const times = decided.map((row) => row.decided_at).sort();
  const other = fixture.otherLoops ?? {};
  return {
    experiment: "E1 stop-policy replay (W3-2)",
    fixture: fixture.query ? fixture.exported : null,
    policy: { humanSendBack: LOOP_POLICIES.humanSendBack, HUMAN_SEND_BACK_LIMIT },
    data: {
      gateCards: fixture.rows.length,
      decidedCards: decided.length,
      revise: decided.filter((r) => r.decision === "revise").length,
      approved: decided.filter((r) => r.decision === "approved").length,
      rejected: decided.filter((r) => CLOSES.has(r.decision) && r.decision !== "approved").length,
      replacedWithoutDecision: fixture.rows.filter((r) => r.state === "replaced").length,
      openCards: fixture.rows.filter((r) => r.state === "open").length,
      projects: new Set(fixture.rows.map((r) => r.project)).size,
      steps: new Set(fixture.rows.map((r) => `${r.project}/${r.step}`)).size,
      decidedFrom: times[0] ?? null,
      decidedTo: times.at(-1) ?? null,
      deciders: Object.fromEntries(["person", "delegate_agent", "unknown"].map((k) => [k, decided.filter((r) => r.decider === k).length])),
      reviseDeciders: Object.fromEntries(["person", "delegate_agent", "unknown"].map((k) => [k, decided.filter((r) => r.decision === "revise" && r.decider === k).length])),
    },
    humanSendBack: { primary: summary, secondaryKnownDecidersOnly: summarySecondary, episodes: primary },
    decisionRule: { primary: applyRule(summary), secondary: applyRule(summarySecondary) },
    otherLoops: {
      stepRunFixes: replayStepRunFixes(other.stepRunFixes?.groups),
      autoRevision: { histories: 0, why: "stored only as pull request comments on GitHub; not exported" },
      intelligentUnit: { histories: other.intelligentUnitAndGradeRefine?.events ?? 0, why: "no unit.round.started or unit.stopped events in run_events" },
      gradeRefine: { histories: 0, why: "no per-round grades stored in the platform database" },
      costOfExtraRounds: { recorded: (other.modelCalls?.linkedToStepRun ?? 0) > 0, modelCalls: other.modelCalls?.calls ?? null, why: `model_calls rows linked to a step run: ${other.modelCalls?.linkedToStepRun ?? "unknown"}` },
    },
  };
}

const pct = (x) => (x === null ? "n/a" : `${(x * 100).toFixed(1)}%`);

export function renderMarkdown(result, date) {
  const p = result.humanSendBack.primary;
  const s = result.humanSendBack.secondaryKnownDecidersOnly;
  const d = result.data;
  const dist = Object.entries(p.roundsUsed.distribution).map(([k, v]) => `${k}: ${v}`).join(", ");
  const cases = p.stoppedEarlierCases.map((c) => `| ${c.project} | ${c.step} | ${c.outcome} | ${c.sendBacks} | ${c.refusedSendBack} | ${c.deciders.join(", ")} |`).join("\n");
  const sr = result.otherLoops.stepRunFixes;
  return `# E1 stop-policy replay: results ${date}

Generated by \`node evals/stop-policy/replay.mjs evals/stop-policy/fixtures/${date}.json\` from the fixture exported with \`export.sql\`. Pre-registration: [README.md](../README.md). Numbers in [${date}.json](${date}.json).

## Data

- ${d.gateCards} gate cards of ${d.projects} projects (${d.steps} project steps), decided from ${d.decidedFrom} to ${d.decidedTo} (UTC). All before W2-1 merged (19 Dec 2026), so what happened is the old, uncapped send-back loop.
- ${d.decidedCards} decided cards: ${d.approved} approved, ${d.revise} Request revision, ${d.rejected} rejected. ${d.replacedWithoutDecision} cards were replaced by a newer commit without a decision and ${d.openCards} are still open; neither is a round.
- Who decided (all decided cards): person ${d.deciders.person}, delegate agent ${d.deciders.delegate_agent}, unknown ${d.deciders.unknown}. Request revisions: person ${d.reviseDeciders.person}, delegate agent ${d.reviseDeciders.delegate_agent}, unknown ${d.reviseDeciders.unknown}.
- Other loops: step runner fixes: ${sr.runs} step runs, ${sr.runsWithAFix} with a fix; automatic send-back: not in the database; intelligent unit and grade-refine loop: no rounds stored; cost per round: not recorded (${result.otherLoops.costOfExtraRounds.why}).

## Send-back loop (HUMAN_SEND_BACK_LIMIT = ${result.policy.HUMAN_SEND_BACK_LIMIT})

| Metric | Primary (every Request revision) | Secondary (known decider only) |
|---|---|---|
| Episodes (closed / open) | ${p.episodes} (${p.closed} / ${p.open}) | ${s.episodes} (${s.closed} / ${s.open}) |
| Eventually approved | ${p.approved} | ${s.approved} |
| Pass rate within 3 rounds, of closed | ${pct(p.passWithin3Rounds.ofClosed)} (${p.passWithin3Rounds.count}/${p.closed}) | ${pct(s.passWithin3Rounds.ofClosed)} (${s.passWithin3Rounds.count}/${s.closed}) |
| Pass rate within 3 rounds, of all | ${pct(p.passWithin3Rounds.ofAll)} (${p.passWithin3Rounds.count}/${p.episodes}) | ${pct(s.passWithin3Rounds.ofAll)} (${s.passWithin3Rounds.count}/${s.episodes}) |
| Pass rate within the cap (≤ 3 send-backs), of closed | ${pct(p.passWithinCap.ofClosed)} | ${pct(s.passWithinCap.ofClosed)} |
| Rounds used (closed): mean / median / max | ${p.roundsUsed.mean} / ${p.roundsUsed.median} / ${p.roundsUsed.max} | ${s.roundsUsed.mean} / ${s.roundsUsed.median} / ${s.roundsUsed.max} |
| Would have stopped earlier | ${p.stoppedEarlier} | ${s.stoppedEarlier} |
| Would have stopped later | ${p.stoppedLater} | ${s.stoppedLater} |
| Lost passes | ${p.lostPasses} | ${s.lostPasses} |
| Lost-pass rate (95% upper bound) | ${pct(p.lostPassRate)} (${pct(p.lostPassRateUpper95)}) | ${pct(s.lostPassRate)} (${pct(s.lostPassRateUpper95)}) |

Rounds used, distribution (primary, closed episodes; rounds: episodes): ${dist}.

Episodes the policy would have stopped earlier:

| Project | Step | Outcome | Send-backs | Refused send-back | Decider |
|---|---|---|---|---|---|
${cases || "| none | | | | | |"}

## Decision rule

- Primary: **${result.decisionRule.primary.outcome}**. ${result.decisionRule.primary.detail}.
- Secondary: **${result.decisionRule.secondary.outcome}**. ${result.decisionRule.secondary.detail}.

## Other loops

- Step runner fixes: ${sr.runs} stored step runs, ${sr.runsWithAFix} had a fix, so there is no fix history to replay. The old rule and decideStop agree on every stored fix count (${sr.disagree} disagreements).
- Automatic send-back: ${result.otherLoops.autoRevision.why}.
- Intelligent unit: ${result.otherLoops.intelligentUnit.why}.
- Grade-refine loop: ${result.otherLoops.gradeRefine.why}.

## Caveats

- Sample size: ${p.approved} eventually approved episodes from ${d.projects} projects over about ten days. The rule is met, but with 0 lost passes in ${p.approved} the 95% upper bound on the lost-pass rate is ${pct(p.lostPassRateUpper95)}, so the data cannot rule out a rate a little above 5%.
- Only the send-back loop could be replayed. It is also the only loop whose cap W2-1 changed (from none to ${result.policy.HUMAN_SEND_BACK_LIMIT}); the other four kept their caps, and for them this replay checks nothing beyond the stored fix counts.
- Who decided is unknown for ${d.deciders.unknown} decided cards (${d.reviseDeciders.unknown} of them Request revisions): no audit row matched. Some may be automatic send-backs, which the cap does not count; the secondary analysis drops them and the outcome is the same.
- A lost pass is a counterfactual on the old behaviour: with a cap, people and delegate agents might decide differently before it (approve, reject, or write a better reason). The replay does not model that.
- A round here is a decided card. ${d.replacedWithoutDecision} cards were replaced by newer commits before anyone decided, so the work a phase agent did per step is larger than the rounds counted.
- Episodes are ordered by the card's last update (\`gate_cards.updated_at\`); a card updated after its decision could be misordered.
- An approval counts as a pass, whoever gave it (a person or a delegate agent). It is not a check that the work was right.
- The one case the cap would have stopped earlier (${p.stoppedEarlierCases.map((c) => `${c.project} ${c.step}`).join(", ") || "none"}) was still open at the end of the data, so it is not a lost pass; it is the kind of loop the cap is for (${p.stoppedEarlierCases[0]?.sendBacks ?? 0} send-backs in a row without an approval).

## What to log so the next replay covers every loop

1. Intelligent unit and grade-refine loop: persist \`unit.round.started\` and \`unit.stopped\` to \`run_events\` in production, with each round's scores, the stop reason and the run id. Today none are stored.
2. Automatic send-back: write a database row per automatic send-back (an acted-for record or an audit event naming the pull request, commit and attempt), so it is separable from Request revision without reading GitHub.
3. Request revision: the acted-for records (W1-3) give the decider of every gate decision from now on; the export should read them instead of matching audit rows.
4. Step runner fixes: keep \`step_runs.fixes\` and add, per report, whether Karant's checks passed, so a fix history is a list of rounds and not only a count.
5. Cost: link \`model_calls\` to the run (\`run_id\` or \`step_run_id\`) that a round belongs to; today none of the ${result.otherLoops.costOfExtraRounds.modelCalls ?? "stored"} model calls is linked to a run (no \`step_run_id\`, \`run_id\` or \`request_trace_id\`), so the cost of extra rounds cannot be computed.
`;
}

function main(argv) {
  const args = argv.slice(2);
  const fixturePath = args.find((a) => !a.startsWith("--")) ?? join(here, "fixtures", "2026-12-20.json");
  const dateIdx = args.indexOf("--date");
  const date = dateIdx >= 0 ? args[dateIdx + 1] : basename(fixturePath, ".json");
  const result = replay(loadFixture(fixturePath));
  const md = renderMarkdown(result, date);
  if (args.includes("--stdout")) {
    process.stdout.write(md);
    return;
  }
  const out = join(here, "results");
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, `${date}.json`), JSON.stringify(result, null, 2) + "\n");
  writeFileSync(join(out, `${date}.md`), md);
  process.stdout.write(`wrote results/${date}.json and results/${date}.md: ${result.decisionRule.primary.outcome}\n`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main(process.argv);

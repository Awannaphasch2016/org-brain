// GET /web/goals and POST /web/goals/:goal/evidence/:position/judgment
// (first release, Step 4; owner, 17 Dec 2026: "Yes").
//
// A goal is something the owner wants to be true, defined by the evidence that
// would show it is done (GLOSSARY.md "Goal", "Evidence"). Each piece of
// evidence is in one of four states:
//   nothing_yet  nothing produced and no judgment
//   produced     a platform agent produced it, and the owner has not checked
//                that production yet
//   verified     the owner's newest judgment, with nothing produced since
//   rejected     the same, rejected
// A platform agent produces evidence on the agent bus:
//   agentctl publish --tag evidence --title "goal-3.2 <what>" --url <link> --summary "<what it shows>"
// Human-judgment evidence needs nothing produced: the owner verifies it.
import { authorizer } from "./authorize.mjs";
import { fail } from "./web-api.mjs";
import { TEST_AGENT } from "./web-platform-agents.mjs";

export const EVIDENCE_TAG = "evidence";
export const NOTE_LIMIT = 2000;

// The newest production of each piece of evidence: "goal-<n>.<m> ..." titles.
export const PRODUCED_SQL = `
SELECT DISTINCT ON (m[1], m[2]) m[1] AS goal_key, m[2]::integer AS position, e.id, e.actor, e.title, e.summary, e.url, e.received_at AS at
FROM events e, LATERAL regexp_match(e.title, '^(goal-[0-9]+)\\.([0-9]+)(\\s|:|$)') AS m
WHERE e.source = 'agent' AND $1 = ANY (e.labels) AND m IS NOT NULL AND coalesce(e.actor, '') NOT LIKE $2
ORDER BY m[1], m[2], e.received_at DESC`;

const iso = (value) => (value == null ? null : new Date(value).toISOString());
const TYPE = Object.freeze({ run_result: "run_result", artifact: "artifact", human_judgment: "human_judgment" });

export function evidenceState(produced, judgment) {
  if (produced && (!judgment || new Date(produced.at) > new Date(judgment.at))) return "produced";
  if (judgment) return judgment.verdict;
  return "nothing_yet";
}

export function goalsView({ goals = [], evidence = [], judgments = [], produced = [] }) {
  const keyOf = (row) => `${row.goal_key}.${Number(row.position)}`;
  const judged = new Map(judgments.map((row) => [keyOf(row), { verdict: row.verdict, note: row.note ?? "", at: iso(row.judged_at), by: row.judged_by_name ?? null }]));
  const made = new Map(produced.map((row) => [keyOf(row), { at: iso(row.at), by: row.actor ?? null, url: row.url ?? null, summary: row.summary || row.title || "", eventId: String(row.id) }]));
  return {
    goals: goals.map((goal) => {
      const items = evidence
        .filter((row) => row.goal_key === goal.key)
        .map((row) => {
          const producedRow = row.type === TYPE.human_judgment ? null : made.get(keyOf(row)) ?? null;
          const judgment = judged.get(keyOf(row)) ?? null;
          return {
            position: Number(row.position),
            statement: row.statement,
            type: row.type,
            producedBy: row.produced_by || null,
            checkedBy: row.checked_by || null,
            state: evidenceState(producedRow, judgment),
            produced: producedRow,
            judgment,
          };
        });
      return {
        key: goal.key,
        number: Number(goal.position),
        name: goal.name,
        kind: goal.kind,
        deadline: goal.deadline ?? null,
        verified: items.filter((item) => item.state === "verified").length,
        total: items.length,
        evidence: items,
      };
    }),
  };
}

// sql: the agent bus read client, or null (then nothing shows as produced).
export async function getGoals(store, person, { sql = null } = {}) {
  const allowed = await authorizer(store)({ identity: person.identity, action: "platform.read_report" }).catch(() => ({ allowed: false }));
  if (allowed.allowed !== true) return fail(403, "permission", "Only a platform owner can read the goals.");
  const [goals, evidence, judgments] = await Promise.all([store.goals(), store.goalEvidence(), store.latestEvidenceJudgments()]);
  const produced = sql ? await sql.query(PRODUCED_SQL, [EVIDENCE_TAG, TEST_AGENT]).catch(() => []) : [];
  return { status: 200, body: { ...goalsView({ goals, evidence, judgments, produced }), busConnected: Boolean(sql) } };
}

// body: { verdict: "verified" | "rejected", note? }
export async function postEvidenceJudgment(store, person, { goalKey, position, body }) {
  const decision = await authorizer(store)({ identity: person.identity, action: "platform.judge_evidence" }).catch(() => ({ allowed: false }));
  if (decision.allowed !== true) return fail(403, "permission", "Only a platform owner can check the evidence of the goals.");
  const verdict = body?.verdict;
  if (verdict !== "verified" && verdict !== "rejected") return fail(400, "validation", "Choose a verdict: verified or rejected.");
  const note = typeof body?.note === "string" ? body.note.trim() : "";
  if (note.length > NOTE_LIMIT) return fail(400, "validation", `A note has at most ${NOTE_LIMIT} characters.`);
  if (verdict === "rejected" && !note) return fail(400, "validation", "Say why it is rejected, so whoever produces it next knows what to change.");
  const n = Number(position);
  const exists = (await store.goalEvidence()).some((row) => row.goal_key === goalKey && Number(row.position) === n);
  if (!Number.isInteger(n) || !exists) return fail(404, "not_found", "No such evidence.");
  let row;
  try {
    row = await store.addEvidenceJudgment({ goalKey, position: n, verdict, note, judgedBy: decision.user.id });
  } catch (error) {
    // The database refuses a judgment from a person without the say over this goal (migration 064).
    if (/has no say over/.test(String(error?.message))) return fail(403, "permission", "You do not have the say over this goal's evidence.");
    throw error;
  }
  return { status: 201, body: { judgment: { goalKey: row.goal_key, position: Number(row.position), verdict: row.verdict, note: row.note, at: iso(row.judged_at), by: decision.user.display_name ?? null } } };
}

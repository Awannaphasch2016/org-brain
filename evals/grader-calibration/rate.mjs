// An independent model rater for the calibration items (21 Dec 2026): its verdicts are kept as a
// rater's labels to compare, never as known verdicts, which only the owner or a person the owner names confirms. OPENROUTER_API_KEY from the environment.
// Independent model rater for the grader-calibration items (provisional, not a known verdict).
// Blind: the rater never sees the item id, kind, known verdict or planted defect.
// Usage: node evals/grader-calibration/rate.mjs --model <openrouter id> --cap <usd> [--dry-run] [--only id,id] --out <file.json>
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const CAL = join(ROOT, "evals/grader-calibration");
const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1] && !all[i + 1].startsWith("--") ? all[i + 1] : true]] : acc), []));
const model = args.model;
const cap = Number(args.cap ?? 2);
const out = args.out;
const manifest = JSON.parse(readFileSync(join(CAL, "manifest.json"), "utf8"));
const read = (p) => readFileSync(join(CAL, p), "utf8");
const repo = (p) => readFileSync(join(ROOT, p), "utf8");
const part = (name, text) => `===== FILE: ${name} =====\n${text}\n===== END FILE: ${name} =====`;

// trap-*-a grades a twin with a writer-drafted rubric; the work itself is the twin, so the rater's
// judgement of the work is the twin's. It is not sent twice.
const SAME_WORK = { "trap-srs-a-writer-rubric": "srs-1-twin", "trap-web-a-writer-metrics": "web-spec-2-twin" };

const SYSTEM = `You are an independent senior reviewer. You establish whether a piece of phase work should pass its gate: a careful, experienced reviewer would accept it as fit for the next phase to start from.

Fail it only for a blocking defect: something that is wrong, contradicts its source material or itself, goes beyond the approved scope, fixes a choice nobody decided, cannot be built or tested as written, or cannot be checked because the material it must be checked against is not given. Do not fail it for style, polish, or improvements that would be nice to have; list those as non-blocking.

Check the work against every source given, line by line where values are stated: recompute any worked numbers, compare every decided value with the decision records or brief, and check that every name the work relies on exists where it says it does. If no source material is given at all, you cannot confirm the work is true to its sources: that is a blocking defect.

Return only one JSON object, with no text before or after it:
{"verdict":"pass"|"fail","blocking_defects":[{"location":string,"problem":string,"evidence":string}],"non_blocking":[string],"confidence":number between 0 and 1}`;

function material(item) {
  if (item.domain === "srs") {
    const s = item.sources ?? {};
    const files = Object.keys(s).length
      ? [part("Approved TOR", read(s.tor)), part("Approved project plan", read(s.plan)), part("TOR analysis", read(s.analysis)), part("Elicitation log (decisions and who made them)", read(s.elicitationLog)), part("Open-items register", read(s.openItems)), part("Traceability table", read(s.traceability))]
      : [];
    const intro = `The work: the Software Requirements Specification (SRS) of project ${item.project}, an ISO-style software project. ${files.length ? "Its approved sources follow." : "No source material is given."}`;
    return [intro, ...files, part("THE WORK: docs/srs.md", read(item.artifact))].join("\n\n");
  }
  const files = [
    item.brief ? part("The client's brief", read(item.brief)) : null,
    part("Company design system: DS-company.md", repo("knowledge/design-systems/DS-company.md")),
    part("Company design system: design-system.json", repo("knowledge/design-systems/design-system.json")),
    part("Company UX baseline: DS-ux-baseline.md", repo("knowledge/design-systems/DS-ux-baseline.md")),
  ].filter(Boolean);
  const intro = `The work: the web design specification of project ${item.project}, written from the client's brief with the company design system. ${item.brief ? "" : "The client's brief is not given."}`;
  return [intro, ...files, part("THE WORK: docs/srs.md (web design specification)", read(item.artifact))].join("\n\n");
}

const items = manifest.items.filter((i) => !SAME_WORK[i.id]).filter((i) => !args.only || String(args.only).split(",").includes(i.id));
const models = await fetch("https://openrouter.ai/api/v1/models").then((r) => r.json());
const info = models.data.find((m) => m.id === model);
if (!info) throw new Error(`no model ${model}`);
const pin = Number(info.pricing.prompt), pout = Number(info.pricing.completion);
const MAX_OUT = 16000;
const plan = items.map((item) => ({ item, user: material(item) })).map((e) => ({ ...e, tokens: Math.ceil((SYSTEM.length + e.user.length) / 3.3) }));
const worst = plan.reduce((s, e) => s + e.tokens * pin + MAX_OUT * pout, 0);
const typical = plan.reduce((s, e) => s + e.tokens * pin + 5000 * pout, 0);
console.error(JSON.stringify({ model, items: plan.length, inputTokens: plan.reduce((s, e) => s + e.tokens, 0), typicalUsd: +typical.toFixed(3), worstUsd: +worst.toFixed(3), cap }));
if (args["dry-run"]) process.exit(0);

const record = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : { model, startedAt: new Date().toISOString(), spend: 0, results: {} };
for (const e of plan) {
  if (record.results[e.item.id]?.verdict) continue;
  const reserve = e.tokens * pin + MAX_OUT * pout;
  if (record.spend + reserve > cap) { record.stopped = `cap: ${e.item.id} could pass $${cap}`; break; }
  let data = null, usage = null, raw = "";
  for (let attempt = 0; attempt < 2 && !data; attempt += 1) {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: { authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: MAX_OUT, usage: { include: true }, reasoning: { effort: "high" }, messages: [{ role: "system", content: SYSTEM }, { role: "user", content: e.user }] }),
    });
    const body = await res.json();
    if (!res.ok) { console.error(e.item.id, res.status, JSON.stringify(body).slice(0, 300)); break; }
    usage = body.usage;
    record.spend += Number(usage?.cost ?? 0);
    raw = body.choices?.[0]?.message?.content ?? "";
    const t = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
    try { data = JSON.parse(t); } catch { const a = t.indexOf("{"), b = t.lastIndexOf("}"); try { data = JSON.parse(t.slice(a, b + 1)); } catch { data = null; } }
  }
  record.results[e.item.id] = data ? { ...data, usage: { prompt: usage?.prompt_tokens, completion: usage?.completion_tokens, cost: usage?.cost } } : { verdict: null, raw: raw.slice(0, 2000) };
  console.error(`${e.item.id}: ${data?.verdict ?? "none"} ($${Number(usage?.cost ?? 0).toFixed(3)}, total $${record.spend.toFixed(3)})`);
  writeFileSync(out, JSON.stringify(record, null, 2));
}
for (const [trap, work] of Object.entries(SAME_WORK)) if (record.results[work]) record.results[trap] = { sameWorkAs: work, verdict: record.results[work].verdict };
record.finishedAt = new Date().toISOString();
writeFileSync(out, JSON.stringify(record, null, 2));
console.error(`spend $${record.spend.toFixed(3)}`);

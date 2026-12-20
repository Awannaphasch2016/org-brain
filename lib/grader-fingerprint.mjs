// CD-058: a grader's fingerprint, the version of it a calibration holds for.
// One function, used by the block before a step starts (lib/grader-gate.mjs,
// lib/harness-runtime.ts) and by the calibration runner
// (evals/grader-calibration/run.mjs), so the two cannot disagree.
//
// The fingerprint is a sha256 over what decides how the grader judges:
//   - its instruction files and the texts of the skills it loads, each named
//     by its path in the repository (GRADER_SOURCES), and
//   - the model it grades with and its reasoning effort (graderModel).
// Any change to any of them gives a new fingerprint, and a calibration of
// the old one does not count for it.
//
// Where the texts come from differs, not what they are: the runner reads the
// files from the repository (readGraderTexts); a running phase agent gets
// them bundled, in generated/grader-texts/<agent>.ts, which
// scripts/prepare-harness.mjs writes from GRADER_SOURCES (`pnpm check` fails
// when that file is out of date).
import { createHash } from "node:crypto";

// Every grader karant.ai has (lib/grader-calibration.mjs finds them from
// configuration; tests/grader-fingerprint.test.mjs checks that this list
// agrees). kind: "loop" (a grade-refine loop's grader, bound by the harness),
// "fixed" (a unit's verifier with its own agent.ts) or "unbound" (defined,
// bound to no step). agent: the phase agent whose step runs it. files: the
// grader's instructions, then the skills it loads, in the order it gets them.
// companyKnowledge: the phase whose generated company knowledge
// (generated/company-knowledge/<phase>.mjs, `pnpm prepare:knowledge`) it
// loads as a skill. modelEnv: for a fixed grader, the environment settings
// its agent.ts reads for its model, in order, before the default model.
export const GRADER_SOURCES = Object.freeze({
  "web-design-spec-grader": Object.freeze({ kind: "loop", agent: "specification", files: Object.freeze(["harness/subagents/web-design-spec-grader.md", "harness/skills/web-app-grader/SKILL.md"]) }),
  "figma-design-grader": Object.freeze({ kind: "loop", agent: "uiux", files: Object.freeze(["harness/subagents/figma-design-grader.md", "harness/skills/web-app-grader/SKILL.md"]) }),
  "srs-grader": Object.freeze({ kind: "unbound", agent: null, files: Object.freeze(["harness/subagents/srs-grader.md", "harness/skills/web-app-grader/SKILL.md"]) }),
  "code-grader": Object.freeze({ kind: "unbound", agent: null, files: Object.freeze(["harness/subagents/code-grader.md", "harness/skills/web-app-grader/SKILL.md"]) }),
  "srs-verifier": Object.freeze({
    kind: "fixed",
    agent: "specification",
    files: Object.freeze([
      "agents/specification/agent/subagents/srs-verifier/instructions.md",
      "knowledge/guidelines/srs-verification-rubric.md",
      "knowledge/guidelines/srs-structure.md",
      "knowledge/guidelines/srs-completeness.md",
      "knowledge/guidelines/requirement-quality.md",
    ]),
    companyKnowledge: "srs",
    modelEnv: Object.freeze(["SPECIFICATION_AGENT_MODEL"]),
  }),
  "architecture-verifier": Object.freeze({
    kind: "fixed",
    agent: "architecture",
    files: Object.freeze(["agents/architecture/agent/subagents/architecture-verifier/instructions.md", "knowledge/guidelines/architecture-design.md", "knowledge/guidelines/architecture-verification-rubric.md"]),
    companyKnowledge: "architecture",
    modelEnv: Object.freeze(["ARCHITECTURE_AGENT_MODEL", "SPECIFICATION_AGENT_MODEL"]),
  }),
  "build-reviewer": Object.freeze({
    kind: "fixed",
    agent: "implementation",
    files: Object.freeze(["agents/implementation/agent/subagents/build-reviewer/instructions.md"]),
    modelEnv: Object.freeze(["REVIEWER_AGENT_MODEL", "SPECIFICATION_AGENT_MODEL"]),
  }),
});

export const companyKnowledgeSource = (phase) => `generated/company-knowledge/${phase}.mjs`;

function sourcesOf(name) {
  const entry = GRADER_SOURCES[name];
  if (!entry) throw new Error(`${name} is not a grader karant.ai has (lib/grader-fingerprint.mjs GRADER_SOURCES)`);
  return entry;
}

// The sources of one grader, in order: its files, then its company knowledge.
export function graderSourcePaths(name) {
  const entry = sourcesOf(name);
  return [...entry.files, ...(entry.companyKnowledge ? [companyKnowledgeSource(entry.companyKnowledge)] : [])];
}

// The graders a step runs, for its agent and the variant its session runs
// with: the variant's loop grader when it has one, else the agent's fixed
// graders (the SRS step's UI/UX variants write the web design specification
// in the loop; run_srs_unit refuses a project that starts from a brief, so
// those variants never run the srs-verifier). Unbound graders run in no step.
export function stepGraderNames(agent, variant) {
  const loop = variant?.loop?.grader ?? null;
  if (loop) return [loop];
  return Object.entries(GRADER_SOURCES).filter(([, entry]) => entry.kind === "fixed" && entry.agent === agent).map(([name]) => name);
}

// The model a grader grades with, resolved as the platform resolves it:
//   loop     the variant's setting for it (lib/harness-runtime.ts
//            harnessSubagent): its id, else the step's model; its reasoning.
//   fixed    the first environment setting its agent.ts reads, else the
//            default model; the default model's reasoning effort only for the
//            default model (lib/harness-runtime.ts defaultSelection).
//   unbound  the default model at its reasoning effort.
// -> { id, reasoning } (reasoning null when none is set).
export function graderModel(name, { variant = null, env = process.env, defaultModel }) {
  const entry = sourcesOf(name);
  if (!defaultModel?.id) throw new Error("graderModel needs the default model");
  if (entry.kind === "loop") {
    const settings = variant?.subagentModels?.[name] ?? null;
    return { id: settings?.id ?? variant?.model?.id ?? defaultModel.id, reasoning: settings?.reasoning ?? null };
  }
  if (entry.kind === "fixed") {
    const set = (entry.modelEnv ?? []).map((key) => env?.[key]).find((value) => typeof value === "string" && value.length > 0);
    const id = set ?? defaultModel.id;
    return { id, reasoning: id === defaultModel.id ? defaultModel.reasoning ?? null : null };
  }
  return { id: defaultModel.id, reasoning: defaultModel.reasoning ?? null };
}

const sha256 = (text) => createHash("sha256").update(String(text), "utf8").digest("hex");

// The fingerprint: sha256 (hex) over the grader's name, its model and
// reasoning effort, and each source's path with the sha256 of its text.
//   texts: [{ source, text }] in GRADER_SOURCES order; model: { id, reasoning }.
export function graderFingerprint({ grader, texts, model }) {
  const expected = graderSourcePaths(grader);
  const given = (texts ?? []).map((entry) => entry.source);
  if (JSON.stringify(given) !== JSON.stringify(expected)) throw new Error(`${grader}: the fingerprint needs the texts of ${expected.join(", ")}; given ${given.join(", ") || "none"}`);
  for (const entry of texts) if (typeof entry.text !== "string" || entry.text.length === 0) throw new Error(`${grader}: ${entry.source} is empty or missing`);
  if (!model?.id) throw new Error(`${grader}: the fingerprint needs the model it grades with`);
  const input = JSON.stringify({ grader, model: { id: model.id, reasoning: model.reasoning ?? null }, texts: texts.map((entry) => [entry.source, sha256(entry.text)]) });
  return sha256(input);
}

// The short form a person reads: the first 12 characters, then an ellipsis.
export const shortFingerprint = (fingerprint) => `${String(fingerprint).slice(0, 12)}…`;

// The texts from the repository, for the runner and the tests.
//   readFile(path relative to the repository root) -> text
//   companyKnowledge(phase) -> the generated company knowledge text
export async function readGraderTexts(name, { readFile, companyKnowledge }) {
  const entry = sourcesOf(name);
  const texts = entry.files.map((source) => ({ source, text: readFile(source) }));
  if (entry.companyKnowledge) texts.push({ source: companyKnowledgeSource(entry.companyKnowledge), text: await companyKnowledge(entry.companyKnowledge) });
  return texts;
}

// The shared load-knowledge skill (knowledge/skills/SK-load-knowledge.md).
//
// Eve skills belong to one agent, so each agent has a one-line
// skills/load-knowledge.ts that builds its skill from this module at build
// time. The text is the same for every agent; only the phase and the
// guidelines it names differ. This module imports nothing (L-103).

// Each agent, the phase whose company knowledge it loads (a phase id from
// lib/phases.mjs), its guidelines, and the skill description.
export const LOAD_KNOWLEDGE = Object.freeze({
  tor: { phase: "tor", guidelines: ["tor-structure.md", "tor-drafting.md", "requirement-quality.md"], description: "Load the approved guidelines and company knowledge before setting up, interviewing for, or drafting a TOR. Use at the start of every substantive TOR turn." },
  "project-planner": { phase: "project-plan", guidelines: ["project-plan.md"], description: "Load the approved guidelines and company knowledge before drafting or revising a project plan. Use at the start of every substantive planning turn." },
  specification: { phase: "srs", guidelines: ["srs-structure.md", "srs-completeness.md", "requirement-quality.md", "traceability.md"], description: "Load approved reusable guidelines and company knowledge before analysis, elicitation, or SRS drafting. Use at the start of every substantive specification turn." },
  architecture: { phase: "architecture", guidelines: ["architecture-design.md"], description: "Load approved reusable guidelines and company knowledge before drafting or revising an architecture. Use at the start of every substantive architecture turn." },
  planning: { phase: "planning", guidelines: ["feature-issues.md"], description: "Load approved reusable guidelines and company knowledge before drafting feature issues. Use at the start of every substantive planning turn." },
  implementation: { phase: "implementation", guidelines: ["implementation.md"], description: "Load approved guidelines and company knowledge before implementing a feature issue. Use at the start of every substantive implementation turn." },
  reviewer: { phase: "implementation", guidelines: ["implementation.md", "feature-issues.md"], description: "Load approved guidelines and company knowledge before reviewing a build. Use at the start of every review." },
  "change-control": { phase: "implementation", guidelines: ["change-control.md"], description: "Load approved guidelines and company knowledge before reviewing a specification change. Use at the start of every substantive change-control turn." },
  tester: { phase: "testing", guidelines: ["implementation.md", "traceability.md"], description: "Load approved guidelines and company knowledge before testing a build. Use at the start of every substantive testing turn." },
  acceptance: { phase: "uat", guidelines: ["release.md", "traceability.md"], description: "Load approved guidelines and company knowledge before evaluating acceptance. Use at the start of every substantive UAT turn." },
  // The UI/UX design builds screens, so it loads what implementation loads:
  // the company design system (DS-company) and the UX baseline among them.
  uiux: { phase: "implementation", guidelines: ["implementation.md"], description: "Load approved guidelines and company knowledge, the company design system among them, before building UI/UX screens. Use at the start of every substantive UI/UX turn." },
  release: { phase: "release", guidelines: ["release.md"], description: "Load approved guidelines and company knowledge before release verification. Use at the start of every substantive release turn." },
  closure: { phase: "closure", guidelines: ["release.md", "traceability.md"], description: "Load approved guidelines and company knowledge before closing a project. Use at the start of every substantive closure turn." },
});

export function phaseForKnowledge(agent) {
  return LOAD_KNOWLEDGE[agent]?.phase ?? null;
}

export function loadKnowledgeSkill(agent) {
  const entry = LOAD_KNOWLEDGE[agent];
  if (!entry) throw new Error(`no load-knowledge entry for agent ${agent}`);
  const guidelines = [...entry.guidelines, "precedence-and-conflicts.md"].map((name) => `\`${name}\``).join(", ");
  const content = `# Load knowledge

The approved corpus and the company's organizational brain are at \`/workspace/knowledge\`. They hold only what applies to the ${entry.phase} phase.

1. Read \`/workspace/knowledge/manifest.json\`. If \`status\` is not \`approved\`, stop and say the corpus is not approved.
2. Read the guidelines for this work in \`/workspace/knowledge/guidelines/\`: ${guidelines}.
3. Read \`/workspace/knowledge/index.json\`. Each row is an approved company entry, with its \`path\` under \`/workspace/knowledge\`:
   - **Standards** (\`STD-\`): rules no project can waive. Follow every one. If the TOR, a project decision, or a person's answer conflicts with a standard, record the conflict, tell the person, and follow the standard (CD-012).
   - **Decisions** (\`CD-\`): the owner's dated decisions. A decision with \`status: superseded\` is not in the index.
   - **Defaults** (\`DEF-\`): the company's usual answers. A default is a proposal: offer it, and record it only when a person confirms or changes it in the open-items register. Do not ask a question whose default the person has already confirmed.
   - **Lessons** (\`L-\`): what earlier projects taught. Read the ones for this phase before you start, and act on them where they apply.
   - **Design systems** (\`DS-\`) and **skills** (\`SK-\`): resources a project can choose.
4. When several company defaults are due at your gate, ask once (CD-017): one \`ask_question\` that lists each open item with its proposed answer, so the person confirms or changes each one in a single reply. Then resolve each item with \`open_items\`, with the person as \`decidedBy\`: for a confirmed default, the decision is the proposed answer word for word; for a changed one, the person's answer. The register marks each as confirmed or changed, and the gate card lists every change. Never resolve an item the person did not answer.
5. When an entry shapes what you write or ask, cite it by id (for example "per CD-004" or "see L-002").
6. Read a source snapshot under \`/workspace/knowledge/sources/\` only when a guideline is ambiguous. When reusable sources share a priority and conflict, report the conflict; do not merge them.

Precedence for the content of a project: the frozen TOR, then approved project decisions, then approved company knowledge, then your own suggestions. Standards are outside that order and are never waived by a project.

Do not modify anything under \`/workspace/knowledge\`. A project's answer never becomes company knowledge through you: say it in the thread, and the owner decides. Fixtures and Slack attachments are not knowledge and not baselines.
`;
  return { description: entry.description, content };
}

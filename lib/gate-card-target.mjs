// Which gate a card is for: its stage, pull request, head commit, and project,
// read from the decision buttons' values (renderGateCard), which carry them
// whole. Cards from before the card redesign carried the project and head in
// their text ("Project `id`", "Head `sha`"); those are still read.
// This file imports nothing.
export function gateCardTarget(card) {
  const actions = (card?.blocks ?? []).find((block) => block?.type === "actions" && String(block?.block_id ?? "").startsWith("gate:"));
  const match = String(actions?.block_id ?? "").match(/^gate:([a-z-]+):(\d+):([0-9a-f]{7,40})/);
  if (!match) return null;
  for (const element of actions.elements ?? []) {
    try {
      const value = JSON.parse(String(element?.value ?? ""));
      if (value?.stage === match[1] && Number(value.pr) === Number(match[2]) && /^[0-9a-f]{40}$/.test(String(value.headSha)) && String(value.headSha).startsWith(match[3]) && typeof value.projectId === "string") {
        return { stage: match[1], pr: Number(match[2]), headSha: value.headSha, projectId: value.projectId, repo: typeof value.repo === "string" ? value.repo : null };
      }
    } catch {
      continue;
    }
  }
  const text = JSON.stringify(card ?? {});
  const project = text.match(/Project `([a-z0-9][a-z0-9-]*)`/);
  const head = text.match(/Head `([0-9a-f]{40})`/);
  if (!project || !head || !head[1].startsWith(match[3])) return null;
  return { stage: match[1], pr: Number(match[2]), headSha: head[1], projectId: project[1], repo: null };
}

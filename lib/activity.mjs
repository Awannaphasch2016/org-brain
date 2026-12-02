// What an agent is doing, in words a person reads in the status message
// (F-038). The input is the latest visible tool call from the session stream:
// { tool, label }. A tool's own label wins; otherwise the tool's name is
// matched against the families below. This file imports nothing.
const FAMILIES = [
  [/^load_|^read_file$|^glob$|^grep$|^load-knowledge$/, "reading the project documents"],
  [/^run_.*_unit$|^agent$|writer|verifier/, "drafting and reviewing the document"],
  [/^run_tests$|^bash$/, "running the tests"],
  [/^validate_/, "checking the draft"],
  [/^commit_issue$|^implement-issue$/, "building the feature issues"],
  [/^write_file$|^edit_file$/, "writing the document"],
  [/^web_search$|^web_fetch$/, "looking up references"],
  [/^open_items$/, "checking open items"],
  [/^ask_question$/, "preparing a question for you"],
  [/^create_.*pull_request$|^open_reviewed_build$|^open_verified_test_pull_request$/, "opening the pull request"],
  [/^record_.*_baseline$/, "recording the baseline"],
  [/^load_build_review$|^post_review$/, "reviewing the build"],
];

export function activityLabel(activity) {
  if (!activity) return "working";
  const label = typeof activity.label === "string" ? activity.label.trim() : "";
  if (label) return label.length > 80 ? `${label.slice(0, 77)}…` : label;
  const tool = String(activity.tool ?? "");
  for (const [pattern, words] of FAMILIES) {
    if (pattern.test(tool)) return words;
  }
  return "working";
}

// Owner, 18 Dec 2026 (decision 2 = B, with the guard of option B): an
// organisation admin manages its people, but two changes stay the platform
// owner's, because either would let an admin decide gates nobody named them
// for (nrct-ecert's included):
//   - switching an organisation's approval rules off (then every admin
//     decides every gate);
//   - changing who approves a project's steps while the project's run is
//     open. A run is open from the project's start until its Closure gate is
//     approved; a project whose Closure is not recorded as approved counts as
//     open.
// Fail-closed: a change with no known actor is refused, and so is one whose
// project cannot be read.

const OWNER_ROLE = "platform_owner";

export async function isPlatformOwner(store, userId) {
  if (!userId) return false;
  return (await store.rolesOf(userId)).platform.includes(OWNER_ROLE);
}

export async function runIsOpen(store, projectKey) {
  return !(await store.closureApproved(projectKey));
}

// Throws when actorUserId may not switch the approval rules to `state`.
export async function assertMaySwitchRules(store, { state, actorUserId }) {
  if (state !== "off") return;
  if (!(await isPlatformOwner(store, actorUserId))) throw new Error("only the platform owner can switch the approval rules off");
}

// Throws when actorUserId may not change who approves the steps of projectKey.
export async function assertMayChangeApprovers(store, { projectKey, actorUserId }) {
  if (await isPlatformOwner(store, actorUserId)) return;
  if (!projectKey || (await runIsOpen(store, projectKey))) throw new Error(`${projectKey ?? "this project"} has a run in progress, so only the platform owner can change who approves its steps`);
}

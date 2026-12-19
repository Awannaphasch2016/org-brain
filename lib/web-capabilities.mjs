// W2-2 (owner-approved foundations plan, 19 Dec 2026): what the signed-in
// person may do, as the server decides it, so Org Brain UI asks instead of
// computing roles itself. Every answer comes from mayDecide
// (lib/authority.mjs) and names the record that grants it.
//
// GET /eve/v1/web/orgs/:orgId/capabilities?project=<key>&step=<step>&asOf=<time>
// -> { organization, project, step, asOf, actions: [{ action, scope, allowed, reason, via, code? }] }
//   project: a project key of the organisation, for the project actions;
//   step: a step key (lib/phases.mjs STEP_KEYS) or stage, for the gate
//         decisions on it; asOf: a time, to answer with the records then.
import { capabilities } from "./authority.mjs";
import { authorizer } from "./authorize.mjs";
import { STEP_KEYS } from "./phases.mjs";

const STAGE_OF = Object.freeze(Object.fromEntries(Object.entries(STEP_KEYS).map(([stage, key]) => [key, stage])));
const STEP = /^[a-z][a-z0-9-]{1,40}$/;
const fail = (status, code, message) => ({ status, body: { error: { code, message } } });

export async function getCapabilities(store, person, { orgId, projectKey = null, step = null, asOf = null }) {
  const org = await store.organizationById(orgId);
  if (!org) return fail(404, "not_found", "There is no such organization.");
  const place = { kind: "web", orgId };
  const member = await authorizer(store).member({ place, identity: person?.identity });
  if (member.allowed !== true) return fail(403, "permission", "Only a member of the organization can ask what they may do there.");
  const key = projectKey ? String(projectKey) : null;
  if (key && !(await store.projectByKey(orgId, key))) return fail(404, "not_found", "There is no such project in this organization.");
  const named = step ? String(step).trim() : null;
  if (named && !STEP.test(named)) return fail(400, "validation", "Name the step by its key, for example architecture.");
  if (named && !key) return fail(400, "validation", "Name the project of the step: ?project=<key>.");
  const phase = named ? STAGE_OF[named] ?? named : null;
  let at = null;
  if (asOf) {
    at = new Date(String(asOf));
    if (Number.isNaN(at.getTime())) return fail(400, "validation", "asOf is not a time.");
  }
  const actions = await capabilities(store, person.identity, { place, projectKey: key, phase }, { asOf: at });
  return { status: 200, body: { organization: { id: org.id, name: org.name }, project: key, step: named, asOf: at ? at.toISOString() : null, actions } };
}

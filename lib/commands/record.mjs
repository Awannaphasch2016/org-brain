// Plan W2-5: what the command layer reads to authorise a command, and the
// acted-for record it writes for each one, allowed or refused.
//
// The authority reads are the two mayDecide (lib/authority.mjs) makes for a
// platform action, over only the columns migration 051 lets the limited
// login read: who a person is and their roles. mayDecide itself decides.
//
// The acted-for record is the same class of record as a person's or a
// delegate agent's (acted_for_records, lib/acted-for.mjs): who acted (here a
// platform agent by name, through the cli channel), for whom (the person of
// record), on what authority, about what, what karant.ai did, the outcome
// and the request trace id. The limited login may INSERT it and not read it,
// so its id is made here, not returned by the database.
import { randomUUID } from "node:crypto";

const one = (result) => result.rows[0] ?? null;

// A store with the reads mayDecide makes for a platform action.
export function authorityStore(db) {
  return {
    async userByIdentity({ provider, tenant = "", externalId }) {
      if (provider === "orgbrain") return /^[0-9a-f-]{36}$/i.test(String(externalId ?? "")) ? one(await db.query("select id, display_name from users where id = $1", [externalId])) : null;
      return one(await db.query(
        "select u.id, u.display_name from external_identities e join users u on u.id = e.user_id where e.provider = $1 and e.tenant = $2 and e.external_id = $3",
        [provider, tenant ?? "", String(externalId ?? "")],
      ));
    },
    async rolesOf(userId, { orgId = null, projectId = null } = {}) {
      const rows = (await db.query(
        `select role, scope_type from role_assignments
          where user_id = $1
            and (scope_type = 'platform'
              or (scope_type = 'organization' and org_id = $2)
              or (scope_type = 'project' and org_id = $2 and project_id = $3))`,
        [userId, orgId, projectId],
      )).rows;
      const of = (scope) => rows.filter((row) => row.scope_type === scope).map((row) => row.role).sort();
      return { platform: of("platform"), organization: of("organization"), project: of("project") };
    },
  };
}

// The platform's own organisation, which a platform action's record belongs to.
export async function internalOrganizationId(db) {
  return one(await db.query("select id from organizations where type = 'internal' order by created_at, key limit 1", []))?.id ?? null;
}

// The insert of one acted-for record.
//   actor     { kind: "platform_agent", name } | { kind: "person", userId }
//   forUserId the person of record
//   authority own_right | none
//   outcome   allowed | refused (refusalCode then)
//   kind      decision, or effect (follows and effectState then)
export function actedForInsert({ id = randomUUID(), kind = "decision", follows = null, action, orgId, subject = {}, actor, forUserId, channel, authority, reason = null, execution, outcome, refusalCode = null, effectState = null, requestTraceId }) {
  const agent = actor.kind === "platform_agent";
  return {
    id,
    text: `insert into acted_for_records (id, kind, follows, action, org_id, subject, actor_kind, actor_user_id, platform_agent, channel, for_user_id,
                                          authority, reason, execution, outcome, refusal_code, effect_state, request_trace_id)
           values ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10, $11, $12, $13, $14::jsonb, $15, $16, $17, $18)`,
    params: [
      id, kind, follows, action, orgId, JSON.stringify(subject ?? {}), actor.kind, agent ? null : actor.userId, agent ? actor.name : null, channel, forUserId,
      authority, reason ? String(reason).trim().slice(0, 500) : null, JSON.stringify(execution ?? {}), outcome, outcome === "refused" ? String(refusalCode).slice(0, 80) : null, effectState,
      String(requestTraceId).slice(0, 200),
    ],
  };
}

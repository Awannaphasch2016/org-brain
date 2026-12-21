// Plan W2-5: what the command layer reads to authorise a command, and the
// acted-for record it writes for each one, allowed or refused.
//
// The authority reads are the two mayDecide (lib/authority.mjs) makes for a
// platform action, through the four functions migration 051 lets the limited
// login call (COMMAND_AUTHORITY_FUNCTIONS); it reads no identity, role or
// organisation table itself (CD-059). mayDecide itself decides.
//
// The acted-for record is the same class of record as a person's or a
// delegate agent's (acted_for_records, lib/acted-for.mjs): who acted (here a
// platform agent by name, through the cli channel), for whom (the person of
// record), on what authority, about what, what karant.ai did, the outcome
// and the request trace id. The limited login may INSERT it and not read it,
// so its id is made here, not returned by the database.
import { randomUUID } from "node:crypto";
import { ACCOUNT_KEY, hashAccountKey } from "../account-keys.mjs";
import { hashAgentKey } from "../agent-delegation.mjs";

const one = (result) => result.rows[0] ?? null;

// A store with the reads mayDecide makes for a platform action.
export function authorityStore(db) {
  return {
    async userByIdentity({ provider, tenant = "", externalId }) {
      if (provider === "orgbrain") {
        if (!/^[0-9a-f-]{36}$/i.test(String(externalId ?? ""))) return null;
        return one(await db.query("select command_user_exists($1::uuid) as found", [externalId]))?.found ? { id: externalId } : null;
      }
      const id = one(await db.query("select command_user_by_identity($1, $2, $3) as id", [provider, tenant ?? "", String(externalId ?? "")]))?.id ?? null;
      return id ? { id } : null;
    },
    async rolesOf(userId) {
      const roles = one(await db.query("select command_platform_roles($1::uuid) as roles", [userId]))?.roles ?? [];
      // Only platform roles are answered: the commands are platform actions.
      return { platform: [...roles].sort(), organization: [], project: [] };
    },
  };
}

// The platform's own organisation, which a platform action's record belongs to.
export async function internalOrganizationId(db) {
  return one(await db.query("select command_internal_org() as id", []))?.id ?? null;
}

// CD-072: a delegate agent's key (kag_<agent id>_<secret>, made on the Delegate
// agents page) -> { agentId, keyId, agentName, orgId, issuedBy } while it is
// live, else null. Only its hash leaves this process, through the function
// migration 057 lets the limited login call (COMMAND_KEY_FUNCTION).
const KEY = /^kag_([0-9a-f-]{36})_([A-Za-z0-9_-]{43})$/;
export async function agentByKey(db, key) {
  const match = String(key ?? "").trim().match(KEY);
  if (!match) return null;
  const row = one(await db.query("select agent_id, key_id, agent_name, org_id, issued_by from command_agent_by_key($1)", [hashAgentKey(match[0])]));
  if (!row || row.agent_id !== match[1]) return null;
  return { agentId: row.agent_id, keyId: row.key_id, agentName: row.agent_name, orgId: row.org_id, issuedBy: row.issued_by };
}

// CD-073: an account key (kob_<key id>_<secret>, minted on the person's
// account page) -> { keyId, userId, name } while it is live, else null.
// Only its hash leaves this process (COMMAND_ACCOUNT_KEY_FUNCTION).
export async function accountByKey(db, key) {
  const match = String(key ?? "").trim().match(ACCOUNT_KEY);
  if (!match) return null;
  const row = one(await db.query("select key_id, user_id, name from command_account_by_key($1)", [hashAccountKey(match[0])]));
  if (!row || row.key_id !== match[1]) return null;
  return { keyId: row.key_id, userId: row.user_id, name: row.name };
}

// The insert of one acted-for record.
//   actor     { kind: "platform_agent", name, agentId?, keyId?, accountKeyId? } | { kind: "person", userId }
//             (agentId and keyId for a delegate agent's key, accountKeyId for an account key)
//   forUserId the person of record
//   authority own_right | none
//   outcome   allowed | refused (refusalCode then)
//   kind      decision, or effect (follows and effectState then)
export function actedForInsert({ id = randomUUID(), kind = "decision", follows = null, action, orgId, subject = {}, actor, forUserId, channel, authority, reason = null, execution, outcome, refusalCode = null, effectState = null, requestTraceId }) {
  const agent = actor.kind === "platform_agent";
  return {
    id,
    text: `insert into acted_for_records (id, kind, follows, action, org_id, subject, actor_kind, actor_user_id, platform_agent, channel, for_user_id,
                                          authority, reason, execution, outcome, refusal_code, effect_state, request_trace_id, agent_id, agent_key_id, account_key_id)
           values ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10, $11, $12, $13, $14::jsonb, $15, $16, $17, $18, $19, $20, $21)`,
    params: [
      id, kind, follows, action, orgId, JSON.stringify(subject ?? {}), actor.kind, agent ? null : actor.userId, agent ? actor.name : null, channel, forUserId,
      authority, reason ? String(reason).trim().slice(0, 500) : null, JSON.stringify(execution ?? {}), outcome, outcome === "refused" ? String(refusalCode).slice(0, 80) : null, effectState,
      String(requestTraceId).slice(0, 200), agent ? actor.agentId ?? null : null, agent ? actor.keyId ?? null : null, agent ? actor.accountKeyId ?? null : null,
    ],
  };
}

// Plan W2-5: the command layer. The owner's direction: constrain what
// platform agents can do, not how they think. A platform agent changes the
// platform's data only through a named command, never with open SQL; each
// command goes the same way:
//
//   intent     the command and its input, checked (invalid_input)
//   connect    the limited login (lib/commands/db.mjs); missing, or not
//              limited, and nothing else happens
//   authorise  mayDecide (lib/authority.mjs) for the person the platform
//              agent acts for: the command's permission is one that person
//              must hold themselves. No second authority system.
//   rules      the command's own checks (does the subject exist, is it a
//              change); the database holds the rules no writer may skip
//              (append-only tables, retirements refused while anything open
//              refers to the subject)
//   effect     the command's inserts, in one transaction with its record
//   record     an acted-for record (acted_for_records): who acted (the
//              platform agent), for whom, on what authority, what it was
//              about, what karant.ai did, the outcome and the request trace
//              id. A refusal is recorded too, whenever the person is known.
//
// Every command answers with one envelope:
//   { ok: true, command, result } | { ok: false, command, error: { code, message } }
//
// There is no delete command, and no command takes SQL. Something is taken
// away only by retiring it (lib/commands/retire.mjs).
//
// Channels: the ob command line (scripts/ob.mjs) uses it now. Slack and the
// web can call runCommand with the same input and an actor of kind person
// (docs/commands.md says what is left to do for them).
//
// TODO(#691): once pull request #691 merges, wrap its calibration writes
// (evals/grader-calibration/label.mjs and run.mjs, through
// lib/calibration-sql.mjs) as commands here ("calibration label",
// "calibration record") instead of applying their SQL with psql.
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { mayDecide } from "../authority.mjs";
import { channelRequestTrace } from "../request-trace.mjs";
import { CommandError, experimentsDatabase, neonConnect, scrub, writerDatabase } from "./db.mjs";
import { experimentsInvalidate, experimentsRecord, experimentsReinstate, experimentsRuns } from "./experiments.mjs";
import { findingsLink, findingsList, findingsMark, findingsProposals, findingsRecord } from "./findings.mjs";
import { decisionsAdd, decisionsImport, decisionsList, decisionsRevise, decisionsSupersede } from "./decisions.mjs";
import { hypothesesLink, hypothesesList, hypothesesNew, hypothesesRescope, hypothesesShow } from "./hypotheses.mjs";
import { journalAdd, journalImport, journalList } from "./journal.mjs";
import { pricesAdd, pricesList } from "./prices.mjs";
import { promptsRecord, promptsShow } from "./prompts.mjs";
import { spendShow } from "./spend.mjs";
import { expiryNotice } from "../key-expiry.mjs";
import { accountByKey, actedForInsert, authorityStore, internalOrganizationId } from "./record.mjs";
import { retire } from "./retire.mjs";

// The registry: the only commands there are.
export const COMMANDS = Object.freeze(Object.fromEntries([pricesList, pricesAdd, experimentsRecord, experimentsRuns, experimentsInvalidate, experimentsReinstate, promptsRecord, promptsShow, hypothesesNew, hypothesesList, hypothesesShow, hypothesesLink, hypothesesRescope, findingsList, findingsRecord, findingsMark, findingsLink, findingsProposals, decisionsImport, decisionsList, decisionsAdd, decisionsRevise, decisionsSupersede, journalAdd, journalImport, journalList, spendShow, retire].map((command) => [command.name, command])));

const PLATFORM_AGENT = /^[a-z][a-z0-9-]{0,39}$/;
const KEY_REQUIRED = "ob takes no call without an account key (CD-077). Load yours from Doppler, project karant, config karant-token, secret OB_KEY_<YOUR NAME> (such as OB_KEY_ZOE), into OB_KEY. If you have none, ask the owner to mint one on their account page (Keys)";

// Who asks: { platformAgent: name } acting for { person: identity }, or a
// person acting themselves ({ person } alone, for Slack and the web). An
// identity is { provider, tenant, externalId }.
export function parsePerson(ref) {
  const text = String(ref ?? "").trim();
  const slack = text.match(/^slack:([^:]*):([^:]+)$/);
  if (slack) return { provider: "slack", tenant: slack[1], externalId: slack[2] };
  const web = text.match(/^orgbrain:([0-9a-f-]{36})$/i);
  if (web) return { provider: "orgbrain", tenant: "", externalId: web[1] };
  return null;
}

const ok = (command, result) => ({ ok: true, command, result });
const failed = (command, code, message) => ({ ok: false, command, error: { code, message } });

// A call that carries a key (actor.key, OB_KEY on the command line) is that
// key's. ob accepts only account keys (CD-075, owner, 21 Dec 2026: one way to
// make keys is easier for now; CD-073). A delegate agent's key (kag_…) is
// refused: platform agents are not delegate agents. Any other key that is not
// live is refused before anything is read or written.
async function keyActor(db, actor, authority) {
  const key = String(actor.key).trim();
  if (key.startsWith("kag_")) throw new CommandError("unauthenticated", "ob accepts only account keys (kob_…), not a delegate agent's key. Mint one on your account page (Keys) and store it where OB_KEY is read from");
  return accountKeyActor(db, actor, authority);
}

// CD-073: an account key, minted by a person on their account page and
// named for the platform agent that uses it. The person is the key's owner.
async function accountKeyActor(db, actor, authority) {
  const found = await accountByKey(db, actor.key);
  if (!found) throw new CommandError("unauthenticated", "the key is not accepted: it is unknown, revoked or expired. Mint a new one on your account page (Keys) and store it where OB_KEY is read from");
  if (actor.platformAgent && actor.platformAgent !== found.name) throw new CommandError("unknown_actor", `the key is ${found.name}'s, not ${actor.platformAgent}'s`);
  if (actor.person?.externalId) {
    const named = await authority.userByIdentity(actor.person);
    if (named?.id !== found.userId) throw new CommandError("unknown_actor", "the key acts for the person whose account it is on; leave --for (OB_FOR) out, or name that person");
  }
  return { platformAgent: found.name, person: { provider: "orgbrain", tenant: "", externalId: found.userId }, accountKeyId: found.keyId, keyExpiresAt: found.expiresAt ?? null };
}

// Runs one command. raw: { positional: [], options: {} } as a channel read it.
// ctx: { env, connect, actor: { platformAgent?, person, key? }, channel, requestTraceId?, now, readFile }
export async function runCommand(name, raw = {}, ctx = {}) {
  const env = ctx.env ?? process.env;
  const command = Object.hasOwn(COMMANDS, name) ? COMMANDS[name] : null;
  if (!command) return failed(name, "unknown_command", `there is no command "${name}". The commands: ${Object.keys(COMMANDS).join(", ")}. Nothing is changed or deleted except through them.`);
  const input = { positional: raw.positional ?? [], options: raw.options ?? {} };
  try {
    // CD-077 (owner, 21 Dec 2026): every platform agent has an account key,
    // so the ob command line takes no call without one: reads, dry runs and
    // spend show included (help is answered before this). A person acting
    // themselves on the web or in Slack is unchanged.
    if ((ctx.channel ?? "cli") === "cli" && !String(ctx.actor?.key ?? "").trim()) throw new CommandError("unauthenticated", KEY_REQUIRED);
    const args = command.parse(input, { env, now: ctx.now ?? (() => new Date()), readFile: ctx.readFile ?? ((path) => readFileSync(path, "utf8")), readDir: ctx.readDir ?? ((path) => readdirSync(path)) });
    if (command.write && args.dryRun) return ok(name, { dryRun: true, ...command.preview(args) });
    // A read that needs no database (spend show reads OpenRouter, CD-074) connects to none.
    if (command.database === false) return ok(name, await command.read(null, args, { env, fetch: ctx.fetch ?? globalThis.fetch }));
    const db = await writerDatabase({ env, connect: ctx.connect ?? neonConnect });
    const actor = ctx.actor?.key ? await keyActor(db, ctx.actor, authorityStore(db)) : ctx.actor;
    const external = command.external === "experiments" ? await experimentsDatabase({ env, connect: ctx.connect ?? neonConnect }) : null;
    // CD-076: a key that expires soon says so in every answer it is used for.
    const notice = actor?.accountKeyId ? expiryNotice({ what: `The account key "${actor.platformAgent}"`, expiresAt: actor.keyExpiresAt, todo: `Tell the owner: roll it over on their account page (Keys) and save the new key in Doppler (config karant-token) as OB_KEY_${String(actor.platformAgent).toUpperCase().replace(/-/g, "_")}.` }) : null;
    const answer = command.write ? await write(name, command, args, { ...ctx, actor, db, external }) : ok(name, await command.read(db, args, { external, actor }));
    return notice ? { ...answer, notice } : answer;
  } catch (error) {
    if (error instanceof CommandError) return failed(name, error.code, scrub(error.message, env));
    return failed(name, "failed", scrub(error instanceof Error ? error.message : error, env));
  }
}

async function write(name, command, args, ctx) {
  const { db, external } = ctx;
  const channel = ctx.channel ?? "cli";
  const agentName = ctx.actor?.platformAgent ?? null;
  if (agentName !== null && !PLATFORM_AGENT.test(agentName)) throw new CommandError("unknown_actor", `"${agentName}" is not a platform agent's name (lowercase letters, digits and dashes)`);
  if (channel === "cli" && agentName === null) throw new CommandError("unknown_actor", "name the platform agent that runs the command: --agent <name> or AGENTCTL_AGENT");
  const person = ctx.actor?.person ?? null;
  if (!person?.externalId) throw new CommandError("unknown_actor", "name the person the command is for: --for slack:<team>:<user> or --for orgbrain:<user id> (or OB_FOR)");

  const permission = command.permission(args);
  const authority = authorityStore(db);
  const decided = await mayDecide(authority, person, permission, {});
  const user = decided.user ?? (await authority.userByIdentity(person));
  const orgId = await internalOrganizationId(db);
  const requestTraceId = ctx.requestTraceId ?? channelRequestTrace(channel);
  const base = {
    action: command.action(args),
    orgId,
    subject: command.subject(args),
    actor: agentName ? { kind: "platform_agent", name: agentName, agentId: ctx.actor?.agentId ?? null, keyId: ctx.actor?.keyId ?? null, accountKeyId: ctx.actor?.accountKeyId ?? null } : { kind: "person", userId: user?.id ?? null },
    forUserId: user?.id ?? null,
    channel,
    reason: args.reason ?? null,
    requestTraceId,
  };
  const execution = { by: "karant.ai", command: name, permission, effect: command.effect, check: "mayDecide for the person of record, then the command's rules" };

  // A refusal is recorded when there is someone to record it for.
  const refuse = async (code, message) => {
    let recorded = null;
    if (base.forUserId && base.orgId) {
      const row = actedForInsert({ ...base, authority: "none", execution: { ...execution, refused: message }, outcome: "refused", refusalCode: code });
      await db.transaction([row]);
      recorded = row.id;
    }
    return { ...failed(name, code, message), actedForRecord: recorded, requestTraceId };
  };

  if (!decided.allowed) return refuse("not_allowed", `not allowed: ${decided.reason}. A platform agent may only run a command its person may take themselves.`);
  if (!orgId) return refuse("no_internal_organization", "the platform has no internal organisation to record the command in");
  const refusal = command.check ? await command.check({ db, external }, args, { actor: ctx.actor }) : null;
  if (refusal) return refuse(refusal.code, refusal.message);

  const recordId = randomUUID();
  const decision = actedForInsert({ ...base, id: recordId, authority: "own_right", execution: { ...execution, via: decided.via ?? null }, outcome: "allowed" });
  const done = (extra = {}) => ({ ...ok(name, { ...command.result(args), ...extra }), actedForRecord: recordId, requestTraceId });

  // An effect in the platform's database: one transaction with its record.
  if (command.statements) {
    try {
      await db.transaction([decision, ...command.statements(args, { recordId, actor: ctx.actor })]);
    } catch (error) {
      const known = command.refusedBy?.(error);
      if (known) return refuse(known.code, known.message);
      throw error;
    }
    // A command that keeps files equal to what it recorded writes them now,
    // from the recorded text (decisions, CD-071 step 3).
    if (command.written) {
      const writeFile = ctx.writeFile ?? ((path, text) => writeFileSync(path, text, "utf8"));
      try {
        return done(await command.written(args)({ writeFile }));
      } catch (error) {
        throw new CommandError("file_not_written", `recorded in the database (acted-for record ${recordId}), but the file was not written: ${error instanceof Error ? error.message : error}. Write it from the database's current version`);
      }
    }
    return done();
  }

  // An effect elsewhere: the record first (written before the effect), then
  // the effect, then a record of whether it happened.
  await db.transaction([decision]);
  const effect = (state, detail) => actedForInsert({ ...base, kind: "effect", follows: recordId, authority: "own_right", execution: { by: "karant.ai", effect: command.effect, ...(detail ? { detail: String(detail).slice(0, 300) } : {}) }, outcome: "allowed", effectState: state });
  try {
    await command.apply(external, args, { recordId, person });
  } catch (error) {
    await db.transaction([effect("failed", scrub(error instanceof Error ? error.message : error, ctx.env ?? process.env))]);
    const known = command.refusedBy?.(error);
    return { ...failed(name, known?.code ?? "effect_failed", known?.message ?? `the effect failed: ${scrub(error instanceof Error ? error.message : error, ctx.env ?? process.env)}`), actedForRecord: recordId, requestTraceId };
  }
  await db.transaction([effect("confirmed")]);
  return done();
}

// What `ob help` lists.
export function commandList() {
  return Object.values(COMMANDS).map((command) => ({
    command: command.name,
    summary: command.summary,
    // Advice on using the command well, where it has any; never checked.
    ...(command.guidance ? { guidance: [...command.guidance] } : {}),
    writes: command.write === true,
    positional: [...(command.positional ?? [])],
    options: command.options.map((option) => ({ name: `--${option.name}`, required: option.required === true, flag: option.flag === true, ...(option.many ? { many: true } : {}), help: option.help })),
  }));
}

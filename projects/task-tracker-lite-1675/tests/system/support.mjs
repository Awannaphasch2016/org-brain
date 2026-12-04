// Shared set-up for the system tests. The product is driven through its public entry points:
// the task and account services (what every page and server action calls), the session gate
// (middleware decision, getActor decision, session end, sign-in check), the presenter (what a
// page shows for a result) and the seed plan (what the build seeds). Storage is the product's
// in-memory repository, which implements the same port as the Postgres one.
import assert from 'node:assert/strict';
import { createMemoryRepository } from '../../src/lib/repo/memory.js';
import { createTaskService } from '../../src/lib/services/tasks.js';
import { createAccountService } from '../../src/lib/services/accounts.js';
import { planSeed } from '../../src/lib/domain/seedPlan.js';
import { decideActor, signInAllowed } from '../../src/lib/domain/session.js';

// A product instance: one store, services bound to it. restart() gives fresh service objects
// over the same store, as a restarted server process does over the same database.
export function product(repo = createMemoryRepository()) {
  return {
    repo,
    tasks: createTaskService(repo),
    accounts: createAccountService(repo),
    restart() {
      return product(repo);
    },
  };
}

// The build step of the project check: DEMO_SIGN_IN=1 seeds Admin One, Member A and Member B.
export async function seededProduct(env = { DEMO_SIGN_IN: '1' }) {
  const p = product();
  const plan = planSeed({ env, accountCount: 0 });
  assert.equal(plan.ok, true);
  for (const a of plan.demoAccounts) {
    await p.repo.withTransaction(async (tx) => {
      const row = await tx.insertAccount(a);
      await tx.insertAccountChange({ actorAccountId: null, targetAccountId: row.id, change: 'created', detail: { source: 'demo-seed' } });
    });
  }
  return p;
}

// Sign-in as the auth layer does it: the account must exist and be Active (FR-003).
// Returns a session { email, signedInAt } or null (no session; "You do not have access").
// In production signedInAt and sessions_valid_after come from one clock, the database's. The
// in-memory store stamps times with max(Date.now(), last + 1 ms), which can run ahead of
// Date.now(); so sign-in waits until real time has passed every time the store stamped, then
// uses Date.now(). Later stamps by the store are then never earlier than this sign-in.
async function storeNow(p) {
  const accounts = await p.repo.withTransaction((tx) => tx.listAccounts());
  let latest = 0;
  for (const a of accounts) {
    for (const v of [a.updatedAt, a.createdAt, a.sessionsValidAfter]) if (v) latest = Math.max(latest, new Date(v).getTime());
  }
  while (Date.now() <= latest) await new Promise((r) => setTimeout(r, 1));
  return new Date(Date.now());
}

export async function signIn(p, email) {
  const account = await p.repo.withTransaction((tx) => tx.findAccountByEmail(String(email).toLowerCase()));
  if (!signInAllowed(account)) return null;
  return { email: account.email, signedInAt: await storeNow(p) };
}

// One request with a session, as getActor() decides it: the account is read fresh on every
// request; a session from before a disable is no longer valid (sessions_valid_after >= signedInAt).
export async function request(p, session) {
  if (!session) return { kind: 'signin' };
  const a = await p.repo.withTransaction((tx) => tx.findAccountByEmail(session.email));
  const row = a && {
    id: a.id,
    email: a.email,
    displayName: a.displayName,
    role: a.role,
    status: a.status,
    sessionRevoked: a.sessionsValidAfter != null && new Date(a.sessionsValidAfter) >= new Date(session.signedInAt),
  };
  return decideActor(row);
}

// The actor for a session, failing the test when the gate would not let the request through.
export async function actorOf(p, session) {
  const d = await request(p, session);
  assert.equal(d.kind, 'actor', `expected an actor, got ${d.kind}`);
  return d.actor;
}

export async function accountByName(p, displayName) {
  const all = await p.repo.withTransaction((tx) => tx.listAccounts());
  const a = all.find((x) => x.displayName === displayName);
  assert.ok(a, `no account named ${displayName}`);
  return a;
}

export async function state(p) {
  return p.repo.withTransaction(async (tx) => {
    const accounts = await tx.listAccounts();
    const changes = [];
    for (const a of accounts) changes.push(...(await tx.listAccountChanges(a.id)));
    return { tasks: await tx.listTasks({}), accounts, changes };
  });
}

// Runs fn and asserts it was refused with the code (and message) given and that nothing stored changed.
export async function refused(p, code, fn, message) {
  const before = await state(p);
  const r = await fn();
  assert.equal(r.ok, false, `expected a ${code} refusal`);
  assert.equal(r.code, code);
  if (message) assert.equal(r.message, message);
  assert.deepEqual(await state(p), before, 'a refusal changed stored data');
  return r;
}

export function ok(r) {
  assert.equal(r.ok, true, `expected success, got ${r.code}: ${r.message}`);
  return r.value;
}

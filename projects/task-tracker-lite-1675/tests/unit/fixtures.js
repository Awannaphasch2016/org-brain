// Shared set-up for service tests: an in-memory repository with named accounts.
import { createMemoryRepository } from '../../src/lib/repo/memory.js';

export async function world(names = { admin: 'administrator', a: 'member', b: 'member', c: 'member' }) {
  const repo = createMemoryRepository();
  const people = {};
  for (const [key, role] of Object.entries(names)) {
    const row = await repo.withTransaction((t) =>
      t.insertAccount({ email: `${key}@demo.test`, displayName: `Person ${key.toUpperCase()}`, role }));
    people[key] = { id: row.id, role, status: 'active', displayName: row.displayName, email: row.email };
  }
  return { repo, people };
}

export async function disable(repo, id) {
  const acc = await repo.withTransaction((t) => t.findAccountById(id));
  await repo.withTransaction((t) => t.updateAccountIfVersion(id, acc.version, { status: 'disabled', invalidateSessions: true }));
}

export const snapshot = (repo) => repo.withTransaction(async (t) => ({
  tasks: await t.listTasks({}),
  accounts: await t.listAccounts(),
}));

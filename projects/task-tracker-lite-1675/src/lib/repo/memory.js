// C-004: in-memory repository for unit tests. Plain module, no packages.
// Transactions run one at a time (like SERIALIZABLE); a failed attempt restores the
// state from before it, and withTransaction retries on 40P01 and 40001 up to 3 attempts.
import { DuplicateEmailError, runWithRetry } from './errors.js';
import { compareByDisplayName } from './port.js';

function summary(account) {
  return account ? { id: account.id, displayName: account.displayName, status: account.status } : null;
}

export function createMemoryRepository() {
  let state = { accounts: [], tasks: [], changes: [], nextId: { account: 1, task: 1, change: 1 } };
  let lastTime = 0;
  let queue = Promise.resolve();
  const faults = [];
  const stats = { attempts: 0, commits: 0, rollbacks: 0 };

  function now() {
    lastTime = Math.max(Date.now(), lastTime + 1);
    return new Date(lastTime);
  }
  const copy = (row) => (row ? structuredClone(row) : null);
  const accountById = (id) => state.accounts.find((a) => a.id === Number(id)) ?? null;

  function withNames(task) {
    if (!task) return null;
    return { ...copy(task), creator: summary(accountById(task.creatorId)), assignee: summary(accountById(task.assigneeId)) };
  }

  const tx = {
    async findTask(id) {
      return withNames(state.tasks.find((t) => t.id === Number(id)));
    },
    async listTasks({ assigneeId, status } = {}) {
      return state.tasks
        .filter((t) => (assigneeId == null || t.assigneeId === Number(assigneeId)) && (!status || t.status === status))
        .sort((a, b) => b.createdAt - a.createdAt || b.id - a.id)
        .map(withNames);
    },
    async insertTask({ title, description = '', creatorId, assigneeId = null }) {
      const t = now();
      const row = {
        id: state.nextId.task++, title, description, status: 'todo',
        creatorId: Number(creatorId), assigneeId: assigneeId == null ? null : Number(assigneeId),
        version: 1, createdAt: t, updatedAt: t,
      };
      state.tasks.push(row);
      return withNames(row);
    },
    async updateTaskIfVersion(id, version, changes) {
      const row = state.tasks.find((t) => t.id === Number(id));
      if (!row || row.version !== Number(version)) return null;
      for (const key of ['title', 'description', 'status']) if (key in changes) row[key] = changes[key];
      if ('assigneeId' in changes) row.assigneeId = changes.assigneeId == null ? null : Number(changes.assigneeId);
      row.version += 1;
      row.updatedAt = now();
      return withNames(row);
    },
    async deleteTask(id) {
      const before = state.tasks.length;
      state.tasks = state.tasks.filter((t) => t.id !== Number(id));
      return state.tasks.length < before;
    },
    async findAccountById(id) {
      return copy(accountById(id));
    },
    async findAccountByEmail(email) {
      return copy(state.accounts.find((a) => a.email === String(email).toLowerCase()));
    },
    async listAccounts() {
      return state.accounts.map(copy).sort(compareByDisplayName);
    },
    async listActiveAccounts() {
      return state.accounts.filter((a) => a.status === 'active').map(copy).sort(compareByDisplayName);
    },
    async lockTargetAndActiveAdministrators(id) {
      return {
        target: copy(accountById(id)),
        activeAdministrators: state.accounts
          .filter((a) => a.role === 'administrator' && a.status === 'active')
          .sort((a, b) => a.id - b.id)
          .map(copy),
      };
    },
    async insertAccount({ email, displayName, role }) {
      const lower = String(email).toLowerCase();
      if (state.accounts.some((a) => a.email === lower)) throw new DuplicateEmailError(lower);
      const t = now();
      const row = {
        id: state.nextId.account++, email: lower, displayName, role, status: 'active',
        version: 1, sessionsValidAfter: null, createdAt: t, updatedAt: t,
      };
      state.accounts.push(row);
      return copy(row);
    },
    async updateAccountIfVersion(id, version, changes) {
      const row = accountById(id);
      if (!row || row.version !== Number(version)) return null;
      for (const key of ['displayName', 'role', 'status']) if (key in changes) row[key] = changes[key];
      const t = now();
      if (changes.invalidateSessions) row.sessionsValidAfter = t;
      row.version += 1;
      row.updatedAt = t;
      return copy(row);
    },
    async insertAccountChange({ actorAccountId = null, targetAccountId, change, detail = {} }) {
      const row = {
        id: state.nextId.change++, actorAccountId: actorAccountId == null ? null : Number(actorAccountId),
        targetAccountId: Number(targetAccountId), change, detail: structuredClone(detail), changedAt: now(),
      };
      state.changes.push(row);
      return copy(row);
    },
    async listAccountChanges(targetAccountId) {
      return state.changes.filter((c) => c.targetAccountId === Number(targetAccountId)).map(copy);
    },
  };
  Object.freeze(tx);

  async function attemptOnce(fn) {
    stats.attempts += 1;
    const snapshot = structuredClone(state);
    try {
      const result = await fn(tx);
      if (faults.length) {
        const code = faults.shift();
        throw Object.assign(new Error(`simulated ${code}`), { code });
      }
      stats.commits += 1;
      return result;
    } catch (err) {
      state = snapshot; // roll back
      stats.rollbacks += 1;
      throw err;
    }
  }

  function withTransaction(fn) {
    const run = queue.then(() => runWithRetry(() => attemptOnce(fn)));
    queue = run.catch(() => {});
    return run;
  }

  return {
    withTransaction,
    // Test helpers, not part of the port.
    injectFault(code, times = 1) {
      for (let i = 0; i < times; i += 1) faults.push(code);
    },
    stats,
  };
}

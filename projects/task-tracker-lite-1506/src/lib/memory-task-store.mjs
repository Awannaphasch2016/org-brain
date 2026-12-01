// In-memory task store with the I-2 interface, for unit tests. `failWith(code)` makes every
// call reject with an error carrying `code` (FR-023 tests); `failWith(null)` restores it.
import { randomUUID } from 'node:crypto';

export function createMemoryTaskStore({ now = () => new Date() } = {}) {
  const rows = new Map();
  let failure = null;
  let lastTime = 0;
  const calls = { insert: 0, list: 0, get: 0, update: 0, updateStatus: 0, remove: 0 };

  const copy = (t) => (t ? { ...t, createdAt: new Date(t.createdAt.getTime()) } : null);
  function enter(name) {
    calls[name] += 1;
    if (failure) {
      throw Object.assign(new Error(`store unavailable (${failure})`), { code: failure });
    }
  }
  function stamp() {
    // Strictly increasing times, like distinct now() values of separate statements.
    let t = now().getTime();
    if (t <= lastTime) t = lastTime + 1;
    lastTime = t;
    return new Date(t);
  }

  return {
    calls,
    failWith(code) {
      failure = code ?? null;
    },
    snapshot() {
      return [...rows.values()].map(copy);
    },
    async insert({ title, description, status }) {
      enter('insert');
      const task = { id: randomUUID(), title, description, status, createdAt: stamp() };
      rows.set(task.id, task);
      return copy(task);
    },
    async list() {
      enter('list');
      return [...rows.values()]
        .sort((a, b) => b.createdAt - a.createdAt || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0))
        .map(copy);
    },
    async get(id) {
      enter('get');
      return copy(rows.get(id));
    },
    async update(id, { title, description }) {
      enter('update');
      const t = rows.get(id);
      if (!t) return null;
      t.title = title;
      t.description = description;
      return copy(t);
    },
    async updateStatus(id, status) {
      enter('updateStatus');
      const t = rows.get(id);
      if (!t) return null;
      t.status = status;
      return copy(t);
    },
    async remove(id) {
      enter('remove');
      return rows.delete(id);
    },
  };
}

// In-memory session store with the I-3 interface, for unit tests. `failWith(code)` makes
// every call reject with an error carrying `code`.
export function createMemorySessionStore() {
  const rows = new Map();
  let failure = null;
  const calls = { create: 0, find: 0, remove: 0, removeOlderThan: 0 };
  function enter(name) {
    calls[name] += 1;
    if (failure) throw Object.assign(new Error(`session store unavailable (${failure})`), { code: failure });
  }
  return {
    rows,
    calls,
    failWith(code) {
      failure = code ?? null;
    },
    async create({ tokenHash, accountEmail, createdAt }) {
      enter('create');
      rows.set(tokenHash, { tokenHash, accountEmail, createdAt: new Date(createdAt) });
    },
    async find(tokenHash) {
      enter('find');
      const s = rows.get(tokenHash);
      return s ? { ...s } : null;
    },
    async remove(tokenHash) {
      enter('remove');
      rows.delete(tokenHash);
    },
    async removeOlderThan(cutoff) {
      enter('removeOlderThan');
      let n = 0;
      for (const [k, s] of rows) {
        if (s.createdAt < new Date(cutoff)) {
          rows.delete(k);
          n += 1;
        }
      }
      return n;
    },
  };
}

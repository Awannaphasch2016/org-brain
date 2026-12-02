// A recording stand-in for a pg Client, enough for the migration runner and the seed.
// It keeps schema_migrations and accounts in memory and fails a statement on request.
export function createFakeClient({ failOn } = {}) {
  const log = [];
  const state = { migrations: new Set(), accounts: [], changes: [], locked: false, inTx: false, pending: null };
  let nextId = 1;

  async function query(text, params = []) {
    const sql = String(text).trim();
    log.push({ sql, params });
    if (failOn && failOn(sql)) throw Object.assign(new Error('simulated failure'), { code: 'XX000' });
    if (/^SELECT pg_advisory_lock/i.test(sql)) { state.locked = true; return { rows: [] }; }
    if (/^SELECT pg_advisory_unlock/i.test(sql)) { state.locked = false; return { rows: [] }; }
    if (/^BEGIN/i.test(sql)) {
      state.inTx = true;
      state.pending = { migrations: new Set(state.migrations), accounts: structuredClone(state.accounts), changes: structuredClone(state.changes) };
      return { rows: [] };
    }
    if (/^COMMIT/i.test(sql)) { state.inTx = false; state.pending = null; return { rows: [] }; }
    if (/^ROLLBACK/i.test(sql)) {
      if (state.pending) Object.assign(state, { migrations: state.pending.migrations, accounts: state.pending.accounts, changes: state.pending.changes });
      state.inTx = false; state.pending = null;
      return { rows: [] };
    }
    if (/^SELECT name FROM schema_migrations/i.test(sql)) return { rows: [...state.migrations].map((name) => ({ name })) };
    if (/^INSERT INTO schema_migrations/i.test(sql)) { state.migrations.add(params[0]); return { rows: [] }; }
    if (/^SELECT count\(\*\)/i.test(sql)) return { rows: [{ count: String(state.accounts.length) }] };
    if (/^INSERT INTO accounts/i.test(sql)) {
      const [email, displayName, role] = params;
      if (state.accounts.some((a) => a.email === email)) {
        if (/ON CONFLICT/i.test(sql)) return { rows: [] };
        throw Object.assign(new Error('duplicate'), { code: '23505' });
      }
      const row = { id: nextId++, email, display_name: displayName, role, status: 'active' };
      state.accounts.push(row);
      return { rows: [{ id: row.id }] };
    }
    if (/^INSERT INTO account_changes/i.test(sql)) {
      state.changes.push({ target: params[0], detail: params[1] });
      return { rows: [] };
    }
    return { rows: [] }; // DDL and anything else
  }

  return { query, log, state };
}

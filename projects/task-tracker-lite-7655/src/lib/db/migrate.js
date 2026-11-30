// Applies pending migrations in version order. Each migration and its bookkeeping row are
// committed together, so a failed migration leaves the schema as it was.
import { SQL } from './statements.js';
import { MIGRATIONS } from './migrations.js';

export async function migrate(client, migrations = MIGRATIONS) {
  await client.query(SQL.CREATE_MIGRATIONS_TABLE);
  const { rows } = await client.query(SQL.SELECT_APPLIED_MIGRATIONS);
  const applied = new Set(rows.map((row) => Number(row.version)));
  const ran = [];
  for (const migration of [...migrations].sort((a, b) => a.version - b.version)) {
    if (applied.has(migration.version)) continue;
    await client.query(SQL.BEGIN);
    try {
      await client.query(migration.sql);
      await client.query(SQL.INSERT_APPLIED_MIGRATION, [migration.version, migration.name]);
      await client.query(SQL.COMMIT);
    } catch (error) {
      await client.query(SQL.ROLLBACK);
      throw error;
    }
    ran.push(migration.version);
  }
  return ran;
}

// Provisioning step (C-006, I-08): runs at deploy before `next build`.
// Applies migrations, then reconciles the single account from the scope's environment:
//   no account                      -> create id = 1 with a new salt and scrypt hash
//   same email, same password       -> nothing changes (idempotent)
//   same email, different password  -> new hash, every session ended (one statement)
//   different email                 -> fail the deploy, change nothing (the email never changes)
//   ACCOUNT_REMOVE=true             -> delete the account; sessions go by cascade
// It never reads or writes the task table (FR-023).
import { SQL } from './db/statements.js';
import { migrate } from './db/migrate.js';
import { createDataAccess } from './db/data.js';
import { hashPassword, verifyPassword } from './auth/password.js';
import { normalize, sameEmail } from './auth/credentials.js';

export const PROVISIONING_LOCK_ID = 7655;

export class ProvisioningError extends Error {}

export async function reconcileAccount(data, env) {
  if (normalize(env.ACCOUNT_REMOVE).toLowerCase() === 'true') {
    const removed = await data.deleteAccount();
    return removed ? 'removed' : 'absent';
  }

  const email = normalize(env.ACCOUNT_EMAIL);
  const password = normalize(env.ACCOUNT_PASSWORD);
  if (!email || !password) {
    throw new ProvisioningError('ACCOUNT_EMAIL and ACCOUNT_PASSWORD must both be set for this environment scope');
  }

  const account = await data.getAccount();
  if (!account) {
    await data.insertAccount(email, await hashPassword(password));
    return 'created';
  }
  if (!sameEmail(account.email, email)) {
    throw new ProvisioningError(
      'ACCOUNT_EMAIL differs from the stored account email. The email cannot be changed; nothing was changed.',
    );
  }
  if (await verifyPassword(password, account.passwordHash)) return 'unchanged';
  await data.changePassword(await hashPassword(password));
  return 'password-changed';
}

/** Runs the whole step on one connection, serialised against concurrent deploys. */
export async function runProvisioning(client, env) {
  await client.query(SQL.ADVISORY_LOCK, [PROVISIONING_LOCK_ID]);
  try {
    const migrated = await migrate(client);
    const account = await reconcileAccount(createDataAccess(client), env);
    return { migrated, account };
  } finally {
    await client.query(SQL.ADVISORY_UNLOCK, [PROVISIONING_LOCK_ID]);
  }
}

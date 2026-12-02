// C-003: account service. Plain module; the repository is passed in.
// Every change: permission, validation, then in one transaction: lock the target and every Active
// Administrator (id order), NOT_FOUND, STALE on version, the last-Administrator rule (FR-010),
// update with version increment, and the account change record (NFR-009).
// There is no delete and no email change (FR-011, FR-012).
import { can } from '../domain/permissions.js';
import { messages, fieldMessages, roleLabels, accountStatusLabels } from '../domain/messages.js';
import { validateAccountInput, validateDisplayName, validateRole, toId, toVersion } from '../domain/validation.js';
import { DuplicateEmailError, RetryExhaustedError } from '../repo/errors.js';
import { compareByDisplayName } from '../repo/port.js';
import { ok, forbidden, validation, notFound, lastAdmin, stale } from './result.js';

export function toAccountView(a) {
  return {
    id: a.id,
    email: a.email,
    displayName: a.displayName,
    role: a.role,
    roleLabel: roleLabels[a.role],
    status: a.status,
    statusLabel: accountStatusLabels[a.status],
    version: a.version,
  };
}

const accountGone = () => notFound(messages.accountNotFound);
const emailTaken = () => validation({ email: fieldMessages.emailTaken });

export function createAccountService(repo) {
  async function currentOrGone(id) {
    const current = await repo.withTransaction((tx) => tx.findAccountById(id));
    return current ? stale(messages.accountStale, toAccountView(current)) : accountGone();
  }

  // decide(target) -> { changes, record } where record is the account change to write, or null.
  async function change(actor, rawId, rawVersion, action, decide, { removesAdministrator }) {
    if (!can(actor, action)) return forbidden();
    const id = toId(rawId);
    if (!id) return accountGone();
    const version = toVersion(rawVersion);
    try {
      return await repo.withTransaction(async (tx) => {
        const { target, activeAdministrators } = await tx.lockTargetAndActiveAdministrators(id);
        if (!target) return accountGone();
        if (target.version !== version) return stale(messages.accountStale, toAccountView(target));
        if (removesAdministrator(target)) {
          const isActiveAdmin = activeAdministrators.some((a) => a.id === target.id);
          if (isActiveAdmin && activeAdministrators.length <= 1) return lastAdmin();
        }
        const { changes, record } = decide(target);
        if (!changes) return ok(toAccountView(target)); // nothing to change
        const updated = await tx.updateAccountIfVersion(id, version, changes);
        if (!updated) return stale(messages.accountStale, toAccountView(target));
        if (record) await tx.insertAccountChange({ actorAccountId: actor.id, targetAccountId: id, ...record });
        return ok(toAccountView(updated));
      });
    } catch (err) {
      if (err instanceof RetryExhaustedError) return currentOrGone(id);
      throw err;
    }
  }

  const never = () => false;

  return {
    async listAccounts(actor) {
      if (!can(actor, 'viewAccounts')) return forbidden();
      const rows = await repo.withTransaction((tx) => tx.listAccounts());
      return ok([...rows].sort(compareByDisplayName).map(toAccountView));
    },

    async getAccount(actor, rawId) {
      if (!can(actor, 'viewAccounts')) return forbidden();
      const id = toId(rawId);
      if (!id) return accountGone();
      const a = await repo.withTransaction((tx) => tx.findAccountById(id));
      return a ? ok(toAccountView(a)) : accountGone();
    },

    async createAccount(actor, input = {}) {
      if (!can(actor, 'createAccount')) return forbidden();
      const v = validateAccountInput(input);
      if (!v.ok) return validation(v.errors);
      try {
        return await repo.withTransaction(async (tx) => {
          if (await tx.findAccountByEmail(v.value.email)) return emailTaken();
          const created = await tx.insertAccount(v.value);
          await tx.insertAccountChange({ actorAccountId: actor.id, targetAccountId: created.id, change: 'created', detail: {} });
          return ok(toAccountView(created));
        });
      } catch (err) {
        // Two creations raced past the check; the unique index refused the second.
        if (err instanceof DuplicateEmailError) return emailTaken();
        if (err instanceof RetryExhaustedError) return { ok: false, code: 'STALE', message: messages.accountStale };
        throw err;
      }
    },

    async renameAccount(actor, id, version, displayName) {
      if (!can(actor, 'renameAccount')) return forbidden();
      const v = validateDisplayName(displayName);
      if (!v.ok) return validation({ displayName: v.error });
      return change(actor, id, version, 'renameAccount',
        (t) => ({ changes: t.displayName === v.value ? null : { displayName: v.value }, record: null }),
        { removesAdministrator: never });
    },

    async changeRole(actor, id, version, role) {
      if (!can(actor, 'changeRole')) return forbidden();
      const v = validateRole(role);
      if (!v.ok) return validation({ role: v.error });
      return change(actor, id, version, 'changeRole',
        (t) => (t.role === v.value
          ? { changes: null }
          : { changes: { role: v.value }, record: { change: 'role_changed', detail: { from: t.role, to: v.value } } }),
        { removesAdministrator: (t) => t.role === 'administrator' && v.value === 'member' });
    },

    disableAccount(actor, id, version) {
      return change(actor, id, version, 'disableAccount',
        (t) => (t.status === 'disabled'
          ? { changes: null }
          : { changes: { status: 'disabled', invalidateSessions: true }, record: { change: 'disabled', detail: {} } }),
        { removesAdministrator: (t) => t.role === 'administrator' && t.status === 'active' });
    },

    enableAccount(actor, id, version) {
      return change(actor, id, version, 'enableAccount',
        (t) => (t.status === 'active'
          ? { changes: null }
          : { changes: { status: 'active' }, record: { change: 'enabled', detail: {} } }),
        { removesAdministrator: never });
    },
  };
}

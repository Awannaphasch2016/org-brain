// C-004: the repository port. Both implementations (memory.js, pg.js) give withTransaction(fn)
// a transaction object with exactly these functions. No function deletes an account or purges
// tasks; the only delete is deleteTask, used by an Administrator's confirmed deletion (NFR-007).

export const TRANSACTION_FUNCTIONS = Object.freeze([
  'findTask', // (id) -> task with creator and assignee summaries, or null
  'listTasks', // ({assigneeId?, status?}) -> tasks, created time descending then id descending
  'insertTask', // ({title, description, creatorId, assigneeId}) -> task (status todo, version 1)
  'updateTaskIfVersion', // (id, version, {title?, description?, status?, assigneeId?}) -> task or null
  'deleteTask', // (id) -> true when a row was deleted
  'findAccountById', // (id, {share?}) -> account or null; share locks the row FOR SHARE
  'findAccountByEmail', // (email) -> account or null
  'listAccounts', // () -> every account
  'listActiveAccounts', // () -> Active accounts, by lower-cased display name then id
  'lockTargetAndActiveAdministrators', // (id) -> {target, activeAdministrators}, rows locked FOR UPDATE in id order
  'insertAccount', // ({email, displayName, role}) -> account (Active, version 1); raises DuplicateEmailError
  'updateAccountIfVersion', // (id, version, {displayName?, role?, status?, invalidateSessions?}) -> account or null
  'insertAccountChange', // ({actorAccountId, targetAccountId, change, detail}) -> record
  'listAccountChanges', // (targetAccountId) -> records, oldest first (read only; no screen uses it)
]);

// Sorting rule shared by both implementations and the account service (FR-006).
export function compareByDisplayName(a, b) {
  const x = a.displayName.toLowerCase();
  const y = b.displayName.toLowerCase();
  if (x < y) return -1;
  if (x > y) return 1;
  return Number(a.id) - Number(b.id);
}

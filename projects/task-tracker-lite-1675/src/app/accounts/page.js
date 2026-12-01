// C-006: account list for Administrators (FR-006). A Member sees the refusal and no account data.
import { getActor, services } from '../../lib/server/actor.js';
import Shell from '../../components/Shell.js';

export const metadata = { title: 'Accounts - Task Tracker Lite' };

export default async function AccountsPage() {
  const actor = await getActor();
  const { accounts } = await services();
  const result = await accounts.listAccounts(actor);

  return (
    <Shell actor={actor}>
      <h1>Accounts</h1>
      {!result.ok ? (
        <p role="alert" className="notice error">{result.message}</p>
      ) : (
        <>
          <p><a href="/accounts/new">New account</a></p>
          <table>
            <caption className="visually-hidden">Accounts, by display name</caption>
            <thead>
              <tr>
                <th scope="col">Display name</th>
                <th scope="col">Sign-in email</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {result.value.map((a) => (
                <tr key={a.id}>
                  <td data-label="Display name"><a href={`/accounts/${a.id}`}>{a.displayName}</a></td>
                  <td data-label="Sign-in email">{a.email}</td>
                  <td data-label="Role">{a.roleLabel}</td>
                  <td data-label="Status">{a.statusLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Shell>
  );
}

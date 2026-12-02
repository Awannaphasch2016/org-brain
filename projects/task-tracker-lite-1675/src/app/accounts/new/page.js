// C-006: create an account (FR-001). Administrators only; the service checks again on submit.
import { getActor } from '../../../lib/server/actor.js';
import { can } from '../../../lib/domain/permissions.js';
import { messages } from '../../../lib/domain/messages.js';
import Shell from '../../../components/Shell.js';
import { CreateAccountForm } from '../../../components/AccountForms.js';

export const metadata = { title: 'New account - Task Tracker Lite' };

export default async function NewAccountPage() {
  const actor = await getActor();
  return (
    <Shell actor={actor}>
      <h1>New account</h1>
      {can(actor, 'createAccount')
        ? <CreateAccountForm />
        : <p role="alert" className="notice error">{messages.notAllowed}</p>}
    </Shell>
  );
}

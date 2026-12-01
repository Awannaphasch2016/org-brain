// C-005: getActor(), called first by every page and every server action (NFR-001).
// Verifies the session through Auth.js, then reads the account on every request, so a disable
// (FR-008) or role change (FR-007) applies at the next request.
import { redirect } from 'next/navigation';
import { auth } from '../../auth.js';
import { getRepository } from './repository.js';
import { decideActor } from '../domain/session.js';
import { createTaskService } from '../services/tasks.js';
import { createAccountService } from '../services/accounts.js';

export async function getActor() {
  const session = await auth();
  if (!session?.user?.email || !session.signedInAt) redirect('/signin');
  const repo = await getRepository();
  const row = await repo.findActorForSession(session.user.email, session.signedInAt);
  const decision = decideActor(row);
  if (decision.kind === 'denied') redirect('/api/session/end?reason=denied');
  if (decision.kind === 'signin') redirect('/api/session/end?reason=signin');
  return decision.actor;
}

// Service instances bound to the Postgres repository, for pages and server actions.
export async function services() {
  const repo = await getRepository();
  return { tasks: createTaskService(repo), accounts: createAccountService(repo) };
}

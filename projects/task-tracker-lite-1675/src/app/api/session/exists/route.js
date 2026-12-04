// Asked by the middleware before a task or account page is rendered (see missingCheckTarget in
// lib/domain/session.js): 404 when the service answers NOT_FOUND for this person, 204 otherwise.
// It goes through getActor() and the services, so the same rules apply as on the page: no
// session or a refused session gets getActor()'s redirect (the page then handles it), and a
// Member asking about an account gets 204, because the account page answers that Member with
// "You are not allowed to do this" before any lookup (FR-027). Nothing else is revealed.
import { getActor, services } from '../../../../lib/server/actor.js';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const actor = await getActor();
  const kind = request.nextUrl.searchParams.get('kind');
  const id = request.nextUrl.searchParams.get('id');
  const { tasks, accounts } = await services();
  let result = { ok: true };
  if (kind === 'task') result = await tasks.getTask(actor, id);
  else if (kind === 'account') result = await accounts.getAccount(actor, id);
  const missing = !result.ok && result.code === 'NOT_FOUND';
  return new Response(null, { status: missing ? 404 : 204, headers: { 'cache-control': 'no-store' } });
}

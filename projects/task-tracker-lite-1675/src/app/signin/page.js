// C-005: sign-in page. Google button when Google is configured; the demo form when demo sign-in is on.
// The demo form lists only the three named demo identities, never other accounts (SRS 11, NFR-001).
import { demoSignInEnabled, googleSignInEnabled, DEMO_ACCOUNTS } from '../../lib/domain/environment.js';
import { isAccessDeniedError } from '../../lib/domain/session.js';
import { messages } from '../../lib/domain/messages.js';
import { googleSignInAction } from './actions.js';

// D-003: the demo forms POST to this route handler as plain HTML forms (full page load).
const DEMO_SIGNIN_PATH = '/api/auth/demo-signin';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sign in - Task Tracker Lite' };

export default async function SignInPage({ searchParams }) {
  const params = await searchParams;
  const denied = isAccessDeniedError(params?.error);
  const demo = demoSignInEnabled(process.env);
  const google = googleSignInEnabled(process.env);

  return (
    <main id="main" className="page narrow">
      <h1>Sign in</h1>
      <p>Task Tracker Lite is for members of the team only.</p>
      {denied && <p role="alert" className="notice error">{messages.noAccess}</p>}

      {google && (
        <form action={googleSignInAction} className="stack">
          <button type="submit">Sign in with Google</button>
        </form>
      )}

      {demo && (
        <section aria-labelledby="demo-heading" className="stack">
          <h2 id="demo-heading">Demo identities</h2>
          <form method="post" action={DEMO_SIGNIN_PATH} className="stack">
            {DEMO_ACCOUNTS.map((a) => (
              <button key={a.email} type="submit" name="email" value={a.email}>
                Sign in as {a.displayName}
              </button>
            ))}
          </form>
          <form method="post" action={DEMO_SIGNIN_PATH} className="stack">
            <div className="field">
              <label htmlFor="signin-email">Email</label>
              <input id="signin-email" name="email" type="email" autoComplete="email" required />
            </div>
            <button type="submit">Sign in with email</button>
          </form>
        </section>
      )}

      {!google && !demo && <p>No sign-in method is configured for this deployment.</p>}
    </main>
  );
}

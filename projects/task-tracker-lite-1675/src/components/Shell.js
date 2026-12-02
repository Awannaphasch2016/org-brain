// C-006: the frame of every signed-in page: navigation, who is signed in, sign-out.
import { signOutAction } from '../app/actions/session.js';
import { roleLabels } from '../lib/domain/messages.js';

export default function Shell({ actor, children }) {
  const admin = actor.role === 'administrator';
  return (
    <>
      <header className="site-header">
        <p className="brand"><a href="/tasks">Task Tracker Lite</a></p>
        <nav aria-label="Main">
          <ul>
            <li><a href="/tasks">Tasks</a></li>
            <li><a href="/tasks/new">New task</a></li>
            {admin && <li><a href="/accounts">Accounts</a></li>}
          </ul>
        </nav>
        <div className="who">
          <span>Signed in as {actor.displayName} ({roleLabels[actor.role]})</span>
          <form action={signOutAction}>
            <button type="submit" className="link-button">Sign out</button>
          </form>
        </div>
      </header>
      <main id="main" className="page">{children}</main>
    </>
  );
}

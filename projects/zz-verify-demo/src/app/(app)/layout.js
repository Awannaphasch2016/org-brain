import { signOutAction } from '../actions.js';

// Layout for every signed-in page: the app name and the "Sign out" action (FR-005).
export default function SignedInLayout({ children }) {
  return (
    <>
      <header className="bar">
        <a href="/">
          <strong>Task Tracker Lite</strong>
        </a>
        <form action={signOutAction}>
          <button type="submit" className="inline">
            Sign out
          </button>
        </form>
      </header>
      {children}
    </>
  );
}

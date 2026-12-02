import { messages } from '../../../lib/domain/messages.js';

export default function AccountNotFound() {
  return (
    <main id="main" className="page narrow">
      <h1>{messages.accountNotFound}</h1>
      <p><a href="/accounts">Back to the account list</a></p>
    </main>
  );
}

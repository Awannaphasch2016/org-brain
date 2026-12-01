// Sign-in page view (I-1 /signin). Never shows task data.
import { createElement as h } from 'react';
import { DEMO_IDENTITIES } from '../../lib/signin-flow.mjs';
import { MESSAGES } from '../../lib/messages.mjs';

export function signInView({ mode, refused, error }) {
  const children = [h('h1', { key: 'h' }, 'Task Tracker Lite')];
  if (refused) children.push(h('p', { key: 'r', role: 'alert', className: 'message' }, MESSAGES.accountRefused));
  if (error) children.push(h('p', { key: 'e', role: 'alert', className: 'message' }, MESSAGES.serverError));
  if (mode === 'demo') {
    for (const [identity, who] of Object.entries(DEMO_IDENTITIES)) {
      children.push(
        h(
          'form',
          { key: identity, method: 'post', action: '/auth/demo' },
          h('input', { type: 'hidden', name: 'identity', value: identity }),
          h('button', { type: 'submit' }, who.label)
        )
      );
    }
  } else {
    children.push(h('p', { key: 'g' }, h('a', { href: '/auth/google', className: 'button' }, 'Sign in with Google')));
  }
  return h('main', null, ...children);
}

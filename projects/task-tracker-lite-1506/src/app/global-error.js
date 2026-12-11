'use client';
// C-010 last-line error boundary for the root layout: the fixed message, no task data, no logging.
import { createElement as h } from 'react';
import { MESSAGES } from '../lib/messages.mjs';

export default function GlobalError() {
  return h(
    'html',
    { lang: 'en' },
    h('body', null, h('main', null, h('p', { role: 'alert' }, MESSAGES.serverError), h('p', null, h('a', { href: '/' }, 'Back to the task list'))))
  );
}

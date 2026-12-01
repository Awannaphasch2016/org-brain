'use client';
// C-010 last-line error boundary: the fixed message, no task data, no logging.
import { createElement as h } from 'react';
import { MESSAGES } from '../lib/messages.mjs';

export default function ErrorPage() {
  return h('main', null, h('p', { role: 'alert' }, MESSAGES.serverError), h('p', null, h('a', { href: '/' }, 'Back to the task list')));
}

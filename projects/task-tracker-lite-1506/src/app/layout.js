// Root layout: single-column responsive layout without fixed widths (NFR-002), standard HTML (NFR-001).
import { createElement as h } from 'react';

export const metadata = { title: 'Task Tracker Lite' };
export const viewport = { width: 'device-width', initialScale: 1 };

const CSS = `
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; line-height: 1.5; color: #1a1a1a; background: #fff; }
main { max-width: 48rem; margin: 0 auto; padding: 1rem; }
h1 { font-size: 1.5rem; margin: 0 0 1rem; }
h2 { font-size: 1.2rem; margin: 1.5rem 0 0.5rem; }
label { display: block; font-weight: 600; margin-top: 0.75rem; }
input[type=text], textarea, select { display: block; width: 100%; max-width: 100%; font: inherit; padding: 0.4rem; border: 1px solid #666; border-radius: 4px; }
textarea { min-height: 6rem; resize: vertical; }
button, .button { font: inherit; padding: 0.45rem 0.9rem; margin-top: 0.75rem; border: 1px solid #1a1a1a; border-radius: 4px; background: #f2f2f2; color: #1a1a1a; cursor: pointer; text-decoration: none; display: inline-block; }
button:focus-visible, a:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.field-error { color: #b00020; margin: 0.25rem 0 0; }
.message { padding: 0.6rem 0.8rem; border: 1px solid #b00020; border-radius: 4px; background: #fff4f4; }
.notice { padding: 0.6rem 0.8rem; border: 1px solid #555; border-radius: 4px; background: #f6f6f6; }
.tasks { list-style: none; padding: 0; margin: 0; }
.task { border: 1px solid #ccc; border-radius: 6px; padding: 0.75rem; margin: 0 0 0.75rem; }
.task-title { font-weight: 700; margin: 0; overflow-wrap: anywhere; }
.task-description { margin: 0.25rem 0 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.task-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; margin-top: 0.5rem; }
.row { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }
header.bar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem; }
`;

export default function RootLayout({ children }) {
  return h('html', { lang: 'en' }, h('head', null, h('style', null, CSS)), h('body', null, children));
}

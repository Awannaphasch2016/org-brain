// Test-only module hooks: the sandbox has no installed packages, so the thin layer's
// package imports (react, next/*, pg, @vercel/edge-config) resolve to small stubs in
// tests/stubs. Import this module before dynamically importing a thin-layer module.
import { registerHooks } from 'node:module';

const stub = (name) => new URL(`../stubs/${name}.mjs`, import.meta.url).href;

const MAP = {
  react: stub('react'),
  'next/navigation': stub('next-navigation'),
  'next/headers': stub('next-headers'),
  'next/server': stub('next-server'),
  pg: stub('pg'),
  '@vercel/edge-config': stub('edge-config'),
};

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (Object.prototype.hasOwnProperty.call(MAP, specifier)) {
      return { url: MAP[specifier], shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});

export const stubs = (globalThis.__stubs ??= {
  cookies: new Map(),
  edge: { items: {}, fail: null, calls: 0 },
  pg: { pools: [], clients: [], handler: null },
});

export function resetStubs() {
  stubs.cookies.clear();
  stubs.edge.items = {};
  stubs.edge.fail = null;
  stubs.edge.calls = 0;
  stubs.pg.pools.length = 0;
  stubs.pg.clients.length = 0;
  stubs.pg.handler = null;
}

// Captures console.log output while fn runs.
export async function captureLog(fn) {
  const lines = [];
  const original = console.log;
  console.log = (...args) => lines.push(args.map(String).join(' '));
  try {
    const result = await fn();
    return { result, lines };
  } finally {
    console.log = original;
  }
}

// Renders a stub React element tree to plain text (function components are called).
export function renderText(node) {
  if (node === null || node === undefined || node === false || node === true) return '';
  if (Array.isArray(node)) return node.map(renderText).join('');
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (typeof node.type === 'function') return renderText(node.type(node.props));
  return renderText(node.props?.children);
}

// Finds every element in a stub React tree that matches the predicate; component elements
// are matched too, then expanded by calling them.
export function findAll(node, predicate, out = []) {
  if (node === null || node === undefined || typeof node !== 'object') return out;
  if (Array.isArray(node)) {
    for (const n of node) findAll(n, predicate, out);
    return out;
  }
  if (predicate(node)) out.push(node);
  if (typeof node.type === 'function') return findAll(node.type(node.props), predicate, out);
  findAll(node.props?.children, predicate, out);
  return out;
}

// Test stub of @vercel/edge-config: get() reads stubs.edge.items, or rejects when stubs.edge.fail is set.
const state = () => (globalThis.__stubs ??= {}).edge ??= { items: {}, fail: null, calls: 0 };

export async function get(key) {
  const s = state();
  s.calls += 1;
  if (s.fail) {
    const error = new Error(`edge config unavailable ${s.fail}`);
    error.code = s.fail;
    throw error;
  }
  return s.items[key];
}

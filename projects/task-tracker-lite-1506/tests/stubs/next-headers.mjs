// Test stub of next/headers: cookies() over a shared in-memory jar.
const jar = () => (globalThis.__stubs ??= { cookies: new Map() }).cookies;

export async function cookies() {
  return {
    get(name) {
      return jar().has(name) ? { name, value: jar().get(name).value } : undefined;
    },
    set(name, value, options = {}) {
      jar().set(name, { value, options });
    },
    delete(name) {
      jar().delete(name);
    },
  };
}

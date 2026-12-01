// Test stub of pg: Pool and Client record calls and answer through stubs.pg.handler.
const state = () => (globalThis.__stubs ??= {}).pg ??= { pools: [], clients: [], handler: null };

async function answer(text, params) {
  const handler = state().handler;
  if (!handler) return { rows: [], rowCount: 0 };
  return handler(text, params);
}

class Base {
  constructor(config) {
    this.config = config;
    this.listeners = {};
    this.queries = [];
  }
  on(event, fn) {
    (this.listeners[event] ??= []).push(fn);
    return this;
  }
  emit(event, ...args) {
    for (const fn of this.listeners[event] ?? []) fn(...args);
  }
  async query(text, params) {
    this.queries.push({ text, params });
    return answer(text, params);
  }
}

export class Pool extends Base {
  constructor(config) {
    super(config);
    state().pools.push(this);
  }
  async end() {}
}

export class Client extends Base {
  constructor(config) {
    super(config);
    state().clients.push(this);
    this.connected = false;
    this.ended = false;
  }
  async connect() {
    this.connected = true;
  }
  async end() {
    this.ended = true;
  }
}

export default { Pool, Client };

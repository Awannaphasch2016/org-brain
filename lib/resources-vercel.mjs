// Lists and stops the platform's eve sandboxes through the Vercel Sandbox SDK
// (lib/resources.mjs decides what to stop). In a Vercel deployment the SDK
// signs in with the deployment's OIDC token; elsewhere pass credentials
// { token, teamId, projectId }. Never deletes a sandbox or a snapshot.
import { Sandbox, Snapshot } from "@vercel/sandbox";

const MAX_PAGES = 40;

async function all(paginator, key) {
  const items = [];
  let pages = 0;
  for await (const page of (await paginator).pages()) {
    items.push(...(page[key] ?? []));
    pages += 1;
    if (pages >= MAX_PAGES) break;
  }
  return items;
}

export function vercelResources(credentials = {}) {
  return {
    listSandboxes: () => all(Sandbox.list({ ...credentials, limit: 50 }), "sandboxes"),
    listSnapshots: () => all(Snapshot.list({ ...credentials, limit: 50 }), "snapshots"),
    stop: async (name) => {
      const sandbox = await Sandbox.get({ ...credentials, name });
      await sandbox.stop();
    },
  };
}

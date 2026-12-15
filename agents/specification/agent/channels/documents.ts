import { defineChannel, GET } from "eve/channels";
import { DOCUMENT_PATH, documentResponse } from "../../../../lib/document-links.mjs";
import { databaseConfigured, platform } from "../../../../lib/platform-db.mjs";

// A gate's document PDF behind its link (lib/document-links.mjs; owner,
// 2026-12-15): karant.ai posts the link in Slack instead of uploading the file,
// so the thread shows no file preview. The unguessable link is the key.
export default defineChannel({
  routes: [
    GET(DOCUMENT_PATH, async (_request, { params }) => {
      if (!databaseConfigured()) return new Response("Not found", { status: 404 });
      return documentResponse(await platform(), String(params.token ?? ""));
    }),
  ],
});

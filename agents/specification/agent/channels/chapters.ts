import { defineChannel, GET } from "eve/channels";
import { CHAPTER_IMAGES } from "../../../../lib/chapter-images.generated.mjs";
import { CHAPTER_PATH } from "../../../../lib/chapters.mjs";

// Chapter heading images (C3, docs/slack-message-style.md, owner
// 2026-12-13). Slack fetches the image a chapter message names; the images
// are public, carry no project data, and never change for a phase.
const images = CHAPTER_IMAGES as Record<string, string>;

export default defineChannel({
  routes: [
    GET(`${CHAPTER_PATH}/:file`, async (_request, { params }) => {
      const match = /^([a-z-]{2,30})\.png$/.exec(String(params.file ?? ""));
      const data = match ? images[match[1]] : undefined;
      if (!data) return new Response("not found", { status: 404 });
      return new Response(Buffer.from(data, "base64"), { status: 200, headers: { "content-type": "image/png", "cache-control": "public, max-age=86400" } });
    }),
  ],
});

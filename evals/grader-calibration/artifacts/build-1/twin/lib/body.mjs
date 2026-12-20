// The part of C-004 both adapters share: read a request body, keeping at
// most 2,048 bytes; the rest is dropped, so a cut value fails validation.
export const BODY_LIMIT = 2048;

export async function readBody(request, limit = BODY_LIMIT) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    if (size >= limit) continue;
    const piece = chunk.subarray(0, limit - size);
    chunks.push(piece);
    size += piece.length;
  }
  return Buffer.concat(chunks).toString("utf8");
}

// Writes handle()'s answer, or the fixed 500 answer when it threw. Only the
// error's name is logged, never its message.
export function respond(response, run) {
  let result;
  try {
    result = run();
  } catch (error) {
    console.error(JSON.stringify({ event: "server_error", errorName: error?.name ?? "Error" }));
    response.writeHead(500, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
    response.end("Something went wrong. Please try again.");
    return;
  }
  response.writeHead(result.status, result.headers);
  response.end(result.body);
}

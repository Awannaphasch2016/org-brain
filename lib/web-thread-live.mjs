// Org brain #449: the one web thread transport of this running instance, on
// the platform's database (lib/web-thread.mjs). One instance keeps each new
// message's ts unique and in order.
import { platform } from "./platform-db.mjs";
import { webThreadApi } from "./web-thread.mjs";

let api = null;
export async function webThreadRequest(method, body = {}) {
  api ??= webThreadApi(await platform());
  return api(method, body);
}

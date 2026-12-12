// A tiny product whose answer depends on the time, for the runner's own test.
import { createServer } from "node:http";

const now = () => (process.env.KARANT_NOW ? new Date(process.env.KARANT_NOW) : new Date());
createServer((request, response) => {
  response.setHeader("content-type", "text/html; charset=utf-8");
  response.end(`<!doctype html><main><p id="server">${now().toISOString()}</p><p id="browser"></p><script>document.getElementById("browser").textContent = new Date().toISOString();</script></main>`);
}).listen(Number(process.env.PORT));

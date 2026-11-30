// A tiny product for the verification runner's own test.
import { createServer } from "node:http";

let count = 0;
createServer((request, response) => {
  if (request.method === "POST") count += 1;
  response.setHeader("content-type", "text/html; charset=utf-8");
  response.end(`<!doctype html><main><h1>${process.env.GREETING} verifier</h1><p id="count">Count: ${count}</p><form method="post"><button>Add one</button></form></main>`);
}).listen(Number(process.env.PORT));

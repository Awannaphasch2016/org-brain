// A local, scripted OpenAI-compatible endpoint for checking the calibration
// runner without a model or any spend (tests/grader-calibration.test.mjs).
// It answers each grading request from a script, not from the artifact:
//   oracle       every item gets its known verdict
//   always-pass  every item passes (a grader that passes everything)
//   garbage      the answer is not JSON (an unusable verdict)
//   no-funds     HTTP 402 insufficient_funds, as the AI Gateway answers without credit
import { createServer } from "node:http";

const ARCHITECTURE_CRITERIA = ["structure-completeness", "srs-coverage", "technology-decisions", "buildability", "component-design", "decision-rationale", "risk-and-proof", "scope-discipline", "internal-consistency", "open-item-resolution"];
const SRS_CRITERIA = ["structural-completeness", "content-completeness", "tor-coverage", "requirements-quality", "internal-consistency", "diagram-consistency", "acceptance-coverage", "traceability", "open-item-resolution", "requirements-design-separation"];

function graderOf(system) {
  if (system.includes("You are the SRS Verifier")) return "srs-verifier";
  if (system.includes("You are the **srs-grader**")) return "srs-grader";
  if (system.includes("You are the **web-design-spec-grader**")) return "web-design-spec-grader";
  if (system.includes("You are the **figma-design-grader**")) return "figma-design-grader";
  if (system.includes("You are the Architecture Verifier")) return "architecture-verifier";
  if (system.includes("You are the Build Reviewer")) return "build-reviewer";
  return null;
}

function answer(grader, pass, user) {
  const score = (i) => (pass || i > 0 ? 9 : 5);
  if (grader === "build-reviewer") {
    // The feature issues load_build_review gave, from the message.
    const ids = [...new Set([...String(user).matchAll(/"id": "(ISS-\d{3})"/g)].map((match) => match[1]))];
    return { issues: ids.map((id, i) => ({ id, status: pass || i > 0 ? "met" : "partly-met", evidence: "scripted" })), tests: { ok: true, summary: "scripted" }, outOfScope: [], summary: "scripted" };
  }
  if (grader === "architecture-verifier") return { scores: ARCHITECTURE_CRITERIA.map((criterion, i) => ({ criterion, score: score(i), evidence: "scripted" })), findings: pass ? [] : [{ text: "scripted finding", kind: "writer" }] };
  if (grader === "srs-verifier") return { scores: SRS_CRITERIA.map((criterion, i) => ({ criterion, score: score(i), evidence: "scripted" })), findings: pass ? [] : [{ text: "scripted finding", kind: "writer" }] };
  return {
    verdict: pass ? "PASS" : "REVISE",
    limits: "scripted",
    scores: Array.from({ length: grader === "figma-design-grader" ? 8 : 10 }, (_, i) => ({ metric: i + 1, score: score(i), applicable: true, evidence: "scripted" })),
    revisions: pass ? [] : [{ metric: 1, gap: "scripted", fix: "scripted", ownerDecision: false }],
    nextLevel: [],
  };
}

export function startScriptedEndpoint({ mode, manifest }) {
  const expectedByItem = new Map(manifest.items.map((item) => [item.id, item.expected]));
  const requests = [];
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      const request = JSON.parse(body || "{}");
      const system = request.messages?.find((message) => message.role === "system")?.content ?? "";
      const user = request.messages?.find((message) => message.role === "user")?.content ?? "";
      const item = String(req.headers["x-calibration-item"] ?? "");
      const project = /Project ([a-z0-9-]+)\.|Grade the SRS of project ([a-z0-9-]+)|SRS draft for ([a-z0-9-]+)\.|Project id: ([a-z0-9-]+)\./.exec(user)?.slice(1).find(Boolean) ?? null;
      const grader = graderOf(system);
      requests.push({ grader, item, project, model: request.model, reasoning: request.reasoning ?? null, nonce: system.split("\n")[0] });
      if (mode === "no-funds") {
        res.writeHead(402, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: { message: "AI Gateway requires a positive credit balance.", type: "insufficient_funds" } }));
        return;
      }
      const pass = mode === "always-pass" ? true : expectedByItem.get(item) === "pass";
      const content = mode === "garbage" ? "I could not decide." : JSON.stringify(answer(grader, pass, user));
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ model: request.model, choices: [{ message: { role: "assistant", content } }], usage: { prompt_tokens: 1000, completion_tokens: 100, prompt_tokens_details: { cached_tokens: 0 } } }));
    });
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ url: `http://127.0.0.1:${server.address().port}/v1/chat/completions`, requests, close: () => new Promise((done) => server.close(done)) }));
  });
}

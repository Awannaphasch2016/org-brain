// Reads the project check's verification result for a pull request's head
// commit (lib/verification.mjs) through the GitHub API.
import { verificationFor } from "./verification.mjs";

export async function readVerification(client, { projectId, pullNumber }) {
  const pull = await client.request("GET", `/repos/${client.owner}/${client.repo}/pulls/${pullNumber}`);
  const headSha = String(pull?.head?.sha ?? "");
  const comments = [];
  for (let page = 1; page <= 10; page += 1) {
    const batch = await client.request("GET", `/repos/${client.owner}/${client.repo}/issues/${pullNumber}/comments?per_page=100&page=${page}`);
    if (!Array.isArray(batch) || batch.length === 0) break;
    comments.push(...batch);
    if (batch.length < 100) break;
  }
  const report = verificationFor(comments, { projectId, headSha });
  return { pullNumber, headSha, report, status: report ? report.status : "pending" };
}

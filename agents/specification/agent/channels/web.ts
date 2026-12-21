import { defineChannel, DELETE, GET, PATCH, POST, PUT } from "eve/channels";
import { agentSetup, gate, webApprovals, webRuns, webSetup } from "./slack.js";
import { databaseConfigured, platform } from "../../../../lib/platform-db.mjs";
import { fail, getCard, getCosts, getActedForRecords, getDecisionSummary, getDecisions, getInfraCosts, getMe, getMessages, getProject, getProjects, personOf, postDecision, postRunAction, saveApprovals, setupAction, visibleTo, acceptInvite, createInviteLink, sendOrgSignInLinks, vercelUsageReader, getMembers, patchMember, deleteMember, putMe } from "../../../../lib/web-api.mjs";
import { sendSignInLinks } from "../../../../lib/sign-in-links.mjs";
import { postRecord } from "../../../../lib/thread-messages.mjs";
import { stageDocumentPath } from "../../../../lib/slack-gate.mjs";
import { slackWebApi } from "../../../../lib/slack-token.js";
import { commitReadiness, listIssueComments, readRepoTextFile } from "../../../../lib/github.mjs";
import { etagOf, registerReader } from "../../../../lib/web-project.mjs";
import { projectEvents } from "../../../../lib/web-events.mjs";
import { createGateGithubClient } from "../../../../lib/github-token.js";
import { previewFinder, vercelClient, vercelConfig } from "../../../../lib/vercel-previews.mjs";
import { fetchJwks } from "../../../../lib/web-identity.mjs";
import { agentOf, getAgentMe, getDelegable, listAgents, postAgent, postAgentDecision, postAgentDisable, postAgentGrant, postAgentKey, postAgentRestart, postAgentRunAction, postAgentSetup, postGrantRevoke } from "../../../../lib/agent-api.mjs";
import { designerSettings, restartDesignRun } from "../../../../lib/design-runs.mjs";
import { channelRequestTrace } from "../../../../lib/request-trace.mjs";
import { getDelegation, getPersonOnlySteps, listAgentPauses, postAgentPause, postAgentPauseResume, putDelegation, putPersonOnlyStep } from "../../../../lib/delegation-controls.mjs";
import { getCapabilities } from "../../../../lib/web-capabilities.mjs";
import { getAccountKeys, postAccountKey, postAccountKeyRevoke, postAccountKeyRoll } from "../../../../lib/account-keys.mjs";

// Owner, 2026-12-10 (org-brain-ui #16): the web API Org Brain UI calls from
// its own server. Sign-in is Clerk's; who may do what is Org Brain's
// (lib/web-api.mjs). CLERK_ISSUER names the Clerk instance and
// CLERK_AUTHORIZED_PARTIES the web's addresses (comma-separated).
// The routes are declared under /eve/v1/: a deployment serves an agent's
// channel routes at /eve/<agent>/v1/..., so the web calls
// https://<org-brain>/eve/specification/v1/web/... (live 10 Dec: routes at
// /web/... were never reachable).
const json = (answer: { status: number; body: unknown }) => Response.json(answer.body, { status: answer.status });

let keys: { issuer: string; at: number; keys: Record<string, unknown>[] } | null = null;
async function settings() {
  const issuer = (process.env.CLERK_ISSUER ?? "").trim().replace(/\/+$/, "");
  if (!issuer) return null;
  // Clerk's keys change rarely: kept for an hour per running instance.
  if (!keys || keys.issuer !== issuer || Date.now() - keys.at > 60 * 60 * 1000) keys = { issuer, at: Date.now(), keys: await fetchJwks(issuer) };
  const authorizedParties = (process.env.CLERK_AUTHORIZED_PARTIES ?? "").split(",").map((entry) => entry.trim()).filter(Boolean);
  return { issuer, keys: keys.keys, authorizedParties };
}

async function withPerson(request: Request, work: (store: any, person: any, url: URL) => Promise<{ status: number; body: unknown }>) {
  if (!databaseConfigured()) return json(fail(503, "unavailable", "Org Brain's database is not connected."));
  let config = null;
  try {
    config = await settings();
  } catch (error) {
    return json(fail(503, "unavailable", `Clerk's keys could not be read: ${error instanceof Error ? error.message : "it failed"}.`));
  }
  const person = personOf(request, config);
  if ((person as { failure?: unknown }).failure) return json((person as { failure: { status: number; body: unknown } }).failure);
  try {
    return json(await work(await platform(), person, new URL(request.url)));
  } catch (error) {
    console.error(`[web] ${new URL(request.url).pathname}: ${error instanceof Error ? error.message : "failed"}`);
    return json(fail(503, "unavailable", "Org Brain could not answer just now. Try again."));
  }
}

const orgOf = (url: URL) => url.searchParams.get("org");

// Owner, 2026-12-13: a request from an AI agent, with its key in place of a
// person's Clerk session (lib/agent-api.mjs). The agent's organisation is its own.
async function withAgent(request: Request, work: (store: any, agent: any, key: string) => Promise<{ status: number; body: unknown }>) {
  if (!databaseConfigured()) return json(fail(503, "unavailable", "Org Brain's database is not connected."));
  try {
    const store = await platform();
    const found = await agentOf(request, store);
    if ((found as { failure?: unknown }).failure) return json((found as { failure: { status: number; body: unknown } }).failure);
    return json(await work(store, (found as { agent: unknown }).agent, (found as { key: string }).key));
  } catch (error) {
    console.error(`[web] ${new URL(request.url).pathname}: ${error instanceof Error ? error.message : "failed"}`);
    return json(fail(503, "unavailable", "Org Brain could not answer just now. Try again."));
  }
}

async function jsonBody(request: Request): Promise<{ body: unknown } | { failure: Response }> {
  try {
    return { body: await request.json() };
  } catch {
    return { failure: json(fail(400, "validation", "Send the request as JSON.")) };
  }
}

// A person's request about agents: the organisation must be named.
function agentAdmin(request: Request, work: (store: any, person: any, orgId: string, body: unknown) => Promise<{ status: number; body: unknown }>, needsBody = true) {
  return (async () => {
    const parsed = needsBody ? await jsonBody(request) : { body: null };
    if ("failure" in parsed) return parsed.failure;
    return withPerson(request, async (store, person, url) => (orgOf(url) ? work(store, person, orgOf(url) as string, parsed.body) : fail(400, "validation", "Name the organization: ?org=<id>.")));
  })();
}

// The checked person and store of a stream's request, from its first check
// to the stream that follows.
const streams = new WeakMap<Request, { store: any; person: any; orgId: string }>();

async function setupRoute(request: Request, kind: string, setupId: string | null = null, waitUntil: ((work: Promise<unknown>) => void) | null = null) {
  let body: unknown = null;
  if (["input", "member", "plan", "create"].includes(kind)) {
    try {
      body = await request.json();
    } catch {
      return json(fail(400, "validation", "Send the step as JSON."));
    }
  }
  return withPerson(request, async (store, person, url) => {
    if (!orgOf(url)) return fail(400, "validation", "Name the organization: ?org=<id>.");
    const { answer, follow } = await setupAction(store, person, { orgId: orgOf(url) as string, setupId, kind, body, setup: webSetup });
    if (follow && waitUntil) waitUntil(follow);
    return answer;
  });
}

// One register cache per running instance (org-brain-ui #37).
const readRegister = registerReader();

// The preview of each open card's commit, from Build onwards, found the way
// Slack finds it for the card (ISO-6, org-brain-ui #33).
const vercelSettings = vercelConfig();
const findPreview = vercelSettings ? previewFinder({ vercel: vercelClient(vercelSettings) }) : null;
async function previews(projectKey: string, openCards: { stage: string; pr: number; head_sha: string; repo: string }[]) {
  const found: Record<string, string> = {};
  if (!findPreview) return found;
  for (const card of openCards.filter((one) => ["implementation", "testing", "uat"].includes(one.stage))) {
    const preview = await findPreview({ projectId: projectKey, stage: card.stage, pr: card.pr, headSha: card.head_sha }).catch(() => null);
    if (preview?.url) found[card.stage] = preview.url;
  }
  return found;
}

// The preview of each approved Build card: the verified builds (ISO-6).
async function verifiedBuilds(projectKey: string, buildCards: { pr: number; head_sha: string }[]) {
  if (!findPreview) return [];
  return Promise.all(buildCards.map((card) => findPreview({ projectId: projectKey, stage: "implementation", pr: card.pr, headSha: card.head_sha }).catch(() => null)));
}

async function projectAnswer(request: Request, id: string) {
  const response = await withPerson(request, async (store, person, url) =>
    orgOf(url) ? getProject(store, person, { orgId: orgOf(url) as string, projectKey: id, readRegister: async (key) => readRegister(await createGateGithubClient(key), key), previews, verifiedBuilds }) : fail(400, "validation", "Name the organization: ?org=<id>."),
  );
  if (response.status !== 200) return response;
  const body = await response.json();
  const etag = etagOf(body);
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers: { etag } });
  return Response.json(body, { headers: { etag, "cache-control": "private, no-cache" } });
}

// The agent bus, read for the Platform agents page (org-brain GLOSSARY.md: platform agent).
import { busReader, getPlatformAgents, postPlatformAgentMessage } from "../../../../lib/web-platform-agents.mjs";
import { getReport } from "../../../../lib/web-report.mjs";
import { getGoals, postEvidenceJudgment } from "../../../../lib/web-goals.mjs";
import { getPlaygroundCatalog, getPlaygroundRuns, postPlaygroundRun } from "../../../../lib/web-playground.mjs";
import { runPlayground } from "../../../../lib/agent-playground.mjs";
import { reservedCallModel } from "../../../../lib/agent-playground-model.js";
import { SRS_PAIR } from "../../../../generated/playground-srs-pair.mjs";
import { emit } from "../../../../lib/obs.mjs";
import { getWaiting } from "../../../../lib/web-waiting.mjs";
import { getSpend } from "../../../../lib/web-spend.mjs";
import { neonUsageReader } from "../../../../lib/neon-usage.mjs";
import { authorizer } from "../../../../lib/authorize.mjs";

export default defineChannel({
  routes: [
    GET("/eve/v1/web/me", (request) => withPerson(request, (store, person, url) => getMe(store, person, { orgId: orgOf(url) }))),
    // Org-brain-ui #211: the signed-in person's own name and email.
    // CD-073 (owner, 21 Dec 2026): the person's account keys, shown once when made.
    GET("/eve/v1/web/me/keys", (request) => withPerson(request, (store, person) => getAccountKeys(store, person))),
    POST("/eve/v1/web/me/keys", async (request) => {
      let body: Record<string, unknown> | null = null;
      try {
        body = await request.json();
      } catch {
        return json(fail(400, "validation", "Send { name, expiresAt? } as JSON."));
      }
      return withPerson(request, (store, person) => postAccountKey(store, person, { body }));
    }),
    POST("/eve/v1/web/me/keys/:keyId/revoke", (request, { params }) => withPerson(request, (store, person) => postAccountKeyRevoke(store, person, { keyId: params.keyId }))),
    // CD-076 (owner, 21 Dec 2026): roll a key over; the old one works for a day more.
    POST("/eve/v1/web/me/keys/:keyId/roll", (request, { params }) => withPerson(request, (store, person) => postAccountKeyRoll(store, person, { keyId: params.keyId }))),
    PUT("/eve/v1/web/me", async (request) => {
      let body: Record<string, unknown> | null = null;
      try {
        body = await request.json();
      } catch {
        return json(fail(400, "validation", "Send { displayName?, email? } as JSON."));
      }
      return withPerson(request, (store, person) => putMe(store, person, { body }));
    }),
    GET("/eve/v1/web/projects", (request) => withPerson(request, async (store, person, url) => (orgOf(url) ? getProjects(store, person, { orgId: orgOf(url) as string }) : fail(400, "validation", "Name the organization: ?org=<id>.")))),
    GET("/eve/v1/web/projects/:id", (request, { params }) => projectAnswer(request, params.id)),
    // A decision on a review card (org-brain-ui #38). The answer comes once
    // the decision is recorded; the follow-up in Slack and the next step run on.
    POST("/eve/v1/web/projects/:id/cards/:cardId/decision", async (request, { params, waitUntil }) => {
      let body: unknown = null;
      try {
        body = await request.json();
      } catch {
        return json(fail(400, "validation", "Send the decision as JSON."));
      }
      return withPerson(request, async (store, person, url) => {
        if (!orgOf(url)) return fail(400, "validation", "Name the organization: ?org=<id>.");
        const { answer, follow } = await postDecision(store, person, { orgId: orgOf(url) as string, projectKey: params.id, cardId: params.cardId, body, requestTraceId: channelRequestTrace("web", request.headers.get("x-vercel-id")), decide: (input) => gate.onWebDecision(input) });
        if (follow) waitUntil(follow);
        return answer;
      });
    }),
    // Owner, 2026-12-13: AI agents acting for a person (lib/agent-api.mjs).
    // An agent, with its key: what it may decide, and a decision.
    GET("/eve/v1/web/agent/me", (request) => withAgent(request, (store, agent) => getAgentMe(store, agent))),
    POST("/eve/v1/web/agent/projects/:id/cards/:cardId/decision", async (request, { params, waitUntil }) => {
      const parsed = await jsonBody(request);
      if ("failure" in parsed) return parsed.failure;
      return withAgent(request, async (store, agent, key) => {
        const { answer, follow } = await postAgentDecision(store, agent, { projectKey: params.id, cardId: params.cardId, body: parsed.body, key, requestTraceId: channelRequestTrace("agent-api", request.headers.get("x-vercel-id")), decide: (input: any) => gate.onWebDecision(input) });
        if (follow) waitUntil(follow);
        return answer;
      });
    }),
    // Owner, 2026-12-15: a project's setup finished by an agent a grant allows.
    POST("/eve/v1/web/agent/setups/complete", async (request, { waitUntil }) => {
      const parsed = await jsonBody(request);
      if ("failure" in parsed) return parsed.failure;
      return withAgent(request, async (store, agent, key) => {
        const { answer, follow } = await postAgentSetup(store, agent, { body: parsed.body, key, complete: (at: any, given: { workflow: string }) => agentSetup.complete(at, given) });
        if (follow) waitUntil(Promise.resolve(follow).catch(() => undefined));
        return answer;
      });
    }),
    // Owner, 2026-12-15: Check now, Try again and answering a phase agent's
    // question with one of its choices, by an agent a grant allows.
    ...(["check", "retry", "answer"] as const).map((kind) =>
      POST(`/eve/v1/web/agent/projects/:id/runs/${kind}`, async (request, { params, waitUntil }) => {
        const parsed = await jsonBody(request);
        if ("failure" in parsed) return parsed.failure;
        return withAgent(request, async (store, agent, key) => {
          const { answer, follow } = await postAgentRunAction(store, agent, { projectKey: params.id, kind, body: parsed.body, key, act: (what: string, at: any) => (what === "check" ? webRuns.check(at) : what === "answer" ? webRuns.answer(at) : webRuns.retry(at)), currentStep: (projectKey: string) => webRuns.currentStep(projectKey) });
          if (follow) waitUntil(follow);
          return answer;
        });
      }),
    ),
    // Owner, 2026-12-14: Start the design again, by an agent a grant allows.
    // The new run takes over the stopped run's notice; the thread is told who.
    POST("/eve/v1/web/agent/projects/:id/design-runs/:runId/restart", (request, { params }) =>
      withAgent(request, (store, agent, key) =>
        postAgentRestart(store, agent, {
          projectKey: params.id,
          runId: params.runId,
          key,
          restart: async ({ run, person, agent: acting }: { run: any; person: any; agent: any }) => {
            const again = await restartDesignRun({ store, settings: designerSettings(), runId: run.id, startedBy: person.slackUserId ?? "" });
            if (run.status_ts) await store.setDesignStatus(again.id, { ts: run.status_ts });
            if (run.channel_id && run.workspace_id) {
              const who = `${acting.name} (AI agent for ${person.slackUserId ? `<@${person.slackUserId}>` : person.name})`;
              await Promise.resolve(postRecord(slackWebApi(fetch, run.workspace_id), { channelId: run.channel_id, threadTs: run.thread_ts || null }, { text: `UI/UX design started again by ${who}. Its result is posted in this thread.` })).catch(() => undefined);
            }
            return again;
          },
        }),
      ),
    ),
    // A person (an organisation admin) managing agents and their grants.
    GET("/eve/v1/web/spend", (request) => withPerson(request, (store, person) => getSpend(store, person, { readVercel: vercelUsageReader(), readNeon: neonUsageReader(), authorize: authorizer(store) }))),
    // Everything waiting on the signed-in person, in every organization (first release, Step 2).
    GET("/eve/v1/web/waiting", (request) => withPerson(request, async (store, person) => getWaiting(store, person, { busSql: await busReader() }))),
    GET("/eve/v1/web/platform-agents", (request) => withPerson(request, async (store, person) => getPlatformAgents(store, person, { sql: await busReader() }))),
    // The owner's message to a platform agent, which counts as the owner's own words (owner, 17 Dec 2026).
    POST("/eve/v1/web/platform-agents/:name/messages", async (request, { params }) => {
      const parsed = await jsonBody(request);
      if ("failure" in parsed) return parsed.failure;
      return withPerson(request, async (store, person) => postPlatformAgentMessage(store, person, { sql: await busReader(), agent: params.name, body: parsed.body }));
    }),
    // The owner's goals and the evidence each needs; the owner's judgment on it (first release, Step 4).
    GET("/eve/v1/web/goals", (request) => withPerson(request, async (store, person) => getGoals(store, person, { sql: await busReader() }))),
    POST("/eve/v1/web/goals/:goal/evidence/:position/judgment", async (request, { params }) => {
      const parsed = await jsonBody(request);
      if ("failure" in parsed) return parsed.failure;
      return withPerson(request, (store, person) => postEvidenceJudgment(store, person, { goalKey: params.goal, position: params.position, body: parsed.body }));
    }),
    // The Agent Playground (Ivy, 18 Dec 2026): the catalog of phase agents and
    // subagents, and a writer/verifier pair run alone (lib/agent-playground.mjs).
    GET("/eve/v1/web/playground/catalog", (request) => withPerson(request, (store, person) => getPlaygroundCatalog(store, person))),
    GET("/eve/v1/web/playground/runs", (request) => withPerson(request, (store, person, url) => getPlaygroundRuns(store, person, { ids: url.searchParams.get("ids") }))),
    POST("/eve/v1/web/playground/runs", async (request, { waitUntil }) => {
      const parsed = await jsonBody(request);
      if ("failure" in parsed) return parsed.failure;
      return withPerson(request, (store, person) =>
        postPlaygroundRun(store, person, {
          body: parsed.body,
          start: ({ input, settings, runId }) =>
            waitUntil(
              runPlayground({ input, settings, runId, texts: SRS_PAIR, callModel: reservedCallModel({ store }), record: emit }).catch((error) =>
                console.error(`[playground] run ${runId} failed: ${error instanceof Error ? error.message : error}`),
              ),
            ),
        }),
      );
    }),
    GET("/eve/v1/web/report", (request) =>
      withPerson(request, async (store, person, url) => getReport(store, person, { sql: await busReader(), since: url.searchParams.get("since"), until: url.searchParams.get("until") })),
    ),
    GET("/eve/v1/web/agents", (request) => agentAdmin(request, (store, person, orgId) => listAgents(store, person, { orgId }), false)),
    POST("/eve/v1/web/agents", (request) => agentAdmin(request, (store, person, orgId, body) => postAgent(store, person, { orgId, body }))),
    POST("/eve/v1/web/agents/:agentId/keys", (request, { params }) => agentAdmin(request, (store, person, orgId, body) => postAgentKey(store, person, { orgId, agentId: params.agentId, body }))),
    POST("/eve/v1/web/agents/:agentId/disable", (request, { params }) => agentAdmin(request, (store, person, orgId) => postAgentDisable(store, person, { orgId, agentId: params.agentId }), false)),
    // What the person may delegate to their own agent (owner, 19 Dec 2026): "Select all" ticks the eligible ones.
    GET("/eve/v1/web/agents/:agentId/delegable", (request, { params }) => withPerson(request, async (store, person, url) => (orgOf(url) ? getDelegable(store, person, { orgId: orgOf(url) as string, agentId: params.agentId, query: url.searchParams }) : fail(400, "validation", "Name the organization: ?org=<id>.")))),
    POST("/eve/v1/web/agents/:agentId/grants", (request, { params }) => agentAdmin(request, (store, person, orgId, body) => postAgentGrant(store, person, { orgId, agentId: params.agentId, body }))),
    POST("/eve/v1/web/agent-grants/:grantId/revoke", (request, { params }) => agentAdmin(request, (store, person, orgId) => postGrantRevoke(store, person, { orgId, grantId: params.grantId }), false)),
    // CD-053 (owner, 19 Dec 2026, W2-7): pause and resume per delegate agent, per
    // project and per creator (lib/delegation-controls.mjs).
    GET("/eve/v1/web/agent-pauses", (request) => withPerson(request, async (store, person, url) => (orgOf(url) ? listAgentPauses(store, person, { orgId: orgOf(url) as string, activeOnly: ["1", "true"].includes(url.searchParams.get("active") ?? "") }) : fail(400, "validation", "Name the organization: ?org=<id>.")))),
    POST("/eve/v1/web/agent-pauses", (request) => agentAdmin(request, (store, person, orgId, body) => postAgentPause(store, person, { orgId, body }))),
    POST("/eve/v1/web/agent-pauses/:pauseId/resume", (request, { params }) => agentAdmin(request, (store, person, orgId) => postAgentPauseResume(store, person, { orgId, pauseId: params.pauseId }), false)),
    // Settings → Approvals (org-brain-ui #84): who approves each step.
    PUT("/eve/v1/web/projects/:id/approvals", async (request, { params, waitUntil }) => {
      let body: unknown = null;
      try {
        body = await request.json();
      } catch {
        return json(fail(400, "validation", "Send the approvers as JSON."));
      }
      return withPerson(request, async (store, person, url) => {
        if (!orgOf(url)) return fail(400, "validation", "Name the organization: ?org=<id>.");
        const { answer, changed } = await saveApprovals(store, person, { orgId: orgOf(url) as string, projectKey: params.id, body, readRegister: async (key: string) => readRegister(await createGateGithubClient(key), key), previews });
        if (changed.length) {
          const thread = await store.projectThread(params.id);
          if (thread) waitUntil(webApprovals.refresh({ teamId: thread.workspace_id ?? null, channelId: thread.channel_id, threadTs: thread.thread_ts, projectId: params.id, stages: changed }));
        }
        return answer;
      });
    }),
    // One card with its checks and open items (org-brain-ui #37).
    GET("/eve/v1/web/projects/:id/cards/:cardId", (request, { params }) =>
      withPerson(request, async (store, person, url) => {
        if (!orgOf(url)) return fail(400, "validation", "Name the organization: ?org=<id>.");
        return getCard(store, person, {
          orgId: orgOf(url) as string,
          projectKey: params.id,
          cardId: params.cardId,
          readFacts: async (card) => {
            const client = await createGateGithubClient({ projectId: card.project_key, repo: card.repo || null });
            const [readiness, registerText, defectsText, documentText] = await Promise.all([
              commitReadiness(client, { sha: card.head_sha, stage: card.stage, projectId: card.project_key, withFailures: true }),
              readRepoTextFile(client, `projects/${card.project_key}/open-items.md`, card.head_sha).catch(() => null),
              // A Testing card's open defects (D12, org-brain-ui #30).
              card.stage === "testing" ? readRepoTextFile(client, `projects/${card.project_key}/docs/defects.md`, card.head_sha).catch(() => null) : Promise.resolve(null),
              // The document itself, for a person who can't open the repository (org-brain-ui #111).
              stageDocumentPath(card.stage) ? readRepoTextFile(client, `projects/${card.project_key}/${stageDocumentPath(card.stage)}`, card.head_sha).catch(() => null) : Promise.resolve(null),
            ]);
            return { repo: `${client.owner}/${client.repo}`, readiness, registerText, defectsText, documentText: typeof documentText === "string" ? documentText.slice(0, 500_000) : null };
          },
          // Approvals so far and an undelivered revision (org-brain-ui #99).
          readComments: async (card) => {
            const client = await createGateGithubClient({ projectId: card.project_key, repo: card.repo || null });
            return { comments: await listIssueComments(client, Number(card.pr)), botLogin: client.identity?.botLogin ?? null };
          },
        });
      }),
    ),
    // A reply to the agent, Check now and Try again (org-brain-ui #39).
    ...(["reply", "check", "retry"] as const).map((kind) =>
      POST(kind === "reply" ? "/eve/v1/web/projects/:id/replies" : `/eve/v1/web/projects/:id/runs/${kind}`, async (request, { params, waitUntil }) => {
        let body: unknown = null;
        if (kind === "reply") {
          try {
            body = await request.json();
          } catch {
            return json(fail(400, "validation", "Send the reply as JSON."));
          }
        }
        return withPerson(request, async (store, person, url) => {
          if (!orgOf(url)) return fail(400, "validation", "Name the organization: ?org=<id>.");
          const { answer, follow } = await postRunAction(store, person, {
            orgId: orgOf(url) as string,
            projectKey: params.id,
            kind,
            body,
            act: (what, at) => (what === "reply" ? webRuns.reply(at) : what === "check" ? webRuns.check(at) : webRuns.retry(at)),
            currentStep: (projectKey: string) => webRuns.currentStep(projectKey),
          });
          if (follow) waitUntil(follow);
          return answer;
        });
      }),
    ),
    // Live updates (org-brain-ui #41). The person may read the project; the
    // stream resumes after Last-Event-ID (a run record seq).
    GET("/eve/v1/web/projects/:id/events", async (request, { params }) => {
      const first = await withPerson(request, async (store, person, url) => {
        if (!orgOf(url)) return fail(400, "validation", "Name the organization: ?org=<id>.");
        const answer = await getProject(store, person, { orgId: orgOf(url) as string, projectKey: params.id, readRegister: async (key) => readRegister(await createGateGithubClient(key), key) });
        if (answer.status !== 200) return answer;
        streams.set(request, { store, person, orgId: orgOf(url) as string });
        return answer;
      });
      const held = streams.get(request);
      streams.delete(request);
      if (first.status !== 200 || !held) return first;
      const after = Number(request.headers.get("last-event-id") ?? new URL(request.url).searchParams.get("after") ?? 0) || 0;
      const view = async () => {
        const answer = await getProject(held.store, held.person, { orgId: held.orgId, projectKey: params.id, readRegister: async (key) => readRegister(await createGateGithubClient(key), key) });
        return answer.status === 200 ? answer.body : null;
      };
      const encoder = new TextEncoder();
      const viewer = await held.store.userByIdentity(held.person.identity);
      const events = projectEvents({ store: held.store, projectKey: params.id, orgId: held.orgId, after, view, visible: visibleTo(held.orgId, viewer?.id) });
      const body = new ReadableStream({
        async pull(controller) {
          try {
            const next = await events.next();
            if (next.done) controller.close();
            else controller.enqueue(encoder.encode(next.value));
          } catch (error) {
            console.error(`[web] events ${params.id}: ${error instanceof Error ? error.message : "failed"}`);
            controller.close();
          }
        },
        async cancel() {
          await events.return(undefined);
        },
      });
      return new Response(body, { headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-cache, no-transform", "x-accel-buffering": "no" } });
    }),
    // Project setup and Create (org-brain-ui #40).
    GET("/eve/v1/web/setups", (request) => setupRoute(request, "list")),
    POST("/eve/v1/web/setups", (request, { waitUntil }) => setupRoute(request, "start", null, waitUntil)),
    GET("/eve/v1/web/setups/:setupId", (request, { params }) => setupRoute(request, "get", params.setupId)),
    POST("/eve/v1/web/setups/:setupId/check", (request, { params }) => setupRoute(request, "check", params.setupId)),
    POST("/eve/v1/web/setups/:setupId/input", (request, { params }) => setupRoute(request, "input", params.setupId)),
    POST("/eve/v1/web/setups/:setupId/team", (request, { params }) => setupRoute(request, "member", params.setupId)),
    POST("/eve/v1/web/setups/:setupId/plan", (request, { params }) => setupRoute(request, "plan", params.setupId)),
    POST("/eve/v1/web/setups/:setupId/create", (request, { params, waitUntil }) => setupRoute(request, "create", params.setupId, waitUntil)),
    POST("/eve/v1/web/setups/:setupId/cancel", (request, { params }) => setupRoute(request, "cancel", params.setupId)),
    // Invitations and sign-in links (org-brain-ui #36; org-brain #449, step 6).
    // Accepting needs only a signed-in person: they may not be a member yet.
    POST("/eve/v1/web/invitations/accept", async (request) => {
      let body: { token?: string; name?: string; email?: string } | null = null;
      try {
        body = await request.json();
      } catch {
        return json(fail(400, "validation", "Send the link's token as JSON."));
      }
      return withPerson(request, async (store, person) => acceptInvite(store, person, { token: String(body?.token ?? ""), displayName: String(body?.name ?? ""), email: String(body?.email ?? "") }));
    }),
    POST("/eve/v1/web/orgs/:orgId/invitations", async (request, { params }) => {
      let body: { jobRole?: string } | null = null;
      try {
        body = await request.json();
      } catch {
        body = null;
      }
      return withPerson(request, async (store, person) => createInviteLink(store, person, { orgId: params.orgId, jobRole: body?.jobRole ?? "", baseUrl: process.env.ORG_BRAIN_UI_URL }));
    }),
    POST("/eve/v1/web/orgs/:orgId/sign-in-links", (request, { params }) =>
      withPerson(request, async (store, person) =>
        sendOrgSignInLinks(store, person, {
          orgId: params.orgId,
          send: ({ orgId, tenant, invitedBy }) =>
            sendSignInLinks({ store, orgId, tenant, invitedBy, baseUrl: process.env.ORG_BRAIN_UI_URL, post: (slackId, payload) => postRecord(slackWebApi(fetch, tenant), { channelId: slackId }, payload) }),
        }),
      ),
    ),
    // Org-brain-ui #206: the Members page.
    GET("/eve/v1/web/orgs/:orgId/members", (request, { params }) => withPerson(request, (store, person) => getMembers(store, person, { orgId: params.orgId }))),
    PATCH("/eve/v1/web/orgs/:orgId/members/:userId", async (request, { params }) => {
      let body: { jobRole?: unknown; admin?: unknown } | null = null;
      try {
        body = await request.json();
      } catch {
        return json(fail(400, "validation", "Send the change as JSON: { jobRole?, admin? }."));
      }
      return withPerson(request, (store, person) => patchMember(store, person, { orgId: params.orgId, userId: params.userId, body }));
    }),
    DELETE("/eve/v1/web/orgs/:orgId/members/:userId", (request, { params }) => withPerson(request, (store, person) => deleteMember(store, person, { orgId: params.orgId, userId: params.userId }))),
    GET("/eve/v1/web/orgs/:orgId/costs", (request, { params }) =>
      withPerson(request, (store, person, url) => getCosts(store, person, { orgId: params.orgId, since: url.searchParams.get("since"), until: url.searchParams.get("until") })),
    ),
    GET("/eve/v1/web/orgs/:orgId/decisions", (request, { params }) =>
      withPerson(request, (store, person, url) => getDecisions(store, person, { orgId: params.orgId, since: url.searchParams.get("since"), until: url.searchParams.get("until") })),
    ),
    // W1-3 (owner, 19 Dec 2026): the organisation's acted-for records,
    // newest first, paged (lib/web-api.mjs getActedForRecords).
    GET("/eve/v1/web/orgs/:orgId/acted-for-records", (request, { params }) =>
      withPerson(request, (store, person, url) => getActedForRecords(store, person, { orgId: params.orgId, projectKey: url.searchParams.get("project"), before: url.searchParams.get("before"), limit: url.searchParams.get("limit") })),
    ),
    GET("/eve/v1/web/orgs/:orgId/decisions/summary", (request, { params }) =>
      withPerson(request, (store, person, url) => getDecisionSummary(store, person, { orgId: params.orgId, since: url.searchParams.get("since"), until: url.searchParams.get("until") })),
    ),
    // Owner, 19 Dec 2026 (lib/delegation-controls.mjs): the organisation's
    // stop switch for delegate agents, and steps a person must decide.
    // W2-2 (lib/web-capabilities.mjs): what the signed-in person may do in
    // the organisation, on a project and on one of its steps, as the server
    // decides it, so Org Brain UI asks instead of computing roles itself.
    GET("/eve/v1/web/orgs/:orgId/capabilities", (request, { params }) =>
      withPerson(request, (store, person, url) => getCapabilities(store, person, { orgId: params.orgId, projectKey: url.searchParams.get("project"), step: url.searchParams.get("step"), asOf: url.searchParams.get("asOf") })),
    ),
    GET("/eve/v1/web/orgs/:orgId/delegation", (request, { params }) => withPerson(request, (store, person) => getDelegation(store, person, { orgId: params.orgId }))),
    PUT("/eve/v1/web/orgs/:orgId/delegation", async (request, { params }) => {
      const parsed = await jsonBody(request);
      if ("failure" in parsed) return parsed.failure;
      return withPerson(request, (store, person) => putDelegation(store, person, { orgId: params.orgId, body: parsed.body }));
    }),
    GET("/eve/v1/web/orgs/:orgId/projects/:project/person-only", (request, { params }) => withPerson(request, (store, person) => getPersonOnlySteps(store, person, { orgId: params.orgId, projectKey: params.project }))),
    PUT("/eve/v1/web/orgs/:orgId/projects/:project/steps/:step/person-only", async (request, { params }) => {
      const parsed = await jsonBody(request);
      if ("failure" in parsed) return parsed.failure;
      return withPerson(request, (store, person) => putPersonOnlyStep(store, person, { orgId: params.orgId, projectKey: params.project, step: params.step, body: parsed.body }));
    }),
    GET("/eve/v1/web/orgs/:orgId/infra-costs", (request, { params }) =>
      withPerson(request, (store, person, url) => getInfraCosts(store, person, { orgId: params.orgId, since: url.searchParams.get("since"), until: url.searchParams.get("until"), readVercel: vercelUsageReader() })),
    ),
    GET("/eve/v1/web/projects/:id/messages", (request, { params }) =>
      withPerson(request, async (store, person, url) => (orgOf(url) ? getMessages(store, person, { orgId: orgOf(url) as string, projectKey: params.id, after: Number(url.searchParams.get("after") ?? 0), limit: Number(url.searchParams.get("limit") ?? 50) }) : fail(400, "validation", "Name the organization: ?org=<id>."))),
    ),
  ],
});

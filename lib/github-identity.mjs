import { fetchAuthenticatedLogin, mintInstallationToken } from "./github-app.mjs";

export function selectGithubCredentialSource(env = process.env) {
  const hasAppId = Boolean(env.GITHUB_APP_ID);
  const hasKey = Boolean(env.GITHUB_APP_PRIVATE_KEY);
  const hasInstallation = Boolean(env.GITHUB_APP_INSTALLATION_ID);
  if (hasAppId || hasKey || hasInstallation) {
    if (!hasAppId || !hasKey || !hasInstallation) return "incomplete-app";
    return "github-app";
  }
  if (env.GITHUB_CONNECTOR) return "github-connector";
  if (env.FACTORY_REQUIRE_APP === "1") return "app-required";
  if (env.GITHUB_TOKEN) return "personal-token";
  return "missing";
}

// The log line names the kind and the login, never the token.
function loggedIdentity({ kind, token, botLogin }, log) {
  log(`[github-identity] kind=${kind} login=${botLogin}`);
  return { token, kind, botLogin, label: `${kind} (${botLogin})` };
}

export async function resolveGithubIdentityFromEnv({
  env = process.env,
  fetchImpl = fetch,
  getConnectorToken,
  log = console.info,
  now,
}) {
  const source = selectGithubCredentialSource(env);
  if (source === "incomplete-app") {
    throw new Error(
      "GitHub App credentials are incomplete. Set GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY, and GITHUB_APP_INSTALLATION_ID together.",
    );
  }
  if (source === "github-app") {
    const minted = await mintInstallationToken({
      appId: env.GITHUB_APP_ID,
      privateKey: env.GITHUB_APP_PRIVATE_KEY,
      installationId: env.GITHUB_APP_INSTALLATION_ID,
      fetchImpl,
      now,
    });
    return loggedIdentity({ kind: "github-app", token: minted.token, botLogin: minted.botLogin }, log);
  }
  if (source === "github-connector") {
    if (typeof getConnectorToken !== "function") {
      throw new Error("GitHub connector token callback is missing.");
    }
    const token = await getConnectorToken();
    if (!token) throw new Error("GitHub connector returned an empty token.");
    const botLogin = await fetchAuthenticatedLogin(token, fetchImpl);
    return loggedIdentity({ kind: "github-connector", token, botLogin }, log);
  }
  if (source === "app-required") {
    throw new Error("FACTORY_REQUIRE_APP=1 refuses the personal-token fallback. Configure the GitHub App.");
  }
  if (source === "personal-token") {
    const botLogin = await fetchAuthenticatedLogin(env.GITHUB_TOKEN, fetchImpl);
    return loggedIdentity({ kind: "personal-token", token: env.GITHUB_TOKEN, botLogin }, log);
  }
  throw new Error(
    "Set GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY, and GITHUB_APP_INSTALLATION_ID, or GITHUB_CONNECTOR, or GITHUB_TOKEN.",
  );
}

export function formatGithubIdentityLine(identity) {
  if (!identity?.label) return null;
  return `GitHub identity: ${identity.label}`;
}

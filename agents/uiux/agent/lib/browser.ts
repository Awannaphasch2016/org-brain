import { withPackageNetwork } from "../../../../lib/run-config.mjs";
import { BROWSER_DIR } from "../../../../lib/uiux-step.mjs";

// A browser for the code graders: their metric 8 (browser and device
// behaviour) needs checks reproduced in a browser, and CD-028 puts Chromium
// and Playwright in the sandbox. Until the prepared web profile image exists,
// the UI/UX run installs them once per sandbox. The sandbox has no network:
// these hosts are opened for the install command only and closed again
// before the builder or a grader runs (withPackageNetwork). When the install
// fails, the run says so and the graders report the browser checks as not run.
const INSTALL_POLICY = {
  allow: Object.fromEntries(
    ["registry.npmjs.org", "cdn.playwright.dev", "playwright.download.prss.microsoft.com", "playwright.azureedge.net", "archive.ubuntu.com", "security.ubuntu.com"].map((host) => [host, []]),
  ),
};

type Sandbox = {
  run: (input: { command: string; workingDirectory?: string }) => PromiseLike<{ exitCode: number; stdout: string; stderr: string }>;
  setNetworkPolicy?(policy: any): Promise<void>;
};

const CHECK = `node -e "require('${BROWSER_DIR}/node_modules/playwright').chromium.launch().then((browser) => browser.close())"`;
const INSTALL = `mkdir -p ${BROWSER_DIR} && cd ${BROWSER_DIR} && (test -f package.json || npm init -y >/dev/null) && timeout 420 npm install --no-audit --no-fund --loglevel=error playwright@1 && timeout 420 npx playwright install --with-deps chromium`;

function tail(text: string) {
  return text.trim().split("\n").slice(-3).join(" ").slice(0, 300);
}

export async function ensureBrowser(sandbox: Sandbox): Promise<{ ready: boolean; reason: string | null }> {
  if ((await sandbox.run({ command: CHECK })).exitCode === 0) return { ready: true, reason: null };
  if (typeof sandbox.setNetworkPolicy !== "function") return { ready: false, reason: "this sandbox cannot open the network to install a browser" };
  const install = await withPackageNetwork(sandbox, INSTALL_POLICY, () => sandbox.run({ command: INSTALL }));
  if (install.exitCode !== 0) return { ready: false, reason: `the browser install failed: ${tail(install.stderr || install.stdout)}` };
  const checked = await sandbox.run({ command: CHECK });
  return checked.exitCode === 0 ? { ready: true, reason: null } : { ready: false, reason: `Chromium was installed but does not start: ${tail(checked.stderr)}` };
}

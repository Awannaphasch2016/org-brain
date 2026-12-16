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
    ["registry.npmjs.org", "cdn.playwright.dev", "playwright.download.prss.microsoft.com", "playwright.azureedge.net", "archive.ubuntu.com", "security.ubuntu.com", "deb.debian.org", "security.debian.org"].map((host) => [host, []]),
  ),
};

type Sandbox = {
  run: (input: { command: string; workingDirectory?: string }) => PromiseLike<{ exitCode: number; stdout: string; stderr: string }>;
  setNetworkPolicy?(policy: any): Promise<void>;
};

const CHECK = `node -e "require('${BROWSER_DIR}/node_modules/playwright').chromium.launch().then((browser) => browser.close())"`;
// new-ui-ux-project-3110's closure report, 15 Dec 2026: `install --with-deps`
// stopped on "E: Unable to locate package fonts-wqy-zenhei fonts-tlwg-loma-otf
// fonts-freefont-ttf", optional Chinese and Thai fonts, so no screen was ever
// rendered and five metrics were capped at 7. Chromium is now downloaded on
// its own; its system packages are installed together, and if that fails, one
// at a time, skipping any this image's package lists do not have. The browser
// check below decides whether what was installed is enough.
export const DEPS = [
  'SUDO=""; [ "$(id -u)" = 0 ] || SUDO=$(command -v sudo || true)',
  // Playwright's own package list for this OS, recorded by stand-in apt-get
  // and sudo commands instead of installed.
  'mkdir -p fakebin && printf \'#!/bin/sh\\necho "$@" >> "$PW_APT_LOG"\\nexit 0\\n\' > fakebin/apt-get && printf \'#!/bin/sh\\n[ "$1" = "--" ] && shift\\nexec "$@"\\n\' > fakebin/sudo && chmod +x fakebin/apt-get fakebin/sudo',
  'rm -f apt.log; PW_APT_LOG="$PWD/apt.log" PATH="$PWD/fakebin:$PATH" npx playwright install-deps chromium >/dev/null 2>&1 || true',
  "pkgs=$(grep -o 'no-install-recommends.*' apt.log 2>/dev/null | sed 's/no-install-recommends//' | tr '\\n' ' ')",
  'if [ -z "$pkgs" ]; then echo "os: $(. /etc/os-release 2>/dev/null; echo ${PRETTY_NAME:-unknown}); no package list"; exit 0; fi',
  "$SUDO apt-get update -qq >/dev/null 2>&1 || true",
  'if $SUDO env DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends $pkgs >whole.log 2>&1; then exit 0; fi',
  // Zane's review (#619): one at a time only when apt could not find some
  // packages; any other failure would repeat for every package.
  'if ! grep -q "Unable to locate package" whole.log; then echo "os: $(. /etc/os-release 2>/dev/null; echo ${PRETTY_NAME:-unknown}); packages failed: $(tail -1 whole.log)"; exit 0; fi',
  'skipped=""; for p in $pkgs; do $SUDO env DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends "$p" >/dev/null 2>&1 || skipped="$skipped $p"; done',
  // Client screens are often in Thai: when Loma is missing, try the other
  // Thai font package, and say so when neither is there.
  'thai=""; case "$skipped" in *fonts-tlwg*) $SUDO env DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends fonts-thai-tlwg >/dev/null 2>&1 || thai="; Thai fonts missing: Thai text may not render";; esac',
  'echo "os: $(. /etc/os-release 2>/dev/null; echo ${PRETTY_NAME:-unknown}); skipped:${skipped:- none}$thai"',
].join("\n");
const INSTALL = [
  `mkdir -p ${BROWSER_DIR} && cd ${BROWSER_DIR} && (test -f package.json || npm init -y >/dev/null) && timeout 420 npm install --no-audit --no-fund --loglevel=error playwright@1 && timeout 420 npx playwright install chromium || exit 1`,
  "cat > deps.sh <<'DEPS_SH'",
  DEPS,
  "DEPS_SH",
  "timeout 600 sh deps.sh",
].join("\n");

function tail(text: string) {
  return text.trim().split("\n").slice(-3).join(" ").slice(0, 300);
}

export async function ensureBrowser(sandbox: Sandbox): Promise<{ ready: boolean; reason: string | null }> {
  if ((await sandbox.run({ command: CHECK })).exitCode === 0) return { ready: true, reason: null };
  if (typeof sandbox.setNetworkPolicy !== "function") return { ready: false, reason: "this sandbox cannot open the network to install a browser" };
  const install = await withPackageNetwork(sandbox, INSTALL_POLICY, () => sandbox.run({ command: INSTALL }));
  if (install.exitCode !== 0) return { ready: false, reason: `the browser install failed: ${tail(install.stderr || install.stdout)}` };
  const checked = await sandbox.run({ command: CHECK });
  const packages = install.stdout.match(/os: .*/)?.[0];
  // Chromium starts, but the graders should know Thai text may show as boxes.
  if (checked.exitCode === 0) return { ready: true, reason: packages?.includes("Thai fonts missing") ? "Thai fonts are missing, so Thai text may not render in the screenshots" : null };
  return { ready: false, reason: `Chromium was installed but does not start: ${tail(checked.stderr)}${packages ? ` (${packages})` : ""}` };
}

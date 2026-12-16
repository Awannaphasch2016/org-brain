import { test } from "node:test";
import assert from "node:assert/strict";
import { DEPS, ensureBrowser } from "../agents/uiux/agent/lib/browser.ts";

// new-ui-ux-project-3110, 15 Dec 2026: `playwright install --with-deps`
// stopped on three optional font packages the sandbox's apt could not find,
// so no screen was rendered and five metrics were capped at 7.

function sandboxFake({ startsAfterInstall = true, installStdout = "" } = {}) {
  const commands = [];
  const policies = [];
  let installed = false;
  return {
    commands,
    policies,
    sandbox: {
      run: async ({ command }) => {
        commands.push(command);
        if (command.startsWith("node -e")) return { exitCode: installed && startsAfterInstall ? 0 : 1, stdout: "", stderr: "error while loading shared libraries: libnss3.so" };
        installed = true;
        return { exitCode: 0, stdout: installStdout, stderr: "" };
      },
      setNetworkPolicy: async (policy) => {
        policies.push(policy);
      },
    },
  };
}

test("Chromium is downloaded without --with-deps, and its packages go through the script that skips missing ones", async () => {
  const { commands, policies, sandbox } = sandboxFake();
  assert.deepEqual(await ensureBrowser(sandbox), { ready: true, reason: null });
  const install = commands.find((command) => command.includes("playwright install"));
  assert.match(install, /npx playwright install chromium/);
  assert.doesNotMatch(install, /--with-deps/);
  assert.ok(install.includes(DEPS), "the dependency script is written out and run");
  assert.equal(policies.at(-1), "deny-all", "the network is closed again after the install");
});

test("the dependency script installs Playwright's list one package at a time when the whole list fails, and names what it skipped", () => {
  assert.match(DEPS, /npx playwright install-deps chromium/, "the list is Playwright's own, recorded by stand-in apt-get and sudo");
  assert.match(DEPS, /for p in \$pkgs/);
  assert.match(DEPS, /skipped:/);
});

test("when Chromium still does not start, the reason names the OS and the skipped packages", async () => {
  const { sandbox } = sandboxFake({ startsAfterInstall: false, installStdout: "os: Debian GNU/Linux 12; skipped: fonts-wqy-zenhei libnss3\n" });
  const result = await ensureBrowser(sandbox);
  assert.equal(result.ready, false);
  assert.match(result.reason, /does not start/);
  assert.match(result.reason, /os: Debian GNU\/Linux 12; skipped: fonts-wqy-zenhei libnss3/);
});

test("Thai fonts: Loma missing tries the other Thai font package, and when neither is there the run says Thai text may not render", async () => {
  assert.match(DEPS, /fonts-thai-tlwg/);
  const { sandbox } = sandboxFake({ installStdout: "os: Debian GNU/Linux 12; skipped: fonts-tlwg-loma-otf; Thai fonts missing: Thai text may not render\n" });
  assert.deepEqual(await ensureBrowser(sandbox), { ready: true, reason: "Thai fonts are missing, so Thai text may not render in the screenshots" });
});

test("one package at a time only when apt could not find some packages; any other failure is reported once", () => {
  assert.match(DEPS, /Unable to locate package/);
  assert.match(DEPS, /packages failed:/);
});

import { defineSandbox } from "eve/sandbox";
import { VercelSandbox } from "eve/sandbox/vercel";

export const environment = VercelSandbox.environment();

// No network: the builder and the graders work on files already in the
// sandbox. run_uiux_build alone opens the few hosts it needs to install a
// browser for the graders, and closes them before anyone works
// (agents/uiux/agent/lib/browser.ts).
export default defineSandbox(() => environment.open({ networkPolicy: "deny-all" }));

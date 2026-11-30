import { defineSandbox } from "eve/sandbox";
import { VercelSandbox } from "eve/sandbox/vercel";
import { NPM_REGISTRY } from "../../../../../../lib/run-config.mjs";

export const environment = VercelSandbox.environment();

// This sandbox installs or runs the project's code. It reaches the npm
// registry and nothing else (OD-8, lib/run-config.mjs).
export default defineSandbox(() => environment.open({ networkPolicy: { allow: { [NPM_REGISTRY]: [] } } }));

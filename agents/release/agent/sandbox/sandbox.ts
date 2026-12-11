import { defineSandbox } from "eve/sandbox";
import { VercelSandbox } from "eve/sandbox/vercel";
import { CLOSED_NETWORK } from "../../../../lib/run-config.mjs";

export const environment = VercelSandbox.environment();

// This sandbox installs and tests the project's code before the release
// pull request. It opens with no network; an install opens the project's
// registries for that one command only (CD-028, withPackageNetwork in
// lib/run-config.mjs).
export default defineSandbox(() => environment.open({ networkPolicy: CLOSED_NETWORK }));

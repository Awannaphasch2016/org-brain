import { defineExtension } from "eve/extension";

// Context shared by every ISO Workflows phase agent (owner, 2026-12-04: one
// source of truth for shared skills and instructions, DRY). Each phase agent
// mounts it with agent/extensions/shared.ts, so its skills are named
// shared__<skill>, and instructions.md is added to the agent's own.
export default defineExtension();

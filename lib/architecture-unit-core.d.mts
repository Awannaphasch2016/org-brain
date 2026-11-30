import type { Unit, UnitResult } from "./intelligent-unit.mjs";
export const ARCHITECTURE_UNIT_ID: string;
export const ARCHITECTURE_WRITER: string;
export const ARCHITECTURE_VERIFIER: string;
export function parseRubric(markdown: string): { id: string; description: string }[];
export function rubricVersion(markdown: string): string;
export function architectureUnit(rubricMarkdown: string): Unit;
export function architectureDraftBranch(projectId: string, stamp: string): string;
export function draftForGate(result: UnitResult): { ok: true; commit: string } | { ok: false; reason: string };

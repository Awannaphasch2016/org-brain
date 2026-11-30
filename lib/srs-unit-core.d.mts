import type { Unit, UnitResult } from "./intelligent-unit.mjs";
export const SRS_UNIT_ID: string;
export const SRS_WRITER: string;
export const SRS_VERIFIER: string;
export function parseRubric(markdown: string): { id: string; description: string }[];
export function rubricVersion(markdown: string): string;
export function srsUnit(rubricMarkdown: string): Unit;
export function srsDraftBranch(projectId: string, stamp: string): string;
export function draftForGate(result: UnitResult): { ok: true; commit: string } | { ok: false; reason: string };

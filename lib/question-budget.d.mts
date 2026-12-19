export const QUESTION_CAP: number;
export function admitQuestion(asked: number, cap?: number): { ok: true; asked: number; remaining: number } | { ok: false; asked: number | null; remaining: 0; reason: "count-unknown" | "cap-reached" };
export function capReachedResult(cap?: number): { status: "limit-reached"; answer: null; responder: null; message: string };
export function countUnknownResult(cap?: number): { status: "limit-reached"; answer: null; responder: null; message: string };

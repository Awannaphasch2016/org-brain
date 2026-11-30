export const QUESTION_CAP: number;
export function admitQuestion(asked: number, cap?: number): { ok: boolean; asked: number; remaining: number };
export function capReachedResult(cap?: number): { status: "limit-reached"; answer: null; responder: null; message: string };

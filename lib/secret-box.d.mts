export function keyFrom(value: string | null | undefined): Buffer;
export function seal(plain: string, key: Buffer): string;
export function open(sealed: string | null | undefined, key: Buffer): string;

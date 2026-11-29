export function readGuidelineText(
  name: string,
  sandbox?: { readTextFile?: (input: { path: string }) => PromiseLike<string | null> } | null,
): Promise<string>;

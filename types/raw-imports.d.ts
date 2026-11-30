// Eve embeds a file imported with "?raw" as UTF-8 text at build time. This is
// how an agent or subagent takes guideline text by reference from
// knowledge/guidelines/ instead of holding a copy.
declare module "*?raw" {
  const text: string;
  export default text;
}

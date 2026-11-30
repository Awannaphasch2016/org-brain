// Reads the Next.js App Router source files, which the tests check statically because
// `next` and `react` are not installed in the offline test sandbox.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const APP_DIR = fileURLToPath(new URL('../../src/app', import.meta.url));

export function appFiles() {
  const out = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else out.push({ path: relative(APP_DIR, path).split('\\').join('/'), text: readFileSync(path, 'utf8') });
    }
  };
  walk(APP_DIR);
  return out;
}

export function appSource(relativePath) {
  return readFileSync(join(APP_DIR, relativePath), 'utf8');
}

/** Route paths served by page.js files, with route groups like (app) removed. */
export function routes() {
  return appFiles()
    .filter((f) => /(^|\/)page\.js$/.test(f.path))
    .map((f) => '/' + f.path.replace(/(^|\/)page\.js$/, '').split('/').filter((s) => s && !/^\(.*\)$/.test(s)).join('/'));
}

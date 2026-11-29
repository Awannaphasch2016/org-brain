// Entry point for `node --test projects/task-tracker-lite/tests/system`.
// Node resolves the directory argument as a module, so this file loads every
// *.test.mjs system test in this directory into the test runner.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const files = fs.readdirSync(__dirname).filter((f) => f.endsWith('.test.mjs')).sort();
  for (const f of files) {
    await import(pathToFileURL(path.join(__dirname, f)).href);
  }
})();

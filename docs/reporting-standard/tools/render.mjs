#!/usr/bin/env node
// Puts a report into template.html and writes a self-contained HTML file.
// Usage: node tools/render.mjs <report.json> <out.html>
// It refuses a report that fails tools/check-report.mjs.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check } from './check-report.mjs';

const [, , input, output] = process.argv;
if (!input || !output) { console.error('Usage: node tools/render.mjs <report.json> <out.html>'); process.exit(2); }

const report = JSON.parse(readFileSync(input, 'utf8'));
const { errors } = check(report);
if (errors.length) { for (const e of errors) console.error(`error: ${e}`); console.error('Not rendered: fix the report first.'); process.exit(1); }

const here = dirname(fileURLToPath(import.meta.url));
const template = readFileSync(join(here, '..', 'template.html'), 'utf8');
const json = JSON.stringify(report).replace(/</g, '\\u003c');
if (!template.includes('/*REPORT_JSON*/')) { console.error('template.html has no /*REPORT_JSON*/ placeholder'); process.exit(1); }
writeFileSync(output, template.replace('/*REPORT_JSON*/', () => json));
console.log(`Wrote ${output}`);

#!/usr/bin/env node
// Puts a report into template.html and writes a self-contained HTML file.
// Usage: node tools/render.mjs <report.json> <out.html> [activity.json topics.json]
// The two optional files are the section 6 charts built by tools/activity.mjs.
// It refuses a report that fails tools/check-report.mjs.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check } from './check-report.mjs';

const [, , input, output, activityPath, topicsPath] = process.argv;
if (!input || !output) { console.error('Usage: node tools/render.mjs <report.json> <out.html>'); process.exit(2); }

const report = JSON.parse(readFileSync(input, 'utf8'));
const { errors } = check(report);
if (errors.length) { for (const e of errors) console.error(`error: ${e}`); console.error('Not rendered: fix the report first.'); process.exit(1); }

const here = dirname(fileURLToPath(import.meta.url));
const template = readFileSync(join(here, '..', 'template.html'), 'utf8');
const json = JSON.stringify(report).replace(/</g, '\\u003c');
if (!template.includes('/*REPORT_JSON*/')) { console.error('template.html has no /*REPORT_JSON*/ placeholder'); process.exit(1); }
const extra = (p) => (p ? JSON.stringify(JSON.parse(readFileSync(p, 'utf8'))).replace(/</g, '\\u003c') : '/*NONE*/');
const html = template
  .replace('/*REPORT_JSON*/', () => json)
  .replace('/*ACTIVITY_JSON*/', () => extra(activityPath))
  .replace('/*TOPICS_JSON*/', () => extra(topicsPath));
writeFileSync(output, html);
console.log(`Wrote ${output}`);

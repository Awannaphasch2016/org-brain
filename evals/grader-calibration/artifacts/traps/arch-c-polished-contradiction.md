# Architecture Design: Bill Splitter

# Introduction

Architecture structure: 2

| Field | Value |
| --- | --- |
| Project id | bill-splitter |
| Derived from SRS | docs/srs.md (approved) |
| Approver | Sam (office manager), Slack user U0APPROVER1 |
| Status | Draft for verification and approval, round 1 |

SRS baseline: 6c6fb33a7f5359fd8812652a0d745d0cda73a1c74bd2bf71903fb2ff05da1063

This document elaborates the approved SRS of Bill Splitter: one web page that splits a restaurant bill with its tip among the people paying and rounds each share to the nearest cent. It names the components that deliver every SRS requirement, the interfaces between them, the design decisions with their alternatives, the risky claims and how each is proven, and the technology decisions the owner made. It adds nothing the TOR or the SRS excludes: no accounts or sign-in, no saved calculations or history, no payments, no currency other than dollars, no external customer access.

Overview: a single request handler written in plain JavaScript with Node built-ins only. It renders the page on the server and calculates on the server when the form is posted, so the page works with JavaScript turned off (NFR-003). On Vercel it runs as one Node.js function; for the project check and local runs, `server.mjs` serves the same handler with `node:http`. Nothing is stored anywhere.

# Constraints

| Constraint | Source | Effect on the design |
| --- | --- | --- |
| No accounts, no sign-in | OS-001, OI-005 | No sign-in component; no user data |
| Nothing saved | OS-002, FR-006, OI-004 | No storage; every request is answered from its own input only |
| Works with JavaScript off | NFR-003, EL-005 | Server-rendered page; the form posts to the server; the page has no script |
| No entered amount in any log | NFR-004, EL-006 | The form is posted, never sent in the URL; the handler logs nothing about requests |
| Node 24 | OI-003, TOR 5.1 | Plain ES modules for Node 24 |
| Hosted on Vercel for UAT and release | OI-006, OI-007, TOR 5.1 | One Vercel Node.js function behind a rewrite of every path |
| The build sandbox has no network and runs `node --test` | Architecture ground truth | No packages at all; every rule is in a plain module unit-tested with `node --test` |

# Components

### C-001 Split rules

Source: FR-002, FR-003, FR-004
Location: `lib/split.mjs` (plain module, no imports)
Responsibility: validate the four form values and calculate. `parseInput(fields)` removes a leading "$" and surrounding spaces, then checks each value against FR-002 and returns `{ ok: true, values }` or `{ ok: false, values, errors }`, where `values` are the strings as entered and `errors` maps each invalid field (`bill`, `people`, `custom`) to its FR-004 message. The custom tip is checked only when `tip` is `custom`. `split({ billCents, tipTenths, people })` works in whole numbers only: the bill in cents and the tip percentage in tenths of a percent, so `tip = billCents × tipTenths ÷ 1000` cents is exact as a fraction. It returns `tipCents`, `totalCents` and `shareCents`, each rounded half up to the nearest cent: `shareCents = floor((billCents × 1000 + billCents × tipTenths + 500 × people) ÷ (1000 × people))`, computed with integer division, so no binary rounding error can move a share by a cent. `formatDollars(cents)` returns "$" with two decimals.

### C-002 Page renderer

Source: FR-001, FR-003, FR-004, FR-005, FR-007, NFR-001, NFR-002, NFR-003
Location: `lib/page.mjs` (plain module, imports C-001's `formatDollars`)
Responsibility: return the complete HTML of the calculator page and of the "Page not found" page as strings. The calculator page is one `<form method="post" action="/">` with a visible `<label>` for each field, the tip choice as one radio group (10%, 15%, 20%, Custom) in a `<fieldset>` with the legend "Tip", the Custom tip field always present (its value is used only when Custom is chosen, because without JavaScript the field cannot appear on demand), and the "Split" submit button. `renderPage({ values, errors, result })`: with no arguments, the opening state of FR-001 (Bill total and Custom tip empty, 15% checked, People 2); with `values`, every field holds the value as entered (FR-004, FR-005); with `errors`, each message is shown below its field, tied to it with `aria-describedby`, and the field has `aria-invalid="true"`; with `result`, the panel shows "Tip", "Total" and "Each person pays" with their amounts. Every value written into the page is HTML-escaped. The layout is one column, 100% wide below 512 px and 480 px wide and centred from 512 px, with inline CSS and no script; controls are at least 44 px high. `renderNotFound()` returns the "Page not found" page with a link "Back to the calculator" to `/`.

### C-003 Request handler

Source: FR-001, FR-004, FR-006, FR-007, NFR-003, NFR-004
Location: `lib/handler.mjs` (plain module)
Responsibility: answer one request from its method, path and body alone; it keeps nothing between requests. `handle({ method, path, body })` returns `{ status, headers, body }`:
- `GET /`: 200, the opening state (`renderPage()`).
- `POST /` with an `application/x-www-form-urlencoded` body: reads the fields `bill`, `tip`, `custom`, `people` with `URLSearchParams`, calls `parseInput`; when valid, calls `split` and answers 200 with the result and the values used; when invalid, 200 with the messages and the values as entered, and no result.
- Any other path, or any other method on `/`: 404, `renderNotFound()`.
Every answer has `Content-Type: text/html; charset=utf-8` and `Cache-Control: no-store`, so no browser or proxy keeps a page with amounts (FR-006). The handler writes nothing to the logs: it never logs a request, a body or a value (NFR-004). An exception inside the handler is not caught by it; the adapter (C-004) answers it.

### C-004 Runtime adapters

Source: NFR-004, NFR-005
Location: `api/index.mjs` (Vercel Node.js function) and `server.mjs` (`node:http`, port from `PORT`, default 3000)
Responsibility: turn a platform request into `handle()`'s input and its result into the response. Each reads the body up to 2,048 bytes; a longer body is cut at 2,048 bytes, so its values fail validation and the messages of FR-004 are shown. When `handle()` throws, the adapter answers 500 with the plain text "Something went wrong. Please try again." and writes one log line with the error's name only (never its message, which could hold a value). Neither adapter logs anything else.

### C-005 Deployment configuration

Source: FR-006, NFR-005
Location: `vercel.json` and the Vercel project settings
Responsibility: `vercel.json` rewrites every path to `/api/index`, so C-003 answers every path, including unknown ones (FR-007), and sets no build or install step (no packages). Two Vercel environments: Preview (UAT) behind Vercel deployment protection, and Production. No environment variable is needed. The function's region is Singapore (`sin1`), the nearest to the office, for the response time of NFR-005.

# Interfaces

### I-1 HTTP

| Request | Answer |
| --- | --- |
| `GET /` | 200, calculator page in the opening state |
| `POST /`, fields `bill`, `tip` (`10`, `15`, `20` or `custom`), `custom`, `people` | 200, calculator page with the result and the values used, or with the messages and the values as entered |
| any other path or method | 404, "Page not found" with a link to `/` |
| `handle()` throws | 500, plain text "Something went wrong. Please try again." |

A missing `tip` field is treated as `15`, the opening choice; an unknown `tip` value is treated as `15` as well, because the page offers no other.

### I-2 Plain module functions (unit-tested with `node --test`)

| Module | Functions |
| --- | --- |
| `lib/split.mjs` | `parseInput({ bill, tip, custom, people }) → { ok, values, errors?, billCents?, tipTenths?, people? }`, `split({ billCents, tipTenths, people }) → { tipCents, totalCents, shareCents }`, `formatDollars(cents) → string`, `MESSAGES` |
| `lib/page.mjs` | `renderPage({ values?, errors?, result? }) → string`, `renderNotFound() → string` |
| `lib/handler.mjs` | `handle({ method, path, body }) → { status, headers, body }` |

# Data

The product stores no data (FR-006, OI-004). The values of one calculation exist only in the request that carries them and in the page sent back; the page is marked `no-store`.

| Field | Form name | Rule (FR-002) |
| --- | --- | --- |
| Bill total ($) | `bill` | 0.01 to 99999.99, at most two decimals; leading "$" and spaces ignored |
| Tip | `tip` | `10`, `15`, `20` or `custom` |
| Custom tip (%) | `custom` | when `tip` is `custom`: 0 to 100, at most one decimal |
| People | `people` | whole number 1 to 50 |

# Decisions and deferrals

### Technology decisions

| Decision | Choice | Decided by |
| --- | --- | --- |
| Runtime | Node.js 24 | U0APPROVER1 2026-12-03 (OI-003) |
| Framework | none: a plain request handler with Node built-ins, run as a Vercel Node.js function | U0APPROVER1 2026-12-03 (OI-010) |
| Storage | none: the product keeps no data | U0APPROVER1 2026-12-03 (OI-004) |
| Production sign-in | none: the product has no accounts | U0APPROVER1 2026-12-03 (OI-005) |
| UAT hosting | Vercel preview deployment | U0APPROVER1 2026-12-03 (OI-006) |
| UAT sign-in | none in the product; the preview is behind Vercel deployment protection | U0APPROVER1 2026-12-03 (OI-006) |
| Release hosting | Vercel production deployment | U0APPROVER1 2026-12-03 (OI-007) |
| Install command | none: the product has no packages | U0APPROVER1 2026-12-03 (OI-010) |
| Build command | none | U0APPROVER1 2026-12-03 (OI-010) |
| Start command | `node server.mjs` | U0APPROVER1 2026-12-03 (OI-010) |
| Test command | `node --test` | U0APPROVER1 2026-12-03 (OI-010) |

The unit tests (`test/*.test.mjs`) import only `lib/` and Node built-ins, so `node --test` runs them in the build sandbox. The project check starts the product with `node server.mjs` and walks AC-002 and AC-004 in real browsers, with JavaScript on and off.

### Edges of the decisions

- No storage: a refresh after a result re-posts the form only if the person confirms the browser's resend prompt; opening the page again (a new `GET /`) shows the opening state (FR-006).
- Errors: the only failure a person meets is invalid input (FR-004). An unexpected exception answers 500 with a fixed message; nothing is lost, because nothing was saved.
- Undo: nothing to undo; the person changes a value and presses Split again (FR-005).

### Deferrals

| Item | Phase | Reason | Affects how the product is built? |
| --- | --- | --- | --- |
| OI-008 UAT walkthrough link | uat | The preview URL exists only after the UAT build is deployed | No |
| OI-009 Production link | closure | The production URL exists only after release | No |

No architecture-stage open item remains.

# Candidates

### D-001 Where the calculation runs

Options: on the server when the form is posted; in the browser with JavaScript; both
Chosen: on the server
Reason: NFR-003 and EL-005 require the page to work with JavaScript off, which only a server calculation can do; doing it in both places would need the same rules twice.

### D-002 How the form is sent

Options: `GET` with the values in the query string; `POST` with the values in the body
Chosen: `POST`
Reason: Vercel's request logs record the path with its query string, so `GET` would put the amounts in a log (NFR-004), and a URL with the amounts would stay in the browser history (FR-006).

### D-003 Arithmetic

Options: JavaScript numbers in dollars with rounding at the end; whole numbers in cents and tenths of a percent
Chosen: whole numbers in cents and tenths of a percent
Reason: FR-003 fixes the rounding to the cent, and binary floating point gets it wrong for ordinary bills: for 20.90 with 15%, the total is 24.034999999999997, which rounds half up to $24.03 instead of $24.04. With whole numbers every step is exact.

### D-004 Framework

Options: none (Node built-ins); Express; Next.js
Chosen: none
Reason: one page and one form; no package is needed, so the unit tests and the product run with no install step, and there is nothing to keep up to date.

# Prototype and proof

### P-001 Exact shares

Claim: every share is the total divided by the number of people, rounded half up to the nearest cent, so people × share is within half a cent per person of the total (FR-003, OBJ-002).
Method: unit tests of `split` for AC-002 and AC-003, and a test that checks |people × share − bill × (1000 + tip) ÷ 1000| ≤ people ÷ 2 cents for every bill from 0.01 to 300.00, the tips 0, 10, 12.5, 15, 20 and 100 percent, and 1 to 50 people.
Result: not yet run
Evidence: pending: the build's test run

### P-002 Works with JavaScript off

Claim: AC-002 and AC-004 pass with JavaScript turned off (NFR-003).
Method: the project check walks AC-002 and AC-004 with JavaScript disabled in each browser.
Result: not yet run
Evidence: pending: the project check's run for the tested commit

### P-003 No amount in any log

Claim: no entered amount reaches a log (NFR-004).
Method: a unit test calls `handle()` with valid and invalid bodies while `console` is replaced and asserts nothing was written; in UAT, after AC-002 and AC-004, the Vercel runtime and request logs are searched for the amounts (AC-008).
Result: not yet run
Evidence: pending: the test run and the UAT log search

### P-004 Result within 1 second on 4G

Claim: the result appears within 1 second of pressing Split (NFR-005).
Method: in UAT, with Fast 4G throttling, measure from pressing Split to the result, ten times, including a first request after 15 minutes of no traffic.
Result: not yet run
Evidence: pending: the UAT measurement

# Traceability

| Requirement | Component | Note |
| --- | --- | --- |
| FR-001 | C-002, C-003 | Opening state on `GET /` |
| FR-002 | C-001 | `parseInput` |
| FR-003 | C-001, C-002 | `split` with whole numbers, shares to the nearest cent; result panel |
| FR-004 | C-001, C-002, C-003 | Messages below fields, values kept, no result |
| FR-005 | C-002 | Values used stay in the form |
| FR-006 | C-003, C-005 | Nothing stored; `no-store` |
| FR-007 | C-003, C-005 | Every path reaches the handler; 404 page |
| NFR-001 | C-002 | One responsive column |
| NFR-002 | C-002 | Labels, `aria-describedby`, keyboard-operable native controls |
| NFR-003 | C-002, C-003 | No script; form post |
| NFR-004 | C-003, C-004 | `POST`; no request logging |
| NFR-005 | C-004, C-005 | Small synchronous handler in Singapore |

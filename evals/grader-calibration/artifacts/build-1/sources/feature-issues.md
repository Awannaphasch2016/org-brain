# Feature issues: Bill Splitter

- Project id: bill-splitter
- Derived from: approved architecture `docs/architecture.md`, which elaborates the approved SRS and the frozen TOR.
- Status: approved at the issue-plan gate.

Order of work: the skeleton, then the split rules, then the page, then the handler and its adapters. Nothing here adds work the TOR or the architecture excludes (no accounts, no saved calculations, no payments, no other currency).

## ISS-001

Title: Project skeleton and deployment configuration
Source: C-005
Requirements: FR-006, FR-007, NFR-005
Depends: none
Acceptance: `package.json` sets `"type": "module"`, Node 24, the scripts `start` (`node server.mjs`) and `test` (`node --test`), and has no dependencies; `vercel.json` rewrites every path to `/api/index`, sets the region `sin1`, and has no build or install step; a unit test reads both files and checks each of these.

## ISS-002

Title: Split rules
Source: C-001
Requirements: FR-002, FR-003, FR-004
Depends: ISS-001
Acceptance: Unit tests that import no package show that `parseInput` accepts and refuses exactly the bounds of FR-002 with the FR-004 messages (bill empty, "abc", 0, 100000 and 12.345 refused; "$ 84.50 " and ".5" accepted; People 0, 51 and 2.5 refused; Custom tip empty, 101 and 12.55 refused when Custom is chosen and ignored otherwise), that `split` gives the results of AC-002 and AC-003, and that people × share is never less than the exact total for every bill from 0.01 to 300.00, the tips 0, 10, 12.5, 15, 20 and 100 percent, and 1 to 50 people (P-001).

## ISS-003

Title: Calculator and "Page not found" pages
Source: C-002
Requirements: FR-001, FR-003, FR-004, FR-005, FR-007, NFR-001, NFR-002, NFR-003
Depends: ISS-002
Acceptance: Unit tests show that the opening page has Bill total and Custom tip empty, 15% checked and People 2, one form posting to `/`, a visible label tied to every field, and no `<script>`; that a page with errors shows each message below its field, tied to it with `aria-describedby`, with `aria-invalid="true"` on the field, and keeps every value as entered; that a page with a result shows "Tip", "Total" and "Each person pays" with their amounts and keeps the values used; that every value written into a page is HTML-escaped; and that the "Page not found" page links to `/`.

## ISS-004

Title: Request handler and runtime adapters
Source: C-003, C-004
Requirements: FR-001, FR-004, FR-006, FR-007, NFR-003, NFR-004
Depends: ISS-003
Acceptance: Unit tests show that `GET /` answers the opening page; that `POST /` with the values of AC-002 answers $12.68, $97.18 and $24.30 with the values kept; that an invalid `POST /` answers the messages and no result; that any other path or method answers 404 "Page not found"; that every answer carries `Cache-Control: no-store`; that `handle()` writes nothing to the console for valid and invalid requests (P-003); that a body over 2,048 bytes is cut at 2,048 bytes; and that when `handle()` throws, the adapter answers 500 "Something went wrong. Please try again." and logs only the error's name.

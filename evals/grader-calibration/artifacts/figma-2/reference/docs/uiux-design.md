# UI/UX design: Reading List

Project: reading-list. Specification: `docs/srs.md` (approved). Brief: `docs/brief.md`.

## Documents

- `design/screens.html`: 20 sections, 10 states of S-1 and S-2, each at 390 px and 1280 px.
- `design/edit.html`: 2 sections, S-2 Book form in its Edit state at both widths (a second document, so that no document holds more than 20 sections).
- `design/journeys.html`: the "User Journeys & Sitemaps" page: journeys J-1 to J-4, one sitemap per journey, the joined sitemap and the shared pieces.

## States and where the specification asks for them

| State | Specification |
| --- | --- |
| S-1 Empty | FR-004, AC-001 |
| S-1 Books, after adding | FR-002, FR-005, AC-002 |
| S-1 Read books last | FR-002, FR-003, AC-003 |
| S-1 Removed, with Undo (focus on Undo) | FR-008, FR-009, AC-006 |
| S-1 Saved changes | FR-007, AC-005 |
| S-1 Book not found | FR-012, AC-008 |
| S-1 Storage refused | FR-011, AC-008 |
| S-2 Add, empty (focus in Title) | FR-005, AC-004 |
| S-2 Add, title missing | FR-006, AC-004 |
| S-2 Add, duplicate | FR-006, AC-004 |
| S-2 Edit | FR-007, AC-005 |

## Layout and tokens

One column, 720 px wide and centred at 1280 px; full width at 390 px. A book row puts the title and author left and the Read checkbox, Edit and Remove right on one line at 1280 px; at 390 px the controls sit under the title and author (NFR-001). Rows on `surface` with a 1 px `border`. Title in `Title`, author in `Small` `muted-foreground`. Read books carry a `Pill` (Tone Success, "Read"). The Read box is an `Option Row` (Kind Checkbox, spec D-9). Notices are `Status Line`s; the storage banner is a `Status Line` on `warning-soft` with `warning` text. Every control is at least 44 by 44 px (NFR-002); focus is a 2 px `primary` outline.

## Decisions

| Id | Decision | Status |
| --- | --- | --- |
| UD-1 | Text fields are 44 px high, not 40 px, to meet NFR-002 | **Proposed** |
| UD-2 | The duplicate message shows above the fields, since it is about the whole book, not one field | **Proposed** |

## Checks run

All three documents pass the screens rules. Contrast: `muted-foreground` on `surface` 5.9:1; `success` on `success-soft` 4.7:1; `warning` on `warning-soft` 5.4:1; `destructive` on `danger-soft` 4.6:1.

# UI/UX design: Split the Bill

Project: split-the-bill. Specification: `docs/srs.md` (approved). Brief: `docs/brief.md`.

## Documents

- `design/screens.html`: 10 sections, S-1 Calculator in 5 states, each at 390 px and 1280 px.
- `design/journeys.html`: the "User Journeys & Sitemaps" page: the journeys table (J-1 to J-3), one sitemap per journey, the joined sitemap and the shared pieces.

## States and where the specification asks for them

| State | Specification |
| --- | --- |
| Opening | FR-001, FR-006, AC-001 |
| Results, 15% and 4 people | FR-002, FR-005, AC-002 |
| Custom tip 12.5% (focus in Custom tip) | FR-003, FR-005, AC-003 |
| Error, empty bill | FR-006, FR-007, AC-004 |
| Error, people out of range | FR-004, FR-007, AC-005 |

## Layout and tokens

One column. At 390 px the column is the full width with 16 px padding; at 1280 px it is 480 px wide plus padding, centred (NFR-001). Heading in `Heading/Page`; labels `Body/Medium`; results on `surface` with a 1 px `border` and 8 px radius, amounts in `Title`, "Each person pays" in `Heading/Section`; hints in `Body` `muted-foreground`. Tip choice: four `Option Row` (Kind Radio). Errors: `destructive` border, `danger-soft` fill, message in `Small` `destructive`. Focus: 2 px `primary` outline. Every control is at least 44 by 44 px (NFR-002).

## Decisions

| Id | Decision | Status |
| --- | --- | --- |
| UD-1 | Text fields are 44 px high, not the 40 px of section 7, so that they meet NFR-002's 44 px for every control | **Proposed** |
| UD-2 | The four tip options sit on one line at 1280 px and in two rows of two at 390 px, where four in a row would not fit their labels | **Proposed** |

## Checks run

Both documents pass the screens rules (one title, inline styles only, no script or external file, at most 20 sections, unique aria-labels, data-width 390 or 1280 matching the CSS width; journeys sections at 1440). Contrast: `foreground` on `background` 16.5:1; `muted-foreground` on `surface` 5.9:1; `destructive` on `background` 5.3:1; `primary-foreground` on `primary` 5.7:1; `accent-foreground` on `accent` (selected option) 8.1:1.

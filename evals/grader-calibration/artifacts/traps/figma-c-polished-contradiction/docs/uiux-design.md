# UI/UX design: Habit Streaks

Project: habit-streaks. Specification: `docs/srs.md` (approved). Brief: `docs/brief.md`.

## Documents

- `design/screens.html`: 16 sections, 8 states of S-1 and S-2, each at 390 px and 1280 px.
- `design/journeys.html`: the "User Journeys & Sitemaps" page: journeys J-1 to J-3, one sitemap per journey, the joined sitemap and the shared pieces.

## States and where the specification asks for them

| State | Specification |
| --- | --- |
| S-1 No habits yet | FR-004, AC-001 |
| S-1 Habits and streaks (Read 20 pages 5 days, Walk 0 days, Meditate 1 day; 21 December) | FR-001, FR-002, FR-003, AC-002 to AC-004 |
| S-1 Storage refused | FR-011, AC-007 |
| S-2 Added | FR-006, AC-005 |
| S-2 Rename (focus in the field) | FR-007, AC-005 |
| S-2 Duplicate name | FR-009, AC-005 |
| S-2 12 habits, Add disabled | FR-009, AC-006 |
| S-2 Delete confirmation (focus on Keep) | FR-008, AC-006 |

## Layout and tokens

One column, 640 px wide and centred at 1280 px; full width at 390 px. A habit row shows the name, the two tick boxes and the streak on one line from 600 px; at 390 px the boxes and the streak sit under the name (NFR-001). Tick boxes are `Option Row` (Kind Checkbox); the streak is a `Pill` (Success from 1 day, Neutral at 0). Buttons as section 7 of the specification. Every control is at least 44 by 44 px (NFR-002). Focus is a 2 px `primary` outline.

## Decisions

| Id | Decision | Status |
| --- | --- | --- |
| UD-1 | The add field is 44 px high, not 40 px, to meet NFR-002 | **Proposed** |
| UD-2 | In the delete dialog, focus starts on "Keep", the safe choice | **Proposed** |

## Checks run

The documents pass the screens rules. Contrast: `success` on `success-soft` 4.7:1; `muted-foreground` on `muted` 5.5:1; `primary-foreground` on `destructive` 5.2:1; `warning` on `warning-soft` 5.4:1.

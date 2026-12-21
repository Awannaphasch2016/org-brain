# Web design specification: Habit Streaks

Project: habit-streaks. Written from the brief (`docs/brief.md`). Version 1.

## 1. Purpose and scope

Habit Streaks lets one person tick the habits they did each day and see each habit's streak, the number of days in a row they have done it (B-1, B-3). Up to 10 habits (B-2).

Who uses it: one person, in one browser (B-5).

In scope: ticking today and yesterday for each habit (B-2); the streak of each habit, which starts again from zero after a missed day (B-3, B-4); adding, renaming and deleting habits (B-5); keeping everything in the browser (B-6).

Out of scope, as the brief says: "no accounts and no reminders" (B-6). There is no sign-in, no notification of any kind, no sync between browsers, no history view beyond yesterday, and no ticking of days before yesterday (D-1).

## 2. Users and roles

There is one role: anyone who opens the app in that browser (R-1). R-1 may do every action in this specification. There are no accounts, so no account is created, changed, disabled or removed, and there is no sign-in or session (B-6).

## 3. Screens and navigation

| Id | Name | Route | Purpose | Reached by | Requirements |
| --- | --- | --- | --- | --- | --- |
| S-1 | Today | `#/` | Tick today and yesterday for each habit and see each streak | Opening the app; "Done" on S-2 | FR-001 to FR-005, FR-010, FR-011 |
| S-2 | Manage habits | `#/habits` | Add, rename and delete habits | "Manage habits" on S-1 | FR-006 to FR-009 |

Navigation model: S-1 is the first screen. "Habit Streaks" (heading) and "Manage habits" are always visible on S-1; S-2 shows "Done", which returns to S-1. Both screens are reachable from S-1 in one step. Any other route shows S-1.

## 4. User journeys

### J-1 Tick today's habits

Trigger: the person did a habit today.

1. S-1 lists each habit with two tick boxes, "Yesterday" and "Today", and its streak, for example "Streak: 4 days".
2. They tick "Today" on "Read 20 pages". The tick is saved and the streak updates at once (FR-002, FR-003).

End state: today's tick is stored and the streak shown matches FR-003.

Alternate paths:
- They ticked by mistake: unticking removes the tick and the streak returns to its value without it (FR-002).
- They forgot yesterday: they tick "Yesterday" (FR-002).
- No habits yet: the empty state of FR-004.
- Storage refused: the banner of FR-011.
- Refusal: there is one role and no action is refused (section 2).

### J-2 Manage habits

Trigger: the person starts, renames or drops a habit.

1. On S-1 they choose "Manage habits". S-2 lists the habits in their order with "Rename" and "Delete", and an "Add habit" field with "Add".
2. Add: they type "Stretch" and choose "Add". It appears at the end of the list with the notice "Added “Stretch”." (FR-006).
3. Rename: "Rename" turns the name into a field with "Save" and "Cancel"; saving keeps the habit's ticks and streak (FR-007).
4. Delete: "Delete" asks "Delete “Stretch” and its ticks? This cannot be undone." with "Delete" and "Keep"; "Delete" removes the habit and all its ticks (FR-008).
5. "Done" returns to S-1.

Error paths: an empty name, a name over 40 characters, or a duplicate name (ignoring case and outer spaces) shows the message of section 6 under the field and nothing is saved; with 10 habits, "Add" is disabled and "You can track up to 10 habits." is shown (FR-009).

### J-3 Come back the next day

Trigger: the person opens the app on a later day.

1. S-1 shows today's date. What was "Today" is now "Yesterday"; "Today" is unticked (FR-005).
2. A habit whose yesterday is not ticked has a streak of 0 (FR-003).

End state: the streaks follow FR-003 for the new date.

## 5. Functional requirements

### FR-001

S-1 shall list every habit in the order it was added, each with its name, a "Yesterday" tick box, a "Today" tick box and its streak, and shall show today's date as "Today, <weekday> <day> <month>" (for example "Today, Monday 21 December").

Screens: S-1. Acceptance checks: AC-001, AC-002.
Source: B-1, B-2

### FR-002

Ticking a box shall record that the habit was done on that day; unticking shall remove the record. Each change is saved at once and the streak updates at once. Only today and yesterday can be ticked.

Screens: S-1. Acceptance checks: AC-002, AC-003.
Source: B-2, D-1

### FR-003

A habit's streak shall be the number of days in a row, counted back from the latest of today and yesterday that is ticked, on which the habit is ticked. When neither today nor yesterday is ticked, the streak is 0. It is shown as "Streak: <n> days", or "Streak: 1 day" for 1.

Worked example 1: today is 21 December. Ticked: 17, 18, 19, 20 and 21 December. Latest ticked of today and yesterday: 21. Days in a row back from 21: 21, 20, 19, 18, 17 = 5. Streak: 5 days.

Worked example 2: today is 21 December. Ticked: 18, 19 and 20 December, not 21. Latest ticked: 20 (yesterday). Days in a row: 20, 19, 18 = 3. Streak: 3 days; ticking today makes it 4.

Worked example 3: today is 21 December. Ticked: 18 and 19 December. Neither 21 nor 20 is ticked, so a day was missed: Streak: 0 days.

Screens: S-1. Acceptance checks: AC-002, AC-003, AC-004.
Source: B-3, B-4, D-2

State of a habit's day:

```mermaid
stateDiagram-v2
  [*] --> NotDone
  NotDone --> Done: tick (today or yesterday only)
  Done --> NotDone: untick (today or yesterday only)
  NotDone --> Locked: the day becomes older than yesterday
  Done --> Locked: the day becomes older than yesterday
```

Who may change it: R-1, the only role; a locked day cannot be changed by anyone.

### FR-004

With no habits, S-1 shall show "No habits yet." and a "Add your first habit" button that opens S-2.

Screens: S-1, S-2. Acceptance checks: AC-001.
Source: D-3

### FR-005

When the date changes, at midnight in the browser's time zone or when the app is opened on a later day, S-1 shall show the new date, with yesterday's and today's boxes for the new date.

Screens: S-1. Acceptance checks: AC-004.
Source: B-2, D-4

### FR-006

S-2 shall add a habit with a valid name at the end of the list, unticked, and show "Added “<name>”." for 5 seconds.

Screens: S-2. Acceptance checks: AC-005.
Source: B-5

### FR-007

S-2 shall rename a habit to a valid name and keep its ticks; "Cancel" keeps the old name.

Screens: S-2. Acceptance checks: AC-005.
Source: B-5

### FR-008

S-2 shall delete a habit and all its ticks only after the person confirms in the dialog of J-2; "Keep" changes nothing.

Screens: S-2. Acceptance checks: AC-006.
Source: B-5, D-5

### FR-009

S-2 shall refuse a name that breaks a rule of section 6, showing its message and saving nothing, and shall disable "Add" with the message "You can track up to 10 habits." while there are 10 habits.

Screens: S-2. Acceptance checks: AC-005, AC-006.
Source: B-2, D-6

### FR-010

The app shall keep the habits and their ticks in the browser's local storage until the person deletes them or clears the browser's data; a refresh keeps everything. Ticks dated 400 or more days before today are removed to keep storage small, so a streak, today included, is shown as at most 400 days (D-7).

Screens: S-1, S-2. Acceptance checks: AC-007.
Source: B-6, D-7

### FR-011

When the browser refuses to store a change, the change shall stay on screen and the banner "Your habits could not be saved in this browser. Changes will be lost when you close the page." shall show until a later save succeeds.

Screens: S-1, S-2. Acceptance checks: AC-007.
Source: D-8

## 6. Content and data

E-1 Habit: name (text, required, 1 to 40 characters after outer spaces are removed, unique ignoring case), position (set by the app, the order added). Messages: empty "Enter a habit name."; too long "Keep the name to 40 characters or fewer."; duplicate "You already track a habit with this name."; limit "You can track up to 10 habits.". R-1 may create, read, rename and delete a habit.

E-2 Tick: habit, date (today or yesterday when made). Created by ticking, deleted by unticking or with its habit. A tick cannot be edited.

Storage: the browser's local storage, kept until deleted or until the browser's data is cleared; ticks dated 400 or more days before today are removed (FR-010). There is no recovery of cleared data. Seed data: none. The list on both screens is in the order added; there is no paging (at most 10).

Copy: as in the journeys, FR-004 and FR-011.

## 7. Visual design

Design system: the company's `DS-company` (`design-system.json`).

- S-1: one column, max width 640 px, centred, on `background`. Heading "Habit Streaks" in `Heading/Page`; the date in `Body` `muted-foreground`; "Manage habits" `Button` (Variant Outline, Icon `settings`). Each habit is a row on `surface` with a 1 px `border`: name in `Title`; two `Option Row` components (Kind Checkbox, Label "Yesterday" or "Today", Selected On/Off); the streak as a `Pill` (Tone Success when the streak is 1 or more, Tone Neutral at 0).
- S-2: heading "Manage habits" in `Heading/Page`; "Done" `Button` (Variant Primary); rows with the name in `Body/Medium` and "Rename" (Variant Ghost, Icon `pencil`) and "Delete" (Variant Destructive, Size Small, Icon `x`); the add field (a plain field, 44 px high, 1 px `muted-foreground` border, as the design system's `input` colour reaches only 1.4:1 against `background`, 8 px radius, D-9) with "Add" (Variant Primary, Icon `plus`). The delete dialog: `surface` panel, text in `Body`, "Delete" (Destructive) and "Keep" (Outline).
- States: buttons default, hover, focus (2 px `primary` outline), active, disabled ("Add" at 10 habits); fields default, focus, error (`destructive` border, `danger-soft` fill, message in `Small` `destructive`); empty (FR-004); no loading state; notices in a `Status Line`; the storage banner as a plain row (the design system has no banner component and its `Status Line` carries text only): a `warning-soft` fill, a 1 px `warning` border, the `alert` icon and its text in `Body` `warning`.

## 8. Responsive behaviour

### NFR-001

From 600 px up, a habit row shows the name, the two tick boxes and the streak on one line; below 600 px, the tick boxes and the streak move under the name. Between 320 px and 1920 px no screen scrolls sideways, including at 390 px.

Acceptance checks: AC-008.
Source: D-10

### NFR-002

Every control shall be at least 44 by 44 px.

Acceptance checks: AC-008.
Source: D-10

## 9. Accessibility

### NFR-003

WCAG 2.2 AA. Focus order on S-1: "Manage habits", then per habit "Yesterday", "Today"; on S-2: each row's "Rename", "Delete", then the add field, "Add", "Done". The delete dialog traps focus, starts on "Keep", and returns focus to the row's "Delete" when closed. Focus is always visible.

Acceptance checks: AC-009.
Source: D-10

### NFR-004

Each tick box's accessible name includes the habit and the day ("Read 20 pages, today"); streak changes and notices are announced politely; fields have visible labels and their messages are tied to them. Contrast at least 4.5:1 for text and 3:1 for controls; one `h1` per screen, a `main` landmark, `lang="en"`; no animation.

Acceptance checks: AC-009.
Source: D-10

## 10. Quality targets

### NFR-005

The last two versions of Chrome, Firefox, Safari and Edge are supported. S-1 is usable within 2 seconds on 4G, and a tick shows within 100 ms. Once loaded, the app works offline.

Acceptance checks: AC-008, AC-009.
Source: D-11

## 11. Integrations, simulation and failures

There are no external integrations. Nothing is simulated. Two tabs of the same browser may change the habits: each change is written at once and the other tab reloads the stored data on the `storage` event, so the last change wins (D-12). A failed save is handled by FR-011; closing the page then loses those changes, as the banner says. Clearing the browser's data removes everything for good.

## 12. Acceptance checks

Checks run at 390 px wide, in the order written, with the browser clock set as stated. AC-001 starts with empty storage; later checks continue from the previous state.

### AC-001

Start: empty storage; clock 21 December, 09:00. Steps: open `#/`. Expected: "No habits yet." and "Add your first habit"; choosing it opens S-2.
Verifies: FR-004

### AC-002

Steps: on S-2 add "Read 20 pages" and "Walk"; choose "Done". Expected: S-1 shows "Today, Monday 21 December" and both habits in that order, unticked, each "Streak: 0 days". Tick "Today" on "Walk". Expected: "Walk" shows "Streak: 1 day".
Verifies: FR-001, FR-002, FR-003

### AC-003

Steps: tick "Yesterday" on "Read 20 pages". Expected: "Streak: 1 day". Tick "Today" on it. Expected: "Streak: 2 days". Untick "Today". Expected: "Streak: 1 day".
Verifies: FR-002, FR-003

### AC-004

Start: in an automated test, seed "Read 20 pages" with ticks on 17, 18, 19 and 20 December and "Walk" with ticks on 18 and 19 December; clock 21 December. Expected: "Read 20 pages" shows "Streak: 4 days" and "Walk" "Streak: 0 days". Tick today on "Read 20 pages": "Streak: 5 days". Move the clock to 22 December 00:01. Expected: the date reads "Today, Tuesday 22 December"; "Read 20 pages" has "Yesterday" ticked and "Today" unticked and still shows "Streak: 5 days"; the boxes for 20 December are gone.
Verifies: FR-003, FR-005

### AC-005

Steps: on S-2 try to add "", "   ", a name of 41 characters, and "walk". Expected: "Enter a habit name.", the same, "Keep the name to 40 characters or fewer.", "You already track a habit with this name."; nothing added. Rename "Walk" to "Evening walk" and save: its ticks and streak are kept on S-1. Rename it again and choose "Cancel": the name stays "Evening walk".
Verifies: FR-006, FR-007, FR-009

### AC-006

Steps: add habits until there are 10. Expected: "Add" is disabled and "You can track up to 10 habits." shows. Choose "Delete" on the tenth habit, then "Keep": nothing changes. Choose "Delete" again, then "Delete": the habit and its ticks are gone and "Add" is enabled.
Verifies: FR-008, FR-009

### AC-007

Steps: refresh, then close and reopen the browser. Expected: the same habits, ticks and streaks. Then make storage refuse writes and tick a box. Expected: the tick shows and the banner of FR-011 appears; allow writes and tick again: the banner disappears. In an automated test, seed a tick dated 400 days before today and one dated 399 days before today, and load: the first is removed from storage and the second is kept.
Verifies: FR-010, FR-011

### AC-008

Steps: in each supported browser, at 390 px and 1280 px, run AC-002 against empty storage; throttle to Fast 4G and load. Expected: no sideways scrolling; rows wrap below 600 px only; every control at least 44 by 44 px; usable within 2 seconds; a tick shows within 100 ms; with the network off, ticking still works.
Verifies: NFR-001, NFR-002, NFR-005

### AC-009

Steps: with only the keyboard and a screen reader, run AC-003 and the delete steps of AC-006; then run axe (WCAG 2.2 AA) on both screens and the dialog. Expected: the focus order and dialog behaviour of NFR-003; tick boxes named with habit and day; streak changes announced; no axe violations; one `h1` per screen, `main`, `lang="en"`.
Verifies: NFR-003, NFR-004, NFR-005

Reference scenario: AC-001 to AC-004 walk the brief's use from start to end: create habits, tick today and yesterday, see the streaks, and see a missed day reset a streak.

## 13. Decision register

| Id | Decision | Why | Status |
| --- | --- | --- | --- |
| D-1 | Only today and yesterday can be ticked; no history view | The brief allows yesterday "in case I forgot" | **Proposed** |
| D-2 | While today is not ticked, the streak counts up to yesterday, so it is not shown as 0 before the day is over | The brief says the streak starts again only after a missed day | **Proposed** |
| D-3 | The empty-state copy of FR-004 | The brief gives no copy | **Proposed** |
| D-4 | The day changes at midnight in the browser's time zone | One person, one browser | **Proposed** |
| D-5 | Deleting asks for confirmation and cannot be undone | Deleting removes a streak's history | **Proposed** |
| D-6 | Names of 1 to 40 characters, unique ignoring case | Short names fit a phone row | **Proposed** |
| D-7 | Ticks dated 400 or more days before today are removed | Keeps storage small; a streak shows at most 400 days | **Proposed** |
| D-8 | The storage-failure banner of FR-011 | The brief does not say | **Proposed** |
| D-9 | Plain text field styled with tokens; `Option Row` as tick box | The design system has no text-field or checkbox component | **Proposed** |
| D-10 | Breakpoint 600 px, 44 px targets, WCAG 2.2 AA | Phone width: the Company UX baseline; 44 px targets and WCAG 2.2 AA: the author's proposal for phone use and accessibility, as no company document requires them | **Proposed** |
| D-11 | Browsers and speed targets of NFR-005 | The brief names none | **Proposed** |
| D-12 | Two tabs: last change wins | Same browser, one store | **Proposed** |

## 14. Traceability

Brief statements:

- B-1: "A habit tracker just for me."
- B-2: "I keep a list of up to 10 habits. Each day I tick the habits I did that day, and I can also tick yesterday in case I forgot."
- B-3: "Each habit shows its streak: how many days in a row I have done it."
- B-4: "If I miss a day, the streak starts again from zero."
- B-5: "I can add, rename and delete habits."
- B-6: "Everything stays in this browser; no accounts and no reminders."

| Requirement | Source | Screens | Checks | Status |
| --- | --- | --- | --- | --- |
| FR-001 | B-1, B-2 | S-1 | AC-001, AC-002 | covered |
| FR-002 | B-2, D-1 | S-1 | AC-002, AC-003 | covered |
| FR-003 | B-3, B-4, D-2 | S-1 | AC-002, AC-003, AC-004 | covered |
| FR-004 | D-3 | S-1, S-2 | AC-001 | covered |
| FR-005 | B-2, D-4 | S-1 | AC-004 | covered |
| FR-006 | B-5 | S-2 | AC-005 | covered |
| FR-007 | B-5 | S-2 | AC-005 | covered |
| FR-008 | B-5, D-5 | S-2 | AC-006 | covered |
| FR-009 | B-2, D-6 | S-2 | AC-005, AC-006 | covered |
| FR-010 | B-6, D-7 | S-1, S-2 | AC-007 | covered |
| FR-011 | D-8 | S-1, S-2 | AC-007 | covered |
| NFR-001 | D-10 | S-1, S-2 | AC-008 | covered |
| NFR-002 | D-10 | S-1, S-2 | AC-008 | covered |
| NFR-003 | D-10 | S-1, S-2 | AC-009 | covered |
| NFR-004 | D-10 | S-1, S-2 | AC-009 | covered |
| NFR-005 | D-11 | S-1, S-2 | AC-008, AC-009 | covered |

Every brief statement B-1 to B-6 is the source of at least one requirement, so no row has status N/A.

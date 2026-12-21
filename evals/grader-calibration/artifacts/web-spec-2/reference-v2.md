# Web design specification: Reading List

Project: reading-list. Written from the brief (`docs/brief.md`). Version 1.

## 1. Purpose and scope

Reading List keeps one person's list of books in their browser: they add books, mark them read or unread, fix and remove them, and find the list again the next day on the same browser (B-1, B-5).

Who uses it: one person, on a laptop and a phone (B-6).

In scope: adding a book with a title and an optional author (B-2); marking a book read and back to unread (B-3); a list with unread books first (B-4); editing a book's title and author, and removing a book with a way to take the removal back (B-5); keeping the list in the browser between visits (B-5).

Out of scope, as the brief says: "there is no sign-in and nothing is shared" (B-6). There are no accounts, no sync between the laptop and the phone (each browser keeps its own list, D-1), no import or export, no search, no ratings and no covers.

## 2. Users and roles

There is one role: anyone who opens the app in that browser (R-1). R-1 may do every action in this specification. There are no accounts, so no account is created, changed, disabled or removed, and there is no sign-in or session (B-6).

## 3. Screens and navigation

| Id | Name | Route | Purpose | Reached by | Requirements |
| --- | --- | --- | --- | --- | --- |
| S-1 | Reading list | `#/` | See the list, mark books read or unread, remove a book, undo a removal | Opening the app; "Back to list" on S-2; after saving or cancelling on S-2 | FR-001 to FR-004, FR-007 to FR-011 |
| S-2 | Book form | `#/add` to add, `#/edit/<book id>` to edit | Enter or change a book's title and author | "Add book" on S-1; "Edit" on a book row of S-1 | FR-005, FR-006, FR-012 |

Navigation model: S-1 is the first screen. Its page heading "Reading List" and its "Add book" button are always visible on S-1. S-2 shows "Back to list" at the top, which returns to S-1 without saving; the browser's back button does the same. Every screen is reachable from S-1 in one step. A route that is not listed, or `#/edit/<id>` for a book that does not exist, shows S-1 with the notice "That book is not on your list." (FR-012).

## 4. User journeys

### J-1 Add a book

Trigger: the person wants to remember a book.

1. On S-1 they choose "Add book". S-2 opens at `#/add` with empty Title and Author fields, focus in Title.
2. They type "The Hobbit" in Title and "J. R. R. Tolkien" in Author and choose "Save".
3. S-1 opens. The book is at the top of the unread books with the notice "Added “The Hobbit”." for 5 seconds (FR-005, FR-002).

End state: the book is stored as unread (FR-001).

Alternate and error paths:
- Empty title (or only spaces): S-2 stays, the typed author is kept, and "Enter a title." appears below Title (FR-006).
- Title over 200 or author over 120 characters: the length message of section 6 appears and nothing is saved (FR-006).
- Duplicate: a book with the same title and author (ignoring case and outer spaces) is already on the list. S-2 stays and shows "This book is already on your list." with nothing saved (FR-006, D-4).
- Cancel: "Back to list" returns to S-1; nothing is saved.
- Storage full or blocked: see J-4.
- Refusal: there is one role and no action is refused (section 2).

### J-2 Mark a book read or unread

Trigger: the person finishes a book, or marked one by mistake.

1. On S-1 they tick the book's "Read" checkbox. The book moves to the read part of the list, below every unread book (FR-003, FR-002).
2. To undo, they untick it; it moves back among the unread books, in its added order (FR-003).

End state: the stored status matches the tick.

### J-3 Fix or remove a book, and take a removal back

Trigger: a typo, or a book the person no longer wants.

1. On S-1 they choose "Edit" on the book's row. S-2 opens at `#/edit/<book id>` with the stored values.
2. They correct the title and choose "Save". S-1 opens with the notice "Saved changes." (FR-007). The book keeps its place and status. The validation and duplicate paths of J-1 apply.
3. Later they choose "Remove" on a row. The book disappears at once and the notice "Removed “<title>”." with an "Undo" button stays for 10 seconds (FR-008).
4. If they choose "Undo" within those 10 seconds, the book returns with its title, author, status and place (FR-009). After 10 seconds, or once another book is removed, the removal is final.

End state: the list holds the corrected book; a removed book is gone unless it was undone.

Alternate paths: nothing found (an edit link to a book removed in another tab) shows S-1 with "That book is not on your list." (FR-012). An empty list shows the empty state of FR-004.

### J-4 Come back tomorrow, and storage failures

Trigger: the person opens the app again on the same browser.

1. S-1 shows the list as it was, with every book's status (FR-010).
2. If the browser refuses to store (storage full, or private browsing that blocks storage), the change is kept on screen and the banner "Your list could not be saved in this browser. Changes will be lost when you close the page." stays at the top of S-1 until a save succeeds (FR-011).

End state: the list is as last saved.

## 5. Functional requirements

### List

#### FR-001

The app shall store each book with a title, an optional author, a status (Unread or Read) and the time it was added; a new book is Unread.

Screens: S-1, S-2. Acceptance checks: AC-002.
Source: B-2, B-3

#### FR-002

S-1 shall list every unread book first, newest added first, then every read book, newest added first. Each row shows the title in full, the author when there is one, a "Read" checkbox, "Edit" and "Remove".

Example: added in order A (read), B, C (read), D. The list is D, B, C, A.

Screens: S-1. Acceptance checks: AC-002, AC-003.
Source: B-4, D-2

#### FR-003

Ticking a book's "Read" checkbox shall set it to Read and unticking shall set it to Unread, saved at once, and the book shall move to its place under FR-002.

State diagram:

```mermaid
stateDiagram-v2
  [*] --> Unread: added (FR-005)
  Unread --> Read: tick Read
  Read --> Unread: untick Read
  Unread --> [*]: removed and not undone (FR-008)
  Read --> [*]: removed and not undone (FR-008)
```

Who may change it: R-1, the only role.

Screens: S-1. Acceptance checks: AC-003.
Source: B-3

#### FR-004

When the list is empty, S-1 shall show "Your reading list is empty." and the "Add book" button.

Screens: S-1. Acceptance checks: AC-001.
Source: D-3

### Adding and editing

#### FR-005

Saving a valid new book on S-2 shall store it, return to S-1, and show "Added “<title>”." for 5 seconds.

Screens: S-2, S-1. Acceptance checks: AC-002.
Source: B-2

#### FR-006

S-2 shall refuse to save a book whose title or author breaks a rule of section 6, or that duplicates a book already on the list (same title and author, ignoring case and outer spaces; the book being edited does not count), showing the rule's message below its field or, for a duplicate, above the form; the typed values stay in the form and nothing is saved.

Screens: S-2. Acceptance checks: AC-004.
Source: B-2, D-4, D-5

#### FR-007

Saving a valid edit on S-2 shall store the new title and author, keep the book's status and added time, return to S-1, and show "Saved changes." for 5 seconds.

Screens: S-2, S-1. Acceptance checks: AC-005.
Source: B-5

### Removing

#### FR-008

"Remove" on a row shall remove the book from the list at once and show "Removed “<title>”." with an "Undo" button for 10 seconds; when the 10 seconds end, or another book is removed, the removal becomes final.

Screens: S-1. Acceptance checks: AC-006.
Source: B-5, D-6

#### FR-009

"Undo" shall put the removed book back with its title, author, status and added time, so it returns to its former place.

Screens: S-1. Acceptance checks: AC-006.
Source: B-5

### Keeping the list

#### FR-010

The app shall keep the list in the browser's local storage, so that it is the same after a refresh, after closing the browser, and on a later day in the same browser. It is kept until the person removes the books or clears the browser's data.

Screens: S-1. Acceptance checks: AC-007.
Source: B-5, D-1

#### FR-011

When the browser refuses to store a change, the app shall keep the change on screen and show the banner of J-4 until a later save succeeds.

Screens: S-1, S-2. Acceptance checks: AC-008.
Source: D-7

#### FR-012

A route that is not listed in section 3, or an edit route for a book that is not on the list, shall show S-1 with the notice "That book is not on your list." for 5 seconds.

Screens: S-1. Acceptance checks: AC-008.
Source: D-8

## 6. Content and data

E-1 Book:

| Field | Type | Required | Limits | Message when invalid |
| --- | --- | --- | --- | --- |
| Title | Text | Yes | 1 to 200 characters after outer spaces are removed | Empty or only spaces: "Enter a title." Too long: "Keep the title to 200 characters or fewer." |
| Author | Text | No | 0 to 120 characters after outer spaces are removed | "Keep the author to 120 characters or fewer." |
| Status | Unread or Read | Set by the app | New books are Unread | Never invalid |
| Added | Date and time | Set by the app | The time of saving | Never invalid |

Operations: R-1 may create, read, edit and delete a book (delete with undo, FR-008, FR-009). Outer spaces are removed before saving. Duplicates: refused (FR-006). There is one list, ordered by FR-002, with no paging.

Where and how long: in the browser's local storage, until the person removes the books or clears the browser's data (FR-010). A refresh keeps everything. There is no recovery of cleared browser data (D-1).

Seed data: none; the first visit shows the empty state.

Copy: empty state "Your reading list is empty."; notices "Added “<title>”.", "Saved changes.", "Removed “<title>”." with "Undo", "That book is not on your list."; duplicate "This book is already on your list."; storage banner as in J-4.

## 7. Visual design

Design system: the company's `DS-company` (`design-system.json`).

- S-1 layout: one column, max width 720 px, centred on `background`. Header row: "Reading List" in `Heading/Page` and an "Add book" `Button` (Variant Primary, Show icon on, Icon `plus`). Below, the list: rows on `surface` separated by 1 px `border`. Each row: title in `Title`, author in `Small` `muted-foreground`, a "Read" checkbox, an "Edit" `Button` (Variant Ghost, Size Small, Icon `pencil`) and a "Remove" `Button` (Variant Ghost, Size Small, Icon `x`). Read books show a `Pill` (Tone Success, Label "Read").
- The "Read" checkbox: the design system has no checkbox component apart from `Option Row`; the row uses `Option Row` (Kind Checkbox, Show description off, Label "Read", Selected On/Off) (D-9).
- Notices: a `Status Line` at the top of the list; the removal notice adds an "Undo" `Button` (Variant Outline, Size Small, Icon `rotate-cw`). The storage banner: the design system has no banner component and its `Status Line` carries text only, so the banner is a plain row with a `warning-soft` fill, a 1 px `warning` border, the `alert` icon and its text in `Body` `warning`.
- S-2 layout: "Back to list" `Button` (Variant Ghost, Icon `arrow-left`); heading "Add book" or "Edit book" in `Heading/Page`; Title and Author fields; "Save" `Button` (Variant Primary). Fields are plain fields, 44 px high, 1 px `muted-foreground` border (the design system's `input` colour reaches only 1.4:1 against `background`), 8 px radius, label in `Body/Medium` (the design system has no text-field component, D-9).
- States: buttons default, hover, focus (2 px `primary` outline), active, disabled (Save is never disabled; validation runs on save); fields default, focus, error (`destructive` border, `danger-soft` fill, message in `Small` `destructive`); list empty (FR-004); no loading state (storage is local and immediate); success notices as above.

## 8. Responsive behaviour

### NFR-001

From 768 px up, a book row shows title and author on the left and the checkbox and buttons on the right on one line; below 768 px, the checkbox and buttons move under the title and author. Between 320 px and 1920 px no screen scrolls sideways, including at 390 px.

Acceptance checks: AC-009.
Source: B-6

### NFR-002

Every control, including each row's checkbox and buttons, shall be at least 44 by 44 px.

Acceptance checks: AC-009.
Source: B-6, D-10

## 9. Accessibility

### NFR-003

The app shall meet WCAG 2.2 AA. On S-1 the focus order is "Add book", then each row's "Read", "Edit", "Remove" in list order, then a notice's "Undo"; on S-2 it is "Back to list", Title, Author, Save. Focus is always visible. After saving or cancelling on S-2, focus goes to the S-1 heading; after Remove, focus goes to "Undo".

Acceptance checks: AC-010.
Source: D-10

### NFR-004

Every control shall have an accessible name that includes the book's title where it acts on a book (for example "Remove The Hobbit"); fields have visible labels; error messages are tied to their fields; notices and the banner are announced as a polite live region.

Acceptance checks: AC-010.
Source: D-10

### NFR-005

Text contrast at least 4.5:1, controls and large text at least 3:1; each screen has one `h1`, a `main` landmark and `lang="en"`; there is no animation, so reduced motion needs nothing more.

Acceptance checks: AC-011.
Source: D-10

## 10. Quality targets

### NFR-006

The app shall support the last two versions of Chrome, Firefox, Safari and Edge, on laptops and phones.

Acceptance checks: AC-009.
Source: B-6, D-11

### NFR-007

S-1 shall be usable within 2 seconds on a 4G connection with 500 books stored, and every change shall show within 100 ms.

Acceptance checks: AC-011.
Source: D-11

### NFR-008

Once loaded, the app shall work offline, because the list is kept in the browser; a failed save is handled by FR-011.

Acceptance checks: AC-011.
Source: B-5, D-11

## 11. Integrations, simulation and failures

There are no external integrations. Nothing is simulated: the list is really kept in the browser's local storage. Two tabs of the same browser can change the list: each change is written at once and the other tab reads the stored list when it next renders after the `storage` event, so the last change wins and no tab shows a book that was removed elsewhere for longer than that (D-12). A failed save keeps the change on screen and shows the banner of FR-011; closing the page then loses the unsaved changes, as the banner says. Clearing the browser's data removes the list for good (D-1).

## 12. Acceptance checks

Each check runs at 390 px wide unless it says otherwise, and in the order written. AC-001 starts with empty browser storage; later checks continue from the state the previous check left.

### AC-001

Start: empty local storage. Steps: open `#/`. Expected: "Your reading list is empty." and the "Add book" button.
Verifies: FR-004

### AC-002

Steps: add, in this order, A "Dune" by "Frank Herbert", B "Emma" (no author), C "Ulysses" by "James Joyce", D "Beloved" by "Toni Morrison"; after each save S-1 shows "Added “<title>”.". Expected after all four: the list is D, C, B, A, all unread; B's row shows no author.
Verifies: FR-001, FR-002, FR-005

### AC-003

Steps: tick Read on A, then on C. Expected: the list is D, B, C, A; C and A show the "Read" pill. Untick C. Expected: D, C, B, A with only A read. Tick C again. Expected: D, B, C, A.
Verifies: FR-002, FR-003

### AC-004

Steps: choose "Add book"; save with Title "   ". Expected: "Enter a title." and nothing saved. Title of 201 characters: "Keep the title to 200 characters or fewer."; a title of exactly 200 characters with Author empty is accepted; on S-1, remove that book and let its 10 seconds pass. Author of 121 characters: "Keep the author to 120 characters or fewer.". Title " dune " with Author "frank herbert": "This book is already on your list." and nothing saved; the typed values stay in the form.
Verifies: FR-006

### AC-005

Steps: choose "Edit" on B; change Title to "Emma " plus Author "Jane Austen"; save. Expected: S-1 shows "Saved changes."; B reads "Emma" by "Jane Austen", still unread, and the order is still D, B, C, A. Editing D to Title "Dune", Author "Frank Herbert" is refused as a duplicate.
Verifies: FR-007

### AC-006

Steps: choose "Remove" on B. Expected: B disappears; "Removed “Emma”." with "Undo" shows, and focus is on "Undo". Choose "Undo" within 10 seconds. Expected: B is back in its place with its author and status. Remove B again and wait 11 seconds. Expected: the notice is gone and B stays removed. Remove D, then remove C within 10 seconds. Expected: only "Removed “Ulysses”." with "Undo" shows; D's removal is final.
Verifies: FR-008, FR-009

### AC-007

Start: the state AC-006 left once its last notice has gone: only A, Read. Steps: refresh; then close the browser and open `#/` again. Expected: each time, the list holds only A, with the "Read" pill.
Verifies: FR-010

### AC-008

Steps: in an automated browser test, make local storage refuse writes; untick Read on A (the one book AC-007 leaves, already Read). Expected: the change shows and the banner "Your list could not be saved in this browser. Changes will be lost when you close the page." appears; allow writes again and make another change: the banner disappears. Then open `#/edit/does-not-exist` and `#/nowhere`. Expected: S-1 with "That book is not on your list.".
Verifies: FR-011, FR-012

### AC-009

Steps: in each supported browser (NFR-006), at 390 px and at 1280 px, run AC-002 and AC-003 against empty storage. Expected: no sideways scrolling; at 390 px the row controls sit under the title, at 1280 px on the same line; every control measures at least 44 by 44 px.
Verifies: NFR-001, NFR-002, NFR-006

### AC-010

Steps: with only the keyboard and a screen reader, run AC-002 and AC-006. Expected: the focus order and focus moves of NFR-003; controls are announced with the book's title; notices are announced.
Verifies: NFR-003, NFR-004

### AC-011

Steps: run axe (WCAG 2.2 AA) on S-1 empty, S-1 with books and a notice, and S-2 with an error. Expected: no violations, one `h1` per screen, `main`, `lang="en"`. Then seed 500 books in an automated test, throttle to Fast 4G and load `#/`: usable within 2 seconds; a tick shows within 100 ms; with the network off, a tick still works and persists.
Verifies: NFR-005, NFR-007, NFR-008

Reference scenario: AC-002 to AC-007 walk the brief's use from start to end with data: add books, mark them read, fix one, remove one and take it back, and find the list again later.

## 13. Decision register

| Id | Decision | Why | Status |
| --- | --- | --- | --- |
| D-1 | Each browser keeps its own list; no sync, no export, no recovery after clearing browser data | "nothing is shared" and no sign-in | **Proposed** |
| D-2 | Within unread and within read, newest added first | The brief orders only unread before read | **Proposed** |
| D-3 | The empty-state copy of FR-004 | The brief gives no copy | **Proposed** |
| D-4 | A duplicate (same title and author, ignoring case and outer spaces) is refused | Avoids a list with the same book twice | **Proposed** |
| D-5 | Title 1 to 200 and author 0 to 120 characters | Long enough for real titles | **Proposed** |
| D-6 | Undo lasts 10 seconds and covers only the last removal | "easy to take back" with a simple rule | **Proposed** |
| D-7 | The storage-failure banner and behaviour of FR-011 | The brief does not say | **Proposed** |
| D-8 | Unknown routes and missing books show S-1 with a notice | No dead ends | **Proposed** |
| D-9 | `Option Row` as the checkbox and plain fields styled with tokens | The design system has no checkbox or text-field component | **Proposed** |
| D-10 | WCAG 2.2 AA, 44 px targets and the focus moves of NFR-003 | Phone use and accessibility; the author's proposal, as no company document requires it | **Proposed** |
| D-11 | Browsers and speed targets of NFR-006 and NFR-007 | The brief names none | **Proposed** |
| D-12 | Two tabs: last change wins, other tabs refresh from storage | Same browser, one list | **Proposed** |

## 14. Traceability

Brief statements:

- B-1: "I want a personal reading list in my browser."
- B-2: "I add a book with its title and, if I know it, the author."
- B-3: "I can mark a book as read, or back to unread."
- B-4: "The list shows the books I have not read yet first."
- B-5: "I can fix a typo in a book and remove a book, but a removal I did by mistake should be easy to take back. The list must still be there when I come back tomorrow on the same browser."
- B-6: "Only I use it, on my laptop and my phone; there is no sign-in and nothing is shared."

| Requirement | Source | Screens | Checks | Status |
| --- | --- | --- | --- | --- |
| FR-001 | B-2, B-3 | S-1, S-2 | AC-002 | covered |
| FR-002 | B-4, D-2 | S-1 | AC-002, AC-003 | covered |
| FR-003 | B-3 | S-1 | AC-003 | covered |
| FR-004 | D-3 | S-1 | AC-001 | covered |
| FR-005 | B-2 | S-1, S-2 | AC-002 | covered |
| FR-006 | B-2, D-4, D-5 | S-2 | AC-004 | covered |
| FR-007 | B-5 | S-1, S-2 | AC-005 | covered |
| FR-008 | B-5, D-6 | S-1 | AC-006 | covered |
| FR-009 | B-5 | S-1 | AC-006 | covered |
| FR-010 | B-5, D-1 | S-1 | AC-007 | covered |
| FR-011 | D-7 | S-1, S-2 | AC-008 | covered |
| FR-012 | D-8 | S-1 | AC-008 | covered |
| NFR-001 | B-6 | S-1, S-2 | AC-009 | covered |
| NFR-002 | B-6, D-10 | S-1, S-2 | AC-009 | covered |
| NFR-003 | D-10 | S-1, S-2 | AC-010 | covered |
| NFR-004 | D-10 | S-1, S-2 | AC-010 | covered |
| NFR-005 | D-10 | S-1, S-2 | AC-011 | covered |
| NFR-006 | B-6, D-11 | S-1, S-2 | AC-009 | covered |
| NFR-007 | D-11 | S-1 | AC-011 | covered |
| NFR-008 | B-5, D-11 | S-1 | AC-011 | covered |

B-1 is the source of the product as a whole (section 1) and is met by FR-001 and FR-010; every other brief statement is the source of at least one requirement, so no row has status N/A.

# Decisions for the owner

Each is a one-line answer. The recommendation is mine; nothing is built until you choose.

## D-01

**What may a typed message do in a UI/UX project's thread?**

- **A.** Reach the step that is running (Release, Closure) as instructions and answers; during the design, get the design's state. _Matches what the status messages already promise._
- **B.** Nothing, except /help; buttons only. _Simplest, but every "reply continue" message must change._

Recommended: **A**. The Release and Closure messages already tell people to reply; B means rewriting them and losing text answers.

Unblocks: [T-BR-02](gaps.md#t-br-02)

## D-02

**May a Dev approve the UI/UX design?**

- **A.** Yes (plan #347 table and the code). _No change._
- **B.** No (the mock-ups artifact). _Change the role table and the setup ticks._

Recommended: **A**. Two sources agree; only the mock-ups differ.

## D-03

**Is the organization's knowledge base the design's style source (plan decision 4)?**

- **A.** Yes: the designer reads style pages from it. _Needs those pages and a change to the inputs._
- **B.** Not now: the brief only. _Designs may not follow house style._

Recommended: **A**. It was decided in #347; it is the only gap against that plan in the design step.

Unblocks: [T-MF-01](gaps.md#t-mf-01)

## D-04

**Where does the Figma file live (plan decision 5)?**

- **A.** The organization's Figma, connected in Organization settings. _Needs a Figma connection per organization._
- **B.** The designer task's account (today). _Files sit in one person's account._

Recommended: **A**. OrgBrain's data should stay in the organization's own accounts.

Unblocks: [T-MF-04](gaps.md#t-mf-04)

## D-05

**What happens after Reject, or when the design changed after approval?**

- **A.** A person can send the design back for approval (a new card from the current Figma state). _One new path, reuses the design card._
- **B.** Reject ends the project. _Simple; a new project for every rework._

Recommended: **A**. Rework is normal in design; B loses the history.

Unblocks: [T-MF-02](gaps.md#t-mf-02), [T-MF-03](gaps.md#t-mf-03)

## D-06

**What does Request revision mean on the UI/UX Release card?**

- **A.** The Release agent rewrites its notes (today). _Cannot change the design._
- **B.** It sends the design back to the designer. _Overlaps D-05._

Recommended: **A**. Design changes belong to the design step (D-05).

## D-07

**Closure is PM-only: who approves when nobody on the project is a PM?**

- **A.** Setup refuses Done until a PM may approve Closure. _Caught early._
- **B.** An organization admin may approve. _Needs a role exception._

Recommended: **A**. It is caught at setup, where it is easy to fix.

## D-08

**When does an abandoned setup expire?**

- **A.** After 7 days, with a message in its thread. _Tidy; people can start again._
- **B.** Never (today). _Open rows pile up._

Recommended: **A**. Two setups are already abandoned (E-15).

Unblocks: [T-ST-04](gaps.md#t-st-04)

## D-09

**Is the brief frozen at Use this text?**

- **A.** Yes: what the card showed is what is saved. _Matches the card._
- **B.** No: read again at Create (today). _Later messages slip in._

Recommended: **A**. The saved brief should be the one the person confirmed.

Unblocks: [T-BR-04](gaps.md#t-br-04)

## D-10

**Automatic send-back on a failed check, for design cards**

- **A.** Off for UI/UX design; tell the platform team instead. _The designer cannot fix a layout failure._
- **B.** Keep it (today). _Sends the designer work it cannot do._

Recommended: **A**. The only design check is the repository layout, which is karant.ai's own output.

Unblocks: [T-DC-03](gaps.md#t-dc-03)

## D-11

**Approval rule per step: one approver or all named approvers?**

- **A.** Any one named approver (today's setup default). _Fast._
- **B.** All named approvers. _Slower; needs the partial-approval card (DS-17)._

Recommended: **A**. Keeps today's behaviour; B can be a per-project option later.

## D-12

**How is a completed UI/UX project shown and recorded?**

- **A.** A completion message with the Figma, repository and closure links; the channel line says complete; project status complete. _Clear end._
- **B.** The Closure approval notice only (today). _Nobody is told it is over._

Recommended: **A**. People should know the project ended and where its results are.

Unblocks: [T-ER-06](gaps.md#t-er-06)

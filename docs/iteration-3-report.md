# Iteration 3: overnight report (2026-11-30)

Scope agreed with the owner: only work that needs no installation or set-up on the owner's side. Plan: `docs/iteration-3-plan.md`.

## Summary

Six pull requests are open, stacked in merge order. Each passes `pnpm check` on Node 24, including every agent built on its own, and the platform `check` on GitHub. Merged together on the latest `main`, they apply cleanly and all 447 tests pass.

Nothing was merged or deployed, and nothing was posted in Slack. Nothing touched `projects/`.

| # | Pull request | What a person sees |
| --- | --- | --- |
| 1 | [#201](https://github.com/Awannaphasch2016/org-brain/pull/201) Keep run plumbing out of what people see in the thread | No JSON records, `(resume …)` or `(ref …)` markers in the thread. "Approved: Feature-issue plan (pull request #169). Recording it as the new baseline. Build starts next." |
| 2 | [#202](https://github.com/Awannaphasch2016/org-brain/pull/202) Show each run as one status message that says what is true | One message per run, edited in place: what the agent is doing, for how long, then done, waiting for you, or stopped with an error. A failed turn used to go quiet; it is now reported. |
| 3 | [#204](https://github.com/Awannaphasch2016/org-brain/pull/204) Lead the gate card with the decision | The card opens with the step and its summary, then links to the document, the changes and the PR. The agent's long reply goes to the PR as notes (Q-9). |
| 4 | [#206](https://github.com/Awannaphasch2016/org-brain/pull/206) Each gate's document as a PDF | A draft PDF is posted before each card and linked from it. The approved PDF, naming the approver, is posted after Approve. Each opens with document control (ISO 9001 §7.5) and the source's SHA-256. |
| 5 | [#207](https://github.com/Awannaphasch2016/org-brain/pull/207) Describe each step's deliverable in the step registry | Nothing visible. Adding a step is one entry in `lib/phases.mjs` plus its agent folder. |
| 6 | [#208](https://github.com/Awannaphasch2016/org-brain/pull/208) Keep the build review on the pull request | The Reviewer's 400-word review becomes one line in the thread; the full text is on the PR. |
| 7 | [#211](https://github.com/Awannaphasch2016/org-brain/pull/211) PDFs in Thai, and the approver named with position and organisation | The Sarabun font, with Thai wrapping at word boundaries. An Approval block with real name, position, organisation, date, and the approval record. |
| 8 | [#213](https://github.com/Awannaphasch2016/org-brain/pull/213) Vercel projects, previews, and production on release Approve | Off until the platform has a Vercel token. Then: a Vercel project per product, a preview link on the build, test and UAT cards, and production only on release Approve. |

The sample PDFs were sent in the session: the 7655 SRS (approved) and UAT report (draft).

## How to merge

1. Merge in the order of the table: #201 first, then each next one.
2. Each PR's base is the one before it. When you merge one, check that GitHub has retargeted the next to `main`; if not, change its base to `main` before merging it.
3. A merge to `main` deploys production. `task-tracker-lite-1506` was in progress tonight (TOR approved at 20:26 UTC). Merge when no agent is running in that thread, for example right after you approve a gate and before the next step starts. Never merge mid-step (F-029).

## What changed from the plan, and why

- **PR-4 (Request revision at every gate):** already on `main` (#198, from another session), so it was not repeated.
- **PR-1's duplicate posting:** already fixed on `main` (#198). #201 does the rest of PR-1.
- **Q-1/Q-2 (sandbox network and a browser in the sandbox): not applied. Your decision is needed.** While the plan was being written, #197 landed with a different design:
  - the agents' sandbox stays offline
  - the project check on GitHub installs the product, builds it, starts it, walks its scenarios in real browsers (desktop and phone) and records a video of each
  - the architecture guideline was changed to match

  That covers what Q-1/Q-2 were for (F-037, F-042). Opening the sandbox as well would undo a decision made since. **Recommendation:** keep the sandbox offline, and build previews, evidence and videos on the GitHub job. The PDFs are rendered in the platform, not the sandbox, so they need neither.
- **PR-5 re-scoped.**
  - The duplicated tools I counted in the review are one-line re-exports of Eve's built-ins, which is Eve's opt-in pattern. The write tools differ per agent on purpose.
  - Tonight's version moves each step's deliverable into the step registry instead (#207). That part pays off now.
- **PR-6a deferred to the session that does PR-6b.**
  - It touches 132 `projects/<id>/` paths in 74 files, plus 12 copies of the client set-up, including the gate's merge path.
  - It changes nothing for a person until the GitHub organisation exists, and another session was merging into the same files tonight.
  - It is safer to build and test it with a real second repository.

## Live checks for the next run

| Check | Expected | PR |
| --- | --- | --- |
| Thread text | No JSON, `wrun_`, `(ref`, `(resume`; one decision line per click | #201 |
| Status message | Posted once per run, edited (no new messages) while it runs; ends as done, waiting, or stopped with an error | #202 |
| Elapsed and activity | "Architecture is still working: drafting and reviewing the document. 6 min so far." | #202 |
| Gate card | Title "<Step>: ready for your decision", summary from the agent, links work, grey footer with the commit | #204 |
| Agent notes | The full reply appears on the PR as "Notes from the agent…"; no long reply in the thread | #204 |
| Draft PDF | Posted just before each card; the card's first link opens it; DRAFT watermark | #206 |
| Approved PDF | Posted after Approve, naming you; no watermark; the SHA-256 on the cover matches the baselined Markdown | #206 |
| Build review | One line in the thread; the full review on the PR | #208 |

Verified only by tests, or locally:
- **The Slack file upload calls** (`files.getUploadURLExternal`, the upload, `files.completeUploadExternal`). They follow Slack's documented flow and are not yet exercised against Slack.
- **The PDF renderer inside the deployed function.** It was run from the specification agent's real `eve build` output and produced a valid PDF, but not on Vercel itself.
- **Agents following the new reply guidance.** If an agent still opens with headings or ids, the card shows them; the fix is in its instructions.

## Found while working

- **Stale knowledge copies.** The knowledge copies committed under `agents/*/agent/sandbox/workspace/knowledge/` are behind `knowledge/guidelines/` on `main`: `pnpm check` rewrites three files and adds three in every agent. Vercel's build regenerates them, so production is not affected. Every local `pnpm check` leaves those files changed until someone runs `pnpm prepare:knowledge` and commits the result.
- **Silent failures.** A turn that settled `failed` or `cancelled` was read as ended with nothing to post, so the thread went quiet. Fixed in #202.
- **Correction to my plan.** The "tool duplication" in the review (section 3.6) was overstated. See PR-5 above.

## Owner's answers (2026-11-30, after the report)

1. **Keep the agents' sandbox offline.** Q-1/Q-2 are withdrawn, and the GitHub verify job (#197) stays the place for installs, builds, browsers and videos.
2. **Client documents are in Thai.** The PDFs use Sarabun and wrap Thai at word boundaries (#211).
3. **The approved PDF names the individual by real name, with job title and organisation** (#211). The name and title come from the approver's Slack profile, so it needs the full name and job title filled in. The organisation is the Slack workspace's name.
4. **Automatic Vercel projects: built** (#213). The GitHub organisation cannot be created through the API on github.com (only GitHub Enterprise Server has that endpoint), so the owner creates it in the web UI.

## Questions asked overnight

1. **Q-1/Q-2:** keep the agents' sandbox offline and rely on the GitHub verify job (recommended), or still open it?
2. **PDF fonts:** they cover Latin text only. Will any client document be written in Thai? If so, a font with Thai glyphs is needed (about 300 KB more in the function).
3. **The approved PDF names the approver** by Slack name and id. Is that the form a client needs for sign-off, or should it carry a title and organisation?

## Next session

Needs your set-up first:
- **PR-6a and PR-6b together:** project repositories in the new organisation, with the `iso/` layout. Needs the organisation, and ISO Workflows' own GitHub App installed there with Administration: write.
- **PR-8 Vercel previews and automatic Vercel projects:** a team-scoped Vercel token, Vercel's GitHub integration on the organisation, and Neon linked to Vercel. A small spike first decides whether the Neon integration can be attached through the API.

Can start without any set-up:
- **Videos on the cards.** #197 already records a video per scenario on GitHub. The UAT and build cards can show the verification result and link to the run. This is the cheapest step towards item 3 of the plan and needs nothing from you.
- **The design step (PR-10):** after the new layout, as the first step added through the registry.

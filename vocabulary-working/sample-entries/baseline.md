# Baseline

**General meaning.** A state held fixed so that other states can be compared with it.

## Uses in context

**1. The product: an approved document.** Quoted.
> If a returned baseline does not match, stop and name it: a changed approved document needs a change request, not a delivery.
Source: /home/user/org-brain/agents/release/agent/core.md:5
Read it here as: the approved version of a document, held by its hash. Why it fits: the state is the approved text, and the file about to be delivered is compared with it.

**2. Measuring (Karant).** Quoted.
> Commit the baseline. A moving baseline measures nothing.
Source: /home/user/awannaphasch2016/karant/eval/README.md:108
Read it here as: the saved scores of an earlier test. Why it fits: later scores are compared with them, and the comparison is lost if they move.

**3. Watching for change (Karant).** Quoted.
> A persistent observation of a source that remembers its last-seen **baseline**
Source: /home/user/awannaphasch2016/karant/CONTEXT.md:434
Read it here as: what the watch saw last time. Why it fits: it is held fixed from one look to the next. It then moves on purpose, after every look.

**4. Two ways of working, side by side (SS Automation).** Quoted.
> 2. **Benchmark value**: Chat mode = baseline, Kernel mode = enhanced
Source: /home/user/awannaphasch2016/ss-automation/.claude/CLAUDE.md:335
Read it here as: the plain way of working, which the richer way is measured against. Why it fits: one is held as it is so the other can be compared. Neither has to come first in time.

**5. A standard to work to, in Org Brain itself.** Quoted.
> The standard the company works to, and the workflows that claim it
Source: /home/user/org-brain/harness/README.md:187
Read it here as: what the work should reach. Why it fits only in part: the work is compared with it, but it says what should be, and uses 1 to 4 say what was or is.

**6. Analogy: powerlifting.** Written for this sample.
"Her tested squat in January is the baseline; June's squat is read against it."
It stops being true: a lifter is glad to leave the baseline behind. An approved document may not be left behind without a change request.

## Where the uses differ
- **Inside Org Brain**, one word names an approved document of one project (1) and a standard for the whole company (5). A mismatch with the first stops the delivery. A gap against the second is work still to do.
- How long it is held: until a change request changes it (1), until the test material is changed on purpose (2), until the next look (3).

## The exact meaning lives on
"approved baseline" (use 1), "last-seen baseline" (use 3). For use 2, "test baseline" is taken: Org Brain has it for an approved test report. No project has settled a compound.

## Where the word came from
Borrowed: the ordinary sense, a line or level that others are measured from. Karant took the watch's use from software:
> _Provenance_: borrowed (etcd/Kubernetes `watch` — an established observation
Source: /home/user/awannaphasch2016/karant/CONTEXT.md:439
An earlier draft by Zoe said "whatever comes later is compared". Use 4 is not later, so this sample says "other states".

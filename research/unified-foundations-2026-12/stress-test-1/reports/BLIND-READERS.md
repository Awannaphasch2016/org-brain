<!-- vocab-lint: ignore-file (a research note) -->

# The four blind readers: what happened

Written by Zoe, 23 Dec 2026, 22:12 ICT (clock read).

Four readers who had seen none of our work were each given the owner's brief and the frozen baseline, and asked to write a report alone. They were Zoe's addition as a control; the owner's brief asks for reports from the three platform agents, and those three are in.

| Reader | Model | Result |
|---|---|---|
| blind-1 | the session's model | **Stopped.** The model's safeguards flagged the request before any work, with the notice: "It looked like a request for Claude's internal reasoning. Asking for its thinking, a context dump or a session transcript can trigger this." No report. |
| blind-2 | the session's model | **Stopped**, the same notice. No report. |
| blind-3 | Opus | **Finished.** Report: `blind-3.md`. Audit: `../audits/blind-3.audit.md`. |
| blind-4 | Sonnet | **Stopped** after it had read the baseline; its own account: "My response was stopped by a safety classifier". No report was written. Its auditor found no file and wrote a list of gaps from its own reading of the baseline: `../audits/blind-4.audit.md`. That list is an auditor's reading, not a blind reader's result. |

**What this does to the test.** There is one blind report, not four. The three stopped runs say nothing about the foundations either way and are not counted as agreeing or disagreeing readers. They were not run again with other wording: a safeguard refused them, and wording round a refusal is not ours to do.

**Not established:** why the three were stopped. The notice names the kind of request. The brief's section 5 asks how a reasoner knows what to think about next, which may read that way; that is a guess.

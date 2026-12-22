# Source pack: 6 Communication

106 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-01-karant

- A protocol names the questions it declines and where each lives | "a protocol that says nothing about a question does not decline it — it invites an agent to invent an answer" | sk/palad/SKILL.md:149 [ok]
- Protocol files never name the tools that carry them out; one binding file maps each step to a tool, so tools can be swapped | "PALAD instruction files never name execution tooling" | sk/palad/SKILL.md:13 [ok]
- Each step-to-tool mapping states what the tool needs on entry and what evidence it hands back | "A bare tool name is not a binding." | sk/palad/BINDING.md:17 [ok]
- A binding must speak about every step; a deliberate gap is written | "Stated rather than omitted, so a reader can tell deliberate silence from a gap" | sk/palad/bindings/pocock-v0.md:24 [ok]
- Replacing a tool layer must cover its contracts, not its names | "a swap must cover these contracts, not just these names" | sk/palad/bindings/pocock-v0.md:38 [ok]
- A verdict goes straight to the owner, not back through the agent it judges | "A finding that exists only inside your report travels back through the agent it is about" | agents/verifier.md:41 [ok]
- A sub-agent returns a short summary and a file path, never the findings | "a report that repeats them defeats the point of lifting the reading out of the caller's context" | agents/recon.md:46 [ok]
- The agent finds facts; the person makes decisions; a person is never asked what can be looked up | "Finding _facts_ is your job, never the user's." | sk/grilling/SKILL.md:20 [ok]
- A page for deciding must fit what the reader can hold at once | "A surface that does not fit the reader's working set makes them scroll, lose the earlier row and re-read" | sk/before-after/SKILL.md:43 [ok]
- Each meaning has one visual mark and each mark one meaning, declared before drawing | "A mark whose meaning cannot be derived from the declared map is illegal, not merely unexplained" | sk/explain-visually/SKILL.md:95 [ok]
- The layout of a picture must match the map of its concepts (defined by, same shown again, rate of, beside) | "the same concept never wears two encodings; two different concepts never share one" | sk/explain-visually/SKILL.md:124 [ok]
- The kind of claim chooses the kind of diagram | "the notation a claim's verification natively speaks is a property of the claim, not a stylistic choice" | sk/explain-visually/SKILL.md:149 [ok]
- A proof trace writes the expectation before the result, so the method can be disputed | "the trace exists so a person can disagree with the APPROACH, not just accept the verdict" | sk/explain-visually/SKILL.md:64 [ok]
- Decide who may see a document before writing it; state the reader's register | "Say which room the deck may leave." | sk/gamma/SKILL.md:43 [ok]
- To get knowledge from another person, question the sender about the sending | "**Grill the send, not the subject.**" | sk/to-questionnaire/SKILL.md:9 [ok]
- A brief for an absent agent describes behaviour, not steps, so it survives change | "The original body and discussion are context — the agent brief is the contract." | sk/triage/AGENT-BRIEF.md:3 [ok]

## From T1-03-karant

- Routing is two tables with two owners: a unit says what it can raise, the receiving surface says where it lands | "Placement is a desk rule; raising is a unit's." | docs/agents/routing-tables.md:24 [ok]
- An agent that acts without asking still leaves its trace in one known place | "which is what makes unattended work auditable rather than invisible" | docs/agents/routing-tables.md:85 [ok]
- Replying wherever a message arrived is a default of the transport, not a decision | "right often enough to hide that it was never decided" | docs/agents/routing-tables.md:95 [ok]
- A unit of change is a branch plus a five-part contract another party's agents can use without talking | "consumable — by a person, and by another party's agents — without conversation" | docs/agents/changework.md:6 [ok]
- A handover says what to build on, which meanings survive a rewrite, and what was left undecided on purpose | "the semantics that survive even if the code is re-expressed, and what is deliberately NOT decided" | docs/agents/changework.md:36 [ok]
- A channel is watched only when something perceives its events; the stages are named | "Watch states: unwatched → catalogued → watched → attested (the watch itself watched)." | docs/agents/cadences/funnel-sweep.md:38 [ok]
- After a change of model or runtime the agent owes the person a five-part reintroduction | "not a courtesy, a **certificate-revocation notice**" | docs/agents/swap-handover.md:10 [ok]
- A person's reaction to a message is kept as a good or bad label with the text | "this is hard to read, man. Format it for this channel" | docs/experiments/labels/card-quality.jsonl:1 [ok]
- A list of items makes the reader rebuild the problem; the system should narrate | "issues are a storage normal form, atomising is lossy, and every list-shaped view makes the reader reassemble the problem" | docs/plan.md:105 [ok]
- Questions go to the documents first; the owner's answer is written back | "the answer is written back so the next asker does not need him" | docs/plan.md:152 [ok]

## From T1-04-karant

- The forms in which a person can be asked to decide remotely are a listed set; a decision that fits none is filed as a gap, and the list of gaps is the roadmap | "every decision that CANNOT yet be a card is a CARD-TYPE GAP and lands here. This ledger IS the roadmap to full remote driving." | card-types.md:8 [ok]
- A request for a decision says which loop raised it and on what grounds; its answer keeps the question with it for good | "a card does not say WHICH loop raised it or cite its justifications" ... "answers should cite the card's question forever" | card-types.md:34, :47 [ok-elsewhere]
- Choices that only make sense together need one form, not a string of single questions | "coupled multi-field rulings (2–3 choices that only make sense together) have no shape; today they serialize into N cards" | card-types.md:36 [ok]
- Whoever waits for an answer should be woken by it, not keep asking | "the seat POLLS the record for answers. The dispatcher should be WOKEN by a tap." | card-types.md:38 [ok]
- A reviewer is given the thing and the claim, never the maker's reasoning | "give it the artifact and the claim, never the builder's reasoning" | coordination-patterns-2026-0901.md:378 [ok]
- Work can be shared out by announcing it and taking bids, so no manager assigns alone | "no manager unilaterally assigns — capability is revealed through bids" | coordination-patterns-literature-audit-2026-0903.md:214 [ok]
- Agents can coordinate through one shared workspace without messaging each other | "coordinate *indirectly* through a shared, incrementally-accumulated workspace — no direct agent-to-agent messaging" | coordination-patterns-literature-audit-2026-0903.md:222 [ok]

## From T1-05-karant

- Who may author a kind of event is part of the protocol; some kinds only the host may say | "We cannot SAY "an approval is pending" in Buzz's vocabulary; we can only cause Buzz to say it." | DIFF:54 [ok]
- A foreign vocabulary can travel through a host as payload though the host refuses it as a kind | "INCOMPATIBLE as kinds, MAPPABLE as cargo" | DIFF:53 [ok]
- A mirror to another system never becomes the truth | "keep the file as source of truth, mirror to relay" | DIFF:59 [ok]
- One writer holds the event vocabularies; readers fold the log and never read channels | "Consumers fold this log; they never read channels directly." | EVENTS:1 [ok]
- Adding a value to a closed list of channels or kinds is a decision; an unlisted case is flagged, not forced into a near value | "widening the closed set is a decision (Event entry), flagged not shoehorned" | EVENTS:23 [ok]

## From T1-06-karant

- The owner reads only the report, on purpose, so the report must be complete | "Work that does not reach a report did not happen" | G:90 [ok]
- An audit of unreported work walks the requests, not the outputs | "indexed by OUTPUT (scan the repo for records) rather than by REQUEST (walk the asks)" | G:95 [ok]
- What a change is and carries is settled before the layer that delivers it | "Building delivery before content is backwards" | G:89 [ok]
- Done depends on who receives it | "'done' is relative to WHO receives it" | G:246 [ok]
- A check before sending extends one hop to the final reader | "'Anak is okay with it' != 'the team can consume it'" | G:265 [ok]
- Watching a channel means holding a list of reasons to act | "No catalogue -> no watcher, whatever the plumbing does" | G:370 [ok]
- State that carries an intention gets its watcher when it is made | "name the subscriber (watcher/tick/human) or say NONE out loud" | G:279 [ok]
- A channel is composed from three smaller things | "a channel = watch (receive) + authorizer (permission) + transport-adapter" | G:302 [ok]
- A conversation belongs to the person, across channels | "ONE continuous thread that follows the PERSON, not the channel" | G:368 [ok]
- Outreach has fixed parts and parts set per audience; sending outward always needs consent | "never sends outward without approval" | G:271 [ok]
- A status one party cannot finish alone is reported as a handoff | "my part's true state + the named remainder + whose hands + what's staged behind it" | G:396 [ok]
- Input says how it should be treated | "intent declared with the input, perceived clearly by receiver" | G:288 [ok]
- Every incoming message gets a place and a stated result | "every unaddressed inbound needs a defined slot and a stated consequence" | G:558 [ok]
- Delivery of an alarm is not attention to it | "DELIVERED-IS-NOT-ATTENDED" | G:418 [ok]
- Conversation threads end with their task | "NESTED, TASK-SCOPED THREADS THAT EVAPORATE when their scope's human-in-the-loop task completes" | G:350 [ok]
- A deliverable needs a request from its recipient, in the recipient's own format | "a deliverable needs a request row whose actor IS the recipient" | G:552 [ok]
- A limit placed on an agent should be visible to whoever steers it | "a standing constraint on the agent was invisible to the person steering it" | G:524 [ok]

## From T1-07-karant

- Delivery has three honest states, and reaching an inbox is not reaching attention | "delivered-to-inbox is not delivered-to-attention" | soak-trials.jsonl:4 [ok]
- Acts outside the system are logged in four classes; the log is a lower bound and never a score | "THIS IS A FILTER, NOT A VERDICT" | leak-ledger.jsonl:1 [ok]
- A standing view is rebuilt whole from fresh facts each run; removing an element needs the owner's word | "the board is REGENERATED whole each run, never patched blind" | lens-runs.md:332 [ok]
- One concept is shown on one surface; marks are declared in a table before use | "one concept, one surface" | lens-runs.md:307 [ok]
- A figure moved between pages must bring its colours and sizing, or it is a different figure | "marks only keep meaning if their TOKENS travel" | lens-runs.md:359 [ok]
- The options an agent offers shape the answer; a misframed option gets clicked as nearest fit | "its removal came from the agent's OWN misframed chip option" | lens-runs.md:326 [ok]
- A report is finished when every item has an answer or is dropped; a file tracks where the reader stopped | "A report is not \"done\" when it is published" | reading-position.md:8 [ok]
- Unreported work is found by walking the requests, not the outputs | "walk the asks, not the artifacts" | reading-position.md:70 [ok]
- Give the source file, not a description of it | "a paraphrase silently becomes the source of truth, and nothing can then contradict it" | harness-tips.md:135 [ok]
- Adapt toward the user's style: agree the form first, keep a per-user contract, state limits before they are hit | "style ≠ deficiency — adaptations run TOWARD the user" | seat-style-profiles-2026-0908.md:8 [ok]
- A deliverable goes out only against a request made by its recipient | "deliverables need a request row whose actor IS the recipient" | session-capability-gaps-2026-0916.md:11 [ok]
- A shared folder proves access, not who sent; a channel works per organization, not per person | "folder access is not identity" | subscriptions.jsonl:19 [ok]

## From T1-10-karant

- What a subagent skipped or judged minor is asked for at the handback, because nothing else carries it up | "the parent never sees it, so the handback is where it has to be asked" | scripts/hooks/README.md:26 [ok]
- An escalation's fields are derived from the observed run, never typed by the one asking | "every field on an ask is computed by orchestrator code from an observable property of the run, never asserted by whoever is asking" | docs/spec/SPRINTS.md:4193 [ok]
- A reported result names the machine that observed it; neutral wording that names nobody is a fault | "copy that is technically neutral and attributes the result to nobody" | docs/spec/SPRINTS.md:4382 [ok]
- A warning that must be seen travels inside every result; a tool description is only advice to the model | "คำอธิบาย tool เป็นแค่การชี้แนะ ไม่ใช่การบังคับ" | mcp/README.md:266 [unchecked]
- Mixed context cannot be unmixed afterwards | "Prose written with two clients' data in context cannot be redacted afterwards." | skills/karant-review/SKILL.md:76 [ok]
- The standing disclaimer is one constant, verbatim, pinned by a check, and chosen by a fact about the run | "A verbatim check cannot reach this class of failure" | docs/spec/SPRINTS.md:4535 [ok]

## From T1-12-ss-automation

- If every component declares the same structure, components are typed messages and routing is by what part of the reasoning they fill | "**Orchestration is formal routing**: Messages route by tuple binding" | .claude/AGENT-KERNEL.md:149 [ok]
- Sub-agents do not talk to each other; they exchange files, cannot nest, and run in parallel only if started in one message | "Communication" | .claude/agents/README.md:116 [ok]

## From T1-13-ss-automation

- What passes between agents is typed: an agent declares the type it accepts and the type it returns, and a result has a closed status | "status: completed" | agents/worker.md:58 (accepts/returns :10-13) [ok]
- A failure report says whether it can be recovered; the supervisor, not the worker, chooses what happens next | "Supervisor decides: retry, reassign, or fail_fast." | agents/worker.md:94 ("recoverable: true" :91) [ok]
- A handoff between phases is a stored completion marker that the next phase looks up | "memory_search \"spec_complete\" | agents/sparc/pseudocode.md:19 (next link agents/sparc/architecture.md:19) [ok]

## From T1-14-ss-automation

- Every command file declares, in a fixed header, its domain, which slot of the reasoning structure it writes to, with what effect, its own finishing check, and its entities and relations | "tuple_binding: slot: Constraints effect: abstract" "local_check: \"Pattern extracted to .claude/abstractions/ with confidence level\" | abstract.md:16-30 [ok]
- The kind of diagram is chosen from the kind of content (process, structure, concept, state, architecture), and at most three are made | "Limit to maximum 3 diagrams (cognitive load management)" | consolidate.md:545, 522-529 [ok]
- A generated diagram and a curated diagram are two grades: the first may be wrong, the second is the single source | "May have inaccuracies (LLM-generated)" "Hand-crafted for accuracy after refinement" "Single source of truth" | consolidate.md:880-885 [ok]
- A workflow shown to a client carries an overview note: purpose, trigger, output, date | "**Purpose**: {one-line description} **Trigger**: {trigger type} **Output**: {what it produces}" | beautify-workflow.md:103-109 [ok]
- A change sent to a tool carries its stated intent as a field | "intent=\"Add visual organization for client presentation\" | beautify-workflow.md:239 [ok]

## From T1-15-ss-automation

- Every command, skill and principle carries the same typed header, so agents can route work to each other | "Agents to speak the same protocol - Orchestration via formal routing - Parallel execution via message passing" | metadata.yaml:22-25 [ok]
- A person can only use what they can find | "\"Discoverability enables learning\" - you can't use what you don't know exists" | list-commands.md:32 [ok]
- Many workers under one: how the task is split and what happens when one fails are declared | "values: [auto, by_domain, by_file, by_phase, by_concern] ... values: [retry, reassign, fail_fast]" | metadata.yaml:868-882 [ok]

## From T1-16-ss-automation

- A session report ends in next steps, links the records it rests on, and exists so work can be resumed or handed over | "sessions fade from memory, reports preserve context" | commands/report.md:37, 779-793 [ok]
- Parallel workers: work split by a named rule, run in waves by dependency, results written to files, conflicts found at gathering, no worker spawns workers | "**No nested delegation** (workers cannot spawn sub-workers)" | commands/orchestrate.md:24-65, 125-127 [ok-elsewhere]
- A person may ask at any time for a decision's context to be rebuilt: what is asked, how we got here, the options, what each choice sets off | "never ask users to decide without full understanding" | commands/problem-statement.md:29-38, 82-117 [ok]

## From T1-17-ss-automation

- Understanding has two phases: build the model for oneself, then explain it at the reader's level | "Build mental model (for Claude) + explain clearly (for user)" | commands/understand.md:33 (levels :156-158) [ok]
- Every command carries the same header: domain, which slot it writes and with what effect, its completion check, its entities and relations | "# Agent Kernel Protocol (Principle #29)" | commands/task-manager.md:91-107 (same block in trace.md:15-29, validate.md:15-28, wt-list.md:6-20) [ok]

## From T1-18-ss-automation

- Every boundary between two parts carries a contract, a validation and a failure mode. | "For each: contract, validation, failure mode" | evolution/2026-01-03-new-commands-implementation.md:60 [ok]

## From T1-19-ss-automation

- The rebuilt statement has five parts | "Restate problem in 5 parts (original goal, current situation, specific problem, why needed, impact)" | evolution/2026-01-04-problem-statement-command.md:264 [ok]
- It shows the road to the decision as a timeline | "Timeline showing progression from original request to current decision point" | evolution/2026-01-04-problem-statement-command.md:256 [ok]
- A log is written so the story can be rebuilt from it | "Log for narrative reconstruction, not just event recording." | evolution/2026-01-04-principle-first-architecture-complete.md:207 [ok]

## From T1-20-ss-automation

- A stage of parallel agents ends on a declared rule: all, any, majority or a quorum; and a declared action on timeout | "- quorum          # Proceed when N agents complete" | patterns/pipeline-parallel.md:111 [ok]
- What one agent hands another is a typed unit of work: id, type, task, context, dependencies, expected output form, timeout | "Atomic unit of work assigned to a worker" | patterns/supervisor-worker.md:138 [ok]
- Each agent's output says which part of the shared reasoning state it fills and how (expand, define, verify) | "slot: Constraints  # or Invariant, Strategy, Check" | patterns/README.md:166 [ok]
- When parallel checkers disagree, the disagreement has a kind, and the kind decides the resolution | "Trust behavior agent (runtime > static)" | patterns/scatter-gather.md:350 [ok]
- Faults sit at the joins between parts that each work alone; the join is what gets tested | "Service integration bugs hide between working components. Verify boundaries, not just endpoints." | patterns/service-integration-verification.md:350 [ok]
- Four kinds of boundary to test across | "execution phases, service components, data domains, and temporal states" | principles/deployment-principles.md:49 [ok]

## From T1-21-ss-automation

- Model output placed into a structured format is escaped at the boundary, always | "LLM output is **untrusted input** even when prompted for structured output." | .claude/principles/integration-principles.md:200 [ok]
- A request's words can mean a narrow or a broad job; list the readings and confirm before acting | "The same syntax (words) can map to vastly different semantic scopes (intended meaning)." | .claude/principles/meta-principles.md:87 [ok]
- "Like X" means how it looks and feels; default to the broader reading | "**Default assumption**: Broader scope unless user specifies narrow." | .claude/principles/meta-principles.md:141 [ok]
- Numbers are turned into worded meaning by code before the model reads them | "Convert numbers to narratives before LLM sees them" | docs/BOT_REASONING_DESIGN.md:1003 [ok]
- Writing rule: a number sits inside a sentence as evidence; say why it matters, not only what it is | "Explain WHY things matter (implication), not just WHAT they are (description)" | docs/BOT_REASONING_DESIGN.md:750 [ok]

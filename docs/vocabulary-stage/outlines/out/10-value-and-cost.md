# 10. Value and cost

- Poles: what it is worth | what it takes
- Question: Of the things that could be done now, which is worth what it takes, and how fast may what is left be spent?
- Opening quote: "A refusal that is wrong costs a retry; a permission that is wrong costs money." | karant/docs/record/deltas/spend-gate-c/PROPOSAL.md:288
- After reading: A reader can weigh one choice against another in every kind of cost, say what may be spent and who set that, and decide from what is left and when it comes back whether to spend now or to save.
- Uses words from: 1, 2, 3, 4, 5, 8, 9
- Parts: I Worth (10.1 to 10.2) · II What it takes (10.3 to 10.5) · III Paid each time, or owned once (10.6 to 10.9) · IV What may be spent (10.10 to 10.15) · V Pace (10.16 to 10.20) · VI Spending well (10.21 to 10.25)

## Sections

### 10.1 Value is the weight that tips a choice
- Asks: What makes one thing more worth doing than another?
- Situation: A tool that replaces long command sequences is judged by the tokens it saves, about four dollars a year, and is nearly turned down. The same document counts 52 hours of a developer's time saved a year, which the four dollars never showed.
- Structure: Nothing is worth something by itself: a thing has value only inside a choice, as the weight it puts on one side against the other. The weight comes from what the organization wants and the evidence that would show it, it is counted and not felt, and it is never the same as what was spent: hours reported and tokens used are cost, a finished and checked piece of work is value. A build order can say it step by step: what each step is worth if the work stops there.
- Arrives at: value (new; from Org Brain, the owner's own definition of 22 Dec 2026; no field is named in the sources, and the nearest form is the weighted score SS Automation uses to choose among actions)
- Ideas: b10-062, b10-067, b10-076, b10-111, b10-144, b04-058
- Gaps: none
- Sources: ss-automation/.claude/specifications/workflow/2025-12-26-add-recommended-mcp-servers-to-codebase.md:81; ss-automation/.claude/agents/goal/agent.md:542; org-brain/knowledge/sources/project-plan-template/2026-11-13/project-plan-template.md:38; karant/docs/spec/DAYTONA-RUNNER.md:141
- Analogy: none
- State: part: a goal is defined by the evidence that would show it is done, and the owner's report ranks fixes by the idle hours they would remove (built); no choice records the weights it was made on (planned)
- Links: leans on 2.7 (evidence), 3.7 (decision), 4.2 (goal), 4.8 (how much waits behind a unit of work) and 8.4 (a number that is rewarded stops measuring); feeds 10.2, 10.18, 10.20, 16.1
- Leans on: evidence (2.7); organization (7.1); step (7.7); cost (10.3)

### 10.2 A choice says what it gives up, and when the other choice would win
- Asks: How is a choice written down so that it can be judged again later?
- Situation: One of three stores is chosen for kept answers. Months later the load has grown and nobody can say what was given up for the choice, or what would make one of the other two the right answer now.
- Structure: Every choice gives something up. So a choice is written with both sides named, where the system now stands between them, why, what limited it, and the condition under which the other side would win; a saving may be turned down for what it would cost elsewhere, and no choice is claimed to be best in every case.
- Arrives at: none (links to decision record, 3.24)
- Ideas: b10-046, b10-066, b10-084, b10-115
- Gaps: none
- Sources: ss-automation/.claude/commands/architect.md:318; ss-automation/.claude/what-if/2025-12-26-multi-way-comparison-redis-vs-dynamodb-vs-elasticache.md:216; karant/docs/spec/PHASE-1.md:196; org-brain/knowledge/sources/tor-reference/2026-11-10/1. TOR.txt:112
- Analogy: "**Current position**: Where on spectrum?" | ss-automation/.claude/commands/architect.md:318
- State: part: a decision record carries its reason and its retirement trigger (built); it is not asked to name what was given up or the other choice (planned)
- Links: leans on 10.1, 3.24 (decision record: what it cost and what it turned down) and 3.27 (retirement trigger); feeds 10.22
- Leans on: given (0.16); store (5.1); cost (10.3)

### 10.3 What a thing takes is never one number
- Asks: What does doing something cost, apart from money?
- Situation: A trial of an outside tool is written up as having cost nothing. Its own row reads "0฿ + ~20min sponsor time": no money moved, and twenty minutes of the one person everything waits for were spent.
- Structure: What a thing takes comes in kinds that do not turn into one another by themselves: money, tokens, time, a person's attention, risk, and what it would take to undo. Each kind is counted by what really drives it and never guessed from size, a cost two things share is counted once, a mistake and a false alarm each carry a price, what one round of work costs is measured and kept as a point to compare against, and the time people spend supervising AI agents is a cost even when the AI agents do the work.
- Arrives at: cost (new; from Karant and Org Brain; an ordinary word, with the kinds as the owner listed them; no borrow)
- Ideas: b10-016, b10-035, b10-056, b10-110, b08-120
- Gaps: none
- Sources: karant/docs/record/capability-trials.jsonl:12; org-brain/knowledge/sources/srs-reference/2026-11-10/3. Software Requirements Specification.txt:130; karant/docs/spec/SPRINTS.md:4310; org-brain/knowledge/sources/project-plan-template/2026-11-13/project-plan-template.md:99
- Analogy: none
- State: part: the money cost of each model call is recorded, as measured or estimated (built); time, attention, risk and cost to undo are recorded nowhere (planned)
- Links: leans on 1.1 (record), 8.1 (reading) and 8.6 (estimate); feeds 10.4, 10.5, 10.10, 10.15
- Leans on: person (1.12)

### 10.4 A step that cannot be taken back is dear, however small
- Asks: How much care does one step deserve?
- Situation: A change across forty files is shown in full and checked line by line, though it can be taken back with one command. In the same hand-over a one-line step that creates an account in the outside world passes with a glance.
- Structure: Size is the wrong measure of a step. What it would take to undo it is the right one: a step undone by deleting one thing is cheap at any size, and a step that cannot be undone is dear at one line, so how much is studied, shown and checked beforehand follows the cost to undo; where undoing is cheap, the check may be left to a later net. The cost to undo also grows with time: a move that is free while a store is empty stops being free the day it fills, so what will be dear to change later is done first.
- Arrives at: none (links to cost, 10.3)
- Ideas: b10-004, b10-070, b10-073, b13-035
- Gaps: none
- Sources: karant/.claude/skills/before-after/SKILL.md:107; ss-automation/.claude/commands/explore.md:54; ss-automation/.claude/diagrams/thinking-process-architecture.md:561; karant/docs/spec/SPRINTS.md:950
- Analogy: none
- State: part: no command deletes or overwrites, so what a command wrote is put right by adding (built); nothing sizes a check or a display by cost to undo (planned)
- Links: leans on 10.3, 1.1 (a record is never changed) and 3.17 (tier: how much is asked follows what is at stake); feeds 10.19, 10.23, 10.25, 12.9, 13.6
- Leans on: check (2.8); done (4.20); store (5.1); step (7.7); cost (10.3)

### 10.5 The dearest steps are the ones that wait for a person
- Asks: When should the one who acts stop and ask a person, and when go on?
- Situation: An AI agent drafts a design in minutes; the one-word answer it needs from a person comes the next day, and every step after it waits. Another time it guesses so as not to ask, and a day of work is built on the wrong guess.
- Structure: A person's attention is the scarcest thing spent, so the dear steps in any chain are the ones that pass through a person. Effort is therefore sized by what a person has to decide, stopping to ask is right when guessing wrong would cost more than the pause, asking early is a different thing from being stuck, and a design that needs no new permission is cheaper by the time the asking would take.
- Arrives at: none (links to cost, 10.3)
- Ideas: b10-017, b10-034, b10-072, b10-091, b10-155
- Gaps: none
- Sources: karant/docs/record/concurrency-vocabulary-2026-0902.md:465; karant/docs/record/deltas/register-audit/PROPOSAL.md:416; ss-automation/.claude/commands/run.md:493; agent-kernel-mcp/resources/.claude/commands/run.md:659
- Analogy: "long causal chains through a person are the expensive edges" | karant/docs/record/concurrency-vocabulary-2026-0902.md:465
- State: part: Waiting on you lists what waits on one person, and a delegate agent takes some of a person's decisions (built); no rule prices asking against guessing (planned)
- Links: leans on 10.3, 1.12 (person), 3.7 (decision), 3.16 (gate), 4.5 (obligation) and 4.12 (ask); feeds 10.18
- Leans on: person (1.12); ask (4.12); step (7.7); cost (10.3)

### 10.6 What is always loaded is paid for on every turn
- Asks: Why does a line of instructions cost more than its length?
- Situation: Every instruction for every case is loaded at the start of every session, and the tool descriptions alone take tens of thousands of tokens before any work begins. A model follows only so many instructions reliably, so each line added for one case takes room from all the others.
- Structure: Some costs are paid again on every turn or every hour, whether or not the thing is used: text that is always loaded, state that is sent whole each time, a machine left running after the work ended. Such a cost is counted by how often it comes round and not by its size; what is loaded only when needed, kept unchanged, sent as a difference, or shut down at the end stops being paid.
- Arrives at: none (links to resource, 5.17)
- Ideas: b10-077, b10-080, b10-114, b10-117, b10-118, b10-120, b10-132, b10-143, b10-145
- Gaps: none
- Sources: ss-automation/.claude/explorations/2025-12-26-claude-md-layering-and-skill-compatibility.md:127; karant/CONTEXT.md:2091; karant/docs/record/token-economy-recon-2026-0917.md:100; org-brain/knowledge/sources/srs-reference/2026-11-10/3. Software Requirements Specification.txt:116
- Analogy: "a habitual rule is OPERATING expenditure — CLAUDE.md is ~64KB loaded every session, paid per turn whether or not the rule fires — while a structural one is CAPITAL, paid once and nothing until called" | karant/CONTEXT.md:2092
- State: part: knowledge is loaded for a step by its audience and phase (built); nothing counts what is always loaded, and shutting down every paid service when the work ends is a requirement the reference run did not meet (planned)
- Links: leans on 10.3 and 5.17 (resource: whatever is started goes on costing until someone ends it); feeds 10.7, 10.12, 11.4, 12.3, 12.7
- Leans on: session (5.8); cost (10.3)

### 10.7 An act repeated without a name is paid for in full each time
- Asks: When is it worth turning something done by hand into a thing that is kept?
- Situation: In one month 190 helper runs are started, each described from scratch, and only one description is ever used twice. Nothing can be tested or used again, because nothing has a name.
- Structure: An act done again without a name is paid for in full every time. Given a name, a contract and a place, it becomes something made once and used many times; which act to turn next is chosen by how often it comes round against what making it costs, and it keeps its place only while it saves more than its upkeep, since every further copy of a thing is itself a cost.
- Arrives at: none (said in plain words)
- Ideas: b10-002, b10-003, b10-064, b10-083, b10-146
- Gaps: none
- Sources: karant/.claude/agents/recon.md:11; karant/.claude/agents/miner.md:63; ss-automation/.claude/explorations/2025-12-25-beneficial-commands-and-skills.md:1106; ss-automation/.claude/analyses/2026-01-03-metacognition-skill-analysis.md:540
- Analogy: "190 rentals, zero assets. This is the first purchase." | karant/.claude/agents/recon.md:11
- State: part: skills, commands and knowledge records are named things made once and used again (built); nothing counts the acts that are repeated without a name (planned)
- Links: leans on 10.6; feeds 10.8, 10.9, 10.25, 14.1, 14.29, 15.18
- Leans on: given (0.16); contract (4.4); run (4.7); done (4.20); cost (10.3)

### 10.8 What another already has is rented, and the mapping is kept
- Asks: When is it right to depend on someone else's service in place of building?
- Situation: A team needs sign-in and file intake from people's own phones. Building both would take weeks; a messaging platform already has both and using it costs almost nothing, until the day the platform changes its rules.
- Structure: A capability that another already has can be had by depending on them: where it lives is a price comparison, and the price is dependence, because the provider can change the terms or close the door. Two habits keep it safe: the table that joins their names for things to ours stays in our own store, so the provider can be replaced, and whatever rests on them is labelled as resting on them. What is bought is always one limit lifted, so it is bought only against a need that limits the work now, and sometimes what is bought is not skill at all but independence.
- Arrives at: capability rent (new; from Karant; borrowed from economics, Coase 1937: the line between making and buying is set by the cost of dealing with the other party; the word "rent" was coined in Karant)
- Ideas: b10-015, b10-036, b10-037, b10-119, b10-136
- Gaps: none
- Sources: karant/CONTEXT.md:3327; karant/docs/record/gaps.jsonl:428; karant/docs/record/gaps.jsonl:517; karant/docs/record/fact-graph-toolbox-recon-2026-0915.md:6
- Analogy: "the join between the landlord's identifiers and ours lives in our store, so the landlord is swappable" | karant/CONTEXT.md:3332
- State: part: karant.ai rents model access, Slack and GitHub and keeps the join to their accounts in its own tables (built); no entry or record marks a capability as rented, or what would end the dependence (planned)
- Links: leans on 10.7, 1.13 (identity), 1.14 (binding: how it was recognised), 5.4 (dependency), 5.6 (seam) and 5.21 (fallback); feeds 10.22
- Leans on: term (0.3); independence (2.14); rule (3.18); store (5.1); capability (7.2); cost (10.3)

### 10.9 Two things that need the same part are one build
- Asks: In what order should work be built so that later work costs less?
- Situation: Five pieces of work are planned as five builds. Looked at closely, four of them need the same part: built in the right order they are one build and three settings, and built apart they would be four versions that drift.
- Structure: Two pieces of work are the same build if they need the same part, not a similar one. Building the shared part first makes the second piece a matter of settings, and the claim can fail, which is its use: if the next capability needs new machinery, the shared part was the wrong one.
- Arrives at: economies of scope (new; from Karant; borrowed from economics, where making two goods together costs less than making them apart because they share inputs; Karant turns the observed fact into a rule for ordering work)
- Ideas: b10-089
- Gaps: none
- Sources: karant/CONTEXT.md:1179; karant/CONTEXT.md:1189; karant/CONTEXT.md:1207; ss-automation/docs/guides/two-layer-drive-api.md:112
- Analogy: "one thing wearing five names" | karant/CONTEXT.md:1203
- State: planned
- Links: leans on 10.7 and 4.8 (dependency: what must come first); feeds 14.21, 14.29
- Leans on: planned (0.13); drift (0.14); claim (2.1); setting (5.11); capability (7.2); cost (10.3)

### 10.10 A limit nobody set limits nothing
- Asks: What is a budget, and who can make one?
- Situation: An organization's settings have a place for a monthly limit. Nobody ever filled it in and no code reads it, so work spends freely under a limit that exists only as an empty field.
- Structure: A budget is the most that may be spent on one thing, in one kind of cost, set beforehand by someone with the authority to commit it. It is a standing grant to a body and not an approval of each act, permission to spend is an authority of its own, and a run carries budgets of its own: rounds, turns, time, and a fuse that stops it when it makes no progress.
- Arrives at: budget (new; from Karant and SS Automation; borrowed from accounting and public budgeting, with the standing grant taken from the delegated authority of HM Treasury's Managing Public Money as Karant's research reads it)
- Ideas: b10-027, b10-048, b10-054, b10-060, b10-123, b10-150
- Gaps: none
- Sources: karant/docs/record/deltas/spend-gate-c/PROPOSAL.md:363; karant/docs/spec/FACTORY.md:517; karant/docs/record/rnd-budget-recon-2026-0920.md:304; karant/docs/spec/SPRINTS.md:1964
- Analogy: "the chain's TWO fuses" | karant/CLAUDE.md:692
- State: part: the monthly spend cap, the limit of three rounds in a step and the stop reason "budget exhausted" (built); budgets of time, turns or attention for a piece of work (planned)
- Links: leans on 10.3, 3.2 (authority), 3.3 (grant), 4.7 (run) and 4.14 (stop reason); feeds 10.11, 10.13
- Leans on: grant (3.3); approval (3.11); run (4.7); body (5.7); setting (5.11); organization (7.1); cost (10.3)

### 10.11 An allowance is a budget with a window
- Asks: What is different about a limit that is given again each day, week or month?
- Situation: A design is fitted inside a free tier of so many calls a day, and because the calls cost nothing their use is written down nowhere. The day they run out the work stops, and nobody saw it coming.
- Structure: An allowance is a budget that comes with a window: so much in an hour, a day, a week or a month, a count of what is left, and a known moment when it comes back. Use inside it is recorded even at a price of zero, so that what is left can be seen; it has states (fine, nearly used, used up); and where it is given to others it says on what condition, or it will be taken as free for good.
- Arrives at: allowance (new; coined, the owner's word; its three parts, the limit, what is left and the reset, follow the rate-limit pattern of web services found in SS Automation)
- Ideas: b10-033, b10-121, b10-152
- Gaps: none
- Sources: karant/docs/record/deltas/spend-gate-c/PROPOSAL.md:717; ss-automation/docs/linkedin/IMPLEMENTATION_STATUS.md:165; ss-automation/.claude/domain_packs/api_contract/patterns.yaml:185; org-brain/docs/agent-architecture/iso-step-runner.md:160
- Analogy: "Free access is not a giveaway; it is membership." | karant/docs/outreach/robert/mastermind-pack.md:120
- State: part: the spend cap runs by calendar month, and one command reads an outside key's real use for the day, the week and the month (built); the other allowances work draws on, such as the plan's usage window and the limits on starts in an hour, are met only as refusals and recorded nowhere (planned)
- Links: leans on 10.10; feeds 10.12, 10.13, 10.16, 10.18
- Leans on: given (0.16); run (4.7); cost (10.3); budget (10.10)

### 10.12 What comes back by the calendar is lost if unused; what comes back by an act costs the act
- Asks: What happens to the part of an allowance that was not used?
- Situation: A long working session fills its context. Clearing it brings the room back and loses detail, so it is a choice with a price. The week's model allowance, by contrast, comes back at its appointed moment whatever anyone does, and what was not used by then is gone.
- Structure: Limits come back in two ways, and some never do. What comes back by the calendar cannot be saved up: unused, it is lost, and a refusal for "limit reached" cannot be tried again in this window and can in the next. What comes back only by an act, such as compacting a session's context, costs that act and is worth it only when staying costs more than it saves. Money spent does not come back at all.
- Arrives at: none (links to allowance, 10.11)
- Ideas: none (carried by the readers' notes on the owner's subjects; the Sources line gives the places)
- Gaps: none
- Sources: karant/CONTEXT.md:373; karant/CONTEXT.md:2483; karant/.claude/skills/ask-matt/PHASE-BOUNDARIES.md:51; karant/docs/record/poke-ledger.jsonl:23
- Analogy: "one compact = one lap; the whole session = the race; compacting = **boxing** (a pit stop)" | karant/CONTEXT.md:374
- State: planned
- Links: leans on 10.6, 10.11 and 5.21 (fallback: a spent allowance may be a reason to move to the next stand-in); feeds 10.18, 11.4
- Leans on: refusal (3.13); session (5.8); cost (10.3); allowance (10.11); context (11.4)

### 10.13 The cap is checked before the money goes, against what is left
- Asks: What makes a limit on spending real?
- Situation: A monthly cap is checked by comparing each call with the cap. Every call is smaller than the cap, so every call passes, and the month ends at several times the limit; meanwhile a second paid path never asks at all.
- Structure: The spend cap is the allowance for paid model calls in one calendar month. It is checked before the money goes, against what is left and not against the cap; the limit is a required part of the paid call and sits where the spending happens, because a check nobody is made to call is passed by not calling it; it fails toward refusal; and reaching it stops the work and asks a person. Its honest claim is narrower than "cannot be passed": it works on an estimate, and the true ceiling is the key at the supplier.
- Arrives at: spend cap (existing; from Org Brain; no borrow)
- Ideas: b10-020, b10-023, b10-024, b10-026, b10-042, b10-052, b10-058, b10-100, b10-147
- Gaps: none
- Sources: org-brain/GLOSSARY.md:198; karant/docs/spec/SPRINTS.md:1959; karant/docs/record/deltas/spend-gate-c/PROPOSAL.md:107; karant/docs/record/deltas/spend-gate-c/PROPOSAL.md:354
- Analogy: none
- State: built: `SPEND_CAP_USD` and `reservingProvider` in `lib/spend-reservation.mjs` (CD-052): every paid model call must hold a reservation, checked against what is left, before it is sent; tests "every paid model call path goes through the reserved provider (scan of the call sites)", "a call is sent only with a reservation id, and is settled with its reported cost", "without the platform's database no call gets a reservation (fail closed)" and "at the cap no call is sent: it fails with budget_exhausted, and the owner is asked once" (`tests/spend-reservation.test.mjs`); the supplier's own ceiling is read by `ob spend show` (`lib/commands/spend.mjs`).
- Links: leans on 10.10, 10.11, 3.7 (the decision at the cap) and 4.14 (stop reason); feeds 10.14, 10.18, 12.10
- Leans on: person (1.12); claim (2.1); check (2.8); refusal (3.13); ask (4.12); estimate (8.6); allowance (10.11)

### 10.14 Money promised is already gone
- Asks: Why must a call set money aside before it is sent?
- Situation: Eight helper runs are started, each allowed to spend up to a limit. The record of spending shows nothing, because nothing has been billed yet, though the money is already committed; and two askers at the same moment each see the same room left and both go ahead.
- Structure: Money passes through states: may be spent, set aside, owed, paid. A spend reservation is the second: before a paid call is sent, the most it could cost is taken from what is left, and afterwards it is settled with the real cost or released. That needs a price, so a model with no recorded model price is not called, and a cost the provider did not report is unknown, never zero. One reservation covers one purchase, a retry uses its own again, asking about a plan nobody has confirmed sets nothing aside, and an ask that was skipped shows up as a row.
- Arrives at: spend reservation (existing; from Org Brain; the states of money are borrowed from public budgeting, where a commitment and an obligation come before the payment, as Karant's research reads the United States and United Kingdom manuals); the section also places model price (existing; from Org Brain)
- Ideas: b10-022, b10-028, b10-029, b10-031, b10-032, b10-098, b10-099, b10-116, b10-122, b10-124
- Gaps: none
- Sources: org-brain/GLOSSARY.md:203; org-brain/GLOSSARY.md:208; karant/docs/record/rnd-budget-recon-2026-0920.md:897; karant/docs/record/deltas/spend-gate-c/PROPOSAL.md:274
- Analogy: none
- State: part: a reservation of the most a call could cost, settled with the real cost or released, a model with no price not called, and an unreported cost kept as null (`lib/spend-reservation.mjs`, table `spend_reservations`; `currentPrice` in `lib/model-prices.mjs`; tests "a model with no price is refused before it is sent: no reservation, no model call, and the error says how to add the price" and "unknown cost is null, not 0: it is charged at an estimate from tokens, else at the whole reservation", `tests/spend-reservation.test.mjs`); the four states of money (may be spent, set aside, owed, paid) are not kept as states, and a retry reusing its own reservation and a skipped ask showing as a row are Karant's and not built.
- Links: leans on 10.13, 1.1 (record), 1.10 (unknown is never shown as zero) and 8.6 (estimate); feeds 10.15
- Leans on: record (1.1); unknown (1.10); run (4.7); ask (4.12); report (6.26); cost (10.3)

### 10.15 The ledger is what we believe we spent
- Asks: Which number is the spend, and what settles it?
- Situation: After one run, four places show what it cost and three different numbers appear. And a paid call that was never written down is invisible to everyone who asks afterwards, so every later reading of what is left is too generous.
- Structure: The record of spending, which the sources call the ledger, is the organization's own account of what it spent: written after the money has gone and never refused, even over the cap, because a refusal would destroy the only record that the charge happened. It is a belief, and the supplier's invoice settles. Every figure shown is one projection of it: the same number wherever it appears, shown where the act is taken, saying whether it was measured or estimated and what it could not see, and giving each spend the job it was for. A key stops a cost being counted twice; only a kept result stops it being paid twice.
- Arrives at: ledger (new; from Karant; borrowed from accounting)
- Ideas: b10-008, b10-018, b10-025, b10-030, b10-045, b10-047, b10-050, b10-051, b10-057, b10-104, b10-130
- Gaps: M1 (its first part: every model call has a stated job)
- Sources: karant/docs/record/deltas/spend-gate-c/PROPOSAL.md:92; karant/docs/spec/SPRINTS.md:1953; karant/CLAUDE.md:693; org-brain/harness/README.md:176
- Analogy: "it is an invariant about the *ledger*, not about the *wallet*" | karant/docs/record/deltas/spend-gate-c/PROPOSAL.md:92
- State: part: each model call leaves a usage record with its caller, project and whether the cost was measured or estimated, and every reservation and settlement is a row (built); a stated job for each call, one figure on every page, and a comparison with the supplier's invoice (planned)
- Links: leans on 10.14, 1.1 (record), 1.4 (projection), 1.5 (as-of), 2.5 (the record against what is really there), 8.1 (reading) and 8.6 (estimate); feeds 10.16, 10.22
- Leans on: record (1.1); projection (1.4); refusal (3.13); run (4.7); ask (4.12); organization (7.1); reading (8.1); cost (10.3)

### 10.16 Only what is left over the work still owed is spare
- Asks: How much is really free to spend?
- Situation: The gauge reads fuller than it ever has, and the team takes it as a sign of speed; in truth the goal simply asks for almost nothing more. On another day no work is done and the gauge falls anyway, because the calendar moved.
- Structure: What is left of a budget is not what is spare. Slack is what is left after taking away what the work still owed will need: the time to a goal's date less the work remaining, or what is left of an allowance less what the planned work will take. It is worked out from records and the clock, read from an instrument and never guessed, and it says which room it speaks of, since spare lanes, spare allowance and spare context are three different things.
- Arrives at: slack (new; from Karant; borrowed from Critical Chain scheduling, the buffer management that follows Goldratt; Karant defines it for time to a goal, and this book widens it to any budget)
- Ideas: b10-038, b10-101
- Gaps: none
- Sources: karant/CONTEXT.md:288; karant/docs/record/lens-runs.md:409; karant/docs/record/gaps.jsonl:269; org-brain/knowledge/decisions/CD-074.md:17
- Analogy: "**fuel** ("how much chill can I afford?" — slack vs buffer, insurance zone hatched, only the surplus free)" | karant/CONTEXT.md:322
- State: part: before any spend on the outside model key, one command reads what is left and answers whether the estimate fits (built); slack in time to a goal, or in any other allowance, is worked out nowhere (planned)
- Links: leans on 10.10, 10.11, 10.15, 1.4 (a projection that reads the clock), 4.2 (goal) and 8.1 (reading); feeds 10.17, 10.18, 10.20
- Leans on: planned (0.13); record (1.1); truth (2.20); goal (4.2); ask (4.12); done (4.20); budget (10.10); allowance (10.11); context (11.4); clock (13.1)

### 10.17 Part of what is spare is kept for surprises and never spent on wants
- Asks: Why not use all of the slack?
- Situation: The estimate says two days, and it is a guess. The plan spends every spare hour on extras, one surprise arrives, and the date is missed.
- Structure: An estimate is a way to see size, not a promise. So part of the slack is set apart as a buffer: spent only by surprises, never on wants, large while estimates are untested and smaller as real counts replace them. Only slack beyond the buffer is free. A limit is stated the same way, as three numbers: the threshold, the room there is now, and the factor of safety.
- Arrives at: buffer (new; from Karant; borrowed from Critical Chain scheduling: one pooled buffer for the whole chain, watched, in place of padding inside each task)
- Ideas: b10-065, b10-074
- Gaps: none
- Sources: karant/CONTEXT.md:310; ss-automation/.claude/commands/decompose.md:360; ss-automation/.claude/explorations/2025-12-27-bias-detection-and-constraint-checking-in-architecture.md:81; org-brain/knowledge/decisions/CD-074.md:17
- Analogy: "The part of slack you pretend you do not have — insurance against estimates being guesses" | karant/CONTEXT.md:311
- State: part: the same command keeps one dollar back for calls already running and for the supplier's lag (built); no buffer is kept on time or on any other allowance (planned)
- Links: leans on 10.16 and 8.6 (estimate); feeds 10.18, 10.20
- Leans on: threshold (3.15); estimate (8.6); slack (10.16)

### 10.18 How fast to spend is read from what is left and when it comes back
- Asks: When is the right move to use as much as possible, and when is it to save?
- Situation: A week's model allowance is almost whole and the week is almost over, and a message goes round the team that this is the last chance before the reset. In another week an experiment is started and dies at once on the model limit, with days still to run. The allowance is the same, and the two mistakes are opposite.
- Structure: Pace is the rate at which something is being spent, set against the rate that would use up exactly what is free by the time it comes back or the work is due; its trend is the real reading. When an allowance is about to renew and the slack is large, the right move is to spend as much as useful work can take, because what is unused is lost; when what is left has to last, the right move is to save, to slow to one careful lane, or to stop and ask. Pace is a control a person sets, every stop has a named cause, and time standing idle while allowance is spare is a cost that is counted.
- Arrives at: pace (new; from Karant; borrowed from motor racing, with the rule for an allowance that renews being the owner's own picture of 22 Dec 2026)
- Ideas: b10-102, b10-103
- Gaps: none
- Sources: karant/CONTEXT.md:320; karant/.claude/skills/work-graph/lens.md:188; karant/docs/record/gaps.jsonl:229; karant/docs/record/poke-ledger.jsonl:23
- Analogy: "**pace** ("is chill self-sustaining?" — required rate as a tick whose TREND is the real reading: flat sustains, falling compounds ease, rising means lock-in approaching)" | karant/CONTEXT.md:323
- State: part: the owner's report colours every stop by its cause and ranks fixes by the idle hours they would remove, and work stops at the spend cap (built); no rate of spending is set against what is left and the next renewal, and nothing speeds work up before a renewal or slows it before the cap (planned)
- Links: leans on 10.5, 10.11, 10.12, 10.13, 10.16, 10.17 and 4.14 (every stop says why); feeds 10.19, 10.20, 13.10
- Leans on: person (1.12); control (2.12); run (4.7); ask (4.12); message (6.1); reading (8.1); experiment (8.19); cost (10.3); allowance (10.11); slack (10.16)

### 10.19 Full effort goes to distance or to precision, and the instruction says which
- Asks: What does "go as fast as you can" leave unsaid?
- Situation: "Maximum pace" is called just before a design decision. The AI agent covers a great deal of ground quickly, and the decision, taken at that speed, has to be taken again.
- Structure: Full effort can be spent in two ways: on distance, where doing more is pure gain and overdoing costs nothing, or on precision, where the whole effort goes into getting the next step right and speed turns against you. A pacing instruction names which; care at a decision is not slowness, it is the fastest way through it.
- Arrives at: none (said in plain words)
- Ideas: none (carried by the readers' notes on the owner's subjects; the Sources line gives the places)
- Gaps: none
- Sources: karant/CONTEXT.md:3638; karant/docs/record/gaps.jsonl:361
- Analogy: "slow in, fast out" | karant/docs/record/gaps.jsonl:361
- State: planned
- Links: leans on 10.4 and 10.18; feeds 11.10
- Leans on: decision (3.7); step (7.7); cost (10.3); pace (10.18)

### 10.20 Work that turns up is weighed against the work that was planned
- Asks: What may spare capacity be spent on?
- Situation: While fixing one thing a session notices three others, starts two and promises the third. None is written down, and by evening they are either forgotten or have eaten the day that was meant for the goal.
- Structure: Work that comes from contact, and not from the agreed goals, is legitimate only when it is weighed against the planned work. So it is listed, summed into one block, priced against the slack it would spend and the pace it would change, and taken only from slack beyond the buffer; it counts for the long run and never for the goal in hand. Unweighed, it is distraction with a better name.
- Arrives at: opportunistic (new; from Karant; borrowed from scheduling)
- Ideas: b10-006
- Gaps: none
- Sources: karant/CONTEXT.md:3227; karant/CONTEXT.md:519; karant/.claude/skills/work-graph/lens.md:180; karant/docs/record/lens-runs.md:114
- Analogy: "the **free pit stop for fastest lap** — a lead bigger than a stop costs, spent on a point that has nothing to do with this race's finishing order" | karant/CONTEXT.md:533
- State: planned
- Links: leans on 10.1, 10.16, 10.17, 10.18, 4.1 (request), 4.2 (goal) and 4.9 (frontier); feeds 10.24
- Leans on: planned (0.13); goal (4.2); run (4.7); session (5.8); slack (10.16); buffer (10.17); pace (10.18)

### 10.21 The free step runs first and decides what the paid step costs
- Asks: In what order should free and paid steps run?
- Situation: Every page of every uploaded file is sent to a paid reading service; measured, that costs 5.51 dollars a project. Sorting first for free, and sending only the pages that carry no text, costs 0.78.
- Structure: Steps are put in order from free to dear, and each cheaper step decides whether the next dearer one runs at all: free sorting, then a kept result if there is one, then the check before paying, then the meter after. The free step must be allowed to run and to fail before a paid one can be priced, a paid fallback is put in place before it is needed and fires only when the cheaper steps already shown to work have failed, and what each step in the order is worth is measured.
- Arrives at: none (said in plain words)
- Ideas: b10-007, b10-011, b10-013, b10-014, b10-043, b10-044, b10-112, b10-134, b10-139, b10-140, b10-153
- Gaps: none
- Sources: karant/CLAUDE.md:475; karant/docs/record/capability-trials.jsonl:1; karant/docs/spec/PHASE-1.md:663; org-brain/knowledge/standards/STD-QUA-001.md:12
- Analogy: "free rung (Playwright, on box, browsers uninstalled) must be ALLOWED TO FAIL before any rent is priceable" | karant/docs/record/capability-trials.jsonl:17
- State: part: in every step a fixed check runs before any model judges, and the judging loop stops after three rounds (built); no other order from free to dear is declared (planned)
- Links: leans on 10.3, 10.13 and 5.21 (fallback); feeds 10.22, 10.23, 12.5
- Leans on: check (2.8); run (4.7); fallback (5.21); project (7.3); step (7.7); reading (8.1); cost (10.3)

### 10.22 A cheaper substitute needs evidence that the result survives
- Asks: When may a cheaper model, or code, or a kept answer, stand in for the dear one?
- Situation: The owner asks for the strongest model to read scanned pages. A measurement shows the cheapest one reads characters as well, and it is used. Later the same thought is stretched to "any mechanical task", tested, and found false.
- Structure: A cheaper way of doing the same thing is allowed only with a certificate that the result survives, for that kind of work: a cheaper model, code in place of a model, a kept answer in place of a fresh one, a free provider for a draft. The certificate belongs to the exact setup, so a change of model cancels it. Moving judgement out of model calls and into code is the largest saving, a bigger model does not repair instructions that contradict each other, and no substitute is ever silent: when a provider fails or its credit runs out, the call fails and says so.
- Arrives at: none (links to evaluate, 8.22)
- Ideas: b10-005, b10-041, b10-061, b10-068, b10-069, b10-086, b10-087, b10-108, b10-113, b10-131, b10-151
- Gaps: M1
- Sources: karant/CONTEXT.md:2494; karant/docs/spec/SPRINTS.md:1729; karant/CLAUDE.md:1255; org-brain/knowledge/decisions/CD-048.md:27
- Analogy: "the motorsport power-unit change (same chassis and team, new unit, setup re-learned)" | karant/CONTEXT.md:2561
- State: part: a grader may be used only while its calibration stands, and any change to its model or instructions cancels that; model calls never move to another platform by themselves (built); for every other model call no purpose is stated and no evidence is asked before a cheaper one takes its place (planned)
- Links: leans on 10.15, 10.21, 5.21 (fallback), 8.17 (calibrate), 8.22 (evaluate), 8.23 (certificate) and 9.12 (law); feeds 10.23, 12.11
- Leans on: evidence (2.7); run (4.7); ask (4.12)

### 10.23 Checking is spending, and the next grade has a price
- Asks: How much checking is enough, and when is it time to stop trying and start studying?
- Situation: A deployment fails. The same fix is tried a second and a third time, eight minutes each, with the same result and nothing learned; an hour of reading first would have found the cause.
- Structure: Checking is spending. Every fact stands at a grade, and looking into it means paying to raise the grade; that price is also the rule for when to stop. Whether to try first or to study first depends on what one try costs, two tries that teach nothing mean stop and study, how often a check runs follows what it costs, a question that is nearly free is asked before it is known to be needed, and study itself has a limit of time and of options.
- Arrives at: none (links to potential, 10.24)
- Ideas: b10-010, b10-071, b10-094, b10-096, b10-097, b10-138, b10-142, b10-149
- Gaps: none
- Sources: karant/docs/record/conclusions.jsonl:11; ss-automation/.claude/reflections/2026-01-04-pdf-workflow-step-functions-debugging.md:571; agent-kernel-mcp/resources/.claude/skills/research/SKILL.md:114; ss-automation/docs/TYPE_SYSTEM_INTEGRATION.md:537
- Analogy: "Gradient = new_information_gained / attempt_cost" | ss-automation/.claude/reflections/2026-01-04-pdf-workflow-step-functions-debugging.md:571
- State: part: an experiment's most it can cost is checked against what is left before it runs (built); facts carry no grade, and nothing prices the next check or counts tries that taught nothing (planned)
- Links: leans on 10.4, 10.21, 2.3 (fact), 2.7 (evidence is weighed by how directly it touches the thing) and 2.8 (check); feeds 10.24, 11.16, 11.17
- Leans on: fact (2.3); check (2.8); rule (3.18); run (4.7); reading (8.1); cost (10.3); grade (12.6)

### 10.24 An untested idea is kept with the price of testing it and what would end it
- Asks: What is done with a promising thing nobody has tried yet?
- Situation: "It would be good to try that" is said for the fifth time. Nobody can say what trying would cost, what result would settle it, or what was learned the last time it came up.
- Structure: A capability that has been noticed and not tested is kept as an option: keeping it costs nothing, testing it has a named price, which Karant calls the premium, and the entry says what result would end it, written before that price is paid. Which to test next is chosen by the options it would open, shared out so that the promising and uncertain come first and exploring never falls to zero; money is granted one stage at a time; one that failed stays on the list; and a bet is graded by its evidence, not by how long it is expected to take. Reading and research pay back as the ability to use what others publish, which shows up later as speed somewhere else.
- Arrives at: potential (new; from Karant; borrowed from corporate finance, the real options of Myers, with the scale of confidence taken from the classing of mineral reserves)
- Ideas: b10-009, b10-012, b10-039, b10-040, b10-125, b10-126, b10-127, b10-128, b10-129
- Gaps: none
- Sources: karant/docs/experiments/POTENTIALS.md:7; karant/CONTEXT.md:2685; karant/docs/record/rnd-budget-recon-2026-0920.md:855; karant/docs/record/gaps.jsonl:440
- Analogy: "Holding it costs nothing; finding out costs a **premium**" | karant/docs/experiments/POTENTIALS.md:7
- State: part: a hypothesis is written before any run with the result that would refute it, and an experiment run wrongly is kept (built); no list keeps untested capabilities with the price of testing them (planned)
- Links: leans on 10.20, 10.23, 8.18 (hypothesis), 8.19 (experiment) and 8.21 (invalid experiment)
- Leans on: entry (0.5); evidence (2.7); done (4.20); capability (7.2); reading (8.1); cost (10.3)

### 10.25 Ceremony is earned by how long the work lives
- Asks: How much procedure does a piece of work deserve?
- Situation: A typing mistake is corrected through the full procedure: a written plan, an agreed check, a hand-over and a record. The correction took a minute and the procedure an hour. The week after, a change that will run for months goes in with no check at all.
- Structure: Plans, records, checks and splitting work among several all cost something each time, so they are earned by how long the work will live and what it would take to undo. Below a certain size, writing a task down or handing it over costs more than doing it; above that size, skipping the ceremony costs more later. Knowledge is the standing exception: it is meant to last, so the whole of it is done every time.
- Arrives at: none (said in plain words)
- Ideas: b10-001, b10-063, b10-081, b10-085, b10-105
- Gaps: none
- Sources: karant/.claude/skills/palad-run/SKILL.md:22; ss-automation/.claude/explorations/2026-01-17-task-manager-for-agent-kernel.md:70; org-brain/harness/instructions/team-lead.md:25; ss-automation/.claude/what-if/2025-12-30-consolidate-always-persist-always-abstract.md:254
- Analogy: "The protocol earns its ceremony on units that outlive a sitting, not on typo fixes." | karant/.claude/skills/palad-run/SKILL.md:22
- State: part: the lead of a coding team is told to do a small lookup itself because handing it over costs more than doing it (built, as an instruction); no rule sets how much procedure a piece of work gets by how long it lives (planned)
- Links: leans on 10.4, 10.7, 3.17 (tier), 4.3 (unit of work) and 5.3 (lifetime); feeds 13.6, 15.1
- Leans on: record (1.1); check (2.8); knowledge (2.28); run (4.7); done (4.20); cost (10.3)

## Fates

b10-001 placed 10.25
b10-002 placed 10.7
b10-003 placed 10.7
b10-004 placed 10.4
b10-005 placed 10.22
b10-006 placed 10.20
b10-007 placed 10.21
b10-008 placed 10.15
b10-009 placed 10.24
b10-010 placed 10.23
b10-011 placed 10.21
b10-012 placed 10.24
b10-013 placed 10.21
b10-014 placed 10.21
b10-015 placed 10.8
b10-016 placed 10.3
b10-017 placed 10.5
b10-018 placed 10.15
b10-019 merged b10-050
b10-020 placed 10.13
b10-021 merged b10-050
b10-022 placed 10.14
b10-023 placed 10.13
b10-024 placed 10.13
b10-025 placed 10.15
b10-026 placed 10.13
b10-027 placed 10.10
b10-028 placed 10.14
b10-029 placed 10.14
b10-030 placed 10.15
b10-031 placed 10.14
b10-032 placed 10.14
b10-033 placed 10.11
b10-034 placed 10.5
b10-035 placed 10.3
b10-036 placed 10.8
b10-037 placed 10.8
b10-038 placed 10.16
b10-039 placed 10.24
b10-040 placed 10.24
b10-041 placed 10.22
b10-042 placed 10.13
b10-043 placed 10.21
b10-044 placed 10.21
b10-045 placed 10.15
b10-046 placed 10.2
b10-047 placed 10.15
b10-048 placed 10.10
b10-049 merged b10-041
b10-050 placed 10.15
b10-051 placed 10.15
b10-052 placed 10.13
b10-053 merged b10-025
b10-054 placed 10.10
b10-055 merged b10-044
b10-056 placed 10.3
b10-057 placed 10.15
b10-058 placed 10.13
b10-059 moved 14: it names a kind of loop, and the loops are kept with the patterns
b10-060 placed 10.10
b10-061 placed 10.22
b10-062 placed 10.1
b10-063 placed 10.25
b10-064 placed 10.7
b10-065 placed 10.17
b10-066 placed 10.2
b10-067 placed 10.1
b10-068 placed 10.22
b10-069 placed 10.22
b10-070 placed 10.4
b10-071 placed 10.23
b10-072 placed 10.5
b10-073 placed 10.4
b10-074 placed 10.17
b10-075 out local: a list of steps in one project's generation pipeline
b10-076 placed 10.1
b10-077 placed 10.6
b10-078 merged b10-077
b10-079 merged b10-074
b10-080 placed 10.6
b10-081 placed 10.25
b10-082 merged b10-063
b10-083 placed 10.7
b10-084 placed 10.2
b10-085 placed 10.25
b10-086 placed 10.22
b10-087 placed 10.22
b10-088 merged b10-062
b10-089 placed 10.9
b10-090 merged b10-072
b10-091 placed 10.5
b10-092 merged b10-069
b10-093 merged b10-096
b10-094 placed 10.23
b10-095 merged b10-067
b10-096 placed 10.23
b10-097 placed 10.23
b10-098 placed 10.14
b10-099 placed 10.14
b10-100 placed 10.13
b10-101 placed 10.16
b10-102 placed 10.18
b10-103 placed 10.18
b10-104 placed 10.15
b10-105 placed 10.25
b10-106 merged b10-108
b10-107 merged b10-098
b10-108 placed 10.22
b10-109 merged b10-099
b10-110 placed 10.3
b10-111 placed 10.1
b10-112 placed 10.21
b10-113 placed 10.22
b10-114 placed 10.6
b10-115 placed 10.2
b10-116 placed 10.14
b10-117 placed 10.6
b10-118 placed 10.6
b10-119 placed 10.8
b10-120 placed 10.6
b10-121 placed 10.11
b10-122 placed 10.14
b10-123 placed 10.10
b10-124 placed 10.14
b10-125 placed 10.24
b10-126 placed 10.24
b10-127 placed 10.24
b10-128 placed 10.24
b10-129 placed 10.24
b10-130 placed 10.15
b10-131 placed 10.22
b10-132 placed 10.6
b10-133 merged b10-086
b10-134 placed 10.21
b10-135 merged b10-050
b10-136 placed 10.8
b10-137 merged b10-011
b10-138 placed 10.23
b10-139 placed 10.21
b10-140 placed 10.21
b10-141 merged b10-140
b10-142 placed 10.23
b10-143 placed 10.6
b10-144 placed 10.1
b10-145 placed 10.6
b10-146 placed 10.7
b10-147 placed 10.13
b10-148 merged b10-140
b10-149 placed 10.23
b10-150 placed 10.10
b10-151 placed 10.22
b10-152 placed 10.11
b10-153 placed 10.21
b10-154 out local: how long one project keeps a stored answer
b10-155 placed 10.5

## Received

b04-058 placed 10.1
b08-120 placed 10.3
b13-035 placed 10.4

## Entries

value | new | 10.1 | The weight a thing puts on one side of a choice, by which that side outweighs the other.
cost | new | 10.3 | What doing something takes, in one of its kinds: money, tokens, time, a person's attention, risk, or what it would take to undo.
capability rent | new | 10.8 | Getting a capability by depending on another who already has it; the price is the dependence.
economies of scope | new | 10.9 | The saving when two pieces of work need the same part, so that building it first makes the second a matter of settings.
budget | new | 10.10 | The most that may be spent on one thing in one kind of cost, set beforehand by someone with the authority to commit it.
allowance | new | 10.11 | A budget with a window: an amount for a stated stretch of time, a count of what is left, and a known moment when it comes back.
spend cap | existing | 10.13 | The allowance for paid model calls in one calendar month; reaching it stops the work and asks a person.
spend reservation | existing | 10.14 | What one paid call sets aside from the spend cap before it is sent, settled or released afterwards.
model price | existing | 10.14 | What one model costs through one vendor; without a recorded price the model is not called.
slack | new | 10.16 | What is left of a budget after taking away what the work still owed will need.
buffer | new | 10.17 | The part of the slack kept back for surprises and never spent on wants.
pace | new | 10.18 | The rate at which something is being spent, set against the rate that would use up what is free by the time it comes back or the work is due.
opportunistic | new | 10.20 | Said of work that turns up from contact and not from the agreed goals; it is taken only after being weighed against the planned work.
potential | new | 10.24 | A capability noticed and not yet tested, kept with the price of testing it and the result that would end it.
ledger | new | 10.15 | The organization's own record of what it spent, written after the fact and never refused; the supplier's invoice settles.

## Disagreements and doubts

- Poles kept as proposed. "What it takes" is better than "what it costs" because the book's point is that money is only one kind; "what it is worth" is the owner's weight in a choice. A second pair, spend against save, was considered and left as the inside of Part V: it is one choice among those the first pair governs.
- Opening quote. Two other candidates from the sources: "A large step that is trivially reversible is cheap; a one-line step that cannot be undone is not." (karant/.claude/skills/before-after/SKILL.md:107) and "Checkpoint when the **cost of guessing wrong** exceeds the **cost of pausing to ask**." (ss-automation/.claude/commands/run.md:493). The one chosen shows value as weight: two mistakes do not weigh the same, so the choice tips. No sentence in any source states the owner's race picture well enough to open with; if he wants the opening to carry pace, it is to be written.
- The pace rule is the owner's own, and it is widened from Karant. His rule for an allowance that renews (use as much as possible just before it comes back, save at other times) is stated as a rule in no source. The sources show it only as practice: one broadcast before a weekly reset (karant/docs/record/poke-ledger.jsonl:23), a second runtime kept as a spare allowance (karant/docs/experiments/POTENTIALS.md:34), and work that died on a model limit (karant/docs/record/gaps.jsonl:327). The readers of SS Automation and agent-kernel-mcp found nothing on it at all. Karant's slack, buffer and pace are about time to a goal only; sections 10.16 to 10.18 widen them to any allowance so that they carry his picture. Section 10.18 rests on his decision of 22 Dec 2026 and is planned. He rules on the widening.
- Fuel. In Karant "fuel" is the gauge that shows slack ("the same concept re-displayed", karant/.claude/skills/explain-visually/SKILL.md:119), so this outline makes no entry for it. The owner may prefer his own word, fuel, as the entry in place of slack. No other book claimed slack or buffer in the first pass; Book 4 sent its one idea on planned slack to Book 8 as a measure.
- Pit stop has two uses in Karant: compacting a session's context (karant/CONTEXT.md:373) and the "free pit stop", spare capacity spent on side work (karant/CONTEXT.md:529). Neither is the calendar renewal of an allowance. Section 10.12 uses the first and section 10.20 the second; the owner's picture may mean a third.
- "Rent" also has two uses in Karant: an unnamed act paid for each time ("190 rentals", karant/.claude/agents/recon.md:11) and depending on an outside provider (capability rent). This outline keeps "rent" for the second and says "paid for each time" for the first.
- Demoted in the second pass, twelve words, each now said in plain words in its section. None has a rule, a record or a check in Org Brain that would treat it differently from its nearest neighbour. The source's word and the field it came from are kept here so that they are not lost:
  - trade-off (10.2; SS Automation; ordinary word). Nearest neighbour: decision record, 3.24, whose form already asks for what was turned down and the cost accepted.
  - cost to undo (10.4; Karant's "reversal cost"). It is one kind of cost, named in the cost entry; the rule that acts on it is the tier of 3.17, whose table already reads whether a thing can be undone.
  - attention (10.5; Karant's "attention-rationing"). It is one kind of cost; the rule for asking a person is in 4.12 (ask).
  - running cost (10.6; coined in the first pass after accounting's operating expenditure, which Karant borrows). Nearest neighbours: cost, and resource in 5.17.
  - asset (10.7; Karant; borrowed from accounting). Nothing records what counts as one; the named thing that is used again is a pattern (14.1), a skill or a knowledge record.
  - renewal (10.12; the owner's word; "reset" in the sources). It is the moment named in the allowance entry, a part of that entry and not a second thing.
  - ledger (10.15; Karant; borrowed from accounting). It is the set of records of spending; the rules in the section are about records (1.1) and projections (1.4). Dropping it also removes the collision with "ledger entry" in two Avoid lines.
  - corner / straight (10.19; Karant; borrowed from racing craft). No rule, record or check uses it; the section says that a pacing instruction names distance or precision.
  - cascade (10.21; Karant, which itself uses three phrases: free-first ladder, trial cascade, cost gate). Nearest neighbour: fallback, 5.21, an ordered list of stand-ins.
  - substitution (10.22; Karant, the second law of its Resource algebra; traditions named there: linear logic and FinOps). The word that carries the rule is certificate, 8.23; Book 8 left the rule "a cheaper stand-in is allowed only with one" to this section, and it is stated here.
  - premium (10.23; Karant; borrowed from finance, the price of an option). It is a field of a potential (the price of testing it), named inside that entry's section.
  - ceremony (10.25; Karant; no field named). Nearest neighbour: tier, 3.17, whose table already reads how long the effect lasts and whether it can be undone.
- Kept, with the reason a rule or record treats each apart: value against cost (what was spent is never read as what it was worth); budget against allowance (an allowance has a window and comes back, so the pace rule applies to it and not to a budget for one piece of work); slack against buffer (the buffer is spent only by surprises); potential against hypothesis, 8.18 (a potential needs no run, has a price and stays listed after it fails); opportunistic, capability rent and economies of scope are Karant's borrowed economic words that the owner asked for by name, each with a rule of its own (weigh against the planned work; keep the mapping and label the trust; build the shared part first, and the claim can fail). If he wants fewer still, economies of scope and opportunistic are the next to go.
- Two kept entries collide with Avoid lines of today's glossary, and a check forbids an avoided word that is another entry's term: Spend cap avoids "budget (alone)" and "quota"; Model price avoids "cost". Those Avoid lines need a ruling before budget and cost can be entries.
- Spend cap, spend reservation and model price exist in the glossary with no book yet. This outline takes them; no other book claimed them in the first pass.
- Overlaps with earlier books found in the second pass, each now linked by address. Section 10.2 says in terms of worth what 3.24 already asks a decision record to carry. Sections 10.4 and 10.25 give the reasons behind the tier of 3.17. Section 10.5 gives the cost side of 4.12, which already has the rule "ask when a wrong guess would cost more than the stop". Section 10.6 and 5.17 both say that what is started goes on costing; 5.17 keeps the thing, 10.6 the cost. The same source sentence about rules as operating and capital expenditure is the analogy of both 10.6 and 12.7; one of the two should change. Section 10.23 and 11.17 both draw on SS Automation's "gradient"; 11.17 has the word, 10.23 only the price of a try.
- Karant and Org Brain disagree on what happens when an allowance runs out. Karant declares an order of providers that moves on when one is spent, and says a "limit reached" refusal is not to be retried this month and is to be retried next (karant/CONTEXT.md:2475 to 2492); section 5.21 now carries that order. Org Brain's decision is that nothing switches by itself: the call fails, says why, and the owner switches (org-brain/knowledge/decisions/CD-048.md:27). Section 10.22 states Org Brain's rule as built.
- The four grades of a fact that section 10.23 rests on (ran, by a tested procedure, searched within a stated scope, declared; karant/docs/record/conclusions.jsonl:11) are carried by no section of Book 2 in the first pass. Section 10.23 states them in plain words and links to 2.3 and 2.7; if Book 2 takes them, 10.23 keeps only the price.
- Book 9 points to this book for Karant's Resource algebra (9.12). This book states two of its four laws in plain words: every spend has a job (10.15) and a cheaper stand-in needs a certificate (10.22). It makes no entry for the algebra itself.
- Org Brain today has the fault section 10.15 opens with. The glossary's Spend cap entry names three figures for spending: the monthly spend cap, the UI/UX model test's own older cap, and the Spend page's monthly budget, which is "a figure to compare with, not a cap". A separate decision stops work when a balance falls below 10 (org-brain/knowledge/decisions/CD-011.md). The spend cap also has no state before "reached": nothing slows work as it comes near, while SS Automation's allowance has ok, approaching and blocked.
- Inside Karant, "a cheaper model was measured to be right" (karant/docs/spec/SPRINTS.md:1729) and "the claim that a cheaper model does mechanical work the same was ruled false" (karant/CLAUDE.md:1255) are both on record. They agree once the certificate is tied to one kind of work, which is how section 10.22 states it.
- Estimates: SS Automation prices nearly everything in minutes and dollars ahead of time; Karant replaces estimates with counted turns of finished work and calls its estimates rough. Section 10.17 follows Karant (an estimate shows size; real counts shrink the buffer) and leans on 8.6 for the word.
- Inside SS Automation, "no cost to capturing data" about failures (ss-automation/.claude/commands/observe.md:770) sits beside "If task < 2 min, do it now (overhead of tracking > doing)" (ss-automation/.claude/explorations/2026-01-17-task-manager-for-agent-kernel.md:70). Section 10.25 treats knowledge as the exception to the size rule; a writer should check that this reading is fair.
- Judging research spending: Karant's research finds that judging it as a cost centre and judging it as a profit centre both lead to spending too little, and names no answer (karant/docs/record/rnd-budget-recon-2026-0920.md:958). Section 10.24 carries the finding without a rule.
- Allowance as a reward ("the more you use, the more is given to you", karant/docs/record/gaps.jsonl:406, not sent because no mechanism exists) pulls against "never rank people by what they spent" (karant/docs/record/recon-leaderboard-rewards-2026-0904.md:213; Book 8 has the general rule at 8.4). Neither is placed as a rule here.
- Received ideas. b08-120 arrived with no file found; its words are at org-brain/knowledge/sources/srs-reference/2026-11-10/3. Software Requirements Specification.txt:130, given in the Sources line of 10.3. b04-058 and b13-035 were checked at their stated lines.
- b10-087: the idea says a score from 1 to 11; the source at that line shows three tiers of handler with their costs. It is placed for the three tiers only.
- b10-110 is about the price a customer is charged. Only its sentence on the cost of people's time is used here; the rest may belong to Book 7.
- b10-127 to b10-129 (how research pays back, and how a bet is graded) are placed in 10.24 for want of a better home; they are about judging spending after the fact and Book 8 may want them.
- Twenty-five sections is more than the usual sixteen. The owner's list for this book names eight subjects and three existing entries needed a home. After the second pass twelve of the sections arrive at no word; a writer may find that 10.4 and 10.5 read better as parts of 10.3, and 10.19 as part of 10.18, but the addresses are fixed.
- Material with no place in any book: the tables of monthly dollar cost per cloud service in SS Automation, the deliberate random delays in sending messages for outreach, and the per-step minute estimates on every specification. They are details of those projects.

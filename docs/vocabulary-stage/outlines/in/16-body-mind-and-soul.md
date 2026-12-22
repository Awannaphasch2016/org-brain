# Outline input: Book 16. Body, mind and soul

Poles proposed: what can change | what cannot

## Ideas (12)

Each line: id | idea | the source's words | repository path:line | quote check (ok = found at that line by script; ok-elsewhere = in the file at another line; other = not confirmed).

- b16-001 | Text with no faults can still have no person in it; and inventing a person is worse | "An invented anecdote is a louder tell than the slop you removed." | karant/.claude/skills/unslop/references/personality-guide.md:6 | ok
- b16-002 | What the agent system knows about itself is stored apart from the work it produces | "The mind is what the agent-system knows about ITSELF (rulings, mistakes, verdicts, audits, records); artifacts are a project's documents and run outputs." | karant/CLAUDE.md:991 | ok
- b16-003 | The machine is disposable; identity and history are not | "the body is disposable while the identity and history are not" | karant/changes/portable-intelligence/contract.md:106 | ok
- b16-004 | An agent cannot check its own model from inside and must say so | "a seat CANNOT verify its own weights from inside, and must say so rather than guess" | karant/docs/agents/swap-handover.md:17 | ok
- b16-005 | Every agent is an object; acting status is earned | "every agent is an object, not every object acts" | karant/docs/record/gaps.jsonl:365 | ok
- b16-006 | The notebook is part of the mind | "take the notebook and you have not inconvenienced Otto, you have removed part of the person" | karant/docs/record/gaps.jsonl:457 | ok
- b16-007 | Layers do not command each other; each enables the next. | "Metacognition doesn't tell Cognition what to think → It monitors whether thinking is going well and adjusts strategy" | CLAUDE (path not resolved; reader T1-25-agent-kernel-mcp):1004-1005 | nofile
- b16-008 | An agent is a pattern of activation (a "how to"), not a place; starting one is activating a pattern, not calling a function. | "Agent instantiation = pattern activation, not function invocation" | CLAUDE (path not resolved; reader T1-25-agent-kernel-mcp):1038 | nofile
- b16-009 | A table maps cognitive science to system parts (working memory = Thinking Tuple, feeling of knowing = Gradient, long-term memory = HNSW Memory). | "Feeling of knowing" | CLAUDE (path not resolved; reader T1-25-agent-kernel-mcp):1016-1026 | nofile
- b16-010 | An agent is a pattern that is instantiated, not a place and not a function | "Key insight: Agents are patterns, not locations. This framing captures" | agent-kernel-mcp/resources/.claude/kernel/schema.yaml:1962 | ok
- b16-011 | A four-level stack from thinking-about-thinking down to the model | "METACOGNITION (Agent-Kernel) → COGNITION (Claude-Flow) → ACTIVATION PATTERNS (Agents) → NEURAL SUBSTRATE (Claude)" | agent-kernel-mcp/resources/.claude/kernel/schema.yaml:1954 | ok
- b16-012 | The owner's own TOR calls the factory's agents tools, not extra staff, with one person answering for all of it; the glossary speaks of rehiring and track records | "Factory agents เป็นเครื่องมือ ไม่ใช่บุคลากรเพิ่มเติม" | TOR.txt (path not resolved; reader T1-31-org-brain):135 | nofile

## Gaps from the merged list that name this book (1)

Each line: gap id | the idea | Org Brain today | the agreed fill | source.

- G1 | An agent described as four layers, the first of which is a small, always-present self that shapes the rest. | Today: Nothing as one structure. | Fill: Frame of the closing book. | Source: SS consciousness-architecture.md L7-18, L39-76

## What the readers noted on the owner's own subjects for this book (49)

- [consciousness and self; reader T1-01-karant] little here; a procedure applied to itself | "The loop applied to its own rules" | sk/palad-evolve/SKILL.md:8
- [consciousness and self; reader T1-04-karant] only task titles here | "Recon-pull: Anak's identity-equivalence work"; "Design the Principal/identity abstraction" | agent-runs.jsonl:270, :143
- [consciousness and self; reader T1-05-karant] the system describes itself as one mind reached by several entrances | "same brain/different door" | EVENTS:8
- [consciousness and self; reader T1-06-karant] generation as the subconscious | "token generation as subconscious" | G:192
- [consciousness and self; reader T1-06-karant] what the agent lacks | "the agent does not FEEL ontological type" … "the human carries the ontology in his STAKES" | G:305
- [consciousness and self; reader T1-06-karant] a mind situated, not careful | "I am not more careful than that seat; I am better situated" | G:452
- [consciousness and self; reader T1-07-karant] first-person reflections kept as a selective record | "Marcus-Aurelius bar; selectivity is the charter" | standing-cadences.md:15
- [consciousness and self; reader T1-08-karant] nothing beyond the rule on what a model says of itself. | "anything the model writes about itself" | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:120
- [consciousness and self; reader T1-10-karant] what the product says about itself is checked like any other claim | "Three statements the product was making about itself were false" | docs/spec/SPRINTS.md:4597
- [consciousness and self; reader T1-12-ss-automation] the self is a small, always-present file | "(CLAUDE.md): Identity, always present, shapes all cognition" (the Self layer) | .claude/CLAUDE.md:389
- [consciousness and self; reader T1-12-ss-automation] the model writes of being taught | "User is building **recursive self-awareness** (thinking about thinking about loops)" | abs/architecture-2025-12-27-feedback-loop-taxonomy-metacognitive-principles.md:197
- [consciousness and self; reader T1-12-ss-automation] failure records are written in the first person | "Root Cause of Pattern (Why I Keep Making This Mistake)" | abs/META-2026-01-03-boundary-blindness-graduation.md:190
- [consciousness and self; reader T1-13-ss-automation] watching one's own thinking is named as its own activity | "Metacognition is about monitoring YOUR OWN thinking (command territory)" | META:238
- [consciousness and self; reader T1-14-ss-automation] only as the word "metacognitive", for looking at one's own working | "Are you using metacognitive commands when stuck?" | check-principles.md:674
- [consciousness and self; reader T1-15-ss-automation] knowing which way one is working | "Chat mode: \"I'm talking to Claude\" - Kernel mode: \"Claude is running my Agent Kernel protocol\"" | mode.md:176-178
- [consciousness and self; reader T1-16-ss-automation] self-observation is a command with its own output form | "Internal behavior (why YOU did it)" | commands/reflect.md:69
- [consciousness and self; reader T1-16-ss-automation] the model notices its own state as a trigger | "When you notice yourself \"thrashing\" without progress" | commands/step.md:40
- [consciousness and self; reader T1-17-ss-automation] the agent inspects its own reasoning and names its own state | "Claude uses metacognitive tools to monitor and adjust its own thinking process." | diagrams/thinking-process-architecture.md:626; "\"I'm stuck in retrying loop\"" :1405
- [consciousness and self; reader T1-18-ss-automation] how the agent thinks is kept apart from what it knows | "HOW Claude thinks, not WHAT Claude knows" | evolution/2026-01-03-thinking-architecture-boundary-framework.md:35
- [consciousness and self; reader T1-18-ss-automation] the question the agent asks itself | "\"What did I take for granted that might be wrong?\"" | evolution/2026-01-03-metacognition-reflect-enhancement.md:81
- [consciousness and self; reader T1-18-ss-automation] the owner asked for it | "guide claude to reflect on principles and move past 'blindspot' or local optimal solution path" | evolution/2026-01-03-metacognition-reflect-enhancement.md:473
- [consciousness and self; reader T1-19-ss-automation] the system watches its own thinking and its own upkeep | "`/evolve` can detect its own drift" | evolution/2026-01-20-all.md:92
- [consciousness and self; reader T1-19-ss-automation] Identity is a primitive | "What makes entity THE SAME across time/mutation" | evolution/2026-01-20-all.md:383
- [consciousness and self; reader T1-20-ss-automation] nothing direct. Memory kinds are borrowed for task storage | "Task context captures \"why\" (episodic memory)" | 2026-01-17-task-manager-for-agent-kernel.md:123
- [consciousness and self; reader T1-21-ss-automation] nothing in this slice beyond "how to think" having one ground-truth document | "canonical \"language specification\" for how Claude thinks" | what-if/2025-12-27-loops-as-part-of-thinking-process-architecture.md:407
- [consciousness and self; reader T1-22-ss-automation] only a pointer in this slice | "Multi-layered system design through functional consciousness lens" | docs/README.md:63
- [consciousness and self; fuel and allowance renewal; jev; reader T1-24-ss-automation] nothing in this slice.
- [consciousness and self; reader T1-25-agent-kernel-mcp] metacognition as the top layer, a "feeling of knowing", and a tool that checks itself. No word "consciousness" or "self" as a layer in these files. | "METACOGNITION (Agent-Kernel) → COGNITION (Claude-Flow) → ACTIVATION PATTERNS (Agents) → NEURAL SUBSTRATE (Claude)" | schema:1954
- [consciousness and self; reader T1-26-agent-kernel-mcp] only the reflect command and the self-checking /evolve | "mode: metacognitive" | commands/metadata.yaml:261
- [consciousness and self; reader T1-27-agent-kernel-mcp] principle #33 | "this has explicit representation of identity that shapes ALL processing" | principles/core-principles.md:294
- [consciousness and self; reader T1-28-org-brain] nothing on consciousness; "self" appears only as what a profile carries | "what made it that agent" | BUS:122
- [consciousness and self; reader T1-29-org-brain] the agent's identity is a file placed first in its prompt, and a layer can replace it | "An instruction fragment that **replaces** the step's core instructions." | harness/README.md:67
- [consciousness and self; reader T1-30-org-brain] nothing in this slice.
- [consciousness and self; reader T1-31-org-brain] the self is the name plus the profile, not the session; set against the TOR's "tools, not staff" | "It lets a new session carry on as the same agent" | GLOSSARY.md:24
- [consciousness and self; reader T2-33-karant] the owner's earlier metacognition work exists and is unreconciled. | "*metacognition layer of named meta-objects*" | docs/record/recon-identity-equivalence-2026-0904.md:3
- [consciousness and self; reader T2-33-karant] reflection as a command. | ""thinking about YOUR thinking."" | docs/record/recon-identity-equivalence-2026-0904.md:52
- [consciousness and self; reader T2-34-karant] the agent reads its own past sessions and writes what it learned | "**dreaming** (reads own past transcripts, writes learnings to memory)" | docs/record/scouting-aie-talks-2026-0917.md:133
- [consciousness and self; reader T2-35-karant] nothing in this slice.
- [consciousness and self; reader T2-36-ss-automation] nothing in this slice.
- [consciousness and self; reader T2-37-ss-automation] the agent writes in the first person about its own reasons and signs its reports | "## Why I Did It" ; "**Author**: Claude (Autonomous Implementation)" | .claude/reflections/2026-01-04-pdf-workflow-step-functions-debugging.md:70; .claude/reports/2026-01-22-multi-agent-implementation.md:5
- [consciousness and self; reader T2-37-ss-automation] the journal's stated audience | "| **Audience** | Self | Team | Team + Future developers |" | .claude/journals/README.md:190
- [consciousness and self; reader T2-38-ss-automation] nothing in this slice beyond the tuple slots; the self layer is in files outside it
- [consciousness and self; reader T2-39-ss-automation] appears only as a project name and a label gloss | "agent-kernel     # Cognitive architecture" | .claude/skills/task-managing/SKILL.md:396
- [consciousness and self; reader T2-40-ss-automation] awareness is put apart from ability, and regulation follows awareness | "Self-awareness enables self-regulation" | .claude/specifications/workflow/2025-12-27-feedback-loop-documentation-with-metacognitive-awareness.md:365
- [consciousness and self; reader T2-40-ss-automation] thinking about one's own thinking is named and prized | "Metacognition about metacognition" | .claude/specifications/workflow/2025-12-27-thinking-tools-for-metacognitive-awareness.md:602
- [consciousness and self; reader T2-41-ss-automation] one mention, as an issue title | "**SS-61**: Consciousness Architecture MCP Integration" | .claude/specs/flowstack-system/architectural-analysis.md:327
- [consciousness and self; reader T2-42-ss-automation] almost nothing in this slice; only the size of the always-loaded file. | "**CLAUDE.md**: Ground truth contract (1327 lines)" | docs/CODEBASE_INVESTIGATION.md:746
- [consciousness and self; decision circuits or jev; reader T2-43-ss-automation] nothing in this slice
- [consciousness and self; reader T2-44-ss-automation] nothing in this slice
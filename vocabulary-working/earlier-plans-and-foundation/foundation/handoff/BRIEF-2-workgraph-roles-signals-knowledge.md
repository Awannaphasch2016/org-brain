Additional Research — Work Graph, Collective Agency, Roles, Signals, and Knowledge Infrastructure

Expand the foundational research to include the following repositories and previous architectural work.

Do not treat this as a conventional product comparison. Investigate how each system represents fundamental concepts, what philosophical or architectural assumptions those representations embody, and what abstractions we could derive by examining the systems together.

Work Graph and collective agency

Recover our original Work Graph implementation, potentially located in Karant-agent.

Investigate how goals, tasks, dependencies, actors, execution runs, temporal progress, evidence, blockers, priorities, and newly discovered work are represented.

Pay particular attention to the distinction between a persistent goal, an evolving graph of work, an actor-specific focus graph, and the execution of individual tasks.

Investigate how multiple actors remain aligned toward a shared goal as new tasks emerge, priorities change, work is interrupted, assumptions are revised, and evidence is produced.

Compare our approach with:

* https://github.com/Awannaphasch2016/infinitary-apps
* https://github.com/Awannaphasch2016/paperclip
* https://github.com/Awannaphasch2016/triagepipeline
* https://github.com/Awannaphasch2016/org-brain

Infinitary’s task graph, immutable task specification revisions, typed relationships, durable inbox, readiness queries, and decision-model architecture deserve particular attention.

Paperclip’s goal hierarchy, organizational roles, reporting relationships, heartbeat execution, task relationships, and budget controls provide another important perspective.

Org Brain already has persistent identities, evidence-defined goals, control records, queues, leases, heartbeats, and session replacement. Investigate how these existing mechanisms could connect to a richer Work Graph.

Distinguish task completion from actual goal achievement. Investigate how temporal progress and remaining-work estimates should be represented when new work can be dynamically discovered.

Blackboard and shared state

Read:

https://github.com/Awannaphasch2016/blackboard-mcp

The existing implementation provides shared fact contribution, incremental retrieval, atomic work claiming, and session summaries.

Investigate how this blackboard architecture relates to shared epistemic state, collective reasoning, operational coordination, distributed ownership, and our existing event bus.

Understand the distinction between shared information, verified knowledge, authoritative organizational state, and coordination messages.

Role assignment and capability construction

Read:

https://github.com/jmagly/mcp-roles

Compare its role-specific MCP runtime configuration with the role assignment mechanisms in Karant-agent, SS Automation, and Org Brain.

Distinguish institutional roles, task roles, cognitive roles, capabilities, skills, tool availability, permissions, authority, and persistent identity.

Investigate whether a role-specific runtime can be constructed dynamically by combining relevant skills, context, tools, permissions, and execution constraints.

Connect this to principle-absorbing skills, meta-skills, the Thinking Tuple’s Aspects, the Oracle, JEV, and the executable semantic system.

A persistent platform agent’s identity and responsibility should not necessarily change when its task-specific capability profile changes.

Signals, tripwires, polling, and event-driven infrastructure

Read:

https://github.com/Awannaphasch2016/windmill

Windmill provides a mechanism for exposing scripts and flows through webhooks, schedules, polling triggers, HTTP routes, and other event sources.

Investigate whether its infrastructure could support our generalized signal layer.

Distinguish an occurrence, observation, signal, qualification, event, reaction, state transition, and execution.

Polling and webhooks should be understood as alternative mechanisms for observing changes rather than necessarily competing architectural approaches.

Also study Triagepipeline as a concrete implementation of change detection, identity resolution, deterministic validation, incremental processing, signal qualification, statistical evaluation, and human escalation.

Investigate how those mechanisms could be generalized without losing their domain-specific semantics.

Compare Windmill against our existing workflow infrastructure before proposing its adoption.

Knowledge architecture and context engineering

Compare:

* https://github.com/Fortemi/fortemi
* https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f
* Our previous Grokbot Notion knowledge-base and context-layer architecture
* Our current Org Brain knowledge management, Oracle, and knowledge-custodian plans

Fortémi provides a database-oriented substrate for hybrid retrieval, semantic relationships, controlled vocabularies, provenance, and automated knowledge processing.

LLM Wiki introduces a different architectural idea: incrementally compiling and maintaining synthesized understanding instead of repeatedly deriving it from raw sources.

Our Grokbot Notion architecture provides human-accessible organizational context, structured operational records, artifact references, role-specific ownership, and standardized handoffs.

Investigate whether these are complementary architectural responsibilities rather than competing choices.

In particular, explore whether LLM Wiki’s knowledge-compilation methodology can operate on database-backed knowledge instead of requiring Markdown as the canonical store.

Connect this to the broader architecture of operationalized knowledge.

Raw information can become synthesized knowledge. Knowledge can inform principles. Principles can be operationalized into skills. Skills can provide executable capabilities. Execution produces effects and evidence that can update our knowledge.

Investigate how the Oracle could select relevant portions of this knowledge and construct context based on the semantic properties of the current problem or operation.

Synthesis

Do not simply recommend installing every useful tool.

Separate foundational ideas from their specific implementations.

Determine which concepts can be reused, which mechanisms are already available in Org Brain, which should be generalized, and which external infrastructure could prevent unnecessary engineering work.

Incorporate the findings into our proposed foundational ontology, semantic system, Work Graph, capability architecture, metacognitive system, signal layer, and institutional governance.

Ultimately, determine how these pieces could support one meaningful goal whose pursuit naturally demonstrates the usefulness of the foundations.

This is another batch of research that I want you to analyze with the same level of depth and rigor as before. Although this batch covers a different scope, it is closely related to our previous research and should ultimately contribute to the same finalized plan.

I want you to do your due diligence here. Read through all the provided links and resources, understand their underlying concepts, architectural approaches, design decisions, and trade-offs. Go beyond summarizing each resource independently. Think deeply about the connections between them, how they relate to our previous research, and how they could complement, challenge, or improve our existing architecture.

Identify what we can adopt directly, what we should adapt to our context, what requires further investigation, and what we should avoid. Revisit previous conclusions if the new research provides compelling reasons to do so.

Once this analysis is complete, consolidate the findings into the same finalized plan rather than creating a separate implementation plan.

I want to establish the following order of priorities:

1. Consolidate the semantic foundations and vocabularies.

Before designing the database schema, revisit and adopt as much of the semantic work, vocabularies, ontologies, abstractions, and conceptual frameworks that I have developed across my previous projects as possible.

We should identify and resolve conflicting definitions, overlapping concepts, and semantic inconsistencies before moving forward.

The objective is to establish a coherent semantic space that Org Brain can inherit and build upon. I do not want us to reinvent concepts unnecessarily or treat Org Brain’s existing glossary as the definitive foundation around which everything else must fit.

Instead, evaluate the existing semantic systems on their merits and consolidate them into a more comprehensive and internally consistent foundation.

2. Design the database schema.

Once we have established the semantic foundations, design a consistent database schema that reflects the concepts, relationships, constraints, identities, and boundaries we have agreed upon.

The schema should serve as a shared structural foundation for everything we subsequently implement, reducing the likelihood of incompatible abstractions or fragmented implementations.

Both semantic consolidation and database schema design should be among the highest priorities in the finalized plan.

3. Organize the remaining plan around concrete goals.

Rather than treating every infrastructure component or foundational capability as an independent implementation project, identify one or more concrete goals that naturally require us to build those foundations along the way.

As we work toward achieving these goals, we should progressively develop the necessary infrastructure, harnesses, tools, abstractions, and reusable capabilities.

Ideally, by the time we accomplish these goals, we will have also established the underlying foundations necessary to support future development.

This allows us to focus our execution on a limited number of meaningful objectives while still making progress across the broader architecture, without prematurely building infrastructure that has not been validated through practical use.

4. Consolidate and validate the finalized plan.

Bring together the previous research, this new batch of research, our existing architectural decisions, unresolved questions, and relevant plans from earlier discussions.

The finalized plan should include:

* Research findings and connections across resources.
* Architectural implications and trade-offs.
* Opportunities for reuse and integration.
* Semantic conflicts and proposed resolutions.
* Dependencies and implementation priorities.
* Concrete goals and the foundations each goal will help establish.
* Clear acceptance criteria.
* Unresolved decisions, assumptions, and risks.
* Justification for the proposed implementation sequence.

I want you to think about this holistically rather than simply adding more items to an existing backlog. The new research may change how we prioritize, consolidate, or approach some of our previous ideas.

The ultimate objective is to produce a coherent, well-researched, goal-driven plan in which the semantic foundations, database schema, infrastructure, and practical implementation reinforce one another.

For now, focus entirely on research, synthesis, architectural reasoning, and planning. Do not begin implementation until we have finalized and validated the plan.
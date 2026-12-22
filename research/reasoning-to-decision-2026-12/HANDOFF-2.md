Research: Leveraging Existing JEV Projects to Build a Reasoning-to-Decision Compiler

I want you to investigate the following related projects with the objective of determining how much of our proposed reasoning-to-decision compiler can be realized using existing technologies, implementations, and architectural ideas.

We may not need to build everything from scratch. Different projects may have already solved different parts of the problem we are trying to solve.

I want us to understand what each project does particularly well, extract its most valuable ideas, and investigate how those ideas can be combined into a coherent architecture that complements our existing infrastructure.

Projects to investigate

1. jevc — Natural-language policy compilation

https://github.com/doronp/jevc

Investigate how it translates natural-language policies into typed semantic questions and deterministic verdict programs.

Pay particular attention to its compilation process, intermediate representations, decomposition of natural-language instructions, semantic validation, and calibration mechanisms.

Consider whether its approach can be generalized beyond policy enforcement into reasoning-to-decision compilation.

2. prompt2jev — Translating reasoning into JEV decisions

https://github.com/sumleo/prompt2jev

Investigate how it translates natural-language requirements, existing prompts, and LLM-based implementations into executable JEV decisions.

Consider whether its techniques can help us automatically identify which parts of reasoning can become explicit decisions and which parts require deterministic computation or broader LLM reasoning.

Also investigate whether this mechanism can be generalized to construct entire decision circuits rather than individual decisions.

3. DSPy — Semantic programming, compilation, and optimization

https://github.com/stanfordnlp/dspy

https://arxiv.org/abs/2310.03714

I want you to pay particularly close attention to DSPy because it may already provide much of the computational foundation we need.

With its support for declarative semantic operations, composable modules, optimization, evaluation, and JEV integration, I wonder whether we could build the reasoning-to-decision compiler itself as a DSPy program.

Rather than independently implementing an entire compiler infrastructure, we could potentially express the compiler’s reasoning and judgment mechanisms through DSPy, using JEV, conventional code, and LLMs wherever appropriate.

Investigate the possibility of using DSPy at multiple levels:

* As the language in which we express semantic operations.
* As the mechanism for compiling reasoning into decision circuits.
* As the representation of compiled decision circuits.
* As the runtime through which those circuits are executed.
* As the optimization and calibration infrastructure.
* As a mechanism for evaluating and improving the compiler itself.

An especially interesting possibility is whether we can write a compiler in DSPy that produces executable DSPy programs containing JEV decisions.

In other words, can we use semantic programming to construct semantic programs?

If this is possible, it could substantially reduce the amount of infrastructure we need to develop ourselves.

Do not assume that DSPy supports all of these capabilities natively. Investigate its actual implementation, JEV integration, extension points, limitations, and whether additional abstractions would be required.

4. Jev Decision Graph — Decision circuit execution

https://github.com/island99/jev-decision-graph

Investigate its representation and execution of multi-step decision graphs, including conditional transitions, confidence thresholds, dependent decisions, fallback mechanisms, and execution observability.

Consider whether its execution model could serve as an existing runtime for our compiled decisions.

Alternatively, determine whether its most valuable mechanisms could be expressed directly in DSPy, making a separate runtime unnecessary.

5. DAF-JEV — Probabilistic reasoning and graphical models

https://github.com/docxology/daf-jev

Investigate how it combines JEV with probabilistic inference, Bayesian networks, graphical models, and composable decision functions.

Consider whether its ideas could extend our decision circuits beyond sequential decisions and conventional control-flow graphs.

In particular, investigate how we could represent relationships between evidence, beliefs, hypotheses, uncertainty, and decisions, and how those relationships could influence subsequent reasoning.

6. TypeWright — Declarative compilation and calibration

https://github.com/Jev-Engineering/TypeWright

Investigate its approach to compiling declarative decision specifications using JEV, DSPy, GEPA, labeled examples, and threshold optimization.

Consider whether we could reuse its calibration and compilation mechanisms rather than independently developing equivalent infrastructure.

Verify the project’s current availability and actual capabilities.

7. The Intent Compiler — Intention to executable representation

https://www.sidioralabs.com/research/intent-compiler

Investigate its approach to translating natural-language intentions into typed, constrained intermediate representations before execution.

Consider how its architectural ideas could complement JEV-based reasoning and decision compilation.

Additional discovery resources

https://github.com/hellogumbo/awesome-jev

https://jevlist.ai/

Use these resources to identify additional projects that may have already solved relevant problems.

⸻

The architectural possibility I want you to investigate

I feel that we may be able to establish a reasoning-to-decision compiler without independently implementing every component of a conventional compiler.

Consider the following conceptual progression:

1. An intention or reasoning process is expressed in natural language.
2. The compiler identifies the underlying questions, decisions, relationships, constraints, and intended outcomes.
3. These are transformed into an intermediate representation.
4. The representation is compiled into executable semantic operations and decision circuits.
5. Each operation is implemented using JEV, deterministic code, an LLM, or human judgment as appropriate.
6. The resulting program is executed.
7. Its behavior and effects are independently evaluated against the original intention.
8. Individual decisions and their composition can subsequently be optimized.

The research question is whether DSPy and the surrounding JEV ecosystem already provide enough primitives to realize a substantial portion of this architecture.

Perhaps DSPy could provide the underlying programming model, jevc and prompt2jev could inspire the compilation process, Jev Decision Graph could contribute execution semantics, and DAF-JEV could contribute probabilistic reasoning mechanisms.

Alternatively, we may discover that some of these projects are redundant because their capabilities can already be expressed through DSPy.

I do not want us to integrate multiple projects merely because they exist. I want us to discover the smallest coherent architecture that preserves the most valuable capabilities.

A compiler written in DSPy that produces DSPy programs

This is a specific hypothesis I want you to explore deeply.

Could we use DSPy to define a compiler consisting of semantic operations such as:

* Interpret intention.
* Identify decision points.
* Decompose reasoning.
* Generate candidate questions.
* Determine admissible choices.
* Identify dependencies.
* Select computational mechanisms.
* Construct decision circuits.
* Validate compiled representations.
* Generate evaluation criteria.

These operations could themselves be implemented through a combination of JEV, LLMs, and deterministic code.

The compiler could then produce another executable program representing the reasoning required to accomplish the original intention.

This would potentially give us two distinct levels of semantic computation:

Compile-time reasoning: Reasoning about how to construct an appropriate computational mechanism.

Runtime reasoning: Executing that mechanism to make decisions and produce outcomes.

The distinction matters because we could invest more computational resources in discovering a suitable decision circuit once, then repeatedly execute and optimize that circuit at a lower cost.

We should investigate whether DSPy can support this directly, whether it requires extensions, or whether an independent intermediate representation would provide a better boundary between the compiler and its execution targets.

⸻

Research methodology

Go through each project individually and examine its actual source code, documentation, examples, architecture, experiments, and limitations.

For each project, identify:

1. What problem is it trying to solve?
2. What are its most valuable and intellectually interesting ideas?
3. What computational primitives does it introduce?
4. Which capabilities have already been implemented?
5. Which capabilities are merely proposed or experimental?
6. What assumptions and limitations are embedded in its architecture?
7. Where does it overlap with our existing infrastructure?
8. Which parts could we directly reuse?
9. Which ideas could we borrow without adopting the implementation?
10. Which parts could be expressed more naturally through DSPy?
11. Which mechanisms complement ideas from other projects?
12. What would we still need to build ourselves?

Preserve primary source references for every significant conclusion.

Do not rely exclusively on README descriptions. Where relevant, inspect the actual implementation to understand how the mechanism works.

Also connect these contemporary projects to the ideas we previously extracted from Shane Mulligan’s Imaginary Programming research, including imaginary functions, imaginary macros, semantic types, semantic equivalence, constraint variables, reversible inference, example-oriented programming, and imaginary reflection.

We should reinterpret those ideas using contemporary technology rather than recreate their historical implementations.

⸻

Compare alternative architectural approaches

I want you to explore at least the following possibilities without prematurely committing to any of them.

Option A — DSPy-native architecture

The compiler, compiled programs, decision mechanisms, execution, and optimization are primarily expressed through DSPy.

Option B — DSPy with an independent intermediate representation

DSPy implements the compiler and semantic operations, but compiled reasoning is stored in a mechanism-independent representation that can target different runtimes.

Option C — Composition of existing projects

Reuse selected implementations from jevc, prompt2jev, DSPy, Jev Decision Graph, DAF-JEV, and other relevant projects.

Option D — Minimal custom foundation

Borrow the strongest architectural ideas from these projects while implementing only the essential primitives that our existing infrastructure cannot adequately provide.

You may discover additional approaches during the research.

Compare them in terms of:

* Amount of custom infrastructure required
* Architectural complexity
* Generalizability across domains
* Compatibility with our existing infrastructure
* Semantic expressiveness
* Decision circuit composition
* Observability
* Testability and verification
* Calibration and optimization
* Cost and latency
* Maintainability
* Extensibility
* Vendor and framework dependency
* Ability to replace individual computational mechanisms

I am particularly interested in understanding which architectural responsibilities we can eliminate entirely by leveraging existing technology.

⸻

Expected deliverables

Produce the following:

1. A source-backed research analysis of each project.
2. A curated collection of useful ideas and mechanisms, with explanations of why each is valuable.
3. A capability comparison showing what each project already provides.
4. A mapping between those capabilities and our existing architecture.
5. A reuse-versus-build analysis for each major architectural component.
6. An investigation of whether a reasoning-to-decision compiler can be implemented primarily using DSPy and JEV.
7. Several candidate architectures, including their trade-offs.
8. Small experiments that could establish whether the proposed mechanisms are actually feasible.
9. A recommendation for the minimum viable foundation we would need to establish.
10. A list of unresolved research questions and architectural decisions.

For each proposed component, explicitly distinguish whether we should:

* Reuse an existing implementation.
* Extend an existing implementation.
* Compose existing mechanisms.
* Borrow the underlying idea.
* Use something we already have.
* Build something genuinely missing.
* Avoid the component entirely because it is unnecessary.

Final perspective

I feel that the combination of modern semantic programming infrastructure and JEV may make the broader vision considerably more achievable than we initially assumed.

We may not need to invent a new programming language, compiler runtime, optimization infrastructure, calibration system, or decision execution engine from scratch.

Perhaps the most valuable contribution we can make is discovering how to compose existing computational primitives into a generalized mechanism for translating reasoning and intentions into executable, testable, and verifiable representations.

The ultimate objective remains that an intention should not necessarily need to express its own implementation.

The system should be able to determine how to realize that intention through the appropriate combination of reasoning, decisions, computation, and execution, and then verify whether the resulting effects correspond to what was intended.

I want us to investigate whether DSPy and JEV can provide the foundation for that capability.

Do not reinvent things that already work. Do not introduce complexity merely to make the architecture our own. Borrow ideas selectively, reuse existing mechanisms wherever appropriate, and focus our own engineering effort on the genuinely missing capabilities.

For now, focus on research, architectural exploration, and planning. Do not begin implementation or prematurely commit us to DSPy or any other framework.

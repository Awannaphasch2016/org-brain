Research Handoff: From Imaginary Programming to Reasoning-to-Decision Compilation

1. Objective and overarching vision

I want you to study the following collection of ideas extracted from Shane Mulligan’s research on Imaginary Programming, Pen.el, iLambda, Examplary, and related projects.

Many of these ideas were explored as early as 2021, when language models and their surrounding infrastructure were considerably less capable than they are today.

We are not trying to borrow these ideas verbatim, reproduce their original implementations, or adopt their architecture wholesale.

Instead, I want us to understand the intellectual originality behind these ideas, extract their underlying principles, and reconsider what becomes possible when we apply them using today’s technology and the infrastructure we are already developing.

Some mechanisms that were difficult, expensive, unreliable, or technically impractical in 2021 may now be considerably easier to realize through modern language models, JEV, structured outputs, semantic classification, deterministic computation, agent harnesses, and decision circuits.

We should not inherit historical implementation complexity when contemporary technology allows us to achieve the same underlying purpose through a different mechanism.

2. The ultimate capability we are exploring

I think we are gradually establishing the foundations of something substantially more general than agent orchestration, tool routing, or workflow automation.

The ultimate aspiration is to bridge the gap between expressed intention and executable computation.

Ideally, a person or agent should be able to express an intention without necessarily specifying how that intention must be accomplished.

The system should be capable of determining the appropriate execution mechanism, decomposing the intention, identifying the necessary decisions, resolving contextual dependencies, constructing executable representations, and validating whether the resulting effects correspond to the original intention.

In other words, the person expressing the intention should not always need to express the implementation.

The implementation could emerge through the composition of decision circuits that use different computational mechanisms:

* Deterministic code where behavior can be explicitly specified.
* JEV where judgment can be expressed through constrained decisions.
* LLMs where broader interpretation, generation, or reasoning is required.
* Humans where authority, expertise, or judgment requires human participation.

The mechanism should be able to determine not only which actions to take, but also how to reason about the intention, what information is required, which questions need answering, how to decompose the problem, and which decisions should be made next.

This is why I think reasoning-to-decision compilation is such an important foundational capability.

It gives us a potential mechanism for transforming something expressed semantically into something that can be represented computationally.

Once that representation exists, it becomes possible to inspect, execute, test, verify, compare, reproduce, calibrate, and optimize it.

What I find particularly compelling is that this is not inherently restricted to software engineering or agent orchestration. The same computational foundation could potentially be applied across many domains wherever intentions, reasoning, judgments, and actions are involved.

The aspiration is not to pretend that every possible intention is immediately computable or unambiguous. Rather, it is to progressively expand the range of intentions that can be translated into executable forms, while explicitly identifying ambiguity, missing capabilities, insufficient information, and constraints.

We may be establishing something novel through the combination of these ideas. However, novelty itself is not what I care most about. What matters is whether this capability is achievable, generalizable, and genuinely useful.

⸻

Curated research ideas

The following concepts should be examined individually. For each one, understand the original idea, why it is useful, and how we might reinterpret it using contemporary technology.

1. Imaginary functions — defining behavior independently of implementation

Original idea

Mulligan’s imaginary functions allow computational behavior to be defined through a function name, arguments, and natural-language description without necessarily supplying its implementation.

The language model infers the intended result when the function is invoked.

This is explored through idefun and ilambda.

Why this is useful

It separates what something is intended to accomplish from how that accomplishment is realized.

We could define a semantic operation or decision contract independently of whether its implementation uses code, JEV, an LLM, or human judgment.

This would allow us to prototype operations, evaluate their behavior, and progressively substitute more suitable implementations without changing their underlying semantic contracts.

The broader implication is that specifying an intention does not necessarily require specifying its implementation.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/designing-an-imaginary-programming-ip-library-for-emacs/index.html
* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/ilambda-tutorial/index.html
* https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/src/ilambda.el
* https://github.com/gobbletown/ilambda

2. Imaginary types — membership determined by meaning

Original idea

Mulligan proposed recognizing types through language-model-powered binary classification rather than exclusively through formal syntax or deterministic type systems.

A type could represent a conceptual category whose membership is determined through semantic judgment.

Why this is useful

This creates a potential connection between our curated vocabulary, semantic spaces, and JEV.

Concepts such as actionable tasks, sufficient evidence, ambiguous requirements, complete specifications, relevant context, and valid justifications could potentially be associated with semantic predicates.

This would allow certain definitions within our glossary to participate directly in computation.

We should investigate how semantic types could help constrain inputs and outputs, select capabilities, validate decisions, and determine whether state transitions are appropriate.

However, semantic type checking is probabilistic and must not be confused with deterministic guarantees.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/codex-is-reversible-computing-exemplified/index.html
* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/imaginary-equivalence-needs-blockchain/index.html
* https://github.com/gobbletown/imaginary-programming-thesis/blob/master/thesis.org

3. Imaginary macros — inference that produces executable computation

Original idea

Mulligan distinguishes imaginary functions that infer results from imaginary macros that generate actual computational implementations.

An imaginary macro can infer code from its name, arguments, and description.

Why this is useful

This distinction is central to reasoning-to-decision compilation.

Sometimes we want an agent to make a decision. Other times, we want it to construct a mechanism through which decisions can subsequently be made.

Instead of asking an agent to repeatedly determine whether a requirement is acceptable, we could investigate how to translate its reasoning into a reusable decision circuit.

That circuit could subsequently be inspected, executed, validated, versioned, calibrated, and optimized.

The result of reasoning does not always need to be an answer. It can be an executable representation of how answers should be obtained.

Sources

* https://media.emacsconf.org/2021/emacsconf-2021-imaginary–imaginary-programming–shane-mulligan.pdf
* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/designing-an-imaginary-programming-ip-library-for-emacs/index.html
* https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/src/ilambda.el

4. A computational vocabulary for semantic operations

Original idea

The iLambda library explores distinct primitives for imaginary evaluation, function definition, macro generation, list generation, filtering, parsing, testing, and comparison.

Rather than treating inference as a single generic operation, it establishes a vocabulary of computational operations.

Why this is useful

We could investigate a generalized collection of semantic primitives from which reasoning mechanisms can be composed.

Potential operations include deciding, classifying, comparing, selecting, filtering, extracting, decomposing, transforming, generating, validating, inferring, generalizing, and specializing.

These operations could become building blocks for expressing reasoning computationally.

However, we should first determine which operations already exist in our vocabulary, which are genuinely fundamental, and which can be expressed through the composition of others.

We should not create unnecessary primitives merely because we can name them.

Sources

* https://github.com/gobbletown/ilambda
* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/designing-an-imaginary-programming-ip-library-for-emacs/index.html
* https://github.com/semiosis/pen.el/blob/master/src/ilambda.el

5. Imaginary equivalence — comparison beyond literal identity

Original idea

Mulligan experimented with imaginary hash functions that use language models to judge equivalence between arbitrary concepts.

He considered semantic, relational, ideological, and mathematical equivalence, including repeated binary judgments to observe consistency.

Why this is useful

We frequently encounter things that differ in representation but may be equivalent in meaning or behavior.

Examples include differently worded definitions, requirements, principles, tools, decision circuits, and implementations.

We could investigate generalized equivalence predicates that help us detect duplication, resolve semantic conflicts, identify interchangeable capabilities, and validate whether transformations preserve intended meaning.

This could also support compiler optimization by determining whether one computational mechanism can replace another.

Importantly, similarity, equivalence, and identity are distinct concepts. An imaginary hash is not a substitute for deterministic identity management or cryptographic hashing.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/imaginary-equivalence-needs-blockchain/index.html
* https://github.com/gobbletown/imaginary-programming-thesis/blob/master/algorithms.org
* https://github.com/gobbletown/imaginary-programming-thesis/blob/master/thesis.org

6. Constraint variables — contextual specialization without duplication

Original idea

Mulligan recognized that retaining all previous examples of an imaginary function would pollute its context, while maintaining completely independent histories for every possible argument combination would prevent meaningful generalization.

He proposed associating examples and assertions with selected subsets of function arguments.

Why this is useful

A decision can have a generalized meaning while requiring different examples, knowledge, constraints, or calibration depending on its context.

For instance, artifact readiness can have a consistent abstract meaning across requirements, architecture, testing, and release while requiring different contextual evidence.

We could investigate how contextual dimensions determine the relevant historical examples and calibration profiles without duplicating the underlying decision definition.

This also complements our approach to maintaining generalized definitions within a shared semantic space while preserving domain-specific interpretations.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/constraint-variables-for-imaginary-programming/index.html
* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/consistency-in-imaginary-programming-functions/index.html

7. Reversible inference — reasoning backward from intentions

Original idea

Mulligan explored nondeterministic forward and backward inference.

Given an input and a program, a language model might infer the output. Given an input and a desired output, it might infer a program capable of producing that output.

Why this is useful

If our objective is to execute intentions without requiring the person expressing them to specify the implementation, reasoning backward becomes particularly important.

Given a desired outcome, we could infer possible operations, prerequisites, required evidence, intermediate states, and decisions.

This provides another perspective on planning, goal-directed reasoning, root-cause analysis, and decision circuit construction.

Instead of only asking what happens when we execute an operation, we can ask what operations could produce the state that we intend to realize.

The inferred solutions must subsequently be verified rather than assumed to be correct or uniquely determined.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/codex-is-reversible-computing-exemplified/index.html
* https://media.emacsconf.org/2021/emacsconf-2021-imaginary–imaginary-programming–shane-mulligan.pdf

8. Example-oriented programming — specifying semantics through examples

Original idea

Examplary explores specifying computational behavior through examples, generated examples, input/output relationships, and transformations.

Why this is useful

Examples provide a way to communicate intended behavior without fully specifying the mechanism that produces it.

This complements our work on vocabulary, analogies, contextual usage, semantic predicates, and calibration.

A generalized definition can communicate meaning, while examples and counterexamples demonstrate its boundaries across different domains and abstraction levels.

We could also investigate using deterministic tools to generate examples for evaluating or calibrating probabilistic decision mechanisms.

This creates a useful relationship between semantic definitions, expected behavior, executable mechanisms, and evaluation.

Sources

* https://github.com/gobbletown/examplary
* https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/src/pen-examplary.el
* https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/src/pen-examplary-notes.el
* https://github.com/gobbletown/imaginary-programming-thesis/blob/master/thesis.org

9. Imaginary reflection — making reasoning itself computationally accessible

Original idea

Mulligan distinguishes internal reflection about a program’s implementation from external reflection about how the program is used.

He investigates applications such as test generation and optimization.

Why this is useful

Our reasoning mechanisms and decision circuits could themselves become objects of reasoning.

We could evaluate not only whether a decision was correct, but also whether the question was appropriate, the available choices were sufficient, the decomposition was effective, the context was relevant, and the implementation was suitable.

We could potentially apply the reasoning-to-decision compiler to decisions about reasoning itself.

This provides a practical direction for metacognition, reflective computation, and controlled self-improvement.

Proposed improvements should be evaluated independently before being incorporated into active mechanisms.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/imaginary-reflection/index.html
* https://github.com/gobbletown/imaginary-programming-thesis/blob/master/thesis.org

10. Imaginary interpreters — simulation before execution

Original idea

Mulligan explores programming environments where language-model inference supplements or substitutes conventional interpreters, linters, completion engines, and other computational components.

Why this is useful

We could investigate simulation as a distinct capability for exploring the expected behavior of proposed decision circuits, workflows, and state transitions before executing them.

This could support hypothetical reasoning, exception discovery, experiment design, agent coordination testing, and workflow validation.

However, simulated results must remain explicitly distinguished from observed results.

Imagined execution is useful for discovering possibilities, but actual execution and independent verification are necessary when determining whether an intention has been realized.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/imaginary-programming-with-gpt-3/index.html
* https://media.emacsconf.org/2021/emacsconf-2021-imaginary–imaginary-programming–shane-mulligan.pdf
* https://github.com/gobbletown/imaginary-programming-thesis/blob/master/thesis.org

11. Ink.el — provenance embedded within generated representations

Original idea

Ink.el explores retaining information about how text was generated within its representation, including its originating language model, generation process, and contextual information.

This potentially allows parts of a document to be selectively reevaluated.

Why this is useful

When reasoning is compiled into decisions, we should preserve sufficient information to understand where those decisions came from.

We could maintain relationships between intentions, questions, definitions, inputs, context, assumptions, mechanisms, versions, evidence, and resulting effects.

This would allow us to inspect and selectively reevaluate decisions when their underlying knowledge or assumptions change.

Provenance could become a fundamental property of executable semantic representations rather than merely an optional logging feature.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/ink-el-a-file-format-to-encode-provenance-for-intelligibility/index.html
* https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/README.org
* https://github.com/semiosis/ink.el — historical project reference, availability unverified.

12. Human beings as computational participants

Original idea

Pen.el introduces a human engine through which a person can provide the result of a prompt function instead of a language model.

The computational interface remains broadly consistent even when the entity providing the result changes.

Why this is useful

We could distinguish what must be decided from who or what is responsible and authorized to decide it.

Humans, agents, classifiers, and deterministic code could participate through compatible decision interfaces while remaining subject to different permissions, capabilities, and responsibilities.

This means human judgment does not necessarily require a fundamentally different computational architecture.

It also provides a mechanism for handling intentions that cannot be satisfactorily resolved through automated computation alone.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/pen-human-the-macro-to-run-code-with-a-human-prompter/index.html
* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/combining-humans-with-ais-to-prompt-lms-with-pen-el/index.html

13. Parsers and actions — separating interpretation from execution

Original idea

Pen.el allows prompt definitions to specify parsers that transform generated output into structured representations and actions that consume those representations.

Why this is useful

This provides a useful separation between semantic interpretation and executable behavior.

We could distinguish the expression of an intention, its interpretation, the construction of a decision representation, validation, authorization, execution, and observation of effects.

Modern structured-output mechanisms, schemas, validators, and tool interfaces may allow us to accomplish this more effectively than the original implementation.

Rather than allowing free-form reasoning to directly cause arbitrary behavior, we could establish computational boundaries through which reasoning becomes structured and executable.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/parsers-and-actions-for-prompt-files-in-pen-el/index.html
* https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/docs/design/design.org
* https://github.com/semiosis/pen.el/blob/master/src/pen-define-prompt-function.el

14. D’ni — composable semantic templates

Original idea

D’ni combines structured data, natural-language templates, variables, and computational expressions into reusable representations.

Why this is useful

We could investigate whether reasoning strategies and decision circuits can have generalized forms that are subsequently instantiated with different domains, constraints, capabilities, and contextual knowledge.

This might allow us to reuse the structure of reasoning without requiring every application to use identical questions or implementation mechanisms.

We should examine the underlying idea rather than assume we need to adopt D’ni’s language or syntax.

Our existing schema, DSL, and decision circuit infrastructure may already provide much of the required capability.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/d-ni-a-prompt-programming-templating-language/index.html
* https://github.com/semiosis/pen.el/blob/master/src/pen-dni.el — historical implementation reference.
* https://github.com/semiosis/dni — historical project reference.

15. Creation pipelines — moving from abstraction to actualization

Original idea

Mulligan describes a generalized creation pipeline that distinguishes a type of creation, its abstract prototype, its concrete specification, and its actualized representation.

Why this is useful

This provides a perspective on how intentions can progressively become computationally realizable.

We could investigate generalized transformations between concepts, specifications, instantiated representations, executable mechanisms, observable effects, and validated outcomes.

The process of making something more concrete might itself be generalized independently of the thing being created.

This could connect our work on abstraction, semantic compilation, goals, tasks, artifacts, and state transitions.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/pen-el-creation-pipeline/index.html
* https://github.com/semiosis/pen.el/blob/master/src/pen-creation.el — historical implementation reference.
* https://github.com/semiosis/creation — historical project reference.

16. Contextual glossary overlays — knowledge available where it is needed

Original idea

Pen.el overlays working documents and code with contextual access to glossary definitions.

Why this is useful

Our curated vocabulary should not necessarily be treated as a document that agents must read in its entirety.

Instead, agents could retrieve relevant definitions, analogies, examples, relationships, and domain-specific interpretations when those concepts become relevant.

This could preserve semantic consistency while reducing unnecessary context.

It also gives us a possible way to connect semantic understanding with computational mechanisms without forcing every definition to become an executable rule.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/pen-el-glossary-system/index.html
* https://github.com/gobbletown/glossaries-gh
* https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/docs/features.org

17. Semantic capability discovery — identifying operations through intention

Original idea

Mulligan demonstrates discovering candidate programming functions and their signatures through natural-language descriptions of desired capabilities.

Why this is useful

A person expressing an intention should not necessarily need to know which tools, functions, agents, or skills are required to accomplish it.

The system could identify candidate capabilities, evaluate semantic and structural compatibility, determine eligibility, and select an appropriate implementation.

This connects our capability registry, BYOS architecture, curated vocabulary, semantic predicates, and decision circuits.

Tool routing is one immediate application, but the underlying idea is more general: discovering an appropriate computational mechanism from its intended effects.

Candidate capabilities must be checked against actual available capabilities.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/select-function-with-signature-help-from-nl-using-codex/index.html
* https://github.com/semiosis/pen.el/blob/master/src/pen-core.el

18. Memoization and contextual consistency — making inference reusable

Original idea

Pen.el incorporates caching and memoization of prompt functions. Mulligan also experimented with including selected previous inputs and outputs to improve consistency.

Why this is useful

When reasoning becomes explicit and computationally representable, it becomes easier to determine which parts can be reused.

We could investigate exact-result caching, contextual example retrieval, reusable decision circuits, validated semantic knowledge, and calibrated decision mechanisms.

This could reduce the amount of reasoning that needs to be repeated and make the cost of accomplishing similar intentions progressively lower.

Reuse should depend on relevant state, context, versions, validity, and freshness. Previous decisions should not automatically be considered correct merely because they were made previously.

Sources

* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/consistency-in-imaginary-programming-functions/index.html
* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/constraint-variables-for-imaginary-programming/index.html
* https://github.com/semiosis/pen.el/blob/master/src/pen-cacheit.el
* https://github.com/semiosis/pen.el/blob/master/src/pen-memoize.el
* https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/docs/using-prompt-functions-in-bash.org

19. Interchangeable inference mechanisms — optimizing computation without changing its meaning

Original idea

Pen.el abstracts over different language-model engines, external computational tools, and human inference providers.

Its early documentation proposes prototyping NLP operations through prompts and subsequently substituting external tools.

Why this is useful

This directly complements our approach to combining deterministic code, JEV, LLMs, and human judgment.

We could initially implement a semantic operation using whichever mechanism is easiest to establish, observe its behavior, and subsequently optimize it using more suitable mechanisms.

This provides a potential optimization strategy at the level of individual decisions rather than entire agents or workflows.

An expensive reasoning operation could become a calibrated classifier. A sufficiently understood classifier might eventually become deterministic code where its behavior can genuinely be formalized.

These substitutions must preserve the intended semantics within explicitly evaluated tolerances.

Sources

* https://github.com/Awannaphasch2016/pen.el/blob/master/README.org
* https://github.com/semiosis/pen.el/blob/master/src/pen-define-prompt-function.el
* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/ilambda-tutorial/index.html
* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/pen-human-the-macro-to-run-code-with-a-human-prompter/index.html

20. Hybrid computation — reasoning, judgment, and execution within one computational space

Original idea

Imaginary Programming explores the coexistence of conventional computation and inferred computation within the same programming environment.

Mulligan investigates relationships between pure and impure imaginary code and conventional computation.

Why this is useful

We should not necessarily think of AI reasoning and conventional programming as fundamentally separate infrastructures.

A computational process could contain deterministic operations, semantic transformations, probabilistic judgments, human decisions, and executable state transitions.

Our decision circuit approach may give us a way to compose these mechanisms while preserving explicit control over their interactions.

Rather than attempting to make every operation deterministic, we can establish deterministic structures around operations that require probabilistic judgment.

This is one of the most important perspectives for the reasoning-to-decision compiler.

Sources

* https://github.com/gobbletown/imaginary-programming-thesis/blob/master/thesis.org
* https://github.com/realsuperheavy/semiosis.github.io/blob/master/posts/imaginary-programming-with-gpt-3/index.html
* https://media.emacsconf.org/2021/emacsconf-2021-imaginary–imaginary-programming–shane-mulligan.pdf

⸻

Synthesis: What might become possible with today’s technology?

I want you to consider what happens when we combine these ideas with our existing infrastructure rather than simply examining them as historical research.

Mulligan’s work gives us interesting perspectives on how semantics and inference can participate in computation.

Our existing work gives us potential mechanisms for making judgment explicit, constrained, composable, observable, and optimizable.

Combining these perspectives may allow us to establish an architecture in which:

1. An intention can be expressed without specifying its implementation.
2. The meaning of that intention can be interpreted within a semantic space.
3. The reasoning required to accomplish the intention can be decomposed into decisions.
4. Those decisions can be represented as executable decision circuits.
5. Each decision can be assigned an appropriate computational mechanism.
6. Decisions can produce further decisions, reasoning operations, or executable state transitions.
7. The effects of execution can be compared against the original intention.
8. The resulting computational representation can be tested, verified, reused, and improved.

The distinction I care about is that we are not merely generating actions from natural language.

We are potentially transforming intentions and reasoning into computational representations that have an existence independent of the reasoning process that originally produced them.

Once a reasoning process has been represented computationally, we can work with that representation as an object.

We can inspect it, modify it, compose it with other representations, compare implementations, identify dependencies, test hypothetical inputs, validate behavior, and optimize individual components.

This is considerably more powerful than repeatedly asking an LLM to reason about the same problem from scratch.

It also creates a potential distinction between the reasoning needed to construct an executable mechanism and the reasoning needed when executing that mechanism.

We could spend more computational resources discovering a good mechanism once, then progressively reduce the cost of using it.

The relationship between intention and implementation

Consider the distinction between these statements:

* I want this outcome.
* I know how this outcome should be accomplished.
* I have an executable representation of how to accomplish it.
* I have executed that representation.
* I have verified that its effects correspond to the intended outcome.

These are different states of knowledge and realization.

A person expressing the first statement should not necessarily be responsible for providing the second or third.

Our infrastructure could potentially determine the missing computational relationships through reasoning and decision circuits.

The compiler may also need to determine when the original intention is ambiguous, incomplete, contradictory, unauthorized, infeasible, or dependent on information that has not yet been acquired.

Handling these conditions should be part of the computational mechanism rather than an afterthought.

Reasoning-to-decision compilation as a generalized foundation

The reasoning-to-decision compiler should not be designed exclusively around tool selection, context selection, or a particular workflow.

Those are possible applications through which we can discover and validate the foundation.

Other potential applications include:

* Determining how to decompose a problem.
* Selecting an appropriate reasoning strategy.
* Determining which knowledge is relevant.
* Interpreting concepts across semantic domains.
* Selecting levels of abstraction.
* Constructing plans and workflows.
* Discovering missing prerequisites.
* Evaluating whether evidence is sufficient.
* Identifying root causes.
* Making decisions about other decisions.
* Constructing and improving decision circuits.
* Mapping intentions to executable operations.
* Verifying whether execution has fulfilled an intention.

The foundation should emerge from understanding what these applications have in common.

We should establish the generalized computational primitives and allow specialized decision mechanisms to emerge from their composition.

⸻

How to reinterpret the original ideas

For every concept, I want you to explicitly distinguish three things:

The original idea: What Mulligan was actually trying to accomplish.

The historical implementation: How he attempted to accomplish it given the technological capabilities and limitations of his time.

The contemporary realization: How we could potentially accomplish the same underlying purpose using today’s technology and our existing infrastructure.

Do not assume that the historical implementation is an essential part of the idea.

For example, if a historical mechanism was primarily needed to compensate for the limitations of GPT-3, we should determine whether modern structured outputs, classifiers, tool interfaces, context management, or deterministic validation make that mechanism unnecessary.

Likewise, we should not assume that contemporary technology automatically resolves every historical problem.

Semantic ambiguity, incorrect inference, inconsistent classification, insufficient evidence, and verification of real-world effects remain important problems.

The goal is to preserve intellectual value while reconsidering the implementation from first principles.

⸻

Additional research directions

The following topics were discovered in the recovered website inventory but have not yet been sufficiently examined.

Investigate them individually because they may contain further original ideas relevant to our work.

* Multiversal search and alternative reasoning paths
* Representing multiverses with Datomic
* Natural-language databases
* Composing prompt functions inside other prompt functions
* Looping prompts
* Semantic function discovery
* Semiotics and universal grammar
* Symbols interpreted within context
* Generating Graphviz and Prolog from Org-brain
* Imaginary Prolog interpreters
* Natural-language shells
* Prompt templating and composition
* Imaginary code sandboxes
* Truthfulness and language models
* Universal file parsing
* Human-generated examples and prompt programming

Do not infer the contents of an article solely from its title.

Recovered research corpus

The original websites and repositories have changed over time. Historical GitHub copies were recovered, including a website archive containing 213 individual post pages.

Use these sources to continue the research.

Primary publications

Original EmacsConf presentation:

https://media.emacsconf.org/2021/emacsconf-2021-imaginary–imaginary-programming–shane-mulligan.pdf

Conference transcript, presentation, and discussion:

https://emacsconf.org/2021/talks/imaginary/

Historical website archives

Larger recovered archive:

https://github.com/realsuperheavy/semiosis.github.io/tree/master/posts

Earlier recovered archive:

https://github.com/gobbletown/semiosis.github.io/tree/master/posts

Original websites:

https://mullikine.github.io/

https://semiosis.github.io/

Earlier personal website copy:

https://github.com/waigani/mullikine.github.io

Thesis and supporting research

https://github.com/gobbletown/imaginary-programming-thesis

https://github.com/gobbletown/imaginary-programming-thesis/blob/master/thesis.org

https://github.com/gobbletown/imaginary-programming-thesis/blob/master/algorithms.org

https://github.com/gobbletown/imaginary-programming-thesis/blob/master/experiments.org

https://github.com/gobbletown/imaginary-programming-thesis/blob/master/notes.org

Implementation repositories

Original Pen.el:

https://github.com/semiosis/pen.el

Historical Pen.el snapshot from November 30, 2021:

https://github.com/semiosis/pen.el/tree/0a6279ef517dfdffd50626bc5e911f31fb0c6930

Earlier fork:

https://github.com/Awannaphasch2016/pen.el

iLambda:

https://github.com/gobbletown/ilambda

Examplary:

https://github.com/gobbletown/examplary

Prompt library:

https://github.com/gobbletown/prompts

Glossary library:

https://github.com/gobbletown/glossaries-gh

Additional historical design documents

https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/docs/design/design.org

https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/docs/design/journal.org

https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/docs/plan/features.org

https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/docs/plan/18.08.21.org

https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/docs/speculation/notes.org

https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/docs/todo/imaginary-mode.org

https://github.com/semiosis/pen.el/blob/0a6279ef517dfdffd50626bc5e911f31fb0c6930/docs/ideas/prompts/ideas.org

The previous research recovered and indexed these archives but did not exhaustively read every publication. Continue the research rather than assuming it is complete. Use historical repository snapshots, preserved forks, and the Wayback Machine where necessary.

⸻

How I want you to process this research

Go through the ideas individually before attempting to synthesize them.

For each idea, determine:

1. What is the original idea according to its primary sources?
2. What is the generalized principle underlying it?
3. Why is it useful independently of its original implementation?
4. What historical technological constraints influenced the implementation?
5. Which of those constraints remain relevant today?
6. How could contemporary technology change the way the idea is realized?
7. Where does the idea already exist, explicitly or implicitly, within our infrastructure?
8. What does it introduce that we do not already have?
9. Can it simplify, strengthen, or generalize an existing mechanism?
10. Can it connect previously separate concepts within our architecture?
11. Is it useful as knowledge, a perspective, a principle, a computational primitive, a decision mechanism, a tool, or an architectural pattern?
12. Can its usefulness be demonstrated through a small controlled experiment?
13. What are its assumptions, limitations, and failure modes?
14. How might it contribute toward transforming intentions into executable and verifiable representations?

Preserve source references for every conclusion.

Distinguish the author’s original ideas from our own interpretations, extensions, and hypotheses.

Do not conflate proposed concepts, prototypes, demonstrated capabilities, and production-ready mechanisms.

Also, do not assume that our combination of these ideas is novel without investigating related contemporary work. Originality is a secondary consideration; usefulness and correctness are the primary considerations.

Reevaluate our existing vocabulary before introducing new terminology. Where possible, use the concepts we already have rather than creating parallel semantic structures.

Expected deliverables

Produce a curated research ledger containing:

* Original concept
* Generalized meaning
* Primary source references
* Historical implementation
* Evidence of implementation or experimentation
* Historical technological limitations
* Contemporary realization possibilities
* Relationships to our existing concepts
* Potential applications
* Assumptions and limitations
* Recommended disposition

The disposition could be:

* Adopt as a perspective
* Retain as knowledge
* Incorporate into an existing mechanism
* Investigate through an experiment
* Consider for future infrastructure
* Already covered by our existing architecture
* Superseded by contemporary technology
* Not sufficiently useful

After examining the ideas individually, perform a second synthesis pass to identify relationships and emergent capabilities that become possible when they are combined.

In particular, investigate whether these ideas can contribute to the foundations of a reasoning-to-decision compiler and, ultimately, a more generalized mechanism for translating intentions into executable computation.

However, do not force every idea into that architecture. Some ideas may be independently valuable elsewhere in our work.

Final perspective

What excites me about this research is the possibility of bridging the gap between what can be expressed and what can be executed.

An intention does not inherently need to contain an implementation.

If we can establish mechanisms that interpret intentions, determine how to reason about them, map that reasoning into decisions, compose those decisions into executable representations, and validate their effects, then we potentially gain a computational foundation that can be applied across many different domains.

The value is not merely that an AI can understand an instruction and perform an action. Existing agents already attempt to do that.

The value is that the transformation from intention to execution could itself become explicit, representable, inspectable, testable, verifiable, reusable, and optimizable.

We would be establishing a way to work computationally with reasoning and intention, rather than treating them exclusively as implicit capabilities of a language model.

That is the broader direction I want us to investigate.

Do not borrow these historical implementations verbatim. Borrow the intellectual insights, reconsider them through contemporary technological capabilities, combine them with our existing work, and discover what becomes possible.

For now, focus on research, understanding, synthesis, and planning. Do not begin implementation or treat any proposed architectural extension as an approved decision.

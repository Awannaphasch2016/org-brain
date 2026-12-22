# Related work since 2022, outside DSPy

Searched on 22 December 2026. Most of the field's recent work is in preprints whose results are the authors' own and, as far as I saw, not repeated by anyone else.

**How far each work was read** is marked in the tables:
- **P**: I read parts of the full paper, including its method and, where it had one, its limits section.
- **A**: I read only the abstract page.
- **R**: I read the project's repository page. Except for Pen.el, whose README I read directly, repository pages reached me through a summarising tool, so treat fine details as second-hand.

**In short.** Each part of the aim already exists somewhere, and several works combine three or four parts. The nearest running system is DeciderGraph (December 2026). It executes a graph of fixed-choice decisions with code where a rule exists, a small decision model otherwise, and a language model for requests outside the graph. Its graphs were written by hand. I did not find one system that goes from a plain-language intent to such a graph, chooses who judges each decision from evidence, checks the whole against the intent, and makes it cheaper over time.

## What already exists

### Closest: intent or policy turned into something inspectable and run

| Name | Year | What it does | Part of the aim it covers | Link |
|---|---|---|---|---|
| DeciderGraph (P) | 2026 | Runs a given procedure graph in which code rules or a small decision model judge each step, and optionally hands requests outside the graph to a reasoning model | Composition of fixed-choice decisions, mixed judges, a record of each routing step | https://arxiv.org/abs/2612.12067 |
| JevAct, "Think Before You Act" (P) | 2026 | A language model compiles a written policy offline into yes/no questions, a Boolean rule over the answers, and Python checks; a decision model and code apply them before an AI agent's action is executed | Plain language to decisions, split between code and decision model | https://arxiv.org/abs/2610.38620 |
| Agint (P) | 2025 | Turns plain-language instructions into a typed graph whose nodes move step by step from text to pure code, and which can be run at intermediate stages | Intent to composition, gradual replacement of model by code | https://arxiv.org/abs/2511.19635 |
| AutoCedar (P) | 2026 | Breaks access requirements into small claims that a reviewer (a person or a model) approves, fixes them as the target, then has a model write a Cedar policy until a verifier passes it | Intent to checked artefact, small reviewable pieces | https://arxiv.org/abs/2607.03656 |
| Compiled AI (P) | 2026 | A language model writes business-logic code once, the code passes four validation stages, and the workflow then runs without further model calls, or with narrowly bounded ones | Reuse, falling cost, inspection | https://arxiv.org/abs/2604.05150 |
| DecideSQL (P) | 2026 | A query engine in which decision models, language models, cascades and recorded decisions answer the same `decide` call, with every decision stored and calibrated against a chosen reference | Swapping the judge, caching decisions, calibration | https://arxiv.org/abs/2612.00962 |
| VIC-HTN (P) | 2026 | A language model may only emit a typed intent from a closed list of actions; fixed code then completes, plans, checks, and executes, asks or refuses | Intent to checked execution, closed choices, abstaining | https://arxiv.org/abs/2612.21640 |
| PlanCompiler (A) | 2026 | Produces a typed plan over a fixed set of primitives, validates it, and compiles only valid plans to Python | Intent to validated composition | https://arxiv.org/abs/2604.13092 |
| Compile, Then Page (P) | 2026 | Compiles machine-readable operating procedures into programs whose rules return a verdict and its evidence, which a language model then executes frame by frame | Inspectable procedure, evidence with each verdict | https://arxiv.org/abs/2607.11346 |
| JevLoop / Acta (R) | not stated | Compiles a Markdown file of declared judgments into questions for a decision model and rules evaluated by code; one outcome can be to ask a person | Declared decisions, code/model/person split | https://github.com/zjunlp/JevLoop |
| MedNav (A) | 2026 | Compiles medical coding guidelines into an executable graph that a language model navigates, while fixed code decides and asks the surgeon about unresolved facts | Language model, code and person in one decision process | https://arxiv.org/abs/2612.11687 |
| PADME (A) | 2025 | Turns procedural text into a decision graph and executes it | Text to decision graph | https://arxiv.org/abs/2510.11281 |
| Graph-Structured Rubrics (A) | 2026 | Compiles a written rubric into a typed graph of judgments and combining operators, rejecting malformed graphs | Judgments composed as a typed graph | https://arxiv.org/abs/2608.12097 |
| Logical decomposition for policy compliance (A) | 2025 | Splits a policy into sub-questions and an explicit logic statement over their answers | Plain language to yes/no questions plus logic | https://arxiv.org/abs/2501.11335 |
| ToolGuard line, "Towards Enforcing Company Policy Adherence" (A) | 2025 | Compiles policy documents into guard code attached to tools | Policy to executable checks | https://arxiv.org/abs/2507.16459 |
| Compiler.next (A) | 2025 | Proposes searching for the best software realisation of a written intent, trading accuracy, cost and latency; a roadmap | Choosing the realisation of an intent | https://arxiv.org/abs/2510.24799 |
| Agent Compiler for ISAC networks (A) | 2026 | Proposes turning engineering intent into a checkable policy graph and a network configuration | "Intent compiler" in one domain | https://arxiv.org/abs/2607.16269 |
| Validated Intent Compilation for satellite routing (A) | 2026 | Turns operator intents into typed constraints, with a repair loop and a fixed validator | "Intent compiler" in one domain | https://arxiv.org/abs/2604.07264 |
| Toward a Science of Intent (A) | 2026 | Defines "intent compilation" as turning partly specified purpose into inspectable artefacts that bind execution; conceptual | The aim itself, stated as theory | https://arxiv.org/abs/2604.25000 |
| AIOS Compiler / CoRE (A) | 2024 | Uses a language model as the interpreter of structured natural-language programs | Natural language as program | https://arxiv.org/abs/2405.06907 |

### Functions defined by a description, and typed outputs

| Name | Year | What it does | Part of the aim it covers | Link |
|---|---|---|---|---|
| AskIt (A) | 2023 | One interface for a described function, either answered directly by a language model or turned into generated code | Swapping model for code behind one definition | https://arxiv.org/abs/2308.15645 |
| Tanuki (R) | not stated | Calls a model in place of a Python function body, takes `assert` examples as the contract, and trains a smaller model from logged calls | Description, examples as specification, falling cost | https://github.com/Tanuki/tanuki.py |
| Meaning-Typed Programming (A) | 2024 | Adds a `by` operator so a model implements a function, building the prompt from the code's own names and types | Function defined by name and types | https://arxiv.org/abs/2405.08965 |
| LLM-as-Code (A) | 2026 | The program holds all control flow and calls the language model only where reasoning is needed | Code controls, model judges | https://arxiv.org/abs/2606.15874 |
| Nightjar (A) | 2025 | Lets prompts inside a Python program read and change program state | Mixing prompts and code | https://arxiv.org/abs/2512.14805 |
| Marvin (R) | not stated | Python functions to cast, extract, classify and generate typed data with a model | Typed judgments | https://github.com/PrefectHQ/marvin |
| BAML (R) | not stated | A typed language and compiler with built-in tests and evaluation, callable from other languages | Typed, testable model functions | https://github.com/BoundaryML/baml |
| Instructor (R) | not stated | Gets output matching a Pydantic model and retries with the validation error | Structure before action | https://github.com/567-labs/instructor |
| TypeChat (R) | not stated | Validates output against types, repairs it, and summarises it without a model so that intent can be confirmed | Structure, checking intent with the user | https://github.com/microsoft/TypeChat |
| Mirascope (R) | not stated | One interface to many language models | Swapping models | https://github.com/Mirascope/mirascope |
| OpenAI structured outputs helper (R) | not stated | Converts a Pydantic model to a schema, parses replies and strict tool calls into it, and exposes refusals | Vendor structured outputs and function calling | https://github.com/openai/openai-python/blob/main/helpers.md |

### Constrained generation and languages for prompting

| Name | Year | What it does | Part of the aim it covers | Link |
|---|---|---|---|---|
| LMQL (A) | 2022 | A query language mixing prompts, control flow and output constraints, compiled into fewer model calls | Constrained choices, cheaper calls | https://arxiv.org/abs/2212.06094 |
| Guidance (R) | not stated | Mixes control flow with generation constrained by `select()`, regular expressions or grammars | Fixed set of choices | https://github.com/guidance-ai/guidance |
| Outlines (A) | 2023 | Guides generation with regular expressions and grammars through a finite-state index | Guaranteed output form | https://arxiv.org/abs/2307.09702 |
| SGLang (A) | 2023 | A language and fast runtime for programs with many structured model calls | Running many small calls cheaply | https://arxiv.org/abs/2312.07104 |
| JSONSchemaBench (A) | 2025 | Compares six constrained-decoding systems on 10,000 real schemas | Evidence on output constraints | https://arxiv.org/abs/2501.10868 |

### Graphs, plans and generated workflows

| Name | Year | What it does | Part of the aim it covers | Link |
|---|---|---|---|---|
| LangGraph (R) | not stated | Orchestrates long-running stateful AI agents, with resuming after failure and human inspection of state | Running and pausing a composition | https://github.com/langchain-ai/langgraph |
| LLMCompiler (A) | 2023 | Plans function calls and their dependencies, then runs independent ones in parallel | Plan-and-execute | https://arxiv.org/abs/2312.04511 |
| AFlow (A) | 2024 | Searches over workflows written as code to find better ones | Automatic construction from an evaluation | https://arxiv.org/abs/2410.10762 |
| AutoFlow (A) | 2024 | Generates and improves workflows written as natural-language programs | Automatic construction | https://arxiv.org/abs/2407.12821 |
| FlowMind (A) | 2024 | Generates workflows over trusted APIs and shows the user a high-level description for feedback | Intent to workflow with user check | https://arxiv.org/abs/2404.13050 |
| Text2Workflow (A) | 2024 | Turns a request into executable steps in JSON | Intent to workflow | https://arxiv.org/abs/2412.03446 |
| FLOW-BENCH / FLOW-GEN (A) | 2025 | Dataset and method for turning instructions into BPMN and DMN through a Python-like middle form | Intent to standard process and decision notation | https://arxiv.org/abs/2505.11646 |
| Chat2Workflow (A) | 2026 | Benchmark for generating deployable visual workflows for Dify and Coze | Measures natural-language-to-workflow | https://arxiv.org/abs/2604.19667 |
| Workflow optimisation survey (A) | 2026 | Classifies methods by when the workflow's structure is fixed, what is optimised, and by which signals | Map of this area | https://arxiv.org/abs/2603.22386 |

### Making decisions cheaper: routing, distilling, caching

| Name | Year | What it does | Part of the aim it covers | Link |
|---|---|---|---|---|
| FrugalGPT (A) | 2023 | Learns which combination of language models to use for which query | Cascades | https://arxiv.org/abs/2305.05176 |
| RouteLLM (A) | 2024 | Learns to choose a stronger or weaker model from preference data | Routing | https://arxiv.org/abs/2406.18665 |
| Online Cascade Learning (A) | 2024 | Small models learn from the language model's answers during use, with a policy for deferring | Cheaper over time | https://arxiv.org/abs/2402.04513 |
| RouteNLP (A) | 2026 | Combines routing, calibrated escalation, and distillation aimed at the cases that had to be escalated | Cheaper over time from failures | https://arxiv.org/abs/2604.23577 |
| TRACER (A) | 2026 | Trains a light classifier on logged model answers and activates it only if agreement passes a chosen level | Replacing the judge, with a gate | https://arxiv.org/abs/2604.14531 |
| Poodle (A) | 2025 | Vision and prototype for spotting a recurring task in model calls and swapping in a cheaper model | Replacing the judge automatically | https://arxiv.org/abs/2512.05525 |
| Prompt2Model (A) | 2023 | Trains a small deployable model from a task description | Description to small model | https://arxiv.org/abs/2308.12261 |
| Program-as-Weights (P) | 2026 | Compiles a described "fuzzy function" into a small adapter that runs locally on a 0.6B model | Description to reusable small judge | https://arxiv.org/abs/2607.02512 |
| Rule learning with coding models (A) | 2026 | Prompts a coding model repeatedly to write the next rule of an interpretable classifier from labelled examples | Examples to readable code | https://arxiv.org/abs/2610.14006 |
| LLMs as Tool Makers (A) | 2023 | A strong model writes reusable tools that a cheaper model then uses | Reuse, caching a function rather than an answer | https://arxiv.org/abs/2305.17126 |
| SkillCache (A) | 2026 | Compiles one completed run of a skill into programs plus natural-language steps, replays it before reuse, and returns to the model when needed | Reuse and falling cost from a trace | https://arxiv.org/abs/2611.10022 |
| GPTCache (R) | not stated | Returns stored answers for similar queries, found by embedding | Semantic caching | https://github.com/zilliztech/GPTCache |
| vCache (A) | 2025 | Semantic cache that learns a threshold per stored prompt to respect a chosen error rate | Safer caching | https://arxiv.org/abs/2502.03771 |

### Semantic operators over data

| Name | Year | What it does | Part of the aim it covers | Link |
|---|---|---|---|---|
| LOTUS (A) | 2024 | Defines filter, join, sort and similar operations by plain-language criteria and optimises them with accuracy guarantees relative to a high-quality reference algorithm | Operation separate from its mechanism | https://arxiv.org/abs/2407.11418 |
| Palimpzest (A) | 2024 | Chooses among plans for AI-powered queries by time, cost and quality | Automatic choice of mechanism | https://arxiv.org/abs/2405.14696 |
| DocETL (A) | 2024 | Rewrites document-processing pipelines by decomposing operations and evaluating the result | Automatic decomposition for accuracy | https://arxiv.org/abs/2410.12189 |
| Compilation-based semantic operators (P) | 2026 | Has a model write code once for a plain-language filter, map or join, instead of calling the model per row; it uses the term "semantic compiler" | Description to code, per operator | https://arxiv.org/abs/2607.13407 |

### Policy, rules and formal logic

| Name | Year | What it does | Part of the aim it covers | Link |
|---|---|---|---|---|
| NeMo Guardrails (A; Colang R) | 2023 | Adds programmable, model-independent rails to conversational systems; Colang is its flow language | Declared control around a model | https://arxiv.org/abs/2310.10501 and https://github.com/NVIDIA/NeMo-Guardrails/blob/develop/CHANGELOG-Colang.md |
| Agent instructions into policy-as-code (A) | 2026 | Generates Cedar policies from prompts, tool descriptions and policy text with a generator and critics | Plain language to formal policy | https://arxiv.org/abs/2606.26649 |
| Prose2Policy (A) | 2026 | Translates access policies into Rego, then lints, compiles and tests them | Plain language to formal policy | https://arxiv.org/abs/2603.15799 |
| ARc, Automated Reasoning checks (A) | 2025 | Formalises policies with optional human guidance and checks statements against them using repeated formalisation | Checking against a formalised source | https://arxiv.org/abs/2511.09008 |
| Roundtrip verification (A) | 2026 | Formalises, translates back to plain language, formalises again and tests the two for logical equivalence | Checking a translation without an answer key | https://arxiv.org/abs/2604.25031 |
| Logic-LM (A) | 2023 | A model translates the problem into symbols and a solver reasons | Model translates, code decides | https://arxiv.org/abs/2305.12295 |
| SatLM (A) | 2023 | Same split, with a declarative specification and a theorem prover | Model translates, code decides | https://arxiv.org/abs/2305.09656 |
| LLM+P (A) | 2023 | Same split, with a classical planner | Model translates, code plans | https://arxiv.org/abs/2304.11477 |
| Binder (A) | 2022 | Writes a program in which the parts ordinary code cannot answer become model calls | Deciding which part needs a model | https://arxiv.org/abs/2210.02875 |
| Scallop (A) | 2023 | A Datalog-based language joining learned models with logical rules and training through them | Rules over uncertain judgments | https://arxiv.org/abs/2304.04812 |
| Genie Worksheets (A) | 2024 | Runs a developer's declared dialogue policy in code and limits the model to parsing and wording | Declared policy, limited model role | https://arxiv.org/abs/2407.05674 |
| Legal text to decision models (A) | 2026 | Tests generation of executable decision models from Dutch legal text against production models | Measures text to decision model | https://arxiv.org/abs/2604.17153 |
| DMN-guided prompting (A) | 2025 | Uses a DMN decision model to steer a language model through its decision steps | Decision tables plus model | https://arxiv.org/abs/2505.11701 |
| Policies into decision models (A) | 2022 | Position paper on semi-automatic building of standard decision models from social policy | Text to decision model with people | https://arxiv.org/abs/2212.06882 |
| DMN compatibility kit (R) | not stated | Shared tests showing whether an engine executes the DMN standard correctly | Older, standard form of decision tables | https://github.com/dmn-tck/tck |
| Drools (R) | not stated | Business rule engine that also executes DMN | Older, running form of decision tables | https://github.com/apache/incubator-kie-drools |

### Judging, people as judges, provenance, finding a capability

| Name | Year | What it does | Part of the aim it covers | Link |
|---|---|---|---|---|
| MT-Bench / LLM-as-a-judge (A) | 2023 | Tests strong models as judges against human preference and names their biases | Model as judge | https://arxiv.org/abs/2306.05685 |
| EvalGen (A) | 2024 | Chooses between code and prompt evaluators according to a person's grades | Choosing the judge from human labels | https://arxiv.org/abs/2404.12272 |
| ThinkJev (A) | 2026 | Answers in one pass only where a test on labelled data bounds the error, and thinks first otherwise | Fast or slow judge per decision | https://arxiv.org/abs/2610.37732 |
| IDEA (A) | 2026 | Extracts a model's decision knowledge into an editable, calibrated parametric model | Inspectable, editable judge | https://arxiv.org/abs/2604.12573 |
| Human Tool (A) | 2026 | Exposes people to AI agents as callable tools with schemas for capability, information and authority | Person behind a callable interface | https://arxiv.org/abs/2602.12953 |
| PROV-AGENT (A) | 2025 | Extends W3C PROV to record prompts, responses and decisions within a workflow | Provenance of decisions | https://arxiv.org/abs/2508.02866 |
| ProvenanceGuard (A) | 2026 | Allows an AI agent's action only if evidence in its context supports it | Checking an action against intent | https://arxiv.org/abs/2607.01236 |
| Agent-Sentry (A) | 2026 | Applies a learned classifier, then a fixed allow-list, then a language model only for what is left | Cheap-to-expensive judging | https://arxiv.org/abs/2603.22868 |
| Capability Pages (A) | 2026 | Rewrites skill descriptions to state both when to use each and when not to | Finding a capability from a description | https://arxiv.org/abs/2608.04482 |

### What became of Mulligan's own work

I found no later publication of "Imaginary Programming", iLambda or Examplary.

- Search returned only 2021 material: the [EmacsConf talk](https://emacsconf.org/2021/talks/imaginary) and mailing-list posts. I saw these in search results and did not open them.
- In the local archive, the blog's last commit is 7 April 2022, and the latest post dates are also April 2022.
- The [Pen.el repository](https://github.com/semiosis/pen.el) is still active. Its [commit list](https://github.com/semiosis/pen.el/commits) shows commits by `mullikine` up to 22 December 2026.
- Its [README](https://raw.githubusercontent.com/semiosis/pen.el/master/README.org) now describes a different project: an Emacs-based operating system for Bible study and Christian practice. Its stated policies include "Avoid AI fiction and ensure it is kept at a safe distance". A search of the README found no mention of language models, prompts as functions, or imaginary programming.

So the 2021 ideas seem to have been continued by others independently, not by their author. That is my inference. I saw no work that cites Mulligan, but I did not check citations.

## How close each comes to the aim

**1. DeciderGraph.** This is the nearest match to the running form the project describes.
- *What it does:* Nodes hold typed decisions: yes/no, a choice, or a score. A condition is judged by code if a rule exists and by the decision model otherwise. If only one step is permitted, no model is called. Each routing step records conditions, candidates, choice and probabilities. A reasoning model can take over requests outside the graph, and an application can pass a stuck case to a person.
- *What it does not do:* It assumes the graph is given. Both graphs in the study were written and refined by hand, and all their edge conditions turned out to have code rules. It does not check the graph against a stated intent or choose the judge for each decision automatically. The authors say their evaluation is limited to one graph in each of two domains.

**2. JevAct.** This is the nearest match to turning language into decisions.
- *What it does:* A language model compiles a policy into questions, a Boolean rule and Python checks. Facts in tool records go to code, and matters of conversation go to a decision model. Other models can answer the same questions. Questions the judge fails too often on unlabelled logs are dropped.
- *What it does not do:* It guards an AI agent's actions and does not carry out the intent itself. It checks the policy, not the user's request: 42 of 101 incorrect calls broke no compiled question, "because the questions encode the policy rather than the user's request". Selecting thresholds automatically and escalating to a person are left as future work.

**3. Agint.** This is the nearest match to gradual hardening of a whole composition.
- *What it does:* A plain-language request becomes a graph whose nodes climb from text through typed and specified stages to pure code. A half-finished graph can still run, mixing code and model. Single nodes can be upgraded without recompiling the rest.
- *What it does not do:* Its nodes are general functions, not decisions with fixed choices, and there is no calibrated probability or small decision model. It hardens by having a model write code, not from evidence about past decisions; learning from execution is future work. The paper gives examples but says evaluation on established benchmarks "remains future work".

**4. AutoCedar.** This is the strongest treatment found of "does the result match the intent?".
- *What it does:* It fills gaps in the requirements before writing the policy. A reviewer approves small claims, each traced to a source sentence. The target is then fixed, and a verifier returns counterexamples until the policy fits. The record of intent can be updated in parts when requirements change. On 200 cases with known answers, 89.0% of policies were equivalent to the correct one, against 66.0% for direct generation.
- *What it does not do:* It covers access control only, where a formal verifier exists. The result is pure code, with no place for a judgment that needs a model or a person at run time.

**5. DecideSQL and its companion study.** This is the clearest working form of an interchangeable judge.
- *What it does:* Decision models, language models, cascades and recorded decisions stand behind one function. Each decision is stored by judge, question and text. The engine can say how many decisions a query needs before calling any model. Calibration is against a reference the user names.
- *What it does not do:* The user writes the SQL that composes the decisions, so there is no step from intent to composition. It covers data queries, not actions, and people appear as a source of labels, not as a live judge.

**6. Compiled AI.** This is the clearest case for paying for the model once.
- *What it does:* A model generates narrow business logic inside tested templates. The code must pass security, syntax, execution and accuracy checks. Bounded model calls and human escalation thresholds are allowed where a step cannot be fixed in advance. On its function-calling test it broke even at about 17 transactions.
- *What it does not do:* It starts from a structured YAML specification. The authors list natural-language specification and "automatic workflow decomposition from high-level intent" as future work. It has no decision model and no general way of choosing the judge per step.

## What seems not to exist yet, as far as this search found

These are statements about this search, not claims that the project's idea is new. The field is producing several relevant preprints a month, so each should be searched again before anyone relies on it.

- **One system covering the whole path** from plain-language intent, to fixed-choice decisions each judged by code, a decision model, a language model or a person, to a check against the intent, to falling cost: not found. Searched for: natural language compiled to hybrid code and model calls; "semantic compiler", "intent compiler", "natural language compiler", "prompt compiler", "decision circuit"; typed decisions assigned to code, classifier, model or human; decision graph with interchangeable deciders.
- **Automatic choice among all four kinds of judge, per decision, from measured evidence:** not found. Parts exist: Palimpzest chooses among plans, TRACER gates a replacement, and the compiled semantic operators paper names deciding "per operator, whether to compile, interpret, or both" as an open problem. A study of ten decision functions used "manually selected, fixed substitutions" and leaves automatic selection open (https://arxiv.org/abs/2611.39088).
- **A person as a full equal behind the same decision interface**, with the person's answers calibrated, cached and later used to replace them: not found as one mechanism. Human Tool gives a callable interface, and others use people as reviewers or as the last resort. One search was made on this.
- **Checking a mixed composition against the original intent.** Strong checks were found only where the result is formal (Cedar, logic, transactions). For a graph that mixes code and probabilistic judgments, I found checks on single actions, but no accepted check of the whole.
- **A shared library of small decisions, reusable across intents and found by description:** not found for decisions as such. Retrieval of reusable skills is an active area. One search was made on this.
- **Provenance of which words in a text a model wrote, kept inside the text as an accepted standard:** not found. One search returned detection research and an individual IETF draft, which I did not open. PROV-AGENT records workflow-level provenance.
- **A general test of whether two described functions mean the same thing:** not found. Roundtrip verification does this only after both have been put into logic. One search was made on this.
- **"Decision circuit" as an established term:** not found. The search returned one article with that term in its title, which I could not open.

## What the field has learned that the project should not relearn

1. **Put everything code can establish into code first.** In JevAct's test of its parts (one run per task), code checks alone reached 68.0%, decision-model questions alone 57.1%, both together 72.0%, and no checks 50.0%. In VIC-HTN, fixed code that fills in or asks for missing values mattered more than the size of the language model. Sources: https://arxiv.org/abs/2610.38620, https://arxiv.org/abs/2612.21640
2. **A verifier cannot repair an unstated intent.** Complete and review the intent in small pieces, then freeze it before generating anything. Source: https://arxiv.org/abs/2607.03656. A 2026 position article likewise calls validating the specification the central bottleneck, since the user is the only authority on it: https://arxiv.org/abs/2603.17150
3. **Sending uncertain cases to a bigger model is not automatically an improvement.** Taking the language model's answer as final mostly made query answers worse; only escalating a narrow band around 0.5 never did so beyond noise. Source: https://arxiv.org/abs/2612.00949
4. **Name what a decision is judged against, then calibrate against that.** "What the text says" and "what is true" rank judges differently, and scoring against language-model answers flatters language models. In that study 200 labels per question were enough, while a few dozen could do harm on rare cases. Source: https://arxiv.org/abs/2612.00949
5. **One-pass decision models have a definite limit.** They fail where a language model would need to write out intermediate steps, and their confidence does not reveal errors inherited from outdated input. Source: https://arxiv.org/abs/2610.24929
6. **A decision that helps in one workflow can hurt in another, and gains do not add up.** Some gains come from the changed workflow and not from the decision model, so test the composition and include a control. Source: https://arxiv.org/abs/2611.39088
7. **Not every description can become code.** Filters and joins that reduce to text, number or key logic compiled well; open-ended judgments did not. Test the compiled version before trusting it. Source: https://arxiv.org/abs/2607.13407
8. **Replace a judge only through a gate, and let the gate say no.** TRACER activates its cheaper classifier only above a chosen agreement level, and refused on a language-inference task. Agreement with the old judge is not correctness, as point 4 shows. Source: https://arxiv.org/abs/2604.14531
9. **Compile from a real run, not from the description alone.** Compiling skills without execution evidence gave brittle plans because of wrong assumptions about the runtime. One replayed trace cut tokens by 74–81% at comparable reward. Source: https://arxiv.org/abs/2611.10022
10. **Valid form is not valid meaning, and strict form can cost reasoning.** One study found reasoning declined under format restrictions, more so with stricter ones. Where a decision needs reasoning, it is worth testing whether to let the model reason before it chooses (my inference). Source: https://arxiv.org/abs/2408.02442
11. **Fixed similarity thresholds make semantic caches unreliable.** They give unexpected error rates; vCache learns a threshold per stored prompt instead. DecideSQL avoids the problem by storing decisions under the exact judge, question and text. Sources: https://arxiv.org/abs/2502.03771, https://arxiv.org/abs/2612.00962
12. **Machinery built around a model's present weakness ages quickly.** For between 37% and 63% of 35 technique papers from one 2026 conference, a newer model with a single prompt did better. Every experiment should include that plain baseline. Source: https://arxiv.org/abs/2609.00468

## Limits of this search

**Could not open (outside this session's network settings):**
- `towardsdatascience.com`: "Attaining LLM Certainty with AI Decision Circuits", the only result with "decision circuits" in its title. It should be read, given the shared term.
- `engineering.fb.com`: a June 2026 Meta post on asset classification. The search summary says it distils a language model's findings into versioned, human-reviewed rules, which bears directly on "cheaper over time". Not confirmed by a page I opened.
- `semiosis.github.io` and `mullikine.github.io`: Mulligan's sites. Any posts after April 2022 would have been missed.
- `openai.com` and Instructor's documentation site. I used repository pages instead.

**Named in the task but not properly covered:**
- *W3C PROV:* seen only through PROV-AGENT; I did not open the standard.
- *C2PA:* I opened only its specifications repository (https://github.com/c2pa-org/specifications), which does not say whether text is covered. That C2PA attaches signed provenance to media files is not confirmed by a page I opened.
- *DMN:* I opened the compatibility kit and an engine, not the OMG standard. That DMN joins decision tables into a graph of dependent decisions, which would make it the older form of this project's composition, is not confirmed by a page I opened. It deserves a direct look.
- *Vendor function calling:* only OpenAI's Python helper page was opened. Other vendors were not checked.
- *Commercial natural-language-to-workflow products* such as n8n were not opened; I read only research on the topic.
- *Cedar and OPA* were seen only through papers that generate policies for them.

**Other limits:**
- Most entries were read at abstract level. For the ten marked P, I read parts and not every appendix. "What it does not do" is firmest for those.
- Years for papers are first submission to arXiv. Repository pages gave no founding dates, so those rows say "not stated".
- I did not follow citations forwards or backwards, search patents, or search in languages other than English. Most queries were run once.
- DSPy, jevc, prompt2jev and other projects built directly around Jev were left to the others, except where a paper or repository came up as related work in its own right.
- A local copy of Sidiora Labs' "The Intent Compiler" is in the research folder (`/home/user/research-corpus/web/intent-compiler.txt`). I read only its opening. It proposes typed, closed-vocabulary middle forms between intent and execution, and says it presents no empirical results. It is not in the table because I did not open it at a link.

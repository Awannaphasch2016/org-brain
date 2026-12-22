# R2 — ss-automation: semantics, syntax and executable language (DSLP + command system)

Repository: `/home/user/awannaphasch2016/ss-automation` (read-only; nothing modified, no repository code run; only `yaml.safe_load` / `json.load` on data files for counting).
All paths below are relative to that root. Line numbers are from `cat -n`.

Headline, before the detail:

- DSLP is a **reading discipline for a model**, not a compiler. Every layer transition is performed by a model following `.claude/skills/dslp-core/instructions.md`. No file in the repo parses a domain pack, scores a pattern, selects a backend, or generates an artifact.
- The L4 `generators/` directories that three documents describe **do not exist** in any of the four packs. The repo's own audit says so.
- The command metadata is a **taxonomy of one reasoner's thinking moves**, addressed to slots of a working-memory tuple. It declares no actor, no authority, no precondition, no state transition, no effect on shared state.
- The "DR CLI" documented in `docs/cli.md` belongs to a **different repository** (the "Daily Report" project); no `dr` code exists here.
- The typed agent **Message was never passed**. It exists as a schema and a pseudo-code block. Real coordination went through a YAML blackboard with `contribute` / `try_claim`.
- The pieces that come closest to what the owner now wants are not in DSLP proper. They are (a) the `Action` type with `preconditions`/`postconditions`, the `Constraint` type with an `access` kind, and the `State` type with `valid_transitions` in `.claude/kernel/schema.yaml`, and (b) `web-motion/verification.yaml`, the only file that declares checks, weights, tolerances and capture methods.

---

## 1. DSLP's five layers, the transformations, and who performs them

Source: `docs/dslp-architecture.md` lines 56–271; mirrored in `.claude/skills/dslp-core/skill.yaml` lines 48–53 and `instructions.md` lines 19–194.

| Layer | Definition (verbatim) | Lines |
|---|---|---|
| L0 | "Natural Language Intent" — "**User input** in plain English describing desired behavior." Properties: "Informal, ambiguous" | 60–70 |
| L1 | "Semantic Specification" — "**Structured representation** of domain-specific meaning extracted from L0." "Domain-shaped (follows domain schema)", "Implementation-neutral", "Explicit and inspectable", "Modifiable by user" | 72–102 |
| L2 | "Pattern Plan" — "**Named reusable solutions** selected from domain pattern library." | 110–131 |
| L3 | "Implementation Plan" — "**Technology-specific mapping** of patterns to frameworks/libraries/languages." | 152–175 |
| L4 | "Artifacts" — "**Concrete outputs** that real systems consume (code, configs, diagrams)." | 198–262 |

Transformations (capability names from `skill.yaml` 17–40):

| Step | Capability | Stated process | Stated input file | Who actually does it |
|---|---|---|---|---|
| L0→L1 | `parse_intent` | "Load domain schema… Extract semantic elements… Map natural language vocabulary to schema terms… Validate against schema rules" (104–108) | `domain_packs/{domain}/schema.yaml` | A model reading the schema. No validator exists; the schemas are not JSON Schema and nothing loads them. |
| L1→L2 | `match_patterns` | "Match L1 semantic spec to pattern triggers… Score pattern applicability… Select best matching pattern(s)… Extract parameters" (133–138) | `patterns.yaml` | A model. See the algorithm note below. |
| L2→L3 | `select_backend` | "Detect project technology stack (read package.json)… Apply selection criteria… Select optimal backend" (177–182) | `backends.yaml` | A model. The selection logic is pseudo-code in two slightly different versions (arch doc 184–196; `instructions.md` 123–142). |
| L3→L4 | `generate_artifacts` | "Execute generator script with L1 spec + L2 pattern + parameters… Render code template… Format/lint code" (264–271) | `domain_packs/{domain}/generators/` | A model writing code freehand. The generator scripts do not exist. |

**The pattern-matching "algorithm"** (`docs/dslp-architecture.md` 140–150):

```
For each pattern in library:
  score = 0
  if pattern.scene_type == spec.scene_type: score += 3
  if pattern.driver.type == spec.driver.type: score += 2
  if pattern.trigger.type == spec.trigger.type: score += 2
  if nl_similarity(pattern.triggers, user_intent) > 0.7: score += 3

Select pattern with highest score (threshold: score >= 5)
```

It is **not implemented anywhere**. `grep -rIl "domain_packs\|dslp"` outside `.claude/` and `docs/` returns only `.github/workflows/linear-idea-to-prd.yml` (which writes the string `dslp: feature_contract` into a template, line 105) and `PIPELINE_COMPLETION_SUMMARY.md`. There is no `nl_similarity` function. The copy in `instructions.md` 77–87 drops the `>= 5` threshold ("Select pattern with highest score"), so the two statements of the algorithm already disagree. The algorithm is also web-motion-specific (`scene_type`, `driver`, `trigger`) although it sits in the "domain-agnostic" core; `api_contract` and `aws_architecture` patterns have none of those keys, so it cannot run on them even in principle.

**Generators.** `backends.yaml` in web-motion names 15 scripts, e.g. line 27 `generator: "generators/react_css_scroll_reveal.py"`. `find .claude/domain_packs` lists no `generators` directory in any pack. The repo's own audit, `.claude/validations/2026-01-19-dslp-implementation-consistency.md` line 586: "**Generator Implementations**: The `generators/` directory is empty - ready for Python scripts but not yet implemented". (Git does not track empty directories, so it is now simply absent.)

**Fallback clause that reveals the real executor.** `instructions.md` 324–326: "Generator missing → Use generic template / Syntax errors → Invoke domain skill for fixing". Since every generator is missing, the fallback is the only path.

---

## 2. The three-layer model in the registry, every registered DSL, and what a "spec" is

Source: `.claude/domain_packs/registry.yaml` (517 lines, version "1.2", last_updated 2026-02-02).

Exact wording (lines 3–12):

```
# DSLP (Domain-Specific Language Protocol) is a META-LAYER above specifications.
# It defines the vocabulary, grammar, and patterns for a domain.
#
# Architecture:
#   Layer 2: DSLP (this registry) - defines WHAT language specs use
#   Layer 1: Specifications - instances of DSLPs (desired state)
#   Layer 0: Commands - operations on specs (read/write/verify)
#
# Every specification implicitly or explicitly uses a DSLP.
# This registry makes the DSLP explicit.
```

and the worked example (31–34): "DSLP: web_motion (defines triggers, easings, drivers, patterns) / Spec: "Hero fades in on scroll with ease-out" (instance of web_motion) / Command: /animate (implements the spec)". The same model is restated in `.claude/commands/metadata.yaml` 28–44: "Layer 1: Specification… Declarative desired state written in a DSLP".

Note the acronym drift: the architecture doc expands DSLP as "DSL-driven Semantic Layer Protocol"; the registry header expands it as "Domain-Specific Language Protocol". These are two different ideas sharing a name: the first is a **pipeline** (L0→L4), the second is a **type system** (language → instance → operation). The second is the later and more general one.

Registered DSLs (all seven say `status: active`, `maturity: production`):

| DSL | Lines | Schema | Patterns / backends | spec_commands | Reality |
|---|---|---|---|---|---|
| `web_motion` | 44–70 | `domain_packs/web-motion/schema.yaml` | yes / yes | create `/animate`, verify `/sameness`, extract `/squeeze` | Fullest pack; only one with `verification.yaml`. No generators. |
| `behavioral_invariant` | 75–110 | `invariants/schema.yaml` ("# To be created" comment is stale; the file exists, 243 lines) | — | create `/invariant`, verify `/validate`, fix `/reconcile` | Has real instances. |
| `feature_contract` | 115–148 | `specs/schema.yaml` (exists, 350 lines) | — | create `/feature`, verify `/check-principles` | Has real instances. Declares a lifecycle: `proposed → approved → implementing → verifying → complete` (127–132). |
| `api_contract` | 153–183 | pack | yes / yes | create `/specify`, verify `/validate`, generate `/architect` | "Graduated to production" by commit `ad2242e` (2026-02-02) with no instance in the repo. |
| `aws_architecture` | 188–217 | pack | yes / yes | create `/architect`, verify `/validate`, generate `/deploy` | Same commit; no instance. |
| `code_complexity` | 222–248 | `schema: null  # Ad-hoc` | — | create `/refacter`, analyze `/restructure` | A language with no grammar, marked production. |
| `brand_style_matching` | 253–323 | pack (`schema.yaml`, `patterns.yaml`, `principles.yaml`, `deduction_rules.yaml`) | yes / no backends | deduce `/recommend-style` | Different shape: rules, not generation. See §3. |

"Production" therefore means "files written", not "used and verified". This is exactly the reference-consistency audit style of the 2026-01-19 validation (10/10 "files present").

The registry also declares `relationships` (471–485): `feature_contract` **embeds** `behavioral_invariant`; `aws_architecture` and `web_motion` are **verified_by** `behavioral_invariant`. This is a small but real composition algebra between languages: one language supplies the verification vocabulary for others.

**What a spec is concretely.** Three unrelated things carry the name:

1. `.claude/specs/{feature}/` — the `feature_contract` instance. Real example, `.claude/specs/linkedin-research-bot/spec.yaml` (143 lines):

```yaml
dslp: feature_contract
version: "2.0"
objective: linkedin-research-bot
description: |
  An intelligent agent that conducts "mini interviews" via LinkedIn messaging
  ...
owner: src/linkedin_research/
created: 2026-01-21
environments:
  - dev   # Development/testing
  - prd   # Production
dependencies:
  - linkedin-bot/chat-responder    # Existing chat response capability
  ...
components:
  research_planner:
    description: "Converts research topic into interview strategy"
    inputs:
      - research_topic (string)
      ...
    outputs:
      - question_flow (ordered list of questions)
flows:
  - name: "Initiate Research Campaign"
    trigger: "Agent command: 'collect research on {topic}'"
    steps:
      1. Parse research topic and goals
      ...
```

   plus `invariants.md` (5 levels, checkbox items with a shell/SQL "Verification" block each), `constraints.md`, `acceptance.md`. Only **two** such specs exist: `linkedin-research-bot` (complete, 4 files) and `flowstack-system` (a `spec.yaml` of 37 lines used as a research-notes header, plus two essays). The second already breaks the schema: it adds `name`, `status: research_complete`, `key_findings`, and has no invariants/constraints/acceptance files. Nothing rejected it, because nothing validates.

2. `.claude/specifications/workflow/*.md` — 18 dated prose design documents with YAML front matter (`title`, `focus: workflow`, `date`, `status: draft`, `tags`), e.g. `2025-12-28-implement-locate-command.md`. `metadata.yaml` 521–526 says `/specify` produces these under the `api_contract` DSL. None of them is an API contract. Their dates (2025-12-24 to 2026-01-17) precede this repo's first commit (2026-01-21) and they mention a different project ("fund-data-etl", "SQS workers", "nightly CI/CD"): inherited from the predecessor repository.

3. `.claude/invariants/` — `schema.yaml` (the `behavioral_invariant` grammar: 5 levels × 4 evidence layers), `TEMPLATE.md`, `README.md`, and **one** instance, `behavior-invariants.md` (256 lines; Layer-4 sameness checks such as "Scroll trigger point matches (±50px)", "Animation duration matches (±50ms)").

So there are 2 + 18 + 1 documents called specs. The first and third are checklists a model reads and ticks; the second is prose. `registry.yaml` 491–504 asks that "Spec files should declare their DSL at the top… Commands that read specs should check the `dslp` field". The two `spec.yaml` files do declare it. No command checks it mechanically.

---

## 3. A domain pack's files, with one real entry each

The README (`.claude/domain_packs/README.md` 40–49) and architecture doc promise **four** components: `schema.yaml`, `patterns.yaml`, `backends.yaml`, `generators/`. What actually exists:

| Pack | schema | patterns | backends | generators | other |
|---|---|---|---|---|---|
| web-motion | 101 lines | 300 | 215 | absent | `verification.yaml` (197) |
| api_contract | 171 | 222 | 192 | absent | — |
| aws_architecture | 237 | 268 | 280 | absent | — |
| brand_style_matching | 262 | 362 | absent | absent | `principles.yaml` (499), `deduction_rules.yaml` (431) |

So the "four files" are, in practice, **schema, patterns, backends, verification** for web-motion only; the other packs have three; none has four as designed.

### schema.yaml — the L1 vocabulary (types and admissible values)

`web-motion/schema.yaml` 43–56:

```yaml
  trigger:
    description: "When animation should start"
    types:
      - on_page_load:
          delay_ms: number
      - on_enter_viewport:
          selector: string
          threshold: number    # 0.0 - 1.0 (% of element visible)
          root_margin: string  # CSS margin format
```

It is a hand-written, non-standard shape (mixed `values:`, `types:`, `structure:`, `options:` keys; ranges live in comments). It reads well to a model; it cannot be handed to a validator. Line 99 states the intended property: "This schema is implementation-neutral - no CSS/JS/framework specifics".

### patterns.yaml — the L2 library (named, parameterised, with natural-language triggers)

`web-motion/patterns.yaml` 10–74, abbreviated:

```yaml
  - id: scroll_reveal
    name: "Scroll Reveal"
    category: element_enter
    triggers:
      natural_language:
        - "fade in on scroll"
        - "slide up when visible"
    semantic_template:
      scene_type: element_enter
      driver: {type: time, duration_ms: 600}
      easing: easeOutQuad
      trigger: {type: on_enter_viewport, threshold: 0.5, root_margin: "0px 0px -100px 0px"}
      target_elements:
        - selector: "{target}"
          tracks:
            y: {from: 40, to: 0, unit: "px"}
            opacity: {from: 0, to: 1}
      constraints: {play_once: true, prefer_css: true}
    parameters:
      - name: threshold
        type: number
        default: 0.5
        range: [0, 1]
        description: "% of element visible before trigger"
    variants:
      - name: scroll_reveal_from_left
        changes: {y: null, x: {from: -40, to: 0}}
```

This is the best-formed structure in the whole system: an identifier, the phrases that evoke it, a template expressed in the L1 vocabulary, typed parameters with defaults and ranges, and variants as deltas. Six patterns (the docs say five) plus `pattern_composition` examples (285–294).

The other packs do **not** follow this shape. `api_contract/patterns.yaml` is a best-practice catalogue keyed by topic (`resource_patterns`, `pagination`, `filtering`, `sorting`, `error_patterns`…), with no `id`, no `triggers`, no `semantic_template`, no `parameters`. `aws_architecture/patterns.yaml` is `{description, components, flow, best_practices}` per pattern. So the "universal" L1→L2 step has one conforming library out of four.

### backends.yaml — the L3 mapping (pattern × technology → strategy + files)

`web-motion/backends.yaml` 43–60:

```yaml
  - id: gsap
    name: "GSAP (GreenSock Animation Platform)"
    type: imperative
    capabilities: [Full timeline control, Advanced easing…, Scroll-linked animations (ScrollTrigger plugin), Complex choreography]
    limitations: [External dependency (~50KB), Requires JavaScript]
    pattern_mappings:
      scroll_reveal:
        strategy: "gsap.fromTo() + ScrollTrigger"
        files:
          - type: react_component
            generator: "generators/gsap_scroll_reveal.py"
```

plus `selection_criteria` (162–189) and `stack_detection` (193–209: `react: "package.json contains 'react'"`). Capabilities **and limitations** per backend, and a sparse pattern×backend matrix (not every backend implements every pattern), are the reusable ideas. In api_contract and aws_architecture the "backends" file becomes a list of output formats and tools (`openapi`, `fastapi`, `terraform`, `checkov`, `infracost`…) and ends with a `pipeline: steps:` block (`parse_spec → validate_spec → generate_openapi → generate_code → generate_tests`) that describes a toolchain nobody wired.

### verification.yaml — the only file that says how to know it worked (web-motion only)

`web-motion/verification.yaml` 12–55, the four checks:

| name | weight | tolerance | capture_method | what is compared |
|---|---|---|---|---|
| `transition_count` | 0.25 | 0.15 ("15% variance allowed") | `animation_aware` | count of elements with non-trivial CSS transitions, grouped by property |
| `hover_effects` | 0.20 | none stated | `standard` | computed style before/after `page.hover()`; delta of transform, box-shadow, background-color |
| `scroll_triggers` | 0.25 | 0.10 ("10% scroll position variance") | `animation_aware` | scroll position when opacity crosses 0.5 and when transform completes |
| `animation_settlement` | 0.30 | none stated | `animation_aware` | all elements opacity ≥ 0.99, no running CSS/WAAPI animations, transforms at final position |

Capture methods (58–78) are explicit observation procedures:

```yaml
  animation_aware:
    use_when: "Page uses IntersectionObserver, scroll-triggered animations"
    protocol:
      - goto(url, waitUntil='domcontentloaded')
      - waitForTimeout(2000)
      - scroll_through_page(step_size=0.7*viewport, wait_per_step=600ms)
      - scrollTo(0, 0)
      - waitForTimeout(500)
      - verify_animations_settled()
      - screenshot(fullPage=true)
```

The file also contains, unprompted by the README:

- an **explicit state machine** (`animation_states`, 81–108): states `initial → animating → final`, each with `typical_properties`, `entered_when`, `exits_to`, and `final` carries `required_for: "Accurate screenshot capture"` — i.e. *a measurement is only valid in a named state*;
- `quality_heuristics` (128–148), e.g. `file_size: formula: "expected_min = page_height * 500 bytes"`, `warning_threshold: 0.5` — a cheap proxy that detects an invalid observation;
- `failure_patterns` (151–170) as `{name, symptom, cause, fix}` — e.g. "Empty gradient areas / IntersectionObserver never triggered - elements at opacity: 0 / Use animation_aware capture method";
- `delta_formula` (173–181): "Δ_L4 = Σ(check_weight × check_delta)", `overall_contribution: 0.40`.

This file was written from a real failure (screenshots taken before animations settled), which is why it is the most concrete. It is also the nearest thing in the repo to "how to verify" + "failure modes" + "source and destination states". But: two of four checks have no tolerance; the weights sum to 1.0 but there is no pass threshold in this file (the 0.03 lives in `kernel/schema.yaml` 1602–1603 and in prose); and line 186–189 is malformed YAML-as-prose (`- "/sameness" - Uses animation_aware capture`).

Part of this is backed by code: `.claude/skills/sameness-testing/comparison.py` (361 lines: `compare_event_registries`, `compare_scroll_timelines`, `compare_animations`, `compare_traces`), `scenarios.py`, `instrumentation.js`. Its docstring (line 261) says "Currently focuses on Layer 4 (Behavior) comparisons. Layers 1-3 should be verified separately". I did not find code that reads `verification.yaml` or computes the weighted four-layer Delta.

### brand_style_matching — a different kind of pack

`deduction_rules.yaml` 15–52 is an ordered **inference pipeline** with named intermediate values:

```yaml
deduction_pipeline:
  - step: 1
    name: "Archetype Resolution"
    input: client_brief.brand
    output: primary_visual_language
    rules: archetype_rules
```

and rules in `when:/then:` form (58–75: `when: {archetype: Sage}` → `then: {base_palette: [navy, blue, gold_accent], …, trust_emphasis: high}`). `schema.yaml` has an explicit `input_schema` (line 16) and `output_schema` (line 126). This pack is the only one that declares **inputs, outputs, and the rule that connects them** — closer to a function signature than the generation packs. `principles.yaml` is the knowledge the rules draw on. `metadata.yaml` 562–567 gives its command `operation: deduce`. No Python in `src/` or `scripts/` references it (`grep archetype` empty), so it too is model-read.

---

## 4. Command metadata

Source: `.claude/commands/metadata.yaml` (1,038 lines, read in full; version "3.3", last_updated 2026-01-29). 67 command `.md` files sit beside it.

### Taxonomy

Header comment 61–67:

```
#   - primitive: Irreducible operation (cannot be decomposed)
#   - composite: Chain of primitives (expands_to defines the chain)
#   - alias: Different name for another command (delegates_to)
#   - spec_command: Creates/reads/verifies specifications (uses a DSLP)
#   - output_mode: Produces artifacts, not Tuple operations
#   - utility: Operational helpers (not reasoning operations)
```

The body uses different section names than the header: "composite" became `processes` (367–372: "This replaces the previous "composites" terminology"), and the field is `steps`, **not** `expands_to` — `expands_to` appears only in that header comment and is never used. Counts by parsing the file:

| Section | Count | Members |
|---|---|---|
| `extraction_primitives` | 4 | extract-structure, extract-style, extract-layout, extract-behavior |
| `primitives` | 18 | Constraints: explore, observe, context, hypothesis, consolidate, trace · Invariant: understand, decompose, specify, feature · Strategy: what-if, design · Check: validate, proof, reflect, invariant, reconcile · all: step |
| `processes` | 6 | analysis, bug-hunt, reproduce, abstract, evolve, onboard |
| `aliases` | 6 | compare, squeeze, summary, explain, research, impact |
| `spec_commands` | 15 | feature, invariant, specify, animate, architect, sameness, compare-behavior, check-principles, recommend-style, refacter, restructure, prune, locate, deploy, beautify-workflow |
| `output_modes` | 5 | journal, report, runbook, diff-explain, problem-statement |
| `utilities` | 12 | wt-spin-off, wt-list, wt-merge, wt-remove, copy-plan, restore-plan, task-manager, list-commands, list-cli, trace-principle, check-principles, new-project |
| `meta_commands` | 2 | run, orchestrate |
| `mode_commands` | 3 | kernel, chat, mode |
| `internal_modes` | 12 | summarize, rewrite_simple, extract_criteria, compare_two, extract_pattern, document, generate_checklist, propose_updates, evaluate_gradient, sync_protocol, check_coherence, frame |
| `step_routing` | 8 intent classes | goal_oriented, exploration, verification, deductive, explanation, comparison, causal, comprehensive |

The types are **not disjoint**: `feature`, `invariant`, `specify` are both primitives and spec_commands; `check-principles` is both spec_command and utility; `squeeze` is both alias and (commented-out) spec_command. `CLAUDE.md` Principle #27 says "~17" primitives and lists a "Domain-specialized" type the file calls `spec_commands`, and binds `/architect` to base `design` while metadata binds it to `dslp: aws_architecture, operation: create`. Three documents, three taxonomies.

### Every field a command can declare (by section)

| Field | Where | Meaning |
|---|---|---|
| `slot` | primitives, extraction, spec_commands | Thinking-Tuple slot written: Constraints / Invariant / Strategy / Check / all |
| `mode` | primitives, extraction, meta | style of thinking: divergent, capture, extract, generative, convergent, causal, clarify, decompose, define, compare, plan, verify_empirical, verify_deductive, metacognitive, scan, fix, orchestrate (the body uses 17 values; the header 93–101 lists 8) |
| `description` | all | prose |
| `local_check` | primitives, extraction, processes, some spec_commands | a one-sentence done-criterion in prose |
| `execution_hints` | 6 primitives + `prune` | `parallelizable`, `benefits_from_multiple_perspectives`, `requires_coherence`, `requires_consensus`, `max_agents`, `min_agents`, `model_preference`, `rationale` |
| `domain` | invariant (`polymorphic`), evolve (`null`), beautify-workflow (`n8n`) | domain binding |
| `domain_detection` | invariant only | `patterns:` regex → `domain.process`, plus `fallback` |
| `investigative_process` | invariant only | `"$detected_domain.process"  # Bound at runtime` |
| `layer`, `domain_polymorphic`, `domain_bindings`, `aliases` | extraction primitives | which sameness layer; per-domain tool names |
| `steps`, `execution_mode`, `invariants`, `parallel_hint`, `tuple_binding`, `focus_areas`, `recursive_property` | processes | ordered primitives; `{ internal: document }` for internal modes |
| `delegates_to`, `mode_override` | aliases | target command and a mode tweak |
| `dslp`, `operation`, `output`, `phases`, `mcp_tools`, `operations` | spec_commands | which DSL; `operation` ∈ {create, verify, deduce, analyze, search, organize} (and `extract` in the commented block) |
| `produces`, `invoked_after` | output_modes | artifact path; when it may run |
| `category`, `source`, `modes` | utilities | grouping only |
| `wraps`, `execution`, `parameters`, `tuple_binding`, `gradient_components`, `termination_conditions` | meta_commands | loop/termination control; typed parameters with defaults |
| `type`, `target_mode`, `accepts_task`, `preserves_state`, `parameters` | mode_commands | session mode switching |

**What no command declares, anywhere in the file:** inputs, outputs (other than a path for some), preconditions, postconditions, required authority or role, the actor, source state, destination state, side effects on anything outside the tuple, failure modes, reversibility, cost. `parameters` with types exists for exactly three entries (`run`, `orchestrate`, `mode`). The only machine-shaped done-criterion is `reconcile`'s `local_check: "Delta reduced toward 0"`, and that too is prose.

Notably, `utilities` — the commands that actually change shared state (`wt-merge`: "Merge worktree branch to dev"; `deploy`) — carry the **least** metadata: `category` + `description`. The taxonomy classes them as "not reasoning operations" and stops describing them. The richest declarations are on the commands with the least external consequence.

### Three full examples

Primitive with hints (209–220):

```yaml
  explore:
    slot: Constraints
    mode: divergent
    description: "Generate multiple options, explore solution space broadly"
    local_check: "At least 3 alternatives identified with pros/cons"
    execution_hints:
      parallelizable: true
      benefits_from_multiple_perspectives: true
      requires_coherence: false
      max_agents: 5
      model_preference: haiku
      rationale: "Exploration benefits from diverse parallel search; cheap agents work well"
```

Domain-polymorphic primitive (335–348):

```yaml
  invariant:
    slot: Check
    mode: scan
    domain: polymorphic  # Binds to detected domain at runtime
    description: "Identify what must hold for goal (domain-polymorphic)"
    local_check: "Invariants enumerated using domain-specific investigative process"
    domain_detection:
      patterns:
        "replicate|clone|copy|same as|match": website.sameness_verification
        "deploy|production|release|promote": deployment.deployment_verification
        "api|endpoint|response|request": api.api_verification
        "animate|motion|transition|effect": animation.animation_verification
      fallback: generic_5_level  # Use generic levels if no domain detected
    investigative_process: "$detected_domain.process"  # Bound at runtime
```

(`animation.animation_verification` is referenced but `kernel/schema.yaml` 1577–1634 defines only `sameness_verification`, `api_verification`, `deployment_verification`: a dangling reference.)

Spec command (528–533) and alias (490–493):

```yaml
  animate:
    dslp: web_motion
    operation: create
    slot: Strategy
    description: "Create/implement animation spec (web_motion DSL)"
    output: "*.tsx, *.css"

  impact:
    delegates_to: trace
    mode_override: forward
    description: "Assess ripple effects (forward trace)"
```

### How `/step` routes; deterministic or judgement?

`metadata.yaml` 734–804 is a table of eight intent classes, each a list of **trigger phrases** and a `default_strategy`, e.g.

```yaml
  causal:
    triggers: ["why did", "root cause", "what caused", "what will happen"]
    default_strategy: [trace]
```

`.claude/commands/step.md` 603–607: "`/step` is the **orchestrator** that routes to other commands based on intent… When `/step` receives a task, it analyzes intent and selects the default strategy", followed by the same table, then composite expansion (622–648), alias resolution (653–661), domain binding (665–683), and the flow (716–735): "Analyze intent → Select strategy (from routing table or explicit) → If composite → expand to primitives → If alias → resolve to base → If domain-specialized → bind domain context → Execute strategy pipeline → … Final Check against Invariant".

It **looks** deterministic (phrase lists, regexes) and **is** a model's judgement. No program reads `step_routing`; `grep` for `metadata.yaml|step_routing` in `*.py|*.sh|*.js|*.ts|*.yml` returns nothing. The phrase lists overlap and are unordered ("create" → goal_oriented would capture "create a comparison"; "check if" vs "does it"), there is no tie-break rule, and `goal_oriented` — the commonest case — routes to `[step]`, i.e. to itself, meaning "use the whole tuple and decide". Only two parts are genuinely lookup-like once a command name is fixed: alias → target, and process → ordered steps. The honest description: the tables are **priors written for a model**, and the deterministic residue is alias resolution and process expansion. The run-state evidence agrees: of 32 saved runs, only 3 have a non-empty `strategy` array (§8).

One real machine check exists nearby: `.claude/helpers/registry-loader.mjs` (415 lines) parses `.claude/agents/registry.yaml` and `validateRegistry()` (308–330) checks required fields and that `tuple_binding.slot`/`effect` are in an allowed list. That is for the *agent* registry, not the command metadata. (`agents/registry.yaml` line 35 uses `effect: execute`, which is not in the schema's `TupleEffect` enum of expand/define/activate/plan/verify — I did not check whether the loader's list tolerates it.)

---

## 5. The DR CLI

Source: `docs/cli.md` (649 lines). First sentence: "The DR CLI is a unified command-line interface for the **Daily Report repository**." The troubleshooting section expects `pwd` to be `/home/anak/dev/dr-daily-report_deploy` (line 594) and the Doppler project is `rag-chatbot-worktree` (584).

**It is not in this repository.** No `dr_cli/` directory, no `pyproject.toml`/`setup.py`/`setup.cfg`, no `justfile`. The 40 Python files matching `click|argparse|typer` are ad-hoc scripts (`meta_to_sheets.py`, `scripts/*.py`, `src/...`) using `argparse`, or contain the substring "click" for UI clicks. `.claude/automation/detect-cli-drift.py` expects `repo_root / "dr_cli" / "commands"` and a `justfile` and would exit 2 here. `.claude/CLAUDE.md` itself says "**Project Type:** Python script automation (no CLI, no database)". The doc, the `/list-cli` command, the drift detector and two checklists were carried over from the predecessor project. I could not read the CLI's implementation because it is not here; everything below is from the document.

**Commands** (headings 62–321): seven groups, `dr <group> <command> [args]`, one global flag `--doppler`.

| Group | Commands |
|---|---|
| `dev` | server, shell, run `<script>`, install |
| `test` | (default = all), all, file `<file>`, line `<type>`, message `<ticker>`, integration `<ticker>` |
| `build` | (default), `--minimal`, `--type lambda` |
| `deploy` | lambda-deploy, webhook |
| `clean` | build, cache, all |
| `check` | syntax, env, format, lint |
| `util` | tree, stats, list-py, report `<ticker>`, report-all, info |

**Verb/object organisation.** It is not verb-object. The first token is a *lifecycle area* (dev, test, build, deploy, clean, check, util), the second is sometimes a verb (`dev run`, `dev install`), sometimes an object (`test file`, `clean cache`, `check env`), sometimes a target (`deploy webhook`), and `build`/`test` are verbs with no object. It is a Click group tree organised for discoverability via `--help`, which is a different goal from compositional meaning.

**The two-layer design** (7–30) is the part worth keeping:

```
JUSTFILE (Descriptive/Intent Layer)  "WHEN and WHY to run commands"
        │ calls
        ↓
CLI (Implementation/Syntax Layer)    "HOW to run commands cleanly"
```

"Justfile: Provides intent-based recipes… like `pre-commit`, `ship-it`"; "DR CLI: Provides the clean syntax… explicit and discoverable." This is the same intent/implementation split as DSLP's L0–L2 vs L3–L4, discovered independently in a mundane setting, and it was actually built.

**"Narrower channel" in context** (602–612):

> ## For AI Agents
> The DR CLI provides a **narrower channel of communication** for AI agents:
> 1. **Predictable interface**: Commands follow consistent patterns
> 2. **Clear semantics**: Command names are explicit and unambiguous
> 3. **Discoverable**: `--help` at every level provides context
> 4. **Composable**: Commands can be chained and scripted
> 5. **Exit codes**: Proper exit codes for success/failure detection

"Narrower" means: fewer things an agent can say than free shell, so fewer ways to be wrong; a closed vocabulary; self-description on demand; and a one-bit machine-readable outcome. It is an argument about **reducing the action space and making the outcome observable**, not about semantics in the logical sense.

**Declared semantics: none.** "Clear semantics" here means "the name is suggestive". The document gives, per command, a sentence and an example. No preconditions, no effects, no required credentials (beyond the global `--doppler`), no distinction between `dr test` (read-only) and `dr deploy lambda-deploy` (changes production). The only formal semantics is the exit code. `&&` composition (`dr check syntax && dr test && dr build`, line 632) is the one place where the exit code functions as a precondition gate — a real, if minimal, instance of "effect becomes evidence becomes permission for the next step".

---

## 6. The Universal Component Signature and the runtime message

### Signature

Short form, `.claude/AGENT-KERNEL.md` 93–109:

```yaml
Component = {
  domain: Domain | null,      # Domain-agnostic or domain-specific
  entities: Entity[],          # What this component works with
  relations: Relation[],       # How entities interact
  properties: {
    domain_agnostic: Property[],   # Work in any domain
    domain_specific: Property[]    # Require domain context
  },
  tuple_binding: {
    slot: TupleSlot,           # Which tuple component affected
    effect: TupleEffect        # How it affects the slot
  }
}
```

Full form, `.claude/kernel/schema.yaml` 1284–1361. Fields: `id` (string, required), `type` (ComponentType, required: command | skill | principle | dslp | spec | guide), `name` (required), `description`, `version`, `domain` ("Domain | null", required), `entities`, `relations`, `properties.{domain_agnostic, domain_specific}`, `tuple_binding` (required), `tags`, `dependencies`.

`TupleBinding` (1255–1265): `slot` ∈ {Constraints, Invariant, Aspects, Strategy, Check} (1231–1238; "Aspects # Was "Principles"") and `effect` ∈ {expand, define, activate, plan, verify} (1243–1250). The effect enum is one-to-one with the slot enum (expand↔Constraints, define↔Invariant, activate↔Aspects, plan↔Strategy, verify↔Check), so `effect` carries no information beyond `slot`. (`metadata.yaml` then uses effects outside the enum: `metacognitive`, `orchestrate_loop`, `orchestrate_parallel`.)

"Every skill, command, principle, DSLP, and spec conforms to this signature" (1287). Adoption is real at the front-matter level: 65 of 67 command `.md` files and 30 of 35 skills contain `tuple_binding`. E.g. `step.md` front matter: `domain: null`, `tuple_binding: {slot: All, effect: orchestrate}`, `entities: [tuple, constraint, …]`, `relations: [instantiates, orchestrates, routes, evaluates]`. The entities and relations there are bare nouns and verbs with no definitions and no consumer — annotation, not interface.

### Message

`schema.yaml` 1367–1398: "A Component with runtime context, used for agent-to-agent communication. Messages are the atomic unit of the Agent Kernel Protocol." `extends: Component`, plus:

| Field | Type | Required | Description |
|---|---|---|---|
| `source_agent` | string | yes | "ID of the agent that produced this message" |
| `timestamp` | datetime | yes | "When the message was produced" |
| `task_context` | string | no | "The task this message relates to" |
| `payload` | any | no | "Domain-specific data" |
| `parent_message` | string | no | "ID of message this responds to (for chaining)" |

There is **no recipient field**, no message kind (assertion / request / commitment / approval), no authority or signature, no validity window. The actual content is `payload: any`.

### Routing rule

`AGENT-KERNEL.md` 147–161: "**Agents speak the same protocol**: Components are typed messages / **Orchestration is formal routing**: Messages route by tuple binding / **Parallel execution is trivial**: `asyncio.gather` over agents", with the block headed "# Pseudo-code for parallel orchestration". Formal statement, `schema.yaml` 1750–1757:

```yaml
    route_message:
      description: "Route a message to the appropriate tuple slot"
      input: Message
      output: ThinkingTuple
      logic: |
        tuple[message.tuple_binding.slot].append(message)
        apply_effect(message.tuple_binding.effect, message)
```

repeated as `route_to_tuple` at 2549–2560. `ThinkingTuple` (1404–1444) has five `Message[]` slots plus `task`, `status` ∈ {pending, in_progress, complete, failed}, `created_at`, `completed_at`.

So "routing" has exactly five destinations, all of them **fields of one shared record**. A message is not sent *to an agent*; it is filed *into a slot of the orchestrator's working memory*. This is a fan-in / blackboard-merge rule for sub-agent results (scatter-gather), not an addressing scheme between peers. Calling the result an "Agent Protocol" overstates it: the protocol has one receiver.

`orchestration_operations` (2522–2560): `spawn_agent` {name, subagent_type, prompt, output_schema}, `spawn_pool` (constraint: "All agents must be in single message for parallelism" — i.e. this is the Claude Code Task tool), `gather_results` {pool, strategy}, `route_to_tuple`. `parallel_patterns` (2565–2602): `parallel_explore` (union, `conflict_resolution: child_wins`), `scatter_gather_verify` (`weighted_merge`, "weights: From domain investigative_process"), `supervisor_worker`, `pipeline_parallel`. Each points to a prose pattern document.

### Was a message ever passed?

I found no evidence that one was, and positive evidence of what happened instead.

- No code constructs a `Message`. `grep` for `tuple_binding|source_agent|ThinkingTuple` outside `.md` hits only YAML registries, the two `.mjs` registry helpers, and two run-state JSON files where "ThinkingTuple" occurs inside task prose.
- 32 run-state files exist at `.claude/.claude/state/runs/*.json` (a nested `.claude/.claude/` path — written from the wrong working directory; the intended `.claude/state/` holds only a README). Their shape is `{id, task, constraints[], invariant[], principles[], strategy[], check[], iteration, status, gradient_history[], created_at, updated_at}` where every slot is a **list of plain strings**. No `source_agent`, no `tuple_binding`, no message objects. Status: 19 converged, 2 success, 11 still "running". `strategy` and `principles` are non-empty in 3 of 32.
- One of those runs records the system noticing its own gap (`run-1769754376372-klh3kg.json`): constraints "Domain slot missing from ThinkingTuple", "Commands like /validate, /sameness lack grammar to compose with domains"; check: "SS-76: Design Domain Composition Grammar (Urgent, blocked by SS-75)", "SS-77: Implement route_command domain-polymorphic routing". So as of 2026-01-30 the domain-polymorphic routing the metadata describes was a filed ticket.
- Real multi-agent coordination was implemented differently: `scripts/blackboard.py` (`class Blackboard` with `contribute`, `read_facts`, `read_facts_since`, `try_claim(agent_id, work_item)`, `is_claimed`, `list_claims`) and `scripts/example_parallel_with_blackboard.py`: "The blackboard only handles coordination (facts + claims)… Claims work via blackboard (mutual exclusion) / Contributes facts via blackboard (shared knowledge)". Facts and claims on shared state, not typed messages between agents.

That last point matters for the synthesis: when the owner built coordination that had to work, the result was **append-only facts + exclusive claims on a shared store**, which is much nearer to "controlled state transitions under authority" than the Message schema is.

---

## 7. The gap: generating an artifact vs. performing an organisational action

### The two kinds of thing

| | DSLP sentence | Organisational sentence |
|---|---|---|
| Example | "When a card enters the viewport, slide it upward 40px…" | "Hugo, review Ivy's pull request and merge it if it passes" |
| Grammatical mood | description of a desired object | directive addressed to an actor |
| Who acts | unspecified (whoever runs the pipeline) | named: Hugo |
| On what | nothing existing; a new file | an existing, shared, identified object (PR #n) that others can change concurrently |
| Under what right | none needed | Hugo must hold review and merge rights; must not be the author |
| Result | an artifact, regenerable | an irreversible change to shared state (main moves) |
| Correctness | closeness to a reference (Δ ≤ 0.03) | the right transition happened, exactly once, by a permitted actor, with a record |
| On failure | regenerate | cannot regenerate; must detect, report, compensate |
| Conditionality | none | "if it passes" — the action's second half is gated on evidence produced by its first half |

DSLP is a language of **noun phrases** (specifications of things). The owner now wants a language of **speech acts and transitions**. The layer idea transfers; the content of every layer changes.

### L0–L4 for "Hugo, review Ivy's pull request and merge it if it passes"

**L0 — utterance.** The sentence, plus who said it and where (this matters now: the speaker's authority to direct Hugo is part of the meaning; DSLP's L0 has no speaker).

**L1 — semantic specification (meaning, backend-neutral).**

```yaml
act: directive                      # not an assertion; creates an obligation if accepted
speaker: <owner>                    # authority to assign Hugo? → check
addressee: agent:hugo
referents:                          # must resolve to exactly one object, or the act is rejected
  pr: {type: pull_request, author: agent:ivy, state: open}   # "Ivy's pull request" — ambiguous if she has two
operations:
  - op: review
    object: $pr
    produces: verdict ∈ {approve, request_changes}
  - op: merge
    object: $pr
    guard: "passes"                 # UNDEFINED in L0 → must be bound, not guessed:
                                    #   verdict == approve AND required_checks == green AND no unresolved threads
preconditions:
  - $pr.state == open
  - addressee != $pr.author         # separation of duties
  - addressee holds {review, merge} on $pr.repo
transitions:
  $pr: open → approved → merged   |   open → changes_requested
effects:
  - target_branch advances by merge commit
obligations_created:
  - hugo owes a result or an explicit decline
termination: merged | changes_requested | declined | blocked(reason)
```

What L1 must do here that DSLP's L1 never had to: **resolve references to existing objects**, **surface undefined terms** ("passes") instead of filling a default the way `"smooth" → 600ms easeOutQuad` does, and **state authority as a precondition**.

**L2 — pattern plan (named reusable procedure).**

```yaml
patterns:
  - id: gated_transition            # do A; if evidence E holds, do B; else stop and report
    parameters:
      gate: [review_verdict==approve, required_checks==green]
      on_fail: report_and_stop
  - id: independent_review          # four-eyes: reviewer ≠ author
```

The pattern library idea survives intact, and it is where institutional knowledge would live ("a merge is always a gated transition", "review is always independent"). The **matching** rule does not survive: a fuzzy score ≥ 5 with NL similarity > 0.7 is acceptable for picking an animation and unacceptable for picking a procedure that moves `main`. Selection here must be exact resolution or a refusal.

**L3 — binding plan (which concrete capability, under which identity).**

```yaml
backend: github
bindings:
  review: {capability: pr.review.submit, identity: hugo, requires: repo:write}
  merge:  {capability: pr.merge,          identity: hugo, method: squash, requires: branch_protection_satisfied}
evidence_sources:
  checks: github.check_runs(head_sha)
  state:  github.pr(n).state
idempotency_key: merge:<repo>#<n>@<head_sha>     # refuse if head moved since review
```

DSLP's backend selection is "detect the stack, prefer what is installed, user can override". The analogue is "detect which system holds the object and which identity holds the right". Backend `capabilities`/`limitations` generalise directly (a backend that cannot enforce reviewer ≠ author is a limitation). "User can override" does not generalise: authority is not a preference.

**L4 — not an artifact: an executed transition plus its receipt.**

```yaml
performed:
  - review submitted: approve, by hugo, on sha abc123, at T1
  - merge: commit def456 on main, at T2
verified:                           # read back from ground truth, not from the call's return value
  - pr.state == merged
  - main contains def456
  - def456 parents include abc123
outcome: merged
```

In DSLP, L4 is where the work ends and verification is a separate, optional convergence loop. Here L4 **is** an effect plus the evidence that it happened, and that evidence is the input to whatever comes next. The receipt is the artifact.

### Which structures transfer

**Generalise as they are**

- The layer separation itself: utterance / meaning / named procedure / binding / result, each inspectable and correctable before the next. `docs/dslp-architecture.md` 98–102 ("Implementation-neutral", "Explicit and inspectable", "Modifiable by user") is exactly the property an action language needs at L1.
- The registry's three-layer model (language → instance → operation on instance) and `spec_commands: {create, verify, extract, fix}` per language (`registry.yaml` 59–62, 100–103). "Each domain language names its own create / verify / fix verbs" is already a verb-object grammar: verb = operation, object = a spec of a given language.
- The language `relationships` (`embeds`, `verified_by`; 471–485).
- Pattern library shape from web-motion: `id`, `triggers.natural_language`, `semantic_template`, typed `parameters` with `default`/`range`, `variants` as deltas.
- Backend records with `capabilities` and `limitations`, and a sparse pattern × backend matrix.
- From `verification.yaml`: named checks, **capture methods** (how to observe), the rule that an observation is only valid in a named state (`final` … `required_for`), `quality_heuristics` that detect an invalid observation, and `failure_patterns` as `{symptom, cause, fix}`.
- From `kernel/schema.yaml`: `Action {name, input_entities, output_entities, preconditions, postconditions}` (138–160); `Constraint` with `type ∈ {precondition, postcondition, invariant, cardinality, temporal, access}`, `expression`, `scope`, `violation_severity`, `verification_method` (187–227); `State {name, invariants, valid_transitions, entry_actions, exit_actions}` (229–262). These three types are, almost field for field, what the owner is asking for — and they are defined but **never instantiated**: no command in `metadata.yaml` has preconditions or postconditions, and `domain_registry` lists `actions: [build, deploy, replicate, validate]` as bare names (1468–1472).
- The five-level × four-evidence-layer verification vocabulary (`invariants/schema.yaml`; "Layer 4 ground truth: Actual state changes").
- The feature_contract lifecycle `proposed → approved → implementing → verifying → complete` — a state machine with an authority-bearing step ("Stakeholder approved") sitting unused in a registry comment.
- `execution_hints` as resource/quorum metadata (`requires_consensus: true, min_agents: 3` on `proof`).
- The CLI's two-layer intent/syntax split and the exit-code-gated `&&`.

**Need a different shape**

- **L4**: artifact → effect + receipt.
- **Patterns**: need preconditions, authority, effects, failure/compensation; today they have none.
- **Pattern selection**: scored fuzzy match → exact resolution or refusal; ambiguity is an error to raise, not a tie to break.
- **Defaults**: DSLP fills gaps from the pattern (`duration_ms: 600`). For actions, an unfilled slot that matters ("passes", which PR) must block.
- **Tolerance**: a weighted Δ ≤ 0.03 suits continuous similarity. State is discrete: merged or not. Weights and tolerances remain useful only for *measurements* feeding a gate, never for the gate's truth value.
- **Convergence loop** ("regenerate, re-measure, adjust L1", arch doc 575–592): assumes free, repeatable, side-effect-free attempts. Actions on shared state need idempotency keys and compensation instead.
- **`tuple_binding` routing**: addresses a slot in one reasoner's memory. An organisation needs addressee, speaker, object, and authority. Keep the idea "every component declares what it changes"; change *what* can be changed from five memory slots to typed shared state.
- **`Message`**: needs recipient, act type, authority, and a typed payload.
- **`domain_detection` by regex** (`"deploy|production|release|promote"`): fine as a hint to load a checklist; not acceptable as the mechanism that decides which verification governs a production action.
- **`local_check`**: prose → a predicate with a named evidence source.

**Do not transfer**

- The Delta formula and its weights (0.1/0.3/0.2/0.4), which are about visual similarity.
- Generators as code templates.
- `nl_similarity > 0.7`.
- "User can override any stage" (`instructions.md` 356).
- Stack detection via `package.json`.
- The claim "DSLP Core Requires ZERO Modifications" for new domains (arch doc 766): already false within the repo (the matcher is web-motion-shaped; three of four packs do not follow the pattern shape), and certainly false across the artifact/action boundary.

**Absent entirely, and needed**: actor identity; role and authority; delegation; shared mutable state with concurrency (the PR head can move between review and merge); time and deadlines; obligation and commitment; audit record; reversibility class of an action. The single seed is `Constraint.type: access` ("Permission/capability constraints") — one enum value, never used.

A category distinction worth keeping explicit in the synthesis: `metadata.yaml`'s primitives are **epistemic** operations (they change what a reasoner knows, wants, plans, has checked). The owner's new sentence is a **deontic/institutional** operation (it changes what is true in a shared world and who owes what). The Thinking Tuple is a good model of the first and silent on the second. They should compose (an agent thinks with the first in order to perform the second), but one should not be stretched to cover the other. The existing taxonomy quietly concedes this by filing the state-changing commands under "utility … (not reasoning operations)".

---

## 8. Machine-checked vs. read by a model; evidence of real use

### Machine-checked (code exists in this repo)

| What | Where | Caveat |
|---|---|---|
| Layer-4 behaviour comparison of two captured traces | `.claude/skills/sameness-testing/comparison.py`, `scenarios.py`, `instrumentation.js` | Layer 4 only; does not read `verification.yaml`; I did not confirm it computes the documented weighted Delta |
| Agent registry field/enum validation | `.claude/helpers/registry-loader.mjs` `validateRegistry()` | agents registry only |
| CLI ↔ Justfile drift | `.claude/automation/detect-cli-drift.py` | targets `dr_cli/` and `justfile`, neither present here |
| Blackboard facts + exclusive claims | `scripts/blackboard.py` | not connected to the Message schema |
| Exit codes of ordinary scripts and tests | — | — |

### Read and followed by a model (no executor)

All four DSLP transformations; schema "validation"; pattern scoring; backend selection; artifact generation; `/step` intent routing; alias resolution and process expansion; domain detection; `local_check` evaluation; gradient evaluation and termination of `/run`; message routing to tuple slots; spec conformance to `specs/schema.yaml`; the `dslp:` header check; the registry's `status`/`maturity`.

### Evidence of real use

- **Git**: 100 commits, 2026-01-21 → 2026-02-12, not shallow. Commits touching DSLP/command/kernel files: 8 (2026-01-22 → 2026-02-02), e.g. `058926d feat(dslp): Add brand_style_matching DSLP…`, `2e76d84 feat(agent-kernel): Add domain-polymorphic extraction primitives (L1-L4)`, `ad2242e feat(dslp): Graduate api_contract and aws_architecture to production`, `0e8e11a … Replace Principles slot with Aspects slot`. All are additions of description; none adds an executor. The last 10 days of history are product fixes (`fix(api): …`, `fix(cors): …`) with no kernel changes — the product moved on without the kernel.
- **Provenance**: the DSLP core, web-motion pack, architecture doc and the consistency validation are dated 2026-01-19, two days before this repo's first commit; the workflow specifications are dated 2025-12-24 onward; `docs/cli.md` documents another repo. The DSLP was **imported**, then extended here by three packs.
- **Generated artifacts**: none attributable to the pipeline. No file contains `dslp: web_motion`. Pattern names (`scroll_reveal`, `sage_trust`, …) occur only in packs, docs, skills and command files, never in `src/`, `landing-page/` or `scripts/`. The headline numbers (Delta 0.02, "40% time savings", "150 min vs 250 min", "3x ROI"; arch doc 9–12, 493–500, 880–895) come from a GigRadar.io replication case study described in prose; no run log, Delta log, or output from it is in this repo. `dslp_report.txt` opens by saying it "emphasizes conceptual completeness over strict implementation accuracy". Treat the numbers as an anecdote from one session, not a measurement.
- **Specs**: 2 feature specs (one complete), 1 invariants instance, 18 inherited prose specifications.
- **Runs**: 32 RuntimeState JSON files over about 2.2 days (epoch 1769670109 → 1769861250, i.e. 2026-01-29 → 01-31). This is real use of `/run` with the tuple and gradient. It is also a very short window, written to a mis-nested path, with 11 never closed, and with the Strategy slot — the slot the whole command taxonomy exists to populate — empty in 29 of 32.
- **Adoption of the signature**: `tuple_binding` front matter in 65/67 commands and 30/35 skills — a sync pass (`/evolve protocol`), with no consumer.
- **The repo's own audit** checks that files exist and cross-reference each other (✅ 10/10) and records the empty generators as a "recommendation". This is the "treating conceptual elegance as empirical proof" risk in concrete form: consistency of description was audited; behaviour was not.

---

## 9. Independent interpretation

### What the architect was reaching for

A way to make a model's work **inspectable at the level of meaning before it becomes irreversible output**. Three moves recur across every file read:

1. *Interpose a named, structured middle* between the request and the output (L1 between L0 and L4; the Tuple between prompt and answer; Justfile intent above CLI syntax; spec between idea and code).
2. *Make the middle typed by a domain vocabulary* so that the same pipeline shape can be reused while the content varies (domain packs; domain-polymorphic commands; investigative processes per domain).
3. *Close the loop with graded evidence* (four evidence layers; five verification levels; Delta; gradient-based termination).

Read together, the architect was building a **controlled natural language for delegating to a model**, with the control located in documents the model reads. The move to "an executable semantic language for an organisation" is the same instinct applied one level up: from one model's output to many agents' actions.

The origin story supports this (arch doc 835): "User observed "everything maps to CSS controlled movement" and proposed pattern-based approach." The founding observation is that a large messy surface collapses onto a small vocabulary of parameterised patterns. That observation is the asset; the five layers are its packaging.

### Strongest idea

**The registry's three-layer model: a language defines what can be said, a specification is one thing said in it, and commands are a small fixed set of operations (create / verify / extract / fix) over specifications — with one language (`behavioral_invariant`) serving as the verification vocabulary for the others (`verified_by`).**

It is stronger than the L0→L4 pipeline because it is not about generation at all, so it survives the move from artifacts to actions unchanged: an organisational command is "operation × typed object", and the object's language says what states it can be in and how to verify them. It already yields a verb-object grammar, a place to hang per-language verification, and a composition relation between languages.

Close second, and the most concrete: `web-motion/verification.yaml` — observation procedures, validity-of-observation conditions tied to a named state, cheap invalidity heuristics, and failure patterns as symptom/cause/fix. This is the only place where the system encodes *how it was once fooled and how not to be fooled again*, and it is the piece most worth generalising into the "how to verify" slot of every action.

Worth adding: the unused `Action`/`Constraint`/`State` types in `kernel/schema.yaml` already state preconditions, postconditions, access constraints and valid transitions. The foundation the owner is looking for is partly written and was bypassed, because the command metadata was built on `tuple_binding` (what a command does to the thinker) rather than on `Action` (what a command does to the world).

### Weakest idea

**"Messages route by tuple binding" presented as an agent protocol**, and more broadly the belief that giving every component the same record shape makes them interoperable.

- The routing has five destinations that are fields of one record; `effect` is redundant with `slot`; the payload is `any`; there is no recipient. It describes merging sub-agent outputs into a parent's notes, which is useful, but it is not communication between agents and carries no authority.
- The uniform signature (`entities`, `relations`, `properties`) was stamped onto ~95 files as bare words with no consumer. Uniform shape without a reader that depends on it is decoration, and it creates a maintenance burden (`/evolve protocol`) whose only output is more uniformity.
- When coordination had to work, a blackboard with facts and claims was written instead.

Second weakest: the claim that the DSLP core is domain-agnostic and needs "ZERO modifications". The only stated algorithm is web-motion-specific, and each new pack quietly changed the meaning of "patterns" and "backends". The generality is in the names of the files, not in their structure.

### Three cautions for the synthesis

1. **A specification that nothing executes or validates drifts within days.** Evidence inside this repo: two statements of the matching algorithm that disagree; header taxonomy vs body taxonomy; `expands_to` vs `steps`; a `TupleEffect` enum violated by its own registries; a dangling `animation.animation_verification`; "To be created" comments on files that exist; seven "production" DSLs of which two have instances. For an action language the rule should be the reverse of what happened here: a field does not exist until something reads it and can refuse on it.
2. **Excessive dependence on model judgement is hidden by deterministic-looking tables.** Trigger-phrase lists and scored matchers read like code. They are prompts. That is acceptable for epistemic moves (which thinking mode to use) and unacceptable for deontic ones (who may merge). The boundary between "a model may decide" and "a program must decide" should be drawn explicitly, per field.
3. **Do not unify the epistemic and the institutional vocabularies.** The Thinking Tuple and its primitives are a good account of one agent's reasoning. Authority, shared state and transitions are a different subject. They meet at exactly one joint — a reasoning episode ends in a proposed action with stated preconditions, and the action's receipt returns as a Constraint (evidence) for the next episode — and that joint is where the design effort should go.

---

## What I did not read

- **Not read at all**: `docs/patterns/web-motion-patterns.md`; `docs/guides/*` (thinking-tuple-protocol, brand-style-matching, etc.); `.claude/kernel/` files other than `schema.yaml` (`principles.yaml`, `aspects.yaml`, `frames.yaml`, `executors.yaml`, `glossary.yaml`); `.claude/templates/registry.yaml`; `.claude/patterns/*.md`; `.claude/agents/registry.yaml` beyond a few lines; `docs/adr/*`; `.claude/commands/run.md`; the 60+ other command `.md` bodies; `.claude/specs/README.md`; `.claude/invariants/README.md` and `TEMPLATE.md`; the two flowstack essays; `constraints.md` and `acceptance.md` of the LinkedIn spec.
- **Partly read**: `.claude/kernel/schema.yaml` — outline of all 3,008 lines, and in full only lines 138–262, 1231–1480, 1568–1712, 1742–1786, 2515–2606 (not the Event/Process/Context/Function/Identity/Modality/Frame/Aspect/Template types, gradient protocol, or agent runtime). `.claude/AGENT-KERNEL.md` — outline plus lines 85–167. `docs/cli.md` — headings plus lines 1–140 and 470–649 (not each command's body in 140–470). `step.md` — front matter and 598–748. `animate.md` — grep only. `domain-web-animation/skill.yaml` — lines 1–60 of 202. `api_contract/patterns.yaml` — lines 1–120 of 222. `aws_architecture/patterns.yaml` — lines 1–90 of 268. `brand_style_matching` — section outlines and the first 45–75 lines of each of four files. `dslp_report.txt` — first 40 lines. The 2026-01-19 validation — first 90 lines plus grep for "generator". The 18 workflow specifications — one header only. Run-state JSON — one file read, all 32 summarised by key and status.
- **Could not read**: the DR CLI implementation (`dr_cli/`, `justfile`) — not present in this repository.
- **Not verified**: whether `comparison.py` implements the documented Delta weights; whether `registry-loader.mjs` accepts `effect: execute`; whether the GigRadar case study's figures have any record in another repository; whether the agent-kernel MCP server mentioned in a run file implements any of the routing (it is outside this repo).
- Nothing was executed from the repository; no network access was used.

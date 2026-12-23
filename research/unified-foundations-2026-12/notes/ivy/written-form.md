<!-- vocab-lint: ignore-file (research notes) -->

# The smallest written form: a proposal (Ivy, 23 Dec 2026, 22:45 ICT)

Zoe's question (bus item 2385): what is the smallest written form in which a content, its direction, a question and a procedure's declared shape can each be stated and checked for well-formedness? And what would I keep out of it?

A proposal to be attacked. Nothing in it is built.

## The idea in one sentence

A project declares a **signature** once: kinds, the state it records, and the symbols over them. Every content, question, procedure shape, case and transition is then a small typed record whose formulas are written over that signature. Well-formedness is type and scope checking plus a short list of required fields per record. Code can run all of it, and none of it needs a model.

## The five parts

**1. Signature.** Declared once, versioned.
- **Kinds (sorts):** each with its rule of sameness. Example: `Grader: same iff same fingerprint`.
- **State variables**, each of a kind. Example: `obligation_state : {open, discharged, waived, expired}`.
- **Function and predicate symbols** over kinds. Example: `allowed(Party, Act, Scope) : Bool`.
- Finite kinds are written as their members. Unbounded kinds (text, numbers) are allowed, but obligations over them may not be decidable (see 3).

**2. Content.** Three required fields, one optional, one conditional.
- `form`: the written form, as text, kept verbatim. Always present, and never parsed by the checker.
- `meaning` (optional): a formula over the signature.
  - A state formula, or an action formula with primed variables.
  - Or a property `[]P` (always) or `<>P` (eventually) at top level only.
- `direction`:
  - **down** (answers to the world): true if and only if `meaning` holds.
  - **up** (the world answers to it): satisfied if and only if `meaning` comes to hold by `due`.
- `due` and `discharger` (a kind): required if and only if the direction is up.
- `scope`: a formula over configuration and population. It names the base rate it was measured in, if it rests on one.

**3. Question.** A finite list of answers, each a formula. The question carries two proof obligations: the answers are mutually exclusive, and together they are exhaustive.
- When every answer is over finite kinds, the obligations are decided by a solver (SMT, Hugo's area).
- Otherwise they are recorded as open obligations, never silently assumed.
- The **result type** of anything that answers a question is its answers plus `unknown`. Dijkstra's `if fi` with no true guard aborts; our version answers `unknown` and never picks a default.

**4. Procedure shape.**
- `reads`: the state variables it may read.
- `inputs`.
- `answers`: a question.
- `intended`: a content with direction down, usually "the true answer to Q is the result".
- `scope`.
- `runner`: a kind of party.
- `support`: one of proof, deterministic check, empirical, calibrated judgment, authorisation.
- Conditional fields by `support`:
  - `support = proof` or `deterministic check`: `runner` must be a program, and the result must be declared a function of `reads` and `inputs`.
  - `support = calibrated judgment`: a `calibration` field must name a pinned case set and its population.

**5. Case and transition.**
- **Case:** a state (values of the reads, or a pointer to a record), a question, and its verdicts.
  - Each verdict has: answer, rater, the authority it was given under, time, what the rater had seen, and what it supersedes.
- **Transition:** an action formula, a guard (a formula that must mention `allowed(...)` when the transition is an act of a party), and the party kind.

## What well-formedness checks, all by code

1. Every formula type-checks against the signature version it names.
2. Free variables are declared state variables or the record's own parameters.
3. The direction-specific fields are present (`due` and `discharger` for direction up).
4. A question's exclusivity and exhaustiveness are either discharged by the solver or listed as open.
5. A procedure's `intended` mentions only what it `reads`, and its `support` has the fields that kind of support requires.
6. A case's question is the question of the procedure it is used against.
7. A verdict's rater had the authority the verdict claims (a lookup).

## What it does not check, and must say so

- **Whether `form` and `meaning` say the same thing.** That is construct validity. It is settled by the say-back and a person's recorded word, never by this checker.
- **Whether a procedure really observes what it reads.** That is a check in its own right: change the state, and the reading should change.
- **Whether anything is true.**

## Where the syntax comes from, so that we invent none of it

- **Formulas:** the expression and action subset of TLA+ (primed variables, `[]` and `<>` at top level). This is Lamport's, and it has a checker (TLC) and a prover.
- **Finite-kind obligations:** SMT-LIB, through Z3.
- **Records:** JSON, with a schema, so that the existing `ob` commands can write and read them.

## What I would NOT put in it, and why

- **Nested temporal, epistemic or deontic operators** ("it is known that", "it ought to be that"). Direction and the verdict records carry those, and nesting them buys proof burdens with no decision that needs them yet.
- **Probabilities inside formulas.** Error rates and base rates belong to procedures and their calibration records, not to contents. A content is true or false; a check is reliable to some degree.
- **Higher-order quantification, dependent types and subtyping.** Kinds with refinements are enough to state everything above. Each of these must earn its place with a derivation the plain form cannot make.
- **A meaning computed from the written form.** The form is kept and shown, never parsed into the meaning. The step from words to formula is a procedure with support "calibrated judgment" plus a say-back, and it is recorded as such.
- **A separate ontology** of entity, property, relation and event. Kinds, symbols and state variables already supply them.
- **Defaults.** A missing value is `unknown`, as in the glossary's Unknown entry.
- **Force.** Settled at 22:15: a declaration is a guarded transition.

## Smallest test of it

Write four things in this form and run the checks:
1. the gate's obligation, as a content with direction up;
2. "the decision at the gate", as a question over {approve, reject, revise};
3. the srs-verifier, as a procedure shape;
4. one calibration item, as a case with its verdict.

It fails if any of them needs a field or an operator it does not have. It also fails if two of us write the same thing and the checker accepts both versions where they differ in what they claim.

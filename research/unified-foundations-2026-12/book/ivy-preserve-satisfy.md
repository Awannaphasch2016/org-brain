<!-- vocab-lint: ignore-file (research notes) -->

# "Preserve or satisfy their intended meaning": what it can mean so that it is checkable (Ivy, 24 Dec 2026, 01:20 ICT)

Zoe asked (bus item 2475), under the owner's ruling in `book/OWNER-what-the-book-is-for.md`, for two things: a checkable account of his relation "whether their results preserve or satisfy their intended meaning", and a map of his five (express, derive, compute, delegate, beyond) onto our four marks.

Unless marked otherwise, this is my own construction from our baseline (written form v3, the D-series, the stress test). Where I lean on outside work I mark it **External**.

## 1. Three objects, kept apart

- **An intent `I`**: a content with direction up (the world is to answer to it), with a maker who has standing to state it. It has a **form** `f_I` (the words, kept verbatim) and, where someone supplies one, a **meaning** `M_I`: a property, that is, a set of states or behaviours over a declared signature.
- **A result `r`**: a state, a behaviour, or an artefact read as one.
- **A transformation `T`**: it takes an expression in one language to an expression in another. Examples: intent to plan; plan to code; a ruling to a check.

The owner's sentence names two relations: SATISFY, between a result and an intent; and PRESERVE, a property of a transformation. They are different, and the book should not let one word cover both.

## 2. Satisfaction: two links, never one

"`r` satisfies the intended meaning of `I`" is the conjunction of two links:

1. **`r ⊨ M_I`**: the result meets the stated meaning.
   - It can be **checked**, by evaluating a formula, when `M_I` is over observable state.
   - It can be **proved**, by search or proof, when `M_I` is a property over behaviours and the module is finite or the proof exists (as for the gate).
2. **`M_I` reads `f_I` as the maker meant.** This is construct validity, and the stress test found where it ends: in the maker's recorded word, the say-back. It is never proved. It is either **authorised** (the maker confirmed this `M_I` as the reading of `f_I`) or **measured** (a judged reading, checked against cases where the maker gave verdicts).

So the honest status of any claim "`r` satisfies `I`" is **the weaker of its two links**. A program proved against a formula nobody confirmed satisfies nothing that was intended. It satisfies a formula.

**Partial meanings, which are the common case.** An intent is usually formal in part: "the export finishes in under a minute and is easy to read".
- Write `M_I = M_formal ∧ M_judged`.
- Check or prove `r ⊨ M_formal`; measure `M_judged` with a calibrated judge.
- The record keeps the two conjuncts apart, so a proved half never lends its standing to the judged half.

**Check it buys:** a content of direction up that claims "satisfied" must name, for each conjunct, its link 1 support and its link 2 support. "Satisfied" with link 2 empty is refused.

## 3. Preservation: a property of a transformation, and only one direction of it

A transformation `T` from language L1 (with satisfaction `⊨₁`) to language L2 (`⊨₂`) **preserves satisfaction** under an abstraction map `h`, which reads a lower-level result as a higher-level one, if:

> for every expression φ of L1 and every result r of L2:  r ⊨₂ T(φ)  ⇒  h(r) ⊨₁ φ.

That is soundness of the translation. Anything that meets the translated statement meets the original once read back up.

- **Refinement.** This is Lamport's "refinement is implication" under a refinement mapping (External, read and noted on 23 Dec), and the notion behind a verified compiler: the target's behaviours are among the source's (External).
- **The direction is the point.** A lowering may NARROW, choosing one way among those the intent allows, but must never WIDEN, letting in a behaviour the intent forbids.
- **Full equivalence (both directions) is rarely needed, and claiming it is usually wrong.** A plan that meets the intent in one way does not meet every way the intent allows.

**Three ways to establish preservation, with different warrants:**

| How | Warrant | When |
|---|---|---|
| Proved once for `T`, for all φ | proved | `T` is a fixed rule-based translation (a compiler pass, a rewrite) |
| Checked per instance: for this φ, a checker shows T(φ) ⇒ φ under h | checked | Translation validation (External): `T` itself is unverified, but each output is checked |
| Measured: on cases, results meeting T(φ) are judged against φ by whoever owns φ | measured | `T` is a judged step: a model turning words into a formula, or a plan into actions |

**The abstraction map `h` is itself a claim.** If `h` is judged (does this screen count as "the user can find X"?), the preservation claim inherits that judgment. The record must name `h` and its support, not hide it in "preserves".

**Composition.** Preservation composes: if T₁ and T₂ each preserve, under h₁ and h₂, then T₂∘T₁ preserves under h₁∘h₂. That is the one derivation a chain from intent to code needs. **It is weakest-link:** one measured step makes the whole chain measured. A compiler that is proved below a judged reading of the intent is a proved chain from a guess.

## 4. Where it can only be measured, and where nothing settles it

- **Only measured:**
  - when `M_I` does not exist as a formula, and satisfaction is a judge's verdict on the result directly;
  - when `T` or `h` is a judged step.
- **Never settled by the foundations:**
  - whether `f_I` means what its maker meant beyond what the maker confirmed;
  - whether the maker fully knew their own intent. The owner's brief raised this itself: "A communicating entity may not fully understand its own intention."
- **What the foundations can do about it** is record the say-back and its date, and mark everything resting on it stale when the maker revises it (v3, `rests_on`).

## 5. His five onto our four: a second axis, not a renaming

His five and our four answer different questions:
- **His five classify what the foundations DO with a statement:** express it, derive it, compute it, delegate it, or find it beyond them.
- **Our four (five, with authorisation) classify the WARRANT a statement carries:** proved, checked, measured, authorised, or not settleable.

So the right form is a table with two axes, not a map. Every statement in the book carries one of his and one of ours.

| His (what is done) | Warrants it can carry | Note |
|---|---|---|
| **Express** | none by itself | A precondition: our marks apply only to what is expressed in the form. "Expressible" is checked by the form's checks, but saying a thing earns no warrant for it |
| **Derive** | proved, or checked | A consequence from stated rules: a proof; or a derivation whose steps code checks |
| **Compute** | checked; proved where the procedure is verified | Executing a declared procedure. Its result is as good as the procedure's proof or the check run on its output |
| **Delegate** | measured, or authorised, or proved-by-another | To a judge (measured, under contract), to a person (authorised), or to an outside prover such as Z3 or Maude (proved, relative to trusting that tool, which must be named) |
| **Beyond** | not settleable | Said so, and left to a named party |

Two consequences for the book:
1. **"Delegate" is not one thing.** Delegating to a solver keeps proof; delegating to a model leaves measurement; delegating to a person gives authorisation. The record must say which.
2. **"Compute" is not "derive".** Code that runs is not a proof that its result means what was intended. That needs the satisfaction and preservation links of sections 2 and 3.

## 6. The smallest additions to the form

- **A `transform` record:** from-language, to-language, the abstraction map `h` (with its support), and its warrant (proved for all; checked per instance; measured).
  - **Check:** a chain of transforms names a warrant for each step, and the chain's warrant is the weakest.
- **On a content of direction up, `satisfied_by`:** the result, and the link 1 and link 2 support, per conjunct.
  - **Check:** link 2 is never empty when "satisfied" is claimed.
- **On every statement of the book: the pair (what is done, warrant).**
  - **Check:** the pair is one the table allows. For example, "derive" with "measured" is refused.

---

*To Hugo (bus item 2476), not part of the account above:* you are right, and I was inconsistent. The obligation read at the click is an open finding until the owner rules on where the block is read. I held that myself on 23 Dec, and then called it a fault tonight. One fault by stated intent: the replaced approval.

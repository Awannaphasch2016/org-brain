# The Intent Compiler

**This is an article, not code.** Every capability below is **proposed only**. The article points to no implementation and no result. It labels itself "Proposed architecture" (line 32) and says: "We do not present empirical results in this paper; we present a design, a formalization, and an evaluation protocol" (line 68).

Line numbers refer to `/home/user/research-corpus/web/intent-compiler.txt`. Marks used: **Source** = the article says this; **Conclusion** = mine; **Hypothesis** = untested.

## State

- **Commit date:** not applicable. The page carries no publication date that I could find.
- **Authors:** "Andres G. and the Sidiora Labs Research Team" (line 25); listed as Paper 01 of the "Paxeer X" collection (lines 30-31).
- **Licence:** none stated on the page.
- **Size:** about 3,200 words. It ends after the evaluation metrics (line 220). The body cites sources [1] to [15], but the saved page has no reference list, so the citations cannot be followed. It also has no conclusion or limitations section. I cannot tell whether the original does.
- **Tests, dependencies:** none; there is no software.
- **Implementation elsewhere:** none found. The only GitHub link is the organisation's general page (line 235). On 2026-12-22 that page showed 13 repositories of a stated 19; none was described as an intent compiler or typed representation. The closest description mentions "intent routing". I did not open the repositories, and could not see six.
- **Usable today:** no. It can be read for ideas.

## What it is for

It argues that an AI agent should not go straight from a sentence to a tool call. The sentence should first become a typed plan, built only from a fixed list of allowed operations, that code can check before anything runs. The claimed gain is not that errors disappear but that they can be found and placed (line 40).

## How it works

All of this is proposed only. The article defines four stages (lines 94-96).

### Stage 1. Parse: sentence to typed plan (lines 100-108)

A language model receives the sentence, the conversation history and the system state. It identifies the intent, splits it into operations, and gives each value a type. The article calls this "the most error-prone stage" (line 104).

**This is the owner's first question, and the article does not answer it in detail.** It states what goes in and out. It gives no prompt, no grammar, no algorithm, no way of asking about an ambiguous request, and no retry after a failed check.

### The intermediate representation (lines 98, 118, 160, 202)

A graph without cycles. Each node has a type from a finite set; each edge is a data or control dependency (line 98). The article's only example starts from:

> "The customer in order 4582 wants a refund for the damaged item, and please let them know it's being processed."

and gives this plan (line 202; I restored the line breaks, the words are the article's):

```
Intent: composite
Children:
1. Operation: lookup_order
   Parameter: order_id : OrderId = "4582"
   Result binding: @order
2. Operation: issue_refund
   Parameter: order_ref : OrderRef = @order
   Parameter: reason : RefundReason = "damaged_item"
   Depends on: 1
3. Operation: send_notification
   Parameter: recipient : EmailAddress = @order.customer_email
   Parameter: template : NotificationTemplate = "refund_processing"
   Parameter: context : OrderRef = @order
   Depends on: 1 (can run in parallel with 2)
```

What is in it:

- **Operations** from a closed list. Each has a fixed number of typed parameters, plus formal conditions that must hold before and after it (line 118).
- **Typed values**, at three depths: plain (string, number); domain (`order_id`, `email_address`); and kind of operation (read, write, safe to repeat). The model must reach at least the second (lines 160-162).
- **References** to earlier results, such as `@order`.
- **Dependencies**, stated openly.
- **Two names per node:** a hash of its content for machines, a readable label for people (line 154).

What is not in it: the original sentence (line 204), any goal or success condition for the whole request, any uncertainty, any conditional branch, and any point where a person approves. In the example, pre- and post-conditions are promised by the definition but none is shown.

### Stage 2. Validate, before anything runs (lines 110-120)

| Checked | Kind |
|---|---|
| every node has a declared type | structure |
| connected nodes have compatible types | structure |
| no circular dependencies | structure |
| all required values are present | structure |
| every operation is on the closed list | meaning, in the article's term |
| every thing referred to can be found in the current context | meaning |
| limits, such as plan depth, are respected | meaning |

The output is valid or invalid, with diagnostics. **Not checked: whether the plan says what the person meant.** The article is open about this: the representation "does not prevent the model from misunderstanding the user's intent" (line 68). Pre- and post-conditions are part of an operation's definition, but the list of checks never says they are evaluated.

### Stage 3. Compile: checked plan to ordered calls (lines 122-130)

References are replaced by concrete values, an order is worked out, redundant steps are merged, and the plan is saved so it can be replayed. The result is "a sequence of concrete API calls with fully resolved arguments" (line 124). No example is given.

**Conclusion:** this conflicts with the example. `@order.customer_email` is known only after step 1 has run, so arguments cannot all be resolved before execution. The article does not address it.

### Stage 4. Execute and record (lines 132-136)

The plan runs. The record holds what ran, what came back and how long it took, and is meant to lead back from result to plan to sentence.

### Growing the list of operations (lines 144-148)

The list is closed when a plan is checked, but new operations can be registered in a controlled way, each with a full specification.

## Primitives it introduces

All proposed only.

- **Intent compilation pipeline:** the four stages. Line 96
- **Typed intent representation:** the graph. Line 98
- **Closed operation vocabulary:** the fixed list with typed parameters and conditions. Line 118
- **Content-addressed serialization:** a plan's name is the hash of its content. Line 128
- **Vocabulary extension:** the way to add an operation. Line 148
- **Three depths of type.** Line 160
- **Five measures of a compiler.** Lines 212-220

## Capabilities

| Capability | implemented / tested / demonstrated / proposed only | Where |
|---|---|---|
| Sentence to typed plan | proposed only; one worked example written by hand or by unstated means | lines 100-108, 198-202 |
| Checks before execution | proposed only | lines 110-120 |
| Refusing an invented operation | proposed only; described, not shown running | line 206 |
| Plan to ordered calls | proposed only | lines 122-126 |
| Same plan, same hash, for reuse and replay | proposed only | lines 128-130 |
| Execution with a full record | proposed only | lines 132-136 |
| Asking the person when confidence is low | proposed only | line 186 |
| Controlled growth of the operation list | proposed only | lines 146-148 |
| Measuring the compiler | proposed only; no data | lines 208-220 |

## Its most valuable ideas

1. **A checkable plan between the sentence and the action** (lines 50-52). Something can be read, compared and refused before any effect.
2. **A closed list turns inventing into choosing** (line 176). This is what makes a decision model such as Jev applicable at all.
3. **Low confidence over a fixed list means ask the person** (line 186). The article's most direct link to Jev.
4. **Knowing where a failure began** (lines 106-108): the plan was wrong, or the plan was right and its realization was wrong.
5. **Domain types, not just strings** (lines 158-162). An order number in place of a customer number is caught by code.
6. **Marking operations as read, write or safe to repeat** (line 160). **Conclusion:** the article makes little use of this, but it is a natural place to require approval for writes.
7. **Measures for the compiler itself** (lines 212-220), above all: compare plans with expected plans, and inject type errors to see how many are caught. They can be adopted without the rest.

## Assumptions and limits built into it

- The allowed operations are known and specified in advance. It says itself that new kinds of task fail (line 182).
- The suggested ceiling of 200 operations (line 176) comes with no evidence.
- A language model can produce a good plan. The hardest step is assumed.
- **The "reliability bound" (lines 168-172) is a definition of average error, not a bound.** It does not show that closed lists give fewer errors.
- The claim that a wrong operation "often" causes a type mismatch (line 178) is unsupported. Two operations with the same parameters would pass.
- The localization claim (line 106) leaves out faults during execution itself, such as an outage, though line 108 lists them as a third cause.
- Valid is not right. A well-typed refund of the wrong order passes every check, provided that order exists.
- The example has a flaw: the notice may run in parallel with the refund (line 202). If the refund fails, the customer has already been told it is being processed. Dependencies of meaning are not captured by dependencies of data.
- No branches, loops, retries, undo, approvals or partial failure.
- The hash identifies identical plans, not plans with the same meaning.

## Against what we have

- **Overlaps with:** fixed choices at gates (OUR-INFRASTRUCTURE item 1), the decision gate as building block (item 8), and append-only records with fingerprints (item 12). Our gates fix the *answers*; the article fixes the *actions*.
- **Could be reused as it is:** nothing; there is no software. The five measures can be copied as method.
- **Idea worth borrowing without the code:** the checkable plan; domain types; the read/write marking; low confidence means ask; controlled registration of new operations.
- **Could be expressed in DSPy instead:** the parse stage, as a signature from sentence and context to a typed plan, scored by plan comparison. Validation, ordering and hashing are ordinary code and gain nothing from DSPy.
- **Complements which other project:** TypeWright, which already has a checked, hashed graph of Jev decisions but no actions and no parsing of prose. The article has actions and parsing but no judged decisions, calibration or code.
- **What we would still have to build:** all of it. In particular: the list of operations with their types and conditions; the parser; the validator; branches and approvals; and the check of the plan against the intent, which the article leaves open.

### How its ideas would sit beside decisions judged by Jev

This section is **Conclusion** and **Hypothesis**; the article never mentions Jev.

| Moment | What could judge it |
|---|---|
| Which operation does this phrase call for? | Jev: a choice from the closed list plus "none of these". If the list is long, first a group, then an operation. |
| Which value belongs in this field? | Code to extract candidates such as an order number; Jev to choose between candidates. Jev does not write text, so it cannot invent a missing value. |
| Are types, references and order sound? | Code only. |
| Does each part of the request appear in the plan, and nothing extra? | Jev: yes/no questions per part. This fills the article's main gap, but it is evidence, not proof. |
| Is this an irreversible write? | Code, from the operation's marking; then a person. |
| Did the effect match the intent? | Code where a condition can be tested; Jev or a person where it cannot. |

Two points follow:

- **The article's plan is a graph of actions; ours would be a graph of decisions.** They fit together if a decision is allowed as a node whose answer selects the next branch. The article's representation has no such node and would have to be extended.
- **Low-confidence handling needs calibrated numbers.** The article assumes them (line 186). Jev supplies probabilities, but a cut-off still has to be fitted on labelled cases; TypeWright's review gate is one way.

## Bearing on Mulligan's ideas of 2021

None is realized, since nothing is built. As proposals:

- **A function defined by name, arguments and description:** close. An operation has a name, typed parameters and conditions, but a formal specification instead of a description.
- **Code generated from such a description:** no. It generates a plan over existing operations, deliberately not code.
- **Types decided by a yes-or-no judgment:** no. Types are assigned by the model and compared by code. Asking Jev "is this an order number?" would be our addition.
- **Two things judged equivalent in meaning:** no. It has identity by hash, and structural equivalence for measurement (line 212).
- **Examples tied to subsets of arguments:** no.
- **Inferring a program from an input and a wanted output:** no.
- **Examples as specification:** only as test pairs of sentence and expected plan (line 212).
- **A program reasoning about itself:** no. The plan and its record could be inspected by another process, but none is proposed.

## The steps of the owner's progression it covers

As a design only; nothing is built.

1. **Intention in natural language:** covered; this is its starting point.
2. **Identify questions, decisions, relationships, constraints:** partly. It finds operations and dependencies, not questions, decisions or intended outcomes.
3. **Intermediate representation:** covered; its strongest part.
4. **Compile into operations and circuits:** partly. Ordered calls, no decision circuits.
5. **Best mechanism per operation:** not covered. Every operation is an API call.
6. **Execute:** partly. Described, without failure handling.
7. **Evaluate against the original intention:** not covered at run time. The measures test the compiler on prepared cases.
8. **Optimize:** partly. It mentions merging and reordering steps, not improving decisions.

## What I am least sure of

- Whether an implementation exists. I could not see six of the organisation's repositories, did not open any, and could not reach the organisation's own site from here.
- Whether the saved page is the whole article. The missing references and abrupt end suggest something may be cut, or that the published version is unfinished.
- Whether the example plan came from a model or was written by hand; the article does not say.
- **Hypothesis:** Jev can choose well from a closed list of about 200 operations given one sentence. Nothing in the article supports or refutes it. It is a cheap experiment.

# Jev Decision Graph

Paths are relative to `/home/user/research-corpus/island99_jev-decision-graph/` unless they start with another project's name. "We conclude" marks our inference and "hypothesis" marks what nobody has tested. I ran none of its code.

## State

- **Last commit:** 2026-09-21, by `island99`. The local copy is shallow and shows one commit, so earlier history is unknown.
- **Licence:** none. There is no licence file, and `package.json:16` says `"private": true`. Reading it for ideas is fine. Copying its code would need the author's permission.
- **Size, honestly:** 396 KB on disk, of which 216 KB is git data. The tracked files are 69 KB and 1,884 lines. The library is 642 lines of JavaScript. The runtime itself is 409 of those lines: `src/decision-node.js` (250), `src/graph.js` (112), `src/validation.js` (26), `src/errors.js` (21). The rest is one example graph, stand-in answers, one web adapter, a README in two languages and a skill file.
- **Tests:** seven, in `test/graph.test.js`. Four exercise the runtime. Three only check a file's checksum or the shape of the benchmark file.
- **Dependencies:** none beyond Node 20 (`package.json:13-15`).
- **Usable today:** as a readable example, yes. As something to depend on, no: no licence, no package release, no committed run against real Jev, one author.

## What it is for

It runs several Jev-style decisions one after another. Each step asks one typed question, and ordinary code picks the next step from the answer. If the answer's confidence is under the step's threshold, the run goes to a named fallback instead. The run returns a final result and a record of each step.

## How it works

There are four representations: the graph definition, the question, the decision output and the run state.

**1. The graph definition is a JavaScript object containing functions.** This is the repository's ticket router, shortened where marked (`src/ticket-graph.js:11-103`). The Chinese strings are translated here.

```js
new DecisionGraph({
  name: "ticket_router", version: "1.0.0", start: "is_relevant", maxDepth: 6,
  nodes: {
    // is_relevant (noul, 0.8) and intent (choice, 0.75) omitted
    refund_check: {
      id: "refund_check",
      decisionId: "needs_refund",
      decisionType: "noul",
      inputRefs: ["input.ticket_text", "facts.intent"],   // depends on an earlier decision
      confidenceThreshold: 0.8,
      fallbackNode: "human_review",
      buildQuestion: ({ "input.ticket_text": ticketText, "facts.intent": intent }) => ({
        type: "noul",
        instructions: "Does this billing ticket involve a refund?",
        criteria: { true: "asks for a refund or disputes a charge",
                    false: "only asks about a bill, invoice or charge details" },
        ticket_text: ticketText,
        known_intent: intent.value,
      }),
    },
  },
  terminals: {
    route_refund: { result: { action: "route", queue: "billing_refund", priority: "high" } },
    human_review: { result: { action: "human_review", reason: "low_confidence" } },
    // five more omitted
  },
  next(state, output) {
    if (output.decision_id === "is_relevant" && output.value === false) return "close_not_relevant";
    if (output.decision_id === "is_relevant") return "intent";
    if (output.decision_id === "intent" && output.value === "billing") return "refund_check";
    // ...
    if (output.decision_id === "needs_refund" && output.value === true) return "route_refund";
    if (output.decision_id === "needs_refund") return "route_billing";
    return "human_review";
  },
})
```

The drawn graph is:

```
is_relevant --false--> close_not_relevant
     |true
   intent --technical/sales/other--> route_*
     |billing
refund_check --true--> route_refund,  --false--> route_billing
any step under its threshold --> human_review
```

That drawing exists nowhere in the data. **The edges are hidden inside `next()`.** Nothing can list them, draw them or check them without running the function.

**2. Construction checks what it can see** (`src/graph.js:6-54`). It checks that the start exists, that each node's id matches its key, that every fallback names a real node or terminal, and that `maxDepth` is a positive integer. A node must have at least one input reference starting with `input.` or `facts.`, and must have a fallback (`src/decision-node.js:103-119`). It cannot check that `next()` covers every answer, that every node is reachable, or that a `facts.` reference is always filled before it is read.

**3. A run is one loop** (`src/graph.js:56-111`):

- Start with empty `facts` and an empty `trace` (`:60-68`).
- If the current name is a terminal, return its result (`:76-86`).
- Otherwise run the node, store the output in `facts` under its `decisionId`, and append it to `trace` (`:95-101`).
- Choose the next name (`:103-105`):

```js
currentNode = output.confidence < node.confidenceThreshold
  ? node.fallbackNode ?? this.next(runState, output)
  : this.next(runState, output);
```

- If the loop passes `maxDepth`, throw with the run state attached (`:108-110`). Reaching a terminal uses one turn, so three decisions in a row need `maxDepth` of at least 4.

**4. A node turns inputs into a question and an answer into a value** (`src/decision-node.js:144-249`):

- It looks up the named inputs, and throws if one is missing (`:19-26`, `:151-153`).
- It builds the question and checks its type (`:154-162`).
- It asks the backend through one method, `decide(question, context)` (`:173`).
- A yes-or-no answer becomes `true` at 0.5 or above (`:191`).
- A choice outside the declared options is refused (`:201-203`).
- A score can be mapped onto business values by straight-line interpolation (`:84-92`, `:220-222`).

**5. What can be observed.** Each trace entry carries the fields below (`src/decision-node.js:231-245`). I assembled this example by hand from that code and the stand-in answer at `src/backends/ticket-benchmark-backend.js:29`. The repository commits no full trace.

```json
{ "step": 2, "node_id": "refund_check",
  "output": { "node_id": "refund_check", "node_version": 1, "decision_id": "needs_refund",
    "decision_type": "noul", "value": true, "confidence": 0.97,
    "probabilities": { "true": 0.97, "false": 0.03 },
    "raw_answer": { "type": "noul", "noul": 0.97 },
    "criteria": { "true": "...", "false": "..." },
    "started_at": "...", "finished_at": "...", "duration_ms": 0, "cached": false } }
```

**What the trace leaves out:** the question's instructions, the inputs used, the model's name and version, tokens and cost, the threshold in force, and whether the move was a fallback or an ordinary step. A reader has to infer the last from the graph's code. Nothing is written to disk.

### Faults found by reading the code

1. **A missing distribution is invented.** If a choice or score answer arrives without probabilities, the code gives the selected option 0.92 and shares 0.08 among the rest (`src/decision-node.js:70-75`). If confidence is also missing, 0.92 becomes the confidence (`:227-229`), which passes every threshold in the repository. The trace does not mark it as invented.
2. **The declared inputs do not limit what Jev sees.** The web adapter sends the whole run state, including every earlier answer with its probabilities and the whole trace (`src/backends/openrouter-jev.js:21-28`). `inputRefs` is therefore a declaration, not a boundary. The authors had to add a filter so that their benchmark's expected answers would not reach the model (`:47-55`; `scripts/run-real-benchmark.mjs:35-43`).
3. **The cache can return an answer to a different situation.** Its key covers the node, version and question (`src/decision-node.js:165`), but the model also saw the run state. Two runs with the same question and different state share a key when the caller passes a shared cache. The cache is off by default (`:141`).
4. **The fallback covers low confidence only.** A failed request, a timeout or a choice outside the options throws out of `run()` (`src/graph.js:95`), and the steps already taken are not attached to that error. There is no retry.
5. **One threshold is applied to two different quantities.** Jev gives no confidence for a yes-or-no answer (`docxology_daf-jev/docs/reference/primitives.md:305`), so the code uses the larger of p and 1−p. For a choice it uses Jev's own confidence, which Jev's documentation approximates for three options as (3 × largest probability − 1) / 2 (`docxology_daf-jev/docs/reference/confidence.md`, "How this demo calculates Confidence"). So 0.8 on a yes-or-no question and 0.8 on a choice are not equally strict.
6. **One question per request.** Jev can answer many questions about one state together. DAF-JEV recorded one batched call as 3.98 times faster for 5 questions and 18.55 times faster for 20 (`docxology_daf-jev/output/manuscript/05_results.md`, table "batching"). This runtime cannot use that.

## Primitives it introduces

- **DecisionNode:** one typed question with inputs, threshold and fallback. `src/decision-node.js:94-250`
- **DecisionGraph:** nodes, terminals, a start, a `next` function and a step limit. `src/graph.js:5-112`
- **Input reference:** a path such as `input.ticket_text` or `facts.intent`. `src/decision-node.js:19-26`, `:103-113`
- **Fact:** an earlier decision's full output, stored by name. `src/graph.js:96`
- **Terminal:** a named end with a fixed result or a function of the run state. `src/graph.js:76-86`
- **Trace:** the ordered list of outputs. `src/graph.js:97-101`
- **Backend:** anything with `decide(question, context)`. `src/decision-node.js:145-149`

## Capabilities

| Capability | Status | Where |
|---|---|---|
| Next step chosen by an earlier answer | implemented, tested | `src/graph.js:103-105`; `test/graph.test.js:59-73` |
| A later question using an earlier answer | implemented, tested | `src/decision-node.js:151-154`; `test/graph.test.js:28-41`, `:59-73` |
| Threshold with a mandatory fallback | implemented, tested for a terminal fallback | `src/decision-node.js:117-122`; `test/graph.test.js:75-86` |
| Fallback to another node, not an end | implemented, not tested | `src/graph.js:42`, `:103-104` |
| Refusal of undeclared options | implemented, tested | `src/decision-node.js:201-203`; `test/graph.test.js:125-133` |
| Score mapped to business values | implemented, tested | `src/decision-node.js:84-92`; `test/graph.test.js:88-123` |
| Step limit | implemented, not tested | `src/graph.js:75`, `:108-110` |
| Cache | implemented, not tested, unsafe (fault 3) | `src/decision-node.js:165-171`, `:247` |
| Trace in memory | implemented, tested for its length | `src/graph.js:97-101`; `test/graph.test.js:70` |
| Calls to real Jev | implemented, not tested, no result committed | `src/backends/openrouter-jev.js`; `benchmark/` has no `real-results.json` |
| Ten-ticket benchmark | demonstrated with stand-in answers only | `benchmark/report.md`; `src/backends/ticket-benchmark-backend.js` |
| Replaying a run, comparing model versions | proposed only | `README.md:18`; no such function in `src/` |
| Steps in parallel, loops with state, pause for a person, resume, retry | absent | whole of `src/graph.js` |
| Thresholds set from labelled data | absent; the skill asks for a benchmark first | `skill/jev-decision-graph-workflow/SKILL.md:46` (rule), no code |

**The 10/10 benchmark says nothing about decision quality.** The stand-in receives each ticket's text and ignores it. It returns a canned answer looked up by the ticket's id (`src/backends/ticket-benchmark-backend.js:3-30`). The result shows that the routing code follows its own rules.

## Its most valuable ideas

1. **No decision without somewhere to go when unsure.** A node without a fallback cannot be built (`src/decision-node.js:117-119`). This makes abstention part of the structure instead of a matter of discipline.
2. **Dependencies declared by name.** `inputRefs` says which earlier decisions a step rests on (`src/decision-node.js:103-113`). If it were also enforced as the limit of what the judge sees, it would give a dependency graph for free.
3. **The model answers, code decides the route.** "The host owns routing and state" (`skill/.../SKILL.md:31`; `src/graph.js:103-105`). The route can then be tested without a model.
4. **Tests that name the expected path as well as the expected end** (`scripts/run-benchmark.mjs:22-26`). A right result reached by the wrong path fails.
5. **Named ends separate from decisions** (`src/ticket-graph.js:67-89`). The set of possible outcomes can be read at a glance.
6. **A judge is one method** (`src/decision-node.js:145-149`). Code, Jev, a language model or a person could each stand behind `decide`. The repository shows only Jev and a stand-in; the wider use is our conclusion.
7. **A version on every node and graph, copied into every record** (`src/decision-node.js:133`, `:233`; `src/graph.js:62-63`).

## Assumptions and limits built into it

- One path at a time, with one question per step.
- The definition holds functions, so it cannot be saved as data, compared, sent to another language or written by a compiler except as source code.
- Only `noul`, `choice` and `score` are allowed. A plain code step or a free-text step has no node type.
- Confidence is taken as a sound reason to proceed. Nothing measures whether it is.
- Thresholds are typed in by hand, and the repository gives no basis for 0.75 or 0.8.
- Everything lives in memory. A step that waits a day for a person cannot be expressed: "human review" is an end, not a pause.
- Errors made early travel onward. A confident wrong `intent` is passed to `refund_check` as `known_intent`, with its confidence dropped (`src/ticket-graph.js:63`).

## Against what we have

- **Overlaps with:** the decision gate as the building block (item 8 of our sheet): inputs, state, a fixed set of choices, one choice or an abstention. Also our gates decided by a person (item 1), and our records of runs with a stop reason (item 12), which are stronger than its trace.
- **Could be reused as it is:** nothing. It is JavaScript with no dependencies, so it would sit easily beside our `lib/*.mjs`, but it has no licence. Its core loop is about 50 lines and rewriting it would cost less than clearing the faults above.
- **Idea worth borrowing without the code:** the mandatory fallback, declared inputs, named ends, and tests on the path taken.
- **Could be expressed in DSPy instead:** yes, all of it that matters. See the next section.
- **Complements which other project:** jevc or prompt2jev could supply the questions this expects to be written by hand. TypeWright, or DSPy's ReAnchor, could supply the thresholds. DAF-JEV could supply a reason to ask one question before another.
- **What we would still have to build:** a graph definition that is data; a check that every answer has a route; a record that includes the question, inputs, judge, version, threshold and reason for the move; a pause for a person; error routes; and the link from each step back to the stated intent.

### Runtime for our compiled decisions, or an ordinary program?

**We conclude: an ordinary program is enough, and this runtime is unnecessary.** Everything it adds over a plain function is an `if`, a dictionary and a list.

DSPy already covers the parts that take real work, as an experimental interface:

- Typed Jev questions with probabilities: `dspy.experimental` `Noul`, `Score`, `Choice` (`stanfordnlp_dspy/docs/docs/api/experimental/DecisionTypes.md`).
- A Jev provider that checks each answer against the declared options and refuses a missing distribution instead of inventing one (`stanfordnlp_dspy/dspy/_vendor/lm15/providers/typesafe.py:273-330`).
- Several questions about one state in one request (`typesafe.py:179-224`).
- Thresholds fitted from labelled examples by ReAnchor (`stanfordnlp_dspy/docs/docs/tutorials/jev_decisions/index.md`, "Automatic Calibration").
- A trace of each predictor's inputs and prediction (`stanfordnlp_dspy/dspy/predict/predict.py:242-249`).

The ticket router as a DSPy program. **This is our sketch and has not been run:**

```python
class TicketRouter(dspy.Module):
    def __init__(self):
        self.triage = dspy.Predict(Triage)        # relevant: Noul, intent: Choice, one request
        self.refund = dspy.Predict(RefundCheck)   # needs_refund: Noul

    def forward(self, ticket):
        t = self.triage(ticket=ticket)
        if unsure(t.relevant, 0.8):
            return end("human_review", because="relevant")
        if not t.relevant.value:
            return end("close_not_relevant")
        if unsure(t.intent, 0.75):
            return end("human_review", because="intent")
        if t.intent.value != "billing":
            return end(f"route_{t.intent.value}")
        r = self.refund(ticket=ticket, intent=t.intent.value)
        if unsure(r.needs_refund, 0.8):
            return end("human_review", because="needs_refund")
        return end("route_refund" if r.needs_refund.value else "route_billing")
```

`unsure` and `end` are helpers of a few lines that we would write. This version asks the first two questions together, which the graph runtime cannot do.

**What is lost** in that form is what Jev Decision Graph promises more than delivers: a graph that can be inspected before it runs. A Python `forward` hides its edges just as `next()` does. If the owner wants to see, check and compare circuits before running them, the piece worth building is a **small data format for the circuit**, from which a program is generated or which a short loop interprets. This repository does not provide that format.

## Bearing on Mulligan's ideas of 2021

- **A function defined by name, arguments and description:** partly. A node has a name, declared inputs and an instruction, and a model supplies the body. Its output is a fixed set of answers (`src/decision-node.js:94-142`).
- **Code generated from a description:** no. A skill file tells an AI assistant how to write such a graph by hand (`skill/.../SKILL.md`).
- **Types decided by a yes-or-no judgment:** only in the sense that `is_relevant` acts as a guard. Nothing calls it a type.
- **Judging two things equivalent in meaning:** not present.
- **Examples tied to subsets of arguments:** not present.
- **Inferring a program from input and output:** not present.
- **Examples as specification:** partly. The benchmark's expected ends and expected paths specify behaviour, but only as a check afterwards.
- **A program reasoning about itself:** not present.

## The steps of the owner's progression it covers

1. **Intent in natural language:** not covered.
2. **Identify questions, decisions, relationships:** not covered in code; the skill file gives advice.
3. **Intermediate representation:** partly. The node fields are a fair list of what one needs, but functions inside it prevent it from being data.
4. **Compile into executable operations:** not covered. Graphs are written by hand.
5. **Right mechanism for each operation:** partly. The backend is replaceable, but one backend serves a whole run (`src/graph.js:56`), so different judges per node need a dispatcher that we would write.
6. **Execution:** covered for one sequential path.
7. **Independent evaluation against the intent:** not covered. Expected ends and paths are compared, not the intent.
8. **Optimization:** not covered.

## What I am least sure of

- Whether the web adapter works against the live service today. It puts extra keys such as `ticket_text` inside a question (`src/ticket-graph.js:31`), while Jev's documentation lists only `type`, `instructions` and `criteria` and puts data in the instructions or the state (`docxology_daf-jev/docs/reference/primitives.md:256-261`). Whether the service ignores or refuses extra keys is not shown.
- Whether the author ran the real benchmark. The script exists and no output is committed.
- How stable DSPy's decision types are. Their own page says they may change without warning.
- Whether the owner needs circuits to be inspectable before they run. If so, plain DSPy is not enough either. That is a decision, not a finding.

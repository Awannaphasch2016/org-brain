# prompt2jev

Paths are relative to `/home/user/research-corpus/sumleo_prompt2jev/`. Three short names are used:
`cli` = `skills/prompt2jev/scripts/prompt2jev.py`, `SKILL` = `skills/prompt2jev/SKILL.md`, `ref/` = `skills/prompt2jev/references/`.
Nothing was run; test and example results are reported as the repository records them.

## State

- **Last commit:** 2026-09-21 (`f3b6bc7`). On 22 Dec 2026 the public repository's HEAD was the same commit, so there has been no change on the default branch for three months.
- **Version:** 0.2.0 (`cli:24`).
- **Licence:** MIT, copyright "sumleo" (`LICENSE`). `docs/` is a copy of TypeSafe's own documentation, taken 2026-09-20 (`docs/README.md`). I found no separate licence for that copy, so do not assume MIT covers it.
- **Size:** 6.8 MB, mostly a video (4.2 MB) and the documentation copy. The project proper is one Python file of 1,274 lines, a 233-line instruction file, five reference files and five template requests.
- **Tests:** 85 test functions (73 in `tests/test_prompt2jev.py`, 12 in `tests/test_skill.py`), set to run on Python 3.10, 3.12 and 3.14 (`.github/workflows/test.yml`). They cover the checker, the code generator and the wording of the documents. None covers the conversion itself.
- **Dependencies:** none for the command-line tool (`pyproject.toml`, `dependencies = []`). Generated Python needs `typesafe-sdk`; generated JavaScript needs `@typesafe-ai/sdk`; two other outputs need no SDK. The conversion also needs an AI agent that can read a skill file. Live calls need a TypeSafe or OpenRouter key.
- **Maintainer:** apparently one person (commit author Yi LIU; package author `sumleo`). The local copy holds one commit, so earlier history was not checked.
- **Usable today:** yes, as a skill for a coding AI agent plus an offline checker and generator. It is not a compiler that can be called as a library.

## What it is for

It helps a coding AI agent replace a prompt that returns labels, scores or flags with typed Jev questions and ordinary code around them. Three inputs are accepted: a requirement in plain words, a prompt, or the code that runs a prompt (`README.md:24-31`). The output is a five-part package: a decision contract, a split table, a request file, a script, and assumptions with test cases (`SKILL:21-48`).

## How it works

### The central fact

The project has two halves.

| Half | Who does it | What it covers |
|---|---|---|
| Translation | An AI agent (a language model) following written instructions | Reading the input, splitting it, choosing question types, writing questions, writing the branching |
| Checking and generating | Deterministic Python | Checking the request's shape, checking wording, writing a script, sending the request |

The tool has five commands: `validate`, `run`, `code`, `template`, `setup` (`cli:1224-1257`). None accepts a prompt, a requirement or source code; `validate`, `run` and `code` start from a finished request JSON. The README says this openly: "The skill teaches a coding agent to do the conversion; a bundled CLI checks and generates the pieces" (`README.md:46-47`).

### Step by step

1. **Gather (instructions only).** The AI agent collects the prompt, its placeholders, the parser, the branches on each output field, existing label lists and labelled examples (`SKILL:55-61`). Suggested `grep` commands are in `ref/playbook.md:35-50`. It asks the person only when a gap would change the shape of a question (`SKILL:63-67`).
2. **Decision contract (instructions only).** Five lines: decision, evidence unit, consumer of each answer, unknown path, success check (`SKILL:25-27`).
3. **Split (instructions only).** Each instruction gets one of six labels: `choice`, `noul`, `score`, `code`, `keep-llm`, `drop` (`SKILL:28-30`, `69-88`). A `noul` is a yes-or-no question answered with the probability of yes.
4. **State (instructions only).** Named fields for what the questions need. Values that only code needs stay out; untrusted text is kept apart from trusted policy (`SKILL:90-102`).
5. **Questions (instructions only).** One judgment each, with a fallback option, described score levels, and "yes" as the high value (`SKILL:104-129`).
6. **Check the shape (code).** `validate_request` rejects anything outside `{model, state, questions}`: 2–255 choices, 2–10 score levels, exact keys for a yes-or-no question (`cli:89-139`).
7. **Check the wording (code).** `lint_request` applies ten rules, using patterns and lengths, not meaning (`cli:144-254`). With `--strict`, any remaining warning fails the check (`cli:1116-1119`).
8. **Generate a script (code).** `render_code` fills a fixed template for Python, Python without packages, JavaScript or curl (`cli:1035-1091`). In the first three, `decide()` returns every answer with a band; it contains no business branching (`cli:882-891`).
9. **Write the branching (instructions only).** The AI agent replaces the `return` in `decide()` (`SKILL:33-38`).
10. **Send (code).** `run` posts the request, checks the reply against the question types, and reports a band per question (`cli:285-344`, `403-438`, `1134-1174`).

### One real example, input to output

This is `examples/triage/`, the only example in the repository with a recorded answer.

**Form 0: the input**, a prompt (`README.md:262-264`):

```text
Classify the support ticket into billing, shipping, or account. Set urgent=true
if the customer cannot use the product or has a deadline today. If they ask for a
refund, add refund=true. Output JSON only.
```

**Form 1: the decision contract.** Missing. The method requires it, but this example does not include one.

**Form 2: the split.** Given only as prose, for a near-identical prompt (`ref/examples.md:28-29`):

```text
Split: `team` → `choice` with `other` added; `urgent` → `noul` with the prompt's own
definition moved into `criteria`; `refund` → `noul`; "Output JSON" → drop.
```

**Form 3: the request** (`examples/triage/request.json`, one of three questions shown):

```json
"urgent": {
  "type": "noul",
  "instructions": "Does `ticket.text` say the customer cannot use the product or has a deadline today?",
  "criteria": {
    "true": "States that the product is unusable for them now, or names a same-day deadline.",
    "false": "Describes a problem they can work around, or sets no deadline."
  }
}
```

The other two are `team` (billing, shipping, account, other) and `refund_requested`. The state is `{"ticket": {"text": "Nobody on my team can log in since this morning and payroll closes at 5pm."}}`.

**Form 4: the check.** By reading the code, the only finding should be the informational `model-alias`, for `jev-latest` (`cli:212-214`). A test requires that there be no warnings (`tests/test_skill.py:166-169`).

**Form 5: the generated script** (`examples/triage/triage.py:85-98`):

```python
def decide(state) -> dict:
    """Read every answer, then branch. Replace the return with the decision your code needs."""
    response = ask(state)
    answers = response.answers
    team = read_choice(answers["team"])
    urgent = read_noul(answers["urgent"])
    refund_requested = read_noul(answers["refund_requested"])
```

It then returns those values unchanged. A test holds this file equal to the generator's output, byte for byte (`tests/test_skill.py:170-171`).

**Form 6: the recorded answer** (`examples/triage/output.json`; the README says it is a live response of 2026-09-21, `README.md:254-256`): team `account`, confidence 0.99; urgent 0.98, band `yes`; refund 0.01, band `no`.

**Form 7: the actual decision.** Shown only as a suggested edit in a reference file (`ref/composition.md:45-59`):

```python
if team["choice"] in ("needs_review", "other"):     # low confidence or nothing fits
    return {"route": "human_triage", "model": response.model}
```

**What the trace shows.** Only the step from Form 3 to Form 5 is mechanical. Forms 1, 2 and 7, which hold the reasoning, have no file or schema of their own.

### A second example, with the full split

The playbook's worked example shows a complete contract and split table (`ref/playbook.md:52-289`). Three rows (`:97-106`):

| Prompt instruction | Becomes | Note |
|---|---|---|
| refund_requested if asks for money back | `noul` `refund_requested` | Criteria pin the boundary |
| purchase more than 30 days ago | `code` | Date arithmetic |
| one-sentence summary | `keep-llm` | Generation, not a judgment |

No model answer is recorded for it.

**The worked conversion changes the behaviour without saying so.** The original prompt says an abusive message sets `escalate=true` "regardless" (`ref/playbook.md:71`). The converted code returns early when the category is `other` or uncertain, before it looks at `abusive`, and that return has no `escalate` field (`:254-255`, against `:259-260`). An abusive message that fits no team is therefore never flagged. The change is not listed among the assumptions (`:278-289`). Tests check that document's request JSON, not its Python (`tests/test_skill.py:87-94`).

### Answers to the owner's questions

**1. How does it translate the three kinds of input?** By instructions to an AI agent, with checks after the request exists. The inputs differ only in what the agent reads first:

| Input | What is specific to it |
|---|---|
| Plain-language requirement | Write the contract first; propose label sets from enums or queues in the code (`ref/playbook.md:291-296`) |
| Existing prompt | Classify it sentence by sentence (`SKILL:69-83`) |
| Code that runs a prompt | Search for the prompt, parser and consumers; the consuming code reveals the decision and the stakes (`ref/playbook.md:35-47`) |

There is no recorded example that starts from a plain requirement or from code. The only recorded run starts from a prompt.

**2. Can it tell decisions from code from broader reasoning?** It has a good rubric, but no mechanism of its own.
- The rubric is the nine-row table at `SKILL:71-83`, backed by `ref/question-design.md:110-121` and `ref/examples.md:256-267`.
- A language model applies it. No code records the label, checks that every sentence received one, or measures how often the labels are right.
- One checker rule catches some mistakes afterwards: `math-in-question` flags wording such as "how many" or "older than" (`cli:155-162`). It covers "this belongs in code". No rule covers "this needs a language model".
- "Broader reasoning" is thin. `keep-llm` is mainly for producing text. Open-ended planning gets one line: use "a reasoning model; Jev can score each proposed step" (`ref/examples.md:262`). A person is a fallback when confidence is low, not a label in the split.

**3. Single decisions or a circuit?** One layer: several independent questions in one request, then code.
- The request has only `model`, `state` and `questions`, and each question only `type`, `instructions` and `criteria` (`cli:92`, `108`). There is nowhere to write a dependency.
- The generated script makes one call (`cli:908-911`).
- Dependent requests are described in prose with three cases: fetch more evidence, build new state, choose the next options (`ref/composition.md:249-261`). None is generated or checked.
- The copied TypeSafe documentation has a real multi-step example, a beam search through a hierarchy (`docs/cookbooks/hierarchical_classification.md:41-57`). It is TypeSafe's work and is not connected to this tool.

**Conclusion (ours):** the method could be extended to circuits, but the implementation could not without a new representation. That representation would need, for each step, its judge, inputs, dependencies, choices and fallback. The rule for when a second request is justified (its state depends on an earlier answer) is a usable test for drawing an edge.

## Primitives it introduces

- **Decision contract**: five lines stating decision, evidence unit, consumers, unknown path, success check. `SKILL:25-27`. Text only.
- **Split table**: every instruction mapped to one of six destinations. `SKILL:28-30`, `69-83`. Text only.
- **Request checker** (`validate_request`): enforces Jev's request shape. `cli:89-139`
- **Wording checker** (`lint_request`): ten named rules, each can be switched off with `--allow`. `cli:147-149`, `205-254`, `1103-1108`
- **Script generator** (`render_code`): request to program in four forms. `cli:1035-1091`
- **Reply checker** (`validate_response`): the reply must match the questions asked, including probabilities that sum to 1. `cli:285-312`
- **Bands** (`_band`, `build_report`): high/medium/low for confidence, yes/uncertain/no for yes-or-no answers. `cli:260`, `315-344`
- **Archetypes**: five starting requests (classify and route, guardrail checklist, rubric, extract by selection, verify a claim). `cli:453-739`

Choice, Score, Noul, state and confidence are Jev's, not this project's.

## Capabilities

| Capability | implemented / tested / demonstrated / proposed only | Where |
|---|---|---|
| Convert a prompt into questions | Demonstrated once with a recorded answer, by an AI agent; not implemented in code, not tested | `SKILL:55-129`; `examples/triage/` |
| Convert a plain requirement | Proposed only (instructions; no recorded example) | `ref/playbook.md:291-296`; `README.md:137-143` |
| Convert code that runs a prompt | Proposed only (instructions; no recorded example) | `ref/playbook.md:35-50`; `README.md:156-163` |
| Sort instructions into decision, code, language model, drop | Demonstrated in documents; not implemented or tested | `SKILL:71-83`; `ref/playbook.md:93-108` |
| Check that every instruction is accounted for | Proposed only | `SKILL:28-30` |
| Check the request's shape | Implemented, tested | `cli:89-139`; `tests/test_prompt2jev.py:39-109` |
| Check question wording | Implemented, tested (patterns, not meaning) | `cli:205-254`; `tests/test_prompt2jev.py:111-213` |
| Generate a runnable script | Implemented, tested against a stand-in SDK and a local server; demonstrated once live | `cli:1035-1091`; `tests/test_prompt2jev.py:563-769`; `examples/triage/output.json` |
| Generate the branching | Proposed only (left to the AI agent); shown in documents | `cli:882-891`; `ref/composition.md:42-59` |
| Send, retry, check the reply | Implemented, tested without the live service | `cli:285-438`; `tests/test_prompt2jev.py:220-413` |
| Dependent questions | Proposed only (prose) | `ref/composition.md:249-261` |
| Tune thresholds on labelled data | Proposed only; no command | `SKILL:178-182`; `cli:259-260` |
| Check that the conversion keeps the original behaviour | Not present; the contract's "success check" is prose | `SKILL:25-27` |

**README claims the code does not bear out:**

1. **Unused state fields.** `README.md:508` says "State holds only what the questions use" is enforced by `state-field-unreferenced`. The rule fires only when *no* top-level field is mentioned by *any* question (`cli:219-226`, `251-253`). One mention silences it, however many unused fields remain.
2. **"A file that compiled and ran."** `README.md:511` says this is enforced by `prompt2jev code` and the skill's instructions. The command only writes the file; it neither compiles nor runs it (`cli:1177-1192`).
3. **"A script that sends it and branches."** `README.md:42` says so. The generated script returns bands without branching; `README.md:474-477` admits this later.

**A defect in the generated code:** the comment on `CONFIDENCE_FLOOR` says "a Choice or Score below this is not acted on; a person decides" (`cli:849`). `read_choice` applies the floor, but `read_score` does not (`cli:862-872`). The JavaScript version does the same (`cli:963`, `976-985`).

## Its most valuable ideas

1. **A closed set of destinations for each instruction** (`SKILL:28-30`). "Which mechanism should do this?" becomes a choice among six, which is itself a small decision that could be judged and measured.
2. **Account for every instruction, including dropped ones** (`SKILL:28-30`). It makes loss visible. It would be stronger if code checked it.
3. **The consumer reveals the decision** (`ref/playbook.md:46-47`): "The prompt only tells you the wording." Reading what is done with an answer is better evidence of intent than the prompt.
4. **Decision contract before questions** (`SKILL:25-27`). It fixes the unknown path and the success check before anything is built, which gives a later evaluation something to test against.
5. **A clear test for when a second step is needed** (`ref/composition.md:249-261`): only when its state depends on an earlier answer. This keeps circuits shallow.
6. **Select, never generate** (`ref/composition.md:228-247`). Code finds candidates, Jev picks one or `not_stated`, and code copies the original text. This turns some extraction into a fixed-choice decision.
7. **Named, cheap wording checks with a recorded exception** (`cli:205-254`; `SKILL:170-175`). They cost no model call, and each exception must be explained.

## Assumptions and limits built into it

- A capable AI agent does the hard part. Two runs may split the same prompt differently; the repository does not measure this.
- One request, one state, one layer of independent questions. No representation of dependencies.
- The split and the contract are not saved in a form a program can read. After generation, a question has no link back to the sentence it came from.
- Questions exist twice, in the request and in the script, and must be edited together (`ref/composition.md:31`).
- Wording checks are English patterns. `noul-compound` looks only for "and" (`cli:171`, `246`). The flagship `urgent` question joins two conditions with "or" ("cannot use the product **or** has a deadline today") and passes, though the skill says one judgment per question (`SKILL:108`).
- The size check covers the state only, at about 30,000 estimated tokens (`cli:150`, `216`). The whole-request limit of 64,000 (`SKILL:100-101`) is not checked.
- Default thresholds (0.5, 0.8, 0.2) are illustrative, as the project says (`cli:259-260`).
- It is written against `jev-1.13.0` and a documentation copy of September 2026.
- No measurement shows that converted decisions are as accurate as the prompts they replace.

## Against what we have

- **Overlaps with:**
  - The `typesafe-ai` skill at `/home/user/org-brain/.claude/skills/typesafe-ai/`, TypeSafe's own guidance, which already covers much of the question design. What this project adds is the split table, the contract, the checker and the generator.
  - Item 8 of our sheet, the decision gate. A Jev question here has the same parts (input, state, fixed choices, abstention through `other` or a low band), but only Jev is the judge.
  - Item 2, the ordering code, then Jev, then a model, then a person. The split table is a written rubric for much of that choice.
- **Could be reused as it is:** the request checker and wording checker. One MIT Python file with no dependencies, run as a separate command. Cost: Python 3.10+ beside our JavaScript modules (`lib/*.mjs`), and an unmaintained-looking dependency, so we should copy and own it. The skill text could also be used unchanged for trials by hand. The script generator is less useful to us because it covers one request only.
- **Idea worth borrowing without the code:** the six destinations, the rule that every instruction is accounted for, the decision contract, and the test for a second step. We would add destinations it lacks: a person, and open-ended reasoning as distinct from writing text.
- **Could be expressed in DSPy instead:**
  - The split could be a DSPy step whose output is a fixed choice per instruction, measured against labelled examples. Today it is untested prose.
  - Question types and calls overlap: the local DSPy copy has `Noul` and `Score` decision types, marked experimental (`stanfordnlp_dspy/dspy/adapters/types/decision.py:36-37`, `82-83`), and a TypeSafe provider (`stanfordnlp_dspy/dspy/_vendor/lm15/providers/typesafe.py:73`).
  - Threshold tuning, only advised here, is implemented there (`stanfordnlp_dspy/dspy/teleprompt/reanchor/calibrate.py:1-13`). That tunes our cut-offs, not Jev.
  - The wording checks should stay ordinary code.
- **Complements which other project:**
  - **jevc** supplies what is missing here. Its program form has `decisions`, `reduce`, `residual`, `dropped` with quotes, and an optional `dependsOn` (`doronp_jevc/src/from-prompt.ts:31-36`). It also has a code-based sorter into decidable, procedure and generation (`doronp_jevc/src/scan.ts:42`). prompt2jev offers the richer split and covers inputs beyond rules.
  - **Jev Decision Graph** could run dependent steps, with a required fallback per node (`island99_jev-decision-graph/src/decision-node.js:117-118`). An adapter from request to nodes would have to be written.
- **What we would still have to build:**
  - a saved form for the contract and split, linking each step to its source sentence;
  - a circuit form with dependencies and a named judge for each step;
  - a measured classifier for "decision, code, language model or person";
  - generated and tested branching, not left to free editing;
  - a check that the result keeps the original behaviour, run on the same cases before and after.

## Bearing on Mulligan's ideas of 2021

| Idea | Realized today? | How |
|---|---|---|
| A function defined by name, arguments and description | Partly | A question has an id, a state and a description, and returns a typed answer. The id is deliberately not sent to the model (`SKILL:109`), so the name carries no meaning, unlike an imaginary function |
| Code generated from such a description | Partly | The script comes from a fixed template (`cli:1035-1091`); the decision logic is written by the AI agent |
| Types decided by a yes-or-no judgment | Partly | A Noul can judge whether a value fits a description, but nothing here treats that as a type |
| Judging two things equivalent in meaning | No | No such check, including between the original prompt and its conversion |
| Examples tied to subsets of a function's arguments | No | Examples attach to choice options (`cli:470-476`), not to arguments |
| Inferring a program from an input and a wanted output | No | Labelled examples are for later checking only |
| Examples as specification | Weakly | Test cases are requested as prose (`SKILL:46-48`); nothing runs them |
| A program reasoning about itself | No | An outside AI agent can read existing code and rebuild it, which is related, but the result does not inspect itself |

## The steps of the owner's progression it covers

1. **Intention in plain language: covered.** Accepts plain requirements, prompts and code, through an AI agent; only the prompt route has a recorded example.
2. **Identify questions, decisions, relationships, constraints, outcomes: partly.** A good written method for questions, rules and outcomes; relationships between decisions are barely treated.
3. **Intermediate representation: partly.** The request JSON is checked, but holds only the questions. The contract and split, which hold the reasoning, are plain text.
4. **Compile into operations and circuits: partly.** One request and its script are generated; circuits are not.
5. **Choose Jev, code, language model or person per operation: partly.** The table chooses among Jev, code and a language model; a person appears only as a fallback. An AI agent applies it unchecked.
6. **Execute: partly.** One request runs, with retries and reply checks; the kept language-model work and dependent steps do not.
7. **Evaluate against the original intention: not.** A success check and test cases are written down but never run by the tool.
8. **Optimize decisions and composition: not.** It advises tuning thresholds and provides no means to do so.

## What I am least sure of

- **How well the conversion works in practice.** One recorded example cannot show it. A small trial would: convert the same ten prompts several times, then compare the splits with each other and with a person's.
- **Whether the recorded answer is a live one.** The README says so; the repository holds only the output file.
- **Whether the project is finished or abandoned.** Three months without a commit fits either.
- **The licence of the documentation copy** in `docs/`. Link to docs.typesafe.ai instead of copying it.
- **Whether the six destinations suit reasoning that is not already a prompt.** That they generalize to our work is our hypothesis; the project's examples are support tickets, moderation, grading and invoices.
- **How the generated Python behaves with the current `typesafe-sdk`.** Tests use a stand-in written for version 0.7 (`tests/test_prompt2jev.py:494-495`); I did not check the present version.

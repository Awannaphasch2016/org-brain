# Gate

**General meaning.** A place in a process that cannot be passed until a condition is met.

## Uses in context

**1. A step of a customer's project.** Quoted.
> After the owner approves the gate card, the gate chain merges the pull request, records the architecture baseline, and merges the recording pull request.
Source: /home/user/org-brain/agents/architecture/agent/core.md:21
Read it here as: the stop after a step, where someone decides on a card. Why it fits: nothing is merged or recorded until the approval is given.

**2. Inside a run (Karant, the Factory).** Quoted.
> A `run_gates` row — the Factory's authority to advance.
Source: /home/user/awannaphasch2016/karant/CONTEXT.md:4257
Read it here as: a person's permission, held in the database. Why it fits: the run cannot pass without the row.

**3. Work between people (Karant, PALAD).** Quoted.
> (VERIFIED → ACCEPTED); every gate is a stop, not every stop is a gate.
Source: /home/user/awannaphasch2016/karant/CONTEXT.md:4095
Read it here as: the point where checked work waits for a yes. Why it fits: work cannot become accepted without passing it.

**4. A question to the user (SS Automation).** Quoted.
> User: "Precision gate - blocking, requires user input"
Source: /home/user/awannaphasch2016/ss-automation/.claude/kernel/glossary.yaml:893
Read it here as: a halt until the user makes the request clear. Why it fits: "blocking". The condition is an answer, not an approval.

**5. The gate that acts, in Org Brain too.** Quoted.
> The gate merges the exact commit that was approved, and the baseline is recorded after the merge.
Source: /home/user/org-brain/knowledge/standards/STD-GOV-002.md:12
Read it here as: the part of the platform that does the merge. Why it fits only in part: a place in a process does nothing, and here the gate is the doer.

**6. Analogy: aviation.** Written for this sample.
"Nobody boards until the gate opens."
It stops being true: an airport gate opens by the clock. The gate in use 1 opens when the owner approves.

**7. A near word that does not fit: the logic gate in a computer.** Written for this sample.
"An AND gate gives 1 when both inputs are 1." It always gives an answer and holds nothing back, so the general meaning does not cover it. This matters if "decision gate" comes to mean "inputs in, one choice out".

## Where the uses differ
- **Inside Org Brain**, the word names the stop (1) and the doer that merges (5). Another guideline says "Apply these gates to every requirement", where a gate is a quality rule and nobody approves (`knowledge/guidelines/requirement-quality.md` line 6).
- **Inside Karant**, the Factory says "a gate is opened by a human, or it is not opened". Another entry calls a preflight "a **gate** before synthesis" (`CONTEXT.md` line 3665) and names no human.
- Who may open it: Org Brain lets a delegate agent decide some gates for a person, and SS Automation also writes "verification gates". The general meaning therefore names no opener.

## The exact meaning lives on
Karant already asks for compounds: "PALAD gate", "Factory gate". Also gate card and gate decision (Org Brain), precision gate (SS Automation).

## Where the word came from
The ordinary sense: a barrier that opens and closes. Karant calls its Factory sense coined, and warns of a near word:
> _Provenance_: coined. **Not BPMN's *gateway*, which means branching and carries
Source: /home/user/awannaphasch2016/karant/CONTEXT.md:4260
Org Brain has no glossary entry for "gate", though other entries lean on it.

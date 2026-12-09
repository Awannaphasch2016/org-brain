# Agent architecture: the Intelligent Unit

Every step of karant.ai is described, built, and evaluated as an Intelligent Unit: a unit of agent work with a simple interface and an explicit inside. This page is the template. Each step has its own page that fills it in (`srs.md` is the first).

## The six dimensions

Every unit's page answers these six questions, with "today" and "target" where they differ.

1. **Agents and responsibilities.** Which agents take part, and what each one is responsible for.
2. **Communication and coordination.** How work, findings, and questions move between the agents and the person, and which checks one agent places on another.
3. **Skills.** Which skills each agent uses, and for what.
4. **External sources and ground truth.** The documents, standards, baselines, and records the agents rely on.
5. **Tools and integrations.** The tools each agent has, and what it may not do.
6. **Evaluation.** The rubric for every scope of work, and how acceptance is decided.

## Evaluation rules

These rules are code in `lib/intelligent-unit.mjs`, not prompt text.

- Every scope of work has a rubric of one or more criteria.
- Each criterion is scored from 1 to 10 by a verifier that is a different agent from the writer.
- Work is accepted only when every criterion scores at least 8. The average is not used. A criterion the verifier did not score counts as failed.
- Work is also not accepted while a question waits for a person: a finding the verifier marks `person`, or an open item due at the unit's gate. The question goes to the writer, who asks the person in the next round. A question still open after the last round is added to the open-items register before the pull request is opened, so the gate refuses Approve until a person decides it.
- A deterministic check, where the unit has one, runs before the verifier.
- Findings go back to the writer for another round, up to three rounds. Three rounds are the unit's best effort to meet its criteria.
- The work then goes to the person's gate whether or not every criterion was met. The scores are decision support, not a condition for passing: Approve passes the gate, and Request revision runs the unit for up to three more rounds, starting from the reviewed draft and its open findings (owner's decision, 2026-12-01).
- Improving the workflow or an agent so that criteria are met more often is development work. It is not the end user's concern at the gate.
- A verifier turn that returns no structured verdict is asked once more before the unit fails.
- The verifier receives the same ground truth as the writer and the writer's decision record: each question asked, the answer, and who decided. It classes each finding as `writer`, `person`, or `unit`.
- A verifier's score never replaces the person's gate.

## How a unit is built on Eve

One Eve agent per unit. karant.ai starts that agent and reads its result; it does not know what is inside.

```
agents/<unit>/agent/
  unit.ts            the unit's definition: writer, verifier, task, rubric, threshold, round budget
  agent.ts           the unit root: the interface to karant.ai (thread, gate card)
  core.md            the root's core instructions; the rest of its harness comes from harness/ (harness/README.md)
  tools/run_unit.ts  calls the shared loop with unit.ts
  subagents/
    writer/          agent.ts, instructions.md, tools/, skills/
    verifier/        agent.ts, instructions.md, tools/ (read-only), skills/
lib/intelligent-unit.mjs   the evaluate-and-improve loop, shared by every unit
knowledge/                 ground truth: guidelines and reference structures
```

- The writer and the verifier are Eve declared subagents. A declared subagent inherits nothing from the unit root: it has only its own instructions, tools, and skills.
- The loop runs in a workflow tool and reaches the subagents with `ctx.agent`. The verifier's scores come back as structured data.
- A subagent's question reaches the Slack thread, and the answer returns to it with the responder.
- A unit returns: status (`accepted`, `escalated`, or `failed`), the work, the decision record, the score for every criterion, and the outstanding findings.

Adding a step means writing its `unit.ts`, its rubric, its two subagents, and its ground truth. It does not mean new orchestration.

## Evidence

The design was tried with a temporary unit (`agents/unit-spike/`, since removed) on 2026-11-30:

- Run 1: the subagents ran, scores came back structured, and the writer's question reached Slack. The unit escalated after three rounds because the verifier saw only the text. This led to the ground-truth and decision-record rules above.
- Run 2 was started seven seconds into a production deployment and stalled when production switched (F-029).
- Run 3, on a stable deployment: accepted in one round, every criterion 9/10, with the person's answer in the decision record.

The SRS unit was then run locally (`eve dev`, real models, 2026-12-01) on the first project's approved TOR and plan, with local stand-ins for the GitHub steps and a script answering as the owner:

- The verifier alone caught five planted flaws by name, and on the first run's SRS it found the gaps that run's findings had recorded.
- The full loop produced a sixteen-section SRS (35 functional and 14 non-functional requirements, 54 acceptance criteria, 7 diagrams). Criteria below 8 went from 6 to 3 to 2 over three rounds, so three rounds did not reach acceptance. Under the rule above, that SRS goes to the gate with two criteria shown below 8.
- One verifier turn returned no structured verdict, which led to the retry rule.

## Known limits

- A production deployment during a run can strand the run (F-029). Do not merge to `main` while a unit is running until that is fixed.
- A verifier is a second model, not ground truth. Deterministic checks and the person's gate stay.
- Each round costs a writer turn and a verifier turn.
- Running a second agent harness inside the sandbox was considered and set aside: it would need its own credentials in the sandbox and could not reach the thread, the open-items register, or the gate.

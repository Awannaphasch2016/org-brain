<!-- sources: tor-reference, srs-reference -->
<!-- priority: 100 -->

# Precedence and conflicts

Apply sources in this order. A later source never overrides an earlier one.

1. The frozen project TOR determines scope and constraints.
2. Approved project-specific human decisions may elaborate the TOR. They may not contradict it.
3. Approved reusable guidelines determine document structure and quality.
4. Model-generated suggestions are proposals. They are not approved requirements.

Numeric priority on a reusable source applies only inside step 3. A higher number wins among reusable sources. Equal-priority reusable sources that conflict are reported. They are not merged and they do not outrank the TOR.

## Company standards

Company standards (`knowledge/standards/` and the guidelines) govern how work is done: gates, evidence, document structure, and security. They are not part of the order above, and no source in it overrides them. A TOR or a person's answer that conflicts with a standard is a conflict: record it with `class: conflict`, escalate it to the person, and follow the standard until the owner waives it by a company decision.

Company defaults, decisions, and lessons are approved reusable knowledge (step 3). A default is a proposal until a person confirms or overrides it for the project. A lesson is advice: cite it by id where it applies.

## When an answer conflicts with the TOR

- Flag the conflict in the elicitation log with `class: conflict`.
- Escalate it to the person. Do not record the answer as an approved elaboration.
- Do not update the TOR.
- Do not add the conflicting statement as an approved requirement.
- Do not silently accept the answer.

## Boundaries

- Do not promote a project answer into the reusable guidelines.
- Do not treat a tool-approval card as approval of the specification. That card only consents to a GitHub write.
- The approved specification baseline is the merge commit a person creates. The agent never merges.

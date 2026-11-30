<!-- sources: srs-reference -->
<!-- priority: 100 -->

# SRS completeness

A requirement statement existing does not make it complete. Read the requirements together and look for the capabilities they imply. Each line below is a check: when the left side is true of the product, the right side must be specified, or be an open item with the phase that needs it.

## Implied capabilities

| When the product has | The SRS must say |
| --- | --- |
| More than one user | How accounts are created, made usable, changed, disabled, and removed; whether they are real or simulated |
| Roles, or anything one user may do and another may not | A permission matrix with every action and every role |
| A refusal ("shall refuse", "shall not allow") | What the refused person sees, and that nothing changes |
| Any input from a user | The validation rules: required, length, format, allowed values; and what the user sees when it fails |
| An entity that is created | Whether it can be read, edited, and deleted, and by whom. An operation left out is stated as out of scope |
| A status or a lifecycle | Every state, every allowed transition, and who may make it (a state diagram) |
| A list | What it contains, its order, and what an empty list shows |
| Two people able to change the same thing | What happens when both do |
| Stored data | How long it is kept, and what recovery is expected |
| Sign-in | How a session starts and ends, and what happens when it expires |
| An external party or system | An entry in the external interfaces table |
| An end-to-end demonstration in the TOR | A reference scenario with data, steps, and expected result |

## Question bank

Ask only what the TOR, the plan, the elicitation log, and the open-items register do not already answer. Group questions by section. Offer the approved default as the recommended option when there is one.

- Users and accounts: one user or many? Who are they? How does a person get an account? Who can remove one?
- Permissions: for each action, which roles may do it?
- Behaviour: for each refusal and each invalid input, what does the person see?
- Data: for each entity, which of create, read, edit, delete are in scope? How long is data kept?
- Non-functional: for each category in the applicability table, is there a requirement, a default, or a reason it does not apply?
- Scenarios: which end-to-end demonstration proves acceptance?

## Classifying what is missing

For each gap, decide which it is:

- A: it can be derived from existing evidence. Resolve it and cite the source.
- B: an approved organisational default covers it. Propose the default; a person confirms it.
- C: it needs a person's decision. Ask.
- D: it belongs to a later phase. Record it as an open item with that phase and the reason.

Never use D for something that defines the product's behaviour, its scope, or its acceptance.

When an answer adds a requirement, check every section it touches again: definitions, permissions, diagrams, acceptance criteria, traceability.

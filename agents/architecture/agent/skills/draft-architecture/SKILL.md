---
description: Draft an architecture from an approved SRS, with component ids, SRS sources, and a baseline hash. Use after the SRS baseline is loaded.
---

# Draft architecture

Write `docs/architecture.md` with these level-1 sections: Introduction, Constraints, Components, Interfaces, Data, Decisions and deferrals, Candidates, Prototype and proof, Traceability.

- Candidates: one `### D-001` per key design decision, with `Options:` naming at least two options (separated by `;`), `Chosen:`, and `Reason:`.
- Prototype and proof: one `### P-001` per risky claim, with `Claim:`, `Method:`, `Result:`, and `Evidence:`. Evidence is a link or path to what a person produced or attached. When none exists yet, write `Evidence: pending — <what is needed>`; the gate card shows it to the owner.
- Traceability: a table with one row for every `FR-nnn` and `NFR-nnn` in the approved SRS, naming the `C-nnn` that delivers it, or `N/A` with a reason.

Each component is `### C-001` and has a `Source` line citing an `FR-nnn` or `NFR-nnn` from the approved SRS. Include `SRS baseline: <sha256>`.

Do not add capabilities the TOR or SRS exclude. Leave implementation choices in Decisions and deferrals unless an approved decision already made them.

Then call `validate_architecture`. Do not open a pull request when validation fails or when the input was a fixture.

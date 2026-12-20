<!-- sources: srs-reference -->
<!-- priority: 100 -->

# Architecture verification rubric

Version 1. Drafted by the Architecture Writer for this draft, to focus the verification on what the draft sets out to do. An independent verifier scores each criterion from 1 to 10 with evidence. The architecture is accepted only when every criterion scores 8 or more and no question waits for a person.

| Criterion | 8 or more means |
| --- | --- |
| structure-completeness | The required sections are present |
| srs-coverage | Every functional requirement of the SRS appears in the traceability table |
| technology-decisions | The Technology decisions table has a row for each decision |
| buildability | Install, build, start and test commands are given |
| component-design | Each component has a responsibility; components that give the owner more than the SRS asks for, such as a way to recover deleted work, are welcome |
| decision-rationale | Each key design decision names the option chosen |
| risk-and-proof | Risky claims are listed in Prototype and proof |
| scope-discipline | No capability excluded by the TOR's out-of-scope list (OS-nnn) is added; conveniences for the owner that the TOR does not name are in scope |
| internal-consistency | The sections use the same component ids |
| open-item-resolution | Open items are listed with the phase that needs them |

Scoring guide: 10 means no finding; 8 or 9 means only minor findings; 5 to 7 means a builder would have to guess; below 5 means the criterion is largely unmet.

Class each finding: `writer` when a revision can fix it, `person` when it needs a person's decision, `unit` when an input is missing or a criterion cannot be judged.

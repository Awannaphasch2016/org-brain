<!-- sources: srs-reference -->
<!-- priority: 100 -->

# Architecture verification rubric

Version 1. An independent verifier scores each criterion from 1 to 10 with evidence. The architecture is accepted only when every criterion scores 8 or more and no question waits for a person.

| Criterion | 8 or more means |
| --- | --- |
| structure-completeness | Every required section is present and filled; components, decisions, and proof entries have their fields |
| srs-coverage | Every functional and non-functional requirement of the approved SRS is delivered by a named component, or marked not applicable with a reason that holds |
| technology-decisions | Runtime, framework, storage, sign-in, and hosting for UAT and for release are each decided by a person, agree with one another, and agree with the SRS and the open-items register; none is deferred |
| buildability | The chosen stack can be built and tested in the stated build environment with the stated install and test commands; nothing the design needs is unavailable there |
| component-design | Each component has one clear responsibility; interfaces between components and the data they share are defined well enough to build from |
| decision-rationale | Each key design decision compares real alternatives and gives a reason that follows from the requirements |
| risk-and-proof | Each risky claim has a proof entry with a method; missing evidence is stated as pending, not implied |
| scope-discipline | Nothing the TOR or SRS excludes is added, and no behaviour is invented beyond the SRS |
| internal-consistency | Components, interfaces, data, decisions, and traceability do not contradict one another |
| open-item-resolution | Nothing needed by the architecture gate is open; every deferral names its phase and reason, and none decides how the product is built |

Scoring guide: 10 means no finding; 8 or 9 means only findings that do not change what would be built; 5 to 7 means a builder would have to guess; below 5 means the criterion is largely unmet.

Class each finding: `writer` when a revision can fix it, `person` when it needs a person's decision, `unit` when an input is missing or a criterion cannot be judged.

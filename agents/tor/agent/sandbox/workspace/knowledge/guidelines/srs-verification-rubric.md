<!-- sources: srs-reference -->
<!-- priority: 100 -->

# SRS verification rubric

Version 1. An independent verifier scores each criterion from 1 to 10 with evidence. The SRS is accepted only when every criterion scores 8 or more.

| Criterion | 8 or more means |
| --- | --- |
| structural-completeness | All sixteen sections are present, or absent with a stated reason that holds |
| content-completeness | The implied-capability checks find nothing unaddressed |
| tor-coverage | Every in-scope TOR item is covered, or marked not applicable with a reason; no exclusion is reintroduced |
| requirements-quality | Each requirement is unique, clear, atomic where practical, verifiable, and free of needless design |
| internal-consistency | No requirement, table, definition, or diagram contradicts another |
| diagram-consistency | Each required diagram exists, names the requirements it shows, and shows nothing unapproved |
| acceptance-coverage | Every requirement has a verification reference; refusals and errors have their own cases |
| traceability | Every requirement has a source; the matrix and the document agree in both directions |
| open-item-resolution | Nothing needed by the SRS gate is open; every deferral names its phase and reason, and none affects behaviour, scope, or acceptance |
| requirements-design-separation | No technology or design decision is fixed unless the TOR or an approved decision requires it |

Scoring guide: 10 means no finding; 8 or 9 means only findings that do not change what would be built or tested; 5 to 7 means a reader would have to guess; below 5 means the criterion is largely unmet.

Class each finding: `writer` when a revision can fix it, `person` when it needs a person's decision, `unit` when an input is missing or a criterion cannot be judged.

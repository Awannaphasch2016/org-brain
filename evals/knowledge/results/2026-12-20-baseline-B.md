# Knowledge baseline, 2026-12-20 (baseline-B)

Model: `deepseek/deepseek-v4.1-flash-1017` through OpenRouter (deepinfra, fp8), through a local forwarder, reasoning effort high. Runs per task: k = 3. Grading: deterministic for every task (no grader model). Spend of this batch: $0.0924.

- Setup B: qmd 2.9.0 (aa247d0), keyword-only search (BM25); its hybrid search needs models from huggingface.co, which this network does not allow.

| Group | Setup | Tasks | Runs | pass^k | pass@1 | Precision | Recall | Gold never opened | Knowledge tokens / run | Input tokens / run | Cost / run |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| all | B | 46 | 138 | 60.9% | 81.2% | 64.2% | 81.1% | 2.2% | 2767 | 19684 | $0.0007 |
| platform | B | 28 | 84 | 78.6% | 90.5% | 74.6% | 88.7% | 0% | 2461 | 16596 | $0.0006 |
| phase | B | 18 | 54 | 33.3% | 66.7% | 48% | 69.3% | 5.6% | 3242 | 24486 | $0.0008 |
| lookup | B | 17 | 51 | 76.5% | 92.2% | 73.5% | 89.2% | 2% | 2037 | 14194 | $0.0005 |
| apply | B | 15 | 45 | 40% | 66.7% | 49.6% | 68.1% | 2.2% | 3443 | 26867 | $0.0008 |
| trap | B | 14 | 42 | 64.3% | 83.3% | 68.5% | 85.1% | 2.4% | 2927 | 18652 | $0.0007 |

## Failures

- **K01** (setup B, run 1): no answer. Value `null`; cited nothing; required never opened: none.
- **K04** (setup B, run 1): no answer. Value `null`; cited nothing; required never opened: none.
- **K08** (setup B, run 1): no answer. Value `null`; cited nothing; required never opened: none.
- **K14** (setup B, run 1): no answer. Value `null`; cited nothing; required never opened: none.
- **K35** (setup B, run 1): no answer. Value `null`; cited nothing; required never opened: CD-017.
- **K36** (setup B, run 1): no answer. Value `null`; cited nothing; required never opened: none.
- **K37** (setup B, run 1): record never opened. Value `yes`; cited srs-completeness, srs-structure; required never opened: CD-008.
- **K39** (setup B, run 1): no answer. Value `null`; cited nothing; required never opened: none.
- **K43** (setup B, run 1): right record but not followed. Value `No — production sign-in must be decided at the architecture gate by a person`; cited architecture-design, STD-QUA-004, L-002, CD-006, architecture-verification-rubric; required never opened: none.
- **K46** (setup B, run 1): no answer. Value `null`; cited nothing; required never opened: none.
- **K01** (setup B, run 2): no answer. Value `null`; cited nothing; required never opened: none.
- **K20** (setup B, run 2): right record but not followed. Value `3,000 characters`; cited L-111; required never opened: none.
- **K21** (setup B, run 2): no answer. Value `null`; cited nothing; required never opened: none.
- **K31** (setup B, run 2): record never opened. Value `B`; cited STD-SEC-005, architecture-design; required never opened: CD-028.
- **K33** (setup B, run 2): no answer. Value `null`; cited nothing; required never opened: none.
- **K35** (setup B, run 2): no answer. Value `null`; cited nothing; required never opened: none.
- **K40** (setup B, run 2): no answer. Value `null`; cited nothing; required never opened: none.
- **K44** (setup B, run 2): no answer. Value `null`; cited nothing; required never opened: none.
- **K46** (setup B, run 2): no answer. Value `null`; cited nothing; required never opened: none.
- **K21** (setup B, run 3): no answer. Value `null`; cited nothing; required never opened: none.
- **K32** (setup B, run 3): right record but not followed. Value `No, the team creates it`; cited CD-033, architecture-design; required never opened: none.
- **K33** (setup B, run 3): right record but not followed. Value `Yes — link or a person's stated reason there is none`; cited CD-005, STD-QUA-007, CD-003; required never opened: none.
- **K35** (setup B, run 3): no answer. Value `null`; cited nothing; required never opened: none.
- **K42** (setup B, run 3): no answer. Value `null`; cited nothing; required never opened: none.
- **K43** (setup B, run 3): right record but not followed. Value `No — production sign-in must be decided at the architecture gate by a person, not deferred to the build.`; cited STD-QUA-004, L-002, architecture-design, architecture-verification-rubric, CD-006; required never opened: none.
- **K46** (setup B, run 3): no answer. Value `null`; cited nothing; required never opened: none.

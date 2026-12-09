# Coverage and traceability matrix

Generated (8 December 2026, 16:00 UTC, main at a8e759d). Also as [matrix.csv](matrix.csv).

## Coverage

| Measure | Value |
|---|---|
| States | 🟢 8 · 🔴 0 · 🟠 15 · ⚪ 48 of 71 · verified 11% |
| Transitions, all | 🟢 8 · 🔴 3 · 🟠 29 · ⚪ 87 of 127 · verified 6% |
| Valid transitions | 🟢 8 · 🔴 3 · 🟠 17 · ⚪ 63 of 91 · verified 9% |
| Failure transitions | 🟢 0 · 🔴 0 · 🟠 6 · ⚪ 15 of 21 · verified 0% |
| Prohibited transitions | 🟢 0 · 🔴 0 · 🟠 6 · ⚪ 9 of 15 · verified 0% |
| Critical-path transitions | 🟢 5 · 🔴 1 · 🟠 13 · ⚪ 15 of 34 · verified 15% |
| Underlying operations verified | 38 of 175 (22%) |
| Checklist items verified | 169 of 1497 (11%) |
| Transitions with any evidence | 31 of 127 (24%) |
| Defects confirmed by reading code, untested | 6 transitions |

## By area

| Area | Transitions | 🟢 | 🔴 | 🟠 | ⚪ | Verified |
|---|---|---|---|---|---|---|
| Lifecycle | 9 | 0 | 0 | 2 | 7 | 0% |
| Setup | 27 | 0 | 0 | 9 | 18 | 0% |
| UI/UX design | 34 | 7 | 1 | 11 | 15 | 21% |
| Release | 9 | 0 | 0 | 0 | 9 | 0% |
| Closure | 7 | 0 | 0 | 0 | 7 | 0% |
| Shared: approval card | 9 | 1 | 1 | 0 | 7 | 11% |
| Shared: agent run | 11 | 0 | 0 | 0 | 11 | 0% |
| Help and typed messages | 6 | 0 | 1 | 1 | 4 | 0% |
| Prohibited transitions | 15 | 0 | 0 | 6 | 9 | 0% |

## Every transition

| ID | Area | Kind | Critical | From → To | Status | Checks | Ops | Evidence | Tests | Issues | Journeys |
|---|---|---|---|---|---|---|---|---|---|---|---|
| [TR-L0-01](checklists/lifecycle.md#tr-l0-01) | Lifecycle | valid | yes | PH-0 → PH-1 | 🟠 PARTIAL | 0/12 | 0 | E-01 E-02 | 0 |  |  |
| [TR-L0-02](checklists/lifecycle.md#tr-l0-02) | Lifecycle | valid | yes | PH-1 → PH-2 | 🟠 PARTIAL | 0/12 | 0 | E-01 E-02 E-04 | 0 |  |  |
| [TR-L0-03](checklists/lifecycle.md#tr-l0-03) | Lifecycle | valid | yes | PH-2 → PH-3 | ⚪ UNTESTED | 0/12 | 0 |  | 0 |  |  |
| [TR-L0-04](checklists/lifecycle.md#tr-l0-04) | Lifecycle | valid | yes | PH-3 → PH-4 | ⚪ UNTESTED | 0/12 | 0 |  | 0 |  |  |
| [TR-L0-05](checklists/lifecycle.md#tr-l0-05) | Lifecycle | valid | yes | PH-4 → PH-5 | ⚪ UNTESTED | 0/12 | 0 |  | 0 |  |  |
| [TR-L0-06](checklists/lifecycle.md#tr-l0-06) | Lifecycle | valid |  | PH-1 → PH-X | ⚪ UNTESTED | 0/12 | 0 |  | 0 |  |  |
| [TR-L0-07](checklists/lifecycle.md#tr-l0-07) | Lifecycle | valid |  | PH-2 → PH-R | ⚪ UNTESTED | 0/12 | 0 |  | 0 |  |  |
| [TR-L0-08](checklists/lifecycle.md#tr-l0-08) | Lifecycle | valid |  | PH-3 → PH-R | ⚪ UNTESTED | 0/12 | 0 |  | 0 |  |  |
| [TR-L0-09](checklists/lifecycle.md#tr-l0-09) | Lifecycle | valid |  | PH-4 → PH-R | ⚪ UNTESTED | 0/12 | 0 |  | 0 |  |  |
| [TR-SU-01](checklists/setup.md#tr-su-01) | Setup | valid | yes | PH-0 → SU-01 | 🟠 PARTIAL | 7/12 | 4 | E-01 E-02 | 2 |  | J-01 |
| [TR-SU-02](checklists/setup.md#tr-su-02) | Setup | valid |  | PH-0 → SU-00 | ⚪ UNTESTED | 0/12 | 1 |  | 1 |  |  |
| [TR-SU-03](checklists/setup.md#tr-su-03) | Setup | valid | yes | SU-00 → SU-01 | ⚪ UNTESTED | 0/12 | 2 |  | 0 |  |  |
| [TR-SU-04](checklists/setup.md#tr-su-04) | Setup | valid | yes | SU-01 → SU-03 | 🟠 PARTIAL | 2/11 | 2 | E-01 | 0 |  | J-01 |
| [TR-SU-05](checklists/setup.md#tr-su-05) | Setup | failure |  | SU-01 → SU-02 | ⚪ UNTESTED | 0/12 | 2 |  | 0 | [T-UX-07](gaps.md#t-ux-07) |  |
| [TR-SU-06](checklists/setup.md#tr-su-06) | Setup | valid |  | SU-02 → SU-01 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-SU-07](checklists/setup.md#tr-su-07) | Setup | valid |  | SU-03 → SU-03 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-SU-08](checklists/setup.md#tr-su-08) | Setup | valid | yes | SU-03 → SU-05 | 🟠 PARTIAL | 3/12 | 3 | E-01 E-02 | 0 | [T-ST-03](gaps.md#t-st-03) | J-01 |
| [TR-SU-09](checklists/setup.md#tr-su-09) | Setup | valid |  | SU-04 → SU-05 | ⚪ UNTESTED | 0/11 | 1 |  | 1 |  |  |
| [TR-SU-10](checklists/setup.md#tr-su-10) | Setup | failure |  | SU-04 → SU-06 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-SU-11](checklists/setup.md#tr-su-11) | Setup | valid |  | SU-05 → SU-04 | ⚪ UNTESTED | 0/12 | 2 |  | 0 |  |  |
| [TR-SU-12](checklists/setup.md#tr-su-12) | Setup | valid | yes | SU-05 → SU-07 | 🟠 PARTIAL | 3/12 | 3 | E-01 E-02 | 0 | [T-BR-04](gaps.md#t-br-04) | J-01 |
| [TR-SU-13](checklists/setup.md#tr-su-13) | Setup | valid | yes | SU-07 → SU-08 | 🟠 PARTIAL | 1/12 | 1 | E-01 | 0 |  | J-01 |
| [TR-SU-14](checklists/setup.md#tr-su-14) | Setup | valid |  | SU-08 → SU-08 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-SU-15](checklists/setup.md#tr-su-15) | Setup | valid | yes | SU-08 → SU-07 | 🟠 PARTIAL | 2/12 | 2 | E-01 E-02 | 0 | [T-BR-05](gaps.md#t-br-05) | J-01 |
| [TR-SU-16](checklists/setup.md#tr-su-16) | Setup | valid |  | SU-08 → SU-07 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-SU-17](checklists/setup.md#tr-su-17) | Setup | valid | yes | SU-07 → SU-09 | 🟠 PARTIAL | 2/12 | 3 | E-01 | 0 | [T-UX-05](gaps.md#t-ux-05) | J-01 |
| [TR-SU-18](checklists/setup.md#tr-su-18) | Setup | valid |  | SU-09 → SU-10 | ⚪ UNTESTED | 0/11 | 1 |  | 0 |  |  |
| [TR-SU-19](checklists/setup.md#tr-su-19) | Setup | valid |  | SU-10 → SU-09 | ⚪ UNTESTED | 0/11 | 1 |  | 0 |  |  |
| [TR-SU-20](checklists/setup.md#tr-su-20) | Setup | failure |  | SU-10 → SU-10 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-SU-21](checklists/setup.md#tr-su-21) | Setup | valid | yes | SU-09 → SU-11 | 🟠 PARTIAL | 3/11 | 2 | E-01 E-02 | 0 |  | J-01 |
| [TR-SU-22](checklists/setup.md#tr-su-22) | Setup | valid | yes | SU-11 → SU-13 | 🟠 PARTIAL | 4/11 | 6 | E-01 E-02 E-03 | 0 | [T-BR-01](gaps.md#t-br-01) [T-BR-02](gaps.md#t-br-02) [T-VE-02](gaps.md#t-ve-02) | J-01 |
| [TR-SU-23](checklists/setup.md#tr-su-23) | Setup | failure |  | SU-11 → SU-12 | ⚪ UNTESTED | 0/12 | 2 |  | 0 | [T-ER-03](gaps.md#t-er-03) |  |
| [TR-SU-24](checklists/setup.md#tr-su-24) | Setup | valid |  | SU-12 → SU-11 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-SU-25](checklists/setup.md#tr-su-25) | Setup | valid |  | SU-02 → PH-X | ⚪ UNTESTED | 0/12 | 2 |  | 0 | [T-UX-06](gaps.md#t-ux-06) | J-06 |
| [TR-SU-26](checklists/setup.md#tr-su-26) | Setup | failure |  | SU-09 → SU-09 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-SU-27](checklists/setup.md#tr-su-27) | Setup | valid |  | SU-11 → SU-13 | ⚪ UNTESTED | 0/11 | 2 |  | 0 | [T-BR-01](gaps.md#t-br-01) |  |
| [TR-DS-01](checklists/design.md#tr-ds-01) | UI/UX design | valid | yes | SU-13 → DS-01 | 🟠 PARTIAL | 3/12 | 2 | E-04 E-16 | 0 |  | J-01 |
| [TR-DS-02](checklists/design.md#tr-ds-02) | UI/UX design | valid | yes | DS-01 → DS-03 | 🟢 PASS | 11/11 | 2 | E-04 E-10 | 1 |  | J-01 |
| [TR-DS-03](checklists/design.md#tr-ds-03) | UI/UX design | failure |  | DS-01 → DS-02 | 🟠 PARTIAL | 3/12 | 2 | E-09 E-04 | 0 | [T-ER-02](gaps.md#t-er-02) |  |
| [TR-DS-04](checklists/design.md#tr-ds-04) | UI/UX design | valid | yes | DS-03 → DS-06 | 🟢 PASS | 11/11 | 3 | E-04 E-08 | 1 |  | J-01 J-02 J-03 |
| [TR-DS-05](checklists/design.md#tr-ds-05) | UI/UX design | failure |  | DS-03 → DS-04 | 🟠 PARTIAL | 3/12 | 2 | E-04 E-16 | 0 |  | J-03 |
| [TR-DS-06](checklists/design.md#tr-ds-06) | UI/UX design | valid |  | DS-04 → DS-06 | ⚪ UNTESTED | 0/11 | 1 |  | 0 |  |  |
| [TR-DS-07](checklists/design.md#tr-ds-07) | UI/UX design | failure |  | DS-04 → DS-05 | 🟠 PARTIAL | 2/12 | 2 | E-04 E-08 | 0 |  | J-03 |
| [TR-DS-08](checklists/design.md#tr-ds-08) | UI/UX design | valid |  | DS-06 → DS-06 | 🟢 PASS | 11/11 | 2 | E-04 E-08 | 0 |  | J-01 |
| [TR-DS-09](checklists/design.md#tr-ds-09) | UI/UX design | valid |  | DS-06 → DS-07 | 🟠 PARTIAL | 2/11 | 1 |  | 1 |  | J-04 |
| [TR-DS-10](checklists/design.md#tr-ds-10) | UI/UX design | valid |  | DS-07 → DS-06 | ⚪ UNTESTED | 0/11 | 1 |  | 0 |  |  |
| [TR-DS-11](checklists/design.md#tr-ds-11) | UI/UX design | failure |  | DS-07 → DS-08 | 🟠 PARTIAL | 2/12 | 2 |  | 0 |  | J-04 |
| [TR-DS-12](checklists/design.md#tr-ds-12) | UI/UX design | valid |  | DS-08 → DS-06 | 🟠 PARTIAL | 2/12 | 1 |  | 0 |  | J-04 |
| [TR-DS-13](checklists/design.md#tr-ds-13) | UI/UX design | failure |  | DS-06 → DS-09 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-DS-14](checklists/design.md#tr-ds-14) | UI/UX design | valid | yes | DS-05 → DS-01 | 🟠 PARTIAL | 5/12 | 2 | E-04 E-08 | 0 | [T-BR-08](gaps.md#t-br-08) | J-03 J-04 |
| [TR-DS-15](checklists/design.md#tr-ds-15) | UI/UX design | valid | yes | DS-06 → DS-10 | 🟢 PASS | 11/11 | 3 | E-04 E-05 E-16 | 1 |  | J-01 J-02 |
| [TR-DS-16](checklists/design.md#tr-ds-16) | UI/UX design | failure |  | DS-06 → DS-06 | 🟠 PARTIAL | 2/12 | 1 |  | 1 |  |  |
| [TR-DS-17](checklists/design.md#tr-ds-17) | UI/UX design | valid |  | DS-08 → DS-10 | 🟠 PARTIAL | 2/12 | 1 |  | 0 |  |  |
| [TR-DS-18](checklists/design.md#tr-ds-18) | UI/UX design | valid | yes | DS-10 → DS-12 | 🟢 PASS | 11/11 | 4 | E-03 E-05 E-07 | 1 |  | J-01 |
| [TR-DS-19](checklists/design.md#tr-ds-19) | UI/UX design | failure |  | DS-10 → DS-11 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-ER-04](gaps.md#t-er-04) |  |
| [TR-DS-20](checklists/design.md#tr-ds-20) | UI/UX design | valid | yes | DS-12 → DS-15 | 🟢 PASS | 11/11 | 2 | E-03 E-06 | 0 |  | J-01 J-02 |
| [TR-DS-21](checklists/design.md#tr-ds-21) | UI/UX design | failure |  | DS-12 → DS-13 | 🟠 PARTIAL | 2/12 | 1 | E-07 E-13 | 0 |  |  |
| [TR-DS-22](checklists/design.md#tr-ds-22) | UI/UX design | valid |  | DS-13 → DS-15 | 🟢 PASS | 12/12 | 1 | E-03 E-06 | 0 |  |  |
| [TR-DS-23](checklists/design.md#tr-ds-23) | UI/UX design | failure |  | DS-12 → DS-14 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-DS-24](checklists/design.md#tr-ds-24) | UI/UX design | valid |  | DS-14 → DS-18 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-DC-03](gaps.md#t-dc-03) |  |
| [TR-DS-25](checklists/design.md#tr-ds-25) | UI/UX design | valid | yes | DS-15 → DS-16 | 🔴 FAIL | 5/12 | 2 | E-17 | 0 | [T-BR-10](gaps.md#t-br-10) | J-02 J-05 |
| [TR-DS-26](checklists/design.md#tr-ds-26) | UI/UX design | valid |  | DS-16 → DS-15 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-DS-27](checklists/design.md#tr-ds-27) | UI/UX design | valid | yes | DS-16 → DS-18 | ⚪ UNTESTED | 0/12 | 3 |  | 0 | [T-BR-03](gaps.md#t-br-03) | J-02 |
| [TR-DS-28](checklists/design.md#tr-ds-28) | UI/UX design | valid | yes | DS-18 → DS-01 | ⚪ UNTESTED | 0/12 | 2 |  | 0 |  | J-02 |
| [TR-DS-29](checklists/design.md#tr-ds-29) | UI/UX design | valid |  | DS-16 → DS-21 | ⚪ UNTESTED | 0/12 | 2 |  | 0 | [T-BR-03](gaps.md#t-br-03) [T-MF-03](gaps.md#t-mf-03) | J-05 |
| [TR-DS-30](checklists/design.md#tr-ds-30) | UI/UX design | valid |  | DS-15 → DS-17 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-DS-31](checklists/design.md#tr-ds-31) | UI/UX design | valid | yes | DS-15 → DS-19 | ⚪ UNTESTED | 0/12 | 2 |  | 0 |  | J-01 J-02 |
| [TR-DS-32](checklists/design.md#tr-ds-32) | UI/UX design | valid | yes | DS-19 → RL-01 | ⚪ UNTESTED | 0/11 | 3 |  | 0 | [T-ER-05](gaps.md#t-er-05) [T-MO-02](gaps.md#t-mo-02) | J-01 |
| [TR-DS-33](checklists/design.md#tr-ds-33) | UI/UX design | failure |  | DS-19 → DS-20 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-ER-05](gaps.md#t-er-05) |  |
| [TR-DS-34](checklists/design.md#tr-ds-34) | UI/UX design | valid | yes | DS-10 → DS-12 | ⚪ UNTESTED | 0/11 | 1 |  | 0 |  | J-02 |
| [TR-RL-01](checklists/release.md#tr-rl-01) | Release | valid | yes | RL-01 → RL-03 | ⚪ UNTESTED | 0/11 | 5 |  | 1 | [T-UX-09](gaps.md#t-ux-09) [T-ST-07](gaps.md#t-st-07) | J-01 |
| [TR-RL-02](checklists/release.md#tr-rl-02) | Release | failure |  | RL-01 → RL-02 | ⚪ UNTESTED | 0/12 | 1 |  | 1 | [T-MF-02](gaps.md#t-mf-02) |  |
| [TR-RL-03](checklists/release.md#tr-rl-03) | Release | failure |  | RL-01 → RL-02 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-MF-02](gaps.md#t-mf-02) |  |
| [TR-RL-04](checklists/release.md#tr-rl-04) | Release | valid |  | RL-03 → RL-03 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  | J-01 |
| [TR-RL-05](checklists/release.md#tr-rl-05) | Release | valid |  | RL-03 → RL-04 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-BR-03](gaps.md#t-br-03) |  |
| [TR-RL-06](checklists/release.md#tr-rl-06) | Release | valid |  | RL-04 → RL-03 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-RL-08](checklists/release.md#tr-rl-08) | Release | valid | yes | RL-03 → RL-05 | ⚪ UNTESTED | 0/12 | 2 |  | 1 |  | J-01 |
| [TR-RL-09](checklists/release.md#tr-rl-09) | Release | valid | yes | RL-05 → CL-01 | ⚪ UNTESTED | 0/12 | 2 |  | 0 |  | J-01 |
| [TR-RL-11](checklists/release.md#tr-rl-11) | Release | valid |  | RL-03 → RL-06 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-MF-03](gaps.md#t-mf-03) |  |
| [TR-CL-01](checklists/closure.md#tr-cl-01) | Closure | valid | yes | CL-01 → CL-03 | ⚪ UNTESTED | 0/11 | 3 |  | 0 | [T-UX-09](gaps.md#t-ux-09) | J-01 |
| [TR-CL-02](checklists/closure.md#tr-cl-02) | Closure | failure |  | CL-01 → CL-02 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-BR-06](gaps.md#t-br-06) |  |
| [TR-CL-05](checklists/closure.md#tr-cl-05) | Closure | valid |  | CL-03 → CL-04 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-BR-03](gaps.md#t-br-03) |  |
| [TR-CL-06](checklists/closure.md#tr-cl-06) | Closure | valid |  | CL-04 → CL-03 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-CL-08](checklists/closure.md#tr-cl-08) | Closure | valid | yes | CL-03 → CL-05 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  | J-01 |
| [TR-CL-09](checklists/closure.md#tr-cl-09) | Closure | valid | yes | CL-05 → PH-5 | ⚪ UNTESTED | 0/12 | 2 |  | 0 | [T-ER-06](gaps.md#t-er-06) | J-01 |
| [TR-CL-11](checklists/closure.md#tr-cl-11) | Closure | valid |  | CL-03 → CL-06 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-AR-01](checklists/agent-run.md#tr-ar-01) | Shared: agent run | valid |  | AR-01 → AR-02 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-AR-02](checklists/agent-run.md#tr-ar-02) | Shared: agent run | valid |  | AR-02 → AR-03 | ⚪ UNTESTED | 0/11 | 1 |  | 0 |  |  |
| [TR-AR-03](checklists/agent-run.md#tr-ar-03) | Shared: agent run | valid |  | AR-03 → AR-02 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-AR-04](checklists/agent-run.md#tr-ar-04) | Shared: agent run | valid |  | AR-03 → AR-02 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-BR-02](gaps.md#t-br-02) |  |
| [TR-AR-05](checklists/agent-run.md#tr-ar-05) | Shared: agent run | failure |  | AR-02 → AR-04 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-AR-06](checklists/agent-run.md#tr-ar-06) | Shared: agent run | valid |  | AR-04 → AR-02 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-AR-07](checklists/agent-run.md#tr-ar-07) | Shared: agent run | failure |  | AR-02 → AR-05 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  | J-07 |
| [TR-AR-08](checklists/agent-run.md#tr-ar-08) | Shared: agent run | valid |  | AR-05 → AR-02 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-BR-02](gaps.md#t-br-02) | J-07 |
| [TR-AR-09](checklists/agent-run.md#tr-ar-09) | Shared: agent run | valid |  | AR-02 → AR-06 | ⚪ UNTESTED | 0/11 | 1 |  | 0 |  |  |
| [TR-AR-10](checklists/agent-run.md#tr-ar-10) | Shared: agent run | valid |  | AR-02 → AR-07 | ⚪ UNTESTED | 0/11 | 1 |  | 0 |  |  |
| [TR-AR-11](checklists/agent-run.md#tr-ar-11) | Shared: agent run | valid |  | AR-06 → AR-02 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-BR-02](gaps.md#t-br-02) |  |
| [TR-GT-01](checklists/approval.md#tr-gt-01) | Shared: approval card | valid |  | GT-01 → GT-02 | 🟢 PASS | 11/11 | 1 | E-06 | 0 |  |  |
| [TR-GT-02](checklists/approval.md#tr-gt-02) | Shared: approval card | failure |  | GT-01 → GT-03 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-GT-03](checklists/approval.md#tr-gt-03) | Shared: approval card | valid |  | GT-02 → GT-04 | 🔴 FAIL | 3/12 | 1 | E-17 | 0 | [T-BR-10](gaps.md#t-br-10) |  |
| [TR-GT-04](checklists/approval.md#tr-gt-04) | Shared: approval card | valid |  | GT-04 → GT-02 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-GT-05](checklists/approval.md#tr-gt-05) | Shared: approval card | valid |  | GT-02 → GT-06 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-GT-06](checklists/approval.md#tr-gt-06) | Shared: approval card | valid |  | GT-02 → GT-05 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-GT-07](checklists/approval.md#tr-gt-07) | Shared: approval card | valid |  | GT-04 → GT-07 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-BR-03](gaps.md#t-br-03) |  |
| [TR-GT-08](checklists/approval.md#tr-gt-08) | Shared: approval card | valid |  | GT-04 → GT-08 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-BR-03](gaps.md#t-br-03) |  |
| [TR-GT-09](checklists/approval.md#tr-gt-09) | Shared: approval card | valid |  | GT-02 → GT-09 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-UX-11](gaps.md#t-ux-11) |  |
| [TR-HP-01](checklists/help.md#tr-hp-01) | Help and typed messages | valid |  | PH-0 → PH-0 | ⚪ UNTESTED | 0/12 | 1 |  | 1 |  |  |
| [TR-HP-02](checklists/help.md#tr-hp-02) | Help and typed messages | valid |  | SU-03 → SU-03 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-UX-02](gaps.md#t-ux-02) |  |
| [TR-HP-03](checklists/help.md#tr-hp-03) | Help and typed messages | valid |  | DS-12 → DS-12 | 🟠 PARTIAL | 1/11 | 1 | E-08 | 0 |  |  |
| [TR-HP-04](checklists/help.md#tr-hp-04) | Help and typed messages | valid |  | RL-01 → RL-01 | ⚪ UNTESTED | 0/11 | 1 |  | 0 |  |  |
| [TR-HP-05](checklists/help.md#tr-hp-05) | Help and typed messages | valid |  | PH-5 → PH-5 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-TM-01](checklists/help.md#tr-tm-01) | Help and typed messages | valid |  | DS-12 → DS-12 | 🔴 FAIL | 7/11 | 2 | E-18 | 0 | [T-BR-02](gaps.md#t-br-02) |  |
| [TR-X-01](checklists/refusals.md#tr-x-01) | Prohibited transitions | prohibited |  | SU-03 → SU-03 | 🟠 PARTIAL | 2/12 | 1 | E-11 | 0 |  |  |
| [TR-X-02](checklists/refusals.md#tr-x-02) | Prohibited transitions | prohibited |  | SU-00 → SU-00 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-X-03](checklists/refusals.md#tr-x-03) | Prohibited transitions | prohibited |  | SU-11 → SU-11 | 🟠 PARTIAL | 1/12 | 1 |  | 1 |  |  |
| [TR-X-04](checklists/refusals.md#tr-x-04) | Prohibited transitions | prohibited |  | SU-07 → SU-07 | ⚪ UNTESTED | 0/12 | 1 |  | 1 |  |  |
| [TR-X-05](checklists/refusals.md#tr-x-05) | Prohibited transitions | prohibited |  | SU-08 → SU-08 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-X-06](checklists/refusals.md#tr-x-06) | Prohibited transitions | prohibited |  | DS-12 → DS-12 | 🟠 PARTIAL | 2/12 | 1 | E-07 | 0 |  |  |
| [TR-X-07](checklists/refusals.md#tr-x-07) | Prohibited transitions | prohibited |  | DS-15 → DS-15 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-X-08](checklists/refusals.md#tr-x-08) | Prohibited transitions | prohibited |  | DS-15 → DS-15 | ⚪ UNTESTED | 0/12 | 1 |  | 0 |  |  |
| [TR-X-09](checklists/refusals.md#tr-x-09) | Prohibited transitions | prohibited |  | DS-06 → DS-06 | 🟠 PARTIAL | 2/12 | 1 |  | 1 |  |  |
| [TR-X-10](checklists/refusals.md#tr-x-10) | Prohibited transitions | prohibited |  | DS-06 → DS-06 | 🟠 PARTIAL | 1/12 | 1 |  | 1 |  |  |
| [TR-X-11](checklists/refusals.md#tr-x-11) | Prohibited transitions | prohibited |  | DS-05 → DS-05 | 🟠 PARTIAL | 1/12 | 1 |  | 1 |  |  |
| [TR-X-12](checklists/refusals.md#tr-x-12) | Prohibited transitions | prohibited |  | DS-18 → DS-18 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-BR-09](gaps.md#t-br-09) |  |
| [TR-X-13](checklists/refusals.md#tr-x-13) | Prohibited transitions | prohibited |  | DS-12 → DS-12 | ⚪ UNTESTED | 0/12 | 1 |  | 1 |  |  |
| [TR-X-14](checklists/refusals.md#tr-x-14) | Prohibited transitions | prohibited |  | CL-03 → CL-03 | ⚪ UNTESTED | 0/12 | 1 |  | 1 |  |  |
| [TR-X-15](checklists/refusals.md#tr-x-15) | Prohibited transitions | prohibited |  | RL-01 → RL-01 | ⚪ UNTESTED | 0/12 | 1 |  | 0 | [T-UX-09](gaps.md#t-ux-09) |  |

## Every state

| ID | Phase | Name | Status | Evidence | Gaps |
|---|---|---|---|---|---|
| PH-0 | PH-0 | No project | 🟢 PASS | E-01 |  |
| PH-1 | PH-1 | Setup | 🟠 PARTIAL | E-01 E-02 |  |
| PH-2 | PH-2 | UI/UX design | 🟠 PARTIAL | E-04 E-05 E-06 E-08 |  |
| PH-3 | PH-3 | Release | ⚪ UNTESTED |  |  |
| PH-4 | PH-4 | Closure | ⚪ UNTESTED |  |  |
| PH-5 | PH-5 | Complete | ⚪ UNTESTED |  | [T-ER-06](gaps.md#t-er-06) |
| PH-X | PH-X | Setup cancelled | ⚪ UNTESTED |  |  |
| PH-R | PH-R | Rejected at a gate | ⚪ UNTESTED |  | [T-MF-03](gaps.md#t-mf-03) |
| SU-00 | PH-1 | Menu shown | ⚪ UNTESTED |  | [T-ST-05](gaps.md#t-st-05) |
| SU-01 | PH-1 | Checking connections | 🟠 PARTIAL | E-01 |  |
| SU-02 | PH-1 | Connections blocked | ⚪ UNTESTED |  | [T-UX-07](gaps.md#t-ux-07) |
| SU-03 | PH-1 | Choosing the workflow | 🟠 PARTIAL | E-01 E-11 | [T-UX-02](gaps.md#t-ux-02) [T-UX-03](gaps.md#t-ux-03) [T-UX-06](gaps.md#t-ux-06) [T-ST-03](gaps.md#t-st-03) [T-ST-04](gaps.md#t-st-04) |
| SU-04 | PH-1 | Waiting for the brief | ⚪ UNTESTED |  |  |
| SU-05 | PH-1 | Brief received | 🟠 PARTIAL | E-01 | [T-BR-04](gaps.md#t-br-04) [T-ST-03](gaps.md#t-st-03) |
| SU-06 | PH-1 | Brief refused | ⚪ UNTESTED |  | [T-ER-03](gaps.md#t-er-03) |
| SU-07 | PH-1 | Team and approvals | 🟠 PARTIAL | E-01 | [T-BR-05](gaps.md#t-br-05) [T-UX-02](gaps.md#t-ux-02) [T-ST-01](gaps.md#t-st-01) [T-ST-03](gaps.md#t-st-03) |
| SU-08 | PH-1 | One member's approvals | 🟠 PARTIAL | E-01 | [T-BR-05](gaps.md#t-br-05) |
| SU-09 | PH-1 | Ready to create | 🟠 PARTIAL | E-01 | [T-UX-05](gaps.md#t-ux-05) |
| SU-10 | PH-1 | Changing the name | ⚪ UNTESTED |  |  |
| SU-11 | PH-1 | Creating the project | 🟠 PARTIAL | E-01 E-02 | [T-BR-01](gaps.md#t-br-01) [T-ST-02](gaps.md#t-st-02) |
| SU-12 | PH-1 | Creation failed | ⚪ UNTESTED |  | [T-ER-03](gaps.md#t-er-03) |
| SU-13 | PH-1 | Project created | 🟠 PARTIAL | E-01 E-02 E-03 | [T-BR-01](gaps.md#t-br-01) [T-BR-04](gaps.md#t-br-04) [T-ST-01](gaps.md#t-st-01) |
| DS-01 | PH-2 | Design start requested | 🟠 PARTIAL | E-04 |  |
| DS-02 | PH-2 | Designer start refused | 🟠 PARTIAL | E-09 E-04 | [T-ER-02](gaps.md#t-er-02) |
| DS-03 | PH-2 | Waiting for the designer | 🟠 PARTIAL | E-08 E-16 |  |
| DS-04 | PH-2 | Retried automatically | 🟠 PARTIAL | E-04 E-08 |  |
| DS-05 | PH-2 | Never started, twice | 🟠 PARTIAL | E-08 E-04 |  |
| DS-06 | PH-2 | Designer working | 🟢 PASS | E-08 E-04 | [T-BR-08](gaps.md#t-br-08) [T-MF-01](gaps.md#t-mf-01) [T-MF-04](gaps.md#t-mf-04) [T-MO-01](gaps.md#t-mo-01) |
| DS-07 | PH-2 | Quiet | ⚪ UNTESTED |  |  |
| DS-08 | PH-2 | Designer disconnected | ⚪ UNTESTED |  | [T-UX-10](gaps.md#t-ux-10) |
| DS-09 | PH-2 | Designer over time | ⚪ UNTESTED |  | [T-UX-10](gaps.md#t-ux-10) |
| DS-10 | PH-2 | Design reported | 🟢 PASS | E-16 E-04 E-05 |  |
| DS-11 | PH-2 | Hand-over failed | ⚪ UNTESTED |  | [T-ER-04](gaps.md#t-er-04) |
| DS-12 | PH-2 | Design card: checks running | 🟢 PASS | E-07 E-12 | [T-MO-01](gaps.md#t-mo-01) |
| DS-13 | PH-2 | Design card: checks late | 🟢 PASS | E-07 |  |
| DS-14 | PH-2 | Design card: checks failed | ⚪ UNTESTED |  | [T-DC-03](gaps.md#t-dc-03) |
| DS-15 | PH-2 | Design card: ready to decide | 🟢 PASS | E-06 | [T-BR-10](gaps.md#t-br-10) [T-BR-12](gaps.md#t-br-12) |
| DS-16 | PH-2 | Design card: writing a reason | ⚪ UNTESTED |  | [T-BR-03](gaps.md#t-br-03) [T-BR-10](gaps.md#t-br-10) [T-UX-01](gaps.md#t-ux-01) |
| DS-17 | PH-2 | Design card: approvals partial | ⚪ UNTESTED |  |  |
| DS-18 | PH-2 | Revision requested | ⚪ UNTESTED |  | [T-BR-08](gaps.md#t-br-08) [T-BR-09](gaps.md#t-br-09) [T-ER-01](gaps.md#t-er-01) [T-UX-01](gaps.md#t-ux-01) |
| DS-19 | PH-2 | Design approved, recording | ⚪ UNTESTED |  | [T-ST-07](gaps.md#t-st-07) [T-MO-02](gaps.md#t-mo-02) |
| DS-20 | PH-2 | Recording blocked | ⚪ UNTESTED |  | [T-ER-05](gaps.md#t-er-05) |
| DS-21 | PH-2 | Design rejected | ⚪ UNTESTED |  | [T-MF-03](gaps.md#t-mf-03) |
| RL-01 | PH-3 | Release agent running | ⚪ UNTESTED |  | [T-UX-09](gaps.md#t-ux-09) |
| RL-02 | PH-3 | Release refused: design changed | ⚪ UNTESTED |  | [T-BR-02](gaps.md#t-br-02) [T-BR-06](gaps.md#t-br-06) [T-MF-02](gaps.md#t-mf-02) |
| RL-03 | PH-3 | Release card | ⚪ UNTESTED |  | [T-BR-11](gaps.md#t-br-11) [T-BR-12](gaps.md#t-br-12) |
| RL-04 | PH-3 | Release revision requested | ⚪ UNTESTED |  |  |
| RL-05 | PH-3 | Release approved, recording | ⚪ UNTESTED |  |  |
| RL-06 | PH-3 | Release rejected | ⚪ UNTESTED |  | [T-MF-03](gaps.md#t-mf-03) |
| CL-01 | PH-4 | Closure agent running | ⚪ UNTESTED |  | [T-UX-09](gaps.md#t-ux-09) |
| CL-02 | PH-4 | Closure refused | ⚪ UNTESTED |  | [T-BR-02](gaps.md#t-br-02) [T-BR-06](gaps.md#t-br-06) |
| CL-03 | PH-4 | Closure card | ⚪ UNTESTED |  | [T-BR-11](gaps.md#t-br-11) [T-BR-12](gaps.md#t-br-12) |
| CL-04 | PH-4 | Closure revision requested | ⚪ UNTESTED |  |  |
| CL-05 | PH-4 | Closure approved, recording | ⚪ UNTESTED |  | [T-ER-06](gaps.md#t-er-06) |
| CL-06 | PH-4 | Closure rejected | ⚪ UNTESTED |  |  |
| GT-01 | shared | Card: checks running | 🟢 PASS | E-07 |  |
| GT-02 | shared | Card: ready | 🟢 PASS | E-06 |  |
| GT-03 | shared | Card: checks failed | ⚪ UNTESTED |  |  |
| GT-04 | shared | Card: writing a reason | ⚪ UNTESTED |  | [T-BR-03](gaps.md#t-br-03) |
| GT-05 | shared | Card: approvals partial | ⚪ UNTESTED |  |  |
| GT-06 | shared | Card: approved | ⚪ UNTESTED |  |  |
| GT-07 | shared | Card: revision requested | ⚪ UNTESTED |  |  |
| GT-08 | shared | Card: rejected | ⚪ UNTESTED |  |  |
| GT-09 | shared | Card: replaced (stale) | ⚪ UNTESTED |  | [T-UX-11](gaps.md#t-ux-11) |
| AR-01 | shared | Agent starting | ⚪ UNTESTED |  |  |
| AR-02 | shared | Agent running | ⚪ UNTESTED |  |  |
| AR-03 | shared | Agent asked a question | ⚪ UNTESTED |  | [T-BR-02](gaps.md#t-br-02) |
| AR-04 | shared | Agent may have stopped | ⚪ UNTESTED |  | [T-BR-02](gaps.md#t-br-02) |
| AR-05 | shared | Agent failed | ⚪ UNTESTED |  | [T-BR-02](gaps.md#t-br-02) |
| AR-06 | shared | Agent replied, no card | ⚪ UNTESTED |  | [T-BR-02](gaps.md#t-br-02) |
| AR-07 | shared | Agent posted its card | ⚪ UNTESTED |  |  |

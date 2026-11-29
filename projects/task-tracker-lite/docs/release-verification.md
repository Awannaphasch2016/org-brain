# Delivery record: task-tracker-lite

Delivery: source and docs only. Deployment: not executed.

The pilot delivers source and docs only. No deploy request is sent.

## Approved baselines

| Document | Path | Merge commit | sha256 | Matches the delivered file |
| --- | --- | --- | --- | --- |
| tor | docs/tor.md | 76d5896efd8dc1ebedd241f2d560c6abde86698c | e6535bf6ed562ab6afc07e7bca60b70606e38c3f5521e0aa3954082b575e187a | yes |
| projectPlan | docs/project-plan.md | 6fc80f12a8c257c7c7862ff6c12678ebcb6b6c5a | 03fa5ddfc5d111820efd2c58a2374dfc0c27958cf7a5dffd632a93c81d9d28a3 | yes |
| srs | docs/srs.md | 405c054ff9ec7f6e02ce46cd8e7bcf638a3fb9c8 | 8648f7b77cb8b9e4aee8958536d3a9637720ed6e7bca29c4cacebd9d3128bd22 | yes |
| architecture | docs/architecture.md | 7a43f452cf48d9e9d2e40b8fd5d4b7afa198211c | 30a14f36079c839825ecf4fced47c6b9a7b2f7c2d6d37fb01b9203f69cd4f0c2 | yes |
| planning | docs/feature-issues.md | ae7fd2a57857b51bb560ab75b9f8e6ae52551439 | 4099c6c37206282f1f656c4a2a575a392f99033d51185535f391dfeb8df23bba | yes |
| implementation | docs/implementation-report.md | fd0051fba256f1928ee59256d8f643f2a926348e | 0b8d5793941ec62ff54530c161f55e3bad5f741ef2585aaafacdffac59ade71b | yes |
| testing | docs/test-report.md | af906de70f03302412faf03da3a32ad88734f270 | a387951812ebb7c06a016bd4c3d8c844f275ddd472d25441072422d1f6a6e052 | yes |
| uat | docs/uat-report.md | 72615f8c503e0127034291c6d05ce7351dd5f4c2 | 68de1ac9e45f0515a7eb6ae0d7a6b213f11baba0cb46e734499a9ec1d9bf2da1 | yes |

## Acceptance

UAT results met: 13/16. Not fully met: IS-006 (partly met), AC-009 (partly met), AC-010 (partly met).

## Test run at delivery

Command: `node --test` (from the project folder). Result: pass. Tests: 79, pass 77, fail 0.

## Package

| File | Bytes | sha256 |
| --- | --- | --- |
| docs/architecture-validation.md | 164 | aaa6d61615cbce085056df6a8bcbb88d067e163050187140ecf09c01e617fbab |
| docs/architecture.md | 11046 | 30a14f36079c839825ecf4fced47c6b9a7b2f7c2d6d37fb01b9203f69cd4f0c2 |
| docs/defects.md | 2505 | 27b42ff388437d3ab59f03af837c417be8e0922bb5d081214265c61ba2f97243 |
| docs/elicitation-log.md | 2234 | b0439e67bb747ad1f75512161c76dec700d2c729107b9c7bbfdf82efca55b403 |
| docs/feature-issues.md | 6209 | 4099c6c37206282f1f656c4a2a575a392f99033d51185535f391dfeb8df23bba |
| docs/implementation-report.md | 11849 | 0b8d5793941ec62ff54530c161f55e3bad5f741ef2585aaafacdffac59ade71b |
| docs/issues-validation.md | 64 | 70f4e019ad0941d9389382d6095e1ea0a4a060a9b71f2e8e45ff5f015683ac9f |
| docs/plan-elicitation-log.md | 2044 | 17e145af1115408b79dd9f35ca30f2b788a94f94e67f16030381feca4a8d8d7d |
| docs/plan-feedback.md | 0 | e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 |
| docs/project-plan-validation.md | 5 | 9f56e761d79bfdb34304a012586cb04d16b435ef6130091a97702e559260a2f2 |
| docs/project-plan.md | 9972 | 03fa5ddfc5d111820efd2c58a2374dfc0c27958cf7a5dffd632a93c81d9d28a3 |
| docs/release-notes.md | 6490 | 1912a18a0418adecbcbc316560bf8ea8e589848b1ef97052ba75c064535ad244 |
| docs/srs.md | 10691 | 8648f7b77cb8b9e4aee8958536d3a9637720ed6e7bca29c4cacebd9d3128bd22 |
| docs/test-cases.md | 9810 | a15ae3ccc1f412055303bab7bac1f5cb025b2b1132118d2beecf6000cf2efe3e |
| docs/test-report.md | 7657 | a387951812ebb7c06a016bd4c3d8c844f275ddd472d25441072422d1f6a6e052 |
| docs/tor-analysis.md | 4422 | fc0913fb13765cedfcb4c3adf7a912abc3279d2d1bbea43083a6dc4c8c0288b7 |
| docs/tor-elicitation-log.md | 2230 | 1b8ad595b1e67cb09bbc20f2b445b0eacf6ebae12c017f0f5075dcedc23d0f0d |
| docs/tor.md | 3574 | e6535bf6ed562ab6afc07e7bca60b70606e38c3f5521e0aa3954082b575e187a |
| docs/traceability.md | 853 | 8b7cf545394fd547f47a54b3b6e8b28abf344521f7bb5c314251575f8a66dde3 |
| docs/uat-report.md | 4174 | 68de1ac9e45f0515a7eb6ae0d7a6b213f11baba0cb46e734499a9ec1d9bf2da1 |
| docs/validation-report.md | 171 | 2e6d5e66b325e41c0cedcbd34a505e36df3c14da1668cecda4bcdcecc41fe2d3 |
| findings.md | 10868 | 19fdeca039d0a32482726198d168c69321f7c8517a59c9711ae3747d48095cd3 |
| intake/tor-source.md | 2697 | 07f23728766dd63577d238dd018e3d5d1d000c0629f0e33b90311488dd3c5c72 |
| project.yaml | 3960 | 2028c32ee1a5b0b1cf0339ef2534ab946a8f71e2700b3c10cda4b132dd5ba84b |
| src/api.mjs | 1807 | 5662460ca6a77f67bba71df39f4d848bfd9e4d5613ffb0e65c4042e5776adba1 |
| src/app.mjs | 1072 | 8922de4699a65a1198e3f82d1995a025dbc4b624f6549507e88399446b8dff16 |
| src/auth.mjs | 4870 | 3612c6a141514f4c795c075b451c4a1d17b3cce6e6930d169a5527cf47418ce3 |
| src/commands.mjs | 4712 | 28f424e57861425f408c83f46bdea819d826d4865f297f167e4ea0d7dff94816 |
| src/http.mjs | 2133 | 91864ddf19fa471e44f3677eb734a0f514932b3285655b4cae6b5860dbe746d3 |
| src/main.mjs | 2114 | a972640cd1a65d2364ec9dd1ee1a7f30b34f3636ebfb3ec12c7413f1eed59257 |
| src/pages.mjs | 2306 | d052cf223cf544a3d8dc79bfb6b8ab27597a2c2e506eaa2a12c34ea35f58d2ae |
| src/present.mjs | 626 | 501e64b09eee4100c1a208493464fa9b9822686c94fbbe2fad30c556968ff8a8 |
| src/public/app.js | 2217 | 5c7f9eab514a31debda9e11c2a1168345267d22ed82686e5136f2099d7c43b76 |
| src/public/client.mjs | 1807 | 2b69700aaf92ca99a4c3c93036df3d42e408f9c43f0fa64de358b341e0a1f6c2 |
| src/public/controller.mjs | 1389 | c5e2e621e0ac699f9973786f5e8556a625405139ea4a890c3c26a91118fed27f |
| src/public/index.html | 1146 | 2596963f8f970fd3ad6b4f94a2796138cd39f0801aa6f87ee4918acff408218a |
| src/public/signed-out.html | 401 | 0c5bfeb31488987932588c77df814eb67119994032190ab7b95360fec1a3b8d1 |
| src/public/styles.css | 1126 | ee3582ea0dfe6f82f9b783a3eb359519a9bd773df86851a3ece7a4a7f8d7b836 |
| src/public/view.mjs | 2971 | cafd7d3b1614098f368f1b29f6e28a7addd1d2ba709d6d25750e502d55747b4e |
| src/queries.mjs | 522 | fd5f1300aba3801f4b80db118c26d980dba1be42f26a4b4e48aa6bea7ccf1efa |
| src/server.mjs | 1883 | 2d3101517144300a85d880fa4f5f47291131ec3217b91e4c8266142a605b0fb6 |
| src/store.mjs | 4749 | 35992b5456489ab62e126ba2026cfc949a8c1f5a96f829a7822ea48e9669db63 |
| tests/assign.test.mjs | 4900 | a78963acacb7f0fe821da0d6da0bcb6b3dfe98b2db00debba6780a4971604f80 |
| tests/auth.test.mjs | 5318 | c149decd781f0c295ae3bcc8edc9adbd2cf49d6f6f3ea702657b415ec2d44211 |
| tests/create-task.test.mjs | 3859 | d9669b762674ae32e610231bf3383cac0239956045b88d0bdc7c5805a8f7e91e |
| tests/e2e-persistence.test.mjs | 6264 | ee54fb4f3387d6c79292e8aabd238976f7da4bb14801bdeff20febda7395dece |
| tests/helpers.mjs | 2682 | 33b989cead594dbda7a86adf9c34ae3d77979e31335f76f43d279ac34905b9a4 |
| tests/index.js | 536 | 6005ab4afe2cdaeed360c6248901a280f8c66c88801703c626c1b160d2e36bef |
| tests/my-tasks.test.mjs | 3867 | 24487fa051ec794232afe3a39a7c6db88d331806fa832bc0556061658412bba2 |
| tests/status.test.mjs | 3970 | 3107c78b9bb2437167ac36d06da13f7d125b3178a4e7a7842453a0d7d68608b6 |
| tests/store.test.mjs | 4266 | dd5cca4d073e83b8069de3e555c38584799504b956ba5164287e6624161416d5 |
| tests/stub-idp-adapter.mjs | 880 | feaa6b6b7f47b0f7432189ff1aaf4dbdead14a3a122de690ecc5f5962f2e5044 |
| tests/system/access-control.test.mjs | 7974 | 3c1638bf283e26e77fd906d5184f6d18c6eb36a56ffd8c6abbfac81e5ba21e65 |
| tests/system/harness.mjs | 5088 | c2644dec735087d2380ef1114284636f994cd3739321846273f831482d3b43be |
| tests/system/idp-adapter.mjs | 1072 | ce81a1b3d6a26a4e38a65421f4c1996ec6ed3cd889543748a490735fb3a39eac |
| tests/system/index.js | 550 | 56c183d1752cd99a1fb818cb31cfe0a104e2653bced65bf74969461b9a089a7d |
| tests/system/persistence.test.mjs | 3953 | 69bbd9bdcf5c2ee24b33891c5fa33537729fd6a5fee3c44b63e9690a1129a219 |
| tests/system/task-lifecycle.test.mjs | 9158 | 7f3f916f50d3039ff85ca191f76795e1efdeaec7be284ca5746222d8ea1a262f |
| tests/system/visibility.test.mjs | 3542 | 435209a8253bf534b90e16db4207a09ec82b7ae359a57756f93753385e77a25b |
| tests/system/web-interface.test.mjs | 6885 | b8338a14aa1b2e9f804778a4dd4f37ba25ed1c88e87c9ba751b940782711c9ce |
| tests/web-actions.test.mjs | 9317 | d6843e3f5ff44561f7cee2d8e5ec542fa43a6e102c9ed0db92f4e11082b587c1 |
| tests/web-list.test.mjs | 6502 | a76196577189f0755387d17e4dee08ca02e7cbfbe3c0114a39948e77e45d469d |

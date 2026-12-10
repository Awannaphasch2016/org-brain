-- Experiment record: the UI/UX model test of 2026-12-10 (issue #426).
-- Applied to the experiments database once; kept here as the record of what
-- was written. Re-running it fails on the experiment's primary key.
begin;

insert into experiments (id, name, purpose, hypothesis, research_question, methodology, configuration, status, conclusion, owner, links, tags, started_at, ended_at) values (
  'uiux-model-test-2026-12',
  'UI/UX model test: cheap models against Claude Haiku 5.5',
  'Find a model far cheaper than Claude Opus 5.5 at high reasoning effort (the UI/UX steps'' model, $4/$20 per million tokens) that designs UI/UX of comparable quality, to make it the default for the UI/UX workflow.',
  'At least one of the three cheapest models that rank highest for web and UI design (Design Arena) produces a better UI/UX design than Claude Haiku 5.5 when it runs every step and subagent of the UI/UX v2 workflow, at a fraction of the cost.',
  'Which cheap OpenRouter model, running every step and subagent of UI/UX v2 alone, produces the best Figma design from the same brief, within a fixed budget?',
  'Four UI/UX v2 workflows (web design specification, then screens imported into Figma) started in Slack at the same time from the same brief (a plant care reminders web app), one per model. In each, one model runs the step leads, the coders and the graders at high reasoning effort. Calls go through OpenRouter to one pinned host per model with no fallback. All four share one spending cap, enforced by a ledger in the platform database; each may be retried automatically at most twice. Each step''s output is graded by three graders of the same model, for up to three rounds. A tester approved the gate cards. The test ends when every workflow has a Figma file or the cap is spent.',
  '{"workflow": "uiux v2 (srs, uiux)", "brief": "Plant care reminders web app", "reasoning": "high", "platform": "OpenRouter, one pinned host per model, allow_fallbacks false", "budget_usd": {"initial": 2, "raised_to": 5, "raised_at": "2026-12-10T18:25Z"}, "max_retries_per_arm": 2, "max_output_tokens": 64000, "graders": {"count": 3, "max_rounds": 3, "model": "same as the arm"}, "ledger": "platform database: model_test_budgets, model_test_events, experiment uiux-model-test-2026-12"}'::jsonb,
  'concluded',
  'DeepSeek V4.1 Flash gave the best design (59/80) for the least money ($0.70) and the shortest time to Figma (about 1 h 34 min); Claude Haiku 5.5 scored 52/80 for $4.11. Muse Ember wrote the best-graded specification (85/100) but could not build screens, and Muse Spark could not run under the account''s data policy. The owner made DeepSeek V4.1 Flash the default for the UI/UX design step. The evidence is one brief, graded by each arm''s own model, so it supports the choice but does not settle how DeepSeek compares with Opus 5.5.',
  'owner',
  '[{"kind": "issue", "title": "Walkthrough and reports", "url": "https://github.com/Awannaphasch2016/org-brain/issues/426"}, {"kind": "pull_request", "title": "Test workflows and spending ledger", "url": "https://github.com/Awannaphasch2016/org-brain/pull/423"}, {"kind": "pull_request", "title": "DeepSeek as the UI/UX design step model", "url": "https://github.com/Awannaphasch2016/org-brain/pull/459"}]'::jsonb,
  array['uiux', 'model-selection', 'cost', 'openrouter'],
  '2026-12-10T15:00:00Z',
  '2026-12-10T19:31:00Z'
);

insert into experiment_arms (experiment_id, key, label, role, configuration, status, status_reason) values
  ('uiux-model-test-2026-12', 'deepseek', 'DeepSeek V4.1 Flash', 'candidate', '{"model": "deepseek/deepseek-v4.1-flash-1017", "host": "deepinfra", "quantization": "fp8", "price_per_mtok": {"input": 0.098, "output": 0.294}, "design_arena": 1347}'::jsonb, 'completed', null),
  ('uiux-model-test-2026-12', 'muse-spark', 'Muse Spark 1.3 (contributor tier)', 'candidate', '{"model": "meta/muse-spark-1.3-contributor", "host": "meta", "price_per_mtok": {"input": 0.1, "output": 0.2}, "design_arena": 1346}'::jsonb, 'dropped', 'Its contributor tier only serves prompts the provider may train on; the account''s privacy setting excluded it ("Paid model training violation"). The owner dropped it to keep project data out of training.'),
  ('uiux-model-test-2026-12', 'muse-ember', 'Muse Ember', 'candidate', '{"model": "meta/muse-ember", "host": "google-vertex", "price_per_mtok": {"input": 0.1, "output": 0.5}, "design_arena": 1330}'::jsonb, 'failed', 'The design builder failed three times (first run and both retries): "The agent could not produce a result matching the requested schema." No screens, no Figma file.'),
  ('uiux-model-test-2026-12', 'haiku', 'Claude Haiku 5.5', 'baseline', '{"model": "anthropic/claude-haiku-5.5", "host": "anthropic", "price_per_mtok": {"input": 0.1, "output": 0.5}, "design_arena": "about 1267-1311"}'::jsonb, 'completed', null);

insert into experiment_metrics (experiment_id, key, name, unit, direction, description, primary_metric) values
  ('uiux-model-test-2026-12', 'design_grade', 'Figma design grade', 'points of 80', 'higher_is_better', 'Kept round''s total of 8 metrics scored 0-10 (median of 3 graders of the arm''s own model).', true),
  ('uiux-model-test-2026-12', 'spec_grade', 'Web design specification grade', 'points of 100', 'higher_is_better', 'Kept round''s total of 10 metrics scored 0-10 (median of 3 graders of the arm''s own model).', false),
  ('uiux-model-test-2026-12', 'cost_usd', 'OpenRouter spend', 'USD', 'lower_is_better', 'Sum of OpenRouter''s reported cost per call, failed attempts included.', false),
  ('uiux-model-test-2026-12', 'time_to_figma_min', 'Time to Figma file', 'minutes', 'lower_is_better', 'From the first model call after the fixes (16:51 UTC) to the Figma import; includes time waiting on approvals.', false),
  ('uiux-model-test-2026-12', 'figma_frames', 'Frames in the Figma file', 'frames', 'informational', 'Top-level frames on the file''s pages, read from the Figma API.', false);

insert into experiment_evidence (experiment_id, arm_id, kind, title, url, detail) values
  ('uiux-model-test-2026-12', (select id from experiment_arms where experiment_id = 'uiux-model-test-2026-12' and key = 'deepseek'), 'figma', 'DeepSeek V4.1 Flash design', 'https://www.figma.com/design/xcgpICw4TxyjMPab2uGh1e', 'workflow-uiux-test-deepseek; 59 frames; imported 2026-12-10 18:24-18:25 UTC. Grade record: 3/8 metrics at 8 or more, kept round 2, total 59/80; below 8: specification coverage 7, flows 7, layout and hierarchy 7, accessibility 7, responsive frames 7.'),
  ('uiux-model-test-2026-12', (select id from experiment_arms where experiment_id = 'uiux-model-test-2026-12' and key = 'haiku'), 'figma', 'Claude Haiku 5.5 design', 'https://www.figma.com/design/E1RuKsJCRzRhwIHXL3idiK', 'workflow-uiux-test-haiku; 70 frames; imported 2026-12-10 19:30 UTC. Grade record: 1/8 metrics at 8 or more, kept round 2, total 52/80; below 8: specification coverage 7, flows 6, content and data 7, layout 6, design system use 6, accessibility 6, responsive frames 6.'),
  ('uiux-model-test-2026-12', null, 'query', 'Spend per arm from the test''s ledger', null, 'Platform database (neondb): select workflow, sum(cost_usd) from model_test_events where experiment = ''uiux-model-test-2026-12'' group by workflow. Result at 19:31 UTC: deepseek 0.701, haiku 4.106, muse-ember 0.310, muse-spark 0.000; total committed 5.117 against a 5.00 cap.'),
  ('uiux-model-test-2026-12', (select id from experiment_arms where experiment_id = 'uiux-model-test-2026-12' and key = 'muse-ember'), 'query', 'Muse Ember builder failures', null, 'model_test_events kind ''retry'' at 17:54:43 and 17:59:34 UTC, and the tester''s 19:20 UTC report: "uiux: the builder did not finish: The agent could not produce a result matching the requested schema."'),
  ('uiux-model-test-2026-12', (select id from experiment_arms where experiment_id = 'uiux-model-test-2026-12' and key = 'muse-spark'), 'issue_comment', 'Muse Spark refused by data policy', 'https://github.com/Awannaphasch2016/org-brain/issues/426', 'Tester, 17:01 UTC: "0 endpoints out of 1 requested are available matching your guardrail restrictions and data policy ... Paid model training violation (account settings): 1 endpoint excluded".'),
  ('uiux-model-test-2026-12', (select id from experiment_arms where experiment_id = 'uiux-model-test-2026-12' and key = 'muse-ember'), 'issue_comment', 'Muse Ember SRS card', 'https://github.com/Awannaphasch2016/org-brain/issues/426', 'Tester, 17:11 UTC: "Graded 3 rounds by 3 independent graders: 10/10 metrics at 8 or more, kept round 3, total 85/100".'),
  ('uiux-model-test-2026-12', (select id from experiment_arms where experiment_id = 'uiux-model-test-2026-12' and key = 'haiku'), 'issue_comment', 'Haiku SRS card', 'https://github.com/Awannaphasch2016/org-brain/issues/426', 'Tester, 18:21 UTC: "Graded 2 rounds by 3 independent graders: 1/10 metrics at 8 or more, kept round 1, total 66/100"; grading stopped when the $2 cap refused a call.'),
  ('uiux-model-test-2026-12', null, 'log', 'Screens could not be rendered for grading', null, 'Both design grade records: "The screens could not be rendered: the browser install failed: E: Unable to locate package fonts-wqy-zenhei ... The metrics that need it are at most 7."'),
  ('uiux-model-test-2026-12', null, 'pull_request', 'Decision: DeepSeek for the UI/UX design step', 'https://github.com/Awannaphasch2016/org-brain/pull/459', 'Merged 2026-12-10 19:53 UTC: the uiux step''s lead, coders and graders run on deepseek/deepseek-v4.1-flash-1017 at high effort.');

-- Results: each with the evidence it comes from.
insert into experiment_results (experiment_id, arm_id, metric_id, value, value_text, evidence_id, note)
select 'uiux-model-test-2026-12', a.id, m.id, v.value, v.value_text,
       (select ev.id from experiment_evidence ev where ev.experiment_id = 'uiux-model-test-2026-12' and ev.title = v.evidence), v.note
  from (values
    ('deepseek', 'design_grade', 59::numeric, null, 'DeepSeek V4.1 Flash design', 'Round 3 not judged: the $2 cap refused a grader call.'),
    ('deepseek', 'cost_usd', 0.701, null, 'Spend per arm from the test''s ledger', null),
    ('deepseek', 'time_to_figma_min', 94, null, 'DeepSeek V4.1 Flash design', '16:51 to 18:25 UTC.'),
    ('deepseek', 'figma_frames', 59, null, 'DeepSeek V4.1 Flash design', null),
    ('haiku', 'design_grade', 52, null, 'Claude Haiku 5.5 design', 'Round 3 not judged: the $5 cap refused a grader call.'),
    ('haiku', 'spec_grade', 66, null, 'Haiku SRS card', 'Kept round 1 of 2.'),
    ('haiku', 'cost_usd', 4.106, null, 'Spend per arm from the test''s ledger', null),
    ('haiku', 'time_to_figma_min', 159, null, 'Claude Haiku 5.5 design', '16:51 to 19:30 UTC; 35 minutes of it waiting on the SRS approval.'),
    ('haiku', 'figma_frames', 70, null, 'Claude Haiku 5.5 design', null),
    ('muse-ember', 'spec_grade', 85, null, 'Muse Ember SRS card', null),
    ('muse-ember', 'design_grade', null, 'no file: builder failed', 'Muse Ember builder failures', null),
    ('muse-ember', 'cost_usd', 0.310, null, 'Spend per arm from the test''s ledger', null),
    ('muse-spark', 'design_grade', null, 'not run: data policy', 'Muse Spark refused by data policy', null),
    ('muse-spark', 'cost_usd', 0, null, 'Spend per arm from the test''s ledger', null)
  ) as v(arm, metric, value, value_text, evidence, note)
  join experiment_arms a on a.experiment_id = 'uiux-model-test-2026-12' and a.key = v.arm
  join experiment_metrics m on m.experiment_id = 'uiux-model-test-2026-12' and m.key = v.metric;

-- Findings, each tied to its evidence by title.
insert into experiment_findings (experiment_id, arm_id, kind, statement, evidence_ids)
select 'uiux-model-test-2026-12', (select id from experiment_arms where experiment_id = 'uiux-model-test-2026-12' and key = f.arm), f.kind, f.statement,
       array(select ev.id from experiment_evidence ev where ev.experiment_id = 'uiux-model-test-2026-12' and ev.title = any(f.evidence) order by ev.id)
  from (values
    ('deepseek', 'observation', 'DeepSeek V4.1 Flash produced the best-graded Figma design (59/80) at the lowest cost ($0.70) and reached Figma first (about 94 minutes).', array['DeepSeek V4.1 Flash design', 'Spend per arm from the test''s ledger']),
    ('haiku', 'observation', 'Claude Haiku 5.5 cost about six times as much as DeepSeek ($4.11 against $0.70) for a lower design grade (52/80); about $1 of it went on the specification alone.', array['Claude Haiku 5.5 design', 'Haiku SRS card', 'Spend per arm from the test''s ledger']),
    ('muse-ember', 'observation', 'Muse Ember wrote the best-graded specification (85/100) but its design builder could not return the structured result the build step requires, three times out of three.', array['Muse Ember SRS card', 'Muse Ember builder failures']),
    ('muse-spark', 'observation', 'A cheap "contributor" tier can require that prompts be used for training; such a model cannot run on project data without giving that consent.', array['Muse Spark refused by data policy']),
    (null, 'conclusion', 'DeepSeek V4.1 Flash is the better choice than Claude Haiku 5.5 for the UI/UX design step on quality, cost and speed; the owner made it the step''s default model.', array['DeepSeek V4.1 Flash design', 'Claude Haiku 5.5 design', 'Spend per arm from the test''s ledger', 'Decision: DeepSeek for the UI/UX design step']),
    (null, 'limitation', 'One brief, one run per model: no estimate of run-to-run variance.', array[]::text[]),
    (null, 'limitation', 'Each arm was graded by its own model, so the grades measure each model against its own judgement; they are not on one common scale.', array['DeepSeek V4.1 Flash design', 'Claude Haiku 5.5 design']),
    (null, 'limitation', 'The screens could not be rendered for grading, so every visual metric was capped at 7, and round 3 of grading was cut off by the budget cap in both completed arms.', array['Screens could not be rendered for grading']),
    (null, 'limitation', 'No run of Claude Opus 5.5 (the quality ceiling) on the same brief, and no human review of the two Figma files yet.', array[]::text[]),
    (null, 'limitation', 'Times include waits for human approvals, and costs include failed and retried attempts.', array['Spend per arm from the test''s ledger']),
    (null, 'follow_up', 'Fix screen rendering (font packages), then re-grade both Figma files with one common grader model so the grades share a scale.', array['Screens could not be rendered for grading']),
    (null, 'follow_up', 'Run DeepSeek V4.1 Flash against Claude Opus 5.5 at high effort on three or more briefs, with a common grader, to test whether it reaches Opus quality.', array[]::text[]),
    ('muse-ember', 'follow_up', 'Retry Muse Ember with a design builder that does not need a structured result, since its specification scored highest.', array['Muse Ember builder failures'])
  ) as f(arm, kind, statement, evidence);

insert into theses (id, statement, status, notes) values
  ('cheap-model-uiux', 'A model at least 20 times cheaper than Claude Opus 5.5 can produce UI/UX designs of comparable quality for karant.ai''s UI/UX workflow.', 'proposed', 'Opened 2026-12-10 from the UI/UX model test.');

insert into thesis_evidence (thesis_id, finding_id, stance, note)
select 'cheap-model-uiux', f.id, s.stance, s.note
  from experiment_findings f
  join (values
    ('observation', 'DeepSeek V4.1 Flash produced%', 'qualifies', 'A cheap model beat Haiku, but Opus was not run, so comparability with Opus is untested.'),
    ('limitation', 'No run of Claude Opus 5.5%', 'qualifies', 'The missing comparison is what the thesis needs next.')
  ) as s(kind, pattern, stance, note) on f.kind = s.kind and f.statement like s.pattern
 where f.experiment_id = 'uiux-model-test-2026-12';

commit;

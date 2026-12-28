// The experiment commands (lib/commands/experiments.mjs) with injected
// connections: what a record or a run file is refused for, the order of the
// checks against the database, and what is written.
import assert from "node:assert/strict";
import test from "node:test";
import { checkRecord, checkRuns, experimentsInvalidate, experimentsRecord, experimentsReinstate, experimentsRuns, PROTOCOL_VERSION, recordSql, recordStatements, runStatements } from "../lib/commands/experiments.mjs";

const HASH = "a".repeat(64);
const base = (change = {}) => ({
  experiment: { id: "exp-1", name: "Name", purpose: "Purpose", methodology: "Method" },
  arms: [{ key: "a", label: "A" }, { key: "b", label: "B" }],
  metrics: [{ key: "cost", name: "Cost", direction: "lower_is_better" }],
  ...change,
});
const run = (change = {}) => ({ arm: "a", task: "t1", model: "m", ...change });
const runsOf = (...runs) => ({ experiment: "exp-1", runs });
const refused = (message) => (error) => {
  assert.equal(error.code, "invalid_input");
  assert.match(error.message, message);
  return true;
};

// A connection that answers each query from the first pattern it matches and
// keeps what it was asked.
function connection(answers) {
  const asked = [];
  return {
    asked,
    async query(text, params) {
      asked.push({ text, params });
      const hit = answers.find(([pattern]) => pattern.test(text));
      assert.ok(hit, `no answer for: ${text}`);
      return { rows: typeof hit[1] === "function" ? hit[1](params) : hit[1] };
    },
  };
}

test("a minimal record gets its defaults and only declared parts", () => {
  const record = checkRecord(base());
  assert.equal(record.experiment.status, "planned");
  assert.deepEqual(record.experiment.configuration, {});
  assert.deepEqual(record.arms[0], { key: "a", label: "A", role: "candidate", configuration: {}, status: "planned", status_reason: null });
  assert.equal(record.metrics[0].primary_metric, false);
  assert.deepEqual([record.evidence, record.results, record.findings], [[], [], []]);
});

test("a record that names something it does not declare, or declares it twice, is refused", () => {
  const evidence = [{ title: "Log", kind: "log" }];
  const cases = [
    [{ arms: [{ key: "a", label: "A" }, { key: "a", label: "Again" }] }, /two arms have the same key/],
    [{ evidence: [...evidence, ...evidence] }, /two pieces of evidence have the same title/],
    [{ evidence: [{ ...evidence[0], arm: "c" }] }, /evidence\[0\] names arm "c"/],
    [{ results: [{ arm: "c", metric: "cost", value: 1 }] }, /results\[0\] names arm "c"/],
    [{ results: [{ arm: "a", metric: "speed", value: 1 }] }, /results\[0\] names metric "speed"/],
    [{ results: [{ arm: "a", metric: "cost", value: 1, evidence: "Other" }], evidence }, /results\[0\] names evidence "Other"/],
    [{ results: [{ arm: "a", metric: "cost", value: 1 }, { arm: "a", metric: "cost", value: 2 }] }, /two results for arm a and metric cost/],
    [{ results: [{ arm: "a", metric: "cost" }] }, /results\[0\] needs a value or a value_text/],
    [{ findings: [{ kind: "conclusion", statement: "S", evidence: ["Log", "Other"] }], evidence }, /findings\[0\] names evidence "Other"/],
    [{ metrics: [{ key: "cost", name: "Cost" }] }, /metrics\[0\]\.direction must be one of/],
    [{ arms: { key: "a" } }, /arms must be a list/],
  ];
  for (const [change, message] of cases) assert.throws(() => checkRecord(base(change)), refused(message));
});

test("an experiment that tests a hypothesis names its judge and the current protocol version", () => {
  const record = (configuration) => base({ experiment: { ...base().experiment, hypothesis_id: "h-1", configuration } });
  const judge = { kind: "code", what: "the test suite" };
  assert.throws(() => checkRecord(record(undefined)), refused(/configuration\.judge must say/));
  assert.throws(() => checkRecord(record({ judge: { kind: "guess", what: "x" }, protocol_version: PROTOCOL_VERSION })), refused(/configuration\.judge must say/));
  assert.throws(() => checkRecord(record({ judge: { ...judge, what: " " }, protocol_version: PROTOCOL_VERSION })), refused(/configuration\.judge must say/));
  assert.throws(() => checkRecord(record({ judge })), refused(/protocol_version must be .*got null/));
  assert.throws(() => checkRecord(record({ judge, protocol_version: String(PROTOCOL_VERSION) })), refused(/protocol_version must be/));
  assert.equal(checkRecord(record({ judge, protocol_version: PROTOCOL_VERSION })).experiment.hypothesis_id, "h-1");
});

test("a blank, true or a list is not a number: it is refused, never recorded as 0 or 1", () => {
  for (const value of ["", "  ", true, false, [], "abc"]) {
    assert.throws(() => checkRecord(base({ results: [{ arm: "a", metric: "cost", value }] })), refused(/results\[0\]\.value is not a number/));
    assert.throws(() => checkRuns(runsOf(run({ score: value, grader: "g" }))), refused(/score is from 0 to 1/));
    assert.throws(() => checkRuns(runsOf(run({ cost_usd: value }))), refused(/cost_usd is a number of at least 0/));
    assert.throws(() => checkRuns(runsOf(run({ input_tokens: value }))), refused(/input_tokens is a whole number/));
  }
  // A real zero and a written number are kept; a value left out stays null.
  const [kept] = checkRuns(runsOf(run({ score: 0, grader: "g", cost_usd: "0.25", input_tokens: "12", turns: null }))).runs;
  assert.deepEqual([kept.score, kept.cost_usd, kept.input_tokens, kept.turns, kept.output_tokens], [0, 0.25, 12, null, null]);
});

test("a run's limits: score 0 to 1 with a grader, whole counts, repeat from 1, no run twice", () => {
  assert.equal(checkRuns(runsOf(run({ score: 1, grader: "g" }))).runs[0].score, 1);
  const cases = [
    [[run({ score: 1.01, grader: "g" })], /score is from 0 to 1/],
    [[run({ score: 0.5 })], /has a score: name its grader/],
    [[run({ grader_prompt: HASH })], /names a grader_prompt but has no score/],
    [[run({ score: 1, grader: "g", grader_prompt: "abc" })], /64-character hash/],
    [[run({ cost_usd: -0.01 })], /cost_usd is a number of at least 0/],
    [[run({ turns: 1.5 })], /turns is a whole number/],
    [[run({ repeat: 0 })], /repeat starts at 1/],
    [[run(), run({ repeat: 1 })], /two runs for arm a, task t1, repeat 1/],
    [[run({ run_at: "yesterday" })], /run_at is not a time/],
    [[], /holds no run/],
  ];
  for (const [runs, message] of cases) assert.throws(() => checkRuns(runsOf(...runs)), refused(message));
  const many = (n) => runsOf(...Array.from({ length: n }, (_, i) => run({ repeat: i + 1 })));
  assert.equal(checkRuns(many(5000)).runs.length, 5000);
  assert.throws(() => checkRuns(many(5001)), refused(/at most 5000 runs/));
});

test("the printed SQL quotes text and does not expand a $n inside a value", () => {
  const sql = recordSql([{ text: "insert into t values ($1, $2, $3, $4)", params: ["it's $2", null, 3, true] }]);
  assert.equal(sql, "begin;\ninsert into t values ('it''s $2', null, 3, true);\ncommit;\n");
});

test("each statement has one value for each placeholder, and parts come after what they refer to", () => {
  const record = checkRecord(base({
    evidence: [{ title: "Log", kind: "log", arm: "a" }],
    results: [{ arm: "a", metric: "cost", value: 0, evidence: "Log" }],
    findings: [{ kind: "conclusion", statement: "S", evidence: ["Log"] }],
  }));
  const statements = recordStatements(record);
  const tables = statements.map((s) => s.text.match(/^insert into (\w+)/)[1]);
  assert.deepEqual(tables, ["experiments", "experiment_arms", "experiment_arms", "experiment_metrics", "experiment_evidence", "experiment_results", "experiment_findings"]);
  for (const { text, params } of [...statements, ...runStatements(checkRuns(runsOf(run())))]) {
    const used = new Set([...text.matchAll(/\$(\d+)/g)].map((m) => Number(m[1])));
    assert.deepEqual([...used].sort((x, y) => x - y), params.map((_, i) => i + 1));
  }
});

test("--file: missing, unreadable and not JSON are each refused, for both commands", () => {
  for (const [command, what] of [[experimentsRecord, /--file is required: the experiment record as JSON$/], [experimentsRuns, /--file is required: the runs as JSON$/]]) {
    assert.throws(() => command.parse({ options: { file: " " } }, { readFile: () => assert.fail("nothing to read") }), refused(what));
    assert.throws(() => command.parse({ options: { file: "x" } }, { readFile: () => { throw new Error("no such file"); } }), refused(/could not be read as JSON: no such file/));
    assert.throws(() => command.parse({ options: { file: "x" } }, { readFile: () => "{" }), refused(/could not be read as JSON/));
  }
});

test("runs are checked against the experiment, its arms, and the grader prompts a model judge needs", async () => {
  const check = (runs, { judge = "code", arms = ["a"], stored = [], found = true } = {}) => {
    const external = connection([
      [/select 1 from experiments/, found ? [{}] : []],
      [/select key from experiment_arms/, arms.map((key) => ({ key }))],
      [/from grader_prompts/, stored.map((hash) => ({ hash }))],
      [/from experiments/, [{ kind: judge, judge }]],
    ]);
    return experimentsRuns.check({ external }, checkRuns(runsOf(...runs)));
  };
  const scored = run({ score: 1, grader: "g" });
  assert.equal((await check([run()], { found: false })).code, "not_found");
  assert.match((await check([run(), run({ arm: "z" }), run({ arm: "z", repeat: 2 })])).message, /has no arm z$/);
  assert.equal(await check([scored]), null);
  assert.equal((await check([scored], { judge: "model" })).code, "invalid_input");
  assert.equal(await check([run()], { judge: "model" }), null);
  const prompted = { ...scored, grader_prompt: HASH };
  assert.equal((await check([prompted], { judge: "model" })).code, "not_found");
  assert.equal(await check([prompted], { judge: "model", stored: [HASH] }), null);
});

const validity = (command, options = {}, id = "exp-1") => command.parse({ positional: [id], options: { reason: "r", evidence: "e", "reason-kind": "setup", ...options } });

test("a validity verdict is refused without its parts, or when an experiment would replace itself", () => {
  assert.throws(() => validity(experimentsInvalidate, {}, ""), refused(/name the experiment/));
  assert.throws(() => validity(experimentsInvalidate, { "reason-kind": "mood" }), refused(/--reason-kind is one of/));
  assert.throws(() => validity(experimentsInvalidate, { evidence: " " }), refused(/--evidence is required/));
  assert.throws(() => validity(experimentsInvalidate, { reason: "x".repeat(5001) }), refused(/--reason is longer than 5000/));
  assert.throws(() => validity(experimentsInvalidate, { "superseded-by": "exp-1" }), refused(/cannot replace itself/));
  assert.equal(validity(experimentsReinstate).reasonKind, null);
});

test("a verdict needs a recorded experiment, arm and replacement, and is not given twice", async () => {
  const check = (command, options, { known = ["exp-1"], arms = ["a"], verdict = null } = {}) => {
    const external = connection([
      [/from experiments /, ([id]) => (known.includes(id) ? [{}] : [])],
      [/from experiment_arms/, ([, key]) => (arms.includes(key) ? [{}] : [])],
      [/from experiment_validity /, verdict ? [{ verdict }] : []],
    ]);
    return command.check({ external }, validity(command, options));
  };
  assert.equal((await check(experimentsInvalidate, {}, { known: [] })).code, "not_found");
  assert.match((await check(experimentsInvalidate, { arm: "z" })).message, /has no arm z$/);
  assert.match((await check(experimentsInvalidate, { "superseded-by": "exp-2" })).message, /exp-2 is not recorded/);
  assert.equal(await check(experimentsInvalidate, { arm: "a" }), null);
  assert.deepEqual(await check(experimentsInvalidate, { arm: "a" }, { verdict: "invalid" }), { code: "exists", message: "arm a of exp-1 is already invalid" });
  // An experiment with no verdict yet counts as valid.
  assert.deepEqual(await check(experimentsReinstate, {}), { code: "exists", message: "exp-1 is already valid" });
});

test("a verdict is written with who it was for and its acted-for record", async () => {
  const external = connection([[/insert into experiment_validity_events/, [{ recorded_at: "2026-12-21T10:00:00Z" }]]]);
  const args = validity(experimentsInvalidate, { arm: "a", "superseded-by": "exp-2" });
  await experimentsInvalidate.apply(external, args, { recordId: "rec-1", person: { provider: "orgbrain", tenant: "", externalId: "u1" } });
  assert.deepEqual(external.asked[0].params, ["exp-1", "a", "invalid", "setup", "r", "e", "exp-2", "orgbrain:u1", "rec-1"]);
  assert.deepEqual(experimentsInvalidate.result(args), { invalidated: { experiment: "exp-1", arm: "a", reasonKind: "setup", supersededBy: "exp-2", at: "2026-12-21T10:00:00.000Z" } });
});

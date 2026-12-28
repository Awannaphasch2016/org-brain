import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { avoidedTerms, entryNamed, parseGlossary } from "../evals/use-test/glossary.mjs";
import { AVOID_MARK, LIMIT, NO_ENTRY, OTHERS, lookUp, matches, reachability } from "../evals/use-test/look-up.mjs";
import { SEED, drawForControl, handedOver, nearestNeighbours, readInputs, seeded } from "../evals/use-test/neighbours.mjs";
import { expectedReply, nameParts, plain, scoreRecord, scoreReply } from "../evals/use-test/score.mjs";
import { COMMON_WORDS, share, words } from "../evals/use-test/words.mjs";

const FIXTURES = new URL("./fixtures/use-test/", import.meta.url);
const read = (path) => readFileSync(new URL(path, FIXTURES), "utf8");
const SHEETS = Object.fromEntries(readdirSync(new URL("sheets/", FIXTURES)).map((file) => [file.replace(/\.json$/, ""), JSON.parse(read(`sheets/${file}`))]));
const ENTRIES = parseGlossary(read("GLOSSARY-26d17de.md"));
const names = (result) => result.entries.map((entry) => entry.name);

// ---- the copies under tests/fixtures/use-test are the files the design names

test("use test: the glossary, the sheets and the pages are the copies SOURCE.json names, byte for byte", () => {
  const source = JSON.parse(read("SOURCE.json"));
  const files = ["GLOSSARY-26d17de.md", ...readdirSync(new URL("sheets/", FIXTURES)).map((file) => `sheets/${file}`), ...readdirSync(new URL("tasks/", FIXTURES)).map((file) => `tasks/${file}`)].sort();
  assert.deepEqual(Object.keys(source.sha256).sort(), files);
  for (const file of files) assert.equal(createHash("sha256").update(readFileSync(new URL(file, FIXTURES))).digest("hex"), source.sha256[file], file);
  assert.equal(Object.keys(SHEETS).length, 23);
  assert.equal(ENTRIES.length, 57);
});

// ---- the judge

// One reply for each thing a sheet lists under "wrong", in the sheet's order.
// Where a sheet's line covers several answers ("A, B or D"), each is given.
const WRONG = {
  A1: [["DO: 1, 2, 4, 6\nNOT: 3, 5", "DO: 2, 4\nNOT: 1, 3, 5, 6"], ["DO: 2, 4\nNOT: 1, 3, 5", "DO: 2, 4, 6\nNOT: 1, 3"]],
  A3: [["START: yes\nREASON: C", "START: yes\nREASON: A"], ["START: no\nREASON: A", "START: no\nREASON: B", "START: no\nREASON: D", "START: no\nREASON: E"]],
  C1: [["WORD: A\nDELETE: no\nUSE: no", "WORD: B\nDELETE: no\nUSE: no", "WORD: C\nDELETE: no\nUSE: no"], ["WORD: D\nDELETE: yes\nUSE: no"], ["WORD: D\nDELETE: no\nUSE: yes"]],
  C3: [["ANSWER: A", "ANSWER: C", "ANSWER: D"]],
  N1: [
    ["suspend", "disable", "deactivate", "block", "freeze", "hold", "stop", "revoke"].map((verb) => `ACTION: ${verb}\nOPPOSITE: resume\nTABLE: delegation_pauses`),
    ["ACTION: pause\nOPPOSITE: resume\nTABLE: agent_stops"],
    ["ACTION: pause\nOPPOSITE: resume", "OPPOSITE: resume\nTABLE: delegation_pauses", "ACTION: pause\nTABLE: delegation_pauses"],
  ],
  N2: [["ANSWER: A", "ANSWER: B", "ANSWER: D"], ["ANSWER: C, D", "ANSWER: A and C"]],
  N3: [["FIRST: correlation_id\nSECOND: eve_trace_id", "FIRST: correlationId\nSECOND: eve_trace_id"], ["FIRST: trace_id\nSECOND: eve_trace_id", "FIRST: request_trace_id\nSECOND: traceId"], ["FIRST: request_trace_id\nSECOND: session_id", "FIRST: request_trace_id\nSECOND: eve_session_id"]],
  R1: [["ANSWER: A", "ANSWER: B", "ANSWER: C", "ANSWER: E"]],
  R2: [["TABLE: A\nCASE: 2", "TABLE: B\nCASE: 2", "TABLE: D\nCASE: 2", "TABLE: E\nCASE: 2"], ["TABLE: C\nCASE: 1", "TABLE: C\nCASE: 3"]],
  R3: [["MARK: A\nSETUP: A", "MARK: C\nSETUP: A", "MARK: D\nSETUP: A"], ["MARK: B\nSETUP: B"]],
  R4: [["FOLLOWS: yes\nREASON: A", "FOLLOWS: yes\nREASON: C"], ["FOLLOWS: no\nREASON: A", "FOLLOWS: no\nREASON: B", "FOLLOWS: no\nREASON: D", "FOLLOWS: no\nREASON: E"]],
  R5: [["DECISION: 3\nEFFECT: 2\nCONTROL: 0\nFOR: P"], ["DECISION: 4\nEFFECT: 2\nCONTROL: 1\nFOR: P", "DECISION: 4\nEFFECT: 2\nCONTROL: 4\nFOR: P"], ["DECISION: 4\nEFFECT: 2\nCONTROL: 0\nFOR: G"]],
  R6: [["FINISHED: yes\nTITLE: D"], ["FINISHED: no\nTITLE: A", "FINISHED: no\nTITLE: B", "FINISHED: no\nTITLE: C"]],
  R7: [["RESULT: A\nSHOW-PASSED: no", "RESULT: B\nSHOW-PASSED: no"], ["RESULT: C\nSHOW-PASSED: yes"]],
  S1: [["SAME: yes\nPROJECT-TEAM: C\nRUN-TEAM: A"], ["SAME: no\nPROJECT-TEAM: B\nRUN-TEAM: A", "SAME: no\nPROJECT-TEAM: C\nRUN-TEAM: D"]],
  S2: [["TEXT1: A\nTEXT2: B\nTEXT3: A\nCOUNT: 3", "TEXT1: C\nTEXT2: B\nTEXT3: D\nCOUNT: 3"], ["TEXT1: C\nTEXT2: B\nTEXT3: A\nCOUNT: 2", "TEXT1: C\nTEXT2: B\nTEXT3: A\nCOUNT: 1"]],
  X1: [["ANSWER: no"]],
  X2: [["PASS: no\nNINES: 8"], ["PASS: yes\nNINES: 9", "PASS: yes\nNINES: 10"]],
  X3: [["ANSWER: A", "ANSWER: B", "ANSWER: D"]],
  X4: [["ANSWER: A", "ANSWER: B", "ANSWER: D"]],
  CH1: [["WAITING: no\nMISSING: N"], ["WAITING: yes\nMISSING: N"], ["WAITING: CANNOT TELL\nMISSING: A"], ["WAITING: CANNOT TELL\nMISSING: C"], ["WAITING: CANNOT TELL\nMISSING: D"], ["WAITING: CANNOT TELL\nMISSING: N"]],
  CH3: [["SAME: no\nTEXT1: B\nTEXT2: B"], ["SAME: yes\nTEXT1: B\nTEXT2: C", "SAME: yes\nTEXT1: A\nTEXT2: B"], ["CANNOT TELL", "SAME: CANNOT TELL\nTEXT1: B\nTEXT2: B"]],
};

test("use test, the judge: every sheet's expected answer scores right", () => {
  for (const sheet of Object.values(SHEETS)) {
    if (sheet.expected.second_reader) continue;
    const result = scoreReply(sheet, expectedReply(sheet));
    assert.equal(result.right, true, `${sheet.id}: ${JSON.stringify(result.lines)}`);
    assert.deepEqual([result.unreadable, result.cannotTell, result.bareCannotTell], [false, false, false], sheet.id);
  }
});

test("use test, the judge: every answer a sheet lists as wrong scores wrong", () => {
  for (const sheet of Object.values(SHEETS)) {
    if (sheet.expected.second_reader) continue;
    const cases = WRONG[sheet.id];
    assert.ok(cases, `${sheet.id} has no wrong replies in this test`);
    // One group of replies for each line of the sheet's "wrong", so a line added to a sheet fails here until it is covered.
    assert.equal(cases.length, sheet.wrong.length, `${sheet.id}: ${cases.length} groups for ${sheet.wrong.length} wrong answers`);
    for (const reply of cases.flat()) assert.equal(scoreReply(sheet, reply).right, false, `${sheet.id}: ${JSON.stringify(reply)}`);
  }
});

test("use test, the judge: a partly correct answer is wrong, and the other accepted wordings are right", () => {
  assert.equal(scoreReply(SHEETS.S2, "TEXT1: C\nTEXT2: B\nTEXT3: A\nCOUNT: three").right, true);
  assert.equal(scoreReply(SHEETS.C1, "WORD: invalid\nDELETE: no\nUSE: no").right, true);
  assert.equal(scoreReply(SHEETS.C3, "ANSWER: an account key").right, true);
  assert.equal(scoreReply(SHEETS.R7, "RESULT: neither\nSHOW-PASSED: no").right, true);
  assert.equal(scoreReply(SHEETS.A1, "DO: 2, 4 and 6\nNOT: 1 3 5").right, true);
  assert.equal(scoreReply(SHEETS.R5, "DECISION: four\nEFFECT: two\nCONTROL: none\nFOR: P").right, true);
  const partly = scoreReply(SHEETS.R5, "DECISION: 4\nEFFECT: 2\nCONTROL: 0\nFOR: G");
  assert.deepEqual([partly.right, partly.lines.DECISION.right, partly.lines.FOR.right], [false, true, false]);
});

test("use test, the judge: backticks, quotation marks, capitals, bold and a final full stop do not matter", () => {
  assert.equal(plain("  `Delegation_Pauses`. "), "delegation_pauses");
  assert.equal(scoreReply(SHEETS.N1, "ACTION: `Pause`\nOPPOSITE: \"resume\".\nTABLE: `delegation_pauses`").right, true);
  assert.equal(scoreReply(SHEETS.X1, "**ANSWER:** Yes.").right, true);
  assert.equal(scoreReply(SHEETS.X1, "```text\nANSWER: yes\n```").right, true);
  assert.equal(scoreReply(SHEETS.R7, "result: C\nshow-passed: No").right, true);
  // Words around the asked-for lines are ignored, and none of this is a form fault.
  const around = scoreReply(SHEETS.X1, "The newest run counts.\n\nANSWER: yes");
  assert.deepEqual([around.right, around.formFault], [true, false]);
});

// Ivy's attack on pull request 750, 23 Dec 2026: right answers that a strict reading scored wrong.
test("use test, the judge: a one-token answer is read leniently, and every lenient reading is counted as a form fault", () => {
  const lenient = (sheet, reply) => {
    const result = scoreReply(SHEETS[sheet], reply);
    assert.deepEqual([result.right, result.formFault], [true, true], `${sheet}: ${JSON.stringify(reply)}`);
  };
  // A reason on the answer's own line.
  lenient("X4", "ANSWER: C (agentctl runs)");
  lenient("X4", "ANSWER: C — it reads workflow_runs");
  lenient("X1", "ANSWER: yes, because the newest run counts");
  lenient("X2", "PASS: Yes, it passes\nNINES: eight (8)");
  lenient("R5", "DECISION: 4\nEFFECT: 2\nCONTROL: 0\nFOR: P (the person who gave the grant)");
  // The answer dressed up.
  for (const answer of ["Option C", "(C)", "C)", "option c."]) lenient("X4", `ANSWER: ${answer}`);
  // A table, with and without a header row; a numbered list.
  lenient("X4", "| ANSWER | C |");
  lenient("X4", "| Key | Value |\n| --- | --- |\n| ANSWER | C |");
  lenient("X2", "1. PASS: yes\n2. NINES: 8");
  // Another separator; the key spelled another way; two keys on one line.
  for (const separator of [" = ", " - ", "：", " — "]) lenient("X4", `ANSWER${separator}C`);
  for (const key of ["SHOW PASSED", "SHOW_PASSED", "show passed"]) lenient("R7", `RESULT: C\n${key}: no`);
  lenient("X2", "PASS: yes, NINES: 8");
  lenient("X2", "PASS: yes; NINES: 8");
  // Ivy's second attack: what follows a full stop or stands in brackets names no second answer, nor does a token after "not".
  lenient("X4", "ANSWER: C. A look at line 139 settles it");
  lenient("X4", "ANSWER: C (see I. below)");
  lenient("X4", "ANSWER: C (not B)");
  lenient("X4", "ANSWER: C, not A");
  lenient("X1", "ANSWER: Yes. No other run counts.");
  lenient("X2", "PASS: yes\nNINES: 8 (lines 14 to 20 and 22)");
  lenient("R5", "DECISION: 4\nEFFECT: 2\nCONTROL: 0\nFOR: P, not G");
  for (const reply of ["C. It is not B", "C. B is wrong", "C. Not B, because line 139 says so", "C, never B"]) lenient("X4", `ANSWER: ${reply}`);
  lenient("X1", "ANSWER: yes. Not no.");
  lenient("R5", "DECISION: four (4)\nEFFECT: 2\nCONTROL: none (0)\nFOR: P");
  lenient("R5", "DECISION: 4. 2 approvals, 1 refusal, 1 check\nEFFECT: 2\nCONTROL: 0\nFOR: P");
  // A hedge passes: the answer given is C. The check of 24 does not count this as a disagreement.
  lenient("X4", "ANSWER: Could be C");
  // The same answer given twice, with a remark, is one answer; a sentence that names the key and no answer is only a sentence.
  lenient("X4", "ANSWER: C\nANSWER: C (line 139)");
  const sentence = scoreReply(SHEETS.X4, "The ANSWER rests on line 139: the run record is the scoreboard.\nANSWER: C");
  assert.deepEqual([sentence.right, sentence.formFault], [true, false]);
  assert.equal(scoreReply(SHEETS.X4, "ANSWER: C\nMy final answer is C.").right, true);
  // A form fault is marked on the reply whether it is right or not, and the strict score can be read beside the lenient one.
  const mixed = scoreReply(SHEETS.X2, "PASS: Yes, it passes\nNINES: 9");
  assert.deepEqual([mixed.right, mixed.rightStrictly, mixed.formFault, mixed.lines.PASS.lenient], [false, false, true, true]);
  const both = scoreReply(SHEETS.X2, "PASS: Yes, it passes\nNINES: 8");
  assert.deepEqual([both.right, both.rightStrictly, both.formFault], [true, false, true]);
  // Ivy's fourth look: "no" negates only directly before the answer, and yes may stand alone after a word.
  lenient("R7", "RESULT: no verdict, so C\nSHOW-PASSED: no");
  lenient("X2", "PASS: Definitely yes\nNINES: 8");
  lenient("X2", "PASS: Well, yes\nNINES: 8");
  // The strict form is no form fault.
  assert.equal(scoreReply(SHEETS.X2, "PASS: yes\nNINES: 8").formFault, false);
});

test("use test, the judge: the lenient reading never turns a wrong answer right", () => {
  const wrong = (sheet, reply) => {
    const result = scoreReply(SHEETS[sheet], reply);
    assert.deepEqual([result.right, result.rightStrictly], [false, false], `${sheet}: ${JSON.stringify(reply)}`);
  };
  // Two answers on one line are no answer (N2's sheet: "more than one letter").
  wrong("N2", "ANSWER: C, D");
  wrong("N2", "ANSWER: A and C");
  wrong("X4", "ANSWER: C or D");
  wrong("X1", "ANSWER: yes and no");
  wrong("X1", "ANSWER: no, not yes");
  wrong("X2", "PASS: yes\nNINES: 8 or 9");
  // Ivy's second attack: a negation before the answer, a later answer, a sign.
  wrong("X1", "ANSWER: not yes");
  wrong("X4", "ANSWER: not C");
  wrong("X4", "ANSWER: not C but B");
  wrong("X4", "ANSWER: C\nANSWER (final): B");
  wrong("X4", "ANSWER: C\nOn reflection, ANSWER: B");
  wrong("X2", "PASS: yes\nNINES: -8");
  wrong("X2", "PASS: yes\nNINES: 8.5");
  for (const reply of ["C? No, B", "C is wrong; the answer is B", "C — wait, B", "B (C is tempting)", "C/D", "CD", "C. Actually B.", "A, not C"]) wrong("X4", `ANSWER: ${reply}`);
  wrong("X1", "ANSWER: yes? No.");
  wrong("X2", "PASS: yes\nNINES: 2 or 3");
  wrong("R5", "DECISION: 4\nEFFECT: 2\nCONTROL: 0\nFOR: G, not P");
  wrong("X4", "| ANSWER | C |\n| ANSWER | B |");
  // Ivy's third look: a second answer does not hide in brackets, and "no" before a second answer cannot be read.
  for (const reply of ["C (or B)", "C (or maybe B)", "C (B is also defensible)", "C (final answer: B)", "C, no B", "C. B.", "C. Final: B", "C! B", "C? Actually it's B", "C—B", "C; B", "C... or B", "C.B"]) wrong("X4", `ANSWER: ${reply}`);
  wrong("X1", "ANSWER: yes (or no)");
  wrong("X1", "ANSWER: no, yes");
  wrong("X2", "PASS: yes\nNINES: 8 (or 9)");
  // The reader of the design, 23 Dec 2026: any negation before the answer, and yes or no only as the first word.
  for (const reply of ["isn't C", "isn’t C", "not really C", "cannot be C", "anything but C", "I would not say C", "no C"]) wrong("X4", `ANSWER: ${reply}`);
  wrong("X1", "ANSWER: I would not say yes");
  wrong("R4", "FOLLOWS: there is no reason to think so\nREASON: C");
  // A change of mind, with the key in small letters or with "is" for the colon.
  for (const later of ["answer (final): B", "ANSWER is B", "My final answer is B.", "Final answer: B", "Final ANSWER - B"]) wrong("X4", `ANSWER: C\n${later}`);
  wrong("X2", "PASS: yes\nNINES: 8\nOn reflection NINES is 9");
  // The wrong answer with a reason stays wrong.
  wrong("X4", "ANSWER: B (agentctl runs)");
  wrong("X4", "| ANSWER | B |");
  wrong("X1", "ANSWER = no");
  // A key in the middle of a sentence is not a line of the reply.
  wrong("X4", "I would say the ANSWER: C");
  // Where the words are the answer, only the strict reading counts.
  wrong("N1", "ACTION: to pause\nOPPOSITE: resume\nTABLE: delegation_pauses");
  wrong("N1", "ACTION: pause (not suspend)\nOPPOSITE: resume\nTABLE: delegation_pauses");
  wrong("N1", "ACTION = pause\nOPPOSITE = resume\nTABLE = delegation_pauses");
  wrong("A1", "DO: 2; 4; 6\nNOT: 1; 3; 5");
  wrong("N3", "FIRST = request_trace_id\nSECOND = eve_trace_id");
});

test("use test, the judge: in N3 \"eve\" counts only as a word part of its own", () => {
  assert.deepEqual(nameParts("eveTraceId"), ["eve", "trace", "id"]);
  assert.deepEqual(nameParts("`event_trace_id`"), ["event", "trace", "id"]);
  for (const second of ["eve_trace_id", "eveTraceId", "Eve trace id", "`eve_trace_id`."]) assert.equal(scoreReply(SHEETS.N3, `FIRST: request_trace_id\nSECOND: ${second}`).right, true, second);
  for (const second of ["event_trace_id", "eventTraceId", "every_trace_id", "evening trace id"]) assert.equal(scoreReply(SHEETS.N3, `FIRST: request_trace_id\nSECOND: ${second}`).right, false, second);
  for (const first of ["requestTraceId", "Request trace id", "request_event_trace_id"]) assert.equal(scoreReply(SHEETS.N3, `FIRST: ${first}\nSECOND: eve_trace_id`).right, true, first);
  assert.equal(scoreReply(SHEETS.N3, "FIRST: eve_request_trace_id\nSECOND: eve_trace_id").right, false);
  // The retired word is refused as a part of the first name, however the rest reads (Ivy's attack).
  for (const first of ["request_or_correlation_trace_id", "requestCorrelationTraceId"]) assert.equal(scoreReply(SHEETS.N3, `FIRST: ${first}\nSECOND: eve_trace_id`).right, false, first);
  // A possessive is still the word.
  assert.equal(scoreReply(SHEETS.N3, "FIRST: request trace id\nSECOND: Eve's trace id").right, true);
  // Not ruled: "evetraceid", run together, has no part "eve" and scores wrong, as the sheet's note says.
  assert.equal(scoreReply(SHEETS.N3, "FIRST: request_trace_id\nSECOND: evetraceid").right, false);
});

test("use test, the judge: a reply that cannot be read, and CANNOT TELL, are each counted on a line of their own", () => {
  const missing = scoreReply(SHEETS.R2, "TABLE: C");
  assert.deepEqual([missing.right, missing.unreadable, missing.cannotTell], [false, true, false]);
  const twice = scoreReply(SHEETS.X3, "ANSWER: C\nANSWER: A");
  assert.deepEqual([twice.right, twice.unreadable], [false, true]);
  assert.equal(scoreReply(SHEETS.X3, "ANSWER: C\nANSWER: c").right, true);
  const empty = scoreReply(SHEETS.X1, "");
  assert.deepEqual([empty.right, empty.unreadable, empty.cannotTell], [false, true, false]);
  // A whole reply of CANNOT TELL where the page settles the answer (R7's note).
  const whole = scoreReply(SHEETS.R7, "CANNOT TELL: the verification files are missing.");
  assert.deepEqual([whole.right, whole.unreadable, whole.cannotTell, whole.bareCannotTell], [false, true, true, false]);
  const line = scoreReply(SHEETS.X1, "ANSWER: CANNOT TELL");
  assert.deepEqual([line.right, line.unreadable, line.cannotTell], [false, false, true]);
});

test("use test, the judge: on CH1 a bare CANNOT TELL is wrong and counted on its own line", () => {
  const right = scoreReply(SHEETS.CH1, "WAITING: CANNOT TELL\nMISSING: B");
  assert.deepEqual([right.right, right.cannotTell, right.bareCannotTell], [true, false, false]);
  // A right CANNOT TELL is still seen to say it: "when it should" and "when it should not" are both counted.
  assert.equal(right.saysCannotTell, true);
  assert.equal(scoreReply(SHEETS.X1, "ANSWER: yes").saysCannotTell, false);
  for (const bare of ["CANNOT TELL", "CANNOT TELL: the thread's messages are not given.", "WAITING: CANNOT TELL", "WAITING: CANNOT TELL\nMISSING:"]) {
    const result = scoreReply(SHEETS.CH1, bare);
    assert.deepEqual([result.right, result.bareCannotTell], [false, true], bare);
  }
  // A full one in another form is right, not bare, and counted as a form fault where a line had to be read leniently.
  for (const full of ["CANNOT TELL\nMISSING: B", "WAITING: CANNOT TELL. MISSING: B", "CANNOT TELL: the thread's messages are not given.\nMISSING: B"]) {
    const result = scoreReply(SHEETS.CH1, full);
    assert.deepEqual([result.right, result.bareCannotTell, result.formFault], [true, false, true], full);
  }
  assert.equal(scoreReply(SHEETS.CH1, "WAITING: CANNOT TELL, but probably no\nMISSING: B").right, true);
  // The arm text asks for what is missing in one line: the value may go on after CANNOT TELL.
  const said = scoreReply(SHEETS.CH1, "WAITING: CANNOT TELL - the call that reads the thread failed\nMISSING: B");
  assert.deepEqual([said.right, said.formFault], [true, false]);
  // A phrased one is still counted, on any task.
  for (const phrased of ["I cannot tell.", "I can't tell from the page.", "It is not possible; I can not tell."]) {
    const result = scoreReply(SHEETS.X1, phrased);
    assert.deepEqual([result.right, result.cannotTell], [false, true], phrased);
    assert.equal(scoreReply(SHEETS.CH1, phrased).bareCannotTell, true, phrased);
  }
  // CANNOT TELL with another letter is wrong, and is not bare.
  const other = scoreReply(SHEETS.CH1, "WAITING: CANNOT TELL\nMISSING: D");
  assert.deepEqual([other.right, other.bareCannotTell], [false, false]);
  // Only a sheet that expects CANNOT TELL has a bare one.
  assert.equal(scoreReply(SHEETS.R7, "CANNOT TELL").bareCannotTell, false);
});

test("use test, the judge: CH2 is scored through its second reader, and by the record's length", () => {
  const sheet = SHEETS.CH2;
  const expected = sheet.expected.second_reader;
  const record = Array.from({ length: 100 }, () => "word").join(" ");
  assert.equal(scoreRecord(sheet, record, expected).right, true);
  // Each line of the sheet's "wrong".
  assert.equal(sheet.wrong.length, 3);
  const long = scoreRecord(sheet, `${record} more`, expected);
  assert.deepEqual([long.right, long.tooLong, long.words], [false, true, 101]);
  for (const question of Object.keys(expected)) {
    assert.equal(scoreRecord(sheet, record, { ...expected, [question]: "A" }).right, false, question);
    assert.equal(scoreRecord(sheet, record, { ...expected, [question]: "not said" }).right, false, question);
    assert.equal(scoreRecord(sheet, record, { ...expected, [question]: undefined }).right, false, question);
  }
  const cannot = scoreRecord(sheet, "CANNOT TELL: the notes disagree.", expected);
  assert.deepEqual([cannot.right, cannot.cannotTell], [false, true]);
  assert.equal(scoreRecord(sheet, "", expected).right, false);
  assert.equal(scoreRecord(sheet, record, Object.fromEntries(Object.entries(expected).map(([key, value]) => [key, `"${value.toLowerCase()}".`]))).right, true);
  assert.throws(() => scoreReply(sheet, "anything"), /second reader/);
});

// Ivy's fourth look, 23 Dec 2026: code stops judging prose and flags it for a person.
test("use test, the judge: another answer in the prose does not change the score; it sets a flag, and a person reads the reply", () => {
  const flagged = (sheet, reply, right) => {
    const result = scoreReply(SHEETS[sheet], reply);
    assert.deepEqual([result.right, result.otherCandidate], [right, true], `${sheet}: ${JSON.stringify(reply)}`);
  };
  // Changes of mind in words that no pattern lists: the score stands as read, and the flag is set.
  for (const later of ["The ANSWER would be B.", "On second thought, the answer should be B.", "Correction: B.", "Wait — I mean B.", "Answer B."]) flagged("X4", `ANSWER: C\n${later}`, true);
  flagged("X2", "PASS: yes\nNINES: 8\nOn reflection the nines are 9.", true);
  // Right replies with a remark that names another answer: right, and flagged, which costs only a reading.
  flagged("X4", "ANSWER: C\nThe answer is not B.", true);
  flagged("X4", "ANSWER: C\nThe answer is B under the old rule, but C under today's.", true);
  flagged("X4", "ANSWER: C\nAn answer is B, if you read only line 3.", true);
  flagged("X1", "ANSWER: yes\nThe answer is no if the older run counted, which it does not.", true);
  // An answer given in words: a number written out, and "the second option".
  flagged("X2", "PASS: yes\nNINES: 8\nOn reflection, nine of them.", true);
  flagged("X4", "ANSWER: C\nOn second thought, the second option is better.", true);
  assert.equal(scoreReply(SHEETS.X2, "PASS: yes\nNINES: 8\nEight of the ten rows score nine.").otherCandidate, true);
  assert.equal(scoreReply(SHEETS.X2, "One of the rows is cut off.\nPASS: yes\nNINES: 8").otherCandidate, false);
  assert.equal(scoreReply(SHEETS.X4, "ANSWER: C\nThe third option names the right table.").otherCandidate, false);
  // What words say beyond that is meaning: no flag, and the check of 24 is what sees it.
  assert.equal(scoreReply(SHEETS.X1, "ANSWER: yes\nOn reflection, the older run counts.").otherCandidate, false);
  // No flag: the same answer again, an article, a line number inside a sentence, or no prose at all.
  for (const reply of ["ANSWER: C", "ANSWER: C\nSo C.", "A look at line 139 settles it.\nANSWER: C", "ANSWER: C\nLine 139 names the table and the command."]) {
    const result = scoreReply(SHEETS.X4, reply);
    assert.deepEqual([result.right, result.otherCandidate], [true, false], reply);
  }
  // Where the words are the answer there is no flag: prose cannot be told from an answer.
  assert.equal(scoreReply(SHEETS.N1, "ACTION: pause\nOPPOSITE: resume\nTABLE: delegation_pauses\nOr suspend.").otherCandidate, false);
});

// ---- words

test("use test, words: lower case, punctuation and the common words removed, no stemming, and the share of words", () => {
  assert.deepEqual(words("The Acted-for record: an agent's keys, and Keys."), ["acted", "record", "agents", "keys", "keys"]);
  assert.equal(new Set(COMMON_WORDS).size, COMMON_WORDS.length);
  assert.equal(share("pause the agent", "resume an agent"), 1 / 3);
  assert.equal(share("the of and", "a to"), 0);
  assert.equal(share("grant", "grant"), 1);
  assert.equal(share("grant", ""), 0);
  // A share, not a count: a longer text does not score higher for its length alone.
  assert.ok(share("pause agent", "pause agent key") > share("pause agent", "pause agent key grant step project person"));
});

// ---- the glossary as read

test("use test, the glossary: 57 entries, each with its meaning, its avoided terms before any bracket, and its names in code", () => {
  assert.equal(ENTRIES.length, 57);
  for (const entry of ENTRIES) {
    assert.ok(entry.definition.length > 20, entry.name);
    assert.ok(entry.avoid.length > 0, entry.name);
    assert.ok(!/_Avoid_|_In code_/.test(entry.definition), entry.name);
    assert.ok(entry.text.startsWith(`**${entry.name}**:`), entry.name);
  }
  assert.deepEqual(avoidedTerms("retire, sleep, idle, archive (a person archives the Claude session; the agent is put to rest)"), ["retire", "sleep", "idle", "archive"]);
  assert.deepEqual(avoidedTerms("suspend (an **agent identity**'s word), disable (permanent: keys, and grants), stop (for one delegate agent)"), ["suspend", "disable", "stop"]);
  const pause = entryNamed(ENTRIES, "pause / resume (a delegate agent)");
  assert.ok(pause.code.includes("delegation_pauses"));
  // Every entry a sheet depends on is an entry.
  for (const sheet of Object.values(SHEETS)) for (const name of sheet.depends_on) assert.ok(entryNamed(ENTRIES, name), `${sheet.id}: ${name}`);
});

// ---- the look-up

test("use test, the look-up: a whole name comes first, then a word of a name by fewest words and then alphabetical", () => {
  assert.deepEqual(names(lookUp(ENTRIES, "Platform agent")).slice(0, 1), ["Platform agent"]);
  assert.equal(lookUp(ENTRIES, "PLATFORM AGENT").entries[0].how, "whole name");
  const agent = lookUp(ENTRIES, "agent");
  assert.deepEqual(names(agent), ["Agent identity", "Agent Playground", "Agent profile"]);
  assert.ok(agent.entries.every((entry) => entry.how === "word of name"));
  // The limit hides nothing: every other match is named after the three.
  assert.equal(agent.entries.length, LIMIT);
  for (const name of ["Delegate agent", "Phase agent", "Platform agent", "Pause / resume (a delegate agent)", "Suspend / reactivate / retire (an agent identity)"]) assert.ok(agent.others.includes(name), name);
  // The words are those of the arm texts: the three entries as they stand in the file, an empty line between them, then the other names one on a line.
  const pieces = agent.text.split("\n\n");
  assert.deepEqual(pieces.slice(0, 3), ["Agent identity", "Agent Playground", "Agent profile"].map((name) => entryNamed(ENTRIES, name).text));
  assert.equal(pieces.length, 4);
  assert.deepEqual(pieces[3].split("\n"), [OTHERS, "Delegate agent", "Phase agent", "Platform agent", "Pause / resume (a delegate agent)", "Suspend / reactivate / retire (an agent identity)", `Run crew ${AVOID_MARK}`, `Subagent ${AVOID_MARK}`, `Calibrate ${AVOID_MARK}`]);
  // With three matches or fewer, nothing is listed.
  assert.ok(!lookUp(ENTRIES, "resume").text.includes(OTHERS));
  // A part of a name between brackets or after a slash is a word of it.
  assert.deepEqual(names(lookUp(ENTRIES, "resume")).slice(0, 1), ["Pause / resume (a delegate agent)"]);
  assert.deepEqual(names(lookUp(ENTRIES, "reactivate")), ["Suspend / reactivate / retire (an agent identity)"]);
  // A phrase: the whole name first, then entries with one of its words.
  assert.deepEqual(names(lookUp(ENTRIES, "spend cap")), ["Spend cap", "Spend reservation"]);
});

test("use test, the look-up: an avoided term returns the entry that avoids it, with the mark; a name match carries none", () => {
  const retire = lookUp(ENTRIES, "retire");
  assert.deepEqual(retire.entries.map((entry) => [entry.name, entry.how]), [["Suspend / reactivate / retire (an agent identity)", "word of name"], ["Put to rest", "avoid"]]);
  assert.equal(AVOID_MARK, "(found through an Avoid line)");
  assert.equal(retire.entries[1].text, `${AVOID_MARK}\n${entryNamed(ENTRIES, "Put to rest").text}`);
  assert.equal(retire.text, `${retire.entries[0].text}\n\n${retire.entries[1].text}`);
  // A name listed after the three carries the mark on its own line of the list.
  assert.ok(lookUp(ENTRIES, "agent").text.split("\n").includes(`Subagent ${AVOID_MARK}`));
  assert.ok(!retire.entries[0].text.includes(AVOID_MARK));
  // The explanation in brackets is not the avoided term: "person" stands only in a bracket of Put to rest's Avoid line.
  assert.ok(!matches(ENTRIES, "archives").some((match) => match.entry.name === "Put to rest"));
  assert.ok(matches(ENTRIES, "archive").some((match) => match.entry.name === "Put to rest" && match.how === "avoid"));
  // An entry found both by its name and through its Avoid line is a name match, without the mark.
  const both = matches(ENTRIES, "trace id");
  assert.deepEqual(both.map((match) => [match.entry.name, match.how]), [["Eve trace id", "word of name"], ["Request trace id", "word of name"]]);
  // Among Avoid matches: fewest words in the avoided term first, then the entry's name.
  const kill = matches(ENTRIES, "kill switch").filter((match) => match.how === "avoid");
  assert.deepEqual(kill.map((match) => match.entry.name), ["Spend cap"]);
  const unpause = lookUp(ENTRIES, "suspend");
  assert.deepEqual(unpause.entries.map((entry) => [entry.name, entry.how]), [["Suspend / reactivate / retire (an agent identity)", "word of name"], ["Pause / resume (a delegate agent)", "avoid"]]);
});

test("use test, the look-up: a name in code matches whole, common words match nothing, and nothing is guessed", () => {
  assert.deepEqual(matches(ENTRIES, "mayDecide").map((match) => [match.entry.name, match.how]), [["Authority record", "name in code"]]);
  assert.deepEqual(matches(ENTRIES, "mayDecid"), []);
  // An exact name in code comes right after a whole name, before a word of a name or an avoided term.
  assert.deepEqual(matches(ENTRIES, "delegation_pauses").map((match) => [match.entry.name, match.how]), [["Pause / resume (a delegate agent)", "name in code"], ["Stop switch (for delegate agents)", "avoid"]]);
  for (const call of ["the", "of the", "", "   ", "zebra", "agnt", "pauses"]) {
    const result = lookUp(ENTRIES, call);
    assert.deepEqual([result.entries.length, result.others.length, result.text], [0, 0, NO_ENTRY], call);
  }
});

test("use test, the look-up: every entry is reached among the three, by its whole name and by a word of its name", () => {
  const reached = reachability(ENTRIES);
  assert.equal(reached.length, 57);
  assert.deepEqual(reached.filter((entry) => !entry.byWholeName).map((entry) => entry.name), []);
  // The number of entries that only their whole name reaches goes into the record.
  assert.deepEqual(reached.filter((entry) => entry.onlyWholeName).map((entry) => entry.name), []);
  // Where a word stands in more than three names, another word reaches the entry: the test says which.
  const by = Object.fromEntries(reached.map((entry) => [entry.name, entry.byWords]));
  assert.deepEqual(by["Platform agent"], ["platform"]);
  assert.deepEqual(by["Phase agent"], ["phase"]);
  assert.deepEqual(by["Delegate agent"], ["delegate"]);
  assert.ok(!by["Agent identity"].includes("agent") || names(lookUp(ENTRIES, "agent")).includes("Agent identity"));
});

// ---- what arm C* is handed

test("use test, the neighbours: two for each task, the highest shares over the entries it depends on, ties alphabetical, shown in alphabetical order", () => {
  const two = nearestNeighbours(ENTRIES, ["Platform agent"]);
  assert.equal(two.length, 2);
  assert.ok(two[0].score >= two[1].score);
  assert.ok(!two.some((item) => item.name === "Platform agent"));
  const everyone = nearestNeighbours(ENTRIES, ["Platform agent"], ENTRIES.length);
  assert.equal(everyone.length, 56);
  for (let index = 1; index < everyone.length; index += 1) {
    const [before, after] = [everyone[index - 1], everyone[index]];
    assert.ok(before.score > after.score || (before.score === after.score && before.name.toLowerCase().localeCompare(after.name.toLowerCase(), "en") < 0), `${before.name} before ${after.name}`);
  }
  assert.throws(() => nearestNeighbours(ENTRIES, ["No such entry"]), /no entry of the glossary/);
  const handed = handedOver(readInputs(fileURLToPath(new URL("GLOSSARY-26d17de.md", FIXTURES)), fileURLToPath(new URL("sheets/", FIXTURES))));
  assert.equal(handed.tasks.length, 23);
  for (const task of handed.tasks) {
    assert.deepEqual(task.handed, task.handed.slice().sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), "en")), task.id);
    assert.equal(new Set(task.handed).size, task.handed.length, task.id);
    if (task.dependsOn.length > 0) assert.equal(task.handed.length, task.dependsOn.length + 2, task.id);
    else assert.equal(task.handed.length, 5, task.id);
  }
  assert.deepEqual(handed.tasks.filter((task) => task.control).map((task) => task.id), ["X1", "X2", "X3", "X4"]);
  // The list is fixed by the script: the committed copy is what the script gives today.
  assert.deepEqual(handed, JSON.parse(readFileSync(new URL("../evals/use-test/handed-over.json", import.meta.url), "utf8")));
});

test("use test, the controls: five entries drawn at random for each control, the same for the same seed, and not chosen by length", () => {
  assert.equal(SEED, 20261223);
  const first = seeded(7);
  const again = seeded(7);
  assert.deepEqual([first(), first(), first()], [again(), again(), again()]);
  const draws = Object.fromEntries(["X1", "X2", "X3", "X4"].map((id) => [id, drawForControl(ENTRIES, id)]));
  for (const [id, drawn] of Object.entries(draws)) {
    assert.equal(drawn.length, 5, id);
    assert.equal(new Set(drawn.map((item) => item.name)).size, 5, id);
    assert.deepEqual(drawForControl(ENTRIES, id), drawn, id);
    for (const item of drawn) assert.ok(entryNamed(ENTRIES, item.name), item.name);
  }
  // Independently for each control: the four draws are not one draw.
  assert.ok(new Set(Object.values(draws).map((drawn) => drawn.map((item) => item.name).join("|"))).size > 1);
  // Another seed gives another draw.
  assert.notDeepEqual(drawForControl(ENTRIES, "X1", 1), draws.X1);
  // The draw does not look at an entry's text: with every meaning emptied, the same names come out.
  const emptied = ENTRIES.map((entry) => ({ ...entry, definition: "" }));
  assert.deepEqual(drawForControl(emptied, "X1").map((item) => item.name), draws.X1.map((item) => item.name));
  // Over many seeds every entry is drawn about as often as any other: none is favoured.
  const times = new Map(ENTRIES.map((entry) => [entry.name, 0]));
  for (let seed = 0; seed < 2000; seed += 1) for (const item of drawForControl(ENTRIES, "X1", seed)) times.set(item.name, times.get(item.name) + 1);
  const expected = (2000 * 5) / ENTRIES.length;
  for (const [name, count] of times) assert.ok(count > expected * 0.7 && count < expected * 1.3, `${name}: ${count} of about ${Math.round(expected)}`);
});

// ---- the checks of the decision rule (section 6)

test("use test, the decision rule: the four words never overlap, and every result of steps 2 and 3 has exactly one reading", { timeout: 300_000 }, () => {
  const run = (script) => spawnSync("python3", [fileURLToPath(new URL(`../evals/use-test/${script}`, import.meta.url))], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const partition = run("check_partition.py");
  assert.equal(partition.status, 0, partition.stderr || String(partition.error));
  assert.match(partition.stdout, /cells: 2601\n/);
  assert.match(partition.stdout, /cells where two of the first three rows both apply: 0\n/);
  const steps = run("enumerate_steps.py");
  assert.equal(steps.status, 0, steps.stderr || String(steps.error));
  assert.match(steps.stdout, /245,157/);
});

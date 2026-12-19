// W3-2: the stop-policy replay (evals/stop-policy/replay.mjs) counts
// episodes as lib/send-back.mjs does and finds the send-back the cap refuses.
import test from "node:test";
import assert from "node:assert/strict";
import { episodesOf, replayEpisode, summarise, applyRule, wilsonUpper } from "../evals/stop-policy/replay.mjs";

const card = (step, state, decision, decider = "person") => ({ project: "P01", step, pr: 1, state, decision, decided_at: "2026-12-10T00:00:00Z", decider: decision ? decider : null });

test("an approval closes an episode; replaced cards are not rounds", () => {
  const rows = [card("srs", "decided", "revise"), card("srs", "replaced", null), card("srs", "decided", "approved"), card("srs", "open", null)];
  const episodes = episodesOf(rows);
  assert.equal(episodes.length, 2);
  assert.deepEqual(episodes.map((e) => e.outcome), ["approved", "open"]);
  const replayed = replayEpisode(episodes[0]);
  assert.equal(replayed.roundsUsed, 2);
  assert.equal(replayed.passedWithin3Rounds, true);
  assert.equal(replayed.stoppedEarlier, false);
});

test("the fourth Request revision in a row is refused, and a later approval is a lost pass", () => {
  const rows = [...Array.from({ length: 4 }, () => card("uat", "decided", "revise")), card("uat", "decided", "approved")];
  const replayed = replayEpisode(episodesOf(rows)[0]);
  assert.equal(replayed.refusedSendBack, 4);
  assert.equal(replayed.lostPass, true);
  assert.equal(replayed.passedWithinCap, false);
  const three = replayEpisode(episodesOf(rows.slice(1))[0]);
  assert.equal(three.stoppedEarlier, false);
  assert.equal(three.passedWithinCap, true);
  assert.equal(three.passedWithin3Rounds, false);
});

test("the secondary analysis drops Request revisions of an unknown decider", () => {
  const rows = [card("tor", "decided", "revise", "unknown"), card("tor", "decided", "approved")];
  assert.equal(replayEpisode(episodesOf(rows, (r) => r.decider !== "unknown")[0]).sendBacks, 0);
});

test("the decision rule: too thin below 20 approvals, keep at or under 5% lost", () => {
  const ok = (n, lost) => ({ approved: n, lostPasses: lost });
  assert.equal(applyRule(ok(19, 0)).outcome, "too_thin");
  assert.equal(applyRule(ok(20, 1)).outcome, "keep");
  assert.equal(applyRule(ok(20, 2)).outcome, "report_and_propose_change");
  assert.ok(Math.abs(wilsonUpper(0, 68) - 0.0534) < 0.001);
  assert.equal(summarise([]).episodes, 0);
});

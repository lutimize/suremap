import test from "node:test";
import assert from "node:assert/strict";
import { QUESTIONS, CONCEPTS, MISCONCEPTIONS } from "../src/data.js";
import { classify, score, fixOrder, aggregate, encodeResponses, decodeResponses } from "../src/scoring.js";
import { syntheticClass } from "../src/demo.js";

const q1 = QUESTIONS[0]; // options: 0 correct "3", 1 "5" (A-link); reasons: 0 correct, 1 A-link

test("right answer, right reason, sure -> mastered", () => {
  assert.equal(classify(q1, { option: 0, reason: 0, confidence: 3 }).state, "mastered");
});

test("right answer but unsure -> fragile, no misconception evidence", () => {
  const r = classify(q1, { option: 0, reason: 0, confidence: 2 });
  assert.equal(r.state, "fragile");
  assert.deepEqual(r.evidence, []);
});

test("right answer with a wrong reason -> fragile and the reason's misconception is flagged", () => {
  const r = classify(q1, { option: 0, reason: 1, confidence: 3 });
  assert.equal(r.state, "fragile");
  assert.deepEqual(r.evidence, ["A-link"]);
});

test("wrong and sure -> misconception; wrong and guessing -> gap", () => {
  assert.equal(classify(q1, { option: 1, reason: 1, confidence: 3 }).state, "misconception");
  assert.equal(classify(q1, { option: 1, reason: 0, confidence: 1 }).state, "gap");
});

test("incomplete response is rejected", () => {
  assert.throws(() => classify(q1, { option: 0, reason: 0 }));
});

test("every question has exactly one correct option and one correct reason, tags exist", () => {
  for (const q of QUESTIONS) {
    assert.equal(q.options.filter((o) => o.correct).length, 1, q.id);
    assert.equal(q.reasons.filter((r) => r.mis === null).length, 1, q.id);
    for (const t of [...q.options.map((o) => o.mis), ...q.reasons.map((r) => r.mis)].filter(Boolean)) {
      assert.ok(MISCONCEPTIONS[t], `${q.id}: unknown tag ${t}`);
    }
    assert.ok(CONCEPTS.some((c) => c.id === q.concept));
  }
});

test("fix order puts prerequisites first even when the dependent concept is worse", () => {
  const byConcept = Object.fromEntries(CONCEPTS.map((c) => [c.id, { state: "mastered" }]));
  byConcept.scope.state = "misconception";
  byConcept.func.state = "fragile";
  assert.deepEqual(fixOrder(CONCEPTS, byConcept), ["func", "scope"]);
});

test("score: a learner who is right everywhere but always guessing scores 100% with 0 mastered", () => {
  const responses = {};
  for (const q of QUESTIONS) responses[q.id] = { option: q.options.findIndex((o) => o.correct), reason: q.reasons.findIndex((r) => r.mis === null), confidence: 1 };
  const s = score(QUESTIONS, responses, CONCEPTS);
  assert.equal(s.correct, QUESTIONS.length);
  assert.equal(s.mastered, 0);
  assert.equal(s.hiddenFragility, 1);
});

test("share code round-trips and rejects junk", () => {
  const responses = {};
  QUESTIONS.forEach((q, i) => (responses[q.id] = { option: i % q.options.length, reason: i % 3, confidence: (i % 3) + 1 }));
  const code = encodeResponses(QUESTIONS, responses);
  assert.deepEqual(decodeResponses(QUESTIONS, code), responses);
  assert.throws(() => decodeResponses(QUESTIONS, "SM1-123"));
  assert.throws(() => decodeResponses(QUESTIONS, "hello"));
});

test("synthetic class is deterministic and aggregates", () => {
  const a = syntheticClass(QUESTIONS, 24, 7);
  const b = syntheticClass(QUESTIONS, 24, 7);
  assert.deepEqual(a, b);
  const agg = aggregate(a.map((r) => score(QUESTIONS, r, CONCEPTS)), CONCEPTS);
  assert.equal(agg.learners, 24);
  assert.ok(agg.meanMastered <= agg.meanScore);
});

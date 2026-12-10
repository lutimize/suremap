// Pure scoring logic for SureMap (no DOM). Tested in test/scoring.test.mjs.
//
// Three-tier item: answer tier + reason tier + confidence tier.
// Each response is classified into exactly one of four states:
//   mastered      right answer, right reason, "Sure"
//   fragile       right answer, but a wrong reason or not "Sure" (a score hides this)
//   misconception wrong answer given with "Sure" (confidently wrong)
//   gap           wrong answer given while guessing or unsure

export const STATES = ["mastered", "fragile", "gap", "misconception"];
const SEVERITY = { mastered: 0, fragile: 1, gap: 2, misconception: 3 };
export const SURE = 3;

export function classify(question, response) {
  const opt = question.options[response.option];
  const reason = question.reasons[response.reason];
  if (!opt || !reason || ![1, 2, 3].includes(response.confidence)) {
    throw new Error(`incomplete response for ${question.id}`);
  }
  const correct = opt.correct === true;
  const reasonOk = reason.mis === null;
  let state;
  if (correct) state = reasonOk && response.confidence === SURE ? "mastered" : "fragile";
  else state = response.confidence === SURE ? "misconception" : "gap";
  const evidence = [];
  if (!correct && opt.mis) evidence.push(opt.mis);
  if (!reasonOk) evidence.push(reason.mis);
  return { qid: question.id, concept: question.concept, correct, reasonOk, confidence: response.confidence, state, evidence: [...new Set(evidence)] };
}

export function score(questions, responses, concepts) {
  const items = questions.map((q) => classify(q, responses[q.id] || {}));
  const correct = items.filter((i) => i.correct).length;
  const mastered = items.filter((i) => i.state === "mastered").length;
  const fragile = items.filter((i) => i.state === "fragile").length;
  const confidentWrong = items.filter((i) => i.state === "misconception").length;

  const byConcept = {};
  for (const c of concepts) {
    const ci = items.filter((i) => i.concept === c.id);
    const worst = ci.reduce((w, i) => (SEVERITY[i.state] > SEVERITY[w] ? i.state : w), "mastered");
    byConcept[c.id] = { state: ci.length ? worst : "mastered", items: ci.map((i) => i.qid) };
  }

  // Misconception evidence: how many items point at each one.
  const misCounts = {};
  for (const i of items) for (const m of i.evidence) misCounts[m] = (misCounts[m] || 0) + 1;

  return {
    total: items.length,
    correct,
    mastered,
    fragile,
    confidentWrong,
    // Share of right answers that were guesses or rested on a wrong reason.
    hiddenFragility: correct ? fragile / correct : 0,
    items,
    byConcept,
    misCounts,
    fixOrder: fixOrder(concepts, byConcept),
  };
}

// Concepts that need work, prerequisites first (topological order),
// ties broken by severity (worst first) then by declaration order.
export function fixOrder(concepts, byConcept) {
  const need = new Set(concepts.filter((c) => byConcept[c.id].state !== "mastered").map((c) => c.id));
  const index = Object.fromEntries(concepts.map((c, i) => [c.id, i]));
  const byId = Object.fromEntries(concepts.map((c) => [c.id, c]));
  const done = new Set();
  const order = [];
  while (order.length < need.size) {
    const ready = [...need].filter((id) => !done.has(id) && byId[id].prereqs.every((p) => !need.has(p) || done.has(p)));
    if (!ready.length) throw new Error("cycle in concept prerequisites");
    ready.sort((a, b) => SEVERITY[byConcept[b].state] - SEVERITY[byConcept[a].state] || index[a] - index[b]);
    done.add(ready[0]);
    order.push(ready[0]);
  }
  return order;
}

// Class view: aggregate many learners' results.
export function aggregate(results, concepts) {
  const n = results.length;
  const misLearners = {};
  const conceptStates = Object.fromEntries(concepts.map((c) => [c.id, { mastered: 0, fragile: 0, gap: 0, misconception: 0 }]));
  let scoreSum = 0, masteredSum = 0, fragileSum = 0, correctSum = 0;
  for (const r of results) {
    scoreSum += r.correct / r.total;
    masteredSum += r.mastered / r.total;
    fragileSum += r.fragile;
    correctSum += r.correct;
    for (const m of Object.keys(r.misCounts)) misLearners[m] = (misLearners[m] || 0) + 1;
    for (const c of concepts) conceptStates[c.id][r.byConcept[c.id].state] += 1;
  }
  const topMis = Object.entries(misLearners).sort((a, b) => b[1] - a[1]);
  return {
    learners: n,
    meanScore: n ? scoreSum / n : 0,
    meanMastered: n ? masteredSum / n : 0,
    hiddenFragility: correctSum ? fragileSum / correctSum : 0,
    topMis,
    conceptStates,
  };
}

// Compact share code: one char per item = option, reason, confidence digits.
export function encodeResponses(questions, responses) {
  return "SM1-" + questions.map((q) => {
    const r = responses[q.id];
    return `${r.option}${r.reason}${r.confidence}`;
  }).join("");
}

export function decodeResponses(questions, code) {
  const m = /^SM1-(\d+)$/.exec(String(code).trim());
  if (!m || m[1].length !== questions.length * 3) throw new Error("not a SureMap code");
  const out = {};
  questions.forEach((q, i) => {
    const [o, r, c] = m[1].slice(i * 3, i * 3 + 3).split("").map(Number);
    if (!q.options[o] || !q.reasons[r] || ![1, 2, 3].includes(c)) throw new Error("not a SureMap code");
    out[q.id] = { option: o, reason: r, confidence: c };
  });
  return out;
}

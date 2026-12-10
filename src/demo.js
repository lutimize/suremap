// Synthetic class generator for the teacher-view demo.
// These are simulated learners, NOT real student data. The UI labels them as synthetic.

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function syntheticClass(questions, n = 24, seed = 7) {
  const rand = mulberry32(seed);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const learners = [];
  for (let k = 0; k < n; k++) {
    const ability = 0.45 + rand() * 0.5; // chance of a right answer
    const overconfidence = rand(); // chance a wrong answer is given as "Sure"
    const r = {};
    for (const q of questions) {
      const right = q.options.findIndex((o) => o.correct);
      const goodReason = q.reasons.findIndex((x) => x.mis === null);
      if (rand() < ability) {
        const reasonOk = rand() < 0.72;
        const wrongReasons = q.reasons.map((_, i) => i).filter((i) => i !== goodReason);
        r[q.id] = { option: right, reason: reasonOk ? goodReason : pick(wrongReasons), confidence: rand() < 0.55 ? 3 : pick([1, 2]) };
      } else {
        const wrong = q.options.map((_, i) => i).filter((i) => i !== right);
        const option = pick(wrong);
        // A wrong answer usually comes with the reason that shares its misconception.
        const tag = q.options[option].mis;
        const matching = q.reasons.findIndex((x) => x.mis === tag);
        const reason = matching >= 0 && rand() < 0.8 ? matching : pick(q.reasons.map((_, i) => i));
        r[q.id] = { option, reason, confidence: rand() < overconfidence ? 3 : pick([1, 2]) };
      }
    }
    learners.push(r);
  }
  return learners;
}

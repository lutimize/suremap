import { CONCEPTS, MISCONCEPTIONS, QUESTIONS, CONFIDENCE } from "./data.js";
import { score, aggregate, encodeResponses, decodeResponses } from "./scoring.js";
import { syntheticClass } from "./demo.js";

const T = {
  en: {
    navCheck: "Take the check", navClass: "Class view", langBtn: "한국어",
    foot: "SureMap is a ConstructEd 2026 project. Open source (MIT). Everything runs in your browser; no answers leave this page.",
    eyebrow: "Intro Python diagnostic",
    heroTitle: "A right answer is not the same as understanding.",
    heroLede: "Ten short code-tracing questions. For each one you give an answer, the reason behind it, and how sure you are. SureMap then separates real mastery from lucky guesses and from confident misconceptions, and tells you which idea to fix first.",
    start: "Start the 10-question check", classDemo: "See the class view",
    time: "About 6 minutes. No sign-up. Nothing is uploaded.",
    matrixTitle: "What a score hides",
    rightAns: "Right answer", wrongAns: "Wrong answer", sureAx: "Sure + right reason", notSureAx: "Guessing, unsure or wrong reason",
    mastered: "Mastered", fragile: "Fragile", gap: "Gap", misconception: "Misconception",
    masteredD: "Right, for the right reason, and you knew it.",
    fragileD: "Right on paper. A guess or a wrong mental model got you there.",
    gapD: "Wrong and you sensed it. Plain re-teaching works.",
    misconceptionD: "Wrong and sure. A wrong model that will not fix itself.",
    whyTitle: "Why this matters",
    why1: "A percent-correct score counts a lucky guess the same as real understanding. Learners and teachers then move on from ideas that are not solid.",
    why2: "Asking for the reason and the confidence alongside the answer is a known diagnostic design (two- and three-tier tests). SureMap packages it for beginner programmers, where errors in the mental model of how code runs are common and stack up.",
    why3: "Concepts are linked by prerequisites, so SureMap orders the repair list: fix assignment before aliasing, return before scope.",
    qOf: (i, n) => `Question ${i} of ${n}`,
    tier1: "1. What does this program print?", tier2: "2. Why?", tier3: "3. How sure are you?",
    back: "Back", next: "Next", finish: "See my map",
    needAll: "Answer all three parts to continue.",
    resEyebrow: "Your SureMap",
    resTitle: "Your score, and what is under it",
    scoreView: "Score view", scoreViewD: "What a normal quiz would report.",
    sureView: "Mastered", sureViewD: "Right answer, right reason, and sure.",
    hidden: "Hidden fragility", hiddenD: "Share of your right answers that were guesses or rested on a wrong reason.",
    mapTitle: "Concept map", mapD: "Arrows point from a prerequisite to the idea that builds on it.",
    fixTitle: "Fix in this order", fixNone: "Nothing to fix. Every concept was mastered.",
    misTitle: "Misconceptions found",
    misNone: "No misconception evidence. Any fragile items were guesses: practise them until you are sure.",
    seenIn: "Showed up in", trace: "What the computer actually does",
    step: "Line", shareTitle: "Share with your teacher",
    shareD: "This code holds only your choices, no name. Your teacher can paste it into the class view.",
    copy: "Copy code", copied: "Copied", retake: "Take it again", linkD: "Read-only link to this result:",
    classEyebrow: "Class view", classTitle: "Where a whole class really stands",
    classLede: "Paste learners' SureMap codes, one per line, or load a synthetic class to see how it works.",
    analyse: "Analyse codes", loadDemo: "Load synthetic class (24 simulated learners)",
    synthetic: "Synthetic demo data: 24 simulated learners generated in the browser. Not real students.",
    badCodes: (n) => `${n} line(s) were not valid SureMap codes and were skipped.`,
    noCodes: "No valid codes yet.",
    meanScore: "Average score", meanMastered: "Average mastered", classHidden: "Hidden fragility",
    conceptBars: "Concept states across learners", topMis: "Most common misconceptions", learnersN: (n) => `${n} learner(s)`,
    noResult: "No result yet.",
  },
  ko: {
    navCheck: "진단 시작", navClass: "학급 보기", langBtn: "English",
    foot: "SureMap은 ConstructEd 2026 출품작입니다. 오픈소스(MIT). 모든 계산은 브라우저 안에서만 이뤄지며 답은 밖으로 나가지 않습니다.",
    eyebrow: "파이썬 입문 진단",
    heroTitle: "정답을 맞혔다고 이해한 것은 아니다.",
    heroLede: "짧은 코드 추적 문제 10개. 문제마다 답, 그 답의 이유, 확신 정도를 고릅니다. SureMap은 진짜 숙달과 운 좋은 찍기, 확신에 찬 오개념을 구분하고 무엇부터 고칠지 알려 줍니다.",
    start: "10문항 진단 시작", classDemo: "학급 보기 둘러보기",
    time: "약 6분. 가입 없음. 아무것도 업로드되지 않습니다.",
    matrixTitle: "점수가 숨기는 것",
    rightAns: "정답", wrongAns: "오답", sureAx: "확실함 + 맞는 이유", notSureAx: "찍음·애매함·틀린 이유",
    mastered: "숙달", fragile: "불안정", gap: "빈틈", misconception: "오개념",
    masteredD: "맞혔고, 이유도 맞고, 스스로도 알고 있다.",
    fragileD: "점수상 정답. 찍었거나 틀린 사고 모델로 맞혔다.",
    gapD: "틀렸고 본인도 몰랐음을 안다. 다시 가르치면 된다.",
    misconceptionD: "틀렸는데 확신한다. 저절로 고쳐지지 않는 잘못된 모델.",
    whyTitle: "왜 중요한가",
    why1: "정답률 점수는 운 좋은 찍기와 진짜 이해를 똑같이 센다. 그래서 학생도 교사도 아직 단단하지 않은 개념을 지나쳐 버린다.",
    why2: "답과 함께 이유와 확신도를 묻는 방식은 이미 알려진 진단 설계(2단·3단 진단 검사)다. SureMap은 이것을 코드 실행에 대한 잘못된 사고 모델이 흔하고 누적되는 프로그래밍 입문자용으로 만들었다.",
    why3: "개념은 선수 관계로 이어져 있어서 SureMap은 고칠 순서를 정해 준다. 별칭보다 대입을, 범위보다 return을 먼저.",
    qOf: (i, n) => `${n}문항 중 ${i}번`,
    tier1: "1. 이 프로그램은 무엇을 출력할까?", tier2: "2. 왜 그럴까?", tier3: "3. 얼마나 확신하나?",
    back: "이전", next: "다음", finish: "내 지도 보기",
    needAll: "세 가지에 모두 답해야 넘어갈 수 있습니다.",
    resEyebrow: "나의 SureMap",
    resTitle: "내 점수, 그리고 그 아래에 있는 것",
    scoreView: "점수로 보면", scoreViewD: "보통 퀴즈가 알려 주는 값.",
    sureView: "숙달", sureViewD: "정답, 맞는 이유, 확신까지 갖춘 문항.",
    hidden: "숨은 불안정", hiddenD: "맞힌 문항 중 찍었거나 틀린 이유로 맞힌 비율.",
    mapTitle: "개념 지도", mapD: "화살표는 선수 개념에서 그 위에 쌓이는 개념으로 향합니다.",
    fixTitle: "이 순서로 고치기", fixNone: "고칠 것이 없습니다. 모든 개념을 숙달했습니다.",
    misTitle: "발견된 오개념",
    misNone: "오개념 근거가 없습니다. 불안정 문항은 찍은 것이니 확신이 생길 때까지 연습하세요.",
    seenIn: "나타난 문항", trace: "컴퓨터가 실제로 하는 일",
    step: "줄", shareTitle: "선생님께 공유",
    shareD: "이 코드에는 이름 없이 선택한 답만 들어 있습니다. 선생님이 학급 보기에 붙여 넣으면 됩니다.",
    copy: "코드 복사", copied: "복사됨", retake: "다시 풀기", linkD: "이 결과의 읽기 전용 링크:",
    classEyebrow: "학급 보기", classTitle: "학급 전체의 진짜 위치",
    classLede: "학생들의 SureMap 코드를 한 줄에 하나씩 붙여 넣거나, 합성 학급을 불러와 작동 방식을 확인하세요.",
    analyse: "코드 분석", loadDemo: "합성 학급 불러오기 (모의 학습자 24명)",
    synthetic: "합성 데모 데이터: 브라우저에서 생성한 모의 학습자 24명입니다. 실제 학생이 아닙니다.",
    badCodes: (n) => `${n}줄은 올바른 SureMap 코드가 아니라 건너뛰었습니다.`,
    noCodes: "아직 올바른 코드가 없습니다.",
    meanScore: "평균 점수", meanMastered: "평균 숙달", classHidden: "숨은 불안정",
    conceptBars: "학습자별 개념 상태", topMis: "가장 흔한 오개념", learnersN: (n) => `${n}명`,
    noResult: "아직 결과가 없습니다.",
  },
};

const STORE = "suremap.v1";
const state = load();
function load() {
  try { return { lang: "en", idx: 0, responses: {}, ...JSON.parse(localStorage.getItem(STORE) || "{}") }; }
  catch { return { lang: "en", idx: 0, responses: {} }; }
}
function save() { localStorage.setItem(STORE, JSON.stringify({ lang: state.lang, idx: state.idx, responses: state.responses })); }

const t = (k, ...a) => { const v = T[state.lang][k]; return typeof v === "function" ? v(...a) : v; };
const L = (obj) => obj[state.lang] ?? obj.en;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pct = (x) => `${Math.round(x * 100)}%`;
const app = document.getElementById("app");

function codeBlock(code, hits = []) {
  return `<pre class="code" aria-label="Python code">${code.split("\n").map((ln, i) => `<span class="ln${hits.includes(i + 1) ? " hit" : ""}">${esc(ln) || " "}</span>`).join("")}</pre>`;
}

// ---------- home ----------
function home() {
  const cell = (s) => `<div class="cell s-${s}"><b>${t(s)}</b>${t(s + "D")}</div>`;
  return `
  <section class="reveal">
    <p class="eyebrow">${t("eyebrow")}</p>
    <h1>${t("heroTitle")}</h1>
    <p class="lede">${t("heroLede")}</p>
    <div class="row"><a class="btn" href="#/check">${t("start")}</a><a class="btn ghost" href="#/class">${t("classDemo")}</a></div>
    <p class="muted small" style="margin-top:14px">${t("time")}</p>
  </section>
  <section class="grid bento">
    <div class="card reveal" style="--i:1">
      <h2>${t("matrixTitle")}</h2>
      <div class="matrix" role="table" aria-label="${esc(t("matrixTitle"))}">
        <span role="cell"></span><span class="axis" role="columnheader">${t("rightAns")}</span><span class="axis" role="columnheader">${t("wrongAns")}</span>
        <span class="axis" role="rowheader">${t("sureAx")}</span>${cell("mastered")}${cell("misconception")}
        <span class="axis" role="rowheader">${t("notSureAx")}</span>${cell("fragile")}${cell("gap")}
      </div>
    </div>
    <div class="card reveal" style="--i:2">
      <h3>${t("whyTitle")}</h3>
      <p>${t("why1")}</p><p>${t("why2")}</p><p class="muted">${t("why3")}</p>
    </div>
  </section>`;
}

// ---------- quiz ----------
function quiz() {
  const n = QUESTIONS.length;
  const i = Math.min(state.idx, n - 1);
  const q = QUESTIONS[i];
  const r = state.responses[q.id] || {};
  const radio = (name, val, checked, label) =>
    `<label class="choice"><input type="radio" name="${name}" value="${val}" ${checked ? "checked" : ""}><span>${label}</span></label>`;
  const complete = Number.isInteger(r.option) && Number.isInteger(r.reason) && Number.isInteger(r.confidence);
  return `
  <div class="progress" aria-hidden="true"><span style="transform:scaleX(${(i + (complete ? 1 : 0)) / n})"></span></div>
  <p class="eyebrow">${t("qOf", i + 1, n)} · ${esc(L(CONCEPTS.find((c) => c.id === q.concept).name))}</p>
  <form id="qform" class="card" novalidate>
    ${codeBlock(q.code)}
    <fieldset class="tier" style="border-top:0;margin-top:0;padding-top:0"><legend>${t("tier1")}</legend>
      <div class="choices inline">${q.options.map((o, k) => radio("option", k, r.option === k, `<code>${esc(o.text)}</code>`)).join("")}</div>
    </fieldset>
    <fieldset class="tier"><legend>${t("tier2")}</legend>
      <div class="choices">${q.reasons.map((x, k) => radio("reason", k, r.reason === k, esc(L(x.text)))).join("")}</div>
    </fieldset>
    <fieldset class="tier"><legend>${t("tier3")}</legend>
      <div class="choices inline">${CONFIDENCE.map((c) => radio("confidence", c.v, r.confidence === c.v, esc(L(c.label)))).join("")}</div>
    </fieldset>
    <div class="quiz-nav">
      <button type="button" class="btn ghost" id="back" ${i === 0 ? "disabled" : ""}>${t("back")}</button>
      <button type="submit" class="btn" id="next" ${complete ? "" : "disabled"} title="${esc(complete ? "" : t("needAll"))}">${i === n - 1 ? t("finish") : t("next")}</button>
    </div>
  </form>`;
}

function bindQuiz() {
  const form = document.getElementById("qform");
  const q = QUESTIONS[Math.min(state.idx, QUESTIONS.length - 1)];
  form.addEventListener("change", (e) => {
    const r = (state.responses[q.id] ||= {});
    r[e.target.name] = Number(e.target.value);
    save();
    const ok = ["option", "reason", "confidence"].every((k) => Number.isInteger(r[k]));
    const next = document.getElementById("next");
    next.disabled = !ok;
    next.title = ok ? "" : t("needAll");
  });
  document.getElementById("back").addEventListener("click", () => { state.idx = Math.max(0, state.idx - 1); save(); render(); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (state.idx < QUESTIONS.length - 1) { state.idx += 1; save(); render(); }
    else { location.hash = "#/result"; }
  });
}

function allAnswered(responses) {
  return QUESTIONS.every((q) => { const r = responses[q.id]; return r && [r.option, r.reason, r.confidence].every(Number.isInteger); });
}

// ---------- concept map ----------
const POS = { assign: [80, 120], loop: [290, 40], alias: [290, 120], func: [290, 200], scope: [500, 200] };
const SHORT = { assign: { en: "Assignment", ko: "대입" }, loop: { en: "Loops, range()", ko: "반복·range()" }, alias: { en: "List sharing", ko: "리스트 공유" }, func: { en: "return vs print", ko: "return·print" }, scope: { en: "Local scope", ko: "지역 범위" } };
function conceptMap(byConcept) {
  const fill = { mastered: "#edf3ec", fragile: "#fbf3db", gap: "#e1f3fe", misconception: "#fdebec" };
  const ink = { mastered: "#346538", fragile: "#7a5200", gap: "#1f6c9f", misconception: "#9f2f2d" };
  const W = 140, H = 58;
  const edges = CONCEPTS.flatMap((c) => c.prereqs.map((p) => {
    const [x1, y1] = POS[p], [x2, y2] = POS[c.id];
    return `<path d="M${x1 + W / 2} ${y1} C ${x1 + W / 2 + 50} ${y1}, ${x2 - W / 2 - 50} ${y2}, ${x2 - W / 2 - 6} ${y2}" fill="none" stroke="#c9c8c4" stroke-width="1.5" marker-end="url(#arrow)"/>`;
  })).join("");
  const nodes = CONCEPTS.map((c) => {
    const [x, y] = POS[c.id], s = byConcept ? byConcept[c.id].state : "mastered";
    const label = esc(L(SHORT[c.id]));
    return `<g><rect x="${x - W / 2}" y="${y - H / 2}" width="${W}" height="${H}" rx="8" fill="${byConcept ? fill[s] : "#fff"}" stroke="${byConcept ? ink[s] : "#eaeaea"}" stroke-opacity=".35"/>
      <text x="${x}" y="${y - 2}" text-anchor="middle" font-size="16" font-weight="600" fill="#1f2326" font-family="Geist, 'Malgun Gothic', sans-serif">${label}</text>
      ${byConcept ? `<text x="${x}" y="${y + 18}" text-anchor="middle" font-size="12" fill="${ink[s]}" font-family="Geist Mono, 'Malgun Gothic', monospace" letter-spacing=".5">${esc(t(s).toUpperCase())}</text>` : ""}
      <title>${esc(L(c.name))}: ${esc(L(c.blurb))}</title></g>`;
  }).join("");
  return `<svg viewBox="0 0 580 245" role="img" aria-label="${esc(t("mapTitle"))}">
    <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#c9c8c4"/></marker></defs>
    ${edges}${nodes}</svg>`;
}

// ---------- result ----------
function result(shared) {
  const responses = shared || state.responses;
  if (!allAnswered(responses)) return `<p>${t("noResult")}</p><a class="btn" href="#/check">${t("start")}</a>`;
  const s = score(QUESTIONS, responses, CONCEPTS);
  const code = encodeResponses(QUESTIONS, responses);
  const cName = (id) => esc(L(CONCEPTS.find((c) => c.id === id).name));
  const misIds = Object.keys(s.misCounts).sort((a, b) => s.misCounts[b] - s.misCounts[a]);
  const misCards = misIds.map((m, k) => {
    const mis = MISCONCEPTIONS[m];
    const where = s.items.filter((it) => it.evidence.includes(m));
    const q = QUESTIONS.find((x) => x.id === where[0].qid);
    return `<div class="card mis-card reveal" style="--i:${k}">
      <p class="eyebrow">${cName(mis.concept)}</p>
      <h3>${esc(L(mis.name))}</h3>
      <p>${esc(L(mis.fix))}</p>
      <p class="muted small">${t("seenIn")}: ${where.map((w) => "Q" + w.qid.slice(1)).join(", ")}</p>
      <details><summary class="small">${t("trace")} (Q${q.id.slice(1)})</summary>
        ${codeBlock(q.code)}
        <table class="trace"><tbody>${q.trace.map(([ln, note]) => `<tr><td>${t("step")} ${ln}</td><td>${esc(note)}</td></tr>`).join("")}</tbody></table>
      </details>
    </div>`;
  }).join("");
  return `
  <section class="reveal">
    <p class="eyebrow">${t("resEyebrow")}</p>
    <h1 style="font-size:clamp(36px,5vw,56px)">${t("resTitle")}</h1>
  </section>
  <section class="versus" style="margin-top:28px">
    <div class="card reveal" style="--i:1"><div class="stat">${s.correct}/${s.total}</div><div class="stat-label"><b>${t("scoreView")}</b>. ${t("scoreViewD")}</div></div>
    <div class="card reveal" style="--i:2"><div class="stat">${s.mastered}/${s.total}</div><div class="stat-label"><b>${t("sureView")}</b>. ${t("sureViewD")}</div></div>
    <div class="card reveal" style="--i:3"><div class="stat">${pct(s.hiddenFragility)}</div><div class="stat-label"><b>${t("hidden")}</b>. ${t("hiddenD")}</div></div>
  </section>
  <section class="grid bento" style="margin-top:16px">
    <div class="card map reveal" style="--i:4"><h3>${t("mapTitle")}</h3><p class="muted small">${t("mapD")}</p>${conceptMap(s.byConcept)}</div>
    <div class="card reveal" style="--i:5"><h3>${t("fixTitle")}</h3>
      ${s.fixOrder.length ? `<ol class="fix-list">${s.fixOrder.map((id) => `<li><span style="flex:1">${cName(id)}</span><span class="badge s-${s.byConcept[id].state}">${t(s.byConcept[id].state)}</span></li>`).join("")}</ol>` : `<p>${t("fixNone")}</p>`}
    </div>
  </section>
  <section>
    <h2>${t("misTitle")}</h2>
    ${misIds.length ? `<div class="grid two">${misCards}</div>` : `<p class="muted">${t("misNone")}</p>`}
  </section>
  <section class="card">
    <h3>${t("shareTitle")}</h3><p class="muted small">${t("shareD")}</p>
    <div class="row"><span class="sharecode" id="code">${esc(code)}</span><button class="btn ghost" id="copy" type="button">${t("copy")}</button>${shared ? "" : `<button class="btn" id="retake" type="button">${t("retake")}</button>`}</div>
    <p class="muted small" style="margin-top:10px">${t("linkD")} <a class="mono" href="#/result?r=${esc(code)}">#/result?r=${esc(code)}</a></p>
  </section>`;
}

function bindResult() {
  const copy = document.getElementById("copy");
  if (!copy) return;
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(document.getElementById("code").textContent); copy.textContent = t("copied"); }
    catch { getSelection().selectAllChildren(document.getElementById("code")); }
  });
  document.getElementById("retake")?.addEventListener("click", () => { state.responses = {}; state.idx = 0; save(); location.hash = "#/check"; });
}

// ---------- class view ----------
let classInput = "";
let classSynthetic = false;
function classView() {
  const lines = classInput.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const results = [];
  let bad = 0;
  for (const l of lines) {
    try { results.push(score(QUESTIONS, decodeResponses(QUESTIONS, l), CONCEPTS)); } catch { bad += 1; }
  }
  let body = "";
  if (results.length) {
    const a = aggregate(results, CONCEPTS);
    const bars = CONCEPTS.map((c) => {
      const cs = a.conceptStates[c.id];
      return `<div class="bar-row"><span>${esc(L(c.name))}</span><div class="bar" role="img" aria-label="${["mastered", "fragile", "gap", "misconception"].map((k) => `${t(k)} ${cs[k]}`).join(", ")}">${["mastered", "fragile", "gap", "misconception"].map((k) => `<span class="b-${k}" style="width:${(cs[k] / a.learners) * 100}%" title="${t(k)}: ${cs[k]}"></span>`).join("")}</div></div>`;
    }).join("");
    body = `
    ${classSynthetic ? `<p class="notice">${t("synthetic")}</p>` : ""}
    <div class="versus" style="margin-top:16px">
      <div class="card"><div class="stat">${pct(a.meanScore)}</div><div class="stat-label"><b>${t("meanScore")}</b> · ${t("learnersN", a.learners)}</div></div>
      <div class="card"><div class="stat">${pct(a.meanMastered)}</div><div class="stat-label"><b>${t("meanMastered")}</b></div></div>
      <div class="card"><div class="stat">${pct(a.hiddenFragility)}</div><div class="stat-label"><b>${t("classHidden")}</b></div></div>
    </div>
    <div class="grid bento" style="margin-top:16px">
      <div class="card"><h3>${t("conceptBars")}</h3>
        <div class="legend">${["mastered", "fragile", "gap", "misconception"].map((k) => `<span><i class="b-${k}" style="background:${{ mastered: "#9cc39f", fragile: "#e8c873", gap: "#8fc3e6", misconception: "#e49a98" }[k]}"></i>${t(k)}</span>`).join("")}</div>
        ${bars}</div>
      <div class="card"><h3>${t("topMis")}</h3>
        ${a.topMis.slice(0, 6).map(([m, k]) => `<div class="mis-row"><span>${esc(L(MISCONCEPTIONS[m].name))}</span><span class="mono small muted">${t("learnersN", k)}</span></div>`).join("")}</div>
    </div>`;
  } else if (lines.length) {
    body = `<p class="muted">${t("noCodes")}</p>`;
  }
  return `
  <section class="reveal">
    <p class="eyebrow">${t("classEyebrow")}</p>
    <h1 style="font-size:clamp(36px,5vw,56px)">${t("classTitle")}</h1>
    <p class="lede">${t("classLede")}</p>
    <textarea id="codes" spellcheck="false" aria-label="SureMap codes" placeholder="SM1-...">${esc(classInput)}</textarea>
    <div class="row" style="margin-top:12px"><button class="btn" id="analyse" type="button">${t("analyse")}</button><button class="btn ghost" id="demo" type="button">${t("loadDemo")}</button></div>
    ${bad ? `<p class="error" style="margin-top:12px">${t("badCodes", bad)}</p>` : ""}
  </section>
  <section style="margin-top:24px">${body}</section>`;
}

function bindClass() {
  document.getElementById("analyse").addEventListener("click", () => { classInput = document.getElementById("codes").value; classSynthetic = false; render(); });
  document.getElementById("demo").addEventListener("click", () => {
    classInput = syntheticClass(QUESTIONS, 24, 7).map((r) => encodeResponses(QUESTIONS, r)).join("\n");
    classSynthetic = true;
    render();
  });
}

// ---------- router ----------
function render() {
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const route = path || "home";
  const params = new URLSearchParams(query);
  if (params.get("lang") === "ko" || params.get("lang") === "en") state.lang = params.get("lang");
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.getElementById("lang").textContent = t("langBtn");
  document.querySelectorAll(".top nav a").forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === "#/" + route));
  if (route === "check") { app.innerHTML = quiz(); bindQuiz(); }
  else if (route === "result") {
    // A shared link (?r=CODE) is shown read-only and never overwrites this browser's own answers.
    let shared = null;
    if (params.get("r")) { try { shared = decodeResponses(QUESTIONS, params.get("r")); } catch { shared = {}; } }
    app.innerHTML = result(shared); bindResult();
  }
  else if (route === "class") {
    if (params.get("demo") === "1" && !classInput) {
      classInput = syntheticClass(QUESTIONS, 24, 7).map((r) => encodeResponses(QUESTIONS, r)).join("\n");
      classSynthetic = true;
    }
    app.innerHTML = classView(); bindClass();
  }
  else app.innerHTML = home();
}

document.getElementById("lang").addEventListener("click", () => { state.lang = state.lang === "en" ? "ko" : "en"; save(); render(); });
window.addEventListener("hashchange", () => { render(); app.focus({ preventScroll: true }); window.scrollTo(0, 0); });
render();

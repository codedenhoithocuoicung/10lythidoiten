/* ============================================================
   APP.JS — Trạm luyện thi Vật lý
   Vanilla JS, không cần build. Toàn bộ tiến trình lưu ở
   localStorage (chỉ tồn tại trên trình duyệt/máy đang dùng).
   ============================================================ */

const $ = (sel, el = document) => el.querySelector(sel);
const root = $("#app");
const EXAM_SECONDS = 25 * 60;

// ---------- localStorage helpers ----------
const LS = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} },
};
const PROGRESS_KEY = "pl_progress_v1";
const QUICKXP_KEY = "pl_quickxp_v1";
const CUSTOM_KEY = "pl_customdecks_v1";

function getProgress() { return LS.get(PROGRESS_KEY, {}); }
function saveTierResult(topicId, tierId, pct, total) {
  const p = getProgress();
  p[topicId] = p[topicId] || {};
  const prev = p[topicId][tierId] || { best: 0, attempts: 0, history: [] };
  prev.best = Math.max(prev.best, pct);
  prev.attempts += 1;
  prev.history.push({ date: new Date().toISOString(), pct, total });
  p[topicId][tierId] = prev;
  LS.set(PROGRESS_KEY, p);
  return p;
}
function tierUnlocked(topic, tier, idx) {
  if (idx === 0) return true;
  const prevTier = topic.tiers[idx - 1];
  const p = getProgress();
  const best = p[topic.id]?.[prevTier.id]?.best || 0;
  return best >= tier.unlockAt;
}

// ---------- state ----------
let state = { screen: "home" };

function go(next) { state = { ...state, ...next }; render(); window.scrollTo(0, 0); }

// ---------- grading (dùng chung Mục 2 / Mục 3) ----------
function parseNumber(s) {
  if (s === undefined || s === null) return NaN;
  const c = String(s).trim().replace(",", ".").replace(/[^\d.\-]/g, "");
  return c === "" || c === "-" ? NaN : parseFloat(c);
}
function gradeDeck(deck, answers) {
  const detail = { I: [], II: [], III: [] };
  let sI = 0, sII = 0, sIII = 0;
  deck.partI.forEach((q) => {
    const chosen = answers.I?.[q.id];
    const ok = chosen === q.correct;
    if (ok) sI += 0.25;
    detail.I.push({ ...q, chosen, ok });
  });
  deck.partII.forEach((g) => {
    const ans = answers.II?.[g.id] || {};
    let n = 0;
    const items = g.items.map((it) => {
      const chosen = ans[it.label];
      const ok = chosen === it.correct;
      if (ok) n++;
      return { ...it, chosen, ok };
    });
    const map = { 0: 0, 1: 0.1, 2: 0.25, 3: 0.5, 4: 1.0 };
    sII += map[n];
    detail.II.push({ ...g, items, nCorrect: n, pts: map[n] });
  });
  deck.partIII.forEach((q) => {
    const raw = answers.III?.[q.id];
    const val = parseNumber(raw);
    const ok = !isNaN(val) && q.check(val);
    if (ok) sIII += 0.25;
    detail.III.push({ ...q, raw, ok });
  });
  const max = deck.partI.length * 0.25 + deck.partII.length * 1.0 + deck.partIII.length * 0.25;
  const total = sI + sII + sIII;
  return { detail, sI, sII, sIII, total, max, pct: (total / max) * 100 };
}
function bandInfo(pct) {
  if (pct < 40) return { label: "Nền tảng chưa vững", cls: "band-red", advice: "Học lại lý thuyết gốc trước khi luyện thêm." };
  if (pct < 60) return { label: "Nắm ý chính, chưa chắc suy luận", cls: "band-amber", advice: "Ôn lại có trọng tâm các câu sai, đọc kỹ gợi ý." };
  if (pct < 80) return { label: "Vững phần lớn, còn lúng túng ở câu khó", cls: "band-navy", advice: "Luyện thêm các câu Vận dụng cao." };
  return { label: "Vững kiến thức nền và suy luận sâu", cls: "band-green", advice: "Sẵn sàng nâng độ khó hoặc làm full test." };
}
function fmtTime(s) { const m = Math.floor(s / 60), sec = s % 60; return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`; }

// ---------- SVG đồ thị ----------
function svgTimeGraph() {
  const W = 340, H = 190, l = 42, r = 10, t = 14, b = 30, iw = W - l - r, ih = H - t - b;
  let dWt = "", dWd = "";
  for (let i = 0; i <= 100; i++) {
    const f = i / 100, px = l + f * iw;
    dWt += (i ? "L" : "M") + px.toFixed(1) + "," + (t + (1 - Math.cos(2 * Math.PI * f) ** 2) * ih).toFixed(1) + " ";
    dWd += (i ? "L" : "M") + px.toFixed(1) + "," + (t + (1 - Math.sin(2 * Math.PI * f) ** 2) * ih).toFixed(1) + " ";
  }
  const ticks = [0, .125, .25, .375, .5, .625, .75, .875, 1];
  const labels = ["0", "T/8", "T/4", "3T/8", "T/2", "5T/8", "3T/4", "7T/8", "T"];
  const tickSvg = ticks.map((tk, i) => `<text x="${l + tk * iw}" y="${t + ih + 14}" font-size="8" text-anchor="middle" fill="#5B6572">${labels[i]}</text>`).join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="graph"><line x1="${l}" y1="${t}" x2="${l}" y2="${t + ih}" stroke="#232A33"/><line x1="${l}" y1="${t + ih}" x2="${l + iw}" y2="${t + ih}" stroke="#232A33"/>${tickSvg}<text x="${l - 6}" y="${t + 4}" font-size="8" text-anchor="end" fill="#5B6572">W0</text><path d="${dWt}" fill="none" stroke="#1B3A5C" stroke-width="2" stroke-dasharray="6 3"/><path d="${dWd}" fill="none" stroke="#A63A2C" stroke-width="2"/><g transform="translate(${l + 4},${t - 2})"><line x1="0" y1="0" x2="12" y2="0" stroke="#1B3A5C" stroke-width="2" stroke-dasharray="6 3"/><text x="15" y="3" font-size="8">Wt(t)</text><line x1="55" y1="0" x2="67" y2="0" stroke="#A63A2C" stroke-width="2"/><text x="70" y="3" font-size="8">Wđ(t)</text></g></svg>`;
}
function svgNumericGraph() {
  const W = 300, H = 190, l = 36, r = 10, t = 14, b = 26, iw = W - l - r, ih = H - t - b, A = 4, W0 = 40;
  const xpx = (x) => l + ((x + A) / (2 * A)) * iw, ypx = (y) => t + (1 - y / W0) * ih;
  let d = "";
  for (let i = 0; i <= 60; i++) { const x = -A + (2 * A * i) / 60; d += (i ? "L" : "M") + xpx(x).toFixed(1) + "," + ypx(W0 * (1 - (x / A) ** 2)).toFixed(1) + " "; }
  const xt = [-4, -2, 0, 2, 4].map((x) => `<text x="${xpx(x)}" y="${t + ih + 13}" font-size="8" text-anchor="middle" fill="#5B6572">${x}</text>`).join("");
  const yt = [0, 10, 20, 30, 40].map((y) => `<text x="${l - 5}" y="${ypx(y) + 3}" font-size="7.5" text-anchor="end" fill="#5B6572">${y}</text>`).join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="graph"><line x1="${l}" y1="${t}" x2="${l}" y2="${t + ih}" stroke="#232A33"/><line x1="${l}" y1="${t + ih}" x2="${l + iw}" y2="${t + ih}" stroke="#232A33"/>${xt}${yt}<path d="${d}" fill="none" stroke="#A63A2C" stroke-width="2.2"/></svg>`;
}

// ---------- render: HOME ----------
function renderHome() {
  const xp = LS.get(QUICKXP_KEY, 0);
  root.innerHTML = `
    <div class="wrap">
      <div class="hero">
        <div class="phase-dot"></div>
        <div><div class="eyebrow">Vật lý · Trạm luyện thi</div><h1>Chọn mục luyện tập</h1></div>
      </div>
      <div class="cards">
        <button class="muc-card" data-go="muc1">
          <div class="muc-num">1</div>
          <div><b>Ôn tập nhanh</b><p>Trắc nghiệm ngắn, cày điểm leo hạng — điểm hiện tại: <b>${xp} XP</b> (${rankLabel(xp)})</p></div>
        </button>
        <button class="muc-card" data-go="muc2-topics">
          <div class="muc-num">2</div>
          <div><b>Đề 25 phút theo chuyên đề</b><p>Chọn 1 chuyên đề, làm đề lý thuyết có tính giờ, chấm theo đúng barem thi thật</p></div>
        </button>
        <button class="muc-card" data-go="muc3">
          <div class="muc-num">3</div>
          <div><b>Full test</b><p>Đề tổng hợp mô phỏng cấu trúc thi thật (đang bổ sung nội dung)</p></div>
        </button>
      </div>
      <button class="link-btn" id="importBtn">＋ Nạp đề mới (nhập file JSON)</button>
      <input type="file" id="importFile" accept="application/json" style="display:none">
    </div>`;
  root.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => go({ screen: b.dataset.go })));
  $("#importBtn").addEventListener("click", () => $("#importFile").click());
  $("#importFile").addEventListener("change", handleImport);
}
function rankLabel(xp) {
  if (xp < 200) return "Đồng"; if (xp < 500) return "Bạc"; if (xp < 1000) return "Vàng";
  if (xp < 2000) return "Bạch Kim"; return "Kim Cương";
}

// ---------- nhập đề JSON tùy chỉnh ----------
function handleImport(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const obj = JSON.parse(reader.result);
      if (!obj.id || !obj.label || !obj.data) throw new Error("Thiếu id/label/data");
      const custom = LS.get(CUSTOM_KEY, []);
      const i = custom.findIndex((t) => t.id === obj.id);
      const topic = { id: obj.id, label: obj.label, grade: obj.grade || 11,
        tiers: [{ id: "co-ban", label: "Cơ bản", unlockAt: 0, ready: true, data: obj.data }] };
      if (i >= 0) custom[i] = topic; else custom.push(topic);
      LS.set(CUSTOM_KEY, custom);
      alert(`Đã nạp chuyên đề "${obj.label}" — vào Mục 2 để làm bài.`);
      go({ screen: "home" });
    } catch (err) { alert("File không đúng định dạng đề. Chi tiết: " + err.message); }
  };
  reader.readAsText(file);
}
function allTopics() { return [...TOPICS, ...LS.get(CUSTOM_KEY, [])]; }

// ---------- MỤC 1: ôn tập nhanh / leo rank ----------
let quickState = null;
function renderMuc1() {
  if (QUICKBANK.length === 0) {
    root.innerHTML = backBtn() + `<div class="wrap"><p class="muted">Chưa có câu hỏi trong ngân hàng nhanh. Hoàn thành Mục 2 trước để mở khóa câu hỏi.</p></div>`;
    bindBack(); return;
  }
  if (!quickState) startQuick();
  const q = quickState.pool[quickState.idx];
  const done = quickState.idx >= quickState.pool.length;
  if (done) {
    root.innerHTML = backBtn() + `
      <div class="wrap">
        <div class="result-card">
          <div class="eyebrow" style="color:#fff9">PHIÊN VỪA RỒI</div>
          <div class="score-big">+${quickState.gained} XP</div>
          <div class="muted-light">${quickState.correct}/${quickState.pool.length} câu đúng · chuỗi đúng dài nhất: ${quickState.bestStreak}</div>
        </div>
        <button class="primary-btn" id="again">Chơi tiếp phiên khác</button>
      </div>`;
    bindBack();
    $("#again").addEventListener("click", () => { quickState = null; go({ screen: "muc1" }); });
    return;
  }
  root.innerHTML = backBtn() + `
    <div class="wrap">
      <div class="quick-topbar">
        <span>Câu ${quickState.idx + 1}/${quickState.pool.length}</span>
        <span>🔥 chuỗi: ${quickState.streak}</span>
        <span>${quickState.gained} XP</span>
      </div>
      <p class="qtext">${q.q}</p>
      <div class="opts" id="opts">
        ${q.opts.map((o, i) => `<button class="opt-btn" data-i="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join("")}
      </div>
      <div id="feedback"></div>
    </div>`;
  bindBack();
  $("#opts").querySelectorAll(".opt-btn").forEach((btn) => btn.addEventListener("click", () => quickAnswer(+btn.dataset.i)));
}
function startQuick() {
  const shuffled = [...QUICKBANK].sort(() => Math.random() - 0.5).slice(0, Math.min(10, QUICKBANK.length));
  quickState = { pool: shuffled, idx: 0, streak: 0, bestStreak: 0, gained: 0, correct: 0, answered: false };
}
function quickAnswer(i) {
  if (quickState.answered) return;
  quickState.answered = true;
  const q = quickState.pool[quickState.idx];
  const ok = i === q.correct;
  const opts = $("#opts").querySelectorAll(".opt-btn");
  opts[q.correct].classList.add("opt-correct");
  if (!ok) opts[i].classList.add("opt-wrong");
  opts.forEach((b) => (b.disabled = true));
  if (ok) {
    quickState.streak++; quickState.correct++;
    quickState.bestStreak = Math.max(quickState.bestStreak, quickState.streak);
    const bonus = Math.min(quickState.streak, 5) * 2;
    quickState.gained += 10 + bonus;
  } else quickState.streak = 0;
  const xp = LS.get(QUICKXP_KEY, 0);
  LS.set(QUICKXP_KEY, xp + (ok ? 10 + Math.min(quickState.streak, 5) * 2 : 0));
  $("#feedback").innerHTML = `<div class="fb ${ok ? "fb-ok" : "fb-bad"}">${ok ? "✓ Chính xác" : "✗ Chưa đúng"} — ${q.hint}</div>
    <button class="primary-btn" id="nextQ">Câu tiếp theo →</button>`;
  $("#nextQ").addEventListener("click", () => { quickState.idx++; quickState.answered = false; render(); });
}

// ---------- MỤC 2: chọn chuyên đề → chọn độ khó → làm bài ----------
function renderMuc2Topics() {
  root.innerHTML = backBtn() + `<div class="wrap"><h2>Chọn chuyên đề</h2><div class="cards">
    ${allTopics().map((t) => `<button class="topic-card" data-t="${t.id}"><b>${t.label}</b><span class="muted">Lớp ${t.grade}</span></button>`).join("")}
  </div></div>`;
  bindBack();
  root.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => go({ screen: "muc2-tiers", topicId: b.dataset.t })));
}
function renderMuc2Tiers() {
  const topic = allTopics().find((t) => t.id === state.topicId);
  const p = getProgress();
  root.innerHTML = backBtn("muc2-topics") + `<div class="wrap"><h2>${topic.label}</h2><div class="cards">
    ${topic.tiers.map((tier, idx) => {
      const unlocked = tierUnlocked(topic, tier, idx);
      const best = p[topic.id]?.[tier.id]?.best;
      if (!unlocked) return `<div class="tier-card locked"><b>🔒 ${tier.label}</b><span class="muted">Cần ≥ ${tier.unlockAt}% ở mức trước để mở khóa</span></div>`;
      if (!tier.ready) return `<div class="tier-card locked"><b>${tier.label}</b><span class="muted">Đang soạn nội dung — sẽ bổ sung sau</span></div>`;
      return `<button class="tier-card" data-tier="${tier.id}"><b>${tier.label}</b><span class="muted">${best !== undefined ? `Điểm tốt nhất: ${best.toFixed(0)}%` : "Chưa làm lần nào"}</span></button>`;
    }).join("")}
  </div></div>`;
  bindBack("muc2-topics");
  root.querySelectorAll("[data-tier]").forEach((b) => b.addEventListener("click", () => startDeckQuiz(topic.id, b.dataset.tier)));
}

// ---------- quiz engine dùng chung Mục 2/3 ----------
let quiz = null;
function startDeckQuiz(topicId, tierId) {
  const topic = allTopics().find((t) => t.id === topicId);
  const tier = topic.tiers.find((tr) => tr.id === tierId);
  const deck = tier.data;
  const flat = [
    ...deck.partI.map((q) => ({ part: "I", q })),
    ...deck.partII.map((q) => ({ part: "II", q })),
    ...deck.partIII.map((q) => ({ part: "III", q })),
  ];
  quiz = { topicId, tierId, deck, flat, idx: 0, answers: { I: {}, II: {}, III: {} }, seconds: EXAM_SECONDS, timerId: null };
  quiz.timerId = setInterval(() => { quiz.seconds = Math.max(0, quiz.seconds - 1); updateTimerDisplay(); }, 1000);
  go({ screen: "quiz" });
}
function updateTimerDisplay() { const el = $("#timerDisplay"); if (el) el.textContent = fmtTime(quiz.seconds); }

function renderQuiz() {
  const item = quiz.flat[quiz.idx];
  const isLast = quiz.idx === quiz.flat.length - 1;
  root.innerHTML = `
    <div class="quiz-header">
      <span>Phần ${item.part} · Câu ${item.q.id}</span>
      <span id="timerDisplay" class="timer">${fmtTime(quiz.seconds)}</span>
    </div>
    <div class="chip-row">
      ${quiz.flat.map((it, i) => `<button class="chip ${i === quiz.idx ? "chip-cur" : answeredFlag(it) ? "chip-done" : ""}" data-i="${i}">${it.part === "I" ? it.q.id : it.part === "II" ? "II" + it.q.id : "III" + it.q.id}</button>`).join("")}
    </div>
    <div class="wrap" id="qbody"></div>
    <div class="quiz-footer">
      <button id="prevQ" ${quiz.idx === 0 ? "disabled" : ""}>← Trước</button>
      ${isLast ? `<button class="primary-btn" id="submitQ">Nộp bài</button>` : `<button id="nextQ">Tiếp →</button>`}
    </div>`;
  renderQuestionBody(item);
  root.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => { quiz.idx = +c.dataset.i; renderQuiz(); }));
  $("#prevQ")?.addEventListener("click", () => { quiz.idx--; renderQuiz(); });
  $("#nextQ")?.addEventListener("click", () => { quiz.idx++; renderQuiz(); });
  $("#submitQ")?.addEventListener("click", submitQuiz);
}
function answeredFlag(item) {
  if (item.part === "I") return quiz.answers.I[item.q.id] !== undefined;
  if (item.part === "II") return Object.keys(quiz.answers.II[item.q.id] || {}).length === 4;
  return quiz.answers.III[item.q.id] !== undefined && quiz.answers.III[item.q.id] !== "";
}
function renderQuestionBody(item, single) {
  const el = single || $("#qbody");
  if (item.part === "I") {
    const q = item.q;
    el.innerHTML = `<p class="qtext">${q.q}</p><div class="opts">
      ${q.opts.map((o, i) => `<button class="opt-btn ${quiz.answers.I[q.id] === i ? "opt-sel" : ""}" data-i="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join("")}
    </div>`;
    el.querySelectorAll(".opt-btn").forEach((b) => b.addEventListener("click", () => { quiz.answers.I[q.id] = +b.dataset.i; renderQuiz(); }));
  } else if (item.part === "II") {
    const q = item.q;
    el.innerHTML = `<p class="qtext">${q.stem}</p>${q.graph === "time" ? svgTimeGraph() : ""}
      <div class="tf-list">${q.items.map((it) => {
        const chosen = (quiz.answers.II[q.id] || {})[it.label];
        return `<div class="tf-row"><div><b>${it.label})</b> ${it.text}</div><div class="tf-btns">
          <button class="tf-btn tf-true ${chosen === true ? "sel" : ""}" data-l="${it.label}" data-v="true">Đúng</button>
          <button class="tf-btn tf-false ${chosen === false ? "sel" : ""}" data-l="${it.label}" data-v="false">Sai</button></div></div>`;
      }).join("")}</div>`;
    el.querySelectorAll(".tf-btn").forEach((b) => b.addEventListener("click", () => {
      quiz.answers.II[q.id] = quiz.answers.II[q.id] || {};
      quiz.answers.II[q.id][b.dataset.l] = b.dataset.v === "true";
      renderQuiz();
    }));
  } else {
    const q = item.q;
    el.innerHTML = `<p class="qtext">${q.q}</p>${q.graph === "numeric" ? svgNumericGraph() : ""}
      <div class="sa-row"><input type="text" inputmode="decimal" id="saInput" placeholder="Nhập đáp số..." value="${quiz.answers.III[q.id] || ""}"><span class="muted">${q.unit}</span></div>`;
    $("#saInput", el).addEventListener("input", (e) => { quiz.answers.III[q.id] = e.target.value; });
  }
}

let quizResult = null;
function submitQuiz() {
  clearInterval(quiz.timerId);
  quizResult = gradeDeck(quiz.deck, quiz.answers);
  saveTierResult(quiz.topicId, quiz.tierId, quizResult.pct, quizResult.total);
  go({ screen: "results" });
}
function renderResults() {
  const r = quizResult, band = bandInfo(r.pct);
  const wrongI = r.detail.I.filter((q) => !q.ok);
  const wrongII = r.detail.II.filter((g) => g.pts < 1.0);
  const wrongIII = r.detail.III.filter((q) => !q.ok);
  root.innerHTML = `<div class="wrap">
    <div class="result-card">
      <div class="eyebrow" style="color:#fff9">KẾT QUẢ</div>
      <div class="score-big">${r.total.toFixed(2)} <span class="score-max">/ ${r.max.toFixed(1)}</span></div>
      <div class="muted-light">${r.pct.toFixed(0)}%</div>
      <span class="band-pill ${band.cls}">${band.label}</span>
    </div>
    <div class="score-grid">
      <div class="score-mini"><span>Phần I</span><b>${r.sI.toFixed(2)}</b></div>
      <div class="score-mini"><span>Phần II</span><b>${r.sII.toFixed(2)}</b></div>
      <div class="score-mini"><span>Phần III</span><b>${r.sIII.toFixed(2)}</b></div>
    </div>
    <div class="advice-box ${band.cls}">${band.advice}</div>
    ${(wrongI.length + wrongII.length + wrongIII.length === 0)
      ? `<div class="advice-box band-green">🎉 Trọn vẹn — không có câu nào cần xem lại!</div>`
      : `<h3>Câu cần xem lại — bấm để luyện riêng câu đó</h3><div class="wrong-list">
          ${wrongI.map((q) => `<button class="wrong-item" data-review="I-${q.id}"><span>Phần I · Câu ${q.id}</span><span class="tagpill">${q.mucdo}</span></button>`).join("")}
          ${wrongII.map((g) => `<button class="wrong-item" data-review="II-${g.id}"><span>Phần II · Câu ${g.id}</span><span class="tagpill">${g.pts.toFixed(2)}/1,00đ</span></button>`).join("")}
          ${wrongIII.map((q) => `<button class="wrong-item" data-review="III-${q.id}"><span>Phần III · Câu ${q.id}</span></button>`).join("")}
        </div>`}
    <button class="primary-btn" id="backHome">Về trang chủ</button>
  </div>`;
  root.querySelectorAll("[data-review]").forEach((b) => b.addEventListener("click", () => {
    const [part, id] = b.dataset.review.split("-");
    go({ screen: "review", reviewTarget: { part, id: +id } });
  }));
  $("#backHome").addEventListener("click", () => go({ screen: "home" }));
}

// ---------- luyện riêng 1 câu sai (không tính lại điểm gốc) ----------
function renderReview() {
  const { part, id } = state.reviewTarget;
  const item = quiz.flat.find((it) => it.part === part && it.q.id === id);
  root.innerHTML = `<button class="back-btn" id="toResults">← Quay lại kết quả</button>
    <div class="wrap"><div class="review-tag">Luyện riêng câu này — không ảnh hưởng điểm đã nộp</div><div id="qbody"></div></div>`;
  $("#toResults").addEventListener("click", () => go({ screen: "results" }));
  // reset đáp án riêng cho phần luyện, không đụng vào answers gốc đã chấm
  const tempAnswers = { I: {}, II: {}, III: {} };
  const origAnswers = quiz.answers;
  quiz.answers = tempAnswers;
  renderReviewBody(item);
  quiz.answers = origAnswers;
}
function renderReviewBody(item) {
  const el = $("#qbody");
  if (item.part === "I") {
    const q = item.q;
    el.innerHTML = `<p class="qtext">${q.q}</p><div class="opts">${q.opts.map((o, i) => `<button class="opt-btn" data-i="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join("")}</div><div id="rfb"></div>`;
    el.querySelectorAll(".opt-btn").forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.i, ok = i === q.correct;
      el.querySelectorAll(".opt-btn").forEach((x) => (x.disabled = true));
      el.querySelectorAll(".opt-btn")[q.correct].classList.add("opt-correct");
      if (!ok) b.classList.add("opt-wrong");
      $("#rfb").innerHTML = `<div class="fb ${ok ? "fb-ok" : "fb-bad"}">${ok ? "✓ Đúng rồi!" : "✗ Chưa đúng"} — ${q.hint}</div>`;
    }));
  } else if (item.part === "II") {
    const q = item.q;
    el.innerHTML = `<p class="qtext">${q.stem}</p>${q.graph === "time" ? svgTimeGraph() : ""}<div class="tf-list">${q.items.map((it) => `
      <div class="tf-row"><div><b>${it.label})</b> ${it.text}</div><div class="tf-btns">
        <button class="tf-btn tf-true" data-l="${it.label}" data-v="true">Đúng</button>
        <button class="tf-btn tf-false" data-l="${it.label}" data-v="false">Sai</button></div>
      <div class="rfb-inline" id="rfb-${it.label}"></div></div>`).join("")}</div>`;
    q.items.forEach((it) => {
      el.querySelectorAll(`[data-l="${it.label}"]`).forEach((b) => b.addEventListener("click", () => {
        const v = b.dataset.v === "true", ok = v === it.correct;
        el.querySelectorAll(`[data-l="${it.label}"]`).forEach((x) => (x.disabled = true));
        $(`#rfb-${it.label}`).innerHTML = `<span class="fb-inline ${ok ? "fb-ok" : "fb-bad"}">${ok ? "✓" : "✗"} ${it.hint}</span>`;
      }));
    });
  } else {
    const q = item.q;
    el.innerHTML = `<p class="qtext">${q.q}</p>${q.graph === "numeric" ? svgNumericGraph() : ""}
      <div class="sa-row"><input type="text" inputmode="decimal" id="saInput" placeholder="Nhập đáp số..."><span class="muted">${q.unit}</span></div>
      <button class="primary-btn" id="checkSA">Kiểm tra</button><div id="rfb"></div>`;
    $("#checkSA").addEventListener("click", () => {
      const v = parseNumber($("#saInput").value), ok = !isNaN(v) && q.check(v);
      $("#rfb").innerHTML = `<div class="fb ${ok ? "fb-ok" : "fb-bad"}">${ok ? "✓ Đúng rồi!" : `✗ Đáp án đúng: ${q.correctDisplay}`} — ${q.hint}</div>`;
    });
  }
}

// ---------- MỤC 3: full test (khung, nội dung bổ sung sau) ----------
function renderMuc3() {
  root.innerHTML = backBtn() + `<div class="wrap">
    <h2>Full test</h2>
    <p class="muted">Đề tổng hợp mô phỏng cấu trúc thi thật (Toán 90 phút / Lý-Hóa 50 phút, đủ 3 phần) đang được soạn. Mở khóa khi hoàn thành ít nhất 1 chuyên đề Mục 2 ở mức Cơ bản ≥ 70%.</p>
  </div>`;
  bindBack();
}

// ---------- điều hướng dùng chung ----------
function backBtn(target) { return `<button class="back-btn" data-back="${target || "home"}">← Quay lại</button>`; }
function bindBack(target) { root.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", () => go({ screen: b.dataset.back || target || "home" }))); }

function render() {
  if (state.screen === "home") return renderHome();
  if (state.screen === "muc1") return renderMuc1();
  if (state.screen === "muc2-topics") return renderMuc2Topics();
  if (state.screen === "muc2-tiers") return renderMuc2Tiers();
  if (state.screen === "quiz") return renderQuiz();
  if (state.screen === "results") return renderResults();
  if (state.screen === "review") return renderReview();
  if (state.screen === "muc3") return renderMuc3();
}
render();

// =============================================================
// English Study: ตัวเกม
// =============================================================

// ตั้งค่า: วาง URL ของ Google Apps Script Web App ระหว่างเครื่องหมายคำพูด
// (ดูวิธีใน คู่มือติดตั้ง.md) ถ้าเว้นว่าง เกมเก็บคะแนนไว้ในเครื่องผู้เล่นแทน
const SHEET_URL = "https://script.google.com/macros/s/AKfycbyadObXa1RjbfVnMl6F_lfX0dICPHmKpIfFI0gjiKCy1OcjpPdvFrJsRXhP9Z15YCeu/exec";

const LOCAL_SCORES = "englishStudy.scores.v1";
const LOCAL_NAME = "englishStudy.name";
const MODE_LABEL = { learn: "เรียนก่อนสอบ", quiz: "ทำแบบทดสอบเลย" };
const LETTERS = ["A", "B", "C", "D"];

const $ = (sel) => document.querySelector(sel);
const state = {
  name: "",
  mode: "quiz",
  questions: [],
  answers: [],
  index: 0,
  inQuiz: false,
  result: null, // { score, total, perTopic, attempt }
};

// ---------- ตัวช่วย ----------
function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function icon(id, cls = "icon") {
  return `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
}
function lessonOf(topicId) {
  return LESSONS.find((l) => l.id === topicId) || { title: topicId };
}
function readLocal(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch (e) {
    return fallback;
  }
}
function writeLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* โหมดส่วนตัว: ข้ามไป */ }
}

// ---------- เปลี่ยนหน้าจอ ----------
const SCREENS = ["home", "lessons", "quiz", "review", "summary", "board"];
function show(name) {
  SCREENS.forEach((s) => { $("#screen-" + s).hidden = s !== name; });
  window.scrollTo(0, 0);
  const heading = $("#screen-" + name).querySelector("h1, h2");
  if (heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }
}

function go(target) {
  if (target === "home") {
    if (state.inQuiz && state.answers.some((a) => a !== null) &&
        !confirm("ออกจากแบบทดสอบ? คำตอบที่ทำไว้จะหายไป")) return;
    state.inQuiz = false;
    show("home");
  } else if (target === "lessons") {
    $("#lessons-back").hidden = !state.inQuiz;
    $("#lessons-start").hidden = state.inQuiz;
    show("lessons");
  } else if (target === "board") {
    loadBoard();
    show("board");
  } else if (target === "review") {
    if (state.result) show("review");
  }
}

// ---------- หน้าแรก ----------
function initHome() {
  const input = $("#player-name");
  input.value = readLocal(LOCAL_NAME, "");

  $("#name-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = input.value.trim().replace(/\s+/g, " ");
    if (!name) {
      $("#name-error").hidden = false;
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return;
    }
    $("#name-error").hidden = true;
    input.removeAttribute("aria-invalid");
    state.name = name;
    state.mode = (e.submitter && e.submitter.dataset.mode) || "quiz";
    writeLocal(LOCAL_NAME, name);
    if (state.mode === "learn") go("lessons");
    else startQuiz();
  });
  input.addEventListener("input", () => {
    if (input.value.trim()) {
      $("#name-error").hidden = true;
      input.removeAttribute("aria-invalid");
    }
  });
}

// ---------- บทเรียน ----------
function renderLessons() {
  $("#lesson-list").innerHTML = LESSONS.map((l, i) => `
    <details class="lesson"${i === 0 ? " open" : ""}>
      <summary>
        <span class="lesson-num" aria-hidden="true">${i + 1}</span>
        <span class="lesson-title"><strong>${esc(l.title)}</strong><span>${esc(l.thai)}</span></span>
        ${icon("i-right")}
      </summary>
      <div class="lesson-body">
        <p>${esc(l.explain)}</p>
        <h3>โครงสร้าง</h3>
        <ul class="structure">${l.structure.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        <h3>ตัวอย่างประโยค</h3>
        <ul class="examples">${l.examples.map((x) => `
          <li><p class="en" lang="en">${esc(x.en)}</p><p class="th">${esc(x.th)}</p></li>`).join("")}
        </ul>
      </div>
    </details>`).join("");

  $("#lessons-start").addEventListener("click", () => {
    if (!state.name) { show("home"); $("#player-name").focus(); return; }
    startQuiz();
  });
  $("#lessons-back").addEventListener("click", () => show("quiz"));
}

// ---------- แบบทดสอบ ----------
function startQuiz() {
  state.questions = QUESTIONS.map((q) => {
    const order = shuffle([0, 1, 2, 3]);
    return { ...q, choices: order.map((k) => q.choices[k]), answer: order.indexOf(q.answer) };
  });
  state.answers = new Array(state.questions.length).fill(null);
  state.index = 0;
  state.inQuiz = true;
  state.result = null;
  $("#quiz-warn").textContent = "";
  renderQuestion();
  show("quiz");
}

function renderQuestion() {
  const total = state.questions.length;
  const q = state.questions[state.index];
  const answered = state.answers.filter((a) => a !== null).length;

  $("#quiz-count").textContent = `ข้อ ${state.index + 1} / ${total}`;
  $("#quiz-topic").textContent = lessonOf(q.topic).title;
  $("#progress-bar").style.width = `${(answered / total) * 100}%`;
  const bar = document.querySelector(".progress");
  bar.setAttribute("aria-valuemax", total);
  bar.setAttribute("aria-valuenow", answered);

  $("#quiz-q").innerHTML = esc(q.q).replace(/_{2,}/g, '<span class="blank" aria-label="ช่องว่าง"></span>');
  $("#quiz-q").setAttribute("lang", "en");

  $("#quiz-choices").innerHTML = q.choices.map((c, i) => `
    <button type="button" class="choice" role="radio" aria-checked="${state.answers[state.index] === i}" data-i="${i}">
      <span class="choice-letter" aria-hidden="true">${LETTERS[i]}</span><span lang="en">${esc(c)}</span>
    </button>`).join("");

  $("#dots").innerHTML = state.questions.map((_, i) => `
    <button type="button" class="dot${state.answers[i] !== null ? " done" : ""}${i === state.index ? " current" : ""}"
      data-i="${i}" aria-label="ไปข้อ ${i + 1}${state.answers[i] !== null ? " (ตอบแล้ว)" : ""}">${i + 1}</button>`).join("");

  $("#quiz-prev").disabled = state.index === 0;
  const last = state.index === total - 1;
  $("#quiz-next").innerHTML = last ? `ส่งคำตอบ${icon("i-check")}` : `ถัดไป${icon("i-right")}`;
}

function choose(i) {
  const firstTime = state.answers[state.index] === null;
  state.answers[state.index] = i;
  $("#quiz-warn").textContent = "";
  renderQuestion();
  // ตอบครั้งแรกแล้วไปข้อถัดไปให้อัตโนมัติ
  if (firstTime && state.index < state.questions.length - 1) {
    setTimeout(() => {
      state.index++;
      renderQuestion();
      const first = document.querySelector(".choice");
      if (first) first.focus({ preventScroll: true });
    }, 280);
  }
}

function initQuiz() {
  $("#quiz-choices").addEventListener("click", (e) => {
    const btn = e.target.closest(".choice");
    if (btn) choose(Number(btn.dataset.i));
  });
  $("#dots").addEventListener("click", (e) => {
    const btn = e.target.closest(".dot");
    if (!btn) return;
    state.index = Number(btn.dataset.i);
    renderQuestion();
  });
  $("#quiz-prev").addEventListener("click", () => {
    if (state.index > 0) { state.index--; renderQuestion(); }
  });
  $("#quiz-next").addEventListener("click", () => {
    if (state.index < state.questions.length - 1) {
      state.index++;
      renderQuestion();
      return;
    }
    const missing = state.answers.map((a, i) => (a === null ? i + 1 : null)).filter(Boolean);
    if (missing.length) {
      $("#quiz-warn").textContent = `ยังไม่ได้ตอบข้อ ${missing.join(", ")}`;
      state.index = missing[0] - 1;
      renderQuestion();
      return;
    }
    submitQuiz();
  });
}

// ---------- ส่งคำตอบ / เฉลย ----------
function submitQuiz() {
  const qs = state.questions;
  const perTopic = {};
  let score = 0;
  qs.forEach((q, i) => {
    const ok = state.answers[i] === q.answer;
    if (ok) score++;
    perTopic[q.topic] = perTopic[q.topic] || { ok: 0, total: 0 };
    perTopic[q.topic].total++;
    if (ok) perTopic[q.topic].ok++;
  });
  state.inQuiz = false;
  state.result = { score, total: qs.length, perTopic, attempt: null };

  renderReview();
  renderSummary();
  show("review");
  saveScore();
}

function renderReview() {
  const { score, total } = state.result;
  $("#review-score").textContent = `คุณตอบถูก ${score} จาก ${total} ข้อ`;
  $("#review-list").innerHTML = state.questions.map((q, i) => {
    const mine = state.answers[i];
    const ok = mine === q.answer;
    const qText = esc(q.q).replace(/_{2,}/g, "_____");
    const answers = ok
      ? `<div class="ans ans-ok">${icon("i-check", "icon sm")}<span lang="en">${esc(q.choices[q.answer])}</span><small>คำตอบของคุณ</small></div>`
      : `<div class="ans ans-bad">${icon("i-x", "icon sm")}<span lang="en">${esc(q.choices[mine])}</span><small>คำตอบของคุณ</small></div>
         <div class="ans ans-ok">${icon("i-check", "icon sm")}<span lang="en">${esc(q.choices[q.answer])}</span><small>คำตอบที่ถูก</small></div>`;
    return `
      <li class="review-item ${ok ? "is-ok" : "is-bad"}">
        <div class="review-top">
          <span>ข้อ ${i + 1} · ${esc(lessonOf(q.topic).title)}</span>
          <span class="tag ${ok ? "tag-ok" : "tag-bad"}">${ok ? icon("i-check", "icon sm") + "ถูก" : icon("i-x", "icon sm") + "ผิด"}</span>
        </div>
        <p class="review-q" lang="en">${qText}</p>
        ${answers}
        <p class="review-explain">${esc(q.explain)}</p>
      </li>`;
  }).join("");
}

function renderSummary() {
  const { score, total, perTopic, attempt } = state.result;
  $("#summary-name").textContent = state.name;
  $("#summary-score").textContent = score;
  document.querySelector(".score-total").textContent = `/ ${total}`;
  $("#score-ring").style.setProperty("--p", Math.round((score / total) * 100));
  $("#summary-mode").textContent = MODE_LABEL[state.mode];
  $("#summary-attempt").textContent = attempt ? `ครั้งที่ ${attempt}` : "-";

  const ratio = score / total;
  $("#summary-msg").textContent =
    ratio >= 0.85 ? "ยอดเยี่ยม คุณเข้าใจเกือบทุกหัวข้อ" :
    ratio >= 0.65 ? "ดีมาก ทบทวนข้อที่พลาดอีกนิดก็เต็มแล้ว" :
    ratio >= 0.45 ? "ผ่านครึ่งแล้ว ลองอ่านบทเรียนหัวข้อที่ได้คะแนนน้อย" :
                    "ลองอ่านบทเรียนก่อน แล้วกลับมาเล่นใหม่";

  $("#topic-breakdown").innerHTML = LESSONS.filter((l) => perTopic[l.id]).map((l) => {
    const t = perTopic[l.id];
    return `<div class="bd-row"><span>${esc(l.title)}</span><strong>${t.ok}/${t.total}</strong>
      <div class="bd-bar" aria-hidden="true"><span style="width:${(t.ok / t.total) * 100}%"></span></div></div>`;
  }).join("");
}

// ---------- บันทึกคะแนน ----------
function saveLocal(entry) {
  const all = readLocal(LOCAL_SCORES, []);
  all.push(entry);
  writeLocal(LOCAL_SCORES, all);
  return all.filter((r) => r.name.toLowerCase() === entry.name.toLowerCase()).length;
}

async function saveScore() {
  const entry = {
    name: state.name,
    mode: state.mode,
    score: state.result.score,
    total: state.result.total,
    time: new Date().toISOString(),
  };
  const status = $("#save-status");
  const localAttempt = saveLocal(entry);

  if (!SHEET_URL) {
    state.result.attempt = localAttempt;
    status.textContent = "บันทึกคะแนนไว้ในเครื่องนี้แล้ว";
    renderSummary();
    return;
  }

  status.textContent = "กำลังบันทึกคะแนน...";
  try {
    const res = await fetch(SHEET_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(entry),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "save failed");
    state.result.attempt = data.attempt;
    status.textContent = "บันทึกคะแนนลงตารางของห้องแล้ว";
  } catch (err) {
    state.result.attempt = localAttempt;
    status.textContent = "ส่งคะแนนออนไลน์ไม่สำเร็จ เก็บไว้ในเครื่องนี้แทน";
  }
  renderSummary();
}

// ---------- ตารางคะแนน ----------
function aggregateLocal() {
  const map = {};
  readLocal(LOCAL_SCORES, []).forEach((r) => {
    const key = r.name.toLowerCase();
    if (!map[key]) map[key] = { name: r.name, best: 0, plays: 0 };
    map[key].best = Math.max(map[key].best, r.score);
    map[key].plays++;
  });
  return Object.values(map);
}

// ดึง JSON จาก Apps Script: ใส่เวลาต่อท้ายกันแคช, ตั้งเวลาหมด, ลองซ้ำ 1 ครั้ง
async function fetchBoard() {
  for (let tryNo = 0; tryNo < 2; tryNo++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(`${SHEET_URL}?t=${Date.now()}`, { cache: "no-store", signal: ctrl.signal });
      const data = await res.json();
      if (data && data.ok) return data.players || [];
    } catch (err) {
      /* ลองใหม่ */
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

let boardRequest = 0;
async function loadBoard() {
  const body = $("#board-body");
  const status = $("#board-status");
  const retry = $("#board-retry");
  const reqId = ++boardRequest;
  body.innerHTML = "";
  retry.hidden = true;
  let players = [];

  if (SHEET_URL) {
    status.textContent = "กำลังโหลดคะแนนของห้อง...";
    $("#board-note").textContent = "คะแนนสูงสุดของแต่ละคนในห้อง";
    const online = await fetchBoard();
    if (reqId !== boardRequest) return; // มีการโหลดรอบใหม่แล้ว
    if (online === null) {
      status.textContent = "โหลดตารางคะแนนไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วกดลองอีกครั้ง";
      retry.hidden = false;
      return;
    }
    players = online;
    status.textContent = "";
  } else {
    players = aggregateLocal();
    $("#board-note").textContent = "คะแนนสูงสุดของแต่ละคนที่เล่นในเครื่องนี้";
    status.textContent = "";
  }

  players.sort((a, b) => b.best - a.best || a.plays - b.plays || a.name.localeCompare(b.name, "th"));
  if (!players.length) {
    status.textContent = "ยังไม่มีคะแนน เล่นรอบแรกเลย";
    return;
  }
  const me = (state.name || readLocal(LOCAL_NAME, "")).toLowerCase();
  body.innerHTML = players.map((p, i) => `
    <tr class="${p.name.toLowerCase() === me ? "me" : ""}">
      <td><span class="rank${i === 0 ? " rank-1" : ""}">${i + 1}</span></td>
      <td class="name-cell">${esc(p.name)}</td>
      <td>${p.best}</td>
      <td>${p.plays}</td>
    </tr>`).join("");
}

// ---------- เล่นใหม่ ----------
function replay() {
  if (!state.name) { show("home"); return; }
  startQuiz();
}

// ---------- เริ่มทำงาน ----------
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-go]");
  if (btn) go(btn.dataset.go);
});
$("#review-next").addEventListener("click", () => show("summary"));
$("#btn-replay").addEventListener("click", replay);
$("#board-replay").addEventListener("click", replay);
$("#board-retry").addEventListener("click", loadBoard);

initHome();
renderLessons();
initQuiz();
show("home");

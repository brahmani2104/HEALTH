/* Health — standalone recreation of a WHOOP-style tracker.
 *
 * No backend, no accounts, no personal data: everything lives in
 * localStorage and the seed below is clearly labelled DEMO data.
 * Recovery uses only relevant signals that actually exist; missing
 * signals renormalise the weights instead of being faked.
 */
"use strict";

/* ============================== constants ============================== */

const STORE_KEY = "health-app-v1";
const DAY = 86400000;

// Preset foods: kcal + protein per 100 g as eaten.
// South Indian curry values include typical cooking oil (gingelly etc.).
const FOODS = {
  "chicken curry":    { kcal: 190, protein: 19, unitG: { plate: 300, bowl: 200, piece: 80 } },
  "fish curry":       { kcal: 145, protein: 16, unitG: { plate: 300, bowl: 200, piece: 80 } },
  "prawn curry":      { kcal: 150, protein: 18, unitG: { plate: 300, bowl: 200, piece: 30 } },
  "egg curry":        { kcal: 165, protein: 11, unitG: { plate: 250, bowl: 180, piece: 55 } },
  "chicken biryani":  { kcal: 192, protein: 8,  unitG: { plate: 500, bowl: 300 } },
  "rice":             { kcal: 130, protein: 2.7, unitG: { plate: 300, bowl: 200, cup: 180 } },
  "sambar":           { kcal: 65,  protein: 3,  unitG: { bowl: 200, cup: 180 } },
  "rasam":            { kcal: 35,  protein: 1.2, unitG: { bowl: 200, cup: 180 } },
  "dosa":             { kcal: 168, protein: 4,  unitG: { piece: 90, plate: 180 } },
  "idli":             { kcal: 128, protein: 4,  unitG: { piece: 40, plate: 160 } },
  "boiled egg":       { kcal: 155, protein: 13, unitG: { piece: 50 } },
  "curd":             { kcal: 62,  protein: 3.1, unitG: { bowl: 150, cup: 150 } },
  "whey protein":     { kcal: 400, protein: 80, unitG: { piece: 30 } },
  "salad":            { kcal: 20,  protein: 1,  unitG: { plate: 150, bowl: 100 } },
};

// Exercises with MET values (Compendium of Physical Activities, approx.).
const EXERCISES = {
  "Treadmill walk": 5.0,
  "Treadmill run": 9.8,
  "Cycling": 7.5,
  "Mat core": 3.8,
  "Dumbbells — back": 5.0,
  "Dumbbells — thighs & legs": 5.5,
  "Terrace walking": 3.5,
};

const FAST_STAGES = [
  { until: 4,  name: "Fed / digesting",        body: "Insulin is up, your body is using the meal you just ate.", feel: "Full, steady energy." },
  { until: 12, name: "Insulin falling",        body: "Insulin drops and stored glycogen becomes the main fuel.", feel: "Normal; hunger comes in waves." },
  { until: 16, name: "Fat burning rises",      body: "Glycogen runs low, lipolysis (fat release) increases.", feel: "Lighter, sometimes sharper focus." },
  { until: 24, name: "Ketones rising",         body: "The liver makes more ketones from fat for fuel.", feel: "Hunger often fades; stay hydrated." },
  { until: Infinity, name: "Deeper ketosis",   body: "Ketones higher still. Autophagy may increase — human evidence is limited.", feel: "Take it easy; break the fast if you feel unwell." },
];

const CYCLE_PHASES = {
  Menstrual:  { feel: "Energy low, cramps possible, appetite may rise.", tip: "Gentle walk / mobility; iron-rich food helps." },
  Follicular: { feel: "Energy and mood usually rise; training feels easier.", tip: "Good window to push gym a little." },
  Ovulation:  { feel: "Peak energy and confidence for many people.", tip: "Strongest training days; stay hydrated." },
  Luteal:     { feel: "Energy dips, cravings and bloating possible, sleep lighter.", tip: "Moderate training; protein + water help cravings." },
};

/* ============================== helpers ============================== */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round = (v) => Math.round(v);
const todayKey = (d = new Date()) => toKey(d);
function toKey(d) {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
}
function addDays(key, n) { const d = new Date(key + "T12:00:00"); d.setDate(d.getDate() + n); return toKey(d); }
function fmtDate(key) {
  return new Date(key + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}
function fmtTime(iso) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}
function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

/* ============================== state ============================== */

function demoState() {
  // DEMO seed only — invented numbers so the UI has something to show.
  const days = {};
  const sleepPattern = [7.2, 6.8, 7.9, 8.1, 6.5, 7.4, 7.0, 8.3, 7.6, 6.9, 7.8, 7.1, 8.0, 7.5];
  for (let i = 13; i >= 0; i--) {
    const key = addDays(todayKey(), -i);
    const hours = sleepPattern[13 - i];
    const wake = new Date(key + "T07:00:00");
    const bed = new Date(wake.getTime() - hours * 3600000);
    days[key] = {
      steps: 5200 + ((13 - i) * 613) % 5600,
      activeKcal: 140 + ((13 - i) * 37) % 180,
      waterMl: i === 0 ? 1250 : 2200 + ((13 - i) * 211) % 900,
      weightKg: i % 3 === 0 ? 70 - (13 - i) * 0.06 : null, // demo trend
      sleep: { bed: bed.toISOString(), wake: wake.toISOString(), hours, source: "demo" },
      meals: [], gym: [],
      fasting: { start: null, end: null, targetH: 16, firstMeal: "13:00", lastMeal: "20:00" },
      waterTicks: { warm: i !== 0, beforeLunch: false, beforeDinner: false },
    };
  }
  const t = days[todayKey()];
  t.meals = [
    { id: "demo1", meal: "lunch", name: "rice", qty: 1, unit: "plate", grams: 300, kcal: 390, protein: 8, time: "13:10", photo: null },
    { id: "demo2", meal: "lunch", name: "chicken curry", qty: 150, unit: "g", grams: 150, kcal: 285, protein: 28.5, time: "13:10", photo: null },
  ];
  t.gym = [{ id: "demo-g1", exercise: "Terrace walking", minutes: 35, kcal: 128, note: "demo" }];
  const fastStart = new Date(); fastStart.setHours(20, 0, 0, 0);
  if (fastStart > new Date()) fastStart.setDate(fastStart.getDate() - 1);
  t.fasting.start = fastStart.toISOString();

  return {
    demo: true,
    theme: "dark",
    targets: { kcal: 1550, protein: 110, waterMl: 3000, steps: 10000, sleepH: 8, basalKcal: 1455, weightKg: 70 },
    days,
    cycle: { enabled: true, flow: {}, selected: todayKey(), month: todayKey().slice(0, 7) },
    layout: { order: {}, closed: {} },
    enoughDismissed: null,
  };
}

let state = load();
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* fall through to demo */ }
  const s = demoState();
  localStorage.setItem(STORE_KEY, JSON.stringify(s));
  return s;
}
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

function day(key = todayKey()) {
  if (!state.days[key]) {
    state.days[key] = {
      steps: null, activeKcal: null, waterMl: 0, weightKg: null, sleep: null,
      meals: [], gym: [],
      fasting: { start: null, end: null, targetH: 16, firstMeal: null, lastMeal: null },
      waterTicks: { warm: false, beforeLunch: false, beforeDinner: false },
    };
  }
  return state.days[key];
}

/* ============================== derived maths ============================== */

const eaten = (d) => d.meals.reduce((a, m) => a + m.kcal, 0);
const proteinEaten = (d) => d.meals.reduce((a, m) => a + m.protein, 0);
const gymKcal = (d) => d.gym.reduce((a, g) => a + g.kcal, 0);
const stepKcal = (d) => (d.steps == null ? 0 : round(d.steps * 0.027));
function burn(d) {
  // Basal + larger of (device active, steps estimate) vs gym — no double-count.
  const active = Math.max(d.activeKcal || 0, stepKcal(d), gymKcal(d));
  return state.targets.basalKcal + active;
}
function strain(d) {
  const fromSteps = (d.steps || 0) / 10000 * 10;
  const fromGym = gymKcal(d) / 45;
  return clamp(round((fromSteps + fromGym) * 10) / 10, 0, 21);
}

/* Recovery: relevant available signals only, weights renormalise. */
function recovery(key = todayKey()) {
  const d = day(key);
  const prev = day(addDays(key, -1));
  const factors = [];

  if (d.sleep?.hours != null) {
    const ratio = d.sleep.hours / state.targets.sleepH;
    factors.push({
      name: "Sleep", weight: 0.45,
      score: clamp(ratio * 100, 0, 100),
      detail: `${d.sleep.hours.toFixed(1)}h of ${state.targets.sleepH}h need`,
    });
  }
  if (prev.steps != null || prev.gym.length) {
    const s = strain(prev);
    factors.push({
      name: "Yesterday's strain", weight: 0.2,
      score: clamp(100 - Math.max(0, s - 10) * 6, 25, 100),
      detail: `strain ${s.toFixed(1)} / 21`,
    });
  }
  if (prev.meals.length) {
    const p = proteinEaten(prev) / state.targets.protein;
    const deficit = burn(prev) - eaten(prev);
    const deficitScore = deficit > 700 ? 55 : deficit < 0 ? 70 : 95;
    factors.push({
      name: "Protein & deficit", weight: 0.15,
      score: clamp(p * 60 + deficitScore * 0.4, 0, 100),
      detail: `${round(proteinEaten(prev))}g protein, ${round(deficit)} kcal deficit`,
    });
  }
  if (prev.waterMl) {
    factors.push({
      name: "Water", weight: 0.1,
      score: clamp(prev.waterMl / state.targets.waterMl * 100, 0, 100),
      detail: `${(prev.waterMl / 1000).toFixed(1)}L of ${(state.targets.waterMl / 1000).toFixed(1)}L`,
    });
  }
  const weights = Object.keys(state.days).sort()
    .map((k) => state.days[k].weightKg).filter((w) => w != null);
  if (weights.length >= 2) {
    const trend = weights[weights.length - 1] - weights[0];
    factors.push({
      name: "Weight trend", weight: 0.1,
      score: trend <= 0 ? 90 : 65,
      detail: `${trend <= 0 ? "▼" : "▲"} ${Math.abs(trend).toFixed(1)} kg vs start`,
    });
  }

  const totalW = factors.reduce((a, f) => a + f.weight, 0) || 1;
  const pct = factors.length
    ? round(factors.reduce((a, f) => a + f.score * (f.weight / totalW), 0))
    : null;
  factors.forEach((f) => { f.points = round(f.score * (f.weight / totalW)); });
  const band = pct == null ? null : pct >= 67 ? "green" : pct >= 34 ? "yellow" : "red";
  return { pct, band, factors, signals: factors.length, ofSignals: 5 };
}
const bandWord = (b) => ({ green: "Primed", yellow: "Maintaining", red: "Rest" }[b] || "—");

/* Fasting */
function fastInfo(d = day()) {
  const f = d.fasting;
  if (!f.start) return null;
  const end = f.end ? new Date(f.end) : new Date();
  const hours = Math.max(0, (end - new Date(f.start)) / 3600000);
  const stage = FAST_STAGES.find((s) => hours < s.until) || FAST_STAGES.at(-1);
  const nextIn = stage.until === Infinity ? null : stage.until - hours;
  const kcalBurnt = round(state.targets.basalKcal / 24 * hours + stepKcal(d) / 2);
  const fatG = [round(kcalBurnt * 0.55 / 7.7), round(kcalBurnt * 0.8 / 7.7)];
  const fatShare = clamp(25 + hours * 3.5, 25, 85);
  return { hours, stage, nextIn, kcalBurnt, fatG, fatShare, live: !f.end, targetH: f.targetH || 16 };
}

/* Cycle */
function cycleInfo(key) {
  const starts = periodStarts();
  if (!starts.length) return null;
  const start = [...starts].reverse().find((s) => s <= key) || starts[0];
  const cycleDay = Math.floor((new Date(key) - new Date(start)) / DAY) + 1;
  const avg = averageCycleLength(starts);
  const phase = cycleDay <= 5 ? "Menstrual"
    : cycleDay <= avg - 15 ? "Follicular"
    : cycleDay <= avg - 13 ? "Ovulation" : "Luteal";
  return { cycleDay, phase, avg, nextPeriod: addDays(start, avg), ovulation: addDays(start, avg - 14) };
}
function periodStarts() {
  const flowDays = Object.keys(state.cycle.flow).filter((k) => state.cycle.flow[k] === "flow").sort();
  return flowDays.filter((k) => state.cycle.flow[addDays(k, -1)] !== "flow");
}
function averageCycleLength(starts) {
  if (starts.length < 2) return 28;
  const gaps = starts.slice(1).map((s, i) => (new Date(s) - new Date(starts[i])) / DAY);
  return clamp(round(gaps.reduce((a, b) => a + b, 0) / gaps.length), 21, 40);
}

/* ============================== rendering ============================== */

let activeTab = "today";
const TAB_TITLES = { today: "Today", sleep: "Sleep", strain: "Strain", food: "Food", history: "History", more: "More" };

function dial(label, value, sub, fraction, color) {
  const r = 40, c = 2 * Math.PI * r;
  const filled = clamp(fraction, 0, 1) * c;
  return `<button class="dial" data-dial="${label.toLowerCase()}">
    <svg viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--track)" stroke-width="8"/>
      <circle cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="8"
        stroke-linecap="round" stroke-dasharray="${filled} ${c}"
        transform="rotate(-90 50 50)"/>
    </svg>
    <div class="value">${value}</div>
    <div class="label">${label}</div>
    <div class="sub">${sub}</div>
  </button>`;
}

function renderToday() {
  const d = day();
  const rec = recovery();
  const s = strain(d);
  const sleepH = d.sleep?.hours;
  $("#dials").innerHTML =
    dial("Recovery", rec.pct == null ? "—" : rec.pct + "%",
      rec.pct == null ? "no signals yet" : `${bandWord(rec.band)} · ${rec.signals}/${rec.ofSignals} signals`,
      (rec.pct || 0) / 100,
      rec.band === "green" ? "var(--green)" : rec.band === "yellow" ? "var(--yellow)" : "var(--red)") +
    dial("Strain", s.toFixed(1), "of 21", s / 21, "var(--accent)") +
    dial("Sleep", sleepH == null ? "—" : sleepH.toFixed(1) + "h",
      `of ${state.targets.sleepH}h need`, (sleepH || 0) / state.targets.sleepH, "#7c5cff");
  $$("[data-dial]").forEach((el) => el.addEventListener("click", () => {
    if (el.dataset.dial === "recovery") showRecoveryWhy();
    else switchTab(el.dataset.dial === "sleep" ? "sleep" : "strain");
  }));

  renderFastingTimer();
  $("#today-numbers-body").innerHTML = `
    <div class="stat-row">
      <div class="stat"><div class="v">${round(eaten(d))}</div><div class="k">kcal eaten</div></div>
      <div class="stat"><div class="v">${round(proteinEaten(d))}g</div><div class="k">protein / ${state.targets.protein}g</div></div>
      <div class="stat"><div class="v">${(d.waterMl / 1000).toFixed(1)}L</div><div class="k">water / ${(state.targets.waterMl / 1000).toFixed(1)}L</div></div>
      <div class="stat"><div class="v">${d.steps == null ? "—" : d.steps.toLocaleString()}</div><div class="k">steps</div></div>
      <div class="stat"><div class="v">${round(burn(d))}</div><div class="k">kcal burnt est.</div></div>
      <div class="stat"><div class="v">${round(burn(d) - eaten(d))}</div><div class="k">deficit</div></div>
    </div>`;
  setSummary("today-numbers", `${round(eaten(d))} kcal · ${round(proteinEaten(d))}g protein`);

  const coach = rec.band === "green" ? "Primed — train as planned: treadmill / cycling / dumbbells (back, thighs, legs) or mat core."
    : rec.band === "yellow" ? "Maintaining — moderate session, cap the volume. Terrace walk to 10k steps counts."
    : rec.band === "red" ? "Rest — walk gently or mobility only today."
    : "Log sleep / food / water and Recovery will guide training.";
  $("#coach-body").innerHTML = `<p>${coach}</p>
    <p class="muted small">Kit: treadmill · cycling · mat core · 10k-step walking · dumbbells.</p>`;
  setSummary("coach", bandWord(rec.band));
}

function fastingHTML(detail) {
  const d = day();
  const info = fastInfo(d);
  if (!info) {
    return `<p class="muted">No fast running.</p>
      <button class="primary" id="fast-start">Start fast</button>`;
  }
  const hh = Math.floor(info.hours), mm = Math.floor((info.hours % 1) * 60);
  const pct = clamp(info.hours / info.targetH * 100, 0, 100);
  let html = `
    <div class="big">${hh}h ${String(mm).padStart(2, "0")}m</div>
    <div class="bar ${pct >= 100 ? "green" : ""}"><div style="width:${pct}%"></div></div>
    <p><strong>${info.stage.name}</strong>${info.nextIn != null ? ` <span class="muted">· next stage in ~${info.nextIn.toFixed(1)}h</span>` : ""}</p>`;
  if (detail) {
    html += `
      <p class="muted">${info.stage.body}<br>How it may feel: ${info.stage.feel}</p>
      <div class="phase-chips">${FAST_STAGES.map((s) =>
        `<button class="chip-btn ${s === info.stage ? "active" : ""}" data-stage="${s.name}">${s.name}</button>`).join("")}</div>
      <div id="stage-info" class="muted small">Tap a stage to see what happens then.</div>
      <div class="stat-row" style="margin-top:10px">
        <div class="stat"><div class="v">~${info.kcalBurnt}</div><div class="k">kcal burnt in fast (est.)</div></div>
        <div class="stat"><div class="v">${info.fatG[0]}–${info.fatG[1]}g</div><div class="k">body fat (est. range)</div></div>
        <div class="stat"><div class="v">${d.fasting.firstMeal || "—"} → ${d.fasting.lastMeal || "—"}</div><div class="k">first → last meal</div></div>
      </div>
      <p class="muted small" style="margin-top:10px">Fuel mix now (est.)</p>
      <div class="fuel-mix">
        <div style="width:${100 - info.fatShare}%;background:var(--yellow)"></div>
        <div style="width:${info.fatShare}%;background:var(--green)"></div>
      </div>
      <p class="muted small">glycogen ${round(100 - info.fatShare)}% · fat/ketones ${round(info.fatShare)}%</p>
      ${info.hours > 24 ? `<p class="muted small">Over 24h — consider eating; longer isn't always better.</p>` : ""}
      <form id="fast-times" class="form" style="margin-top:10px">
        <div class="row">
          <label>Fast started <input type="datetime-local" name="start" value="${toLocalInput(d.fasting.start)}"></label>
          <label>Fast ended <input type="datetime-local" name="end" value="${d.fasting.end ? toLocalInput(d.fasting.end) : ""}"></label>
          <label>Target h <input type="number" name="targetH" min="8" max="36" value="${info.targetH}"></label>
        </div>
        <div class="row">
          <button type="submit" class="ghost">Save times</button>
          <button type="button" class="ghost" id="fast-extend">+1h extend</button>
          ${info.live ? `<button type="button" class="ghost" id="fast-break">Break fast</button>` : ""}
        </div>
      </form>`;
  }
  return html;
}
function toLocalInput(iso) {
  const d = new Date(iso);
  return `${toKey(d)}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function renderFastingTimer() {
  $("#fasting-timer-body").innerHTML = fastingHTML(false);
  const info = fastInfo();
  setSummary("fasting-timer", info ? `${info.hours.toFixed(1)}h · ${info.stage.name}` : "not fasting");
  bindFastingButtons();
}
function renderFastingDetail() {
  $("#fasting-detail-body").innerHTML = fastingHTML(true);
  const info = fastInfo();
  setSummary("fasting-detail", info ? `${info.hours.toFixed(1)}h / ${info.targetH}h` : "not fasting");
  bindFastingButtons();
  $$("[data-stage]").forEach((btn) => btn.addEventListener("click", () => {
    const s = FAST_STAGES.find((x) => x.name === btn.dataset.stage);
    $("#stage-info").innerHTML = `<strong>${s.name}</strong> — ${s.body} ${s.feel}`;
  }));
  $("#fast-times")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const f = day().fasting;
    if (fd.get("start")) f.start = new Date(fd.get("start")).toISOString();
    f.end = fd.get("end") ? new Date(fd.get("end")).toISOString() : null;
    f.targetH = Number(fd.get("targetH")) || 16;
    save(); renderAll();
  });
}
function bindFastingButtons() {
  $("#fast-start")?.addEventListener("click", () => {
    day().fasting = { ...day().fasting, start: new Date().toISOString(), end: null };
    save(); renderAll();
  });
  $("#fast-break")?.addEventListener("click", () => {
    day().fasting.end = new Date().toISOString();
    save(); renderAll();
  });
  $("#fast-extend")?.addEventListener("click", () => {
    day().fasting.targetH = (day().fasting.targetH || 16) + 1;
    save(); renderAll();
  });
}

/* ---------- Sleep ---------- */
function renderSleep() {
  const keys = Array.from({ length: 14 }, (_, i) => addDays(todayKey(), i - 13));
  const W = 640, H = 190, pad = 24, bw = (W - pad * 2) / 14;
  const maxH = 10;
  const bars = keys.map((key, i) => {
    const d = state.days[key];
    const hours = d?.sleep?.hours;
    const rec = recovery(key);
    const color = rec.band === "green" ? "var(--green)" : rec.band === "yellow" ? "var(--yellow)"
      : rec.band === "red" ? "var(--red)" : "var(--track)";
    const h = hours == null ? 4 : (hours / maxH) * (H - 50);
    return `<rect class="sleep-bar" data-key="${key}" x="${pad + i * bw + 3}" y="${H - 28 - h}"
      width="${bw - 6}" height="${h}" rx="5" fill="${color}" opacity="${hours == null ? 0.35 : 0.92}"/>
      <text x="${pad + i * bw + bw / 2}" y="${H - 10}" text-anchor="middle"
        font-size="10" fill="var(--muted)">${new Date(key + "T12:00:00").getDate()}</text>`;
  }).join("");
  const needY = H - 28 - (state.targets.sleepH / maxH) * (H - 50);
  $("#sleep-chart").innerHTML = `<svg viewBox="0 0 ${W} ${H}">
    <line x1="${pad}" x2="${W - pad}" y1="${needY}" y2="${needY}" stroke="var(--muted)" stroke-dasharray="4 4"/>
    <text x="${W - pad}" y="${needY - 5}" text-anchor="end" font-size="10" fill="var(--muted)">need ${state.targets.sleepH}h</text>
    ${bars}</svg>`;

  const tip = $("#sleep-tooltip");
  $$(".sleep-bar").forEach((bar) => {
    const show = () => {
      const key = bar.dataset.key;
      const d = state.days[key];
      const rec = recovery(key);
      tip.innerHTML = d?.sleep
        ? `<strong>${fmtDate(key)}</strong><br>Recovery ${rec.pct ?? "—"}%<br>${fmtTime(d.sleep.bed)} → ${fmtTime(d.sleep.wake)} · ${d.sleep.hours.toFixed(1)}h`
        : `<strong>${fmtDate(key)}</strong><br>No sleep logged`;
      const wrap = $("#sleep-chart").getBoundingClientRect();
      const r = bar.getBoundingClientRect();
      tip.style.left = `${r.left - wrap.left + r.width / 2}px`;
      tip.style.top = `${r.top - wrap.top}px`;
      tip.hidden = false;
    };
    bar.addEventListener("mouseenter", show);
    bar.addEventListener("click", show);
    bar.addEventListener("mouseleave", () => { tip.hidden = true; });
  });

  const d = day();
  const last7 = keys.slice(-7).map((k) => state.days[k]?.sleep?.hours).filter((h) => h != null);
  const avg = last7.length ? last7.reduce((a, b) => a + b, 0) / last7.length : null;
  $("#sleep-detail-body").innerHTML = d.sleep ? `
    <div class="big">${d.sleep.hours.toFixed(1)}h</div>
    <p class="muted">${fmtTime(d.sleep.bed)} → ${fmtTime(d.sleep.wake)} · from ${esc(d.sleep.source || "manual")} (estimate)</p>
    <div class="bar"><div style="width:${clamp(d.sleep.hours / state.targets.sleepH * 100, 0, 100)}%"></div></div>
    <p class="muted small">7-night average ${avg ? avg.toFixed(1) + "h" : "—"} · debt vs need ${avg ? Math.max(0, (state.targets.sleepH - avg) * 7).toFixed(1) + "h" : "—"}</p>
    <form id="sleep-edit" class="form">
      <div class="row">
        <label>Bed <input type="datetime-local" name="bed" value="${toLocalInput(d.sleep.bed)}"></label>
        <label>Wake <input type="datetime-local" name="wake" value="${toLocalInput(d.sleep.wake)}"></label>
      </div>
      <button class="ghost" type="submit">Save sleep</button>
    </form>`
    : `<p class="muted">No sleep logged yet. In the original app this is estimated from phone usage (last activity at night → first in the morning).</p>`;
  setSummary("sleep-chart", avg ? `avg ${avg.toFixed(1)}h` : "");
  setSummary("sleep-detail", d.sleep ? `${d.sleep.hours.toFixed(1)}h` : "—");
  $("#sleep-edit")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const bed = new Date(fd.get("bed")), wake = new Date(fd.get("wake"));
    day().sleep = { bed: bed.toISOString(), wake: wake.toISOString(), hours: (wake - bed) / 3600000, source: "manual" };
    save(); renderAll();
  });
}

/* ---------- Strain / Gym ---------- */
function renderStrain() {
  const d = day();
  const s = strain(d);
  $("#strain-body").innerHTML = `
    <div class="big">${s.toFixed(1)} <span class="muted" style="font-size:1rem">/ 21</span></div>
    <div class="bar"><div style="width:${s / 21 * 100}%"></div></div>
    <div class="stat-row">
      <div class="stat"><div class="v">${d.steps == null ? "—" : d.steps.toLocaleString()}</div><div class="k">steps / ${state.targets.steps.toLocaleString()}</div></div>
      <div class="stat"><div class="v">${stepKcal(d)}</div><div class="k">step kcal est.</div></div>
      <div class="stat"><div class="v">${gymKcal(d)}</div><div class="k">gym kcal</div></div>
      <div class="stat"><div class="v">${round(burn(d))}</div><div class="k">total burn est.</div></div>
    </div>
    <p class="muted small">In the original app steps sync automatically from Apple Health; here they come from demo data / manual edits in History.</p>`;
  setSummary("strain-detail", `${s.toFixed(1)} / 21`);
  setSummary("gym", gymKcal(d) ? `${gymKcal(d)} kcal` : "");
  $("#gym-list").innerHTML = d.gym.map((g) => `
    <li><span>${esc(g.exercise)}${g.minutes ? ` · ${g.minutes} min` : ""}${g.sets ? ` · ${g.sets}×${g.reps}` : ""}</span>
    <span>${g.kcal} kcal <button class="del" data-del-gym="${g.id}" aria-label="Delete">✕</button></span></li>`).join("");
  $$("[data-del-gym]").forEach((b) => b.addEventListener("click", () => {
    day().gym = day().gym.filter((g) => g.id !== b.dataset.delGym);
    save(); renderAll();
  }));
}

/* ---------- Food / Enough / Water ---------- */
function enoughInfo() {
  const d = day();
  const projectedBurn = burn(d);
  const goal = clamp(state.targets.kcal + Math.max(0, projectedBurn - 1900) * 0.5, 1400, 2100);
  const left = round(goal - eaten(d));
  const proteinLeft = Math.max(0, round(state.targets.protein - proteinEaten(d)));
  const deficit = round(projectedBurn - eaten(d));
  const hour = new Date().getHours() + new Date().getMinutes() / 60;
  let verdict = "Enough ✓", cls = "green";
  if (left > 250 || (proteinLeft > 35 && d.meals.length >= 2)) { verdict = "Eat a bit more"; cls = "yellow"; }
  if (left < -100) { verdict = "Too much for today"; cls = "red"; }
  if (hour > 20.5 && verdict === "Eat a bit more" && left < 450) { verdict = "Done for today ✓"; cls = "green"; }
  const suggest = verdict === "Eat a bit more" && state.enoughDismissed !== todayKey();
  const suggestion = proteinLeft > 30
    ? { name: "chicken curry", grams: 180, kcal: 342, protein: 34 }
    : { name: "boiled egg ×2", grams: 100, kcal: 155, protein: 13 };
  return { goal: round(goal), left, proteinLeft, deficit, projectedBurn: round(projectedBurn), verdict, cls, suggest, suggestion };
}

function renderFood() {
  const d = day();
  const info = enoughInfo();
  $("#enough-body").innerHTML = `
    <div class="big band-${info.cls}">${info.verdict}</div>
    <div class="stat-row" style="margin-top:10px">
      <div class="stat"><div class="v">${round(eaten(d))} / ${info.goal}</div><div class="k">kcal eaten / goal</div></div>
      <div class="stat"><div class="v">${info.left}</div><div class="k">kcal left</div></div>
      <div class="stat"><div class="v">${info.proteinLeft}g</div><div class="k">protein left</div></div>
      <div class="stat"><div class="v">${info.deficit}</div><div class="k">deficit (burn ${info.projectedBurn})</div></div>
    </div>
    ${info.suggest ? `
      <p style="margin-top:12px">Try: <strong>${info.suggestion.name}</strong> — ${info.suggestion.kcal} kcal · ${info.suggestion.protein}g protein</p>
      <div class="row">
        <button class="ghost" id="enough-log">Log it (snack)</button>
        <button class="ghost" id="enough-dismiss">Not hungry</button>
      </div>` : ""}
    <details style="margin-top:10px"><summary class="muted small">Why?</summary>
      <p class="muted small">Goal starts at ${state.targets.kcal} kcal and rises on high-activity days.
      Fastest safe deficit ≈ 400–600 kcal/day. Water: ${(d.waterMl / 1000).toFixed(1)}L so far.</p>
    </details>`;
  setSummary("enough", info.verdict);
  $("#enough-log")?.addEventListener("click", () => {
    addMeal({ meal: "snack", name: info.suggestion.name.replace(" ×2", ""), qty: info.suggestion.grams, unit: "g" });
  });
  $("#enough-dismiss")?.addEventListener("click", () => {
    state.enoughDismissed = todayKey(); save(); renderFood();
  });

  renderFastingDetail();

  const recent = [...new Set(Object.values(state.days).flatMap((x) => x.meals.map((m) => m.name)))].slice(-6);
  $("#recent-foods").innerHTML = recent.map((name) =>
    `<button class="chip-btn" data-recent="${esc(name)}">${esc(name)}</button>`).join("");
  $$("[data-recent]").forEach((b) => b.addEventListener("click", () => {
    $("#food-form [name=name]").value = b.dataset.recent;
  }));

  const meals = ["lunch", "snack", "dinner"];
  $("#food-list").innerHTML = meals.map((meal) => {
    const items = d.meals.filter((m) => m.meal === meal);
    if (!items.length) return "";
    const total = items.reduce((a, m) => a + m.kcal, 0);
    return `<div class="meal-head"><span>${meal[0].toUpperCase() + meal.slice(1)} ${items[0].time || ""}</span><span>${round(total)} kcal</span></div>
      <ul class="list">${items.map((m) => `
        <li>${m.photo ? `<img class="thumb" src="${m.photo}" alt="">` : ""}
          <span>${esc(m.name)} · ${m.qty} ${m.unit}</span>
          <span>${round(m.kcal)} kcal · ${m.protein.toFixed(0)}g
          <button class="del" data-del-meal="${m.id}" aria-label="Delete">✕</button></span></li>`).join("")}
      </ul>`;
  }).join("") || `<p class="muted">Nothing logged yet today.</p>`;
  setSummary("food-log", `${round(eaten(d))} kcal · ${round(proteinEaten(d))}g protein`);
  $$("[data-del-meal]").forEach((b) => b.addEventListener("click", () => {
    day().meals = day().meals.filter((m) => m.id !== b.dataset.delMeal);
    save(); renderAll();
  }));

  const pct = clamp(d.waterMl / state.targets.waterMl * 100, 0, 100);
  $("#water-body").innerHTML = `
    <div class="big">${(d.waterMl / 1000).toFixed(2)}L <span class="muted" style="font-size:1rem">/ ${(state.targets.waterMl / 1000).toFixed(1)}L · ${round(pct)}%</span></div>
    <div class="bar"><div style="width:${pct}%"></div></div>
    <p class="muted small">${Math.max(0, (state.targets.waterMl - d.waterMl) / 1000).toFixed(2)}L left</p>
    <div class="row">
      <button class="ghost" data-water="250">+250 ml</button>
      <button class="ghost" data-water="500">+500 ml</button>
      <button class="ghost" data-water="-250">−250 ml</button>
    </div>
    <div class="form" style="margin-top:12px">
      ${[["warm", "Warm water after waking"], ["beforeLunch", "Water 30 min before lunch"], ["beforeDinner", "Water 30 min before dinner"]]
        .map(([k, label]) => `<label class="check"><input type="checkbox" data-tick="${k}" ${d.waterTicks[k] ? "checked" : ""}> ${label}</label>`).join("")}
    </div>`;
  setSummary("water", `${(d.waterMl / 1000).toFixed(1)}L / ${(state.targets.waterMl / 1000).toFixed(1)}L`);
  $$("[data-water]").forEach((b) => b.addEventListener("click", () => {
    day().waterMl = Math.max(0, day().waterMl + Number(b.dataset.water));
    save(); renderAll();
  }));
  $$("[data-tick]").forEach((c) => c.addEventListener("change", () => {
    day().waterTicks[c.dataset.tick] = c.checked; save();
  }));
}

function addMeal({ meal, name, qty, unit, time, sharing, people, photo }) {
  const key = name.trim().toLowerCase();
  const preset = FOODS[key];
  let grams;
  if (unit === "g") grams = qty;
  else grams = qty * (preset?.unitG?.[unit] || { piece: 60, plate: 300, bowl: 200, cup: 180 }[unit] || 100);
  const per100 = preset || { kcal: 150, protein: 8 }; // unknown food: rough estimate, edit in History
  let kcal = per100.kcal * grams / 100;
  let protein = per100.protein * grams / 100;
  if (sharing && people > 1) { kcal /= people; protein /= people; }
  const now = new Date();
  const timeStr = time || `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const d = day();
  d.meals.push({
    id: "m" + Date.now(), meal, name: key, qty, unit, grams: round(grams),
    kcal: round(kcal), protein: Math.round(protein * 10) / 10, time: timeStr, photo: photo || null,
  });
  // Meal times feed the fasting clock; logging a meal ends a live fast.
  if (!d.fasting.firstMeal || timeStr < d.fasting.firstMeal) d.fasting.firstMeal = timeStr;
  if (!d.fasting.lastMeal || timeStr > d.fasting.lastMeal) d.fasting.lastMeal = timeStr;
  if (d.fasting.start && !d.fasting.end) {
    const end = new Date(`${todayKey()}T${timeStr}:00`);
    if (end > new Date(d.fasting.start)) d.fasting.end = end.toISOString();
  }
  save(); renderAll();
}

/* ---------- History ---------- */
function verdictFor(key) {
  const d = state.days[key];
  if (!d) return "";
  const deficit = round(burn(d) - eaten(d));
  const pace = deficit > 0 ? (deficit * 7 / 7700).toFixed(2) : "0";
  const bits = [
    deficit > 0 ? `Deficit ${deficit} kcal (≈${pace} kg/week pace)` : `Surplus ${-deficit} kcal`,
    `protein ${round(proteinEaten(d))}/${state.targets.protein}g`,
    d.steps != null ? `${d.steps.toLocaleString()} steps` : "steps —",
    `water ${(d.waterMl / 1000).toFixed(1)}L`,
    d.sleep ? `sleep ${d.sleep.hours.toFixed(1)}h` : "sleep —",
  ];
  return bits.join(" · ");
}
function renderHistory() {
  const keys = Object.keys(state.days).sort().reverse();
  $("#history-list").innerHTML = keys.map((key) => {
    const d = state.days[key];
    const rec = recovery(key);
    return `<article class="card history-day">
      <div class="meal-head" style="margin-top:0">
        <span>${fmtDate(key)}${key === todayKey() ? " · today" : ""}</span>
        <span class="${rec.band ? "band-" + rec.band : ""}">${rec.pct == null ? "" : "Recovery " + rec.pct + "%"}</span>
      </div>
      <p class="muted small">${round(eaten(d))} kcal · ${round(proteinEaten(d))}g protein · burn ${round(burn(d))}
        ${d.weightKg != null ? `· ${d.weightKg.toFixed(1)} kg` : ""}
        ${d.fasting.firstMeal ? `· ate ${d.fasting.firstMeal}–${d.fasting.lastMeal || ""}` : ""}</p>
      ${d.meals.length ? `<ul class="list">${d.meals.map((m) =>
        `<li><span>${m.meal} · ${esc(m.name)} ${m.qty}${m.unit}</span><span>${round(m.kcal)} kcal</span></li>`).join("")}</ul>` : ""}
      <div class="verdict">${verdictFor(key)}</div>
    </article>`;
  }).join("");
}

/* ---------- More: targets + cycle ---------- */
function renderMore() {
  const t = state.targets;
  $("#targets-form").innerHTML = `
    <div class="row">
      <label>kcal / day <input name="kcal" type="number" value="${t.kcal}"></label>
      <label>Protein g <input name="protein" type="number" value="${t.protein}"></label>
      <label>Water ml <input name="waterMl" type="number" step="100" value="${t.waterMl}"></label>
    </div>
    <div class="row">
      <label>Steps <input name="steps" type="number" step="500" value="${t.steps}"></label>
      <label>Sleep need h <input name="sleepH" type="number" step="0.5" value="${t.sleepH}"></label>
      <label>Weight kg <input name="weightKg" type="number" step="0.1" value="${t.weightKg}"></label>
    </div>
    <button class="primary" type="submit">Save targets</button>`;
  setSummary("targets", `${t.kcal} kcal · ${t.protein}g protein`);
  setSummary("appearance", state.theme);
  renderCycle();
}

function renderCycle() {
  const body = $("#cycle-body");
  if (!state.cycle.enabled) {
    body.innerHTML = `<p class="muted">Off. Turn on to log period dates and see your phase.</p>
      <button class="primary" id="cycle-on">Turn on Cycle</button>`;
    setSummary("cycle", "off");
    $("#cycle-on").addEventListener("click", () => { state.cycle.enabled = true; save(); renderCycle(); });
    return;
  }
  const [y, m] = state.cycle.month.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  const startOffset = (first.getDay() + 6) % 7; // Monday first
  const daysInMonth = new Date(y, m, 0).getDate();
  const info = cycleInfo(state.cycle.selected);
  const todayInfo = cycleInfo(todayKey());

  let cells = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => `<div class="cal-dow">${d}</div>`).join("");
  for (let i = 0; i < startOffset; i++) cells += `<div></div>`;
  for (let date = 1; date <= daysInMonth; date++) {
    const key = `${y}-${String(m).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
    const flow = state.cycle.flow[key] === "flow";
    const dayInfo = cycleInfo(key);
    const predicted = !flow && dayInfo && key >= todayKey() &&
      (key >= dayInfo.nextPeriod && key < addDays(dayInfo.nextPeriod, 5));
    const ovulation = !flow && dayInfo && key === dayInfo.ovulation;
    const cls = ["cal-day", flow ? "flow" : "", predicted ? "predicted" : "",
      ovulation ? "ovulation" : "", key === todayKey() ? "today" : "",
      key === state.cycle.selected ? "selected" : ""].join(" ");
    cells += `<button class="${cls}" data-cal-day="${key}" title="${dayInfo ? `Day ${dayInfo.cycleDay} · ${dayInfo.phase}` : ""}">${date}</button>`;
  }

  body.innerHTML = `
    ${todayInfo ? `<p><strong>Day ${todayInfo.cycleDay} · ${todayInfo.phase}</strong>
      <span class="muted">· next period ~${fmtDate(todayInfo.nextPeriod)}</span></p>` : `<p class="muted">Log a period to see your phase.</p>`}
    <form id="cycle-range" class="form">
      <div class="row">
        <label>Start <input type="date" name="start" required></label>
        <label>End <input type="date" name="end" required></label>
      </div>
      <button class="primary" type="submit">Log period</button>
    </form>
    <div class="cal-head" style="margin-top:14px">
      <button class="ghost" id="cal-prev" aria-label="Previous month">‹</button>
      <strong>${first.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</strong>
      <button class="ghost" id="cal-next" aria-label="Next month">›</button>
    </div>
    <div class="cal-grid">${cells}</div>
    <p class="muted small">Tap a date for info · double-tap a red day to cancel it.</p>
    <div id="cycle-day-info">${info ? cycleDayHTML(state.cycle.selected, info) : ""}</div>
    <div class="phase-chips">${Object.keys(CYCLE_PHASES).map((p) =>
      `<button class="chip-btn ${info?.phase === p ? "active" : ""}" data-phase="${p}">${p}</button>`).join("")}</div>
    <div id="phase-info" class="muted small">Tap a phase for how it may feel.</div>
    <button class="ghost" id="cycle-off" style="margin-top:10px">Turn off</button>`;
  setSummary("cycle", todayInfo ? `Day ${todayInfo.cycleDay} · ${todayInfo.phase}` : "on");

  $("#cycle-range").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    let k = fd.get("start");
    const end = fd.get("end");
    if (end < k) return;
    while (k <= end) { state.cycle.flow[k] = "flow"; k = addDays(k, 1); }
    state.cycle.selected = end;
    save(); renderCycle();
  });
  const shiftMonth = (n) => {
    const d = new Date(y, m - 1 + n, 1);
    state.cycle.month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    save(); renderCycle();
  };
  $("#cal-prev").addEventListener("click", () => shiftMonth(-1));
  $("#cal-next").addEventListener("click", () => shiftMonth(1));
  $("#cycle-off").addEventListener("click", () => { state.cycle.enabled = false; save(); renderCycle(); });

  $$("[data-cal-day]").forEach((btn) => {
    let lastTap = 0;
    btn.addEventListener("click", () => {
      const now = Date.now();
      const key = btn.dataset.calDay;
      if (now - lastTap < 350 && state.cycle.flow[key] === "flow") {
        delete state.cycle.flow[key]; // double-tap cancels that day
        lastTap = 0;
      } else {
        state.cycle.selected = key;   // single tap selects + shows info
        lastTap = now;
      }
      save(); renderCycle();
    });
  });
  $$("[data-phase]").forEach((btn) => btn.addEventListener("click", () => {
    const p = CYCLE_PHASES[btn.dataset.phase];
    $("#phase-info").innerHTML = `<strong>${btn.dataset.phase}</strong> — ${p.feel} ${p.tip}`;
  }));
}
function cycleDayHTML(key, info) {
  const p = CYCLE_PHASES[info.phase];
  return `<p><strong>${fmtDate(key)}</strong> · Day ${info.cycleDay} · ${info.phase}
    ${state.cycle.flow[key] === "flow" ? "· period" : ""}<br>
    <span class="muted">${p.feel} ${p.tip}</span></p>`;
}

/* ---------- Recovery why sheet ---------- */
function showSheet(html) {
  $("#sheet-content").innerHTML = html;
  $("#sheet-backdrop").hidden = false;
}
function showRecoveryWhy() {
  const rec = recovery();
  if (rec.pct == null) {
    showSheet(`<h2>Recovery</h2><p class="muted">No signals yet — log sleep, food, water or activity first. Nothing is faked.</p>`);
    return;
  }
  showSheet(`
    <h2>Recovery <span class="band-${rec.band}">${rec.pct}% · ${bandWord(rec.band)}</span></h2>
    <p class="muted small">From ${rec.signals} of ${rec.ofSignals} relevant signals actually available.
    Bands: green 67–100 primed · yellow 34–66 maintaining · red 0–33 rest.
    HRV / resting HR would need a wrist sensor — never faked here.</p>
    ${rec.factors.map((f) => `
      <div class="factor">
        <span><strong>${f.name}</strong><br><span class="muted small">${f.detail}</span></span>
        <span class="pts">+${f.points}</span>
      </div>`).join("")}
    <p>${rec.band === "green" ? "Train as planned today."
      : rec.band === "yellow" ? "Moderate today — cap volume, walk to 10k."
      : "Rest today — gentle walk or mobility."}</p>`);
}

/* ============================== layout: collapse + drag ============================== */

function setSummary(card, text) {
  const el = $(`[data-card="${card}"] [data-summary]`);
  if (el) el.textContent = text || "";
}

function applyLayout() {
  $$("[data-sortable]").forEach((grid) => {
    const order = state.layout.order[grid.dataset.sortable];
    if (order) {
      order.forEach((name) => {
        const card = grid.querySelector(`[data-card="${name}"]`);
        if (card) grid.appendChild(card);
      });
    }
  });
  $$(".card[data-card]").forEach((card) => {
    card.classList.toggle("closed", !!state.layout.closed[card.dataset.card]);
  });
}

function initCards() {
  $$(".card[data-card]").forEach((card) => {
    card.querySelector(".collapse")?.addEventListener("click", () => {
      card.classList.toggle("closed");
      state.layout.closed[card.dataset.card] = card.classList.contains("closed");
      save();
    });
  });

  // Drag to reorder within a tab (handle only, so forms stay usable).
  let dragged = null;
  $$(".drag").forEach((handle) => {
    handle.addEventListener("dragstart", (e) => {
      dragged = handle.closest(".card");
      dragged.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
    });
    handle.addEventListener("dragend", () => {
      dragged?.classList.remove("dragging");
      $$(".card").forEach((c) => c.classList.remove("drag-over"));
      if (dragged) {
        const grid = dragged.closest("[data-sortable]");
        if (grid) {
          state.layout.order[grid.dataset.sortable] =
            $$(".card[data-card]", grid).map((c) => c.dataset.card);
          save();
        }
      }
      dragged = null;
    });
  });
  $$(".card[data-card]").forEach((card) => {
    card.addEventListener("dragover", (e) => {
      if (!dragged || dragged === card) return;
      if (dragged.closest("[data-sortable]") !== card.closest("[data-sortable]")) return;
      e.preventDefault();
      card.classList.add("drag-over");
      const rect = card.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2;
      card.parentNode.insertBefore(dragged, after ? card.nextSibling : card);
    });
    card.addEventListener("dragleave", () => card.classList.remove("drag-over"));
  });
}

/* ============================== theme / tabs ============================== */

function applyTheme() {
  const choice = state.theme || "dark";
  const resolved = choice === "auto"
    ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
    : choice;
  document.documentElement.dataset.theme = resolved;
  $("#theme-toggle").textContent = resolved === "dark" ? "☀️" : "🌙";
  $$("#theme-segmented button").forEach((b) =>
    b.classList.toggle("active", b.dataset.themeChoice === choice));
}

function switchTab(tab) {
  activeTab = tab;
  $$(".tab-page").forEach((p) => { p.hidden = p.dataset.page !== tab; });
  $$(".tab-bar button").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  $("#tab-title").textContent = TAB_TITLES[tab];
  $("#tab-subtitle").textContent =
    `${fmtDate(todayKey())}${state.demo ? " · demo data" : ""}`;
  window.scrollTo({ top: 0 });
}

function renderAll() {
  renderToday();
  renderSleep();
  renderStrain();
  renderFood();
  renderHistory();
  renderMore();
  applyLayout();
  applyTheme();
}

/* ============================== wiring ============================== */

function readPhoto(input) {
  return new Promise((resolve) => {
    const file = input?.files?.[0];
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

function init() {
  // Presets
  $("#food-presets").innerHTML = Object.keys(FOODS).map((f) => `<option value="${f}">`).join("");
  $("#gym-exercise").innerHTML = Object.keys(EXERCISES).map((e) => `<option>${e}</option>`).join("");

  $$(".tab-bar button").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));

  $("#theme-toggle").addEventListener("click", () => {
    const current = document.documentElement.dataset.theme;
    state.theme = current === "dark" ? "light" : "dark";
    save(); applyTheme(); setSummary("appearance", state.theme);
  });
  $$("#theme-segmented button").forEach((b) => b.addEventListener("click", () => {
    state.theme = b.dataset.themeChoice;
    save(); applyTheme(); setSummary("appearance", state.theme);
  }));

  $("#food-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const photo = await readPhoto(e.target.elements.photo);
    addMeal({
      meal: fd.get("meal"), name: fd.get("name"), qty: Number(fd.get("qty")),
      unit: fd.get("unit"), time: fd.get("time") || null,
      sharing: !!fd.get("sharing"), people: Number(fd.get("people")) || 1, photo,
    });
    e.target.reset();
  });

  $("#gym-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const exercise = fd.get("exercise");
    const minutes = Number(fd.get("minutes")) || null;
    const sets = Number(fd.get("sets")) || null;
    const reps = Number(fd.get("reps")) || null;
    const deviceKcal = Number(fd.get("deviceKcal")) || null;
    const mins = minutes || (sets && reps ? sets * reps * 0.12 : 20);
    const kcal = deviceKcal || round(EXERCISES[exercise] * 3.5 * state.targets.weightKg / 200 * mins);
    day().gym.push({ id: "g" + Date.now(), exercise, minutes, sets, reps, kcal });
    save(); renderAll();
    e.target.reset();
  });

  $("#targets-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    for (const k of ["kcal", "protein", "waterMl", "steps", "sleepH", "weightKg"]) {
      const v = Number(fd.get(k));
      if (v > 0) state.targets[k] = v;
    }
    save(); renderAll();
  });

  $("#cycle-info-btn").addEventListener("click", () => {
    const info = cycleInfo(todayKey());
    showSheet(info
      ? `<h2>Today · Day ${info.cycleDay} · ${info.phase}</h2>
         <p>${CYCLE_PHASES[info.phase].feel}</p><p class="muted">${CYCLE_PHASES[info.phase].tip}</p>
         <p class="muted small">Next period ~${fmtDate(info.nextPeriod)} · predictions are estimates.</p>`
      : `<h2>Cycle</h2><p class="muted">Log a period first to see today's phase.</p>`);
  });

  $("#reset-layout").addEventListener("click", () => {
    state.layout = { order: {}, closed: {} };
    save(); location.reload();
  });
  $("#reset-demo").addEventListener("click", () => {
    if (confirm("Reset all data back to demo seed?")) {
      localStorage.removeItem(STORE_KEY);
      location.reload();
    }
  });

  $("#sheet-close").addEventListener("click", () => { $("#sheet-backdrop").hidden = true; });
  $("#sheet-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "sheet-backdrop") e.currentTarget.hidden = true;
  });

  initCards();
  renderAll();
  switchTab("today");

  // Live fasting timer: refresh the Today card every 30 s.
  setInterval(() => { if (activeTab === "today") renderFastingTimer(); }, 30000);
}

document.addEventListener("DOMContentLoaded", init);

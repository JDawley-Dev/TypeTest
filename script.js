const LIST = "the be of and a to in he have it that for they with as not on she at by this we you do but from or which one would all will there say who make when can more if no man out other so what time up go about than into could state only new year some take come these know see use get like then first any work now may such give over think most even find day also after way many must look before great back through long where much should well people down own just because good each those feel seem how high too place little world very still nation hand old life tell write become here show house both between need mean call develop under last right move thing general school never same another begin while number part turn real leave might want point form off child few small since against ask late home interest large person end open public follow during present without again hold govern around possible head consider word program problem however lead system set order eye plan run keep face fact group play stand increase early course change help line".split(" ");
const THEMES = ["dark", "light", "nord", "dracula", "forest"];
const TIMES = [15, 30, 60, 120], COUNTS = [10, 25, 50, 100];
const cfg = { type: "time", time: 30, count: 25, punct: false, nums: false };

let words = [], typed = [], els = [], cur = 0;
let started = false, done = false, t0 = 0, timer = null;
let okKeys = 0, allKeys = 0, samples = [], lastSec = 0;

const $ = id => document.getElementById(id);
const wordsEl = $("words"), caret = $("caret"), timerEl = $("timer");

/* ---------- settings bar & themes ---------- */
function buildBar() {
  const amounts = cfg.type === "time" ? TIMES : COUNTS;
  const sel = cfg.type === "time" ? cfg.time : cfg.count;
  $("bar").innerHTML =
    `<button data-t="punct" class="${cfg.punct ? "on" : ""}">@ punctuation</button>` +
    `<button data-t="nums" class="${cfg.nums ? "on" : ""}"># numbers</button><span class="sep"></span>` +
    ["time", "words"].map(t => `<button data-type="${t}" class="${cfg.type === t ? "on" : ""}">${t}</button>`).join("") +
    `<span class="sep"></span>` +
    amounts.map(n => `<button data-n="${n}" class="${n === sel ? "on" : ""}">${n}</button>`).join("");
}
$("bar").onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.t) cfg[b.dataset.t] = !cfg[b.dataset.t];
  if (b.dataset.type) cfg.type = b.dataset.type;
  if (b.dataset.n) cfg[cfg.type === "time" ? "time" : "count"] = +b.dataset.n;
  buildBar(); reset(); b.blur();
};

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("tt-theme", t); } catch (e) {}
  $("themes").innerHTML = THEMES.map(x => `<button data-th="${x}" class="${x === t ? "on" : ""}">${x}</button>`).join("");
  if (done) drawGraph();
}
$("themes").onclick = e => { const b = e.target.closest("button"); if (b) { setTheme(b.dataset.th); b.blur(); } };

/* ---------- word generation ---------- */
function genWords(n) {
  const out = []; let last = "";
  for (let i = 0; i < n; i++) {
    let w;
    if (cfg.nums && Math.random() < 0.15) w = String(Math.floor(Math.random() * Math.pow(10, 1 + Math.floor(Math.random() * 4))));
    else { do { w = LIST[Math.random() * LIST.length | 0]; } while (w === last); }
    last = w;
    if (cfg.punct) {
      if (i === 0 || /[.?!]$/.test(out[i - 1])) w = w[0].toUpperCase() + w.slice(1);
      const r = Math.random();
      if (r < 0.10) w += ","; else if (r < 0.18) w += "."; else if (r < 0.21) w += "?"; else if (r < 0.23) w += "!";
    }
    out.push(w);
  }
  return out;
}

/* ---------- rendering ---------- */
function reset() {
  clearInterval(timer);
  started = done = false; cur = okKeys = allKeys = lastSec = 0; samples = [];
  words = genWords(cfg.type === "time" ? 450 : cfg.count);
  typed = words.map(() => "");
  wordsEl.querySelectorAll(".word").forEach(e => e.remove());
  els = words.map(() => { const s = document.createElement("span"); s.className = "word"; wordsEl.appendChild(s); return s; });
  words.forEach((_, i) => paint(i));
  wordsEl.style.transform = "translateY(0)";
  setLabel();
  $("res").style.display = "none"; $("game").style.display = ""; $("hint").style.visibility = "visible";
  moveCaret();
}
function setLabel(left) {
  timerEl.textContent = cfg.type === "time" ? (left ?? cfg.time) : `${cur}/${cfg.count}`;
}
function paint(i) {
  const w = words[i], t = typed[i]; let h = "";
  for (let j = 0; j < Math.max(w.length, t.length); j++) {
    if (j < w.length) h += `<span class="${j < t.length ? (t[j] === w[j] ? "c" : "e") : ""}">${w[j]}</span>`;
    else h += `<span class="x">${t[j]}</span>`;
  }
  els[i].innerHTML = h;
  els[i].className = "word" + (i < cur && t !== w ? " bad" : "");
}
function moveCaret() {
  const el = els[cur], n = typed[cur].length, l = el.children;
  const x = n < l.length ? l[n].offsetLeft : l[l.length - 1].offsetLeft + l[l.length - 1].offsetWidth;
  caret.style.left = x + "px";
  caret.style.top = (el.offsetTop + 8) + "px";
  const lh = parseFloat(getComputedStyle($("view")).lineHeight);
  const line = Math.round(el.offsetTop / lh);
  wordsEl.style.transform = `translateY(${-Math.max(0, line - 1) * lh}px)`;
}

/* ---------- stats ---------- */
function stats() {
  let good = 0, raw = 0, bad = 0;
  for (let i = 0; i <= cur; i++) {
    const w = words[i], t = typed[i];
    raw += t.length + (i < cur ? 1 : 0);
    if (i < cur && t === w) { good += w.length + 1; continue; }
    for (let j = 0; j < t.length; j++) {
      if (t[j] === w[j]) { if (i === cur) good++; } else bad++;
    }
  }
  return { good, raw, bad };
}

/* ---------- test flow ---------- */
function start() {
  started = true; t0 = performance.now(); $("hint").style.visibility = "hidden";
  timer = setInterval(tick, 100);
}
function tick() {
  const el = (performance.now() - t0) / 1000;
  if (cfg.type === "time") {
    const left = cfg.time - el;
    if (left <= 0) return finish();
    setLabel(Math.ceil(left));
  }
  if (Math.floor(el) > lastSec) {
    lastSec = Math.floor(el);
    const s = stats();
    samples.push({ wpm: s.good / 5 / (el / 60), raw: s.raw / 5 / (el / 60) });
  }
}
function finish() {
  clearInterval(timer); done = true;
  const el = cfg.type === "time" ? cfg.time : (performance.now() - t0) / 1000;
  const s = stats();
  const wpm = Math.round(s.good / 5 / (el / 60)), raw = Math.round(s.raw / 5 / (el / 60));
  const acc = allKeys ? Math.round(okKeys / allKeys * 100) : 0;
  const k = "tt-best-" + cfg.type + (cfg.type === "time" ? cfg.time : cfg.count) + (cfg.punct ? "p" : "") + (cfg.nums ? "n" : "");
  let best = wpm;
  try { best = Math.max(wpm, +localStorage.getItem(k) || 0); localStorage.setItem(k, best); } catch (e) {}
  $("rWpm").textContent = wpm; $("rAcc").textContent = acc + "%"; $("rRaw").textContent = raw;
  $("rChars").textContent = s.good + " / " + s.bad; $("rTime").textContent = Math.round(el) + "s"; $("rBest").textContent = best;
  $("game").style.display = "none"; $("res").style.display = "block"; $("hint").style.visibility = "visible";
  drawGraph();
}

/* ---------- WPM graph ---------- */
function drawGraph() {
  const c = $("graph"); c.style.display = samples.length > 1 ? "block" : "none";
  if (samples.length < 2) return;
  const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1;
  c.width = r.width * d; c.height = r.height * d;
  const g = c.getContext("2d"); g.scale(d, d);
  const css = getComputedStyle(document.documentElement);
  const main = css.getPropertyValue("--main"), sub = css.getPropertyValue("--sub");
  const W = r.width, H = r.height, p = 30;
  const max = Math.max(10, ...samples.map(s => Math.max(s.wpm, s.raw))) * 1.1;
  const X = i => p + (W - 2 * p) * i / (samples.length - 1), Y = v => H - 20 - (H - 20 - 10) * v / max;
  g.font = "11px monospace"; g.fillStyle = sub; g.strokeStyle = sub; g.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const v = max * i / 4, y = Y(v);
    g.globalAlpha = .25; g.beginPath(); g.moveTo(p, y); g.lineTo(W - 5, y); g.stroke();
    g.globalAlpha = 1; g.fillText(Math.round(v), 0, y + 4);
  }
  const line = (key, color, w, dash) => {
    g.beginPath(); g.setLineDash(dash); g.strokeStyle = color; g.lineWidth = w;
    samples.forEach((s, i) => i ? g.lineTo(X(i), Y(s[key])) : g.moveTo(X(i), Y(s[key])));
    g.stroke(); g.setLineDash([]);
  };
  line("raw", sub, 1.5, [4, 4]); line("wpm", main, 2.5, []);
  g.fillStyle = sub; g.fillText("seconds", W / 2 - 20, H - 3);
}

/* ---------- input ---------- */
document.addEventListener("keydown", e => {
  if (e.key === "Tab" || e.key === "Escape") { e.preventDefault(); reset(); return; }
  if (done) { if (e.key === "Enter") reset(); return; }
  if (e.metaKey || e.altKey) return;
  const k = e.key;
  if (k === "Backspace") {
    e.preventDefault();
    if (typed[cur].length) { typed[cur] = e.ctrlKey ? "" : typed[cur].slice(0, -1); paint(cur); }
    else if (cur > 0 && typed[cur - 1] !== words[cur - 1]) { cur--; paint(cur); paint(cur + 1); setLabel(); }
    moveCaret(); return;
  }
  if (k === " ") {
    e.preventDefault();
    if (!typed[cur].length) return;
    cur++; paint(cur - 1); paint(cur); moveCaret();
    if (cfg.type === "words") setLabel();
    return;
  }
  if (k.length === 1 && !e.ctrlKey) {
    e.preventDefault();
    if (!started) start();
    if (typed[cur].length < words[cur].length + 8) {
      allKeys++; if (k === words[cur][typed[cur].length]) okKeys++;
      typed[cur] += k; paint(cur); moveCaret();
      if (cfg.type === "words" && cur === words.length - 1 && typed[cur].length === words[cur].length) finish();
    }
  }
});
$("again").onclick = reset;
window.addEventListener("resize", () => { moveCaret(); if (done) drawGraph(); });

/* ---------- init ---------- */
let saved = null;
try { saved = localStorage.getItem("tt-theme"); } catch (e) {}
setTheme(THEMES.includes(saved) ? saved : (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
buildBar(); reset();
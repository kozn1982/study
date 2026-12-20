/* =========================================================
   国語スタジアム　演出の部品（FX）
   ・演出 ON/OFF の判定（端末の「視差効果を減らす」＋タイトルの設定）
   ・まとめて止められるタイマー（画面を切りかえたら FX.clear()）
   ・画面の揺れ / 粒の演出（canvas 1枚）/ 数字のカウントアップ
   ※ 設定は成績とは別のキー「kokugoStadium_fx」に保存
     （成績の「kokugoStadium_v1」には一切さわらない）
   ========================================================= */
(function () {
"use strict";

var FX_KEY = "kokugoStadium_fx";
var MAX_MS = 1500;                 // 1演出の上限（テンポを守る）
var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

/* ---------- 設定 ---------- */
// mode: "on" / "off" / ""（未設定＝端末の設定に合わせる）
var mode = "";
try { mode = (JSON.parse(localStorage.getItem(FX_KEY) || "{}").mode) || ""; } catch (e) {}
if (mode !== "on" && mode !== "off") mode = "";

function osReduce() { return !!(mq && mq.matches); }
function on() { return mode ? mode === "on" : !osReduce(); }
function apply() {
  var b = document.body; if (!b) return;
  b.classList.toggle("fx-on", on());
  b.classList.toggle("fx-off", !on());
}
function setMode(m) {
  mode = (m === "on" || m === "off") ? m : "";
  try { localStorage.setItem(FX_KEY, JSON.stringify({ mode: mode })); } catch (e) {}
  apply();
  if (!on()) stopParticles();
}
if (mq) {
  var onMq = function () { apply(); if (!on()) stopParticles(); };
  if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);
}

/* ---------- まとめて止められるタイマー ---------- */
var timers = [], frames = [];
function after(ms, fn) {
  var id = setTimeout(function () { timers = timers.filter(function (t) { return t !== id; }); fn(); }, ms);
  timers.push(id); return id;
}
function frame(fn) { var id = requestAnimationFrame(fn); frames.push(id); if (frames.length > 200) frames.splice(0, 100); return id; }
function clear() {
  timers.forEach(clearTimeout); timers = [];
  frames.forEach(cancelAnimationFrame); frames = [];
  stopParticles();
}

/* ---------- 画面の揺れ（演出OFFなら何もしない） ---------- */
function shake(el, px, ms) {
  if (!on() || !el || !el.animate) return;
  px = px || 6; ms = Math.min(ms || 300, MAX_MS);
  el.animate([
    { transform: "translate(0,0)" }, { transform: "translate(" + (-px) + "px," + (px / 2) + "px)" },
    { transform: "translate(" + px + "px," + (-px / 2) + "px)" }, { transform: "translate(" + (-px / 2) + "px,0)" },
    { transform: "translate(0,0)" }
  ], { duration: ms, easing: "ease-out" });
}

/* ---------- 粒の演出（画面全体に canvas を1枚だけ重ねる） ---------- */
var cv = null, cx = null, parts = [], running = false, last = 0, dpr = 1;
function maxParts() { return (window.innerWidth || 360) < 600 ? 100 : 180; }
function ensureCanvas() {
  if (cv) return;
  cv = document.createElement("canvas");
  cv.className = "fx-layer"; cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  cx = cv.getContext("2d");
  resize();
  window.addEventListener("resize", resize);
}
function resize() {
  if (!cv) return;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(window.innerWidth * dpr); cv.height = Math.round(window.innerHeight * dpr);
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
/* opt: { x, y, n, colors[], speed, gravity, life(ms), size, spread(rad), angle(rad), shape:"rect"|"circle"|"star" } ※x,y は画面座標 */
function burst(opt) {
  if (!on()) return;
  ensureCanvas();
  opt = opt || {};
  var cols = opt.colors || ["#ffeb3b", "#ff5722", "#4caf50", "#2196f3", "#e91e63", "#fff"];
  var n = Math.min(opt.n || 20, maxParts() - parts.length);
  var life = Math.min(opt.life || 900, MAX_MS), sp = opt.speed || 4, size = opt.size || 6;
  var ang = opt.angle == null ? -Math.PI / 2 : opt.angle, spread = opt.spread == null ? Math.PI * 2 : opt.spread;
  for (var i = 0; i < n; i++) {
    var a = ang + (Math.random() - .5) * spread, v = sp * (.5 + Math.random() * .7);
    parts.push({ x: opt.x || 0, y: opt.y || 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      g: opt.gravity == null ? .12 : opt.gravity, life: life, age: 0, size: size * (.6 + Math.random() * .6),
      rot: Math.random() * 6, vr: (Math.random() - .5) * .3, col: cols[i % cols.length], shape: opt.shape || "rect" });
  }
  if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
}
function confetti(n) {           // 画面上部から降る紙吹雪
  var w = window.innerWidth || 360;
  for (var k = 0; k < 4; k++) burst({ x: w * (k + .5) / 4, y: -10, n: Math.round((n || 40) / 4), speed: 3, angle: Math.PI / 2, spread: 1.6, gravity: .08, life: 1500, size: 8 });
}
function tick(now) {
  if (!running) return;
  var dt = Math.min(now - last, 50); last = now;      // タブ復帰時の大ジャンプ防止
  var f = dt / 16.7;
  cx.clearRect(0, 0, cv.width / dpr, cv.height / dpr);
  for (var i = parts.length - 1; i >= 0; i--) {
    var p = parts[i]; p.age += dt;
    if (p.age >= p.life) { parts.splice(i, 1); continue; }
    p.vy += p.g * f; p.x += p.vx * f; p.y += p.vy * f; p.rot += p.vr * f;
    cx.globalAlpha = 1 - p.age / p.life; cx.fillStyle = p.col;
    if (p.shape === "circle") { cx.beginPath(); cx.arc(p.x, p.y, p.size / 2, 0, 6.283); cx.fill(); }
    else if (p.shape === "star") {        // 4方向にのびるキラキラ
      var r1 = p.size / 2, r2 = p.size / 7;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot * .3); cx.beginPath();
      for (var k = 0; k < 8; k++) { var rr = k % 2 ? r2 : r1, aa = k * Math.PI / 4; cx[k ? "lineTo" : "moveTo"](Math.cos(aa) * rr, Math.sin(aa) * rr); }
      cx.closePath(); cx.fill(); cx.restore();
    }
    else { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); cx.restore(); }
  }
  cx.globalAlpha = 1;
  if (parts.length) requestAnimationFrame(tick); else running = false;
}
function stopParticles() {
  parts = []; running = false;
  if (cx) cx.clearRect(0, 0, cv.width, cv.height);
}
document.addEventListener("visibilitychange", function () { if (document.hidden) stopParticles(); });

/* ---------- 数字のカウントアップ（OFFなら即表示） ---------- */
function countUp(el, to, ms, from) {
  if (!el) return;
  from = from || 0; ms = Math.min(ms || 800, MAX_MS);
  if (!on() || to === from) { el.textContent = to; return; }
  var t0 = performance.now();
  (function step(now) {
    var q = Math.max(0, Math.min((now - t0) / ms, 1)), e = 1 - Math.pow(1 - q, 3);
    el.textContent = Math.round(from + (to - from) * e);
    if (q < 1) frame(step);
  })(t0);
}

window.FX = {
  MAX_MS: MAX_MS,
  on: on, mode: function () { return mode; }, osReduce: osReduce, setMode: setMode, apply: apply,
  after: after, frame: frame, clear: clear,
  shake: shake, burst: burst, confetti: confetti, countUp: countUp
};
apply();
})();

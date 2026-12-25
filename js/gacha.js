/* =========================================================
   国語スタジアム　ガチャ＆カード図鑑
   ・チケット：勝利+1／全問正解なら3枚／新記録でさらに+1／ボーナスステージ全問正解で+1
   ・カードは cards/cards.js（KC.add で登録）＋ シークレット（選手名のカード）
   ・カードには 攻撃(atk)・守り(def)・合計 のポイントと、合計で決まるランク（S〜D）がある
   ・集めたカードは localStorage「kokugoStadium_cards」に保存
     （成績の「kokugoStadium_v1」には一切さわらない）
   ・演出はタップで進む小さな段階に分け、1段階は最大1.5秒。どこでもタップでスキップ
   ========================================================= */
(function () {
"use strict";

const KEY = "kokugoStadium_cards";
/* レアリティ（w = 出る重み。合計100で％と同じ） */
const TIERS = [
  { id: "N",   name: "ノーマル",         w: 35,  cap: "white",   shout: "ノーマル" },
  { id: "R",   name: "レア",             w: 24,  cap: "blue",    shout: "レア！" },
  { id: "K",   name: "キラキラ",         w: 12,  cap: "gold",    shout: "キラキラ！！" },
  { id: "M",   name: "マスコット",       w: 8,   cap: "gold",    shout: "マスコット！！" },
  { id: "BAY", name: "ベイスターズ",     w: 8,   cap: "bay",     shout: "ベイスターズ！！" },
  { id: "MANGA", name: "マンガ特別",     w: 5,   cap: "manga",   shout: "マンガ特別カード！！" },
  { id: "MLB", name: "メジャーリーガー", w: 5,   cap: "rainbow", shout: "メジャーリーガー！！！" },
  { id: "SR",  name: "激レア",           w: 2.5, cap: "rainbow", shout: "激レア！！！" },
  { id: "SEC", name: "シークレット",     w: 0.5, cap: "rainbow", shout: "シークレット！？" }
];
const T = {}; TIERS.forEach((t, i) => { t.rank = i; T[t.id] = t; });
const HIGH = { MLB: 1, SR: 1, SEC: 1 };
const PITY = 10;                                  // 10回のうちに必ずメジャーリーガー以上
const SHARD = { N: 1, R: 2, K: 3, M: 3, BAY: 4, MANGA: 5, MLB: 5, SR: 8, SEC: 10 };  // ダブりで「かけら」、10こでチケット1枚

let C = null;                                     // game.js からもらう道具（app, tone, title, play, name）
let D = { tickets: 0, owned: {}, pulls: 0, pity: 0, shards: 0, fresh: [], welcome: false };
try { Object.assign(D, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
if (!D.owned || typeof D.owned !== "object") D.owned = {};
if (!Array.isArray(D.fresh)) D.fresh = [];
["tickets", "pulls", "pity", "shards"].forEach(k => { D[k] = Math.max(0, +D[k] || 0); });
if (!D.welcome) { D.welcome = true; D.tickets += 1; }      // はじめてのプレゼント1枚
function store() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }
store();

const esc = t => String(t).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
const $ = id => document.getElementById(id);
const sleep = (ms, fn) => FX.after(ms, fn);

/* ---------- カードのポイント（攻撃・守り・合計・ランク） ---------- */
/* cards.js に atk / def が書いてなければ、レアリティとポジションから自動で決める（毎回同じ値になる） */
const BASE = { N: 108, R: 130, K: 150, M: 145, BAY: 150, MANGA: 165, MLB: 170, SR: 182, SEC: 198 };
const RANKS = [{ id: "S", min: 180 }, { id: "A", min: 160 }, { id: "B", min: 140 }, { id: "C", min: 120 }, { id: "D", min: 0 }];
function hash(s) { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) % 9973; return h; }
function withStats(c) {
  const ok = v => v >= 1 && v <= 99 && v % 1 === 0;
  let atk = +c.atk, def = +c.def;
  if (!ok(atk) || !ok(def)) {
    const tot = BASE[c.t] + (hash(c.n) % 13) - 6, p = c.p || "";
    const share = /投手/.test(p) && !/打者/.test(p) ? .32 : /捕手/.test(p) ? .45 : c.t === "M" ? .5 : .6;
    atk = Math.max(1, Math.min(99, Math.round(tot * share)));
    def = Math.max(1, Math.min(99, tot - atk));
  }
  c.atk = atk; c.def = def; c.tot = atk + def;
  c.rank = RANKS.find(r => c.tot >= r.min).id;
  return c;
}

/* ---------- カード一覧 ---------- */
function allCards() {
  const list = (window.KC ? KC.list : []).map(c => Object.assign({ key: c.n }, c));
  const nm = (C && C.name()) || "きみ";
  list.push({ key: "★player", t: "SEC", n: nm + "選手", y: "", p: "スタジアムの主役", atk: 99, def: 99,
    d: "勉強の力でかっ飛ばす、このスタジアムの主人公。きみだけの1枚！" });
  list.forEach(withStats);
  list.sort((a, b) => T[a.t].rank - T[b.t].rank);
  list.forEach((c, i) => { c.no = i + 1; });
  return list;
}
function tiersInUse(list) { return TIERS.filter(t => list.some(c => c.t === t.id)); }
function rates(list) {
  const ts = tiersInUse(list), sum = ts.reduce((a, t) => a + t.w, 0);
  return ts.map(t => ({ t, pct: t.w / sum * 100 }));
}
function ownedCount(list) { return list.filter(c => D.owned[c.key]).length; }

/* ---------- 1回引く（結果を先に決めて保存してから演出する） ---------- */
function draw() {
  const list = allCards();
  const forced = D.pity >= PITY - 1;
  let pool = tiersInUse(list);
  if (forced && pool.some(t => HIGH[t.id])) pool = pool.filter(t => HIGH[t.id]);
  let r = Math.random() * pool.reduce((a, t) => a + t.w, 0), tier = pool[pool.length - 1];
  for (const t of pool) { if ((r -= t.w) < 0) { tier = t; break; } }
  const cands = list.filter(c => c.t === tier.id);
  const card = cands[Math.floor(Math.random() * cands.length)];
  D.tickets--; D.pulls++;
  D.pity = HIGH[tier.id] ? 0 : D.pity + 1;
  const isNew = !D.owned[card.key];
  D.owned[card.key] = (D.owned[card.key] || 0) + 1;
  let shard = 0, bonus = 0;
  if (isNew) { if (D.fresh.indexOf(card.key) < 0) D.fresh.push(card.key); }
  else { shard = SHARD[tier.id] || 1; D.shards += shard; while (D.shards >= 10) { D.shards -= 10; D.tickets++; bonus++; } }
  store();
  return { card, tier, isNew, count: D.owned[card.key], shard, bonus, forced: forced && !!HIGH[tier.id] };
}

/* ---------- カードの絵（外部画像なし・SVG。実在の人の顔は描かない） ---------- */
const UNI = { N: ["#607d8b", "#37474f"], R: ["#1e88e5", "#0d47a1"], K: ["#e53935", "#8e0000"], BAY: ["#f5f9ff", "#0055a5"], MANGA: ["#fafafa", "#212121"],
  MLB: ["#283593", "#c62828"], SR: ["#212121", "#ffb300"], SEC: ["#7b1fa2", "#ffd54f"] };
function art(c) {
  if (c.t === "M") return `<svg viewBox="0 0 100 90" aria-hidden="true"><circle cx="50" cy="46" r="36" fill="rgba(255,255,255,.6)"/>
    <text x="50" y="63" text-anchor="middle" font-size="46">${esc(c.a || "⚾")}</text></svg>`;
  const [u, d] = UNI[c.t] || UNI.N, skin = "#ffccbc";
  const p = c.p || "", pose = /監督|コーチ|マネージャー/.test(p) ? "D" : /投手/.test(p) && !/打者/.test(p) ? "P" : /捕手/.test(p) ? "C" : "B";
  const chest = c.t === "BAY" ? `<path d="M39 44 h22" stroke="#0055a5" stroke-width="3"/><text x="50" y="57" text-anchor="middle" font-size="9" font-weight="bold" fill="#0055a5">☆</text>`
    : c.t === "MLB" ? `<text x="50" y="54" text-anchor="middle" font-size="11" fill="#fff">★</text>`
    : c.t === "SR" ? `<text x="50" y="54" text-anchor="middle" font-size="9" font-weight="bold" fill="${d}">L</text>` : "";
  const crown = c.t === "SEC" ? `<path d="M39 14 L42 5 L46 11 L48.5 2 L51 11 L55 5 L58 14 Z" fill="#ffd54f" stroke="#8d6e00" stroke-width=".8"/>` : "";
  const ground = `<ellipse cx="50" cy="85" rx="28" ry="4" fill="rgba(0,0,0,.22)"/>`;
  const head = (x, y) => `<circle cx="${x}" cy="${y}" r="8.5" fill="${skin}"/><path d="M${x - 9} ${y - 1} a9 9 0 0 1 18 0 Z" fill="${d}"/><rect x="${x - 12}" y="${y - 2}" width="9" height="2.6" rx="1.2" fill="${d}"/>`;
  if (pose === "P") return `<svg viewBox="0 0 100 90" aria-hidden="true">${ground}
    <path d="M47 62 L42 84" stroke="#eceff1" stroke-width="7" stroke-linecap="round"/>
    <path d="M54 60 L68 52 L66 66" stroke="#eceff1" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <rect x="39" y="36" width="22" height="27" rx="7" fill="${u}"/>${chest}
    <path d="M42 42 L30 50" stroke="${u}" stroke-width="6" stroke-linecap="round"/><circle cx="28" cy="51" r="5" fill="#6d4c41"/>
    <path d="M58 41 L70 22" stroke="${u}" stroke-width="6" stroke-linecap="round"/><circle cx="71" cy="18" r="3.6" fill="#fff" stroke="#c62828" stroke-width=".8"/>
    ${head(50, 26)}${crown}</svg>`;
  if (pose === "D") return `<svg viewBox="0 0 100 90" aria-hidden="true">${ground}
    <path d="M45 62 L43 84 M55 62 L57 84" stroke="#eceff1" stroke-width="7" stroke-linecap="round"/>
    <rect x="38" y="36" width="24" height="28" rx="7" fill="${u}"/>${chest}
    <path d="M40 46 L60 50 M60 46 L40 50" stroke="${d}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="40" cy="48" r="2.6" fill="${skin}"/><circle cx="60" cy="48" r="2.6" fill="${skin}"/>
    ${head(50, 26)}${crown}</svg>`;
  if (pose === "C") return `<svg viewBox="0 0 100 90" aria-hidden="true">${ground}
    <path d="M42 66 L32 74 L34 84 M58 66 L68 74 L66 84" stroke="#eceff1" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <rect x="37" y="44" width="26" height="24" rx="8" fill="${u}"/>
    <rect x="40" y="46" width="20" height="16" rx="4" fill="rgba(0,0,0,.35)"/>
    <path d="M60 52 L72 50" stroke="${u}" stroke-width="6" stroke-linecap="round"/><circle cx="76" cy="49" r="8" fill="#8d6e63" stroke="#4e342e" stroke-width="1.5"/>
    ${head(50, 34)}<path d="M44 33 h12 M44 37 h12" stroke="#455a64" stroke-width="1.4"/></svg>`;
  return `<svg viewBox="0 0 100 90" aria-hidden="true">${ground}
    <path d="M45 62 L36 84 M55 62 L64 84" stroke="#eceff1" stroke-width="7" stroke-linecap="round"/>
    <rect x="39" y="36" width="22" height="27" rx="7" fill="${u}"/>${chest}
    <path d="M42 44 L58 38 M58 44 L60 38" stroke="${u}" stroke-width="6" stroke-linecap="round"/>
    <line x1="60" y1="38" x2="80" y2="8" stroke="#a1662f" stroke-width="4.5" stroke-linecap="round"/>
    ${head(48, 26)}<g transform="translate(-2 0)">${crown}</g></svg>`;
}
function cardHTML(c, o) {
  o = o || {};
  const t = T[c.t], holo = c.t === "K" || c.t === "BAY" || c.t === "MANGA" || c.t === "MLB" || c.t === "SR" || c.t === "SEC";
  if (o.mini && o.unknown) return `<div class="kcard mini unknown t-${c.t}"><div class="kc-tier">${t.name}</div><div class="kc-q">？</div><div class="kc-name">No.${c.no}</div></div>`;
  return `<div class="kcard ${o.mini ? "mini" : "big"} t-${c.t}${holo ? " holo" : ""}">
    <div class="kc-top"><span class="kc-tier">${t.name}</span><span class="kc-no">No.${c.no}</span></div>
    <div class="kc-art">${art(c)}<span class="kc-rank r-${c.rank}" title="ランク">${c.rank}</span></div>
    <div class="kc-name${c.n.length > 7 ? " long" : ""}">${esc(c.n)}</div>
    ${o.mini ? `<div class="kc-mst"><span>攻${c.atk}</span><span>守${c.def}</span></div>` : `<div class="kc-yomi">${esc(c.y || "")}</div><div class="kc-pos">${esc(c.p)}</div>${statsHTML(c)}<div class="kc-desc">${esc(c.d)}</div>`}
    ${o.count > 1 ? `<span class="kc-cnt">×${o.count}</span>` : ""}${o.fresh ? `<span class="kc-new">NEW</span>` : ""}
  </div>`;
}
/* 大きいカードのポイント欄。数字は最初から最終値（演出のときだけ 0 から数え上げる） */
function statsHTML(c) {
  const bar = (k, v) => `<span class="st st-${k}"><em>${k === "atk" ? "攻撃" : "守り"}</em><i class="sb"><i style="transform:scaleX(${v / 99})"></i></i><b class="stn" data-to="${v}">${v}</b></span>`;
  return `<div class="kc-st">${bar("atk", c.atk)}${bar("def", c.def)}<span class="st st-tot"><em>合計</em><b class="stn" data-to="${c.tot}">${c.tot}</b></span></div>`;
}
const BACK = `<div class="kback"><div class="kb-ball">⚾</div><div class="kb-t">KOKUGO<br>STADIUM</div></div>`;

/* ---------- 音 ---------- */
function snd(kind, tier) {
  const tone = C.tone;
  if (kind === "tick") tone(700, .04, "square", .05);
  else if (kind === "drop") tone(180, .12, "triangle", .15, 90);
  else if (kind === "crack") tone(400, .5, "sawtooth", .05, 1400);
  else if (kind === "promo") [880, 1175, 1568].forEach((f, i) => sleep(i * 70, () => tone(f, .12, "square", .06)));
  else if (kind === "fan") {
    const seq = { N: [523, 659], R: [523, 659, 784], K: [523, 659, 784, 1047], M: [659, 784, 988, 1319], BAY: [587, 740, 880, 1175, 1480], MANGA: [784, 659, 784, 1047, 1319, 1568] }[tier]
      || [523, 659, 784, 1047, 1319, 1568];
    seq.forEach((f, i) => setTimeout(() => tone(f, i === seq.length - 1 ? .45 : .14, "square", .07), i * 95));
  }
}

/* =========================================================
   タイトル画面のボタン／試合結果のチケット
   ========================================================= */
function menuHTML() {
  const list = allCards();
  return `<div class="menu2">
    <button type="button" class="btn mbtn${D.tickets > 0 ? " has" : ""}" id="mGacha">🎰 ガチャ<small>🎟 チケット ${D.tickets}枚</small></button>
    <button type="button" class="btn mbtn book" id="mBook">📖 カード図鑑<small>${ownedCount(list)} / ${list.length}${D.fresh.length ? ` <i class="dot">NEW</i>` : ""}</small></button>
  </div>
  ${window.KC && KC.errors.length ? `<div class="err">⚠ 読み込めなかったカードが${KC.errors.length}枚あります（そのカードは出ません）<br>${KC.errors.map(esc).join("<br>")}</div>` : ""}`;
}
function bindMenu() {
  const g = $("mGacha"), b = $("mBook");
  if (g) g.onclick = () => { C.tone(1, .01); open(); };
  if (b) b.onclick = book;
}
/* 試合が終わったときに1回だけ呼ぶ。
   全問正解＝3枚（勝ち負けに関係なく）／勝利＝1枚／どちらかのときに新記録ならさらに+1 */
const PERFECT_TIX = 3;
function earn(o) {
  const parts = [];
  if (o.perfect) parts.push(["💯 全問正解", PERFECT_TIX]);
  else if (o.win) parts.push(["勝利", 1]);
  if (parts.length && o.newRec) parts.push(["新記録ボーナス", 1]);
  const n = parts.reduce((a, p) => a + p[1], 0);
  if (n) { D.tickets += n; store(); }
  return { n, parts, perfect: !!o.perfect };
}
/* ボーナスステージなどで追加でもらう */
function give(n) { D.tickets += n; store(); return D.tickets; }
function gachaBtnHTML() {
  return D.tickets > 0 ? `<button type="button" class="btn go-bat gacha-btn" id="toGacha">🎰 ガチャを引く！<small class="sub">チケット${D.tickets}枚</small></button>` : "";
}
function resultHTML(r) {
  const h = r.n ? `<div class="tixget${r.perfect ? " perfect" : ""}">🎟 ガチャチケット <b>+${r.n}</b> GET！<small>${r.parts.map(p => `${p[0]} +${p[1]}`).join("　")}</small></div>`
    : `<div class="tixhint">🏆 勝つと<b>ガチャチケット</b>がもらえるよ！（全問正解なら3枚！）</div>`;
  return h + gachaBtnHTML();
}
function bindResult() { const b = $("toGacha"); if (b) b.onclick = () => { C.tone(1, .01); open(); }; }

/* =========================================================
   ガチャ画面
   ========================================================= */
function machineSVG() {
  const cols = ["#ef5350", "#42a5f5", "#ffca28", "#66bb6a", "#ab47bc", "#ff7043", "#26c6da", "#ec407a"];
  const pos = [[62, 120], [88, 128], [116, 126], [144, 122], [166, 108], [52, 98], [78, 104], [106, 102], [134, 100], [158, 86], [70, 80], [98, 78], [126, 76], [150, 64]];
  const caps = pos.map(([x, y], i) => `<g class="mcap" style="--i:${i}"><circle cx="${x}" cy="${y}" r="12" fill="#fff"/><path d="M${x - 12} ${y} a12 12 0 0 1 24 0Z" fill="${cols[i % cols.length]}"/><circle cx="${x - 4}" cy="${y - 5}" r="2.5" fill="rgba(255,255,255,.8)"/></g>`).join("");
  return `<svg viewBox="0 0 220 250" class="gm" id="gm" aria-hidden="true">
    <defs><radialGradient id="glass" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="rgba(255,255,255,.35)"/><stop offset="1" stop-color="rgba(160,200,255,.08)"/></radialGradient>
    <linearGradient id="gbody" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ef5350"/><stop offset="1" stop-color="#b71c1c"/></linearGradient></defs>
    <circle cx="110" cy="92" r="80" fill="#0d1b3a" opacity=".55"/>
    <g id="mcaps">${caps}</g>
    <circle cx="110" cy="92" r="80" fill="url(#glass)" stroke="#cfe8ff" stroke-width="4"/>
    <path d="M62 50 Q80 28 108 24" stroke="rgba(255,255,255,.7)" stroke-width="6" fill="none" stroke-linecap="round"/>
    <rect x="44" y="160" width="132" height="12" rx="4" fill="#ffca28"/>
    <path d="M48 170 L172 170 L188 246 L32 246 Z" fill="url(#gbody)"/>
    <g id="mlights">${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle class="mlight" style="--i:${i}" cx="${56 + i * 18}" cy="166" r="3.4" fill="#fff59d"/>`).join("")}</g>
    <text x="110" y="192" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" letter-spacing="1">KOKUGO GACHA</text>
    <g id="mhandle"><circle cx="86" cy="220" r="17" fill="#fdd835" stroke="#c49000" stroke-width="3"/><rect x="72" y="216" width="28" height="8" rx="4" fill="#fff8e1" stroke="#c49000" stroke-width="2"/></g>
    <rect id="mchute" x="128" y="206" width="40" height="30" rx="8" fill="#3e1010" stroke="#ffca28" stroke-width="3"/>
  </svg>`;
}
function pityHTML() {
  return `<span>あと <b>${PITY - D.pity}</b> 回で <b>メジャーリーガー以上</b> 確定！</span><div class="g-pbar"><i style="transform:scaleX(${D.pity / PITY})"></i></div>`;
}
let S = null;                // いま引いているガチャの状態
function open() {
  FX.clear(); S = null;
  const list = allCards();
  C.app.innerHTML = `<div class="g-wrap">
    <div class="g-head"><h2>🎰 スタジアムガチャ</h2><span class="g-tix">🎟 × <b id="gTix">${D.tickets}</b></span></div>
    <div class="g-pity" id="gPity">${pityHTML()}</div>
    <div class="g-stage" id="gs">${machineSVG()}<div class="g-cap" id="gcap" hidden><div class="ct"></div><div class="cb"></div></div>
      <div class="g-msg" id="gmsg"></div><div class="g-reveal" id="grv" hidden></div></div>
    <div id="gctl">${D.tickets > 0 ? `<button type="button" class="btn go-bat" id="gspin">🎰 ハンドルを回す！<small class="sub">チケット1枚</small></button>`
      : `<div class="g-empty">チケットがありません。<br>試合に勝つとチケットがもらえるよ！</div><button type="button" class="btn" id="gplay">⚾ 試合をする</button>`}</div>
    <details class="g-rates"><summary>出るカードの確率</summary>${rates(list).map(r => `<div><span class="rt t-${r.t.id}">${r.t.name}</span><b>${r.pct.toFixed(1)}%</b><small>${list.filter(c => c.t === r.t.id).length}種類</small></div>`).join("")}
      <p>同じカードが出たら「かけら」がたまり、10こでチケット1枚。<br>${PITY}回のうちに必ず1回はメジャーリーガー以上が出ます。</p></details>
    <div class="g-sub"><button type="button" class="btn gray" id="gBook">📖 図鑑</button><button type="button" class="btn gray" id="gTop">タイトルへ</button></div>
  </div>`;
  window.scrollTo(0, 0);
  if ($("gspin")) $("gspin").onclick = spin;
  if ($("gplay")) $("gplay").onclick = () => C.play();
  $("gBook").onclick = book; $("gTop").onclick = C.title;
  $("gs").addEventListener("click", stageTap);
}
/* カプセルの色：結果より下の色で始まり、開けるときに「ランクアップ」することがある（下がることはない） */
function capPlan(tier) {
  if (tier.cap === "rainbow") return Math.random() < .4 ? ["gold", "rainbow"] : ["rainbow"];
  if (tier.cap === "manga") return Math.random() < .35 ? ["gold", "manga"] : ["manga"];
  if (tier.cap === "bay") return Math.random() < .3 ? ["blue", "bay"] : ["bay"];
  if (tier.cap === "gold") return Math.random() < .3 ? ["blue", "gold"] : ["gold"];
  return [tier.cap];
}
/* ① ハンドルが回ってマシンがゆれる（1.1秒） */
function spin() {
  if (D.tickets <= 0 || S) return;
  const res = draw();
  S = { res, plan: capPlan(res.tier), phase: "spin", t: performance.now() };
  $("gTix").textContent = D.tickets;
  $("gctl").innerHTML = `<div class="g-hint">${FX.on() ? "ガラガラ…（画面タップでスキップ）" : ""}</div>`;
  if (!FX.on()) { reveal(true); return; }
  const gm = $("gm"), h = $("mhandle");
  h.style.transformBox = "view-box"; h.style.transformOrigin = "86px 220px";
  h.animate([{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }], { duration: 900, easing: "cubic-bezier(.5,0,.3,1)" });
  gm.classList.add("spinning");
  if (HIGH[res.tier.id] && Math.random() < .5) gm.classList.add("rainbow");     // 確定演出：ライトが虹色に
  for (let i = 0; i < 9; i++) sleep(i * 100, () => snd("tick"));
  sleep(1100, drop);
}
/* ② カプセルが出口から転がり出る（0.7秒） */
function drop() {
  if (!S) return;
  S.phase = "drop"; S.t = performance.now();
  const gm = $("gm"), cap = $("gcap"), st = $("gs");
  gm.classList.remove("spinning");
  const ch = $("mchute").getBoundingClientRect(), sr = st.getBoundingClientRect();
  setCap(S.plan[0]);
  cap.hidden = false;
  const x0 = ch.left + ch.width / 2 - sr.left, y0 = ch.top + ch.height / 2 - sr.top;
  const x1 = sr.width / 2, y1 = sr.height - 62;
  cap.style.left = x1 + "px"; cap.style.top = y1 + "px";
  cap.animate([
    { transform: `translate(${x0 - x1}px,${y0 - y1}px) scale(.4)`, offset: 0 },
    { transform: `translate(${(x0 - x1) * .45}px,-34px) scale(.9) rotate(-240deg)`, offset: .45 },
    { transform: "translate(0,0) scale(1) rotate(-330deg)", offset: .7 },
    { transform: "translate(0,-14px) scale(1) rotate(-348deg)", offset: .85 },
    { transform: "translate(0,0) scale(1) rotate(-360deg)", offset: 1 }
  ], { duration: 700, easing: "ease-in" });
  sleep(480, () => snd("drop"));
  sleep(720, () => {
    if (!S) return;
    S.phase = "wait"; S.t = performance.now();
    cap.classList.add("idle");
    $("gmsg").innerHTML = `<span class="tapme">タップしてあけよう！</span>`;
    $("gctl").innerHTML = `<button type="button" class="btn go-bat" id="gopen">✋ カプセルをあける！</button>`;
    $("gopen").onclick = e => { e.stopPropagation(); openCap(); };
  });
}
function setCap(col) {
  const cap = $("gcap"); if (!cap) return;
  const keep = ["idle", "rumble", "crack", "pop"].filter(k => cap.classList.contains(k));
  cap.className = ["g-cap", "cap-" + col].concat(keep).join(" ");
}
/* ③ ランクアップ演出（0.7秒）→ ④ ひびから光がもれる（0.5秒）→ パカッ */
function openCap() {
  if (!S || S.phase !== "wait") return;
  S.phase = "open"; S.t = performance.now();
  const cap = $("gcap"), msg = $("gmsg");
  msg.innerHTML = ""; $("gctl").innerHTML = `<div class="g-hint">…！</div>`;
  cap.classList.remove("idle");
  let t = 0;
  if (S.plan.length > 1) {
    cap.classList.add("rumble");
    msg.innerHTML = `<span class="promo">！？</span>`;
    FX.shake($("gs"), 4, 500);
    sleep(560, () => {
      cap.classList.remove("rumble"); setCap(S.plan[1]); snd("promo");
      flash(S.plan[1]); msg.innerHTML = `<span class="promo up">ランクアップ！</span>`;
    });
    t = 760;
  }
  sleep(t, () => {
    if (!S) return;
    cap.classList.add("crack"); snd("crack");
    const beam = document.createElement("div");
    beam.className = "g-beam beam-" + S.plan[S.plan.length - 1];
    beam.style.left = cap.style.left; beam.style.top = cap.style.top;
    $("gs").insertBefore(beam, cap);
  });
  sleep(t + 520, () => {
    if (!S) return;
    msg.innerHTML = "";
    cap.classList.remove("crack"); cap.classList.add("pop");
    flash(S.plan[S.plan.length - 1]);
    sleep(220, () => reveal(false));
  });
}
function flash(col) {
  const gs = $("gs"); if (!FX.on() || !gs) return;
  const f = document.createElement("div");
  f.className = "g-flash fl-" + col; gs.appendChild(f);
  sleep(450, () => f.remove());
}
/* ⑤ カードの登場（裏→表にめくれる 0.9秒）→ レアリティの文字＋お祝い */
function reveal(instant) {
  if (!S) return;
  S.phase = "reveal"; S.t = performance.now();
  const { res } = S, fx = FX.on() && !instant;
  const gs = $("gs");
  gs.querySelectorAll(".g-beam,.g-flash").forEach(e => e.remove());
  $("gcap").hidden = true; $("gmsg").innerHTML = "";
  $("gm").classList.remove("spinning", "rainbow"); $("gm").classList.add("dim");
  const rv = $("grv"); rv.hidden = false;
  rv.className = "g-reveal rv-" + res.tier.id + (fx ? " anim" : "");
  rv.innerHTML = `<div class="rv-shout">${res.tier.shout}</div>
    <div class="flip"><div class="flip-in">${BACK}<div class="ffront">${cardHTML(res.card, {})}</div></div></div>`;
  if (fx) {
    rv.querySelectorAll(".stn").forEach(e => { e.textContent = "0"; });
    rv.querySelectorAll(".sb i").forEach(e => { e.dataset.w = e.style.transform; e.style.transform = "scaleX(0)"; });
    sleep(820, () => { snd("fan", res.tier.id); celebrate(res.tier.id); countStats(rv); });
    sleep(1150, done);
  } else { snd("fan", res.tier.id); done(); }
}
/* カードがめくれたあと、ポイントを0から数え上げ、バーをのばす（0.6秒） */
function countStats(rv) {
  if (!rv) return;
  rv.querySelectorAll(".stn").forEach(e => FX.countUp(e, +e.dataset.to, 600, 0));
  rv.querySelectorAll(".sb i").forEach(e => { if (e.dataset.w) e.style.transform = e.dataset.w; });
}
function celebrate(id) {
  const gs = $("gs"); if (!gs || id === "N") return;
  const r = gs.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .5;
  if (id === "R") { FX.burst({ x: cx, y: cy, n: 16, shape: "star", colors: ["#90caf9", "#fff", "#42a5f5"], speed: 4, gravity: .04, life: 700, size: 11 }); return; }
  if (id === "MANGA") { FX.shake(gs, 4, 250); FX.burst({ x: cx, y: cy, n: 36, shape: "star", colors: ["#212121", "#ffeb3b", "#fff", "#ff1744"], speed: 6, gravity: .04, life: 900, size: 14 }); return; }
  if (id === "BAY") { FX.burst({ x: cx, y: cy, n: 34, shape: "star", colors: ["#0055a5", "#fff", "#4fc3f7", "#ffffff"], speed: 5.5, gravity: .04, life: 900, size: 13 }); return; }
  if (id === "K" || id === "M") { FX.burst({ x: cx, y: cy, n: 32, shape: "star", colors: ["#ffd54a", "#fff59d", "#fff", "#ffb300"], speed: 5.5, gravity: .04, life: 900, size: 13 }); return; }
  // メジャーリーガー／激レア／シークレット：花火＋紙吹雪＋ゆれ
  FX.shake(gs, 6, 350);
  [[.2, .22], [.8, .18], [.5, .08]].forEach(([fx, fy], i) => sleep(i * 160, () =>
    FX.burst({ x: r.left + r.width * fx, y: r.top + r.height * fy, n: 22, shape: "circle", colors: ["#ffeb3b", "#ff5252", "#40c4ff", "#69f0ae", "#fff"], speed: 5, gravity: .035, life: 900, size: 5 })));
  FX.confetti(50);
}
function done() {
  if (!S || S.phase === "done") return;
  const { res } = S;
  S.phase = "done";
  const info = res.isNew ? `<span class="rv-new">NEW!</span> はじめてゲット！`
    : `ダブり（×${res.count}）　かけら <b>+${res.shard}</b>（${D.shards}/10）${res.bonus ? `<br><b class="rv-bonus">🎟 かけら10こでチケット +${res.bonus}！</b>` : ""}`;
  const rv = $("grv"); if (!rv) return;
  rv.insertAdjacentHTML("beforeend", `<div class="rv-info">${info}${res.forced ? `<br><small>（${PITY}回目の確定ボーナス！）</small>` : ""}</div>`);
  $("gTix").textContent = D.tickets;
  $("gPity").innerHTML = pityHTML();
  $("gctl").innerHTML = D.tickets > 0 ? `<button type="button" class="btn go-bat" id="gagain">🎰 もう1回！<small class="sub">のこり${D.tickets}枚</small></button>`
    : `<div class="g-empty">チケットを使いきったよ。試合に勝ってまた引こう！</div><button type="button" class="btn" id="gplay">⚾ 試合をする</button>`;
  if ($("gagain")) $("gagain").onclick = () => { open(); spin(); };
  if ($("gplay")) $("gplay").onclick = () => C.play();
}
/* ステージのタップ：待ち＝あける、演出中＝スキップ（切りかわった直後の連打は無視） */
function stageTap() {
  if (!S || performance.now() - S.t < 350) return;
  if (S.phase === "wait") openCap();
  else if (S.phase === "spin" || S.phase === "drop" || S.phase === "open") { FX.clear(); reveal(true); }
  else if (S.phase === "reveal") {
    FX.clear(); const rv = $("grv");
    if (rv) { rv.classList.remove("anim"); rv.querySelectorAll(".stn").forEach(e => { e.textContent = e.dataset.to; }); rv.querySelectorAll(".sb i").forEach(e => { if (e.dataset.w) e.style.transform = e.dataset.w; }); }
    done();
  }
}

/* =========================================================
   カード図鑑
   ========================================================= */
let filter = "all", sortBy = "no";
const SORTS = [{ id: "no", name: "番号順" }, { id: "tot", name: "合計" }, { id: "atk", name: "攻撃" }, { id: "def", name: "守り" }];
/* チーム戦力：持っているカードのうち、合計が高い9枚（スタメン）の合計 */
function team(list) {
  const mine = list.filter(c => D.owned[c.key]).sort((a, b) => b.tot - a.tot).slice(0, 9);
  return { n: mine.length, power: mine.reduce((a, c) => a + c.tot, 0), atk: mine.reduce((a, c) => a + c.atk, 0), def: mine.reduce((a, c) => a + c.def, 0), ace: mine[0] };
}
function book() {
  FX.clear(); S = null;
  const list = allCards(), got = ownedCount(list), fresh = D.fresh.slice();
  if (filter !== "all" && !list.some(c => c.t === filter)) filter = "all";
  let shown = filter === "all" ? list.slice() : list.filter(c => c.t === filter);
  if (sortBy !== "no") shown.sort((a, b) => {        // 持っているカードが先。持っていないカードは番号順のまま（強さのヒントにならないように）
    const oa = !!D.owned[a.key], ob = !!D.owned[b.key];
    return (ob - oa) || (oa && ob ? b[sortBy] - a[sortBy] : 0) || (a.no - b.no);
  });
  const tm = team(list);
  const chips = [{ id: "all", name: "すべて", n: got, m: list.length }].concat(tiersInUse(list).map(t => {
    const l = list.filter(c => c.t === t.id); return { id: t.id, name: t.name, n: l.filter(c => D.owned[c.key]).length, m: l.length };
  }));
  C.app.innerHTML = `<div class="g-wrap">
    <div class="g-head"><h2>📖 カード図鑑</h2><span class="g-tix">🎟 × <b>${D.tickets}</b></span></div>
    <div class="bk-prog"><span>集めたカード <b>${got}</b> / ${list.length}（${Math.floor(got / list.length * 100)}%）${got === list.length ? " 🏆コンプリート！" : ""}</span><div class="g-pbar"><i style="transform:scaleX(${got / list.length})"></i></div></div>
    <div class="bk-team">
      <div class="tm-main"><span>⚾ チーム戦力</span><b class="cu" data-to="${tm.power}">${tm.power}</b></div>
      <div class="tm-sub">攻撃 <b>${tm.atk}</b> ・ 守り <b>${tm.def}</b>${tm.ace ? ` ・ エース <b>${esc(tm.ace.n)}</b>（${tm.ace.tot}）` : ""}</div>
      <small>持っているカードのうち、合計が高い9枚（スタメン${tm.n}/9人）の合計</small>
    </div>
    <div class="bk-tabs">${chips.map(c => `<button type="button" class="chip${filter === c.id ? " on" : ""}${c.id !== "all" ? " t-" + c.id : ""}" data-f="${c.id}">${c.name} <small>${c.n}/${c.m}</small></button>`).join("")}</div>
    <div class="bk-sort"><span>ならべかえ</span>${SORTS.map(o => `<button type="button" class="chip sm${sortBy === o.id ? " on" : ""}" data-s="${o.id}">${o.name}</button>`).join("")}</div>
    <div class="bk-grid">${shown.map(c => D.owned[c.key]
      ? `<button type="button" class="bk-cell" data-k="${esc(c.key)}" aria-label="${esc(c.n)}">${cardHTML(c, { mini: true, count: D.owned[c.key], fresh: fresh.indexOf(c.key) >= 0 })}</button>`
      : `<div class="bk-cell">${cardHTML(c, { mini: true, unknown: true })}</div>`).join("")}</div>
    <div class="bk-stat">ガチャを引いた回数 ${D.pulls}回 ・ かけら ${D.shards}/10</div>
    <button type="button" class="btn${D.tickets > 0 ? " go-bat" : " blue"}" id="bGacha">🎰 ガチャへ（チケット${D.tickets}枚）</button>
    <button type="button" class="btn gray" id="bTop">タイトルへ</button>
    <div class="bk-modal" id="bkm" hidden></div>
  </div>`;
  window.scrollTo(0, 0);
  if (D.fresh.length) { D.fresh = []; store(); }           // 図鑑を開いたら NEW は見たことにする
  C.app.querySelectorAll(".chip[data-f]").forEach(b => b.onclick = () => { filter = b.dataset.f; book(); });
  C.app.querySelectorAll(".chip[data-s]").forEach(b => b.onclick = () => { sortBy = b.dataset.s; book(); });
  const tp = C.app.querySelector(".bk-team .cu"); if (tp) FX.countUp(tp, tm.power, 700, 0);
  C.app.querySelectorAll(".bk-cell[data-k]").forEach(b => b.onclick = () => zoom(list.find(c => c.key === b.dataset.k)));
  $("bGacha").onclick = open; $("bTop").onclick = C.title;
}
function zoom(c) {
  const m = $("bkm"); if (!m || !c) return;
  m.innerHTML = `<div class="bk-zoom">${cardHTML(c, { count: D.owned[c.key] })}<div class="bk-close">タップでとじる</div></div>`;
  m.hidden = false;
  m.onclick = () => { m.hidden = true; m.innerHTML = ""; };
}

window.GACHA = {
  init: ctx => { C = ctx; },
  menuHTML, bindMenu, earn, give, gachaBtnHTML, resultHTML, bindResult, open, book,
  data: () => D, allCards, rates, team: () => team(allCards())
};
})();

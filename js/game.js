/* =========================================================
   国語スタジアム　ゲーム本体
   ・問題（window.KQ.list）は index.html と questions/*.js で用意される
   ・教科の区切り（window.KS.list）も index.html。KS.begin のあとに読み込んだ問題がその教科
   ・演出の部品は js/fx.js（window.FX）
   ・成績は localStorage「kokugoStadium_v1」（キー・項目は変更しない）
   ========================================================= */
(function(){
"use strict";
const RAW=window.KQ.list;
/* ========== 教科（国語・算数・英語・理科・社会＋ミックス） ========== */
const KSL=(window.KS&&KS.list.length)?KS.list:[{id:"kokugo",name:"国語",icon:"📖",color:"#ff7043",from:0}];
const SUBJ=KSL.map((k,i)=>Object.assign({},k,{qs:RAW.slice(k.from,i+1<KSL.length?KSL[i+1].from:RAW.length)})).filter(k=>k.qs.length);
const SUBJ_OF=new Map();SUBJ.forEach(k=>k.qs.forEach(q=>SUBJ_OF.set(q,k)));
if(SUBJ.length>1)SUBJ.push({id:"mix",name:"ミックス",icon:"🌈",color:"#e040fb",qs:RAW});
const SKEY="kokugoStadium_subj";          // 選んだ教科と、教科ごとの成績（kokugoStadium_v1 とは別）
let subjSave={sel:"kokugo",rec:{}};
try{Object.assign(subjSave,JSON.parse(localStorage.getItem(SKEY)||"{}"));}catch(e){}
if(!subjSave.rec||typeof subjSave.rec!=="object")subjSave.rec={};
function storeSubj(){try{localStorage.setItem(SKEY,JSON.stringify(subjSave));}catch(e){}}
function subj(){return SUBJ.find(k=>k.id===subjSave.sel)||SUBJ[0]||{id:"kokugo",name:"国語",icon:"📖",color:"#ff7043",qs:RAW};}
function pool(){return subj().qs;}
function rec(id){return subjSave.rec[id]||(subjSave.rec[id]={g:0,w:0,best:0,c:0,a:0});}
function build(r){
  if(r.s){
    let html="",choices=[],ans=0;
    r.s.forEach(([t,l,w])=>{
      html+=`<span class="seg">${l?`<span class="lb">${l}</span>`:""}<span class="${w?"wavy":""}">${t}</span></span>`;
      if(l){ if(l===r.a) ans=choices.length; choices.push(l+"　"+t.replace(/[。、]/g,"")); }
    });
    return {c:r.c,p:r.p,h:html,ch:choices,ans,e:r.e};
  }
  const correct=r.ch[0];const ch=shuffle(r.ch.slice());
  return {c:r.c,p:r.p,h:r.h,ch,ans:ch.indexOf(correct),e:r.e};
}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
/* ========== 保存データ ========== */
const KEY="kokugoStadium_v1";
let save={name:"",games:0,wins:0,hits:0,hr:0,correct:0,answered:0,best:0};
try{Object.assign(save,JSON.parse(localStorage.getItem(KEY)||"{}"));}catch(e){}
function store(){try{localStorage.setItem(KEY,JSON.stringify(save));}catch(e){}}
/* ========== サウンド ========== */
let ac=null;
function tone(f,d,type,v,slide){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=type||"sine";o.frequency.value=f;if(slide)o.frequency.exponentialRampToValueAtTime(slide,ac.currentTime+d);g.gain.setValueAtTime(v||.15,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d);}catch(e){}}
const SE={ok(){tone(880,.12,"square",.08);setTimeout(()=>tone(1320,.18,"square",.08),110);},ng(){tone(220,.3,"sawtooth",.08,110);},hit(){tone(1800,.08,"square",.2);tone(900,.25,"triangle",.2,400);},miss(){tone(300,.25,"sine",.12,120);},cheer(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.25,"square",.08),i*120));}};
/* ========== ゲーム状態 ========== */
const AB_TOTAL=9;
const SET=5;          // 1打席あたりの問題数（ここを変えれば何問単位にもできる）
/* 正解数（0〜SET）→ パワー段階（0〜3）。SET問中の正解の割合で決める */
function powerLv(n){return Math.round(n/SET*3);}
let G=null;
const app=document.getElementById("app");
function newGame(){
  G={subj:subj(),deck:shuffle(pool().slice()),q:null,inSet:0,setRes:[],atBat:1,outs:0,inning:1,bases:[0,0,0],runs:0,rival:2+Math.floor(Math.random()*3),miss:[],bonusUsed:false,hits:0,hr:0,correct:0,answered:0,log:[],newInning:true};
  nextQuestion();
}
function scoreboard(){
  return `<div class="board"><div class="row"><span class="team">⚾ ${esc(save.name||"ぼく")}のチーム</span><span class="runs">${G.runs}</span></div>
  <div class="row"><span class="team" style="color:#9cf">🔥 ライバル校</span><span class="runs" style="color:#9cf;text-shadow:0 0 8px #39f">${G.rival}</span></div>
  <div class="meta"><span>${G.inning}回のウラ ・ 第${G.atBat}打席 / ${AB_TOTAL}</span><span class="outs">OUT<span class="${G.outs>0?"on":""}"></span><span class="${G.outs>1?"on":""}"></span></span></div></div>`;
}
function powerBar(){
  let s="";for(let i=0;i<SET;i++){const r=G.setRes[i];s+=`<span class="${r===true?"on":r===false?"miss":""}">${r===false?"❌":"⚾"}</span>`;}
  const n=G.setRes.filter(x=>x).length,max=n>=SET;
  return `<div class="power${max?" max":""}"><span>パワー</span><span class="balls">${s}</span><span class="ptxt">${powerText()}</span>
  <div class="pg" aria-hidden="true"><i style="transform:scaleX(${n/SET})"></i></div></div>`;
}
function powerText(){
  if(G.setRes.filter(x=>x).length>=SET)return "パワーMAX！🔥";
  return `${SET}問解いて打席へ！${G.inSet<SET?`（あと${SET-G.inSet}問）`:""}`;
}
/* 答えた1球だけを光らせ、ゲージをのばす（パワー欄は作り直さない） */
function updatePower(ok){
  const pw=app.querySelector(".power");if(!pw)return;
  const idx=G.setRes.length-1,ball=pw.querySelectorAll(".balls span")[idx];
  if(ball){ball.className=(ok?"on":"miss")+" pop";ball.textContent=ok?"⚾":"❌";}
  const n=G.setRes.filter(x=>x).length;
  pw.querySelector(".pg i").style.transform=`scaleX(${n/SET})`;
  pw.querySelector(".ptxt").textContent=powerText();
  if(n>=SET)FX.after(250,()=>pw.classList.add("max"));
}
function esc(t){return String(t).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));}
/* ========== タイトル ========== */
function title(){
  FX.clear();
  const rate=save.answered?Math.round(save.correct/save.answered*100):0;
  const errs=window.KQ.errors,sj=subj();
  app.innerHTML=`<div class="title" style="--sc:${sj.color}"><div class="tball" aria-hidden="true">⚾</div><h1><span class="l1" id="tl1">${esc(sj.name)}</span><br><span class="l2">スタジアム</span></h1><p><span id="tsub">⚾ ${esc(sj.name)}の問題を解いて打席に立て！ ⚾</span><br>小6・中1 入会テスト対策</p></div>
  ${SUBJ.length>1?`<div class="subj-h">📚 教科をえらぼう</div><div class="subj" role="radiogroup" aria-label="教科">${SUBJ.map(k=>`<button type="button" class="sj${k.id===sj.id?" on":""}${k.id==="mix"?" mix":""}" data-s="${k.id}" role="radio" aria-checked="${k.id===sj.id}" style="--sc:${k.color}"><span class="sj-i" aria-hidden="true">${k.icon}</span><span class="sj-n">${esc(k.chip||k.name)}</span><small>${rec(k.id).w?`🏆${rec(k.id).w}`:`${k.qs.length}問`}</small></button>`).join("")}</div>`:""}
  <div class="subj-rec" id="srec">${subjRecHTML(sj)}</div>
  <input id="nm" maxlength="10" placeholder="選手名を入力（例：ゆうと）" value="${esc(save.name)}">
  <button class="btn go-bat" id="go" ${pool().length?"":"disabled"}>⚾ プレイボール！</button>
  ${GACHA.menuHTML()}
  ${RAW.length?"":`<div class="err">問題が読み込めませんでした。index.html と同じ場所に「questions」フォルダがあるか確認してください。</div>`}
  ${errs.length?`<div class="err">⚠ 読み込めなかった問題が${errs.length}問あります（その問題は出題されません）<br>${errs.map(esc).join("<br>")}</div>`:""}
  ${fxToggle()}
  <div class="qcount" id="qc">${qcountHTML(sj)}</div>
  <div class="rules">📘 <b>ルール</b><br>
  ・はじめに<b>教科</b>をえらぶ（ミックスは全教科からランダム）<br>
  ・問題を<b>${SET}問</b>解くと<b>打席</b>に立てる<br>
  ・正解が多いほど<b>パワーアップ</b>！ ${SET}問全問正解ならホームランも出やすい<br>
  ・打席では、ボールがきたら<b>タイミングよくスイング</b>！（オレンジゾーンがジャストミート）<br>
  ・全${AB_TOTAL}打席でライバル校の点数をこえたら勝利🏆<br>
  🎟 <b>チケット</b>：勝利で1枚、<b>全問正解なら3枚</b>！ 最高得点を更新したら+1<br>
  🌟 勝ったら<b>ボーナスステージ</b>：まちがえた問題に再チャレンジして全部正解で+1</div>
  <div class="stats"><div>試合数<b>${cu(save.games)}</b></div><div>勝利<b>${cu(save.wins)}</b></div><div>最高得点<b>${cu(save.best)}</b></div>
  <div>通算ヒット<b>${cu(save.hits)}</b></div><div>通算HR<b>${cu(save.hr)}</b></div><div>正答率<b>${cu(rate)}%</b></div></div>`;
  bindFxToggle();
  GACHA.bindMenu();
  countAll(700);
  app.querySelectorAll(".sj").forEach(b=>b.onclick=()=>pickSubj(b.dataset.s));
  document.getElementById("go").onclick=()=>{if(!pool().length)return;save.name=document.getElementById("nm").value.trim().slice(0,10);store();tone(1,0.01);newGame();};
}
/* 教科をえらぶ：画面は作り直さず、ロゴ・説明・問題数だけ入れかえる */
function pickSubj(id){
  if(id===subjSave.sel)return;
  subjSave.sel=id;storeSubj();
  const sj=subj();
  tone(660+SUBJ.indexOf(sj)*90,.08,"square",.06);
  app.querySelectorAll(".sj").forEach(b=>{const on=b.dataset.s===sj.id;b.classList.toggle("on",on);b.setAttribute("aria-checked",on);});
  const t=app.querySelector(".title");t.style.setProperty("--sc",sj.color);
  const l1=document.getElementById("tl1");l1.textContent=sj.name;
  if(FX.on()){l1.classList.remove("swap");void l1.offsetWidth;l1.classList.add("swap");}
  document.getElementById("tsub").textContent=`⚾ ${sj.name}の問題を解いて打席に立て！ ⚾`;
  document.getElementById("qc").innerHTML=qcountHTML(sj);
  document.getElementById("srec").innerHTML=subjRecHTML(sj);
  document.getElementById("go").disabled=!sj.qs.length;
  document.title=`${sj.name}スタジアム ⚾`;
}
function qcountHTML(sj){
  const by={};sj.qs.forEach(q=>{by[q.c]=(by[q.c]||0)+1;});
  return `${esc(sj.icon+" "+sj.name)}：${sj.qs.length}問（ぜんぶで${RAW.length}問）<br>${esc(Object.keys(by).map(k=>`${k} ${by[k]}`).join("・"))}`;
}
function subjRecHTML(sj){
  const r=rec(sj.id);
  return r.g?`${esc(sj.name)}の成績：${r.g}試合 ${r.w}勝 ・ 最高${r.best}点 ・ 正答率${r.a?Math.round(r.c/r.a*100):0}%`:`${esc(sj.name)}はまだ試合をしていないよ`;
}
/* カウントアップする数字（最初から最終値を書いておくので、演出OFFでもそのまま読める） */
function cu(n){return `<span class="cu" data-to="${+n||0}">${+n||0}</span>`;}
function countAll(ms){app.querySelectorAll(".cu").forEach(e=>FX.countUp(e,+e.dataset.to,ms));}
/* テロップ（横から流れる・1.2秒）。画面の操作はじゃましない */
function telop(text,sub,cls){
  if(!FX.on())return;
  app.querySelectorAll(".telop").forEach(e=>e.remove());
  app.insertAdjacentHTML("beforeend",`<div class="telop ${cls||""}" aria-hidden="true">${text}${sub?`<small>${sub}</small>`:""}</div>`);
  const el=app.lastElementChild;FX.after(1250,()=>el.remove());
}
/* ========== 演出 ON/OFF（設定は kokugoStadium_fx に別保存） ========== */
function fxToggle(){
  const isOn=FX.on();
  const note=FX.mode()?"":(FX.osReduce()?"（端末の「動きを減らす」設定に合わせてOFF）":"（端末の設定に合わせています）");
  return `<div class="fxrow"><span>🎆 演出</span>
  <button type="button" class="fxbtn${isOn?" on":""}" id="fxbtn" role="switch" aria-checked="${isOn}">${isOn?"ON":"OFF"}</button>
  <small>${note}</small></div>`;
}
function bindFxToggle(){
  const b=document.getElementById("fxbtn");if(!b)return;
  b.onclick=()=>{FX.setMode(FX.on()?"off":"on");b.closest(".fxrow").outerHTML=fxToggle();bindFxToggle();};
}
/* ========== 問題 ========== */
function nextQuestion(){
  FX.clear();
  if(!G.deck.length)G.deck=shuffle(G.subj.qs.slice());
  const raw=G.deck.pop(),sj=SUBJ_OF.get(raw)||G.subj;
  G.raw=raw;G.q=build(raw);
  const q=G.q;
  app.innerHTML=scoreboard()+powerBar()+`<div class="card"><span class="cat" style="--sc:${sj.color||"#1d3b6e"}"><span class="cat-s">${sj.icon||""} ${esc(sj.name)}</span>${q.c}</span><div class="prompt">${q.p}</div><div class="qtext">${q.h}</div>
  <div class="choices">${q.ch.map((c,i)=>`<button type="button" data-i="${i}" style="--d:${Math.min(i,4)*40+80}ms">${c}</button>`).join("")}</div>
  <div class="fb" id="fb"></div><div id="nx"></div><div class="flash" aria-hidden="true"></div></div>`;
  app.querySelectorAll(".choices button").forEach(b=>b.onclick=()=>answer(+b.dataset.i));
  window.scrollTo(0,0);
  if(G.newInning){G.newInning=false;telop(`${G.inning}回のウラ`,G.inning===1?"プレイボール！⚾":"攻撃開始！⚾");}
}
function answer(i){
  const q=G.q,ok=i===q.ans,btns=app.querySelectorAll(".choices button");
  btns.forEach((b,k)=>{b.disabled=true;if(k===q.ans)b.classList.add("ok");else if(k===i)b.classList.add("ng");});
  G.answered++;save.answered++;if(ok){G.correct++;save.correct++;}store();
  const sr=rec(G.subj.id);sr.a++;if(ok)sr.c++;storeSubj();
  G.setRes.push(ok);G.inSet++;
  if(!ok)G.miss.push(G.raw);            // ボーナスステージ用に、まちがえた問題をおぼえておく
  ok?SE.ok():SE.ng();
  const fb=document.getElementById("fb");
  fb.className="fb "+(ok?"ok":"ng");
  fb.innerHTML=`<b>${ok?"⭕ 正解！ナイス！":"❌ おしい！ 正解は「"+q.ch[q.ans]+"」"}</b><br>💡 ${q.e}`;
  const card=app.querySelector(".card");
  if(ok){
    const b=btns[i];b.classList.add("pop");
    const r=b.getBoundingClientRect();
    FX.burst({x:r.left+r.width/2,y:r.top+r.height/2,n:18,shape:"star",colors:["#ffb300","#ffd54a","#ff9800","#fff176"],speed:3.4,gravity:.04,life:650,size:12});
  }else{
    card.classList.add("shake","miss");
  }
  updatePower(ok);
  const nx=document.getElementById("nx");
  if(G.inSet>=SET){nx.innerHTML=`<button class="btn go-bat" id="n">⚾ 打席へ向かう！</button>`;document.getElementById("n").onclick=batting;}
  else{nx.innerHTML=`<button class="btn blue" id="n">次の問題へ ▶</button>`;document.getElementById("n").onclick=nextQuestion;}
  // スマホで解説の下のボタンが画面外なら見える位置へ（キラキラが終わってから動かす）
  const toBtn=()=>{const nb=document.getElementById("n");if(nb&&nb.getBoundingClientRect().bottom>window.innerHeight)nb.scrollIntoView({block:"nearest",behavior:FX.on()?"smooth":"auto"});};
  FX.on()?FX.after(ok?450:400,toBtn):toBtn();
}
/* ========== 打席 ========== */
const HOME={x:200,y:268},MOUND={x:200,y:200};
const BASEPOS=[{x:262,y:208},{x:200,y:150},{x:138,y:208}];
function fieldSVG(){
  return `<svg viewBox="0 0 400 300" id="fd">
  <defs><radialGradient id="sky" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="#20407a"/><stop offset="1" stop-color="#0a1530"/></radialGradient>
  <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8f3e"/><stop offset="1" stop-color="#1f6d2c"/></linearGradient></defs>
  <rect width="400" height="300" fill="url(#sky)"/>
  <g fill="#fff" opacity=".9"><circle cx="40" cy="18" r="5"/><circle cx="360" cy="18" r="5"/><circle cx="60" cy="14" r="3"/><circle cx="340" cy="14" r="3"/></g>
  <path d="M0 70 Q200 -10 400 70 L400 85 Q200 5 0 85Z" fill="#3a4a6a"/>
  <g class="fans" id="fans" fill="#ffcc80" opacity=".5">${Array.from({length:40},(_,i)=>`<circle style="--i:${i}" cx="${10+i*10}" cy="${62-Math.sin(i/39*Math.PI)*42+(i%3)*3}" r="1.8"/>`).join("")}</g>
  <path d="M200 280 L0 95 Q200 10 400 95 Z" fill="url(#grass)"/>
  <path d="M0 95 Q200 10 400 95" stroke="#1b3d1b" stroke-width="6" fill="none"/>
  <text x="200" y="45" text-anchor="middle" fill="#ffeb3b" font-size="9" font-weight="bold" opacity=".8">KOKUGO STADIUM</text>
  ${[0,1,2,3,4,5].map(i=>`<path d="M200 280 L${-40+i*96} 60" stroke="rgba(255,255,255,.04)" stroke-width="18"/>`).join("")}
  <path d="M200 285 L268 210 L200 135 L132 210 Z" fill="#c98b4f"/>
  <path d="M200 268 L262 208 L200 150 L138 208 Z" fill="#3a9a48"/>
  <line x1="200" y1="270" x2="0" y2="85" stroke="#fff" stroke-width="1.5"/><line x1="200" y1="270" x2="400" y2="85" stroke="#fff" stroke-width="1.5"/>
  <circle cx="200" cy="208" r="10" fill="#c98b4f"/>
  ${BASEPOS.map((b,i)=>`<rect id="b${i}" x="${b.x-6}" y="${b.y-6}" width="12" height="12" transform="rotate(45 ${b.x} ${b.y})" fill="${G.bases[i]?"#ffeb3b":"#fff"}" stroke="#333"/>`).join("")}
  ${BASEPOS.map((b,i)=>`<g id="r${i}" opacity="${G.bases[i]?1:0}"><circle cx="${b.x}" cy="${b.y-14}" r="4.5" fill="#ffccbc"/><rect x="${b.x-4}" y="${b.y-10}" width="8" height="9" rx="2" fill="#e53935"/></g>`).join("")}
  <path d="M195 268 L205 268 L205 273 L200 277 L195 273Z" fill="#fff"/>
  <g id="pitcher">
   <rect x="200.6" y="202.5" width="3" height="7.5" rx="1.3" fill="#eceff1"/>
   <g id="pleg"><rect x="196.4" y="202.5" width="3" height="7.5" rx="1.3" fill="#eceff1"/></g>
   <g id="pbody"><rect x="196" y="194" width="8" height="10" rx="2" fill="#1e88e5"/>
    <rect x="194.2" y="195" width="2.6" height="7" rx="1.2" fill="#1e88e5"/><circle cx="195.5" cy="202.3" r="2" fill="#5d4037"/>
    <circle cx="200" cy="190" r="4.5" fill="#ffccbc"/><rect x="195" y="186.5" width="10" height="3" rx="1" fill="#0d47a1"/>
    <g id="parm"><rect x="203.2" y="195" width="2.6" height="8" rx="1.2" fill="#1e88e5"/><circle cx="204.5" cy="203.6" r="1.6" fill="#ffccbc"/></g></g>
  </g>
  <g id="catcher"><ellipse cx="200" cy="284" rx="8" ry="5" fill="#455a64"/></g>
  <g id="batter"><circle cx="178" cy="258" r="6" fill="#ffccbc"/><path d="M171 255 Q178 247 185 255 Z" fill="#e53935"/><rect x="173" y="263" width="10" height="14" rx="3" fill="#fafafa" stroke="#e53935"/>
  <path id="trail" d="" fill="#fff" opacity="0"/>
  <g id="bat" transform="rotate(-60 182 264)"><rect x="181" y="240" width="3.5" height="25" rx="1.6" fill="#8d5524"/></g></g>
  <g id="runners"></g>
  <path id="trace" d="" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
  <g id="ballg"><ellipse id="shadow" cx="-20" cy="-20" rx="3" ry="1.5" fill="rgba(0,0,0,.35)"/><circle id="ball" cx="-20" cy="-20" r="3" fill="#fff" stroke="#c62828" stroke-width=".7"/></g>
  </svg>`;
}
let pitchState=null;
function batting(){
  FX.clear();
  const correct=G.setRes.filter(x=>x).length;
  const msg=["ふんばれ！ タイミングで勝負だ！","1本いこう！","いい感じ！ ジャストミートで長打だ！","パワーMAX！ ホームランをねらえ！🔥"][powerLv(correct)];
  app.innerHTML=scoreboard()+powerBar()+`<div class="fieldwrap">${fieldSVG()}<div class="banner" id="bn"></div></div>
  <div class="meter"><div class="zone-good"></div><div class="zone-best"></div><div class="needle" id="nd"></div></div>
  <div class="hint">${msg}</div>
  <div id="ctl"><button class="btn swing" id="sw" type="button">⚾ スイング！</button></div>
  <div class="log">${G.log.slice(-5).reverse().join("<br>")||"打席結果がここに表示されるよ"}</div>`;
  document.querySelector(".power").outerHTML=`<div class="power"><span>パワー ${"★".repeat(correct)}${"☆".repeat(SET-correct)}</span><span>${correct}/${SET} 正解</span></div>`;
  const sw=document.getElementById("sw");
  sw.disabled=true;sw.textContent="ピッチャー、振りかぶって…";
  windup();
  FX.after(900,pitch);
}
/* ========== 演出：ピッチャーの投球モーション（0.86秒・投球開始の待ち時間の中で動く） ========== */
function windup(){
  if(!FX.on())return;
  const leg=document.getElementById("pleg"),arm=document.getElementById("parm"),body=document.getElementById("pbody");
  if(!leg||!arm||!body)return;
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2, seg=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
  const D=860,t0=performance.now();
  (function step(now){
    const t=Math.min((now-t0)/D,1);
    const lg=t<.45?75*ease(seg(t,0,.45)):75*(1-ease(seg(t,.45,.7)));                 // 足を上げて、ふみ出す
    const am=t<.62?-170*ease(seg(t,0,.6)):-170-160*Math.pow(seg(t,.62,.85),2);           // うでを後ろへ → 上から振りおろす
    const by=t<.45?-1.2*ease(seg(t,0,.45)):t<.62?-1.2:-1.2+2.7*ease(seg(t,.62,.85));     // 体のしずみ
    leg.setAttribute("transform",`rotate(${lg} 198 203)`);
    arm.setAttribute("transform",`rotate(${am} 204.5 195.5)`);
    body.setAttribute("transform",`translate(0 ${by})`);
    if(t<1)FX.frame(step);
  })(t0);
}
/* SVG の座標 → 画面の座標（粒の演出用） */
function svgToScreen(x,y){
  const svg=document.getElementById("fd");if(!svg||!svg.getScreenCTM)return {x:0,y:0};
  const pt=svg.createSVGPoint();pt.x=x;pt.y=y;const r=pt.matrixTransform(svg.getScreenCTM());return {x:r.x,y:r.y};
}
/* 扇形（バットの軌跡） a0→a1 は時計回りの角度 */
function arcPath(cx,cy,r0,r1,a0,a1){
  const P=(r,a)=>{const t=a*Math.PI/180;return `${(cx+Math.sin(t)*r).toFixed(1)} ${(cy-Math.cos(t)*r).toFixed(1)}`;};
  const L=a1-a0>180?1:0;
  return `M${P(r0,a0)}L${P(r1,a0)}A${r1} ${r1} 0 ${L} 1 ${P(r1,a1)}L${P(r0,a1)}A${r0} ${r0} 0 ${L} 0 ${P(r0,a0)}Z`;
}
function pitch(){
  const sw=document.getElementById("sw");if(!sw)return;
  sw.disabled=false;sw.textContent="⚾ スイング！（スペースキーでもOK）";
  const D=1050+Math.random()*450;const start=performance.now();
  pitchState={done:false,start,D};
  const ball=document.getElementById("ball"),shadow=document.getElementById("shadow"),nd=document.getElementById("nd");
  sw.onclick=()=>swing();
  function step(now){
    if(!pitchState||pitchState.done)return;
    const p=(now-start)/D;
    nd.style.left=Math.min(p,1)*98+"%";
    const k=Math.min(p/0.83,1.3);
    const x=MOUND.x+(HOME.x-MOUND.x+2)*k, y=192+(HOME.y-6-192)*k;
    ball.setAttribute("cx",x);ball.setAttribute("cy",y);ball.setAttribute("r",2.5+3.5*Math.min(k,1.2));
    shadow.setAttribute("cx",x);shadow.setAttribute("cy",y+8);
    if(p>=1){pitchState.done=true;resolve(null);return;}
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function swing(){
  if(!pitchState||pitchState.done)return;
  const p=(performance.now()-pitchState.start)/pitchState.D;
  pitchState.done=true;
  let timing=0; if(p>=.77&&p<=.88)timing=2; else if(p>=.66&&p<=.95)timing=1;
  const hs=resolve(timing);          // 判定はここで確定。演出はこのあと
  swingBat(hs,timing===2&&hs>0);
}
/* バットを振る（140ms）。ジャストミート時は途中で hs ミリ秒止める＝ヒットストップ */
function swingBat(hs,just){
  const bat=document.getElementById("bat"),tr=document.getElementById("trail");if(!bat)return;
  const fx=FX.on();
  if(tr&&fx){tr.setAttribute("fill",just?"#ffd54a":"#ffffff");tr.style.transition="none";tr.setAttribute("opacity",just?".75":".45");}
  const T=140,STOP=.5;let t0=performance.now(),paused=false;
  (function rot(now){
    let q=Math.min((now-t0)/T,1);
    if(hs&&!paused&&q>=STOP){paused=true;q=STOP;const until=now+hs;return FX.frame(function w(n){if(n<until)return FX.frame(w);t0+=n-now;rot(n);});}
    const a=-60+200*q;
    bat.setAttribute("transform",`rotate(${a} 182 264)`);
    if(tr&&fx&&a>-58)tr.setAttribute("d",arcPath(182,264,9,27,-60,a));
    if(q<1)FX.frame(rot);
    else if(tr&&fx){tr.style.transition="opacity .15s ease-out";tr.setAttribute("opacity","0");}
  })(t0);
}
document.addEventListener("keydown",e=>{if(e.code==="Space"&&pitchState&&!pitchState.done&&document.getElementById("sw")){e.preventDefault();swing();}});
const RESULTS={
  K:{t:"空振り三振",col:"#90caf9",out:1},LK:{t:"見逃し三振",col:"#90caf9",out:1},
  G:{t:"ゴロ アウト",col:"#b0bec5",out:1},F:{t:"フライ アウト",col:"#b0bec5",out:1},
  H:{t:"ヒット！",col:"#81c784",n:1},D:{t:"ツーベース！！",col:"#4fc3f7",n:2},T:{t:"スリーベース！！",col:"#ba68c8",n:3},HR:{t:"ホームラン！！！",col:"#ffeb3b",n:4}
};
const TABLE=[ // 総合力0〜5 の重み [K,G,F,H,D,T,HR]
 [70,18,12,0,0,0,0],[40,28,20,12,0,0,0],[15,24,22,30,7,2,0],[5,15,18,38,15,5,4],[0,8,12,35,25,8,12],[0,0,5,25,25,15,30]];
function pick(w){const keys=["K","G","F","H","D","T","HR"];let s=w.reduce((a,b)=>a+b,0),r=Math.random()*s;for(let i=0;i<w.length;i++){if((r-=w[i])<0)return keys[i];}return "H";}
/* 塁の進み方（打つ前に計算しておき、走塁アニメと同じ結果を使う）
   ノード番号：0=本塁(打者) 1=一塁 2=二塁 3=三塁 4=本塁(ホームイン) */
function advance(bases,n){
  const nb=[0,0,0],moves=[];let scored=0;
  for(let i=2;i>=0;i--)if(bases[i]){const p=i+n;if(p>=3)scored++;else nb[p]=1;moves.push({from:i+1,to:Math.min(i+1+n,4)});}
  if(n>=4)scored++;else nb[n-1]=1;
  moves.push({from:0,to:Math.min(n,4)});
  return {nb,scored,moves};
}
const NODE=[HOME,BASEPOS[0],BASEPOS[1],BASEPOS[2],HOME];
function resolve(timing){
  pitchState=null;
  const correct=G.setRes.filter(x=>x).length;
  let key;
  if(timing===null)key="LK";
  else if(timing===0)key=Math.random()<.75?"K":(Math.random()<.5?"G":"F");
  else key=pick(TABLE[Math.min(5,powerLv(correct)+timing)]);
  const R=RESULTS[key];
  const ctl=document.getElementById("ctl");ctl.innerHTML="";
  const ball=document.getElementById("ball"),shadow=document.getElementById("shadow");
  const sx=+ball.getAttribute("cx"),sy=+ball.getAttribute("cy");
  const targets={K:[200,288,0],LK:[200,288,0],G:[[236,192],[160,196]][Math.random()<.5?0:1].concat(0),F:[[150,80],[260,75]][Math.random()<.5?0:1].concat(60),H:[[110,140],[300,130]][Math.random()<.5?0:1].concat(25),D:[[350,105],[45,110]][Math.random()<.5?0:1].concat(45),T:[[385,92],[18,96]][Math.random()<.5?0:1].concat(55),HR:[200+(Math.random()*160-80),-15,110]};
  const [tx,ty,hgt]=targets[key];
  const isHit=!!R.n, contact=key!=="K"&&key!=="LK";
  contact?SE.hit():SE.miss();
  const dur={K:300,LK:300,G:700,F:900,H:800,D:850,T:900,HR:1050}[key];
  const adv=isHit?advance(G.bases,R.n):null;
  const fx=FX.on();
  // ヒットストップ：バットがボールに届く(70ms)→ 90ms 止める → 打球が飛び出す
  const just=contact&&timing===2&&fx, hs=just?90:0, hold=just?70+hs:0;
  if(contact)impact(sx,sy,just,hold);
  const runsBefore=G.runs;let homeIns=0;
  const startFly=()=>{
    const t0=performance.now();
    const trace=document.getElementById("trace"),pts=[];
    const useTrace=fx&&contact&&trace;
    if(useTrace){trace.style.transition="none";trace.setAttribute("opacity",".75");trace.setAttribute("stroke",key==="HR"?"#ffeb3b":isHit?"#ffffff":"#cfd8dc");}
    if(adv&&fx)runBases(adv.moves,dur,()=>{homeIns++;homeIn(runsBefore+homeIns);});
    (function fly(now){
      const q=Math.min((now-t0)/dur,1);
      const x=sx+(tx-sx)*q, gy=sy+(ty-sy)*q, h=hgt*4*q*(1-q);
      ball.setAttribute("cx",x);ball.setAttribute("cy",gy-h);ball.setAttribute("r",3+h/18);
      shadow.setAttribute("cx",x);shadow.setAttribute("cy",gy+4);
      if(useTrace){pts.push(x.toFixed(1)+" "+(gy-h).toFixed(1));trace.setAttribute("d","M"+pts.join("L"));}
      if(q<1)requestAnimationFrame(fly);else after();
    })(t0);
  };
  hold?FX.after(hold,startFly):startFly();
  function after(){
    let scored=0;
    if(isHit){
      scored=adv.scored;
      G.bases=adv.nb;G.runs+=scored;G.hits++;save.hits++;if(key==="HR"){G.hr++;save.hr++;}
    }else G.outs++;
    store();
    const rl=document.getElementById("runners");if(rl)rl.innerHTML="";
    BASEPOS.forEach((b,i)=>{document.getElementById("b"+i).setAttribute("fill",G.bases[i]?"#ffeb3b":"#fff");document.getElementById("r"+i).setAttribute("opacity",G.bases[i]?1:0);});
    const rn=document.querySelector(".board .runs");if(rn)rn.textContent=G.runs;
    const trace=document.getElementById("trace");
    if(trace&&fx)FX.after(250,()=>{trace.style.transition="opacity .5s ease-out";trace.setAttribute("opacity","0");});
    const bn=document.getElementById("bn");
    bn.style.color=R.col;
    bn.innerHTML=R.t+(scored?`<small>🎉 ${scored}点 入った！</small>`:(key==="LK"?"<small>ボールが来たらスイングしよう！</small>":""));
    bn.classList.add("show");
    if(scored||key==="HR"){SE.cheer();wave();if(key==="HR")fireworks();else confetti(30);}
    G.log.push(`第${G.atBat}打席：${R.t.replace(/！/g,"")}${scored?`（${scored}点）`:""}`);
    let change=false;
    if(G.outs>=3){change=true;}
    // 打球が落ちてから次のボタンまで：ホームランも合計1.5秒に収める
    FX.after(key==="HR"?300:contact?400:600,()=>{
      const last=G.atBat>=AB_TOTAL;
      const c=document.getElementById("ctl");if(!c)return;
      document.querySelector(".board").outerHTML=scoreboard();
      if(change&&!last){c.innerHTML=`<div class="hint" style="font-size:16px;color:#ffeb3b">⚠ 3アウト チェンジ！ 次の回へ</div>`;if(FX.on()){const bn=document.getElementById("bn");if(bn)bn.classList.remove("show");}telop("3アウト チェンジ！",`次は ${G.inning+1}回のウラ`,"red");}
      c.innerHTML+=last?`<button class="btn" id="n">🏁 試合結果を見る</button>`:`<button class="btn blue" id="n">次の打席へ（問題${SET}問）▶</button>`;
      document.getElementById("n").onclick=()=>{
        if(change){G.outs=0;G.bases=[0,0,0];G.inning++;G.newInning=true;}
        if(last){endGame();return;}
        G.atBat++;G.inSet=0;G.setRes=[];nextQuestion();
      };
    });
  }
  return hs;
}
/* ========== 演出：走塁（打球が飛んでいる間に走りきる） ========== */
function runnerSVG(){return `<circle cx="0" cy="-14" r="4.5" fill="#ffccbc"/><rect x="-4" y="-10" width="8" height="9" rx="2" fill="#e53935"/>`;}
function runBases(moves,flyDur,onHome){
  const layer=document.getElementById("runners");if(!layer)return;
  const maxSteps=Math.max(...moves.map(m=>m.to-m.from));
  const st=Math.min(220,flyDur*.9/maxSteps);                 // 1塁ぶんの時間
  BASEPOS.forEach((b,i)=>{const r=document.getElementById("r"+i);if(r)r.setAttribute("opacity",0);});
  const ns="http://www.w3.org/2000/svg";
  const rs=moves.map(m=>{const g=document.createElementNS(ns,"g");g.innerHTML=runnerSVG();layer.appendChild(g);
    const p=NODE[m.from];g.setAttribute("transform",`translate(${p.x} ${p.y})`);return {m,g,home:false};});
  const t0=performance.now();
  (function step(now){
    const e=Math.max(0,(now-t0)/st);let running=false;   // rAF の時刻は t0 より少し前のことがある
    rs.forEach(r=>{
      const steps=r.m.to-r.m.from,k=Math.min(e,steps);
      if(k<steps)running=true;
      const seg=Math.min(Math.floor(k),steps-1),f=k-seg;
      const a=NODE[r.m.from+seg],b=NODE[r.m.from+seg+1];
      const bob=Math.abs(Math.sin(k*Math.PI*2))*1.5;          // 走っている上下の動き
      r.g.setAttribute("transform",`translate(${a.x+(b.x-a.x)*f} ${a.y+(b.y-a.y)*f-bob})`);
      if(r.m.to===4&&k>=steps&&!r.home){r.home=true;r.g.setAttribute("opacity",0);onHome();}
    });
    if(running)FX.frame(step);
  })(t0);
}
/* ホームイン：本塁で「+1」、スコアボードの数字が弾む */
function homeIn(shown){
  const w=document.querySelector(".fieldwrap");if(!w)return;
  tone(1320,.1,"square",.07);
  const d=document.createElement("div");d.className="homein";d.textContent="+1";w.appendChild(d);
  FX.after(800,()=>d.remove());
  const pt=svgToScreen(HOME.x,HOME.y-8);
  FX.burst({x:pt.x,y:pt.y,n:10,shape:"star",colors:["#ffeb3b","#fff"],speed:2.6,gravity:.05,life:500,size:8});
  const rn=document.querySelector(".board .runs");
  if(rn){rn.textContent=shown;rn.classList.remove("bump");void rn.offsetWidth;rn.classList.add("bump");}
}
/* 観客のウェーブ（左から右へ・約0.9秒） */
function wave(){
  if(!FX.on())return;
  const f=document.getElementById("fans");if(!f)return;
  f.classList.remove("wave");void f.getBoundingClientRect();f.classList.add("wave");
}
/* ホームランの花火（4発・合計1.5秒以内） */
function fireworks(){
  if(!FX.on())return;
  const sets=[["#ffeb3b","#fff59d","#fff"],["#ff5252","#ffab91","#fff"],["#40c4ff","#b3e5fc","#fff"],["#69f0ae","#ffeb3b","#fff"]];
  const spots=[[110,40],[290,34],[200,22],[150,58]];
  spots.forEach(([x,y],i)=>FX.after(i*180,()=>{
    const pt=svgToScreen(x+(Math.random()*30-15),y);
    FX.burst({x:pt.x,y:pt.y,n:24,shape:"circle",colors:sets[i],speed:5.2,gravity:.035,life:900,size:5.5});
    tone(500+i*120,.18,"triangle",.05,1200);
  }));
}
/* 当たった瞬間：ジャストミートは 白フラッシュ→（ヒットストップ）→揺れ＋火花＋文字、ふつうの当たりは小さく揺れる */
function impact(x,y,just,hold){
  if(!FX.on())return;
  const w=document.querySelector(".fieldwrap");if(!w)return;
  const pt=svgToScreen(x,y);
  if(just){
    FX.after(70,()=>w.insertAdjacentHTML("beforeend",`<div class="hitflash"></div><div class="jm">ジャストミート！</div>`));
    FX.after(hold,()=>{
      FX.shake(w,7,300);
      FX.burst({x:pt.x,y:pt.y,n:22,shape:"star",colors:["#fff","#ffeb3b","#ffb300","#ff7043"],speed:5,gravity:.06,life:520,size:11});
    });
    FX.after(900,()=>w.querySelectorAll(".hitflash,.jm").forEach(e=>e.remove()));
  }else{
    FX.shake(w,3,180);
    FX.burst({x:pt.x,y:pt.y,n:8,shape:"circle",colors:["#fff","#fff59d"],speed:3,gravity:.05,life:380,size:5});
  }
}
function confetti(n){             // 紙吹雪（canvas）：フィールドの上から降らせる
  if(!FX.on())return;
  const w=document.querySelector(".fieldwrap");if(!w)return;
  const r=w.getBoundingClientRect(),k=5;
  for(let i=0;i<k;i++)FX.burst({x:r.left+r.width*(i+.5)/k,y:r.top+4,n:Math.round(n/k),angle:Math.PI/2,spread:1.3,speed:2.6,gravity:.06,life:1300,size:8});
}
function endGame(){
  FX.clear();
  const win=G.runs>G.rival,draw=G.runs===G.rival;
  const prevBest=save.best,newRec=G.runs>prevBest&&G.runs>0;
  save.games++;if(win)save.wins++;if(G.runs>save.best)save.best=G.runs;store();
  const sr=rec(G.subj.id);sr.g++;if(win)sr.w++;if(G.runs>sr.best)sr.best=G.runs;storeSubj();
  const rate=G.answered?Math.round(G.correct/G.answered*100):0;
  const perfect=G.answered>0&&G.correct===G.answered;
  const tix=GACHA.earn({win,newRec,perfect}),gacha=GACHA.resultHTML(tix),hasG=/toGacha/.test(gacha);
  const canBonus=win&&G.miss.length>0&&!G.bonusUsed;
  const bonusBtn=canBonus?`<button type="button" class="btn bonus-btn" id="toBonus">🌟 ボーナスステージ！<small class="sub">まちがえた${G.miss.length}問に再チャレンジ → 全部正解でチケット+1</small></button>`:"";
  app.innerHTML=scoreboard()+`<div class="card" style="text-align:center">
  <div class="result-big reveal" style="color:${win?"#e65100":draw?"#455a64":"#1565c0"}">${win?"🏆 勝利！":draw?"🤝 引き分け":"😢 惜敗…"}</div>
  <div class="final">${cu(G.runs)} － ${cu(G.rival)}</div>
  ${perfect?`<div class="perfect-badge">💯 全問正解！ パーフェクトゲーム</div>`:""}
  ${newRec?`<div class="newrec">🎉 NEW RECORD！ 最高得点 ${prevBest} → ${G.runs}</div>`:""}
  <p style="margin:10px 0;line-height:1.8"><span class="res-subj" style="--sc:${G.subj.color}">${G.subj.icon} ${esc(G.subj.name)}</span><br>${win?`ナイスゲーム！${esc(G.subj.name)}の力でつかんだ勝利だ！`:draw?"あと1点！次は勝ち越そう！":`次は${SET}問全問正解でパワーMAXをねらおう！`}</p>
  <div class="stats" style="color:#222">${[["ヒット",cu(G.hits)],["ホームラン",cu(G.hr)],["正答率",cu(rate)+"%"]].map(a=>`<div style="background:#eef3fb;color:#456">${a[0]}<b style="color:#e65100">${a[1]}</b></div>`).join("")}</div>
  <div class="log" style="text-align:left;color:#333;background:#f3efe2;max-height:none">${G.log.join("<br>")}</div>
  ${gacha}${bonusBtn}
  <button class="btn${hasG||canBonus?" blue":" go-bat"}" id="again">⚾ もう1試合！</button><button class="btn gray" id="top">タイトルへ</button></div>`;
  window.scrollTo(0,0);
  // 得点を数え上げ（0.9秒）→ 勝敗の文字 → 勝ったら紙吹雪
  countAll(900);
  FX.on()?FX.after(900,finale):finale();
  function finale(){
    if(win||perfect){SE.cheer();FX.confetti(perfect?140:90);}
    else if(draw)tone(660,.2,"triangle",.07);
  }
  document.getElementById("again").onclick=newGame;
  document.getElementById("top").onclick=title;
  if(canBonus)document.getElementById("toBonus").onclick=bonusStart;
  GACHA.bindResult();
}
/* ========== ボーナスステージ（勝ったときだけ・1試合1回） ==========
   まちがえた問題をもう一度。全部正解でチケット+1。1問でもまちがえたらチケットはなし（でも最後まで復習できる）
   ※ ここでの答えは成績（kokugoStadium_v1）には数えない */
function bonusStart(){
  if(!G||G.bonusUsed||!G.miss.length)return;
  G.bonusUsed=true;
  G.bonus={list:shuffle(G.miss.slice()),i:0,res:[]};
  tone(1,.01);
  bonusQ();
  telop("🌟 ボーナスステージ",`${G.bonus.list.length}問ぜんぶ正解でチケット+1！`,"gold");
}
function bonusBar(){
  const B=G.bonus;
  return `<div class="bonus-head"><span>🌟 ボーナスステージ</span><b>${Math.min(B.i+1,B.list.length)} / ${B.list.length}</b></div>
  <div class="bonus-dots">${B.list.map((_,k)=>{const r=B.res[k];return `<i class="${r===true?"ok":r===false?"ng":k===B.i?"now":""}">${r===true?"⭕":r===false?"❌":""}</i>`;}).join("")}</div>
  ${B.res.includes(false)?`<div class="bonus-note">チケットはざんねん…でも最後まで復習しよう！</div>`:""}`;
}
function bonusQ(){
  FX.clear();
  const B=G.bonus,raw=B.list[B.i],sj=SUBJ_OF.get(raw)||G.subj;
  G.q=build(raw);const q=G.q;
  app.innerHTML=bonusBar()+`<div class="card bonus"><span class="cat" style="--sc:${sj.color||"#1d3b6e"}"><span class="cat-s">${sj.icon||""} ${esc(sj.name)}</span>${q.c}</span><div class="prompt">${q.p}</div><div class="qtext">${q.h}</div>
  <div class="choices">${q.ch.map((c,i)=>`<button type="button" data-i="${i}" style="--d:${Math.min(i,4)*40+80}ms">${c}</button>`).join("")}</div>
  <div class="fb" id="fb"></div><div id="nx"></div><div class="flash" aria-hidden="true"></div></div>`;
  app.querySelectorAll(".choices button").forEach(b=>b.onclick=()=>bonusAnswer(+b.dataset.i));
  window.scrollTo(0,0);
}
function bonusAnswer(i){
  const B=G.bonus,q=G.q,ok=i===q.ans,btns=app.querySelectorAll(".choices button");
  if(B.res.length>B.i)return;
  btns.forEach((b,k)=>{b.disabled=true;if(k===q.ans)b.classList.add("ok");else if(k===i)b.classList.add("ng");});
  B.res.push(ok);
  ok?SE.ok():SE.ng();
  const fb=document.getElementById("fb");
  fb.className="fb "+(ok?"ok":"ng");
  fb.innerHTML=`<b>${ok?"⭕ 正解！ 今度はバッチリ！":"❌ おしい！ 正解は「"+q.ch[q.ans]+"」"}</b><br>💡 ${q.e}`;
  if(ok){const b=btns[i];b.classList.add("pop");const r=b.getBoundingClientRect();
    FX.burst({x:r.left+r.width/2,y:r.top+r.height/2,n:18,shape:"star",colors:["#ffb300","#ffd54a","#ff9800","#fff176"],speed:3.4,gravity:.04,life:650,size:12});}
  else app.querySelector(".card").classList.add("shake","miss");
  // 上の進みぐあいだけ書きかえる
  const head=app.querySelectorAll(".bonus-head,.bonus-dots,.bonus-note");head.forEach((e,k)=>k?e.remove():e.outerHTML=bonusBar());
  const last=B.i>=B.list.length-1,nx=document.getElementById("nx");
  nx.innerHTML=`<button class="btn ${last?"go-bat":"blue"}" id="n">${last?"🏁 結果を見る":"次の問題へ ▶"}</button>`;
  document.getElementById("n").onclick=()=>{if(last)bonusEnd();else{B.i++;bonusQ();}};
  const toBtn=()=>{const nb=document.getElementById("n");if(nb&&nb.getBoundingClientRect().bottom>window.innerHeight)nb.scrollIntoView({block:"nearest",behavior:FX.on()?"smooth":"auto"});};
  FX.on()?FX.after(ok?450:400,toBtn):toBtn();
}
function bonusEnd(){
  FX.clear();
  const B=G.bonus,n=B.res.filter(x=>x).length,clear=n===B.list.length;
  const tickets=clear?GACHA.give(1):0;
  app.innerHTML=`<div class="card bonus" style="text-align:center">
  <div class="bonus-title">🌟 ボーナスステージ 結果</div>
  <div class="result-big reveal" style="color:${clear?"#e65100":"#1565c0"}">${clear?"🎉 全問クリア！":"おしい！"}</div>
  <div class="final">${cu(n)} / ${B.list.length}</div>
  ${clear?`<div class="tixget bonus-get">🎟 ガチャチケット <b>+1</b> GET！<small>ボーナスステージ全問正解（いま${tickets}枚）</small></div>`
    :`<p style="margin:10px 0;line-height:1.8">まちがえた問題は、次の試合でリベンジしよう！<br>（全部正解するとチケット+1）</p>`}
  ${GACHA.gachaBtnHTML()}
  <button class="btn ${/toGacha/.test(GACHA.gachaBtnHTML())?"blue":"go-bat"}" id="again">⚾ もう1試合！</button><button class="btn gray" id="top">タイトルへ</button></div>`;
  window.scrollTo(0,0);
  countAll(600);
  const fin=()=>{if(clear){SE.cheer();FX.confetti(90);const t=app.querySelector(".bonus-get");if(t&&FX.on())t.classList.add("pop");}else tone(440,.25,"triangle",.07,330);};
  FX.on()?FX.after(600,fin):fin();
  document.getElementById("again").onclick=newGame;
  document.getElementById("top").onclick=title;
  GACHA.bindResult();
}
/* ガチャ（js/gacha.js）に、画面・音・画面移動の道具をわたす */
GACHA.init({app,tone,title,play:newGame,name:()=>save.name});
document.title=`${subj().name}スタジアム ⚾`;
title();
})();

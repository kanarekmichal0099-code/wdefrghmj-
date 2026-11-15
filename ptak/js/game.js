'use strict';
(() => {
const KEY = 'ptaka-odklikac-save-v1', GOAL = 1e9, CAP = 28800, GROW = 1.15;
const $ = s => document.querySelector(s);
const STAGES = [[0,'Beginner',0],[100,'First Steps',50],[1e3,'Automation',250],[1e4,'Factory',1e3],[5e4,'Corporation',5e3],[1e5,'Technology',1e4],[2.5e5,'Supercomputers',25e3],[5e5,'Quantum Era',5e4],[7.5e5,'Final Countdown',1e5],[1e6,'Million Club',25e4],[5e6,'Digital Empire',5e5],[1e7,'Hyperdrive',1e6],[2.5e7,'Stellar Network',2e6],[5e7,'Galactic Era',5e6],[1e8,'Universe',1e7],[2.5e8,'Multiverse',25e6],[5e8,'Almost There',50e6],[1e9,'Ultimate Unchecker',100e6]];
const STAGE_HUE = [145,160,180,205,235,265,290,320,355,45,65,90,125,170,210,250,300,35];
// Autorskie skórki checkboxa. Każda ma własną paletę, pattern i charakter particle.
const SKINS = [
  {id:'classic',n:'Classic',d:'Klasyczna zieleń',c:0,fill:'linear-gradient(145deg,#78f5a7 0%,#27b968 48%,#087b43 100%)',border:'#a8ffd0',mark:'#fff',glow:'#45e58d',pattern:'repeating-linear-gradient(135deg,transparent 0 14px,rgba(255,255,255,.09) 14px 16px)',radius:'28px',colors:['#3fe08a','#b0ffd1','#ffffff','#f4ff9c']},
  {id:'ocean',n:'Ocean',d:'Głęboki błękit i fale',c:250,fill:'linear-gradient(145deg,#73f1ff 0%,#168dd7 50%,#153b92 100%)',border:'#9ff7ff',mark:'#fff',glow:'#39dfff',pattern:'repeating-radial-gradient(ellipse at 0 0,transparent 0 12px,rgba(255,255,255,.14) 13px 15px,transparent 16px 28px)',radius:'30px',colors:['#45dfff','#a5f7ff','#ffffff','#477dff']},
  {id:'sunset',n:'Sunset',d:'Gorący pomarańcz i róż',c:1000,fill:'linear-gradient(145deg,#ffe16b 0%,#ff7a45 48%,#d52b76 100%)',border:'#ffe29b',mark:'#fff',glow:'#ff784d',pattern:'repeating-linear-gradient(25deg,transparent 0 11px,rgba(255,255,255,.14) 11px 14px)',radius:'24px',colors:['#ff8855','#ffd36f','#ff5b9a','#ffffff']},
  {id:'cyber',n:'Cyber',d:'Fioletowy neon i siatka',c:4500,fill:'linear-gradient(145deg,#ff70ed 0%,#8b39ff 48%,#25106e 100%)',border:'#f7a8ff',mark:'#fff',glow:'#c04cff',pattern:'linear-gradient(rgba(255,255,255,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.13) 1px,transparent 1px)',radius:'18px',colors:['#d16bff','#ff9cff','#75f5ff','#ffffff']},
  {id:'gold',n:'Golden',d:'Metaliczna legendarna wersja',c:12000,fill:'linear-gradient(145deg,#fff4a5 0%,#f7bd32 42%,#a85a07 100%)',border:'#fff2a8',mark:'#fff',glow:'#ffd54a',pattern:'repeating-linear-gradient(45deg,transparent 0 12px,rgba(255,255,255,.22) 12px 14px),repeating-linear-gradient(-45deg,transparent 0 12px,rgba(94,48,0,.1) 12px 14px)',radius:'26px',colors:['#ffd54a','#fff0a0','#ff9f43','#ffffff']},
  {id:'matrix',n:'Matrix',d:'Terminalowy zielony kod',c:30000,fill:'linear-gradient(145deg,#173f2d 0%,#071d17 100%)',border:'#59ff9a',mark:'#64ff9b',glow:'#00ff7b',pattern:'repeating-linear-gradient(0deg,rgba(65,255,145,.22) 0 2px,transparent 2px 9px),repeating-linear-gradient(90deg,transparent 0 13px,rgba(65,255,145,.12) 13px 15px)',radius:'12px',colors:['#43ff91','#b2ffc9','#00d979','#ffffff']},
  {id:'ice',n:'Ice',d:'Mrożone szkło i kryształ',c:65000,fill:'linear-gradient(145deg,#fff 0%,#b9edff 42%,#579ccf 100%)',border:'#fff',mark:'#12618f',glow:'#85ddff',pattern:'repeating-linear-gradient(60deg,transparent 0 17px,rgba(255,255,255,.42) 17px 19px),repeating-linear-gradient(-60deg,transparent 0 17px,rgba(41,119,170,.12) 17px 19px)',radius:'32px',colors:['#80dcff','#d9f7ff','#4eaddd','#ffffff']},
  {id:'prism',n:'Prism',d:'Tęczowa, zmieniająca barwy',c:125000,fill:'linear-gradient(135deg,#ff557e,#ffb84d,#f9f45f,#52eea4,#58caff,#a879ff,#ff70d5)',border:'#fff',mark:'#fff',glow:'#ff79e3',pattern:'repeating-linear-gradient(45deg,transparent 0 10px,rgba(255,255,255,.2) 10px 12px)',radius:'28px',colors:['#ff70b7','#ffdc65','#78f5c3','#7bdcff','#b58aff']},
  {id:'void',n:'Void',d:'Mroczna, pulsująca otchłań',c:250000,fill:'radial-gradient(circle at 32% 24%,#5940a2 0%,#1a1238 42%,#05040d 100%)',border:'#b09aff',mark:'#e8ddff',glow:'#895cff',pattern:'radial-gradient(circle,rgba(179,151,255,.4) 1px,transparent 2px)',radius:'50px',colors:['#9f78ff','#d0baff','#5b42b8','#ffffff']},
  {id:'lava',n:'Lava Core',d:'Rozgrzana lawa i pęknięcia',c:600000,fill:'linear-gradient(145deg,#fff18a,#ff713d 42%,#8e152b)',border:'#ffb26e',mark:'#fff',glow:'#ff613e',pattern:'repeating-linear-gradient(35deg,transparent 0 9px,rgba(255,232,150,.28) 9px 12px)',radius:'22px',colors:['#ff633f','#ffd36a','#fff0a0']},
  {id:'toxic',n:'Toxic',d:'Toksyczna, zielona energia',c:1.5e6,fill:'linear-gradient(145deg,#d5ff63,#65c92f 46%,#164c35)',border:'#d4ff8c',mark:'#102a18',glow:'#a5ff32',pattern:'radial-gradient(circle at 25% 35%,rgba(255,255,255,.35) 0 3px,transparent 4px),radial-gradient(circle at 70% 65%,rgba(0,0,0,.18) 0 4px,transparent 5px)',radius:'14px',colors:['#a5ff32','#eaff8d','#4cd676']},
  {id:'galaxy',n:'Galaxy',d:'Galaktyczny pył i gwiezdny blask',c:4e6,fill:'radial-gradient(circle at 25% 18%,#ffb1fa,#7d48df 35%,#171b5c 78%,#070b24)',border:'#e1b2ff',mark:'#fff',glow:'#a56bff',pattern:'radial-gradient(circle,rgba(255,255,255,.8) 1px,transparent 2px)',radius:'32px',colors:['#a56bff','#ff9de6','#7ccfff','#fff']},
  {id:'sakura',n:'Sakura',d:'Różowe płatki i pastelowy połysk',c:12e6,fill:'linear-gradient(145deg,#fff0fa,#ff9ecb 48%,#a64f9d)',border:'#ffe2f2',mark:'#fff',glow:'#ff8fce',pattern:'radial-gradient(ellipse at 20% 30%,rgba(255,255,255,.45) 0 5px,transparent 6px),radial-gradient(ellipse at 70% 70%,rgba(255,255,255,.3) 0 4px,transparent 5px)',radius:'38px',colors:['#ff8fce','#ffe0f1','#b77bff']},
  {id:'diamond',n:'Diamond',d:'Diamentowe, szklane fasety',c:35e6,fill:'linear-gradient(135deg,#fff,#a7f5ff 30%,#719cf7 65%,#ece4ff)',border:'#fff',mark:'#315d9c',glow:'#9eeaff',pattern:'conic-gradient(from 45deg at 50% 50%,transparent 0 25%,rgba(255,255,255,.42) 0 26%,transparent 0 50%,rgba(255,255,255,.25) 0 51%,transparent 0)',radius:'18px',colors:['#a9efff','#e9faff','#8faaff']},
  {id:'glitch',n:'Glitch',d:'Zaburzony neon RGB',c:90e6,fill:'linear-gradient(135deg,#00f5ff 0 25%,#10152f 25% 50%,#ff39b8 50% 75%,#c9ff4d 75%)',border:'#fff',mark:'#fff',glow:'#ff39b8',pattern:'repeating-linear-gradient(0deg,transparent 0 5px,rgba(255,255,255,.22) 5px 7px)',radius:'8px',colors:['#00f5ff','#ff39b8','#c9ff4d']}
];
const SKIN_STATS = {
  classic:{power:1,cooldown:0,combo:0,auto:1}, ocean:{power:1.04,cooldown:.02,combo:.01,auto:1.02}, sunset:{power:1.08,cooldown:.025,combo:.025,auto:1.03}, cyber:{power:1.13,cooldown:.04,combo:.04,auto:1.05}, gold:{power:1.18,cooldown:.05,combo:.05,auto:1.08}, matrix:{power:1.22,cooldown:.07,combo:.06,auto:1.1}, ice:{power:1.2,cooldown:.09,combo:.035,auto:1.12}, prism:{power:1.28,cooldown:.1,combo:.1,auto:1.14}, void:{power:1.36,cooldown:.12,combo:.12,auto:1.18}, lava:{power:1.42,cooldown:.06,combo:.13,auto:1.2}, toxic:{power:1.3,cooldown:.16,combo:.08,auto:1.25}, galaxy:{power:1.55,cooldown:.12,combo:.15,auto:1.3}, sakura:{power:1.35,cooldown:.18,combo:.12,auto:1.22}, diamond:{power:1.65,cooldown:.15,combo:.17,auto:1.35}, glitch:{power:1.8,cooldown:.2,combo:.2,auto:1.4}
};
SKINS.forEach(s => s.stats = SKIN_STATS[s.id] || {power:1,cooldown:0,combo:0,auto:1});
const getSkin = id => SKINS.find(x => x.id === id) || SKINS[0];
const CLICK = [['mouse1','Better Mouse',1,50,0],['mouse2','Gaming Mouse',2,250,1],['macro','Macro Button',5,1e3,2],['dbl','Double Click',10,5e3,3],['multi','Multi Click',25,2e4,4],['ultra','Ultra Mouse',100,1e5,5],['titan','Titan Click · 100 000',100000,2.5e6,10],['reality','Reality Click · 1 000 000',1e6,125e6,14],['infinity','Infinity Click · 10 000 000',1e7,4e8,16]].map(([id,n,v,c,s]) => ({id,n,v,c,s}));
const AUTO = [['auto','Auto Clicker',1,100,0],['small','Small Bot',5,450,1],['farm','Clicker Farm',25,2e3,2],['robot','Robot Mouse',100,8e3,3],['server','Click Server',500,4e4,4],['dc','Data Center',2500,2e5,5],['ai','AI Unchecker',1e4,75e4,6],['quantum','Quantum Clicker',5e4,35e5,7],['neural','Neural Network',12000,2e6,9],['orbital','Orbital Array',80000,15e6,11],['dyson','Dyson Sphere',5e5,120e6,14],['multiVerse','Multiverse Engine',3e6,8e8,16]].map(([id,n,v,c,s]) => ({id,n,v,c,s}));
const GLOB = [['opt','Optimization',.1,6e3,2,0],['cpu','Better CPU',.25,6e4,3,0],['turbo','Turbo Mode',.5,25e4,4,0],['oc','Overclock',2,9e5,5,1],['super','Supercomputer',5,4e6,8,1],['planet','Planetary CPU',4,15e6,10,1],['galaxy','Galaxy Processor',12,100e6,13,1],['multiverse','Multiverse Core',30,500e6,16,1]].map(([id,n,v,c,s,x]) => ({id,n,v,c,s,x}));
const COOLDOWN = [['cd1','Lubricated Switch',.05,500,0],['cd2','Optical Switch',.06,2500,2],['cd3','Low-Latency Driver',.07,12000,4],['cd4','Quantum Input',.08,60000,6],['cd5','Neural Response',.09,250000,8],['cd6','Hyper Response',.10,1e6,10],['cd7','Zero-Lag Circuit',.11,5e6,12],['cd8','Time Dilation',.12,25e6,14],['cd9','Reality Sync',.13,125e6,16],['cd10','Absolute Zero',.14,500e6,17]].map(([id,n,r,c,s]) => ({id,n,r,c,s}));

const fresh = () => ({clicks:0,credits:0,spent:0,manual:0,golden:0,crits:0,maxCombo:0,owned:{},click:{},glob:{},ach:{},stage:0,won:false,endless:false,buys:0,offline:0,play:0,lastBox:0,last:Date.now(),skin:'classic',skins:{classic:1},cooldown:{},adNextAt:0,adViews:0,adEarned:0,set:{dark:true,anim:true,buy:1,snd:true,shop:false,juiceDefaults:1}});
function load() {
  const s = fresh();
  try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && typeof r === 'object') { const juicePrefs = !!(r.set && r.set.juiceDefaults === 1); Object.assign(s, r); s.set = Object.assign(fresh().set, r.set); if (!juicePrefs) { s.set.anim = true; s.set.juiceDefaults = 1; } } } catch (e) {}
  ['clicks','credits','spent','lastBox'].forEach(k => { if (!isFinite(s[k])) s[k] = 0; });
  s.skins = Object.assign({classic:1}, s.skins || {}); s.cooldown = Object.assign({}, s.cooldown || {});
  ['adNextAt','adViews','adEarned'].forEach(k => { if (!Number.isFinite(s[k])) s[k] = 0; });
  if (!s.skins[s.skin] || !SKINS.some(x => x.id === s.skin)) s.skin = 'classic';
  return s;
}
let S = load(), box = null, combo = 0, lastT = 0, gold = null, nextGold = 0, lastTick = Date.now(), tab = 'game', slow = 0, drawer = false, fev = false, lastAfford = 0, autoT = 0, goldSpark = 0, secT = 0, adFiles = [], adScanAt = 0, adBusy = false, adRewarded = false, adMaxWatched = 0, adUiAt = 0;
const boxEl = $('#box');
const E = { app: $('#app'), arena: $('#arena'), btn: $('#btn'), flash: $('#flash'), word: $('#word'), banner: $('#banner'),
  clicks: $('#sClicks'), credits: $('#sCredits'), cps: $('#sCps'), shopCred: $('#shopCred'), skinLabel: $('#skinLabel'),
  stageName: $('#stageName'), stageNext: $('#stageNext'), bar: $('#bar'), barTxt: $('#barTxt'), comboBar: $('#comboBar'),
  comboTier: $('#comboTier'), comboNumber: $('#comboNumber'), comboCount: $('#comboCount'), comboTxt: $('#comboTxt'),
  comboBonus: $('#comboBonus'), cooldownTxt: $('#cooldownTxt'), comboHud: $('#comboHud'), badge: $('#shopBadge') };
// Zapisy do DOM tylko gdy wartość się zmieniła (zapis tej samej wartości też unieważnia układ strony).
const setTxt = (el, v) => { v = String(v); if (el._t !== v) { el._t = v; el.textContent = v; } };
const setCss = (el, k, v) => { const m = el._c || (el._c = {}); if (m[k] !== v) { m[k] = v; el.style.setProperty(k, v); } };
// Restart animacji CSS: wszystkie restarty z jednego kliknięcia dzielą JEDEN wymuszony reflow (wcześniej ~8).
let rq = [];
function flushRestart() { void document.body.offsetWidth; const q = rq; rq = []; for (const [e, c] of q) e.classList.add(c); }
function restart(el, cls) { el.classList.remove(cls); if (!rq.length) queueMicrotask(flushRestart); rq.push([el, cls]); }
const save = () => { S.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

const NF = new Intl.NumberFormat('pl-PL');
const fmt = n => { n = Math.floor(n + 1e-9); if (n < 1e9) return NF.format(n); const u = ['K','M','B','T','Qa']; let i = -1, x = n; while (x >= 1e3 && i < 4) { x /= 1e3; i++; } return x.toFixed(2) + ' ' + u[i]; };
const fmtR = x => (x < 10 && x % 1) ? x.toFixed(1) : fmt(x);
const fmtT = s => { s = Math.floor(s); return `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min ${s % 60} s`; };
const rnd = (a, b) => a + Math.random() * (b - a);

const power = () => (1 + CLICK.reduce((s, c) => s + (S.click[c.id] ? c.v : 0), 0)) * getSkin(S.skin).stats.power;
const gmult = () => { let a = 1, m = 1; GLOB.forEach(g => { if (S.glob[g.id]) g.x ? m *= g.v : a += g.v; }); return a * m; };
const baseAuto = () => AUTO.reduce((s, a) => s + (S.owned[a.id] || 0) * a.v, 0);
const cps = () => baseAuto() * gmult() * getSkin(S.skin).stats.auto;
const comboMultiplier = () => 1 + Math.min(combo, 50) * .02 * (1 + getSkin(S.skin).stats.combo);
const cooldownLevels = () => COOLDOWN.reduce((n, it) => n + (S.cooldown[it.id] ? 1 : 0), 0);
const clickCooldownMs = () => { const upgrades = COOLDOWN.reduce((m, it) => m * (S.cooldown[it.id] ? 1 - it.r : 1), 1); const comboCut = 1 - Math.min(combo, 100) * .005; const skinCut = 1 - getSkin(S.skin).stats.cooldown; return Math.max(10, 50 * upgrades * comboCut * skinCut); };
const machines = () => AUTO.reduce((s, a) => s + (S.owned[a.id] || 0), 0);
const price = (a, k) => a.c * Math.pow(GROW, k);
const bulk = (a, k, q) => Math.ceil(price(a, k) * (Math.pow(GROW, q) - 1) / (GROW - 1));
const maxQ = (a, k) => Math.max(0, Math.floor(Math.log(1 + S.credits * (GROW - 1) / price(a, k)) / Math.log(GROW) + 1e-9));
const give = x => { S.clicks += x; S.credits += x; };

// =====================================================================
//  SOUND  (WebAudio, no files needed)
// =====================================================================
let AC = null;
const ac = () => {
  if (!S.set.snd) return null;
  try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; }
  return AC;
};
function tone(f, d, type, vol, slide, delay) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .1, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .03);
}
const SC = [0,2,4,7,9,12,14,16,19,21,24];
const note = i => 261.63 * Math.pow(2, SC[Math.min(i, SC.length - 1)] / 12);
const semi = (f, s) => f * Math.pow(2, s / 12);
const sfx = {
  click(c) { const roots = {classic:261.63,ocean:329.63,sunset:392,cyber:493.88,gold:587.33,matrix:220,ice:659.25,prism:440,void:174.61}; const f = (roots[S.skin] || 261.63) * Math.pow(2, SC[Math.min(Math.floor(c / 4), SC.length - 1)] / 12); tone(f, .19, 'triangle', .14, .72); tone(f * 1.5, .13, 'sine', .055, 1.35, .025); tone(92, .16, 'sine', .035, .56); },
  crit() { [0,4,7,12,16].forEach((s, i) => tone(semi(523.25, s), .2, 'square', .06, 0, i * .05)); },
  tier() { [0,7,12,19].forEach((s, i) => tone(semi(392, s), .18, 'sawtooth', .06, 0, i * .06)); },
  buy() { tone(660, .09, 'square', .05); tone(990, .15, 'square', .05, 0, .07); },
  gold() { [0,4,7,12,16,19,24].forEach((s, i) => tone(semi(659.25, s), .3, 'sine', .08, 0, i * .05)); },
  goldAppear() { [12,19,24].forEach((s, i) => tone(semi(784, s - 12), .25, 'sine', .07, 0, i * .09)); },
  stage() { [0,4,7,12,7,12,16,19,24].forEach((s, i) => tone(semi(392, s), .32, 'square', .06, 0, i * .09)); },
  ach() { [0,7,12].forEach((s, i) => tone(semi(587.33, s), .22, 'triangle', .09, 0, i * .08)); },
  win() { [0,4,7,12,16,19,24,28].forEach((s, i) => tone(semi(392, s), .4, 'square', .06, 0, i * .12)); }
};

// =====================================================================
//  PARTICLE ENGINE (canvas)
// =====================================================================
const cv = $('#fx'), cx = cv.getContext('2d'), MAXP = 1100, P = [];
let W = 0, H = 0, amb = 0, lastF = performance.now(), capP = MAXP, dpr = 1, cleared = true, fpsAcc = 0, fpsN = 0, fpsEl = null, rsT = 0;
const COL = ['#3fbf72','#7dffb0','#ffd54a','#ffffff','#5ad1ff'], GOLD = ['#ffd54a','#ffe98a','#ffffff','#ff9f45'], RB = ['#ff5a5a','#ffd54a','#7dffb0','#5ad1ff','#c58bff','#ff8ad8'];
function rs() { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
// Na telefonach resize leci przy każdym chowaniu paska adresu - bez debounce canvas był realokowany w kółko.
addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(rs, 120); });
function burst(x, y, n, o) {
  if (!S.set.anim) return; o = o || {};
  const cols = o.cols || COL;
  for (let i = 0; i < n && P.length < capP; i++) {
    const a = Math.random() * Math.PI * 2, v = rnd(o.v0 || 120, o.v1 || 420);
    P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g === undefined ? 700 : o.g, l: 0, m: rnd(.45, o.life || 1.1), s: rnd(o.s0 || 6, o.s1 || 12), r: Math.random() * 6, vr: rnd(-9, 9), c: cols[i % cols.length], k: o.k || (['chk','sq','st','spark','hex','ring'][Math.floor(Math.random()*6)]), dr: .975 });
  }
}
function fireworks(n) {
  if (!S.set.anim) return;
  for (let i = 0; i < n; i++) setTimeout(() => burst(rnd(W * .12, W * .88), rnd(H * .12, H * .55), 80, { v0: 80, v1: 540, g: 380, life: 1.7, cols: RB, s0: 5, s1: 12 }), i * 210);
}
function ambient() {
  P.push({ x: rnd(0, W), y: H + 20, vx: rnd(-14, 14), vy: -rnd(35, 100), g: 0, l: 0, m: rnd(6, 10), s: rnd(8, 20), r: rnd(-.5, .5), vr: rnd(-.6, .6), c: combo >= 50 ? RB[(Math.random() * RB.length) | 0] : '#3fbf72', k: 'chk', a: combo >= 50 ? .35 : .17, dr: 1 });
}
// Adaptacyjny limit cząsteczek: na mocnym sprzęcie zostaje pełne MAXP, tylko gdy FPS spada, limit lekko się zmniejsza.
function adapt(raw) {
  if (raw > .5) return;                    // karta w tle / wybudzenie - nie liczymy
  fpsAcc += raw; fpsN++;
  if (fpsAcc < 1) return;
  const fps = fpsN / fpsAcc; fpsAcc = fpsN = 0;
  if (fps < 40 && capP > 300) capP = Math.max(300, capP - 150);
  else if (fps > 55 && capP < MAXP) capP = Math.min(MAXP, capP + 50);
  if (fpsEl) fpsEl.textContent = Math.round(fps) + ' FPS · cząstki ' + P.length + '/' + capP;
}
function toggleFps() {
  if (fpsEl) { fpsEl.remove(); fpsEl = null; return; }
  fpsEl = document.createElement('div');
  fpsEl.style.cssText = 'position:fixed;right:8px;top:calc(8px + env(safe-area-inset-top,0px));z-index:99;font:700 12px/1 system-ui;padding:5px 8px;border-radius:8px;background:rgba(0,0,0,.65);color:#7dffb0;pointer-events:none';
  document.body.append(fpsEl);
}
function frame(t) {
  const raw = (t - lastF) / 1000, dt = Math.min(raw, .05); lastF = t;
  adapt(raw);
  if (S.set.anim) {
    amb += dt * (2 + Math.min(S.stage * 1.1, 10) + (combo >= 50 ? 16 : 0) + Math.min(combo, 50) * .12);
    while (amb >= 1) { amb--; if (P.length < capP * .6) ambient(); }
  }
  if (P.length || !cleared) {              // pusty canvas nie jest czyszczony co klatkę
    cx.clearRect(0, 0, W, H);
    const drag = Math.pow(.975, dt * 60);
    let n = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; p.l += dt;
      if (p.l >= p.m) continue;
      if (p.tx !== undefined) {
        const k = Math.min(1, dt * 3.6); p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k;
        if (Math.hypot(p.tx - p.x, p.ty - p.y) < 16) continue;
      } else {
        if (p.dr !== 1) p.vx *= drag;
        p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      }
      p.r += p.vr * dt;
      P[n++] = p;                          // kompaktowanie zamiast splice() (O(n) zamiast O(n²))
      const k = p.l / p.m, al = (p.a === undefined ? 1 : p.a) * Math.min(1, (1 - k) * 2.2);
      if (al <= .01 || p.x < -40 || p.x > W + 40 || p.y < -40 || p.y > H + 40) continue;   // niewidoczne: bez rysowania
      const cs = Math.cos(p.r) * dpr, sn = Math.sin(p.r) * dpr;
      cx.setTransform(cs, sn, -sn, cs, p.x * dpr, p.y * dpr);   // zamiast save/translate/rotate/restore
      cx.globalAlpha = al;
      const s = p.s; cx.fillStyle = cx.strokeStyle = p.c;
      if (p.k === 'chk') { cx.lineWidth = s * .3; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath(); cx.moveTo(-s * .42, 0); cx.lineTo(-s * .1, s * .32); cx.lineTo(s * .46, -s * .36); cx.stroke(); }
      else if (p.k === 'sq') cx.fillRect(-s / 2, -s / 3, s, s * .66);
      else if (p.k === 'spark') { cx.lineWidth = Math.max(1.5, s * .14); cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(-s, 0); cx.lineTo(s, 0); cx.moveTo(0, -s); cx.lineTo(0, s); cx.stroke(); }
      else if (p.k === 'ring') { cx.lineWidth = Math.max(1.5, s * .14); cx.beginPath(); cx.arc(0, 0, s * .48, 0, Math.PI * 2); cx.stroke(); }
      else if (p.k === 'hex') { cx.beginPath(); for (let z=0;z<6;z++){const a=z*Math.PI/3;const x=Math.cos(a)*s*.55,y=Math.sin(a)*s*.55;z?cx.lineTo(x,y):cx.moveTo(x,y);} cx.closePath(); cx.fill(); }
      else { cx.beginPath(); cx.moveTo(0, -s * .7); cx.lineTo(s * .35, 0); cx.lineTo(0, s * .7); cx.lineTo(-s * .35, 0); cx.closePath(); cx.fill(); }
    }
    P.length = n;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = 1;
    cleared = n === 0;
  }
  requestAnimationFrame(frame);
}

// ---------- other juice helpers ----------
function shake(px) { if (!S.set.anim) return; setCss(E.app, '--sh', (Math.round(px * 2) / 2) + 'px'); restart(E.app, 'shake'); }
function flash(col) { if (!S.set.anim) return; E.flash.style.background = col; restart(E.flash, 'go'); }
function vibrate(p) { try { if (S.set.anim && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
function bump(el, cls) { restart(el, cls || 'bump'); }
function word(t, col) { const e = E.word; e.textContent = t; e.style.color = col || ''; restart(e, 'go'); }
function banner(t, sub) { const b = E.banner; b.innerHTML = '<small></small><b></b>'; b.firstChild.textContent = sub; b.lastChild.textContent = t; restart(b, 'go'); }
function popText(x, y, t, cls) { const e = document.createElement('div'); e.className = 'pt ' + (cls || ''); e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e); setTimeout(() => e.remove(), 1100); }
let ringsAlive = 0;
function ring(col) {
  if (!S.set.anim || ringsAlive > 15) return;
  for (let i=0;i<3;i++) {
    const r = document.createElement('i'); r.className = 'ring'; r.style.borderColor = col;
    r.style.animationDelay = (i * .075) + 's'; r.style.borderWidth = (5 - i) + 'px';
    E.arena.append(r); ringsAlive++; setTimeout(() => { r.remove(); ringsAlive--; }, 850);
  }
}
function ctr() { const r = boxEl.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

function toast(t, cls) {
  const d = document.createElement('div'); d.className = 'toast' + (cls ? ' ' + cls : ''); d.textContent = t;
  const c = $('#toasts'); c.append(d); while (c.children.length > 4) c.firstChild.remove();
  setTimeout(() => d.remove(), 4000);
}

// ---------- main checkbox ----------
const TIERS = [[5,'Combo!','#3fbf72'],[10,'Nice!','#3fbf72'],[20,'Great!','#5ad1ff'],[35,'Awesome!','#c58bff'],[50,'🔥 FEVER MODE!! 🔥','#ff8a3d'],[75,'UNSTOPPABLE!','#ff5a5a'],[100,'GODLIKE!!!','#ff8ad8'],[150,'LEGENDARY!!!!','#ffd54a']];
let hitSequence = 0;
const activeBoxGhosts = new Set();
function spawnBox() { box = { id: S.lastBox + 1, used: false }; }
function makeBoxGhost(rect) {
  if (!S.set.anim) return;
  const arena = E.arena;
  const arenaRect = arena.getBoundingClientRect();
  const ghost = boxEl.cloneNode(true);
  ghost.removeAttribute('id');
  ghost.className = 'bigbox box-ghost';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.tabIndex = -1;
  ghost.disabled = true;
  ghost.style.position = 'absolute';
  ghost.style.left = (rect.left - arenaRect.left + rect.width / 2) + 'px';
  ghost.style.top = (rect.top - arenaRect.top + rect.height / 2) + 'px';
  ghost.style.width = rect.width + 'px';
  ghost.style.height = rect.height + 'px';
  ghost.style.marginLeft = (-rect.width / 2) + 'px';
  ghost.style.marginTop = (-rect.height / 2) + 'px';
  ghost.style.zIndex = '4';
  ghost.style.setProperty('--ghost-time', Math.max(180, Math.min(320, clickCooldownMs() * 2.8)) + 'ms');
  arena.appendChild(ghost);
  activeBoxGhosts.add(ghost);
  const removeGhost = () => { activeBoxGhosts.delete(ghost); ghost.remove(); };
  ghost.addEventListener('animationend', removeGhost, { once: true });
  setTimeout(removeGhost, 420);
  while (activeBoxGhosts.size > 4) {
    const oldest = activeBoxGhosts.values().next().value;
    activeBoxGhosts.delete(oldest);
    oldest.remove();
  }
}
let floatsAlive = 0;
function floatTxt(t, crit, big) {
  if (floatsAlive > 18) return;
  const f = document.createElement('span'); f.className = 'fl' + (crit ? ' crit' : ''); f.textContent = (crit ? '💥 ' : '') + t;
  f.style.fontSize = Math.round((crit ? 26 : 19) + big) + 'px';
  f.style.setProperty('--dx', rnd(-45, 45) + 'px');
  f.style.left = (32 + Math.random() * 36) + '%'; f.style.top = (22 + Math.random() * 22) + '%';
  E.arena.append(f); floatsAlive++; setTimeout(() => { f.remove(); floatsAlive--; }, 900);
}
function hitFx(ev, gain, crit, rect) {
  const c = rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : ctr(), skin = getSkin(S.skin), ptr = ev && ev.target === boxEl && ev.clientX;
  const x = ptr ? ev.clientX : c.x, y = ptr ? ev.clientY : c.y;
  fev = combo >= 50; document.body.classList.toggle('fever', fev);
  const cols = fev ? RB : crit ? GOLD : skin.colors;
  floatTxt('+' + fmt(Math.max(1, gain)), crit, Math.min(Math.log10(gain + 1) * 3.5, 20));
  const count = crit ? 150 : Math.min(88, 22 + ((Math.min(combo, 60) * .85) | 0) + (fev ? 26 : 0));
  burst(x, y, count, { cols, v1: crit ? 720 : 520, up: 150, life: crit ? 1.7 : 1.25, s0:4, s1:13 });
  burst(x, y, crit ? 34 : 9, { cols, v0:40, v1:210, up:20, life:.65, s0:2, s1:6, k:'spark' });
  ring(crit ? '#ffd54a' : fev ? '#ff8ad8' : skin.glow);
  if (crit) { sfx.crit(); shake(10); flash('rgba(255,213,74,.5)'); word('CRITICAL ×10!', '#e0a800'); vibrate([30, 20, 70]); }
  else { sfx.click(combo); shake(Math.min(1 + combo * .055, 3.8)); vibrate(8); }
  const T = TIERS.find(t => t[0] === combo);
  if (T) {
    word(T[1], T[2]); sfx.tier(); burst(c.x, c.y, 55 + T[0] / 3, { cols: RB, v1: 560, g: 450, life: 1.5 });
    if (T[0] >= 20) flash('rgba(255,255,255,.3)'); if (T[0] >= 50) shake(9);
  }
  bump(E.clicks); bump(E.credits); setTxt(E.comboNumber, combo); bump(E.comboCount, 'combo-pop');
  boxEl.style.setProperty('--rot', rnd(-5, 5) + 'deg');
}
function hit(ev) {
  if (ev && ev.isTrusted === false) return;
  if (!box || box.used || box.id <= S.lastBox) return;          // każdy checkbox tylko raz
  box.used = true; S.lastBox = box.id;
  const mySequence = ++hitSequence;
  const t = performance.now();
  combo = t - lastT < 1900 ? combo + 1 : 1; lastT = t;
  if (combo > S.maxCombo) S.maxCombo = combo;
  const crit = Math.random() < .05;
  const gain = power() * comboMultiplier() * gmult() * (crit ? 10 : 1);
  give(gain); S.manual++; if (crit) S.crits++;

  const cd = clickCooldownMs();
  const revealMs = Math.max(180, Math.min(420, cd * 2.2));
  setCss(boxEl, '--reveal-time', revealMs + 'ms');
  E.btn.disabled = true;
  boxEl.classList.remove('pop', 'impact', 'pressed', 'clearing', 'reveal', 'waiting');
  const rect = boxEl.getBoundingClientRect();   // jedyny odczyt układu w kliknięciu (rozmiar spoczynkowy)

  // Animacja starego checkboxa działa na osobnej kopii. Dzięki temu jej timer
  // nie może ukryć nowego checkboxa, nawet przy cooldownie 10 ms.
  makeBoxGhost(rect);
  hitFx(ev, gain, crit, rect);
  boxEl.classList.add('waiting');

  setTimeout(() => {
    if (mySequence !== hitSequence) return; // ignoruj spóźniony timer poprzedniego kliknięcia
    spawnBox();
    boxEl.classList.remove('waiting', 'clearing', 'pressed', 'off');
    if (S.set.anim) restart(boxEl, 'reveal'); else boxEl.classList.remove('reveal');
    E.btn.disabled = false;
    const visibleBoxId = box.id;
    setTimeout(() => {
      if (mySequence === hitSequence && box && box.id === visibleBoxId) boxEl.classList.remove('reveal');
    }, revealMs + 30);
  }, cd);
}
// pointerdown = natychmiastowa reakcja i brak gubionych tapnięć na telefonach; click tylko z klawiatury/czytnika (detail 0),
// żeby jedno dotknięcie nie liczyło się dwa razy.
const onPress = e => { if (e.pointerType === 'mouse' && e.button !== 0) return; hit(e); };
const onKey = e => { if (e.detail === 0) hit(e); };
[boxEl, $('#btn')].forEach(el => {
  el.addEventListener('pointerdown', onPress);
  el.addEventListener('click', onKey);
  el.addEventListener('contextmenu', e => e.preventDefault());
});

// ---------- golden checkbox ----------
function goldTick(now) {
  if (gold) {
    if (now > gold.end) { killGold(); return; }
    if (S.set.anim) { const r = gold.el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 2, { v0: 10, v1: 90, g: -30, life: .9, s0: 5, s1: 10, k: 'st', cols: ['#ffd54a', '#ffffff'] }); }
    return;
  }
  if (S.stage < 1) return;
  if (!nextGold) nextGold = now + (45 + Math.random() * 45) * 1000;
  if (now >= nextGold) {
    const el = document.createElement('div'); el.className = 'golden'; el.textContent = '✓';
    el.style.left = (8 + Math.random() * 76) + '%'; el.style.top = (18 + Math.random() * 60) + '%';
    gold = { id: now, used: false, end: now + 12000, el };
    el.addEventListener('click', ev => {
      if (ev.isTrusted === false || !gold || gold.used) return;   // jednorazowa nagroda
      gold.used = true;
      const r = Math.max(100, cps() * 45), b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
      S.credits += r; S.golden++;
      burst(x, y, 110, { cols: GOLD, v1: 620, g: 500, life: 1.7 }); flash('rgba(255,213,74,.55)'); shake(8); sfx.gold(); vibrate([40, 30, 40, 30, 90]);
      popText(x, y, '+' + fmt(r), ''); toast(`Golden Checkbox! +${fmt(r)} kredytów`, 'gold'); killGold();
    });
    document.body.append(el); nextGold = 0;
    sfx.goldAppear(); toast('✨ Złoty checkbox! Szybko, kliknij go! ✨', 'gold');
  }
}
function killGold() { if (gold) gold.el.remove(); gold = null; }

// ---------- stages / win ----------
function checkStage() {
  let n = 0; STAGES.forEach((s, i) => { if (S.clicks >= s[0]) n = i; });
  while (S.stage < n) {
    S.stage++; const st = STAGES[S.stage]; S.credits += st[2];
    const u = [...CLICK, ...AUTO, ...GLOB, ...COOLDOWN].filter(i => i.s === S.stage).map(i => i.n);
    if (S.stage === 17) u.push('Endless Mode');
    toast(`Etap: ${st[1]} · nagroda +${fmt(st[2])} kredytów` + (u.length ? ` · odblokowano: ${u.join(', ')}` : ''), 'gold');
    banner(st[1], 'Nowy etap · ' + S.stage + ' / ' + (STAGES.length - 1));
    sfx.stage(); shake(12); flash('rgba(255,255,255,.65)'); fireworks(5 + S.stage); vibrate([60, 40, 60, 40, 150]);
  }
}
function showWin() {
  $('#winStats').innerHTML = `Czas gry: ${fmtT(S.play)}<br>Kliknięcia ręczne: ${fmt(S.manual)} · Maszyny: ${fmt(machines())}`;
  $('#win').hidden = false;
}
$('#winEndless').onclick = () => { S.endless = true; $('#win').hidden = true; save(); };
$('#winNew').onclick = () => { if (confirm('Zacząć od nowa? Cały postęp zostanie usunięty.')) reset(); };
function checkWin() { if (S.clicks >= GOAL && !S.won) { S.won = true; showWin(); save(); sfx.win(); fireworks(22); } }

// ---------- achievements ----------
const ACH = [
  ['Pierwsze odkliknięcie','Odklikaj pierwszy checkbox',() => S.manual >= 1],
  ['Setka','100 odkliknięć',() => S.clicks >= 100],
  ['Tysiąc','1 000 odkliknięć',() => S.clicks >= 1e3],
  ['Dziesięć tysięcy','10 000 odkliknięć',() => S.clicks >= 1e4],
  ['Sto tysięcy','100 000 odkliknięć',() => S.clicks >= 1e5],
  ['Pół miliona','500 000 odkliknięć',() => S.clicks >= 5e5],
  ['Ultimate Unchecker','Odklikaj 1 000 000 000 checkboxów',() => S.clicks >= GOAL],
  ['Milioner','Przekrocz milion odkliknięć',() => S.clicks >= 1e6],
  ['Miliarder','Przekrocz miliard odkliknięć',() => S.clicks >= 1e9],
  ['Kolekcja skórek','Odblokuj 10 skórek',() => Object.keys(S.skins).filter(k => S.skins[k]).length >= 10],
  ['Reklamowy sponsor','Obejrzyj 5 reklam',() => S.adViews >= 5],
  ['Turbo palec','Kup 5 ulepszeń cooldownu',() => cooldownLevels() >= 5],
  ['Palec w ruchu','100 ręcznych kliknięć',() => S.manual >= 100],
  ['Mysz w ogniu','1 000 ręcznych kliknięć',() => S.manual >= 1e3],
  ['Nadgarstek ze stali','5 000 ręcznych kliknięć',() => S.manual >= 5e3],
  ['Krytyk','Pierwsze Critical Click',() => S.crits >= 1],
  ['Szczęściarz','25 Critical Clicków',() => S.crits >= 25],
  ['Złoty checkbox','Złap Golden Checkbox',() => S.golden >= 1],
  ['Kolekcjoner złota','Złap 10 złotych checkboxów',() => S.golden >= 10],
  ['Combo ×2','Combo 25 kliknięć',() => S.maxCombo >= 25],
  ['Maksymalne combo','Combo 50 kliknięć',() => S.maxCombo >= 50],
  ['Automatyzacja','Kup pierwszą maszynę',() => machines() >= 1],
  ['Setka na sekundę','100 odkliknięć / s',() => cps() >= 100],
  ['Tysiąc na sekundę','1 000 odkliknięć / s',() => cps() >= 1e3],
  ['Dziesięć tysięcy na sekundę','10 000 odkliknięć / s',() => cps() >= 1e4],
  ['Fabryka','Posiadaj 50 maszyn',() => machines() >= 50],
  ['Imperium','Posiadaj 200 maszyn',() => machines() >= 200],
  ['Pełna siła','Kup wszystkie ulepszenia siły kliknięcia',() => CLICK.every(c => S.click[c.id])],
  ['Pełna moc','Kup wszystkie globalne ulepszenia',() => GLOB.every(g => S.glob[g.id])],
  ['Nocna zmiana','Odbierz produkcję offline',() => S.offline > 0],
  ['Bez końca','Włącz Endless Mode',() => S.endless]
];
function checkAch() {
  ACH.forEach((a, i) => {
    if (!S.ach[i] && a[2]()) {
      S.ach[i] = 1; toast('🏆 Osiągnięcie: ' + a[0], 'gold'); sfx.ach();
      burst(W / 2, 70, 30, { cols: GOLD, v1: 380, g: 500, life: 1.2 });
    }
  });
}
function buildAch() {
  $('#achList').innerHTML = ACH.map((a, i) => `<div class="ach" id="ach${i}"><b>${a[0]}</b><span class="muted">${a[1]}</span></div>`).join('');
}

// ---------- checkbox skins ----------
function applySkin(id) {
  const skin = getSkin(id); S.skin = skin.id;
  boxEl.dataset.skin = skin.id;
  boxEl.style.setProperty('--skin-fill', skin.fill);
  boxEl.style.setProperty('--skin-pattern', skin.pattern);
  boxEl.style.setProperty('--skin-border', skin.border);
  boxEl.style.setProperty('--skin-mark', skin.mark);
  boxEl.style.setProperty('--skin-glow', skin.glow);
  boxEl.style.setProperty('--skin-radius', skin.radius);
  document.body.style.setProperty('--skin-accent', skin.colors[0]);
  $('#skinLabel').textContent = 'SKÓRKA: ' + skin.n.toUpperCase();
  save(); updateSkins();
}
function buildSkins() {
  const root = $('#skinList'); root.innerHTML = '';
  SKINS.forEach(skin => {
    const d = document.createElement('div'); d.className = 'skin-card'; d.dataset.id = skin.id;
    d.innerHTML = `<div class="skin-preview"><span>✓</span></div><div class="skin-meta"><b>${skin.n}</b><small>${skin.d}</small><em class="skin-stats"></em></div><button class="btn skin-buy"></button>`;
    d.querySelector('.skin-stats').textContent = `+${Math.round((skin.stats.power-1)*100)}% siły · -${Math.round(skin.stats.cooldown*100)}% cooldown · +${Math.round(skin.stats.auto*100-100)}% auto`;
    const preview = d.querySelector('.skin-preview');
    preview.style.setProperty('--skin-fill', skin.fill); preview.style.setProperty('--skin-pattern', skin.pattern);
    preview.style.setProperty('--skin-border', skin.border); preview.style.setProperty('--skin-mark', skin.mark);
    preview.style.setProperty('--skin-glow', skin.glow); preview.style.setProperty('--skin-radius', skin.radius);
    d.querySelector('button').onclick = () => {
      if (S.skins[skin.id]) { applySkin(skin.id); sfx.buy(); toast('Wybrano skórkę: ' + skin.n); return; }
      if (S.credits < skin.c) return;
      S.credits -= skin.c; S.spent += skin.c; S.skins[skin.id] = 1;
      applySkin(skin.id); sfx.goldAppear(); burst(innerWidth*.5, innerHeight*.52, 78, {cols:skin.colors,v1:520,g:360,life:1.4});
      flash('rgba(255,255,255,.28)'); toast('Odblokowano skórkę: ' + skin.n, 'gold'); updShop(); save();
    };
    root.append(d); skin.el = d;
  });
  updateSkins();
}
function updateSkins() {
  if (!$('#skinList')) return;
  SKINS.forEach(skin => {
    if (!skin.el) return;
    const owned = !!S.skins[skin.id], selected = S.skin === skin.id, b = skin.el.querySelector('button');
    const key = owned + '|' + selected + '|' + (!owned && S.credits >= skin.c); if (skin._k === key) return; skin._k = key;
    skin.el.classList.toggle('selected', selected); skin.el.classList.toggle('locked', !owned);
    b.textContent = selected ? 'Wybrano' : owned ? 'Wybierz' : fmt(skin.c) + ' ✓';
    b.disabled = selected || (!owned && S.credits < skin.c);
  });
}

// ---------- shop ----------
function mkItems(list, sel, kind) {
  list.forEach(it => {
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = '<div><b>' + it.n + '</b> <span class="cnt"></span><div class="desc"></div></div><button class="btn"></button>';
    d.querySelector('button').onclick = () => kind === 'auto' ? buyAuto(it) : buyOnce(it, kind);
    it.el = d; $(sel).append(d);
  });
}
function setItem(it, lock, cnt, desc, btn, dis, done) {
  const key = lock + '|' + cnt + '|' + desc + '|' + btn + '|' + dis + '|' + !!done; if (it._k === key) return; it._k = key;
  const e = it.el; e.classList.toggle('locked', lock); e.classList.toggle('done', !!done); e.classList.toggle('can', !lock && !dis && !done);
  e.querySelector('.cnt').textContent = cnt; e.querySelector('.desc').textContent = desc;
  const b = e.querySelector('button'); b.textContent = btn; b.disabled = dis;
}
function buyFx(it) {
  sfx.buy(); vibrate(12);
  const r = it.el.querySelector('button').getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, 40, { v0: 80, v1: 360, g: 420, life: 1.1, cols: getSkin(S.skin).colors });
  it.el.classList.remove('flash'); void it.el.offsetWidth; it.el.classList.add('flash');
}
function buyAuto(a) {
  if (a.s > S.stage) return;
  const k = S.owned[a.id] || 0, m = S.set.buy, q = m === 'max' ? maxQ(a, k) : m;
  if (q < 1) return; const c = bulk(a, k, q);
  if (S.credits < c) return;
  S.credits -= c; S.spent += c; S.owned[a.id] = k + q; S.buys += q; updShop(); buyFx(a);
}
function buyOnce(it, store) {
  if (it.s > S.stage || S[store][it.id] || S.credits < it.c) return;
  S.credits -= it.c; S.spent += it.c; S[store][it.id] = 1; updShop(); buyFx(it);
}
function updShop() {
  const m = S.set.buy, g = gmult();
  document.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', b.dataset.m == m));
  AUTO.forEach(a => {
    const k = S.owned[a.id] || 0, lock = a.s > S.stage, q = m === 'max' ? Math.max(1, maxQ(a, k)) : m, c = bulk(a, k, q);
    setItem(a, lock, k ? '×' + k : '', lock ? 'Odblokowanie: ' + STAGES[a.s][1] : `+${fmtR(a.v * g)}/s każda · razem ${fmtR(k * a.v * g)}/s`, `Kup ${q} · ${fmt(c)}`, lock || S.credits < c);
  });
  CLICK.forEach(c => {
    const own = S.click[c.id], lock = c.s > S.stage;
    setItem(c, lock, own ? 'kupione' : '', lock ? 'Odblokowanie: ' + STAGES[c.s][1] : `+${c.v} / klik`, own ? 'Kupione' : fmt(c.c), lock || own || S.credits < c.c, own);
  });
  GLOB.forEach(c => {
    const own = S.glob[c.id], lock = c.s > S.stage;
    setItem(c, lock, own ? 'kupione' : '', lock ? 'Odblokowanie: ' + STAGES[c.s][1] : (c.x ? `×${c.v} produkcji` : `+${Math.round(c.v * 100)}% produkcji`), own ? 'Kupione' : fmt(c.c), lock || own || S.credits < c.c, own);
  });
  COOLDOWN.forEach(c => {
    const own = S.cooldown[c.id], lock = c.s > S.stage;
    setItem(c, lock, own ? 'kupione' : '', lock ? 'Odblokowanie: ' + STAGES[c.s][1] : `Stała redukcja bazowego cooldownu o ${Math.round(c.r*100)}%`, own ? 'Kupione' : fmt(c.c), lock || own || S.credits < c.c, own);
  });
  updateSkins();
}
function affordable() {
  let n = 0;
  AUTO.forEach(a => { if (a.s <= S.stage && S.credits >= price(a, S.owned[a.id] || 0)) n++; });
  CLICK.forEach(c => { if (c.s <= S.stage && !S.click[c.id] && S.credits >= c.c) n++; });
  GLOB.forEach(c => { if (c.s <= S.stage && !S.glob[c.id] && S.credits >= c.c) n++; });
  COOLDOWN.forEach(c => { if (c.s <= S.stage && !S.cooldown[c.id] && S.credits >= c.c) n++; });
  return n;
}
function updBadge() {
  const n = affordable(), b = $('#shopBadge');
  if (b.hidden !== (n === 0)) b.hidden = n === 0; setTxt(b, n);
  if (n > lastAfford && !drawer) { const h = $('#shopHandle'); h.classList.remove('wig'); void h.offsetWidth; h.classList.add('wig'); }
  lastAfford = n;
}
function setDrawer(v) {
  drawer = v; $('#shop').classList.toggle('open', v); document.body.classList.toggle('shop-open', v);
  $('#shopHandle').setAttribute('aria-expanded', v); S.set.shop = v;
  if (v) updShop(); updBadge();
}
$('#shopHandle').onclick = () => setDrawer(!drawer);
$('#shopClose').onclick = () => setDrawer(false);

// ---------- rewarded local ads (unskippable playback) ----------
const adVideo = $('#adVideo');
const adModal = $('#adModal');
const AD_REFRESH = 60000;
let adPlayRetry = 0;
function fmtClock(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
}
function normalizeAds(data) {
  if (!Array.isArray(data)) return [];
  return data.map(item => {
    const raw = typeof item === 'string' ? item : item && (item.name || item.file || item.url);
    if (!raw || typeof raw !== 'string') return null;
    if (/^(https?:|data:|blob:)/i.test(raw)) return null;
    const clean = raw.replace(/^\.?\/?ads\//i, '').split(/[?#]/)[0];
    if (!/\.(mp4|webm|ogv|ogg|mov|m4v)$/i.test(clean) || clean.includes('..') || clean.includes('/')) return null;
    return { name: clean, url: 'ads/' + encodeURIComponent(clean) };
  }).filter(Boolean);
}
function refreshAds(force) {
  if (!force && Date.now() - adScanAt < AD_REFRESH) return Promise.resolve(adFiles);
  adScanAt = Date.now();
  // Bez serwera: lista nazw jest ładowana jako zwykły skrypt z ads/ads.js.
  // Przeglądarka nie potrafi bezpiecznie listować lokalnego folderu, więc nazwy
  // plików dopisuje się ręcznie w tym jednym pliku.
  adFiles = normalizeAds(window.PTAKA_ADS || []);
  updateAdButton();
  return Promise.resolve(adFiles);
}
function updateAdButton() {
  const b = $('#adBtn'); if (!b) return;
  const left = Math.max(0, S.adNextAt - Date.now());
  b.disabled = adBusy || left > 0 || !adFiles.length;
  if (adBusy) { b.textContent = 'REKLAMA W TRAKCIE…'; $('#adStatus').textContent = 'Obejrzyj cały film. Nie można go pominąć.'; }
  else if (left > 0) { b.textContent = 'ODŚWIEŻY SIĘ ZA ' + fmtClock(left); $('#adStatus').textContent = 'Następna reklama za ' + fmtClock(left); }
  else if (!adFiles.length) { b.textContent = 'BRAK FILMÓW W ADS/'; $('#adStatus').textContent = 'Dodaj nazwę filmu do ads/ads.js. Działa lokalnie, bez serwera.'; }
  else { b.textContent = 'OBEJRZYJ · +25% KASY'; $('#adStatus').textContent = `${adFiles.length} filmów na liście · nagroda 25% gotówki po całym, nieprzewijanym wideo`; }
}
function chooseAd() {
  if (!adFiles.length) return null;
  const last = adVideo.dataset.lastAd || '';
  let pool = adFiles.filter(a => a.name !== last);
  if (!pool.length) pool = adFiles;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  adVideo.dataset.lastAd = pick.name;
  return pick;
}
function tryPlayAd() {
  if (!adBusy || adRewarded || !adVideo.currentSrc || !adVideo.paused) return;
  const p = adVideo.play();
  if (p && p.catch) p.catch(() => { $('#adWatchTxt').textContent = 'Kliknij w obszar filmu, aby wznowić odtwarzanie.'; });
}
function openAd() {
  if (adBusy || Date.now() < S.adNextAt) return;
  const ad = chooseAd();
  if (!ad) { refreshAds(true).then(() => toast(adFiles.length ? 'Lista filmów odświeżona. Kliknij ponownie.' : 'Nie znaleziono wideo w folderze ads/.')); return; }

  // Czyścimy poprzednie źródło zanim ustawimy blokadę nowego seansu.
  adVideo.pause(); adVideo.removeAttribute('src'); adVideo.load();
  adBusy = true; adRewarded = false; adMaxWatched = 0;
  adVideo.controls = false;
  adVideo.disablePictureInPicture = true;
  adVideo.disableRemotePlayback = true;
  adVideo.playbackRate = 1;
  adVideo.defaultPlaybackRate = 1;
  adVideo.src = ad.url;
  adVideo.currentTime = 0;
  adVideo.load();
  $('#adProgress').style.width = '0%'; $('#adWatchTxt').textContent = 'Oglądaj do samego końca…'; $('#adTimeTxt').textContent = '00:00';
  adModal.hidden = false; updateAdButton();
  const p = adVideo.play();
  if (p && p.catch) p.catch(() => { $('#adWatchTxt').textContent = 'Kliknij w obszar filmu, aby rozpocząć odtwarzanie.'; });
}
function closeAd(force = false) {
  // W trakcie reklamy nie istnieje zwykła ścieżka zamknięcia. Zamykamy dopiero
  // po nagrodzie albo po błędzie odtwarzania, aby nie blokować gracza na zawsze.
  if (adBusy && !adRewarded && !force) return;
  adVideo.pause(); adVideo.removeAttribute('src'); adVideo.load(); adModal.hidden = true;
  if (!adRewarded) { adBusy = false; updateAdButton(); }
}
function finishAd() {
  if (adRewarded || !adBusy || !Number.isFinite(adVideo.duration)) return;
  if (adMaxWatched < adVideo.duration - 1.1) { $('#adWatchTxt').textContent = 'Obejrzyj brakujący fragment reklamy.'; tryPlayAd(); return; }
  adRewarded = true; adBusy = false;
  const reward = Math.floor(Math.max(0, S.credits) * .25);
  S.credits += reward; S.adEarned += reward; S.adViews++;
  S.adNextAt = Date.now() + AD_REFRESH;
  $('#adWatchTxt').textContent = 'REKLAMA UKOŃCZONA! +' + fmt(reward) + ' kredytów';
  $('#adProgress').style.width = '100%';
  toast('🎬 Reklama obejrzana · +' + fmt(reward) + ' kredytów', 'gold');
  burst(innerWidth / 2, innerHeight / 2, 90, {cols:GOLD,v1:500,g:360,life:1.5});
  sfx.gold(); save(); render(); updateAdButton();
  setTimeout(() => { if (adModal.hidden === false) closeAd(); }, 1800);
}
$('#adBtn').addEventListener('click', openAd);

// Brak natywnych kontrolek oznacza brak paska przewijania, przycisku skip,
// regulacji prędkości, PiP i pobierania z menu odtwarzacza.
adVideo.controls = false;
adVideo.addEventListener('click', tryPlayAd);
adVideo.addEventListener('contextmenu', e => { if (adBusy) e.preventDefault(); });
adModal.addEventListener('contextmenu', e => { if (adBusy) e.preventDefault(); });

// Blokuj typowe skróty klawiaturowe do przewijania, pauzy i zamykania modala.
document.addEventListener('keydown', e => {
  if (!adBusy) return;
  const blocked = ['Escape',' ','Spacebar','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown','MediaPlayPause','MediaStop','MediaTrackNext','MediaTrackPrevious'];
  if (blocked.includes(e.key)) {
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
  }
}, true);

adVideo.addEventListener('loadedmetadata', () => {
  if (adBusy) { adMaxWatched = 0; $('#adTimeTxt').textContent = fmtClock(adVideo.duration * 1000); }
});
adVideo.addEventListener('timeupdate', () => {
  if (!adBusy || !Number.isFinite(adVideo.duration) || adVideo.duration <= 0) return;
  adMaxWatched = Math.max(adMaxWatched, adVideo.currentTime);
  $('#adProgress').style.width = Math.min(100, adMaxWatched / adVideo.duration * 100) + '%';
  $('#adTimeTxt').textContent = fmtClock((adVideo.duration - adVideo.currentTime) * 1000);
  $('#adWatchTxt').textContent = 'Obejrzano ' + Math.floor(adMaxWatched / adVideo.duration * 100) + '% · nie przewijaj';
});
adVideo.addEventListener('seeking', () => {
  if (!adBusy) return;
  // Każda próba przeskoczenia do przodu lub cofnięcia playheada wraca
  // do ostatniego miejsca faktycznie osiągniętego przez normalne odtwarzanie.
  if (Math.abs(adVideo.currentTime - adMaxWatched) > .25) {
    try { adVideo.currentTime = adMaxWatched; } catch (_) {}
  }
});
adVideo.addEventListener('ratechange', () => {
  if (adBusy && adVideo.playbackRate !== 1) adVideo.playbackRate = 1;
});
adVideo.addEventListener('pause', () => {
  if (adBusy && !adRewarded && !adVideo.ended && adVideo.currentSrc) {
    clearTimeout(adPlayRetry);
    adPlayRetry = setTimeout(tryPlayAd, 120);
  }
});
adVideo.addEventListener('ended', () => { if (Number.isFinite(adVideo.duration)) adMaxWatched = adVideo.duration; finishAd(); });
adVideo.addEventListener('error', () => {
  if (adBusy) {
    toast('Nie udało się odtworzyć filmu. Sprawdź format MP4/WebM i ścieżkę.');
    adBusy = false;
    closeAd(true);
  }
});

// ---------- stats ----------
function updStats() {
  const rows = [['Odkliknięcia', fmt(S.clicks)],['Kredyty', fmt(S.credits)],['Wydane kredyty', fmt(S.spent)],['Produkcja / s', fmtR(cps())],
    ['Siła kliknięcia', '+' + power()],['Mnożnik globalny', '×' + gmult().toFixed(2)],['Ręczne kliknięcia', fmt(S.manual)],['Critical Clicks', fmt(S.crits)],
    ['Złote checkboxy', fmt(S.golden)],['Najlepsze combo', S.maxCombo],['Maszyny', fmt(machines())],['Odkliknięcia offline', fmt(S.offline)],
    ['Osiągnięcia', Object.keys(S.ach).length + ' / ' + ACH.length],['Odblokowane skórki', Object.keys(S.skins).filter(k => S.skins[k]).length + ' / ' + SKINS.length],['Aktywna skórka', getSkin(S.skin).n],['Modyfikatory skina', `siła ×${getSkin(S.skin).stats.power.toFixed(2)} · auto ×${getSkin(S.skin).stats.auto.toFixed(2)}`],['Cooldown', Math.round(clickCooldownMs()) + ' ms'],['Ulepszenia cooldownu', cooldownLevels() + ' / ' + COOLDOWN.length],['Obejrzane reklamy', fmt(S.adViews)],['Zarobek z reklam', fmt(S.adEarned)],['Czas gry', fmtT(S.play)]];
  $('#statsTbl').innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  $('#stageList').innerHTML = STAGES.map((s, i) => `<div class="stg${S.stage >= i ? ' got' : ''}">${fmt(s[0])} — ${s[1]}</div>`).join('');
  ACH.forEach((a, i) => { const e = $('#ach' + i); if (e) e.classList.toggle('got', !!S.ach[i]); });
  $('#achCnt').textContent = `(${Object.keys(S.ach).length}/${ACH.length})`;
}

// ---------- render / loop ----------
let titleAt = 0;
function render() {
  setTxt(E.clicks, fmt(S.clicks)); setTxt(E.credits, fmt(S.credits)); setTxt(E.cps, fmtR(cps()));
  setTxt(E.shopCred, fmt(S.credits) + ' ✓');
  setTxt(E.skinLabel, 'SKÓRKA: ' + getSkin(S.skin).n.toUpperCase());
  const nowP = performance.now();
  if (nowP - titleAt > 1000) { titleAt = nowP; document.title = fmt(S.clicks) + ' · Ptaka Odklikać'; }
  const st = STAGES[S.stage], nx = STAGES[S.stage + 1];
  setTxt(E.stageName, st[1]);
  setTxt(E.stageNext, nx ? `Następny etap: ${nx[1]} (${fmt(nx[0])})` : (S.endless ? 'Endless Mode' : 'Cel osiągnięty!'));
  const bw = Math.min(100, S.clicks / GOAL * 100).toFixed(3) + '%';
  if (E.bar._w !== bw) { E.bar._w = bw; E.bar.style.width = bw; }
  setTxt(E.barTxt, S.clicks >= GOAL ? `${fmt(S.clicks)} odkliknięć · +${fmt(S.clicks - GOAL)} ponad cel` : `${fmt(S.clicks)} / ${fmt(GOAL)} (${(S.clicks / GOAL * 100).toFixed(2)}%)`);
  const cm = comboMultiplier();
  const cbw = Math.min(combo, 50) * 2 + '%';
  if (E.comboBar._w !== cbw) { E.comboBar._w = cbw; E.comboBar.style.width = cbw; }
  const tier = combo >= 150 ? 'LEGENDARY' : combo >= 100 ? 'GODLIKE' : combo >= 75 ? 'UNSTOPPABLE' : combo >= 50 ? 'FEVER MODE' : combo >= 35 ? 'AWESOME' : combo >= 20 ? 'GREAT' : combo >= 10 ? 'NICE' : combo >= 5 ? 'SERIA ROŚNIE' : combo > 0 ? 'DOBRY START' : 'Czekam na pierwsze kliknięcie';
  setTxt(E.comboTier, tier);
  setTxt(E.comboNumber, combo);
  setTxt(E.comboTxt, combo ? `Mnożnik ×${cm.toFixed(2)} · Krytyk 5%` : 'Klikaj w rytmie, aby budować serię');
  setTxt(E.comboBonus, '+' + Math.round((cm - 1) * 100) + '%');
  setTxt(E.cooldownTxt, Math.round(clickCooldownMs()) + ' ms');
  E.comboHud.classList.toggle('active', combo > 0);
  E.comboHud.classList.toggle('fever', combo >= 50);
  const f = combo >= 50; if (f !== fev) { fev = f; document.body.classList.toggle('fever', f); }
  // Zmienne CSS na dużych poddrzewach (#arena, body) unieważniają style całej strony - ustawiamy je tylko przy realnej zmianie.
  setCss(E.arena, '--glow', String(Math.round(Math.min(combo, 50) / 5) / 10));
  setCss(document.body, '--bgh', String(STAGE_HUE[S.stage] || 145));
  if (++slow % 3 === 0) { if (drawer) updShop(); updBadge(); if (tab === 'stats' || tab === 'ach') updStats(); }
}
function autoFx() {
  const rate = cps(); if (!S.set.anim || rate <= 0 || tab !== 'game' || document.hidden) return;
  if (++autoT % 2) return;
  const c = ctr(), n = Math.min(1 + Math.floor(Math.log10(rate + 1)), 6);
  for (let i = 0; i < n && P.length < MAXP; i++) {
    const a = Math.random() * Math.PI * 2, d = rnd(170, 300);
    P.push({ x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d, tx: c.x, ty: c.y, vx: 0, vy: 0, g: 0, l: 0, m: .9, s: rnd(9, 15), r: 0, vr: rnd(-3, 3), c: '#3fbf72', k: 'chk', a: .75, dr: 1 });
  }
}
function tick() {
  const now = Date.now(); const dt = Math.min(Math.max((now - lastTick) / 1000, 0), CAP); lastTick = now;
  if (dt > 0) { give(cps() * dt); S.play += Math.min(dt, 1); }
  if (combo && performance.now() - lastT > 1900) { combo = 0; }
  if (++secT % 10 === 0 && cps() > 0) bump($('#sCps'), 'pulse');
  checkStage(); checkWin(); goldTick(now); checkAch(); autoFx(); render();
  if (now - adUiAt > 500) { adUiAt = now; updateAdButton(); }
  if (now - adScanAt > AD_REFRESH) refreshAds(true);
}

// ---------- tabs / settings ----------
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => {
  tab = b.dataset.tab;
  document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.tab').forEach(s => s.classList.toggle('active', s.id === 'tab-' + tab));
  updStats();
});
[[1,'Buy 1'],[10,'Buy 10'],[100,'Buy 100'],['max','Buy Max']].forEach(([m, l]) => {
  const b = document.createElement('button'); b.textContent = l; b.dataset.m = m;
  b.onclick = () => { S.set.buy = m; updShop(); }; $('#modes').append(b);
});
function applySet() {
  document.documentElement.dataset.theme = S.set.dark ? 'dark' : 'light';
  document.body.classList.toggle('noanim', !S.set.anim);
  $('#setDark').textContent = 'Ciemny motyw: ' + (S.set.dark ? 'włączony' : 'wyłączony');
  $('#setAnim').textContent = 'Animacje i efekty: ' + (S.set.anim ? 'włączone' : 'wyłączone');
  $('#setSnd').textContent = 'Dźwięk: ' + (S.set.snd ? 'włączony' : 'wyłączony');
  $('#muteBtn').textContent = S.set.snd ? '🔊' : '🔇';
}
function toggleSnd() { S.set.snd = !S.set.snd; applySet(); save(); if (S.set.snd) sfx.ach(); }
$('#setDark').onclick = () => { S.set.dark = !S.set.dark; applySet(); save(); };
$('#setAnim').onclick = () => { S.set.anim = !S.set.anim; if (!S.set.anim) P.length = 0; applySet(); save(); };
$('#setSnd').onclick = toggleSnd;
$('#muteBtn').onclick = toggleSnd;
$('#setExport').onclick = () => { save(); prompt('Skopiuj swój zapis:', btoa(unescape(encodeURIComponent(JSON.stringify(S))))); };
$('#setImport').onclick = () => {
  const t = prompt('Wklej zapis:'); if (!t) return;
  try { const r = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (typeof r.clicks !== 'number') throw 0; localStorage.setItem(KEY, JSON.stringify(r)); location.reload(); }
  catch (e) { toast('Nieprawidłowy zapis'); }
};
function reset() { try { localStorage.removeItem(KEY); } catch (e) {} S = fresh(); combo = 0; adBusy = false; adRewarded = false; adModal.hidden = true; adVideo.pause(); adVideo.removeAttribute('src'); adVideo.load(); fev = false; document.body.classList.remove('fever'); killGold(); spawnBox(); applySet(); applySkin('classic'); setDrawer(false); $('#win').hidden = true; updShop(); updStats(); toast('Zaczynasz od nowa. Ptaka Odklikać!'); }
$('#setReset').onclick = () => { if (confirm('Na pewno zresetować cały postęp?')) reset(); };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input,textarea'))) return;
  if (e.key === 'Escape') setDrawer(false);
  else if (e.key === 's' || e.key === 'S') setDrawer(!drawer);
  else if (e.key === 'm' || e.key === 'M') toggleSnd();
  else if (e.key === 'f' || e.key === 'F') toggleFps();
});
// iOS Safari: blokada zoomu gestem szczypania (double-tap blokuje CSS: touch-action)
['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));

// ---------- start ----------
function start() {
  rs(); requestAnimationFrame(frame);
  buildAch(); mkItems(CLICK, '#lClick', 'click'); mkItems(AUTO, '#lAuto', 'auto'); mkItems(GLOB, '#lGlob', 'glob'); mkItems(COOLDOWN, '#lCooldown', 'cooldown'); buildSkins();
  applySet(); spawnBox(); applySkin(S.skin); boxEl.classList.add('pop');
  const away = Math.min((Date.now() - S.last) / 1000, CAP), rate = cps();
  if (away > 60 && rate > 0) {
    const e = rate * away; give(e); S.offline += e;
    toast(`Maszyny pracowały ${fmtT(away)} i odkliknęły ${fmt(e)} checkboxów`);
  }
  lastTick = Date.now(); checkStage(); checkWin(); checkAch();
  if (S.won && !S.endless) showWin();
  updShop(); updStats(); render();
  setDrawer(!!S.set.shop && innerWidth >= 900);
  setInterval(tick, 100); setInterval(save, 5000);
  refreshAds(true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  addEventListener('pagehide', save);
}
start();
})();

/* Atelier · logique de l'application */
(function () {
'use strict';

/* =========================================================
   Outils
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const dayStr = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fr = (n, dec = 1) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** dec) / 10 ** dec; return String(r).replace('.', ','); };
const num = v => { if (v === '' || v == null) return NaN; return parseFloat(String(v).replace(',', '.')); };
const mmss = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${pad2(s % 60)}`; };
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const ICON = {
  back: '<svg class="icon" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  check: '<svg class="icon" viewBox="0 0 24 24" style="stroke-width:3"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  play: '<svg class="icon" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M8 5.5v13l11-6.5z"/></svg>',
  pause: '<svg class="icon" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
  swap: '<svg class="icon" viewBox="0 0 24 24"><path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/></svg>',
  info: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  up: '<svg class="icon" viewBox="0 0 24 24" style="width:18px;height:18px"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  eq: '<svg class="icon" viewBox="0 0 24 24" style="width:18px;height:18px"><path d="M5 9h14M5 15h14"/></svg>',
  star: '<svg class="icon" viewBox="0 0 24 24" style="width:18px;height:18px"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg>',
  plus: '<svg class="icon" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  run: '<svg class="icon" viewBox="0 0 24 24"><circle cx="14" cy="4.5" r="2"/><path d="M8 21l3-6 3 3v3M6 11l3-3 4 1 2 4 3 1M11 15l-1-5"/></svg>',
  target: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" style="fill:currentColor"/></svg>',
  bolt: '<svg class="icon" viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  edit: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/></svg>',
  x: '<svg class="icon" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

/* =========================================================
   Données et sauvegarde
   ========================================================= */
const KEY = 'atelier2';
const DEF = () => ({
  v: 2, hist: [], runs: [], body: [], tabs: [], supp: {}, plan: {}, variant: { 1: {}, 2: {} }, club: 1, cur: null, lastExport: 0,
  prefs: { voice: true, sound: true, goal: 4, clubs: ['Club 1', 'Club 2'],
    tab: { work: 20, rest: 10, rounds: 8, blocks: 4, brest: 60, prep: 10, mode: 'bloc', moves: ['jj', 'sqa', 'po', 'mc'] } },
});
let S;
function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S) { S = DEF(); migrate(); }
  const d = DEF();
  for (const k in d) if (S[k] === undefined) S[k] = d[k];
  for (const k in d.prefs) if (S.prefs[k] === undefined) S.prefs[k] = d.prefs[k];
  for (const k in d.prefs.tab) if (S.prefs.tab[k] === undefined) S.prefs.tab[k] = d.prefs.tab[k];
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Stockage plein : exporte tes données'); } }
// Reprise des données de l'ancienne version (même adresse, donc même stockage)
function migrate() {
  try {
    const body = JSON.parse(localStorage.getItem('at_body') || '[]');
    body.forEach(b => b && b.d && b.w && S.body.push({ d: b.d, w: +b.w }));
    const log = JSON.parse(localStorage.getItem('at_log') || '{}');
    Object.keys(log).sort().forEach(k => {
      const [d, id] = k.split('|'); const ex = {};
      for (const e in log[k]) {
        const sets = (log[k][e] || []).filter(x => x && x.length).map(x => ({ kg: +x[0] || 0, r: +x[1] || 0, ok: true }));
        if (sets.length) ex[e] = { base: e, n: EX[e] ? EX[e].n : e, sets };
      }
      if (Object.keys(ex).length) S.hist.push({ id: uid(), t: 'old', d, start: parseDay(d).getTime(), end: parseDay(d).getTime(), ex });
    });
    const kg = JSON.parse(localStorage.getItem('at_kg') || '{}');
    S.kg0 = kg;
  } catch (e) { }
}

/* =========================================================
   Son, voix, écran allumé
   ========================================================= */
let AC = null;
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
document.addEventListener('pointerdown', audio, { once: false, passive: true });
function beep(f = 880, d = .12, v = .25) {
  if (!S.prefs.sound) return; const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(v, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + d);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + d + .02);
}
function say(t) {
  if (!S.prefs.voice || !('speechSynthesis' in window)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 1.05; const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.startsWith('fr')); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) { }
}
let WL = null, wantWake = false;
async function wake(on) {
  wantWake = on;
  try { if (on && 'wakeLock' in navigator && !WL) { WL = await navigator.wakeLock.request('screen'); WL.addEventListener('release', () => WL = null); } if (!on && WL) { await WL.release(); WL = null; } } catch (e) { }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && wantWake) wake(true); if (document.visibilityState === 'visible') { tickRest(); } });

/* =========================================================
   Interface commune : toast, feuille, confettis, navigation
   ========================================================= */
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }
function sheet(html, after) {
  $('#sheetBody').innerHTML = html; $('#sheet').scrollTop = 0;
  $('#scrim').classList.add('on'); $('#sheet').classList.add('on');
  mountFigs($('#sheetBody')); if (after) after($('#sheetBody'));
}
function closeSheet() { $('#scrim').classList.remove('on'); $('#sheet').classList.remove('on'); }
$('#scrim').onclick = closeSheet;
// glisser vers le bas pour fermer
(() => { let y0 = null; const sh = $('#sheet'); sh.addEventListener('touchstart', e => { y0 = sh.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true }); sh.addEventListener('touchmove', e => { if (y0 != null && e.touches[0].clientY - y0 > 90) { y0 = null; closeSheet(); } }, { passive: true }); })();

function confetti(n = 140) {
  const c = $('#confetti'), x = c.getContext('2d'); const W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio;
  c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px';
  const cols = ['#2E5BFF', '#FF1F8E', '#C6FF00', '#FFE600', '#8A2BFF', '#FF6A1A', '#00C2FF', '#00E57E'];
  const P = Array.from({ length: n }, () => ({ x: W * (.2 + Math.random() * .6), y: H * .35, vx: (Math.random() - .5) * 26, vy: -Math.random() * 30 - 10, s: (6 + Math.random() * 8) * devicePixelRatio, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[Math.random() * cols.length | 0] }));
  let f = 0;
  (function step() {
    x.clearRect(0, 0, W, H); f++;
    for (const p of P) { p.vy += .9; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }
    if (f < 160) requestAnimationFrame(step); else x.clearRect(0, 0, W, H);
  })();
}

let VIEW = 'home';
function go(v) {
  VIEW = v;
  $$('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + v));
  $$('nav button').forEach(b => b.classList.toggle('on', b.dataset.go === v));
  document.body.classList.toggle('insession', v === 'session' || v === 'summary');
  ({ home: renderHome, seances: renderSeances, session: renderSession, tabata: renderTabata, run: renderRun, stats: renderStats }[v] || (() => { }))();
  window.scrollTo(0, 0);
}
$$('nav button').forEach(b => b.onclick = () => go(b.dataset.go));

function mountFigs(root) {
  $$('[data-fig]', root).forEach((el, i) => {
    const ex = EX[el.dataset.fig]; if (!ex) return;
    el._fig = Figure.mount(el, ex, el.dataset.col || '#2E5BFF', { still: el.dataset.still || false, offset: -i * 380, detail: !!el.dataset.detail, pad: el.dataset.detail ? 26 : undefined });
  });
}

/* =========================================================
   Programme, variantes, historique
   ========================================================= */
const prog = id => PROGRAM.find(p => p.id === id);
function planItem(pid, it) { const o = (S.plan[pid] || {})[it.ex] || {}; return Object.assign({}, it, o); }
function variantKey(base) { return (S.variant[S.club] || {})[base] || base; }
function vinfo(base, vk = variantKey(base)) {
  if (vk.includes('~')) { const n = vk.split('~')[1]; return { key: vk, name: n, fig: base, ex: EX[base], named: true }; }
  return { key: vk, name: EX[vk] ? EX[vk].n : vk, fig: EX[vk] ? vk : base, ex: EX[vk] || EX[base], named: false };
}
function lastFor(key, beforeId) {
  for (let i = S.hist.length - 1; i >= 0; i--) {
    const h = S.hist[i]; if (h.id === beforeId) continue;
    const e = h.ex[key]; if (e && e.sets.some(s => s.ok)) return { h, sets: e.sets.filter(s => s.ok && !s.w) };
  }
  return null;
}
const e1rm = (kg, r) => kg > 0 && r > 0 ? kg * (1 + r / 30) : 0;
function bestFor(key, excludeId) {
  let b = 0;
  for (const h of S.hist) { if (h.id === excludeId) continue; const e = h.ex[key]; if (!e) continue; for (const s of e.sets) if (s.ok && !s.w) b = Math.max(b, e1rm(+s.kg, +s.r)); }
  return b;
}
function range(reps) { const m = String(reps).match(/(\d+)\s*-\s*(\d+)/); if (m) return [+m[1], +m[2]]; const n = parseInt(reps); return isNaN(n) ? [null, null] : [n, n]; }
const roundTo = (x, step) => Math.round(x / step) * step;

// Double progression : ta règle. Haut de la fourchette sur toutes les séries, puis on monte.
function suggest(pid, it, key) {
  const ex = vinfo(it.ex, key).ex || {}; const [lo, hi] = range(it.reps);
  const last = lastFor(key);
  if (!last || !last.sets.length) {
    const kg0 = S.kg0 && S.kg0[key] ? +S.kg0[key] : null;
    return { kind: 'new', kg: kg0, r: lo, msg: kg0 ? `Repars autour de <b>${fr(kg0)} kg</b> (ancienne appli) et ajuste.` : 'Première fois : trouve une charge qui te laisse <b>1 à 2 répétitions en réserve</b>.' };
  }
  const top = Math.max(...last.sets.map(s => +s.kg || 0));
  const atTop = last.sets.filter(s => (+s.kg || 0) === top);
  const inc = ex.inc ?? 2.5;
  const allHi = hi != null && atTop.length >= it.sets && atTop.every(s => +s.r >= hi);
  const lastStr = last.sets.map(s => (ex.bw && !+s.kg ? '' : fr(+s.kg) + ' × ') + s.r).join(', ');
  if (allHi && inc !== 0) {
    const kg = Math.max(0, top + inc);
    return { kind: 'up', kg, r: lo, last: lastStr, msg: ex.as ? `Objectif : <b>${fr(kg)} kg d'assistance</b>, ${inc < 0 ? 'moins' : 'plus'} d'aide qu'avant.` : `Haut de fourchette atteint : passe à <b>${fr(kg)} kg</b> et repars à ${lo} répétitions.` };
  }
  const bestR = Math.max(...atTop.map(s => +s.r || 0));
  return { kind: 'same', kg: top, r: Math.min(hi || bestR + 1, bestR + 1), last: lastStr, msg: `Reste à <b>${fr(top)} kg</b> et vise une répétition de plus que la dernière fois.` };
}
function plates(total, bar = 20) {
  let side = (total - bar) / 2; if (side <= 0) return '';
  const out = []; for (const p of [20, 15, 10, 5, 2.5, 1.25]) while (side >= p - 1e-9) { out.push(p); side -= p; }
  return out.length ? out.map(p => fr(p, 2)).join(' + ') : '';
}

/* =========================================================
   Semaine et activités
   ========================================================= */
function weekStart(d = new Date()) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return x; }
function activities() {
  const a = [];
  S.hist.forEach(h => a.push({ d: h.d, t: h.t }));
  S.runs.forEach(r => a.push({ d: r.d, t: 'run' }));
  S.tabs.forEach(t => a.push({ d: t.d, t: 'tab' }));
  return a;
}
const TCOL = { A: '#2E5BFF', B: '#FF1F8E', C: '#8A2BFF', M: '#C6FF00', run: '#00E57E', tab: '#FF6A1A', old: '#9EA0B8' };
const TLAB = { A: 'Séance A', B: 'Séance B', C: 'Séance C', M: 'Maison', run: 'Course', tab: 'Tabata', old: 'Ancienne appli' };
function nextGym() {
  // rotation A, B, C : la séance qui suit la dernière faite à la salle
  const ROT = ['A', 'B', 'C'];
  for (let i = S.hist.length - 1; i >= 0; i--) { const k = ROT.indexOf(S.hist[i].t); if (k >= 0) return ROT[(k + 1) % 3]; }
  return 'A';
}

/* =========================================================
   Compléments : créatine, whey, oméga-3
   ========================================================= */
const SUPP = [
  { id: 'crea', n: 'Créatine', w: 'Chaque matin', c: '#C6FF00',
    ic: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 10h11v3a5.5 5.5 0 0 1-11 0zM15 11h3a2 2 0 0 1 0 4h-3M7 5v2M11 4v3"/></svg>' },
  { id: 'whey', n: 'Whey', w: 'Si besoin', c: '#00C2FF',
    ic: '<svg class="icon" viewBox="0 0 24 24"><path d="M8 3h8l-1 4H9zM9 7l-1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1L15 7M8.5 13h7"/></svg>' },
  { id: 'omega', n: 'Oméga-3', w: 'Au dîner', c: '#FF1F8E',
    ic: '<svg class="icon" viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>' },
];
const suppDay = (d = dayStr()) => (S.supp[d] = S.supp[d] || {});
function suppCard() {
  const today = S.supp[dayStr()] || {};
  const ws = weekStart();
  const week = [...Array(7)].map((_, i) => { const d = new Date(ws); d.setDate(ws.getDate() + i); return { ds: dayStr(d), fut: d > new Date() }; });
  const creaN = week.filter(w => (S.supp[w.ds] || {}).crea).length;
  return `<h2>Compléments du jour</h2>
  <div class="supp">${SUPP.map(x => `<button class="pill ${today[x.id] ? 'on' : ''}" data-supp="${x.id}" style="--c:${x.c}" aria-pressed="${!!today[x.id]}"><span class="ic">${x.ic}</span><b>${x.n}</b><small>${x.w}</small><span class="tick">${today[x.id] ? ICON.check.replace('class="icon"', 'class="icon" style="width:14px;height:14px"') : ''}</span></button>`).join('')}</div>
  <div class="row small" style="margin-top:10px;font-weight:700;color:var(--ink2)"><span>Créatine cette semaine</span><span class="dots" style="--c:#C6FF00;margin-left:auto">${week.map(w => `<i class="${(S.supp[w.ds] || {}).crea ? 'on' : ''}" style="${w.fut ? 'opacity:.4' : ''}"></i>`).join('')}</span><span class="num">${creaN}/7</span></div>`;
}
function bindSupp(root) {
  $$('[data-supp]', root).forEach(b => b.onclick = () => {
    audio(); const d = suppDay(), id = b.dataset.supp; d[id] = !d[id]; save();
    if (d[id]) { beep(880, .08, .2); setTimeout(() => beep(1175, .12, .2), 90); }
    const all = SUPP.every(x => d[x.id]);
    if (d[id] && all) { confetti(70); toast('Tout est pris pour aujourd\'hui'); }
    renderHome();
  });
}

/* =========================================================
   Accueil
   ========================================================= */
function renderHome() {
  const now = new Date(), h = now.getHours();
  const hello = h < 5 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Salut' : 'Bonsoir';
  const ws = weekStart(), acts = activities();
  const days = []; let count = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(ws); d.setDate(ws.getDate() + i); const ds = dayStr(d);
    const a = acts.filter(x => x.d === ds); count += a.length;
    days.push({ l: 'LMMJVSD'[i], ds, a, today: ds === dayStr() });
  }
  const goal = S.prefs.goal, pct = Math.min(1, count / goal);
  const nid = nextGym(), np = prog(nid), others = ['A', 'B', 'C'].filter(x => x !== nid).map(prog);
  const sets = np.blocks.flat().reduce((s, it) => s + planItem(np.id, it).sets, 0);
  const gymWeek = acts.filter(x => ['A', 'B', 'C'].includes(x.t) && x.d >= dayStr(ws)).length;
  const first = np.blocks[0][0].ex;
  const cur = S.cur ? prog(S.cur.pid) : null;
  const last = [...S.hist].reverse().find(x => x.t !== 'old');
  const msg = count >= goal ? 'Objectif de la semaine atteint. Le reste, c\'est du bonus.' : count === 0 ? 'Une nouvelle semaine commence. On s\'y met ?' : `Encore ${goal - count} pour boucler ta semaine.`;
  $('#v-home').innerHTML = `
  <div class="top">
    <div class="sp"><div class="hello">${hello} Pierre</div><div class="muted small" style="font-weight:600">${JOURS[now.getDay()]} ${now.getDate()} ${MOIS[now.getMonth()]}</div></div>
    <div class="clock num" id="clock" aria-label="Heure">${hhmm()}</div>
    <button class="iconbtn" id="gear" aria-label="Réglages">${ICON.gear}</button>
  </div>
  <h1>Prêt pour<br>ta séance ?</h1>
  <div class="card week" style="margin-top:14px">
    <div class="ring"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="34" stroke="#E8E8F2" stroke-width="10" fill="none"/><circle cx="42" cy="42" r="34" stroke="url(#rg)" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="213.6" stroke-dashoffset="${213.6 * (1 - pct)}"/><defs><linearGradient id="rg"><stop offset="0" stop-color="#C6FF00"/><stop offset="1" stop-color="#00C2FF"/></linearGradient></defs></svg><b class="num"><span>${count}<small>/${goal}</small></span></b></div>
    <div class="sp">
      <div class="days">${days.map(d => `<div class="day ${d.today ? 'today' : ''}"><i style="${d.a.length ? `background:${TCOL[d.a[0].t]}` : ''}">${d.a.length > 1 ? d.a.length : d.a.length ? '✓' : ''}</i>${d.l}</div>`).join('')}</div>
      <div class="small muted" style="margin-top:10px;font-weight:600">${msg}</div>
      <div class="small" style="margin-top:4px;font-weight:800">Salle : ${gymWeek}/3${gymWeek >= 3 ? ' · bonus maison possible' : ''}</div>
    </div>
  </div>
  ${cur ? `<button class="resume" id="resume" style="width:100%;margin-top:14px"><span class="pulse"></span><span class="sp" style="text-align:left"><b>${cur.name} en cours</b><br><span class="small" style="opacity:.8">Démarrée il y a ${Math.round((Date.now() - S.cur.start) / 60000)} min</span></span>${ICON.play}</button>` : ''}
  ${suppCard()}
  <h2>Prochaine séance</h2>
  <div class="hero" style="background:${np.grad};color:${np.ink};--glow:${np.glow}">
    <div class="blob" style="width:220px;height:220px;right:-70px;top:-90px"></div>
    <span class="tag">${np.tag}</span>
    <h3>${np.name}</h3>
    <p>${np.sub}</p>
    <div class="meta"><span>⏱ ${np.dur} min</span><span>${np.blocks.flat().length} exercices</span><span>${sets} séries</span></div>
    <div class="figwrap" data-fig="${first}" data-col="#FFFFFF"></div>
    <div class="go"><button class="btn" data-start="${np.id}">${S.cur && S.cur.pid === np.id ? 'Reprendre' : 'C\'est parti'} ${ICON.play}</button></div>
  </div>
  <h2>Autres options</h2>
  <div class="tiles">
    ${others.map(o => `<button class="tile white" data-start="${o.id}" style="background:${o.grad}"><h4>${o.name}</h4><p>${o.sub}</p><div class="tfig" data-fig="${o.hero}" data-col="#FFFFFF"></div></button>`).join('')}
    <button class="tile yellow" data-start="M"><h4>Maison</h4><p>Bonus full body</p><div class="tfig" data-fig="gob" data-col="#FF6A1A"></div></button>
    <button class="tile green" data-go2="run"><h4>Course</h4><p>Prépare ton semi</p><div class="tfig" data-fig="fa" data-col="#FF1F8E"></div></button>
  </div>
  ${last ? `<h2>Dernière séance</h2><div class="card row"><div style="width:12px;height:44px;border-radius:6px;background:${TCOL[last.t]}"></div><div class="sp"><b>${TLAB[last.t]}</b><div class="small muted" style="font-weight:600">${relDay(last.d)} · ${Math.max(1, Math.round((last.end - last.start) / 60000))} min · ${countSets(last)} série${countSets(last) > 1 ? 's' : ''}</div></div></div>` : ''}
  `;
  mountFigs($('#v-home'));
  $('#gear').onclick = openSettings;
  bindSupp($('#v-home'));
  $$('[data-start]').forEach(b => b.onclick = () => startSession(b.dataset.start));
  $$('[data-go2]').forEach(b => b.onclick = () => go(b.dataset.go2));
  if ($('#resume')) $('#resume').onclick = () => go('session');
}
const hhmm = (d = new Date()) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
// l'heure de l'accueil se met à jour toute seule
setInterval(() => { const c = $('#clock'); if (c) c.textContent = hhmm(); }, 5000);
const countSets = h => Object.values(h.ex).reduce((s, e) => s + e.sets.filter(x => x.ok && !x.w).length, 0);
function relDay(ds) {
  const d = parseDay(ds), t = parseDay(dayStr()); const n = Math.round((t - d) / 864e5);
  return n === 0 ? 'Aujourd\'hui' : n === 1 ? 'Hier' : n < 7 ? `${JOURS[d.getDay()][0].toUpperCase() + JOURS[d.getDay()].slice(1)}` : `${d.getDate()} ${MOIS[d.getMonth()]}`;
}

/* =========================================================
   Séance en cours
   ========================================================= */
function startSession(pid) {
  if (S.cur && S.cur.pid !== pid) {
    sheet(`<h2 style="margin-top:6px">Une séance est déjà en cours</h2><p class="muted">${prog(S.cur.pid).name} n'est pas terminée. Que veux-tu faire ?</p>
      <button class="btn w" id="k1" style="margin-top:8px">Reprendre ${prog(S.cur.pid).name}</button>
      <button class="btn w ghost" id="k2" style="margin-top:10px">L'abandonner et lancer ${prog(pid).name}</button>`, r => {
      $('#k1', r).onclick = () => { closeSheet(); go('session'); };
      $('#k2', r).onclick = () => { S.cur = null; closeSheet(); startSession(pid); };
    });
    return;
  }
  if (!S.cur) { S.cur = { pid, start: Date.now(), log: {}, warmShown: {} }; save(); }
  wake(true);
  go('session');
}
function curLog(base) {
  const p = prog(S.cur.pid); const it = planItem(p.id, p.blocks.flat().find(i => i.ex === base));
  const key = variantKey(base);
  let L = S.cur.log[base];
  if (!L || L.key !== key) {
    // changement de variante : on repart d'une grille vide
    L = S.cur.log[base] = { key, sets: Array.from({ length: it.sets }, () => ({ kg: '', r: '', ok: false })) };
  }
  while (L.sets.filter(s => !s.w).length < it.sets && !L.trimmed) L.sets.push({ kg: '', r: '', ok: false });
  return { it, L };
}
let budgetT;
function renderSession() {
  if (!S.cur) { go('home'); return; }
  const p = prog(S.cur.pid);
  document.documentElement.style.setProperty('--accent', p.color);
  const html = [`
  <div class="shead">
    <div class="row">
      <button class="iconbtn" id="sBack" aria-label="Retour">${ICON.back}</button>
      <div class="sp"><div class="eyebrow">${p.tag} · ${S.prefs.clubs[S.club - 1]}</div><h1>${p.name}</h1></div>
      <button class="iconbtn" id="sEdit" aria-label="Modifier la séance">${ICON.edit}</button>
    </div>
    <div class="budget"><i id="bud"></i></div>
    <div class="blabel"><span id="budL">0 min</span><span id="budR">${p.dur} min</span></div>
  </div>`];
  let ssn = 0;
  p.blocks.forEach((b, bi) => {
    const sup = b.length > 1; if (sup) ssn++;
    html.push(`<div class="block ${sup ? 'super' : ''}">${sup ? `<div class="ss">Superset ${ssn} · enchaîne sans repos</div>` : ''}`);
    b.forEach(it => html.push(`<div id="ex-${it.ex}">${exCard(p, it.ex)}</div>`));
    html.push('</div>');
  });
  html.push(`<button class="btn w" id="finish" style="background:${p.grad};color:${p.ink};margin-top:8px;height:58px;font-size:17px">Terminer la séance ${ICON.check}</button>
    <div style="text-align:center;margin-top:10px"><button class="link" id="abandon" style="color:var(--ink2)">Abandonner sans enregistrer</button></div>`);
  $('#v-session').innerHTML = html.join('');
  mountFigs($('#v-session'));
  bindSession();
  clearInterval(budgetT); budgetT = setInterval(budget, 1000); budget();
}
function budget() {
  if (!S.cur || VIEW !== 'session') return;
  const p = prog(S.cur.pid), m = (Date.now() - S.cur.start) / 60000, f = m / p.dur;
  const b = $('#bud'); if (!b) return;
  b.style.width = Math.min(100, f * 100) + '%'; b.classList.toggle('over', f > 1);
  $('#budL').textContent = `${Math.floor(m)} min écoulées`;
  $('#budR').textContent = f > 1 ? `+${Math.floor(m - p.dur)} min` : `${Math.max(0, Math.ceil(p.dur - m))} min restantes`;
}
function exCard(p, base) {
  const { it, L } = curLog(base);
  const V = vinfo(base, L.key), ex = V.ex || {};
  const sg = suggest(p.id, it, L.key);
  const done = L.sets.filter(s => s.ok && !s.w).length, total = L.sets.filter(s => !s.w).length;
  const best = bestFor(L.key);
  const bw = ex.bw;
  let hint = `<div class="hint ${sg.kind === 'up' ? 'up' : ''}">${sg.kind === 'up' ? ICON.up : sg.kind === 'same' ? ICON.eq : ICON.star}<span>${sg.msg}${sg.last ? `<br><span style="font-weight:600;opacity:.8">Dernière fois : ${sg.last}</span>` : ''}</span></div>`;
  if (bw && sg.kind === 'new') hint = `<div class="hint">${ICON.star}<span>Au poids du corps : note simplement tes répétitions.</span></div>`;
  let warm = '';
  if (it.warm && sg.kg >= 30 && !done) {
    const w1 = roundTo(sg.kg * .5, 2.5), w2 = roundTo(sg.kg * .75, 2.5);
    warm = `<div class="hint" style="background:#FFF6DC;color:#7A5200">🔥<span>Échauffement : <b>${fr(w1)} kg × 8</b> puis <b>${fr(w2)} kg × 4</b>, avant tes séries.</span></div>`;
  }
  const pl = ex.bar && sg.kg ? plates(sg.kg, ex.bar) : '';
  const rows = L.sets.map((s, i) => {
    if (s.w) return '';
    const n = L.sets.slice(0, i + 1).filter(x => !x.w).length;
    const lastS = sg.last ? (lastFor(L.key)?.sets[n - 1]) : null;
    const prevS = L.sets.slice(0, i).filter(x => x.ok && !x.w).pop();
    const phKg = s.ok ? '' : prevS ? fr(+prevS.kg) : (sg.kg != null ? fr(sg.kg) : (lastS ? fr(+lastS.kg) : 'kg'));
    const phR = s.ok ? '' : prevS ? prevS.r : (sg.kind === 'up' ? sg.r : lastS ? lastS.r : (sg.r || 'rép'));
    const isPr = s.ok && e1rm(+s.kg, +s.r) > 0 && s.pr;
    return `<div class="set ${s.ok ? 'on' : ''} ${isPr ? 'pr' : ''}" data-i="${i}">
      <span class="n">${isPr ? '★' : n}</span>
      <input name="kg-${S.cur.pid}-${base}-${i}" autocomplete="off" inputmode="decimal" enterkeyhint="next" value="${esc(s.kg === '' ? '' : fr(+s.kg, 2))}" placeholder="${bw ? '+0' : phKg}" aria-label="Charge série ${n}">
      <span class="x">×</span>
      <input name="r-${S.cur.pid}-${base}-${i}" autocomplete="off" inputmode="numeric" enterkeyhint="done" value="${esc(s.r)}" placeholder="${phR}" aria-label="Répétitions série ${n}">
      <button class="ok" aria-label="Valider la série ${n}">${ICON.check}</button>
    </div>`;
  }).join('');
  return `<div class="exc ${done === total ? 'done' : ''}">
    <div class="exhead">
      <div class="mini" data-fig="${V.fig}" data-col="${p.color}"></div>
      <div class="sp">
        <h3>${esc(V.name)}</h3>
        <div class="sub">${it.sets} × ${esc(it.reps)}${it.side ? ' par jambe' : ''} · ${it.rest ? 'repos ' + mmss(it.rest) : 'enchaîne'}${best ? ` · record ${fr(best)} kg (1RM estimé)` : ''}</div>
        <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">${(ex.m || []).slice(0, 2).map(m => `<span class="chip">${m}</span>`).join('')}<span class="chip" style="background:${done === total ? 'var(--mint)' : '#F4F2FF'};color:${done === total ? '#0B7F53' : 'var(--ink2)'}">${done}/${total}</span></div>
      </div>
    </div>
    <div class="exactions">
      <button class="btn sm soft" data-tuto="${base}">${ICON.info} Tuto</button>
      <button class="btn sm soft" data-alt="${base}">${ICON.swap} ${L.key === base ? 'Variante' : 'Variante active'}</button>
    </div>
    ${placeBox(ex, true)}
    ${warm}${hint}${pl ? `<div class="small muted" style="margin-top:8px;font-weight:700">Disques par côté pour ${fr(sg.kg)} kg : ${pl} (barre de ${ex.bar} kg)</div>` : ''}
    <div class="labels"><span>#</span><span>${ex.as ? 'Assist. kg' : 'kg'}</span><span></span><span>Rép.</span><span></span></div>
    <div class="sets" data-base="${base}">${rows}</div>
    <div class="setfoot"><button class="link" data-add="${base}">+ Ajouter une série</button>${total > 1 ? `<button class="link" data-del="${base}" style="color:var(--ink3)">Retirer une série</button>` : ''}</div>
  </div>`;
}
function refreshCard(base) {
  const el = $('#ex-' + base); if (!el) return;
  el.innerHTML = exCard(prog(S.cur.pid), base); mountFigs(el); bindSession(el);
}
function bindSession(root = $('#v-session')) {
  if (root.id === 'v-session') {
    $('#sBack').onclick = () => go('home');
    $('#sEdit').onclick = () => editPlan();
    $('#finish').onclick = finishSession;
    $('#abandon').onclick = () => sheet(`<h2 style="margin-top:6px">Abandonner la séance ?</h2><p class="muted">Les séries de cette séance ne seront pas enregistrées.</p><button class="btn w" id="ab1" style="background:var(--pink)">Oui, abandonner</button><button class="btn w ghost" id="ab2" style="margin-top:10px">Non, je continue</button>`, r => {
      $('#ab1', r).onclick = () => { S.cur = null; save(); closeSheet(); stopRest(); wake(false); go('home'); };
      $('#ab2', r).onclick = closeSheet;
    });
  }
  $$('.sets', root).forEach(box => {
    const base = box.dataset.base;
    $$('.set', box).forEach(row => {
      const i = +row.dataset.i; const [ik, ir] = $$('input', row);
      ik.oninput = () => { S.cur.log[base].sets[i].kg = ik.value.trim() === '' ? '' : num(ik.value); save(); };
      ir.oninput = () => { S.cur.log[base].sets[i].r = ir.value.trim() === '' ? '' : parseInt(ir.value) || ''; save(); };
      ik.onfocus = ir.onfocus = e => e.target.select();
      $('.ok', row).onclick = () => tickSet(base, i, ik, ir);
    });
  });
  $$('[data-tuto]', root).forEach(b => b.onclick = () => openTuto(vinfo(b.dataset.tuto, S.cur ? S.cur.log[b.dataset.tuto]?.key : undefined).fig, b.dataset.tuto));
  $$('[data-alt]', root).forEach(b => b.onclick = () => openAlt(b.dataset.alt));
  $$('[data-add]', root).forEach(b => b.onclick = () => { const L = S.cur.log[b.dataset.add]; L.sets.push({ kg: '', r: '', ok: false }); L.trimmed = false; save(); refreshCard(b.dataset.add); });
  $$('[data-del]', root).forEach(b => b.onclick = () => { const L = S.cur.log[b.dataset.del]; const idx = L.sets.map((s, j) => !s.w && !s.ok ? j : -1).filter(j => j >= 0).pop(); if (idx == null) { toast('Toutes les séries sont validées'); return; } L.sets.splice(idx, 1); L.trimmed = true; save(); refreshCard(b.dataset.del); });
}
function tickSet(base, i, ik, ir) {
  audio();
  const L = S.cur.log[base], s = L.sets[i];
  const p = prog(S.cur.pid);
  if (s.ok) { s.ok = false; s.pr = false; save(); refreshCard(base); return; }
  let kg = ik.value.trim() === '' ? num(ik.placeholder) : num(ik.value);
  let r = ir.value.trim() === '' ? parseInt(ir.placeholder) : parseInt(ir.value);
  const ex = vinfo(base, L.key).ex || {};
  if (isNaN(kg)) kg = ex.bw ? 0 : NaN;
  if (isNaN(kg) || isNaN(r) || r <= 0) { toast('Indique la charge et les répétitions'); (isNaN(kg) ? ik : ir).focus(); return; }
  s.kg = kg; s.r = r; s.ok = true;
  // record ?
  const prev = bestFor(L.key), mine = e1rm(kg, r);
  const sessionBest = Math.max(0, ...L.sets.filter((x, j) => j !== i && x.ok && !x.w).map(x => e1rm(+x.kg, +x.r)));
  s.pr = prev > 0 && mine > prev && mine > sessionBest;
  save();
  if (s.pr) { confetti(90); beep(1046, .15); setTimeout(() => beep(1318, .2), 140); toast(`Nouveau record sur ${vinfo(base, L.key).name} !`); }
  else beep(660, .08, .18);
  // repos : dans un superset, on enchaîne jusqu'au dernier exercice du bloc
  const block = p.blocks.find(b => b.some(x => x.ex === base));
  const it = planItem(p.id, block.find(x => x.ex === base));
  const isLastInBlock = block[block.length - 1].ex === base;
  refreshCard(base);
  if (!isLastInBlock) {
    const nx = block[block.indexOf(block.find(x => x.ex === base)) + 1];
    const nV = vinfo(nx.ex);
    toast(`Enchaîne : ${nV.name}`); say(`Enchaîne, ${nV.name}`);
    const el = $('#ex-' + nx.ex); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const allDone = p.blocks.flat().every(x => { const l = S.cur.log[x.ex]; return l && l.sets.filter(z => !z.w).every(z => z.ok); });
  if (allDone) { toast('Toutes les séries sont faites. Bravo !'); say('Séance terminée. Bravo !'); return; }
  const blockDone = block.every(x => { const l = S.cur.log[x.ex]; return l && l.sets.filter(z => !z.w).every(z => z.ok); });
  const restS = planItem(p.id, block[block.length - 1]).rest || it.rest;
  if (restS) startRest(restS, blockDone ? 'Bloc terminé · prochain exercice' : block.length > 1 ? `Repos · puis ${vinfo(block[0].ex).name}` : 'Repos · série suivante');
  if (blockDone) { const nb = p.blocks[p.blocks.indexOf(block) + 1]; if (nb) setTimeout(() => { const el = $('#ex-' + nb[0].ex); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 400); }
}

/* ---------- repos ---------- */
const R = { end: 0, total: 0, t: null, label: '' };
function startRest(sec, label) {
  R.total = sec; R.end = Date.now() + sec * 1000; R.label = label; R.warned = {};
  $('#rest').classList.remove('end'); $('#rest').classList.add('on'); $('#rL').textContent = label;
  clearInterval(R.t); R.t = setInterval(tickRest, 250); tickRest();
}
function stopRest() { clearInterval(R.t); R.end = 0; $('#rest').classList.remove('on', 'end'); }
function tickRest() {
  if (!R.end) return;
  const left = (R.end - Date.now()) / 1000;
  $('#rT').textContent = mmss(Math.ceil(Math.max(0, left)));
  $('#rArc').style.strokeDashoffset = 169.6 * (1 - Math.max(0, left) / R.total);
  const s = Math.ceil(left);
  if (s <= 3 && s >= 1 && !R.warned[s]) { R.warned[s] = 1; beep(740, .09); }
  if (left <= 0) {
    clearInterval(R.t); R.end = 0;
    beep(988, .25, .3); say('C\'est reparti');
    $('#rest').classList.add('end'); $('#rT').textContent = 'Go !'; $('#rL').textContent = 'C\'est reparti';
    setTimeout(() => { if (!R.end) $('#rest').classList.remove('on', 'end'); }, 2600);
  }
}
$('#rMinus').onclick = () => { if (R.end) { R.end -= 15000; tickRest(); } };
$('#rPlus').onclick = () => { if (R.end) { R.end += 15000; R.total += 15; tickRest(); } };
$('#rSkip').onclick = stopRest;

/* ---------- bien placé ---------- */
function placeBox(ex, fold) {
  if (!ex || !ex.pl) return '';
  const items = ex.pl.map(t => { const i = t.indexOf(' : '); return i > 0 ? `<li><b>${esc(t.slice(0, i))}</b>${esc(t.slice(i + 3))}</li>` : `<li>${esc(t)}</li>`; }).join('');
  if (fold) return `<details class="placedet"><summary>${ICON.target} Bien placé <span>${ex.pl.length} repères</span></summary><ul class="placelist">${items}</ul></details>`;
  return `<div class="placebox"><div class="placehead">${ICON.target}<b>Bien placé</b></div><ul class="placelist">${items}</ul></div>`;
}

/* ---------- tuto ---------- */
// ordre des 4 temps affichés : départ (pause en a), aller, position clé (pause en b), retour
const STEP_OF_PH = { 3: 0, 0: 1, 1: 2, 2: 3 };
function breathOf(ex, ph) {
  if (!ex.ecc) return ex.time ? 'Respire' : 'Respire';
  const conc = ex.ecc === 'ba' ? [0, 1] : [2, 3];
  return conc.includes(ph) ? 'Souffle' : 'Inspire';
}
function openTuto(figId, base) {
  const ex = EX[figId]; if (!ex) return;
  const col = S.cur ? prog(S.cur.pid).color : '#2E5BFF';
  const st = ex.st || [['Départ', ''], ['Aller', ''], ['Position clé', ''], ['Retour', '']];
  const tp = Figure.tempoOf(ex);
  const order = [3, 0, 1, 2];
  const secs = x => x >= 1 ? fr(x, 1) + ' s' : fr(x, 1) + ' s';
  const slow = ex.ecc ? (ex.ecc === 'ab' ? st[1][0] : st[3][0]) : null;
  const cueCols = ['#C6FF00', '#00C2FF', '#FF1F8E'];
  sheet(`
    <div class="tutofig">
      <div class="figbox" data-fig="${figId}" data-col="${col}" data-detail="1"></div>
      <div class="tutotop"><span class="phase" id="tuPh">${esc(st[0][0])}</span><span class="breath" id="tuBr">Respire</span></div>
      <div class="tutoctl">
        <button id="tuPlay" aria-label="Pause">${ICON.pause}</button>
        <button id="tuSlow">Ralenti</button>
        <span class="sp"></span>
        <button id="tuA">Départ</button>
        <button id="tuB">Position clé</button>
      </div>
    </div>
    <div class="legend2"><span><i style="background:#E8FF00;box-shadow:0 0 0 1.5px #0E0F1A"></i>Muscles qui travaillent</span><span><i style="background:repeating-linear-gradient(90deg,#00C2FF 0 3px,transparent 3px 6px)"></i>Trajectoire</span><span><i style="background:#0E0F1A;opacity:.18"></i>Position de départ</span></div>
    <h2 style="margin:18px 0 4px;font-size:20px">${esc(ex.n)}</h2>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${(ex.m || []).map(m => `<span class="chip">${m}</span>`).join('')}</div>
    ${placeBox(ex, false)}
    <h2 style="margin:20px 0 6px">Le mouvement en 4 temps</h2>
    <div class="steps" id="tuSteps">${st.map((x, i) => `<div class="step ${i === 0 ? 'on' : ''}" data-st="${i}"><i>${i + 1}</i><div><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div></div>`).join('')}</div>
    ${ex.ecc ? `<h2 style="margin:20px 0 4px">Le rythme</h2>
    <div class="tempo" id="tuTempo">${order.map((ph, i) => `<div data-tp="${i}"><b>${secs(tp[ph])}</b>${esc(st[i][0])}</div>`).join('')}</div>
    <p class="small muted" style="font-weight:600;margin:8px 2px 0">Freine la phase « ${esc(slow)} » : c'est là que le muscle travaille le plus. Souffle pendant l'effort.</p>` : ''}
    <h2 style="margin:20px 0 4px">Les points clés</h2>
    ${(ex.c || []).map((c, i) => `<div class="cue"><i style="background:${cueCols[i % 3]};color:${i % 3 === 2 ? '#fff' : '#0E0F1A'}">${i + 1}</i><div style="font-weight:600;padding-top:3px">${esc(c)}</div></div>`).join('')}
    ${(ex.e || []).length ? `<h2 style="margin:18px 0 4px">À éviter</h2>${ex.e.map(e => `<div class="err">✕ ${esc(e)}</div>`).join('')}` : ''}
    <button class="btn w lime" style="margin-top:20px" id="tuOk">J'ai compris</button>`, r => {
    $('#tuOk', r).onclick = closeSheet;
    const it = $('.figbox', r)._fig; if (!it) return;
    const play = $('#tuPlay', r), slowB = $('#tuSlow', r), bA = $('#tuA', r), bB = $('#tuB', r);
    const setFix = v => { it.fixed = it.fixed === v ? null : v; bA.classList.toggle('on', it.fixed === 0); bB.classList.toggle('on', it.fixed === 1); if (it.fixed != null) { it.ph = v ? 1 : 3; } };
    play.onclick = () => { it.paused = !it.paused; it.fixed = null; bA.classList.remove('on'); bB.classList.remove('on'); play.innerHTML = it.paused ? ICON.play : ICON.pause; play.setAttribute('aria-label', it.paused ? 'Lecture' : 'Pause'); };
    slowB.onclick = () => { it.speed = it.speed === 1 ? .4 : 1; slowB.classList.toggle('on', it.speed !== 1); };
    bA.onclick = () => setFix(0); bB.onclick = () => setFix(1);
    let lastPh = -1;
    const ph = $('#tuPh', r), br = $('#tuBr', r);
    const iv = setInterval(() => {
      if (!ph.isConnected) { clearInterval(iv); return; }
      if (it.ph === lastPh) return; lastPh = it.ph;
      const k = STEP_OF_PH[it.ph];
      ph.textContent = `${k + 1} · ${st[k][0]}`;
      const b = breathOf(ex, it.ph); br.textContent = b; br.classList.toggle('out', b === 'Souffle');
      $$('.step', r).forEach(x => x.classList.toggle('on', +x.dataset.st === k));
      $$('[data-tp]', r).forEach(x => x.classList.toggle('on', +x.dataset.tp === k));
    }, 60);
  });
}
/* ---------- variantes ---------- */
function openAlt(base) {
  const ex = EX[base]; const cur = variantKey(base);
  const opts = [{ key: base, name: ex.n, fig: base, tag: 'Exercice prévu' }].concat((ex.alt || []).map(a => a.id ? { key: a.id, name: EX[a.id].n, fig: a.id, tag: 'Avec tuto' } : { key: base + '~' + a.n, name: a.n, fig: base, tag: 'Repli machine' }));
  sheet(`<h2 style="margin-top:6px">Poste occupé ?</h2>
    <p class="muted" style="margin-top:-4px">Ton choix est mémorisé pour <b>${S.prefs.clubs[S.club - 1]}</b>. Chaque variante garde son propre historique.</p>
    ${opts.map(o => `<button class="opt ${o.key === cur ? 'sel' : ''}" data-k="${esc(o.key)}"><div class="mini" data-fig="${o.fig}" data-col="#2F6BFF" data-still="b"></div><div class="sp"><div>${esc(o.name)}</div><div class="small muted">${o.tag}</div></div>${o.key === cur ? ICON.check : ''}</button>`).join('')}`, r => {
    $$('.opt', r).forEach(b => b.onclick = () => {
      const k = b.dataset.k; S.variant[S.club] = S.variant[S.club] || {};
      if (k === base) delete S.variant[S.club][base]; else S.variant[S.club][base] = k;
      const L = S.cur && S.cur.log[base];
      if (L && L.sets.some(s => s.ok) && L.key !== k) { toast('Séries déjà validées conservées'); }
      else if (L) delete S.cur.log[base];
      save(); closeSheet(); if (S.cur) refreshCard(base);
    });
  });
}
/* ---------- modifier le programme ---------- */
function editPlan(pid) {
  const p = prog(pid || S.cur.pid);
  const inCur = S.cur && S.cur.pid === p.id;
  const items = p.blocks.flat().map(it => planItem(p.id, it));
  const rests = [0, 30, 45, 60, 75, 90, 120, 150, 180];
  sheet(`<h2 style="margin-top:6px">Modifier ${p.name}</h2><p class="muted" style="margin-top:-4px">Séries, répétitions visées et repos. Appliqué aussi aux prochaines séances.</p>
    ${items.map(it => `<div class="card" style="margin-bottom:10px" data-e="${it.ex}"><b>${esc(EX[it.ex].n)}</b>
      <div class="grid2" style="margin-top:10px;grid-template-columns:1fr 1fr 1fr">
        <div class="field" style="margin:0"><label>Séries</label><input data-f="sets" inputmode="numeric" value="${it.sets}"></div>
        <div class="field" style="margin:0"><label>Rép.</label><input data-f="reps" value="${esc(it.reps)}"></div>
        <div class="field" style="margin:0"><label>Repos</label><select data-f="rest">${rests.map(x => `<option value="${x}" ${x == it.rest ? 'selected' : ''}>${x ? mmss(x) : 'aucun'}</option>`).join('')}</select></div>
      </div></div>`).join('')}
    <button class="btn w" id="epOk">Enregistrer</button>
    <button class="btn w ghost" id="epReset" style="margin-top:10px">Revenir au programme d'origine</button>`, r => {
    $('#epOk', r).onclick = () => {
      S.plan[p.id] = S.plan[p.id] || {};
      $$('[data-e]', r).forEach(c => {
        const e = c.dataset.e, orig = p.blocks.flat().find(i => i.ex === e);
        const sets = Math.max(1, Math.min(10, parseInt($('[data-f=sets]', c).value) || orig.sets));
        const reps = $('[data-f=reps]', c).value.trim() || orig.reps, rest = +$('[data-f=rest]', c).value;
        S.plan[p.id][e] = { sets, reps, rest };
        const L = inCur && S.cur.log[e]; if (L) { L.trimmed = false; const n = L.sets.filter(s => !s.w).length; if (n > sets) { const extra = L.sets.filter(s => !s.w && !s.ok).length; let rm = Math.min(extra, n - sets); for (let j = L.sets.length - 1; j >= 0 && rm > 0; j--) if (!L.sets[j].ok && !L.sets[j].w) { L.sets.splice(j, 1); rm--; } } }
      });
      save(); closeSheet(); VIEW === 'session' ? renderSession() : renderSeances(); toast('Programme mis à jour');
    };
    $('#epReset', r).onclick = () => { delete S.plan[p.id]; save(); closeSheet(); VIEW === 'session' ? renderSession() : renderSeances(); toast('Programme d\'origine rétabli'); };
  });
}
/* ---------- fin de séance ---------- */
function finishSession() {
  const p = prog(S.cur.pid);
  const ex = {}; const prs = [];
  for (const base in S.cur.log) {
    const L = S.cur.log[base]; const sets = L.sets.filter(s => s.ok);
    if (!sets.length) continue;
    const V = vinfo(base, L.key);
    ex[L.key] = { base, n: V.name, sets: sets.map(s => ({ kg: +s.kg || 0, r: +s.r, ok: true })) };
    const before = bestFor(L.key), now = Math.max(...sets.map(s => e1rm(+s.kg, +s.r)));
    if (before > 0 && now > before) prs.push({ n: V.name, kg: now, d: now - before });
  }
  if (!Object.keys(ex).length) {
    sheet(`<h2 style="margin-top:6px">Aucune série validée</h2><p class="muted">Valide au moins une série avec le bouton ✓ pour enregistrer la séance.</p><button class="btn w" id="ff">OK</button>`, r => $('#ff', r).onclick = closeSheet); return;
  }
  const h = { id: uid(), t: p.id, d: dayStr(), start: S.cur.start, end: Date.now(), ex, club: S.club };
  S.hist.push(h); S.cur = null; save(); stopRest(); wake(false);
  const mins = Math.max(1, Math.round((h.end - h.start) / 60000));
  const nSets = countSets(h), vol = Object.values(ex).reduce((s, e) => s + e.sets.reduce((a, x) => a + x.kg * x.r, 0), 0);
  document.documentElement.style.setProperty('--accent', p.color);
  VIEW = 'summary'; $$('.view').forEach(e => e.classList.toggle('on', e.id === 'v-summary'));
  document.body.classList.add('insession'); window.scrollTo(0, 0);
  $('#v-summary').innerHTML = `
    <div class="done-hero"><div class="medal"><span>${prs.length ? '🏆' : '💪'}</span></div>
    <h1 style="margin-top:16px">Séance bouclée !</h1><p class="muted" style="font-weight:600">${p.name} · ${mins} min</p></div>
    <div class="grid2" style="margin-top:10px">
      <div class="stat"><b class="num">${nSets}</b><span>série${nSets > 1 ? 's' : ''} validée${nSets > 1 ? 's' : ''}</span></div>
      <div class="stat"><b class="num">${fr(vol / 1000, 1)} t</b><span>soulevées au total</span></div>
    </div>
    ${prs.length ? `<h2>Nouveaux records</h2>${prs.map(r => `<div class="card row" style="margin-bottom:8px"><span style="font-size:24px">⭐</span><div class="sp"><b>${esc(r.n)}</b><div class="small muted" style="font-weight:600">1RM estimé ${fr(r.kg)} kg, +${fr(r.d)} kg</div></div></div>`).join('')}` : ''}
    <h2>Le détail</h2>
    <div class="card">${Object.values(ex).map(e => `<div class="rec" style="cursor:default"><div class="sp"><b style="font-size:15px">${esc(e.n)}</b><div class="small muted" style="font-weight:600">${e.sets.map(s => (s.kg ? fr(s.kg) + ' × ' : '') + s.r).join(' · ')}</div></div></div>`).join('')}</div>
    <button class="btn w" id="sumOk" style="margin-top:18px;background:${p.grad};color:${p.ink}">Retour à l'accueil</button>`;
  $('#sumOk').onclick = () => go('home');
  confetti(prs.length ? 220 : 150); beep(784, .12); setTimeout(() => beep(1046, .12), 130); setTimeout(() => beep(1318, .25), 260);
  say(prs.length ? 'Séance terminée, avec un nouveau record. Bravo !' : 'Séance terminée. Bravo !');
}

/* =========================================================
   Séances : le programme de la semaine
   ========================================================= */
function volCard() {
  const g = planVol(['A', 'B', 'C']), all = planVol(['A', 'B', 'C', 'M']);
  const mx = Math.max(...MUSCLES.map(m => all[m[0]] || 0));
  return `<h2>Volume prévu par semaine</h2>
  <div class="card bars vol">${MUSCLES.map(([k, n, c]) => `<div class="bar"><span>${n}</span><span class="tr"><i style="width:${(g[k] || 0) / mx * 100}%;background:${c}"></i><i class="plus" style="left:${(g[k] || 0) / mx * 100}%;width:${((all[k] || 0) - (g[k] || 0)) / mx * 100}%;background:${c}"></i></span><span class="num">${nfr(g[k] || 0)}<small>${all[k] > g[k] ? ' +' + nfr(all[k] - g[k]) : ''}</small></span></div>`).join('')}
    <div class="small muted" style="font-weight:600">Séries par muscle avec A, B et C. La partie claire et le « + » : ce qu'ajoute la séance Maison. Plus de volume donne plus de muscle, mais chaque série ajoutée rapporte un peu moins que la précédente.</div></div>`;
}
function renderSeances() {
  const nid = nextGym();
  const card = p => {
    const items = p.blocks.map(b => b.map(it => planItem(p.id, it)));
    const sets = items.flat().reduce((a, it) => a + it.sets, 0);
    let ssn = 0;
    return `<div class="pcard" style="--g:${p.grad};--ink:${p.ink};--glow:${p.glow}">
      <div class="phead">
        <div class="sp"><span class="tag">${p.home ? 'Bonus' : p.id === nid ? 'Prochaine' : 'Salle'}</span><h3>${p.name}</h3><p>${p.sub} · ${p.dur} min · ${sets} séries</p></div>
        <div class="pfig" data-fig="${p.blocks[0][0].ex}" data-col="#FFFFFF" data-still="b"></div>
      </div>
      <div class="plist">${items.map(b => { const sup = b.length > 1; if (sup) ssn++; return `${sup ? `<div class="pss">Superset ${ssn}</div>` : ''}<div class="${sup ? 'pgroup sup' : 'pgroup'}">${b.map(it => { const V = vinfo(it.ex); return `<button class="prow" data-tuto2="${it.ex}"><div class="mini" data-fig="${V.fig}" data-col="${p.color}" data-still="b"></div><div class="sp"><b>${esc(V.name)}</b><span>${it.sets} × ${esc(it.reps)}${it.side ? ' par jambe' : ''} · ${it.rest ? 'repos ' + mmss(it.rest) : 'enchaîne'}</span></div>${ICON.info}</button>`; }).join('')}</div>`; }).join('')}</div>
      <div class="pact"><button class="btn" data-start="${p.id}">${S.cur && S.cur.pid === p.id ? 'Reprendre' : 'Démarrer'} ${ICON.play}</button><button class="btn ghost" data-edit="${p.id}">${ICON.edit} Modifier</button></div>
    </div>`;
  };
  $('#v-seances').innerHTML = `
  <div class="eyebrow" style="margin-top:6px">Ton programme</div>
  <h1>Séances</h1>
  <p class="muted" style="margin:6px 0 0;font-weight:600">Trois séances full body à la salle, enchaînées dans l'ordre A, B, C. La séance Maison est ton bonus, à la salle ou chez toi. Touche un exercice pour voir son tuto.</p>
  ${['A', 'B', 'C', 'M'].map(id => card(prog(id))).join('')}
  ${volCard()}`;
  mountFigs($('#v-seances'));
  $$('#v-seances [data-start]').forEach(b => b.onclick = () => startSession(b.dataset.start));
  $$('#v-seances [data-edit]').forEach(b => b.onclick = () => editPlan(b.dataset.edit));
  $$('#v-seances [data-tuto2]').forEach(b => b.onclick = () => openTuto(vinfo(b.dataset.tuto2).fig, b.dataset.tuto2));
}

/* =========================================================
   Tabata
   ========================================================= */
const TPRESETS = [
  { n: 'Tabata classique', s: '4 min · 1 bloc', c: { work: 20, rest: 10, rounds: 8, blocks: 1, brest: 60, mode: 'tour' } },
  { n: 'Express', s: '8 min · 2 blocs', c: { work: 20, rest: 10, rounds: 8, blocks: 2, brest: 60, mode: 'bloc' } },
  { n: 'Full body', s: '19 min · 4 blocs', c: { work: 20, rest: 10, rounds: 8, blocks: 4, brest: 60, mode: 'bloc' } },
  { n: 'Débutant', s: '30 s / 30 s', c: { work: 30, rest: 30, rounds: 6, blocks: 3, brest: 90, mode: 'bloc' } },
];
function tTimeline(c) {
  const T = [{ ph: 'prep', s: c.prep, mv: c.moves[0] }];
  for (let b = 0; b < c.blocks; b++) {
    for (let r = 0; r < c.rounds; r++) {
      const mv = c.mode === 'tour' ? c.moves[(b * c.rounds + r) % c.moves.length] : c.moves[b % c.moves.length];
      T.push({ ph: 'work', s: c.work, mv, b, r });
      if (r < c.rounds - 1) T.push({ ph: 'rest', s: c.rest, mv, b, r });
    }
    if (b < c.blocks - 1) T.push({ ph: 'brest', s: c.brest, b, mv: c.mode === 'tour' ? c.moves[((b + 1) * c.rounds) % c.moves.length] : c.moves[(b + 1) % c.moves.length] });
  }
  return T;
}
function renderTabata() {
  const c = S.prefs.tab;
  if (!c.moves.length) c.moves = ['jj'];
  const total = tTimeline(c).reduce((s, x) => s + x.s, 0);
  const st = (k, lab, sub, step, min, max, unit = '') => `<div class="stepper"><div class="lab">${lab}<small>${sub}</small></div><div class="ctl"><button data-k="${k}" data-d="${-step}" data-min="${min}" data-max="${max}">−</button><b class="num">${c[k]}${unit}</b><button data-k="${k}" data-d="${step}" data-min="${min}" data-max="${max}">+</button></div></div>`;
  $('#v-tabata').innerHTML = `
  <div class="eyebrow" style="margin-top:6px">À la maison</div>
  <h1>Tabata</h1>
  <p class="muted" style="margin:4px 0 0;font-weight:600">Des intervalles courts et intenses. Le chrono, les bips et la voix te guident : pas besoin de regarder l'écran.</p>
  <h2>Formats</h2>
  <div class="presets">${TPRESETS.map((p, i) => `<button data-p="${i}">${p.n}<small>${p.s}</small></button>`).join('')}</div>
  <h2>Réglages</h2>
  <div style="display:grid;gap:10px">
    ${st('work', 'Travail', 'à fond', 5, 10, 90, ' s')}
    ${st('rest', 'Repos', 'entre deux tours', 5, 5, 90, ' s')}
    ${st('rounds', 'Tours', 'par bloc', 1, 1, 12)}
    ${st('blocks', 'Blocs', 'nombre de blocs', 1, 1, 8)}
    ${st('brest', 'Pause entre blocs', 'pour souffler', 15, 15, 180, ' s')}
  </div>
  <h2>Mouvements</h2>
  <div class="seg" style="margin-bottom:12px"><button data-mode="bloc" class="${c.mode === 'bloc' ? 'on' : ''}">Un mouvement par bloc</button><button data-mode="tour" class="${c.mode === 'tour' ? 'on' : ''}">Alterner à chaque tour</button></div>
  <div class="moves">${TABATA_MOVES.map(id => { const i = c.moves.indexOf(id); return `<button class="move ${i >= 0 ? 'sel' : ''}" data-mv="${id}">${i >= 0 ? `<span class="ord">${i + 1}</span>` : ''}<div class="mfig" data-fig="${id}" data-col="#8A2BFF" ${i >= 0 ? '' : 'data-still="a"'}></div>${EX[id].n}</button>`; }).join('')}</div>
  <p class="small muted" style="font-weight:600">Touche un mouvement pour l'ajouter ou le retirer. L'ordre des numéros est l'ordre de passage.</p>
  <div class="card row" style="margin-top:16px;background:var(--ink);color:#fff"><div class="sp"><div class="small" style="opacity:.75;font-weight:700">Durée totale</div><div class="d num" style="font-size:30px;font-weight:800">${mmss(total)}</div></div><button class="btn lime" id="tGo">Démarrer ${ICON.play}</button></div>
  ${S.tabs.length ? `<h2>Tes derniers Tabata</h2><div class="card">${S.tabs.slice(-4).reverse().map(t => `<div class="runrow"><div class="ico" style="background:#8A2BFF;color:#C6FF00">${ICON.bolt}</div><div class="sp"><b>${t.blocks} bloc${t.blocks > 1 ? 's' : ''} · ${mmss(t.sec)}</b><div class="small muted" style="font-weight:600">${relDay(t.d)}${t.full ? '' : ' · arrêté avant la fin'}</div></div></div>`).join('')}</div>` : ''}
  `;
  mountFigs($('#v-tabata'));
  $$('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; c[k] = Math.min(+b.dataset.max, Math.max(+b.dataset.min, c[k] + +b.dataset.d)); save(); renderTabata(); });
  $$('[data-p]').forEach(b => b.onclick = () => { Object.assign(c, TPRESETS[+b.dataset.p].c); save(); renderTabata(); toast(TPRESETS[+b.dataset.p].n); });
  $$('[data-mode]').forEach(b => b.onclick = () => { c.mode = b.dataset.mode; save(); renderTabata(); });
  $$('[data-mv]').forEach(b => b.onclick = () => { const id = b.dataset.mv, i = c.moves.indexOf(id); if (i >= 0) { if (c.moves.length > 1) c.moves.splice(i, 1); else toast('Garde au moins un mouvement'); } else c.moves.push(id); save(); renderTabata(); });
  $('#tGo').onclick = startTabata;
}
const TB = { T: [], i: 0, end: 0, paused: 0, raf: 0, start: 0, warned: {} };
const PHC = { prep: '#FFE600', work: '#C6FF00', rest: '#FF1F8E', brest: '#2E5BFF' };
const PHI = { prep: '#0E0F1A', work: '#0E0F1A', rest: '#fff', brest: '#fff' };
const PHL = { prep: 'Prépare-toi', work: 'À fond', rest: 'Repos', brest: 'Pause' };
function startTabata() {
  audio(); TB.T = tTimeline(S.prefs.tab); TB.i = 0; TB.start = Date.now(); TB.paused = 0; TB.done = 0;
  $('#tbt').classList.add('on'); wake(true); tPhase(); cancelAnimationFrame(TB.raf); TB.raf = requestAnimationFrame(tLoop);
}
function tPhase() {
  const x = TB.T[TB.i]; const c = S.prefs.tab;
  TB.end = Date.now() + x.s * 1000; TB.warned = {};
  $('#tbt').style.background = PHC[x.ph]; $('#tbt').style.color = PHI[x.ph];
  $('#tPh').textContent = PHL[x.ph];
  $('#tInfo').textContent = x.ph === 'prep' ? '' : `Bloc ${x.b + 1}/${c.blocks} · Tour ${Math.min(c.rounds, (x.r ?? -1) + 1 + (x.ph === 'rest' ? 1 : 0))}/${c.rounds}`;
  const showMv = x.mv && EX[x.mv];
  $('#tMv').textContent = x.ph === 'work' ? EX[x.mv].n : x.ph === 'prep' || x.ph === 'brest' ? 'Ensuite : ' + EX[x.mv].n : 'Souffle, ça repart';
  const nxt = TB.T.slice(TB.i + 1).find(z => z.ph === 'work');
  $('#tNx').textContent = x.ph === 'work' ? (nxt && nxt.mv !== x.mv ? `Ensuite : ${EX[nxt.mv].n}` : '') : x.ph === 'rest' ? (nxt ? `Prochain : ${EX[nxt.mv].n}` : 'Dernier effort !') : '';
  if (showMv) Figure.mount($('#tFig'), EX[x.ph === 'rest' && nxt ? nxt.mv : x.mv], x.ph === 'rest' || x.ph === 'brest' ? '#FFFFFF' : '#8A2BFF', { still: x.ph === 'work' ? false : 'a', pad: 10 });
  if (x.ph === 'work') { beep(1046, .35, .35); say(EX[x.mv].n); }
  else if (x.ph === 'rest') { beep(523, .3, .3); say('Repos'); }
  else if (x.ph === 'brest') { beep(523, .3, .3); say(`Pause. Prochain bloc : ${EX[x.mv].n}`); }
  else say(`Prépare-toi. ${EX[x.mv].n}`);
}
function tLoop() {
  if (!$('#tbt').classList.contains('on')) return;
  if (!TB.paused) {
    const left = (TB.end - Date.now()) / 1000; const s = Math.ceil(left);
    $('#tCnt').textContent = Math.max(0, s);
    if (s <= 3 && s >= 1 && !TB.warned[s]) { TB.warned[s] = 1; beep(880, .1, .3); }
    const tot = TB.T.reduce((a, x) => a + x.s, 0), past = TB.T.slice(0, TB.i).reduce((a, x) => a + x.s, 0) + (TB.T[TB.i].s - Math.max(0, left));
    $('#tProg').style.width = Math.min(100, past / tot * 100) + '%';
    if (left <= 0) { TB.i++; if (TB.i >= TB.T.length) { endTabata(true); return; } tPhase(); }
  }
  TB.raf = requestAnimationFrame(tLoop);
}
function endTabata(full) {
  cancelAnimationFrame(TB.raf); $('#tbt').classList.remove('on'); wake(false);
  const c = S.prefs.tab; const sec = Math.round((Date.now() - TB.start) / 1000);
  if (full || sec > 60) { S.tabs.push({ d: dayStr(), sec, blocks: c.blocks, rounds: c.rounds, work: c.work, rest: c.rest, full: !!full }); save(); }
  if (full) { confetti(160); beep(784, .12); setTimeout(() => beep(1046, .12), 130); setTimeout(() => beep(1318, .3), 260); say('Terminé ! Bravo !'); toast('Tabata terminé, bravo !'); }
  renderTabata();
}
$('#tPause').onclick = () => {
  if (TB.paused) { TB.end = Date.now() + TB.paused; TB.paused = 0; $('#tPause').textContent = 'Pause'; }
  else { TB.paused = TB.end - Date.now(); $('#tPause').textContent = 'Reprendre'; speechSynthesis && speechSynthesis.cancel(); }
};
$('#tSkip').onclick = () => { TB.paused = 0; $('#tPause').textContent = 'Pause'; TB.i++; if (TB.i >= TB.T.length) endTabata(true); else tPhase(); };
$('#tStop').onclick = () => endTabata(false);

/* =========================================================
   Course
   ========================================================= */
function renderRun() {
  const runs = [...S.runs].sort((a, b) => a.d < b.d ? 1 : -1);
  const m = dayStr().slice(0, 7);
  const monthKm = S.runs.filter(r => r.d.startsWith(m)).reduce((s, r) => s + r.km, 0);
  const longest = S.runs.reduce((s, r) => Math.max(s, r.km), 0);
  const ws = dayStr(weekStart());
  const weekKm = S.runs.filter(r => r.d >= ws).reduce((s, r) => s + r.km, 0);
  $('#v-run').innerHTML = `
  <div class="eyebrow" style="margin-top:6px">Objectif semi-marathon</div>
  <h1>Course</h1>
  <div class="card" style="margin-top:14px;background:linear-gradient(140deg,#00E57E,#00C2FF)">
    <div class="row"><div class="sp"><div class="small muted" style="font-weight:700">Ta plus longue sortie</div><div class="d num" style="font-size:34px;font-weight:800">${fr(longest)} <span style="font-size:18px">km</span></div></div><div style="text-align:right"><div class="small muted" style="font-weight:700">Semi</div><div class="d" style="font-size:22px;font-weight:800">21,1 km</div></div></div>
    <div class="semi"><i style="width:${Math.min(100, longest / 21.1 * 100)}%"></i></div>
  </div>
  <div class="grid2" style="margin-top:12px">
    <div class="stat"><b class="num">${fr(weekKm)} km</b><span>cette semaine</span></div>
    <div class="stat"><b class="num">${fr(monthKm)} km</b><span>en ${MOIS[new Date().getMonth()]}</span></div>
  </div>
  <h2>Nouvelle sortie</h2>
  <div class="card">
    <div class="grid2"><div class="field"><label>Distance (km)</label><input id="rKm" inputmode="decimal" placeholder="7" autocomplete="off"></div><div class="field"><label>Date</label><input id="rD" type="date" value="${dayStr()}"></div></div>
    <div class="grid2"><div class="field"><label>Minutes</label><input id="rMin" inputmode="numeric" placeholder="42" autocomplete="off"></div><div class="field"><label>Secondes</label><input id="rSec" inputmode="numeric" placeholder="0" autocomplete="off"></div></div>
    <div class="field"><label>Ressenti</label><div class="seg" id="rFeel"><button data-f="1" class="on">Facile</button><button data-f="2">Correct</button><button data-f="3">Dur</button></div></div>
    <div id="rPace" class="small muted" style="font-weight:700;margin:-2px 0 12px">Allure : renseigne distance et durée</div>
    <button class="btn w lime" id="rSave">Enregistrer la sortie</button>
  </div>
  <h2>Tes sorties</h2>
  <div class="card">${runs.length ? runs.slice(0, 20).map(r => `<div class="runrow"><div class="ico">${ICON.run}</div><div class="sp"><b>${fr(r.km)} km · ${mmss(r.sec)}</b><div class="small muted" style="font-weight:600">${relDay(r.d)} · ${pace(r)} /km · ${['', 'facile', 'correct', 'dur'][r.feel || 1]}</div></div><button class="link" data-rdel="${r.id}" aria-label="Supprimer" style="color:var(--ink3)">${ICON.x}</button></div>`).join('') : '<div class="empty">Aucune sortie pour l\'instant. La première est la plus importante.</div>'}</div>
  <p class="small muted" style="font-weight:600;margin-top:12px">Le lendemain d'une séance de jambes, cours à allure facile : une allure où tu peux parler.</p>`;
  let feel = 1;
  $$('#rFeel button').forEach(b => b.onclick = () => { feel = +b.dataset.f; $$('#rFeel button').forEach(x => x.classList.toggle('on', x === b)); });
  const upd = () => { const km = num($('#rKm').value), sec = (parseInt($('#rMin').value) || 0) * 60 + (parseInt($('#rSec').value) || 0); $('#rPace').textContent = km > 0 && sec > 0 ? `Allure : ${pace({ km, sec })} /km` : 'Allure : renseigne distance et durée'; };
  ['#rKm', '#rMin', '#rSec'].forEach(s => $(s).oninput = upd);
  $('#rSave').onclick = () => {
    const km = num($('#rKm').value), sec = (parseInt($('#rMin').value) || 0) * 60 + (parseInt($('#rSec').value) || 0);
    if (!(km > 0) || !(sec > 0)) { toast('Indique la distance et la durée'); return; }
    S.runs.push({ id: uid(), d: $('#rD').value || dayStr(), km, sec, feel }); save();
    const best = longest; confetti(km > best ? 160 : 80); toast(km > best ? 'Nouvelle plus longue sortie !' : 'Sortie enregistrée'); renderRun();
  };
  $$('[data-rdel]').forEach(b => b.onclick = () => sheet(`<h2 style="margin-top:6px">Supprimer cette sortie ?</h2><button class="btn w" id="y" style="background:var(--pink)">Supprimer</button><button class="btn w ghost" id="n" style="margin-top:10px">Annuler</button>`, r => { $('#y', r).onclick = () => { S.runs = S.runs.filter(x => x.id !== b.dataset.rdel); save(); closeSheet(); renderRun(); }; $('#n', r).onclick = closeSheet; }));
}
const pace = r => mmss(r.sec / r.km);

/* =========================================================
   Progrès
   ========================================================= */
/* Volume hebdo par muscle, comptage fractionné : moteur 1, assistant 0,5 */
function planVol(ids) { const o = {}; ids.forEach(id => prog(id).blocks.flat().forEach(it => { const p = planItem(id, it); volumeOf(p.ex, p.sets, o); })); return o; }
function weekVol() {
  const from = dayStr(weekStart()); const o = {};
  S.hist.filter(h => h.d >= from).forEach(h => { for (const k in h.ex) { const e = h.ex[k]; const id = VOL[k] ? k : e.base; volumeOf(id, e.sets.filter(s => s.ok && !s.w).length, o); } });
  return o;
}
const nfr = v => String(Math.round(v * 2) / 2).replace('.', ',');
function renderStats() {
  // carte de régularité : 12 semaines
  const ws = weekStart(); const start = new Date(ws); start.setDate(ws.getDate() - 7 * 11);
  const acts = activities(); const cells = [];
  for (let w = 0; w < 12; w++) for (let d = 0; d < 7; d++) {
    const x = new Date(start); x.setDate(start.getDate() + w * 7 + d); const ds = dayStr(x);
    const a = acts.filter(z => z.d === ds); const fut = x > new Date();
    cells.push(`<i title="${ds}" style="${a.length ? `background:${TCOL[a[0].t]}` : fut ? 'background:transparent;outline:1.5px dashed #E1DDF7;outline-offset:-2px' : ''}"></i>`);
  }
  // volume de la semaine en cours face au volume prévu par A, B et C
  const done = weekVol(), goal = planVol(['A', 'B', 'C']);
  const maxC = Math.max(12, ...MUSCLES.map(m => Math.max(done[m[0]] || 0, goal[m[0]] || 0)));
  // records par exercice
  const keys = {};
  S.hist.forEach(h => { for (const k in h.ex) { const e = h.ex[k]; const b = Math.max(0, ...e.sets.filter(s => s.ok && !s.w).map(s => e1rm(+s.kg, +s.r))); if (!b) continue; (keys[k] = keys[k] || { n: e.n, base: e.base, pts: [] }).pts.push({ d: h.d, v: b, best: e.sets.reduce((m, s) => e1rm(+s.kg, +s.r) > e1rm(+m.kg, +m.r) ? s : m, e.sets[0]) }); } });
  const recs = Object.entries(keys).sort((a, b) => b[1].pts.length - a[1].pts.length);
  // corps
  const body = [...S.body].sort((a, b) => a.d < b.d ? -1 : 1);
  const avg = (end, n = 7) => { const e = parseDay(end); const s = new Date(e); s.setDate(e.getDate() - n + 1); const v = body.filter(b => parseDay(b.d) >= s && parseDay(b.d) <= e).map(b => b.w); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const nowAvg = body.length ? avg(dayStr()) ?? avg(body[body.length - 1].d) : null;
  const d28 = new Date(); d28.setDate(d28.getDate() - 28); const oldAvg = body.length ? avg(dayStr(d28)) : null;
  $('#v-stats').innerHTML = `
  <div class="eyebrow" style="margin-top:6px">Ton suivi</div>
  <h1>Progrès</h1>
  <h2>Régularité · 12 semaines</h2>
  <div class="card"><div class="heat" style="grid-template-rows:repeat(7,1fr);grid-auto-flow:column">${cells.join('')}</div>
    <div class="legend">${['A', 'B', 'C', 'M', 'run', 'tab'].map(t => `<span style="--c:${TCOL[t]}">${TLAB[t]}</span>`).join('')}</div></div>
  <h2>Volume de la semaine</h2>
  <div class="card bars vol">${MUSCLES.map(([k, n, c]) => { const d = done[k] || 0, g = goal[k] || 0; return `<div class="bar"><span>${n}</span><span class="tr"><i style="width:${d / maxC * 100}%;background:${c}"></i>${g ? `<b class="tick" style="left:${g / maxC * 100}%"></b>` : ''}</span><span class="num${d >= g && g ? ' ok' : ''}">${nfr(d)}<small>/${nfr(g)}</small></span></div>`; }).join('')}
    <div class="small muted" style="font-weight:600">Séries validées depuis lundi. Une série compte 1 pour le muscle moteur et 0,5 pour un muscle assistant. Le trait marque le volume prévu par A, B et C.</div></div>
  <h2>Exercices et records</h2>
  <div class="card">${recs.length ? recs.map(([k, r]) => { const lastB = r.pts[r.pts.length - 1].best; const top = Math.max(...r.pts.map(p => p.v)); return `<button class="rec" data-rec="${esc(k)}"><div class="mini" data-fig="${EX[k] ? k : r.base}" data-col="#2F6BFF" data-still="b"></div><div class="sp"><div style="font-weight:700">${esc(r.n)}</div><div class="small muted" style="font-weight:600">Dernière : ${fr(+lastB.kg)} × ${lastB.r} · 1RM ${fr(top)} kg</div></div>${spark(r.pts.map(p => p.v))}</button>`; }).join('') : '<div class="empty">Tes records apparaîtront ici après ta première séance.</div>'}</div>
  <h2>Compléments · 4 semaines</h2>
  <div class="card"><div class="suppgrid">${SUPP.map(x => `<span>${x.n}</span>${[...Array(28)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 27 + i); return `<i style="${(S.supp[dayStr(d)] || {})[x.id] ? `background:${x.c}` : ''}"></i>`; }).join('')}`).join('')}</div>
    <div class="small muted" style="font-weight:600;margin-top:10px">La créatine agit par accumulation : c'est la régularité qui compte, pas l'heure exacte.</div></div>
  <h2>Photos</h2>
  <div id="vaultCard"></div>
  <h2>Corps</h2>
  <div class="card">
    <div class="row"><div class="sp"><div class="small muted" style="font-weight:700">Moyenne sur 7 jours</div><div class="d num" style="font-size:34px;font-weight:800">${nowAvg ? fr(nowAvg) + ' <span style="font-size:18px">kg</span>' : '?'}</div>${nowAvg && oldAvg ? `<div class="small" style="font-weight:700;color:${nowAvg <= oldAvg ? '#0B7F53' : 'var(--ink2)'}">${nowAvg <= oldAvg ? '↓' : '↑'} ${fr(Math.abs(nowAvg - oldAvg))} kg en 4 semaines</div>` : ''}</div><button class="btn sm" id="addW">${ICON.plus} Pesée</button></div>
    ${weightChart(body)}
    <div class="small muted" style="font-weight:600;margin-top:6px">Le chiffre du jour varie d'un kilo avec l'eau et le sel. Seule la tendance compte.</div>
  </div>
  <h2>Mes données</h2>
  <div class="card">
    <p class="small muted" style="margin:0 0 12px;font-weight:600">iOS peut effacer les données d'une appli web peu utilisée. Exporte régulièrement ta sauvegarde.${S.lastExport ? ` Dernier export : ${relDay(dayStr(new Date(S.lastExport)))}.` : ' Aucun export pour l\'instant.'}</p>
    <div class="grid2"><button class="btn sm" id="exp">Exporter</button><button class="btn sm ghost" id="imp">Importer</button></div>
    <input type="file" id="impF" accept="application/json,.json" hidden>
  </div>`;
  mountFigs($('#v-stats'));
  $$('[data-rec]').forEach(b => b.onclick = () => openRecord(b.dataset.rec, keys[b.dataset.rec]));
  if (window.Vault) Vault.card($('#vaultCard'));
  $('#addW').onclick = addWeight; $('#exp').onclick = exportData; $('#imp').onclick = () => $('#impF').click(); $('#impF').onchange = importData;
}
function spark(v) {
  if (v.length < 2) return '<svg class="spark"></svg>';
  const mn = Math.min(...v), mx = Math.max(...v), rg = mx - mn || 1;
  const pts = v.slice(-10).map((x, i, a) => `${(i / (a.length - 1) * 80 + 2).toFixed(1)},${(28 - (x - mn) / rg * 24).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 84 32"><polyline points="${pts}" fill="none" stroke="#2F6BFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function lineChart(pts, opts = {}) {
  // pts : [{x: date, y}]
  const W = 320, H = 150, P = 26;
  if (!pts.length) return `<div class="empty">Pas encore de données.</div>`;
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y).concat(opts.extra || []);
  const x0 = Math.min(...xs), x1 = Math.max(...xs) || x0 + 1, y0 = Math.min(...ys), y1 = Math.max(...ys);
  const ry = (y1 - y0) || 1, rx = (x1 - x0) || 1;
  const X = x => P + (x - x0) / rx * (W - P - 8), Y = y => H - 18 - (y - y0) / ry * (H - 34);
  const path = s => s.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('');
  let svg = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;margin-top:10px">`;
  for (const v of [y0, (y0 + y1) / 2, y1]) svg += `<line x1="${P}" x2="${W - 8}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ECE9FB"/><text x="0" y="${Y(v) + 4}" font-size="10" fill="#9A9DC0" font-weight="700">${fr(v)}</text>`;
  if (opts.dots) svg += opts.dots.map(p => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="3" fill="#C9C4F2"/>`).join('');
  svg += `<path d="${path(pts)}" fill="none" stroke="${opts.color || '#2F6BFF'}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (!opts.dots) svg += pts.map(p => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4" fill="#fff" stroke="${opts.color || '#2F6BFF'}" stroke-width="2.5"/>`).join('');
  const f = d => { const x = new Date(d); return `${x.getDate()}/${x.getMonth() + 1}`; };
  svg += `<text x="${P}" y="${H - 2}" font-size="10" fill="#9A9DC0" font-weight="700">${f(x0)}</text><text x="${W - 8}" y="${H - 2}" font-size="10" fill="#9A9DC0" font-weight="700" text-anchor="end">${f(x1)}</text></svg>`;
  return svg;
}
function weightChart(body) {
  if (!body.length) return `<div class="empty">Ajoute ta première pesée.</div>`;
  const cut = new Date(); cut.setDate(cut.getDate() - 90);
  const b = body.filter(x => parseDay(x.d) >= cut);
  if (!b.length) return `<div class="empty">Aucune pesée ces 90 derniers jours.</div>`;
  if (b.length < 3) return `<div class="empty">Encore quelques pesées et ta courbe de tendance apparaîtra ici.</div>`;
  const ma = b.map(x => { const e = parseDay(x.d); const s = new Date(e); s.setDate(e.getDate() - 6); const v = body.filter(y => parseDay(y.d) >= s && parseDay(y.d) <= e).map(y => y.w); return { x: e.getTime(), y: v.reduce((a, c) => a + c, 0) / v.length }; });
  return lineChart(ma, { dots: b.map(x => ({ x: parseDay(x.d).getTime(), y: x.w })), extra: b.map(x => x.w), color: '#7B5CFF' });
}
function openRecord(k, r) {
  const ex = EX[k] || EX[r.base] || {};
  const rows = [...S.hist].reverse().filter(h => h.ex[k]).slice(0, 12);
  sheet(`<div class="row" style="margin-top:6px"><div class="mini" data-fig="${EX[k] ? k : r.base}" data-col="#2F6BFF"></div><div class="sp"><h2 style="margin:0">${esc(r.n)}</h2><div class="small muted" style="font-weight:600">${(ex.m || []).join(' · ')}</div></div></div>
    <div class="card" style="margin-top:14px"><div class="small muted" style="font-weight:700">1RM estimé par séance (kg)</div>${lineChart(r.pts.map(p => ({ x: parseDay(p.d).getTime(), y: p.v })))}</div>
    <h2>Historique</h2><div class="card">${rows.map(h => `<div class="runrow"><div class="sp"><b>${relDay(h.d)}</b><div class="small muted" style="font-weight:600">${h.ex[k].sets.filter(s => s.ok && !s.w).map(s => (s.kg ? fr(+s.kg) + ' × ' : '') + s.r).join(' · ')}</div></div></div>`).join('')}</div>
    <button class="btn w" style="margin-top:14px" id="rOk">Fermer</button>`, x => $('#rOk', x).onclick = closeSheet);
}
function addWeight() {
  const last = S.body.length ? [...S.body].sort((a, b) => a.d < b.d ? -1 : 1).pop().w : '';
  sheet(`<h2 style="margin-top:6px">Nouvelle pesée</h2><p class="muted" style="margin-top:-4px">Le matin, à jeun, après être passé aux toilettes : toujours dans les mêmes conditions.</p>
    <div class="grid2"><div class="field"><label>Poids (kg)</label><input id="wv" inputmode="decimal" placeholder="${fr(last)}" autocomplete="off"></div><div class="field"><label>Date</label><input id="wd" type="date" value="${dayStr()}"></div></div>
    <button class="btn w" id="wOk">Enregistrer</button>`, r => {
    setTimeout(() => $('#wv', r).focus(), 350);
    $('#wOk', r).onclick = () => { const w = num($('#wv', r).value); if (!(w > 30 && w < 250)) { toast('Poids invalide'); return; } const d = $('#wd', r).value || dayStr(); S.body = S.body.filter(b => b.d !== d); S.body.push({ d, w }); save(); closeSheet(); renderStats(); toast('Pesée enregistrée'); };
  });
}
async function exportData() {
  const blob = new Blob([JSON.stringify(Object.assign({}, S, { cur: null }), null, 1)], { type: 'application/json' });
  const name = `atelier-${dayStr()}.json`;
  S.lastExport = Date.now(); save();
  try {
    const f = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Sauvegarde Atelier' }); toast('Sauvegarde prête'); renderStats(); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  toast('Sauvegarde téléchargée'); renderStats();
}
function importData(e) {
  const f = e.target.files[0]; if (!f) return;
  const rd = new FileReader(); rd.onload = () => {
    try {
      const d = JSON.parse(rd.result);
      if (d && d.v === 2) { const cur = S.cur; S = d; S.cur = cur; load2(); save(); toast('Données importées'); renderStats(); return; }
      // ancienne appli : {log, kg, body}
      if (d && (d.log || d.body)) {
        if (d.body) localStorage.setItem('at_body', JSON.stringify(d.body)); if (d.log) localStorage.setItem('at_log', JSON.stringify(d.log)); if (d.kg) localStorage.setItem('at_kg', JSON.stringify(d.kg));
        migrate(); save(); toast('Ancienne sauvegarde importée'); renderStats(); return;
      }
      toast('Fichier non reconnu');
    } catch (err) { toast('Fichier illisible'); }
  }; rd.readAsText(f); e.target.value = '';
}
function load2() { const d = DEF(); for (const k in d) if (S[k] === undefined) S[k] = d[k]; }

/* =========================================================
   Réglages
   ========================================================= */
function openSettings() {
  const sw = (k, lab, sub) => `<div class="stepper" style="margin-bottom:10px"><div class="lab">${lab}<small>${sub}</small></div><button class="switch ${S.prefs[k] ? 'on' : ''}" data-sw="${k}" aria-label="${lab}"></button></div>`;
  sheet(`<h2 style="margin-top:6px">Réglages</h2>
    <div class="field"><label>Club actuel</label><div class="seg" id="club">${S.prefs.clubs.map((c, i) => `<button data-c="${i + 1}" class="${S.club === i + 1 ? 'on' : ''}">${esc(c)}</button>`).join('')}</div></div>
    <p class="small muted" style="margin-top:-4px;font-weight:600">Chaque club retient ses propres variantes d'exercices.</p>
    <div class="grid2"><div class="field"><label>Nom club 1</label><input id="c1" value="${esc(S.prefs.clubs[0])}"></div><div class="field"><label>Nom club 2</label><input id="c2" value="${esc(S.prefs.clubs[1])}"></div></div>
    ${sw('sound', 'Bips', 'Fin de repos, Tabata')}
    ${sw('voice', 'Voix', 'Annonce les exercices et les phases')}
    <div class="stepper" style="margin-bottom:10px"><div class="lab">Objectif de la semaine<small>Séances, courses et Tabata</small></div><div class="ctl"><button id="gm">−</button><b class="num" id="gv">${S.prefs.goal}</b><button id="gp">+</button></div></div>
    <button class="btn w" id="setOk" style="margin-top:8px">Fermer</button>
    <p class="small muted" style="text-align:center;margin-top:16px;font-weight:600">Atelier 2.4 · polices Unbounded et Manrope (licence SIL OFL) · illustrations originales</p>`, r => {
    $$('#club button', r).forEach(b => b.onclick = () => { S.club = +b.dataset.c; save(); $$('#club button', r).forEach(x => x.classList.toggle('on', x === b)); });
    $$('[data-sw]', r).forEach(b => b.onclick = () => { const k = b.dataset.sw; S.prefs[k] = !S.prefs[k]; b.classList.toggle('on', S.prefs[k]); save(); if (k === 'voice' && S.prefs.voice) say('Voix activée'); if (k === 'sound') beep(); });
    $('#gm', r).onclick = () => { S.prefs.goal = Math.max(1, S.prefs.goal - 1); $('#gv', r).textContent = S.prefs.goal; save(); };
    $('#gp', r).onclick = () => { S.prefs.goal = Math.min(10, S.prefs.goal + 1); $('#gv', r).textContent = S.prefs.goal; save(); };
    $('#setOk', r).onclick = () => { S.prefs.clubs = [$('#c1', r).value.trim() || 'Club 1', $('#c2', r).value.trim() || 'Club 2']; save(); closeSheet(); renderHome(); };
  });
}

/* =========================================================
   Démarrage
   ========================================================= */
load();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
if (S.cur) wake(true);
go('home');
window.__atelier = { S: () => S, go, startSession };
window.AtelierUI = { toast, beep, say };
})();

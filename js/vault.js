/* Atelier · coffre photo privé
   Les photos ne quittent jamais l'appareil : ni serveur, ni GitHub, ni pellicule iOS.
   Chiffrement AES-GCM 256 bits (WebCrypto). Une clé maîtresse aléatoire chiffre chaque photo ;
   elle est elle-même enveloppée par une clé dérivée du code (PBKDF2-SHA256, 600 000 itérations)
   et, en option, par une clé issue de Face ID (passkey et extension WebAuthn PRF, iOS 18 et plus).
   La clé maîtresse ne vit en mémoire que coffre ouvert : fermeture, mise en arrière-plan
   ou 3 minutes sans geste, et tout est effacé de la mémoire. */
(function () {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const UI = () => window.AtelierUI || {};
const toast = t => (UI().toast || console.log)(t);
const beep = (f, d, v) => UI().beep && UI().beep(f, d, v);
const say = t => UI().say && UI().say(t);
const te = new TextEncoder();
const SUB = window.crypto && crypto.subtle;
const ITER = 600000;
const AUTOLOCK = 180000;
const CADENCE = 14;
const POSES = [['face', 'Face'], ['profil', 'Profil'], ['dos', 'Dos']];
const PNAME = Object.fromEntries(POSES);
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const pad2 = n => String(n).padStart(2, '0');
const dayStr = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtDay = s => { const d = parseDay(s); return `${d.getDate()} ${MOIS[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''}`; };
const daysSince = s => Math.round((parseDay(dayStr()) - parseDay(s)) / 864e5);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const IC = {
  lock: '<svg viewBox="0 0 24 24" class="icon"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
  x: '<svg viewBox="0 0 24 24" class="icon"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  back: '<svg viewBox="0 0 24 24" class="icon"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  cam: '<svg viewBox="0 0 24 24" class="icon"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.4-2h5l1.4 2h1.6A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.6"/></svg>',
  flip: '<svg viewBox="0 0 24 24" class="icon"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"/></svg>',
  del: '<svg viewBox="0 0 24 24" class="icon"><path d="M9 6l-5 6 5 6h10a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 19 6zM12 9.5l5 5M17 9.5l-5 5"/></svg>',
  face: '<svg viewBox="0 0 24 24" class="icon"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9.5v1M15 9.5v1M12 9.5v4h-1M9.5 16a4 4 0 0 0 5 0"/></svg>',
  img: '<svg viewBox="0 0 24 24" class="icon"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/></svg>',
  trash: '<svg viewBox="0 0 24 24" class="icon"><path d="M4.5 7h15M9.5 7V5h5v2M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/></svg>',
  chev: '<svg viewBox="0 0 24 24" class="icon"><path d="M9 5l7 7-7 7"/></svg>',
};

/* ---------------------------------------------------------
   Stockage : IndexedDB, séparé des données d'entraînement
   --------------------------------------------------------- */
let dbp = null;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open('atelier-coffre', 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('meta'); d.createObjectStore('photos', { keyPath: 'id' }); };
    r.onsuccess = () => res(r.result); r.onerror = () => { dbp = null; rej(r.error); };
  });
  return dbp;
}
async function tx(store, mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode); let out; const r = fn(t.objectStore(store));
    if (r) r.onsuccess = () => { out = r.result; };
    t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });
}
const getCfg = () => tx('meta', 'readonly', s => s.get('cfg'));
const putCfg = c => tx('meta', 'readwrite', s => s.put(c, 'cfg'));
const allPhotos = () => tx('photos', 'readonly', s => s.getAll());
const putPhoto = p => tx('photos', 'readwrite', s => s.put(p));
const delPhoto = id => tx('photos', 'readwrite', s => s.delete(id));
async function wipeAll() { await tx('photos', 'readwrite', s => s.clear()); await tx('meta', 'readwrite', s => s.clear()); }
// métadonnées non sensibles (dates, poses) lisibles sans le code, pour la carte d'accueil
const metaList = () => tx('meta', 'readonly', s => s.get('idx')).then(a => a || []);
const saveIdx = () => tx('meta', 'readwrite', s => s.put(PH.map(p => ({ id: p.id, d: p.d, pose: p.pose })), 'idx'));

/* ---------------------------------------------------------
   Chiffrement
   --------------------------------------------------------- */
async function pinKey(pin, salt, iter) {
  const base = await SUB.importKey('raw', te.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return SUB.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
}
async function prfKey(out) {
  const base = await SUB.importKey('raw', out, 'HKDF', false, ['deriveKey']);
  return SUB.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('atelier-coffre'), info: te.encode('enveloppe-v1') }, base, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
}
async function wrap(mk, kek) { const iv = rnd(12); return { iv, ct: new Uint8Array(await SUB.wrapKey('raw', mk, kek, { name: 'AES-GCM', iv })) }; }
const unwrap = (w, kek) => SUB.unwrapKey('raw', w.ct, kek, { name: 'AES-GCM', iv: w.iv }, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
// la date et la pose sont liées au contenu chiffré : impossible de les permuter sans casser le déchiffrement
const aad = p => te.encode(`${p.id}|${p.d}|${p.pose}`);
async function enc(buf, p, key = MK) { const iv = rnd(12); return { iv, ct: new Uint8Array(await SUB.encrypt({ name: 'AES-GCM', iv, additionalData: aad(p) }, key, buf)) }; }
const dec = (iv, ct, p, key = MK) => SUB.decrypt({ name: 'AES-GCM', iv, additionalData: aad(p) }, key, ct);

/* Face ID : passkey de l'appareil + extension PRF. Rien n'est simulé : sans PRF, l'option n'est pas proposée. */
async function faceAvailable() {
  try {
    if (!window.PublicKeyCredential || !PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) return false;
    if (!(await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())) return false;
    if (PublicKeyCredential.getClientCapabilities) { const c = await PublicKeyCredential.getClientCapabilities(); if (c && c['extension:prf'] === false) return false; }
    return true;
  } catch (e) { return false; }
}
async function prfGet(credId, salt) {
  const a = await navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: credId }], userVerification: 'required', timeout: 60000, extensions: { prf: { eval: { first: salt } } } } });
  const r = (a.getClientExtensionResults() || {}).prf;
  if (!r || !r.results || !r.results.first) throw new Error('noprf');
  return r.results.first;
}
async function enrollFace() {
  const salt = rnd(32);
  const cred = await navigator.credentials.create({ publicKey: {
    rp: { name: 'Atelier' }, user: { id: rnd(16), name: 'Coffre photo', displayName: 'Coffre photo Atelier' }, challenge: rnd(32),
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'required', userVerification: 'required' },
    timeout: 60000, extensions: { prf: { eval: { first: salt } } } } });
  const ext = (cred.getClientExtensionResults() || {}).prf;
  if (!ext || ext.enabled === false) throw new Error('noprf');
  const credId = new Uint8Array(cred.rawId);
  const out = (ext.results && ext.results.first) || await prfGet(credId, salt);
  return { credId, salt, w: await wrap(MK, await prfKey(out)) };
}

/* ---------------------------------------------------------
   État et verrouillage
   --------------------------------------------------------- */
let MK = null;            // clé maîtresse : en mémoire seulement coffre ouvert
let PH = [];              // métadonnées chiffrées des photos
let TH = {}, FULL = {};   // URL locales des images déchiffrées
let urls = [];
let idleT = null, picking = 0, hiddenAt = 0;
let root = null, screen = '';
let cam = { pose: 'face', timer: 10, ghost: true, facing: 'user', shot: null, from: 'cam', date: dayStr() };
let stream = null;
let cmp = { pose: 'face', a: null, b: null };

const isOpen = () => root && root.classList.contains('on');
function mkurl(buf) { const u = URL.createObjectURL(new Blob([buf], { type: 'image/jpeg' })); urls.push(u); return u; }
function lock() {
  MK = null; stopCam(); clearTimeout(idleT); clearInterval(countT);
  urls.forEach(u => URL.revokeObjectURL(u)); urls = []; TH = {}; FULL = {}; PH = []; cam.shot = null;
  if (isOpen()) renderLock(false);
}
function poke() { clearTimeout(idleT); if (MK) idleT = setTimeout(() => { if (MK) { lock(); toast('Coffre verrouillé après 3 minutes sans activité'); } }, AUTOLOCK); }
document.addEventListener('visibilitychange', () => {
  if (!root) return;
  if (document.hidden) {
    root.classList.add('veil');                 // masque les photos dans l'aperçu des apps
    if (picking) { hiddenAt = Date.now(); return; } // l'appareil photo d'iOS est ouvert par-dessus
    if (MK) lock();
  } else {
    if (picking && hiddenAt && Date.now() - hiddenAt > 60000) { picking = 0; lock(); }
    root.classList.remove('veil');
  }
});
window.addEventListener('pagehide', () => { if (MK && !picking) lock(); });

/* ---------------------------------------------------------
   Ouverture, fermeture, carte dans Progrès
   --------------------------------------------------------- */
function ensureRoot() {
  if (root) return root;
  root = document.createElement('div'); root.id = 'vault'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
  document.body.appendChild(root);
  root.addEventListener('pointerdown', poke, { passive: true });
  document.addEventListener('keydown', e => { if (isOpen() && screen === 'pin' && pinKeyHandler) pinKeyHandler(e); });
  return root;
}
async function open() {
  if (!SUB || !window.indexedDB) { toast('Ce navigateur ne permet pas le chiffrement local'); return; }
  ensureRoot(); root.classList.add('on'); document.documentElement.classList.add('vaultopen');
  const cfg = await getCfg().catch(() => null);
  if (!cfg) return renderIntro();
  if (MK) return renderGallery();
  renderLock(true);
}
function close() {
  if (root) root.classList.remove('on');
  lock(); if (!root) return;
  document.documentElement.classList.remove('vaultopen'); root.innerHTML = ''; screen = '';
  refreshCard();
}
let cardEl = null;
async function card(el) {
  cardEl = el; if (!el) return;
  let cfg = null, meta = [];
  try { cfg = await getCfg(); if (cfg) meta = await metaList(); } catch (e) { }
  const days = [...new Set(meta.map(m => m.d))].sort();
  const last = days[days.length - 1];
  const sub = !cfg ? 'Chiffrées sur ton iPhone, visibles seulement avec ton code'
    : !days.length ? 'Coffre prêt · aucune photo pour l\'instant'
    : `${days.length} séance${days.length > 1 ? 's' : ''} photo · ${nextLabel(last, true)}`;
  el.innerHTML = `<button class="vcard" type="button"><span class="vlock">${IC.lock}</span><span class="sp"><b>Photos privées</b><span>${sub}</span></span>${IC.chev}</button>`;
  el.firstChild.onclick = open;
}
const refreshCard = () => { if (cardEl && document.body.contains(cardEl)) card(cardEl); };
function nextLabel(last, short) {
  if (!last) return short ? 'première séance à faire' : 'Face, profil et dos : deux minutes avec le retardateur';
  const n = CADENCE - daysSince(last);
  if (n <= 0) return short ? 'c\'est le moment d\'en refaire' : 'C\'est le bon moment pour une nouvelle séance photo';
  return short ? `prochaine dans ${n} j` : `Prochaine séance conseillée dans ${n} jour${n > 1 ? 's' : ''}`;
}

/* ---------------------------------------------------------
   Clavier à code
   --------------------------------------------------------- */
let pinKeyHandler = null;
function pinScreen({ title, sub, onDone, left = '', back = 'close', foot = '' }) {
  screen = 'pin';
  root.innerHTML = `<div class="vwrap vpin">
    <div class="vbar">${back ? `<button class="vic" data-a="${back}" aria-label="${back === 'close' ? 'Fermer' : 'Retour'}">${back === 'close' ? IC.x : IC.back}</button>` : '<span></span>'}<span></span></div>
    <div class="pinhead"><div class="vbadge">${IC.lock}</div><h1>${title}</h1><p>${sub}</p></div>
    <div class="dots">${'<i></i>'.repeat(6)}</div><div class="pmsg" aria-live="polite"></div>
    <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<span class="kl">${left}</span><button data-k="0">0</button><button class="kdel" data-k="del" aria-label="Effacer">${IC.del}</button></div>
    <div class="pfoot">${foot}</div></div>`;
  let buf = '', busy = false;
  const dots = $$('.dots i', root), msg = $('.pmsg', root);
  const draw = () => dots.forEach((d, i) => d.classList.toggle('on', i < buf.length));
  const press = async k => {
    if (busy) return;
    if (k === 'del') { buf = buf.slice(0, -1); draw(); return; }
    if (buf.length >= 6) return;
    buf += k; draw(); msg.textContent = '';
    if (buf.length === 6) {
      busy = true; root.classList.add('busy');
      const r = await onDone(buf).catch(() => 'Erreur inattendue, réessaie');
      root.classList.remove('busy');
      if (r !== true && screen === 'pin') { msg.textContent = r || ''; const d = $('.dots', root); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake'); buf = ''; draw(); busy = false; }
    }
  };
  $$('[data-k]', root).forEach(b => b.onclick = () => press(b.dataset.k));
  pinKeyHandler = e => { if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); };
  bindCommon();
  return { msg: t => { msg.textContent = t; } };
}
const weak = p => /^(\d)\1{5}$/.test(p) || '0123456789012'.includes(p) || '9876543210987'.includes(p);

/* ---------------------------------------------------------
   Création, déverrouillage
   --------------------------------------------------------- */
function renderIntro() {
  screen = 'intro';
  root.innerHTML = `<div class="vwrap">
    <div class="vbar"><button class="vic" data-a="close" aria-label="Fermer">${IC.x}</button><span></span></div>
    <div class="vhero"><div class="vbadge big">${IC.lock}</div><h1>Photos privées</h1><p>Prends-toi en photo toutes les deux semaines, dans les mêmes conditions, et compare. C'est souvent plus parlant que la balance.</p></div>
    <div class="vlist">
      <div><b>Uniquement sur ton iPhone</b><span>Rien n'est envoyé sur Internet ni sur GitHub, et rien ne va dans l'app Photos.</span></div>
      <div><b>Chiffrées</b><span>Chaque photo est chiffrée (AES 256 bits) avec une clé que seul ton code peut ouvrir.</span></div>
      <div><b>Verrouillage automatique</b><span>Le coffre se referme dès que tu quittes l'appli ou après 3 minutes sans geste.</span></div>
      <div><b>Un code que toi seul connais</b><span>Il n'existe aucun moyen de le récupérer : si tu l'oublies, les photos sont perdues. Note-le dans ton gestionnaire de mots de passe.</span></div>
    </div>
    <button class="vbtn" data-a="create">Créer mon code</button>
    <button class="vlink" data-a="restore">Restaurer une sauvegarde de photos</button>
    <input type="file" id="vRestF" accept=".json,application/json" hidden>
  </div>`;
  bindCommon();
}
function renderCreate(err) {
  pinScreen({ title: 'Choisis ton code', sub: '6 chiffres. Évite ta date de naissance et les suites simples.', onDone: async p => {
    if (weak(p)) return 'Trop facile à deviner, choisis-en un autre';
    pinScreen({ title: 'Confirme ton code', sub: 'Tape-le une seconde fois.', onDone: async q => {
      if (q !== p) { renderCreate(); setTimeout(() => toast('Les deux codes ne correspondent pas'), 50); return true; }
      await createVault(p); return true;
    } });
    return true;
  } });
  if (err) toast(err);
}
async function createVault(pin) {
  const salt = rnd(16);
  MK = await SUB.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  const cfg = { v: 1, salt, iter: ITER, wrap: await wrap(MK, await pinKey(pin, salt, ITER)), fails: 0, until: 0, created: Date.now() };
  await putCfg(cfg);
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) { }
  poke();
  if (await faceAvailable()) return renderFaceOffer();
  renderGallery(); toast('Coffre créé');
}
function renderFaceOffer() {
  screen = 'face';
  root.innerHTML = `<div class="vwrap">
    <div class="vbar"><span></span><span></span></div>
    <div class="vhero"><div class="vbadge big">${IC.face}</div><h1>Ouvrir avec Face ID ?</h1><p>Face ID ouvrira le coffre plus vite. Ton code reste valable en secours. iOS va te proposer d'enregistrer une clé d'accès « Atelier » : accepte-la.</p></div>
    <button class="vbtn" data-a="enroll">Activer Face ID</button>
    <button class="vlink" data-a="gallery">Plus tard</button></div>`;
  bindCommon();
}
async function doEnroll(after) {
  try {
    const f = await enrollFace(); const cfg = await getCfg(); cfg.face = f; await putCfg(cfg);
    toast('Face ID activé'); after();
  } catch (e) {
    if (e && e.name === 'NotAllowedError') { toast('Activation annulée'); return; }
    toast('Face ID ne fournit pas de clé de chiffrement ici. Le code reste ton accès.');
    after();
  }
}
async function renderLock(auto) {
  const cfg = await getCfg().catch(() => null); if (!cfg) return renderIntro();
  const face = !!cfg.face;
  pinScreen({ title: 'Photos privées', sub: 'Entre ton code pour ouvrir le coffre.',
    left: face ? `<button class="kface" data-a="faceid" aria-label="Face ID">${IC.face}</button>` : '',
    foot: '<button class="vlink sm" data-a="forgot">Code oublié ?</button>',
    onDone: tryPin });
  if (auto && face) setTimeout(tryFace, 80);
}
async function tryPin(pin) {
  const cfg = await getCfg(); const now = Date.now();
  if (cfg.until && now < cfg.until) return `Trop d'essais. Réessaie dans ${Math.ceil((cfg.until - now) / 1000)} s`;
  try {
    MK = await unwrap(cfg.wrap, await pinKey(pin, cfg.salt, cfg.iter));
  } catch (e) {
    cfg.fails = (cfg.fails || 0) + 1;
    if (cfg.fails >= 5) cfg.until = now + 30000 * 2 ** Math.min(6, cfg.fails - 5);
    await putCfg(cfg);
    return cfg.fails >= 5 ? `Code incorrect. Patiente ${Math.ceil((cfg.until - now) / 1000)} s` : 'Code incorrect';
  }
  if (cfg.fails || cfg.until) { cfg.fails = 0; cfg.until = 0; await putCfg(cfg); }
  await afterUnlock(); return true;
}
async function tryFace() {
  try {
    const cfg = await getCfg(); const f = cfg.face; if (!f) return;
    MK = await unwrap(f.w, await prfKey(await prfGet(f.credId, f.salt)));
    await afterUnlock();
  } catch (e) { if (e && e.name !== 'NotAllowedError' && screen === 'pin') toast('Face ID indisponible, utilise ton code'); }
}
async function afterUnlock() { poke(); await loadAll(); renderGallery(); }
function renderForgot() {
  screen = 'forgot';
  root.innerHTML = `<div class="vwrap">
    <div class="vbar"><button class="vic" data-a="lock" aria-label="Retour">${IC.back}</button><span></span></div>
    <div class="vhero"><div class="vbadge big warn">${IC.lock}</div><h1>Code oublié</h1><p>Sans ton code, les photos sont illisibles, y compris pour moi : c'est exactement ce qui les protège. Si tu as une sauvegarde de photos et son code, tu pourras la restaurer après.</p></div>
    <button class="vbtn danger" data-a="wipe">Tout effacer et recréer un coffre</button></div>`;
  bindCommon();
}

/* ---------------------------------------------------------
   Galerie et comparaison
   --------------------------------------------------------- */
async function loadAll() {
  PH = (await allPhotos()).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : b.t - a.t);
  for (const p of PH) if (!TH[p.id]) { try { TH[p.id] = mkurl(await dec(p.tiv, p.thumb, p)); } catch (e) { TH[p.id] = ''; } }
  saveIdx().catch(() => { });
}
async function full(p) { if (!FULL[p.id]) FULL[p.id] = mkurl(await dec(p.iv, p.img, p)); return FULL[p.id]; }
function sessions() {
  const m = {}; PH.forEach(p => { (m[p.d] = m[p.d] || {})[p.pose] = m[p.d][p.pose] || p; });
  return Object.keys(m).sort().reverse().map(d => ({ d, p: m[d] }));
}
async function renderGallery() {
  if (!MK) return renderLock(false);
  screen = 'gallery'; pinKeyHandler = null; clearInterval(countT); stopCam();
  if (!PH.length) await loadAll();
  const ss = sessions(); const last = ss[0] && ss[0].d;
  const due = !last || daysSince(last) >= CADENCE;
  root.innerHTML = `<div class="vwrap">
    <div class="vbar"><button class="vic" data-a="close" aria-label="Fermer et verrouiller">${IC.x}</button><div class="vttl">${IC.lock}<span>Photos privées</span></div><button class="vic" data-a="settings" aria-label="Réglages du coffre">${IC.gear}</button></div>
    <div class="vcta ${due ? 'due' : ''}"><div class="sp"><b>${last ? (last === dayStr() ? 'Séance photo du jour' : 'Nouvelle séance photo') : 'Ta première séance photo'}</b><span>${last === dayStr() ? 'Tu peux compléter ou refaire une pose' : nextLabel(last)}</span></div><button class="vbtn sm" data-a="shoot">${IC.cam} Prendre</button></div>
    <p class="vtip">Même endroit, même lumière, même heure, même tenue : c'est ce qui rend la comparaison honnête. Le calque de la photo précédente t'aide à te replacer pareil.</p>
    ${ss.length >= 2 ? '<h2 class="vh2">Avant, après</h2><div id="vCmp"></div>' : ''}
    <h2 class="vh2">Séances photo</h2>
    ${ss.length ? ss.map(s => `<div class="vsess"><div class="vdate"><b>${fmtDay(s.d)}</b><span>${s.d === dayStr() ? 'aujourd\'hui' : `il y a ${daysSince(s.d)} j`}</span></div>
      <div class="vthumbs">${POSES.map(([k, n]) => s.p[k] ? `<button class="vth" data-view="${s.p[k].id}"><img src="${TH[s.p[k].id]}" alt=""><em>${n}</em></button>` : `<span class="vth empty"><em>${n}</em></span>`).join('')}</div></div>`).join('')
      : '<div class="vempty">Aucune photo pour l\'instant. Pose ton iPhone à hauteur de poitrine, à 2 ou 3 mètres, et utilise le retardateur.</div>'}
    <div class="vfoot">${IC.lock} Chiffré sur cet iPhone · ${PH.length} photo${PH.length > 1 ? 's' : ''}</div>
  </div>`;
  bindCommon();
  $$('[data-view]', root).forEach(b => b.onclick = () => viewPhoto(b.dataset.view));
  if (ss.length >= 2) renderCompare();
}
async function renderCompare() {
  const el = $('#vCmp', root); if (!el) return;
  const ss = sessions(); const withPose = k => ss.filter(s => s.p[k]).map(s => s.d).sort();
  if (!withPose(cmp.pose).length) cmp.pose = (POSES.find(([k]) => withPose(k).length >= 1) || ['face'])[0];
  const ds = withPose(cmp.pose);
  if (!ds.includes(cmp.a)) cmp.a = ds[0];
  if (!ds.includes(cmp.b) || cmp.b === cmp.a) cmp.b = ds[ds.length - 1];
  const opt = sel => ds.map(d => `<option value="${d}" ${d === sel ? 'selected' : ''}>${fmtDay(d)}</option>`).join('');
  el.innerHTML = `<div class="vchips">${POSES.map(([k, n]) => `<button class="vchip ${k === cmp.pose ? 'on' : ''}" data-cp="${k}" ${withPose(k).length ? '' : 'disabled'}>${n}</button>`).join('')}</div>
    ${ds.length < 2 ? `<div class="vempty sm">Il faut deux séances avec la pose ${PNAME[cmp.pose].toLowerCase()} pour comparer.</div>` : `
    <div class="cmp" id="cmpBox"><img class="ca" alt=""><div class="cb"><img alt=""></div><div class="hdl"><i></i></div><span class="lab l">${fmtDay(cmp.a)}</span><span class="lab r">${fmtDay(cmp.b)}</span></div>
    <div class="vsel"><label>Avant<select data-cs="a">${opt(cmp.a)}</select></label><label>Après<select data-cs="b">${opt(cmp.b)}</select></label></div>
    <div class="vgap">${Math.round((parseDay(cmp.b) - parseDay(cmp.a)) / 864e5)} jours d'écart · fais glisser la poignée</div>`}`;
  $$('[data-cp]', el).forEach(b => b.onclick = () => { cmp.pose = b.dataset.cp; cmp.a = cmp.b = null; renderCompare(); });
  $$('[data-cs]', el).forEach(s => s.onchange = () => { cmp[s.dataset.cs] = s.value; renderCompare(); });
  if (ds.length < 2) return;
  const pick = d => ss.find(s => s.d === d).p[cmp.pose];
  const [ua, ub] = await Promise.all([full(pick(cmp.a)), full(pick(cmp.b))]);
  const box = $('#cmpBox', el); if (!box) return;
  $('.ca', box).src = ua; $('.cb img', box).src = ub;
  const set = f => { f = Math.max(0, Math.min(1, f)); $('.cb', box).style.clipPath = `inset(0 0 0 ${f * 100}%)`; $('.hdl', box).style.left = f * 100 + '%'; };
  set(.5);
  const mv = e => { const r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width); };
  box.onpointerdown = e => { box.setPointerCapture(e.pointerId); mv(e); box.onpointermove = mv; };
  box.onpointerup = box.onpointercancel = () => { box.onpointermove = null; };
}
async function viewPhoto(id) {
  const p = PH.find(x => x.id === id); if (!p) return;
  screen = 'view';
  root.innerHTML = `<div class="vwrap vview">
    <div class="vbar"><button class="vic" data-a="gallery" aria-label="Retour">${IC.back}</button><div class="vttl"><span>${PNAME[p.pose]} · ${fmtDay(p.d)}</span></div><button class="vic" data-a="delphoto" aria-label="Supprimer">${IC.trash}</button></div>
    <div class="vbig"><img alt="" src="${TH[p.id]}"></div></div>`;
  bindCommon({ delphoto: () => confirmDel(p) });
  const u = await full(p); const im = $('.vbig img', root); if (im) im.src = u;
}
function confirmDel(p) {
  const b = $('[data-a="delphoto"]', root);
  if (!b.classList.contains('arm')) { b.classList.add('arm'); toast('Touche encore pour supprimer définitivement'); setTimeout(() => b && b.classList.remove('arm'), 4000); return; }
  delPhoto(p.id).then(async () => { PH = PH.filter(x => x.id !== p.id); await saveIdx(); toast('Photo supprimée'); renderGallery(); });
}

/* ---------------------------------------------------------
   Prise de vue
   --------------------------------------------------------- */
function stopCam() { if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }
let countT = null;
const todayDone = () => new Set(PH.filter(p => p.d === dayStr()).map(p => p.pose));
async function ghostFor(pose) {
  const prev = PH.filter(p => p.pose === pose && p.d !== dayStr())[0] || PH.filter(p => p.pose === pose)[0];
  return prev ? full(prev) : null;
}
async function renderShoot(pose) {
  if (!MK) return renderLock(false);
  screen = 'shoot'; cam.shot = null; cam.from = 'cam'; cam.date = dayStr();
  if (pose) cam.pose = pose;
  const done = todayDone();
  root.innerHTML = `<div class="vwrap vshoot">
    <div class="vbar"><button class="vic" data-a="gallery" aria-label="Retour">${IC.back}</button><div class="vchips">${POSES.map(([k, n]) => `<button class="vchip ${k === cam.pose ? 'on' : ''} ${done.has(k) ? 'done' : ''}" data-pose="${k}">${n}</button>`).join('')}</div><span class="vic ghostless"></span></div>
    <div class="frame" id="vFrame">
      <video playsinline muted autoplay></video>
      <img class="ghost" alt="">
      <svg class="guides" viewBox="0 0 30 40" preserveAspectRatio="none"><path d="M15 0V40" /><path d="M0 3.2H30M0 38H30" class="hl"/></svg>
      <span class="gl t">tête</span><span class="gl b">pieds</span>
      <canvas class="shot"></canvas>
      <div class="count"></div><div class="flash"></div>
      <div class="camerr"></div>
    </div>
    <div class="camctl" id="vCtl">
      <div class="seg">${[0, 3, 10].map(t => `<button data-t="${t}" class="${cam.timer === t ? 'on' : ''}">${t ? t + ' s' : 'Direct'}</button>`).join('')}</div>
      <div class="shutrow"><button class="vic lt" data-a="ghost" aria-label="Calque">${IC.img}<em>Calque</em></button><button class="shutter" data-a="snap" aria-label="Prendre la photo"><i></i></button><button class="vic lt" data-a="flip" aria-label="Changer de caméra">${IC.flip}<em>Caméra</em></button></div>
    </div>
    <div class="camalt"><button class="vlink sm" data-a="native">Appareil photo d'iOS</button><button class="vlink sm" data-a="import">Importer une ancienne photo</button></div>
    <input type="file" id="vNat" accept="image/*" capture="user" hidden><input type="file" id="vImp" accept="image/*" hidden>
  </div>`;
  bindCommon();
  $$('[data-pose]', root).forEach(b => b.onclick = () => { cam.pose = b.dataset.pose; $$('[data-pose]', root).forEach(x => x.classList.toggle('on', x === b)); setGhost(); });
  $$('[data-t]', root).forEach(b => b.onclick = () => { cam.timer = +b.dataset.t; $$('[data-t]', root).forEach(x => x.classList.toggle('on', x === b)); });
  $('#vNat', root).onchange = e => fromFile(e, 'cam');
  $('#vImp', root).onchange = e => fromFile(e, 'import');
  setGhost(); startCam();
}
async function setGhost() {
  const f = $('#vFrame', root); if (!f) return;
  const g = $('.ghost', f); const u = cam.ghost ? await ghostFor(cam.pose) : null;
  f.classList.toggle('hasghost', !!u); g.src = u || ''; $('[data-a="ghost"]', root).classList.toggle('on', cam.ghost);
  f.classList.toggle('mirror', cam.facing === 'user');
}
async function startCam() {
  stopCam(); const f = $('#vFrame', root); if (!f) return;
  const v = $('video', f);
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nogum');
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: cam.facing, width: { ideal: 1920 }, height: { ideal: 1920 } } });
    if (screen !== 'shoot') { stopCam(); return; }
    v.srcObject = stream; await v.play().catch(() => { });
    f.classList.remove('nocam'); f.classList.toggle('mirror', cam.facing === 'user');
  } catch (e) {
    f.classList.add('nocam');
    $('.camerr', f).innerHTML = `<b>Caméra en direct indisponible</b><span>Utilise l'appareil photo d'iOS ci-dessous : la photo va directement dans le coffre, pas dans l'app Photos.</span>`;
  }
}
function snap() {
  const f = $('#vFrame', root); const v = $('video', f);
  if (!stream || !v.videoWidth) { pickNative(); return; }
  let n = cam.timer; clearInterval(countT);
  const c = $('.count', f);
  const fire = () => {
    if (screen !== 'shoot' || !f.isConnected || !stream) return;
    c.textContent = ''; beep(1320, .18, .3);
    const vw = v.videoWidth, vh = v.videoHeight; let sw = vw, sh = vh;
    if (vw / vh > 3 / 4) sw = Math.round(vh * 3 / 4); else sh = Math.round(vw * 4 / 3);
    const sx = (vw - sw) / 2, sy = (vh - sh) / 2;
    const H = Math.min(1600, sh), W = Math.round(H * 3 / 4);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    if (cam.facing === 'user') { x.translate(W, 0); x.scale(-1, 1); }
    x.drawImage(v, sx, sy, sw, sh, 0, 0, W, H);
    $('.flash', f).classList.remove('go'); void f.offsetWidth; $('.flash', f).classList.add('go');
    review(cv);
  };
  if (!n) return fire();
  c.textContent = n; beep(880, .1, .25);
  countT = setInterval(() => { n--; if (n <= 0) { clearInterval(countT); fire(); } else { c.textContent = n; beep(880, .1, .25); if (n <= 3) say(String(n)); } }, 1000);
}
function pickNative() { picking = 1; hiddenAt = 0; const i = $('#vNat', root); i.setAttribute('capture', cam.facing === 'user' ? 'user' : 'environment'); i.value = ''; i.click(); }
async function fromFile(e, from) {
  picking = 0; const file = e.target.files && e.target.files[0]; e.target.value = '';
  if (!file || !MK) return;
  try {
    const u = URL.createObjectURL(file); const im = new Image(); im.src = u; await im.decode();
    const s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
    const cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * s); cv.height = Math.round(im.naturalHeight * s);
    cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
    cam.from = from; review(cv);
  } catch (err) { toast('Impossible de lire cette image'); }
}
function review(cv) {
  stopCam(); clearInterval(countT); cam.shot = cv;
  const f = $('#vFrame', root); f.classList.add('reviewing'); f.classList.remove('mirror');
  const sc = $('.shot', f); sc.width = cv.width; sc.height = cv.height; sc.getContext('2d').drawImage(cv, 0, 0);
  $('#vCtl', root).innerHTML = `${cam.from === 'import' ? `<label class="vdatein">Date de la photo<input type="date" id="vDate" value="${cam.date}" max="${dayStr()}"></label>` : ''}
    <div class="vrow2"><button class="vbtn ghostb" data-a="retake">Reprendre</button><button class="vbtn" data-a="keep">Garder · ${PNAME[cam.pose]}</button></div>`;
  $('.camalt', root).innerHTML = cam.from === 'import' ? '<p class="vtip">Pense à supprimer ensuite l\'original de l\'app Photos si tu veux qu\'il ne reste que dans le coffre.</p>' : '';
  bindCommon();
}
async function keep() {
  if (!cam.shot || !MK) return;
  const d = cam.from === 'import' ? (($('#vDate', root) || {}).value || dayStr()) : dayStr();
  const btn = $('[data-a="keep"]', root); btn.disabled = true; btn.textContent = 'Chiffrement…';
  try {
    await savePhoto(cam.shot, cam.pose, d);
    PH = []; await loadAll();
    const done = todayDone(); const next = POSES.find(([k]) => !done.has(k));
    toast(`${PNAME[cam.pose]} enregistrée dans le coffre`);
    if (cam.from !== 'import' && next) return renderShoot(next[0]);
    renderGallery();
  } catch (e) { btn.disabled = false; btn.textContent = 'Réessayer'; toast('Enregistrement impossible : stockage plein ?'); }
}
const toBuf = (cv, q) => new Promise((res, rej) => cv.toBlob(b => b ? b.arrayBuffer().then(res, rej) : rej(new Error('blob')), 'image/jpeg', q));
async function savePhoto(cv, pose, d) {
  const p = { id: uid(), d, t: Date.now(), pose, w: cv.width, h: cv.height };
  const tw = 360, th = Math.round(cv.height * tw / cv.width);
  const tc = document.createElement('canvas'); tc.width = tw; tc.height = th; tc.getContext('2d').drawImage(cv, 0, 0, tw, th);
  const [a, b] = await Promise.all([toBuf(cv, .86), toBuf(tc, .72)]);
  const e1 = await enc(a, p), e2 = await enc(b, p);
  Object.assign(p, { iv: e1.iv, img: e1.ct, tiv: e2.iv, thumb: e2.ct });
  await putPhoto(p);
  // une seule photo par pose et par jour : la nouvelle remplace l'ancienne
  for (const o of PH) if (o.d === d && o.pose === pose && o.id !== p.id) await delPhoto(o.id);
}

/* ---------------------------------------------------------
   Réglages, sauvegarde, restauration
   --------------------------------------------------------- */
async function renderSettings() {
  screen = 'settings';
  const cfg = await getCfg(); const fa = await faceAvailable();
  root.innerHTML = `<div class="vwrap">
    <div class="vbar"><button class="vic" data-a="gallery" aria-label="Retour">${IC.back}</button><div class="vttl"><span>Réglages du coffre</span></div><span class="vic ghostless"></span></div>
    <div class="vgroup">
      ${cfg.face ? `<button class="vrowb" data-a="faceoff"><span class="sp"><b>Face ID activé</b><span>Touche pour le désactiver. Le code reste valable.</span></span></button>`
        : fa ? `<button class="vrowb" data-a="faceon"><span class="sp"><b>Activer Face ID</b><span>Ouvre le coffre d'un regard. Le code reste ton accès de secours.</span></span>${IC.chev}</button>` : `<div class="vrowb dim"><span class="sp"><b>Face ID</b><span>Indisponible ici : il faut iOS 18 et l'appli lancée depuis l'écran d'accueil.</span></span></div>`}
      <button class="vrowb" data-a="chpin"><span class="sp"><b>Changer de code</b><span>Les photos ne sont pas rechiffrées, seule la serrure change.</span></span>${IC.chev}</button>
    </div>
    <div class="vgroup">
      <button class="vrowb" data-a="backup"><span class="sp"><b>Sauvegarder les photos</b><span>Fichier chiffré, illisible sans ton code. Range-le dans Fichiers ou iCloud Drive : iOS peut effacer les données d'une appli web.</span></span>${IC.chev}</button>
      <button class="vrowb" data-a="restore"><span class="sp"><b>Restaurer une sauvegarde</b><span>Ajoute les photos d'un fichier de sauvegarde, avec son code.</span></span>${IC.chev}</button>
      <input type="file" id="vRestF" accept=".json,application/json" hidden>
    </div>
    <div class="vgroup"><button class="vrowb danger" data-a="wipe"><span class="sp"><b>Tout effacer</b><span>Supprime définitivement le coffre et toutes les photos de cet iPhone.</span></span></button></div>
    <p class="vtip">Les photos ne sont pas incluses dans la sauvegarde générale d'Atelier (onglet Progrès). Elles ont leur propre sauvegarde chiffrée.</p>
  </div>`;
  bindCommon();
}
function renderChangePin() {
  pinScreen({ title: 'Nouveau code', sub: '6 chiffres.', back: 'settings', onDone: async p => {
    if (weak(p)) return 'Trop facile à deviner, choisis-en un autre';
    pinScreen({ title: 'Confirme le nouveau code', sub: 'Tape-le une seconde fois.', back: 'settings', onDone: async q => {
      if (q !== p) { renderChangePin(); setTimeout(() => toast('Les deux codes ne correspondent pas'), 50); return true; }
      const cfg = await getCfg(); const salt = rnd(16);
      cfg.salt = salt; cfg.iter = ITER; cfg.wrap = await wrap(MK, await pinKey(p, salt, ITER)); cfg.fails = 0; cfg.until = 0;
      await putCfg(cfg); toast('Code changé'); renderSettings(); return true;
    } });
    return true;
  } });
}
function b64(buf) { const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
function unb64(s) { const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
async function backup() {
  const cfg = await getCfg(); const ph = await allPhotos();
  const data = { type: 'atelier-coffre', v: 1, created: new Date().toISOString(), iter: cfg.iter, salt: b64(cfg.salt), wrap: { iv: b64(cfg.wrap.iv), ct: b64(cfg.wrap.ct) },
    photos: ph.map(p => ({ id: p.id, d: p.d, t: p.t, pose: p.pose, w: p.w, h: p.h, iv: b64(p.iv), img: b64(p.img), tiv: b64(p.tiv), thumb: b64(p.thumb) })) };
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const name = `atelier-photos-${dayStr()}.json`;
  try {
    const f = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { picking = 1; await navigator.share({ files: [f], title: 'Sauvegarde chiffrée des photos' }); picking = 0; toast('Sauvegarde chiffrée prête'); return; }
  } catch (e) { picking = 0; if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Sauvegarde chiffrée téléchargée');
}
function chooseRestore() { const i = $('#vRestF', root); picking = 1; hiddenAt = 0; i.value = ''; i.click(); }
async function restoreFile(e) {
  picking = 0; const f = e.target.files && e.target.files[0]; if (!f) return;
  let data; try { data = JSON.parse(await f.text()); } catch (err) { toast('Fichier illisible'); return; }
  if (!data || data.type !== 'atelier-coffre' || !Array.isArray(data.photos)) { toast('Ce fichier n\'est pas une sauvegarde de photos Atelier'); return; }
  pinScreen({ title: 'Code de la sauvegarde', sub: `${data.photos.length} photo${data.photos.length > 1 ? 's' : ''} du ${String(data.created || '').slice(0, 10).split('-').reverse().join('/')}. Entre le code utilisé à ce moment-là.`, onDone: async pin => {
    let bk; const bsalt = unb64(data.salt);
    try { bk = await unwrap({ iv: unb64(data.wrap.iv), ct: unb64(data.wrap.ct) }, await pinKey(pin, bsalt, data.iter || ITER)); } catch (err) { return 'Code incorrect pour cette sauvegarde'; }
    const rows = data.photos.map(p => Object.assign({}, p, { iv: unb64(p.iv), img: unb64(p.img), tiv: unb64(p.tiv), thumb: unb64(p.thumb) }));
    const cfg = await getCfg().catch(() => null);
    if (!cfg) {
      await putCfg({ v: 1, salt: bsalt, iter: data.iter || ITER, wrap: { iv: unb64(data.wrap.iv), ct: unb64(data.wrap.ct) }, fails: 0, until: 0, created: Date.now() });
      for (const p of rows) await putPhoto(p);
      MK = bk; PH = []; await afterUnlock(); toast(`${rows.length} photos restaurées. Ton code est celui de la sauvegarde.`); return true;
    }
    const have = new Set((await allPhotos()).map(p => p.id)); let n = 0;
    for (const p of rows) {
      if (have.has(p.id)) continue;
      const a = await dec(p.iv, p.img, p, bk), b = await dec(p.tiv, p.thumb, p, bk);
      const e1 = await enc(a, p), e2 = await enc(b, p);
      await putPhoto(Object.assign({}, p, { iv: e1.iv, img: e1.ct, tiv: e2.iv, thumb: e2.ct })); n++;
    }
    PH = []; await loadAll(); renderGallery(); toast(n ? `${n} photo${n > 1 ? 's' : ''} ajoutée${n > 1 ? 's' : ''}` : 'Ces photos sont déjà dans le coffre'); return true;
  }, back: MK ? 'settings' : 'intro' });
}
function armWipe(btn) {
  const lab = $('b', btn) || btn;
  if (!btn.classList.contains('arm')) {
    const old = lab.textContent; btn.classList.add('arm'); lab.textContent = 'Touche encore : effacement définitif';
    setTimeout(() => { if (btn.isConnected && btn.classList.contains('arm')) { btn.classList.remove('arm'); lab.textContent = old; } }, 5000);
    return;
  }
  wipeAll().then(() => { MK = null; PH = []; TH = {}; FULL = {}; toast('Coffre effacé'); renderIntro(); });
}
/* ---------------------------------------------------------
   Actions
   --------------------------------------------------------- */
function bindCommon(extra = {}) {
  const A = {
    close, lock: () => renderLock(false), gallery: renderGallery, settings: renderSettings, intro: renderIntro,
    create: () => renderCreate(), restore: chooseRestore, forgot: renderForgot, faceid: tryFace,
    enroll: () => doEnroll(() => renderGallery()), faceon: () => doEnroll(() => renderSettings()),
    faceoff: async () => { const c = await getCfg(); delete c.face; await putCfg(c); toast('Face ID désactivé. Tu peux supprimer la clé « Atelier » dans l\'app Mots de passe.'); renderSettings(); },
    chpin: renderChangePin, backup, shoot: () => { const n = POSES.find(([k]) => !todayDone().has(k)); renderShoot(n ? n[0] : 'face'); },
    snap, native: pickNative, import: () => { picking = 1; hiddenAt = 0; $('#vImp', root).click(); },
    flip: () => { cam.facing = cam.facing === 'user' ? 'environment' : 'user'; startCam(); },
    ghost: () => { cam.ghost = !cam.ghost; setGhost(); },
    retake: () => renderShoot(cam.pose), keep,
    ...extra,
  };
  const rf = $('#vRestF', root); if (rf) rf.onchange = restoreFile;
  $$('[data-a]', root).forEach(b => { const k = b.dataset.a; if (b.dataset.a === 'wipe') b.onclick = () => armWipe(b); else if (A[k]) b.onclick = () => A[k](); });
}

window.Vault = { open, close, card, isOpen, _test: { getCfg, allPhotos, lock: () => lock(), unlocked: () => !!MK } };
})();

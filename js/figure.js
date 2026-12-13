/* Atelier · personnage animé des tutos
   Un petit squelette 2D : chaque pose est une liste d'angles.
   pose = [mode, rootX, rootY, shin, thigh, torso, ua, fa, (foot)]
   mode 0 : racine à la cheville (debout) · 1 : racine à la hanche · 2 : racine à la main
   Angles en degrés, y vers le bas, personnage tourné vers la droite.
   shin = genou vers cheville, thigh = hanche vers genou, torso = hanche vers épaule,
   ua = épaule vers coude, fa = coude vers main.

   Pédagogie (mode « detail ») :
   - le rythme suit le tempo de l'exercice : phase lente (excentrique), pause, phase dynamique
   - les muscles qui travaillent s'allument en jaune fluo, plus fort pendant l'effort
   - la trajectoire de la charge est tracée en pointillés, avec une flèche de sens
   - la position de départ reste en filigrane pour visualiser l'amplitude
   - des repères (dos plat, profondeur, alignement) apparaissent à la position clé */
(function () {
  const L = { shin: 36, thigh: 38, torso: 46, ua: 26, fa: 26, neck: 9, head: 10, foot: 13 };
  const R = Math.PI / 180;
  const dir = a => [Math.cos(a * R), Math.sin(a * R)];
  const add = (p, a, len, s = 1) => { const d = dir(a); return [p[0] + s * d[0] * len, p[1] + s * d[1] * len]; };
  const f1 = n => n.toFixed(1);

  function joints(p) {
    const [m, x, y, shin, thigh, torso, ua, fa] = p;
    let ank, knee, hip, sh, elb, hand;
    if (m === 0) {
      ank = [x, y]; knee = add(ank, shin, L.shin, -1); hip = add(knee, thigh, L.thigh, -1);
      sh = add(hip, torso, L.torso); elb = add(sh, ua, L.ua); hand = add(elb, fa, L.fa);
    } else if (m === 1) {
      hip = [x, y]; knee = add(hip, thigh, L.thigh); ank = add(knee, shin, L.shin);
      sh = add(hip, torso, L.torso); elb = add(sh, ua, L.ua); hand = add(elb, fa, L.fa);
    } else {
      hand = [x, y]; elb = add(hand, fa, L.fa, -1); sh = add(elb, ua, L.ua, -1);
      hip = add(sh, torso, L.torso, -1); knee = add(hip, thigh, L.thigh); ank = add(knee, shin, L.shin);
    }
    const neck = add(sh, torso, L.neck * .55);
    const head = add(sh, torso, L.neck + L.head * .8);
    const toe = add(ank, shin - 90 + (p[8] || 0), L.foot);
    return { ank, knee, hip, sh, elb, hand, neck, head, toe, torso, shin, thigh, ua, fa };
  }

  const lerp = (a, b, t) => a + (b - a) * t;
  function lerpAng(a, b, t) { let d = ((b - a + 540) % 360) - 180; return a + d * t; }
  function mix(pa, pb, t) {
    const o = [pa[0]];
    for (let i = 1; i < 3; i++) o.push(lerp(pa[i], pb[i], t));
    for (let i = 3; i < 8; i++) o.push(lerpAng(pa[i], pb[i], t));
    if (pa.length > 8 || pb.length > 8) o.push(lerp(pa[8] || 0, pb[8] || 0, t));
    return o;
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // Palette du personnage
  const INK = '#0E0F1A', SKIN = '#F6B48C', SKIN2 = '#D98C68', SHORT = '#15163A', SHORT2 = '#34366E', HAIR = '#1B1414',
    SHOE = '#C6FF00', SHOE2 = '#93BD00', BAND = '#FF1F8E', GLOW = '#E8FF00';
  const OUT = 1.8; // épaisseur du contour façon sticker
  const ln = (a, b, c, w) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const seg = (a, b, c, w) => ln(a, b, INK, w + OUT * 2) + ln(a, b, c, w);
  const dot = (p, r, c, o = 1) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${c}" opacity="${o}"/>`;
  function shade(hex, k = .72) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    r = Math.round(r * k); g = Math.round(g * k); b = Math.round(b * k);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------- décor et matériel ---------- */
  function props(ex, JA, JB, floorY) {
    let s = '';
    const pr = ex.pr || 'floor';
    const metal = '#A3A8C8', dark = '#26284F', pad = '#4B4FA0';
    s += `<rect x="-60" y="${floorY}" width="320" height="3" rx="1.5" fill="#DADBEA"/>`;
    if (pr === 'benchflat' || pr === 'benchincline' || pr === 'benchback') {
      const h = JA.hip, sh = JA.sh;
      if (pr === 'benchincline') {
        const a = [h[0] + 6, h[1] + 9], b = [sh[0] + 4, sh[1] + 9];
        s += ln(a, b, pad, 9) + ln([h[0] + 14, h[1] + 9], [h[0] - 6, h[1] + 9], pad, 9);
        s += ln([h[0] + 4, h[1] + 12], [h[0] + 4, floorY], dark, 4) + ln([lerp(h[0], sh[0], .6), lerp(h[1], sh[1], .6) + 12], [lerp(h[0], sh[0], .6), floorY], dark, 4);
      } else if (pr === 'benchback') {
        const top = Math.min(JA.sh[1], JB.sh[1]) + 7, x = JA.sh[0];
        s += `<rect x="${x - 34}" y="${top}" width="44" height="9" rx="4" fill="${pad}"/>` + ln([x - 26, top + 8], [x - 26, floorY], dark, 4) + ln([x, top + 8], [x, floorY], dark, 4);
      } else {
        const y = Math.max(h[1], sh[1]) + 8;
        const x1 = Math.min(h[0], sh[0]) - 8, x2 = Math.max(h[0], sh[0]) + 12;
        s += `<rect x="${f1(x1)}" y="${f1(y - 4)}" width="${f1(x2 - x1)}" height="9" rx="4" fill="${pad}"/>` + ln([x1 + 10, y + 4], [x1 + 10, floorY], dark, 4) + ln([x2 - 10, y + 4], [x2 - 10, floorY], dark, 4);
      }
    }
    if (pr === 'seat' || pr === 'latseat' || pr === 'rowseat' || pr === 'presseat') {
      const h = JA.hip, y = h[1] + 8;
      if (pr === 'presseat') {
        const d = dir(JA.torso), n = [-d[1], d[0]], off = n[1] > 0 ? 1 : -1;
        const a = [h[0] + n[0] * 9 * off, h[1] + n[1] * 9 * off], b = [JA.sh[0] + n[0] * 9 * off, JA.sh[1] + n[1] * 9 * off];
        s += ln(a, b, pad, 9) + ln([h[0], h[1] + 10], [h[0], floorY], dark, 5) + ln([b[0], b[1] + 4], [b[0], floorY], dark, 4);
      } else {
        s += `<rect x="${f1(h[0] - 18)}" y="${f1(y - 3)}" width="30" height="8" rx="4" fill="${pad}"/>` + ln([h[0] - 4, y + 4], [h[0] - 4, floorY], dark, 5);
        if (pr === 'rowseat') s += ln([h[0] - 18, y - 2], [h[0] - 24, y - 34], pad, 8);
      }
    }
    if (pr === 'pullupbar') s += ln([JA.hand[0] - 40, JA.hand[1]], [JA.hand[0] + 40, JA.hand[1]], metal, 4) + ln([JA.hand[0] - 40, JA.hand[1]], [JA.hand[0] - 40, floorY], dark, 4);
    if (pr === 'mat') s += `<rect x="-10" y="${floorY - 3}" width="220" height="4" rx="2" fill="#7CFFC4"/>`;
    return s;
  }
  function cables(ex, J) {
    const eq = ex.eq || 'none', h = J.hand;
    if (eq === 'cable' || eq === 'handle') { const an = ex.an || [100, 30]; return `<line x1="${an[0]}" y1="${an[1]}" x2="${f1(h[0])}" y2="${f1(h[1])}" stroke="#9AA0C6" stroke-width="1.6"/>` + dot(an, 4, '#26284F'); }
    if (eq === 'latbar') return `<line x1="${f1(h[0])}" y1="-40" x2="${f1(h[0])}" y2="${f1(h[1])}" stroke="#9AA0C6" stroke-width="1.6"/>`;
    return '';
  }
  const plate = (p, r = 15) => dot(p, r + OUT, INK) + dot(p, r, '#2A2C66') + dot(p, r * .62, '#3B3E86') + dot(p, 4, '#E8FF00');
  function barBack(J) { return add(add(J.sh, J.torso, 6), J.torso - 90, 9); }
  function inHand(ex, J) {
    const eq = ex.eq || 'none', h = J.hand;
    if (eq === 'bb') return plate(h);
    if (eq === 'bbhip') return plate(add(J.hip, J.torso + 90, 13), 13);
    if (eq === 'db' || eq === 'kb') return `<g transform="translate(${f1(h[0])} ${f1(h[1])}) rotate(${(J.fa || 0).toFixed(0)})"><rect x="-10" y="-2.5" width="20" height="5" rx="2.5" fill="${INK}"/><rect x="-12.5" y="-7.5" width="8" height="15" rx="2.5" fill="${INK}"/><rect x="4.5" y="-7.5" width="8" height="15" rx="2.5" fill="${INK}"/><rect x="-11" y="-6" width="5" height="12" rx="1.5" fill="#3B3E86"/><rect x="6" y="-6" width="5" height="12" rx="1.5" fill="#3B3E86"/></g>`;
    if (eq === 'handle' || eq === 'cable' || eq === 'latbar' || eq === 'grip') return `<rect x="${f1(h[0] - 7)}" y="${f1(h[1] - 2.5)}" width="14" height="5" rx="2.5" fill="${INK}"/>`;
    if (eq === 'sled') { const a = ex.toeSled ? J.toe : J.ank; const d = dir(J.shin + 90); return seg([a[0] - d[0] * 14 + 4, a[1] - d[1] * 14], [a[0] + d[0] * 14 + 4, a[1] + d[1] * 14], '#4B4FA0', 6); }
    if (eq === 'pad') return dot([J.ank[0] + 3, J.ank[1] - 4], 6 + OUT, INK) + dot([J.ank[0] + 3, J.ank[1] - 4], 6, '#4B4FA0');
    return '';
  }

  /* ---------- corps ---------- */
  function leg(J, far, o = [0, 0]) {
    const P = q => [q[0] + o[0], q[1] + o[1]];
    return seg(P(J.hip), P(J.knee), far ? SHORT2 : SHORT, 12) + seg(P(J.knee), P(J.ank), far ? SKIN2 : SKIN, 9) + seg(P(J.ank), P(J.toe), far ? SHOE2 : SHOE, 7);
  }
  function arm(J, shirt, far, o = [0, 0]) {
    const P = q => [q[0] + o[0], q[1] + o[1]];
    const skin = far ? SKIN2 : SKIN;
    return seg(P(J.sh), P(J.elb), far ? shade(shirt) : shirt, 9.5) + seg(P(J.elb), P(J.hand), skin, 8) + dot(P(J.hand), 4.6 + OUT, INK) + dot(P(J.hand), 4.6, skin);
  }
  function headSide(J) {
    const h = J.head, a = J.torso, face = dir(a + 90), up = dir(a), back = dir(a - 90);
    const eye = [h[0] + face[0] * 4.6 + up[0] * 1.6, h[1] + face[1] * 4.6 + up[1] * 1.6];
    const hc = [h[0] + back[0] * 2 + up[0] * 2.6, h[1] + back[1] * 2 + up[1] * 2.6];
    return dot(h, L.head + OUT, INK) + dot(h, L.head, SKIN) + dot(hc, L.head * .8, HAIR) + dot(eye, 1.6, HAIR) +
      ln(add(h, a - 90, 9.6), add(h, a + 90, 9.6), BAND, 3.4);
  }
  function headFront(h) {
    return dot(h, L.head + OUT, INK) + dot(h, L.head, SKIN) +
      `<path d="M${f1(h[0] - 10)} ${f1(h[1] - 1)} a10 10 0 0 1 20 0 q-10 -5 -20 0Z" fill="${HAIR}"/>` +
      ln([h[0] - 9.8, h[1] - 3], [h[0] + 9.8, h[1] - 3], BAND, 3.2) + dot([h[0] - 3.5, h[1] + 1.5], 1.4, HAIR) + dot([h[0] + 3.5, h[1] + 1.5], 1.4, HAIR) +
      `<path d="M${f1(h[0] - 3)} ${f1(h[1] + 5)} q3 2.4 6 0" stroke="${HAIR}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  }
  function farLegJ(ex, J, t) {
    if (!ex.fl) return J;
    const th = lerpAng(ex.fl.a[0], ex.fl.b[0], t), sh = lerpAng(ex.fl.a[1], ex.fl.b[1], t);
    const knee = add(J.hip, th, L.thigh), ank = add(knee, sh, L.shin);
    return { hip: J.hip, knee, ank, toe: add(ank, sh - 90, L.foot) };
  }

  /* ---------- muscles en surbrillance ---------- */
  function hlPaths(J, keys) {
    const out = [];
    const tFront = J.torso + 90, tBack = J.torso - 90;
    const off = (a, b, ang, d) => [add(a, ang, d), add(b, ang, d)];
    const P = (a, b, w) => out.push({ a, b, w });
    const C = (p, r) => out.push({ p, r });
    const tp = k => [lerp(J.hip[0], J.sh[0], k), lerp(J.hip[1], J.sh[1], k)];
    for (const k of keys) {
      if (k === 'thigh') P(...off(J.hip, J.knee, J.thigh - 90, 2), 7);
      if (k === 'hams') P(...off(J.hip, J.knee, J.thigh + 90, 2), 7);
      if (k === 'shin') P(...off(J.knee, J.ank, J.shin + 90, 1.5), 5.5);
      if (k === 'glute') C(add(J.hip, tBack, 4), 6.5);
      if (k === 'chest') P(...off(tp(.55), tp(.92), tFront, 5), 8);
      if (k === 'abs') P(...off(tp(.1), tp(.6), tFront, 5), 7);
      if (k === 'back') P(...off(tp(.35), tp(.92), tBack, 5), 8);
      if (k === 'lowback') P(...off(tp(.05), tp(.4), tBack, 5), 7);
      if (k === 'delt') C(J.sh, 6.5);
      if (k === 'ua') P(J.sh, J.elb, 6);
      if (k === 'fa') P(J.elb, J.hand, 5);
    }
    return out;
  }
  function hlSVG(list, k) {
    if (!list.length || k <= 0) return '';
    const g = list.map(x => x.p ? dot(x.p, x.r + 4, GLOW, .3 * k) + dot(x.p, x.r + 1.6, INK, .9 * k) : ln(x.a, x.b, GLOW, x.w + 7).replace('/>', ` opacity="${(.3 * k).toFixed(2)}"/>`) + ln(x.a, x.b, INK, x.w + 3).replace('/>', ` opacity="${(.9 * k).toFixed(2)}"/>`)).join('');
    const c = list.map(x => x.p ? dot(x.p, x.r, GLOW, .92 * k) : ln(x.a, x.b, GLOW, x.w).replace('/>', ` opacity="${(.92 * k).toFixed(2)}"/>`)).join('');
    return g + c;
  }

  /* ---------- repères pédagogiques ---------- */
  function pill(p, text, anchor = 'middle') {
    const w = pillW(text), x = anchor === 'start' ? p[0] : anchor === 'end' ? p[0] - w : p[0] - w / 2;
    return `<g><rect x="${f1(x)}" y="${f1(p[1] - 8)}" width="${f1(w)}" height="14" rx="7" fill="${INK}"/><text x="${f1(x + w / 2)}" y="${f1(p[1] + 2.4)}" font-size="7.6" font-weight="800" fill="#E8FF00" text-anchor="middle" font-family="Manrope,system-ui,sans-serif">${text}</text></g>`;
  }
  function pillPos(m, J) {
    if (m.k === 'level') { const p = J[m.p]; return m.pos === 'top' ? [[p[0], p[1] + (m.dy || -36)], 'middle'] : [[p[0] + 38 + (m.dx || 0), p[1] + (m.dy || 0)], 'start']; }
    if (m.k === 'vert') { const p = J[m.p]; return [[p[0] + (m.dx || 0), p[1] - (m.h || 60) - 6], 'middle']; }
    const a = J[m.p[0]], b = J[m.p[1]], d = dir(Math.atan2(b[1] - a[1], b[0] - a[0]) / R + (m.side || -90));
    return [[(a[0] + b[0]) / 2 + d[0] * 20, (a[1] + b[1]) / 2 + d[1] * 20], 'middle'];
  }
  const pillW = t => t.length * 4.3 + 12;
  function markers(ex, J, k) {
    if (!ex.mk || k <= 0) return '';
    let s = `<g opacity="${k.toFixed(2)}">`;
    for (const m of ex.mk) {
      if (m.k === 'line') { // segment entre deux articulations : dos plat, corps aligné
        const a = J[m.p[0]], b = J[m.p[1]], d = dir(Math.atan2(b[1] - a[1], b[0] - a[0]) / R + (m.side || -90));
        const A = [a[0] + d[0] * 11, a[1] + d[1] * 11], B = [b[0] + d[0] * 11, b[1] + d[1] * 11];
        s += `<line x1="${f1(A[0])}" y1="${f1(A[1])}" x2="${f1(B[0])}" y2="${f1(B[1])}" stroke="#00D4FF" stroke-width="2.4" stroke-dasharray="4 3" stroke-linecap="round"/>`;
        s += pill(...pillPos(m, J).slice(0, 1), m.l);
      }
      if (m.k === 'level') { // ligne horizontale à hauteur d'une articulation : profondeur, hauteur max
        const p = J[m.p];
        s += `<line x1="${f1(p[0] - 34)}" y1="${f1(p[1])}" x2="${f1(p[0] + 36)}" y2="${f1(p[1])}" stroke="#00D4FF" stroke-width="2.2" stroke-dasharray="4 3"/>`;
        const [pp, an] = pillPos(m, J); s += pill(pp, m.l, an);
      }
      if (m.k === 'vert') { // verticale : genou au-dessus du pied, charge au-dessus du milieu du pied
        const p = J[m.p];
        s += `<line x1="${f1(p[0])}" y1="${f1(p[1] - (m.h || 60))}" x2="${f1(p[0])}" y2="${f1(p[1] + 6)}" stroke="#00D4FF" stroke-width="2.2" stroke-dasharray="4 3"/>`;
        s += pill(pillPos(m, J)[0], m.l);
      }
    }
    return s + '</g>';
  }
  function trackPt(ex, pose) {
    const J = joints(pose);
    let p = J[ex.tr || 'hand'];
    if (ex.tr === 'bar') p = barBack(J);
    if (ex.fv && ['hand', 'elb', 'sh'].includes(ex.tr || 'hand')) p = [p[0] + 11, p[1]];
    return p;
  }
  function trajectory(ex, t, dirSign) {
    const pts = []; for (let i = 0; i <= 16; i++) pts.push(trackPt(ex, mix(ex.a, ex.b, i / 16)));
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join('');
    let s = `<path d="${d}" fill="none" stroke="#00D4FF" stroke-width="2.4" stroke-dasharray="1 4.5" stroke-linecap="round"/>`;
    s += dot(pts[0], 3.2, '#00D4FF', .9) + dot(pts[16], 3.2, '#00D4FF', .9);
    if (dirSign) {
      // flèche au milieu du chemin, dans le sens du mouvement en cours
      const i = 8, a = pts[i - 2], b = pts[i + 2];
      let ang = Math.atan2(b[1] - a[1], b[0] - a[0]) / R; if (dirSign < 0) ang += 180;
      const m = pts[i], n = dir(ang + 90);
      const c = [m[0] + n[0] * 12, m[1] + n[1] * 12];
      const tip = add(c, ang, 7), l = add(add(c, ang, -5), ang + 90, 5), r = add(add(c, ang, -5), ang - 90, 5);
      s += `<path d="M${f1(tip[0])} ${f1(tip[1])} L${f1(l[0])} ${f1(l[1])} L${f1(r[0])} ${f1(r[1])}Z" fill="#FF1F8E" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
    }
    return s;
  }

  /* ---------- une image ---------- */
  function figure(ex, pose, color, t, JA, floorY, hlK) {
    const J = joints(pose);
    const shirt = color, shirt2 = shade(color);
    let s = cables(ex, J);
    if (ex.eq === 'bbback') s += plate(barBack(J));
    const HL = ex.hl || [];
    if (ex.fv) {
      const cx = J.hip[0], mir = q => [2 * cx - q[0], q[1]];
      const Jm = {}; for (const k in J) Jm[k] = Array.isArray(J[k]) ? mir(J[k]) : J[k];
      if (ex.spread) s += leg(J, false, [4, 0]) + leg(Jm, false, [-4, 0]);
      else {
        const LgS = dx => { const P = q => [q[0] + dx, q[1]]; return seg(P(J.hip), P(J.knee), SHORT, 12) + seg(P(J.knee), P(J.ank), SKIN, 9) + seg(P(J.ank), [J.ank[0] + dx + (dx > 0 ? 6 : -6), J.ank[1] + 1], SHOE, 7); };
        s += LgS(-6) + LgS(6);
      }
      s += seg(J.hip, J.sh, shirt, 24);
      s += `<rect x="${f1(J.hip[0] - 13)}" y="${f1(J.hip[1] - 5)}" width="26" height="10" rx="5" fill="${SHORT}" stroke="${INK}" stroke-width="${OUT}"/>`;
      const sw = 11, shiftJ = (JJ, dx) => { const o = {}; for (const k in JJ) o[k] = Array.isArray(JJ[k]) ? [JJ[k][0] + dx, JJ[k][1]] : JJ[k]; return o; };
      const Ar = shiftJ(J, sw), Al = shiftJ(Jm, -sw);
      s += headFront(J.head);
      s += arm(Ar, shirt, false) + arm(Al, shirt, false);
      s += hlSVG(hlPaths(Ar, HL.filter(k => k === 'delt' || k === 'ua' || k === 'fa')).concat(hlPaths(Al, HL.filter(k => k === 'delt' || k === 'ua' || k === 'fa'))), hlK);
      s += hlSVG(hlPaths(J, HL.filter(k => k === 'shin' || k === 'thigh')), hlK);
      if (HL.includes('chest')) s += hlSVG([{ p: [J.sh[0] - 6, J.sh[1] + 9], r: 5.5 }, { p: [J.sh[0] + 6, J.sh[1] + 9], r: 5.5 }], hlK);
      s += inHand(ex, Ar) + inHand(ex, Al);
      return s;
    }
    // profil : membres éloignés, puis proches
    const FL = farLegJ(ex, J, t);
    if (ex.pr === 'rearbench') {
      const R0 = farLegJ(ex, JA, 0).ank;
      s += `<rect x="${f1(R0[0] - 26)}" y="${f1(R0[1] + 5)}" width="34" height="9" rx="4" fill="#4B4FA0"/>` + ln([R0[0] - 9, R0[1] + 12], [R0[0] - 9, floorY], '#26284F', 4);
    }
    s += leg(FL, true, ex.fl ? [0, 0] : [-3, -2]);
    s += arm(J, shirt2, true, [-3, -2]);
    s += leg(J, false);
    s += seg(J.hip, J.sh, shirt, 20);
    s += dot(J.hip, 8 + OUT, INK) + dot(J.hip, 8, SHORT);
    s += seg(J.sh, J.neck, SKIN, 7);
    s += headSide(J);
    s += hlSVG(hlPaths(J, HL.filter(k => k !== 'ua' && k !== 'fa')), hlK);
    s += arm(J, shirt, false);
    s += hlSVG(hlPaths(J, HL.filter(k => k === 'ua' || k === 'fa')), hlK);
    s += inHand(ex, J);
    return s;
  }
  function ghost(ex, color, JA, fy) {
    return `<g opacity=".13">${figure(ex, ex.a, color, 0, JA, fy, 0)}</g>`;
  }

  function floorOf(ex) {
    if (ex.floor) return ex.floor;
    if (ex.a[0] === 0) return 184;
    if (ex.pr === 'pullupbar') return 186;
    let m = 0;
    for (const q of [joints(ex.a), joints(ex.b)]) m = Math.max(m, q.ank[1] + 1, q.toe[1], q.hip[1] + 9, q.sh[1] + 9, q.head[1] + L.head);
    return Math.min(194, m + 4);
  }
  function fitBox(ex, JA, JB, fy, padIn, detail) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const P = q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); };
    for (const J of [JA, JB]) { ['ank', 'knee', 'hip', 'sh', 'elb', 'hand', 'toe'].forEach(k => P(J[k])); P([J.head[0], J.head[1] - L.head]); P([J.head[0] - L.head, J.head[1]]); P([J.head[0] + L.head, J.head[1]]); }
    if (ex.fl) for (const t of [0, 1]) { const F = farLegJ(ex, t ? JB : JA, t); P(F.knee); P(F.ank); }
    if (ex.fv) { const cx = JA.hip[0]; for (const J of [JA, JB]) for (const k of ['elb', 'hand', 'knee', 'ank']) { P([2 * cx - J[k][0] - 12, J[k][1]]); P([J[k][0] + 12, J[k][1]]); } }
    if (ex.an) P(ex.an);
    if (detail && ex.mk) for (const m of ex.mk) {
      const J = ex.mkAt === 'a' ? JA : JB, [p, an] = pillPos(m, J), w = pillW(m.l);
      const xa = an === 'start' ? p[0] : p[0] - w / 2; P([xa - 2, p[1] - 9]); P([xa + w + 2, p[1] + 7]);
    }
    P([x0, fy + 3]);
    const pad = padIn ?? 16; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad * .5;
    const sz = Math.max(x1 - x0, y1 - y0, 110), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return `${f1(cx - sz / 2)} ${f1(cy - sz / 2)} ${f1(sz)} ${f1(sz)}`;
  }

  /* ---------- tempo : [aller a→b, pause en b, retour b→a, pause en a] en secondes ---------- */
  function tempoOf(ex) {
    if (ex.tp) return ex.tp;
    if (ex.period) { const p = ex.period / 1000; return [p * .4, p * .08, p * .4, p * .12]; }
    // phase excentrique (le muscle s'allonge sous la charge) lente, phase concentrique dynamique
    return ex.ecc === 'ba' ? [1.1, .7, 2.4, .6] : [2.4, .6, 1.1, .7];
  }
  // intensité de la surbrillance selon la phase : maximale pendant l'effort et la contraction
  function hlLevel(ex, ph) {
    if (ex.period || !ex.ecc) return .85;
    const conc = ex.ecc === 'ba' ? [0, 1] : [2, 3];
    return conc.includes(ph) ? 1 : .62;
  }

  const live = new Set();
  function mount(el, ex, color, opts = {}) {
    if (!ex || !ex.a) { el.innerHTML = ''; return; }
    const JA = joints(ex.a), JB = joints(ex.b), fy = floorOf(ex);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', ex.vb || fitBox(ex, JA, JB, fy, opts.detail ? (opts.pad ?? 10) : opts.pad, opts.detail));
    svg.setAttribute('class', 'fig');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Démonstration : ' + (ex.n || ''));
    el.innerHTML = ''; el.appendChild(svg);
    const tp = tempoOf(ex);
    const item = { el, svg, ex, color, JA, JB, fy, tp, total: tp.reduce((a, b) => a + b, 0), t0: performance.now() + (opts.offset || 0),
      detail: !!opts.detail, speed: 1, paused: false, fixed: null, ph: 3, t: 0, clock: (opts.offset || 0) * -1 };
    const t = opts.still === 'b' ? 1 : 0;
    item.ph = t ? 1 : 3;
    draw(item, t);
    if (!opts.still) live.add(item);
    return item;
  }
  function draw(it, t) {
    const ex = it.ex, p = mix(ex.a, ex.b, t);
    let s = props(ex, it.JA, it.JB, it.fy);
    if (it.detail) {
      s += ghost(ex, it.color, it.JA, it.fy);
      const moving = it.ph === 0 ? 1 : it.ph === 2 ? -1 : 0;
      s += trajectory(ex, t, moving);
    }
    s += figure(ex, p, it.color, t, it.JA, it.fy, ex.hl ? (it.detail ? hlLevel(ex, it.ph) : .95) : 0);
    if (it.detail) {
      const J = joints(p);
      // les repères apparaissent quand on approche de la position clé
      const key = ex.time ? 1 : ex.mkAt === 'a' ? 1 - t : t;
      s += markers(ex, J, Math.max(0, (key - .7) / .3));
      s += dot(trackPt(ex, p), 3.6, '#FF1F8E') ;
    }
    it.svg.innerHTML = s; it.t = t;
  }
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(100, now - last); last = now;
    for (const it of live) {
      if (!it.el.isConnected) { live.delete(it); continue; }
      if (it.fixed != null) { draw(it, it.fixed); continue; }
      if (!it.paused) it.clock += dt * it.speed;
      let c = ((it.clock / 1000) % it.total + it.total) % it.total;
      let ph = 0; while (c > it.tp[ph] && ph < 3) { c -= it.tp[ph]; ph++; }
      const k = it.tp[ph] ? c / it.tp[ph] : 1;
      it.ph = ph; it.k = k;
      const t = ph === 0 ? ease(k) : ph === 1 ? 1 : ph === 2 ? 1 - ease(k) : 0;
      draw(it, t);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.Figure = { mount, joints, live, tempoOf };
})();

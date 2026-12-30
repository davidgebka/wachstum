// ---------- Haltbar machen: Vorrat für den Winter (28f-haltbar.js) ----------
const HALTTXT = {
  schnee: { knopf: 'Eingraben', tun: 'unter den Schnee legen', auf: () => 'unter Stroh und Schnee eingegraben', jetzt: 'liegt jetzt unter dem Schnee.', fertig: 'Süß geworden unter dem Schnee: ', dauer: (n) => 'etwa ' + n + ' kalte Tage', stand: ['liegt frisch im Stroh', 'wird langsam süßer', 'fast fertig'] },
  trocken: { tun: 'zum Trocknen aufhängen', knopf: 'Trocknen', auf: () => 'zum Trocknen ' + (REG.haltbar.ort === 'sonne' ? 'in die Sonne gelegt' : REG.haltbar.ort === 'glas' ? 'über das Heizrohr gehängt' : 'aufgehängt'), jetzt: 'trocknet jetzt.', fertig: 'Fertig getrocknet: ', dauer: (n) => 'etwa ' + n + ' gute Tage', stand: ['noch frisch', 'schrumpelt schon', 'fast fertig'] },
  gaer: { tun: 'im Fass ansetzen', knopf: 'Ansetzen', auf: () => 'im Steintopf angesetzt', jetzt: 'gärt jetzt im Steintopf.', fertig: 'Fertig vergoren: ', dauer: (n) => 'etwa ' + n + ' Tage', stand: ['blubbert kräftig', 'gärt ruhig weiter', 'fast fertig'] },
  glas: { tun: 'einkochen', knopf: 'Einkochen', auf: () => 'eingekocht', jetzt: 'kühlt jetzt ab.', fertig: 'Eingekocht: ', dauer: () => 'bis morgen abgekühlt', stand: ['kühlt ab', 'kühlt ab', 'kühlt ab'] },
  erde: { tun: 'eingraben', knopf: 'Eingraben', auf: () => 'in die heiße Erde gestellt', jetzt: 'backt jetzt einen Tag lang in der heißen Erde.', fertig: 'Aus der heißen Erde: ', dauer: () => 'backt einen Tag', stand: ['backt langsam', 'backt langsam', 'fast fertig'] }
};
const haltT = (s) => HALTTXT[haltArt(s)];
const haltDa = (k) => { const v = st.verbr && st.verbr.y === st.year ? st.verbr.k[k] || 0 : 0; return Math.max(0, (yearPick(true)[k] || 0) - v); };
const haltKg = (v) => Math.round(v * 1000) + ' g';
const haltWarum = (s, d) => (!haltZeit(s, d) ? 'Zeit dafür: ' + fmt(s.von) + ' bis ' + fmt(s.bis) : haltVoll(s) ? 'Gerade ist kein Platz frei' : s.k && haltDa(s.k) + 0.001 < s.kg ? 'Im Korb: ' + (s.kg < 0.2 ? haltKg(haltDa(s.k)) + ' von ' + haltKg(s.kg) : kg(haltDa(s.k)) + ' von ' + kg(s.kg) + ' kg') + ' ' + nmK(s.k) : '');
CMD.trocknen = (id) => {
  const s = haltDef(id), d = today(); if (!s || haltWarum(s, d)) return false;
  if (!st.verbr || st.verbr.y !== st.year) st.verbr = { y: st.year, k: {} };
  if (s.k) st.verbr.k[s.k] = +((st.verbr.k[s.k] || 0) + s.kg).toFixed(3); st.darre = (st.darre || []).concat([{ id, p: 0, y: st.year, d, s: 0 }]);
  JOUR.push({ t: 'work', d, y: st.year, txt: s.n + ': ' + haltT(s).auf() }); save(); return true;
};
// Jeden Tag weiterrechnen; über den Jahreswechsel hinweg geht es am 1. Januar weiter
const haltTick = () => {
  const D = st.darre; if (!REG.haltbar || !D || !D.length) return; const heute = Math.floor(st.day); let neu = false;
  st.darre = D.filter((e) => {
    const s = haltDef(e.id); if (!s) return false; if (e.y !== st.year) { if (e.y > st.year) return true; e.y = st.year; e.d = 0; }
    if (heute <= e.d) return true;
    for (let q = e.d + 1; q <= heute && e.p < s.tage; q++) { e.p += haltTag(s, WX.rain[q] || 0, WX.tmax[q]); e.s++; if (e.p < -2) break; }
    e.d = heute; neu = true;
    if (e.p < -2) { toast(s.n + ': Der Regen war schneller. Diese Ladung ist verschimmelt.'); return false; }
    if (e.p < s.tage) return true;
    st.glas[s.id] = (st.glas[s.id] || 0) + 1; JOUR.push({ t: 'note', y: st.year, d: heute, txt: s.n + ' ' + 'im Vorrat, nach ' + e.s + (e.s === 1 ? ' Tag.' : ' Tagen.') }); toast(haltT(s).fertig + s.n); if (haltArt(s) === 'erde') goal('gh_brot'); rcpCheck(); return false;
  });
  if (neu) save();
};
const haltStand = (e) => { const s = haltDef(e.id), f = Math.max(0, Math.min(1, e.p / s.tage)); return haltT(s).stand[f < 0.35 ? 0 : f < 0.75 ? 1 : 2]; };
const haltDialog = (focusK) => {
  if (!REG.haltbar) return;
  const H = REG.haltbar, d = Math.floor(st.day), an = st.darre || [];
  const sachen = focusK ? H.sachen.slice().sort((a, b) => (b.k === focusK ? 1 : 0) - (a.k === focusK ? 1 : 0)) : H.sachen;
  modal('<div class="kicker">Vorrat</div><h2 id="dlgT">' + esc(H.n) + '</h2>' + (vorratAn() ? vorratKopf() : '') + '<div class="note">' + esc(H.t) + '</div>'
    + an.filter((e, i) => an.findIndex((q) => q.id === e.id) === i).map((e0) => { const s = haltDef(e0.id), L = an.filter((q) => q.id === e0.id).sort((a, b) => b.p - a.p), e = L[0]; return '<div class="act"><p><b>' + esc(s.n) + (L.length > 1 ? ', ' + L.length + ' Ladungen' : '') + '</b><br>' + (L.length > 1 ? 'Die älteste ' : '') + haltStand(e) + (e.s ? ', seit ' + e.s + (e.s === 1 ? ' Tag' : ' Tagen') : ', seit heute') + '. ' + haltT(s).dauer(s.tage).replace(/^./, (c) => c.toUpperCase()) + '.' + '</p></div>'; }).join('')
    + '<div class="dekoGrid">' + sachen.map((s) => { const w = haltWarum(s, d), n = st.glas[s.id] || 0, hi = focusK && s.k === focusK; return '<div class="dekoCard artCard' + (hi ? ' sel' : '') + '"><div><b>' + esc(s.n) + '</b><small>' + esc(s.t) + ' ' + (s.k ? (s.kg < 0.2 ? haltKg(s.kg) : kg(s.kg) + ' kg') + ' ' + nmK(s.k) + ', ' + haltT(s).dauer(s.tage) : haltT(s).dauer(s.tage).replace(/^./, (c) => c.toUpperCase())) + (s.mahl && vorratAn() ? ', reicht ' + s.mahl + ' Wintertage' : '') + '.' + (n ? ' Im Vorrat: ' + n + (n > 1 ? ' Portionen.' : ' Portion.') : '')+ '</small>' + (w ? '<div class="haltW">' + esc(w) + '</div>' : '') + '</div><button class="btn" data-halt="' + s.id + '"' + (w ? ' aria-disabled="true"' : '') + '>' + haltT(s).knopf + '</button></div>'; }).join('') + '</div>' + (vorratAn() ? platzTeil() : ''),
    (el) => { if (vorratAn()) platzKnoepfe(el); el.querySelectorAll('[data-halt]').forEach((q) => { q.onclick = () => { const s = haltDef(q.dataset.halt), w = haltWarum(s, today());
      if (w) { const z = q.closest('.dekoCard').querySelector('.haltW'); z.classList.remove('hin'); void z.offsetWidth; z.classList.add('hin'); z.setAttribute('role', 'status'); return; } // Grund aufleuchten lassen
      if (!CMD.trocknen(s.id)) return; haltDialog(focusK); figDo(s.art === 'erde' && brotOrt() ? { x: brotOrt().x, z: brotOrt().z + 0.5 } : shedVorn(), s.art === 'erde' ? 'kneel' : 'basket', s.say, heart); toast(s.n + ': ' + haltT(s).jetzt); renderPanel(); }; }); });
};
const haltActs = () => (REG.haltbar ? [['trocknen', REG.haltbar.n, true]] : []);
OBJRUN.trocknen = ACT.trocknen = () => haltDialog();
// Hinweis im Vorratskorb: etwas davon ließe sich jetzt trocknen
const haltHinweis = () => { if (!REG.haltbar) return ''; const d = Math.floor(st.day), s = REG.haltbar.sachen.filter((x) => !haltWarum(x, d)); return '<div class="btnrow"><button class="btn ghost" data-act="trocknen" data-swap>' + esc(REG.haltbar.n) + (s.length ? ': ' + esc(s.map((x) => x.n).join(', ')) : '') + '</button></div>'; };
const glasZeile = () => { const G = Object.keys(st.glas || {}).filter((id) => haltDef(id)); return G.length ? '<div class="note"><b>' + (REG.haltbar.sachen.some((s) => s.art) ? 'Haltbar gemacht' : 'Getrocknet') + ':</b> ' + G.map((id) => st.glas[id] + '× ' + esc(haltDef(id).n)).join(', ') + '</div>' : ''; };
// ---- Bild: Trockenrost vor dem Schuppen (Sonne) oder Schnüre unter dem Vordach ----
const haltG = new THREE.Group(); shedG.add(haltG);
let haltKey = '';
const haltTickBild = () => {
  const D = (REG.haltbar && st.darre) || [], S = shedDim(), key = JSON.stringify([D.map((e) => [e.id, Math.round(4 * Math.max(0, e.p / haltDef(e.id).tage))]), S.w, S.d]); if (key === haltKey) return; haltKey = key;
  while (haltG.children.length) { const m = haltG.children[0]; haltG.remove(m); if (m.geometry) m.geometry.dispose(); } if (!D.length) return;
  const T = bauTeile(haltG), sonne = REG.haltbar.ort === 'sonne', holz = STYLE.topf.holz;
  const nr = {}; D.forEach((e) => {
    const A = haltArt(haltDef(e.id)), n = nr[A] = (nr[A] || 0) + 1, i0 = n - 1;
    if (A === 'erde') return; // liegt unter dem Deckel im Hof (85t3-treibhaus-bild.js)
    if (A === 'schnee') { // Hügel aus Schnee und Stroh neben der Hütte, ein Bambusstab zeigt die Stelle
      const x = -S.w / 2 - 0.55 - Math.floor(i0 / 3) * 0.75, z = S.d / 2 - 0.3 - (i0 % 3) * 0.7, h = new THREE.IcosahedronGeometry(0.36, 1); h.scale(1, 0.62, 0.9); T.geo(h, STYLE.topf.schnee, x, 0.05, z); T.rund(0.3, 0.4, 0.09, 10, STYLE.topf.stroh, x, 0.05, z); T.stab([x + 0.1, 0, z], [x + 0.14, 0.72, z], 0.014, STYLE.topf.oliv); return; }
    if (A === 'gaer') { // Steintopf mit Deckel und Stein darauf, neben der Tür an der Wand
      const x = -S.w * 0.34 + (i0 % 2) * 0.42, z = S.d / 2 + 0.24 + Math.floor(i0 / 2) * 0.38, k = STYLE.topf.schiefer, b = STYLE.topf.schieferblau; T.rund(0.15, 0.13, 0.32, 12, k, x, 0.16, z); T.rund(0.153, 0.151, 0.03, 12, b, x, 0.24, z); T.rund(0.165, 0.165, 0.035, 12, STYLE.topf.holz, x, 0.335, z); T.geo(new THREE.DodecahedronGeometry(0.06, 0), k, x, 0.39, z); return; }
    if (A === 'glas') { // Gläser kühlen auf einer Kiste ab
      const x = -S.w * 0.34 + 0.95 + i0 * 0.52, z = S.d / 2 + 0.26; T.kasten(0.46, 0.26, 0.28, STYLE.topf.holz, x, 0.13, z); for (let i = 0; i < 4; i++) { const gx = x - 0.12 + (i % 2) * 0.24, gz = z - 0.06 + (i > 1 ? 0.12 : 0); T.rund(0.045, 0.045, 0.1, 9, STYLE.topf[haltDef(e.id).c], gx, 0.31, gz); T.rund(0.047, 0.047, 0.018, 9, STYLE.topf.zinnober, gx, 0.369, gz); } return; }
    haltTrocken(e, i0); });
  function haltTrocken(e, n) {
    const s = haltDef(e.id), f = Math.max(0, Math.min(1, e.p / s.tage)), c = STYLE.topf[s.c] + '|' + (1 - 0.3 * f).toFixed(2), g = 1 - 0.35 * f;
    if (sonne) { // schräger Rost auf vier Beinen, damit die Sonne gut darauf fällt
      const [x, z] = rostLok(n), y = (q) => 0.62 - q * 0.32;
      [-1, 1].forEach((a) => [-1, 1].forEach((b) => T.stab([x + a * 0.36, 0, z + b * 0.24], [x + a * 0.36, y(b * 0.24), z + b * 0.24], 0.02, holz)));
      [-1, 1].forEach((a) => T.stab([x + a * 0.36, y(-0.26), z - 0.26], [x + a * 0.36, y(0.26), z + 0.26], 0.022, holz)); for (let i = 0; i < 9; i++) { const q = -0.25 + i * 0.0625; T.stab([x - 0.38, y(q), z + q], [x + 0.38, y(q), z + q], 0.009, STYLE.topf.stroh); }
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const q = -0.2 + j * 0.13, px = x - 0.3 + i * 0.12; if (s.form === 'bund') { if (j % 2 === 0) T.kasten(0.05 * g, 0.03, 0.2, c, px, y(q) + 0.03, z + q + 0.06); } else T.rund(0.045 * g, 0.05 * g, 0.022, 7, c, px, y(q) + 0.02, z + q); }
    } else for (let i = 0; i < 5; i++) { // Schnüre mit Früchten oder Streifen
      const x = S.w * 0.05 + (n % 2) * 1.0 + i * 0.17, z = S.d / 2 + (amHaus() ? -0.2 : 0.12) + Math.floor(n / 2) * 0.17, glas = REG.haltbar.ort === 'glas', y0 = glas ? 1.75 : S.h - 0.1, l = 0.95; if (glas && !i) { const xa = x - 0.12, xe = x + 0.8; [xa, xe].forEach((a) => T.stab([a, 0, z], [a, y0 + 0.02, z], 0.018, STYLE.topf.schiefer)); T.stab([xa, y0, z], [xe, y0, z], 0.014, STYLE.topf.schiefer); } T.stab([x, y0, z], [x, y0 - l, z], 0.005, STYLE.topf.stroh);
      for (let j = 0; j < (s.form === 'streifen' ? 8 : 6); j++) { const y = y0 - 0.12 - j * (s.form === 'streifen' ? 0.105 : 0.15); if (s.form === 'ring') T.geo(new THREE.TorusGeometry(0.045 * g, 0.018, 5, 9), c, x, y, z, 0, (j % 2 ? 0.5 : -0.4), 0); else if (s.form === 'streifen') T.kasten(0.085 * g, 0.07, 0.03, c, x, y, z); else if (s.form === 'bund') T.kasten(0.1 * g, 0.11, 0.05, c, x, y, z); else T.geo(new THREE.IcosahedronGeometry(0.052 * g, 1), c, x, y, z); }
    }
  }
  T.fertig();
};

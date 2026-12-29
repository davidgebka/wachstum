// ---------- Strom vom Schuppendach (Roadmap Phase 6.5): Stromkarte, Abend, Lichterkette, Springbrunnen ----------
const MOESC = STYLE.g('moebel'); // Farben im Stil-Paket (00e-stil-moebel.js)
const kwh = (v) => (v < 0.1 ? Math.round(v * 1000) + ' Wh' : v.toFixed(1).replace('.', ',') + ' kWh');
const pwrMonths = () => {
  const P = POWER, gen = new Array(12).fill(0), need = new Array(12).fill(0); if (!P) return { gen, need };
  for (let d = 1; d <= 365; d++) { const m = monthOf(d); gen[m] += P.gen[d]; Object.keys(P.need).forEach((k) => { need[m] += P.need[k][d]; }); }
  return { gen, need };
};
const pwrChart = () => {
  const { gen, need } = pwrMonths(), mx = Math.max(1, ...gen, ...need), W = 300, H = 92, bw = W / 12;
  let s = '<svg viewBox="0 0 ' + W + ' ' + (H + 16) + '" class="pwrChart" role="img" aria-label="Strom je Monat: erzeugt und gebraucht">';
  gen.forEach((g, i) => { const h = g / mx * H, h2 = need[i] / mx * H; s += '<rect x="' + (i * bw + 3) + '" y="' + (H - h) + '" width="' + (bw * 0.5 - 2) + '" height="' + h + '" rx="2" fill="' + UIC.stromErzeugt + '"/><rect x="' + (i * bw + bw * 0.5 + 1) + '" y="' + (H - h2) + '" width="' + (bw * 0.5 - 4) + '" height="' + h2 + '" rx="2" fill="' + UIC.stromGebraucht + '"/><text x="' + (i * bw + bw / 2) + '" y="' + (H + 13) + '" text-anchor="middle" font-size="10" fill="currentColor">' + 'JFMAMJJASOND'[i] + '</text>'; });
  return s + '</svg><div class="pwrLeg"><i style="background:' + UIC.stromErzeugt + '"></i>erzeugt <i style="background:' + UIC.stromGebraucht + '"></i>gebraucht</div>';
};
// Was es im Garten nicht gibt, bekommt keinen Schalter; ein Satz darunter sagt, was noch dazukommen kann
const consDa = (k) => (kabelDa() ? k === 'lights' : k === 'pump' ? !!(GARD.ups && GARD.ups.pump) : k === 'fountain' ? !!GARD.pond : k === 'lamp' ? !!(GARD.ups && GARD.ups.bench) : k === 'robo' ? !!GARD.robo : true);
const consTxt = (k) => (k === 'robo' && GARD.robo ? { n: ROBO[GARD.robo.k].n + ' ' + esc(GARD.robo.n), t: ROBO[GARD.robo.k].strom } : CONS[k]);
const consSpaeter = () => { const l = [upFrei('pump') && !consDa('pump') && 'eine Pumpe an der Regentonne (Ausbau ' + SHN().am + ')', !consDa('fountain') && 'ein Springbrunnen, sobald es einen Teich gibt', upFrei('bench') && !consDa('lamp') && 'eine Lampe an der Werkbank (Ausbau ' + SHN().am + ')'].filter(Boolean); return l.length ? '<div class="note">Später möglich: ' + l.join(', ') + '.</div>' : ''; };
// Zeilen, die Dach und Hausanschluss gemeinsam haben
const lichtZeilen = (pw) => '<h3>Lichterkette</h3><div class="note">Eine Kette lässt sich über zwei oder mehrere Punkte spannen (z. B. Hütte → Baum → Pfosten). Über „Umhängen“ wählst du bis zu 6 Punkte.</div><div class="chrRow"><span>Ort</span><div class="chrOpts"><span style="align-self:center">' + (() => { const list = lightsAnker(pw.lights); const len = list.slice(1).reduce((s, q, i) => s + list[i].p.distanceTo(q.p), 0); const nm = list.length === 2 ? (list[0].n === list[1].n ? list[0].n : list[0].n + ' bis ' + list[1].n) : list.map((q) => q.n).join(' → '); return nm + ', ' + len.toFixed(1).replace('.', ',') + ' m'; })() + '</span><button class="chipb" data-pw="ort">Umhängen</button></div></div>'
  + '<div class="chrRow"><span>Licht</span><div class="chrOpts">' + [['warm', 'warmweiß'], ['kalt', 'kaltweiß'], ['bunt', 'bunt']].map(([v, t]) => '<button class="chipb" data-lc="' + v + '" aria-pressed="' + (pw.lights.col === v) + '">' + t + '</button>').join('') + '</div></div>'
  + '<label class="chrRow chrWet"><input type="checkbox" id="pwrTimer"' + (pw.lights.timer ? ' checked' : '') + '><span>Zeitschaltuhr: aus um 22 Uhr. Ohne sie leuchtet die Kette ' + (netz() ? 'die ganze Nacht' : ', bis der Akku leer ist,') + ' und lockt Nachtfalter weg von den Blüten.</span></label>'
  + (() => { let s = 0; for (let d = 150; d <= 250; d++) s += mothLoss(d); const ml = s / 101; return '<div class="note">' + (pw.on.lights && ml > 0.01 ? 'Nachtfalter fliegen zum Licht statt zu den Blüten: Kürbis, Gurken und Erdbeeren werden im Sommer um etwa ' + Math.max(1, Math.round(NIGHTP * ml * 100)) + ' % schlechter bestäubt.' : 'Die Nachtfalter bleiben bei den Blüten.') + '</div>'; })()
  + '<div class="btnrow"><button class="btn" data-pw="eve">Abend im Garten ansehen</button></div>';
const pwrKnoepfe = (box, neu) => {
  const set = (f) => { const o = JSON.parse(JSON.stringify(pwrOf())); f(o); CMD.power(o); neu(); };
  box.querySelectorAll('[data-on]').forEach((b) => { b.onclick = () => set((o) => { o.on[b.dataset.on] = !o.on[b.dataset.on]; }); });
  box.querySelector('[data-pw=ort]').onclick = () => { dlgClose = null; dlg.close(); lightsPlaceStart(); };
  box.querySelectorAll('[data-lc]').forEach((b) => { b.onclick = () => set((o) => { o.lights.col = b.dataset.lc; }); });
  box.querySelector('#pwrTimer').onchange = (e) => set((o) => { o.lights.timer = e.target.checked; });
  box.querySelector('[data-pw=eve]').onclick = () => { dlgClose = null; dlg.close(); setTimeout(() => eveSet(true), 60); };
  return set;
};
// Hausanschluss (Japan): Strom ist immer da, hier wird nur ein- und ausgeschaltet
const netzBox = (box, neu) => {
  const q = dI(today()), pw = pwrOf(), da = pw.order.filter(consDa), P = POWER, jahr = (k) => { let s = 0; for (let d = 1; d <= 365; d++) s += P.need[k][d]; return s; }, heute = da.reduce((s, k) => s + P.need[k][q], 0);
  box.innerHTML = '<div class="pwrTop"><div><b>' + kwh(heute) + '</b><span>heute im Garten</span></div><div><b>' + Math.round(da.reduce((s, k) => s + jahr(k), 0)) + ' kWh</b><span>im ganzen Jahr</span></div></div><div class="note">' + (kabelDa() ? 'Ein Verlängerungskabel aus dem Küchenfenster nebenan. Es reicht für Licht.' : THAUS ? 'Der Strom kommt aus dem Netz. Bei schwerem Sturm fällt er manchmal aus.' : 'Der Strom kommt über eine Steckdose an der Veranda aus dem Haus.') + '</div><h3>Verbraucher</h3><div class="pwrList">'
    + da.map((k) => { const C = consTxt(k), on = pw.on[k], need = P.need[k][q], s = !on ? 'aus' : need > 0 ? 'heute ' + kwh(need) : 'heute nicht gebraucht';
      return '<div class="pwrRow"><div class="pwrTx"><b>' + C.n + '</b><small>' + esc(s) + '</small><span>' + C.t + '</span></div><button class="switch" data-on="' + k + '" aria-pressed="' + on + '" aria-label="' + C.n + ' an oder aus"><i></i></button></div>'; }).join('') + '</div>' + consSpaeter() + lichtZeilen(pw);
  pwrKnoepfe(box, neu);
};
const powerDialog = () => {
  const draw = (el) => {
    const P = POWER, d = today(), q = dI(d), pw = pwrOf(), n = solarN(), box = el.querySelector('#pwrBox');
    if (netz()) { netzBox(box, () => draw(el)); return; }
    if (!n) { box.innerHTML = '<div class="note">Ohne Solarmodule gibt es keinen Strom. Module kommen im ' + SHN().n + '-Baukasten aufs Dach (Bereich Dach).</div><div class="btnrow"><button class="btn" data-pw="kit">' + SHN().n + ' gestalten</button></div>'; box.querySelector('[data-pw=kit]').onclick = () => { dlgClose = null; shedKitDialog(); }; return; }
    const sh = P.shade[q];
    let h = '<div class="pwrTop"><div><b>' + kwh(P.gen[q]) + '</b><span>heute erzeugt</span></div><div><b>' + Math.round(P.soc[q] / BATT * 100) + ' %</b><span>Akku am Abend</span></div><div><b>' + kwh(P.spill[q]) + '</b><span>übrig, verfällt</span></div></div>'
      + '<div class="note">' + n + (n === 1 ? ' Modul' : ' Module') + ' mit je 400 W, ' + pvLage().t + (sh < 0.97 ? '. Bäume oder die Hecke beschatten das Dach: ' + Math.round((1 - sh) * 100) + ' % weniger Sonne' : '') + '. Akku 1 kWh.</div>' + pwrChart()
      + '<h3>Verbraucher, in dieser Reihenfolge versorgt</h3><div class="pwrList">';
    const da = pw.order.filter(consDa); da.forEach((k, i) => {
      const C = consTxt(k), on = pw.on[k], need = P.need[k][q], got = P.got[k][q], st2 = !on ? 'aus' : need <= 0 ? 'heute nicht gebraucht' : got >= 0.95 ? kwh(need) + ', versorgt' : got > 0.05 ? kwh(need) + ', nur ' + Math.round(got * 100) + ' %' : kwh(need) + ', kein Strom';
      h += '<div class="pwrRow' + (on && need > 0 && got < 0.95 ? ' short' : '') + '"><div class="pwrOrd"><button data-up="' + k + '" aria-label="' + C.n + ' nach oben"' + (i ? '' : ' disabled') + '>▲</button><button data-dn="' + k + '" aria-label="' + C.n + ' nach unten"' + (i < da.length - 1 ? '' : ' disabled') + '>▼</button></div>'
        + '<div class="pwrTx"><b>' + C.n + '</b><small>' + esc(st2) + '</small><span>' + C.t + '</span></div><button class="switch" data-on="' + k + '" aria-pressed="' + on + '" aria-label="' + C.n + ' an oder aus"><i></i></button></div>';
    });
    h += '</div>' + consSpaeter() + lichtZeilen(pw);
    box.innerHTML = h;
    const set = pwrKnoepfe(box, () => draw(el));
    box.querySelectorAll('[data-up]').forEach((b) => { b.onclick = () => set((o) => { const l = o.order.filter(consDa), k = b.dataset.up, i = o.order.indexOf(k), j = o.order.indexOf(l[l.indexOf(k) - 1]); o.order[i] = o.order[j]; o.order[j] = k; }); });
    box.querySelectorAll('[data-dn]').forEach((b) => { b.onclick = () => set((o) => { const l = o.order.filter(consDa), k = b.dataset.dn, i = o.order.indexOf(k), j = o.order.indexOf(l[l.indexOf(k) + 1]); o.order[i] = o.order[j]; o.order[j] = k; }); });
  };
  modal('<div class="kicker">' + (THAUS ? 'Strom aus dem Netz' : kabelDa() ? 'Strom von nebenan' : netz() ? 'Strom aus dem Haus' : 'Strom vom ' + SHN().dach) + '</div><h2 id="dlgT">Stromkarte</h2><div id="pwrBox"></div>' + (netz() ? '' : '<div class="note">Ertrag nach Monatswerten in der Größenordnung des PVGIS-Rechners der EU für ' + esc(locNow().n) + ', dazu Wetter, Neigung, Ausrichtung und Schatten.</div>'), (el) => { draw(el); dlgFertig(); });
};
ACT.power = () => powerDialog();
OBJRUN.power = () => powerDialog();
// ---------- Abendstimmung ----------
const ABEND_DEKO = !!(STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].abendHimmel);
const REGEN_SCHLEIER = !!(STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].regenSchleier);
const rainWash = document.createElement('div'); rainWash.id = 'rainWash';
if (REGEN_SCHLEIER) stageEl.insertBefore(rainWash, bgHills ? bgHills.nextSibling : stageEl.firstChild);
const eveSky = document.createElement('div'); eveSky.id = 'eveSky';
if (ABEND_DEKO) {
  let s = 1337, r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, stars = '';
  for (let i = 0; i < 42; i++) { const x = (20 + r() * 960).toFixed(1), y = (12 + r() * 210).toFixed(1), rr = (0.9 + r() * 1.6).toFixed(1), op = (0.4 + r() * 0.5).toFixed(2); stars += '<circle cx="' + x + '" cy="' + y + '" r="' + rr + '" fill="' + TOPF.papier + '" opacity="' + op + '"/>'; }
  eveSky.innerHTML = '<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' + stars + '<circle cx="650" cy="88" r="44" fill="' + TOPF.papier + '" opacity=".13"/><circle cx="650" cy="88" r="22" fill="' + TOPF.papier + '" opacity=".94"/></svg>';
}
// Polarlicht am Abendhimmel (REG.scene.polarlicht = [von, bis] als Gartentage über den Jahreswechsel): nur bei klarem Himmel
const polarG = (() => { const P = (REG.scene || {}).polarlicht, svg = eveSky.querySelector('svg'); if (!P || !svg) return null;
  // Vorhang aus schmalen, leicht überlappenden Streifen; jeder läuft für sich nach oben und unten aus
  const band = (y, h, w, f) => { let o = ''; for (let x = -10; x < 1010; x += 9) { const q = y + Math.sin(x / 120 + w) * 34 + Math.sin(x / 47 + w * 2) * 10, l = h * (0.7 + 0.3 * Math.sin(x / 38 + w * 3) + 0.14 * Math.sin(x / 9)); o += '<rect x="' + x + '" y="' + (q - l).toFixed(1) + '" width="12" height="' + l.toFixed(1) + '" fill="url(#' + f + ')" opacity="' + (0.5 + 0.35 * Math.sin(x / 83 + w * 5)).toFixed(2) + '"/>'; } return o; };
  const verl = (id, f) => '<linearGradient id="' + id + '" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="' + f + '" stop-opacity="0"/><stop offset=".18" stop-color="' + f + '" stop-opacity=".75"/><stop offset="1" stop-color="' + f + '" stop-opacity="0"/></linearGradient>';
  svg.insertAdjacentHTML('afterbegin', '<defs>' + verl('plA', TOPF.maigruen) + verl('plB', TOPF.meer) + '</defs><g id="polar">' + band(215, 170, 0.4, 'plA') + band(150, 120, 2.1, 'plB') + '</g>'); return svg.querySelector('#polar'); })();
// eveSky sits above bgHills base but below canvas; bgHills itself blends to eve colors smoothly
stageEl.insertBefore(eveSky, bgHills || stageEl.firstChild);
const eveBtn = document.createElement('button'); eveBtn.id = 'eveBtn'; eveBtn.className = 'btn'; eveBtn.textContent = 'Zurück zum Tag'; eveBtn.hidden = true; stageEl.appendChild(eveBtn);
eveBtn.onclick = () => eveSet(false);
let eveOn = false;
let eveVor = null; // Kamera und Leiste von vorher, für „Zurück zum Tag“
const eveSet = (on) => {
  const an = on && !eveOn, aus = !on && eveOn;
  if (an) { eveVor = { cam: { tx: st.tx, ty: st.ty, tz: st.tz, ppm: st.ppm, az: st.az, el: st.el }, blatt: st.sheetMin }; setSheet(SH_MIN, true); $('#czNav2').classList.remove('open'); $('#czViewTog').setAttribute('aria-expanded', 'false'); }
  eveOn = on; eveBtn.hidden = !on; stageEl.classList.toggle('eve', on);
  if (on) { holdTime(); st.follow = false; if (!GEL.innen) { const [a, b] = lightsPath(pwrOf().lights); animTo({ tx: (a.x + b.x) / 2, tz: (a.z + b.z) / 2 + 0.3, ty: 0.7, ppm: mq.matches ? vp.w / 5.5 : Math.max(st.ppm, 110), az: 150, el: 22 }, 1); } } // unter Glas bleibt der Blick: Von nah stünde der Rahmen im Bild
  if (aus && eveVor) { setSheet(eveVor.blatt, true); if (st.lvl === 'garden') animTo(eveVor.cam, 500); eveVor = null; }
  if (typeof navBtns === 'function') navBtns();
  refresh(true);
};
const NACHT = (REG.scene || {}).nacht || null; const _nachtCol = NACHT ? NACHT[0] : (STYLE && STYLE.pal && STYLE.pal.himmelNacht) || TOPF.tinte; eveSky.style.background = _nachtCol; stageEl.style.setProperty('--nacht', _nachtCol); // flacher Nachthimmel je Region
const hemi0 = hemi.color.clone(), hemiEve = NACHT ? new THREE.Color(NACHT[NACHT.length - 2]).lerp(new THREE.Color(TOPF.schnee), 0.45) : new THREE.Color(STYLE.c('hemiAbend')), sunEve = NACHT ? new THREE.Color(TOPF.schnee) : new THREE.Color(STYLE.c('sonneAbend')), sun0 = sunL.color.clone();
const hillTmp = new THREE.Color(), hillDay = [], hillEve = [], hillWin = [], hillRain = [];
if (typeof HILLS_DATA !== 'undefined' && HILLS_DATA) HILLS_DATA.forEach((h) => { hillDay.push(new THREE.Color(h.fill)); hillEve.push(new THREE.Color(h.eve || h.fill)); hillWin.push(new THREE.Color(h.win || h.fill)); hillRain.push(new THREE.Color(h.rain || h.fill)); });
let hillLastK = '';
// ---------- Lichterkette ----------
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, MOESC.lichtKern); gr.addColorStop(0.25, MOESC.lichtMitte); gr.addColorStop(1, MOESC.lichtAus); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const winGlowSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: MOESC.lichtWarm, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
winGlowSp.scale.setScalar(0.95); scene.add(winGlowSp);
const fireflies = ABEND_DEKO ? Array.from({ length: 14 }, (_, i) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: TOPF.stroh, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
  sp.scale.setScalar(0.11 + (i % 3) * 0.03);
  sp.userData = { u: (i * 0.618) % 1, v: (i * 0.381 + 0.17) % 1, h: 0.25 + (i % 5) * 0.18, ph: i * 1.7, sp: 0.7 + (i % 4) * 0.25 };
  sp.visible = false; scene.add(sp); return sp;
}) : [];
const lightsG = new THREE.Group(); scene.add(lightsG);
const LCOL = { warm: [MOESC.lichtWarm], kalt: [MOESC.lichtKalt], bunt: [MOESC.lichtRot, MOESC.lichtGelb, MOESC.lichtGruen, MOESC.lichtBlau, MOESC.lichtLila] };
let lightsKey = '';
// Ankerpunkte aus REG.anker (Etappe F4b, R2-4.6): Schuppendach, Bäume, Pergola, Mauer und Pfosten am Rasenrand. id wie in sanPower (28-schuppen.js).
// Eine Kette ist 1,2 m bis LMAX lang, je Ort höchstens so lang wie im Paket; der Durchhang folgt der Länge und bleibt unter 45 cm.
const LMAX = 14, LMIN = 1.2, PFOSTENH = 2.3, LCHAIN_MAX = 6;
const ankerListe = () => {
  const out = [], add = (k, id, n, p, max) => out.push({ k, id: k + ':' + id, n, p, max: max || LMAX }), L = GARD.lawn, V = (x, y, z) => new THREE.Vector3(x, y, z);
  (REG.anker || [{ k: 'dach' }]).filter((a) => GIBT.huette || a.k !== 'dach').forEach(({ k, max }) => {
    if (k === 'dach') ['kl', 'kr', 'hl', 'hr'].forEach((q) => add(k, q, SHN().dach, shedPt(q), max));
    if (k === 'baum') GARD.trees.forEach((t) => add(k, t.id, OBST[t.art].baum || OBST[t.art].n, V(t.x, Math.max(1.2, ulOf(t.art, t.ul).stem + 0.2), t.z), max));
    if (k === 'pergola' && REG.pergola) { const g = REG.pergola, z = -0.2 - L.d / 2 + g.zN; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b], i) => add(k, i, 'Pergola', V(g.x + a * (g.w / 2 - 0.06), (g.y || 0) + g.h, z + b * (g.d / 2 - 0.06)), max)); }
    if (k === 'mauer' && (GEL.mauer || {}).N === 'hang') [-0.4, -0.2, 0, 0.2].forEach((f, i) => add(k, i, 'Mauer', V(f * L.w, (GEL.terrasse ? GEL.terrasse.y : 0) + 1.22, -0.2 - L.d / 2 + 0.08), max));
    if (k === 'glas' && GEL.innen) { const x = L.w / 2, z0 = -0.2 - L.d / 2, z1 = GEL.hof ? hofZ() : -0.2 + L.d / 2; [-1, -0.4, 0.4, 1].forEach((a, i) => [z0, z1].forEach((z, j) => add(k, i * 2 + j, 'Glashaus', V(a * x, RAUMH, z), max))); } // an der Traufe
    if (k === 'pfosten') [[-1, 1], [0, 1], [1, 1], [1, 0], [-1, 0]].forEach(([a, b], i) => {
      const x = a * (L.w / 2 - 0.45), z = -0.2 + b * (L.d / 2 - 0.45), nah = (o, r) => Math.hypot(o.x - x, o.z - z) < r;
      if (nearShed(x, z, 0.3) || BEDS.some((q) => Math.abs(q.x - x) < q.w / 2 + 0.2 && Math.abs(q.z - z) < q.d / 2 + 0.2) || GARD.trees.some((t) => nah(t, 0.7)) || extraBlocked(x, z, 0.2)) return;
      const y = terraceY(x, z); add(k, i, 'Pfosten', V(x, y + PFOSTENH, z), max);
    });
  });
  return out;
};
const ankerWeit = (a, b) => a.p.distanceTo(b.p), ankerOk = (a, b) => a.id !== b.id && ankerWeit(a, b) >= LMIN && ankerWeit(a, b) <= Math.min(a.max, b.max);
// Enden der Kette (oder ganze Kette A → B → C …); fehlt eins (Baum gefällt, Pfosten verbaut), hängt sie wieder vorn am Schuppendach
const lightsAnker = (L) => {
  const E = lightEnds(L), all = ankerListe(), kb = { k: 'dach', id: 'dach:kb', n: SHN().dach, p: shedPt('kb') }, find = (id) => (id === 'dach:kb' ? kb : all.find((x) => x.id === id));
  if (Array.isArray(E.pts) && E.pts.length >= 2) {
    const resolved = [];
    for (const id of E.pts) {
      const q = id === 'baum' && resolved.length ? all.filter((x) => x.k === 'baum').sort((p, r) => ankerWeit(resolved[resolved.length - 1], p) - ankerWeit(resolved[resolved.length - 1], r))[0] : find(id);
      if (q && resolved[resolved.length - 1] !== q) resolved.push(q);
    }
    if (resolved.length >= 2) return resolved;
  }
  let a = find(E.a), b = E.b === 'baum' && a ? all.filter((x) => x.k === 'baum').sort((p, q) => ankerWeit(a, p) - ankerWeit(a, q))[0] : find(E.b);
  if (!GIBT.huette && (!a || !b || a === b || a === kb || b === kb)) { a = null; for (const p of all) { b = all.find((q) => ankerOk(p, q)); if (b) { a = p; break; } } }
  if (!a || !b || a === b) { a = { k: 'dach', n: SHN().dach, p: shedPt('kl') }; b = { k: 'dach', n: SHN().dach, p: shedPt('kr') }; }
  return [a, b];
};
const lightsSag = (a, b) => Math.min(0.45, 0.04 + 0.05 * a.p.distanceTo(b.p));
const lightsPath = (L) => { const list = lightsAnker(L), a = list[0], b = list[list.length - 1]; return [a.p, b.p, lightsSag(a, b)]; };
const lightsPts = (a, b, sag) => { const n = Math.max(8, Math.round(a.distanceTo(b) / 0.09)), pts = []; for (let i = 0; i <= n; i++) { const u = i / n, p = a.clone().lerp(b, u); p.y -= sag * 4 * u * (1 - u); pts.push(p); } return pts; };
const lightPole = (p) => { const y = terraceY(p.x, p.z), h = p.y - y, m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, h, 7), lam(STYLE.topf.holz)); m.position.set(p.x, y + h / 2, p.z); m.castShadow = true; return m; };
// Aufhängen: zwei oder mehr Punkte (A → B → C …) im Garten antippen, die Vorschau zeigt Verlauf und Länge, erst „Hier aufhängen“ übernimmt sie.
const ankM = { frei: new THREE.MeshBasicMaterial({ color: SZPC.platzOk, depthTest: false }), wahl: new THREE.MeshBasicMaterial({ color: SZPC.platzRot, depthTest: false }), rand: new THREE.MeshBasicMaterial({ color: SZPC.platzRand, depthTest: false }) };
const ankG = new THREE.SphereGeometry(1, 14, 10);
const lightsPlaceStart = () => {
  const all = ankerListe(); const jetzt = lightsAnker(pwrOf().lights).map((q) => all.find((x) => x.id === q.id)).filter(Boolean);
  let chain = [];
  let vor = jetzt.length >= 2 && jetzt.slice(1).every((q, i) => ankerOk(jetzt[i], q)) ? jetzt : null;
  if (!vor) for (const x of all) { const y = all.find((q) => ankerOk(x, q)); if (y) { vor = [x, y]; break; } }
  let istVorschlag = !!vor;
  if (vor) chain = vor.slice();
  goGarden(); animTo({ tx: 0, tz: LAWN.z, ty: 0.6, el: 38, ppm: fitGarden() * 0.9 }, 650); // ganzer Garten im Bild, damit alle Punkte zu sehen sind
  const lastOf = () => (chain.length ? chain[chain.length - 1] : null);
  const waehlbar = () => {
    const von = lastOf();
    if (!von || istVorschlag) return all.filter((x) => all.some((y) => ankerOk(x, y)));
    if (chain.length >= LCHAIN_MAX) return [von];
    return all.filter((x) => x === von || ankerOk(von, x));
  };
  const chainLen = (L) => L.slice(1).reduce((s, q, i) => s + ankerWeit(L[i], q), 0);
  treePlace = { pick: vor ? { list: vor.slice() } : null, gen: {
    go: 'Hier aufhängen',
    text: (p) => {
      if (p && p.list && p.list.length >= 2) {
        const len = chainLen(p.list).toFixed(1).replace('.', ',');
        return p.list.length === 2 ? p.list[0].n + ' bis ' + p.list[1].n + ', ' + len + ' m' : p.list.map((q) => q.n).join(' → ') + ', ' + len + ' m';
      }
      return chain.length === 1 ? 'Zweiten Punkt antippen' : 'Lichterkette: ersten Punkt antippen';
    },
    tap: (x, y) => {
      const best = waehlbar().map((q) => { const s = proj(q.p.x, q.p.y, q.p.z); return { q, d: Math.hypot(s[0] - x, s[1] - y) }; }).sort((a, b) => a.d - b.d)[0];
      if (!best || best.d > 36) { toast(chain.length ? 'Tippe einen der grünen Punkte an. Weiter weg reicht die Kette nicht.' : 'Tippe einen der grünen Punkte an.'); return; }
      if (istVorschlag) {
        istVorschlag = false;
        chain = [best.q];
        treePlace.pick = null;
      } else if (!chain.length) {
        chain = [best.q];
        treePlace.pick = null;
      } else if (best.q === lastOf()) {
        chain.pop();
        treePlace.pick = chain.length >= 2 ? { list: chain.slice() } : null;
      } else if (chain.length < LCHAIN_MAX) {
        chain.push(best.q);
        treePlace.pick = { list: chain.slice() };
      }
      tpBuild(); tpBar();
    },
    draw: (g, p) => {
      const active = p && p.list ? p.list : chain;
      waehlbar().forEach((q) => { const an = active.includes(q); [[ankM.rand, 0.1, 5], [an ? ankM.wahl : ankM.frei, 0.07, 6]].forEach(([mt, r, o]) => { const m = new THREE.Mesh(ankG, mt); m.scale.setScalar(r * (an ? 1.3 : 1)); m.position.copy(q.p); m.renderOrder = o; g.add(m); }); if (q.k === 'pfosten') g.add(lightPole(q.p)); });
      if (active.length < 2) return;
      const cols = LCOL[pwrOf().lights.col];
      let bi = 0;
      for (let s = 0; s < active.length - 1; s++) {
        const pts = lightsPts(active[s].p, active[s + 1].p, lightsSag(active[s], active[s + 1]));
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: MOESC.draht })));
        pts.forEach((q, i) => { if (i % 2) return; const m = new THREE.Mesh(blosGeo, new THREE.MeshBasicMaterial({ color: cols[(bi++) % cols.length] })); m.scale.setScalar(0.028); m.position.copy(q); g.add(m); });
      }
    },
    done: (p) => {
      const L = p.list || []; if (L.length < 2) return;
      const o = JSON.parse(JSON.stringify(pwrOf()));
      const ids = L.map((q) => q.id);
      Object.assign(o.lights, { a: ids[0], b: ids[ids.length - 1], pts: ids });
      o.on.lights = true;
      CMD.power(o);
      toast('Die Lichterkette hängt: ' + (L.length === 2 ? L[0].n + ' bis ' + L[1].n : L.map((q) => q.n).join(' → ')) + '.');
    }
  } };
  holdTime(); tpBuild(); tpBar();
};
let _lightGlows = [], _lightBulbs = [], _eveWinCol = null, _eveWinVec = new THREE.Vector3(), _eveWinList = [], _eveWinVer = -1, _eveSkyOp = '', _rainWashOp = '', _eveLastK = -1;
const buildLights = () => {
  lightsG.children.slice().forEach((o) => { lightsG.remove(o); if (o.geometry && o.geometry !== blosGeo) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  _lightGlows = []; _lightBulbs = [];
  if (!stromDa() || !pwrOf().on.lights) return;
  const L = pwrOf().lights, list = lightsAnker(L), cols = LCOL[L.col];
  const seenPole = new Set();
  list.forEach((q) => { if (q.k === 'pfosten' && !seenPole.has(q.id)) { seenPole.add(q.id); lightsG.add(lightPole(q.p)); } });
  let bi = 0;
  for (let s = 0; s < list.length - 1; s++) {
    const a = list[s], b = list[s + 1], pts = lightsPts(a.p, b.p, lightsSag(a, b));
    lightsG.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: MOESC.draht })));
    pts.forEach((p, i) => {
      if (i % 2) return;
      const col = cols[(bi++) % cols.length];
      const bulb = new THREE.Mesh(blosGeo, new THREE.MeshBasicMaterial({ color: MOESC.lampeAus })); bulb.scale.setScalar(0.016); bulb.position.copy(p).add(new THREE.Vector3(0, -0.02, 0)); bulb.userData.col = col; lightsG.add(bulb); _lightBulbs.push(bulb);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); gl.scale.setScalar(0.22); gl.position.copy(bulb.position); gl.userData.glow = 1; lightsG.add(gl); _lightGlows.push(gl);
    });
  }
};
const mothTex = (f) => hiTex(32, 24, (g) => { g.fillStyle = MOESC.mottenFluegel; const wy = f ? 8 : 12; g.beginPath(); g.ellipse(10, wy, 8, 5, -0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(22, wy, 8, 5, 0.4, 0, 7); g.fill(); fE(g, 16, 13, 2.5, 6, MOESC.mottenLeib); });
const batTex = (f) => hiTex(64, 32, (g) => { g.fillStyle = MOESC.fledermaus; g.beginPath(); g.moveTo(32, 14); if (f) { g.quadraticCurveTo(18, 2, 2, 8); g.quadraticCurveTo(14, 14, 32, 20); g.quadraticCurveTo(50, 14, 62, 8); g.quadraticCurveTo(46, 2, 32, 14); } else { g.quadraticCurveTo(16, 18, 4, 26); g.quadraticCurveTo(16, 20, 32, 20); g.quadraticCurveTo(48, 20, 60, 26); g.quadraticCurveTo(48, 18, 32, 14); } g.fill(); fE(g, 32, 16, 4, 5, MOESC.fledermaus); });
const moths = [0, 1, 2, 3, 4, 5].map(() => mkFlat(0.06, 0.045)), bat = mkFlat(0.22, 0.11);
const LTEX = {}; const ltex = (k, mk) => LTEX[k] || (LTEX[k] = mk());
// Nachtfalter am Licht: warmweiß wenige, kaltweiß und bunt viele (mehr Blau- und UV-Anteil)
const mothsAt = (d) => { if (d < seas('mottenVon') || d > seas('mottenBis') || WX.tmin[d] < 5) return 0; return ({ warm: 2, kalt: 6, bunt: 5 })[pwrOf().lights.col] || 2; };
// ---------- Springbrunnen ----------
const jet = [0, 1, 2, 3, 4, 5, 6, 7].map(() => { const m = new THREE.Mesh(blosGeo, new THREE.MeshBasicMaterial({ color: MOESC.brunnenTropfen, transparent: true, opacity: 0.85 })); m.scale.setScalar(0.014); m.visible = false; scene.add(m); return m; });
// Dunkelheit im Jahreslauf: Das Bild kennt keine Tageszeit. Mit REG.scene.uhr zeigt es das ganze Jahr dieselbe Uhrzeit, der Himmel folgt dem Sonnenstand dort (0 hell, 1 Nacht).
// Reines Bild: Die Rechnung nimmt immer den ganzen Tag. Drinnen bleibt es heller als am Himmel (eveL), damit Beete lesbar sind.
const dunkelK = () => { const u = (REG.scene || {}).uhr; return u == null || st.sun || st.roots ? 0 : Math.max(0, Math.min(1, (0.12 - sunAt(Math.floor(st.day), u).el) / 0.3)); };
const _lightsSig = () => {
  const pw = pwrOf(), L = pw.lights, tr = GARD.trees;
  let ts = ''; for (let i = 0; i < tr.length; i++) ts += tr[i].id + ':' + tr[i].x + ',' + tr[i].z + ';';
  return (stromDa() ? 1 : 0) + '|' + (pw.on.lights ? 1 : 0) + '|' + (Array.isArray(L.pts) ? L.pts.join(',') : (L.a || '') + '|' + (L.b || '')) + '|' + (L.col || '') + '|' + SHED.x + ',' + SHED.z + ',' + SHED.w + ',' + SHED.h + ',' + SHED.d + ',' + (GARD.shed.rot || 0) + '|' + GARD.lawn.w + 'x' + GARD.lawn.d + '|' + BEDS.length + '|' + ts;
};
const eveTick = (t, dt) => {
  const dk = dunkelK(), sanft = Math.min(1, dt * 2.5); eveK += ((eveOn ? 1 : dk) - eveK) * sanft; eveL += ((eveOn ? (ABRUNDE.an ? 0.62 : 1) : dk * 0.34) - eveL) * sanft;
  hemi.intensity = STYLE.c('hemiStaerke') - STYLE.c('hemiAbendMinus') * eveL; hemi.color.copy(hemi0).lerp(hemiEve, eveL); sunL.color.copy(sun0).lerp(sunEve, eveL); sunL.intensity = (sunL.userData.base != null ? sunL.userData.base : STYLE.c('sonneStaerke')) * (1 - STYLE.c('sonneAbendMinus') * eveL);
  const ekS = eveK.toFixed(3); if (ekS !== _eveSkyOp) { _eveSkyOp = ekS; eveSky.style.opacity = ekS; }
  if (polarG && eveK > 0.02) { const [v, b] = REG.scene.polarlicht, q = Math.floor(st.day), an = (v > b ? q >= v || q <= b : q >= v && q <= b) && !freiWx().rain && !freiWx().snow; polarG.style.opacity = an ? (REDUCE ? 0.85 : 0.75 + 0.2 * Math.sin(t / 1900)).toFixed(3) : 0; }
  jahrTick(st.day, sunL.userData.hoch != null ? sunL.userData.hoch : 1);
  if (REGEN_SCHLEIER) { const rwS = (wxNow.aus.rain * 0.72 * (1 - eveK)).toFixed(3); if (rwS !== _rainWashOp) { _rainWashOp = rwS; rainWash.style.opacity = rwS; } }
  if (typeof bgHillPaths !== 'undefined' && bgHillPaths.length) {
    const hk = eveK.toFixed(2) + '|' + wxNow.aus.cover.toFixed(2) + '|' + wxNow.aus.rain.toFixed(2);
    if (hk !== hillLastK) {
      hillLastK = hk;
      bgHillPaths.forEach((p, i) => {
        hillTmp.copy(hillDay[i]).lerp(hillRain[i], wxNow.aus.rain * 0.75).lerp(hillWin[i], wxNow.aus.cover * 0.85).lerp(hillEve[i], eveK);
        p.setAttribute('fill', '#' + hillTmp.getHexString());
      });
    }
  }
  if (!_eveWinCol) _eveWinCol = new THREE.Color(MOESC.lichtWarm);
  if (typeof shedBody !== 'undefined' && shedBody.children.length !== _eveWinVer) {
    _eveWinVer = shedBody.children.length; _eveWinList = [];
    shedBody.traverse((o) => { if (o.userData.winGlow && o.material) { if (!o.userData.w0) o.userData.w0 = o.material.color.clone(); _eveWinList.push(o); } });
  }
  if (_eveWinList.length && (Math.abs(eveK - _eveLastK) > 0.002 || (eveK > 0.04 && ABEND_DEKO))) {
    _eveLastK = eveK;
    for (let i = 0; i < _eveWinList.length; i++) {
      const o = _eveWinList[i]; o.material.color.copy(o.userData.w0).lerp(_eveWinCol, eveK * 0.95);
      if (o.material.emissive) { o.material.emissive.copy(_eveWinCol); o.material.emissiveIntensity = eveK * 0.9; }
    }
    if (ABEND_DEKO && eveK > 0.04) { _eveWinList[0].getWorldPosition(_eveWinVec); winGlowSp.visible = true; winGlowSp.position.copy(_eveWinVec); winGlowSp.material.opacity = eveK * (0.55 + 0.08 * Math.sin(t / 420)); } else winGlowSp.visible = false;
  } else if (winGlowSp.visible && eveK <= 0.04) winGlowSp.visible = false;
  const d = Math.floor(st.day), q = dI(d), key = _lightsSig();
  if (key !== lightsKey) { lightsKey = key; buildLights(); }
  const lit = eveK > 0.05 && powOk('lights', q), gk = lit ? eveK : 0;
  for (let i = 0; i < _lightGlows.length; i++) { const o = _lightGlows[i]; o.material.opacity = gk ? 0.9 * gk * (0.85 + 0.15 * Math.sin(t / 300 + o.position.x * 9)) : 0; }
  for (let i = 0; i < _lightBulbs.length; i++) { const o = _lightBulbs[i], col = gk > 0.1 ? o.userData.col : MOESC.lampeAus; if (o.userData._lc !== col) { o.userData._lc = col; o.material.color.set(col); } }
  const ffOn = ABEND_DEKO && eveK > 0.12 && d >= seas('mottenVon') && d <= seas('mottenBis') && WX.tmin[q] >= 6 && !wxNow.rain;
  fireflies.forEach((sp) => {
    if (!ffOn) { if (sp.visible) sp.visible = false; return; }
    const u = sp.userData, tt = t / 1000 * u.sp + u.ph;
    sp.visible = true;
    sp.position.set(LAWN.x + (u.u - 0.5) * LAWN.w * 0.85 + Math.sin(tt * 0.7) * 0.25, u.h + Math.sin(tt * 1.1) * 0.12, LAWN.z + (u.v - 0.5) * LAWN.d * 0.85 + Math.cos(tt * 0.55) * 0.22);
    sp.material.opacity = eveK * (0.25 + 0.65 * Math.max(0, Math.sin(tt * 2.1)));
  });
  const nm = lit && !REDUCE ? mothsAt(q) : 0;
  moths.forEach((m, i) => { if (i >= nm || !_lightGlows.length) { if (m.visible) m.visible = false; return; } const c = _lightGlows[(i * 3) % _lightGlows.length].position, u = t / 1000 * (2.2 + i * 0.3) + i;
    showFlat(m, c.x + Math.cos(u) * 0.12, c.y + Math.sin(u * 1.7) * 0.07, c.z + Math.sin(u) * 0.1, ltex('moth' + (Math.floor(t / 70 + i) % 2), () => mothTex(Math.floor(t / 70 + i) % 2))); });
  if (nm >= 2 && d >= seas('fledermausVon') && d <= seas('fledermausBis') && _lightGlows.length) { const c = _lightGlows[Math.floor(_lightGlows.length / 2)].position, u = t / 1000 * 0.9; bat.userData.face = Math.cos(u) > 0 ? 1 : -1; showFlat(bat, c.x + Math.sin(u) * 0.9, c.y + 0.5 + Math.sin(u * 2.3) * 0.15, c.z + Math.cos(u) * 0.6, ltex('bat' + (Math.floor(t / 110) % 2), () => batTex(Math.floor(t / 110) % 2))); } else if (bat.visible) bat.visible = false;
  // Springbrunnen: ein kleiner Strahl in der Teichmitte
  const p = GARD.pond, fon = p && !st.roots && fountainOn(q) && WX.tmax[q] > 0 && !REDUCE;
  jet.forEach((m, i) => { if (!fon) { if (m.visible) m.visible = false; return; } const k = ((t / 900 + i / jet.length) % 1), a = i * 2.4; m.visible = true; m.position.set(p.x + Math.cos(a) * 0.12 * k, 0.02 + 0.32 * 4 * k * (1 - k), p.z + Math.sin(a) * 0.12 * k); });
  if (fon && Math.random() < dt * 3 && typeof pondRipple === 'function') pondRipple(p.x + (Math.random() - 0.5) * 0.25, p.z + (Math.random() - 0.5) * 0.2);
};

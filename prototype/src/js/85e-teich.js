// ---------- Gartenteich (Roadmap Phase 6.2): Bild, Leben, Anlegen, Menü ----------
// Das Modell steht in 42-teich.js. Hier: Wasser mit Ufer und Steinen, Schilf, Seerosen (Naturteich), Goldfische (Fischteich),
// Frösche am Ufer, Libellen über dem Wasser, Ringe auf dem Wasser. Algen färben das Wasser grün, im Frost friert es zu.
const MOETC = STYLE.g('moebel'); // Farben im Stil-Paket (00e-stil-moebel.js)
const pondMs = {
  water: new THREE.MeshPhongMaterial({ color: MOETC.wasser, transparent: true, opacity: 0.84, shininess: 30, specular: MOETC.wasserGlanz, depthWrite: false }),
  bank: lam(MOETC.ufer), rim: lam(MOETC.rand), stone: new THREE.MeshPhongMaterial({ color: MOETC.stein, flatShading: true, shininess: 0, specular: 0 }),
  reed: lam(MOETC.schilf), cat: lam(MOETC.kolben), pad: lam(MOETC.blatt), lily: lam(MOETC.lilie), fish: new THREE.MeshBasicMaterial({ color: MOETC.fisch, transparent: true, opacity: 0.82, depthWrite: false }),
  ring: new THREE.MeshBasicMaterial({ color: MOETC.wellenRing, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })
};
const PONDG = { stone: new THREE.IcosahedronGeometry(1, 0), reed: new THREE.ConeGeometry(0.012, 1, 4), cat: new THREE.CylinderGeometry(0.018, 0.018, 0.09, 6), pad: new THREE.CircleGeometry(1, 14, 0.3, 5.7), lily: new THREE.IcosahedronGeometry(1, 0), fish: new THREE.CircleGeometry(1, 10) };
PONDG.reed.translate(0, 0.5, 0);
let pondKey = '';
// je Teich eine Gruppe mit eigenem Wasser, Fischen, Ringen, Frosch und Libellen
const POND3 = TEICHIDS.map(() => ({ G: null, water: null, wm: pondMs.water.clone(), rm: pondMs.ring.clone(), geo: [], fish: [], rip: [], feedT: 0, feedAt: null }));
const teichPlatz = (id) => POND3[TEICHIDS.indexOf(id)];
// Umriss: Ellipse mit leichtem Wellenrand, damit es nicht wie ein Planschbecken aussieht
const pondShape = (w, d, grow) => { const sh = new THREE.Shape(); for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI * 2, r = 1 + 0.06 * Math.sin(3 * a + 1) + 0.04 * Math.sin(5 * a), x = Math.cos(a) * (w / 2 + grow) * r, z = Math.sin(a) * (d / 2 + grow) * r; if (k) sh.lineTo(x, z); else sh.moveTo(x, z); } return sh; };
const pondFlat = (T, w, d, grow, m, y) => { const g = new THREE.ShapeGeometry(pondShape(w, d, grow)); g.rotateX(-Math.PI / 2); T.geo.push(g); const o = new THREE.Mesh(g, m); o.position.y = y; o.userData.pond = 1; return o; };
const buildPond = (T, p) => {
  if (T.G) scene.remove(T.G); T.geo.forEach((g) => g.dispose()); T.geo = []; T.fish = []; T.rip = []; T.water = null; T.G = null;
  if (!p || st.roots) return;
  const [w, d] = pondWD(p), pondG = T.G = new THREE.Group(); scene.add(pondG); pondG.position.set(p.x, 0, p.z);
  let s = 31 + Math.round(p.x * 7 + p.z * 13); const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  pondG.add(pondFlat(T, w, d, 0.16, pondMs.rim, 0.006), pondFlat(T, w, d, 0.05, pondMs.bank, 0.008));
  T.water = pondFlat(T, w, d, -0.02, T.wm, 0.013); T.water.renderOrder = 2; pondG.add(T.water);
  // Steine am Ufer
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2 + r() * 0.2, m = new THREE.Mesh(PONDG.stone, pondMs.stone), sc = 0.04 + r() * 0.05; m.position.set(Math.cos(a) * (w / 2 + 0.1), sc * 0.4, Math.sin(a) * (d / 2 + 0.1)); m.scale.set(sc * 1.3, sc, sc); m.rotation.set(r() * 3, r() * 3, r() * 3); m.userData.pond = 1; pondG.add(m); }
  // Schilf an einem Ende (im Naturteich mehr), mit zwei Rohrkolben
  const nR = p.kind === 'natur' ? 14 : 6;
  for (let k = 0; k < nR; k++) { const a = -0.5 + r() * 1.1, m = new THREE.Mesh(PONDG.reed, pondMs.reed), h = 0.35 + r() * 0.3; m.position.set(Math.cos(a) * w * 0.42, 0, Math.sin(a) * d * 0.42); m.scale.set(1, h, 1); m.rotation.z = (r() - 0.5) * 0.25; m.userData.pond = 1; pondG.add(m); if (k < 2) { const c = new THREE.Mesh(PONDG.cat, pondMs.cat); c.position.set(m.position.x, h * 0.85, m.position.z); pondG.add(c); } }
  // Seerosen im Naturteich
  if (p.kind === 'natur') for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(PONDG.pad, pondMs.pad), sc = 0.06 + r() * 0.04; m.rotation.set(-Math.PI / 2, 0, r() * 6); m.position.set((r() - 0.6) * w * 0.55, 0.016, (r() - 0.5) * d * 0.55); m.scale.setScalar(sc); m.userData.pad = 1; pondG.add(m); if (k < 2) { const f = new THREE.Mesh(PONDG.lily, pondMs.lily); f.position.set(m.position.x + 0.02, 0.03, m.position.z); f.scale.setScalar(0.025); f.userData.lily = 1; pondG.add(f); } }
  // Goldfische unter der Wasserfläche
  if (p.kind === 'fisch') for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(PONDG.fish, pondMs.fish); m.rotation.x = -Math.PI / 2; m.scale.set(0.085, 0.034, 1); m.position.set((r() - 0.5) * w * 0.5, 0.0145, (r() - 0.5) * d * 0.5); m.renderOrder = 3; m.userData.fish = { a: r() * 6.28, v: 0.06 + r() * 0.05, t: 0 }; pondG.add(m); T.fish.push(m); }
};
// Frosch und Libelle als flache Bilder (wie die übrigen Tiere, 66-getier.js)
const frogTex = (pose) => hiTex(64, 48, (g) => {
  const body = MOETC.froschKoerper, dark = MOETC.froschDunkel, belly = MOETC.froschBauch;
  if (pose === 'jump') { fE(g, 34, 24, 15, 7, body, -0.3); g.strokeStyle = body; g.lineWidth = 4; g.beginPath(); g.moveTo(22, 28); g.lineTo(8, 36); g.moveTo(42, 22); g.lineTo(54, 14); g.stroke(); fE(g, 44, 18, 2.4, 2.4, MOETC.froschAugeWeiss); fE(g, 44.5, 18, 1.2, 1.2, MOETC.froschPupille); return; }
  fE(g, 32, 40, 16, 6, dark); fE(g, 32, 32, 15, 11, body); fE(g, 34, 36, 9, 5, belly);
  [[24, 22], [38, 22]].forEach(([x, y]) => { fE(g, x, y, 5, 5, body); fE(g, x, y - 0.5, 2.6, 2.6, MOETC.froschAuge); fE(g, x + 0.6, y - 0.5, 1.4, 1.4, MOETC.froschPupille); });
  g.strokeStyle = dark; g.lineWidth = 1.6; g.beginPath(); g.arc(31, 28, 6, 0.3, 2.8); g.stroke();
  if (pose === 'croak') fE(g, 31, 33, 5, 4, MOETC.froschKehle);
});
const flyTex = (f) => hiTex(48, 32, (g) => {
  g.fillStyle = MOETC.libelleFluegel; const wy = f ? 10 : 14; [[18, wy], [30, wy]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 8, 3, x < 24 ? -0.5 : 0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 5, 7, 2.6, x < 24 ? -0.35 : 0.35, 0, 7); g.fill(); });
  g.strokeStyle = MOETC.libelleLeib; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(10, 18); g.lineTo(38, 18); g.stroke(); fE(g, 40, 18, 3, 3, MOETC.libelleKopf);
});
const PTEX = {}; const ptex = (k, mk) => PTEX[k] || (PTEX[k] = mk());
POND3.forEach((T) => { T.frog = mkFlat(0.16, 0.12); T.flies = [mkFlat(0.14, 0.09), mkFlat(0.14, 0.09)]; });
const pondRipple = (x, z, big, p) => { p = p || GARD.pond; const T = teichPlatz(teichId(p)); if (!T.G) return; const [w, dd] = pondWD(p), lx = x - p.x, lz = z - p.z, e = Math.hypot(lx / (w * 0.5 || 1), lz / (dd * 0.5 || 1)), maxR = Math.max(0.03, (1 - Math.min(0.95, e)) * Math.min(w, dd) * 0.45); const m = new THREE.Mesh(TPG.ring, T.rm); m.rotation.x = -Math.PI / 2; m.position.set(lx, 0.017, lz); m.userData.t0 = performance.now(); m.userData.big = big ? 1.6 : 1; m.userData.maxR = maxR; m.renderOrder = 3; T.G.add(m); T.rip.push(m); };
const pondWarm = (d) => WX.tmax[d] > 12 && d > seas('teichWarmVon') && d < seas('teichWarmBis');
const animPond = (t, dt) => {
  const ts = teiche();
  let key = (st.roots ? '1' : '0') + '|' + ts.length + '|';
  for (let i = 0; i < ts.length; i++) {
    const p = ts[i];
    if (!p) { key += ';'; continue; }
    for (const k in p) { const v = p[k]; key += k + ':' + (v && typeof v === 'object' ? JSON.stringify(v) : v) + ','; }
    key += ';';
  }
  if (key !== pondKey) { pondKey = key; TEICHIDS.forEach((id, i) => buildPond(POND3[i], teichVon(id))); }
  TEICHIDS.forEach((id, i) => animTeich(POND3[i], teichVon(id), i, t, dt));
};
const animTeich = (T, p, nr, t, dt) => {
  if (!p || st.roots || !T.water) { T.frog.visible = false; T.flies.forEach((m) => { m.visible = false; }); return; }
  const d = Math.floor(st.day), q = dI(d), [w, dd] = pondWD(p), ice = WX.tmax[q] < 0 || (WX.tmax[q] < 2 && WX.tmin[q] < -4), alg = pondAlg(p, d);
  T.wm.color.set(ice ? MOETC.eis : lerpC(MOETC.wasserKlar, MOETC.wasserAlgen, Math.min(1, alg * 1.3))); T.wm.opacity = ice ? 0.96 : 0.84;
  T.G.children.forEach((o) => { if (o.userData.pad) o.visible = d > seas('seerosenblattVon') && d < seas('seerosenblattBis') && !ice; if (o.userData.lily) o.visible = d > seas('seerosenBlueteVon') && d < seas('seerosenBlueteBis'); });
  // Fische: langsame Kreise, beim Füttern zum Futter
  T.fish.forEach((m) => { const F = m.userData.fish; m.visible = !ice;
    let tx, tz; if (T.feedAt && t < T.feedT) { [tx, tz] = T.feedAt; } else { F.a += (Math.sin(t / 1700 + F.v * 50) * 0.6) * dt; tx = m.position.x + Math.cos(F.a) * 0.2; tz = m.position.z + Math.sin(F.a) * 0.2; }
    const dx = tx - m.position.x, dz = tz - m.position.z, L = Math.hypot(dx, dz) || 1, sp = (T.feedAt && t < T.feedT ? 0.18 : F.v) * dt * (REDUCE ? 0.3 : 1);
    if (L > 0.03) { m.position.x += dx / L * Math.min(sp, L); m.position.z += dz / L * Math.min(sp, L); m.rotation.z = -Math.atan2(dz, dx); }
    // im Becken halten
    const ex = m.position.x / (w * 0.4), ez = m.position.z / (dd * 0.4), e = Math.hypot(ex, ez); if (e > 1) { m.position.x /= e; m.position.z /= e; F.a += Math.PI * 0.7; } });
  // Ringe auf dem Wasser (nie größer als der Abstand zum Ufer)
  T.rip = T.rip.filter((m) => { const k = (t - m.userData.t0) / 1400; if (k > 1) { T.G.remove(m); return false; } const rMax = m.userData.maxR || Math.min(w, dd) * 0.35; m.scale.setScalar(Math.min(rMax, 0.03 + 0.16 * k * m.userData.big)); T.rm.opacity = 0.6 * (1 - k); return true; });
  if (!REDUCE && !ice && Math.random() < dt * (WX.rain[q] > 1 ? 2.5 : 0.25)) pondRipple(p.x + (Math.random() - 0.5) * w * 0.6, p.z + (Math.random() - 0.5) * dd * 0.6, false, p);
  // Frosch am Ufer (Naturteich, warme Tage), ab und zu ein Sprung ins Wasser; quakt abends im Frühling
  const amph = pondAmph(d, p), pondFrog = T.frog, frog = amph > 0.2 && pondWarm(q) && isCozy();
  if (frog) { const a = 2.2 + 0.25 * Math.sin(d), fx = p.x + Math.cos(a) * (w / 2 + 0.04), fz = p.z + Math.sin(a) * (dd / 2 + 0.04), cyc = (t / 1000 + d * 7 + nr * 5) % 16;
    const pose = cyc > 14.6 ? 'jump' : cyc % 5 < 0.6 && d < seas('froschRufBis') ? 'croak' : 'sit'; pondFrog.userData.face = Math.cos(a) > 0 ? -1 : 1;
    showFlat(pondFrog, cyc > 14.6 ? fx - Math.cos(a) * (cyc - 14.6) * 0.25 : fx, cyc > 14.6 ? 0.02 + 0.12 * Math.sin((cyc - 14.6) / 1.4 * Math.PI) : 0.01, cyc > 14.6 ? fz - Math.sin(a) * (cyc - 14.6) * 0.25 : fz, ptex('frog' + pose, () => frogTex(pose)));
    if (cyc > 15.95 && !T.splash) { T.splash = 1; pondRipple(fx - Math.cos(a) * 0.35, fz - Math.sin(a) * 0.35, true, p); } else if (cyc < 15) T.splash = 0;
    if (cyc > 15.9) pondFrog.visible = false; } else pondFrog.visible = false;
  // Libellen über dem Wasser im Hochsommer an trockenen, warmen Tagen
  const nFly = isCozy() && d > seas('libelleVon') && d < seas('libelleBis') && WX.tmax[q] > 18 && WX.rain[q] < 1 ? (p.kind === 'natur' && amph > 0 ? 2 : 1) : 0;
  T.flies.forEach((m, i) => { if (i >= nFly) { m.visible = false; return; } const u = t / 1000 * (0.7 + i * 0.25) + i * 2, hov = Math.sin(u * 0.5) > 0.6;
    const x = p.x + Math.cos(u * (hov ? 0.05 : 1)) * w * 0.38, z = p.z + Math.sin(u * 1.3 * (hov ? 0.05 : 1)) * dd * 0.35; m.userData.face = Math.cos(u) > 0 ? -1 : 1;
    showFlat(m, x, 0.28 + 0.06 * Math.sin(u * 3), z, ptex('fly' + (Math.floor(t / 60) % 2), () => flyTex(Math.floor(t / 60) % 2))); });
};
// ---------- Anlegen ----------
const pondSpotAt = (x, z, size, id) => {
  const [w, d] = POND[size], self = id === 'neu' ? null : teichVon(id || 'pond');
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, px = x + Math.cos(a) * (w / 2 + 0.15), pz = z + Math.sin(a) * (d / 2 + 0.15); if (!inLawn(px, pz, 0.1) || !nurUnten(px, pz, 0.1)) return null; if (k % 2 === 0 && onPath(x + Math.cos(a) * w * 0.3, z + Math.sin(a) * d * 0.3)) return null; }
  if (onPath(x, z)) return null;
  const bl = blockers().filter((b) => !(self && b[0] === 'r' && Math.abs(b[1] - self.x) < 1e-6 && Math.abs(b[2] - self.z) < 1e-6));
  if (bl.some(([t, bx, bz, a, b]) => { const hw = a, hd = t === 'r' ? b : a; return Math.abs(x - bx) < hw + w / 2 + 0.04 && Math.abs(z - bz) < hd + d / 2 + 0.04; })) return null;
  if (GARD.trees.concat(waldListe()).some((t) => Math.hypot(x - t.x, z - t.z) < Math.max(w, d) / 2 + 0.25)) return null;
  return { x: Math.round(x * 20) / 20, z: Math.round(z * 20) / 20 };
};
const pondPrevM = new THREE.MeshBasicMaterial({ color: MOETC.vorschau, transparent: true, opacity: 0.45, depthWrite: false });
const pondPlaceStart = (size, kind, id) => {
  if (!id) id = GARD.pond ? 'neu' : 'pond';
  if (st.lvl !== 'garden') goGarden(); const [w, d] = POND[size], alt = teichVon(id), moving = !!alt;
  treePlace = { pick: null, heim: moving ? { n: 'Teich', o: alt } : null, gen: {
    spotAt: (x, z) => pondSpotAt(x, z, size, id), rect: pzMitte(w / 2, d / 2),
    draw: (G, p) => { if (!p) return; const rim = new THREE.Mesh(TPG.circ, lam(TOPF.sand, { transparent: true, opacity: 0.65 })), f = new THREE.Mesh(TPG.circ, pondPrevM), r = new THREE.Mesh(TPG.ring, tpRingM); rim.scale.set(w / 2 + 0.14, d / 2 + 0.14, 1); rim.rotation.x = -Math.PI / 2; rim.position.set(p.x, 0.024, p.z); rim.renderOrder = 2; G.add(rim); [f, r].forEach((m, i) => { m.scale.set(w / 2, d / 2, 1); m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.03 + i * 0.004, p.z); m.renderOrder = 3; G.add(m); }); },
    text: (p) => (p ? 'Teich hier, ' + m1(w) + ' × ' + m1(d) + ' m' : (kind === 'fisch' ? 'Fischteich' : 'Naturteich') + ': Platz im Rasen antippen'),
    go: moving ? 'Hierher verschieben' : 'Hier anlegen', no: 'Dort ist kein Platz: Der Teich braucht Rasen rundherum, Abstand zu Beeten, Weg, Schuppen und Bäumen.',
    done: (p) => { if (moving) pushUndo(); CMD.pond({ x: p.x, z: p.z, size, kind }, id); if (moving) undoToast('Teich verschoben'); else toast(kind === 'natur' ? 'Der Naturteich ist angelegt. Frösche und Molche kommen zur Laichzeit im Frühjahr.' : 'Der Fischteich ist angelegt, fünf Goldfische schwimmen darin.'); if (isCozy()) figDo({ x: p.x, z: p.z + d / 2 + 0.35 }, 'kneel', moving ? sayV('done') : sayV('pond'), heart, 'pond'); }
  } };
  holdTime(); tpBuild(); tpBar();
};
const TEICHGR = { klein: 'klein', mittel: 'mittel', gross: 'groß' };
const teichName = (p) => (p.kind === 'fisch' ? 'Fischteich' : 'Naturteich'), teichZieh = (id) => { const p = teichVon(id); if (p) pondPlaceStart(p.size, p.kind, id); };
const pondDialog = (id) => {
  const alt = id ? teichVon(id) : null; let kind = alt ? alt.kind : GARD.pond && GARD.pond.kind === 'natur' ? 'fisch' : 'natur', size = alt ? alt.size : 'mittel'; // zum Naturteich passt als zweiter am ehesten einer mit Fischen, und umgekehrt
  const draw = (el) => {
    el.querySelector('#pondOpts').innerHTML = '<div class="pondKinds">' + [['natur', 'Naturteich', 'Ohne Fische. Grasfrösche und Bergmolche ziehen im Frühjahr ein und fressen Nacktschnecken, Libellen kommen dazu.'], ['fisch', 'Fischteich', 'Goldfische, die man sieht und füttern kann. Sie fressen aber Laich und Kaulquappen: Frösche bleiben aus. Zu viel Futter macht das Wasser grün.']]
      .map(([k, n, tx]) => '<button data-pk="' + k + '" aria-pressed="' + (kind === k) + '"><b>' + n + '</b><span>' + tx + '</span></button>').join('') + '</div>'
      + '<div class="chrRow"><span>Größe</span><div class="chrOpts">' + Object.entries(POND).map(([k, [w, d]]) => '<button class="chipb" data-ps="' + k + '" aria-pressed="' + (size === k) + '">' + TEICHGR[k] + ' · ' + m1(w) + ' × ' + m1(d) + ' m</button>').join('') + '</div></div>';
    el.querySelectorAll('[data-pk]').forEach((b) => { b.onclick = () => { kind = b.dataset.pk; draw(el); }; });
    el.querySelectorAll('[data-ps]').forEach((b) => { b.onclick = () => { size = b.dataset.ps; draw(el); }; });
  };
  modal('<h2 id="dlgT">' + (alt ? 'Teich ändern' : 'Was für ein Teich?') + '</h2><div id="pondOpts"></div><div class="note">Eine flache Uferzone lässt Vögel und kleine Tiere sicher trinken. Danach wählst du den Platz im Garten.</div><div class="btnrow"><button class="btn" data-x="pondGo">Platz wählen</button></div>',
    (el) => { draw(el); el.querySelector('[data-x=pondGo]').onclick = () => { dlgClose = null; dlg.close(); pondPlaceStart(size, kind, alt ? id : null); }; });
};
ACT.pondNew = () => pondDialog();
ACT.pondDel = () => { pushUndo(); CMD.pond(null, teichId(GARD.pond)); undoToast('Der Teich ist zugeschüttet.'); };
OBJRUN.pondNew = () => pondDialog();
// ---------- Menü am Teich ----------
const pondWord = (d, p) => {
  const a = pondAmph(d, p), alg = pondAlg(p, d);
  const life = p.kind === 'fisch' ? 'Fünf Goldfische. Sie fressen Laich und Kaulquappen, deshalb bleiben Frösche und Molche fast aus.'
    : a === 0 ? mj('Noch sind keine Frösche da: Sie wandern zur Laichzeit im März und April ein.') : a < 1 ? 'Die ersten Grasfrösche und Molche sind eingezogen. Nächstes Jahr sind es mehr.' : 'Frösche und Molche leben hier und fressen Nacktschnecken: bis zu einem Viertel weniger Schneckenschaden in den Beeten.';
  return life + (alg > 0.35 ? ' Das Wasser ist grün geworden: zu viel Futter. Ein paar Tage nicht füttern, dann klärt es sich.' : '');
};
TEICHIDS.forEach((id, nr) => OBJX.push({
  k: id, mesh: () => (POND3[nr].water ? POND3[nr].G : null),
  def: () => {
    const p = teichVon(id), d = today(), fed = hasAct('fishfeed', id, d); if (!p) return null;
    return { t: teichName(p), i: pondWord(d, p),
      a: [isCozy() && WASSER.teich() ? ['pbad', 'Im Teich baden', true] : null, p.kind === 'fisch' ? ['pfeed', fed ? 'Heute schon gefüttert' : 'Fische füttern', !fed] : null, ['pkind', p.kind === 'fisch' ? 'Fische umsiedeln (Naturteich)' : 'Fische einsetzen (Fischteich)', true], ['pgr', 'Größe ändern', true], ['pmove', 'Verschieben', true], ['pdel', 'Zuschütten', true]].filter(Boolean) };
  },
  run: (a) => {
    const p = teichVon(id), T = POND3[nr]; if (!p) return;
    if (a === 'pbad') { objClose(); if (!CMD.spass('teich')) toast('Gerade kommt die Figur dort nicht hin.'); return; }
    if (a === 'pfeed') { CMD.act('fishfeed', id); const fx = p.x + 0.1, fz = p.z + pondWD(p)[1] * 0.25; T.feedAt = [fx - p.x, fz - p.z]; T.feedT = performance.now() + 6000; for (let k = 0; k < 3; k++) setTimeout(() => teichVon(id) && pondRipple(fx + (Math.random() - 0.5) * 0.15, fz + (Math.random() - 0.5) * 0.1, false, p), 300 * k); if (isCozy()) figDo({ x: fx, z: p.z + pondWD(p)[1] / 2 + 0.35 }, 'kneel', sayV('fish_feed') || 'Eine kleine Prise reicht.', heartSm); return; }
    if (a === 'pkind') { objClose(); const k = p.kind === 'fisch' ? 'natur' : 'fisch'; CMD.pondKind(k, id); toast(k === 'natur' ? 'Die Fische sind umgesiedelt. Im nächsten Frühjahr kommen Frösche und Molche.' : 'Fünf Goldfische sind eingesetzt. Frösche laichen hier jetzt kaum noch.'); return; }
    if (a === 'pmove') { objClose(); pondPlaceStart(p.size, p.kind, id); return; }
    if (a === 'pgr') { objClose(); pondDialog(id); return; }
    if (a === 'pdel') { objClose(); pushUndo(); CMD.pond(null, id); undoToast('Der Teich ist zugeschüttet.'); }
  }
}));

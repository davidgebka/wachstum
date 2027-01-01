// ---------- Neues Land: Fenster, Baustelle und Bild des Streifens (Etappe F6, Modell in 29b-land.js) ----------
CMD.land = () => { if (!landOffen() || landSchlamm() || (GARD.build && (bqList().length >= BQUEUE_MAX || bqList().some((q) => q.k === 'land')))) return false; const l = landDef().schritte[landStand()][3]; if (l && !GARD.build) ACTS.push({ t: 'schlammweg', b: 'kanal', d: today(), y: st.year, l }); CMD.build({ k: 'land', steps: [landDef().schritte[landStand()]] }); landTick(); return true; };
// Manche Abschnitte brauchen Schlamm vom Kanal (vierte Angabe im Schritt): was davon noch fehlt, in Litern
const landSchlamm = () => { const l = schlammAn() && !landFertig() ? landDef().schritte[landStand()][3] || 0 : 0; return Math.max(0, Math.ceil(l - heapLeft(today()))); };
// Abschnitt fertig (aus buildFinish)
// Die Arbeit läuft von selbst durch alle Abschnitte (Spieletest 7, Punkt 116). Nur wenn Schlamm fehlt, wartet sie und steht so lange als Aufgabe da
const landSchritt = () => {
  const E = landDef(); if (!E || landFertig()) return; GARD.land.n++;
  if (landStand() < LANDZAHL) { landTick(); const an = CMD.land(); toast(E.schritte[landStand() - 1][2] + ': geschafft. ' + (an ? 'Weiter geht es mit: ' + E.schritte[landStand()][2] + '.' : 'Für den nächsten Schritt fehlen ' + landSchlamm() + ' l Schlamm.'), () => landDialog(), 'Ansehen'); return; }
  packGarden(); const [dx, dz] = landDazu(); undoStack.length = 0; if (KAN && E.wald) { const q = kanalPlan().streifen.slice(-1)[0]; [0.35, 0.75].forEach((v) => (GARD.wald = GARD.wald || []).push({ k: E.wald, x: +(q.x0 + 0.2).toFixed(2), z: +(q.z0 + (q.z1 - q.z0) * v).toFixed(2), y: st.year, d: today() })); }
  let baumTxt = '';
  if (E.baum && typeof OBST !== 'undefined' && OBST[E.baum] && typeof olive0 === 'function') {
    const nBaum = Math.max(1, Math.min(10, E.baumN || 1));
    const alter = [210, 285, 340, 410, 260, 320, 380, 240, 360, 300];
    let gesetzt = 0;
    for (let i = 0; i < nBaum; i++) {
      const base = E.baum === 'olive' ? olive0() : null;
      if (!base) break;
      const u = nBaum === 1 ? 0.5 : i / (nBaum - 1);
      const quer = E.seite === 'O' || E.seite === 'W';
      const tx = quer ? (E.seite === 'O' ? GARD.lawn.w / 2 - E.m / 2 : -GARD.lawn.w / 2 + E.m / 2) + (i % 2 ? 0.45 : -0.45) : -GARD.lawn.w / 2 + 1.2 + u * (GARD.lawn.w - 2.4);
      const tz = quer ? -0.2 - GARD.lawn.d / 2 + 1.2 + u * (GARD.lawn.d - 2.4) : (E.seite === 'N' ? -0.2 - GARD.lawn.d / 2 + E.m / 2 : -0.2 + GARD.lawn.d / 2 - E.m / 2) + (i % 2 ? 0.35 : -0.35);
      let idx = GARD.trees.length + 1;
      while (GARD.trees.some((t) => t.id === 'O' + idx)) idx++;
      const age = alter[i % alter.length];
      base.id = 'O' + idx; base.x = Math.round(tx * 10) / 10; base.z = Math.round(tz * 10) / 10;
      base.py = Math.max(1400, st.year - age); base.s.age = age; base.alt = true;
      GARD.trees.push(base);
      gesetzt++;
    }
    if (gesetzt === 1) baumTxt = ' Ein jahrhundertealter ' + OBST[E.baum].n + '-Baum dort lässt sich jetzt ernten.';
    else if (gesetzt > 1) baumTxt = ' ' + gesetzt + ' jahrhundertealte ' + OBST[E.baum].n + '-Bäume dort lassen sich jetzt ernten.';
  }
  applyGarden(false); landTick();
  FIG.x += dx; FIG.z += dz; FIG.path = []; FIG.queue = null; buildGrid();
  if (E.bild === 'insel') goal('insel');
  toast(E.n + ': fertig! Dein Grundstück misst jetzt ' + m1(GARD.lawn.w) + ' × ' + m1(GARD.lawn.d) + ' m.' + baumTxt + (landFertig() ? '' : ' Daneben ist noch Platz für eine weitere Insel.'));
};
// Arbeitsplatz am Rand zum neuen Land
const landPlatz = () => { if (KAN) return { x: GARD.lawn.w / 2 - 0.5, z: kanalPlan().u - 0.5 }; const L = GARD.lawn, o = landDef() && landDef().seite === 'O'; return { x: o ? L.w / 2 - 0.5 : -0.15, z: o ? 0.6 : -0.2 - L.d / 2 + 0.9 }; };
// Aufgabe, solange die angefangene Erweiterung stillsteht (Schlamm fehlt oder angehalten)
const landTasks = () => (landDef() && landOffen() && !landFertig() && landStand() > 0 && !GARD.build ? [{ key: 'land|' + landStand(), b: -1, act: 'land', icon: 'ok', btn: landSchlamm() ? 'Ansehen' : 'Weiter', w: 2.5, sig: 'land|' + landStand(), line: 'Grundstück erweitern: ' + landDef().schritte[landStand()][2] + ', Schritt ' + (landStand() + 1) + ' von ' + LANDZAHL + (landSchlamm() ? '. Es fehlen ' + landSchlamm() + ' l Schlamm' : '') }] : []);
const landZeile = () => (landFertig() ? landDef() ? landDef().n + ' gehört dazu' : '' : !landOffen() ? landWarum() : GARD.build && GARD.build.k === 'land' ? bauZeit(bauStand()) + ' · ' + bauRest(bauStand()) : (landMal() > 1 ? 'Insel ' + (landDa() + 1) + ' von ' + landMal() + ', ' : '') + landStand() + ' von ' + LANDZAHL + ' Abschnitten geschafft');
const landDialog = (merke) => {
  const E = landDef(); if (!E) return;
  const n = landStand(), B = GARD.build, an = B && B.k === 'land', fertig = landFertig(), s = E.schritte[n], eta = !fertig && !B && landOffen() ? planEta({ k: 'land', steps: [s] }) : 0, ganz = eta ? landPlan()[LANDZAHL - 1] : 0;
  const liste = landListe(an ? landPlan() : []), o = an && bauStand();
  const qIdx = bqList().findIndex((q) => q.k === 'land'), inQ = qIdx >= 0, voll = B && bqList().length >= BQUEUE_MAX;
  modal('<div class="kicker">Grundstück erweitern</div><h2 id="dlgT">' + esc(E.n) + '</h2><p>' + esc(E.t) + '</p>' + (landMal() > 1 && !fertig ? '<p><b>Insel ' + (landDa() + 1) + ' von ' + landMal() + '</b></p>' : '') + liste
    + (B && !an ? bauNotiz() : '')
    + (fertig ? '<div class="note">Alles geschafft: Das Land gehört zu deinem Garten.</div>' : !landOffen() ? '<div class="note bNow">' + landWarum() + '</div>'
      : an ? '<div class="bauKopf">' + ringSvg(o.p, 52) + '<p><b>' + esc(bauZeit(o)) + '</b><br>' + bauWann(o) + '</p></div><div class="btnrow"><button class="btn ghost" data-l="stop">Anhalten</button><button class="btn" data-bau="ok">Fertig</button></div>'
      : inQ ? '<div class="note">' + esc(merke || 'In der Bauliste, Platz ' + (qIdx + 1)) + '.</div><div class="btnrow"><button class="btn" data-bau="ok">Fertig</button></div>'
      : B && voll ? '<div class="note bNow">Erst muss die andere Baustelle fertig werden. ' + esc(buildLine(B)) + '</div><div class="btnrow"><button class="btn" data-bau="ok">Fertig</button></div>'
      : landSchlamm() ? '<div class="note bNow">Dafür fehlen noch ' + landSchlamm() + ' l Schlamm. Schöpf ihn aus dem Kanal.</div><div class="btnrow"><button class="btn" data-act="kanal">Zum Kanal</button><button class="btn ghost" data-bau="ok">Fertig</button></div>'
      : B ? '<div class="btnrow"><button class="btn" data-l="los">' + esc(bauKnopf(s[2])) + '</button><button class="btn ghost" data-bau="ok">Fertig</button></div>'
      : '<div class="note">' + (s[3] ? 'Dafür braucht es ' + s[3] + ' l Schlamm. ' : '') + (ganz ? 'Beginnst du heute, kannst du das Land etwa ab ' + fmt(Math.min(366, ganz + 1)) + ' bepflanzen.' : eta ? 'Fertig wäre der Abschnitt am ' + fmt(eta) + ', der Rest im neuen Jahr.' : 'Dieses Jahr wird der Abschnitt nicht mehr fertig.') + (n ? '' : ' Ein Abschnitt folgt von selbst auf den anderen.') + '</div><div class="btnrow"><button class="btn" data-l="los">' + esc(s[2]) + '</button><button class="btn ghost" data-bau="ok">Fertig</button></div>'),
  (el) => {
    bauDlgMerke(() => landDialog());
    bauNotizBind(el);
    const okB = el.querySelector('[data-bau=ok]'); if (okB) okB.onclick = () => zuDlg();
    const a = el.querySelector('[data-l=los]'), b = el.querySelector('[data-l=stop]');
    if (a) a.onclick = () => { const was = !!GARD.build; if (CMD.land()) { if (!was) toast(E.schritte[n][2] + ': Morgen geht es los.'); refresh(true); landDialog(was ? 'In der Bauliste, Platz ' + bqList().length : 'Gestartet'); } };
    if (b) b.onclick = () => { CMD.buildStop(); landTick(); refresh(true); landDialog(); };
  });
};
ACT.land = () => landDialog();
OBJRUN.land = () => landDialog();
// ---- Bild des Streifens: Dickicht, Stümpfe, rohe Erde, bereites Land. Zu sehen, sobald der erste Abschnitt begonnen hat, bis das Land dazugehört ----
// Bewuchs des wilden Streifens (REG.erweiterung.bild): halm = Gras statt Büschen, lava = bemooste Lavabrocken, stein = Bauschutt mit Ziegeln und Brettern, tupf = Beeren oder Blüten darin
const LANDBILD = kat('LANDBILD', { brombeeren: { tupf: TOPF.tinte }, macchia: { tupf: TOPF.ocker }, bambusgras: { halm: 1 }, lavafeld: { lava: 1 }, insel: {} });
// Ein neuer Streifen im See: Pfähle, Matte aus Rohr, Lagen von Schlamm. Das Ufer wächst ein Stück mit
const inselBild = (n) => {
  const L = GARD.lawn, K = kanalPlan(), T = bauTeile(landG), F = STYLE.topf, x0 = L.w / 2, a = x0 + KAN.rand, b = a + KAN.streifen, z0 = K.streifen[0].z0, z1 = K.streifen[0].z1, r = kroneRnd(31);
  const pf = kf(KANF.pfahl), ru = KANF.ruten.map(kf);
  const nx = 7, nz = Math.round((z1 - z0) / 0.55), P = []; for (let i = 0; i <= nx; i++) P.push([a + (b - a) * i / nx, z0], [a + (b - a) * i / nx, z1]); for (let i = 1; i < nz; i++) P.push([a, z0 + (z1 - z0) * i / nz], [b, z0 + (z1 - z0) * i / nz]);
  P.forEach(([x, z], i) => { if (n || i % 3 === 0) { const h = 0.62 + r() * 0.12; T.rund(0.04, 0.05, h, 6, pf, x, h / 2 - KANT - 0.05, z); } });
  if (n) for (let k = 0; k < Math.min(4, 1 + n); k++) { [z0, z1].forEach((z) => T.kasten(b - a, 0.09, 0.05, ru[k % ru.length], (a + b) / 2, -KANT + 0.06 + k * 0.095, z)); [a, b].forEach((x) => T.kasten(0.05, 0.09, z1 - z0, ru[(k + 1) % ru.length], x, -KANT + 0.06 + k * 0.095, (z0 + z1) / 2)); }
  if (n > 1) for (let z = z0 + 0.1, i = 0; z < z1; z += 0.2, i++) T.kasten(b - a - 0.06, 0.06, 0.17, i % 2 ? F.stroh : F.oliv, (a + b) / 2, -KANT + 0.06 + (n > 2 ? 0 : 0.05), z); // Matte aus Rohr und Wasserpflanzen
  if (n === 2) for (let i = 0; i < 9; i++) T.geo(new THREE.SphereGeometry(1, 9, 5).scale(0.3 + r() * 0.2, 0.14, 0.3), kf(KANF.land), a + 0.5 + r() * (b - a - 1), -KANT + 0.16, z0 + 0.5 + r() * (z1 - z0) * 0.4);
  if (n > 2) T.kasten(b - a - 0.04, KANT - 0.06, z1 - z0 - 0.04, kf(KANF.land), (a + b) / 2, -KANT / 2 - 0.03, (z0 + z1) / 2);
  T.fertig();
};
const landG = new THREE.Group(); scene.add(landG); let landK = '';
const landTick = () => {
  const E = landDef(), n = landStand(), da = E && !landFertig() && !st.roots && (n > 0 || (GARD.build && GARD.build.k === 'land')), key = da ? [n, GARD.lawn.w, GARD.lawn.d, REGK].join('|') : '';
  if (key === landK) return; landK = key; teileWeg(landG); if (!da) return;
  if (KAN) { inselBild(n); return; }
  const L = GARD.lawn, o = E.seite === 'O' || E.seite === 'W', vz = E.seite === 'W' || E.seite === 'N' ? -1 : 1, hang = E.seite === 'N' && (GEL.mauer || {}).N === 'hang', B = LANDBILD[E.bild] || {}, F = STYLE.topf, T = bauTeile(landG); let q = 97; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const spalt = hang ? 0.42 : 0.12, w = o ? E.m : hang ? L.w + 0.5 + blockWest() : L.w, d = o ? L.d - 0.3 : E.m, cx = o ? vz * (L.w / 2 + spalt + w / 2) : hang ? -blockWest() / 2 : 0, cz = o ? -0.2 : -0.2 + vz * (L.d / 2 + spalt + d / 2), y = E.seite === 'N' ? (GEL.terrasse ? GEL.terrasse.y : 0) + (hang ? 1.25 : 0) : 0; // hinter der Hangmauer liegt das Land oben
  T.kasten(w, y + 0.14, d, B.stein ? (n < 2 ? F.lehm : F.holz) : B.lava && n === 1 ? F.schiefer : n < 2 ? 'wiese' : F.lehm, cx, (y - 0.14) / 2 - 0.004, cz);
  const wo = () => [cx + (r() - 0.5) * (w - 0.7), cz + (r() - 0.5) * (d - 0.7)], viel = Math.round(w * d / 48 * 70);
  if (n === 0) for (let i = 0; i < viel; i++) { const [x, z] = wo(), h = 0.3 + r() * 0.45, c = [F.waldgruen, F.blattgruen, F.oliv][i % 3];
    if (B.stein) { if (i % 5) T.kasten(0.24 + r() * 0.2, 0.1, 0.14, [F.terrakotta, F.schiefer, F.sand, F.terrakotta][i % 4], x, y + 0.05 + (i % 3) * 0.07, z, (r() - 0.5) * 0.5); else { T.geo(new THREE.BoxGeometry(0.9, 0.04, 0.12), F.holz, x, y + 0.2, z, 0, r() * 3, 0.25); } }
    else if (B.lava) { T.geo(new THREE.DodecahedronGeometry(h * 0.5, 0), [F.kohle, F.schiefer, F.kohle][i % 3], x, y + h * 0.18, z, r() * 3, r() * 3, 0); if (i % 2) { const g = new THREE.IcosahedronGeometry(h * 0.42, 0); g.scale(1.2, 0.4, 1.1); T.geo(g, i % 3 ? F.oliv : F.maigruen, x, y + h * 0.52, z, 0, r() * 3, 0); } }
    else if (B.halm) for (let k = 0; k < 3; k++) T.geo(new THREE.ConeGeometry(0.05, h * 1.5, 4), c, x + (r() - 0.5) * 0.3, y + h * 0.7, z + (r() - 0.5) * 0.3, (r() - 0.5) * 0.4, r() * 3, (r() - 0.5) * 0.4);
    else { const g = new THREE.IcosahedronGeometry(h * 0.62, 0); g.scale(1.25, 0.8, 1); T.geo(g, c, x, y + h * 0.4, z, r(), r() * 3, 0); if (i % 4 === 0) T.geo(new THREE.IcosahedronGeometry(0.06, 0), B.tupf || F.ocker, x + 0.12, y + h * 0.85, z + 0.12, 0, 0, 0); } }
  if (B.stein && n === 1) for (let i = 0; i < viel * 0.6; i++) { const [x, z] = wo(); T.kasten(0.24, 0.08, 0.12, i % 3 ? F.terrakotta : F.schiefer, x, y + 0.04, z, (r() - 0.5) * 0.4); }
  if (B.lava && n === 1) for (let i = 0; i < viel * 0.7; i++) { const [x, z] = wo(), h = 0.25 + r() * 0.4; T.geo(new THREE.DodecahedronGeometry(h * 0.5, 0), i % 3 ? F.kohle : F.schiefer, x, y + h * 0.16, z, r() * 3, r() * 3, 0); }
  if (!B.lava && !B.stein && n === 1) for (let i = 0; i < viel * 0.6; i++) { const [x, z] = wo(), h = 0.06 + r() * 0.12; T.geo(new THREE.CylinderGeometry(0.03, 0.06, h, 6), i % 3 ? F.holz : F.schiefer, x, y + h / 2, z, (r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3); }
  if (n <= 2 && n > 0) for (let i = 0; i < 3; i++) { const [x, z] = wo(); for (let k = 0; k < 9; k++) T.geo(new THREE.DodecahedronGeometry(0.1 + r() * 0.09, 0), !hang ? (n === 1 ? F.waldgruen : F.holz) : F.sand, x + (r() - 0.5) * 0.7, y + 0.08 + (k > 5 ? 0.16 : 0), z + (r() - 0.5) * 0.6, r(), r(), r()); } // Haufen: Schnittgut, Wurzeln, Steine
  if (n === 2) for (let i = 0; i < viel * 0.4; i++) { const [x, z] = wo(), g = new THREE.IcosahedronGeometry(0.1 + r() * 0.12, 0); g.scale(1.4, 0.35, 1); T.geo(g, F.lehm + (i % 2 ? '|0.82' : '|1.12'), x, y + 0.01, z, 0, r() * 3, 0); } // aufgegrabene Schollen
  if (n === 3) {
    for (let v = -d / 2 + 0.3; v < d / 2; v += 0.32) T.kasten(w - 0.5, 0.05, 0.12, (F.lehm || F.holz) + '|0.82', cx, y + 0.012, cz + v); // geharkte Reihen
    if (hang && !REG.mauern) for (let k = 0; k < 4; k++) for (let x = -w / 2; x < w / 2; x += 0.5) T.kasten(0.47, 0.26, 0.34, k % 2 ? F.sand : F.papier, x + 0.25, y + 0.13 + k * 0.27, cz - d / 2 + 0.2); // neue Trockenmauer am Hang
  }
  // Bestehende Bäume (z. B. 7 Olivenbäume auf der dritten Terrasse in Ligurien) schon vor dem Freilegen sichtbar zeigen
  if (E.baum && E.baumN) {
    const nb = Math.max(1, Math.min(10, E.baumN)), cCol = E.baum === 'olive' ? F.schiefer : F.waldgruen;
    for (let i = 0; i < nb; i++) {
      const tx = o ? cx + (r() - 0.5) * 0.6 : cx - w / 2 + 1.0 + i * (w - 2.0) / Math.max(1, nb - 1);
      const tz = o ? cz - d / 2 + 1.0 + i * (d - 2.0) / Math.max(1, nb - 1) : cz - 0.4 + (i % 2 ? 0.55 : -0.35);
      T.rund(0.08, 0.11, 0.95, 6, F.holz + '|0.86', tx, y + 0.46, tz);
      T.geo(new THREE.DodecahedronGeometry(0.52, 0).scale(1.15, 0.85, 1.05), cCol + '|0.9', tx, y + 1.15, tz, 0, i * 1.1, 0);
    }
  }
  // Steintreppe hinauf zur Nordterrasse während der Erweiterung (n=2: Sockel, n=3: volle Stufen)
  if (hang && n >= 2) {
    const ty0 = GEL.terrasse ? GEL.terrasse.y : 0, stX = -0.15, stW = typeof TERR !== 'undefined' ? TERR.st : 1.1;
    const zFront = -0.2 - L.d / 2, steps = n === 2 ? 2 : 4;
    for (let s = 0; s < steps; s++) {
      const sh = (y - ty0) * (s + 1) / 4;
      T.kasten(stW, sh, 0.28, s % 2 ? F.schiefer : F.sand + '|0.92', stX, ty0 + sh / 2, zFront + 0.28 - s * 0.24);
    }
  }
  T.fertig();
};

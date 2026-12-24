// ---------- Neues Land: Fenster, Baustelle und Bild des Streifens (Etappe F6, Modell in 29b-land.js) ----------
CMD.land = () => { if (!landOffen() || GARD.build) return false; CMD.build({ k: 'land', steps: [landDef().schritte[landStand()]] }); landTick(); return true; };
// Abschnitt fertig (aus buildFinish)
const landSchritt = () => {
  const E = landDef(); if (!E || landFertig()) return; GARD.land.n++;
  if (landStand() < LANDZAHL) { landTick(); toast(E.schritte[landStand() - 1][2] + ': geschafft. Als Nächstes: ' + E.schritte[landStand()][2] + '.', () => landDialog(), 'Weiter'); return; }
  packGarden(); const [dx, dz] = landDazu(); undoStack.length = 0; applyGarden(false); landTick();
  FIG.x += dx; FIG.z += dz; FIG.path = []; FIG.queue = null; buildGrid();
  toast(E.n + ': fertig! Dein Grundstück misst jetzt ' + m1(GARD.lawn.w) + ' × ' + m1(GARD.lawn.d) + ' m.');
};
// Arbeitsplatz am Rand zum neuen Land
const landPlatz = () => { const L = GARD.lawn, o = landDef() && landDef().seite === 'O'; return { x: o ? L.w / 2 - 0.5 : -0.15, z: o ? 0.6 : -0.2 - L.d / 2 + 0.9 }; };
const landZeile = () => (landFertig() ? landDef() ? landDef().n + ' gehört dazu' : '' : !landOffen() ? stufWort(NEUES.land.s) : GARD.build && GARD.build.k === 'land' ? buildLine(GARD.build) : landStand() + ' von ' + LANDZAHL + ' Abschnitten geschafft');
const landDialog = () => {
  const E = landDef(); if (!E) return;
  const n = landStand(), B = GARD.build, an = B && B.k === 'land', fertig = landFertig(), s = E.schritte[n], eta = !fertig && !B && landOffen() ? planEta({ k: 'land', steps: [s] }) : 0;
  const liste = '<ol class="bSteps">' + E.schritte.map(([r, t, name], i) => '<li' + (i < n ? ' style="opacity:.6"' : '') + '>' + (i === n && !fertig ? '<b>' + esc(name) + '</b>' : esc(name)) + ' <small>' + (i < n ? 'geschafft' : t + ' Tage' + (BRULE[r] ? ', ' + BRULE[r] : '')) + '</small></li>').join('') + '</ol>';
  modal('<div class="kicker">Grundstück erweitern</div><h2 id="dlgT">' + esc(E.n) + '</h2><p>' + esc(E.t) + '</p>' + liste
    + (fertig ? '<div class="note">Alles geschafft: Das Land gehört zu deinem Garten.</div>' : !landOffen() ? '<div class="note">Nach der ersten Saison geht es los, ab dem zweiten Gartenjahr.</div>'
      : an ? '<div class="note bNow">' + esc(buildLine(B)) + '</div><div class="btnrow"><button class="btn ghost" data-l="stop">Abschnitt abbrechen</button></div>'
      : B ? '<div class="note bNow">Erst muss die andere Baustelle fertig werden. ' + esc(buildLine(B)) + '</div>'
      : '<div class="note">' + (eta ? 'Fertig wäre der Abschnitt am ' + fmt(eta) + '.' : 'Dieses Jahr wird der Abschnitt nicht mehr fertig.') + '</div><div class="btnrow"><button class="btn" data-l="los">' + esc(s[2]) + '</button></div>'),
  (el) => {
    const zu = (f) => { dlgClose = null; dlg.close(); f(); refresh(true); }, a = el.querySelector('[data-l=los]'), b = el.querySelector('[data-l=stop]');
    if (a) a.onclick = () => zu(() => { if (CMD.land()) toast(E.schritte[n][2] + ': Morgen geht es los.'); });
    if (b) b.onclick = () => zu(() => { CMD.buildStop(); landTick(); });
  });
};
ACT.land = () => landDialog();
OBJRUN.land = () => landDialog();
// ---- Bild des Streifens: Dickicht, Stümpfe, rohe Erde, bereites Land. Zu sehen, sobald der erste Abschnitt begonnen hat, bis das Land dazugehört ----
// Bewuchs des wilden Streifens (REG.erweiterung.bild): halm = Gras statt Büschen, lava = bemooste Lavabrocken, stein = Bauschutt mit Ziegeln und Brettern, tupf = Beeren oder Blüten darin
const LANDBILD = kat('LANDBILD', { brombeeren: { tupf: TOPF.tinte }, macchia: { tupf: TOPF.ocker }, bambusgras: { halm: 1 }, lavafeld: { lava: 1 } });
const landG = new THREE.Group(); scene.add(landG); let landK = '';
const landTick = () => {
  const E = landDef(), n = landStand(), da = E && !landFertig() && !st.roots && (n > 0 || (GARD.build && GARD.build.k === 'land')), key = da ? [n, GARD.lawn.w, GARD.lawn.d, REGK].join('|') : '';
  if (key === landK) return; landK = key; teileWeg(landG); if (!da) return;
  const L = GARD.lawn, o = E.seite === 'O' || E.seite === 'W', vz = E.seite === 'W' || E.seite === 'N' ? -1 : 1, hang = E.seite === 'N' && (GEL.mauer || {}).N === 'hang', B = LANDBILD[E.bild] || {}, F = STYLE.topf, T = bauTeile(landG); let q = 97; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const spalt = hang ? 0.42 : 0.12, w = o ? E.m : L.w, d = o ? L.d - 0.3 : E.m, cx = o ? vz * (L.w / 2 + spalt + w / 2) : 0, cz = o ? -0.2 : -0.2 + vz * (L.d / 2 + spalt + d / 2), y = E.seite === 'N' ? (GEL.terrasse ? GEL.terrasse.y : 0) + (hang ? 1.25 : 0) : 0; // hinter der Hangmauer liegt das Land oben
  T.kasten(w, y + 0.14, d, B.stein ? (n < 2 ? F.lehm : F.holz) : B.lava && n === 1 ? F.schiefer : n < 2 ? F.oliv : F.lehm, cx, (y - 0.14) / 2 - 0.004, cz);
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
  T.fertig();
};

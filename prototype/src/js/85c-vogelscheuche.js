// ---------- Vogelscheuche (Roadmap Phase 4) ----------
// Gegenmaßnahme zu Amseln an Erdbeeren und Staren an Kirschen (Modell in 41-schaeden.js): Schutzkreis 3 m, die Wirkung
// sinkt mit der Gewöhnung der Vögel (nach etwa zwei Wochen halb so stark). Verschieben frischt sie auf. Kleidung ist nur
// zum Ansehen. Aufstellen geht über die Platzwahl der Bäume (84b-baumplatz.js) mit treePlace.scare.
const MOEBC = STYLE.g('moebel'); // Farben im Stil-Paket (00e-stil-moebel.js)
const scareG = new THREE.Group(); scene.add(scareG);
const SCOAT = MOEBC.mantel, SHAT = MOEBC.hut;
const scareRingM = new THREE.MeshBasicMaterial({ color: MOEBC.scheuchRing, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide });
const scareFillM = new THREE.MeshBasicMaterial({ color: MOEBC.scheuchFlaeche, transparent: true, opacity: 0.16, depthWrite: false });
let scareMesh = null, scareKey = '';
const hexCss = (v) => (typeof v === 'number' ? '#' + v.toString(16).padStart(6, '0') : v);
// Arten der Vogelscheuche, die Region wählt eine (REG.scheuche). form: Zeichnung; krempe: halbe Breite des Huts; Farben als Rolle der Region oder fest
const SCHEUCHE = kat('SCHEUCHE', {
  stroh: { form: 'mantel', krempe: 44 },
  sonnenhut: { form: 'mantel', krempe: 50, schal: TOPF.waldgruen }, // breiter Hut gegen die Sonne
  noragi: { form: 'noragi', pfahl: TOPF.oliv, schal: TOPF.indigo, kopf: TOPF.papier } // Kakashi: Bambus, Arbeitsjacke, Riedhut
});
const drawScare2D = (g, coatCol, hatCol) => {
  const art = SCHEUCHE[regF('scheuche')] || SCHEUCHE.stroh;
  const cC = hexCss(coatCol), hC = hexCss(hatCol);
  const rp = (typeof REG !== 'undefined' && REG && REG.props) || {};
  const pal = (r, fb) => (rp[r] != null ? hexCss(rp[r]) : (typeof STYLE !== 'undefined' && STYLE.palette && STYLE.aufl && STYLE.palette.rollen && STYLE.palette.rollen[r] ? STYLE.aufl('@' + r) : fb));
  const dk = (hex, a = 0.2) => { const s = String(hex).replace('#', ''), n = parseInt(s.length === 3 ? s.replace(/(.)/g, '$1$1') : s, 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * (1 - a)))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const poleC = art.pfahl || pal('Holz', TOPF.holz), poleD = dk(poleC, 0.24), strawC = pal('Y', TOPF.ocker), patchC = pal('C', TOPF.stroh);
  const scarfC = art.schal || pal('R', TOPF.zinnober), scarfD = dk(scarfC, 0.2), headC = art.kopf || pal('C', TOPF.stroh), cheekC = pal('P', TOPF.altrosa), inkC = pal('K', TOPF.tinte);
  const cx = 100;
  // Pfahl + Querlatte (Bambus oder Holz)
  g.fillStyle = poleC; rr(g, cx - 5, 62, 10, 174, 4); g.fill();
  g.fillStyle = poleD; rr(g, cx - 64, 104, 128, 10, 4); g.fill();
  if (art.form === 'noragi') {
    // Bambusknoten
    g.fillStyle = dk(poleC, 0.35); [120, 156, 192, 224].forEach((y) => g.fillRect(cx - 5, y, 10, 2.5));
    // Noragi/Kimono-Mantel mit breitem Obi-Gürtel
    g.fillStyle = cC;
    g.beginPath(); g.moveTo(cx - 26, 98); g.lineTo(cx + 26, 98); g.lineTo(cx + 34, 184); g.lineTo(cx - 34, 184); g.closePath(); g.fill();
    rr(g, cx - 60, 98, 120, 26, 6); g.fill();
    g.strokeStyle = scarfD; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 20, 98); g.lineTo(cx + 12, 134); g.moveTo(cx + 20, 98); g.lineTo(cx - 6, 124); g.stroke();
    g.fillStyle = scarfC; rr(g, cx - 31, 138, 62, 16, 4); g.fill();
    // Rundes Stoffgesicht mit schlichter Tusche-Zeichnung (Henohenomoheji)
    g.fillStyle = headC; g.beginPath(); g.ellipse(cx, 68, 24, 26, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = inkC; g.lineWidth = 2.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - 12, 60); g.lineTo(cx - 5, 58); g.moveTo(cx + 5, 58); g.lineTo(cx + 12, 60); g.stroke();
    g.fillStyle = inkC; g.beginPath(); g.arc(cx - 8, 66, 2.8, 0, Math.PI * 2); g.arc(cx + 8, 66, 2.8, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(cx - 7, 78); g.quadraticCurveTo(cx, 82, cx + 7, 78); g.stroke();
    // Konischer Sugegasa-Riedhut
    g.save(); g.translate(cx, 50); g.rotate(-0.06);
    g.fillStyle = dk(hC, 0.16); g.beginPath(); g.moveTo(-50, 4); g.lineTo(0, -34); g.lineTo(50, 4); g.quadraticCurveTo(0, 12, -50, 4); g.closePath(); g.fill();
    g.fillStyle = hC; g.beginPath(); g.moveTo(-48, 2); g.lineTo(0, -34); g.lineTo(48, 2); g.quadraticCurveTo(0, 9, -48, 2); g.closePath(); g.fill();
    g.strokeStyle = dk(hC, 0.28); g.lineWidth = 1.4;
    [-30, -15, 0, 15, 30].forEach((ox) => { g.beginPath(); g.moveTo(0, -32); g.lineTo(ox, 4); g.stroke(); });
    g.restore();
    return;
  }
  // Strohbüschel an Ärmeln & Saum
  g.fillStyle = strawC;
  [[-64, 109, -1], [64, 109, 1]].forEach(([bx, by, s]) => { for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(bx, by + i * 3.5); g.lineTo(bx + s * (16 + Math.abs(i) * 2), by + i * 6); g.lineTo(bx, by + i * 3.5 + 4); g.closePath(); g.fill(); } });
  for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(cx + i * 6, 176); g.lineTo(cx + i * 7.5, 198 + (i % 2) * 5); g.lineTo(cx + i * 6 + 4, 176); g.closePath(); g.fill(); }
  // Mantel + Ärmel (flache Siebdruckfläche mit Flicken!)
  g.fillStyle = cC;
  g.beginPath(); g.moveTo(cx - 28, 98); g.lineTo(cx + 28, 98); g.lineTo(cx + 38, 180); g.quadraticCurveTo(cx, 188, cx - 38, 180); g.closePath(); g.fill();
  rr(g, cx - 62, 98, 124, 24, 9); g.fill();
  // Flicken + Knopfnaht
  g.fillStyle = patchC; g.save(); g.translate(cx + 12, 148); g.rotate(0.14); rr(g, -10, -10, 20, 20, 3); g.fill();
  g.strokeStyle = poleD; g.lineWidth = 1.6; g.setLineDash([3, 3]); g.stroke(); g.restore();
  g.fillStyle = dk(cC, 0.25); [118, 138, 158].forEach((y) => { g.beginPath(); g.arc(cx - 2, y, 3.2, 0, Math.PI * 2); g.fill(); });
  // Schal
  g.fillStyle = scarfC; rr(g, cx - 24, 88, 48, 15, 7); g.fill();
  g.fillStyle = scarfD; rr(g, cx + 6, 98, 13, 28, 4); g.fill();
  // Jute-Kopf + Knopfaugen + genähtes Lächeln
  g.fillStyle = headC; g.beginPath(); g.ellipse(cx, 66, 25, 27, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = cheekC; g.globalAlpha = 0.45; g.beginPath(); g.ellipse(cx - 12, 74, 5.5, 3.5, 0, 0, Math.PI * 2); g.ellipse(cx + 12, 74, 5.5, 3.5, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
  g.fillStyle = inkC; g.beginPath(); g.arc(cx - 9, 64, 3.6, 0, Math.PI * 2); g.arc(cx + 9, 64, 3.6, 0, Math.PI * 2); g.fill();
  g.strokeStyle = inkC; g.lineWidth = 2.4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - 9, 76); g.quadraticCurveTo(cx, 83, cx + 9, 76); g.stroke();
  // Schiefer Stroh-/Filzhut
  const brim = art.krempe;
  g.save(); g.translate(cx, 45); g.rotate(-0.11);
  g.fillStyle = dk(hC, 0.14); g.beginPath(); g.ellipse(0, 3, brim, 10, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = hC; g.beginPath(); g.ellipse(0, 0, brim - 1, 8.5, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(-22, 0); g.lineTo(-16, -32); g.quadraticCurveTo(0, -37, 16, -32); g.lineTo(22, 0); g.closePath(); g.fill();
  g.fillStyle = scarfC; rr(g, -21, -10, 42, 7, 2); g.fill();
  g.restore();
};
let scareTex2D = null, scareKey2D = '';
const buildScare = () => {
  const geo = new THREE.PlaneGeometry(1.45, 1.72); geo.translate(0, 0.86, 0); // flaches Brett wie Figuren & Tiere
  const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.25, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat); m.userData.scare = 1; m.userData.nativ = 1;
  STYLE.brett(m, { schatten: true });
  return m;
};
// Schutzkreis: beim Aufstellen und wenn das Menü offen ist; heller, je besser sie noch wirkt
const scareRing = (x, z, eff) => { const f = new THREE.Mesh(TPG.circ, scareFillM), r = new THREE.Mesh(TPG.ring, scareRingM); [f, r].forEach((m, i) => { m.scale.set(SCARER, SCARER, 1); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.026 + i * 0.002, z); m.renderOrder = 3; m.userData.ring = 1; scareG.add(m); }); scareFillM.opacity = 0.08 + 0.2 * eff; };
const updScare = () => {
  const s = GARD.scare, menu = objAt && objAt.k === 'scare', d = Math.floor(st.day), key = JSON.stringify(s) + menu + st.roots + (menu ? Math.round(scareEff(s.x, s.z, d) * 20) : '');
  if (key !== scareKey) {
    scareKey = key;
    scareG.children.slice().forEach((m) => { if (m.userData.ring) scareG.remove(m); });
    if (!s || st.roots) { if (scareMesh) scareMesh.visible = false; return; }
    if (!scareMesh) { scareMesh = buildScare(); scareG.add(scareMesh); }
    scareMesh.visible = true; scareMesh.position.set(s.x, terraceY(s.x, s.z), s.z);
    if (scareMesh.userData.nativ) {
      const rp = (typeof REG !== 'undefined' && REG && REG.props) || {};
      const cList = rp.scareCoats || SCOAT, hList = rp.scareHats || SHAT;
      const cCol = cList[(s.coat || 0) % cList.length], hCol = hList[(s.hat || 0) % hList.length];
      const sk = cCol + '|' + hCol;
      if (sk !== scareKey2D) {
        scareKey2D = sk; if (scareTex2D) scareTex2D.dispose();
        const cv = document.createElement('canvas'); cv.width = 400; cv.height = 480;
        const g = cv.getContext('2d'); g.scale(2, 2); drawScare2D(g, cCol, hCol);
        scareTex2D = new THREE.CanvasTexture(cv); scareTex2D.minFilter = THREE.LinearFilter; scareTex2D.magFilter = THREE.LinearFilter; scareTex2D.generateMipmaps = false;
        scareMesh.material.map = scareTex2D; scareMesh.material.needsUpdate = true;
      }
    }
    if (menu) scareRing(s.x, s.z, scareEff(s.x, s.z, d) / 0.6);
  }
  if (scareMesh && scareMesh.visible && typeof camDir === 'function') {
    const cd = camDir(st.az, st.el); scareMesh.rotation.set(0, Math.atan2(cd.x, cd.z), 0);
  }
};
// was im Schutzkreis liegt: Beete mit Erdbeeren, Kirschbäume
const scareCovers = (x, z) => BEDS.filter((b) => b.cells.some((c) => c.plan.some((p) => BIRDL[p.k])) && b.cells.some((c) => Math.hypot(c.x - x, c.z - z) <= SCARER)).map((b) => beetQ(b.id))
  .concat(GARD.trees.filter((t) => BIRDTREE[t.art] && Math.hypot(t.x - x, t.z - z) <= SCARER).map((t) => OBST[t.art].baum));
const scareSpotAt = (x, z) => { buildGrid(); const q = gIdx(x, z); if (q < 0 || !GRID.free[q] || !inLawn(x, z, 0.3) || hSperrt(x, z, 0.25) || hofWegIn(x, z, 0.2, 0.2)) return null; if (nearShed(x, z, 0.4) || (BREIT && !nurUnten(x, z, 0.1)) || GARD.trees.some((t) => Math.hypot(x - t.x, z - t.z) < 0.6)) return null; return { x: Math.round(x * 20) / 20, z: Math.round(z * 20) / 20 }; };
const scarePlaceStart = () => { if (st.lvl !== 'garden') goGarden(); treePlace = { scare: true, pick: null, heim: GARD.scare ? { n: 'Vogelscheuche', o: GARD.scare } : null }; holdTime(); tpBuild(); tpBar(); };
const scareGo = (p) => { delete GARD.made; CMD.scare(p.x, p.z); toast((st.year === GARD.scare.y && GARD.scare.d === today() ? 'Die Vogelscheuche steht. ' : '') + 'Im Kreis von 3 m halten sich ' + rolePls('beere', 2) + ' erst einmal fern. Nach ein paar Wochen gewöhnen sie sich daran: dann verschieben.'); if (isCozy()) figDo({ x: p.x, z: p.z + 0.4 }, 'kneel', sayV('scare'), heart); };
// Menü am Objekt (85b-objekte.js)
OBJX.push({
  k: 'scare', mesh: () => scareMesh,
  def: () => {
    const s = GARD.scare, d = today(), e = scareEff(s.x, s.z, d) / 0.6, cov = scareCovers(s.x, s.z), age = scareAge(d);
    return { t: 'Vogelscheuche', i: (e > 0.7 ? 'Die Vögel trauen sich noch nicht heran.' : e > 0.3 ? 'Die ' + rolePl('beere') + ' werden mutiger: Sie wirkt noch etwa halb.' : 'Die Vögel haben sich an sie gewöhnt. Verschieben frischt die Wirkung auf.') + ' Steht ' + (age === 0 ? 'seit heute' : age === 1 ? 'seit gestern' : age > 1 && age < 400 ? 'seit ' + age + ' Tagen' : 'seit ') + (age >= 0 && age < 400 ? '' : 'dem Vorjahr') + ' hier.' + (cov.length ? ' Schützt: ' + cov.join(', ') + '.' : ' In ihrem Kreis sind keine Erdbeeren und keine Kirschen.'),
      a: [['smove', 'Verschieben', true], ['sdress', 'Anziehen (Hut und Jacke wechseln)', true], ['sdown', 'Abbauen', true]] };
  },
  run: (a) => {
    if (a === 'smove') { objClose(); scarePlaceStart(); return; }
    if (a === 'sdress') { const s = GARD.scare; CMD.scareDress(((s.coat || 0) + 1) % SCOAT.length, ((s.hat || 0) + (s.coat % 2 ? 1 : 0)) % SHAT.length); return; }
    if (a === 'sdown') { objClose(); pushUndo(); CMD.scare(null); undoToast('Die Vogelscheuche ist abgebaut.'); }
  }
});

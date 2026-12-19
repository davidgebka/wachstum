// ---------- Vogelscheuche (Roadmap Phase 4) ----------
// Gegenmaßnahme zu Amseln an Erdbeeren und Staren an Kirschen (Modell in 41-schaeden.js): Schutzkreis 3 m, die Wirkung
// sinkt mit der Gewöhnung der Vögel (nach etwa zwei Wochen halb so stark). Umsetzen frischt sie auf. Kleidung ist nur
// zum Ansehen. Aufstellen geht über die Platzwahl der Bäume (84b-baumplatz.js) mit treePlace.scare.
const MOEBC = STYLE.g('moebel'); // Farben im Stil-Paket (00e-stil-moebel.js)
const scareG = new THREE.Group(); scene.add(scareG);
const SCOAT = MOEBC.mantel, SHAT = MOEBC.hut;
const scareMs = { pole: new THREE.MeshLambertMaterial({ color: MOEBC.pfahl }), head: new THREE.MeshLambertMaterial({ color: MOEBC.kopf }), straw: new THREE.MeshLambertMaterial({ color: MOEBC.stroh }), coat: new THREE.MeshLambertMaterial({ color: SCOAT[0] }), hat: new THREE.MeshLambertMaterial({ color: SHAT[0] }), eye: new THREE.MeshBasicMaterial({ color: MOEBC.auge }) };
const scareRingM = new THREE.MeshBasicMaterial({ color: MOEBC.scheuchRing, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide });
const scareFillM = new THREE.MeshBasicMaterial({ color: MOEBC.scheuchFlaeche, transparent: true, opacity: 0.16, depthWrite: false });
let scareMesh = null, scareKey = '';
const buildScare = () => {
  const g = new THREE.Group(), add = (geo, m, x, y, z, rz) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (rz) o.rotation.z = rz; g.add(o); return o; };
  add(new THREE.BoxGeometry(0.05, 1.5, 0.05), scareMs.pole, 0, 0.75, 0);
  add(new THREE.BoxGeometry(0.9, 0.05, 0.05), scareMs.pole, 0, 1.12, 0);
  add(new THREE.BoxGeometry(0.42, 0.5, 0.2), scareMs.coat, 0, 0.98, 0);
  add(new THREE.BoxGeometry(0.2, 0.14, 0.16), scareMs.coat, -0.3, 1.1, 0); add(new THREE.BoxGeometry(0.2, 0.14, 0.16), scareMs.coat, 0.3, 1.1, 0);
  [[-0.43, 1.1], [0.43, 1.1], [-0.08, 0.7], [0.08, 0.7]].forEach(([x, y]) => add(new THREE.ConeGeometry(0.05, 0.12, 6), scareMs.straw, x, y, 0, x < -0.3 ? Math.PI / 2 : x > 0.3 ? -Math.PI / 2 : Math.PI));
  add(new THREE.SphereGeometry(0.14, 12, 10), scareMs.head, 0, 1.38, 0);
  [-0.05, 0.05].forEach((x) => add(new THREE.SphereGeometry(0.018, 6, 6), scareMs.eye, x, 1.4, 0.13));
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 16), scareMs.hat, 0, 1.5, 0); add(new THREE.CylinderGeometry(0.12, 0.14, 0.14, 12), scareMs.hat, 0, 1.57, 0);
  g.traverse((o) => { o.userData.scare = 1; });
  return g;
};
// Schutzkreis: beim Aufstellen und wenn das Menü offen ist; heller, je besser sie noch wirkt
const scareRing = (x, z, eff) => { const f = new THREE.Mesh(TPG.circ, scareFillM), r = new THREE.Mesh(TPG.ring, scareRingM); [f, r].forEach((m, i) => { m.scale.set(SCARER, SCARER, 1); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.026 + i * 0.002, z); m.renderOrder = 3; m.userData.ring = 1; scareG.add(m); }); scareFillM.opacity = 0.08 + 0.2 * eff; };
const updScare = () => {
  const s = GARD.scare, menu = objAt && objAt.k === 'scare', d = Math.floor(st.day), key = JSON.stringify(s) + menu + st.roots + (menu ? Math.round(scareEff(s.x, s.z, d) * 20) : '');
  if (key === scareKey) return; scareKey = key;
  scareG.children.slice().forEach((m) => { if (m.userData.ring) scareG.remove(m); });
  if (!s || st.roots) { if (scareMesh) scareMesh.visible = false; return; }
  if (!scareMesh) { scareMesh = buildScare(); scareG.add(scareMesh); }
  scareMesh.visible = true; scareMesh.position.set(s.x, 0, s.z); scareMs.coat.color.setHex(SCOAT[s.coat || 0]); scareMs.hat.color.setHex(SHAT[s.hat || 0]);
  if (menu) scareRing(s.x, s.z, scareEff(s.x, s.z, d) / 0.6);
};
// was im Schutzkreis liegt: Beete mit Erdbeeren, Kirschbäume
const scareCovers = (x, z) => BEDS.filter((b) => b.cells.some((c) => c.plan.some((p) => BIRDL[p.k])) && b.cells.some((c) => Math.hypot(c.x - x, c.z - z) <= SCARER)).map((b) => 'Beet ' + b.id)
  .concat(GARD.trees.filter((t) => BIRDTREE[t.art] && Math.hypot(t.x - x, t.z - z) <= SCARER).map((t) => OBST[t.art].baum));
const scareSpotAt = (x, z) => { buildGrid(); const q = gIdx(x, z); if (q < 0 || !GRID.free[q] || !inLawn(x, z, 0.3)) return null; if (Math.hypot(x - GARD.shed.x, z - GARD.shed.z) < 1 || GARD.trees.some((t) => Math.hypot(x - t.x, z - t.z) < 0.6)) return null; return { x: Math.round(x * 20) / 20, z: Math.round(z * 20) / 20 }; };
const scarePlaceStart = () => { if (st.lvl !== 'garden') goGarden(); treePlace = { scare: true, pick: null }; holdTime(); tpBuild(); tpBar(); };
const scareGo = (p) => { delete GARD.made; CMD.scare(p.x, p.z); toast((st.year === GARD.scare.y && GARD.scare.d === today() ? 'Die Vogelscheuche steht. ' : '') + 'Im Kreis von 3 m halten sich ' + rolePls('beere', 2) + ' erst einmal fern. Nach ein paar Wochen gewöhnen sie sich daran: dann versetzen.'); if (isCozy()) figDo({ x: p.x, z: p.z + 0.4 }, 'kneel', 'So, jetzt guck mal grimmig.', heart); };
// Menü am Objekt (85b-objekte.js)
OBJX.push({
  k: 'scare', mesh: () => scareMesh,
  def: () => {
    const s = GARD.scare, d = today(), e = scareEff(s.x, s.z, d) / 0.6, cov = scareCovers(s.x, s.z), age = scareAge(d);
    return { t: 'Vogelscheuche', i: (e > 0.7 ? 'Die Vögel trauen sich noch nicht heran.' : e > 0.3 ? 'Die ' + rolePl('beere') + ' werden mutiger: Sie wirkt noch etwa halb.' : 'Die Vögel haben sich an sie gewöhnt. Versetzen frischt die Wirkung auf.') + ' Steht ' + (age === 0 ? 'seit heute' : age === 1 ? 'seit gestern' : age > 1 && age < 400 ? 'seit ' + age + ' Tagen' : 'seit ') + (age >= 0 && age < 400 ? '' : 'dem Vorjahr') + ' hier.' + (cov.length ? ' Schützt: ' + cov.join(', ') + '.' : ' In ihrem Kreis sind keine Erdbeeren und keine Kirschen.'),
      a: [['smove', 'Versetzen', true], ['sdress', 'Anziehen (Hut und Jacke wechseln)', true], ['sdown', 'Abbauen', true]] };
  },
  run: (a) => {
    if (a === 'smove') { objClose(); scarePlaceStart(); return; }
    if (a === 'sdress') { const s = GARD.scare; CMD.scareDress(((s.coat || 0) + 1) % SCOAT.length, ((s.hat || 0) + (s.coat % 2 ? 1 : 0)) % SHAT.length); return; }
    if (a === 'sdown') { objClose(); pushUndo(); CMD.scare(null); undoToast('Die Vogelscheuche ist abgebaut.'); }
  }
});

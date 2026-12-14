// ---------- Zustände sichtbar machen: was das Modell rechnet, soll man auch im Bild sehen ----------
// Vlies über Beeten (5 Tage ab dem Auflegen), Vlies über der Baumkrone in der Blüte, Raupen- und Leimring am Stamm,
// frischer Kompost auf dem Beet. Nasser und trockener Boden färbt drawSoil (60-szene.js) über soilMood.
const stG = new THREE.Group(); scene.add(stG);
const fleeceM = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9a9a96, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
const bandM = new THREE.MeshLambertMaterial({ color: 0xe8d9a0 });
// Vogelnetz: dunkelgrünes Gitter, über Beet (Tunnel) oder Baumkrone
const netM = new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.strokeStyle = 'rgba(40,70,50,0.9)'; g.lineWidth = 3; for (let i = 0; i <= 64; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(64, i); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); return t; })(), transparent: true, side: THREE.DoubleSide, depthWrite: false });
const treeNetOn = (t, d) => TACTS.some((e) => e.t === 'netT' && e.tr === t.id && e.y === st.year && d >= e.d && d <= seas('netzBis'));
let stKey = '';
// feste Formen, nur skaliert (nie freigeben): Halbtunnel entlang z, Kugel, Rohr, Scheibe
const STG = { tun: new THREE.CylinderGeometry(1, 1, 1, 18, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), ball: new THREE.SphereGeometry(1, 20, 14), tube: new THREE.CylinderGeometry(1, 1, 0.07, 16, 1, true), disc: new THREE.CircleGeometry(1, 32) };
// Baumscheibe: offene Erde oder Mulch aus Grasschnitt (Textur mit Halmen)
const discSoilM = new THREE.MeshLambertMaterial({ color: GRD.soil[0] });
const discMulchM = new THREE.MeshLambertMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#a89050'; g.fillRect(0, 0, 128, 128); let r = 5; const rn = () => { r = (r * 16807) % 2147483647; return r / 2147483647; }; for (let i = 0; i < 160; i++) { g.strokeStyle = ['#c8b06a', '#8f7a3c', '#d6c27c', '#7f8a44'][i % 4]; g.lineWidth = 1.5; const x = rn() * 128, y = rn() * 128, a = rn() * 6.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() });
const treeFleeceOn = (t, d) => TACTS.some((e) => e.t === 'fleeceT' && e.tr === t.id && e.y === st.year && d >= e.d && d - e.d < 5);
const treeBandOn = (t, d) => TACTS.some((e) => e.t === 'band' && e.tr === t.id && e.y === st.year && d >= e.d);
// Grasschnitt als Mulch auf einem Beet: vier Wochen sichtbar (dieselbe Dauer rechnet die Simulation)
const grassMulchOn = (b, d) => ACTS.some((e) => e.t === 'gmulch' && e.b === b.id && (e.y || Y0) === st.year && d >= e.d && d - e.d < 28);
const gmMat = {};
const gmMatFor = (b) => { const k = b.id + ':' + b.w + 'x' + b.d; if (gmMat[k]) return gmMat[k]; const t = discMulchM.map.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(b.w / 0.8, b.d / 0.8); t.needsUpdate = true; return (gmMat[k] = new THREE.MeshLambertMaterial({ map: t, transparent: true, opacity: 0.8, depthWrite: false })); };
const updStates = (d, solo) => {
  const q = Math.floor(d);
  const gm = BEDS.map((b) => !solo && grassMulchOn(b, q)), bn = BEDS.map((b) => !solo && b.net), tn = GARD.trees.map((t) => treeNetOn(t, q));
  const dc = GARD.trees.map((t) => discOf(t, q)), bf = BEDS.map((b) => !solo && fleeceOnAt(b, q)), tf = GARD.trees.map((t) => treeFleeceOn(t, q)), tb = GARD.trees.map((t) => treeBandOn(t, q));
  const key = q + '|' + planVer + '|' + simVer + '|' + !!solo + '|' + bf.join('') + gm.join('') + bn.join('') + tn.join('') + tf.join('') + tb.join('') + dc.join(',') + GARD.trees.map((t) => t.id + t.x + t.z).join();
  if (key === stKey) return; stKey = key;
  stG.children.slice().forEach((m) => stG.remove(m));
  BEDS.forEach((b, n) => {
    if (gm[n]) { const m = new THREE.Mesh(unitPlane, gmMatFor(b)); m.scale.set(b.w - 0.04, b.d - 0.04, 1); m.rotation.x = -Math.PI / 2; m.position.set(b.x, b.h + 0.006, b.z); m.userData.gmulch = b.id; stG.add(m); }
    if (bn[n] && !bf[n]) { const long = b.w >= b.d, len = long ? b.w : b.d, wid = long ? b.d : b.w; const m = new THREE.Mesh(STG.tun, netM); m.scale.set(wid / 2 + 0.03, 0.4, len + 0.06); if (long) m.rotation.y = Math.PI / 2; m.position.set(b.x, b.h, b.z); m.renderOrder = 2; m.userData.net = b.id; stG.add(m); }
    if (!bf[n]) return;
    // Tunnel aus Vlies entlang der langen Seite
    const long = b.w >= b.d, len = long ? b.w : b.d, wid = long ? b.d : b.w;
    const tun = new THREE.Mesh(STG.tun, fleeceM); tun.scale.set(wid / 2 + 0.02, 0.32, len + 0.04); if (long) tun.rotation.y = Math.PI / 2; tun.position.set(b.x, b.h, b.z); tun.renderOrder = 2; tun.userData.fleece = b.id; stG.add(tun);
  });
  GARD.trees.forEach((t, n) => {
    if (dc[n]) { const m = new THREE.Mesh(STG.disc, dc[n] === 'mulchT' ? discMulchM : discSoilM); m.scale.set(DISCR, DISCR, 1); m.rotation.x = -Math.PI / 2; m.position.set(t.x, 0.012, t.z); m.userData.disc = t.id + ':' + dc[n]; stG.add(m); }
    if (tn[n]) { const g = treeGeoAt(t, q), m = new THREE.Mesh(STG.ball, netM); m.scale.set(g.R * 1.1, Math.max(0.4, (g.H - g.cy) * 1.12), g.R * 1.1); m.position.set(t.x, g.cy, t.z); m.renderOrder = 2; m.userData.netT = t.id; stG.add(m); }
    if (!tf[n] && !tb[n]) return; const g = treeGeoAt(t, q);
    if (tf[n]) { const m = new THREE.Mesh(STG.ball, fleeceM); m.scale.set(g.R * 1.08, Math.max(0.4, (g.H - g.cy) * 1.1), g.R * 1.08); m.position.set(t.x, g.cy, t.z); m.renderOrder = 2; m.userData.fleeceT = t.id; stG.add(m); }
    if (tb[n]) { const m = new THREE.Mesh(STG.tube, bandM); const rr = Math.max(0.035, (g.r || 0.06) * 1.15); m.scale.set(rr, 1, rr); m.position.set(t.x, 0.55, t.z); m.userData.band = t.id; stG.add(m); }
  });
};
// Baumscheiben ohne Gras: [x, z, Radius] (die Wiese lässt sie aus, 93-wiese.js)
const DISCR = 0.55;
const discOf = (t, d) => discAt(TACTS.filter((e) => e.tr === t.id && e.y === st.year), d);
const bareDiscs = (d) => GARD.trees.filter((t) => discOf(t, d)).map((t) => [t.x, t.z, DISCR]);
// Bodenfarbe nach Wasser und frischem Kompost (nur in der normalen Ansicht)
const soilMood = (c, d) => { const w = wAt(c, d), comp = ACTS.some((e) => e.t === 'comp' && e.b === c.b.id && (e.y || Y0) === st.year && d >= e.d && d - e.d < 14); return { wet: w > 0.75 ? Math.min(1, (w - 0.75) / 0.25) : 0, dry: w < 0.3 ? Math.min(1, (0.3 - w) / 0.3) : 0, comp }; };

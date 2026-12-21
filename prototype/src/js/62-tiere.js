// ---------- Tiere: Bienen an Blüten, Igel im Laubhaufen (weitere Tiere in 66-getier.js) ----------
const TIERC = STYLE.g('tiere'); // Farben der Kleintiere im Stil-Paket (00b-stil-tiere.js)
const critG = new THREE.Group(); scene.add(critG);
const spriteTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; };
const beeT = spriteTex(128, 128, (g) => { g.scale(2, 2); g.fillStyle = TIERC.bieneFluegel; g.beginPath(); g.ellipse(24, 20, 12, 7.5, -0.5, 0, 7); g.ellipse(40, 20, 12, 7.5, 0.5, 0, 7); g.fill(); g.fillStyle = TIERC.bieneLeib; g.beginPath(); g.ellipse(32, 36, 15.5, 11.5, 0, 0, 7); g.fill(); g.fillStyle = TIERC.bieneStreifen; [24, 33].forEach((x) => { g.beginPath(); g.roundRect ? g.roundRect(x, 25, 4.5, 22, 2) : g.rect(x, 25, 4.5, 22); g.fill(); }); g.beginPath(); g.arc(47, 34, 5.5, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(48.5, 32.5, 1.6, 0, 7); g.fill(); });
const hogT = KPAR ? kTex(128, 80, (g) => kIgel(g, TIERC)) : spriteTex(256, 160, (g) => { g.scale(2, 2); g.fillStyle = TIERC.igelFell; g.beginPath(); g.ellipse(58, 50, 44, 26, 0, Math.PI, 0); g.lineTo(102, 56); g.lineTo(14, 56); g.fill(); g.strokeStyle = TIERC.igelStachel; g.lineWidth = 3; for (let q = 0; q < 22; q++) { const a = Math.PI + q / 21 * Math.PI, x = 58 + Math.cos(a) * 40, y = 50 + Math.sin(a) * 23; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.stroke(); } g.fillStyle = TIERC.igelSchnauze; g.beginPath(); g.moveTo(96, 40); g.quadraticCurveTo(122, 48, 118, 56); g.lineTo(92, 58); g.fill(); g.fillStyle = TIERC.igelAuge; g.beginPath(); g.arc(119, 54, 3, 0, 7); g.arc(104, 46, 2.2, 0, 7); g.fill(); g.fillStyle = TIERC.igelStachel; [30, 50, 74, 90].forEach((x) => g.fillRect(x, 54, 6, 8)); });
const BEES = []; for (let q = 0; q < 8; q++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: beeT, transparent: true, depthWrite: false })); s.scale.set(0.085, 0.085, 1); s.visible = false; critG.add(s); STYLE.brett(s); BEES.push(s); }
const ladyT = spriteTex(96, 96, (g) => { g.scale(2, 2); g.fillStyle = TIERC.kaeferKopf; g.beginPath(); g.arc(24, 12, 6.2, 0, 7); g.fill(); g.fillStyle = TIERC.kaeferRot; g.beginPath(); g.arc(24, 27, 14.5, 0, 7); g.fill(); g.strokeStyle = TIERC.kaeferKopf; g.lineWidth = 2.2; g.beginPath(); g.moveTo(24, 13); g.lineTo(24, 41); g.stroke(); g.fillStyle = TIERC.kaeferPunkt; [[17, 22], [31, 22], [16, 33], [32, 33], [24, 18]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(21.5, 10, 1.3, 0, 7); g.arc(26.5, 10, 1.3, 0, 7); g.fill(); });
const LADY = []; for (let q = 0; q < 10; q++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ladyT, transparent: true, depthWrite: false })); s.scale.set(0.068, 0.068, 1); s.visible = false; critG.add(s); STYLE.brett(s); LADY.push(s); }
const hog = new THREE.Sprite(new THREE.SpriteMaterial({ map: hogT, transparent: true, depthWrite: false })); hog.scale.set(0.36, 0.22, 1); hog.center.set(0.5, 0.1); hog.visible = false; critG.add(hog); STYLE.brett(hog, { art: 'sprite', schatten: true });
// Laubhaufen
const pile = new THREE.Group(); propsG.add(pile);
[[0, 0, 0.32, TIERC.laubhaufen[0]], [0.18, 0.05, 0.2, TIERC.laubhaufen[1]], [-0.15, -0.08, 0.22, TIERC.laubhaufen[2]], [0.05, -0.16, 0.18, TIERC.laubhaufen[3]]].forEach(([x, z, r, col]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhongMaterial({ color: col, flatShading: true, shininess: 0 })); m.scale.y = 0.7; m.position.set(x, 0, z); pile.add(m); });
let flowers = [];
const blooms = (c, d) => { const p = phaseOf(c, d); if (!p) return false; const x = devDay(p, d); return (p.k === 'M' && d > p.a + 40) || (p.k === 'G' && d > p.m - 12) || (BLOOMW[p.k] && bloomX(p, d)) || (p.k === 'R' && x >= 115 && x < 152) || (p.k === 'b' && d > p.m - 5) || (p.k === 'T' && x > 150 && x < 245) || (p.k === 'B' && x > 165 && x < 200) || (p.k === 'P' && x >= 165 && x < 194) || (PERBL[p.k] && d >= PERBL[p.k][0] && d < PERBL[p.k][1]) || (p.k === 'H' && x > 150 && x < 172) || (p.k === 'I' && x > 185 && x < 250); };
const updCritters = (d) => {
  pile.visible = !!GARD.pile; pile.position.set(GARD.heap.x + 0.75, 0, GARD.heap.z + 0.05);
  flowers = cells.filter((c) => c.show && c.look && blooms(c, d));
  const nb = flowers.length ? Math.min(8, 1 + Math.round(flowers.length / 4)) : 0, warm = WX.tmax[dI(d)] > 12 && WX.rain[dI(d)] < 4;
  BEES.forEach((b, i) => { b.visible = warm && i < nb && !st.roots; b.userData.f = null; });
  hog.visible = st.hedgehog && d > seas('igelVon') && d < seas('igelBis') && !st.roots;
  // Marienkäfer auf Pflanzen in Beeten mit vielen Nützlingen (nur in der Beetansicht gut zu sehen)
  let li = 0; const dd = dI(d);
  if (st.lvl !== 'garden' && !st.roots) BEDS.forEach((b) => { if (!b._ld) return; const n = Math.min(10 - li, Math.round(b._ld[dd] * 12)); const hs = b.cells.filter((c) => c.show && c.look && phaseOf(c, d) && heightOf(c.look) > 0.08); for (let q = 0; q < n && hs.length; q++) { const c = hs[(q * 5 + b.n) % hs.length]; LADY[li].userData = { c, ph: q * 1.7 + b.n }; LADY[li].visible = true; li++; } });
  for (; li < LADY.length; li++) LADY[li].visible = false;
};
let hogOff = 0, hogLast = 0;
const animCritters = (t) => {
  if (flowers.length) BEES.forEach((b, i) => {
    if (!b.visible) return;
    const per = 3800 + i * 370, k = Math.floor(t / per + i * 0.37), u = (t / per + i * 0.37) % 1;
    const f0 = flowers[(k * 7 + i * 3) % flowers.length], f1 = flowers[((k + 1) * 7 + i * 3) % flowers.length];
    const e = u < 0.7 ? 0 : SS(0.7, 1, u), y0 = f0.b.h + Math.max(0.12, heightOf(f0.look) * 0.8), y1 = f1.b.h + Math.max(0.12, heightOf(f1.look) * 0.8);
    const wob = Math.sin(t * 0.011 + i) * 0.035, hop = Math.sin(e * Math.PI) * 0.35;
    b.position.set(f0.x + (f1.x - f0.x) * e + wob, y0 + (y1 - y0) * e + hop + Math.sin(t * 0.017 + i * 2) * 0.02, f0.z + (f1.z - f0.z) * e + Math.cos(t * 0.013 + i) * 0.035);
  });
  LADY.forEach((s) => { if (!s.visible || !s.userData.c) return; const c = s.userData.c, ph = s.userData.ph, h = heightOf(c.look); s.position.set(c.x + Math.sin(t * 0.0004 + ph) * 0.06, c.b.h + h * (0.45 + 0.25 * Math.sin(t * 0.0003 + ph * 2)), c.z + Math.cos(t * 0.0005 + ph) * 0.06); });
  if (hog.visible) {
    // bleibt stehen und schaut, wenn die Figur nah ist
    const dtH = hogLast ? t - hogLast : 0; hogLast = t; if ((chr.visible && Math.hypot(hog.position.x - FIG.x, hog.position.z - FIG.z) < 0.55) || t < hogBall) { hogOff += dtH; } t -= hogOff;
    // trippelt in einer Schleife zwischen Laubhaufen und Beeten, rastet zwischendurch
    const L = LAWN, hh = hogHome() || { x: pile.position.x, z: pile.position.z }, cx = hh.x, cz = hh.z, per = 46000, u = (t % per) / per, a = u * Math.PI * 2, rx = Math.min(1.6, L.w * 0.22), rz = Math.min(1.0, L.d * 0.2);
    const walk = u < 0.85 ? u / 0.85 : 1, aa = walk * Math.PI * 2;
    let x = cx - rx + Math.cos(aa) * rx, z = cz + Math.sin(aa) * rz;
    x = Math.max(L.x - L.w / 2 + 0.25, Math.min(L.x + L.w / 2 - 0.25, x)); z = Math.max(L.z - L.d / 2 + 0.25, Math.min(L.z + L.d / 2 - 0.25, z));
    hog.position.set(x, 0.01 + Math.abs(Math.sin(t * 0.012)) * 0.008 * (u < 0.85 ? 1 : 0), z);
    hog.material.rotation = 0; hog.scale.x = (Math.sin(aa) > 0 ? -1 : 1) * 0.34 * (st.lvl === 'garden' ? 1 : 0.8);
  }
  const hasMauer = typeof REG !== 'undefined' && REG && REG.fauna && REG.fauna.mauer && REG.edge === 'trockenmauer';
  const lizOn = !!(hasMauer && !st.roots && WX.tmax[dI(st.day)] >= 13 && WX.rain[dI(st.day)] < 2 && st.hour >= 9 && st.hour <= 18);
  lizard.visible = lizOn;
  if (lizOn) {
    const mz = -LAWN.d / 2 - 0.14, scare = chr.visible && Math.hypot(lizard.position.x - FIG.x, lizard.position.z - FIG.z) < 1.3;
    if (scare) lizX += lizDir * 0.018; else if (Math.sin(t * 0.00055) > 0.35) lizX += lizDir * 0.0028;
    if (lizX > LAWN.w * 0.38) { lizX = LAWN.w * 0.38; lizDir = -1; } if (lizX < -LAWN.w * 0.38) { lizX = -LAWN.w * 0.38; lizDir = 1; }
    lizard.position.set(lizX, 0.46 + (scare ? Math.abs(Math.sin(t * 0.025)) * 0.025 : 0), mz);
    lizard.scale.set(lizDir > 0 ? 0.24 : -0.24, 0.1, 1);
  }
};
// Regionale Mauereidechse (fauna.mauer, z. B. Podarcis muralis an der ligurischen Trockenmauer)
const lizT = spriteTex(128, 56, (g) => {
  g.scale(2, 2);
  g.strokeStyle = '#5c6b42'; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(22, 15); g.quadraticCurveTo(10, 12, 3, 18); g.stroke();
  g.fillStyle = '#6f824e'; g.beginPath(); g.ellipse(32, 15, 11, 4.5, 0, 0, 7); g.fill();
  g.fillStyle = '#8fa064'; g.beginPath(); g.ellipse(32, 13.5, 8, 2.2, 0, 0, 7); g.fill();
  g.fillStyle = '#5c6b42'; g.beginPath(); g.ellipse(44, 14, 5.2, 3.6, 0.05, 0, 7); g.fill();
  g.fillStyle = '#1f2419'; g.beginPath(); g.arc(46, 12.8, 1.1, 0, 7); g.fill();
  g.strokeStyle = '#58663f'; g.lineWidth = 2; [[26, 18, 23, 24], [38, 18, 41, 24], [27, 12, 25, 8], [38, 12, 40, 8]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
});
const lizard = new THREE.Sprite(new THREE.SpriteMaterial({ map: lizT, transparent: true, depthWrite: false }));
lizard.scale.set(0.24, 0.1, 1); lizard.visible = false; critG.add(lizard); STYLE.brett(lizard, { art: 'sprite' });
let lizX = 0.8, lizDir = 1;

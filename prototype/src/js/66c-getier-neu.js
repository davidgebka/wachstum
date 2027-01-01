// ---------- 8 neue animierte Gartentiere (00-neu-tiere.js) ----------
// Alle Farben stammen aus TOPF (keine Hexwerte). Sprites leben in critG und sind wie alle Tiere antippbar (Entdeckung in st.tiere).
const neuTierG = new THREE.Group(); critG.add(neuTierG);
const nTT = (w, h, fn) => spriteTex(w, h, (g) => { fn(g, TOPF); });
const mkNTSprite = (tex, sx, sy, id, hTap) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.scale.set(sx, sy, 1); s.visible = false; s.userData = { tierId: id, h: hTap || sy };
  neuTierG.add(s); if (typeof STYLE !== 'undefined' && STYLE.brett) STYLE.brett(s, { art: 'sprite' });
  return s;
};

// 1. Florfliege (Chrysoperla carnea) — zartgrün mit Netzflügeln
const florT = nTT(96, 64, (g, F) => {
  g.scale(1.5, 1.5);
  g.fillStyle = F.maigruen; g.globalAlpha = 0.55;
  g.beginPath(); g.ellipse(22, 16, 17, 7, -0.35, 0, 7); g.ellipse(42, 16, 17, 7, 0.35, 0, 7); g.fill();
  g.globalAlpha = 1; g.strokeStyle = F.blattgruen; g.lineWidth = 1;
  g.beginPath(); g.ellipse(22, 16, 17, 7, -0.35, 0, 7); g.stroke();
  g.beginPath(); g.ellipse(42, 16, 17, 7, 0.35, 0, 7); g.stroke();
  g.fillStyle = F.maigruen; g.beginPath(); g.ellipse(32, 24, 13, 3.2, 0, 0, 7); g.fill();
  g.fillStyle = F.ocker; g.beginPath(); g.arc(45, 23, 2.2, 0, 7); g.fill();
  g.strokeStyle = F.blattgruen; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(47, 22); g.quadraticCurveTo(54, 16, 58, 18); g.moveTo(47, 24); g.quadraticCurveTo(54, 28, 57, 26); g.stroke();
});

// 2. Ohrwurm (Forficula auricularia) — rotbraun mit Zangen am Hinterleib
const ohrT = nTT(96, 48, (g, F) => {
  g.scale(1.5, 1.5);
  g.strokeStyle = F.bronze; g.lineWidth = 2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(14, 15); g.quadraticCurveTo(6, 10, 8, 15); g.moveTo(14, 17); g.quadraticCurveTo(6, 22, 8, 17); g.stroke();
  g.fillStyle = F.bronze; g.beginPath(); g.ellipse(27, 16, 14, 4.4, 0, 0, 7); g.fill();
  g.fillStyle = F.dunkelholz; g.beginPath(); g.ellipse(37, 16, 6, 4.2, 0, 0, 7); g.fill();
  g.fillStyle = F.tinte; g.beginPath(); g.arc(45, 16, 3.8, 0, 7); g.fill();
  g.strokeStyle = F.dunkelholz; g.lineWidth = 1.4;
  [[24, 19, 22, 25], [31, 19, 31, 25], [38, 19, 41, 25], [48, 14, 56, 9], [48, 18, 56, 23]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
});

// 3. Gartenkreuzspinne (Araneus diadematus) im Radnetz
const spinneT = nTT(128, 128, (g, F) => {
  g.strokeStyle = F.schnee; g.globalAlpha = 0.6; g.lineWidth = 1.4;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); g.stroke(); }
  [16, 28, 40, 52].forEach((r) => { g.beginPath(); g.arc(64, 64, r, 0, 7); g.stroke(); });
  g.globalAlpha = 1;
  g.strokeStyle = F.dunkelholz; g.lineWidth = 2.6;
  [[-16, -18, -6, -6], [16, -18, 6, -6], [-22, -4, -7, -2], [22, -4, 7, -2], [-20, 14, -7, 4], [20, 14, 7, 4], [-14, 24, -5, 8], [14, 24, 5, 8]].forEach(([x1, y1, x2, y2]) => { g.beginPath(); g.moveTo(64 + x1, 64 + y1); g.lineTo(64 + x2, 64 + y2); g.stroke(); });
  g.fillStyle = F.bronze; g.beginPath(); g.ellipse(64, 70, 9, 12, 0, 0, 7); g.fill();
  g.fillStyle = F.dunkelholz; g.beginPath(); g.arc(64, 56, 5.2, 0, 7); g.fill();
  g.fillStyle = F.creme; g.fillRect(62.5, 62, 3, 12); g.fillRect(59, 66, 10, 3);
});

// 4. Maulwurf (Talpa europaea) — dunkler Samtkörper + rosa Schnauze/Grabschaufeln
const maulT = nTT(128, 96, (g, F) => {
  g.scale(2, 2);
  g.fillStyle = F.kohle; g.beginPath(); g.ellipse(30, 32, 18, 12, 0, 0, 7); g.fill();
  g.fillStyle = F.schiefer; g.beginPath(); g.ellipse(28, 28, 13, 6, -0.1, 0, 7); g.fill();
  g.fillStyle = F.altrosa;
  g.beginPath(); g.moveTo(46, 30); g.lineTo(57, 34); g.lineTo(46, 37); g.fill();
  g.beginPath(); g.ellipse(42, 42, 6.5, 4, 0.25, 0, 7); g.fill();
  g.beginPath(); g.ellipse(20, 42, 4.5, 2.8, 0, 0, 7); g.fill();
  g.fillStyle = F.tinte; g.beginPath(); g.arc(46, 30, 1.1, 0, 7); g.fill();
});

// 5. Glühwürmchen (Lampyris noctiluca / Luciola cruciata)
const gluehT = nTT(64, 64, (g, F) => {
  const gr = g.createRadialGradient(32, 36, 2, 32, 36, 26);
  gr.addColorStop(0, F.stroh); gr.addColorStop(0.45, F.ocker); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(32, 36, 26, 0, 7); g.fill();
  g.fillStyle = F.dunkelholz; g.beginPath(); g.ellipse(32, 24, 4.5, 8, 0, 0, 7); g.fill();
  g.fillStyle = F.stroh; g.beginPath(); g.arc(32, 35, 6.5, 0, 7); g.fill();
});

// 6. Erdkröte / Japanische Kröte (Bufo bufo / Bufo japonicus)
const kroeteT = nTT(128, 96, (g, F) => {
  g.scale(2, 2);
  g.fillStyle = F.dunkelholz; g.beginPath(); g.ellipse(22, 38, 12, 6.5, -0.2, 0, 7); g.fill();
  g.fillStyle = F.bronze; g.beginPath(); g.ellipse(32, 32, 19, 12.5, -0.06, 0, 7); g.fill();
  g.fillStyle = F.lehm; g.beginPath(); g.ellipse(36, 38, 14, 5.5, 0, 0, 7); g.fill();
  g.fillStyle = F.dunkelholz;
  [[24, 28, 2.2], [32, 25, 2.4], [38, 30, 1.9], [19, 32, 1.8], [29, 33, 2]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.fillStyle = F.ocker; g.beginPath(); g.arc(44, 23, 4.2, 0, 7); g.fill();
  g.fillStyle = F.tinte; g.beginPath(); g.ellipse(44.5, 23, 2.2, 1.3, 0, 0, 7); g.fill();
  g.strokeStyle = F.bronze; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(42, 35); g.lineTo(48, 44); g.moveTo(48, 44); g.lineTo(54, 44); g.stroke();
});

// 7. Monarchfalter (Danaus plexippus)
const monarchT = nTT(128, 96, (g, F) => {
  g.scale(2, 2);
  const wing = (s) => {
    g.save(); g.translate(32, 26); g.scale(s, 1);
    g.fillStyle = F.tinte;
    g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(22, -24, 29, -8); g.quadraticCurveTo(26, 6, 4, 4); g.fill();
    g.beginPath(); g.moveTo(2, 2); g.quadraticCurveTo(20, 4, 18, 18); g.quadraticCurveTo(6, 20, 1, 8); g.fill();
    g.fillStyle = F.terrakotta;
    g.beginPath(); g.moveTo(3, -3); g.quadraticCurveTo(19, -18, 23, -8); g.quadraticCurveTo(20, 3, 4, 2); g.fill();
    g.beginPath(); g.moveTo(3, 3); g.quadraticCurveTo(15, 5, 14, 14); g.quadraticCurveTo(6, 15, 2, 7); g.fill();
    g.fillStyle = F.schnee;
    [[26, -11], [27, -6], [24, -1], [17, 13], [14, 17]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); });
    g.restore();
  };
  wing(1); wing(-1);
  g.fillStyle = F.tinte; g.beginPath(); g.ellipse(32, 28, 2.6, 11, 0, 0, 7); g.fill();
});

// 8. Acocil / Zwergflusskrebs (Cambarellus montezumae)
const acocilT = nTT(128, 64, (g, F) => {
  g.scale(2, 2);
  g.fillStyle = F.terrakotta;
  g.beginPath(); g.ellipse(34, 17, 12, 5.2, 0, 0, 7); g.fill();
  g.fillStyle = F.bronze;
  [[23, 17, 5, 4.5], [16, 18, 4.2, 3.8], [10, 19, 3.8, 3.2]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); });
  g.strokeStyle = F.terrakotta; g.lineWidth = 2.6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(42, 14); g.lineTo(54, 9); g.lineTo(59, 12); g.moveTo(42, 20); g.lineTo(54, 25); g.lineTo(59, 22); g.stroke();
  g.strokeStyle = F.dunkelholz; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(45, 15); g.quadraticCurveTo(56, 4, 62, 6); g.moveTo(45, 19); g.quadraticCurveTo(56, 28, 62, 26); g.stroke();
  g.fillStyle = F.tinte; g.beginPath(); g.arc(44, 15, 1.2, 0, 7); g.arc(44, 19, 1.2, 0, 7); g.fill();
});

// 9. Kellerassel (Porcellio scaber) — gepanzertes Landkrebstier in Schiefergrau
const asselT = nTT(96, 48, (g, F) => {
  g.scale(1.5, 1.5);
  g.fillStyle = F.schiefer; g.beginPath(); g.ellipse(30, 17, 15, 7.5, 0, 0, 7); g.fill();
  g.fillStyle = F.schieferblau;
  [20, 25, 30, 35, 40].forEach((x) => { g.fillRect(x - 1.2, 10.5, 2.2, 12.5); });
  g.strokeStyle = F.kohle; g.lineWidth = 1.4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(44, 15); g.lineTo(52, 11); g.moveTo(44, 19); g.lineTo(52, 23); g.stroke();
  g.fillStyle = F.tinte; g.beginPath(); g.arc(43, 15.5, 1.2, 0, 7); g.fill();
});

// 10. Laufkäfer (Nebria rufescens) — flinker kupferbrauner Räuber
const laufT = nTT(96, 48, (g, F) => {
  g.scale(1.5, 1.5);
  g.strokeStyle = F.kohle; g.lineWidth = 1.5; g.lineCap = 'round';
  [[20, 14, 14, 8], [28, 12, 26, 6], [36, 13, 38, 7], [20, 20, 14, 26], [28, 22, 26, 28], [36, 21, 38, 27], [46, 15, 55, 10], [46, 19, 55, 24]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
  g.fillStyle = F.bronze; g.beginPath(); g.ellipse(26, 17, 13, 6.5, 0, 0, 7); g.fill();
  g.fillStyle = F.dunkelholz; g.beginPath(); g.ellipse(39, 17, 5.5, 5, 0, 0, 7); g.fill();
  g.fillStyle = F.kohle; g.beginPath(); g.arc(46, 17, 3.8, 0, 7); g.fill();
});

// Maulwurfshügel (kleines 3D-Erdhäufchen auf dem Rasen)
const maulHuegel = new THREE.Mesh(
  new THREE.SphereGeometry(0.14, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
  new THREE.MeshLambertMaterial({ color: TOPF.dunkelholz })
);
maulHuegel.scale.set(1.1, 0.72, 1.0); maulHuegel.visible = false; neuTierG.add(maulHuegel);

const NEUTIER = {
  flor: [mkNTSprite(florT, 0.11, 0.08, 'florfliege', 0.08), mkNTSprite(florT, 0.1, 0.07, 'florfliege', 0.07)],
  ohr: mkNTSprite(ohrT, 0.1, 0.055, 'ohrwurm', 0.06),
  spinne: mkNTSprite(spinneT, 0.28, 0.28, 'kreuzspinne', 0.2),
  maul: mkNTSprite(maulT, 0.2, 0.15, 'maulwurf', 0.14),
  glueh: [mkNTSprite(gluehT, 0.09, 0.09, 'gluehwuermchen', 0.09), mkNTSprite(gluehT, 0.08, 0.08, 'gluehwuermchen', 0.08), mkNTSprite(gluehT, 0.08, 0.08, 'gluehwuermchen', 0.08)],
  kroete: mkNTSprite(kroeteT, 0.26, 0.19, 'kroete', 0.16),
  monarch: [mkNTSprite(monarchT, 0.15, 0.11, 'monarch', 0.1), mkNTSprite(monarchT, 0.14, 0.1, 'monarch', 0.1)],
  acocil: mkNTSprite(acocilT, 0.22, 0.11, 'acocil', 0.1),
  assel: mkNTSprite(asselT, 0.12, 0.06, 'kellerassel', 0.07),
  lauf: mkNTSprite(laufT, 0.12, 0.06, 'laufkaefer', 0.07)
};
NEUTIER.kroete.center.set(0.5, 0.12);
NEUTIER.maul.center.set(0.5, 0.1);

let neuTierCells = { ap: [], fl: [], mw: [] };
const ntAktiv = (id, d) => { const a = TIER_ARTEN.find((x) => x.id === id); return !!(a && tierAktiv(a, d)); };
const updNeuTiere = (d) => {
  const hide = !!st.roots;
  const dd = dI(d), tmax = WX.tmax[dd] || 15, rain = WX.rain[dd] || 0;
  neuTierCells.ap = BEDS.flatMap((b) => (b._ap && b._ap[dd] > 0.08 ? b.cells.filter((c) => c.show && c.look) : []));
  neuTierCells.fl = cells.filter((c) => c.show && c.look && blooms(c, d));
  neuTierCells.mw = cells.filter((c) => c.show && c.look && (mainK(c) === 'š' || mainK(c) === 'ñ'));
  // Florfliege (ab 10 °C, bevorzugt Beete mit Blattläusen oder Blüten)
  const florOn = !hide && ntAktiv('florfliege', d) && tmax >= 10 && rain < 6 && wohntOderGast('florfliege', d) && (neuTierCells.ap.length > 0 || neuTierCells.fl.length > 0 || BEDS.length > 0);
  NEUTIER.flor.forEach((s, i) => { s.visible = florOn && (i === 0 || neuTierCells.ap.length > 2); });
  // Ohrwurm (am Kompost-/Beetrand, mag feuchte Verstecke)
  NEUTIER.ohr.visible = !hide && ntAktiv('ohrwurm', d) && tmax >= 9 && wohntOderGast('ohrwurm', d);
  // Gartenkreuzspinne (ab Spätsommer im Radnetz am Zaun/Heckenrand)
  NEUTIER.spinne.visible = !hide && ntAktiv('kreuzspinne', d) && rain < 8 && wohntOderGast('kreuzspinne', d);
  // Maulwurf (auf dem Rasen, wenn ein Rasenbereich existiert)
  const maulOn = !hide && ntAktiv('maulwurf', d) && typeof LAWN !== 'undefined' && LAWN && !KAN;
  NEUTIER.maul.visible = maulOn;
  maulHuegel.visible = maulOn;
  if (maulOn) {
    const mx = LAWN.x - Math.min(2.1, LAWN.w * 0.28), mz = LAWN.z + Math.min(1.3, LAWN.d * 0.22);
    maulHuegel.position.set(mx, 0, mz);
  }
  // Glühwürmchen (in warmen Sommernächten & Dämmerung ab 17:30 Uhr)
  const gluehOn = !hide && ntAktiv('gluehwuermchen', d) && tmax >= 14 && wohntOderGast('gluehwuermchen', d) && (st.hour >= 17.5 || st.hour <= 6 || (typeof eveOn !== 'undefined' && eveOn));
  NEUTIER.glueh.forEach((s) => { s.visible = gluehOn; });
  // Kröte (in jp ersetzt sie den Igel bei st.hedgehog; in sued/lig erscheint sie nach Regen oder mit Laubhaufen)
  const istKroete = typeof fauna === 'function' && fauna('schnecke').k === 'kroete';
  NEUTIER.kroete.visible = !hide && ntAktiv('kroete', d) && (istKroete ? st.hedgehog : (!!wohnHeim('kroete') || GARD.pile || rain >= 1 || (WX.hum[dd] || 0) >= 3));
  // Monarchfalter (Seidenpflanze š / Sonnenblume ñ bevorzugt)
  const monOn = !hide && ntAktiv('monarch', d) && tmax >= 14 && rain < 5 && (neuTierCells.mw.length > 0 || wohntOderGast('falter', d));
  NEUTIER.monarch.forEach((s, i) => { s.visible = monOn && (i === 0 || neuTierCells.mw.length > 0); });
  // Acocil (im Xochimilco-Kanal)
  const acoOn = !hide && ntAktiv('acocil', d) && typeof KAN === 'object' && !!KAN && typeof kanalPlan === 'function' && (typeof kanalZu !== 'function' || kanalZu(d) < 0.6);
  NEUTIER.acocil.visible = acoOn;
  // Kellerassel (am feuchten Rand von Beeten, Steinen und Kompost)
  NEUTIER.assel.visible = !hide && ntAktiv('kellerassel', d) && tmax >= 5;
  // Laufkäfer (flink zwischen den Beeten, vor allem in der Dämmerung & bei feuchtem Boden)
  NEUTIER.lauf.visible = !hide && ntAktiv('laufkaefer', d) && tmax >= 7 && wohntOderGast('laufkaefer', d);
};

const animNeuTiere = (t) => {
  const L = typeof LAWN !== 'undefined' && LAWN ? LAWN : { x: 0, z: 0, w: 8, d: 6 };
  // Florfliegen flattern zart über Läuse- oder Blütenbeete
  NEUTIER.flor.forEach((s, i) => {
    if (!s.visible) return;
    const pool = neuTierCells.ap.length ? neuTierCells.ap : neuTierCells.fl.length ? neuTierCells.fl : cells;
    const c = pool.length ? pool[(i * 7 + 3) % pool.length] : { x: 0, z: 0, h: 0.2 };
    s.position.set(c.x + Math.sin(t * 0.0012 + i * 2) * 0.35, c.h + 0.35 + Math.sin(t * 0.0031 + i) * 0.08, c.z + Math.cos(t * 0.0011 + i * 2) * 0.28);
    s.scale.x = (Math.cos(t * 0.0012 + i * 2) >= 0 ? 1 : -1) * 0.11;
  });
  // Ohrwurm krabbelt nahe Kompost/Beeten
  if (NEUTIER.ohr.visible) {
    const hw = wohnHeim('ohrwurm'), hx = hw ? hw.x : (GARD.heap ? GARD.heap.x : L.x) - 0.5, hz = hw ? hw.z : (GARD.heap ? GARD.heap.z : L.z) + 0.35;
    const a = t * 0.00055;
    NEUTIER.ohr.position.set(hx + Math.cos(a) * 0.35, 0.03, hz + Math.sin(a * 0.8) * 0.25);
    NEUTIER.ohr.scale.x = (Math.sin(a) <= 0 ? 1 : -1) * 0.1;
  }
  // Kreuzspinne wippt leicht im Netz am Gartenrand
  if (NEUTIER.spinne.visible) {
    const hs = wohnHeim('kreuzspinne'), sx = hs ? hs.x : L.x + Math.min(2.8, L.w * 0.38), sz = hs ? hs.z : L.z - Math.min(2.1, L.d * 0.34);
    NEUTIER.spinne.position.set(sx, 0.56 + Math.sin(t * 0.0015) * 0.02, sz);
  }
  // Maulwurf lugt periodisch aus dem Erdhügel
  if (NEUTIER.maul.visible && maulHuegel.visible) {
    const peek = Math.max(0, Math.sin(t * 0.0008));
    NEUTIER.maul.position.set(maulHuegel.position.x, 0.06 + peek * 0.09, maulHuegel.position.z + 0.01);
  }
  // Glühwürmchen pulsieren sanft über der feuchten Gartenecke
  NEUTIER.glueh.forEach((s, i) => {
    if (!s.visible) return;
    const hg = wohnHeim('gluehwuermchen'), bx = hg ? hg.x + (i - 1) * 0.5 : L.x - L.w * 0.22 + i * 0.9, bz = hg ? hg.z : L.z + L.d * 0.2 - i * 0.35;
    s.position.set(bx + Math.sin(t * 0.0007 + i * 2.1) * 0.45, 0.34 + Math.sin(t * 0.0013 + i) * 0.14, bz + Math.cos(t * 0.0006 + i * 1.7) * 0.38);
    s.material.opacity = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.004 + i * 2.4), 2);
  });
  // Kröte hüpft ruhig um den Laubhaufen / die feuchte Ecke
  if (NEUTIER.kroete.visible) {
    const hh = wohnHeim('kroete') || hogHome() ? wohnHeim('kroete') || hogHome() : { x: L.x + 0.9, z: L.z + 0.6 };
    const per = 38000, u = (t % per) / per, a = u * Math.PI * 2, rx = Math.min(1.25, L.w * 0.18), rz = Math.min(0.85, L.d * 0.16);
    const hop = Math.abs(Math.sin(t * 0.0045)) > 0.72 ? (Math.abs(Math.sin(t * 0.0045)) - 0.72) * 0.28 : 0;
    NEUTIER.kroete.position.set(hh.x - rx * 0.5 + Math.cos(a) * rx, 0.02 + hop, hh.z + Math.sin(a) * rz);
    NEUTIER.kroete.scale.x = (Math.sin(a) > 0 ? -1 : 1) * 0.26;
  }
  // Monarchfalter segeln bevorzugt über Seidenpflanzen (š) / Sonnenblumen (ñ)
  NEUTIER.monarch.forEach((s, i) => {
    if (!s.visible) return;
    const pool = neuTierCells.mw.length ? neuTierCells.mw : wildBlumen().length ? wildBlumen() : neuTierCells.fl;
    const base = pool.length ? Object.assign({ h: 0.2 }, pool[(i * 3) % pool.length]) : { x: L.x + (i - 0.5) * 1.4, z: L.z, h: 0.2 };
    const ph = t * 0.0009 + i * 3.1;
    s.position.set(base.x + Math.sin(ph) * 0.7, base.h + 0.52 + Math.sin(ph * 2.2) * 0.16, base.z + Math.cos(ph * 0.8) * 0.6);
    s.scale.x = (0.7 + 0.3 * Math.sin(t * 0.011 + i)) * 0.15;
  });
  // Acocil schwimmt im klaren Chinampa-Kanal
  if (NEUTIER.acocil.visible && typeof kanalPlan === 'function') {
    const S = kanalPlan().streifen, q = S[S.length - 1];
    const u = 0.5 + 0.35 * Math.sin(t * 0.0004);
    NEUTIER.acocil.position.set(q.x0 - KAN.kanal * 0.5 + Math.sin(t * 0.0012) * 0.12, -KANT + 0.05, q.z0 + (q.z1 - q.z0) * (0.55 + 0.28 * u));
    NEUTIER.acocil.scale.x = (Math.cos(t * 0.0004) >= 0 ? 1 : -1) * 0.22;
  }
  // Kellerassel krabbelt ruhig am feuchten Beet-/Kompostrand
  if (NEUTIER.assel.visible) {
    const b0 = BEDS[0] || { x: L.x, z: L.z };
    const a = t * 0.00042 + 1.1;
    NEUTIER.assel.position.set(b0.x + Math.cos(a) * 0.62, 0.025, b0.z + 0.55 + Math.sin(a * 0.9) * 0.24);
    NEUTIER.assel.scale.x = (Math.sin(a) <= 0 ? 1 : -1) * 0.12;
  }
  // Laufkäfer huscht flink am Weg-/Beetrand entlang
  if (NEUTIER.lauf.visible) {
    const b1 = wohnHeim('laufkaefer') || BEDS[1] || BEDS[0] || { x: L.x, z: L.z };
    const a = t * 0.00095 + 2.4;
    NEUTIER.lauf.position.set(b1.x - 0.35 + Math.cos(a) * 0.72, 0.025, b1.z + 0.48 + Math.sin(a * 1.1) * 0.3);
    NEUTIER.lauf.scale.x = (Math.sin(a) <= 0 ? 1 : -1) * 0.12;
  }
};

const neuTiereTaps = () => {
  const out = [];
  const all = [...NEUTIER.flor, NEUTIER.ohr, NEUTIER.spinne, NEUTIER.maul, ...NEUTIER.glueh, NEUTIER.kroete, ...NEUTIER.monarch, NEUTIER.acocil, NEUTIER.assel, NEUTIER.lauf];
  all.forEach((m) => { if (m.visible && m.userData.tierId) out.push([m, 0.04, m.userData.h || 0.12, () => tierEntdeckt(m.userData.tierId) + wohnSatz(m.userData.tierId === 'monarch' ? 'falter' : m.userData.tierId)]); });
  return out;
};

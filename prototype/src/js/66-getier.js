// ---------- Getier: Katze, Vögel, Hummeln, Schmetterlinge, Schnecken, Regenwürmer ----------
// Flach gezeichnet wie Figur und Pflanzen. Was ein Tier im Modell bewirkt (die Katze scharrt in frischer Saat,
// Meisen fressen Läuse, Bienen und Hummeln bestäuben), rechnet die Simulation; hier wird es nur gezeigt.
// Antippen erklärt ein Tier, streichelt die Katze oder sammelt Schnecken ab (derselbe Befehl wie der Knopf im Beet).
const faunaG = new THREE.Group(); scene.add(faunaG);
const HIF = TIER_AN ? 3 : 2; // Auflösung der gemalten Tafeln: in papier 3-fach (Papierschnitt-Formen sind scharf)
const hiTex = (w, h, draw) => spriteTex(w * HIF, h * HIF, (g) => { g.scale(HIF, HIF); g.lineCap = 'round'; g.lineJoin = 'round'; draw(g); });
const flatGeo = new THREE.PlaneGeometry(1, 1); flatGeo.translate(0, 0.5, 0);
const mkFlat = (w, h) => { const m = new THREE.Mesh(flatGeo, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: TIER_AN ? 0.04 : 0.3, side: THREE.DoubleSide })); m.userData.w = w; m.userData.h = h; m.visible = false; faunaG.add(m); return STYLE.brett(m, { schatten: w >= 0.3 }); };
// Zeichenhilfen
const fE = (g, x, y, a, b, col, r) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, Math.PI * 2); g.fill(); };
const fP = (g, col, pts) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const fL = (g, col, w, pts) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const fQ = (g, col, w, x0, y0, cx, cy, x1, y1) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };

// ---------- Katze (128 × 96, Boden unten, Blick nach rechts) ----------
const GETC = STYLE.g('getier'); // Farben der Tiere im Stil-Paket (00b-stil-tiere.js)
const CATC = Object.assign({}, GETC.katze); // wird für andere Felle kurz getauscht
const catHead = (g, x, y, mood) => {
  const C = CATC;
  // Far ear shaded slightly darker for depth
  fP(g, C.dark, [[x + 1, y - 12], [x + 11, y - 24], [x + 14, y - 3]]); fP(g, C.pink, [[x + 4, y - 11], [x + 10, y - 19], [x + 11.5, y - 7]]);
  fP(g, C.fur, [[x - 14, y - 3], [x - 11, y - 23], [x - 1, y - 12]]); fP(g, C.pink, [[x - 11.5, y - 7], [x - 10, y - 17], [x - 4, y - 11]]);
  // Ear tufts
  fP(g, C.light, [[x - 11, y - 19], [x - 12.5, y - 25], [x - 8, y - 19]]);
  // Cheek tufts for softer paper-cut silhouette
  fP(g, C.fur, [[x - 12, y - 1], [x - 18.5, y + 3.5], [x - 11, y + 7.5]]);
  fP(g, C.fur, [[x - 11, y + 5], [x - 16.5, y + 9.5], [x - 7, y + 11]]);
  fE(g, x, y, 15.2, 13.5, C.fur);
  fL(g, C.dark, 2.3, [[x - 4, y - 13], [x - 3, y - 7]]); fL(g, C.dark, 2.3, [[x + 1.5, y - 13.5], [x + 2, y - 7.5]]); fL(g, C.dark, 2.3, [[x - 14, y + 1], [x - 9, y + 1]]);
  fE(g, x + 8, y + 5, 8.8, 6.8, C.light);
  g.strokeStyle = C.ink; g.lineWidth = 1.8;
  if (mood === 'open') { fE(g, x + 0.5, y - 1.5, 2.7, 3.6, C.eye); fE(g, x + 10, y - 1.5, 2.4, 3.4, C.eye); fE(g, x + 1.4, y - 2.9, 1.0, 1.0, GETC.katzeGlanz); fE(g, x + 10.8, y - 2.9, 0.95, 0.95, GETC.katzeGlanz); }
  else if (mood === 'happy') { [x + 0.5, x + 10].forEach((ex) => { g.beginPath(); g.arc(ex, y + 0.5, 3, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }); fE(g, x - 4, y + 5, 3.2, 2.2, GETC.katzeWange); }
  else { [x + 0.5, x + 10].forEach((ex) => { g.beginPath(); g.arc(ex, y - 2.5, 3, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }); }
  fP(g, C.pink, [[x + 12, y + 1.5], [x + 16.5, y + 1.5], [x + 14.3, y + 4.5]]);
  g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 14.3, y + 4.5); g.lineTo(x + 14.3, y + 6.5); g.quadraticCurveTo(x + 12, y + 8.5, x + 10.5, y + 7); g.stroke();
  fL(g, GETC.katzeBart, 0.9, [[x + 15, y + 6], [x + 27, y + 3.5]]); fL(g, GETC.katzeBart, 0.9, [[x + 15, y + 7.5], [x + 27, y + 8.5]]);
};
const catTail = (g, x0, y0, cx, cy, x1, y1) => {
  fQ(g, CATC.fur, 8.2, x0, y0, cx, cy, x1, y1);
  const t = 0.72, px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
  fQ(g, CATC.dark, 7.6, px, py, (px + x1) / 2, (py + y1) / 2, x1, y1);
  fE(g, x1, y1, 3.8, 3.8, CATC.light);
};
const catLeg = (g, x, y0, dx, col) => { fL(g, col, 7.5, [[x, y0], [x + dx * 0.5, y0 + 12], [x + dx, 89]]); fE(g, x + dx + 2, 90.5, 5.2, 3, CATC.light); };
const catStripes = (g, xs, y, len, tilt) => xs.forEach((x, i) => (CATC.patch ? fE(g, x + 1, y + len * 0.55, 6.5, len * 0.55 + 2, CATC.patch[i % 2], (tilt || 0) * 0.08) : CATC.stripe === false ? null : fQ(g, CATC.dark, 3, x, y, x + 2 + (tilt || 0), y + len * 0.5, x - 1, y + len)));
const drawCat = (g, pose, f) => {
  if (typeof NATIV_TIER_AN !== 'undefined' && NATIV_TIER_AN) { NATIV_TIER.drawCat(g, CATC, GETC, pose, f); return PSC.tafel(g.canvas, g.getTransform().a); }
  if (TIER_AN) { drawCatP(g, CATC, GETC, pose, f); return PSC.tafel(g.canvas, g.getTransform().a); }
  const C = CATC;
  if (pose === 'walk') {
    const ph = f / 4 * Math.PI * 2, s = Math.sin(ph), by = 58 - Math.abs(Math.cos(ph)) * 1.5;
    catTail(g, 33, by - 4, 12, by - 8 + s * 2, 15, by - 34);
    catLeg(g, 41, by + 6, -s * 8, C.dark); catLeg(g, 78, by + 6, s * 8, C.dark);
    fE(g, 59, by, 30, 14, C.fur); fE(g, 61, by + 8, 21, 5, C.light); catStripes(g, [44, 54, 64], by - 13, 9);
    catLeg(g, 47, by + 6, s * 8, C.fur); catLeg(g, 84, by + 6, -s * 8, C.fur);
    catHead(g, 95, by - 16, 'open');
  } else if (pose === 'sit' || pose === 'blink') {
    fE(g, 50, 77, 19, 15, C.fur); catStripes(g, [40, 48], 66, 12);
    fE(g, 63, 62, 17, 25, C.fur, -0.12); catStripes(g, [52], 46, 14); fE(g, 71, 64, 9, 16, C.light, -0.12);
    fL(g, C.fur, 7.5, [[67, 70], [67, 89]]); fL(g, C.fur, 7.5, [[76, 70], [77, 89]]); fE(g, 69, 90.5, 5.2, 3, C.light); fE(g, 79, 90.5, 5.2, 3, C.light);
    catTail(g, 36, 86, 50, 94, 92, 89);
    catHead(g, 70, 33, pose === 'blink' ? 'closed' : 'open');
  } else if (pose === 'sleep') {
    catTail(g, 28, 76, 30, 93, 70, 88);
    fE(g, 60, 73, 36, 16 + f * 0.8, C.fur); catStripes(g, [40, 51, 62], 58, 10); fE(g, 66, 83, 24, 4, C.light);
    g.save(); g.translate(92, 72); g.scale(0.86, 0.86); catHead(g, 0, 0, 'closed'); g.restore();
    if (f) { g.fillStyle = GETC.katzeSchlaf; g.font = '800 13px sans-serif'; g.fillText('z', 106, 46); g.font = '800 9px sans-serif'; g.fillText('z', 116, 36); }
  } else if (pose === 'dig') {
    catTail(g, 34, 58, 20, 44, 26, 20);
    fE(g, 42, 79, 15, 12, C.fur); catStripes(g, [36, 44], 68, 10); fE(g, 48, 90.5, 6, 3, C.light);
    fE(g, 62, 66, 25, 13, C.fur, 0.35); catStripes(g, [56, 64], 54, 10, 3);
    catLeg(g, 74, 72, f ? -10 : 4, C.dark); fL(g, C.fur, 7.5, [[82, 74], [86 + (f ? 6 : -2), f ? 80 : 86]]); fE(g, 88 + (f ? 6 : -2), f ? 82 : 88, 5, 3, C.light);
    catHead(g, 92, 62, 'closed');
    if (f) [[18, 74], [24, 66], [14, 82], [28, 80], [20, 58]].forEach(([x, y], i) => fE(g, x, y, 2.2 - i * 0.2, 2 - i * 0.2, GETC.katzeKruemel));
  } else if (pose === 'stretch') {
    catTail(g, 30, 50, 18, 30 + f * 3, 24, 14);
    fL(g, C.dark, 7, [[34, 52], [38, 86]]); fL(g, C.fur, 7, [[42, 52], [44, 86]]);
    g.save(); g.translate(58, 66); g.rotate(0.45); fE(g, 0, 0, 26, 11, C.fur); fE(g, 0, 6, 18, 5, C.light); g.restore();
    fL(g, C.fur, 7, [[72, 78], [96, 87]]); fE(g, 98, 87.5, 4.5, 3, C.light);
    g.save(); g.translate(88, 67); g.rotate(0.18); g.scale(0.92, 0.92); catHead(g, 0, 0, 'closed'); g.restore();
  } else { // belly: auf dem Rücken, gestreichelt
    catTail(g, 28, 82, 8, 86 + f * 4, 8, 66 - f * 5);
    fL(g, C.dark, 7, [[40, 78], [32, 68], [27 + f * 2, 60]]); fE(g, 27 + f * 2, 58.5, 4.8, 3.6, C.light);
    fE(g, 58, 79, 31, 13, C.fur, -0.06); catStripes(g, [44, 54, 64], 66, 7); fE(g, 60, 83, 23, 6.5, C.light, -0.06);
    fL(g, C.fur, 7, [[48, 78], [46, 66], [42, 59 - f]]); fE(g, 42, 57.5 - f, 4.8, 3.6, C.light);
    fL(g, C.fur, 7, [[72, 76], [78, 66], [85, 64 - f * 2]]); fE(g, 86, 63 - f * 2, 4.6, 3.6, C.light);
    g.save(); g.translate(97, 79); g.rotate(0.35); catHead(g, 0, 0, 'happy'); g.restore();
    fL(g, C.fur, 7, [[80, 80], [88, 73], [93, 76]]); fE(g, 94, 76.5, 4.6, 3.6, C.light);
  }
};
const CATPOSES = [['walk', 4], ['sit', 1], ['sit_q', 2], ['blink', 1], ['sleep', 2], ['dig', 2], ['belly', 2], ['stretch', 2]];
const CATT = {}; CATPOSES.forEach(([p, n]) => { for (let f = 0; f < n; f++) CATT[p + f] = hiTex(128, 96, (g) => drawCat(g, p, f)); });
// die anderen Nachbarskatzen (41-schaeden.js): gleiche Zeichnung, eigenes Fell; erst gezeichnet, wenn sie kommen
const CATPAL = GETC.katzenfelle;
// alte Katzen-IDs (vor Etappe 1a) auf die neuen abbilden, falls ein älterer Stand oder ein Test sie noch nennt
const CATOLD = { mimi: 'willy', karlo: 'bo', paula: 'nala' };
const CATTS = { willy: CATT };
const catTex = (who0, pose) => {
  const who = CATOLD[who0] || who0;
  if (!CATTS[who]) { const keep = Object.assign({}, CATC), pal = CATPAL[who]; const T = {}; if (pal) { Object.assign(CATC, pal); CATPOSES.forEach(([p, n]) => { for (let f = 0; f < n; f++) T[p + f] = hiTex(128, 96, (g) => drawCat(g, p, f)); }); Object.keys(CATC).forEach((k) => delete CATC[k]); Object.assign(CATC, keep); } CATTS[who] = pal ? T : CATT; }
  if (!CATTS[who][pose]) {
    const p = pose.replace(/\d+$/, ''), f = +(pose.match(/\d+$/) || [0])[0];
    const keep = Object.assign({}, CATC), pal = CATPAL[who];
    if (pal) Object.assign(CATC, pal);
    CATTS[who][pose] = hiTex(128, 96, (g) => drawCat(g, p, f));
    if (pal) { Object.keys(CATC).forEach((k) => delete CATC[k]); Object.assign(CATC, keep); }
  }
  return CATTS[who][pose];
};
// eingerollter Igel: Stachelkugel, nur die Nasenspitze schaut heraus
const ballT = KPAR ? kTex(80, 60, (g) => kIgelBall(g, TIERC)) : hiTex(80, 60, (g) => {
  fE(g, 40, 56, 22, 3.5, TIERC.igelSchatten);
  for (let q = 0; q < 40; q++) { const a = Math.PI * 0.8 + q / 39 * Math.PI * 1.4, x = 40 + Math.cos(a) * 17, y = 36 + Math.sin(a) * 16; fL(g, TIERC.igelStachel, 2.6, [[x, y], [x + Math.cos(a) * 8, y + Math.sin(a) * 8]]); }
  fE(g, 40, 37, 19, 18, TIERC.igelFell); for (let q = 0; q < 18; q++) { const a = Math.PI * 0.9 + q / 17 * Math.PI * 1.2; fL(g, TIERC.igelStachel, 2, [[40 + Math.cos(a) * 8, 37 + Math.sin(a) * 8], [40 + Math.cos(a) * 15, 37 + Math.sin(a) * 14]]); }
  fE(g, 52, 48, 6, 4.5, TIERC.igelSchnauze, -0.4); fE(g, 56.5, 46.5, 1.8, 1.8, TIERC.igelAuge);
});

// ---------- Vögel (48 × 40, Boden unten, Blick nach rechts) ----------
// Aussehen je Art (wo und wann sie vorkommt, steht im Regionen-Paket). w: Breite in Metern.
// Merkmale: cap Kappe, bib Kehlfleck, dot Wangenfleck, mask Gesicht um den Schnabel, bar/bar2 Flügelbinden, spots Sprenkel,
// eye Augenstreif, neck Halsfleck, nape Nackenfleck, vent Unterschwanz, bk Schnabelform (dick, lang), tl Schwanzlänge, leg Beinfarbe,
// slim: große Arten mit schlankem Rumpf und kleinerem Kopf (sonst wirken sie wie aufgeblasene Singvögel)
const BIRDX = kat('BIRDX', {
  amsel: { n: 'Amsel', w: 0.24 },
  rotk: { n: 'Rotkehlchen', w: 0.15, round: 1 },
  meise: { n: 'Kohlmeise', w: 0.14 },
  spatz: { bk: 'dick', w: 0.15 },
  feldsp: { bk: 'dick', w: 0.14 },
  star: { bk: 'lang', tl: 0.75, w: 0.21 },
  blaumeise: { w: 0.12, round: 1 },
  elster: { bk: 'lang', tl: 1.9, w: 0.44, slim: 1 },
  taube: { w: 0.32, round: 1 },
  kraehe: { bk: 'lang', w: 0.44, slim: 1 },
  buchfink: { bk: 'dick', w: 0.15 },
  gruenfink: { bk: 'dick', w: 0.15 },
  rotschw: { w: 0.14 },
  stieglitz: { w: 0.13 },
  moench: { w: 0.14 },
  kleiber: { bk: 'lang', tl: 0.6, w: 0.14 },
  specht: { bk: 'lang', w: 0.22 },
  gimpel: { bk: 'dick', w: 0.16, round: 1 },
  bergfink: { bk: 'dick', w: 0.15 },
  zeisig: { w: 0.12 },
  gabbiano: { bk: 'lang', tl: 1.0, w: 0.5, slim: 1 },
  occhiocotto: { w: 0.13, tl: 1.25 },
  upupa: { bk: 'lang', w: 0.27, crest: 1 },
  gruccione: { bk: 'lang', tl: 1.35, w: 0.2 },
  nebelkraehe: { bk: 'lang', w: 0.44, slim: 1 },
  italspatz: { bk: 'dick', w: 0.15 },
  scricciolo: { w: 0.11, round: 1, tl: 0.7 },
  uguisu: { w: 0.13, tl: 1.15 },
  mejiro: { w: 0.12, round: 1 },
  hiyodori: { w: 0.26, tl: 1.25 },
  oruri: { w: 0.14 },
  kibitaki: { w: 0.13, round: 1 },
  mukudori: { bk: 'lang', w: 0.23 },
  kisekirei: { w: 0.15, tl: 1.35 },
  hashibuto: { bk: 'lang', w: 0.46, slim: 1 },
  haeher: { bk: 'dick', tl: 1.15, w: 0.34 },
  tuerkent: { w: 0.3, tl: 1.25, slim: 1 }
});
// Farben je Art aus dem Stil-Paket, dazu Name, Größe und Formmerkmale
const BIRD = Object.fromEntries(Object.keys(BIRDX).map((k) => [k, Object.assign({}, GETC.voegel[k], BIRDX[k])]));
const beakPts = (C, hx, hy, peck) => {
  if (peck) return C.bk === 'lang' ? [[hx + 4, hy + 1], [hx + 10, hy + 10], [hx + 2, hy + 4]] : [[hx + 4, hy + 1], [hx + 8, hy + 7], [hx + 2, hy + 4]];
  if (C.bk === 'dick') return [[hx + 4.5, hy - 2.8], [hx + 10, hy + 0.4], [hx + 4.5, hy + 3]];
  if (C.bk === 'lang') return [[hx + 5, hy - 1.4], [hx + 14, hy + 0.6], [hx + 5, hy + 1.8]];
  return [[hx + 5, hy - 1.5], [hx + 11, hy + 0.5], [hx + 5, hy + 1.8]];
};
// Kopf mit Kappe, Gesicht, Wange und Auge (für Stand und Flug)
const birdHead = (g, C, hx, hy, r) => {
  if (C.crest) { fP(g, C.crest, [[hx - 6, hy - 3], [hx - 10, hy - 12], [hx - 4, hy - 10], [hx - 1, hy - 13], [hx + 3, hy - 9], [hx + 2, hy - 3]]); }
  fE(g, hx, hy, 6.8 * r, 6.2 * r, C.head);
  if (C.cap) { g.save(); g.beginPath(); g.ellipse(hx, hy, 6.8 * r, 6.2 * r, 0, 0, 7); g.clip(); g.fillStyle = C.cap; g.fillRect(hx - 8, hy - 8, 16, 7.2); g.restore(); }
  if (C.nape) fE(g, hx - 5, hy - 1.5, 2.4, 2.2, C.nape);
  if (C.face) fE(g, hx + 2, hy + 2.5, 4.8, 4, C.face); if (C.cheek) fE(g, hx + 1, hy + 1.5, 3.6, 2.8, C.cheek);
  if (C.dot) fE(g, hx + 0.5, hy + 2, 1.7, 1.5, C.dot);
  if (C.mask) fE(g, hx + 4.2, hy + 0.6, 3.6, 3.6, C.mask);
  if (C.eye) fL(g, C.eye, 1.5, [[hx - 4.5, hy - 1.6], [hx + 5.5, hy - 1.4]]);
  if (C.neck) fE(g, hx - 2.5, hy + 5.5, 2.6, 1.7, C.neck);
};
const drawBird = (g, k, pose0, f) => {
  const am = pose0.match(/^([a-z]+)_(f|q|qb|b)$/), pose = am ? am[1] : pose0, ang = am ? am[2] : 's';
  if (TIER_AN && ang === 's') { drawBirdP(g, BIRD[k], GETC, pose, f); return PSC.tafel(g.canvas, g.getTransform().a); }
  const C = BIRD[k], rnd = C.round ? 1.15 : 1, tl = C.tl || 1;
  if (ang !== 's') {
    const cx = 24, ox = ang === 'q' || ang === 'qb' ? 3 : 0, leg = C.leg || GETC.vogelBein, front = ang === 'f' || ang === 'q', peck = pose === 'peck';
    if (pose === 'fly') {
      const wy = f ? 11 : -11;
      fP(g, C.wing || C.back, [[cx - 6, 20], [cx - 21, 20 + wy], [cx - 12, 24 + wy * 0.4]]);
      fP(g, C.wing || C.back, [[cx + 6, 20], [cx + 21, 20 + wy], [cx + 12, 24 + wy * 0.4]]);
      fE(g, cx, 21, 7.5 * rnd, 6.5 * rnd, C.body);
      if (front) {
        if (C.breast) fE(g, cx, 22, 5.5, 4.5, C.breast); else fE(g, cx, 23, 5.2, 3.8, C.belly);
        fE(g, cx + ox, 16, 4.8, 4.5, C.head || C.body);
        fP(g, C.beak, [[cx + ox - 2, 16], [cx + ox + 2, 16], [cx + ox, 20]]);
      } else {
        fP(g, C.tail, [[cx - 4, 24], [cx + 4, 24], [cx, 27 + 6 * Math.min(1.5, tl)]]);
        fE(g, cx + ox, 16, 4.8, 4.5, C.head || C.body);
      }
      return;
    }
    fL(g, leg, 1.5, [[cx - 3.5, 29], [cx - 3.5, 38]]); fL(g, leg, 1.5, [[cx + 3.5, 29], [cx + 3.5, 38]]);
    fL(g, leg, 1.3, [[cx - 6, 38], [cx - 1, 38]]); fL(g, leg, 1.3, [[cx + 1, 38], [cx + 6, 38]]);
    if (!front) fP(g, C.tail, [[cx - 4, 26], [cx + 4, 26], [cx, 35]]);
    fE(g, cx, peck ? 25 : 23, 8.8 * rnd, 7.8 * rnd, C.body);
    fE(g, cx - 8.2 * rnd, 23, 2.5, 5.2, C.wing || C.back, 0.15);
    fE(g, cx + 8.2 * rnd, 23, 2.5, 5.2, C.wing || C.back, -0.15);
    if (front) {
      fE(g, cx, 25.5, 5.8, 4.8, C.belly);
      if (C.breast) fE(g, cx, 22.5, 5.2, 4.2, C.breast);
      const hy = peck ? 21 + f * 2 : 14 - f;
      fE(g, cx + ox, hy, 6.2, 5.8, C.head || C.body);
      fP(g, C.beak, [[cx + ox - 2.1, hy + 0.5], [cx + ox + 2.1, hy + 0.5], [cx + ox, hy + (peck ? 6.5 : 4.2)]]);
      [[cx + ox - 2.6, hy - 1.2], [cx + ox + 2.6, hy - 1.2]].forEach(([ex, ey]) => fE(g, ex, ey, 1.15, 1.15, GETC.vogelAuge));
    } else {
      const hy = peck ? 21 + f * 2 : 14 - f;
      fE(g, cx + ox, hy, 6.2, 5.8, C.head || C.body);
      fP(g, C.tail, [[cx - 3.5, 25], [cx + 3.5, 25], [cx, 33 + Math.min(4, tl * 2)]]);
    }
    return;
  }
  const long = tl > 1.3; g.save(); if (long) { g.translate(7, 5.5); g.scale(0.85, 0.85); } // langer Schwanz: etwas kleiner und nach rechts, damit er ins Bild passt
  const tailP = (pts) => pts.map(([x, y], i) => (i === 1 || i === 2 ? [pts[0][0] + (x - pts[0][0]) * tl, pts[0][1] + (y - pts[0][1]) * tl] : [x, y]));
  if (pose === 'fly') {
    fP(g, C.tail, tailP([[15, 21], [2, 17], [3, 24], [15, 24]]));
    if (!f) fP(g, C.wing || C.back, [[17, 19], [10, 3], [20, 4], [29, 19]]);
    fE(g, 24, 22, 11 * rnd, 6.5 * rnd, C.body); fE(g, 26, 25, 8, 3.5, C.belly); if (C.breast) fE(g, 30, 22, 5, 4.5, C.breast);
    if (f) fP(g, C.wing || C.back, [[17, 23], [11, 37], [21, 35], [29, 23]]);
    if (C.bar) fL(g, C.bar, 1.8, f ? [[19, 27], [26, 26]] : [[18, 16], [26, 16]]);
    birdHead(g, C, 35, 19, 0.86);
    fP(g, C.beak, beakPts(C, 35, 19.5, false).map(([x, y]) => [x - 0.5, y])); fE(g, 37.5, 17.5, 1.3, 1.3, GETC.vogelAuge);
    g.restore(); return;
  }
  const peck = pose === 'peck', tilt = peck ? 0.55 : -0.22, leg = C.leg || GETC.vogelBein;
  fL(g, leg, 1.6, [[21, 29], [20, 38]]); fL(g, leg, 1.6, [[26, 29], [27, 38]]); fL(g, leg, 1.4, [[18, 38], [23, 38]]); fL(g, leg, 1.4, [[25, 38], [30, 38]]);
  fP(g, C.tail, tailP(peck ? [[15, 21], [3, 9], [7, 7], [18, 17]] : long ? [[15, 25], [3, 30], [7, 33], [18, 27]] : [[15, 25], [3, 33], [7, 36], [18, 27]]));
  if (C.vent) fE(g, peck ? 15 : 16, peck ? 22 : 28, 3.5, 2.6, C.vent);
  g.save(); g.translate(23, peck ? 25 : 23); g.rotate(tilt);
  fE(g, 0, 0, 12 * rnd, 8.2 * rnd, C.body); fE(g, 3, 3.5, 8.5, 5, C.belly); if (C.breast) fE(g, 6, 0, 6.5, 6.5, C.breast);
  if (C.spots) [[-5, -3], [-1, -5], [3, -2], [6, 2], [1, 3], [-4, 1], [8, -2], [-8, -1]].forEach(([x, y]) => fE(g, x, y, 0.9, 0.9, C.spots));
  fE(g, -3, -1.5, 8, 4.6, C.wing || C.back, -0.15); fL(g, GETC.fluegelStrich, 1, [[-9, 0], [2, -2]]);
  if (C.bar) fL(g, C.bar, 1.7, [[-7, -2.5], [1, -3.6]]); if (C.bar2) fL(g, C.bar2, 1.5, [[-8, 0.4], [-1, -0.6]]);
  g.restore();
  const hx = peck ? 34 : 32, hy = peck ? 31 + f * 1.5 : 14 - f;
  birdHead(g, C, hx, hy, 1);
  if (C.bib && !peck) fE(g, hx + 2.5, hy + 6.5, 2.8, 3.6, C.bib);
  if (C.stripe && !peck) fL(g, C.stripe, 2.2, [[29, 21], [30, 31]]);
  fP(g, C.beak, beakPts(C, hx, hy, peck));
  fE(g, hx + 2.6, hy - 1.6, 1.4, 1.4, GETC.vogelAuge); if (C.ring) { g.strokeStyle = C.ring; g.lineWidth = 0.9; g.beginPath(); g.arc(hx + 2.6, hy - 1.6, 2.1, 0, 7); g.stroke(); }
  g.restore();
};
const BIRDT = {}; Object.keys(BIRD).forEach((k) => { [['stand', 2], ['peck', 2], ['fly', 2]].forEach(([p, n]) => { for (let f = 0; f < n; f++) BIRDT[k + p + f] = hiTex(48, 40, (g) => drawBird(g, k, p, f)); }); });
const birdTex = (k, tex) => {
  const key = k + tex;
  if (!BIRDT[key]) {
    const p = tex.replace(/\d+$/, ''), f = +(tex.match(/\d+$/) || [0])[0];
    BIRDT[key] = hiTex(48, 40, (g) => drawBird(g, k, p, f));
  }
  return BIRDT[key];
};
// Schwalben und Segler im Flug (56 × 28): Rauchschwalbe mit roter Kehle und Schwanzspießen, Mehlschwalbe mit weißem Bürzel,
// Mauersegler ganz dunkel mit Sichelflügeln
const AIR = { rauchschw: Object.assign({ fork: 1 }, GETC.luft.rauchschw), mehlschw: Object.assign({}, GETC.luft.mehlschw), segler: Object.assign({ sickle: 1 }, GETC.luft.segler) };
const drawAir = (g, A, f) => {
  if (TIER_AN) { drawAirP(g, A, GETC, f); return PSC.tafel(g.canvas, g.getTransform().a); }
  fP(g, A.back, A.fork ? [[18, 13], [2, 8], [12, 14], [2, 20], [18, 16]] : [[18, 13], [7, 10], [11, 14.5], [7, 19], [18, 16]]);
  const wing = (up) => (A.sickle ? (up ? [[22, 12], [3, 3], [10, 2], [33, 11]] : [[22, 15], [3, 26], [10, 27], [33, 16]]) : (up ? [[22, 12], [10, 1], [16, 1], [33, 11]] : [[22, 15], [12, 27], [18, 27], [33, 16]]));
  if (!f) fP(g, A.wing, wing(true));
  fE(g, 28, 14, 12, 4.5, A.back); fE(g, 30, 16.5, 8, 2.4, A.belly); if (A.rump) fE(g, 19, 14, 3.5, 2.6, A.rump); if (A.throat) fE(g, 39, 15, 3, 2.6, A.throat); fE(g, 40, 13, 4.6, 4.2, A.back);
  fP(g, GETC.luftSchnabel, [[44, 12], [47.5, 13.5], [44, 14.5]]); fE(g, 41.5, 12, 0.9, 0.9, GETC.luftGlanz);
  if (f) fP(g, A.wing, wing(false));
};
// Alle anderen Arten, die ein Paket in die Luft schickt (Möwe, Bienenfresser): Farben aus dem Vogelbild, Größe g gegen eine Schwalbe; BIRDX sichel = Sichelflügel
const AIRF = Object.assign({}, AIR); REG.birds.filter((b) => b.wo === 'luft' && !AIR[b.k]).forEach((b) => { const F = GETC.voegel[b.k], X = BIRDX[b.k]; AIRF[b.k] = { back: F.back, wing: F.wing || F.back, belly: F.belly, throat: F.breast || F.head, sickle: X.sichel, g: Math.max(1, Math.min(2.4, X.w / 0.15)) }; });
const airT = {}; Object.keys(AIRF).forEach((k) => { [0, 1].forEach((f) => { airT[k + f] = hiTex(56, 28, (g) => drawAir(g, AIRF[k], f)); }); });
// ---------- Insekten, Schnecken, Würmer ----------
const humT = [0, 1].map((f) => hiTex(40, 36, (g) => {
  fE(g, 18, f ? 9 : 11, 7, 4.5, GETC.hummelFluegel1, f ? -0.7 : -0.3); fE(g, 25, f ? 9 : 11, 6, 4, GETC.hummelFluegel2, f ? 0.7 : 0.3);
  fL(g, GETC.hummelBein, 1.2, [[16, 27], [14, 32]]); fL(g, GETC.hummelBein, 1.2, [[21, 28], [21, 33]]); fL(g, GETC.hummelBein, 1.2, [[26, 27], [28, 32]]);
  for (let q = 0; q < 26; q++) { const a = q / 26 * Math.PI * 2; fE(g, 20 + Math.cos(a) * 11, 21 + Math.sin(a) * 8.5, 2.3, 2.3, GETC.hummelLeib); }
  fE(g, 20, 21, 11, 8.5, GETC.hummelLeib); fE(g, 25, 21, 3.2, 8, GETC.hummelStreifen); fE(g, 15, 21, 2.6, 7.5, GETC.hummelStreifen); fE(g, 10, 21, 3, 6, GETC.hummelWeiss);
  fE(g, 32, 21, 4.5, 4.5, GETC.hummelKopf); fL(g, GETC.hummelKopf, 1, [[34, 18], [37, 13]]);
}));
const BFLYN = { zitron: 'Zitronenfalter', pfau: 'Tagpfauenauge', kohl: 'Kohlweißling' };
const BFLY = Object.fromEntries(Object.keys(BFLYN).map((k) => [k, GETC.falter[k].concat([BFLYN[k]])]));
const bflyT = {}; Object.keys(BFLY).forEach((k) => { [0, 1].forEach((f) => { bflyT[k + f] = hiTex(44, 36, (g) => {
  const [c1, c2, sp] = BFLY[k]; g.save(); g.translate(22, 18); g.scale(f ? 0.3 : 1, 1);
  [-1, 1].forEach((s) => { fE(g, s * 10, -5, 10, 8, c1, s * 0.35); fE(g, s * 8, 7, 7, 6, c2, -s * 0.4);
    if (k === 'pfau') { fE(g, s * 13, -7, 3.6, 3.6, GETC.pfauRand); fE(g, s * 13, -7, 2.4, 2.4, sp); fE(g, s * 13, -7, 1, 1, GETC.pfauPupille); fE(g, s * 9, 8, 2.4, 2.4, GETC.pfauFleck); }
    if (k === 'kohl') { fE(g, s * 16, -10, 3.4, 2.6, sp, s * 0.4); fE(g, s * 10, -3, 1.6, 1.6, sp); }
    if (k === 'zitron') fE(g, s * 9, -4, 1.3, 1.3, GETC.zitronFleck); });
  g.restore(); fE(g, 22, 19, 1.8, 8, GETC.falterLeib); fL(g, GETC.falterLeib, 0.9, [[21, 11], [18, 4]]); fL(g, GETC.falterLeib, 0.9, [[23, 11], [26, 4]]);
}); }); });
const slugT = [0, 1].map((f) => hiTex(56, 22, (g) => {
  const L = f ? 4 : 0; g.fillStyle = GETC.schneckeLeib; g.beginPath(); g.moveTo(3 - L, 19); g.quadraticCurveTo(12, 9, 28, 8); g.quadraticCurveTo(44, 7, 48 + L * 0.3, 14); g.lineTo(51 + L * 0.3, 19); g.closePath(); g.fill();
  fE(g, 32, 11, 11, 5, GETC.schneckeHaus); for (let q = 0; q < 6; q++) fE(g, 25 + q * 3, 10 + (q % 2), 0.9, 0.9, GETC.schneckeWindung);
  fE(g, 20, 11, 6, 1.4, GETC.schneckeGlanz, -0.15); fL(g, GETC.schneckeFuehler, 1.6, [[45, 11], [50, 3 - f]]); fL(g, GETC.schneckeFuehler, 1.4, [[43, 11], [45, 5]]); fE(g, 50, 3 - f, 1.4, 1.4, GETC.schneckeAuge);
}));
const wormT = [0, 1].map((f) => hiTex(44, 16, (g) => {
  fE(g, 8, 12, 7, 2.6, GETC.wurmLoch); g.strokeStyle = GETC.wurmLeib; g.lineWidth = 3.6; g.beginPath();
  for (let x = 8; x <= 38; x += 2) { const y = 11 - Math.sin((x - 8) / 30 * Math.PI) * (f ? 6 : 3) + Math.sin(x * 0.35 + f * 2) * 1.6; x === 8 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  fE(g, 18, f ? 7.5 : 9, 2.4, 2.1, GETC.wurmGurt);
}));
const poopT = KPAR ? kTex(36, 30, (g) => kKot(g, GETC)) : hiTex(36, 30, (g) => {
  fE(g, 18, 26, 16, 3.6, GETC.haufenSchatten); [[8, 25], [27, 24], [12, 27.5], [25, 27.5]].forEach(([x, y]) => fE(g, x, y, 2, 1.4, GETC.haufenBrocken));
  fE(g, 18, 23, 9, 4, GETC.haufen1); fE(g, 18, 19.5, 6.6, 3.4, GETC.haufen2); fE(g, 18.5, 16.4, 4.2, 2.6, GETC.haufen3); fE(g, 19, 14, 2, 1.6, GETC.haufen3); fE(g, 15.5, 18.5, 1.8, 0.9, GETC.haufenGlanz);
  [12, 18, 24].forEach((x, i) => { g.strokeStyle = GETC.haufenHalm; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, 11 - i % 2); g.bezierCurveTo(x - 2.5, 8, x + 2.5, 6, x, 2 + i % 2); g.stroke(); });
});

// ---------- Nistkasten und Zweige (echte Körper, vom Modell gesteuert) ----------
const nestBox = new THREE.Group(); propsG.add(nestBox); nestBox.visible = false;
{ const wood = lam(GETC.nistHolz), dark = lam(GETC.nistDunkel);
  const bx = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.13), wood); bx.position.y = 0.11; nestBox.add(bx);
  const rf = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.18), dark); rf.position.set(0, 0.235, 0.015); rf.rotation.x = 0.25; nestBox.add(rf);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.027, 16), new THREE.MeshBasicMaterial({ color: GETC.nistLoch })); hole.position.set(0, 0.15, 0.0655); nestBox.add(hole);
  const perch = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 6), dark); perch.rotation.x = Math.PI / 2; perch.position.set(0, 0.1, 0.085); nestBox.add(perch); }
// Nistkasten hängt am Baum mit Wicklern, sonst am ersten Baum, ohne Baum an der Schuppenwand. Trägt ihn dort nichts (Werkzeugkiste, offene Veranda), steht er auf einem Pfahl
const nestPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.65, 8), lam(GETC.futterPfahl)); nestPole.position.y = -0.825; nestBox.add(nestPole);
// Platz für einen Pfahl: frei, am Rand, wo niemand läuft, mit Abstand zum Schuppen und zum anderen Pfahl. n: 0 Nistkasten, 1 Futterhaus
const PFAHL = { key: '', p: [] };
const pfahlOrt = (n) => {
  buildGrid(); const key = GRID.key + JSON.stringify(GARD.shed);
  if (PFAHL.key !== key) { PFAHL.key = key; PFAHL.p = []; for (let i = 0; i < 2; i++) { const a = PFAHL.p[0], q = nearestFree(GARD.shed.x, GARD.shed.z, (x, z) => 2 * Math.min(LAWN.w / 2 - Math.abs(x - LAWN.x), LAWN.d / 2 - Math.abs(z - LAWN.z)) + (nearShed(x, z, 0.5) || (a && Math.hypot(x - a[0], z - a[1]) < 1.2) ? 50 : 0)); PFAHL.p.push(q >= 0 ? gPos(q) : shedW(-SHED.w / 2 - 0.3 - i, SHED.d / 2 + 0.6)); } }
  return PFAHL.p[n];
};
const nestTree = () => GARD.trees.find((q) => OBST[q.art].wick) || GARD.trees[0];
const meiseDa = () => titsOn() || (!GARD.nest && !!hoehleBaum()); // im Kasten oder in der Höhle eines alten Obstbaums (nur zu sehen)
const NEST = { x: 0, y: 0, z: 0, nx: 0, nz: 1 }; // Einflugloch und Blickrichtung
const placeNest = () => {
  nestBox.visible = !!GARD.nest;
  const t = nestTree(); nestPole.visible = !t && (!GIBT.huette || amHaus());
  if (t) { const a = Math.atan2(1, -1), r = trunkR0(t) + 0.05, y = Math.max(0.6, ulOf(t.art, t.ul).stem * 0.8); nestBox.position.set(t.x + Math.sin(a) * r, y, t.z + Math.cos(a) * r); nestBox.rotation.set(0, a, 0); }
  else if (nestPole.visible) { const [x, z] = pfahlOrt(0); nestBox.position.set(x, 1.65, z); nestBox.rotation.set(0, Math.atan2(LAWN.x - x, LAWN.z - z), 0); }
  else { const [nx, nz] = shedW(0.26 * SHED.w, SHED.d / 2 + 0.12); nestBox.position.set(nx, 1.65, nz); nestBox.rotation.set(0, shedAngle(), 0); }
  const r = nestBox.rotation.y; NEST.nx = Math.sin(r); NEST.nz = Math.cos(r); NEST.x = nestBox.position.x + NEST.nx * 0.09; NEST.y = nestBox.position.y + 0.12; NEST.z = nestBox.position.z + NEST.nz * 0.09;
  if (!GARD.nest) { const h = hoehleBaum(); if (h) { const p = hoehleLoch(h); Object.assign(NEST, { x: p.x + p.nx * 0.05, y: p.y, z: p.z + p.nz * 0.05, nx: p.nx, nz: p.nz }); } } // ohne Kasten brüten sie im alten Baum
};
// ---------- Futterhaus ----------
// Hängt an einem Ast (am zweiten Baum, sonst gegenüber dem Nistkasten), ohne Baum steht es auf einem Pfahl in der Nähe des Schuppens.
// Gefüttert wird von November bis März; eine Füllung reicht etwa eine Woche. Voll lockt es Körnerfresser an, auch
// Wintergäste. Reine Darstellung: das Futterhaus ändert nichts an der Rechnung des Gartens.
// fortlaufender Tag über Jahre; ohne Angabe der Augenblick (mit Tagesbruchteil, für die Wiese)
const FEEDT = 7, absDay = (d) => st.year * 366 + (d == null ? st.day : Math.floor(d));
const feedSeason = (d) => d >= seas('futterVon') || d <= seas('futterBis');
const feedFull = (d) => !!GARD.feeder && feedSeason(d) && st.feed != null && absDay(d) - st.feed >= 0 && absDay(d) - st.feed < FEEDT;
const feeder = new THREE.Group(); propsG.add(feeder); feeder.visible = false;
const feedSeed = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.022, 0.17), lam(GETC.futterKorn));
const feedPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.5, 8), lam(GETC.futterPfahl));
const feedRope = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.42, 4), lam(GETC.futterSeil));
{ const wood = lam(GETC.futterHolz), dark = lam(GETC.futterDunkel);
  feeder.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.24), wood));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const q = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.13, 0.015), dark); q.position.set(a * 0.1, 0.075, b * 0.1); feeder.add(q); });
  [-1, 1].forEach((sg) => { const r = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.018, 0.18), dark); r.position.set(0, 0.175, sg * 0.068); r.rotation.x = sg * 0.6; feeder.add(r); });
  feedSeed.position.y = 0.022; feeder.add(feedSeed); feedPole.position.y = -0.75; feeder.add(feedPole); feedRope.position.y = 0.4; feeder.add(feedRope); }
const FEED = { x: 0, y: 0, z: 0 }; // Mitte der Futterfläche
const feedTree = () => { const nt = nestTree(); return GARD.trees.find((q) => q !== nt) || nt; };
const placeFeeder = (d) => {
  feeder.visible = !!GARD.feeder; feedSeed.visible = feedFull(d);
  const t = feedTree();
  if (t) { const a = t === nestTree() ? Math.atan2(-1, 1) : Math.atan2(1, 1), y = Math.max(1.0, ulOf(t.art, t.ul).stem * 0.95); feeder.position.set(t.x + Math.sin(a) * 0.42, y, t.z + Math.cos(a) * 0.42); feedPole.visible = false; feedRope.visible = true; }
  else { const [fx, fz] = pfahlOrt(1); feeder.position.set(fx, 1.5, fz); feedPole.visible = true; feedRope.visible = false; }
  FEED.x = feeder.position.x; FEED.y = feeder.position.y + 0.035; FEED.z = feeder.position.z;
};
const twigG = new THREE.Group(); propsG.add(twigG); let twigKey = '';
const twigM = lam(GETC.reisig), twigGeo = new THREE.CylinderGeometry(0.005, 0.007, 1, 5); twigGeo.translate(0, 0.5, 0);
const placeTwigs = () => {
  const key = BEDS.map((b) => (b.twigs ? b.id + b.x + ',' + b.z + ',' + b.nx + ',' + b.nz : '')).join('|'); if (key === twigKey) return; twigKey = key;
  while (twigG.children.length) twigG.remove(twigG.children[0]);
  let s = 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  BEDS.forEach((b) => { if (!b.twigs) return; b.cells.forEach((c) => { for (let q = 0; q < 2; q++) { const m = new THREE.Mesh(twigGeo, twigM), hgt = 0.16 + r() * 0.1; m.scale.set(1, hgt, 1); m.position.set(c.x + (r() - 0.5) * 0.22, b.h, c.z + (r() - 0.5) * 0.22); m.rotation.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5); twigG.add(m); } }); });
};
const poopM = []; for (let q = 0; q < 6; q++) { const m = mkFlat(0.1, 0.083); m.material.map = poopT; poopM.push(m); }

// ---------- Hilfen: Boden, freie Plätze, Blickrichtung ----------
const bedAt = (x, z) => BEDS.find((b) => Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2);
const groundY = (x, z) => { const b = bedAt(x, z); return b ? b.h : (typeof terraceY === 'function' ? terraceY(x, z) : 0); };
const camRight = new THREE.Vector3();
const faceTo = (m, dx, dz) => { const s = dx * camRight.x + dz * camRight.z; if (Math.abs(s) > 0.002) m.userData.face = s > 0 ? 1 : -1; };
const showFlat = (m, x, y, z, tex) => {
  if (tex && m.material.map !== tex) { m.material.map = tex; m.material.needsUpdate = true; }
  const cd = camDir(st.az, st.el), k = 1 / Math.max(0.5, Math.cos(st.el * Math.PI / 180));
  m.position.set(x, y, z); m.rotation.set(0, Math.atan2(cd.x, cd.z), 0); m.scale.set((m.userData.face || 1) * m.userData.w, m.userData.h * k, 1); m.visible = true;
};
let fSeed = 7; const frnd = () => { fSeed = (fSeed * 16807) % 2147483647; return fSeed / 2147483647; };
const freeSpot = (avoid, minD, near, geht) => {
  buildGrid(); let best = null;
  for (let q = 0; q < 40; q++) {
    const i = Math.floor(frnd() * GRID.free.length); if (!GRID.free[i]) continue; const [x, z] = gPos(i); if (geht && !geht(x, z)) continue;
    if (near && Math.hypot(x - near[0], z - near[1]) > near[2]) continue;
    if ((avoid || []).every(([ax, az]) => Math.hypot(x - ax, z - az) > (minD || 0))) { best = [x, z]; break; }
  }
  return best;
};
const threats = () => { const o = []; if (chr.visible) o.push([FIG.x, FIG.z, 'fig']); if (CAT.m.visible) o.push([CAT.x, CAT.z, 'cat']); PCAT.forEach((P) => { if (P.m.visible) o.push([P.x, P.z, 'cat']); }); return o; };
const catNear = (x, z, r) => threats().some(([tx, tz, w]) => w === 'cat' && Math.hypot(x - tx, z - tz) < r);
const inSnow = () => wxNow.cover > 0.4;

// ---------- Katze ----------
const KATZG = [0.62, 0.465]; // Bild der Katze in Metern: sitzend gut 40 cm hoch, laufend 55 cm mit Schwanz (Spieletest 7, Punkt 118)
const CAT = { m: mkFlat(...KATZG), x: 0, y: 0, z: 0, st: 'off', path: [], walk: 0, day: -1, dug: -1, t0: 0, until: 0, rest: null, dig: null, hop: null, heartT: 0 };
const sightRay = new THREE.Raycaster(); // Ebene 1: Träger der Baumkarten (C3-5b)
const seenFromCam = (x, z) => { if (kAn()) sightRay.layers.enable(1); else sightRay.layers.disable(1); sightRay.set(new THREE.Vector3(x, 0.15, z), camDir(st.az, st.el)); return !sightRay.intersectObjects([heap, shedG, barrel].concat(Object.values(TREES3).map((T) => T.g.children[0]).filter(Boolean), BEDS.map((b) => b.box)), true).length; };
const catEntry = () => { buildGrid(); const q = nearestFree(LAWN.x - LAWN.w / 2 + 0.1, LAWN.z - LAWN.d / 2 + 0.3 + frnd() * LAWN.d * 0.5); return q >= 0 ? gPos(q) : [LAWN.x - LAWN.w / 2 + 0.3, LAWN.z]; };
const catGo = (x, z) => { buildGrid(); let a = gIdx(CAT.x, CAT.z); if (a < 0 || !GRID.free[a]) a = nearestFree(CAT.x, CAT.z); const b = nearestFree(x, z), p = astar(a, b); CAT.path = p ? p.slice(1) : []; return !!p; };
const catToday = (d) => SIM && SIM.cat ? SIM.cat.find((e) => e.d === d && !e.own) : null;
const catHere = (d) => !!SIM && !st.roots && catDays().v[dI(d)] && !inSnow() && CAT.away !== st.year * 400 + Math.floor(d); // verscheucht: für heute weg
const catPlanDay = (d, t, fast) => {
  CAT.day = d; CAT.who = catWho(d).id; const dig = catToday(d), c = dig && cells[dig.k];
  CAT.dig = c && CAT.dug !== d ? c : null;
  // Ruheplatz in der Sonne, den man von der Kamera aus sieht (nicht hinter Schuppen, Kompost oder Beet)
  buildGrid(); const pk = catDays().pick[dI(d)], cand = [];
  for (let q = 0; q < 24; q++) { const i = Math.floor(((pk * 7919 + q * 0.6180339) % 1) * GRID.free.length); if (GRID.free[i]) { const [x, z] = gPos(i); if (seenFromCam(x, z)) cand.push([x, z]); } }
  CAT.rest = cand.length ? cand[0] : gPos(nearestFree(LAWN.x, LAWN.z + LAWN.d * 0.3));
  const S = !fast && catHoch(d) && catStiege(); CAT.hoch = !!S; if (S) { const q = nearestFree(S[0][0], S[0][2] + 0.1); if (q >= 0) CAT.rest = gPos(q); }
  if (fast) { if (CAT.dig) CAT.dug = d; CAT.dig = null; [CAT.x, CAT.z] = CAT.rest; CAT.y = 0; CAT.path = []; CAT.st = 'sleep'; CAT.t0 = t; return; }
  if (CAT.dig) { catGo(c.x, c.z); CAT.st = 'toDig'; } else { catGo(CAT.rest[0], CAT.rest[1]); CAT.st = 'toRest'; }
};
const catStep = (dt, speed) => {
  if (!CAT.path.length) return false; const [tx, tz] = CAT.path[0], dx = tx - CAT.x, dz = tz - CAT.z, dist = Math.hypot(dx, dz), step = speed * dt;
  faceTo(CAT.m, dx, dz); if (typeof tierWinkel === 'function') CAT.ang = tierWinkel(dx, dz).angle; CAT.walk += Math.min(step, dist);
  if (dist <= step) { CAT.x = tx; CAT.z = tz; CAT.path.shift(); } else { CAT.x += dx / dist * step; CAT.z += dz / dist * step; }
  return true;
};
// Auf der Feuerleiter: hinauf bis vor das Fenster, dort sitzen und schlafen; am nächsten Tag, bei Schnee oder wenn sie gerufen wird, wieder herunter
const animCatHoch = (t, dt, d) => {
  const S = catStiege(); if (!S) return false; let pose = 'sit0';
  if (CAT.st === 'oben') { if (CAT.day !== d || !catHere(d) || CAT.runter) { CAT.st = 'leiter'; CAT.ab = true; CAT.runter = false; CAT.stufe = S.length - 2; } else pose = t - CAT.t0 > 9000 ? 'sleep' + (REDUCE ? 0 : Math.floor(t / 1300) % 2) : (t % 4200) < 160 ? 'blink0' : 'sit0'; }
  if (CAT.st === 'leiter') {
    const [x, y, z] = S[CAT.stufe], dx = x - CAT.x, dy = y - CAT.y, dz = z - CAT.z, L = Math.hypot(dx, dy, dz), s = 0.55 * dt; CAT.walk += s; pose = 'walk' + (Math.floor(CAT.walk / 0.06) % 4); if (Math.hypot(dx, dz) > 0.02) faceTo(CAT.m, dx, dz);
    if (L > s) { CAT.x += dx / L * s; CAT.y += dy / L * s; CAT.z += dz / L * s; } else { CAT.x = x; CAT.y = y; CAT.z = z; CAT.stufe += CAT.ab ? -1 : 1; if (CAT.stufe >= S.length) { CAT.st = 'oben'; CAT.t0 = t; } else if (CAT.stufe < 0) { CAT.hoch = false; CAT.y = 0; CAT.st = 'sit'; CAT.t0 = t; return true; } }
  }
  showFlat(CAT.m, CAT.x, CAT.y + 0.004, CAT.z, catTex(CAT.who || 'willy', pose)); return true;
};
const animCat = (t, dt) => {
  const d = Math.floor(st.day), fast = st.speed >= 0.9 || !!czSkip;
  if (CAT.st === 'leiter' || CAT.st === 'oben') { if (!fast && !st.roots && animCatHoch(t, dt, d)) return; CAT.st = CAT.st === 'oben' || CAT.st === 'leiter' ? 'off' : CAT.st; CAT.y = 0; }
  if (!catHere(d)) {
    if (CAT.st === 'off') { CAT.m.visible = false; return; }
    if (fast || CAT.st === 'gone') { CAT.st = 'off'; CAT.m.visible = false; return; }
    if (CAT.st !== 'out') { CAT.flee = false; CAT.hop = null; CAT.y = 0; const [ex, ez] = catEntry(); catGo(ex, ez); CAT.st = 'out'; }
  } else if (CAT.st === 'off' || CAT.st === 'out' || CAT.day !== d) {
    if (CAT.st === 'off') { [CAT.x, CAT.z] = catEntry(); CAT.y = 0; }
    catPlanDay(d, t, fast && CAT.st === 'off');
  }
  // der scheue Kater geht, wenn die Figur näher als gut einen Meter kommt
  if (CAT.who === 'bo' && chr.visible && ['sit', 'sleep', 'toRest'].includes(CAT.st) && Math.hypot(FIG.x - CAT.x, FIG.z - CAT.z) < 1.2) catAway(true);
  let pose = 'sit0', moving = false;
  if (CAT.hop) { // auf das Beet springen oder herunter
    const u = Math.min(1, (t - CAT.hop.t0) / 450); CAT.x = CAT.hop.x0 + (CAT.hop.x1 - CAT.hop.x0) * u; CAT.z = CAT.hop.z0 + (CAT.hop.z1 - CAT.hop.z0) * u; CAT.y = CAT.hop.y0 + (CAT.hop.y1 - CAT.hop.y0) * u + Math.sin(u * Math.PI) * 0.18;
    faceTo(CAT.m, CAT.hop.x1 - CAT.hop.x0, CAT.hop.z1 - CAT.hop.z0); pose = 'walk1';
    if (u >= 1) { const nx = CAT.hop.next; CAT.hop = null; nx(); }
  } else if (CAT.st === 'toDig' || CAT.st === 'toRest' || CAT.st === 'out') {
    moving = catStep(dt, CAT.st === 'out' && CAT.flee ? 1.1 : 0.42); pose = 'walk' + (CAT.ang && CAT.ang !== 's' ? '_' + CAT.ang : '') + (Math.floor(CAT.walk / 0.06) % 4);
    if (!moving) {
      if (CAT.st === 'out') { CAT.st = 'gone'; CAT.m.visible = false; return; }
      if (CAT.st === 'toDig' && CAT.dig) { const c = CAT.dig, b = c.b; CAT.hop = { t0: t, x0: CAT.x, z0: CAT.z, y0: terraceY(CAT.x, CAT.z), x1: c.x, z1: c.z, y1: b.h, next: () => { CAT.st = 'dig'; CAT.t0 = t; } }; }
      else { CAT.st = CAT.hoch ? 'leiter' : 'sit'; CAT.t0 = t; CAT.stufe = 0; CAT.ab = false; }
    }
  } else if (CAT.st === 'dig') {
    pose = 'dig' + (Math.floor((t - CAT.t0) / 230) % 2);
    if (t - CAT.t0 > 3200) { CAT.dug = d; const c = CAT.dig; CAT.dig = null; buildGrid(); const q = nearestFree(c.x, c.z), [ox, oz] = q >= 0 ? gPos(q) : [c.x, c.z + 0.6];
      CAT.hop = { t0: t, x0: CAT.x, z0: CAT.z, y0: CAT.y, x1: ox, z1: oz, y1: terraceY(ox, oz), next: () => { catGo(CAT.rest[0], CAT.rest[1]); CAT.st = 'toRest'; } }; }
  } else if (CAT.st === 'wait') { // wartet auf die Figur, die sie streicheln will
    pose = 'sit0'; faceTo(CAT.m, FIG.x - CAT.x, FIG.z - CAT.z);
    if ((!FIG.path.length && Math.hypot(FIG.x - CAT.x, FIG.z - CAT.z) < 0.7) || t - CAT.t0 > 6000) { CAT.st = 'pet'; CAT.t0 = t; purr(3); }
  } else if (CAT.st === 'pet') {
    pose = 'belly' + (Math.floor((t - CAT.t0) / 380) % 2);
    if (t > CAT.heartT) { CAT.heartT = t + 650; popAt(CAT.x, CAT.y + 0.5, CAT.z, heartSm); }
    if (t - CAT.t0 > 3600) { CAT.st = 'sleep'; CAT.t0 = t; }
  } else if (CAT.st === 'sit') { const nah = chr.visible && Math.hypot(FIG.x - CAT.x, FIG.z - CAT.z) < 2.2, str = t - CAT.t0 > 5400; pose = str ? 'stretch' + (REDUCE ? 0 : Math.floor(t / 750) % 2) : (t % 4200) < 160 ? (nah ? 'sit_q1' : 'blink0') : (nah ? 'sit_q0' : 'sit0'); if (t - CAT.t0 > 7000) { CAT.st = 'sleep'; CAT.t0 = t; } }
  else if (CAT.st === 'sleep') pose = 'sleep' + (REDUCE ? 0 : Math.floor(t / 1300) % 2);
  if (!CAT.hop && CAT.st !== 'dig') CAT.y = 0;
  showFlat(CAT.m, CAT.x, (CAT.hop || CAT.st === 'dig' ? CAT.y : terraceY(CAT.x, CAT.z)) + 0.004, CAT.z, catTex(CAT.who || 'willy', pose));
};
// für heute weg: läuft (schnell, wenn verscheucht) zum Gartenrand
const catAway = (flee) => { CAT.away = st.year * 400 + Math.floor(st.day); CAT.flee = !!flee; if (CAT.hop || CAT.st === 'off' || CAT.st === 'gone') return; if (CAT.st === 'oben' || CAT.st === 'leiter') { CAT.runter = true; return; } CAT.dig = null; const [ex, ez] = catEntry(); catGo(ex, ez); CAT.st = 'out'; };
// rufen: kommt zur Figur und setzt sich daneben
const catCome = () => { if (CAT.st === 'oben' || CAT.st === 'leiter') { CAT.runter = true; return; } CAT.hoch = false; const tx = FIG.x + 0.35, tz = FIG.z + 0.1; CAT.rest = [tx, tz]; CAT.dig = null; if (catGo(tx, tz)) CAT.st = 'toRest'; };
// streicheln: in Cozy läuft die Figur hin und kniet sich dazu
const petCat = () => {
  if (CAT.st === 'dig' || CAT.hop) return 'Die Katze ist gerade beschäftigt. Gleich!';
  if (CAT.st === 'leiter') return 'Die Katze klettert gerade. Gleich!';
  if (CAT.st === 'oben') { CAT.runter = true; return 'Die Katze kommt herunter.'; }
  CAT.path = []; goal('katze');
  if (isCozy() && chr.visible) {
    const dx = FIG.x - CAT.x, dz = FIG.z - CAT.z, L = Math.hypot(dx, dz) || 1;
    walkTo(CAT.x + dx / L * 0.48, CAT.z + dz / L * 0.48); FIG.look = { x: CAT.x, z: CAT.z }; FIG.slow = false; FIG.queue = { pose: 'kneel', line: sayV('pet'), fx: heartSm };
    CAT.st = 'wait'; CAT.t0 = performance.now(); return '';
  }
  CAT.st = 'pet'; CAT.t0 = performance.now(); purr(3); return 'Prrr. Die Nachbarskatze lässt sich gern kraulen.';
};
// Schnurren: gefiltertes Rauschen, 26-mal in der Sekunde gepulst (nur mit eingeschaltetem Ton)
const purr = (sec) => {
  if (!st.sound || !AC) return; const n = Math.floor(AC.sampleRate * sec), buf = AC.createBuffer(1, n, AC.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < n; i++) { const t = i / AC.sampleRate, env = Math.min(1, t * 3, (sec - t) * 3), br = 0.55 + 0.45 * Math.sin(2 * Math.PI * t / 1.4); ch[i] = (Math.random() * 2 - 1) * Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * 26 * t), 3) * env * br; }
  const src = AC.createBufferSource(), f = AC.createBiquadFilter(), gn = AC.createGain(); src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 380; gn.gain.value = 0.5; src.connect(f); f.connect(gn); gn.connect(AMB); src.start();
};
const heartSm = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 21l-8.2-8a5 5 0 0 1 8.2-6 5 5 0 0 1 8.2 6z" fill="' + GETC.herz + '"/></svg>';
const popAt = (x, y, z, html) => { const [sx, sy] = proj(x, y, z); if (sx < 0 || sx > vp.w || sy < 0 || sy > vp.h) return; const el = document.createElement('div'); el.className = 'fx'; el.innerHTML = html; el.style.left = sx + 'px'; el.style.top = sy + 'px'; $('#stage').appendChild(el); setTimeout(() => el.remove(), 1500); };

// ---------- Vögel ----------
// Amseln und Rotkehlchen hüpfen über den Rasen und fliehen vor Katze und Figur; das Rotkehlchen ist zutraulich
// und kommt, sobald die Figur kniet und in der Erde arbeitet. Meisen fliegen zwischen Nistkasten und Beeten hin und her.
// Dazu kommen Gäste des Tages aus dem Regionen-Paket: je nach Monat und Zufall, mit vollem Futterhaus mehr Körnerfresser.
// Sitzvögel bleiben meist auf Zweigen und am Futterhaus, Spechte und Kleiber klettern am Stamm.
const mkBird = (k, guest) => ({ k, guest, m: mkFlat(BIRD[k].w, BIRD[k].w * 40 / 48), x: 0, y: 0, z: 0, st: 'off', t0: 0, next: 0, fl: null, pose: 'stand', on: false });
// Rollen: KW = sucht im Rasen nach Würmern (Süddeutschland: Amsel), KL = frisst Läuse und nimmt den Nistkasten (Kohlmeise)
const KW = roleKey('wurm'), KL = roleKey('laus'), REGULAR = [KW, 'rotk', KL];
const BIRDS = [mkBird(KW), mkBird(KW), mkBird('rotk'), mkBird(KL), mkBird(KL)].concat([0, 1, 2, 3, 4].map((i) => mkBird('spatz', i)));
// fester Zufall je Jahr und Tag: wer kommt, bleibt beim Neuladen gleich
let guestKey = '', guestList = [];
const guestsOf = (d) => {
  const full = feedFull(d), bath = bathSeason(d) && bathFull(d), hk = (GARD.hedges || []).map((H) => H.s + H.k + (hedgeH(H, st.year, d) >= 1 ? 1 : 0) + (hedgeBerry(H, d) ? 'b' : '')).join(''), key = st.year + ':' + d + ':' + full + bath + hk + waldListe().length; if (key === guestKey) return guestList;
  let sd = (st.year * 977 + d * 131) % 2147483646 + 1; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const m = monthOf(d), out = [];
  REG.birds.forEach((b) => { if (b.wo === 'luft' || REGULAR.includes(b.k) || !BIRD[b.k]) return; let p = b.p[m]; if (full && b.fh) p = Math.min(1, p * 2.2 + 0.08); if (hk) p = Math.min(1, p * hedgeBirds(b.k, d)); if (bath) p = Math.min(1, p * 1.3 + 0.03); p = Math.min(1, p * waldVogel(b.k, d)); const u = r(); if (u < p * 0.6) out.push([b.k, r() * p]); });
  guestKey = key; guestList = out.sort((a, b) => b[1] - a[1]).slice(0, (full ? 5 : 3) + (bath ? 1 : 0) + (/b/.test(hk) ? 1 : 0)).map(([k]) => k);
  return guestList;
};
const wantsFeed = (k) => { const b = birdOf(k); return !!(b && b.fh); };
const birdWo = (k) => (birdOf(k) || {}).wo || 'boden';
// Sitzplatz: am vollen Futterhaus, am Stamm (Specht, Kleiber) oder auf Tonne, Schuppen, Kompost und Beetrand
// nie neben eine Katze: ein paar Versuche, bis der Platz sicher ist
const perchFor = (B) => { let q = perchPick(B); for (let i = 0; i < 6 && q[1] < 1 && catNear(q[0], q[2], 0.8); i++) q = perchPick(B); return q; };
// Wasservögel (wo: 'wasser'): Platz im Kanal, weg von Stegen und Boot. Enten und Rallen sitzen so tief, dass die Beine unter Wasser sind, Reiher waten
const wasserTief = (k) => -KANT - BIRD[k].w * (BIRD[k].reiher ? 0.09 : 0.17);
const wasserPlatz = (B) => { const L = LAWN; for (let i = 0; i < 60; i++) { const x = L.x + (frnd() - 0.5) * (L.w - 0.8), z = L.z + (frnd() - 0.5) * (L.d - 0.8); if (schwimmt(x, z)) return [x, wasserTief(B.k), z, 'wasser']; } return null; };
const schwimmt = (x, z) => { const L = LAWN, k = kanuOrt(); return Math.abs(x - L.x) < L.w / 2 - 0.3 && Math.abs(z - L.z) < L.d / 2 - 0.3 && imWasser(x, z, -0.2) && !aufSteg(x, z) && !(Math.abs(x - k[0]) < 1.95 && Math.abs(z - k[2]) < 0.6); };
const perchPick = (B) => {
  const d = Math.floor(st.day), wo = birdWo(B.k); if (wo === 'wasser' && KAN) { const p = wasserPlatz(B); if (p) return p; }
  if (wantsFeed(B.k) && feedFull(d) && frnd() < 0.75) { const a = frnd() * Math.PI * 2; return [FEED.x + Math.cos(a) * 0.09, FEED.y, FEED.z + Math.sin(a) * 0.09, 'feed']; }
  if (wo === 'stamm' && GARD.trees.length) { const t = GARD.trees[Math.floor(frnd() * GARD.trees.length)], cd = camDir(st.az, st.el), L = Math.hypot(cd.x, cd.z) || 1, top = ulOf(t.art, t.ul).stem; return [t.x + cd.x / L * 0.07, 0.35 + frnd() * Math.max(0.2, top * 0.9 - 0.35), t.z + cd.z / L * 0.07, 'stamm']; }
  const p = perches(), bath = p.filter((q) => q[3] === 'bath'), q = bath.length && frnd() < 0.35 ? bath[Math.floor(frnd() * bath.length)] : p[Math.floor(frnd() * p.length)]; return [q[0], q[1], q[2], q[3] || ''];
};
const perchGo = (B, t, wait) => { const q = perchFor(B); flyTo(B, t, q[0], q[1], q[2], (tt) => { B.st = 'perch'; B.at = q[3]; B.next = tt + wait(); }); };
const perches = () => {
  if (GEL.hof) { const z = hofZ(), T = topfOrt(), w = GARD.lawn.w; return [-0.4, -0.15, 0.12, 0.36].map((f) => [LAWN.x + f * w, RAUMH + 0.04, z]).concat(T ? [[T.x + T.r * 0.9, 0.56, T.z + 0.1], [T.x - T.r * 0.8, 0.56, T.z + 0.3]] : []); } // unter Glas bleiben die Vögel draußen: Dachkante und Topfrand
  const TM = tankMass(), kh = GIBT.kompost ? KOMPART[kompArtK()].h : 0;
  const o = [[BARREL.x + (TM.offen ? TM.hw - 0.06 : 0.12), TM.h + 0.01, BARREL.z], [shedW(0, 0.15)[0], SHED.top, shedW(0, 0.15)[1]], [GARD.heap.x - 0.36, kh, GARD.heap.z - 0.4], [GARD.heap.x + 0.36, kh, GARD.heap.z - 0.4]].filter((p, i) => (i ? i < 2 || GIBT.kompost : GIBT.speicher));
  BEDS.forEach((b) => o.push([b.x + b.w * 0.3, b.h + 0.02, b.z + b.d / 2 + 0.035], [b.x - b.w * 0.35, b.h + 0.02, b.z - b.d / 2 - 0.035]));
  if (GARD.nest) o.push([nestBox.position.x, nestBox.position.y + 0.25, nestBox.position.z]);
  if (GARD.bath) { const d = Math.floor(st.day); if (bathFull(d)) o.push([GARD.bath.x + 0.17, 0.47, GARD.bath.z, 'bath'], [GARD.bath.x - 0.12, 0.47, GARD.bath.z + 0.12, 'bath']); }
  (GARD.hedges || []).forEach((H) => { const h = hedgeH(H, st.year, Math.floor(st.day)); if (h < 0.7) return; const g = hedgeSeg(H.s); [0.25, 0.6, 0.8].forEach((u) => o.push([g.ax + (g.bx - g.ax) * u, h + 0.02, g.az + (g.bz - g.az) * u])); });
  return o;
};
// Flugweg um den Schuppen herum: Ort zur Zeit u ist die Gerade, dazu ein Bogen nach oben (h) und zur Seite (s).
// Geprüft wird der Weg an 24 Stellen; genommen wird der erste freie, niedrige Bögen zuerst.
const flyAt = (F, u) => { const e = u * u * (3 - 2 * u), b = Math.sin(u * Math.PI), dx = F.x1 - F.x0, dz = F.z1 - F.z0, L = Math.hypot(dx, dz) || 1; return [F.x0 + dx * e - dz / L * F.s * b, F.y0 + (F.y1 - F.y0) * e + b * F.h, F.z0 + dz * e + dx / L * F.s * b]; };
const FLYR = 0.1; // halbe Spannweite als Abstand zur Wand
const inShed = (x, y, z) => { const a = shedAngle(), dx = x - SHED.x, dz = z - SHED.z, lx = Math.cos(a) * dx - Math.sin(a) * dz, lz = Math.sin(a) * dx + Math.cos(a) * dz; return y < SHED.top - 0.01 && Math.abs(lx) < SHED.w / 2 + FLYR && Math.abs(lz) < SHED.d / 2 + FLYR; };
const flyHits = (F) => { let n = 0; for (let i = 1; i < 24; i++) if (inShed(...flyAt(F, i / 24))) n++; return n; };
const FLYWEG = [[0.4, 0]].concat([0.6, 1, 1.5, 2].flatMap((s) => [[0.4, s], [0.4, -s]]), [[1, 0], [1.6, 0], [2.4, 0]], [1, 1.8].flatMap((s) => [[1.6, s], [1.6, -s], [2.4, s], [2.4, -s]]));
const flyTo = (B, t, x, y, z, then) => {
  const F = { t0: t, x0: B.x, y0: B.y, z0: B.z, x1: x, y1: y, z1: z, h: 0.4, s: 0, then }; let best = [Infinity, 0.4, 0];
  for (const [h, s] of FLYWEG) { F.h = h; F.s = s; const n = flyHits(F); if (n < best[0]) best = [n, h, s]; if (!n) break; }
  [, F.h, F.s] = best; F.dur = Math.max(500, (Math.hypot(x - B.x, y - B.y, z - B.z) + F.h - 0.4 + Math.abs(F.s) * 0.6) / 1.9 * 1000); B.fl = F; B.st = 'fly';
};
const landSpot = (B, near) => { const s = freeSpot(threats().map(([x, z]) => [x, z]), B.k === 'rotk' ? 0.3 : 1.1, near, GEL.innen ? (x, z) => !drinnen(x, z) : null); return s; };
const birdActive = (B, d, dd) => {
  if (st.roots || eveOn || (GEL.innen && !GEL.hof)) return false; // abends schlafen die Vögel
  if (B.guest != null) {
    const k = guestsOf(d)[B.guest]; if (!k) return false;
    if (k !== B.k) { B.k = k; B.m.userData.w = BIRD[k].w; B.m.userData.h = BIRD[k].w * 40 / 48; B.st = 'off'; B.fl = null; B.hop = null; }
    return true;
  }
  if (B.k === KL) { const i = BIRDS.indexOf(B) - 3; return meiseDa() ? true : (d < seas('meiseVon') || d > seas('meiseBis')) && i === 0; }
  if (B.k === KW) return BIRDS.indexOf(B) === 0 || (d > seas('amselVon') && d < seas('amselBis'));
  return true;
};
let robinT = 0;
const animBird = (B, t, dt, d, dd) => {
  const on = birdActive(B, d, dd);
  if (!on) { B.m.visible = false; B.st = 'off'; return; }
  if (B.st === 'off') { const q = perchFor(B); [B.x, B.y, B.z] = q; B.at = q[3]; B.st = 'perch'; B.t0 = t; B.next = t + 1500 + frnd() * 5000; B.m.userData.face = frnd() < 0.5 ? 1 : -1; }
  let tex = 'stand0';
  const lure = B.k === 'rotk' && t < robinT && chr.visible, th = threats(), near = (r) => th.some(([x, z, w]) => (B.k !== 'rotk' || w === 'cat' || r < 0.3) && Math.hypot(B.x - x, B.z - z) < r);
  if (B.st === 'fly') {
    const u = Math.min(1, (t - B.fl.t0) / B.fl.dur), [nx, ny, nz] = flyAt(B.fl, u); faceTo(B.m, nx - B.x, nz - B.z);
    B.x = nx; B.z = nz; B.y = ny;
    tex = 'fly' + (Math.floor(t / 85) % 2);
    // Katze unter dem Landeplatz: abdrehen und woanders hinsetzen
    if (u > 0.3 && u < 0.9 && B.fl.y1 < 0.7 && !B.fl.weg && catNear(B.fl.x1, B.fl.z1, 0.7)) { perchGo(B, t, () => 4000 + frnd() * 6000); B.fl.weg = true; }
    else if (u >= 1) { const f = B.fl.then; B.fl = null; B.st = 'ground'; B.t0 = t; B.next = t + 400; if (f) f(t); }
  } else if (B.k === KL && meiseDa() && d >= seas('brutVon') && d <= seas('brutBis')) {
    // Brutzeit: Nistkasten → Pflanze → Nistkasten, im Kasten kurz verschwinden
    if (B.st === 'inbox') { B.m.visible = false; if (t > B.next) { [B.x, B.y, B.z] = [NEST.x, NEST.y, NEST.z]; const gc0 = cells.filter((c) => c.show && c.look && heightOf(c.look) > 0.1), gcL = gc0.filter((c) => c.b._ap && c.b._ap[dd] > 0.08), gc = gcL.length ? gcL : gc0; /* am liebsten dort, wo Läuse sitzen */ const c = gc.length ? gc[Math.floor(frnd() * gc.length)] : null; if (c) flyTo(B, t, c.x + (frnd() - 0.5) * 0.1, c.h + heightOf(c.look) * 0.85, c.z + (frnd() - 0.5) * 0.1, (tt) => { B.st = 'forage'; B.t0 = tt; B.next = tt + 1800 + frnd() * 1800; }); } return; }
    if (B.st === 'forage') { tex = 'peck' + (Math.floor(t / 260) % 2); if (t > B.next || catNear(B.x, B.z, 0.7)) flyTo(B, t, NEST.x, NEST.y, NEST.z, (tt) => { B.st = 'inbox'; B.next = tt + 1200 + frnd() * 1500; }); }
    else if (B.st !== 'fly') { B.st = 'inbox'; B.next = t + frnd() * 2500; }
  } else if (B.st === 'perch') {
    const wo = birdWo(B.k);
    tex = B.at === 'feed' || B.at === 'stamm' || B.at === 'bath' ? (Math.floor(t / 400) % 3 ? 'stand0' : 'peck0') : 'stand' + (Math.floor(t / 900) % 2);
    if (B.at === 'wasser') {
      if (BIRD[B.k].reiher) tex = Math.floor(t / 1700 + B.x) % 4 ? 'stand' + (Math.floor(t / 1300) % 2) : 'peck' + (Math.floor(t / 400) % 2);
      else { if (B.sw == null || t > B.swT) { B.sw = frnd() * 6.28; B.swT = t + 2500 + frnd() * 4000; B.swV = frnd() < 0.35 ? 0 : 0.05 + frnd() * 0.07; } const nx = B.x + Math.cos(B.sw) * B.swV * dt, nz = B.z + Math.sin(B.sw) * B.swV * dt; if (!B.swV) tex = Math.floor(t / 900) % 3 ? 'stand0' : 'peck0'; else if (schwimmt(nx, nz)) { faceTo(B.m, nx - B.x, nz - B.z); B.x = nx; B.z = nz; } else B.swT = 0; }
      B.y = wasserTief(B.k) + (BIRD[B.k].reiher ? 0 : 0.006 * Math.sin(t / 620 + B.x * 5));
    }
    if (B.at === 'feed' && !feedFull(d)) B.next = Math.min(B.next, t);
    if (lure) { const s = landSpot(B, [FIG.x, FIG.z, 0.65]); if (s) flyTo(B, t, s[0], 0, s[1]); }
    else if ((B.at && near(0.35)) || (B.y < 1 && catNear(B.x, B.z, 0.7))) perchGo(B, t, () => 4000 + frnd() * 6000);
    else if (t > B.next) {
      // Stammkletterer bleiben am Baum, Sitzvögel meist oben, Bodenvögel landen im Rasen
      if (wo === 'stamm' || (wo === 'sitz' && frnd() < 0.7)) perchGo(B, t, () => 3000 + frnd() * 7000); else if (wo === 'wasser' && KAN) perchGo(B, t, () => 12000 + frnd() * 20000);
      else { const s = landSpot(B); if (s) flyTo(B, t, s[0], 0, s[1]); else B.next = t + 3000; }
    }
  } else { // am Boden: hüpfen, picken, schauen
    if (near(B.k === 'rotk' ? 0.6 : BIRD[B.k].w > 0.25 ? 1.0 : 0.75)) perchGo(B, t, () => 4000 + frnd() * 6000);
    else if (lure && Math.hypot(B.x - FIG.x, B.z - FIG.z) > 0.75) { const s = landSpot(B, [FIG.x, FIG.z, 0.65]); if (s) flyTo(B, t, s[0], 0, s[1]); }
    else if (t > B.next) {
      const r = frnd();
      if (r < 0.45) { // hüpfen
        const a = frnd() * Math.PI * 2, L = 0.06 + frnd() * 0.12, nx = B.x + Math.cos(a) * L, nz = B.z + Math.sin(a) * L, gi = gIdx(nx, nz);
        if (gi >= 0 && GRID.free[gi]) { B.hop = { t0: t, x0: B.x, z0: B.z, x1: nx, z1: nz }; faceTo(B.m, nx - B.x, nz - B.z); }
        B.next = t + 300 + frnd() * 700;
      } else if (r < 0.8) { B.peck = t + 400 + frnd() * 700; B.next = B.peck + 200; }
      else if ((r < 0.86 || birdWo(B.k) !== 'boden') && B.k !== KL) perchGo(B, t, () => 3000 + frnd() * 8000);
      else B.next = t + 800 + frnd() * 1600;
    }
    if (B.hop) { const u = Math.min(1, (t - B.hop.t0) / 220); B.x = B.hop.x0 + (B.hop.x1 - B.hop.x0) * u; B.z = B.hop.z0 + (B.hop.z1 - B.hop.z0) * u; B.y = Math.sin(u * Math.PI) * 0.04; if (u >= 1) { B.hop = null; B.y = 0; } }
    else if (B.st === 'ground') B.y = groundY(B.x, B.z);
    if (B.peck && t < B.peck) tex = 'peck' + (Math.floor(t / 140) % 2); else tex = 'stand' + (Math.floor(t / 700) % 2);
  }
  showFlat(B.m, B.x, B.y + 0.003, B.z, BIRDT[B.k + tex]);
};
// Schwalben: im Sommer hoch über dem Garten, vor Regen tief (die alte Wetterregel stimmt: Insekten fliegen dann tief)
const SWAL = [0, 1, 2].map((i) => ({ m: mkFlat(0.22, 0.11), i, px: 0, pz: 0, k: 'rauchschw' }));
const swalLow = (dd) => WX.rain[Math.min(366, dd + 1)] >= 2;
// welche Schwalben und Segler gerade da sind: aus dem Regionen-Paket, je Monat
const airOn = (d) => REG.birds.filter((b) => b.wo === 'luft' && b.p[monthOf(d)] > 0.1).map((b) => b.k);
const animSwal = (t, d, dd) => {
  const ks = airOn(d), on = !st.roots && ks.length && WX.rain[dd] < 2 && WX.tmax[dd] > 12, low = swalLow(dd);
  SWAL.forEach((S) => {
    if (!on) { S.m.visible = false; return; }
    S.k = ks[(S.i + Math.floor(d)) % ks.length]; S.m.userData.kind = S.k;
    const k = t / 1000, i = S.i, A = AIRF[S.k], seg = !!A.sickle, x = LAWN.x + Math.sin(k * (0.31 + i * 0.07) * (seg ? 1.4 : 1) + i * 2.1) * LAWN.w * 0.45, z = LAWN.z + Math.sin(k * (0.47 + i * 0.05) + i) * LAWN.d * 0.42;
    const y = (low ? 0.45 + i * 0.1 : (seg ? 3.2 : 2.6) + i * 0.25) + Math.sin(k * 1.3 + i) * 0.12;
    faceTo(S.m, x - S.px, z - S.pz); S.px = x; S.pz = z;
    S.m.userData.w = 0.22 * (A.g || 1); S.m.userData.h = 0.11 * (A.g || 1); showFlat(S.m, x, y, z, airT[S.k + ((Math.floor(t / (seg ? 80 : 110)) + i) % 5 < 2 ? 1 : 0)]);
  });
};
// ---------- Hummeln und Schmetterlinge ----------
const HUM = [0, 1, 2].map(() => mkFlat(0.075, 0.068)), BFL = [0, 1, 2, 3].map(() => mkFlat(0.1, 0.082));
let bflyKinds = [];
const flowerY = (f) => f.b.h + Math.max(0.12, heightOf(f.look) * 0.8);
const animInsects = (t, d, dd) => {
  const ok = !st.roots && !inSnow() && WX.rain[dd] < 4, nh = (THAUS ? !st.roots && hummelBis(d) >= d && flowers.length : ok && flowers.length && WX.tmax[dd] > 8 && d > seas('bieneVon') && d < seas('bieneBis')) ? Math.min(3, 1 + Math.floor(flowers.length / 7)) : 0;
  HUM.forEach((m, i) => {
    if (i >= nh) { m.visible = false; return; }
    const per = 5200 + i * 610, k = Math.floor(t / per + i * 0.53), u = (t / per + i * 0.53) % 1;
    const f0 = flowers[(k * 5 + i * 4) % flowers.length], f1 = flowers[((k + 1) * 5 + i * 4) % flowers.length], e = u < 0.62 ? 0 : SS(0.62, 1, u);
    const x = f0.x + (f1.x - f0.x) * e + Math.sin(t * 0.007 + i) * 0.025, z = f0.z + (f1.z - f0.z) * e + Math.cos(t * 0.009 + i) * 0.025;
    m.userData.face = f1.x - f0.x > 0 ? 1 : -1; faceTo(m, f1.x - f0.x, f1.z - f0.z);
    showFlat(m, x, flowerY(f0) + (flowerY(f1) - flowerY(f0)) * e + Math.sin(e * Math.PI) * 0.25 + Math.sin(t * 0.013 + i) * 0.012 - 0.03, z, humT[Math.floor(t / 45) % 2]);
  });
  const fly = ok && WX.tmax[dd] > 14 && WX.rain[dd] < 1 && d > seas('falterVon') && d < seas('falterBis');
  if (fly) { const kohl = cells.some((c) => { const p = phaseOf(c, d); return p && p.k === 'K'; }); bflyKinds = []; const fm = seas('falterMitte'); if (d <= fm) bflyKinds.push('zitron'); if (d > fm) bflyKinds.push('pfau'); if (kohl && d > seas('kohlfalterVon') && d < seas('kohlfalterBis')) bflyKinds.push('kohl'); if (d > fm && d < seas('falterSpaetBis') && !kohl) bflyKinds.push('zitron'); }
  const nb = fly && bflyKinds.length ? Math.min(bflyKinds.length + (flowers.length > 6 ? 1 : 0) + (GARD.wildnis ? 1 : 0), 4) : 0, spots = wildBlumen().concat(flowers.length ? flowers : cells.filter((c) => c.show && c.look)), hoch = (f) => (f.wy != null ? f.wy : f.b.h + Math.max(0.1, heightOf(f.look) * 0.9));
  BFL.forEach((m, i) => {
    if (i >= nb || !spots.length) { m.visible = false; return; }
    const kind = bflyKinds[i % bflyKinds.length], per = 9000 + i * 1700, k = Math.floor(t / per + i * 0.31), u = (t / per + i * 0.31) % 1;
    const f0 = spots[(k * 3 + i * 7) % spots.length], f1 = spots[((k + 1) * 3 + i * 7) % spots.length], sit = u < 0.35, e = sit ? 0 : SS(0.35, 1, u);
    const y0 = hoch(f0), y1 = hoch(f1);
    const x = f0.x + (f1.x - f0.x) * e + (sit ? 0 : Math.sin(t * 0.004 + i) * 0.12), z = f0.z + (f1.z - f0.z) * e + (sit ? 0 : Math.cos(t * 0.003 + i) * 0.1);
    faceTo(m, f1.x - f0.x, f1.z - f0.z); m.userData.kind = kind; m.userData.sit = sit;
    const wing = sit ? (Math.floor(t / 900 + i) % 3 === 0 ? 1 : 0) : Math.floor(t / 120 + i) % 2;
    showFlat(m, x, (sit ? y0 : y0 + (y1 - y0) * e + Math.sin(e * Math.PI) * 0.5 + Math.abs(Math.sin(t * 0.009 + i)) * 0.08) - 0.02, z, bflyT[kind + wing]);
  });
};
// ---------- Schnecken und Regenwürmer am Boden ----------
const SLUGM = [0, 1, 2, 3, 4, 5].map(() => mkFlat(0.12, 0.047)), WORMM = [0, 1, 2, 3, 4, 5, 6].map(() => mkFlat(0.1, 0.036));
let slugAt = [], wormAt = [];
// wo Schnecken zu sehen sind: aus dem Modell (Schneckenwetter), nur an Beeten mit jungen Pflanzen, die sie mögen
const updGround = (d) => {
  const dd = dI(d), sp = SIM.sp[dd]; slugAt = []; wormAt = [];
  if (st.roots || inSnow()) return;
  if (sp > 1.2 && d >= seas('schneckeVon') && d <= seas('schneckeBis')) {
    const want = Math.min(6, Math.round((sp - 1) * 2.5 * (st.hedgehog ? 0.6 : 1)));
    const spotsS = []; BEDS.forEach((b) => { if (!bedKann(b, 'slug') || recent('slug', b, d, 3)) return; b.cells.forEach((c) => { const p = phaseOf(c, d); if (p && SLUG[p.k] && d - p.a < 40) spotsS.push(c); }); });
    for (let q = 0; q < want && spotsS.length; q++) slugAt.push({ c: spotsS[(q * 7 + d) % spotsS.length], ph: q * 1.9 });
  }
  const wet = WX.rain[dd] >= 3 || WX.rain[Math.max(1, dd - 1)] >= 6;
  if (wet && d >= seas('wurmVon') && d <= seas('wurmBis') && WX.tmax[dd] > 3) {
    const spotsW = []; BEDS.forEach((b) => { const rich = actsOf('comp', b.id, st.year).some((e) => e.d <= d && e.d > d - 60); b.cells.forEach((c) => { if (rich || c.mulch || !phaseOf(c, d)) spotsW.push(c); }); });
    const want = Math.min(7, 2 + Math.round(WX.rain[dd] / 4) + Math.floor(spotsW.length / 12));
    for (let q = 0; q < want && spotsW.length; q++) wormAt.push({ c: spotsW[(q * 11 + d * 3) % spotsW.length], ph: q * 2.3 });
  }
};
const animGround = (t) => {
  SLUGM.forEach((m, i) => {
    const s = slugAt[i]; if (!s) { m.visible = false; return; }
    const a = t * 0.00012 + s.ph, x = s.c.x + Math.cos(a) * 0.09, z = s.c.z + Math.sin(a * 0.7) * 0.09; faceTo(m, -Math.sin(a), Math.cos(a * 0.7) * 0.7);
    m.userData.cell = s.c; showFlat(m, x, s.c.h + 0.002, z, slugT[Math.floor(t / 900 + i) % 2]);
  });
  WORMM.forEach((m, i) => {
    const w = wormAt[i]; if (!w) { m.visible = false; return; }
    const cyc = (t / 7000 + w.ph) % 1; if (cyc > 0.8) { m.visible = false; return; } // gräbt sich kurz ein
    const j = Math.floor(t / 7000 + w.ph), x = w.c.x + Math.sin(j * 2.7 + i) * 0.1, z = w.c.z + Math.cos(j * 1.9 + i) * 0.1;
    m.userData.face = j % 2 ? 1 : -1; m.userData.cell = w.c; showFlat(m, x, w.c.h + 0.002, z, wormT[Math.floor(t / 420 + i) % 2]);
  });
};

// ---------- Igel einrollen ----------
let hogBall = 0;
const hogTex = hog.material.map;

// ---------- Aktualisieren (bei jedem neuen Tag oder geänderten Daten) und in jedem Bild ----------
const updFauna = (d) => {
  d = Math.floor(d);
  placeNest(); placeFeeder(d); placeTwigs(); updGround(d);
  crackM.visible = SIM.cap[dI(d)] < TANK; if (TANK) tankStand(Math.min(1, SIM.tank[dI(d)] / TANK)); // Tonne: gerissen, leer
  const ps = st.roots ? [] : catPoops(d);
  poopM.forEach((m, i) => { const e = ps[i]; if (!e) { m.visible = false; m.userData.e = null; return; } const c = cells[e.k]; m.userData.e = e; m.userData.cell = c; m.userData.face = e.d % 2 ? 1 : -1; m.userData.x = c.x + ((e.d * 7) % 5 - 2) * 0.025; m.userData.z = c.z + ((e.d * 3) % 5 - 2) * 0.02; });
  twigG.visible = !st.roots; updDog(d); updBoar(d); sturmTick(d); zaunTick(); landTick(); steckTick(); wegBild(); haltTickBild(); schneeTick(); formTick(); huelleBild(d, st.roots);
};
let faunaErr = 0;
const animFauna = (t, dt) => {
  if (!SIM) return;
  camRight.setFromMatrixColumn(cam.matrixWorld, 0);
  faunaG.visible = !st.roots;
  const d = Math.floor(st.day), dd = dI(d);
  if (isCozy() && FIG.act && FIG.act.pose === 'kneel') robinT = t + 7000; // das Rotkehlchen kommt, wenn jemand in der Erde arbeitet
  animCat(t, dt); animDog(t, dt); animPetCats(t, dt); animTort(t, dt); animKaef(t); animRobo(t, dt); animEich(t, dt); animBoar(t, dt); animStrasse(t, dt); bachTick(t); if (typeof umgTick === 'function') umgTick(t); pferdTick(t, dt); kanalTick(t); kanuTick(t); axoTick(t); animRast(t, dt); animSpass(t); animNutz(t, dt);
  BIRDS.forEach((B) => animBird(B, t, dt, d, dd));
  animSwal(t, d, dd); animInsects(t, d, dd); animGround(t);
  // Katzenhaufen: der von heute erst, wenn die Katze fertig gescharrt hat
  poopM.forEach((m) => { const e = m.userData.e; if (!e) return; const c = m.userData.cell; if (e.d === d && CAT.dug !== d && CAT.day === d && CAT.m.visible) { m.visible = false; return; } showFlat(m, m.userData.x, c.h + 0.002, m.userData.z); });
  if (hog.visible) { const ball = t < hogBall; if ((hog.material.map === ballT) !== ball) { hog.material.map = ball ? ballT : hogTex; hog.material.needsUpdate = true; if (ball) hog.scale.y = 0.21; } }
  updTip(t); ktStep(t);
};

// ---------- Antippen ----------
// Kurzer Text am Tier, als Erklärung in der Menüsprache: dunkel wie die Hinweise (93-tooltip.js), damit er nicht nach Sprechblase der Figur aussieht; bei Katze und Schnecken auch eine Handlung
const tipEl = $('#critTip'); let tipObj = null, tipUntil = 0;
const showTip = (obj, txt) => { tipObj = { o: obj }; tipEl.textContent = txt; tipEl.hidden = false; tipUntil = performance.now() + 4200; };
const updTip = (t) => {
  if (!tipObj) return; const o = tipObj.o;
  if (t > tipUntil || !o.visible || !faunaG.visible) { tipEl.hidden = true; tipObj = null; return; }
  const p = o.position, [sx, sy] = proj(p.x, p.y + (o.userData.h || 0.1) * 1.15, p.z);
  if (sx < 0 || sx > vp.w || sy < 0 || sy > vp.h) { tipEl.hidden = true; return; }
  tipEl.hidden = false; tipEl.style.left = Math.max(138, Math.min(vp.w - 138, sx)) + 'px'; tipEl.style.top = sy + 'px';
};
const birdLine = (B) => (!REGULAR.includes(B.k) ? (birdOf(B.k) || {}).t || '' : B.k === KW ? (wormAt.length ? 'Eine ' + roleName('wurm') + '. Nach Regen kommen die Regenwürmer hoch, da lohnt sich das Suchen.' : 'Eine ' + roleName('wurm') + ' sucht im Rasen nach Würmern und Larven.')
  : B.k === 'rotk' ? 'Ein Rotkehlchen. Es kommt gern, wenn jemand gräbt: Dann springen Würmer und Käfer heraus.'
  : meiseDa() && st.day >= seas('brutVon') && st.day <= seas('brutBis') ? 'Eine ' + roleName('laus') + ' füttert ihre Jungen ' + (titsOn() ? 'im Nistkasten' : 'in der Baumhöhle') + ', viele hundert Mal am Tag, auch mit Blattläusen und Raupen.' : 'Eine ' + roleName('laus') + '. Mit einem Nistkasten bleibt sie zum Brüten.');
const tapList = () => {
  const o = [], d = Math.floor(st.day), dd = dI(d);
  const gl = st.lvl === 'garden'; // Tiermenüs nur in der Gartenansicht (sonst schließt sie das nächste Bild wieder)
  if (gl && CAT.m.visible) o.push([CAT.m, 0.26, 0.42, () => { objOpen('cat', CAT.m); return ''; }]);
  if (gl && DOG.m.visible) o.push([DOG.m, 0.26, 0.45, () => { objOpen('dog', DOG.m); return ''; }]);
  if (gl && TORT.m.visible) o.push([TORT.m, 0.1, 0.24, () => { objOpen('tort', TORT.m); return ''; }]);
  PCAT.forEach((P, i) => { if (gl && P.m.visible) o.push([P.m, 0.26, 0.42, () => { objOpen('pcat' + i, P.m); return ''; }]); });
  if (EHOERN.m.visible) o.push([EHOERN.m, 0.1, 0.2, () => 'Ein Eichhörnchen. Im Herbst versteckt es Vorräte im Boden. Was es nicht wiederfindet, keimt im Frühjahr.']);
  if (gl) o.push(...sturmTaps());
  if (BOAR.m.visible) [BOAR].concat(BOAR.trupp).forEach((q) => o.push([q.m, 0.1, 0.25, () => REG.wild.n + ': ' + REG.wild.t]));
  if (hog.visible) o.push([hog, 0.08, 0.22, () => { hogBall = performance.now() + 3500; return fauna('schnecke').t + wohnSatz('schnecke'); }]);
  BIRDS.forEach((B) => { if (B.m.visible) o.push([B.m, 0.06, Math.max(0.12, BIRD[B.k].w * 0.6), () => sawBird(B.k, birdLine(B) + (B.k === KL ? wohnSatz('meise') : ''))]); });
  SWAL.forEach((S) => { if (S.m.visible) o.push([S.m, 0.05, 0.14, () => sawBird(S.k, S.k !== 'rauchschw' ? birdOf(S.k).t : swalLow(dd) ? 'Schwalben fliegen tief: Morgen regnet es. Die Insekten, die sie jagen, fliegen vor Regen niedrig.' : 'Schwalben jagen hoch oben Mücken. Das Wetter bleibt schön.')]); });
  if (feeder.visible) o.push([feeder, 0.05, 0.25, () => feederTap(d)]);
  HUM.forEach((m) => { if (m.visible) o.push([m, 0.03, 0.06, () => (REG.fauna && REG.fauna.bestaeuber ? REG.fauna.bestaeuber.t : 'Eine Hummel. Sie fliegt schon ab etwa 8 °C und bestäubt Kürbis, Tomaten und Erdbeeren.')]); });
  BEES.forEach((m) => { if (m.visible) o.push([m, 0.0, 0.06, () => 'Eine Honigbiene. Sie fliegt ab gut 12 °C und bestäubt, was blüht.']); });
  BFL.forEach((m) => { if (m.visible) o.push([m, 0.04, 0.08, () => (m.userData.kind === 'kohl' ? 'Ein Kohlweißling. Er legt seine Eier an Kohl und Kohlrabi; Meisen fressen die Raupen.' : m.userData.kind === 'pfau' ? 'Ein Tagpfauenauge. Seine Raupen leben an Brennnesseln, die Falter trinken Nektar.' : 'Ein Zitronenfalter, einer der ersten Schmetterlinge im Jahr.') + (gibtTier('monarch') ? '' : wohnSatz('falter'))]); });
  LADY.forEach((m) => { if (m.visible) o.push([m, 0.0, 0.05, () => 'Ein Marienkäfer. Er und seine Larven fressen Blattläuse, Dutzende am Tag.' + wohnSatz('marien')]); });
  SLUGM.forEach((m) => { if (m.visible) o.push([m, 0.02, 0.08, () => collectSlug(m.userData.cell)]); });
  WORMM.forEach((m) => { if (m.visible) o.push([m, 0.01, 0.06, () => 'Ein Regenwurm. Er zieht Laub und Kompost in die Erde und lockert den Boden.']); });
  poopM.forEach((m) => { if (m.visible) o.push([m, 0.03, 0.07, () => { const b = m.userData.cell.b; CMD.act('poop', b.id); if (isCozy()) { figDo(bedSpot(b), 'kneel', sayV('poop_clean') || 'Igitt. Weg damit, aber nicht auf den Kompost.', heartSm); return ''; } return 'Katzenhaufen weggeräumt.'; }]); });
  if (typeof pilzTaps === 'function') o.push(...pilzTaps());
  if (typeof neuTiereTaps === 'function') o.push(...neuTiereTaps());
  return o;
};
// Schnecken antippen: derselbe Eingriff wie „Schnecken sammeln“ im Beet
const collectSlug = (c) => { const b = c.b; if (!hasAct('slug', b.id, Math.floor(st.day))) CMD.act('slug', b.id); if (isCozy()) { figDo(c, 'kneel', sayV('slug'), heartSm); return ''; } return 'Schnecken in ' + beetQ(b.id) + ' abgesammelt. Das hilft ein paar Tage.'; };

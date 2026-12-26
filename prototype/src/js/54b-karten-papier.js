// ---------- Karten in Papierschnitt (C3-5b, nur Stil papier): Grundlagen ----------
// Bäume, Hecke, Wiese, Laubhaufen, Nistkasten und Futterhaus werden aus flachen Papierkarten gezeichnet; Igel und Kot sind gemalte Tafeln.
// Alle Karten liegen in der gemeinsamen Bildtafel der Pflanzen (54-pflanzen-papier.js, ein Netz je Tafelseite und Gruppe).
//  - Neutrale Masken: Laub, Äste, Früchte, Blüten, Gras sind graue Masken (Mitte `maske`, Falte dunkler, heller Aufsatz), die Farbe kommt je Karte
//    aus der Palettenrolle über den Eckpunkt (aTint); so ändert sich die Farbe über die Jahreszeit, ohne neue Bilder zu malen.
//  - Direkte Rollenfarben: Igel, Kot, Laubhaufen, Nistkasten, Futterhaus (Farben aus den Stilgruppen tiere und getier).
//  - Jede Karte hat Papierschatten (versetzte Silhouette in der Rolle PflanzenSchatten), eine Falte (Halbschatten) und eine helle Schnittkante (Rolle Papierkante).
//  - Gruppen: ein Satz Vierecke (zum Beispiel alle Karten eines Baums), nur bei Änderung neu geschrieben, mit eigener Gesamt-Deckkraft (Überblenden).
//  - Rückfall: bei Fehlern `kartenAus()` – die alten Körper (Baumkronen, Hecke, Wiese, Laubhaufen, …) werden wieder gezeichnet. Die alten Körper bleiben
//    sonst als unsichtbare Träger (Ebene 1: nur die Schattenkarte zeichnet sie) für Treffer, Schatten und Lage.
// In „klassisch“ ist PPAP.karten leer: nichts davon läuft.
const KPAR = PPAP && PPAP.karten || null;
const K = { fall: false, G: {}, R: {}, M0: KPAR ? KPAR.maske : 0.84, stat: { gruppen: 0, quads: 0 }, fehler: 0 };
const kAn = () => !!(KPAR && PB.an && !K.fall);
// ----- Bildspeicher: ein Bild je Schlüssel in der Tafel; ist die Seite geleert worden, wird neu gemalt -----
const kRect = (key, malen) => { const r = K.R[key]; if (r && r.s.id === r.sid) return r; return (K.R[key] = pflLegen(malen())); };
const kCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Zeichenfläche mit Einheit „Breite = 1“ (y nach unten, Höhe = h/w)
const kMal = (px, ar, fn) => { const c = kCanvas(px, Math.max(2, Math.round(px * ar))), g = c.getContext('2d'); g.scale(px, px); g.lineCap = g.lineJoin = 'round'; fn(g); return c; };
const kRng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const kGrau = (v) => { const h = Math.round(255 * v); return 'rgb(' + h + ',' + h + ',' + h + ')'; };
// Papierform: Schatten, Fläche, Falte (dunkel unten rechts), heller Schnittrand
const kForm = (g, P, fill, o) => {
  o = o || {}; const sv = KPAR.versatz;
  if (o.schatten !== false && PSC.f() > 0) { g.save(); g.globalAlpha = PSC.sA(PPAP.schattenA * (o.sa || 1)); g.fillStyle = PPAP.schatten; g.translate(sv[0], sv[1]); g.fill(P); g.restore(); }
  g.fillStyle = fill; g.fill(P);
  if (o.fold) { const f = o.fd || [0.045, 0.06]; g.save(); g.clip(P); g.fillStyle = o.fold; g.fillRect(-1, -1, 4, 4); g.translate(-f[0], -f[1]); g.fillStyle = fill; g.fill(P); g.restore(); }
  if (o.kante !== false && PSC.f() > 0) { g.lineWidth = PSC.kw(o.kw || 0.012); g.strokeStyle = PPAP.kante; g.stroke(P); }
};
const K_BODY = () => kGrau(K.M0), K_FOLD = () => kGrau(K.M0 * 0.79), K_HELL = () => kGrau(1);
// ----- Eckpunktfarbe: Rolle (THREE.Color, Hexzahl oder CSS) geteilt durch die Maskenhelligkeit -----
const kTintC = new THREE.Color();
const kTint = (col, f) => { kTintC.set(col); f = (f || 1) / K.M0; return [kTintC.r * f, kTintC.g * f, kTintC.b * f]; };

// ---------- Maler der Masken ----------
// Laubkarte: gewellte Kontur (Lappen), darunter Falte, oben aufgesetztes helles Blatt (Lichtstufe)
const kLappen = (rnd, cx, cy, R, n) => { // Kontur aus n Lappen: Täler auf 0,82 bis 0,92 R, Wölbungen darüber
  const P = new Path2D(), v = []; for (let i = 0; i < n; i++) v.push(R * (0.82 + 0.1 * rnd()));
  const A = (i) => i / n * Math.PI * 2; P.moveTo(cx + Math.cos(0) * v[0], cy);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, am = A(i) + Math.PI / n, r1 = R * (1.2 + 0.18 * rnd()); P.quadraticCurveTo(cx + Math.cos(am) * r1, cy + Math.sin(am) * r1, cx + Math.cos(A(j)) * v[j], cy + Math.sin(A(j)) * v[j]); }
  P.closePath(); return P;
};
const kLaub = (v, px) => kMal(px, 1, (g) => {
  const rnd = kRng(11 + v * 37), n = 7 + (v % 3);
  kForm(g, kLappen(rnd, 0.47, 0.47, 0.37, n), K_BODY(), { fold: K_FOLD(), fd: [0.05, 0.065], kw: 0.014 });
  const hv = kLappen(rnd, 0.41, 0.4, 0.2, 6); kForm(g, hv, K_HELL(), { sa: 0.7, kw: 0.01 });
});
const kScheibe = (px) => kMal(px, 1, (g) => {
  const P = new Path2D(); P.arc(0.46, 0.46, 0.4, 0, 6.2832); kForm(g, P, K_BODY(), { fold: K_FOLD(), fd: [0.07, 0.09], kw: 0.03 });
  const h = new Path2D(); h.arc(0.34, 0.33, 0.1, 0, 6.2832); g.fillStyle = K_HELL(); g.fill(h);
});
const kBluete = (px) => kMal(px, 1, (g) => {
  const P = new Path2D(); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832 - 1.57; P.moveTo(0.46 + Math.cos(a) * 0.2 + 0.2, 0.46 + Math.sin(a) * 0.2); P.arc(0.46 + Math.cos(a) * 0.2, 0.46 + Math.sin(a) * 0.2, 0.2, 0, 6.2832); }
  kForm(g, P, K_HELL(), { fold: K_FOLD(), fd: [0.04, 0.05], kw: 0.025, sa: 0.8 }); const m = new Path2D(); m.arc(0.46, 0.46, 0.085, 0, 6.2832); g.fillStyle = kGrau(0.55); g.fill(m);
});
const kBand = (px) => kMal(px, 0.5, (g) => { g.fillStyle = K_BODY(); g.fillRect(0, 0, 1, 0.5); g.fillStyle = K_FOLD(); g.fillRect(0.55, 0, 0.45, 0.5); g.fillStyle = K_HELL(); g.fillRect(0, 0, 0.12, 0.5); g.fillRect(0.9, 0, 0.1, 0.5); });
// Heckenkarte: schnitt = flache Oberkante, wild = unruhig; kappe = hellere Oberkarte
const kHeckePfad = (art, kappe, v) => {
  const rnd = kRng(5 + v * 19), P = new Path2D();
  if (kappe) return kLappen(rnd, 0.5, 0.5, 0.34, 6);
  if (art === 'wild') return kLappen(rnd, 0.5, 0.52, 0.4, 8 + (v % 2)); // Lappen rundum: Karte aus Laubklumpen
  const x0 = 0.06, x1 = 0.94, y0 = 0.08, y1 = 0.94, r = 0.16; // Formhecke: abgerundetes Rechteck mit leicht gewellter Oberkante
  P.moveTo(x0, y1 - r); P.lineTo(x0, y0 + r); P.quadraticCurveTo(x0, y0, x0 + r, y0); P.quadraticCurveTo(0.35, y0 - 0.025, 0.5, y0 + 0.01); P.quadraticCurveTo(0.68, y0 - 0.025, x1 - r, y0);
  P.quadraticCurveTo(x1, y0, x1, y0 + r); P.lineTo(x1, y1 - r); P.quadraticCurveTo(x1, y1, x1 - r, y1); P.lineTo(x0 + r, y1); P.quadraticCurveTo(x0, y1, x0, y1 - r); P.closePath(); return P;
};
const kHecke = (art, kappe, v, px) => kMal(px, 1, (g) => kForm(g, kHeckePfad(art, kappe, v), kappe ? K_HELL() : K_BODY(), { fold: kappe ? null : K_FOLD(), fd: [0.04, 0.05], kw: 0.012, sa: kappe ? 0.7 : 1 }));
// Grasbüschel: fünf spitze Blätter, rechte Hälfte gefaltet
const kBuschel = (v, px) => kMal(px, 1, (g) => {
  const rnd = kRng(3 + v * 23); const cols = [0.5, 0.36, 0.64, 0.24, 0.76];
  cols.forEach((tx, i) => { const bx = 0.5 + (tx - 0.5) * 0.35, tipx = tx + (rnd() - 0.5) * 0.08, tipy = 0.08 + 0.2 * rnd() + (i === 0 ? 0 : 0.12), P = new Path2D(); P.moveTo(bx - 0.07, 0.96); P.quadraticCurveTo(bx - 0.03 + (tipx - bx) * 0.4, 0.55, tipx, tipy); P.quadraticCurveTo(bx + 0.05 + (tipx - bx) * 0.4, 0.55, bx + 0.07, 0.96); P.closePath(); kForm(g, P, i % 2 ? K_BODY() : K_HELL(), { fold: K_FOLD(), fd: [0.025, 0.02], kw: 0.01, sa: 0.5 }); });
});

// ---------- Bilder je Art (Schlüssel -> Rechteck in der Tafel) ----------
const kPx = KPAR ? KPAR.px : { laub: 160, scheibe: 64, bluete: 64, band: 24, hecke: 160, buschel: 96 };
const kImgLaub = (v) => kRect('laub' + v, () => kLaub(v, kPx.laub));
const kImgScheibe = () => kRect('scheibe', () => kScheibe(kPx.scheibe));
const kImgBluete = () => kRect('bluete', () => kBluete(kPx.bluete));
const kImgBand = () => kRect('band', () => kBand(kPx.band));
const kImgHecke = (art, kappe, v) => kRect('hecke' + art + (kappe ? 'k' : '') + v, () => kHecke(art, kappe, v, kPx.hecke));
const kImgBuschel = (v) => kRect('buschel' + v, () => kBuschel(v, kPx.buschel));

// ---------- Gruppen: Sätze von Vierecken in eigenen Netzen ----------
// Eintrag: { r: Rechteck, p: [x, y, z] Fußpunkt, b: [x0, y0, x1, y1] (Kamera-Rechts/Oben, wie pbSchreiben), tint: [r, g, b], op, lit (0 ohne Schatten), top (1 liegt am Boden) }
//          oder Band: { r, p: Anfang, e: Ende, w0, w1 (volle Breite am Anfang/Ende), tint, lit }
const kGr = (name) => K.G[name] || (K.G[name] = { name, nets: new Map(), rs: [], n: 0, sig: '', U: [], op: 1 });
const kNetWeg = (nm) => { if (PB.gruppe) PB.gruppe.remove(nm.mesh); nm.g.dispose(); nm.mesh.material.dispose(); };
const kGrWeg = (name) => { const gr = K.G[name]; if (!gr) return; gr.nets.forEach(kNetWeg); delete K.G[name]; };
const kViereck = (nm, i, it) => {
  const g = nm.g, A = g.attributes, P = A.position.array, UV = A.uv.array, O = A.aOff.array, OP = A.aOp.array, T = A.aTop.array, TI = A.aTint.array, B = A.aB.array, L = A.aLit.array, o = i * 4, r = it.r, tn = it.tint || [1, 1, 1], lit = it.lit == null ? 1 : it.lit, op = it.op == null ? 1 : it.op;
  const ux = [r.u0, r.u1, r.u1, r.u0], uy = [r.v0, r.v0, r.v1, r.v1];
  for (let k = 0; k < 4; k++) {
    const j = o + k; let px = it.p[0], py = it.p[1], pz = it.p[2], bx = px, by = py, bz = pz, ox = 0, oy = 0, top = it.top ? 1 : 0;
    if (it.e) { top = 2; const end = k === 2 || k === 3, s = (k === 1 || k === 2) ? 1 : -1; if (end) { px = it.e[0]; py = it.e[1]; pz = it.e[2]; bx = it.p[0]; by = it.p[1]; bz = it.p[2]; } else { bx = it.e[0]; by = it.e[1]; bz = it.e[2]; } ox = (end ? -s : s) * (end ? it.w1 : it.w0) / 2; }
    else { const b = it.b; ox = [b[0], b[2], b[2], b[0]][k]; oy = [b[1], b[1], b[3], b[3]][k]; }
    P[j * 3] = px; P[j * 3 + 1] = py; P[j * 3 + 2] = pz; B[j * 3] = bx; B[j * 3 + 1] = by; B[j * 3 + 2] = bz; UV[j * 2] = ux[k]; UV[j * 2 + 1] = uy[k]; O[j * 2] = ox; O[j * 2 + 1] = oy; OP[j] = op; T[j] = top; L[j] = lit;
    TI[j * 3] = tn[0]; TI[j * 3 + 1] = tn[1]; TI[j * 3 + 2] = tn[2];
  }
};
// Satz der Gruppe setzen (bei jeder Änderung einmal); gibt die Zahl der Vierecke zurück
const kSetze = (gr, list) => {
  const per = new Map(), rs = new Set(); let n = 0;
  list.forEach((it) => { let a = per.get(it.r.s); if (!a) per.set(it.r.s, a = []); a.push(it); rs.add(it.r); });
  gr.nets.forEach((nm) => { nm.benutzt = false; });
  per.forEach((items, s) => {
    let nm = gr.nets.get(s); const need = Math.min(16000, items.length);
    if (!nm || nm.capQ < need) { if (nm) kNetWeg(nm); const cq = Math.min(16000, Math.max(48, Math.ceil(need * 1.4))); nm = pbNetz(s, false, cq); nm.capQ = cq; nm.s = s; nm.U.uGOp.value = gr.op; nm.mesh.visible = gr.op > 0.01; gr.nets.set(s, nm); }
    items.slice(0, nm.capQ).forEach((it, i) => kViereck(nm, i, it)); pbFertig(nm, Math.min(items.length, nm.capQ)); nm.benutzt = true; n += items.length;
  });
  gr.nets.forEach((nm) => { if (!nm.benutzt) { nm.g.setDrawRange(0, 0); nm.n = 0; } });
  gr.rs = Array.from(rs); gr.n = n; return n;
};
const kStale = (gr) => gr.rs.some((r) => r.s.id !== r.sid);
const kDeck = (gr, op) => { if (gr.op === op) return; gr.op = op; gr.nets.forEach((nm) => { nm.U.uGOp.value = op; nm.mesh.visible = op > 0.01; }); };
const kSicht = (gr, v) => gr.nets.forEach((nm) => { nm.mesh.visible = v; });

// ---------- Tick: je Bild vor dem Zeichnen ----------
const kPr = () => R.getPixelRatio();
const kPxM = () => curPPM() * kPr(); // Gerätepixel je Meter
const kCamPush = (m) => { const cd = camDir(st.az, st.el); return [cd.x * m, cd.y * m, cd.z * m]; }; // Verschiebung zur Kamera hin (Ortho: keine Bildwirkung, nur Tiefe)
const kartenVor = () => {
  if (!KPAR || K.fall) return;
  try {
    K.stat.quads = 0; K.n = 0;
    baumKarten(); heckeKarten(); wieseKarten(); resteKarten();
    Object.keys(K.G).forEach((k) => { K.stat.quads += K.G[k].n; K.n++; });
    K.stat.gruppen = K.n;
  } catch (e) { kartenAus(e); }
};
// pbInit baut die Netzgruppe neu: alle Gruppen und ihre Zeichen verwerfen, Besitzer schreiben beim nächsten Bild neu
const kReset = () => { K.G = {}; try { Object.values(TREES3).forEach((T) => { T.kSig = ''; }); hedgeK = ''; MEAD.kDirty = true; MEAD.kSig = ''; } catch (e) { /* Module noch nicht geladen: nichts zu tun */ } };
const kartenAus = (e) => {
  if (e && !K.fehler++) { console.error('Karten-Papierschnitt aus:', e); K.msg = String((e && e.message) || e).slice(0, 400); }
  if (K.fall) return; K.fall = true;
  Object.keys(K.G).forEach((k) => { K.G[k].nets.forEach((nm) => { nm.mesh.visible = false; }); });
  try { baumAus(); heckeAus(); wieseAus(); resteAus(); } catch (x) { console.error(x); }
};

// ---------- Reste: Igel, Kot, Laubhaufen, Nistkasten, Futterhaus ----------
// Igel und Kot sind gemalte Tafeln (wie vorher, nur anders gemalt: Papierschnitt mit Schatten, Falte, Schnittrand); die übrigen drei sind Karten.
const kTex = (w, h, draw) => spriteTex(w * 3, h * 3, (g) => { g.scale(3, 3); g.lineCap = g.lineJoin = 'round'; draw(g); });
// Form in Papier mit festen Rollenfarben (Pixel-Einheiten der Tafel)
const kFormP = (g, P, fill, o) => {
  o = o || {}; const sv = o.sv || [1.4, 1.8];
  if (o.schatten !== false && PSC.f() > 0) { g.save(); g.globalAlpha = PSC.sA(PPAP.schattenA); g.fillStyle = PPAP.schatten; g.translate(sv[0], sv[1]); g.fill(P); g.restore(); }
  g.fillStyle = fill; g.fill(P);
  if (o.fold) { const f = o.fd || [2, 2.5]; g.save(); g.clip(P); g.fillStyle = o.fold; g.fillRect(-500, -500, 1000, 1000); g.translate(-f[0], -f[1]); g.fillStyle = fill; g.fill(P); g.restore(); }
  if (o.kante !== false && PSC.f() > 0) { g.lineWidth = PSC.kw(o.kw || 0.7); g.strokeStyle = PPAP.kante; g.stroke(P); }
};
const kStachelPfad = (cx, cy, rx, ry, a0, a1, n, tief) => { // Kuppel mit spitzen Stacheln (a0 bis a1 im Bogenmaß)
  const P = new Path2D(); for (let i = 0; i <= n * 2; i++) { const a = a0 + (a1 - a0) * i / (n * 2), k = i % 2 ? 1 + tief : 1, x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k; if (i) P.lineTo(x, y); else P.moveTo(x, y); } return P;
};
const kIgel = (g, T) => { // 128 × 80, Boden bei y = 56, Blick nach rechts
  const dome = kStachelPfad(58, 54, 42, 28, Math.PI, 2 * Math.PI, 13, 0.2); dome.lineTo(100, 58); dome.lineTo(16, 58); dome.closePath();
  kFormP(g, dome, T.igelStachel, { fold: T.igelSchatten, fd: [3, 4] });
  const inner = new Path2D(); inner.ellipse(58, 52, 33, 21, 0, Math.PI, 2 * Math.PI); inner.lineTo(91, 56); inner.lineTo(25, 56); inner.closePath(); kFormP(g, inner, T.igelFell, { schatten: false, kw: 0.5 });
  const sn = new Path2D(); sn.moveTo(92, 40); sn.quadraticCurveTo(122, 48, 119, 57); sn.lineTo(90, 58); sn.closePath(); kFormP(g, sn, T.igelSchnauze, { fold: T.igelSchatten, fd: [1, 1.5], sv: [1, 1.4] });
  g.fillStyle = T.igelAuge; g.beginPath(); g.arc(112, 49, 2.4, 0, 7); g.fill(); g.beginPath(); g.arc(119, 54.5, 2.6, 0, 7); g.fill();
  [30, 50, 74, 90].forEach((x) => { const f = new Path2D(); f.rect(x, 56, 6, 8); kFormP(g, f, T.igelStachel, { sv: [0.8, 1], kw: 0.4 }); });
};
const kIgelBall = (g, T) => { // 80 × 60, eingerollt, Nase schaut rechts heraus
  const ball = kStachelPfad(40, 38, 21, 20, 0, 2 * Math.PI, 16, 0.22); ball.closePath(); kFormP(g, ball, T.igelStachel, { fold: T.igelSchatten, fd: [2, 3] });
  const inner = new Path2D(); inner.ellipse(40, 38, 15, 14, 0, 0, 7); kFormP(g, inner, T.igelFell, { schatten: false, kw: 0.4 });
  const sn = new Path2D(); sn.ellipse(53, 49, 6.5, 5, -0.4, 0, 7); kFormP(g, sn, T.igelSchnauze, { sv: [0.8, 1.2] }); g.fillStyle = T.igelAuge; g.beginPath(); g.arc(57.5, 47.5, 1.9, 0, 7); g.fill();
};
const kKot = (g, T) => { // 36 × 30, Boden bei y = 26
  [[8, 25], [27, 24], [12, 27.5], [25, 27.5]].forEach(([x, y]) => { const P = new Path2D(); P.ellipse(x, y, 2.4, 1.6, 0, 0, 7); kFormP(g, P, T.haufenBrocken, { sv: [0.5, 0.7], kw: 0.3 }); });
  [[18, 22.5, 9.5, 4.4, T.haufen1], [18, 19, 7, 3.7, T.haufen2], [18.5, 15.8, 4.6, 2.9, T.haufen3]].forEach(([x, y, a, b, c]) => { const P = new Path2D(); P.ellipse(x, y, a, b, 0, 0, 7); kFormP(g, P, c, { fold: T.haufenSchatten, fd: [0.9, 1.1], sv: [0.8, 1], kw: 0.45 }); });
  const tip = new Path2D(); tip.moveTo(16.5, 14.5); tip.quadraticCurveTo(19, 9, 21.5, 14.5); tip.closePath(); kFormP(g, tip, T.haufen3, { sv: [0.6, 0.8], kw: 0.35 });
  [12, 18, 24].forEach((x, i) => { const P = new Path2D(); P.moveTo(x - 1.1, 11 - i % 2); P.quadraticCurveTo(x - 2.5, 6, x, 2 + i % 2); P.quadraticCurveTo(x + 2.5, 6, x + 1.1, 11 - i % 2); P.closePath(); kFormP(g, P, T.haufenHalm, { sv: [0.5, 0.7], kw: 0.3 }); });
};
// Karten der Reste (feste Rollenfarben, Breite 1 = Kartenbreite)
const kLaubhaufen = (px, T, GT) => kMal(px, 0.5, (g) => {
  const rnd = kRng(71), cols = T.laubhaufen;
  [[0.5, 0.44, 0.44, 0.4, 0], [0.7, 0.46, 0.28, 0.3, 1], [0.3, 0.45, 0.28, 0.28, 2], [0.52, 0.34, 0.25, 0.25, 3]].forEach(([cx, cy, rx, ry, c]) => {
    const P = new Path2D(), n = 9; for (let i = 0; i <= n; i++) { const a = Math.PI + Math.PI * i / n, k = 1 + 0.07 * (i % 2 ? 1 : -1) * (0.6 + rnd()); const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k * 1.1 + ry * 0.12; if (i) P.lineTo(x, y); else P.moveTo(x, y); }
    P.lineTo(cx + rx, cy + ry * 0.45); P.lineTo(cx - rx, cy + ry * 0.45); P.closePath(); kForm(g, P, '#' + ('000000' + cols[c].toString(16)).slice(-6), { fold: PPAP.schatten, fd: [0.02, 0.025], kw: 0.008, sa: 0.8 });
  });
});
const kNistkasten = (px, T) => kMal(px, 1.45, (g) => { // Breite 0,2 m; Kasten 0,16 × 0,22, Dach schräg
  const hex = (n) => '#' + ('000000' + n.toString(16)).slice(-6);
  const body = new Path2D(); body.rect(0.1, 0.26, 0.8, 1.1); kForm(g, body, hex(T.nistHolz), { fold: hex(T.nistDunkel), fd: [0.04, 0.05], kw: 0.01 });
  const roof = new Path2D(); roof.moveTo(0.0, 0.3); roof.lineTo(0.12, 0.05); roof.lineTo(0.88, 0.05); roof.lineTo(1.0, 0.3); roof.closePath(); kForm(g, roof, hex(T.nistDunkel), { fold: PPAP.schatten, fd: [0.02, 0.03], kw: 0.01 });
  const hole = new Path2D(); hole.arc(0.5, 0.62, 0.135, 0, 7); g.fillStyle = hex(T.nistLoch); g.fill(hole); if (PSC.f() > 0) { g.lineWidth = PSC.kw(0.012); g.strokeStyle = PPAP.kante; g.stroke(hole); }
  const stab = new Path2D(); stab.rect(0.44, 0.9, 0.12, 0.4); g.fillStyle = hex(T.nistDunkel); g.fill(stab);
});
const kFutterhaus = (px, T, voll) => kMal(px, 0.72, (g) => { // Breite 0,34 m: Dach (zwei Bretter), Pfosten, Tablett mit Körnern
  const hex = (n) => '#' + ('000000' + n.toString(16)).slice(-6);
  const tray = new Path2D(); tray.rect(0.13, 0.62, 0.74, 0.08); kForm(g, tray, hex(T.futterHolz), { fold: hex(T.futterDunkel), fd: [0.01, 0.015], kw: 0.007 });
  if (voll) { const s = new Path2D(); s.moveTo(0.16, 0.62); s.quadraticCurveTo(0.5, 0.5, 0.84, 0.62); s.closePath(); kForm(g, s, hex(T.futterKorn), { schatten: false, kw: 0.006 }); }
  [0.15, 0.82].forEach((x) => { const p = new Path2D(); p.rect(x, 0.3, 0.035, 0.34); kForm(g, p, hex(T.futterDunkel), { sa: 0.6, kw: 0.005 }); });
  const roof = new Path2D(); roof.moveTo(0.0, 0.34); roof.lineTo(0.5, 0.04); roof.lineTo(1.0, 0.34); roof.lineTo(0.9, 0.38); roof.lineTo(0.5, 0.15); roof.lineTo(0.1, 0.38); roof.closePath(); kForm(g, roof, hex(T.futterHolz), { fold: hex(T.futterDunkel), fd: [0.02, 0.03], kw: 0.008 });
});
const resteKarten = () => {
  const GT = STYLE.g('getier'), TT = STYLE.g('tiere'), cd = kCamPush(0.12);
  if (!K.reste) { K.reste = 1; kTraeger(pile); kTraeger(nestBox); kTraeger(feeder); }
  // Laubhaufen
  const pv = typeof pile !== 'undefined' && pile.visible && !st.roots;
  if (pv) { const sig = 'p' + pile.position.x.toFixed(2) + pile.position.z.toFixed(2); const gr = kGr('laubhaufen'); if (gr.sig !== sig || kStale(gr)) { gr.sig = sig; const r = kRect('laubhaufen', () => kLaubhaufen(160, TT, GT)), w = 0.95; kSetze(gr, [{ r, p: [pile.position.x + cd[0], 0.0 + cd[1] * 0.2, pile.position.z + cd[2]], b: [-w / 2, 0, w / 2, w * 0.5], lit: 1 }]); } kSicht(gr, true); }
  else if (K.G.laubhaufen) kSicht(K.G.laubhaufen, false);
  // Nistkasten
  const nv = nestBox.visible && !st.roots;
  if (nv) { const gr = kGr('nistkasten'), sig = 'n' + nestBox.position.x.toFixed(2) + nestBox.position.y.toFixed(2) + nestBox.position.z.toFixed(2) + nestBox.rotation.y.toFixed(2) + nestPole.visible; if (gr.sig !== sig || kStale(gr)) { gr.sig = sig; const r = kRect('nistkasten', () => kNistkasten(128, GT)), w = 0.2; kSetze(gr, (nestPole.visible ? [{ r: kImgBand(), p: [nestBox.position.x, nestBox.position.y + 0.04, nestBox.position.z], e: [nestBox.position.x, 0, nestBox.position.z], w0: 0.045, w1: 0.06, tint: kTint(GT.futterPfahl), lit: 0 }] : []).concat([{ r, p: [nestBox.position.x + cd[0] * 0.5, nestBox.position.y, nestBox.position.z + cd[2] * 0.5], b: [-w / 2, 0, w / 2, w * 1.45], lit: 0 }])); } kSicht(gr, true); }
  else if (K.G.nistkasten) kSicht(K.G.nistkasten, false);
  // Futterhaus (Seil nach oben oder Pfahl nach unten als Band)
  const fv = feeder.visible && !st.roots;
  if (fv) {
    const gr = kGr('futterhaus'), full = feedSeed.visible, sig = 'f' + feeder.position.x.toFixed(2) + feeder.position.y.toFixed(2) + feeder.position.z.toFixed(2) + full + feedPole.visible;
    if (gr.sig !== sig || kStale(gr)) {
      gr.sig = sig; const r = kRect('futterhaus' + (full ? 'v' : 'l'), () => kFutterhaus(192, GT, full)), rb = kImgBand(), w = 0.36, x = feeder.position.x, y = feeder.position.y, z = feeder.position.z, tb = kTint(GT.futterSeil), tp = kTint(GT.futterPfahl), L = [];
      if (feedPole.visible) L.push({ r: rb, p: [x, y - 0.02, z], e: [x, 0, z], w0: 0.045, w1: 0.06, tint: tp, lit: 0 });
      else L.push({ r: rb, p: [x, y + 0.2, z], e: [x, y + 0.62, z], w0: 0.012, w1: 0.012, tint: tb, lit: 0 });
      L.push({ r, p: [x + cd[0], y - 0.03 + cd[1] * 0.2, z + cd[2]], b: [-w / 2, 0, w / 2, w * 0.72], lit: 0 }); kSetze(gr, L);
    } kSicht(gr, true);
  } else if (K.G.futterhaus) kSicht(K.G.futterhaus, false);
};
const resteAus = () => { ['laubhaufen', 'nistkasten', 'futterhaus'].forEach(kGrWeg); [pile, nestBox, feeder].forEach((o) => o.traverse((m) => { if (m.isMesh) m.layers.set(0); })); };
// Träger markieren: die alten Körper bleiben (Lage, Schatten), werden aber nicht gezeichnet
const kTraeger = (o) => o.traverse((m) => { if (m.isMesh) m.layers.set(1); });

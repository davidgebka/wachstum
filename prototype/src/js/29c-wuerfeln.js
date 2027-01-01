// ---------- Startgärten nach Regeln (Etappe F6, Punkt 17) ----------
// Der Startgarten der Region (REG.g0) liefert, was hineingehört: Beete mit Pflanzen, Bäume, Schuppen, Möbel. REG.start sagt, in welchen Spannen
// Größe, Zahl der Beete und Bäume und Abstände schwanken. Hier wird daraus ein Grundriss gewürfelt: Alles hat Platz, der Hauptweg führt am Schuppen
// oder an der Veranda vorbei zu den Beeten, und mit suedfrei steht kein Baum südlich vor einem Beet. Gleiche Zahl, gleicher Garten.
const wuerfeln = (zahl) => {
  const S = REG.start; if (!S) return null;
  for (let v = 0; v < 60; v++) { const g = wurf(S, zahl * 60 + v); if (g) return g; }
  return null;
};
const wurf = (S, zahl) => {
  let q = (zahl * 7919 + 13) % 2147483646 + 1; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; for (let i = 0; i < 4; i++) r();
  const zw = (a, b) => a + (b - a) * r(), ganz = (a) => Math.round(zw(a[0] - 0.49, a[1] + 0.49)), r2 = (n) => Math.round(n * 20) / 20;
  const g = JSON.parse(JSON.stringify(REG.g0 ? REG.g0(G00) : G00())), W0 = g.lawn.w, D0 = g.lawn.d; if (S.pflanzen) g.beds.forEach((b) => Object.assign(b, S.pflanzen[b.id])); if (!S.deko) g.deko = []; // ruhiger Anfang (Punkt 230): höchstens 8 Kulturen, keine Deko
  const W = Math.round(zw(S.w[0], S.w[1]) * 2) / 2, D = Math.round(zw(S.d[0], S.d[1]) * 2) / 2;
  // Im See stehen Größe, Ufer und Stege fest: Hier wechseln nur die Beete die Streifen, die Pflanzungen und ihre Lage
  if (KAN) { const nb = ganz(S.beete), P = g.beds.map((b) => b.x).sort((a, b) => a - b), L = g.beds.sort(() => r() - 0.5).slice(0, nb); if (r() < 0.5) P.reverse();
    L.forEach((b, i) => { if (r() < 0.5) b.rows = b.rows.map((z) => z.split('').reverse().join('')); if (r() < 0.5) b.rows.reverse(); b.id = ROMAN[i]; b.x = P[i]; b.z = r2(b.z + zw(-0.4, 0.4)); }); g.beds = L; return Object.assign(g, { mass: MASS }); }
  const v = GEL.veranda, bach = GEL.bach, T = GEL.terrasse, n = -0.2 - D / 2, s = -0.2 + D / 2 - (GEL.hof ? GEL.hof.d + 0.1 : 0), xa = -W / 2 + westRand(), xe = W / 2, kante = T ? n + T.d : null, bm = bach ? xe - OST0 : 0, wb = S.weg, ab = S.abstand;
  const fest = [], hit = (a, m) => fest.some((f) => a[0] < f[1] + m && a[1] > f[0] - m && a[2] < f[3] + m && a[3] > f[2] - m), box = (x, z, hw, hd) => [x - hw, x + hw, z - hd, z + hd];
  const drin = (b, m) => b[0] >= xa + m && b[1] <= xe - m && b[2] >= n + m && b[3] <= s - m;
  // Platz suchen: bis zu 80 Würfe im Bereich, der beste nach wert (kleiner ist besser)
  const such = (bereich, hw, hd, m, wert) => { let best = null, bv = Infinity; for (let i = 0; i < 80; i++) { const x = r2(zw(bereich[0], bereich[1])), z = r2(zw(bereich[2], bereich[3])), b = box(x, z, hw, hd); if (!drin(b, 0.35) || hit(b, m)) continue; const w = wert ? wert(x, z) : 0; if (w < bv) { bv = w; best = [x, z]; if (!wert) break; } } return best; };
  g.lawn = { w: W, d: D };
  // Schuppen auf seiner Seite, damit die Startkamera freie Sicht behält; der Weg läuft vor der Tür entlang
  let wegz;
  if (bach) fest.push([bm - BACHZ - 0.1, bm + BACHZ + 0.1, T ? kante : n, s]);
  if (v) { wegz = r2(zw(0.7, 1.6)); if (T) wegz = Math.max(wegz, r2(kante + TERR.tief + 0.8)); }
  else {
    const K = SHEDSIZE[(g.shed.kit || {}).size] || SHEDSIZE.mittel, o = Math.sign(g.shed.x) || 1, rand = o > 0 ? 1.3 : 0.5;
    g.shed.x = r2(o * ((bach && o > 0 ? bm - BACHZ : W / 2) - K.w / 2 - rand - r() * 0.7)); g.shed.z = r2((T ? kante + 0.25 : n + 0.3) + K.d / 2 + r() * (T ? 0.35 : 0.9)); // diesseits des Bachs
    wegz = r2(g.shed.z + K.d / 2 + 0.75 + r() * 0.2); fest.push([g.shed.x - K.w / 2 - 0.45, g.shed.x + K.w / 2 + 1.25, g.shed.z - K.d / 2 - 0.2, g.shed.z + K.d / 2 + 0.45]);
  }
  // Wege: der Hauptweg quer durch den Garten, dazu ein Stich zur Treppe der Terrasse
  // Schutt bleibt an der Ostseite liegen: Dieser Streifen ist noch kein Garten
  const sg = g.schutt ? r2(xe - W0 / 2 + Math.min(...g.schutt.map((o) => o.x)) - 0.9) : xe; if (g.schutt) { g.schutt.forEach((o) => { o.x = r2(o.x + (W - W0) / 2); o.z = r2(-0.2 + (o.z + 0.2) * D / D0); }); fest.push([sg, xe, n, s]); }
  const we = bach ? xe - 0.3 : Math.min(sg + 0.2, xe - zw(0.6, 1.6)), wa = v ? -W / 2 + v.d : -W / 2 + zw(0.6, 1.6); // über die Brücke bis ans andere Ufer
  g.paths = [[r2((wa + we) / 2), wegz, r2(we - wa), wb]]; fest.push([wa, we, wegz - wb / 2, wegz + wb / 2]);
  // Zugang von draußen (29x-zugang.js): eine Spur vom Hauptweg bis zum Rand bleibt frei
  if (ZUG) { const a = r2(ZUG.s === 'W' ? wegz : STR ? STR.tor - W / 2 : wa + (ZUG.bei || 0.4)), i = ZUG.s === 'W' ? wa : r2(wegz + wb / 2); g.zug = { a, i }; fest.push(ZUG.s === 'W' ? [-W / 2, wa, a - ZUGB, a + ZUGB] : [a - ZUGB, a + ZUGB, i, s + 0.1]); }
  if (T) { const z0 = kante + TERR.tief - 0.05, l = wegz - wb / 2 - z0; g.paths.push([-0.15, r2(z0 + l / 2), 0.95, r2(l)]); fest.push([-0.15 - TERR.st / 2 - 0.15, -0.15 + TERR.st / 2 + 0.15, kante - 0.6, wegz]); }
  // Beete: nah am Hauptweg, die Pflanzungen aus dem Startgarten (manchmal gespiegelt), was darüber hinausgeht, ist ein leeres Beet
  const nb = ganz(S.beete), vor = g.beds, beete = [];
  const oben = T ? vor.filter((b) => b.z < -0.2 - D0 / 2 + T.d) : [], unten = vor.filter((b) => !oben.includes(b)), wahl = unten.concat(oben).slice(0, nb);
  while (wahl.length < nb) wahl.push({ name: 'Freies Beet', type: 'boden', h: 0.14, rows: ['.....', '.....', '.....'] });
  for (let i = 0; i < wahl.length; i++) {
    const b = wahl[i], hw = b.rows[0].length * CELL / 2, hd = b.rows.length * CELL / 2, auf = oben.includes(b); if (r() < 0.5) b.rows = b.rows.map((z) => z.split('').reverse().join(''));
    const nah = (x, z) => Math.abs(Math.abs(z - wegz) - wb / 2 - hd - 0.3) * 2 + (beete.length ? Math.min(...beete.map((c) => Math.hypot(c.x - x, (c.z - z) * 1.5))) * 0.5 : Math.abs(x) * 0.15) + r() * 0.6;
    const p = auf ? such([-W / 2 + 0.4 + hw, -1.4 - hw, n + 1.2 + hd, kante - 0.25 - hd], hw, hd, 0.1) : such([xa + 0.4 + hw, xe - 0.4 - hw, (T ? kante + 0.25 : n + 0.4) + hd, s - 0.4 - hd], hw, hd, 0.2, (x, z) => (beete.some((c) => Math.abs(c.x - x) < c.hw + hw + ab && Math.abs(c.z - z) < c.hd + hd + ab) ? Infinity : nah(x, z)));
    if (!p) return null; b.id = ROMAN[i]; b.x = p[0]; b.z = p[1]; beete.push({ x: b.x, z: b.z, hw, hd }); fest.push(box(b.x, b.z, hw, hd));
  }
  g.beds = wahl;
  // Bäume mit Abstand zu allem; südlich vor einem Beet würden sie ihm die Sonne nehmen
  const nt = Math.min(g.trees.length, ganz(S.baeume)), bereich = [xa + 1.1, xe - 1.1, (T ? kante + 0.8 : n + 1), s - 0.9]; g.trees = g.trees.slice(0, nt);
  for (const t of g.trees) {
    const p = such(bereich, 0.9, 0.7, 0.15, (x, z) => (S.suedfrei && beete.some((c) => z > c.z && Math.abs(x - c.x) < c.hw + 1.3) ? Infinity : r())); if (!p) return null; t.x = p[0]; t.z = p[1]; fest.push(box(t.x, t.z, 0.9, 0.7));
  }
  // Kompost in eine Ecke, Möbel an ihren Platz: auf Veranda und oberer Terrasse wie im Startgarten, sonst in die Nähe des Wegs
  { const p = such([xa + 0.8, xe - 0.8, (T ? kante + 0.8 : n + 0.8), s - 0.7], 0.5, 0.5, 0.25, (x, z) => (!bach ? Math.min(Math.hypot(x - xa, z - s), Math.hypot(x - xe, z - s)) : Math.hypot(x - xa, z - s))); if (!p) return null; g.heap = { x: p[0], z: p[1] }; fest.push(box(p[0], p[1], 0.5, 0.5)); }
  if (v) g.shed.x = -W / 2 + v.d / 2;
  g.deko = (g.deko || []).filter((o) => {
    if (o.y > 0) { if (v && !(T && o.z < -0.2 - D0 / 2 + T.d)) o.x = r2(o.x + (W0 - W) / 2); else o.z = r2(o.z + (D0 - D) / 2); return true; }
    const p = such([xa + 1, xe - 1, (T ? kante + 0.8 : n + 0.8), s - 0.8], 0.95, 0.6, 0.35, (x, z) => Math.abs(z - wegz)); if (!p) return false; o.x = p[0]; o.z = p[1]; fest.push(box(p[0], p[1], 0.85, 0.45)); return true;
  });
  // Ein Fleck für das erste Gehege bleibt frei (Etappe N), sonst neu würfeln; mit Hof liegt er immer dort
  if (!GEL.hof && !such([xa + 1.2, xe - 1.2, (T ? kante + 0.2 : n) + 1.1, s - 1.1], 1.15, 1.05, 0.12)) return null;
  return Object.assign(g, { mass: MASS });
};
// Neuer Garten für einen neuen Start; mit festem Testgarten oder ohne Regeln der feste Startgarten
const neuerGarten = (zahl) => (window.__testGarten ? G0() : wuerfeln(zahl != null ? zahl : Math.floor(Math.random() * 1e6)) || G0());

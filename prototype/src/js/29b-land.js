// ---------- Grundstück erweitern (Etappe F6, Punkt 17): neues Land kostet Arbeit ----------
// REG.erweiterung sagt, welches Land in der Region dazukommt: { n, t, seite: 'O' | 'N' | 'S' | 'W', m (Meter), bild, schritte: [[Regel, Arbeitstage, Name], …] }.
// Süddeutschland bekommt den Nachbarstreifen im Osten, Japan das Land jenseits des Bachs, Ligurien eine dritte Terrasse im Norden.
// Die Arbeit läuft Abschnitt für Abschnitt über die Baustelle (GARD.build, k: 'land'), der Streifen verändert sich nach jedem Abschnitt.
// GARD.land = { n: fertige Abschnitte, w, d: so groß darf das Grundstück sein, t3: Tiefe der dritten Terrasse }
const LANDZAHL = 4, LANDW = 32, LANDD = 24; // Abschnitte; größte Breite und Länge nach einer Erweiterung
const T3H = 0.6, T3TIEF = 1; // dritte Terrasse: Höhe über der zweiten, Länge ihrer Treppe
const landDef = () => REG.erweiterung || null;
const landT3 = () => !!GEL.terrasse && landDef().seite === 'N'; // über einer Terrasse wird das neue Land die dritte Ebene
const landStand = () => (GARD.land && GARD.land.n) || 0;
// Im See geht es mehrmals (erweiterung.mal): GARD.land.mal zählt die fertigen Inseln, danach beginnt die Arbeit von vorn
const landMal = () => (landDef() && landDef().mal) || 1, landDa = () => (GARD.land && GARD.land.mal) || (landStand() >= LANDZAHL ? 1 : 0);
const landFertig = () => !landDef() || landStand() >= LANDZAHL;
const landOffen = () => !landFertig() && darf('land'); // Gärtner-Stufen: 12d-stufen.js
const t3Tiefe = (g) => ((g || GARD).land && (g || GARD).land.t3) || 0;
// so groß darf das Grundstück ohne neue Arbeit sein: der Startgarten oder was man schon hat
const sanLand = (g, d) => {
  const o = g.land && typeof g.land === 'object' ? g.land : {}, n = landDef() ? Math.round(fin(o.n, 0, LANDZAHL, 0)) : 0;
  g.land = { n, w: Math.max(g.lawn.w, d.lawn.w, fin(o.w, 3, LANDW, 0)), d: Math.max(g.lawn.d, d.lawn.d, fin(o.d, 3, LANDD, 0)) };
  if (landMal() > 1) { g.land.mal = Math.round(fin(o.mal, 0, landMal(), n === LANDZAHL ? 1 : 0)); if (n === LANDZAHL && g.land.mal < landMal()) g.land.n = 0; }
  if (n === LANDZAHL && landT3() && o.t3) g.land.t3 = fin(o.t3, 2, 6, landDef().m);
};
// alles, was im Garten steht, um dx, dz verschieben (der Bezugspunkt liegt in der Mitte des Grundstücks); fest: Dinge, die nicht mitgehen
const schieben = (dx, dz, wege) => {
  GARD.beds.concat(GARD.trees, GARD.schutt || [], GARD.bomben || [], GARD.wald || [], GARD.deko || [], GARD.nutz || [], GARD.ponds || [], [GARD.build && GARD.build.nutz, GARD.build && GARD.build.deko, GARD.robo, GARD.build && GARD.build.robo, GARD.heap, GARD.heap2, GARD.pond, GARD.bath, GARD.dogCorner, GARD.scare, GARD.tankAt, amHaus() ? null : GARD.shed]).filter(Boolean).forEach((o) => { o.x += dx; o.z += dz; }); vorhSchieb(dx, dz);
  if (GARD.wege) GARD.wege = GARD.wege.map((w) => [w[0], r2w(w[1] + dx), r2w(w[2] + dz)]);
  if (GARD.wildnis) GARD.wildnis = GARD.wildnis.map((w) => [r2w(w[0] + dx), r2w(w[1] + dz), w[2]]);
  if (ZUG && GARD.zug) { const W = ZUG.s === 'W'; GARD.zug = { a: r2w(GARD.zug.a + (W ? dz : dx)), i: r2w(GARD.zug.i + (W ? dx : dz)) }; }
  if (GARD.paths) GARD.paths = GARD.paths.map(wege || ((p) => [p[0] + dx, p[1] + dz].concat(p.slice(2))));
};
// letzter Abschnitt fertig: Das Grundstück wächst um den Streifen, alles Vorhandene bleibt an seinem Ort. Gibt die Verschiebung des Bezugspunkts zurück.
const landDazu = () => {
  const E = landDef(), L = GARD.lawn, alt = { w: L.w, d: L.d };
  const quer = E.seite === 'O' || E.seite === 'W'; if (quer) L.w = Math.min(LANDW, Math.round((L.w + E.m) * 10) / 10); else L.d = Math.min(LANDD, Math.round((L.d + E.m) * 10) / 10);
  const dw = L.w - alt.w, dd = L.d - alt.d;
  const dx = E.seite === 'O' ? -dw / 2 : dw / 2, dz = E.seite === 'S' ? -dd / 2 : dd / 2;
  if (GEL.bach && E.seite === 'O') GARD.ost = Math.max(1.1, (GARD.ost || OST0) + dw); if (landT3()) GARD.land.t3 = dd; landSchieben(dx, dz);
  if (landMal() > 1) { GARD.land.mal = (GARD.land.mal || 0) + 1; if (GARD.land.mal < landMal()) GARD.land.n = 0; }
  GARD.land.w = Math.max(GARD.land.w, L.w); GARD.land.d = Math.max(GARD.land.d, L.d);
  return [dx, dz];
};

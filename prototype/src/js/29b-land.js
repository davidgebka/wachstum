// ---------- Grundstück erweitern (Etappe F6, Punkt 17): neues Land kostet Arbeit ----------
// REG.erweiterung sagt, welches Land in der Region dazukommt: { n, t, seite: 'O' | 'N', m (Meter), bild, schritte: [[Regel, Arbeitstage, Name], …] }.
// Süddeutschland bekommt den Nachbarstreifen im Osten, Japan das Land jenseits des Bachs, Ligurien eine dritte Terrasse im Norden.
// Die Arbeit läuft Abschnitt für Abschnitt über die Baustelle (GARD.build, k: 'land'), der Streifen verändert sich nach jedem Abschnitt.
// GARD.land = { n: fertige Abschnitte, w, d: so groß darf das Grundstück sein, t3: Tiefe der dritten Terrasse }
const LANDZAHL = 4, LANDW = 32, LANDD = 24; // Abschnitte; größte Breite und Länge nach einer Erweiterung
const T3H = 0.6, T3TIEF = 1; // dritte Terrasse: Höhe über der zweiten, Länge ihrer Treppe
const landDef = () => REG.erweiterung || null;
const landStand = () => (GARD.land && GARD.land.n) || 0;
const landFertig = () => !landDef() || landStand() >= LANDZAHL;
const landOffen = () => !landFertig() && (gartenJahr() >= 2 || landStand() > 0 || !!(PROFILE && PROFILE.unlocks && PROFILE.unlocks.allFree)); // nach der ersten Saison
const t3Tiefe = (g) => ((g || GARD).land && (g || GARD).land.t3) || 0;
// so groß darf das Grundstück ohne neue Arbeit sein: der Startgarten oder was man schon hat
const sanLand = (g, d) => {
  const o = g.land && typeof g.land === 'object' ? g.land : {}, n = landDef() ? Math.round(fin(o.n, 0, LANDZAHL, 0)) : 0;
  g.land = { n, w: Math.max(g.lawn.w, d.lawn.w, fin(o.w, 3, LANDW, 0)), d: Math.max(g.lawn.d, d.lawn.d, fin(o.d, 3, LANDD, 0)) };
  if (n === LANDZAHL && landDef().seite === 'N' && o.t3) g.land.t3 = fin(o.t3, 2, 6, landDef().m);
};
// alles, was im Garten steht, um dx, dz verschieben (der Bezugspunkt liegt in der Mitte des Grundstücks); fest: Dinge, die nicht mitgehen
const schieben = (dx, dz, wege) => {
  GARD.beds.concat(GARD.trees, GARD.wald || [], GARD.deko || [], GARD.nutz || [], [GARD.build && GARD.build.nutz, GARD.heap, GARD.heap2, GARD.pond, GARD.bath, GARD.dogCorner, GARD.scare, GARD.tankAt, jpHof() ? null : GARD.shed]).filter(Boolean).forEach((o) => { o.x += dx; o.z += dz; }); vorhSchieb(dx, dz);
  if (GARD.paths) GARD.paths = GARD.paths.map(wege || ((p) => [p[0] + dx, p[1] + dz].concat(p.slice(2))));
};
// letzter Abschnitt fertig: Das Grundstück wächst um den Streifen, alles Vorhandene bleibt an seinem Ort. Gibt die Verschiebung des Bezugspunkts zurück.
const landDazu = () => {
  const E = landDef(), L = GARD.lawn, alt = { w: L.w, d: L.d };
  if (E.seite === 'O') L.w = Math.min(LANDW, L.w + E.m); else L.d = Math.min(LANDD, L.d + E.m);
  const dw = L.w - alt.w, dd = L.d - alt.d;
  if (jpHof()) landRuecken(dw, 0); else { if (E.seite === 'N') GARD.land.t3 = dd; schieben(-dw / 2, dd / 2); }
  GARD.land.w = Math.max(GARD.land.w, L.w); GARD.land.d = Math.max(GARD.land.d, L.d);
  return [-dw / 2, dd / 2];
};

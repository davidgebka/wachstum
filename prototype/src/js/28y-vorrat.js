// ---------- Durch den Schneewinter (Roadmap S4, Tōhoku): Regeln und Stand; Bedienung in 85z9-vorrat.js ----------
// REG.vorrat = { n, t, von, bis: erster und letzter Wintertag, stufen: [[Tage, bis wohin das reicht, ein Satz]], platz: { art: [Name, Satz] }, say }.
// Was haltbar gemacht ist (REG.haltbar, 28f-haltbar.js), reicht je Portion s.mahl Wintertage. Jeden Wintertag isst das Haus davon, reihum vom größten Vorrat.
// Maß: Wintertage mit eigenem Essen, das beste Jahr zählt. Grenze: Platz je Art (Vordach, Fässer, Schnee) und trockene Tage; der Platz lässt sich ausbauen.
// Reicht der Vorrat nicht, gibt es Gekauftes, verloren geht nichts. Was übrig bleibt, hält bis zum nächsten Winter.
// GARD.vorrat = { w: Winter (Jahr seines Dezembers), n: Tage in diesem Winter, b: bester Winter, o: angebrochene Portion, r: Tage darin, p: { art: zusätzliche Plätze } }
const PLATZMAX = 2, PLATZPLUS = 2; // Ausbauten je Art und Plätze je Ausbau
const vorratAn = () => !!REG.vorrat && !!REG.haltbar, vorratNeu = () => ({ w: 0, n: 0, b: 0, o: '', r: 0, p: {} }), vorratV = () => GARD.vorrat || (GARD.vorrat = vorratNeu());
const sanVorrat = (g) => {
  if (!vorratAn()) { delete g.vorrat; return; } const v = g.vorrat; if (!v || typeof v !== 'object') { delete g.vorrat; return; } const L = winterLang(), z = (x, m) => Math.round(fin(x, 0, m, 0)), p = {};
  Object.keys(REG.vorrat.platz).forEach((a) => { const n = z(v.p && v.p[a], PLATZMAX); if (n) p[a] = n; }); const o = haltDef(v.o) ? v.o : '';
  g.vorrat = { w: z(v.w, 2200), n: z(v.n, L), b: Math.max(z(v.b, L), z(v.n, L)), o, r: o ? z(v.r, 60) : 0, p };
};
const winterLang = () => 366 - REG.vorrat.von + REG.vorrat.bis;
const winterVon = (y, d) => (d >= REG.vorrat.von ? y : d <= REG.vorrat.bis ? y - 1 : null); // welcher Winter; null außerhalb
const haltMax = (art) => HALTMAX + (vorratAn() ? PLATZPLUS * (vorratV().p[art] || 0) : 0);
const vorratTage = () => vorratV().r + Object.keys(st.glas || {}).reduce((s, id) => s + (haltDef(id) && haltDef(id).mahl ? haltDef(id).mahl * st.glas[id] : 0), 0);
const vorratNaechst = () => Object.keys(st.glas || {}).filter((id) => haltDef(id) && haltDef(id).mahl && st.glas[id] > 0).sort((a, b) => st.glas[b] * haltDef(b).mahl - st.glas[a] * haltDef(a).mahl)[0];
ZWECK.vorrat = { an: vorratAn, san: sanVorrat, akt: ['vorrat', 'platz'] };

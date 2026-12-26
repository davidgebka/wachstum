// ---------- Gartenteich (Roadmap Phase 6.2): Modell ----------
// GARD.pond = { x, z, size, kind: 'natur' | 'fisch', y, d (angelegt), ky, kd (Art zuletzt gewählt), fountain }
// Naturteich: Grasfrösche und Bergmolche wandern im Frühjahr ein (Laichzeit März/April). Ein Teich, der vor Ende März
// fertig ist, bekommt im selben Frühjahr die ersten Tiere, voll besiedelt ist er ein Jahr später. Frösche und Molche
// fressen Nacktschnecken und ihre Eier: bis zu einem Viertel weniger Schneckenschaden (Größenordnung, wie beim Igel).
// Fischteich: Goldfische fressen Laich und Kaulquappen, Amphibien bleiben fast aus. Füttern ist nur zum Ansehen nötig;
// zu viel Futter (mehr als drei Gaben in einer Woche) düngt das Wasser, an heißen Tagen wachsen dann Algen.
// Mehrere Teiche: GARD.pond ist der erste, GARD.ponds die weiteren (höchstens TEICHMAX zusammen), jeder mit eigener Kennung (id, beim ersten 'pond').
// So verträgt sich ein Fischteich mit Fröschen: Im Naturteich daneben laichen sie ungestört. Die Helfer (teiche, teichId, teichVon) stehen in 30-garten.js.
const POND = { klein: [1.4, 1.0], mittel: [2.0, 1.4], gross: [2.6, 1.8] };
const pondWD = (p) => POND[(p || GARD.pond || {}).size] || POND.mittel;
// Besiedlung durch Amphibien 0–1 am Tag d des laufenden Jahres
const pondAmph = (d, p) => {
  if (!p) return teiche().reduce((s, q) => Math.max(s, pondAmph(d, q)), 0); // der ganze Garten: Es zählt der am besten besiedelte Teich
  const y0 = p.kind === 'natur' ? p.ky : p.y, d0 = p.kind === 'natur' ? p.kd : p.d;
  const first = y0 + (d0 <= 80 ? 0 : 1); // erstes Frühjahr mit Laich
  let a = st.year < first ? 0 : st.year === first ? (d >= seas('teichBewuchsVon') ? 0.5 : 0) : st.year === first + 1 && d < seas('teichBewuchsVon') ? 0.5 : 1;
  if (st.year === y0 && d < d0) a = 0;
  return a * (p.kind === 'fisch' ? 0.15 : 1);
};
const pondSlug = (d) => 0.25 * pondAmph(d);
// Algen 0–1 je Tag: Futter im Überfluss und Hitze lassen sie wachsen, ein Springbrunnen bringt Sauerstoff und bremst sie
const pondSim = (p) => {
  const a = new Float32Array(367); if (!p) return a;
  const feeds = actsOf('fishfeed', teichId(p), st.year).map((e) => e.d); let v = 0;
  for (let d = 1; d <= 366; d++) {
    const live = st.year > p.y || d >= p.d, f7 = feeds.filter((x) => x <= d && d - x < 7).length, hot = WX.tmax[d] > 25 ? 1 : WX.tmax[d] > 20 ? 0.4 : 0;
    v = !live ? 0 : Math.max(0, Math.min(1, v * 0.93 + 0.03 * Math.max(0, f7 - 3) + 0.012 * hot * (p.kind === 'fisch' ? 1 : 0.4) * (f7 > 3 || p.kind === 'fisch' ? 1 : 0.3) - (fountainOn(d) ? 0.015 : 0)));
    a[d] = v;
  }
  return a;
};
const pondAlg = (p, d) => { const a = SIM && SIM.teich ? SIM.teich[teichId(p)] : null; return a ? a[dI(d)] || 0 : 0; };

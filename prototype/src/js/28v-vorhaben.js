// ---------- Vorhaben der Figur (Etappe M): was sie beim Zuschauen selbst baut und umstellt; Verhalten in 91c-vorhaben.js ----------
// GARD.vorh = { now: { k, x, z, id, g, y, d, n } | null, frage: wie now, log: [{ k, x, z, ox, oz, id, y, d }], nein: { k: Jahr }, ruhe: Tagnummer }
// frage: Vorschlag in „Mithilfe“, wartet auf Ja, Später oder Nein; u: beim Zuschauen entstanden, noch nicht im Bericht gezeigt
// now: Platz, Grund, Beginn und gearbeitete Tage n; log: fertig, mit dem alten Platz (ox, oz) zum Zurücknehmen; nein: angehalten oder zurückgenommen, dieses Jahr nicht noch einmal
const VORHK = ['bank', 'sitz', 'wasser', 'tonne500', 'beet', 'beetUm', 'kompost', 'schale', 'nest', 'teich', 'hecke', 'tier', 'land', 'glas', 'hoch', 'tisch'], VORHLOG = 12;
const tagNr = (y, d) => y * 365 + Math.floor(d);
const sanVorh = (g) => {
  const V = g.vorh; if (!V || typeof V !== 'object') { delete g.vorh; return; }
  const eins = (o) => { if (!o || !VORHK.includes(o.k) || !Number.isFinite(o.x) || !Number.isFinite(o.z)) return null;
    const r = { k: o.k, x: fin(o.x, -16, 16, 0), z: fin(o.z, -16, 16, 0), y: Math.round(fin(o.y, 2000, 2200, 2026)), d: Math.round(fin(o.d, 1, 366, 1)) };
    if (typeof o.id === 'string') r.id = o.id.replace(/[^\w-]/g, '').slice(0, 24); if (Number.isFinite(o.ox) && Number.isFinite(o.oz)) { r.ox = fin(o.ox, -16, 16, 0); r.oz = fin(o.oz, -16, 16, 0); }
    if (o.g) r.g = cleanTxt(o.g, 140); if (o.u) r.u = 1; if (o.n) r.n = Math.round(fin(o.n, 0, 20, 0)); return r; };
  const nein = {}; VORHK.forEach((k) => { if (V.nein && Number.isFinite(V.nein[k])) nein[k] = V.nein[k]; });
  g.vorh = { now: eins(V.now), frage: eins(V.frage), log: (Array.isArray(V.log) ? V.log : []).map(eins).filter(Boolean).slice(-VORHLOG), nein, ruhe: fin(V.ruhe, 0, 1e6, 0) };
};
// Wächst das Grundstück, wandert der Bezugspunkt: gemerkte Plätze gehen mit
const vorhSchieb = (dx, dz) => { const V = GARD.vorh; if (V) [V.now, V.frage].concat(V.log).forEach((o) => { if (!o) return; o.x += dx; o.z += dz; if (o.ox != null) { o.ox += dx; o.oz += dz; } }); };

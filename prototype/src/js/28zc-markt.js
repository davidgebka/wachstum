// ---------- Das Boot zum Markt (REG.markt): Regeln und Stand; Bedienung in 85zc-markt.js ----------
// Zweck der Ernte: Was der Garten hergibt, fährt mit dem Boot zum Markt und wird getauscht. Kein Geld: Gezählt wird in Körben.
// REG.markt = { n, t, alle: Tage von Markt zu Markt, platz: Körbe im Boot, waren: { id: { n, preis: Körbe je Stück, t, frei: [[Stück, Kennung]] } }, stufen }
// Maß: getauschte Körbe über alle Jahre. Grenze: der Platz im Boot und der Kanal. Ist er verschlammt, liegt das Boot nicht mehr so tief und trägt weniger.
// Wer einen Markttag auslässt, verliert nichts: Das Boot bleibt beladen. GARD.markt = { L: [[Kultur, Körbe]], z: gewünschte Ware, g: Guthaben in Körben, w: { Ware: Stück }, n: Körbe, f: Fahrten, bl: Tagnummer des letzten Blumenschnitts }
const STRAUSS = 'blumen', BLUMENJE = 4; // vier blühende Felder geben einen Korb Schnittblumen, einmal je Markt
const marktAn = () => !!REG.markt && !!KAN, marktV = () => GARD.markt || (GARD.markt = { L: [], z: Object.keys(REG.markt.waren)[0], g: 0, w: {}, n: 0, f: 0, bl: 0 });
const korbKg = (k) => { const y = YLD[k] || 0.3; return y >= 2 ? 2 : y >= 0.6 ? 1 : y >= 0.25 ? 0.5 : 0.2; }; // Kilo in einem Korb, nach dem üblichen Ertrag gerundet
const marktDa = (k) => k === STRAUSS || !!(CROP[k] || OBST[k] || NM2[k]);
const sanMarkt = (g) => {
  if (!marktAn()) { delete g.markt; return; } const m = g.markt; if (!m || typeof m !== 'object') { delete g.markt; return; } const W = REG.markt.waren; let frei = REG.markt.platz; const w = {};
  const L = (Array.isArray(m.L) ? m.L : []).filter((e) => Array.isArray(e) && typeof e[0] === 'string' && marktDa(e[0]) && e[1] >= 1).map(([k, n]) => { const q = Math.min(frei, Math.round(fin(n, 1, 99, 1))); frei -= q; return [k, q]; }).filter((e) => e[1] > 0);
  Object.keys(W).forEach((k) => { const n = Math.round(fin(m.w && m.w[k], 0, 9999, 0)); if (n) w[k] = n; });
  g.markt = { L, z: W[m.z] ? m.z : Object.keys(W)[0], g: Math.round(fin(m.g, 0, 99, 0)), w, n: Math.round(fin(m.n, 0, 1e5, 0)), f: Math.round(fin(m.f, 0, 1e5, 0)), bl: Math.round(fin(m.bl, 0, 1e6, 0)) };
};
const marktLad = () => marktV().L.reduce((s, e) => s + e[1], 0);
const marktPlatz = (d) => { const v = kanalZu(d); return Math.max(2, Math.round(REG.markt.platz * (v <= KANALTRUEB ? 1 : 1 - 0.6 * (v - KANALTRUEB) / (1 - KANALTRUEB)))); };
const marktIn = (d) => { const a = REG.markt.alle, r = tagNr(st.year, d) % a; return r ? a - r : 0; }; // Tage bis zum nächsten Markttag
ZWECK.markt = { an: marktAn, san: sanMarkt, akt: ['laden', 'markt'] };

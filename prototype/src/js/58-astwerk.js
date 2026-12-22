// ---------- Astwerk der Obstbäume (Etappe F6, #5) ----------
// Aus den fünf Astgruppen des Modells (45-baum.js) werden einzelne Äste, wie man sie beim Schneiden sieht: Stammverlängerung und drei Leitäste,
// daran Seitenäste nach außen und kurzes Fruchtholz; dazu, was weg soll: Konkurrenztrieb, Wasserschosse, nach innen wachsende Triebe, altes,
// hängendes Fruchtholz. Der Baum im Garten (60-szene.js) und das Schnittfenster (81b-schnitt.js) zeichnen dieselbe Liste, darum bleibt jeder
// Schnitt an beiden zu sehen. Jedes Stück: { a, b: Anfang und Ende im Baum, r: Halbmesser, art, g: Astgruppe, k: Schnitt, der es entfernt }.
const vPlus = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l], vNorm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const astDir = (g) => { const a = g.a * Math.PI / 180, z = g.az * Math.PI / 180; return [Math.sin(a) * Math.sin(z), Math.cos(a), -Math.sin(a) * Math.cos(z)]; };
const ABLEIT = 0.78; // hier sitzt der flachere Seitenast, auf den man ableitet (gleiche Zahl wie die Kürzung im Modell)
const innenZahl = (g) => (g.d > 0.85 ? Math.min(4, 1 + Math.ceil((g.d - 0.85) / 0.25)) : 0), altZahl = (g) => (g.fw > 5 ? (g.fw > 8 ? 3 : 2) : 0);
const astwerk = (t, G, d) => {
  const stem = ulOf(t.art, t.ul).stem, B = [0, stem, 0], out = [], heute = new Set(TACTS.filter((e) => e.t === 'cut' && e.tr === t.id && e.y === st.year && e.d === d).map((e) => e.k + e.g));
  G.forEach((g, i) => {
    if (g.L <= 0.03) return;
    const D = astDir(g), r = astR(t, g, i), at = (f) => vPlus(B, D, g.L * f), rf = (f) => r * (1 - 0.55 * f);
    const quer = vNorm(Math.abs(D[1]) > 0.98 ? [1, 0, 0] : [D[2], 0, -D[0]]), zu = (art, f, dir, l, rr, k) => out.push({ a: at(f), b: vPlus(at(f), vNorm(dir), l), r: rr, art, g: i, k });
    if (i === 4) { out.push({ a: B, b: at(1), r, art: 'konkurrenz', g: 4, k: 'comp' }); return; }
    const lang = g.L > 0.5;
    out.push({ a: B, b: at(lang ? ABLEIT : 1), r, art: 'leit', g: i, k: 'kopf' });
    if (lang) out.push({ a: at(ABLEIT), b: at(1), r: rf(ABLEIT), art: 'spitze', g: i, k: 'ableit' });
    // Seitenäste: wechselnd links und rechts, nach oben kürzer (der Baum bleibt unten breiter als oben)
    if (lang) [[0.34, 1], [0.56, -1], [ABLEIT, 1]].forEach(([f, s], n) => zu('seite', f, [D[0] * 0.7 + quer[0] * s * 0.8, D[1] * 0.55 + 0.12, D[2] * 0.7 + quer[2] * s * 0.8], g.L * (0.4 - 0.09 * n), rf(f) * 0.5));
    // Fruchtholz: junge kurze Spieße bleiben, altes hängt durch
    const alt = altZahl(g);
    [0.45, 0.66, 0.88].forEach((f, n) => { const s = n % 2 ? 1 : -1; if (n < alt) { if (!heute.has('verj' + i)) { const m = [quer[0] * s, 0.1, quer[2] * s]; zu('alt', f, m, 0.13 + 0.05 * g.L, 0.011, 'verj'); const e = out[out.length - 1].b; out.push({ a: e, b: vPlus(e, vNorm([quer[0] * s * 0.5, -1, quer[2] * s * 0.5]), 0.16 + 0.05 * g.L), r: 0.008, art: 'alt', g: i, k: 'verj' }); } } else if (g.fw > 1) zu('spiess', f, [quer[0] * s, 0.5, quer[2] * s], 0.09, 0.006); });
    // nach innen, quer durch die Krone
    if (!heute.has('inw' + i)) for (let n = 0; n < innenZahl(g); n++) { const f = 0.42 + 0.13 * n, s = n % 2 ? 0.45 : -0.45; zu('innen', f, i ? [-D[0] + quer[0] * s, 0.45, -D[2] + quer[2] * s] : [n % 2 ? 0.8 : -0.8, 0.7, n < 2 ? 0.6 : -0.6], Math.min(0.55, g.L * 0.42), 0.012, 'inw'); }
    // Wasserschosse stehen senkrecht auf dem Holz
    for (let n = 0; n < Math.min(Math.round(g.ws), 5); n++) zu('schoss', 0.3 + 0.13 * n, [0.09 * (n % 2 ? 1 : -1), 1, 0.05 * (n % 3 - 1)], 0.34 + 0.09 * (n % 2) + 0.03 * g.ws, 0.011, 'ws');
  });
  return out;
};
// Schnittstellen dieses Jahres: helle Wunden, die bis zum Jahresende am Baum zu sehen sind
const astR = (t, g, i) => Math.max(0.012, Math.min(0.16, 0.035 + 0.009 * t.s.age) * (i === 0 ? 0.7 : i === 4 ? 0.45 : 0.55) * Math.min(1, 0.4 + g.L));
const schnittstellen = (t, G, d) => {
  const stem = ulOf(t.art, t.ul).stem, out = [];
  TACTS.forEach((e) => {
    if (e.t !== 'cut' || e.tr !== t.id || e.y !== st.year || e.d > d || e.k === 'bind') return;
    (e.g == null || e.g < 0 ? G.map((_, i) => i).filter((i) => i !== 4) : [e.g]).forEach((i) => {
      const g = G[i]; if (!g) return; if (e.k === 'comp') { out.push({ p: [0.04, stem + 0.06, 0], r: 0.035, d: e.d, k: e.k, g: i }); return; } if (g.L <= 0.05) return;
      const D = astDir(g), f = { ws: [0.3, 0.56], inw: [0.42, 0.55], verj: [0.45, 0.66], ableit: [1], kopf: [1] }[e.k] || [];
      // seitlich auf der Rinde, abwechselnd links und rechts; am Ende des Asts sitzt die Wunde auf der Schnittfläche
      const quer = vNorm(Math.abs(D[1]) > 0.98 ? [1, 0, 0] : [D[2], 0, -D[0]]), r = astR(t, g, i);
      f.forEach((q, n) => out.push({ p: q === 1 ? vPlus([0, stem, 0], D, g.L) : vPlus(vPlus([0, stem, 0], D, g.L * q), quer, r * (1 - 0.45 * q) * (n % 2 ? -1 : 1)), r: q === 1 ? r * 0.5 : 0.022, d: e.d, k: e.k, g: i }));
    });
  });
  return out;
};

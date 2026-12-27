// ---------- Feste und Geschichte des Gartens: Regeln und Spielstand (Bedienung: 88c-feste.js, 88d-geschichte.js; Bild: 67t2-festbau.js) ----------
// st.fest = { Fest: Jahr, in dem man etwas mitgebracht hat } · st.festK = [Jahr, Tag] Festkleidung an · st.festRuh: bei großen Festen langsamer
const FESTE = REG.feste || [], FESTVOR = 4; // so viele Tage vorher kündigt die Figur ein Fest an
const festN = (f) => f.n.replace(/ \(.*\)$/, '').replace(/,.*$/, '');
const sanFest = (s) => {
  const o = {}, v = s.fest; if (v && typeof v === 'object') FESTE.forEach((f) => { const y = +v[festN(f)]; if (y >= 1000 && y <= 2200) o[festN(f)] = Math.round(y); }); s.fest = o; s.festRuh = s.festRuh !== false;
  const k = s.festK; s.festK = Array.isArray(k) && k.length === 2 && k.every(Number.isFinite) ? k : null;
};
// REG.geschichte erzählt die vier Kapitel (REG.chapters) entlang der vier Stufen des Gartenziels. st.gesch = { k: abgeschlossene Kapitel, an: angekündigte Kapitel,
// p: { Kapitel: Bild }, j: { Jahr: Sommerbild } }. Kapitel 1 bis 3 enden, sobald ihre Stufe erreicht ist, das vierte am großen Fest danach.
const geschMax = () => Math.max(4, (REG.geschichte && Array.isArray(REG.geschichte.kapitel) && REG.geschichte.kapitel.length) || 4);
const geschStufe = (gs) => {
  if (!REG.geschichte) return 0;
  if (typeof tischAn === 'function' && tischAn()) return blockStufe();
  const ch = REG.chapters || [], gO = gs || (typeof st !== 'undefined' && st && st.goals) || {}, maxK = geschMax();
  let n = 0; for (let i = 0; i < maxK; i++) { const g = (ch[i] && ch[i][1]) || []; if (g.length && g.filter((id) => gO[id]).length >= Math.max(1, Math.ceil(g.length / 2))) n = i + 1; else break; } return n;
};
const sanGesch = (s) => {
  const g = s.gesch, maxK = geschMax(), bild = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => /^\d{1,4}$/.test(k) && typeof v === 'string' && JPIC.test(v) && v.length < 40000).slice(-5));
  const k = g && Number.isFinite(g.k) ? Math.round(fin(g.k, 0, maxK, 0)) : Math.min(maxK - 1, geschStufe(s.goals || {})); // ein Garten von früher steigt dort ein, wo er steht
  s.gesch = { k, an: g && Number.isFinite(g.an) ? Math.round(fin(g.an, 0, maxK, 0)) : k, p: bild(g && g.p), j: bild(g && g.j) };
};

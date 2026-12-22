// ---------- Pflanzen aus anderen Gärten mitnehmen (Etappe F6, #24) ----------
// Was klimatisch passt, steht im Paket (REG.gaeste): Kultur → [von, bis] Saatfenster hier, Obstbaum → 1, oder ein Satz, warum es nicht geht.
// st.mit = { Kultur oder Obstart: Herkunft }. Mitgenommenes bleibt, auch wenn der andere Garten später gelöscht wird.
const gastPasst = (k) => { const g = (REG.gaeste || {})[k]; return g === 1 || Array.isArray(g); };
const gastEinrichten = (k) => { const g = REG.gaeste[k]; if (Array.isArray(g)) WIN[k] = g.slice(); };
const sanMit = (s) => {
  const m = s.mit; s.mit = {}; if (!m || typeof m !== 'object' || Array.isArray(m)) return;
  Object.keys(m).slice(0, 60).forEach((k) => { if ((CROP[k] || OBST[k]) && gastPasst(k) && REGIONS[m[k]]) { s.mit[k] = m[k]; gastEinrichten(k); } });
};
const kultListe = () => REG.crops.concat(Object.keys(st.mit || {}).filter((k) => CROP[k] && !REG.crops.includes(k)));
const baumArten = () => REG.trees.concat(Object.keys(st.mit || {}).filter((k) => OBST[k] && !REG.trees.includes(k)));

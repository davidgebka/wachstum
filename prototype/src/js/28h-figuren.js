// ---------- Freundschaftsbuch: alle bisherigen Figuren (Etappe F7, R2-3.2) ----------
// Liegt im Profil (gilt für alle Gärten): st.figs = [{ id, c: Aussehen und Name, r: Region, y: Gartenjahr }], st.figId = wer gerade gärtnert.
// Aussehen ändern ändert die Figur im Buch; eine neue Figur kommt nur über „Neue Figur“ dazu.
const FIGMAX = 24;
const figSync = () => {
  if (!st.chr) return; const c = Object.assign({}, st.chr); let e = st.figs.find((f) => f.id === st.figId);
  if (!e) { if (st.figs.length >= FIGMAX) return; e = { id: 1 + Math.max(0, ...st.figs.map((f) => f.id)), r: REGK, y: st.year }; st.figs.push(e); st.figId = e.id; }
  e.c = c;
};
const sanFigs = (s) => {
  const ids = new Set();
  s.figs = (Array.isArray(s.figs) ? s.figs : []).filter((f) => f && Number.isInteger(f.id) && f.id > 0 && !ids.has(f.id) && ids.add(f.id) && f.c && typeof f.c === 'object' && !Array.isArray(f.c)).slice(0, FIGMAX)
    .map((f) => ({ id: f.id, c: Object.assign(sanChr(f.c), typeof f.c.hat === 'string' && /^[a-z0-9_-]{1,24}$/i.test(f.c.hat) ? { hat: f.c.hat } : {}), r: REGIONS[f.r] ? f.r : 'sued', y: Number.isFinite(+f.y) ? Math.max(2000, Math.min(2300, Math.round(+f.y))) : s.year }));
  s.figId = s.figs.some((f) => f.id === s.figId) ? s.figId : 0;
};

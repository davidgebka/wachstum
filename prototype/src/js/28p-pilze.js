// ---------- Wildpilze: Wachstum, Entdeckung & Speicherung (00-neu-pilze.js, 68e-pilze-bild.js) ----------
// Keine Vergiftungs-Mechanik: Pilze wachsen ökologisch passend zu Region, Jahreszeit, Feuchte und Partnerbaum.
const pilzFuerRegion = () => { const L = Array.isArray(REG.pilze) ? REG.pilze : []; return PILZ_ARTEN.filter((p) => L.includes(p.id)); };
const pilzEssbarWort = (e) => (e === 'toedlich' ? 'tödlich giftig' : e === 'giftig' ? 'giftig' : 'essbar');
// Prüft, ob ein Partnerbaum im Garten steht (optional: manche Pilze erscheinen auch am feuchten Gehölz-/Rasenrand)
const pilzBaumOrt = (p, i) => {
  if (p.baum && typeof waldListe === 'function') {
    const w = waldListe().find((t) => t.k === p.baum);
    if (w) { const a = (i * 2.1 + 0.7) % 6.28; return { x: w.x + Math.cos(a) * 0.65, z: w.z + Math.sin(a) * 0.65 }; }
  }
  const L = typeof LAWN !== 'undefined' && LAWN ? LAWN : { x: 0, z: 0, w: 8, d: 6 };
  const ang = ((p.id.charCodeAt(0) * 1.37 + i * 2.19) % 6.28);
  return { x: L.x + Math.cos(ang) * Math.min(2.6, L.w * 0.36), z: L.z + Math.sin(ang) * Math.min(1.9, L.d * 0.32) };
};
const pilzAktiv = (p, d) => {
  if (!Array.isArray(REG.pilze) || !REG.pilze.includes(p.id)) return false;
  const v = jt(p.von, 'a'), b = jt(p.bis, 'a');
  const inWin = v <= b ? (d >= v && d <= b) : (d >= v || d <= b);
  if (!inWin) return false;
  const dd = dI(d);
  let r7 = 0; for (let q = Math.max(1, dd - 6); q <= dd; q++) r7 += (WX.rain[q] || 0);
  return r7 >= 2 || (WX.hum[dd] || 0) >= 3 || p.e === 'essbar';
};
const pilzEntdeckt = (id) => {
  const p = PILZ_ARTEN.find((x) => x.id === id); if (!p) return '';
  st.pilze = st.pilze || {};
  const neu = !st.pilze[id];
  if (neu) {
    st.pilze[id] = [st.year, Math.floor(st.day)];
    if (typeof toast === 'function') toast('Neu im Pilzbuch: ' + p.n + ' (' + p.l + ') · ' + pilzEssbarWort(p.e), () => naturBuch('pilze'), 'Ansehen', 6000);
    if (typeof save === 'function') save();
  }
  return p.n + ' (' + p.l + ' · ' + pilzEssbarWort(p.e) + '): ' + p.t;
};

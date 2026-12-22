// ---------- Ernte haltbar machen (Etappe F6, #16) ----------
// Was eine Region trocknet, wo und wann, steht im Paket (REG.haltbar); ohne das Feld gibt es dort keine Verarbeitung.
// st.darre = laufende Trocknungen { id, p: Trockentage bisher, y, d: zuletzt gerechnet, s: Tage seit Beginn }, st.glas = fertige Portionen je Sache,
// st.verbr = { y, k: { Kultur: kg } }: was aus dem Korb dieses Jahres schon verarbeitet ist. Wirkt nur auf Vorrat und Rezepte, nicht auf die Rechnung.
const HALTMAX = 2; // so viele Trocknungen passen gleichzeitig hin
const haltDef = (id) => (REG.haltbar ? REG.haltbar.sachen.find((s) => s.id === id) || null : null);
const haltZeit = (s, d) => (s.von <= s.bis ? d >= s.von && d <= s.bis : d >= s.von || d <= s.bis);
// Trockentage an einem Tag: in der Sonne zählen Wärme und Regen, unter dem Dach nur, wie feucht die Luft ist. Kaltes (Kaki, Rettich) braucht kühle Luft.
const haltTag = (s, rain, tmax) => {
  if (REG.haltbar.ort === 'sonne') return rain >= 1 ? -0.7 : Math.max(0.1, Math.min(1.1, (tmax - 10) / 15)) * (rain > 0.2 ? 0.4 : 1);
  return (rain >= 5 ? 0.3 : rain >= 1 ? 0.6 : 1) * (s.kalt && tmax > 18 ? 0.3 : 1);
};
const sanHalt = (s) => {
  const ganz = (v, a, b, d) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, Math.round(+v))) : d), zahl = (v, b) => (Number.isFinite(+v) ? Math.max(-9, Math.min(b, +v)) : 0);
  s.darre = (Array.isArray(s.darre) ? s.darre : []).filter((e) => e && haltDef(e.id)).slice(0, HALTMAX).map((e) => ({ id: e.id, p: zahl(e.p, 400), y: ganz(e.y, 2000, 2200, s.year), d: ganz(e.d, 1, 366, 1), s: ganz(e.s, 0, 999, 0) }));
  const g = s.glas; s.glas = {}; if (g && typeof g === 'object' && !Array.isArray(g)) Object.keys(g).slice(0, 40).forEach((k) => { if (/^[a-z_]{2,20}$/.test(k) && +g[k] > 0) s.glas[k] = ganz(g[k], 1, 999, 1); });
  const v = s.verbr; s.verbr = { y: s.year, k: {} }; if (v && v.y === s.year && v.k && typeof v.k === 'object') Object.keys(v.k).slice(0, 60).forEach((k) => { if (/^[A-Za-z]{1,2}$/.test(k) && +v.k[k] > 0) s.verbr.k[k] = zahl(v.k[k], 9999); });
};

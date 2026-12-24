// ---------- Ernte haltbar machen (Etappe F6, #16) ----------
// Was eine Region haltbar macht, wo und wann, steht im Paket (REG.haltbar); ohne das Feld gibt es dort keine Verarbeitung.
// art je Sache: trocken (Standard), gaer (Milchsäure im Steintopf, das Wetter spielt kaum mit), glas (einkochen, am nächsten Tag abgekühlt), schnee (unter Stroh und Schnee eingegraben).
// st.darre = laufende Trocknungen { id, p: Trockentage bisher, y, d: zuletzt gerechnet, s: Tage seit Beginn }, st.glas = fertige Portionen je Sache,
// st.verbr = { y, k: { Kultur: kg } }: was aus dem Korb dieses Jahres schon verarbeitet ist. Wirkt nur auf Vorrat und Rezepte, nicht auf die Rechnung.
const HALTMAX = 2; // so viele Ladungen passen je Art gleichzeitig hin; mit Ausbau mehr (haltMax in 28y-vorrat.js)
const haltArt = (s) => s.art || 'trocken';
const haltVoll = (s) => (st.darre || []).filter((e) => { const q = haltDef(e.id); return q && haltArt(q) === haltArt(s); }).length >= haltMax(haltArt(s));
const haltDef = (id) => (REG.haltbar ? REG.haltbar.sachen.find((s) => s.id === id) || null : null);
const haltZeit = (s, d) => (s.von <= s.bis ? d >= s.von && d <= s.bis : d >= s.von || d <= s.bis);
// Trockentage an einem Tag: in der Sonne zählen Wärme und Regen, unter dem Dach nur, wie feucht die Luft ist. Kaltes (Kaki, Rettich) braucht kühle Luft.
const haltTag = (s, rain, tmax) => {
  if (s.art === 'glas' || s.art === 'erde') return 1; if (s.art === 'schnee') return tmax < 6 ? 1 : 0.3; // süß wird es nur in der Kälte
  if (s.art === 'gaer') return tmax < 8 ? 0.5 : 1; // im kalten Schuppen gärt es langsamer
  if (REG.haltbar.ort === 'sonne') return rain >= 1 ? -0.7 : Math.max(0.1, Math.min(1.1, (tmax - 10) / 15)) * (rain > 0.2 ? 0.4 : 1);
  if (REG.haltbar.ort === 'glas') return 1; // drinnen am Heizrohr
  return (rain >= 5 ? 0.3 : rain >= 1 ? 0.6 : 1) * (s.kalt && tmax > 18 ? 0.3 : 1);
};
const sanHalt = (s) => {
  const ganz = (v, a, b, d) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, Math.round(+v))) : d), zahl = (v, b) => (Number.isFinite(+v) ? Math.max(-9, Math.min(b, +v)) : 0);
  s.darre = (Array.isArray(s.darre) ? s.darre : []).filter((e) => e && haltDef(e.id)).slice(0, 24).map((e) => ({ id: e.id, p: zahl(e.p, 400), y: ganz(e.y, 2000, 2200, s.year), d: ganz(e.d, 1, 366, 1), s: ganz(e.s, 0, 999, 0) }));
  const g = s.glas; s.glas = {}; if (g && typeof g === 'object' && !Array.isArray(g)) Object.keys(g).slice(0, 40).forEach((k) => { if (/^[a-z_]{2,20}$/.test(k) && +g[k] > 0) s.glas[k] = ganz(g[k], 1, 999, 1); });
  const v = s.verbr; s.verbr = { y: s.year, k: {} }; if (v && v.y === s.year && v.k && typeof v.k === 'object') Object.keys(v.k).slice(0, 60).forEach((k) => { if (/^\p{L}{1,2}$/u.test(k) && +v.k[k] > 0) s.verbr.k[k] = zahl(v.k[k], 9999); });
};

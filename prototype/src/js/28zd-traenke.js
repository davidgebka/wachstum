// ---------- Eine Nacht Wasser: Becken, Tränke und Tropfschläuche (REG.traenke) ----------
// Globale optionale Mechanik (docs/regionen/REGELWERK.md): Ein Becken füllt sich nachts um eine feste Menge.
// Morgens wird das Wasser zwischen Beeten und Viehtränke geteilt. Ist die Tränke satt, kommen am nächsten Tag
// Mist und eine helfende Hand. Schläuche werden mit der Zeit undicht; Flicken spart wertvolles Wasser.
// Keine Regionsnamen, kein Verlust bei Mangel (kein Tier stirbt, kein Mensch dürstet).
// REG.traenke = { nacht, beckenMax, beckenGross, wunsch[12], eff: [undicht, dicht], leckTage, stoss: [[von, bis], ...], t }
// GARD.traenke = { y, anteil (0..1 für Tränke), flickD (letzter Flicktag), gross (bool), mist (Liter), koerbe (Geteilte Körbe) }
const TRACT = ['trteil', 'trflick', 'trmist'];
const trAn = () => !!REG.traenke;
const trNeu = () => ({ y: 0, anteil: 0.5, flickD: 1, gross: false, mist: 0, koerbe: 0 });
const trV = () => (GARD.traenke && typeof GARD.traenke === 'object' ? GARD.traenke : trNeu());
const sanTraenke = (g) => {
  if (!trAn()) { delete g.traenke; return; }
  const v = g.traenke;
  if (!v || typeof v !== 'object') { delete g.traenke; return; }
  g.traenke = {
    y: Math.round(fin(v.y, 0, 2200, 0)),
    anteil: fin(v.anteil, 0, 1, 0.5),
    flickD: Math.round(fin(v.flickD, -366, 366, 1)),
    gross: !!v.gross,
    mist: Math.round(fin(v.mist, 0, 5000, 0)),
    koerbe: Math.round(fin(v.koerbe, 0, 999, 0))
  };
};
const trCap = () => { const T = REG.traenke; return T ? (trV().gross ? T.beckenGross : T.beckenMax) : 0; };
// Täglicher Wunsch der Tränke in Litern: REG.traenke.wunsch liegt immer als Jan..Dez vor
const trWunsch = (d = today()) => {
  const T = REG.traenke;
  if (!T) return 0;
  const [, m] = dm(d);
  return T.wunsch[m] || 0;
};
// Letzter Tag, an dem die Schläuche geflickt wurden (im laufenden Jahr oder vom Vorjahr)
const trLetztFlick = (d = today()) => {
  const v = trV();
  let last = v.flickD || 1;
  ACTS.forEach((e) => {
    if (e.t === 'trflick' && (e.y || Y0) === st.year && e.d <= d && e.d > last) last = e.d;
  });
  return last;
};
const trLeck = (d = today()) => {
  const T = REG.traenke;
  if (!T) return false;
  return d - trLetztFlick(d) >= T.leckTage;
};
const trEff = (d = today()) => {
  const T = REG.traenke;
  if (!T) return 1;
  return trLeck(d) ? T.eff[0] : T.eff[1];
};
// Stoßzeit der Herden und Eselkarren (z. B. 10–13 und 16–17 Uhr)
const trStoss = (h) => {
  const T = REG.traenke;
  if (!T) return false;
  return (T.stoss || []).some(([a, b]) => h >= a && h < b);
};
// Tagesrechnung: Wie viel Liter stehen für Tränke und Beete bereit, ist die Tränke satt?
const trTag = (d = today()) => {
  const T = REG.traenke;
  if (!T) return null;
  const v = trV(), cap = trCap(), wunsch = trWunsch(d);
  const start = Math.min(cap, T.nacht);
  const zuTraenke = Math.round(Math.min(wunsch, start * v.anteil));
  const fuerBeete = Math.max(0, start - zuTraenke);
  const satt = wunsch === 0 || zuTraenke >= wunsch * 0.75;
  const halb = wunsch > 0 && zuTraenke >= wunsch * 0.4 && !satt;
  return { cap, start, wunsch, zuTraenke, fuerBeete, satt, halb, leck: trLeck(d), eff: trEff(d), anteil: v.anteil };
};
const trJahr = (y = st.year) => {
  const v = trV();
  let mist = v.mist, flick = v.flickD;
  ACTS.forEach((e) => {
    if ((e.y || Y0) !== y) return;
    if (e.t === 'trmist') mist = Math.min(5000, mist + 40);
    if (e.t === 'trflick') flick = e.d;
  });
  return { mist, flick };
};
const trKurz = () => {
  if (!trAn()) return '';
  const r = trTag(today());
  return r ? `${r.start} l · Tränke ${r.zuTraenke}/${r.wunsch} l · Beete ${r.fuerBeete} l${r.leck ? ' · Schlauch undicht' : ''}` : '';
};
ZWECK.traenke = {
  an: trAn,
  san: sanTraenke,
  akt: TRACT,
  zeile: () => {
    const t = trKurz();
    return t ? `<button class="note" data-act="traenke" style="display:block;width:100%;text-align:left;cursor:pointer;margin:0 0 6px"><strong>Becken &amp; Tränke</strong> · ${t}</button>` : '';
  },
  tag: () => {},
  jahr: (y) => {
    const J = trJahr(y), v = trV();
    GARD.traenke = { y: y + 1, anteil: v.anteil, flickD: Math.max(-30, J.flick - 365), gross: v.gross, mist: J.mist, koerbe: v.koerbe };
  }
};

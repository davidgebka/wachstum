// ---------- Kompost (F6, #34b): grün und braun, Feuchte, Luft, Wärme, Reife ----------
// Ein Haufen mit zwei Sorten Material (Liter): grün (Küche, Gras, Unkraut, frische Reste) und braun (Laub, Stroh, Häcksel, Karton).
// Die Rotte läuft am schnellsten bei etwa halb/halb, feucht wie ein ausgedrückter Schwamm und mit Luft (Umsetzen). Dann erhitzt sie sich.
// Fehler kosten Zeit und Kompost: zu grün oder zu nass fault, zu braun oder zu trocken bleibt liegen. Belegt ist die Richtung, die Zahlen sind geschätzt.
const KP = { k: 0.0062, kueche: 0.6, braunL: 30, wasserL: 20, umAbstand: 14, start: [160, 90, 0.45, 0.6] };
const HAAR = 0.5; // ausgekämmte Tierhaare in Litern (67e-tierpflege.js), hier deklariert damit heapSim beim Laden nie vor der Definition darauf zugreift
// luft = was der Bau ohne Umsetzen hält, regen = Anteil des Regens, der hineinfällt, warm = Dämmung, gaer = gärt luftdicht, wurm = Kompostwürmer
const KPART = {
  latten: { luft: 0.45, regen: 0.7, warm: 0.7, t: 'Luftig. Bei Dauerregen abdecken oder Braunes zugeben.' },
  draht: { luft: 0.6, regen: 1, warm: 0.45, t: 'Viel Luft, trocknet im Sommer schnell aus und bleibt kühler.' },
  thermo: { luft: 0.25, regen: 0.1, warm: 1.4, t: 'Hält die Wärme und rottet im Winter weiter. Braucht Umsetzen und im Sommer Wasser.' },
  miete: { luft: 0.35, regen: 0.45, warm: 0.6, t: 'Die Strohmatte hält Regen ab und Feuchte drin.' },
  bokashi: { luft: 0.3, regen: 0, warm: 0.5, gaer: 1, t: 'Gärt luftdicht: Mischung und Luft sind egal, Umsetzen bringt nichts.' },
  wurm: { luft: 0.6, regen: 0, warm: 0.6, wurm: 1, t: 'Schnell zwischen 12 und 26 °C, ruht bei Kälte. Schafft etwa 150 l auf einmal.' }
};
const HEAPACT = ['turn', 'braun', 'kwasser'];
const heapActs = (y) => { const o = {}; ACTS.forEach((e) => { if (HEAPACT.includes(e.t) && (e.y || Y0) === y) (o[e.d] = o[e.d] || {})[e.t] = 1; }); return o; };
const heapSim = () => {
  if (schlammAn()) return schlammSim(); // Schlamm vom Kanal statt Kompost (28zb-schlamm.js)
  if (!GIBT.kompost) { const L = () => new Float32Array(368); return { raw: L(), mat: L(), buy: 0 }; }
  const h0 = st.heap0 && st.heap0[0] === st.year ? st.heap0 : [st.year].concat(KP.start), F = () => new Float32Array(368), R = F(), M = F(), S = F(), W = F(), L = F(), T = F(), gr = F(), br = F(), use = {}, akt = heapActs(st.year), A = KPART[kompArtK()];
  const baum0 = Math.min(340, jt(251, 'a')); GARD.trees.forEach((t) => { const r = TSIM[t.id]; if (!r) return; const k = 110 * Math.pow(r.geo.R[baum0 - 1] / 1.1, 2); for (let d = baum0; d <= 366; d++) br[d] += k * Math.max(0, r.leaf[d - 1] - r.leaf[d]); }); // Herbstlaub
  const zaeh = F(); let zae = 0; if (waldListe().length) for (let d = 1; d <= 366; d++) { const [a, z] = waldStreu(d); br[d] += a; zaeh[d] = z; } // Laub von Eiche und Walnuss, Nadeln: rottet langsam
  cells.forEach((c) => c.plan.forEach((p) => { const e = Math.min(366, Math.round(endOf(p))); if (RES[p.k] && e >= 1) { gr[e] += 0.55 * RES[p.k]; br[e] += 0.45 * RES[p.k]; } }));
  ACTS.forEach((e) => {
    if ((e.y || Y0) !== st.year || !(e.d >= 1 && e.d <= 366)) return;
    if (e.t === 'ppflege' && (e.b === 'dog' || e.b === 'cat')) gr[e.d] += HAAR; // ausgekämmte Haare (67e-tierpflege.js)
    if (e.t === 'grass' && e.b === 'heap') gr[e.d] += e.l || 0; // Grasschnitt auf den Kompost
    const b = e.t === 'weed' || e.t === 'comp' ? BEDS.find((x) => x.id === e.b) : null; if (!b) return;
    if (e.t === 'weed') gr[e.d] += 2.5 * b.w * b.d * ukBeet(b, e.d - 1); else use[e.d] = (use[e.d] || 0) + 3 * b.w * b.d;
  });
  if (nutzAlle().length) nutzMist(gr, br);
  let raw = h0[1], mat = h0[2], brn = raw * (h0[3] != null ? h0[3] : KP.start[2]), fe = h0[4] != null ? h0[4] : KP.start[3], lu = A.luft, buy = 0;
  for (let d = 1; d <= 366; d++) {
    const a = akt[d] || {}, zuG = KP.kueche * kuecheRest() + gr[d], zuB = br[d] + (a.braun ? KP.braunL : 0);
    fe = (fe * raw + 0.8 * zuG + 0.2 * zuB) / (raw + zuG + zuB); raw += zuG + zuB; brn += zuB; zae += zaeh[d];
    // Wasser: 0,64 m² Grundfläche, der Haufen fasst etwa die Hälfte seines Volumens; was darüber ist, läuft unten ab
    const fas = 0.5 * raw + 30; fe += (0.64 * (WX.rain[d] * A.regen - WX.et0[d] * (A.regen > 0.3 ? 0.55 : 0.3) * Math.min(1, fe * 1.4)) + (a.kwasser ? KP.wasserL : 0)) / fas;
    fe = Math.max(0.05, Math.min(1, fe)); if (fe > 0.65) fe -= 0.12 * (fe - 0.65);
    lu = a.turn ? 1 : A.luft + (lu - A.luft) * 0.975; if (a.turn && fe > 0.65) fe -= 0.1;
    const s = raw > 0 ? brn / raw : 0.5, tm = (WX.tmax[d] + WX.tmin[d]) / 2, B = heapFaktoren(A, s, fe, lu), akv = B.cn * B.fe * B.lu;
    const tk = Math.max(0, tm) + 36 * akv * A.warm * Math.min(1, raw / 350), wk = A.wurm ? (tm < 6 ? 0.1 : tm < 12 ? 0.6 : tm > 28 ? 0.6 : 1.5) * Math.min(1, 150 / Math.max(1, raw)) : 1;
    const k = KP.k * Math.pow(2, (Math.min(28, Math.max(0, tm) + 6 * akv * A.warm) - 10) / 10) * akv * wk * (zae > 1 && raw > 0 ? 1 - 0.45 * Math.min(1, zae / raw) : 1), m = raw * Math.min(0.06, k), f0 = raw > 0 ? 1 - m / raw : 1;
    raw -= m; brn *= f0; zae *= 1 - 0.55 * (1 - f0); mat += (B.faul ? 0.32 : 0.5) * m; // was fault, geht als Gas und Sickersaft verloren
    if (use[d]) { const t = Math.min(mat, use[d]); mat -= t; buy += use[d] - t; }
    R[d] = raw; M[d] = mat; S[d] = s; W[d] = fe; L[d] = lu; T[d] = tk;
  }
  return { raw: R, mat: M, braun: S, feucht: W, luft: L, temp: T, buy };
};
// Bremsen der Rotte, 1 = ideal
const heapFaktoren = (A, s, fe, lu) => ({
  cn: A.gaer ? 1 : s > 0.65 ? Math.max(0.35, 1 - 1.7 * (s - 0.65)) : s < 0.3 ? Math.max(0.5, 1 - 1.5 * (0.3 - s)) : 1,
  fe: A.gaer ? 0.9 : fe < 0.4 ? Math.max(0.15, 1 - 2.4 * (0.4 - fe)) : fe > 0.78 ? Math.max(0.45, 1 - 2.2 * (fe - 0.78)) : 1,
  lu: A.gaer ? 1 : 0.62 + 0.55 * lu, faul: !A.gaer && ((s < 0.25 && lu < 0.65) || (fe > 0.86 && lu < 0.75))
});
// Zustand in Worten und der Handgriff, der hilft: [Schlüssel, Satz, Handgriff]
const heapStand = (d) => {
  const H = SIM.heap, q = dI(d), A = KPART[kompArtK()]; if (!H || !H.temp || H.raw[q] < 25) return ['leer', 'Es liegt kaum etwas im Haufen.', null];
  const s = H.braun[q], fe = H.feucht[q], F = heapFaktoren(A, s, fe, H.luft[q]);
  if (A.gaer) return ['gut', 'Gärt still vor sich hin.', null];
  if (F.faul && s < 0.25) return ['faul', 'Riecht faulig: zu viel Grünes auf einmal. Laub, Stroh oder Karton untermischen.', 'braun'];
  if (F.faul) return ['nass', 'Klatschnass und ohne Luft, er fault. Umsetzen und Braunes dazugeben.', 'turn'];
  if (fe < 0.33) return ['trocken', 'Zu trocken: Die Rotte steht. Eine Kanne Wasser hilft.', 'kwasser'];
  if (s > 0.75) return ['holzig', 'Fast nur Braunes: Es fehlt Stickstoff. Gras, Unkraut oder Küchenreste zugeben.', null];
  if (H.temp[q] > 38) return ['heiss', 'Er dampft: Die Rotte läuft auf vollen Touren.', null];
  if (F.lu < 0.9 && H.temp[q] > 12 && WX.tmax[q] > 10) return ['dicht', 'In der Mitte fehlt Luft. Umsetzen macht ihn wieder warm.', 'turn'];
  return ['gut', 'Riecht nach Waldboden, alles in Ordnung.', null];
};
const heapWerte = (d) => { const H = SIM.heap, q = dI(d); return !H || !H.temp ? '' : 'Mischung ' + Math.round(100 - 100 * H.braun[q]) + ' % grün, ' + Math.round(100 * H.braun[q]) + ' % braun · Feuchte ' + pct(H.feucht[q]) + ' · innen etwa ' + Math.round(H.temp[q]) + ' °C'; };
const heapNeu = (t, d) => !ACTS.some((e) => e.t === t && (e.y || Y0) === st.year && d - e.d >= 0 && d - e.d < (t === 'turn' ? KP.umAbstand : 3));
// Wurmfarm (I8): eine kleine Kiste neben dem Kompost, gefüttert mit Küchenresten. GARD.wurm = { y, d, rest }: nach WURM.tage reif, reicht für WURM.rest Beete,
// dann arbeitet sie von vorn. Wurmhumus wirkt wie eine Gabe Kompost und bringt dazu gleich verfügbaren Stickstoff. Beleg und Schätzung: docs/modell.md
const WURM = { tage: 90, rest: 3, pool: 6, stick: 1.5 };
const wurmGibt = () => GIBT.kompost && gabEs('garten:wurm');
const sanWurm = (w) => (w && typeof w === 'object' ? { y: Math.round(fin(w.y, 2000, 2200, 2026)), d: Math.round(fin(w.d, 1, 366, 1)), rest: Math.round(fin(w.rest, 1, WURM.rest, WURM.rest)) } : null);
const wurmIn = (d) => { const w = GARD.wurm; return w ? Math.max(0, (w.y - st.year) * 365 + w.d + WURM.tage - Math.floor(d)) : null; }; // Tage bis zur Ernte; null ohne Kiste
const HEAPTXT = { turn: ['Haufen umsetzen', 'Umgesetzt: Der Haufen bekommt Luft und wird wieder warm.'], braun: ['Braunes untermischen', KP.braunL + ' l Häcksel, Stroh und Karton untergemischt: Das saugt Nässe auf und nimmt den Geruch.'], kwasser: ['Haufen gießen', 'Zwei Kannen Wasser auf den Haufen: Jetzt arbeitet er weiter.'] };
// eine Aufgabe, wenn der Haufen Hilfe braucht (das Umsetzen im März steht schon im Kalender)
const heapTask = (d) => { if (!GIBT.kompost) return null; const s = heapStand(d), im = d >= jt(70, 's') && d <= jt(100, 's'); return s[2] && heapNeu(s[2], d) && ['faul', 'nass', 'trocken'].includes(s[0]) && !(im && s[2] === 'turn') ? { b: -1, act: s[2], t: 'Kompost: ' + s[1], n: false } : null; };
const heapTun = (t) => { const d = Math.floor(st.day); if (!heapNeu(t, d)) return; CMD.heapAct(t); if (isCozy()) figDo(heapSpot(), t === 'kwasser' ? 'water' : 'kneel', LINE[t] || sayV('done'), t === 'kwasser' ? drop : heart, t); toast(HEAPTXT[t][1]); renderPanel(); };

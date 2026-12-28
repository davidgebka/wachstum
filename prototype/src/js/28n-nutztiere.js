// ---------- Nutztiere (Etappe N): gemeinsamer Rahmen ----------
// Welche Arten es in einer Region gibt und wie sie dort aussehen, steht im Paket (REG.nutz); ohne das Feld oder ohne eine Art gibt es sie dort nicht.
// NUTZ = Katalog der Arten, jede in einer eigenen Datei (28n1 bis 28n6): Text, Bauschritte, Rechnung (sim), Wirkung auf die Beete (wirk).
// GARD.nutz = [{ k, x, z, b, t (Mitte und Maße des Geheges in m), ex, ez (Ecke des Stalls, ±1), y, d (seit wann), tiere: [{ n, f, y }] }]
// Handgriffe sind Eingriffe wie Gießen und Düngen (ACTS): 'nrunde' ist die Stallrunde für alle Tiere auf einmal. Kein Tier stirbt:
// Wer selten kommt, bekommt weniger Eier, Milch und Honig und hat schlecht gelaunte Tiere.
const NUTZ = {};
const NZIEL = []; // Ziele: [Kennung, Name, Text, Art], eingehängt in 88n-nutzziele.js
const NUTZACT = ['nrunde', 'nfrei', 'nputz', 'nhusch', 'nraum', 'nhonig', 'nschwarm', 'nmilben', 'nfutter', 'nfuehr', 'nweide', 'nschur', 'nwolle', 'nstrick', 'nlock', 'nkaese', 'nraupe', 'nlaub', 'nkokon', 'nschal', 'nlampe', 'nflug', 'ngruen'];
const RUNDE = { faellig: 3, satt: 4, tief: 0.4 }; // Futter und Wasser reichen vier Tage; ab dem dritten Tag steht die Runde auf der Liste
const nutzDef = (k) => (NUTZ[k] && REG.nutz && REG.nutz[k]) || null;
const nutzArten = () => Object.keys(NUTZ).filter((k) => nutzDef(k));
const nutzAlle = () => GARD.nutz || [];
const nutzRunden = () => nutzAlle().filter((o) => !NUTZ[o.k].ohneRunde); // Arten, die bei der Stallrunde dran sind
const nutzVon = (k) => nutzAlle().find((o) => o.k === k) || null;
const nutzMax = () => 2 + (landDef() && landDa() ? 1 : 0); // zwei Arten, eine dritte mit dem neuen Land
const nutzBau = () => (GARD.build && GARD.build.k === 'stall' ? GARD.build.nutz : null);
const nutzStellen = () => nutzAlle().concat(nutzBau() || []); // auch die Baustelle belegt schon ihren Platz
const nutzIn = (x, z, m) => nutzStellen().some((o) => Math.abs(x - o.x) < o.b / 2 + m && Math.abs(z - o.z) < o.t / 2 + m);
const nutzTagNr = (y, d) => y * 366 + d;
const nutzDa = (o, d) => nutzTagNr(st.year, d) >= nutzTagNr(o.y, o.d);
const nutzNamen = (k, n, ohne) => { const N = nutzDef(k).namen, pool = N.filter((x) => !(ohne || []).includes(x)); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; } const o = []; for (let i = 0; i < n; i++) o.push(pool[i % Math.max(1, pool.length)] || N[i % N.length]); return o; };
const sanNutzEins = (o) => {
  if (!o || typeof o !== 'object' || !nutzDef(o.k)) return null;
  const S = NUTZ[o.k], r2 = (v) => Math.round(v * 100) / 100;
  const q = { k: o.k, x: r2(fin(o.x, -16, 16, 0)), z: r2(fin(o.z, -16, 16, 0)), b: r2(fin(o.b, S.mass[0], S.mass[2], S.mass[0])), t: r2(fin(o.t, S.mass[1], S.mass[3], S.mass[1])), ex: +o.ex < 0 ? -1 : 1, ez: +o.ez > 0 ? 1 : -1, y: Math.round(fin(o.y, 2000, 2200, 2026)), d: Math.round(fin(o.d, 1, 366, 1)) };
  const max = S.platz(q), N = nutzDef(o.k), F = (N.farben || [0]).length;
  if (S.zahl) q.tiere = (Array.isArray(o.tiere) ? o.tiere : []).filter((a) => a && typeof a === 'object').slice(0, max).map((a, i) => ({ n: cleanTxt(a.n, 18).trim() || nutzNamen(o.k, i + 1)[i], f: Math.round(fin(a.f, 0, F - 1, 0)), y: Math.round(fin(a.y, 2000, 2200, q.y)) }));
  if (S.zahl && !q.tiere.length) q.tiere = nutzNamen(o.k, Math.min(max, S.zahl[0])).map((n, i) => ({ n, f: i % F, y: q.y }));
  if (S.san) S.san(o, q);
  return q;
};
const sanNutz = (g) => { const da = {}; g.nutz = (Array.isArray(g.nutz) ? g.nutz : []).map(sanNutzEins).filter((o) => o && !da[o.k] && (da[o.k] = 1)).slice(0, 3); if (!g.nutz.length) delete g.nutz; };

// ---- Rechnen: was das Jahr bringt. Zufall fest aus Jahr, Ort und Art, damit derselbe Garten immer dasselbe ergibt ----
const nutzRnd = (salz) => { let s = (st.year * 131 + Object.keys(LOCS).indexOf(GARD.loc) * 17 + salz * 1009) % 2147483646 + 1; const r = () => { s = (s * 48271) % 2147483647; return s / 2147483647; }; r(); r(); return r; };
const taglicht = (d) => { const dec = 0.4091 * Math.sin(2 * Math.PI * (284 + d) / 365), c = -Math.tan(LAT) * Math.tan(dec); return 24 / Math.PI * Math.acos(Math.max(-1, Math.min(1, c))); }; // Stunden vom Auf- bis zum Untergang
const nutzTage = (t, b) => actsOf(t, b, st.year).map((e) => e.d);
// letzter Schalterstand (mm: 1 = an, 2 = aus) je Tag des Jahres
const nutzSchalter = (t, b) => { const L = ACTS.filter((e) => e.t === t && e.b === b && (e.y || Y0) <= st.year).sort((p, q) => nutzTagNr(p.y || Y0, p.d) - nutzTagNr(q.y || Y0, q.d)), v = new Uint8Array(368); let i = 0, an = 0; for (let d = 1; d <= 367; d++) { while (i < L.length && nutzTagNr(L[i].y || Y0, L[i].d) <= nutzTagNr(st.year, d)) an = L[i++].mm === 1 ? 1 : 0; v[d] = an; } return v; };
// Stallrunden: lucke[d] = Tage seit der letzten Runde. Für Tage, die noch kommen, nimmt die Rechnung an, dass jemand kommt.
const nutzPflege = (o) => {
  const R = new Uint8Array(368), L = new Uint16Array(368), S = new Float32Array(368), heute = st.year === st.seenY ? Math.max(Math.floor(st.day), 1) : Math.floor(st.day), an = o.y === st.year ? o.d : 0;
  nutzTage('nrunde', 'alle').forEach((d) => { R[d] = 1; });
  let last = an; if (o.y < st.year) { const v = actsOf('nrunde', 'alle', st.year - 1).map((e) => e.d - 366); last = Math.max(-RUNDE.faellig, ...v, (o.y === st.year - 1 ? o.d - 366 : -400)); }
  for (let d = 1; d <= 367; d++) { if (R[d] || d > heute) last = Math.max(last, d > heute ? d - 1 : d); L[d] = Math.max(0, d - last); S[d] = d < an ? 0 : L[d] <= RUNDE.satt ? 1 : Math.max(RUNDE.tief, 1 - 0.1 * (L[d] - RUNDE.satt)); }
  return { runde: R, lucke: L, satt: S, heute, an };
};
// Ergebnis je Art. waren = was die Runde einbringt: { ei: { da: Uint16Array (liegt bereit), geholt: Float32Array } }
const nutzSim = () => { const E = {}; nutzAlle().forEach((o) => { E[o.k] = NUTZ[o.k].sim(o, NUTZ[o.k].ohneRunde ? null : nutzPflege(o)); }); return E; };
// Wirkung auf die Beete, vor der Rechnung bestimmt. Ohne Tiere null: Dann rechnet alles wie immer.
const nutzWirk = () => {
  if (!nutzAlle().length) return null;
  const F = [], W = { dmg: new Map(), ev: [], schnecken: (f) => F.push(f), po: null, slug: (b, d) => F.reduce((s, f) => s * f(b, d), 1), schaden: (c, d, v, k) => { const q = c.k + '|' + d; W.dmg.set(q, Math.min(1, (W.dmg.get(q) || 0) + v)); W.ev.push({ d, k: c.k, b: c.b.id, wer: k }); } };
  nutzAlle().forEach((o) => { if (NUTZ[o.k].wirk) NUTZ[o.k].wirk(o, W); });
  return W;
};
// Mist und Einstreu auf den Kompost (28d-kompost.js): bei jeder Runde, was seit der letzten angefallen ist
const nutzMist = (gr, br) => { const N = SIM && SIM.nutz ? SIM.nutz : nutzSim(); nutzAlle().forEach((o) => { const m = NUTZ[o.k].mist, E = N[o.k]; if (!m || !E || !E.pflege) return; const P = E.pflege, n = o.tiere ? o.tiere.length : 1; let s = 0; for (let d = Math.max(1, P.an); d <= 366; d++) { s = Math.min(s + 1, 14); if (P.runde[d]) { gr[d] += m[0] * n * s; br[d] += m[1] * n * s; s = 0; } } }); };

// ---- Vorrat: Waren der Tiere, in Rezepten „n:id“ ----
const NWARE = {}; // id: { n: Mehrzahl, e: Einzahl, z: (Menge) => Text, art }
const nutzVorrat = (id) => { const W = NWARE[id], E = W && SIM && SIM.nutz && SIM.nutz[W.art]; if (!E || !E.waren[id]) return 0; const g = E.waren[id].geholt; let s = 0; for (let d = 1; d <= Math.min(366, Math.floor(st.day)); d++) s += g[d]; return s; };
const nutzLiegt = (id) => { const W = NWARE[id], E = W && SIM && SIM.nutz && SIM.nutz[W.art]; return E && E.waren[id] ? E.waren[id].da[dI(Math.floor(st.day))] : 0; };
// Stallrunde fällig? In den ersten Tagen nach dem Einzug nicht.
const nutzLucke = (d) => { const N = SIM && SIM.nutz, q = Math.max(1, Math.min(366, d)); let m = 0; if (N) nutzAlle().forEach((o) => { if (N[o.k] && N[o.k].pflege && nutzDa(o, d) && !(NUTZ[o.k].ruht && NUTZ[o.k].ruht(o, d))) m = Math.max(m, N[o.k].pflege.lucke[q]); }); return m; };
// Ab wie vielen Tagen ohne Runde sie fällig ist: alle drei Tage, bei Seidenraupen jeden zweiten
const nutzFaellig = (d) => (nutzAlle().some((o) => NUTZ[o.k].eilig && nutzDa(o, d) && NUTZ[o.k].eilig(o, d)) ? 2 : RUNDE.faellig);

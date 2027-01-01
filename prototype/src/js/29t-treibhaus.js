// ---------- Beheiztes Glashaus (REG.treibhaus): Wärme und Licht einteilen ----------
// Nur in Regionen, deren Garten unter Glas liegt (gelaende.innen) und die REG.treibhaus angeben:
//   waerme:  { einheiten, start: [Luft, Boden, Topf] }   heißes Wasser am Tag, verteilt in ganzen Einheiten
//   lampen:  { stunden, stufe }                          Lampenstunden am Tag für alle Beete zusammen, Stufe neuer Beete
//   licht:   [12 Monatswerte]                            Licht unter Glas ohne Lampen in mol je m² und Tag
//   ausfall: true                                        seltener Stromausfall bei Wintersturm
//   anbau:   { T: [[-60, 0.6], 200] }                    Pflanztage im Startgarten; [-60, 0.6]: seit 60 Tagen da und zu 60 % reif
//   leuchten: true                                       warme Hängelampen unter dem Dach (nur Bild)
//   rinne, arm, topf: true                               Hydroponik, Roboterarm, heißer Topf
// Was eingestellt ist, steht als Eingriff in ACTS (thw Wärme, thl Lampe) und gilt, bis der nächste kommt, auch über den Jahreswechsel.
// Alles regelt sich in den Grenzen selbst: Ventile halten höchstens Wunschtemperatur, Lampen brennen nur, wenn Sonne fehlt.
// Zu wenig Wärme oder Licht bremst das Wachstum und kostet Ertrag, erfrieren kann drinnen nichts. Zahlen und Schätzungen: docs/modell.md, Glashaus.
const THAUS = (GEL.innen && REG.treibhaus) || null;
const THACTS = ['thw', 'thl', 'hummel', 'pinsel', 'naehr'];
const THW = { grad: 4, tag: 22, nacht: 17, kuehlTag: 15, kuehlNacht: 9, frostfrei: 4, max: [4, 2, 2], n: ['Luft', 'Boden', 'Heißer Topf'] };
const THL = { max: [0, 6, 12, 18], n: ['aus', 'wenig', 'mittel', 'viel'], mol: 0.72 }; // mol je Stunde: Lampe mit etwa 200 µmol je m² und Sekunde
const HUMMELT = 70, PINSELT = 5, NAEHRT = 14; // Tage, die ein Hummelkasten, ein Durchgang mit dem Pinsel und eine Füllung Nährlösung reichen
// Hof im Freien vor dem Glas: gelaende.hof = { d: Tiefe in m am Südrand, tuer, topf: Abstand von Tür und heißem Topf zum Westrand, boden: Farbe }
const hofZ = () => -0.2 + GARD.lawn.d / 2 - (GEL.hof ? GEL.hof.d : 0), hofTuer = () => GEL.hof.tuer - GARD.lawn.w / 2;
const HOFALT = 3.2, HOFTOPF = 1.6; // so tief war der Hof bis v0.168 (Punkt 233); so weit steht der heiße Topf vor dem Glas
// Der Weg von draußen: gerade von der Tür zum Südrand, durch die Lücke im Rand und bis an die Bildkante. Er bleibt frei, darauf lässt sich nichts bauen
const hofWeg = () => (GEL.hof && GEL.hof.weg ? { x: hofTuer(), hw: 0.45, z0: hofZ() + 0.1, z1: -0.2 + GARD.lawn.d / 2 } : null);
const hofWegIn = (x, z, hw, hd) => { const w = hofWeg(); return zugIn(x, z, hw, hd) || !!w && Math.abs(x - w.x) < w.hw + hw && z + hd > w.z0 && z - hd < w.z1; }; // zugIn: 29x-zugang.js
// Alte Gärten bekommen den tieferen Hof einmal dazu: Der Streifen kommt außen an, alles Vorhandene behält seinen Platz
const hofBreiter = () => {
  const plus = GEL.hof && GARD.hofTief !== GEL.hof.d ? GEL.hof.d - (GARD.hofTief || HOFALT) : 0; if (GEL.hof) GARD.hofTief = GEL.hof.d; else delete GARD.hofTief; if (!(plus > 0)) return;
  GARD.lawn.d = Math.round((GARD.lawn.d + plus) * 10) / 10; if (GARD.land) GARD.land.d = Math.max(GARD.land.d, GARD.lawn.d); schieben(0, -plus / 2);
};
const topfOrt = () => (GEL.hof && THAUS && THAUS.topf ? { x: GEL.hof.topf - GARD.lawn.w / 2, z: hofZ() + HOFTOPF, r: 0.8 } : null);
const topfGrad = (d) => (thAus(d) ? 34 : [8, 37, 40][thWaermeAt(d)[2]]);
// Brotplatz in der heißen Erde neben dem Topf
const brotOrt = () => { const T = topfOrt(); return T ? { x: T.x + 1.75, z: T.z + 0.35 } : null; };
const hofFest = () => { const T = topfOrt(), o = brotOrt(); return T ? [['c', T.x, T.z, T.r + 0.1], ['c', o.x, o.z, 0.38]] : []; };
const hofWand = (x, z) => !!GEL.hof && Math.abs(z - hofZ()) < 0.16 && Math.abs(x - hofTuer()) > 0.34; // die Glaswand ist nur an der Tür offen
const drinnen = (x, z) => !!GEL.innen && (!GEL.hof || z < hofZ());
// Ein Beet steht ganz drinnen oder ganz draußen: aus der Wand herausschieben, dorthin, wo es näher ist
const vonWand = (o, hd) => { if (GEL.innen && GEL.hof) { const w = hofZ(), m = hd + 0.15; if (Math.abs(o.z - w) < m) o.z = o.z < w || 2 * m > GEL.hof.d ? w - m : w + m; } return o; };
// Neues Land wird in einem beheizten Garten zum kühlen Glashaus
const thKuehl = (b) => { const E = THAUS && landDef(); if (!E || !landFertig()) return false; const L = GARD.lawn; return E.seite === 'O' ? b.x > L.w / 2 - E.m : E.seite === 'W' ? b.x < E.m - L.w / 2 : E.seite === 'N' ? b.z < -0.2 - L.d / 2 + E.m : false; };
const thPlan = (k, neu) => THAUS.anbau[k].map((e) => (Array.isArray(e) ? { a: e[0], n: CROP[k].n, vor: Math.round(e[1] * (CROP[k].m - CROP[k].a)) } : { a: e, n: CROP[k].n })).filter((e) => !neu || !e.vor);
// Zuletzt eingestellt: der jüngste Eingriff bis zum Tag d
const thZuletzt = (t, bid, d, y) => { let r = null, z = -1; ACTS.forEach((e) => { const q = (e.y || Y0) * 400 + e.d; if (e.t === t && e.b === bid && q <= y * 400 + d && q >= z) { r = e; z = q; } }); return r; };
const thWaermeAt = (d, y) => { const e = THAUS && thZuletzt('thw', 'haus', d, y || st.year); if (!e) return THAUS.waerme.start.slice(); return [Math.floor(e.l / 100) % 10, Math.floor(e.l / 10) % 10, e.l % 10].map((v, i) => Math.min(THW.max[i], v)); };
const thLampeAt = (b, d, y) => { const e = thZuletzt('thl', b.id, d, y || st.year); return e ? Math.min(3, e.l) : THAUS.lampen.stufe; };
const thEinheiten = () => THAUS.waerme.einheiten + (GARD.ups && GARD.ups.schirm ? 1 : 0);
const thStunden = () => THAUS.lampen.stunden + (GARD.ups && GARD.ups.stromkreis ? 24 : 0) + kistenPlus();
// Stromausfall: einzelne Sturmtage im Winterhalbjahr, je Jahr und Ort fest; angesagt zwei Tage vorher (thWarnung)
const thAusfaelle = () => {
  if (WX._aus) return WX._aus; const v = new Uint8Array(370); let s = (st.year * 53 + Object.keys(LOCS).indexOf(GARD.loc) * 11 + 5) % 2147483646 + 1, letzt = -40; const r = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  if (THAUS && THAUS.ausfall) for (let d = 1; d <= 366; d++) { const a = r(), b = r(); const w = Math.cos(2 * Math.PI * (d - 15) / 365) * (LAT < 0 ? -1 : 1); if (w > 0.1 && WX.rain[d] >= 7 && a < 0.14 && d - letzt > 25) { v[d] = 1; if (b < 0.35) v[d + 1] = 1; letzt = d; } }
  return (WX._aus = v);
};
const thAus = (d) => !!THAUS && !!thAusfaelle()[Math.max(1, Math.min(366, Math.floor(d)))];
const thWarnung = (d) => { if (!THAUS) return 0; for (let q = Math.floor(d) + 1; q <= Math.min(366, d + 2); q++) if (thAus(q) && !thAus(q - 1)) return q; return 0; };
// Licht, das eine Kultur am Tag braucht: 20 mol für volle Sonne, etwa 10 für Salat (Größenordnung aus Beratungsblättern, siehe modell.md)
const thSoll = (k) => 6 + 14 * (LD[k] || 0.6);
const thSonne = (d, wx) => { const r = (wx || WX).rain[d]; return monVal(THAUS.licht, d) * (r >= 4 ? 0.7 : r >= 1 ? 0.9 : 1.15); };
// Wie lange eine Pflanzung ungefähr steht: nur dafür, ob die Lampe über dem Beet überhaupt gebraucht wird
const thSteht = (p) => { const t = CROP[p.k]; return isPerennial(p.k) ? 999 : p.stop != null ? p.stop : p.a + (t.e - t.a) * 1.4 + (HFRUCHT[p.k] ? 60 : 0); };
// Lampenstunden je Beet und Tag. Reichen die Stunden nicht für alle, bekommt jedes Beet denselben Anteil von dem, was es wollte
let thLc = { key: '', wx: null, std: null };
const thHaus = () => BEDS.filter((b) => b.huelle && b.huelle.raum);
const thKey = () => st.year + '|' + GARD.loc + '|' + JSON.stringify([thStunden(), GARD.ups || 0, GARD.land && GARD.land.n]) + ACTS.filter((e) => e.t === 'thw' || e.t === 'thl').map((e) => e.t + e.b + e.y + '.' + e.d + '.' + e.l).join() + thHaus().map((b) => b.id + (b.arm ? 'a' : '') + (b.form ? b.form.k : '') + (thKuehl(b) ? 'k' : '') + b.cells.map((c) => c.plan.map((p) => p.k + p.a + '/' + (p.stop || '')).join()).join(';')).join('|');
const thLicht = () => {
  const key = thKey(); if (thLc.key === key && thLc.wx === WX) return thLc;
  const L = thHaus(), std = {}, sum = new Float32Array(368); L.forEach((b) => {
    const a = std[b.id] = new Float32Array(368), soll = new Float32Array(368); b.cells.forEach((c) => c.plan.forEach((p) => { const s = thSoll(p.k); for (let d = Math.max(1, p.a); d <= Math.min(366, thSteht(p)); d++) if (soll[d] < s) soll[d] = s; }));
    const E = ACTS.filter((e) => e.t === 'thl' && e.b === b.id && e.y === st.year).sort((p, q) => p.d - q.d); let stufe = thLampeAt(b, 366, st.year - 1);
    for (let d = 1; d <= 366; d++) { while (E.length && E[0].d <= d) stufe = Math.min(3, E.shift().l); a[d] = soll[d] && !thAus(d) ? Math.min(THL.max[stufe], Math.max(0, (soll[d] - thSonne(d)) / THL.mol)) : 0; sum[d] += a[d]; }
  });
  const ganz = Math.max(4, thStunden() - 2 * L.filter((b) => b.arm).length), will = sum.slice(); for (let d = 1; d <= 366; d++) if (sum[d] > ganz) { const f = ganz / sum[d]; L.forEach((b) => { std[b.id][d] *= f; }); sum[d] = ganz; }
  return (thLc = { key, wx: WX, std, sum, will, ganz });
};
// Klima eines Beets im beheizten Haus, in derselben Form wie hKlima (28h-huelle.js); dazu Licht (mol), Lampe (std), Boden und Verdunstung (et)
// Luft im warmen und im kühlen Haus am Tag d: [Tag, Nacht, Wärme ohne Heizung]; w: eingeteilte Einheiten
const thLuft = (wx, d, w, kuehl) => {
  const g = w[0] * THW.grad * (kuehl ? 0.5 : 1), warm = wx.tmax[d] + 10 * thSonne(d, wx) / 23;
  const tag = Math.max(Math.min(kuehl ? THW.kuehlTag : THW.tag, warm + g), Math.min(warm, Math.max(24, wx.tmax[d] + 3)));
  return [tag, Math.min(tag, Math.max(THW.frostfrei, wx.tmin[d] + 3, Math.min(kuehl ? THW.kuehlNacht : THW.nacht, wx.tmin[d] + 3 + g))), warm]; // die Nacht ist nie wärmer als der Tag
};
const thDrinnen = (d) => thLuft(WX, d, thWaermeAt(d), false); // [Tag, Nacht] im warmen Haus
const thEinst = (y) => { const E = ACTS.filter((e) => e.t === 'thw' && (e.y || Y0) === y).sort((p, q) => p.d - q.d); let w = thWaermeAt(366, y - 1); return (d) => { while (E.length && E[0].d <= d) w = thWaermeAt(E.shift().d, y); return w; }; };
// Wetter für Bäume unter Glas: Hausklima statt Außenluft, kein Regen; drin: Die Figur gießt sie beim Rundgang mit
const thBaumWx = (t, wx, y) => {
  if (!THAUS || !drinnen(t.x, t.z)) return wx; const k = thKuehl(t), W = thEinst(y), o = Object.assign({}, wx, { tmax: new Float32Array(368), tmin: new Float32Array(368), rain: new Float32Array(368), et0: new Float32Array(368), drin: 1 });
  for (let d = 1; d <= 366; d++) { const L = thLuft(wx, d, W(d), k); o.tmax[d] = L[0]; o.tmin[d] = L[1]; o.et0[d] = 0.6 + 0.09 * thSonne(d, wx); } return o;
};
const thBaumSig = () => (THAUS ? ACTS.filter((e) => e.t === 'thw').map((e) => e.y + '.' + e.d + '.' + e.l).join() : '');
const thKlima = (b) => {
  const LI = thLicht(); if (b._hk && b._hkey === LI.key && b._hwx === WX) return b._hk;
  const F = () => new Float32Array(368), K = { k: b.huelle.k, th: 1, von: 1, s: new Uint8Array(368), tx: F(), tn: F(), gm: F(), mol: F(), bo: F(), et: F(), std: LI.std[b.id] || F(), kuehl: thKuehl(b), rinne: !!b.form && b.form.k === 'rinne', frost: 367, sig: 'th' + strHash(LI.key) };
  const E = thEinst(st.year);
  for (let d = 1; d <= 366; d++) {
    const w = E(d), nat = thSonne(d), [tx, tn, warm] = thLuft(WX, d, w, K.kuehl); K.tx[d] = tx; K.tn[d] = tn;
    K.gm[d] = (K.tx[d] + K.tn[d] - WX.tmax[d] - WX.tmin[d]) / 2; K.s[d] = warm > 24 ? 1 : 0; K.mol[d] = nat + K.std[d] * THL.mol; K.bo[d] = K.kuehl ? 0 : w[1]; K.et[d] = 0.4 + 0.11 * K.mol[d];
  }
  b._hkey = LI.key; b._hwx = WX; return (b._hk = K);
};
const strHash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
// Wie warm und hell es für eine Kultur ist: 1 = genau richtig
const thWarm = (K, k, d) => { const b = BT[k] || 5; return Math.max(0.05, Math.min(1.1, ((K.tx[d] + K.tn[d]) / 2 - b) / (b >= WARMLIEB ? 11 : 10))); };
const thHell = (K, k, d) => Math.min(1, K.mol[d] / thSoll(k));
// Wachstum am Tag d als Anteil eines Tages bei gutem Licht und guter Wärme. Warmer Boden hilft vor allem, wenn es draußen kalt ist
const thTempo = (K, k, d) => thWarm(K, k, d) * Math.max(0.12, Math.pow(thHell(K, k, d), 0.8)) * (1 + 0.06 * K.bo[d] * (WX.tmax[d] < 10 ? 1 : 0.4)) * (K.rinne ? 1.3 : 1);
const thGuete = (K, k, d) => (1 - 0.5 * (1 - thHell(K, k, d))) * (1 - 0.4 * (1 - Math.min(1, thWarm(K, k, d))));
// Reife im beheizten Haus: Die Dauer der Vorlage wird mit thTempo abgelaufen. Was am Jahresende noch steht, wächst weiter (thUebertrag):
// Dann ist p.a negativ, p.vor der Fortschritt in Tagen der Vorlage und p.vq die Güte bis dahin.
const thDauer = (p) => { const t = CROP[p.k], vr = varOf(p.k, p.v), v = vr ? vr.d : 0, l = HFRUCHT[p.k] ? 60 : 0, h = t.hw || null; return { m: t.m - t.a + v, h0: (h ? h[0] : t.m) - t.a + v, h1: (h ? h[1] : Math.max(t.m + 3, t.e)) - t.a + v + l, e: Math.max(t.m + 3, t.e) - t.a + v + l }; };
const thReife = (p, K) => {
  const D = thDauer(p), G = new Float32Array(368); let got = p.a < 1 ? p.vor || 0 : 0; const d0 = Math.max(1, p.a), v0 = got; for (let d = 1; d <= 367; d++) { G[d] = got; if (d >= d0 && d <= 366) got += thTempo(K, p.k, d); }
  let m = 0; for (let d = Math.max(d0, 337); d <= 366; d++) m += thTempo(K, p.k, d); const lt = Math.max(0.15, m / Math.max(1, 367 - Math.max(d0, 337)));
  const reach = (x) => { if (x == null) return null; if (x <= v0 && p.a < 1) return Math.round(p.a + (1 - p.a) * x / Math.max(1, v0)); for (let d = d0; d <= 367; d++) if (G[d] >= x) return d; return Math.round(367 + (x - G[367]) / lt); };
  p.m = Math.max(p.a + 1, reach(D.m)); p.eU = Math.max(p.m + 3, reach(D.e)); p.e = Math.min(366, p.eU); p.hw = [reach(D.h0), Math.max(reach(D.h1), reach(D.h0) + 1)]; p.schon = 0;
  if (p.hw[0] < 1) { p.schon = cl01((v0 - D.h0) / Math.max(1, D.h1 - D.h0)); p.hw[0] = 1; p.hw[1] = Math.max(2, p.hw[1]); }
  p.stand = G[366]; p.frost = null; p.wq = 1;
};
const thUebertrag = (c) => { // Pflanzung, die über den Jahreswechsel stehen bleibt: für den neuen Plan, sonst null
  if (!THAUS || !c.b._hk || !c.b._hk.th) return null; const i = phaseIdx(c, 365), p = c.plan[i]; if (!p || isPerennial(p.k) || p.stop != null || !(p.eU > 366)) return null; const q = c.ys && c.ys[i];
  return { p: mkPhase(p.k, p.a - 365, Object.assign({ vor: Math.round(p.stand * 10) / 10, vq: q ? Math.round(q.nw * q.l * 100) / 100 : 1 }, p.v ? { v: p.v } : {}, p.ab ? { ab: p.ab } : {}, p.hk ? { hk: p.hk } : {})), bis: p.eU - 365 };
};
// ---- Bestäuben ---- Unter Glas fliegt nichts von selbst: Hummelkasten oder Pinsel. Fruchtgemüse, das draußen der Wind schüttelt, zählt hier mit
const POLLGLAS = kat('POLLGLAS', { T: 0.4, I: 0.25, e: 0.35 });
const pollAnteil = (b, k) => POLL[k] || (b._hk && b._hk.th && POLLGLAS[k]) || 0;
const pollGlasWin = (p, d) => (POLL[p.k] ? pollWin(p, d) : d >= p.a + 0.35 * (p.m - p.a) && d < (p.hw ? p.hw[1] - 25 : p.m));
const hummelBis = (d) => { const e = thZuletzt('hummel', 'haus', d, st.year); return e ? ((e.y || Y0) - st.year) * 365 + e.d + HUMMELT : -1; };
const thPoll = (b, d, heute) => (d > heute || hummelBis(d) >= d ? 0.95 : actsOf('pinsel', b.id, st.year).some((e) => e.d <= d && d - e.d < PINSELT) ? 0.8 : 0.12);
const thBlueht = (b, d) => b.cells.some((c) => { const p = phaseOf(c, d); return p && pollAnteil(b, p.k) > 0 && pollGlasWin(p, d); });
// ---- Nährlösung ---- Die Rinne ist immer nass und satt, solange die Pumpe läuft und nachgefüllt wird; künftig gilt als nachgefüllt
const HYDRO = kat('HYDRO', { S: 1, N: 1, b: 1, J: 1, X: 1, c: 1, E: 1, A: 1, R: 1, F: 1, i: 1, g: 1, d: 1, m: 1 });
const naehrBis = (b, d) => { const e = thZuletzt('naehr', b.id, d, st.year); const v = e ? ((e.y || Y0) - st.year) * 365 + e.d : b.form ? (b.form.y - st.year) * 365 + b.form.d : 0; return v + NAEHRT; };
const thRinneTag = (b, d, heute, W, N, q, cap) => { if (thAus(d) && !hasAct('naehr', b.id, d)) { W[q] = Math.max(0, W[q] - 0.4 * cap); return; } /* ohne Pumpe hilft nur die Kanne */ W[q] = cap; N[q] = d > heute || naehrBis(b, d) >= d ? Math.max(N[q], 12) : N[q] * 0.7; }; // ohne Erde ist der Vorrat in wenigen Tagen verbraucht

// ---------- Obstbäume: Jahresmodell ----------
// Jeder Baum hat einen Zustand zu Jahresbeginn (Astgruppen, Blütenknospen, Infektionsdruck). Ein Jahr wird Tag für Tag gerechnet:
// Kältesumme und Wärmesumme → Austrieb und Blüte; Frost je Knospenstadium; Bestäubung (Sorten, Bienenflug);
// Fruchtansatz, Junifruchtfall, Ausdünnen; Fruchtgröße nach Behang; Blütenknospen fürs nächste Jahr (Alternanz);
// Triebwachstum nach Unterlage, Alter, Schnitt und Wasser; Schorf nach Blattnässe (Mills); Wickler nach Wärmesumme;
// Monilia; Veredlungen. Am Jahresende wird der Endzustand zum neuen Startzustand.
let TACTS = (HOT.tacts || []).slice();
const TACT_T = ['cut', 'thin', 'waterT', 'fleeceT', 'band', 'fall', 'rake', 'mumien', 'graft', 'reiser', 'monilia', 'disc', 'mulchT', 'netT', 'leim', 'stuetz', 'sturmobst'];
// Blattläuse an den Trieben im Frühjahr (Mehlige Apfelblattlaus, Schwarze Kirschenlaus, Pflaumenläuse). Ameisen melken sie und
// vertreiben Marienkäfer und Florfliegen; ein Leimring am Stamm hält die Ameisen unten. Danach fressen Meisen, Marienkäfer und
// Schwebfliegenlarven die Kolonien ab, im Juli wandern die Läuse ab. Anteil befallener Triebspitzen 0–1.
const LAUSK = kat('LAUSK', { apfel: 1, kirsche: 1, zwetschge: 0.8, birne: 0.6, olive: 0.3, feige: 0.2, zitrone: 0.6, kaki: 0.35, yuzu: 0.55, ume: 0.7 });
const leimOnEv = (ev, pev, d) => ev.some((e) => e.t === 'leim' && e.d <= d) || (pev || []).some((e) => e.t === 'leim' && e.d >= seas('leimHerbstVon'));
// Vogelfraß an Kirschen (41-schaeden.js): Netz über die Krone ab dem Färben der Früchte, Vogelscheuche in der Nähe
const netTOn = (ev, d) => ev.some((e) => e.t === 'netT' && e.d <= d);
const birdTree = (t, ev, h0, h1) => { const k = BIRDTREE[t.art]; if (!k) return 0; let s = 0, n = 0; for (let d = Math.floor(h0); d <= h1; d += 2) { s += birdLoss(k, t.x, t.z, netTOn(ev, d), d); n++; } return n ? s / n : 0; };
// Sturm am Obstbaum (WX.storm, nur an Standorten mit Taifunen): Ein Sturm wirft einen Teil der hängenden Früchte ab, unreif wenig, reif viel (8 bis
// 25 Prozent je Sturm, Größenordnung geschätzt). Stützen unter den schweren Ästen halten etwa zwei Drittel davon fest. In drei von zehn Stürmen
// brechen sie und bremsen nur noch wenig; dann stellt man neue auf. stuetzAm: '' keine, 'steht', 'bricht' (in genau diesem Sturm).
const STURMOBST = { roh: 0.08, reif: 0.17, haelt: 0.35, bricht: 0.7, bruch: 30, sammeln: 0.6, liegt: 10 };
const sturmTag = (wx, d) => !!(wx.storm && wx.storm[d] && !wx.storm[d - 1]);
const stuetzBricht = (d, y) => ((d * 7919 + y * 104729) >>> 0) % 100 < STURMOBST.bruch;
const stuetzAm = (ev, d, wx, y) => { const e = ev.filter((q) => q.t === 'stuetz' && q.d <= d).pop(); if (!e) return ''; for (let q = e.d; q < d; q++) if (sturmTag(wx, q) && stuetzBricht(q, y)) return ''; return sturmTag(wx, d) && stuetzBricht(d, y) ? 'bricht' : 'steht'; };
// [Tag, Anteil der hängenden Früchte, der fällt, Reife 0 bis 1, Stützen]
const sturmObst = (ev, wx, y, b, h0, h1) => { const out = []; if (!wx.storm) return out; for (let d = Math.floor(b) + 35; d < h1 && d <= 365; d++) { if (!sturmTag(wx, d)) continue; const reif = SS(h0 - 60, h0, d), s = stuetzAm(ev, d, wx, y); out.push([d, (STURMOBST.roh + STURMOBST.reif * reif) * (s === 'steht' ? STURMOBST.haelt : s === 'bricht' ? STURMOBST.bricht : 1), reif, s]); } return out; };
// Schwerer Behang (I26): Äpfel und Birnen (OBST[…].bruch) brechen im guten Jahr unter der eigenen Last. Ab SCHWER.ab Behang (1 = voll) und SCHWER.kg am
// Baum bricht kurz vor der Ernte der schwerste Leitast, wenn weder gestützt noch ausgedünnt ist: Er verliert die Hälfte seiner Früchte und ein Stück Länge.
// Die Richtung ist belegt, Schwelle und Verlust sind geschätzt (docs/modell.md).
const SCHWER = { ab: 0.6, kg: 5, tage: 20, weg: 0.5, kurz: 0.75, liegt: 21 };
const CUTK = {
  ws: ['Wasserschosse entfernen', 'senkrechte Triebe aus dem Holz; im Winter geschnitten treiben sie neu, im Sommer ausgerissen kaum'],
  comp: ['Konkurrenztrieb entfernen', 'steiler Trieb neben der Mitte: macht die Krone dicht und hoch'],
  inw: ['Auslichten', 'nach innen wachsende, sich kreuzende und zu dichte Triebe heraus: mehr Licht in der Krone'],
  ableit: ['Auf Seitenast ableiten', 'den Ast über einem flacheren, nach außen zeigenden Seitenast kürzen: Krone kleiner, Ast bleibt ruhig'],
  verj: ['Fruchtholz verjüngen', 'altes, hängendes Fruchtholz auf junge Triebe zurücknehmen: größere Früchte in den nächsten Jahren'],
  kopf: ['Stark einkürzen', 'Äste auf halbe Länge kappen: der Baum antwortet mit vielen Wasserschossen'],
  bind: ['Flach binden', 'steilen jungen Ast auf etwa 60° herunterbinden: wächst ruhiger und setzt Blütenknospen an']
};
const tactsOf = (tr, y, t) => TACTS.filter((e) => e.tr === tr && e.y === y && (!t || e.t === t));
const hasTact = (t, tr, d, g, k, v) => TACTS.some((e) => e.t === t && e.tr === tr && e.d === d && e.y === st.year && (g == null || e.g === g) && (k == null || e.k === k) && (v == null || e.v === v));
const treeById = (id) => GARD.trees.find((t) => t.id === id);
const treeName = (t) => { const o = OBST[t.art], same = GARD.trees.filter((x) => x.art === t.art).length > 1; return o.baum + ' ‚' + sortOf(t.art, t.v).n + '‘' + (same ? ' (' + t.id + ')' : ''); };
const treeShort = (t) => OBST[t.art].baum + (GARD.trees.filter((x) => x.art === t.art).length > 1 ? ' ' + t.id : '');
// gleichverteilte Zahl aus einem Text: Ausgang einer Veredlung ist reproduzierbar und in beiden Modi gleich
const hashU = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return (h % 100000) / 100000; };
// Wetter des Vorjahrs (Kältesumme ab November); der gemeinsame Zufallsstrom bleibt unberührt
const wxCache = {};
const wxYear = (y, loc) => { const k = loc + y + (REALWX[loc + y] ? 'r' + REALWX[loc + y].to : ''); if (wxCache[k]) return wxCache[k]; const sd = seed; const w = genWX(y, loc); seed = sd; const ks = Object.keys(wxCache); if (ks.length > 12) delete wxCache[ks[0]]; return (wxCache[k] = w); };
// Bezug für die Blüte: mittlere Wärmesumme (Basis 4,5 °C) des Modellwetters in Ulm über zwölf Jahre
let GREF = null;
const gref = () => { if (GREF) return GREF; GREF = new Float32Array(368); for (let y = 2001; y <= 2012; y++) { const w = wxYear(y, 'ulm'); let s = 0; for (let d = 1; d <= 366; d++) { GREF[d] += s / 12; s += Math.max(0, (w.tmax[d] + w.tmin[d]) / 2 - 4.5); } } return GREF; };
const chillH = (tn, tx) => { if (tx <= tn + 0.1) return tn >= 0 && tn <= 7.2 ? 24 : 0; const lo = Math.max(0, tn), hi = Math.min(7.2, tx); return hi > lo ? 24 * (hi - lo) / (tx - tn) : 0; };
// Mills-Tabelle (überarbeitet nach MacHardy & Gadoury 1989): Stunden Blattnässe für eine Schorfinfektion je Temperatur
const MILLS = [[2, 40], [4, 28], [6, 19], [8, 14], [10, 11], [12, 9], [14, 8], [16, 7], [18, 6], [24, 6], [26, 8], [30, 14]];
const millsNeed = (t) => { if (t <= MILLS[0][0]) return 99; for (let i = 1; i < MILLS.length; i++) if (t <= MILLS[i][0]) { const [a, ha] = MILLS[i - 1], [b, hb] = MILLS[i]; return ha + (hb - ha) * (t - a) / (b - a); } return 99; };
// kritische Temperaturen je Knospenstadium (10 % und 90 % erfrorene Blüten), nach Tabellen der Washington State University
const frostK = (s) => (s < 0.5 ? [-8, -14] : s < 0.75 ? [-5, -10] : s < 0.92 ? [-2.8, -6] : [-2.2, -4]);
const killAt = (t, s) => { const [k10, k90] = frostK(s); return t > k10 ? 0 : Math.min(0.92, 0.1 + 0.8 * (k10 - t) / (k10 - k90)); };
const STAGEN = [[0.35, 'Knospenschwellen'], [0.55, 'Austrieb (Mausohr)'], [0.75, 'Knospen geschlossen'], [0.92, 'Ballonstadium'], [1.0, 'Blühbeginn']];
// Kronenform aus den Astgruppen: Radius, Höhe, Mitte und Radius der Kugel für den Schatten
const crownOf = (G, stem) => {
  let R = 0.15, top = 0.3;
  G.forEach((g, i) => { if (g.L <= 0.02) return; const a = g.a * Math.PI / 180, hx = g.L * Math.sin(a), vy = g.L * Math.cos(a); if (i) R = Math.max(R, hx + 0.12 + 0.12 * g.d); top = Math.max(top, vy + (i ? 0.25 : 0.15)); });
  const H = stem + top, half = top / 2;
  return { R, H, cy: stem + half, r: Math.max(0.2, 0.85 * (R + half) / 2) };
};
const grpW = (g, i) => (g.L <= 0.05 ? 0 : i === 0 ? 0.25 * g.L : g.L * (0.3 + Math.sin(g.a * Math.PI / 180)));
const lightInOf = (G) => { let dw = 0, w = 0, ws = 0; G.forEach((g, i) => { ws += g.ws; if (i === 4) return; const q = grpW(g, i); dw += q * g.d; w += q; }); const dm = w ? dw / w : 0.5, c = G[4] && G[4].L > 0.3 ? 0.08 * Math.min(2, G[4].L) : 0; return Math.max(0.3, Math.min(1, 1.34 - 0.42 * dm - 0.035 * ws - c)); };
const woodQ = (fw) => (fw < 1 ? 0.25 : fw < 2 ? 0.65 : fw <= 5 ? 1 : Math.max(0.45, 1 - 0.07 * (fw - 5)));
const season3 = (d, bb) => (d < bb || d >= seas('baumWinterVon') ? 'winter' : d >= bb + 30 && d <= seas('baumSommerBis') ? 'sommer' : 'frueh');
// verfügbare Edelreiser: im Winter geschnitten (Dezember bis März), dazu Sorten aus dem eigenen Garten für die Okulation im Sommer
const scionsFor = (y, d) => { const o = {}; TACTS.forEach((e) => { if (e.t !== 'reiser') return; if ((e.y === y && e.d <= seas('reiserBis')) || (e.y === y - 1 && e.d >= seas('reiserVon'))) o[e.v] = 'winter'; if (e.y === y && e.d >= seas('sauerSchnittVon') && d >= e.d) o[e.v] = 'sommer'; }); return o; };
const gardenSorts = () => { const o = {}; GARD.trees.forEach((t) => t.s.G.forEach((g) => { if (g.L > 0.2) o[g.v] = t.art; })); return o; };
const GRAFTM = { kop: ['Kopulation', 0.72, mj('Reis und junger Trieb gleich dick, mit langem Schrägschnitt aufeinander, verbinden. März bis April, vor dem Austrieb')], rind: ['Rindenpfropfen', 0.85, mj('Ast einkürzen, Reis hinter die gelöste Rinde schieben. Ab Mitte April, wenn sich die Rinde löst')], oku: ['Okulation', 0.78, mj('ein Auge mit Rindenschild in einen T-Schnitt einsetzen. Juli bis August, das Auge treibt im nächsten Frühjahr')] };
const graftWin = (k, bb) => (k === 'kop' ? [jt(60, 's'), Math.max(jt(70, 's'), bb + 8)] : k === 'rind' ? [Math.max(jt(95, 's'), bb + 4), jt(150, 's')] : [seas('okuVon'), seas('okuBis')]);
// ein Baumjahr. o: { y, wx, wxp, ev, donors, s }
const treeYear = (t, o) => {
  const sp = OBST[t.art], ul = ulOf(t.art, t.ul), y = o.y, wx = o.wx, wxp = o.wxp, ev = o.ev || [], s0 = o.s || t.s, G = s0.G.map((g) => Object.assign({}, g)), age = s0.age;
  const comp = t.art === 'birne' && ul.id === 'quitte' && G.some((g) => sortOf(t.art, g.v).q === false) ? 0.7 : 1; // unverträglich ohne Zwischenveredlung
  const SE = SEAS();
  const R = { id: t.id, y, leaf: new Float32Array(368), geo: { R: new Float32Array(368), H: new Float32Array(368), cy: new Float32Array(368), r: new Float32Array(368) }, ws: new Float32Array(368), scab: new Float32Array(368), snaps: [], notes: [], graft: [], infect: [], frost: [], laus: new Float32Array(368), sturm: [], affe: [], schwer: false, bruch: null };
  // Kältesumme ab 1. November des Vorjahrs, danach Wärmesumme (Basis 4,5 °C)
  let ch = 0; for (let d = 305; d <= 365; d++) ch += chillH(wxp.tmin[d], wxp.tmax[d]);
  let chillDay = 0; const gc = new Float32Array(368); let gs = 0;
  for (let d = 1; d <= 366; d++) { if (!chillDay) { ch += chillH(wx.tmin[d], wx.tmax[d]); if (ch >= sp.chill || d >= 90) chillDay = d; } gc[d] = gs; if (chillDay && d >= (sp.triebAb || 0)) gs += Math.max(0, (wx.tmax[d] + wx.tmin[d]) / 2 - 4.5); }
  // Milde Winter (Ligurien): Kältebedarf nicht erreicht, der Austrieb beginnt trotzdem ab Tag 90 (vorher wirkte der Ersatzwert erst nach der Schleife, die Bäume blieben bis Juli kahl)
  R.chill = Math.round(ch); R.chillDay = chillDay;
  const GR = gref(), stageOf = (d, bd) => gc[d] / Math.max(1, GR[bd]), bloomOf = (bd) => { for (let d = 1; d <= 220; d++) if (gc[d] >= GR[bd]) return d; return 220; };
  const sorts = G.map((g) => sortOf(t.art, g.v));
  const B = sorts.map((v) => bloomOf(sp.bloom + v.bl)), bMain = bloomOf(sp.bloom + sortOf(t.art, t.v).bl);
  let bb = 1; while (bb < 200 && stageOf(bb, sp.bloom + sortOf(t.art, t.v).bl) < 0.35) bb++;
  R.bb = bb; R.bloom = bMain; R.B = B;
  const chillBase = 1 - 0.3 * cl01((chillDay - 45) / 40); // nach milden Wintern treiben Knospen unregelmäßig aus
  const chillPen = sp.chillMin != null && ch < sp.chillMin ? Math.max(0.35, chillBase * (0.5 + 0.5 * ch / Math.max(1, sp.chillMin))) : chillBase;
  const stem = ul.stem, evOn = (d) => ev.filter((e) => e.d === d);
  // Startwerte
  const geo0 = crownOf(G, stem), capKg = sp.ykg * Math.PI * Math.pow(geo0.R, 2) * comp;
  R.capKg = capKg;
  const surv = G.map(() => 1), monD = G.map(() => 0), S = G.map(() => 0);
  let W = ul.cap * (age < 3 ? 0.4 + 0.2 * age : 1) * 0.9; const cap = ul.cap * (age < 3 ? 0.4 + 0.2 * age : 1);
  let stim = s0.stim, stimCarry = 0, stimYear = s0.stim, inoc = s0.inoc, gdd10 = 0, wdmg = 0;
  const raked0 = ev.some((e) => e.t === 'rake' && e.d < bb); if (raked0) inoc *= 0.6;
  const band = ev.some((e) => e.t === 'band' && e.d < 215), fallN = Math.min(2, ev.filter((e) => e.t === 'fall' && e.d >= seas('fallobstRegelVon') && e.d <= jt(250, 'm')).length);
  const mum = ev.some((e) => e.t === 'mumien' && e.d < 200) || (o.prevEv || []).some((e) => e.t === 'mumien' && e.d >= seas('baumWinterVon'));
  let flyDays = 0, bloomDays = 0, mDays = 0, monCut = false, thinned = null;
  const fp = G.map(() => 0), F = G.map(() => 0), Leff = G.map(() => 0), gStim = G.map(() => 0);
  let wsF = 0, wsFn = 0, wsG = 0, wsGn = 0, lightJJ = 0, lightJJn = 0, gAcc = 0, gAccN = 0;
  const pol = G.map((g, i) => { const v = sorts[i]; if (v.sf >= 1) return 1; const donor = (o.donors || []).some((q) => q.art === t.art && q.v !== v.id && q.pl === 2 && Math.abs(q.b - B[i]) <= 6 && q.alive); return v.sf + (1 - v.sf) * (donor ? 1 : sp.neigh); });
  R.donor = G.map((g, i) => (o.donors || []).filter((q) => q.art === t.art && q.v !== sorts[i].id && q.pl === 2 && Math.abs(q.b - B[i]) <= 6 && q.alive).map((q) => q.v));
  const thr = GARD.hotel ? 11 : 13, lk = LAUSK[t.art] || 0;
  let laus = 0, lausS = 0, lausN = 0, lausMax = 0, antDays = 0;
  for (let d = 1; d <= 366; d++) {
    const tn = wx.tmin[d], tx = wx.tmax[d], tm = (tn + tx) / 2, rain = wx.rain[d], sm = season3(d, bb);
    // Eingriffe dieses Tages
    evOn(d).forEach((e) => {
      const gi = e.g, tgt = gi == null || gi < 0 ? G.map((_, i) => i) : [gi];
      if (e.t === 'cut') {
        const k = e.k, win = sm === 'winter';
        tgt.forEach((i) => {
          const g = G[i]; if (!g || (g.L <= 0.02 && k !== 'ws')) return;
          if (k === 'ws') { const n = g.ws; g.ws = 0; const dl = win ? 0.025 * n : sm === 'sommer' ? -0.02 * n : 0.01 * n; if (d >= seas('baumWinterVon')) stimCarry += dl; else { stim += dl; stimYear += dl; } }
          else if (k === 'comp' && i === 4) { g.L = 0; g.d = 0; g.ws = 0; g.bud = 0; const dl = win ? 0.08 : 0.03; if (d >= seas('baumWinterVon')) stimCarry += dl; else { stim += dl; stimYear += dl; } }
          else if (k === 'inw') { g.d = Math.max(0.3, g.d - 0.35); if (win && d < bb) g.bud *= 0.88; const dl = win ? 0.06 : sm === 'sommer' ? -0.04 : 0.02; if (d >= seas('baumWinterVon')) stimCarry += dl; else { stim += dl; stimYear += dl; } }
          else if (k === 'ableit') { g.L *= 0.78; g.a = Math.min(80, g.a + 8); if (d < bb) g.bud *= 0.9; const dl = win ? 0.05 : 0.01; if (d >= seas('baumWinterVon')) stimCarry += dl; else { stim += dl; stimYear += dl; } }
          else if (k === 'verj') { g.fw = Math.max(1, g.fw * 0.35); g.d = Math.max(0.3, g.d - 0.1); if (d < bb + 20) g.bud *= 0.75; const dl = win ? 0.07 : 0.02; if (d >= seas('baumWinterVon')) stimCarry += dl; else { stim += dl; stimYear += dl; } }
          else if (k === 'kopf') { g.L *= 0.5; if (d < bb + 20) g.bud *= 0.5; gStim[i] += 0.5; const dl = 0.3; if (d >= seas('baumWinterVon')) stimCarry += dl; else { stim += dl; stimYear += dl; } }
          else if (k === 'bind' && i > 0) g.aT = Math.max(g.a, 62);
        });
        stim = Math.max(-0.4, Math.min(0.8, stim));
      }
      if (e.t === 'thin' && thinned == null && d >= B[0] + 20 && d <= B[0] + 85) thinned = d;
      if (e.t === 'monilia' && d > bMain) monCut = true;
      if (e.t === 'waterT') W = Math.min(cap * 1.2, W + 100 / (Math.PI * Math.pow(geo0.R + 0.5, 2)));
      if (e.t === 'graft') {
        const i = e.g, g = G[i], v = sortOf(t.art, e.v), win = graftWin(e.k, bb); if (!g || !v || v.id !== e.v || sortArt(e.v) !== t.art) return;
        if (d < win[0] || d > win[1]) return;
        let tsum = 0; for (let q = d; q < d + 14; q++) tsum += (wx.tmax[Math.min(366, q)] + wx.tmin[Math.min(366, q)]) / 2;
        const tf = Math.max(0.5, Math.min(1, 0.6 + 0.4 * (tsum / 14 - 6) / 8));
        const timing = e.k === 'rind' ? (d >= bb + 4 ? 1 : 0.35) : e.k === 'kop' ? (d <= bb + 8 ? 1 : 0.6) : 1;
        const compat = t.art === 'birne' && ul.id === 'quitte' && v.q === false ? 0.3 : 1;
        const p = GRAFTM[e.k][1] * tf * timing * compat, ok = hashU(t.id + '|' + i + '|' + y + '|' + d + '|' + e.v + '|' + e.k) < p;
        R.graft.push({ g: i, v: e.v, k: e.k, d, p, ok, show: d + (e.k === 'oku' ? 21 : 25) });
        if (e.k === 'rind') { g.L = Math.min(g.L, 0.35); g.fw = 0; g.bud = 0; g.d = 0.2; g.ws = 0; gStim[i] += 0.6; }
      }
    });
    // Binden wirkt über einige Wochen
    G.forEach((g) => { if (g.aT && g.a < g.aT) g.a = Math.min(g.aT, g.a + 1); });
    const s = stageOf(d, sp.bloom + sortOf(t.art, t.v).bl);
    // Laub
    const S0 = S.reduce((a, v, i) => a + v * grpW(G[i], i), 0) / Math.max(0.01, G.reduce((a, g, i) => a + grpW(g, i), 0));
    const lf0 = SE.baumLaubAb - Math.round(40 * cl01((S0 - 0.25) / 0.4));
    const leaf = sp.evergreen ? 0.88 + 0.12 * (d < bb ? 0 : d < SE.baumLaubHerbst ? SS(bb, bMain + 18, d) : 1 - SS(lf0, SE.baumLaubWeg, d))
      : (d < bb ? 0 : d < SE.baumLaubHerbst ? SS(bb, bMain + 18, d) : 1 - SS(lf0, SE.baumLaubWeg, d));
    R.leaf[d] = leaf; R.scab[d] = S0;
    // Frostgrenze für immergrüne Arten (z. B. Zitrone, Olive; R4c)
    if (sp.frostMin != null && tn < sp.frostMin) {
      const k = Math.min(0.45, (sp.frostMin - tn) * 0.08);
      surv.forEach((_, i) => { surv[i] *= 1 - k; });
      if (!R.frost.some((f) => f[0] === d)) R.frost.push([d, tn, k]);
    }
    // Frost in Knospe und Blüte, je Sorte nach ihrem Stadium
    if (s >= 0.3 && d <= bMain + 20) {
      const fl = ev.some((e) => e.t === 'fleeceT' && d >= e.d && d - e.d < 5), H = crownOf(G, stem).H, tEff = tn + (fl ? (H <= 2.8 ? 2.5 : 0.6) : 0);
      G.forEach((g, i) => { const si = stageOf(d, sp.bloom + sorts[i].bl); if (si < 0.3 || d > B[i] + 14) return; const k = killAt(tEff, Math.min(1.1, si)); if (k > 0) { surv[i] *= 1 - k; if (i === 0 || !R.frost.some((f) => f[0] === d)) R.frost.push([d, tn, k]); } });
    }
    // Bienenflug in der Blüte, Monilia-Blütenwetter
    if (d >= bMain - 3 && d <= bMain + 7) { bloomDays++; if (tx >= thr && rain < 2) flyDays++; if (sp.mon === 'bluete' && rain >= 1 && tm >= 8 && tm <= 22) mDays++; }
    // Wasser im Wurzelraum
    // Baumscheibe: Gras unter dem Baum nimmt ihm Wasser. Freigehalten (gejätet, wirkt etwa 8 Wochen) oder gemulcht (die Saison)
    // verliert der Wurzelraum weniger; bei jungen Bäumen viel, bei alten wenig (Größenordnung aus Versuchen zur Baumstreifenpflege).
    const disc = discAt(ev, d), dk = disc ? (disc === 'mulchT' ? 0.25 : 0.15) * (0.3 + 0.7 * cl01(1 - (age - 1) / 6)) : 0;
    if (age >= 0) { W += rain; if (wx.drin) W = Math.max(W, 0.7 * cap); const et = wx.et0[d] * sp.kc * leaf * 0.7 * (1 - dk); W = Math.max(0, W - et * Math.min(1, W / (0.5 * cap))); W = Math.min(W, cap); }
    const wsd = Math.min(1, W / (0.35 * cap)); R.ws[d] = wsd;
    if (d >= bMain && d <= bMain + 120) { wsF += wsd; wsFn++; }
    // Fruchtansatz nach der Blüte, Junifruchtfall, Ausdünnen
    if (d === bMain + 8) {
      const noBee = sp.polArt === 'wind' || sp.polArt === 'partheno';
      const fly = Math.min(1, (flyDays / Math.max(1, bloomDays)) * 1.6), pw = noBee ? 1 : Math.min(1, 0.3 + 0.7 * fly + (GARD.hotel ? 0.08 : 0) + (bieneDa() ? BIENE.obst : 0));
      R.fly = flyDays; R.bloomDays = bloomDays; R.pw = pw;
      G.forEach((g, i) => { monD[i] = sp.mon === 'bluete' ? Math.min(0.7, mDays * 0.06 * sorts[i].sc * s0.mon) : 0; fp[i] = g.bud * surv[i] * 1.5 * pol[i] * pw * chillPen * (1 - monD[i]); F[i] = fp[i]; });
      R.pol = pol.map((p) => p * pw);
    }
    if (d === bMain + 40) G.forEach((g, i) => { F[i] = F[i] - 0.35 * Math.max(0, F[i] - 1) - 0.08 * F[i]; });
    if (thinned === d) G.forEach((g, i) => { F[i] = Math.min(F[i], 0.8); });
    if (d === bMain + 50) G.forEach((g, i) => { Leff[i] = thinned != null && thinned <= bMain + 50 ? F[i] : 0.5 * fp[i] + 0.5 * F[i]; });
    // Schwerer Behang: gestützt oder ausgedünnt hält der Baum, sonst bricht der schwerste Leitast
    if (sp.bruch && d === bMain + 51) { const L = G.reduce((a, g, i) => a + F[i] * grpW(g, i), 0) / Math.max(0.01, G.reduce((a, g, i) => a + grpW(g, i), 0)); R.schwer = L >= SCHWER.ab && capKg * L >= SCHWER.kg; R.bruchTag = Math.round(B[0] + sorts[0].h) - SCHWER.tage; }
    if (R.schwer && d === R.bruchTag && thinned == null && !stuetzAm(ev, d, wx, y)) { const i = [1, 2, 3].filter((q) => G[q] && G[q].L > 0.3).sort((a, q) => F[q] * G[q].L - F[a] * G[a].L)[0]; if (i) { G[i].L *= SCHWER.kurz; R.bruch = { d, g: i, az: G[i].az, kg: 0 }; R.snaps.push([d, G.map((g) => Object.assign({}, g))]); } }
    // Schorf: Infektionen nach Blattnässe und Temperatur (Primärinfektionen bis Ende Juni, danach Konidien von vorhandenen Flecken)
    if (sp.scab && d >= bb && d <= SE.baumSchorfBis) {
      const li = lightInOf(G), wet = wx.hum[d] * (1 + 0.25 * (1 - li));
      if (wet >= millsNeed(tm)) {
        let any = false;
        G.forEach((g, i) => { const sc = sorts[i].sc; if (d <= SE.baumSchorfErstBis && rain >= 0.5) { const dl = 0.03 * inoc * sc * (1 - S[i]); S[i] += dl; any = any || dl > 0.002; } if (d >= SE.baumSchorfZweitVon && S[i] > 0.01) S[i] += 0.035 * S[i] * sc * (1 - S[i]); });
        if (any && d <= SE.baumSchorfErstBis) R.infect.push(d);
      }
    }
    // Wickler: Eiablage und Larven nach Wärmesumme (Basis 10 °C), zweite Generation nur in warmen Jahren
    gdd10 += Math.max(0, tm - 10);
    if (sp.wick) { const P = s0.pop * sp.wf * (titsOn() ? 0.8 : 1); if (gdd10 >= 230 && gdd10 <= 520) wdmg += P * 0.12 / 290 * Math.max(0, tm - 10); if (d <= SE.baumWicklerBis && gdd10 >= 850 && gdd10 <= 1100) wdmg += P * 0.10 / 250 * Math.max(0, tm - 10) * (band ? 0.7 : 1); }
    // Blattläuse: wachsen an warmen Tagen, mit Ameisen schneller und kaum gefressen; ab Juli verhärten die Triebe, die Läuse wandern ab
    if (lk && d === bb + 10) laus = 0.03 * lk;
    if (laus > 0 && d > bb + 10 && d <= SE.baumLausBis) {
      const ant = tm > 10 && !leimOnEv(ev, o.prevEv, d); if (ant) antDays++;
      const gr = (tm > 11 ? Math.min(0.13, 0.016 * (tm - 11)) : 0) * (ant ? 1.6 : 1) * (d > SE.baumLausHart ? 0.3 : 1);
      const pr = (0.012 + (titsOn() ? 0.012 : 0) + (GARD.hotel ? 0.006 : 0) + WILDK.baum * wildKraft(y, d) + (d >= SE.baumLausRaeuber ? 0.025 : 0.004) + (d >= SE.baumLausWeg ? 0.04 : 0)) * (ant ? 0.45 : 1);
      laus = Math.max(0.002, Math.min(1, laus + laus * gr * (1 - laus) - pr * laus)); R.laus[d] = laus; lausS += laus; lausN++; lausMax = Math.max(lausMax, laus);
    }
    // Triebwachstum vom Austrieb bis Ende Juli
    if (d > bb && d <= SE.baumTriebBis) {
      const dg = SS(bb, SE.baumTriebBis, d) - SS(bb, SE.baumTriebBis, d - 1), Lr = F.reduce((a, v, i) => a + v * grpW(G[i], i), 0) / Math.max(0.01, G.reduce((a, g, i) => a + grpW(g, i), 0));
      const ageF = age < 4 ? 1.25 : Math.max(0.55, 1.25 - 0.035 * (age - 4)), vig = ul.vig * ageF * comp * (1 + 0.9 * Math.max(-0.4, stim)) * (0.4 + 0.6 * wsd) * (1 - 0.3 * Math.min(1.5, Lr)) * (1 - 0.5 * laus);
      const cg = crownOf(G, stem);
      G.forEach((g, i) => {
        if (g.L <= 0.02) return; const a = g.a * Math.PI / 180, space = i === 0 ? 1 - Math.min(0.95, cg.H / ul.H) : 1 - Math.min(0.95, g.L * Math.sin(a) / ul.R);
        const v2 = vig * (1 + gStim[i]), dL = 0.42 * v2 * (0.5 + 0.9 * Math.cos(a)) * space * dg;
        g.L += dL; g.d += 0.1 * v2 * dg * (i === 0 ? 0.6 : 1);
      });
      gAcc += vig * dg; gAccN += dg;
    }
    if (d >= SE.baumLichtVon && d <= SE.baumLichtBis) { lightJJ += lightInOf(G); lightJJn++; }
    if (d % 10 === 0 || evOn(d).length) R.snaps.push([d, G.map((g) => Object.assign({}, g))]);
    const cg = crownOf(G, stem); R.geo.R[d] = cg.R; R.geo.H[d] = cg.H; R.geo.cy[d] = cg.cy; R.geo.r[d] = cg.r;
  }
  // Ernte je Astgruppe
  const wf = wsFn ? wsF / wsFn : 1, li = lightJJn ? lightJJ / lightJJn : lightInOf(G), W2 = Math.min(0.6, wdmg);
  const wsum = G.reduce((a, g, i) => a + grpW(g, i), 0) || 1, geoB = { R: R.geo.R[bMain] || geo0.R }, capB = sp.ykg * Math.PI * Math.pow(Math.max(geo0.R, Math.min(geoB.R, geo0.R + 0.15)), 2) * comp;
  const lausM = lausN ? lausS / lausN : 0;
  const monF = sp.mon === 'frucht' ? Math.min(0.5, (0.03 + 0.5 * W2) * (t.art === 'zwetschge' ? 1 : 0.5) * (mum ? 0.6 : 1)) : 0;
  // Zu kühl: Die Früchte werden nicht reif (Y2). Maß ist die Wärme über 7 °C, die Ulm vom selben Blühtag an über dieselbe Zeit bietet.
  const reifF = (i) => { if (!climNow()) return 1; let ist = 0, soll = 0; const h = sorts[i].h, b0 = sp.bloom + sorts[i].bl; for (let q = 0; q < h; q++) { soll += Math.max(0, tRef(Math.min(366, b0 + q)) - 7); const d = Math.min(366, B[i] + q); ist += B[i] + q > 366 ? 0 : Math.max(0, (wx.tmax[d] + wx.tmin[d]) / 2 - 7); } return soll > 0 ? waermeF(ist / soll, true) : 1; };
  R.grp = G.map((g, i) => {
    const reif = reifF(i), v = sorts[i], sh = grpW(s0.G[i], i) / Math.max(0.01, s0.G.reduce((a, q, j) => a + grpW(q, j), 0)), Lr = F[i];
    const mf = Math.max(0.6, Math.min(1.25, 1 / (1 + sp.sizeK * (Lr - 0.8)))) * (0.7 + 0.3 * wf) * (0.88 + 0.12 * li), Sf = Math.min(0.9, 1.1 * S[i]);
    const h0 = Math.min(345, B[i] + v.h), h1 = Math.min(360, h0 + v.hl), bird = birdTree(t, ev, h0, h1);
    // Sturm und Makaken der Reihe nach: Verlust als Anteil der ganzen Ernte dieser Astgruppe; gepflückte Früchte trifft es nicht mehr
    const weg = []; let rest = 1; if (R.bruch && R.bruch.g === i) { rest = 1 - SCHWER.weg; weg.push({ d: R.bruch.d, f: SCHWER.weg, bruch: 1 }); } sturmObst(ev, wx, y, B[i], h0, h1).concat(affenObst(ev, h0, h1)).sort((a, q) => a[0] - q[0]).forEach(([d, a, reif, s]) => { const f = Math.max(0, rest - cl01((d - h0) / Math.max(1, h1 - h0))) * a; rest -= f; weg.push({ d, f, reif, s, affe: reif == null }); });
    const vor = (1 - 0.45 * Sf) * (1 - 0.8 * W2) * (1 - monF) * (1 - bird) * (1 - 0.35 * lausM) * reif, usable = vor * rest, kgv = capB * sh * Lr * mf * usable;
    weg.forEach((q) => { if (q.bruch) { R.bruch.kg += capB * sh * Lr * mf * vor * q.f; return; } const L = q.affe ? R.affe : R.sturm, o = L.find((x) => x.d === q.d) || (L.push({ d: q.d, kg: 0, reif: 0, s: q.s }), L[L.length - 1]); o.kg += capB * sh * Lr * mf * vor * q.f * (rindeOffen(t) ? SCHAF.rinde : 1); o.reif = Math.max(o.reif, q.reif || 0); });
    return { v: v.id, sh, fp: fp[i], F: Lr, Leff: Leff[i], mf, Sf, surv: surv[i], pol: R.pol ? R.pol[i] : 0, mon: monD[i], kg: rindeOffen(t) ? kgv * SCHAF.rinde : kgv, n: Math.round(capB * sh * Lr / v.m), hw: [h0, h1], usable, bird, weg, rest, reif };
  });
  R.kg = R.grp.reduce((a, q) => a + q.kg, 0); R.wick = W2; R.monF = monF; R.lightIn = li; R.wf = wf; R.thinned = thinned; R.band = band; R.lausM = lausM; R.lausMax = lausMax; R.ants = antDays; R.leim = leimOnEv(ev, o.prevEv, 366) || leimOnEv(ev, o.prevEv, 1);
  R.Sleaf = S.reduce((a, v, i) => a + v * grpW(G[i], i), 0) / wsum;
  // Zustand am Jahresende: Wachstum, Wasserschosse, Fruchtholz, Blütenknospen fürs nächste Jahr
  const gEff = gAccN ? gAcc / gAccN : 0.5, vp = 1 - 0.45 * cl01(gEff - 0.6), ff = ul.ff, jv = SS(ff - 1.5, ff + 1.5, age + 1);
  const raked = ev.some((e) => e.t === 'rake' && e.d >= seas('harkeVon')), ageE = age < 4 ? 1.25 : Math.max(0.55, 1.25 - 0.035 * (age - 4)), wsNew = 8 * Math.max(0, stimYear) + (ul.vig * ageE > 0.9 ? 1.2 : 0.5);
  const E = { age: age + 1, stim: Math.max(0, Math.min(0.8, stimCarry)), inoc: Math.max(0.15, Math.min(1.8, (0.25 + 1.3 * R.Sleaf) * (raked ? 0.4 : 1))), pop: Math.max(0.15, Math.min(1.6, s0.pop * (0.7 + 2.2 * W2) * (band ? 0.6 : 1) * Math.pow(0.85, fallN))), mon: sp.mon === 'bluete' ? (monCut ? 0.3 + 0.5 * monD[0] : 0.4 + 1.5 * Math.max(...monD)) : s0.mon };
  E.G = G.map((g, i) => {
    const n = Object.assign({}, g); delete n.aT;
    if (sp.mon === 'bluete' && !monCut) n.L *= 1 - 0.15 * monD[i];
    const newWs = g.L > 0.2 ? wsNew * (i === 0 ? 0.16 : i === 4 ? 0.08 : 0.28) + 2 * gStim[i] + (i > 0 && i < 4 && g.a < 25 ? 0.5 : 0) : 0;
    n.d = Math.min(2.2, n.d + 0.07 * g.ws); n.ws = Math.min(12, Math.round((g.ws + newWs) * 10) / 10); n.fw = g.L > 0.05 ? g.fw + 1 : 0;
    const gr = R.graft.filter((q) => q.g === i && q.ok).pop(); if (gr) { n.v = gr.v; if (gr.k === 'kop') n.fw = 1; if (gr.k === 'oku') n.fw = Math.min(n.fw, 1.5); }
    const inh = Math.max(0.08, Math.min(1.25, 1.3 - 0.8 * sortOf(t.art, n.v).alt * Leff[i])), af = 0.55 + 0.6 * Math.sin(n.a * Math.PI / 180);
    n.bud = n.L < 0.15 ? 0 : Math.max(0, Math.min(1.6, 1.3 * jv * woodQ(n.fw) * af * (0.4 + 0.6 * li) * vp * inh * (1 - 0.5 * S[i]) * (0.8 + 0.2 * wf) * (gr && gr.k === 'oku' ? 0.3 : 1)));
    return n;
  });
  R.end = E; R.stimYear = stimYear; R.gEff = gEff;
  return R;
};
// alle Bäume für das laufende Jahr; erst die Blüte aller Sorten (Pollenspender), dann die Rechnung je Baum
let TSIM = {}, tKey = '', treeVer = 0;
const donorsOf = (y, wx, wxp) => {
  const out = [];
  GARD.trees.forEach((t) => { const sp = OBST[t.art], ul = ulOf(t.art, t.ul); if (t.s.age + 1 < ul.ff - 0.5) return; const r = treeYear(t, { y, wx: thBaumWx(t, wx, y), wxp: thBaumWx(t, wxp, y - 1), ev: [], donors: [] });
    t.s.G.forEach((g, i) => { if (g.L <= 0.3 || g.bud <= 0.05) return; const v = sortOf(t.art, g.v); out.push({ art: t.art, v: v.id, pl: v.pl, b: r.B[i], alive: r.grp[i].surv > 0.15, tr: t.id }); }); });
  return out;
};
const treesRun = (force) => {
  const y = st.year, key = JSON.stringify([GARD.trees, TACTS.filter((e) => e.y >= y - 1), y, GARD.loc, GARD.hotel, GARD.nest, WX.real, WX.realTo, WX.fcTo, bieneDa(), GARD.trees.map(rindeOffen), wildArt() && wildArt().obst ? [GARD.zaun, dogOn(), wildAb()] : 0, waldSig(), thBaumSig(), wildSig()]);
  if (!force && key === tKey) return TSIM; tKey = key;
  const wxp = wxYear(y - 1, GARD.loc), donors = donorsOf(y, WX, wxp);
  TSIM = {}; GARD.trees.forEach((t) => { TSIM[t.id] = treeYear(t, { y, wx: thBaumWx(t, WX, y), wxp: thBaumWx(t, wxp, y - 1), ev: tactsOf(t.id, y), prevEv: tactsOf(t.id, y - 1), donors }); });
  treeVer++; return TSIM;
};
// Krone an einem Tag: für Licht, Schatten und Bild
const treeGeoAt = (t, d) => { if (t.k) return waldGeo(t, d); /* Baum ohne Obst */ const r = TSIM[t.id]; const q = Math.max(1, Math.min(366, Math.round(d))); if (!r) { const c = crownOf(t.s.G, ulOf(t.art, t.ul).stem); return Object.assign(c, { leaf: 0 }); } return { R: r.geo.R[q], H: r.geo.H[q], cy: r.geo.cy[q], r: r.geo.r[q], leaf: r.leaf[q] }; };
const groupsAt = (t, d) => { const r = TSIM[t.id]; if (!r || !r.snaps.length) return t.s.G; let best = r.snaps[0]; r.snaps.forEach((sn) => { if (sn[0] <= d) best = sn; }); return best[0] <= d ? best[1] : t.s.G; };
// Ernte: je Obstart, linear über das Erntefenster jeder Sorte
const fruitByK = (d0, d1) => { const o = {}; GARD.trees.forEach((t) => { const r = TSIM[t.id]; if (!r) return; const k = OBST[t.art].k; r.grp.forEach((q) => { const f = (d) => cl01((d - q.hw[0]) / Math.max(1, q.hw[1] - q.hw[0])), g = q.kg * (f(d1) - f(d0)); if (g > 0.005) o[k] = (o[k] || 0) + g; }); }); return o; };
const fruitTo = (d) => Object.values(fruitByK(0, d)).reduce((a, v) => a + v, 0);
// Wurzeln der Bäume im Beet: Anteil je Feld (0–1), nach Abstand, Kronengröße, Unterlage und Alter
const treeRootsOf = (c) => { const out = []; GARD.trees.forEach((t) => { const ul = ulOf(t.art, t.ul), g = TSIM[t.id] ? TSIM[t.id].geo.R[200] : crownOf(t.s.G, ul.stem).R, Rr = 1.25 * g + 0.5, dist = Math.hypot(c.x - t.x, c.z - t.z), ov = cl01(1 - dist / Rr) * ul.root * Math.min(1, (t.s.age + 1) / 6); if (ov > 0.01 && TSIM[t.id]) out.push([ov, TSIM[t.id].leaf]); }); return out.concat(waldRootsOf(c)); };
// Vorschau: dasselbe Jahr mit einem zusätzlichen Eingriff; Wirkung auf diese Ernte und die Blütenknospen im nächsten Jahr
const treePreview = (t, e) => {
  const y = st.year, wxp = wxYear(y - 1, GARD.loc), donors = donorsOf(y, WX, wxp), ev = tactsOf(t.id, y).concat([Object.assign({ y, tr: t.id }, e)]);
  const a = TSIM[t.id] || treeYear(t, { y, wx: WX, wxp, ev: tactsOf(t.id, y), donors }), b = treeYear(t, { y, wx: WX, wxp, ev, prevEv: tactsOf(t.id, y - 1), donors });
  const bud = (r) => { const w = r.end.G.reduce((s, g, i) => s + grpW(g, i), 0) || 1; return r.end.G.reduce((s, g, i) => s + g.bud * grpW(g, i), 0) / w; };
  const ws = (r) => r.end.G.reduce((s, g) => s + g.ws, 0);
  return { kg: [a.kg, b.kg], bud: [bud(a), bud(b)], R: [a.end ? crownOf(a.end.G, ulOf(t.art, t.ul).stem).R : 0, crownOf(b.end.G, ulOf(t.art, t.ul).stem).R], ws: [ws(a), ws(b)], li: [lightInOf(a.end.G), lightInOf(b.end.G)], mf: [a.grp[0].mf, b.grp[0].mf], r: b };
};
// in die Zukunft: Größe und Ertrag ohne Schnitt oder mit jährlichem Erhaltungsschnitt, Wetter aus dem Klimamodell
const treeProject = (t, years, care) => {
  let s = t.s, prev = []; const out = [];
  for (let k = 0; k < years; k++) {
    const y = st.year + k, tt = Object.assign({}, t, { s }), ev = [];
    if (care) { const G = s.G; if (G[4].L > 0.3) ev.push({ t: 'cut', k: 'comp', g: 4, d: 50 }); ev.push({ t: 'cut', k: 'ws', g: -1, d: 50 }); G.forEach((g, i) => { if (g.d > 1 && i < 4) ev.push({ t: 'cut', k: 'inw', g: i, d: 52 }); if (g.fw > 6 && i > 0 && i < 4) ev.push({ t: 'cut', k: 'verj', g: i, d: 53 }); if (i > 0 && i < 4 && g.L * Math.sin(g.a * Math.PI / 180) > ulOf(t.art, t.ul).R * 0.85) ev.push({ t: 'cut', k: 'ableit', g: i, d: 54 }); if (s.age < 6 && i > 0 && i < 4 && g.a < 50) ev.push({ t: 'cut', k: 'bind', g: i, d: 140 }); }); ev.push({ t: 'cut', k: 'ws', g: -1, d: 185 }); ev.push({ t: 'thin', d: 0 }); }
    const r0 = treeYear(tt, { y, wx: wxYear(y, GARD.loc), wxp: wxYear(y - 1, GARD.loc), ev: [], donors: [] });
    if (care) { const th = ev.find((e) => e.t === 'thin'); th.d = r0.bloom + 45; }
    const r = care ? treeYear(tt, { y, wx: wxYear(y, GARD.loc), wxp: wxYear(y - 1, GARD.loc), ev, prevEv: prev, donors: [] }) : r0;
    const c = crownOf(r.end.G, ulOf(t.art, t.ul).stem); out.push({ y, H: c.H, R: c.R, kg: r.kg, r: c.r, cy: c.cy }); s = r.end; prev = ev;
  }
  return out;
};
// Jahreswechsel: Endzustand wird Startzustand
const treesNewYear = () => { treesRun(true); GARD.trees.forEach((t) => { const r = TSIM[t.id]; if (r) t.s = structuredClone(r.end); }); tKey = ''; };
// Vorschläge für den Schnitt, nach Dringlichkeit; jede Zeile: [Art, Gruppe, Grund]
const pruneSuggest = (t, d) => {
  if (OBST[t.art].staude) return [];
  const G = groupsAt(t, d), ul = ulOf(t.art, t.ul), out = [], wsT = Math.round(G.reduce((a, g) => a + g.ws, 0));
  if (G[4] && G[4].L > 0.3) out.push(['comp', 4, 'Ein steiler Trieb macht der Mitte Konkurrenz: die Krone wird dicht und hoch']);
  if (wsT >= 1) out.push(['ws', -1, wsT + ' Wasserschoss' + (wsT > 1 ? 'e' : '') + ' im Baum']);
  G.forEach((g, i) => { if (i < 4 && g.L > 0.2 && g.d > 1.05) out.push(['inw', i, grpName(g, i) + ' ist zu dicht']); });
  G.forEach((g, i) => { if (i > 0 && i < 4 && g.L > 0.2 && g.fw > 6.5) out.push(['verj', i, grpName(g, i) + ': Fruchtholz ' + Math.round(g.fw) + ' Jahre alt, die Früchte werden klein']); });
  G.forEach((g, i) => {
    if (!(i > 0 && i < 4 && g.L > 0.3)) return; const a = g.a * Math.PI / 180, az = g.az * Math.PI / 180, hx = g.L * Math.sin(a), tx = t.x + Math.sin(az) * hx, tz = t.z - Math.cos(az) * hx;
    const over = BEDS.find((b) => Math.abs(tx - b.x) < b.w / 2 + 0.1 && Math.abs(tz - b.z) < b.d / 2 + 0.1);
    if (over) out.push(['ableit', i, grpName(g, i) + ' ragt über ' + beetQ(over) + ' und nimmt ihm Licht']);
    else if (hx > ul.R * 0.9) out.push(['ableit', i, grpName(g, i) + ' wird für die Unterlage zu lang']);
  });
  G.forEach((g, i) => { if (i > 0 && i < 4 && g.L > 0.2 && g.a < 45 && t.s.age < 8 && !OBST[t.art].wild) out.push(['bind', i, grpName(g, i) + ' steht steil (' + Math.round(g.a) + '°): wächst stark und blüht wenig']); });
  return out;
};
// Schnittzeit je Art und Jahreszeit
const cutOk = (t, k, d) => {
  if (OBST[t.art].staude) return OBST[t.art].staude;
  const r = TSIM[t.id], bb = r ? r.bb : 90, sp = OBST[t.art], hEnd = r ? Math.max(...r.grp.map((q) => q.hw[1])) : 210;
  if (k === 'bind') return d >= seas('bindenVon') && d <= seas('bindenBis') ? '' : mj('Binden geht von April bis August, wenn die Äste biegsam sind');
  if (sp.cut === 'ernte') return d >= hEnd - 5 && d <= hEnd + 45 ? '' : (k === 'ws' && d >= seas('sauerSchnittVon') && d <= seas('baumSommerBis') ? '' : 'Sauerkirschen schneidet man direkt nach der Ernte: dann heilen die Wunden schnell, Monilia und Bleiglanz haben es schwer');
  if (k === 'ws' || k === 'inw' || k === 'ableit') return (d < bb + 5 || d >= seas('baumWinterVon') || (d >= seas('baumSommerVon') && d <= seas('baumSommerBis'))) ? '' : mj('Schnittzeit: Winter (November bis März) oder Sommer (Mitte Juni bis August)');
  return d < bb + 5 || d >= seas('baumWinterVon') ? '' : 'Diesen Schnitt macht man im Winter, wenn der Baum ohne Laub ist';
};
// Aufgaben für die Bäume; act: 'T:Art:Gruppe:Sorte/Schnitt', tr: Baum
const treeTasks = (d) => {
  const out = [], y = st.year;
  if (!GARD.hotel && gabEs('hotel') && d >= seas('hotelVon') && d <= seas('hotelBis') && GARD.trees.some((t) => OBST[t.art].neigh < 1)) out.push({ a: seas('hotelVon'), e: seas('hotelBis'), b: -1, tr: GARD.trees[0].id, act: 'T:hotel', t: 'Nisthilfe für Mauerbienen aufhängen: sie bestäuben Obstblüten schon ab etwa 10 °C' });
  GARD.trees.forEach((t) => {
    const r = TSIM[t.id]; if (!r) return; const sp = OBST[t.art], nm = treeShort(t), ev = tactsOf(t.id, y), has = (k, a0, a1) => ev.some((e) => e.t === k && e.d >= a0 && e.d <= a1), G = groupsAt(t, d), ul = ulOf(t.art, t.ul);
    // Schnitt
    const sug = pruneSuggest(t, d).filter(([k]) => !cutOk(t, k, d));
    const winterCut = sp.cut === 'winter' && (d <= Math.min(seas('schnittWinterBis'), r.bb) || d >= seas('schnittWinterVon')), afterHarvest = sp.cut === 'ernte' && !cutOk(t, 'verj', d);
    if (winterCut || afterHarvest) { const arten = {}; sug.forEach(([k, g, why]) => { if (k !== 'bind') (arten[k] = arten[k] || []).push([g, why]); }); // je Schnittart eine Aufgabe, auch für mehrere Äste
      Object.entries(arten).slice(0, 2).forEach(([k, L]) => out.push({ a: d, e: d, b: -1, tr: t.id, act: 'T:cut:' + L.map((q) => q[0]).join('+') + ':' + k, t: nm + ': ' + CUTK[k][0] + (L[0][0] >= 0 ? ' (' + L.map(([g]) => grpName(G[g], g)).join(', ') + ')' : '') + '. ' + L.map((q) => q[1]).join('. ') })); }
    if (d >= seas('wasserschossVon') && d <= seas('wasserschossBis') && sp.cut === 'winter') { const ws = G.reduce((a, g) => a + g.ws, 0); if (ws >= 2) out.push({ a: seas('wasserschossVon'), e: seas('wasserschossBis'), b: -1, tr: t.id, act: 'T:cut:-1:ws', t: nm + ': Wasserschosse ausreißen (Junischnitt), dann treiben sie kaum nach' }); }
    if (d >= seas('tippBindenVon') && d <= seas('tippBindenBis') && t.s.age < 8) { const st2 = sug.find(([k]) => k === 'bind'); if (st2) out.push({ a: seas('tippBindenVon'), e: seas('tippBindenBis'), b: -1, tr: t.id, act: 'T:cut:' + st2[1] + ':bind', t: nm + ': ' + grpName(G[st2[1]], st2[1]) + ' flacher binden, dann trägt er früher' }); }
    // Reiser und Veredeln
    const sc = scionsFor(y, d), gsorts = gardenSorts(), missing = (OSORT[t.art] || []).find((v) => v.pl === 2 && !gsorts[v.id] && v.sc < 0.3 && Math.abs(v.bl - sortOf(t.art, t.v).bl) <= 4);
    const needPol = sortOf(t.art, t.v).sf < 1 && !(r.donor[0] || []).length;
    if (needPol && missing && d >= seas('boerseVon') && d <= seas('boerseBis') && !sc[missing.id]) out.push({ a: seas('boerseVon'), e: seas('boerseBis'), b: -1, tr: t.id, act: 'T:reiser:-1:' + missing.id, t: 'Reiserbörse: Edelreiser von ‚' + missing.n + '‘ holen. Guter Pollenspender für ' + nm + (sortOf(t.art, t.v).pl === 3 ? ', der als triploide Sorte selbst keinen Pollen gibt' : '') });
    const sv = Object.keys(sc).find((v) => sc[v] === 'winter' && sortArt(v) === t.art && !t.s.G.some((g) => g.v === v) && !ev.some((e) => e.t === 'graft' && e.v === v));
    const gi = [1, 2, 3].filter((i) => G[i].L >= 0.2).sort((a, b) => G[b].fw - G[a].fw)[0];
    if (sv && gi != null && d >= Math.max(seas('rindeVon'), r.bb + 4) && d <= seas('rindeBis')) { out.push({ a: Math.max(seas('rindeVon'), r.bb + 4), e: seas('rindeBis'), b: -1, tr: t.id, act: 'T:graft:' + gi + ':' + sv + ':rind', t: nm + ': ' + grpName(G[gi], gi) + ' mit ‚' + sortOf(t.art, sv).n + '‘ umveredeln (Rindenpfropfen, die Rinde löst sich jetzt)' }); }
    // Frost in der Blüte
    if (d >= r.bb && d <= r.bloom + 10) { const h = frostHorizon(d); for (let q = d; q <= Math.min(r.bloom + 10, d + h); q++) { if (WX.tmin[q] >= -1.5) continue; const small = r.geo.H[q] <= 2.8; if (!ev.some((e) => e.t === 'fleeceT' && q >= e.d && q - e.d < 5)) out.push(small ? { b: -1, tr: t.id, act: 'T:fleeceT', n: true, t: nm + ': Frost bis ' + Math.round(WX.tmin[q]).toString().replace('-', '−') + ' °C in der Nacht zum ' + fmt(q) + ', mitten in der Blüte. ' + VLIES + ' über den kleinen Baum' } : { b: -1, tr: t.id, t: nm + ': Frost in der Nacht zum ' + fmt(q) + ' trifft die Blüte. Ein großer Baum lässt sich kaum schützen', n: true }); break; } }
    // Ausdünnen nach dem Junifruchtfall
    const over = r.grp.some((q) => q.fp - 0.35 * Math.max(0, q.fp - 1) - 0.08 * q.fp > 0.95);
    if (over && !OBST[t.art].wild && r.thinned == null && d >= r.bloom + 38 && d <= r.bloom + 62) out.push({ a: r.bloom + 38, e: r.bloom + 62, b: -1, tr: t.id, act: 'T:thin', n: true, t: nm + ' trägt zu viel: auf eine Frucht je Büschel ausdünnen, eine Handbreit Abstand. Größere Früchte, und nächstes Jahr blüht er wieder' });
    // Stare an Kirschen: Netz, sobald die Früchte sich färben
    if (BIRDTREE[t.art] && r.kg > 0.3 && !ev.some((e) => e.t === 'netT') && d >= r.bloom + 30 && d <= r.bloom + 70) out.push({ a: r.bloom + 30, e: r.bloom + 70, b: -1, tr: t.id, act: 'T:netT', t: nm + ': Netz über die Krone, bevor die Stare die Kirschen holen' });
    // Makaken: Netz über reifes Obst. Sturm: Stützen vorher, Früchte danach aufsammeln
    { const hEnd = Math.max(...r.grp.map((q) => q.hw[1])), h0 = Math.min(...r.grp.map((q) => q.hw[0])), A = wildArt();
      if (A && A.obst && !BIRDTREE[t.art] && r.kg > 0.3 && !GARD.zaun && !ev.some((e) => e.t === 'netT') && d >= h0 - 20 && d < hEnd) { const e = boarDays().find((q) => q.d >= d && q.d - d <= BOARWARN && q.d < hEnd); if (e) out.push({ b: -1, tr: t.id, act: 'T:netT', n: true, t: nm + ': Netz über die Krone, Makaken sind in der Nähe' }); }
      if (WX.storm && r.kg > 0.3 && !treeCan('stuetz', t.id, {}, d)) { const h = frostHorizon(d); for (let q = d; q <= Math.min(hEnd, d + h); q++) if (sturmTag(WX, q)) { out.push({ b: -1, tr: t.id, act: 'T:stuetz', n: true, t: nm + ': Sturm am ' + fmt(q) + '. Stützen unter die schweren Äste stellen' }); break; } }
      if (!WX.storm && r.schwer && !treeCan('stuetz', t.id, {}, d)) out.push({ a: r.bloom + 60, e: r.bruchTag, b: -1, tr: t.id, act: 'T:stuetz', n: true, t: nm + ' trägt schwer. Stützen unter die Äste stellen, sonst bricht vor der Ernte einer' });
      if (sturmLiegt(t, d)) out.push({ b: -1, tr: t.id, act: 'T:sturmobst', n: true, t: nm + ': Der Sturm hat Früchte abgeworfen. Aufsammeln, die guten kommen in den Korb' }); }
    // Wickler
    if (sp.wick && !r.band && d >= seas('guertelVon') && d <= seas('guertelBis')) out.push({ a: seas('guertelVon'), e: seas('guertelBis'), b: -1, tr: t.id, act: 'T:band', t: nm + ': Wellpappgürtel um den Stamm, darin verpuppen sich die Raupen des ' + sp.wick + 's' });
    if (gabEs('garten:leim') && LAUSK[t.art] && !r.leim && r.lausMax > 0.3 && d >= seas('leimVon') && d <= seas('leimBis')) out.push({ a: seas('leimVon'), e: seas('leimBis'), b: -1, tr: t.id, act: 'T:leim', t: nm + ': Leimring um den Stamm, dann können die Ameisen die Läuse nicht mehr hüten' });
    if (sp.wick && r.wick > 0.05 && d >= seas('fallobstVon') && d <= seas('fallobstBis')) out.push({ a: seas('fallobstVon'), e: seas('fallobstBis'), b: -1, tr: t.id, act: 'T:fall', t: nm + ': Fallobst aufsammeln, darin stecken Wicklerraupen' });
    // Wasser
    if (d >= seas('baumDurstVon') && d <= seas('baumDurstBis') && r.ws[d] < 0.5 && !ev.some((e) => e.t === 'waterT' && e.d <= d && e.d > d - 6)) out.push({ b: -1, tr: t.id, act: 'T:waterT', n: true, t: nm + ' hat Durst' + (t.s.age < 3 ? ' (frisch gepflanzt, Wurzeln noch klein)' : ul.id === 'm9' ? ' (M9 wurzelt flach)' : '') + ': 100 l auf die Baumscheibe' });
    // Monilia an Kirschen
    if (sp.mon === 'bluete' && r.grp.some((q) => q.mon > 0.03) && !has('monilia', r.bloom, 366) && d >= r.bloom + 10 && d <= r.bloom + 45) out.push({ a: r.bloom + 10, e: r.bloom + 45, b: -1, tr: t.id, act: 'T:monilia', n: true, t: nm + ': Monilia-Spitzendürre. Welke Triebspitzen bis ins gesunde Holz zurückschneiden' });
    // Ernte
    const byV = {}; r.grp.forEach((q) => { const o = byV[q.v] || (byV[q.v] = { v: q.v, kg: 0, hw: [q.hw[0], q.hw[1]] }); o.kg += q.kg; o.hw = [Math.min(o.hw[0], q.hw[0]), Math.max(o.hw[1], q.hw[1])]; });
    Object.values(byV).forEach((q) => { if (q.kg > 0.2) { const v = sortOf(t.art, q.v); out.push({ a: q.hw[0], e: q.hw[1], b: -1, tr: t.id, t: OBST[t.art].pl + ' ‚' + v.n + '‘ pflücken' + (t.art === 'apfel' || t.art === 'birne' ? ': reif, wenn sich der Stiel mit einer Drehung löst' : '') + (v.lager ? ' · Lager: ' + v.lager : '') }); } });
    // Laub und Fruchtmumien
    if (sp.scab && r.Sleaf > 0.03 && d >= seas('laubVon') && d <= seas('laubBis') && !has('rake', 280, 366)) out.push({ a: seas('laubVon'), e: seas('laubBis'), b: -1, tr: t.id, act: 'T:rake', t: nm + ': schorfiges Laub zusammenrechen und abdecken. Darin reifen im Frühjahr die Sporen' });
    if (sp.mon === 'frucht' && r.monF > 0.03 && (d >= seas('mumienVon') || d <= seas('mumienBis')) && !has('mumien', 1, 366)) out.push({ a: d, e: d, b: -1, tr: t.id, act: 'T:mumien', t: nm + ': Fruchtmumien aus dem Baum holen, sie tragen Monilia ins nächste Jahr' });
  });
  return out;
};
// Ist ein Eingriff heute möglich? '' = ja, sonst der Grund (gilt für beide Modi, geprüft im Befehl)
// Zustand der Baumscheibe an Tag d: 'mulchT' (Mulch bis Ende der Saison), 'disc' (frei, etwa 8 Wochen) oder ''
const discAt = (ev, d) => { let k = ''; ev.forEach((e) => { if (e.t === 'mulchT' && d >= e.d && d <= seas('mulchBis')) k = 'mulchT'; else if (e.t === 'disc' && d >= e.d && d - e.d < 56 && k !== 'mulchT') k = 'disc'; }); return k; };
// Obst, das nach einem Sturm noch unter dem Baum liegt und taugt (fast reif, zu Hause reift es nach)
const sturmLiegt = (t, d) => { const r = TSIM[t.id]; if (!r) return null; const q = Math.floor(d); return r.sturm.find((s) => q >= s.d && q - s.d <= STURMOBST.liegt && s.reif > 0.3 && s.kg > 0.05 && !TACTS.some((e) => e.t === 'sturmobst' && e.tr === t.id && e.y === st.year && e.d >= s.d && e.d <= s.d + STURMOBST.liegt)) || null; };
const sturmPick = (tr, d, an) => { const t = treeById(tr); if (!t) return; if (!an) { st.pick = st.pick.filter((p) => !(p.b === 'sturm' && p.y === st.year && p.d === d && p.k === OBST[t.art].k)); return; } const s = sturmLiegt(t, d); if (s) st.pick.push({ y: st.year, d, b: 'sturm', k: OBST[t.art].k, kg: +(s.kg * STURMOBST.sammeln).toFixed(3) }); };
const treeCan = (t, tr, o, d) => {
  if (t === 'reiser') { if (!sortArt(o.v)) return 'unbekannte Sorte'; if (!((d >= seas('reiserVon')) || d <= seas('reiserBis'))) return mj('Edelreiser schneidet man im Winter, wenn sie ruhen (Dezember bis März)'); if (tr === 'boerse') return d >= seas('boerseOffenVon') && d <= seas('reiserBis') ? '' : mj('Reiserbörsen gibt es von Mitte Januar bis März'); const tt = treeById(tr); return tt && tt.s.G.some((g) => g.v === o.v && g.L > 0.2) ? '' : 'Dieser Baum trägt die Sorte nicht'; }
  const tree = treeById(tr); if (!tree) return 'kein Baum'; const r = TSIM[tr], bb = r ? r.bb : 90, bl = r ? r.bloom : 120, sp = OBST[tree.art];
  if (t === 'cut') { if (!CUTK[o.k]) return 'unbekannter Schnitt'; const G = groupsAt(tree, d); if (o.k === 'comp' && !(G[4] && G[4].L > 0.3)) return 'kein Konkurrenztrieb'; if (o.k === 'ws' && !G.some((g, i) => (o.g == null || o.g < 0 || o.g === i) && g.ws >= 0.5)) return 'keine Wasserschosse'; if (o.k !== 'ws' && o.k !== 'comp' && !(G[o.g] && G[o.g].L > 0.2)) return 'Ast fehlt'; if (o.k === 'bind' && !(o.g > 0 && o.g < 4)) return 'nur Leitäste'; return cutOk(tree, o.k, d); }
  if (t === 'thin' && sp.wild) return 'Diese Früchte dünnt niemand aus';
  if (t === 'thin') return d >= bl + 20 && d <= bl + 85 ? (r && r.thinned != null ? 'schon ausgedünnt' : '') : 'Ausdünnen geht von etwa drei bis zwölf Wochen nach der Blüte';
  if (t === 'fleeceT') return d >= bb - 5 && d <= bl + 10 ? '' : VLIES + ' hilft nur in der Blüte';
  if (t === 'band') return sp.wick ? (d >= seas('guertelRegelVon') && d <= seas('guertelRegelBis') ? '' : mj('Wellpappgürtel legt man im Juni an')) : 'kein Wickler an dieser Art';
  if (t === 'leim') return !gabEs('garten:leim') ? 'Leimringe gibt es hier noch nicht' : !LAUSK[tree.art] ? 'an dieser Art hüten Ameisen keine Läuse' : TACTS.some((e) => e.t === 'leim' && e.tr === tr && e.y === st.year) || (r && r.leim && d < seas('leimGetanBis')) ? 'der Leimring hängt schon' : d >= seas('leimRegelVon') && d <= seas('leimRegelBis') || d >= seas('leimHerbstVon') ? '' : mj('Leimringe legt man im Frühjahr gegen Ameisen oder im Oktober gegen den Frostspanner an');
  if (t === 'fall') return sp.wick && d >= seas('fallobstRegelVon') && d <= seas('fallobstRegelBis') ? '' : 'jetzt liegt kein Fallobst';
  if (t === 'rake') return sp.scab ? (d >= seas('harkeVon') || d < bb ? '' : 'Laub harkt man im Herbst und Winter') : 'kein Schorf an dieser Art';
  if (t === 'mumien') return sp.mon === 'frucht' && (d >= seas('baumWinterVon') || d <= seas('mumienRegelBis')) ? '' : 'Fruchtmumien holt man im Winter heraus';
  if (t === 'monilia') return sp.mon === 'bluete' && d > bl && d <= bl + 60 ? '' : 'nur nach der Blüte, bei Monilia';
  if (t === 'waterT') return d >= seas('baumWasserVon') && d <= seas('baumWasserBis') ? '' : 'im Winter braucht der Baum kein Wasser';
  if (t === 'disc') return d >= seas('scheibeVon') && d <= seas('scheibeBis') ? (discAt(TACTS.filter((e) => e.tr === tr && e.y === st.year), d) ? 'die Baumscheibe ist schon frei' : '') : 'Gras und Kräuter wachsen jetzt nicht';
  if (t === 'stuetz') { if (!r || !r.grp.length || (!WX.storm && !r.schwer)) return 'der Baum trägt nicht so schwer, dass Äste brechen'; if (!WX.storm && r.thinned != null) return 'ausgedünnt trägt er die Last allein'; if (!WX.storm && d > r.bruchTag) return r.bruch ? 'der Ast ist schon gebrochen' : 'die Ernte ist nah, die Äste halten'; const e = Math.max(...r.grp.map((q) => q.hw[1])); return d < bl + 35 || d > e || r.kg < 0.1 ? 'Stützen lohnen sich, wenn Früchte an den Ästen hängen' : stuetzAm(TACTS.filter((q) => q.tr === tr && q.y === st.year), d, WX, st.year) === 'steht' ? 'die Stützen stehen schon' : ''; }
  if (t === 'sturmobst') return sturmLiegt(tree, d) ? '' : 'jetzt liegt kein Obst vom Sturm da';
  if (t === 'netT' && !BIRDTREE[tree.art] && netzBaum(tree.art)) { const e = r && r.grp.length ? Math.max(...r.grp.map((q) => q.hw[1])) : 0; return d < bl + 40 || d > e ? 'das Netz kommt drauf, wenn die Früchte reifen' : TACTS.some((q) => q.t === 'netT' && q.tr === tr && q.y === st.year) ? 'das Netz liegt schon' : ''; }
  if (t === 'netT') return !BIRDTREE[tree.art] ? 'nur Kirschen werden so stark von Staren geplündert' : d >= bl + 20 && d <= bl + 95 ? (TACTS.some((e) => e.t === 'netT' && e.tr === tr && e.y === st.year) ? 'das Netz liegt schon' : '') : mj('das Netz kommt drauf, wenn die Kirschen sich färben (Juni)');
  if (t === 'mulchT') return d >= seas('mulchVon') && d <= seas('mulchRegelBis') ? (discAt(TACTS.filter((e) => e.tr === tr && e.y === st.year), d) === 'mulchT' ? 'die Baumscheibe ist schon gemulcht' : '') : mj('Mulch bringt man von April bis September aus');
  if (t === 'graft') {
    const m = GRAFTM[o.k], g = tree.s.G[o.g], v = sortOf(tree.art, o.v); if (!m || !g || o.g < 0 || !v || v.id !== o.v) return 'unvollständig'; if (sortArt(o.v) !== tree.art) return 'nur dieselbe Obstart lässt sich aufveredeln';
    const w = graftWin(o.k, bb); if (d < w[0] || d > w[1]) return m[0] + ': ' + m[2];
    const G = groupsAt(tree, d); if (G[o.g].L < 0.2) return 'Ast fehlt'; if (G[o.g].v === o.v) return 'Der Ast trägt die Sorte schon';
    if (o.k === 'kop' && !(G[o.g].ws >= 0.5 || tree.s.age <= 4)) return 'Kopulation braucht einen jungen, bleistiftdicken Trieb. An diesem Ast gibt es keinen; Rindenpfropfen geht auch an dicken Ästen';
    const sc = scionsFor(st.year, d); if (o.k === 'oku') return gardenSorts()[o.v] || sc[o.v] ? '' : 'Für die Okulation braucht es frische Triebe der Sorte, aus dem eigenen Garten oder vom Nachbarn';
    return sc[o.v] === 'winter' ? '' : 'Erst im Winter Edelreiser von ‚' + v.n + '‘ schneiden und kühl lagern';
  }
  return '';
};

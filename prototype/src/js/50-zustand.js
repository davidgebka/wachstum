// ---------- Zustand ----------
// Figur im Cozy-Modus: nur Aussehen, kein Einfluss auf das Modell
const CHRC = STYLE.g('figuren').chr; // Hauttöne, Haar-, Kleiderfarben im Stil-Paket (00c-stil-figuren.js)
const CHR = {
  // neue Einträge nur hinten anhängen: gespeichert wird die Stelle in der Liste
  skin: CHRC.skin,
  hair: ['kurz', 'zopf', 'locken', 'glatze', 'dutt', 'bob', 'lang', 'scheitel', 'pony', 'pferdeschwanz', 'afro', 'locs', 'seitenzopf', 'wellenbob', 'silberlocken'],
  hairC: CHRC.hairC,
  beard: ['keiner', 'stoppel', 'schnurrbart', 'spitzbart', 'vollbart'],
  glasses: ['keine', 'rund', 'eckig', 'sonnenbrille', 'schildpatt'],
  top: kleidFarben('top', CHRC.top),
  topArt: ['tee', 'hemd', 'pulli', 'jacke', 'ohne', 'badeanzug', 'hemd_hoch', 'zopfstrick'],
  over: PUP_KAT.over.list(), overC: kleidFarben('top', CHRC.top), // zweite Schicht über dem Oberteil
  face: PUP_KAT.face.list(),
  pattern: PUP_KAT.pattern.list(),
  pants: ['hose', 'latz', 'shorts', 'rock', 'bade', 'schlag'], pantsC: kleidFarben('pantsC', CHRC.pantsC),
  boots: kleidFarben('boots', CHRC.boots),
  bootArt: ['stiefel', 'sandale', 'gummi', 'halbschuh', 'turnschuh'],
  bade: ['badeanzug', 'zweiteiler', 'badehose'], badeC: kleidFarben('top', CHRC.top), // Badesachen, getrennt von der Alltagskleidung
  hat: ['keiner', 'stroh', 'muetze', 'sonne', 'kranz', 'kappe', 'basecap', 'basken', 'fischer', 'kopftuch'],
  extra: ['keins', 'sommersprossen', 'brille', 'halstuch', 'seidentuch', 'guertel', 'blume']
};
// Bart aus Teilen, frei kombinierbar. Gespeichert unter den alten Namen, wo es einen gibt, damit bestehende Figuren gleich bleiben
const BARTTEIL = ['stoppel', 'oberlippe', 'kinn', 'wangen'], BARTALT = { schnurrbart: 'oberlippe', spitzbart: 'oberlippe+kinn', vollbart: 'oberlippe+kinn+wangen' };
const bartTeile = (b) => { const L = String(BARTALT[b] || b || '').split('+'); return BARTTEIL.filter((k) => L.includes(k)); };
const bartVon = (L) => { const s = BARTTEIL.filter((k) => L.includes(k)).join('+'); return Object.keys(BARTALT).find((k) => BARTALT[k] === s) || s || 'keiner'; };
// Accessoires: mehrere zugleich, nur ein Tuch am Hals. Eins allein steht wie früher als Wort da
const extraListe = (x) => (Array.isArray(x) ? x : [x]).filter((k, i, a) => ['halstuch', 'seidentuch', 'guertel', 'blume'].includes(k) && a.indexOf(k) === i);
const extraVon = (L) => (L.length > 1 ? L : L[0] || 'keins');
// besondere Hüte: kommen mit erreichten Zielen, sonst ohne Wirkung
const HATGOAL = { sonne: 'korbT', kranz: 'folge', kappe: 'fleiss' };
const CHR0 = { name: 'Gärtnerin', skin: 1, hair: 3, hairC: 2, beard: 'keiner', glasses: 'keine', top: 1, topArt: 'tee', over: 'keins', overC: 2, face: 'normal', pattern: 'uni', pants: 'latz', pantsC: 0, boots: 0, bootArt: 'stiefel', hat: 'keiner', extra: 'keins', wetter: true };
// Badesachen: gewählt im Editor (ch.bade, ch.badeC); ohne Wahl nach Kleidung und Bart, in der Farbe des Oberteils
const badeArt = (ch) => (CHR.bade.includes(ch.bade) ? ch.bade : ch.topArt === 'badeanzug' ? 'badeanzug' : ch.topArt === 'ohne' || (ch.beard && ch.beard !== 'keiner') ? 'badehose' : 'badeanzug');
const badeFarbe = (ch) => (Number.isInteger(ch.badeC) ? ch.badeC : ch.top);
const badeKleid = (ch) => (!gabEs('topArt:badeanzug') ? Object.assign({}, ch, { badet: true, over: 'keins', hat: 'keiner', extra: 'keins', wear: '', feet: '' }) : Object.assign({}, ch, { topArt: badeArt(ch) === 'badehose' ? 'ohne' : badeArt(ch), top: badeFarbe(ch), badet: true, pants: 'bade', pattern: 'uni', over: 'keins', hat: 'keiner', extra: 'keins', wear: '', feet: 'sandale', bootArt: 'sandale' })); // ohne Badesachen: im leichten Unterzeug
const chrHatsNow = (R = REG) => {
  const base = CHR.hat.concat(['woll', 'stirnband'].filter((h) => isFrei('hat:' + h))), rH = R && R.chr && Array.isArray(R.chr.hats) ? R.chr.hats : [];
  rH.forEach((h) => { if (!base.includes(h)) base.push(h); });
  return zeitKleid('hat', base, R);
};
// Überzieher zur Auswahl: alle allgemeinen und die freigeschalteten Stücke der Regionen
const chrOverNow = () => CHR.over.filter((k) => { const u = PUP_KAT.over.get(k).unlock; return !u || isFrei(u); });
// Überzieher und Oberteil in derselben Farbe sähe man nicht auseinander: dann eine andere Farbe
const overKontrast = (c) => { if (c.over !== 'keins' && CHR.overC[c.overC] === CHR.top[c.top]) c.overC = (c.top + 2) % CHR.overC.length; return c; };
const sanChr = (o, R = REG) => {
  if (!o || typeof o !== 'object') return null;
  const r = {}, idx = (k, v) => Math.round(fin(v, 0, CHR[k].length - 1, CHR0[k]));
  r.name = typeof o.name === 'string' ? cleanTxt(o.name, 18).trim() || CHR0.name : CHR0.name;
  ['skin', 'hair', 'hairC', 'top', 'overC', 'pantsC', 'boots'].forEach((k) => { r[k] = idx(k, o[k]); });
  ['pants', 'pattern', 'glasses', 'topArt', 'bootArt', 'over', 'face'].forEach((k) => { r[k] = CHR[k].includes(o[k]) ? o[k] : CHR0[k]; });
  r.hat = (o.hat === 'woll' || chrHatsNow(R).includes(o.hat)) ? o.hat : CHR0.hat;
  r.beard = bartVon(bartTeile(o.beard)); r.extra = extraVon(extraListe(o.extra));
  if (o.freckles || o.extra === 'sommersprossen') r.freckles = true; if (typeof o.falten === 'boolean') r.falten = o.falten; if (o.wangen === false) r.wangen = false; if (o.extra === 'brille' && r.glasses === 'keine') r.glasses = 'rund'; // früher Accessoires
  if (CHR.bade.includes(o.bade)) r.bade = o.bade; if (Number.isInteger(o.badeC)) r.badeC = idx('badeC', o.badeC);
  r.wetter = o.wetter !== false; // Kleidung nach Wetter
  if (o.own) r.own = true;
  return r;
};
const S0 = { lvl: 'garden', rauch: 'aus', festRuh: true, fest: {}, festK: null, gesch: null, stuf: null, ereig: null, wohnt: null, pflege: null, figs: [], figId: 0, bed: 0, close: false, day: TODAY, year: Y0, speed: 0.05, az: 45, el: 30, ppm: 0, tx: 0, ty: 0.3, tz: -0.1, sel: 2, roots: false, sun: false, soil: false, water: false, health: false, pl: null, gedit: false, seen: TODAY, seenY: Y0, hour: 17, snap: true, strip: true, hedgehog: false, realCal: false, vpick: {}, hpick: {}, done: {}, reiser: {}, tour: 0, yrs: {}, goals: {}, seeds: {}, brush: null, mode: 'plan', chr: null, pick: [],  wish: null, wAsk: null, chrAuto: 0, gloss: {}, rcp: {}, rec: {}, t0: null, sound: false, music: false, vol: null, follow: false, watch: false, meadow: null, vb: {}, pilze: {}, tiere: {}, feed: null, tut: null };
// Cozy: so viele Tage läuft die Zeit höchstens weiter, während niemand zuschaut (Planung: 120)
const AWAYCZ = 7;
S0.az = (REG.view && REG.view.az) || 45; // Startkamera je Region (REG.view): freie Sicht auf den Garten, nicht über Haus oder Schuppen
const st = Object.assign({}, S0, HOT.st || {});
setCalendar(st.realCal);
const JPIC = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/; // Bild im Tagebuch, von der Szene aufgenommen
let JOUR = (HOT.jour || []).slice();
// Speichern zwischen Besuchen (falls der Browser es erlaubt)
const SKEY = gardKey(REGK); // Garten der aktiven Region (12-profil.js)
const store = (() => { try { const ls = window.localStorage; ls.setItem(SKEY + '-t', '1'); ls.removeItem(SKEY + '-t'); return ls; } catch (e) { return null; } })();
let awayFrom = null;
const OLDID = ['I', 'II', 'III'];
// Version des Standardgartens. Ältere Spielstände bekommen einmalig den neuen Garten (gv im Speicher).
// Was am alten Grundriss hängt (Eingriffe, Baumeingriffe, Vorfrucht, abgehakte Aufgaben) fällt mit weg;
// Tagebuch, Jahr, Ziele, Figur, Modus und Einstellungen bleiben.
const GV = 2;
let gardReset = false;
let altGarten = false; // gab es diesen Garten schon? Neue beginnen bei der ersten Stufe
const loadSaved = () => {
  if (!store || HOT.st) return;
  let sv = null; try { sv = JSON.parse(store.getItem(SKEY) || 'null'); if (sv && sv.gard) topfHeute(sv.gard); } catch (e) { sv = null; }
  if (!sv || (sv.v !== 1 && sv.v !== 2)) return;
  altGarten = true; gardReset = (sv.gv || 1) < GV;
  if (gardReset) { // alter Grundriss: neuen Standardgarten nehmen (GARD ist hier schon G0)
    buildModel(); JOUR = sv.v === 2 ? sv.jour || [] : []; if (sv.v === 2 && sv.realwx) Object.assign(REALWX, sv.realwx);
    if (sv.v === 2) ['year', 'seenY', 'hedgehog', 'tour', 'yrs', 'goals', 'seeds', 'hour', 'realCal', 'vpick', 'hpick', 'wheelMin', 'mode', 'chr', 'reiser', 'pick', 'wAsk', 'chrAuto', 'gloss', 'rauch', 'rcp', 'rec', 't0', 'wish', 'sound', 'music', 'vol', 'follow', 'watch', 'meadow', 'vb', 'pilze', 'tiere', 'sheetMin', 'infoSeen', 'tut', 'darre', 'glas', 'verbr', 'mit', 'sm', 'nb', 'fest', 'festK', 'gesch', 'stuf', 'ereig', 'ereigM', 'wohnt', 'pflege'].forEach((k) => { if (sv.st && sv.st[k] != null) st[k] = sv.st[k]; });
  } else if (sv.v === 1) { // alter Stand: nur Zeichen je Feld und Eingriffe mit Beet-Nummer
    (sv.rows || []).forEach((r, n) => { const b = GARD.beds[n]; if (b && b.rows) b.rows = b.rows.map((row, j) => r.slice(j * row.length, (j + 1) * row.length)); });
    buildModel();
    (sv.cuts || []).forEach((c, k) => { if (cells[k] && Array.isArray(c)) cells[k].cut = c; });
    ACTS = (sv.compost || []).map((e) => ({ t: 'comp', b: OLDID[e.b], d: e.d, y: Y0 })).concat((sv.watering || []).map((e) => ({ t: 'water', b: OLDID[e.b], d: e.d, mm: e.mm || 10, y: Y0 })));
  } else {
    GARD = sv.gard; buildModel(); ACTS = sv.acts || []; TACTS = sv.tacts || []; CARRY = sv.carry || {}; HIST = sv.hist || {}; JOUR = sv.jour || []; if (sv.realwx) Object.assign(REALWX, sv.realwx); // gemessenes Wetter bleibt geladen
    ['year', 'seenY', 'hedgehog', 'tour', 'yrs', 'goals', 'seeds', 'hour', 'realCal', 'done', 'vpick', 'hpick', 'rotNext', 'heap0', 'wheelMin', 'mode', 'chr', 'reiser', 'pick', 'wAsk', 'chrAuto', 'gloss', 'rauch', 'rcp', 'rec', 't0', 'wish', 'sound', 'music', 'vol', 'follow', 'watch', 'meadow', 'vb', 'pilze', 'tiere', 'feed', 'sheetMin', 'infoSeen', 'tut', 'darre', 'glas', 'verbr', 'mit', 'sm', 'nb', 'fest', 'festK', 'gesch', 'stuf', 'ereig', 'ereigM', 'wohnt', 'pflege'].forEach((k) => { if (sv.st && sv.st[k] != null) st[k] = sv.st[k]; });
  }
  autoWater = sv.autoWater !== false;
  st.speed = sv.speed != null ? sv.speed : st.speed; st.seen = sv.seen || sv.day || TODAY;
  setCalendar(st.realCal);
  if (st.realCal) { // echter Kalender: es ist so viel Zeit vergangen wie wirklich
    if (st.year === NOWY) { st.day = TODAY; if (TODAY - Math.floor(sv.day || TODAY) >= 2 && (sv.st || {}).year === NOWY) awayFrom = Math.floor(sv.day); }
    else st.day = sv.day || 1;
    return;
  }
  const away = st.speed > 0 && !sv.ruht ? /* ruht: Man war in einem anderen Garten, dieser hat gewartet */ (Date.now() - sv.t) / 1000 * st.speed : 0;
  st.day = Math.min(365, (sv.day || TODAY) + Math.min(away, st.mode === 'cozy' ? AWAYCZ : 120));
  if (Math.floor(st.day) - Math.floor(sv.day || TODAY) >= 2) awayFrom = Math.floor(sv.day || TODAY);
};
// Eingriffe und Tagebuch prüfen (aus Speicher oder importierter Datei)
const sanData = () => {
  if (GARD && typeof GARD === 'object' && (!LOCS[GARD.loc] || LOCS[GARD.loc].reg !== REGK)) GARD.loc = REG.loc0; // unbekannter Standort oder aus einer anderen Region (Import, alter Stand)
  const okB = (b) => typeof b === 'string' && /^[A-Za-z0-9]{1,5}$/.test(b);
  ACTS = (Array.isArray(ACTS) ? ACTS : []).filter((e) => e && ['weed', 'braun', 'kwasser', 'comp', 'water', 'leaf', 'slug', 'fleece', 'tie', 'spray', 'turn', 'poop', 'cover', 'empty', 'mend', 'grass', 'gmulch', 'shoo', 'rinse', 'fishfeed', 'hedgecut', 'bathfill', 'hydrant', 'rute', 'jauche', 'wurm', 'ppflege'].concat(NUTZACT, HACTS, THACTS, KANACT).includes(e.t) && okB(e.b) && Number.isFinite(+e.d)).map((e) => ({ t: e.t, b: e.b, d: +e.d, y: Math.round(fin(e.y, 2000, 2200, Y0)), mm: e.mm != null ? fin(e.mm, 1, 60, 10) : undefined, l: e.l != null ? Math.round(fin(e.l, 0, 999, 0)) : undefined, k: e.t === 'jauche' ? (e.k === 'b' ? 'b' : 'n') : undefined }));
  // Eingriffe an Obstbäumen: bekannte Art, Baum, Tag, Astgruppe, Schnitt- oder Veredlungsart, Sorte
  TACTS = (Array.isArray(TACTS) ? TACTS : []).filter((e) => e && TACT_T.includes(e.t) && typeof e.tr === 'string' && /^(O[0-9]{1,3}|boerse)$/.test(e.tr) && Number.isFinite(+e.d)).map((e) => { const o = { t: e.t, tr: e.tr, d: Math.round(fin(e.d, 1, 366, 1)), y: Math.round(fin(e.y, 2000, 2200, Y0)) }; if (e.g != null) o.g = Math.round(fin(e.g, -1, 4, -1)); if (typeof e.k === 'string' && (CUTK[e.k] || GRAFTM[e.k])) o.k = e.k; if (typeof e.v === 'string' && sortArt(e.v)) o.v = e.v; return o; }).filter((e) => (e.t !== 'cut' || e.k) && (e.t !== 'graft' || (e.k && e.v && e.g >= 0)) && (e.t !== 'reiser' || e.v)).slice(-600);
  JOUR = (Array.isArray(JOUR) ? JOUR : []).filter((j) => j && ['harvest', 'work', 'note'].includes(j.t) && Number.isFinite(+j.d)).map((j) => ({ t: j.t, d: Math.round(fin(j.d, 1, 366, 1)), y: Math.round(fin(j.y, 2000, 2200, Y0)), b: okB(j.b) ? j.b : undefined, k: CROP[j.k] ? j.k : undefined, kg: j.kg != null ? fin(j.kg, 0, 1000, 0) : undefined, txt: j.txt != null ? String(j.txt).slice(0, 300) : undefined, pic: JPIC.test(j.pic || '') && j.pic.length < 40000 ? j.pic : undefined })).filter((j) => j.t !== 'harvest' || j.k);
  const C2 = {}, H2 = {}, okK = (k) => /^[A-Za-z0-9]{1,5}:\d{1,2},\d{1,2}$/.test(k);
  if (CARRY && typeof CARRY === 'object') Object.entries(CARRY).forEach(([k, v]) => { if (okK(k) && Array.isArray(v)) C2[k] = [Math.round(fin(v[0], 2000, 2200, Y0)), fin(v[1], 0, 300, 0)].concat(v[2] ? [1] : []); });
  if (HIST && typeof HIST === 'object') Object.entries(HIST).forEach(([k, v]) => { if (okK(k) && Array.isArray(v)) H2[k] = v.filter(Array.isArray).slice(-6).map((e) => [Math.round(fin(e[0], 2000, 2200, Y0)), cleanTxt(e[1], 80)]); });
  CARRY = C2; HIST = H2;
  st.year = Math.round(fin(st.year, 2000, 2200, Y0)); st.seenY = Math.round(fin(st.seenY, 2000, 2200, st.year));
  st.day = fin(st.day, 1, 365.99, TODAY); st.seen = Math.round(fin(st.seen, 1, 366, st.day)); st.speed = fin(st.speed, 0, 7, 0.05); st.hour = fin(st.hour, 5, 21.5, 17);
  st.realCal = !!st.realCal; if (!st.realCal && st.speed > 0) st.speed = st.speed < 0.5 ? 0.05 : 1; /* nur noch Spielen und Schnell */ st.wheelMin = !!st.wheelMin; st.sheetMin = st.sheetMin === true ? 1 : [0, 1, 2].includes(st.sheetMin) ? st.sheetMin : 0; st.infoSeen = typeof st.infoSeen === 'string' ? st.infoSeen.slice(0, 12) : '';
  // Ansicht, nicht Modell: Modus und Figur ändern nichts an der Simulation
  st.mode = st.mode === 'cozy' ? 'cozy' : 'plan'; st.chr = sanChr(st.chr);
  // Stufe: Planen schließt Zuschauen aus; ein fehlendes oder kaputtes Tutorialfeld heißt „alles frei“ (alte Spielstände)
  if (st.mode !== 'cozy') st.watch = st.hilf = false; st.hilf = !!st.hilf && !st.watch;
  st.tut = sanTut(st.tut);
  // selbst Geerntetes im Cozy-Modus: nur Darstellung und Ziele, keine Wirkung auf die Rechnung
  st.pick = (Array.isArray(st.pick) ? st.pick : []).filter((p) => p && (CROP[p.k] || Object.values(OBST).some((o) => o.k === p.k)) && typeof p.b === 'string' && /^[A-Za-z0-9]{1,5}$/.test(p.b)).slice(-600).map((p) => ({ y: Math.round(fin(p.y, 2000, 2200, Y0)), d: Math.round(fin(p.d, 1, 366, 1)), b: p.b, k: p.k, kg: fin(p.kg, 0, 200, 0), nb: p.nb ? 1 : undefined, x: +p.x > 0 ? fin(p.x, 0, 200, 0) : undefined }));
  // Einstieg und Sammeln im Cozy-Modus: nur Darstellung
  sanFigs(st); // Freundschaftsbuch (28h-figuren.js)
  sanFest(st); // Feste (88c-feste.js)
  sanGesch(st); // Geschichte (88d-geschichte.js)
  sanNb(st); // Nachbarn (28t-nachbarn.js)
  sanMit(st); // Mitgebrachtes aus anderen Gärten (28g-gaeste.js)
  st.sm = st.sm && typeof st.sm === 'object' && ['x', 'z', 'y', 'd'].every((k) => Number.isFinite(st.sm[k])) && Math.abs(st.sm.x) < 40 && Math.abs(st.sm.z) < 40 ? { x: st.sm.x, z: st.sm.z, y: st.sm.y, d: st.sm.d } : null; // Schneemann (91d-winter-wasser.js)
  sanHalt(st); // Getrocknetes (28f-haltbar.js)
  delete st.guide; // alter Vier-Schritte-Einstieg: ersetzt durch das Tutorial, das Feld wird ignoriert
  st.wAsk = st.wAsk == null ? (st.chr ? 1 : 0) : st.wAsk ? 1 : 0; st.chrAuto = st.chrAuto ? 1 : 0;
  { const q = st.stuf, z = (v) => Math.round(fin(v, 0, 4, 0)); st.stuf = q && typeof q === 'object' && !Array.isArray(q) ? { s: z(q.s), g: z(q.g), n: Number.isFinite(q.n) ? Math.min(q.n, tagNr(st.year, st.day) + FUNDAB[1]) : null, p: q.p ? 1 : 0, a: typeof q.a === 'string' ? q.a.slice(0, 8) : '' } : null; }
  st.pflege = sanPflege(st.pflege);
  st.t0 = Array.isArray(st.t0) && st.t0.length === 2 ? [Math.round(fin(st.t0[0], 2000, 2200, Y0)), Math.round(fin(st.t0[1], 1, 366, TODAY))] : null;
  // Wunschgemüse: Jahr, bis zu drei bekannte Kulturen, davon geerntet
  ['sound', 'music', 'follow', 'watch'].forEach((k) => { st[k] = st[k] === true; });
  { const v = st.vol; const g = (k, d) => fin(v && v[k] != null ? v[k] : NaN, 0, 1, d); st.vol = { m: g('m', 0.6), s: g('s', 0.7) }; }
  { const m = st.meadow; st.meadow = m && typeof m === 'object' && typeof m.c === 'string' && typeof m.w === 'string' && m.c.length < 400000 && m.w.length < 200000 ? { n: Math.round(fin(m.n, 0, 100000, 0)), a: fin(m.a, 0, 1e7, 0), c: m.c, w: m.w } : null; }
  { const w = st.wish, okK = (k) => typeof k === 'string' && !!CROP[k]; st.wish = w && typeof w === 'object' && Array.isArray(w.k) ? { y: Math.round(fin(w.y, 2000, 2200, st.year)), k: [...new Set(w.k.filter(okK))].slice(0, 3), got: [] } : null; if (st.wish) st.wish.got = (Array.isArray(w.got) ? w.got : []).filter((k) => st.wish.k.includes(k)); }
  ['gloss', 'rcp', 'rec'].forEach((k) => { const o = st[k]; st[k] = {}; if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).slice(0, 80).forEach((q) => { if (/^[A-Za-z0-9_]{1,24}$/.test(q) && (Number.isFinite(+o[q]) || Array.isArray(o[q]))) st[k][q] = Array.isArray(o[q]) ? o[q].slice(0, 2).map((v) => fin(v, 0, 3000, 0)) : fin(o[q], 0, 3000, 0); }); });
  Object.keys(REALWX).forEach((k) => { const o = REALWX[k], arr = (a) => (Array.isArray(a) ? a.slice(0, 366).map((v) => (v == null || !Number.isFinite(+v) ? null : Math.max(-60, Math.min(500, +v)))) : []); if (!/^[a-z]{2,12}\d{4}$/.test(k) || !o || typeof o !== 'object') { delete REALWX[k]; return; } REALWX[k] = { rain: arr(o.rain), tmax: arr(o.tmax), tmin: arr(o.tmin), et0: arr(o.et0), hum: arr(o.hum), to: Math.round(fin(o.to, 0, 366, 0)), fc: Math.round(fin(o.fc, 0, 366, 0)) }; });
  if (st.reiser && typeof st.reiser === 'object') Object.keys(st.reiser).forEach((k) => { if (!sortArt(k)) delete st.reiser[k]; else st.reiser[k] = Math.round(fin(st.reiser[k], 2000, 2200, Y0)); });
  // Vogelbuch (Art → [Jahr, Tag] je Jahr) und Futterhaus (Tag der letzten Füllung): nur Darstellung
  { const o = st.vb, n = {}; if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach((k) => { if (birdOf(k) && Array.isArray(o[k])) n[k] = o[k].filter(Array.isArray).slice(-30).map((e) => [Math.round(fin(e[0], 2000, 2200, Y0)), Math.round(fin(e[1], 1, 366, 1))]); }); st.vb = n; }
  { ['pilze', 'tiere'].forEach((fk) => { const o = st[fk], n = {}; if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).slice(0, 60).forEach((k) => { if (/^[a-z0-9_]{1,24}$/.test(k) && Array.isArray(o[k]) && o[k].length >= 2) n[k] = [Math.round(fin(o[k][0], 2000, 2200, Y0)), Math.round(fin(o[k][1], 1, 366, 1))]; }); st[fk] = n; }); }
  { const g = st.grass; st.grass = g && typeof g === 'object' && ['heap', 'lawn', 'bed', 'tree'].includes(g.t) ? { t: g.t } : null; }
  st.feed = st.feed == null ? null : Math.round(fin(st.feed, 2000 * 366, 2201 * 366, 0)) || null;
  ['yrs', 'goals', 'seeds', 'done', 'vpick', 'hpick', 'reiser'].forEach((k) => { if (!st[k] || typeof st[k] !== 'object' || Array.isArray(st[k])) st[k] = {}; });
  Object.keys(st.seeds).forEach((k) => { if (!CROP[k]) delete st.seeds[k]; });
  if (st.rotNext && (typeof st.rotNext !== 'object' || Object.entries(st.rotNext).some(([a, b]) => !/^[A-Za-z0-9]{1,5}$/.test(a) || typeof b !== 'string' || !/^[A-Za-z0-9]{1,5}$/.test(b)))) st.rotNext = null;
  st.heap0 = Array.isArray(st.heap0) && (st.heap0.length === 3 || st.heap0.length === 5) ? [Math.round(fin(st.heap0[0], 2000, 2200, Y0)), fin(st.heap0[1], 0, 5000, 160), fin(st.heap0[2], 0, 5000, 90), fin(st.heap0[3], 0, 1, KP.start[2]), fin(st.heap0[4], 0.05, 1, KP.start[3])] : null; // Jahr, roh, reif, Anteil Braun, Feuchte
  if (!st.hpick || typeof st.hpick !== 'object' || Array.isArray(st.hpick)) st.hpick = {}; Object.keys(st.hpick).forEach((k) => { if (!sanHerk(k, st.hpick[k])) delete st.hpick[k]; });
  Object.keys(st.vpick).forEach((k) => { if (!varOf(k, st.vpick[k])) delete st.vpick[k]; });
  Object.keys(st.done).forEach((k) => { const v = st.done[k]; if (k.length > 160 || !Number.isFinite(+v) || +k.slice(0, 4) < st.year - 1) delete st.done[k]; else st.done[k] = Math.round(fin(v, 1, 366, 1)); });
};
// Profil über den Garten legen: Figur und Einstellungen gelten in jedem Garten (nicht beim Neuladen im Editor)
const applyProfile = () => { if (!store || HOT.st || !PROFILE.st) return; PROF.forEach((k) => { if (k in PROFILE.st) st[k] = PROFILE.st[k]; }); };
loadSaved(); if (!altGarten && !HOT.st) st.stuf = stufNeu(); applyProfile(); sanData(); if (!['zigarette', 'joint'].includes(st.rauch)) st.rauch = 'aus'; erfLies(); gstufe();
// Sehr alte Stände, die nicht mehr zur Region passen, fangen mit ihrem heutigen Startgarten neu an; das Paket sagt, welche (REG.veraltet)
let neuBegonnen = false;
if (REG.veraltet && GARD.beds && GARD.beds[0] && REG.veraltet(GARD)) { GARD = G0(); ACTS = []; TACTS = []; buildModel(); neuBegonnen = true; }
// Region wechseln (R2): Garten und Profil speichern, neue Region ins Profil, Seite neu laden. Jeder Garten behält seinen Stand.
let REGNEXT = null; // Region nach dem Neuladen: das Speichern beim Verlassen der Seite (pagehide) darf sie nicht zurücksetzen
const switchRegion = (k) => { if (!REGIONS[k] || k === REGK || !store) return false; REGNEXT = k; save(); let p = {}; try { p = JSON.parse(store.getItem(PKEY) || '{}') || {}; } catch (e) { p = {}; } p.v = 1; p.reg = k; p.unlocks = PROFILE.unlocks; store.setItem(PKEY, JSON.stringify(p)); const reise = { from: REGK, to: k }; try { if (typeof regFigVorbereiten === 'function') { const pk = regFigVorbereiten(k); if (pk) reise.pick = pk; } } catch (e) {} try { sessionStorage.setItem('wachstum_reise', JSON.stringify(reise)); } catch (e) { try { sessionStorage.setItem('wachstum_reise', JSON.stringify({ from: REGK, to: k })); } catch (e2) {} } location.reload(); return true; };
LAT = locNow().lat * Math.PI / 180; WX = genWX(st.year, GARD.loc);
const snapState = () => ({ st: Object.assign({}, st, { edit: false, gedit: false }), gard: packGarden(), acts: ACTS, tacts: TACTS, autoWater, carry: CARRY, hist: HIST, jour: JOUR, realwx: REALWX });
let saveWarned = false;
const save = () => {
  if (!store || window.__fehlstart) return; // halb gestartet (shell.html): den gespeicherten Garten nicht anfassen
  if (typeof unlockCheckAll === 'function') unlockCheckAll();
  figSync();
  try { const s = snapState(); store.setItem(SKEY, JSON.stringify({ v: 2, gv: GV, ruht: REGNEXT ? 1 : undefined, t: Date.now(), day: st.day, speed: st.speed, seen: st.seen, autoWater, gard: s.gard, acts: ACTS, tacts: TACTS, carry: CARRY, hist: HIST, jour: JOUR, realwx: REALWX, st: { year: st.year, seenY: st.seenY, realCal: st.realCal, done: st.done, vpick: st.vpick, hpick: st.hpick, rotNext: st.rotNext, heap0: st.heap0, wheelMin: !!st.wheelMin, mode: st.mode, chr: st.chr, pick: st.pick, hedgehog: st.hedgehog, tour: st.tour, yrs: st.yrs, goals: st.goals, seeds: st.seeds, reiser: st.reiser, hour: st.hour, wAsk: st.wAsk, chrAuto: st.chrAuto, gloss: st.gloss, rcp: st.rcp, rec: st.rec, t0: st.t0, wish: st.wish, grass: st.grass, sound: !!st.sound, music: !!st.music, vol: st.vol, follow: !!st.follow, watch: !!st.watch, hilf: !!st.hilf, meadow: st.meadow, vb: st.vb, pilze: st.pilze, tiere: st.tiere, feed: st.feed, sheetMin: st.sheetMin, infoSeen: st.infoSeen, tut: st.tut, darre: st.darre, glas: st.glas, verbr: st.verbr, mit: st.mit, sm: st.sm || undefined, nb: st.nb, fest: st.fest, festK: st.festK, gesch: st.gesch, stuf: st.stuf || undefined, ereig: st.ereig || undefined, ereigM: st.ereigM, wohnt: st.wohnt || undefined, pflege: st.pflege || undefined } })); store.setItem(PKEY, JSON.stringify({ v: 1, reg: REGNEXT || REGK, unlocks: PROFILE.unlocks, stufen: PROFILE.stufen, allesFrei: PROFILE.allesFrei, planFrei: PROFILE.planFrei, watchFrei: PROFILE.watchFrei, gs: PROFILE.gs, gsGez: PROFILE.gsGez, erf: PROFILE.erf, nutzt: PROFILE.nutzt, kap: PROFILE.kap, hinw: PROFILE.hinw, regFig: PROFILE.regFig, brief: PROFILE.brief, saison: PROFILE.saison, bedLbls: PROFILE.bedLbls || 'auto', leerTipps: PROFILE.leerTipps !== false, st: Object.fromEntries(PROF.map((k) => [k, st[k]])) })); } catch (e) { if (!saveWarned && e && (e.name === 'QuotaExceededError' || e.code === 22) && typeof toast === 'function') { saveWarned = true; toast('Speicher im Browser ist voll – Änderungen können nicht dauerhaft gesichert werden.'); } }
};
if (neuBegonnen) save();
window.claude?.hot?.snapshot?.(snapState);
let cutVer = 0;
// heute: nur im Startjahr gibt es gemessene Tage, danach ist alles Prognose
const isCozy = () => st.mode === 'cozy'; // Ansicht: welcher Modus gerade gezeigt wird
const heutSetz = () => { if (!st.realCal) { HEUT.y = st.year; HEUT.d = Math.floor(st.day); } }, amHeute = () => st.year === HEUT.y && Math.floor(st.day) === HEUT.d;
heutSetz();
const tod = () => (st.year === HEUT.y ? HEUT.d : 0);
const isFut = (d) => st.year > HEUT.y || (st.year === HEUT.y && d > HEUT.d);
// Halsbänder von Hund und eigener Katze tragen die Farbe des Oberteils (R2-2.1)
const halsband = () => CHR.top[(typeof chrNow === 'function' ? chrNow() : st.chr || CHR0).top] || CHR.top[0];

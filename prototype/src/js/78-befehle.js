// ---------- Befehle ----------
// Alles, was Pflanzpläne, Eingriffe, Beete oder Aufgaben verändert, läuft über diese Befehle.
// Planungs- und Cozy-Modus rufen dieselben Befehle mit denselben Argumenten auf:
// so rechnet die Simulation in beiden Modi mit genau denselben Eingaben.
const today = () => Math.floor(st.day);
// Zuletzt gesät: n zählt, was wirklich in die Erde kam, b ist das Beet, ab der Tag, wenn nur vorgemerkt wurde
const SAAT = { n: 0, b: 0, ab: 0 };
// Schranke für jeden Handgriff: Was es an diesem Beet nicht gibt (bedKann, 28j-form.js), wird nirgends eingetragen
const beetGeht = (id, t) => { const b = BEDS.find((q) => q.id === id); return !b || bedKann(b, t); };
const CMD = {
  // Eingriff an einem Beet: comp, water, leaf, slug, fleece, spray, poop (Katzenhaufen wegräumen)
  act(t, bedId, extra) { const d = today(); if (!beetGeht(bedId, t)) return false; if (!hasAct(t, bedId, d)) ACTS.push(Object.assign({ t, b: bedId, d, y: st.year }, t === 'water' ? { mm: 10 } : {}, extra || {})); resim(); workGoal(t); },
  unact(t, bedId, d) { ACTS = ACTS.filter((e) => !(e.b === bedId && e.t === t && e.d === d && (e.y || Y0) === st.year)); resim(); },
  turnHeap() { CMD.heapAct('turn'); },
  heapAct(t) { if (HEAPACT.includes(t) && heapNeu(t, today())) ACTS.push({ t, b: 'heap', d: today(), y: st.year }); resim(); }, // 28d-kompost.js
  roof(bedN) { const b = BEDS[bedN]; b.spec.roof = b.roof = !b.roof; resim(); },
  collar(bedN) { const b = BEDS[bedN]; b.spec.collar = b.collar = !b.collar; resim(); },
  // zweite Regentonne anschließen oder wieder abbauen: doppelt so viel Regenwasser für trockene Wochen
  // Bauart von Regenspeicher und Kompost (28b-speicher.js); p = Platz für einen frei stehenden Speicher
  tankArt(k, p) { if (!TANKART[k] || !tankFrei(k) || (TANKART[k].frei && !p)) return false; pushUndo(); GARD.tankArt = k; if (p) GARD.tankAt = { x: p.x, z: p.z }; else delete GARD.tankAt; sanSpeicher(GARD); shedTick(); placeProps(); buildGrid(); resim(); return true; },
  kompArt(k) { if (!KOMPART[k] || !kompFrei(k)) return false; pushUndo(); GARD.kompArt = k; sanSpeicher(GARD); placeProps(); resim(); return true; },
  tank2() { if (tankMass().frei) return; pushUndo(); if (GARD.tank2) delete GARD.tank2; else { GARD.tank2 = true; goal('tonne2'); } placeProps(); buildGrid(); resim(); },
  pile() { GARD.pile = true; placeProps(); resim(); goal('igel0'); },
  // Zweige zwischen die Reihen stecken: die Katze scharrt hier nicht mehr
  rank(bedN, k) { const b = BEDS[bedN]; if (!b || (k && (!RANKART[k] || !rankFrei(k)))) return false; pushUndo(); if (k) b.spec.rank = b.rank = { k, y: st.year, d: today() }; else { delete b.spec.rank; b.rank = null; } resim(); return true; },
  twigs(bedN) { const b = BEDS[bedN]; b.spec.twigs = b.twigs = !b.twigs; resim(); },
  // Hund: Aussehen und Name (null = kein Hund), Buddelecke in der Rasenecke
  // Haustiere (16-haustiere.js): GARD.pets setzen, prüfen, GARD.dog nachführen. dog ist der Weg für den Hund wie vor R6b.
  pets(list) { GARD.pets = sanPets(list); petsMirror(GARD); resim(); },
  petAdd(sp) {
    const S = PETSP[sp], n = GARD.pets.filter((p) => p.sp === sp);
    if (!S || !petArten().includes(sp) || GARD.pets.length >= PETMAX || n.length >= S.max) return false;
    CMD.pets(GARD.pets.concat([Object.assign({ sp }, petDef(sp), { n: petNames(sp).find((x) => !n.some((p) => p.n === x)) || petDef(sp).n })])); return true;
  },
  petDrop(sp, j) { let c = -1; CMD.pets(GARD.pets.filter((p) => p.sp !== sp || ++c !== j)); },
  petSet(sp, j, patch) { let c = -1; CMD.pets(GARD.pets.map((p) => (p.sp === sp && ++c === j ? Object.assign({}, p, patch) : p))); },
  dog(o) {
    const d = o ? Object.assign({ sp: 'hund' }, sanDog(o)) : null, has = GARD.pets.some((p) => p.sp === 'hund');
    CMD.pets(!d ? GARD.pets.filter((p) => p.sp !== 'hund') : has ? GARD.pets.map((p) => (p.sp === 'hund' ? d : p)) : GARD.pets.concat([d]));
  },
  dogCorner() { const [x, z] = dogCornerSpot(); GARD.dogCorner = { x: +x.toFixed(2), z: +z.toFixed(2) }; resim(); },
  // Vogelscheuche aufstellen oder umsetzen (frischt die Wirkung auf), null = abbauen; Kleidung nur zum Ansehen
  // Teich anlegen, umsetzen (x, z), Art wechseln oder zuschütten (null)
  // id: welcher Teich (ohne: der erste), 'neu': ein weiterer
  pond(o, id) { const L = teiche(), i = id === 'neu' ? L.length : Math.max(0, L.findIndex((q) => teichId(q) === (id || 'pond')));
    if (!o) L.splice(i, 1); else if (i < TEICHMAX) { const p = L[i], d = today(), frei = p ? teichId(p) : TEICHIDS.find((k) => !teichVon(k)); L[i] = Object.assign({ x: o.x, z: o.z, size: o.size || (p && p.size) || 'mittel', kind: o.kind || (p && p.kind) || 'natur', y: p ? p.y : st.year, d: p ? p.d : d, ky: p && (!o.kind || o.kind === p.kind) ? p.ky : st.year, kd: p && (!o.kind || o.kind === p.kind) ? p.kd : d, fountain: !!(p && p.fountain) }, frei !== 'pond' ? { id: frei } : {}); }
    GARD.pond = L[0] || null; if (L.length > 1) GARD.ponds = L.slice(1); else delete GARD.ponds; applyGarden(false); },
  hedge(side, kind) { const o = (GARD.hedges || []).filter((H) => H.s !== side); if (kind) o.push({ s: side, k: kind, y: st.year, d: today() }); GARD.hedges = o.length ? o : undefined; if (!kind) ACTS = ACTS.filter((e) => !(e.t === 'hedgecut' && e.b === 'h' + side)); applyGarden(false); },
  power(o) { GARD.power = sanPower(o); resim(); },
  shedKit(k) { if (k) GARD.shed.kit = sanKit(k); else delete GARD.shed.kit; if (amHaus()) schuppenAnsHaus(); shedTick(); resim(); },
  shedMove(o) { if (amHaus()) return false; pushUndo(); GARD.shed.x = o.x; GARD.shed.z = o.z; if (o.rot != null) { if (o.rot) GARD.shed.rot = o.rot; else delete GARD.shed.rot; } applyGarden(false); },
  bedMove(id, x, z, dreh) { packGarden(); const s = GARD.beds.find((q) => q.id === id); if (!s) return false; pushUndo(); for (let q = 0; q < (dreh || 0) % 4; q++) bedDreh(s); s.x = x; s.z = z; applyGarden(false); goal('bauen'); return true; },
  bedNew(x, z, nx, nz) { if (GARD.beds.length >= MAXBEDS) return null; pushUndo(); packGarden(); const s = Object.assign(neuesBeet(), { x, z, nx, nz, cells: Array.from({ length: nx * nz }, () => ['.', 1, []]) }); GARD.beds.push(s); applyGarden(false); goal('bauen'); return s.id; },
  treeMove(id, x, z) { const t = treeById(id); if (!t) return false; pushUndo(); t.x = x; t.z = z; applyGarden(false); return true; },
  bath(o) { GARD.bath = o ? { x: o.x, z: o.z } : null; applyGarden(false); },
  pondKind(kind, id) { const p = id ? teichVon(id) : GARD.pond; if (!p || p.kind === kind) return; p.kind = kind; p.ky = st.year; p.kd = today(); resim(); },
  scare(x, z) { if (x == null) GARD.scare = null; else GARD.scare = { x, z, y: st.year, d: today(), hat: GARD.scare ? GARD.scare.hat : 0, coat: GARD.scare ? GARD.scare.coat : 0 }; resim(); },
  scareDress(coat, hat) { if (!GARD.scare) return; GARD.scare.coat = coat; GARD.scare.hat = hat; save(); },
  dekoAdd(k, x, z, r) { if (typeof DEKO_KAT === 'undefined' || !DEKO_KAT[k]) return null; const list = Array.isArray(GARD.deko) ? GARD.deko.slice() : []; const id = 'dk' + Date.now().toString(36).slice(-4) + Math.floor(Math.random() * 99); list.push({ id, k, x, z, r: r || 0 }); GARD.deko = list; if (typeof updDeko === 'function') updDeko(); save(); return id; },
  dekoMove(id, x, z, r) { if (!Array.isArray(GARD.deko)) return; const o = GARD.deko.find((d) => d.id === id); if (!o) return; sitzFrei(o); o.x = x; o.z = z; if (r != null) o.r = r; delete o.y; /* Höhe vom Startgarten gilt nur am alten Platz, sonst schwebt das Stück */ if (typeof updDeko === 'function') updDeko(); save(); },
  dekoRot(id) { if (!Array.isArray(GARD.deko)) return; const o = GARD.deko.find((d) => d.id === id); if (!o) return; sitzFrei(o); o.r = ((o.r || 0) + 1) % 4; if (typeof updDeko === 'function') updDeko(); save(); },
  dekoDel(id) { if (!Array.isArray(GARD.deko)) return; sitzFrei(GARD.deko.find((d) => d.id === id)); GARD.deko = GARD.deko.filter((d) => d.id !== id); if (!GARD.deko.length) delete GARD.deko; if (typeof updDeko === 'function') updDeko(); save(); },
  // Vogelnetz über das Beet (Erdbeeren): hält Amseln ab
  net(bedN) { const b = BEDS[bedN]; b.spec.net = b.net = !b.net; resim(); },
  // Nistkasten: bis Mitte April aufgehängt, ziehen Meisen noch dieses Jahr ein, sonst im nächsten
  nest() { if (!GARD.nest) GARD.nest = today() <= 105 ? st.year : st.year + 1; resim(); goal('nest'); },
  // Futterhaus aufhängen und im Winter füllen: nur Darstellung (lockt Vögel an), keine Wirkung auf die Rechnung
  feeder() { if (!GARD.feeder) { GARD.feeder = true; placeFeeder(today()); goal('futterhaus'); } if (feedSeason(today())) CMD.feed(); else { refresh(true); save(); } },
  feed() { st.feed = absDay(today()); placeFeeder(today()); refresh(true); save(); },
  autoWater(on) { autoWater = on == null ? !autoWater : !!on; resim(); },
  // Ausgeizen, Königsblüte, Ranken (28e2-geiz.js): ein Feld oder mehrere; nur = eine einzelne Stelle
  cut(ks, nur) { let n = 0, tom = false; [].concat(ks).forEach((k) => { const c = cells[k]; if (!geizOffen(c)) return; tom = tom || c.look.p.k === 'T'; c.look.mask.forEach((x, q) => { if (x > 0 && (nur == null || nur === q)) { c.cut[q] = today(); n++; } }); }); if (!n) return 0; cutVer++; resim(); if (tom) goal('geiz'); return n; },
  // Feld neu belegen (ab heute oder ganze Saison)
  plant(k, x, mode) { const c = cells[k], m = mode || edMode(), pl = c && newPlanFor(c, x, m, today()); if (!pl) return false; const neu = pl.find((p) => !c.plan.includes(p) && p.k === x); pushUndo(); herkSetz(pl, c.plan, today()); setPlan(c, pl, x, m); afterPlan(); goal('plan'); SAAT.ab = neu && neu.a > today() + 2 ? neu.a : 0; if (neu && !SAAT.ab) { SAAT.n++; SAAT.b = c.b.n; } return true; },
  // Folgekultur anhängen
  follow(k, x) { const c = cells[k], pl = c && followFor(c, x, today()); if (!pl) return false; pushUndo(); c.plan = herkSetz(pl, c.plan, today()); c.ch = mainK(c); afterPlan(); goal('folge'); return true; },
  shift(k, i, dl) { const c = cells[k], p = c.plan[i]; if (!p || isPerennial(p.k)) return; pushUndo(); c.plan[i] = mkPhase(p.k, p.a + dl, { n: p.n, v: p.v, ab: p.ab, hk: p.hk, stop: p.stop != null ? p.stop + dl : undefined }); fixOverlap(c.plan); afterPlan(); },
  // laufende Pflanzung abräumen, geplante streichen
  unplant(k, i) { const c = cells[k], p = c.plan[i], d = today(); if (!p || endOf(p) <= d) return; pushUndo(); if (p.a <= d) c.plan[i] = Object.assign({}, p, { stop: d }); else c.plan.splice(i, 1); c.ch = mainK(c); afterPlan(); },
  // Planen (82c-planen.js): Kultur x ab Tag a auf mehreren Feldern, ein Schritt zum Zurücknehmen
  planen(ks, x, a, o) {
    const L = ks.map((k) => cells[k]).filter(Boolean).map((c) => [c, planAb(c, x, a, o)]); if (!L.length || a < today() || L.some((e) => !e[1])) return 0;
    pushUndo(); L.forEach(([c, pl]) => { herkSetz(pl, c.plan, today()); setPlan(c, pl, x, a <= today() ? undefined : 'spaeter'); }); afterPlan(); goal('plan'); if (L.length > 1) goal('pinsel'); return L.length;
  },
  // Eingriffe an mehreren Tagen eintragen
  termine(t, bedId, tage) { if (!beetGeht(bedId, t)) return 0; const L = tage.filter((d) => d >= today() && d <= 365 && !hasAct(t, bedId, d)); if (!L.length) return 0; pushUndo(); L.forEach((d) => ACTS.push(Object.assign({ t, b: bedId, d, y: st.year }, t === 'water' ? { mm: 10 } : {}))); resim(); return L.length; },
  // Pflanzabstand: im gewählten Feld oder (all) in allen Feldern des Beets mit derselben Pflanzung
  abstand(k, i, ab, all) {
    const c = cells[k], p = c && c.plan[i]; if (!p || SPC[p.k] || (ab && !ABST[ab])) return; pushUndo();
    (all ? c.b.cells : [c]).forEach((q) => q.plan.forEach((x) => { if (x.k !== p.k || (all && Math.abs(x.a - p.a) > 14)) return; if (!all && x !== p) return; if (ab) x.ab = ab; else delete x.ab; })); afterPlan(!!all);
  },
  variety(k, i, v) { const c = cells[k], p = c.plan[i]; if (!p || (v && !sorteFrei(p.k, v))) return; pushUndo(); c.plan[i] = mkPhase(p.k, p.a, { v, ab: p.ab, hk: p.hk, stop: p.stop != null ? p.stop : undefined }); if (v) st.vpick[p.k] = v; else delete st.vpick[p.k]; fixOverlap(c.plan); afterPlan(); },
  // Klettersorte für alle jungen oder geplanten Pflanzungen einer Kultur im Beet (85r-ranken.js)
  sorteBeet(bedN, k, v) { const d = today(); if (v && !varOf(k, v)) return; pushUndo(); BEDS[bedN].cells.forEach((c) => { c.plan.forEach((p, i) => { if (p.k === k && p.a > d - 21 && endOf(p) > d) c.plan[i] = mkPhase(k, p.a, { v: v || undefined, ab: p.ab, hk: p.hk, stop: p.stop != null ? p.stop : undefined }); }); fixOverlap(c.plan); }); afterPlan(true); },
  // Obstbäume: Schnitt, Ausdünnen, Gießen, Vlies, Wellpappe, Fallobst, Laub, Mumien, Monilia, Reiser, Veredeln (o: g Astgruppe, k Art, v Sorte)
  tact(t, tr, o) {
    const d = today(); o = Object.assign({}, o || {}); ['g', 'k', 'v'].forEach((q) => { if (o[q] == null || o[q] === '') delete o[q]; }); if (o.g != null) o.g = +o.g;
    if (!TACT_T.includes(t) || treeCan(t, tr, o, d) || hasTact(t, tr, d, o.g, o.k, o.v)) return false;
    if (t === 'sturmobst') sturmPick(tr, d, true); TACTS.push(Object.assign({ t, tr, d, y: st.year }, o)); if (t === 'reiser') st.reiser[o.v] = st.reiser[o.v] || st.year;
    resim(); if (t === 'cut') goal('schnitt'); if (t === 'thin') goal('duenn'); return true;
  },
  untact(t, tr, d, g, k, v) { if (t === 'sturmobst') sturmPick(tr, d, false); const n = TACTS.length; TACTS = TACTS.filter((e) => !(e.t === t && e.tr === tr && e.d === d && e.y === st.year && (g == null || e.g === g) && (k == null || e.k === k) && (v == null || e.v === v))); if (TACTS.length !== n) resim(); },
  // Nisthilfe für Mauerbienen, Meisenkasten
  structure(k) { if (k === 'nest') return this.nest(); if (k !== 'hotel' || GARD[k] || !gabEs('hotel')) return; GARD[k] = true; placeProps(); resim(); goal('mauerbiene'); },
  // Obstbaum pflanzen (Art, Sorte, Unterlage, Platz) und entfernen
  plantTree(art, v, ul, x, z) {
    if (!OBST[art]) return null; pushUndo();
    let n = 1; while (GARD.trees.some((t) => t.id === 'O' + n)) n++;
    const t = { id: 'O' + n, art, v: sortOf(art, v).id, ul: ulOf(art, ul).id, x, z, py: st.year, s: newTreeState(sortOf(art, v).id) };
    GARD.trees.push(t); if (st.reiser) st.reiser[t.v] = st.reiser[t.v] || st.year; applyGarden(false); goal('baum'); return t.id;
  },
  removeTree(id) { if (!treeById(id)) return; pushUndo(); GARD.trees = GARD.trees.filter((t) => t.id !== id); TACTS = TACTS.filter((e) => e.tr !== id); if (st.tsel === id) st.tsel = null; applyGarden(false); },
  // Aufgabe abhaken oder zurücknehmen; Pflegeaufgaben wirken wie der Eingriff im Feld-Menü,
  // Zurücknehmen nimmt den Eingriff dieses Tages wieder heraus (Nistkasten und Nisthilfe bleiben hängen)
  task(key, text, bedId, a, tr) {
    // Beete abdecken kann mehrere Beete auf einmal betreffen: bedId ist dann eine Liste wie 'I,III'
    const ids = a === 'cover' && bedId && bedId.includes(',') ? bedId.split(',') : null;
    const d = today(), txt = 'Erledigt: ' + text, b = ids ? undefined : bedId || undefined, bb = b || (HEAPACT.includes(a) ? 'heap' : a === 'empty' || a === 'mend' ? 'tonne' : a === 'hummel' ? 'haus' : null);
    const tp = a && a.slice(0, 2) === 'T:' ? (() => { const [, t, g, x, k] = a.split(':'); const gs = t === 'cut' ? g.split('+').map(Number) : null; /* ein Schnitt an mehreren Ästen */ return { t, x, gs, o: t === 'cut' ? { g: gs[0], k: x } : t === 'graft' ? { g: +g, v: x, k } : t === 'reiser' ? { v: x } : {} }; })() : null;
    if (st.done[key] != null) {
      const d0 = st.done[key]; delete st.done[key]; const i = JOUR.findIndex((j) => j.t === 'work' && j.y === st.year && j.d === d0 && j.txt === txt); if (i >= 0) JOUR.splice(i, 1);
      if (tp && tp.t !== 'nest' && tp.t !== 'hotel') { const o = tp.o, n = TACTS.length; if (tp.t === 'sturmobst') sturmPick(tr, d0, false); TACTS = TACTS.filter((e) => !(e.t === tp.t && (e.tr === tr || (tp.t === 'reiser' && e.tr === 'boerse')) && e.d === d0 && e.y === st.year && (o.g == null || (tp.gs ? tp.gs.includes(e.g) : e.g === o.g)) && (o.k == null || e.k === o.k) && (o.v == null || e.v === o.v))); if (TACTS.length !== n) { runSim(); scheduleThumbs(); } }
      else if (ids) ids.forEach((id) => { if (hasAct(a, id, d0)) CMD.unact(a, id, d0); });
      else if (!tp && a && bb && hasAct(a, bb, d0)) CMD.unact(a, bb, d0);
    } else {
      st.done[key] = d; goal('abhaken');
      if (a === 'feed') CMD.feed(); else if (a === 'feeder') CMD.feeder(); else if (a === 'zaun') CMD.zaun(true);
      if (tp) { const { t, x, o } = tp; if (t === 'nest') { if (!GARD.nest) GARD.nest = d <= seas('brutVon') ? st.year : st.year + 1; goal('nest'); } else if (t === 'hotel') { GARD[t] = true; placeProps(); goal('mauerbiene'); } else { const trR = t === 'reiser' ? (GARD.trees.some((q) => q.id === tr && q.s.G.some((gg) => gg.v === x && gg.L > 0.2)) ? tr : 'boerse') : tr; (tp.gs || [o.g]).forEach((g) => { const q = tp.gs ? Object.assign({}, o, { g }) : o; if (!treeCan(t, trR, q, d) && !hasTact(t, trR, d, q.g, q.k, q.v)) { if (t === 'sturmobst') sturmPick(trR, d, true); TACTS.push(Object.assign({ t, tr: trR, d, y: st.year }, q)); if (t === 'reiser') st.reiser[x] = st.reiser[x] || st.year; if (t === 'cut') goal('schnitt'); if (t === 'thin') goal('duenn'); } }); } runSim(); scheduleThumbs(); }
      else if (ids) { ids.forEach((id) => { if (beetGeht(id, a) && !hasAct(a, id, d)) ACTS.push({ t: a, b: id, d, y: st.year }); }); runSim(); scheduleThumbs(); }
      else if (a && bb && beetGeht(bb, a) && !hasAct(a, bb, d)) { ACTS.push(Object.assign({ t: a, b: bb, d, y: st.year }, a === 'water' ? { mm: 10 } : {})); runSim(); scheduleThumbs(); }
      JOUR.push({ t: 'work', d, y: st.year, b, txt });
    }
    refresh(true); save(); workGoal();
  }
};
// ---------- Selbst ernten (Cozy) ----------
// Die Ernte rechnet das Modell wie immer. Einsammeln merkt sich nur, was davon schon im Korb ist:
// Es ändert keine Eingabe der Simulation, zählt aber für Vorratskorb und Ziele.
const pickedOf = (bid, k, y) => st.pick.reduce((s, p) => s + (p.y === (y || st.year) && p.b === bid && p.k === k ? p.kg : 0), 0);
const pickedKg = (y, own) => st.pick.reduce((s, p) => s + (p.y === (y || st.year) && !(own && p.nb) ? p.kg : 0), 0);
// Selbst geerntet: ohne das, was der Nachbar während der Abwesenheit eingesammelt hat
const ownPicks = () => st.pick.filter((p) => !p.nb);
let ripeCache = {};
// reif und noch nicht eingesammelt: Kulturen, die noch stehen oder vor höchstens fünf Tagen abgeerntet wurden
const ripeIn = (b, d) => {
  const key = b.n + '|' + d + '|' + simVer + '|' + planVer + '|' + st.pick.length + '|' + st.year;
  if (ripeCache[key]) return ripeCache[key];
  const hk = harvestByK(b.cells, NSTART, d), all = harvestByK(b.cells, 1, 366), out = [];
  Object.keys(hk).forEach((k) => {
    if (!b.cells.some((c) => c.plan.some((p) => p.k === k && d >= p.a && d <= (isPerennial(k) && p.hw && p.stop == null ? Math.min(endOf(p), p.hw[1] + 10) : endOf(p) + 5)))) return;
    const left = hk[k] - pickedOf(b.id, k), tot = all[k] || hk[k];
    if (left >= Math.max(0.04, Math.min(0.3, tot * 0.2))) out.push([k, left]);
  });
  if (Object.keys(ripeCache).length > 60) ripeCache = {};
  return (ripeCache[key] = out.sort((x, y) => y[1] - x[1]));
};
// Obst: was der Baum bis Tag d getragen hat (dieselbe Rechnung wie fruitByK), abzüglich des schon Gepflückten
const fruitOfTree = (t, d) => { const r = TSIM[t.id]; if (!r) return 0; let s = 0; r.grp.forEach((q) => { s += q.kg * cl01((d - q.hw[0]) / Math.max(1, q.hw[1] - q.hw[0])); }); return s; };
const ripeTree = (t, d) => {
  const r = TSIM[t.id]; if (!r || !r.grp.length) return [];
  const h1 = Math.max(...r.grp.map((q) => q.hw[1])), k = OBST[t.art].k; if (d > h1 + 5) return [];
  const left = fruitOfTree(t, d) - pickedOf(t.id, k), tot = fruitOfTree(t, 366);
  return left >= Math.max(0.1, Math.min(0.5, tot * 0.15)) ? [[k, left]] : [];
};
const ripeOf = (x, d) => (x.cells ? ripeIn(x, d) : ripeTree(x, d));
// Arbeiten zählen: Eingriffe, Ernten und abgehakte Aufgaben dieses Jahres
const workCount = () => ACTS.filter((e) => (e.y || Y0) === st.year && !(e.t === 'nrunde' && e.l)).length + new Set(ownPicks().filter((p) => p.y === st.year).map((p) => p.d + p.b)).size + Object.keys(st.done).filter((k) => k.slice(0, 5) === st.year + '|').length;
const workGoal = (art) => { fundBei(art); if (workCount() >= 40) goal('fleiss'); };
// Ein Feld Salat blühen lassen: Was davon noch nicht im Korb ist, bleibt stehen, das Feld ernährt ab der Blüte Bienen und Schwebfliegen (insectary, 40-simulation.js)
const bluNein = (c, d) => {
  const i = phaseIdx(c, d), p = c.plan[i]; if (!p || !BLUEHT[p.k] || p.blu || p.m > d) return 'Hier steht kein reifer Salat.'; if (c.b._hk && c.b._hk.th) return 'Im beheizten Glashaus kommen keine Bienen an die Blüten.'; const ab = Math.max(p.m + BLUEHT[p.k][0], d), nx = c.plan[i + 1];
  if (ab > seas('insektBis') - 7) return 'So spät im Jahr fliegen kaum noch Bienen.'; if (nx && nx.a < ab + 7) return 'Ab ' + fmt(nx.a) + ' soll hier ' + nmK(nx.k) + ' wachsen, bis dahin blüht er nicht.'; return '';
};
const bluFeld = (b, d) => [cells[st.sel]].concat(b.cells).find((c) => c && c.b === b && !bluNein(c, d)) || null;
CMD.bluehen = (k) => {
  const d = today(), c = cells[k]; if (!c || bluNein(c, d)) return null; const i = phaseIdx(c, d), p = c.plan[i], nx = c.plan[i + 1];
  // Anteil am Ungeernteten: gepflückt wird je Beet, also nach dem, was jedes Feld beigetragen hat
  const Y = (q) => { const j = phaseIdx(q, d), x = q.plan[j]; return x && x.k === p.k && !x.blu ? q.yf[j] * harvFrac(x, d) : 0; }, offen = (ripeIn(c.b, d).find(([x]) => x === p.k) || [0, 0])[1] / YLD[p.k], alle = c.b.cells.reduce((s, q) => s + Y(q), 0);
  const im = alle > 0 && c.yf[i] > 0 ? Math.floor(cl01((1 - Math.min(1, offen / alle)) * Y(c) / c.yf[i]) * 1000) / 1000 : 0, sa = istErb(p.k, p.v) && !samNein(c, i, d) ? d : p.sa;
  pushUndo(); c.plan[i] = mkPhase(p.k, p.a, Object.assign({ n: p.n, v: p.v, blu: [d, im] }, p.ab ? { ab: p.ab } : {}, p.hk ? { hk: p.hk } : {}, sa != null ? { sa } : {}, p.stop != null && nx ? { stop: p.stop } : {})); fixOverlap(c.plan); afterPlan();
  const q = c.plan[i]; return { ab: Math.max(Math.round(q.m) + BLUEHT[q.k][0], d), reif: bluReif(q), erb: q.sa != null };
};
// Ist der Samen reif, gehört die Kultur zur Samensammlung; Tütchen alter Sorten kommen über den Samenkasten (28x-sorten.js)
let bluBis = 0; // bis hierher nachgesehen: Im Schnellgang fallen Tage aus
const bluTag = (d) => { const von = bluBis && bluBis < d ? bluBis : d - 1; bluBis = d; cells.forEach((c) => c.plan.forEach((p) => {
  const r = p.blu ? bluReif(p) : null; if (r == null || r <= von || r > d) return; if (!st.seeds[p.k]) st.seeds[p.k] = st.year; JOUR.push({ t: 'note', y: st.year, d, txt: nmK(p.k) + ' hat geblüht und Samen getragen: ' + beetN(c.b) + '.' }); if (p.sa == null) toast('Samen gesammelt: ' + nmK(p.k));
})); };
// day und nb: Ernte der Nachbarin an einem vergangenen Tag, während niemand da war
CMD.harvest = (bedId, k, day, nb) => {
  const b = BEDS.find((x) => x.id === bedId) || treeById(bedId), d = day || today(); if (!b) return 0;
  let tot = 0;
  ripeOf(b, d).forEach(([x, kg]) => { if (k && x !== k) return; st.pick.push(Object.assign({ y: st.year, d, b: bedId, k: x, kg: +kg.toFixed(3) }, nb ? { nb: 1 } : {})); tot += kg; });
  if (!tot) return 0;
  if (!nb) { goal('korb'); if (ownPicks().some((p) => p.y === st.year && p.k === 'T')) goal('korbT'); if (pickedKg(0, true) >= 10) goal('vorrat'); workGoal('harvest'); rcpCheck(); }
  if (!day) { refresh(true); save(); } return tot;
};
// Eigener Garten von vorn: alle einjährigen Pflanzungen streichen, mehrjährige bleiben (Erdbeeren)
CMD.fresh = () => {
  pushUndo(); cells.forEach((c) => { c.plan = c.plan.filter((p) => isPerennial(p.k)); c.cut = [null, null, null]; if (!c.plan.length) c.mulch = false; c.ch = mainK(c); });
  packGarden(); GARD.beds.forEach((s) => { s.name = ''; s.roof = false; s.twigs = false; }); applyGarden(false);
};

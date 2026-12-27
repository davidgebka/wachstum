// Probespieler: spielt eine Region ohne Bild durch, nur mit den Befehlen, die auch hinter den Knöpfen stehen (tests/probespiel.spec.js).
// Die Funktionen laufen im Bereich des Spiels (window.__E in tests/rechnen.js), darum ohne Verweise nach außen.
const spiel = (f, ...a) => [String(f), JSON.stringify(a)];
const imSpiel = async (p, f, ...a) => p.evaluate(([q, z]) => window.__E('(' + q + ')(...' + z + ')'), spiel(f, ...a));

// Alles bauen, was es hier gibt: Auftrag annehmen, fertig werden, stehen bleiben
const bauen = () => {
  const fehl = [], da = []; st.t0 = [st.year - 1, 1]; st.watch = true;
  const plaetze = (f) => { const o = [], w = LAWN.w / 2, d = LAWN.d / 2; for (let x = -w; x <= w; x += 0.25) for (let z = LAWN.z - d; z <= LAWN.z + d; z += 0.25) { const p = f(x, z); if (p) return [x, z, p]; } return null; };
  const leer = () => { st.day = 105; delete GARD.build; BEDS.forEach((b) => b.cells.forEach((c) => { c.plan = []; c.ch = '.'; })); packGarden(); };
  const fertig = (was, gebaut) => { // bis zum letzten Arbeitstag warten, dann muss es stehen
    if (!GARD.build) { fehl.push(was + ': kein Auftrag'); return; } let d = st.day; while (d < 366 && !buildAt(GARD.build, d).done) d++;
    if (d >= 366) fehl.push(was + ': wird dieses Jahr nicht fertig'); st.day = d; buildFinish(); buildGrid(); if (gebaut()) da.push(was); else fehl.push(was + ': steht danach nicht');
  };
  packGarden(); const start = JSON.stringify(GARD), frisch = () => { GARD = JSON.parse(start); applyGarden(false); leer(); };
  Object.keys(UPS).filter(upFrei).forEach((k) => { frisch(); CMD.build({ k: 'up', up: k, on: true, steps: UPS[k].steps }); fertig('Ausbau ' + k, () => GARD.ups[k]); });
  Object.keys(CRAFT).filter(() => GIBT.huette).forEach((k) => { frisch(); CMD.ups({ bench: true }); CMD.craft(k); fertig('Werkbank ' + k, () => (k === 'nest' ? GARD.nest : GARD.made.scare)); });
  if (!THAUS) Object.keys(REG.huelle || {}).filter((k) => HUELLE[k] && gabEs('huelle:' + k)).forEach((k) => { frisch(); const b = BEDS.find((q) => !hPasst(q, k).nein); if (!b) { fehl.push('Hülle ' + k + ': passt über kein Beet im Startgarten'); return; } const id = b.id; CMD.huelleBau(b.n, k); fertig('Hülle ' + k, () => BEDS.find((q) => q.id === id).huelle); });
  Object.keys(FORM).filter(formFrei).forEach((k) => {
    frisch(); const w = FORM[k].nx * CELL / 2, d = FORM[k].nz * CELL / 2, b = BEDS.find((q) => !formNein(q, k)), s = Object.assign(neuesBeet(), { nx: FORM[k].nx, nz: FORM[k].nz }), A = pzFuer({ id: s.id, spec: s, nx: s.nx, nz: s.nz });
    const pl = b ? null : plaetze((x, z) => A.frei(x, z)); if (!b && !pl) { fehl.push('Form ' + k + ': kein Platz im Startgarten'); return; }
    const id = CMD.formBau(k, b && b.id, pl && pl[0], pl && pl[1]); fertig('Form ' + k, () => { const q = BEDS.find((x) => x.id === id); return q && q.form && q.form.k === k; });
  });
  if (THAUS && THAUS.arm) { frisch(); const id = thHaus()[0].id; CMD.armBau(id); fertig('Roboterarm', () => BEDS.find((q) => q.id === id).arm); }
  Object.keys(DEKO_KAT).filter((k) => DEKO_KAT[k].schritte && gabEs('deko:' + k)).forEach((k) => { frisch(); GARD.schutt = []; GARD.deko = (GARD.deko || []).filter((o) => o.k !== k); GARD.mat = Object.assign({}, matVon(), DEKO_KAT[k].kostet); const p = plaetze((x, z) => dekoSpotAt(x, z, k, 0)); if (!p || !CMD.dekoBau(k, p[2].x, p[2].z, 0)) { fehl.push('Großes Stück ' + k + ': kein Platz oder Auftrag'); return; } fertig('Großes Stück ' + k, () => dekoList().some((o) => o.k === k)); });
  if (wandDa()) { frisch(); st.nb = { [nbListe()[0].id]: { f: 1, l: 0, w: null } }; CMD.wandbild(WANDSTD); fertig('Wandbild', () => GARD.wandbild); }
  nutzArten().forEach((k) => {
    frisch(); GARD.lawn = { w: Math.max(18, GARD.lawn.w), d: Math.max(11, GARD.lawn.d) }; applyGarden(false); // nicht jedes Gehege passt in den Startgarten, in den gewachsenen schon
    if (k === 'ente' && !GEL.bach && !GARD.pond) plaetze((x, z) => { if (!Number.isInteger(x - LAWN.w / 2) || !Number.isInteger(z - LAWN.z + LAWN.d / 2)) return null; const p = pondSpotAt(x, z, 'klein'); if (!p) return null; CMD.pond({ x: p.x, z: p.z, size: 'klein', kind: 'natur' }); return plaetze((a, b) => nutzPlatz(k, a, b, ...NUTZ[k].start)); });
    const w = nutzWarum(k), pl = [NUTZ[k].start, NUTZ[k].mass].map(([b, t]) => plaetze((x, z) => nutzPlatz(k, x, z, b, t))).find(Boolean); if (w || !pl) { fehl.push('Tiere ' + k + ': ' + (w || 'kein Platz')); return; }
    CMD.stall(Object.assign({ k }, pl[2])); fertig('Tiere ' + k, () => nutzVon(k));
  });
  if (KAN) { frisch(); const S = kanalPlan().streifen; let p = null; for (let v = S[0].z1 - S[0].z0; v > 0 && !p; v -= 0.25) p = stegPlatzAt((S[0].x1 + S[1].x0) / 2, S[0].z0 + v); if (!p || !CMD.steg(p)) fehl.push('Brücke: kein Platz'); else fertig('Brücke', () => querStege().length === 1); }
  if (landDef()) { frisch(); for (let i = 0; i < LANDZAHL; i++) { st.day = Math.min(st.day, 150); if (schlammAn()) for (let d = 10; d < st.day && landSchlamm(); d += 4) { ACTS.push({ t: 'schoepf', b: 'kanal', d, y: st.year }); resim(); } if (!(GARD.build && GARD.build.k === 'land') && !CMD.land()) { /* nach dem ersten Abschnitt geht es von selbst weiter */ fehl.push('Land: Abschnitt ' + (i + 1) + ' beginnt nicht'); break; } fertig('Land ' + (i + 1), () => landStand() === i + 1 || (i === LANDZAHL - 1 && landDa() === 1)); } if (!landDa()) fehl.push('Land: nie fertig'); }
  Object.keys(TANKART).filter(tankFrei).forEach((k) => { frisch(); const p = TANKART[k].frei ? plaetze((x, z) => tankSpotAt(x, z, k)) : [0, 0, null]; if (!p || !CMD.tankArt(k, p[2]) || tankArtK() !== k || !(TANK > 0)) fehl.push('Speicher ' + k); else da.push('Speicher ' + k); });
  Object.keys(KOMPART).filter(kompFrei).forEach((k) => { frisch(); if (!CMD.kompArt(k) || kompArtK() !== k) fehl.push('Kompost ' + k); else da.push('Kompost ' + k); });
  frisch(); return { da, fehl };
};

// Jede Kultur der Region einmal in ihrem Fenster säen und das Jahr zu Ende rechnen: Sie muss sich pflanzen lassen und etwas tragen
const saeen = () => {
  const fehl = [], ertrag = {}, L = REG.crops.filter((k) => CROP[k]); BEDS.forEach((b) => b.cells.forEach((c) => { c.plan = []; c.ch = '.'; })); planVer++;
  autoWater = true; st.day = 1; let i = 0;
  const runde = (T) => { cells.forEach((c) => { c.plan = []; c.ch = '.'; }); const wo = {}; T.sort((a, b) => WIN[a][0] - WIN[b][0]).forEach((k, q) => { const c = cells[(q * 2) % cells.length]; st.day = Math.max(1, WIN[k][0]); if (!CMD.plant(c.k, k, 'now')) fehl.push(nmK(k) + ' (' + k + '): lässt sich am ' + fmt(st.day) + ' nicht säen'); else wo[k] = c; }); st.day = 1; runSim();
    Object.keys(wo).forEach((k) => { const c = wo[k], j = c.plan.findIndex((p) => p.k === k), y = harvestByK([c], 1, 366)[k] || 0; ertrag[k] = [c.b.id, +(c.yf[j] || 0).toFixed(2), +y.toFixed(2)]; if (j < 0) fehl.push(nmK(k) + ': verschwindet wieder'); else if (!(c.yf[j] > 0) && endOf(c.plan[j]) < 366) fehl.push(nmK(k) + ': trägt nichts, wenn man am ' + fmt(WIN[k][0]) + ' sät'); }); };
  const n = Math.max(1, Math.floor(cells.length / 2)); for (; i < L.length; i += n) runde(L.slice(i, i + n));
  return { fehl, ertrag };
};

// Zwei Jahre am Stück mit allem, was hier wächst, wohnt und gebaut werden kann, und zwei stille hinterher. Liefert, was an Zielen offen bleibt
const zielen = () => {
  const plaetze = (f) => { const w = LAWN.w / 2, d = LAWN.d / 2; for (let x = -w; x <= w; x += 0.25) for (let z = LAWN.z - d; z <= LAWN.z + d; z += 0.25) { const p = f(x, z); if (p) return p; } return null; };
  const da = (k) => st.goals[k], will = (k) => !da(k) && GOALS.some((g) => g[0] === k), A = nutzArten(), wo = [], fertig = () => { if (GARD.build) buildFinish(); }, hof = (k) => {
    const p = [NUTZ[k].start, NUTZ[k].mass].map(([b, t]) => plaetze((x, z) => nutzPlatz(k, x, z, b, t))).find(Boolean); if (!p || !CMD.stall(Object.assign({ k }, p))) { wo.push(k + ' findet keinen Platz'); return; } fertig(); };
  figRec = []; // die Figur bekommt ihre Wege nur aufgeschrieben, statt sie zu suchen: hier zählt nur, was die Befehle bewirken
  st.mode = 'cozy'; st.speed = 0; st.tut = null; st.t0 = [st.year - 1, 1]; st.day = 60; autoWater = true;
  if (landDef()) for (let i = 0; i < 40 && !landFertig(); i++) { if ((GARD.build && GARD.build.k === 'land') || CMD.land()) fertig(); else if (!(schlammAn() && CMD.schoepfen())) break; else st.day++; } GARD.lawn = { w: Math.max(18, GARD.lawn.w), d: Math.max(11, GARD.lawn.d) }; applyGarden(false); // der Garten ist inzwischen gewachsen
  if (THAUS && THAUS.rinne) { const b = BEDS[BEDS.length - 1]; b.cells.forEach((c) => { c.plan = []; }); CMD.formBau('rinne', b.id); fertig(); } if (THAUS && THAUS.arm) { CMD.armBau(thHaus()[0].id); fertig(); }
  if (A.includes('ente') && !GEL.bach && !GARD.pond) plaetze((x, z) => { if (!Number.isInteger(x - LAWN.w / 2) || !Number.isInteger(z - LAWN.z + LAWN.d / 2)) return null; const p = pondSpotAt(x, z, 'klein'); if (!p) return null; CMD.pond({ x: p.x, z: p.z, size: 'klein', kind: 'natur' }); return plaetze((a, b) => nutzPlatz('ente', a, b, ...NUTZ.ente.start)); }); // am Teich muss noch Platz für die Enten sein
  const arten = ['biene', 'kaninchen', 'ente', 'ziege', 'schaf', 'seide', 'huhn', 'taube', 'truthahn'].filter((k) => A.includes(k)), warten = arten.splice(nutzMax()); arten.forEach(hof);
  if (GIBT.baeume !== false) REG.trees.concat(REG.trees).slice(0, 2).forEach((a) => { const p = plaetze((x, z) => treeSpotAt(x, z, a)); if (p) CMD.plantTree(a, null, null, p.x, p.z); });
  if (GIBT.speicher) CMD.tank2(); if (GIBT.igel) CMD.pile(); CMD.nest(); CMD.feeder(); CMD.structure('hotel'); CMD.bedMove(BEDS[0].id, BEDS[0].x, BEDS[0].z);
  const saat = (d, y) => { const hab = yearPick(true); if (vorratAn() && y === 1 && d >= 204 && d < 216 || kistenAn() && d >= 264 && d < 276) cells.forEach((c, i) => { if (i % 3) c.plan = []; }); // für den Winter: zwei Drittel der Felder für Rettich und Chinakohl oder für schnelles Grün räumen
    cells.forEach((c) => { if (!czFree(c, d)) return; const steht = {}; cells.forEach((q) => q.plan.forEach((p) => { if (endOf(p) > d) steht[p.k] = 1; }));
    const viel = (k) => (kistenAn() && dunkel(st.year, Math.min(365, d + 50)) != null && YLD[k] < 0.6 && YLD[k] / nbMenge(k) >= 0.8 && CROP[k].m - CROP[k].a <= 50 ? 1 : vorratAn() && d > 150 && cells.filter((q) => q.plan.some((p) => p.k === k && endOf(p) > d)).length < cells.length / 3 && REG.haltbar.sachen.some((s) => s.mahl && s.k === k && s.von > 260) ? 1 : nbListe().length && (!kistenAn() || d < 180) && cells.filter((q) => q.plan.some((p) => p.k === k)).length < 7 && (nbListe().some((q) => !nbSt(q.id).f && q.mag.includes(k)) || RCP.some((r) => !st.rcp[r[0]] && r[2][k])) ? 1 : 0); // mit Nachbarn: mehr von dem, was sie mögen und was in den Rezepten steht
    const K = REG.crops.filter((k) => CROP[k] && d >= WIN[k][0] && d <= WIN[k][1] && !(isPerennial(k) && steht[k])).sort((a, b) => viel(b) - viel(a) || (hab[a] || steht[a] ? 1 : 0) - (hab[b] || steht[b] ? 1 : 0) || (YLD[b] || 0) - (YLD[a] || 0)), k = K.find((x) => newPlanFor(c, x, 'now', d)); if (k) { c.plan = newPlanFor(c, k, 'now', d); c.ch = mainK(c); goal('plan'); } }); planVer++; runSim(); };
  const einmal = (d) => { // was nur einmal nötig ist
    if (will('geiz')) { const c = cells.find((q) => { const p = phaseOf(q, d); return p && p.k === 'T' && q.look && q.look.mask && q.look.mask.some((m) => m > 0); }); if (c) CMD.cut(c.k); }
    if (will('folge')) cells.some((c) => c.plan.length && REG.crops.some((k) => CMD.follow(c.k, k))); if (will('pinsel')) CMD.planen(cells.slice(0, 2).map((c) => c.k), REG.crops.find((k) => d >= WIN[k][0] && d <= WIN[k][1]), d);
    if (will('dach')) { const b = BEDS.find((q) => !q.huelle && q.cells.some((c) => { const p = phaseOf(c, d); return p && p.k === 'T'; })); if (b) CMD.roof(b.n); }
    if (will('gh_topf')) CMD.spass('topf'); if (will('dampfbad') && kaltJetzt()) CMD.spass('dampf'); if (will('kanalbad') && heissJetzt(20)) CMD.spass('kanal'); if (will('axolotl')) { CMD.schoepfen(); CMD.axolotl(); } if (will('katze')) petCat(); if (will('nt_putz') && nutzVon('huhn')) { if (!putzBeete(d)[0]) BEDS[0].cells.forEach((c) => c.plan.forEach((p, i) => CMD.unplant(c.k, i))); if (putzBeete(d)[0]) huhnPutz(putzBeete(d)[0]); }
    const T = GARD.trees; if (will('duenn')) T.some((t) => CMD.tact('thin', t.id)); if (will('schnitt')) T.some((t) => groupsAt(t, d).some((g, i) => Object.keys(CUTK).some((k) => CMD.tact('cut', t.id, { g: i, k }))));
    if (will('familie')) T.slice(0, 2).forEach((t) => { const V = OSORT[t.art].map((v) => v.id).filter((v) => !t.s.G.some((g) => g.v === v)).slice(0, 2); V.forEach((v) => { CMD.tact('reiser', 'boerse', { v }); }); V.forEach((v, i) => { if (!TACTS.some((e) => e.t === 'graft' && e.tr === t.id && e.v === v)) ['rind', 'kop'].some((k) => CMD.tact('graft', t.id, { g: i + 1, v, k })); }); });
    if (will('winterfest') && d >= seas('winterfestVon')) { BEDS.forEach((b) => CMD.act('cover', b.id)); CMD.act('empty', 'tonne'); }
  };
  // Baulücke: räumen, schenken, was der Korb hergibt, mit dem Material bauen, Wand bemalen
  const block = (d) => {
    let geräumt = false; while (CMD.schutt()) geräumt = true; nbTag(d); const w = nbWunsch(); if (w) CMD.schenken(w.q.id); if (will('hydrant')) CMD.hydrant(); if (will('bombe')) CMD.bombe(); if (GARD.build) return; if (CMD.tisch()) { fertig(); return; }
    const such = geräumt || d % 12 === 0;
    if (will('hochbeet')) { if (such) while (BEDS.length < 4 && plaetze((x, z) => (pzFuer({ id: '?', spec: neuesBeet(), nx: 6, nz: 3 }).frei(x, z) ? CMD.bedNew(x, z, 6, 3) || 1 : null))); const b = BEDS.find((q) => altBoden(q) && !hochNein(q)); if (b && CMD.hochBau(b.id)) fertig(); }
    if (such && nbListe().some((q) => !nbDa(q)) && !will('hochbeet')) plaetze((x, z) => (pzFuer({ id: '?', spec: neuesBeet(), nx: 6, nz: 3 }).frei(x, z) ? CMD.bedNew(x, z, 6, 3) || 1 : null)); // mit mehr Beeten kommen mehr Leute
    if (such && will('casita') && gabEs('deko:casita') && !schuttRest()) { const p = plaetze((x, z) => dekoSpotAt(x, z, 'casita', 0)); if (p && CMD.dekoBau('casita', p.x, p.z, 0)) fertig(); }
    if (will('wandbild') && wandDa() && CMD.wandbild(WANDSTD)) fertig();
  };
  // Zweck der Ernte (28ta-zweck.js), in jeder Region gleich: der Tag läuft, dann wird erledigt, was als Aufgabe ansteht
  const zweck = (d) => { st.watch = sortenAn(); zweckTag(d); st.watch = false; for (let i = 0; i < 6; i++) { const T = zweckTasks(d); if (!T.length) break; T.forEach((t) => vonSelbst(() => zweckTun(t))); } if (GARD.build && GARD.build.k === 'platz') fertig(); };
  // Wer noch wartet, zieht ein, sobald eine andere Art alle ihre Ziele geschafft hat und Platz macht
  const rein = () => warten.slice().forEach((k) => { const alt = nutzAlle().find((o) => o.k !== 'biene' && NZIEL.every((z) => z[3] !== o.k || da(z[0]))); if (!alt && nutzAlle().length >= nutzMax()) return; if (alt) CMD.nutzWeg(alt.k); warten.splice(warten.indexOf(k), 1); hof(k); });
  for (let y = 0; y < (vorratAn() ? 3 : 2); y++) { // Schneewinter: der zweite endet erst im dritten Jahr, das wieder normal bepflanzt wird
    if (y === 1) { st.day = 60; rein(); }
    st.wish = { y: st.year, k: REG.crops.slice(), got: [] };
    for (let d = y ? 1 : 61; d <= 365; d++) {
      if (!GOALS.some((g) => will(g[0]) && !['jahr2', 'jahr4', 'besser', 'folgefrei', 'wetter', 'tagebuch'].includes(g[0]))) break; // alles geschafft
      st.day = d; nutzTag(d, false); thTag(d); if (nbListe().length) block(d); zweck(d); haltTick(); nutzTasks(d).forEach((t) => { if (t.act === 'nrunde') nutzRunde(true); else if (!(t.act === 'nraum' && will('nt_schwarm')) && !(t.act === 'nweide' && da('nt_weide'))) nutzTun(t); }); // ohne Honigraum schwärmen sie eher
      nutzAlle().forEach((o) => { const M = NMENU[o.k]; if (M.knoepfe) M.knoepfe(o, d).forEach((q) => { if (q && q[2] !== false && (['nstrick', 'nschal', 'nlampe', 'nkaese'].includes(q[0]) || (q[0] === 'nweide' && d % 9 === 0 && !da('nt_weide')))) M.tun(q[0], o); }); });
      if (y && warten.length && d > 60 && d % 20 === 0) rein();
      if (nutzVon('ente') && !da('nt_schneck') && d > 100 && !entenBeet(d)) { const b = BEDS.find((q) => !entenWarum(q, d)); if (b) entenFuehr(b); }
      if (d % 6) continue; REG.birds.forEach((b) => { if (b.p[Math.min(11, Math.floor(mFrac(d)))] >= 0.1) sawBird(b.k, ''); }); // hier zählt nur, ob die Arten zusammen reichen
      BEDS.concat(GARD.trees).forEach((b) => { if (ripeOf(b, d).length) czPickShow(b); });
      if (REG.haltbar && !vorratAn()) REG.haltbar.sachen.forEach((s) => CMD.trocknen(s.id)); einmal(d); if (d % 12 === 0) { if (y || d > 170) saat(d, y); openTasks(d).filter((t) => t.act && !['thl', 'thw'].includes(t.act)).slice(0, 2).forEach((t) => CMD.task(t.key, t.line || t.t || '', BEDS[t.b] ? BEDS[t.b].id : undefined, t.act, t.tr)); }
      if (kistenAn()) thRegeln(d); checkDaily(d);
    }
    newYear(true);
  }
  warten.forEach((k) => wo.push(k + ' findet keinen Platz'));
  newYear(true); newYear(true); cells.forEach((c) => { c.plan = []; }); showYear(st.year - 1);
  return { offen: GOALS.map((g) => g[0]).filter((g) => !da(g)), wo, kg: Object.values(st.yrs).map((r) => r.kg) };
};
module.exports = { imSpiel, bauen, saeen, zielen };

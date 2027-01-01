// ---------- Größe, Schleife ----------
const resize = () => { const r = stageEl.getBoundingClientRect(); vp.w = Math.max(1, r.width); vp.h = Math.max(1, r.height); R.setSize(vp.w, vp.h, false); cubeSize(); layoutBars(); };
const ro = new ResizeObserver(resize); ro.observe(stageEl);
new ResizeObserver(() => { layoutBars(); applyCam(); }).observe(strip); // die Jahresleiste bekommt ihre Höhe erst mit den Vorschaubildern: Kamera macht dann Platz
let lifeErr = 0, last = performance.now(), lastSave = performance.now(), lastCal = performance.now();
let pondErr = 0, bildN = 0, lastKf = null, lastKa = null;
const loop = (now) => {
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now; // das erste Bild kann einen Zeitstempel von vor dem Start tragen: nie rückwärts, sonst springt der Tag
  if (anim) { const t = Math.min(1, (now - anim.t0) / anim.dur), e = 1 - Math.pow(1 - t, 3); ['az', 'el', 'ppm', 'tx', 'ty', 'tz'].forEach((k) => { st[k] = anim.from[k] + (anim.to[k] - anim.from[k]) * e; }); if (t >= 1) anim = null; applyCam(); }
  if (st.speed > 0 && !wDrag && tourI < 0) { const mit = isCozy() || amHeute(); st.day += st.speed * dt * festTakt(); if (st.day >= 366) { st.day = 1; holdTime(); newYear(); } else if (mit) heutSetz(); }
  if (Math.floor(st.day) !== lastDay && !wDrag) { const first = lastDay < 0; const vorTag = lastDay; lastDay = Math.floor(st.day); updWheel(); if (tourI < 0) nutzTag(lastDay, first || vorTag > lastDay); if (st.speed > 0 && !first && tourI < 0) { ukNeuerTag(lastDay); hNeuerTag(lastDay); thTag(lastDay); roboTag(lastDay); nbTag(lastDay); fundTag(); zweckTag(lastDay); haltTick(); checkDaily(lastDay); festTag(lastDay); geschTag(lastDay); ereigTag(lastDay); if (isCozy()) czDay(lastDay); else if (czSkip) czSkipDay(lastDay); raffTag(lastDay); if (st.tagFuerTag && !czSkip && st.speed > 0 && st.speed < 1) setSpeed(0); } }
  if (holdSp != null) holdCheck(); tempoZeig(); updScare(); updGriffe(); if (typeof updDeko === 'function') updDeko(); if (objAt) { if ((st.lvl !== 'garden' && !(objAt.k === 'fig' && isCozy())) || st.gedit) objClose(); else objPlace(); }
  refresh(); try { czFrame(); } catch (e) { if (!czErr++) console.error(e); }
  if (now - lastSave > 5000) { lastSave = now; save(); }
  if (st.realCal && now - lastCal > 30000) { lastCal = now; syncCal(false); }
  // Figur und Sprechblase sind reine Darstellung: ein Fehler dort darf die Zeit nie anhalten
  animCritters(now); try { animNeuTiere(now); } catch (e) {} animWeather(now, dt); try { figTick(now, dt); bubbleTick(now); } catch { chr.visible = false; chrTool.visible = false; bubble.hidden = true; if (PUPPE.an) PUPPE.aus(); }
  try { kurzTick(now); lifeTick(now, dt); } catch (e) { if (!lifeErr++) console.error(e); }
  try { animFauna(now, dt); } catch (e) { if (!faunaErr++) console.error(e); faunaG.visible = false; }
  try { fadeTick(now, dt); } catch (e) { if (!fadeErr++) console.error(e); }
  try { animPond(now, dt); } catch (e) { if (!pondErr++) console.error(e); }
  try { if (eveOn && st.speed > 0) eveSet(false); eveTick(now, dt); } catch (e) { if (!pondErr++) console.error(e); }
  try { shedTick(); festSchmuckTick(now); rundeTick(now); visTick(); thBildTick(now); tuerTick(dt); buildTick(); samTick(); mauerTick(now); kistenTick(); sprTick(now); } catch (e) { if (!pondErr++) console.error(e); }
  try { nebelTick(now, dt); spurTick(); } catch (e) { if (!pondErr++) console.error(e); }
  try { edgeTick(); } catch (e) { if (!pondErr++) console.error(e); }
  try { animHedgeBath(now); } catch (e) { if (!pondErr++) console.error(e); }
  sndTick(now); { const kf = STYLE.c('klarFarbe'), ka = STYLE.c('klarAlpha'); if (kf !== lastKf || ka !== lastKa) { lastKf = kf; lastKa = ka; R.setClearColor(kf, ka); } }
  if (NAC.an) STYLE.nachTick(hemi, sunL, STYLE.c('hemiStaerke') + STYLE.c('sonneStaerke'));
  if (LIC.schattenArt === 'karte') STYLE.karteTick(R, scene, sunL, sunL.position.y > 0.3);
  if (!window.__testBild || bildN++ % window.__testBild === 0) { pbTick(); R.render(scene, cam); renderCube(); } else { scene.updateMatrixWorld(); cam.updateMatrixWorld(); } // Tests ohne Grafikkarte zeichnen nur jedes n-te Bild (tests/helpers.js); alles andere läuft je Bild
  placeOverlay();
  if (window.__ladeFertig) { const f = window.__ladeFertig; window.__ladeFertig = null; f(); }
  requestAnimationFrame(loop);
};
document.body.classList.toggle('cozy', isCozy()); updModeSeg();
drawWheel(); resize(); if (st.lvl === 'garden' && !st.ppm) { const v = homeView(); st.tx = v.tx; st.tz = v.tz; applyCam(); } updWheel(); refresh(true); placeStrip();
if (isCozy()) cozyEnter();
$('#mStrip').setAttribute('aria-pressed', st.strip);
if (st.roots) setMode('roots', true); if (st.sun) setMode('sun', true); if (st.soil) setMode('soil', true); if (st.water) setMode('water', true); if (st.health) setMode('health', true);
const setWheelMin = (on) => { st.wheelMin = on; const s = $('#secTime'), b = $('#wheelTog'); s.classList.toggle('min', on); b.setAttribute('aria-expanded', !on); b.setAttribute('aria-label', on ? 'Jahresrad zeigen' : 'Jahresrad einklappen'); layoutBars(); };
$('#wheelTog').onclick = () => { setWheelMin(!st.wheelMin); save(); }; if (st.wheelMin) setWheelMin(true);
// v2 Reorganisation: #czViewTog (Folgen/Klang/Abend)
{
  const vt = $('#czViewTog'), n2 = $('#czNav2');
  const ansicht = (auf) => { n2.classList.toggle('open', auf); document.body.classList.toggle('ansicht', auf); vt.setAttribute('aria-expanded', String(auf)); if (!auf) { $('#czSndPop').hidden = true; $('#czSnd').setAttribute('aria-expanded', 'false'); } };
  vt.onclick = (e) => { e.stopPropagation(); ansicht(!n2.classList.contains('open')); };
  document.addEventListener('pointerdown', (e) => { if (n2.classList.contains('open') && !e.target.closest('#czNav2,#czViewTog,.chips')) ansicht(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && n2.classList.contains('open')) ansicht(false); });
  if (typeof updTabBadge === 'function') updTabBadge();
}
$('#brushOff').onclick = () => { st.brush = null; updBrushBar(); renderPanel(); }; $('#placeGo').onclick = () => treePlaceGo(); $('#placeOff').onclick = () => (toolArm ? toolSetz(null) : treePlaceEnd()); $('#placeAlle').onclick = () => toolAlle(); $('#placeDreh').onclick = () => pzDreh(); $('#brushRow').onclick = () => czRow(); $('#brushAll').onclick = () => czBedAll(); updBrushBar();
czTempoMark();
requestAnimationFrame(loop);
if (gardReset) { save(); setTimeout(() => toast('Neuer Standardgarten: dein Garten wurde einmalig auf die neue Vorlage gesetzt. Tagebuch, Ziele und Figur bleiben.'), 600); }
if (st.realCal && st.year < NOWY) setTimeout(catchUpYears, 500);
else if (awayFrom != null) setTimeout(() => showAway(awayFrom, true), 400);
if (st.tour === 0 && !HOT.st && awayFrom == null) setTimeout(() => tourStart(true), window.__testBild ? 0 : 900);
const yfs = (c) => c.yf.map((v) => v.toFixed(2)).join('/');
window.__st = st; window.__anim = (o) => animTo(o, 1); window.__fig = () => ({ x: FIG.x, z: FIG.z, n: FIG.path.length, end: FIG.path[FIG.path.length - 1], vis: chr.visible });
window.__api = {
  // Stil wechseln (lädt neu) und lesen; nur intern
  setStil: (n) => STYLE.setze(n), stil: () => STYLE.akt, palette: () => STYLE.paletteName, // palette: Name der aktiven Palette (Wahl per ?palette=, siehe 00m), 'standard' ohne Wahl
  papierschnitt: (o) => PSC.setze(o), // { an, staerke }: Kante und Papierschatten (Pflanzen, Karten, Puppe sofort; Tiertafeln gelten ab Laden), ohne Argument nur lesen
  // Vektorpuppe (C3-3, nur Stil papier): Pose, Zeit und Ansicht festlegen (für das Posenblatt); puppe(null) gibt das Spiel wieder frei. o: { pose, te (s), a (Grad zwischen Blickrichtung und Kamera:
  // 0 vorn, 45 q, 90 Seite, 135 qb, 180 hinten, negativ gespiegelt), x, z, prop, kleid (Liste von Stücken), ch (Figurenwahl), ex (Ausdruck), speed, phase }. Keine Wirkung im Spiel ohne Aufruf.
  puppe: (o) => { if (!PUPPE.an) return null; PUPPE.test = o || null; if (o) { if (o.x != null) { FIG.x = o.x; FIG.z = o.z; FIG.path = []; } PUPPE.S.p0 = ''; } return { posen: Object.keys(PUPPE.POSEN), aktionen: PUPPE.AKTION, info: PUPPE.info() }; },
  puppeScreen: () => proj(chr.position.x, 0.3 / Math.max(0.5, Math.cos(st.el * Math.PI / 180)), chr.position.z),
  tier: (o) => { if (!KT.an) return null; if (!o) { KT.demoWeg(); return true; } if (o.liste) KT.demo(o.liste); return { arten: Object.fromEntries(Object.keys(KT.SPEC).map((k) => [k, KT.GROESSE[k]])), hund: Object.keys(HUND.POSE2BILD), felle: Object.keys(HAUSC.hundFell) }; },
  tierInfo: () => (KT.an ? { sichtbar: KT.info(), hund: HUND.an } : null),
  hund: (o) => { DOG.test = o || null; DOG.key = ''; return !!DOG.test; },
  puppeInfo: () => (PUPPE.an ? { posen: Object.keys(PUPPE.POSEN), kleid: Object.keys(PUPPE.KLEID), dreiecke: PUPPE.dreiecke, farben: ['S', 'Sd', 'B', 'R', 'Y', 'G'].map((r) => r + ' ' + PUPPE.farbe(r)).join(' '), info: PUPPE.info() } : null),
  // Schattenkarte und Tafeln (C3-2): wie oft die Karte neu gezeichnet wurde, wie viele Tafeln und Schattenwerfer es gibt; messe(n) = mittlere ms je Bild über n echte Bilder
  stilInfo: () => ({ stil: STYLE.akt, karteZeichnungen: STYLE.zahl || 0, bretter: STYLE.karte ? STYLE.karte.bretter.length : 0, werfer: STYLE.karte ? STYLE.karte.bretter.filter((e) => e.p.visible).length : 0 }),
  messe: (n) => new Promise((ok) => { let i = 0, t0 = 0; const z0 = STYLE.zahl || 0; const f = (t) => { if (i === 0) t0 = t; if (++i > n) return ok({ ms: (t - t0) / n, karte: (STYLE.zahl || 0) - z0, info: window.__api.renderInfo() }); requestAnimationFrame(f); }; requestAnimationFrame(f); }),
  // Zeichenaufrufe und Dreiecke eines Bildes der Hauptszene (Messung für das Bündeln, ohne optische Wirkung)
  pflInfo: () => (PB.an ? Object.assign({ seiten: PB.seiten.length, bilder: PB.bilder, netze: PB.netze.length }, PB.stat) : null), pflAus: () => pbAus(null),
  // C3-5b: Karten der Bäume, Hecke, Wiese und Reste (54b, 54c); ohne Aufruf ohne Wirkung
  kartenInfo: () => (KPAR && PB.an ? { an: kAn(), gruppen: Object.keys(K.G).map((k) => [k, K.G[k].n, K.G[k].nets.size]), quads: K.stat.quads, baeume: Object.values(TREES3).map((T) => T.kS), wiese: MEAD.kS, fehler: K.fehler } : null), kartenAus: () => kartenAus(null),
  renderInfo: () => { R.setClearColor(STYLE.c('klarFarbe'), STYLE.c('klarAlpha')); R.render(scene, cam); const i = R.info; return { calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, objekte: (() => { let n = 0; scene.traverse(() => n++); return n; })() }; },
  // Vergleichsstand für den Regionen-Umbau (tests/regionen.spec.js): Wetter je Monat, Reife, Erträge, Wasser, Obst, Vogelgäste
  // Klima eines Standorts im Mittel über n Jahre (R3); mon: Ulm testweise aus Monatswerten statt aus der Kurve
  klima: (loc, n, mon) => {
    const L = LOCS[loc], c0 = L.clim, o = Array.from({ length: 12 }, () => ({ pr: 0, rd: 0, tx: 0, tn: 0, et: 0, hum: 0, n: 0 })); let storms = 0;
    tRef(1); if (mon) L.clim = KLIMA[loc];
    for (let y = 2001; y < 2001 + n; y++) { const w = genWX(y, loc); for (let d = 1; d <= 365; d++) { const a = o[monthOf(d)]; a.pr += w.rain[d] / n; a.rd += (w.rain[d] >= 1) / n; a.tx += w.tmax[d]; a.tn += w.tmin[d]; a.et += w.et0[d]; a.hum += w.hum[d]; a.n++; if (w.storm && w.storm[d] && !w.storm[d - 1]) storms++; } }
    L.clim = c0; WX = genWX(st.year, GARD.loc);
    const r1 = (v) => Math.round(v * 10) / 10;
    return { mon: o.map((a) => ({ pr: Math.round(a.pr), rd: r1(a.rd), tx: r1(a.tx / a.n), tn: r1(a.tn / a.n), et: r1(a.et / a.n), hum: r1(a.hum / a.n) })), storms: storms / n };
  },
  // Hitzestress (R4): Tomaten mit und ohne Hitzeschwelle an einem Standort
  hitze: (loc, y) => { let n = 0; const w = genWX(y, loc); for (let d = 1; d <= 365; d++) if (w.tmax[d] > HEAT.T) n++; const mit = window.__api.yieldAt(loc, y).T, h = HEAT.T; HEAT.T = 99; const ohne = window.__api.yieldAt(loc, y).T; HEAT.T = h; return { tage: n, mit, ohne }; },
  // Rollen und Sturm (R6): Rollen im Paket; Sturmtage eines Jahres; Tomatenertrag mit und ohne Anbinden aller Beete am Tag vor dem Sturm
  rollen: () => ({ laus: roleKey('laus'), wurm: roleKey('wurm'), beere: REG.birds.filter((b) => hasRole(b, 'beere')).map((b) => b.k), kohl: !!roleBird('kohl'), nektar: !!roleBird('nektar'), fauna: fauna('schnecke').k, katzen: CATS.map((c) => c.id) }),
  sturmTage: (loc, y) => { const w = genWX(y, loc), o = []; for (let d = 1; d <= 365; d++) if (w.storm && w.storm[d]) o.push(d); return o; },
  sturmErtrag: (loc, y, tie) => {
    const o0 = GARD.loc, y0 = st.year, a0 = ACTS.slice(); GARD.loc = loc; st.year = y; WX = genWX(y, loc);
    if (tie) { const sd = []; for (let d = 1; d <= 365; d++) if (WX.storm && WX.storm[d]) sd.push(d); BEDS.forEach((b) => sd.forEach((d) => ACTS.push({ t: 'tie', b: b.id, d: Math.max(1, d - 1), y }))); }
    runSim(); let t = 0; cells.forEach((c) => c.plan.forEach((p, i) => { if (p.k === 'T') t += YLD.T * c.yf[i]; }));
    ACTS = a0; GARD.loc = o0; st.year = y0; WX = genWX(y0, o0); runSim(); return { T: t };
  },
  ulmMonat: (on) => { tRef(1); LOCS.ulm.clim = on ? KLIMA.ulm : undefined; WX = genWX(st.year, GARD.loc); runSim(); },
  vergleich: () => {
    const r2 = (v) => Math.round(v * 100) / 100, o0 = GARD.loc, y0 = st.year, u0 = GARD.unkraut, out = {}; GARD.unkraut = { y: 9999, d: 1 }; // gepflegter Garten: hier jätet über die drei Jahre niemand, das Unkraut prüft tests/f6.spec.js
    for (const loc of ['ulm', 'hamburg', 'freiburg', 'wien']) for (const y of [2026, 2027, 2028]) {
      GARD.loc = loc; st.year = y; WX = genWX(y, loc); runSim();
      const mon = Array.from({ length: 12 }, () => [0, 0, 0, 0, 0]);
      for (let d = 1; d <= 365; d++) { const a = mon[monthOf(d)]; a[0] += WX.rain[d]; a[1] += WX.tmax[d]; a[2] += WX.tmin[d]; a[3] += WX.et0[d]; a[4]++; }
      const ertrag = {}, reife = {};
      cells.forEach((c) => c.plan.forEach((p, i) => { if (YLD[p.k]) ertrag[p.k] = r2((ertrag[p.k] || 0) + YLD[p.k] * c.yf[i]); reife[p.k] = (reife[p.k] || 0) + (p.m || 0) + (p.e || 0); }));
      const gaeste = []; for (let d = 1; d <= 365; d += 4) gaeste.push(guestsOf(d).map((b) => b.k).join(','));
      out[loc + y] = { wx: mon.map(([r, tx, tn, e, n]) => [r2(r), r2(tx / n), r2(tn / n), r2(e)]), ertrag, reife, tap: Math.round(SIM.tap[366]), tonne: Math.round(SIM.from[366]), obst: r2(fruitTo(366)), gaeste: gaeste.join('|') };
    }
    GARD.loc = o0; st.year = y0; GARD.unkraut = u0; WX = genWX(y0, o0); runSim();
    return out;
  },
  klangProbe,
  life: () => ({ ia: FIG.ia && FIG.ia.k, carry: FIG.carry, jacket: FIG.jacket, mow: FIG.mow ? FIG.mow.length : null, thought: lastThought, say: sayTxt, meadow: meadowAvg(), wear: meadowWear(), grass: MEAD.n, follow: !!st.follow, folgeP, hilf: !!st.hilf, watch: !!st.watch, fig: [FIG.x, FIG.z], cam: [st.tx, st.tz], rainWear: rainWear(), music: !!st.music, sound: !!st.sound, ac: AC ? AC.state : null, step: MUS.step }),
  chrImg: (pose, f, ex, tool, m) => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'); g.drawImage(texChr(pose, f, false, false, ex).image, 0, 0, CW, CH); if (tool) g.drawImage(texTool(tool, m || 'carry').image, 0, 0, CW, CH); return c.toDataURL(); },
  figSet: (o) => { Object.assign(FIG, o); if (o.ia) FIG.ia.t0 = performance.now(); }, mow: () => startMow(), think: () => { thinkT = 1; sayUntil = 0; }, sayV: (k) => sayV(k), says: () => Object.fromEntries(Object.entries(SAYS).map(([k, v]) => [k, v.length])), meadowTall: (lim) => { const now = absDay(), out = []; for (let q = 0; q < MEAD.ok.length; q++) if (MEAD.ok[q] && grassH(q, now) > (lim || 0.4)) { const i = q % MEAD.nx, j = (q - i) / MEAD.nx; out.push([+(MEAD.x0 + i * MEAD.s).toFixed(2), +(MEAD.z0 + j * MEAD.s).toFixed(2)]); } return out; }, meadowDbg: () => { const now = absDay(); let i = MEAD.ok.indexOf(1); return [now, MEAD.cut[i], MEAD.lastD, st.day, st.year]; }, meadowSet: (h) => { const now = absDay(); for (let q = 0; q < MEAD.cut.length; q++) MEAD.cut[q] = now - h; MEAD.dirty = true; },
  chrDraw: { CW, CH, CHR, CHR0, draw: drawChr, tool: drawTool, BIGT, dress: dressFor, wearOf, worn: chrWorn }, // für Tests der Figur und ihrer Werkzeuge
  carry: () => FIG.carry,
  // Winterfest: Tonne (Inhalt, Fassungsvermögen, Tag des Risses), Frostnächte, Laubdecke (für Tests)
  tonne: () => ({ tank: Array.from(SIM.tank), cap: Array.from(SIM.cap), tap: Array.from(SIM.tap), crack: SIM.crack, gcrack: GARD.crack || null, tmin: Array.from(WX.tmin) }), carryOf: () => Object.values(CARRY).filter((v) => v[2]).length, covered: (b) => (b == null ? BEDS : [BEDS[b]]).reduce((n, q) => n + q.cells.filter((c) => winterCover(c, st.day)).length, 0), winter: () => winterList(Math.floor(st.day)).map((x) => x[1]), cracked: () => crackM.visible, tank2Visible: () => barrel2.visible,
  dims: () => ({ beds: BEDS.map((b) => ({ id: b.id, dim: !!b.sdim })), trees: Object.values(TREES3).filter((T) => !T.t.k).map((T) => ({ id: T.t.id, f: T.fade, apple: OBST[T.t.art].baum === 'Apfelbaum' })), tonne: FADERS[2].fade }),
  // Jahreszeiten-Kalender (R5): alle Namen eines Standorts (mon: aus den Monatswerten), dazu seasonAt an den Grenztagen (für Tests)
  jahreszeiten: (loc, mon) => ({ def: SEASDEF, tab: seasBuild(mon ? KLIMA[loc] : (LOCS[loc] || {}).clim), at: [1, 79, 80, 171, 172, 265, 266, 340, 341].map((d) => seasonAt(d)) }),
  // Vögel: Gäste eines Tages, Futterhaus voll, eine Art ins Vogelbuch eintragen (für Tests)
  guests: (d) => guestsOf(d).slice(), feedFull: (d) => feedFull(d), saw: (k) => sawBird(k, ''), region: () => ({ k: REGK, locs: regLocs(), n: REG.n, win: WIN === REG.win, birds: REG.birds.length }),
  // Figur an eine Stelle setzen; wie stark Bäume und Schuppen gerade ausgeblendet sind (für Tests der Transparenz)
  figAt: (x, z) => { FIG.x = x; FIG.z = z; FIG.path = []; FIG.queue = null; FIG.idle = performance.now() + 6e4; },
  fades: () => ({ trees: Object.values(TREES3).map((T) => ({ id: T.t.id, x: T.t.x, z: T.t.z, f: T.shown })), shed: FADERS[3].shown, cam: camDir(st.az, st.el).toArray() }),
  // Tiere: alle Bilder, Zustand der Katze und was gerade zu sehen ist (für Tests)
  faunaTex: () => Object.entries(Object.assign({ ball: ballT, poop: poopT }, CATT, BIRDT, airT, { hum0: humT[0], hum1: humT[1], slug0: slugT[0], slug1: slugT[1], worm0: wormT[0], worm1: wormT[1] }, bflyT)).map(([k, t]) => [k, t.image]),
  fauna: () => ({ cat: { st: CAT.st, vis: CAT.m.visible, x: CAT.x, z: CAT.z, dug: CAT.dug }, birds: BIRDS.map((B) => B.k + ':' + B.st + (B.m.visible ? '' : '-')), swal: SWAL.filter((S) => S.m.visible).length, hum: HUM.filter((m) => m.visible).length, bfly: BFL.filter((m) => m.visible).length, slugs: SLUGM.filter((m) => m.visible).length, worms: WORMM.filter((m) => m.visible).length, poop: poopM.filter((m) => m.visible).length, nest: nestBox.visible, twigs: twigG.children.length, digs: (SIM.cat || []).map((e) => e.d + e.b) }),
  faunaAt: (kind, i) => { const m = kind === 'cat' ? CAT.m : kind === 'hog' ? hog : kind === 'slug' ? SLUGM[i || 0] : kind === 'poop' ? poopM[i || 0] : BIRDS[i || 0].m; const [x, y] = proj(m.position.x, m.position.y + m.userData.h * 0.35 + (kind === 'cat' ? 0.2 : 0.03), m.position.z); return { x, y, vis: m.visible }; },
  faunaDays: () => ({ cat: Array.from(catDays().v).map((v, d) => (v ? d : 0)).filter(Boolean), slug: Array.from(SIM.sp).map((v, d) => (v > 1.6 && d >= 100 && d <= 280 ? d : 0)).filter(Boolean), worm: Array.from(WX.rain).map((v, d) => (v >= 6 && d >= 100 && d <= 280 && WX.tmax[d] > 5 ? d : 0)).filter(Boolean) }),
  aphidMax: (bed) => Math.max(...BEDS[bed]._ap),
  addComp: (b, d) => { ACTS.push({ t: 'comp', b: BEDS[b].id, d, y: st.year }); runSim(); },
  wstat: () => { const o = []; [120, 150, 170, 190, 205, 220, 240, 260].forEach((d) => { const q = dI(d); o.push(d + ' tank ' + Math.round(SIM.tank[q]) + ' tap ' + Math.round(SIM.tap[q]) + ' from ' + Math.round(SIM.from[q]) + ' W ' + BEDS.map((b) => pct(b.cells.reduce((s2, c) => s2 + wAt(c, d), 0) / b.cells.length)).join('/')); }); let r = 0, e = 0; for (let q = NSTART; q < 300; q++) { r += WX.rain[q]; e += WX.et0[q]; } o.push('rain ' + Math.round(r) + ' et0 ' + Math.round(e)); return o.join('\n'); },
  ystat: () => BEDS.map((b) => b.name + ': ' + b.cells.filter((c) => c.plan.length).map((c) => mainK(c) + ' ' + yfs(c) + ' ' + Object.entries(c.ys[0] || {}).map(([k, v]) => k + v.toFixed(2)).join(',')).join(' | ')).join('\n'),
  harvest: () => { const o = {}; cells.forEach((c) => c.plan.forEach((p, i) => { if (YLD[p.k]) o[p.k] = (o[p.k] || 0) + YLD[p.k] * c.yf[i]; })); return o; },
  sim: () => { const t = performance.now(); runSim(); return performance.now() - t; },
  dstat: (loc, y) => { const o0 = GARD.loc, y0 = st.year; GARD.loc = loc || o0; st.year = y || y0; WX = genWX(st.year, GARD.loc); runSim(); let kp = 0, sp = 0; for (let d = 120; d < 300; d++) { if (SIM.kp[d] > 1.7) kp++; if (SIM.sp[d] > 2.4) sp++; } const bl = cells.filter((c) => c.plan.length && Math.max(...c.hs) > 0.25).map((c) => mainK(c)).join(''); const h = {}; cells.forEach((c) => c.plan.forEach((p, i) => { if (YLD[p.k]) h[p.k] = (h[p.k] || 0) + YLD[p.k] * c.yf[i]; })); const r = loc + ' ' + st.year + ' kpDays ' + kp + ' slugDays ' + sp + ' blight ' + bl + ' T ' + (h.T || 0).toFixed(1) + ' P ' + (h.P || 0).toFixed(1) + ' S ' + (h.S || 0).toFixed(1) + ' B ' + (h.B || 0).toFixed(2) + ' K ' + (h.K || 0).toFixed(2) + ' ap ' + BEDS.map((b) => Math.max(...b._ap).toFixed(2) + '/' + Math.max(...b._ld).toFixed(2)).join(' ') + ' af ' + cells.filter((c) => c.ys).flatMap((c) => c.ys.filter((y2) => y2 && y2.a < 0.99).map((y2) => y2.a)).reduce((m, v) => Math.min(m, v), 1).toFixed(2); GARD.loc = o0; st.year = y0; WX = genWX(st.year, GARD.loc); runSim(); return r; },
  pstat: (loc, y) => { const o0 = GARD.loc, y0 = st.year; GARD.loc = loc || o0; st.year = y || y0; WX = genWX(st.year, GARD.loc); runSim(); const o = []; ['T', 'P', 'Q', 'C', 'S'].forEach((k) => { const c = cells.find((x) => x.plan.some((p) => p.k === k)); if (!c) return; const p = c.plan.find((q) => q.k === k); o.push(k + ' reif ' + fmt(p.m) + ' (normal ' + fmt(p.m0) + ') Ende ' + fmt(p.e) + (p.frost ? ' Frost' : '')); }); let fr = 0; for (let d = 100; d < 160; d++) if (WX.tmin[d] < 0) fr = d; const r = loc + ' ' + st.year + ' Herbstfrost ' + fmt(autumnFrost()) + ' letzter Frühjahrsfrost ' + (fr ? fmt(fr) : '-') + ' | ' + o.join(' | '); GARD.loc = o0; st.year = y0; WX = genWX(st.year, GARD.loc); runSim(); return r; },
  showAway, focusBed, goGarden, focusCell, setMode, makeThumbs, newYear, tourStart, modal,
  wx: (d) => ({ rain: WX.rain[d], tmax: WX.tmax[d] }),
  setVar: (k, v) => { cells.forEach((c) => { c.plan = c.plan.map((p) => (p.k === k ? mkPhase(k, p.a, { v, stop: p.stop != null ? p.stop : undefined }) : p)); }); planVer++; runSim(); },
  roof: (on) => { BEDS.forEach((b) => { b.roof = on; }); runSim(); },
  yieldAt: (loc, y) => { const o0 = GARD.loc, y0 = st.year; GARD.loc = loc; st.year = y; WX = genWX(y, loc); runSim(); const o = {}; cells.forEach((c) => c.plan.forEach((p, i) => { if (YLD[p.k]) o[p.k] = (o[p.k] || 0) + YLD[p.k] * c.yf[i]; })); GARD.loc = o0; st.year = y0; WX = genWX(y0, o0); runSim(); return o; },
  rooms: () => cells.filter((c) => c.ys && c.plan.some((q) => SPC[q.k])).map((c) => c.b.id + c.i + ',' + c.j + mainK(c) + ' ' + c.ys.map((y) => (y && y.room != null ? (y.room * (SPC[mainK(c)] || 1)).toFixed(1) + '/' + y.p.toFixed(2) : '-')).join(' ')).join('; '),
  // Gleichheit der Modi: dieselben Befehle ergeben dieselben Modelldaten und dieselbe Simulation
  cmd: (name, ...args) => CMD[name](...args),
  uiMode: (m) => setUiMode(m),
  // Etappe 2: Stufen und Tutorial (Prüfhaken)
  stufe: (s) => (s ? setStufe(s) : stufeOf()),
  tut: () => ({ tut: st.tut, frei: KENN_KEYS.filter(frei), zeig: [...document.querySelectorAll('.kennZeig')].map((e) => e.id || e.dataset.m || e.dataset.act || e.className), gesperrt: [...document.querySelectorAll('.gesperrt')].map((e) => e.dataset.kennung) }),
  kennZiel: (k) => { const e = kennZiel(k); return e ? { m: e.dataset.m || null, act: e.dataset.act || null, parent: e.parentElement && (e.parentElement.id || e.parentElement.tagName) } : null; },
  tutNext: () => tutNext(), tutEnd: () => tutEnd(),
  wege: () => WEGE, goals: () => GOALS.map((g) => g[1]),
  modelData: () => JSON.stringify({ gard: packGarden(), acts: ACTS, tacts: TACTS, autoWater, carry: CARRY, hist: HIST, jour: JOUR, year: st.year, done: st.done, vpick: st.vpick, rotNext: st.rotNext || null, heap0: st.heap0 || null, seeds: st.seeds, reiser: st.reiser, goals: Object.keys(st.goals).sort() }),
  simHash: () => { let h = 2166136261; const add = (v) => { const s = Number.isFinite(v) ? v.toFixed(6) : String(v); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } }; Object.keys(SIM).sort().forEach((k) => { const a = SIM[k]; if (a && a.length && typeof a[0] === 'number') a.forEach(add); }); cells.forEach((c) => { ['yf', 'ns', 'ws', 'hs', 'vig'].forEach((k) => { const a = c[k]; if (a && a.length) Array.from(a).forEach(add); }); }); if (SIM.heap) ['mat', 'raw'].forEach((k) => SIM.heap[k].forEach(add)); Object.keys(TSIM).sort().forEach((k) => { const r = TSIM[k]; add(r.kg); add(JSON.stringify(r.end)); Array.from(r.leaf).forEach(add); Array.from(r.ws).forEach(add); r.grp.forEach((q) => { add(q.kg); add(q.F); }); }); return h.toString(16); },
  // Obstbäume: Zugriff für Tests (Modell und Befehle, keine Modusschalter)
  // Etappe 1a: Schuppen versetzen (und drehen), Enden der Lichterkette, Leiter an einem Baum anlegen (Prüfhaken)
  shedTo: (x, z, rot) => { GARD.shed.x = x; GARD.shed.z = z; if (rot != null) GARD.shed.rot = rot; placeProps(); buildGrid(); },
  lightsEnds: () => { eveTick(0, 0); const l = lightsG.children.find((o) => o.isLine), p = l && l.geometry.getAttribute('position'); return p ? [[p.getX(0), p.getY(0), p.getZ(0)], [p.getX(p.count - 1), p.getY(p.count - 1), p.getZ(p.count - 1)]] : null; },
  // Vorhaben (91c-vorhaben.js) ohne Zeitablauf: Vorschläge je Art, einen Arbeitstag, Stand
  vorh: () => ({ sonne: (x, z) => vorhSonne(x, z, 0.6), alle: (d) => { packGarden(); buildGrid(); return Object.keys(VORH).map((k) => [k, VORH[k].such(d == null ? today() : d)]).filter((q) => q[1]); }, frag: (k) => { packGarden(); buildGrid(); st.hilf = true; const p = VORH[k].such(today()); if (p) vorhFrag(Object.assign({ k, y: st.year, d: today(), n: 0 }, p)); return !!p; }, zeit: (d) => { packGarden(); buildGrid(); return Object.keys(VORH).map((k) => { const t = performance.now(); VORH[k].such(d); return [k, Math.round(performance.now() - t)]; }); }, start: (k) => { packGarden(); buildGrid(); const p = VORH[k].such(today()); if (p) vorhStart(Object.assign({ k, y: st.year, d: today(), n: 0 }, p)); return !!p; }, tick: () => vorhTick(today()), zurueck: () => { const L = vorhV().log; return vorhZurueck(L[L.length - 1]); }, stand: () => GARD.vorh, garten: () => GARD }),
  catTexOk: (id) => !!catTex(id, 'sit0'),
  ladderAt: (i) => { const t = GARD.trees[i]; FIG.carry = 'leiter'; FIG.x = t.x + 0.4; FIG.z = t.z + 2; FIG.climb = null; startWork({ what: 'Tcut', pose: 'reach' }, 0); const C = FIG.climb; if (!C) return null; FIG.x = C.x; FIG.z = C.z; return { axis: [t.x, t.z], top: C.top, base: [C.x, C.z], rTop: Math.hypot(C.top[0] - t.x, C.top[2] - t.z), rStem: trunkR(t, C.top[1]), dBase: Math.hypot(C.x - t.x, C.z - t.z) }; },
  tx: (f) => f({ nebelTag, NEBEL, nebelG, SPUR, spurG, snowCover, wxNow, fundGib, zugang, zugOrt, zugIn, zugSetz, watchFrei, petDog, geizMaske, geizF, geizOffen, wurmIn, zettel, wegG, wegStart, wegArten, wegAn, wegGeht, onPath, roboSpotAt, setSheet, schauTipp, plS, watchSet, folgePause, SPASS, CMD, smG, hausWand, hNacht, imBach, gelSperre, gelKey, GOALS, NZIELE, zielWeg, ZIELHIN, WELT_REG, weltDe, EINMAL, SAAT, tutWeg, rgList, czSkip: () => czSkip, HERK, herkArten, herkWahl, herkSaat, herkInfo, preOf, FORM, formPasst, formNein, formFrueh, formErtrag, formAlter, formDialog, formInfo, formPlaceStart, formJahr, spiralRang, dreiPlan, maisF, jaucheIn, jaucheZart, jaucheDialog, jaucheGiessen, zonenDialog, zoneVon, zoneRat, bedLeer, WALD, waldListe, waldH, waldAlt, waldGeo, waldHemm, waldWurzel, waldStreu, waldPlatz, waldDialog, waldInfo, waldBluete, waldVogel, ehBaum, treeAt, dauerF, dauerNeu, ruteAb, ruteTask, dauerStufe, HUELLE, hKlima, hAn, hDicht, hRegel, hTask, hPasst, hTuer, hBlock, hLuft, hFuell, hDialog, hInfo, hPlaceStart, winIn, huelleG, huelleTreffer, sanBuild, wildArt, wildAb, sturmLiegt, stuetzBricht, beetN, beetQ, jourBau, jour: () => JOUR, jourOeffnen: openJour, neuesJahr: () => newYear(true), buildTick, vorhBericht, refresh, treePlaceStart, pzFuer, pzNahe, toast, applyCam, schwarmOrte, nutzTun, NUTZ, NBILD, NHERDE, NMENU, NWARE, nutzAlle, nutzVon, nutzVorrat, sanNutzEins, seideStufe, weideZieh, entenFuehr, ziegeWeg, nutzVorratRein: (id) => +nutzVorrat(id).toFixed(2), neuWetter: () => { WX = genWX(st.year, GARD.loc); }, nutzAuto, schwarmTipp, schwarmJetzt, BIENB, nutzLiegt, nutzLucke, nutzRunde, nutzRundeZeigen, nutzTag, nutzTasks, nutzNahe, nutzZieh, nutzFindet, nutzPlaceStart, nutzEinzug, nutzDialog, nutzHerdeDialog, nutzMax, nutzFuell, nutzWarum, tpTap, taglicht, putzBeete, ernte: () => harvestByK(cells, 1, 366), sim: () => SIM, acts: () => ACTS, karte, karteZu, watchSaat, hilfTick, HILFT, bauenItems, PFLBUCH, naturBuch, figSync, chrNow, TOPF, TOPF_FRUEHER, HAUT, topfHeute, blockers, TSIM, gastListe, gastPasst, gastDialog, kultListe, baumArten, CANDS, astwerk, schnittstellen, schnittDialog, groupsAt, buildTree3, haltTick, haltDef, haltG, haltDialog, haltTickBild, haltTag, applyGarden, neuRechnen: () => runSim(), RANKART, rankErtrag, rankW, rankG, rankDialog, rankFehlt, roomOf, wuerfeln, wurfPlan, landDef, landStand, landOffen, landG, landTick, landDialog, buildFinish, PWR0, solarN, stromArt, stromDa, pvLage, pvFaktor, upFrei, dripOn, werkLicht, zweitW, beckenQ, bachQ, KP, KPART, heapStand, heapTask, heapNeu, heapWerte, UK, ukBeet, ukAt, ukTask, ukNamen, ukBank, ukJahr, ukNeuerTag, ukMeshes: () => ukG.children, terrasse, veranda, GEL, amHaus, gelG, hausSeite, bachX, wegZ, bachMitte, BACHZ, ACT, gelBeet, mauerWarm, sickerZiel, boarDays, boarVisits, BOAR, kraut, wieseOk, shedW, shedVorn, shedHalb, schneeG, bachG, schneeTick, astar, gIdx, buildGrid, nearestFree, engawaOk: () => stilFrei("engawa"), artBilder, TANKART, KOMPART, tankMass, tankKap, tankArtK, kompArtK, tankSpotAt, tankPasst, tankDialog, kompostDialog, SHEDSTIL, stilOf, KRONE, MOEBEL, tankModell, kompostModell, bauTeile, teileWeg, shedBody, petArten, barrel, heap, TORT, ankerListe, ankerOk, lightsAnker, lightsSag, sanPower, chrOverNow, chrRandom, PUP_KAT, gestenJetzt, IA, dekoSitz, chrNameNeu, drawTort, CHR, CHR0, sanChr, UIVARS, FARBEN, kontrast, palSnap, halsband, jahrTick, horizontFarbe, regCan, sanGard, gardSet: (g) => { GARD = JSON.parse(JSON.stringify(g)); sanGard(); buildModel(); return GARD; }, packPlan, unpackPlan, ABST, abOf, CHRH, BIRD, homeView, fitGarden, shedDim, SHED, shedG, buildG, crate, placeProps, flyTo, flyHits, animBird, updDeko, dekoMeshes, dekoSpotAt, dekoPlaceStart, openDekoObj, treePlace: () => treePlace, treePlaceGo, tpBuild, tpG, terraceY, sayV, taskSay, showAway, houseG, TOOLC, toolTx, MEAD, seatOf, RASTSPOT, hasLawn, KT, mkFlat, STYLE, hog, pile, nestBox, feeder, K, kAn, pflBild, PB, PLAN, INFO, infoDot, get TSIM() { return TSIM; }, get ACTS() { return ACTS; }, get GARD() { return GARD; }, get TACTS() { return TACTS; }, get WX() { return WX; }, set WX(w) { WX = w; }, st, treesRun, treePreview, treeProject, pruneSuggest, treeTasks, treeCan, wxYear, genWX, runSim, sortOf, ulOf, OBST, OSORT, OUL, selectTree, renderPanel, bedLight, BEDS, cells, get SIM() { return SIM; }, fruitTo, treeStage, treeMood, phaseOf, mkPhase, resim, harvestByK, WIN, CROP, lookOf, grassDone, grassApply, grassLitres, get MEAD() { return MEAD; }, startMow, heapSim, scene, R, cam, vp, pick, pickTree, objPick, proj, curPPM, hitAt, showFlat, catTex, dogTexFor, slugT, BIRDT, SLUGM, BIRDS, LADY, dogOn, catHere, tapList, objCands, chr, faunaG, drawChr, chrWorn, figDo, treeSpot, bedSpot, FIG, TREES3, pondAmph, pondSpotAt, pondPlaceStart, POND3, gridFree: (x, z) => { buildGrid(); const q = gIdx(x, z); return q >= 0 && !!GRID.free[q]; }, chrY: () => chr.position.y, DOG, CAT, PCAT, ownCats, catWho, dogDays, birdLoss, scareEff, CATS, dogSpots, dogFresh, birdBed, treeYear, get POWER() { return POWER; }, powOk, powerDialog, eveSet, get eveK() { return eveK; }, fountainOn, vorkOk, kitOf, LOCS, pvmOf, yieldWhy, mintSpread, LEGUM, PEREN, shedSpotAt, shedShadeEst, shedWalls, shadeAt, shedPlaceStart, CRAFT, pumpOn, mothLoss, hogHome, stG, wallShadow, moodOf, get JOUR() { return JOUR; }, dogMarks, LAUSK, sanDog, buildAt, buildNow, buildEta, kitSteps, UPS, get TANK() { return TANK; }, shedKitDialog, roofShade, hedgeH, hedgeAt, hedgeShadeEst, HEDGE3, bathFull, bathSpotAt, guestsOf, perches, hedgeDialog, waterEff, hahnOn, hoseTap, sprOn, REG, REGIONS, sprSpot, RAST, rastSpot, rastStart, rastEnd, rastGuard, rastAuto, animRast, rastTraceM, rastBird, rastMs, OBJX, wxNow, wdOf, drawDog, DOGFUR, drawCat, CATC, petCatTex, beeT, hogT, ladyT, texFor, SHAPES, TOPV, BLIGHT, PEEPAL, DRYPAL, NPALE, hiTex, CATFUR, shedBuild, sanKit, KIT0, SHEDSIZE, SHEDCOVER, regF }),
  // Cozy-Einstieg und Spielspaß: Bildschirmpunkte von Beeten und Feldern, Stimmung, neuer Tag (für Tests)
  bedXY: (n) => { const b = BEDS[n], [x, y] = proj(b.x, b.h, b.z), r = stageEl.getBoundingClientRect(); return { x: x + r.left, y: y + r.top }; },
  cellXY: (k) => { const c = cells[k], [x, y] = proj(c.x, c.h + 0.08, c.z), r = stageEl.getBoundingClientRect(); return { x: x + r.left, y: y + r.top }; },
  // was gerade als Zustand gezeichnet ist (Vlies, Baumscheibe, Gürtel; für Tests)
  states: () => stG.children.map((m) => m.userData),
  objAt: (sx, sy) => { const r = stageEl.getBoundingClientRect(), h = objPick(sx - r.left, sy - r.top); return { hit: h && h.k, lvl: st.lvl, gedit: !!st.gedit, brush: st.brush, open: !!objAt, fauna: tapList().length }; },
  // Baum pflanzen: freie Plätze, Bildschirmpunkt zu einem Gartenpunkt (für Tests)
  treeSpots: () => (treePlace ? treeSpots(treePlace.art, treePlace.ul) : []), xyOf: (x, z, y) => { const [sx, sy] = proj(x, y || 0, z), r = stageEl.getBoundingClientRect(); return { x: sx + r.left, y: sy + r.top }; },
  focus: (n, k) => focusBed(n, k), urgent: () => czTasks(Math.floor(st.day)).filter(czUrgent).map((t) => t.line),
  skip: () => (czSkip ? { until: czSkip.until, sp0: czSkip.sp0 } : null), hold: () => holdSp, mood: (k) => moodOf(cells[k], st.day).k, rg: () => rgList(Math.floor(st.day)), moments: (d) => momentsOf(d), rotFree: (x, b) => { const c = rotFree(x, Math.floor(st.day), b == null ? undefined : BEDS[b]); return c ? c.k : null; }, rot: (k, x) => rotOf(cells[k], x, st.year)[1], czNewDay: (d) => czNewDay(d), nbPick: (a, b) => nbPick(a, b), rcp: () => Object.keys(st.rcp),
  // Bedienung (tests/oberflaeche.spec.js): Meldung zeigen, Objektmenü öffnen, Menü-Zustand
  toast: (t, undo) => toast(t, undo ? () => {} : undefined), objOpen: (k) => { const x = OBJX.find((o) => o.k === k); objOpen(k, x ? x.mesh() : { heap, tonne: barrel, shed: shedG }[k]); }, objK: () => (objAt ? objAt.k : null), render: () => renderPanel(), heapSet: (v) => { if (SIM.heap) SIM.heap.mat.fill(v); renderPanel(); }, gard: (k) => JSON.parse(JSON.stringify(GARD[k] == null ? null : GARD[k])),
  open: (k) => ACT[k] && ACT[k](), save: () => save(), switchRegion: (k) => switchRegion(k), baumBluete: () => GARD.trees.map((t) => [t.art, TSIM[t.id] ? TSIM[t.id].bloom : null]), profilReg: () => JSON.parse(localStorage.getItem(PKEY) || '{}').reg, sayList: (k) => sayList(k), locsPvm: () => Object.fromEntries(Object.entries(LOCS).map(([k, l]) => [k, l.pvm || null])), pkg: () => ({ k: REGK, wip: !!REG.wip, shed: Object.keys(REG.shed || {}), edge: REG.edge, ground: Object.keys(REG.ground || {}), scene: Object.keys(REG.scene || {}), amb: (REG.amb || []).map((e) => e.k), say: Object.keys(REG.say || {}), kit: kitOf(), lawn: lawnMats[0].color.getHexString(), sum: REG.ground.lawn.sum, soil: REG.ground.soil, path: pathMat.color.getHexString(), bg: stageEl.style.getPropertyValue('--scene') }), edge: () => ({ sides: Object.keys(EDGE3).filter((s) => EDGE3[s]), meshes: Object.values(EDGE3).reduce((n, G) => n + (G ? G.children.length : 0), 0), tris: Object.values(EDGE3).reduce((n, G) => n + (G ? G.children.reduce((m, o) => m + o.geometry.attributes.position.count / 3, 0) : 0), 0), vis: Object.values(EDGE3).some((G) => G && G.visible) }), ambPlay: (k) => { klInit(); if (!AC || !NOISE) return false; AMBK[k](); return true; }, reset: () => { if (store) { store.removeItem(SKEY); store.removeItem(PKEY); } }
};

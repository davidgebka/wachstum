// Beheiztes Glashaus (29t-treibhaus.js, 85t2-treibhaus.js): Wärme, Licht, Bestäuben, Hydroponik, Stromausfall und Roboterarm.
// Alles rechnet ohne Browser an der Prüfregion prpolar, der die Felder einer Region mit Glashaus mitgegeben werden.
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

const HAUS = "startTag: 3, gelaende: { innen: 'haus', hof: { d: 2.6, tuer: 3.4, topf: 1.8 } }, treibhaus: { waerme: { einheiten: 6, start: [3, 1, 1] }, lampen: { stunden: 36, stufe: 2 }, licht: [1, 3, 8, 15, 21, 23, 21, 17, 10, 5, 1, 0], ausfall: true, rinne: true, arm: true, topf: true }, win: Object.fromEntries(Object.keys(REGDEF.jp(S).win).map((k) => [k, [1, 360]]))";
const spiel = async () => { const p = rechner({ region: 'prpolar', felder: { prpolar: HAUS } }); await p.evaluate(() => { const E = window.__E; E("globalThis.saeTest = (i, L) => { cells[i].plan = fixOverlap(L.map(([k, a]) => mkPhase(k, a, null))); }; globalThis.leerTest = () => { cells.forEach((c, i) => saeTest(i, [])); ACTS = []; }; st.day = 200; 0"); }); return p; };

test('Wärme, Licht, Hummeln und Nährlösung verändern Klima, Reife und Ertrag', async () => {
  const r = await (await spiel()).evaluate(() => { const E = window.__E, o = {};
    E("leerTest(); saeTest(0, [['T', 20]]); saeTest(1, [['S', 60]]); runSim()");
    const lies = () => E("({ tn: BEDS[0]._hk.tn[20], tx: BEDS[0]._hk.tx[200], mol: BEDS[0]._hk.mol[35], reif: cells[1].plan[0].m, T: cells[0].yf[0] })");
    o.start = lies(); o.zuviel = E("CMD.waerme([4, 2, 2])"); E("ACTS.push({ t: 'thw', b: 'haus', d: 1, y: st.year, l: 400 }, { t: 'thl', b: BEDS[0].id, d: 1, y: st.year, l: 0 }); runSim()"); o.warmDunkel = lies();
    E("ACTS = []; for (let d = 60; d < 330; d += 60) ACTS.push({ t: 'hummel', b: 'haus', d, y: st.year }); runSim()"); o.hummel = lies();
    E("leerTest(); saeTest(0, [['S', 60]]); BEDS[0].spec.form = BEDS[0].form = { k: 'rinne', y: st.year, d: 55 }; BEDS.forEach(formFelder); runSim()"); o.leer = E('cells[0].yf[0]'); o.rinneReif = E('cells[0].plan[0].m');
    E("[58, 72, 86, 100].forEach((d) => ACTS.push({ t: 'naehr', b: BEDS[0].id, d, y: st.year })); runSim()"); o.voll = E('cells[0].yf[0]'); return o; });
  expect(r.zuviel).toBe(false); // mehr als da ist, lässt sich nicht verteilen
  expect(r.warmDunkel.tn).toBeGreaterThanOrEqual(Math.min(17, r.start.tn + 2)); expect(r.warmDunkel.tn).toBeGreaterThan(r.start.tn + 1); expect(r.warmDunkel.mol).toBeLessThan(r.start.mol - 4);
  expect(r.hummel.T).toBeGreaterThan(r.start.T * 1.3);
  expect(r.rinneReif).toBeLessThan(r.start.reif); expect(r.voll).toBeGreaterThan(r.leer * 1.3);
});

test('Aufgaben, Vorschlag der Figur, Roboterarm und Stromausfall', async () => {
  const r = await (await spiel()).evaluate(() => { const E = window.__E, o = {}, T = (d) => E(`nTasks(${d}).filter((t) => THACTS.includes(t.act)).map((t) => t.act)`);
    E("leerTest(); cells.forEach((c, i) => saeTest(i, [['T', 20]])); runSim()"); const bl = E("(() => { for (let d = 30; d < 300; d++) if (BEDS.some((b) => thBlueht(b, d))) return d; return 0; })()"); o.bl = bl; o.vor = T(bl);
    E(`st.day = ${bl}; CMD.act('hummel', 'haus')`); o.nach = T(bl);
    o.v = [20, 180].map((d) => E(`thVorschlag(${d})`)); o.ein = E('thEinheiten()'); E('st.day = 20; thRegeln(20)'); o.w = E('thWaermeAt(20)');
    const aus = E("[...thAusfaelle()].findIndex((v) => v)"); o.aus = aus; o.warn = E(`nTasks(${aus} - 1).filter((t) => /Strom/.test(t.t)).length`);
    E("CMD.arm(BEDS[0].id, true); leerTest(); cells.forEach((c, i) => saeTest(i, [['T', 20]])); runSim()"); const zahl = () => E("ACTS.filter((e) => e.arm).length + JOUR.filter((j) => j.t === 'harvest').length");
    E("for (let d = 175; d < 215; d++) { st.day = d; thTag(d); }"); o.arm = zahl(); o.nurEins = E("ACTS.filter((e) => e.arm).every((e) => e.b === BEDS[0].id)");
    const vor = zahl(); E(`st.day = ${aus}; thTag(${aus})`); o.still = zahl() - vor;
    E("BEDS[0].spec.form = BEDS[0].form = { k: 'rinne', y: st.year, d: 20 }; 0"); o.fuell = E('thFuell(100, 160)'); o.armBleibt = E('GARD.beds[0].arm'); return o; });
  expect(r.vor).toContain('hummel'); expect(r.nach).not.toContain('hummel');
  r.v.forEach((v) => expect(v.w[0] + v.w[1] + v.w[2]).toBeLessThanOrEqual(r.ein)); expect(r.v[0].w[0]).toBeGreaterThan(r.v[1].w[0]); expect(r.w).toEqual(r.v[0].w);
  expect(r.aus).toBeGreaterThan(0); expect(r.warn).toBeGreaterThan(0);
  expect(r.arm).toBeGreaterThan(0); expect(r.nurEins).toBe(true); expect(r.still).toBe(0); expect(r.armBleibt).toBe(1); expect(r.fuell).toBeGreaterThan(3);
});

test('Hydroponik, Roboterarm und Brot werden fertig und zählen als Ziel', async () => {
  const r = await rechner({ region: 'is' }).evaluate(() => { const E = window.__E; E("st.day = 141; st.goals = {}; 0"); const o = {};
    const id = E("CMD.formBau('rinne', null, 0, 0)");
    E('buildFinish()'); o.rinne = E(`(BEDS.find((b) => b.id === '${id}').form || {}).k`); E("(() => { const c = BEDS.find((q) => q.form).cells[0]; CANDS.forEach((x) => newPlanFor(c, x, 'now', 143)); })()"); // auch Folgen ohne Fenster in dieser Region
    E("CMD.armBau(BEDS[0].id); buildFinish()"); o.arm = E('!!BEDS[0].arm');
    E("CMD.trocknen('rugbraud'); st.day = 143; haltTick(); checkDaily(143)"); o.brot = E('st.glas.rugbraud'); o.ziele = E("Object.keys(st.goals)"); return o; });
  expect(r).toMatchObject({ rinne: 'rinne', arm: true, brot: 1 }); expect(r.ziele).toEqual(expect.arrayContaining(['gh_rinne', 'gh_arm', 'gh_brot']));
});

test('Nachts nie wärmer als am Tag; Ausbauten stehen dort, wo Wärme oder Licht fehlt; der Brotplatz bleibt frei', async () => {
  const r = await rechner({ region: 'is' }).evaluate(() => { const E = window.__E, o = {};
    o.nacht = E('(() => { let n = 0; for (let d = 1; d <= 366; d++) [[0, 0, 0], [3, 1, 1], [4, 0, 0]].forEach((w) => [false, true].forEach((k) => { const L = thLuft(WX, d, w, k); if (L[1] > L[0]) n++; })); return n; })()');
    o.vor = E("ausbau('stromkreis')"); E("CMD.build({ k: 'up', up: 'stromkreis', on: true, steps: UPS.stromkreis.steps })"); o.baut = E("ausbau('stromkreis')"); const h = E('thStunden()'); E('buildFinish()'); o.mehr = E('thStunden()') - h; o.nach = E("ausbau('stromkreis')");
    o.brot = E("hofFest().some((q) => Math.abs(q[1] - brotOrt().x) < 0.01 && Math.abs(q[2] - brotOrt().z) < 0.01)"); return o; });
  expect(r.nacht).toBe(0); expect(r.vor).toContain('data-ub="stromkreis"'); expect(r.baut).toContain('Wird gerade gebaut'); expect(r.mehr).toBe(24); expect(r.nach).toBe(''); expect(r.brot).toBe(true);
});

test('Unter Glas: früher pflanzen, trockene Blätter, mehr Ernte; wer nicht lüftet, verliert, der Öffner und eine Pause schaden nicht', async () => {
  const r = await rechner({}).evaluate(() => window.__api.tx((o) => {
    const st = window.__st, b = o.BEDS[0], c = b.cells[0], y = st.year - 1; b.cells.forEach((q) => { q.plan = []; }); st.day = 225;
    const miss = (h) => { b.huelle = b.spec.huelle = h; const p = o.unpackPlan([['T', 130]])[0]; c.plan = [p]; o.neuRechnen(); return { yf: c.yf[0], h: c.ys[0].h, s: c.ys[0].s }; }, w = (h) => { b.huelle = h; return o.winIn('T', b)[0]; };
    const H = (z) => Object.assign({ k: 'haus', y, d: 1, s: 0 }, z), out = { win: [w(null), ...['kasten', 'tunnel', 'haus'].map((k) => w({ k, y, d: 1, s: 0 }))] };
    out.ohne = miss(null); out.auto = miss(H({ auto: 1 })); o.ACTS.push({ t: 'hzu', b: b.id, d: 100, y: st.year }); out.zu = miss(H()); out.warm = Math.max(...o.hKlima(b).tx);
    o.hFuell(100, 225); out.pause = miss(H()); return out; }));
  expect(r.win.slice(1).every((d) => d <= r.win[0] - 14)).toBe(true); expect(r.auto.h).toBeGreaterThan(r.ohne.h); expect(r.auto.yf).toBeGreaterThan(r.ohne.yf);
  expect(r.warm).toBeGreaterThan(38); expect(r.zu.s).toBeLessThan(r.auto.s * 0.7); expect(r.pause.s).toBeGreaterThan(r.auto.s * 0.95);
});

test('Bauen: das Beet rückt bei Platzmangel, nach den Bautagen steht das Haus, bleibt nach dem Laden, und Abbauen räumt alles weg', async () => {
  const s = rechner({}), r = await s.evaluate(() => window.__api.tx((o) => {
    const C = (...a) => window.__api.cmd(...a), n = 0, vor = [o.BEDS[n].x, o.BEDS[n].z], p = o.hPasst(o.BEDS[n], 'haus'), an = C('huelleBau', n, 'haus'), nach = [o.BEDS[n].x, o.BEDS[n].z];
    o.buildFinish(); const b = o.BEDS[n]; window.__api.save(); return { vor, nach, weg: p.weg || 0, an, k: b.huelle && b.huelle.k, auto: !!b.huelle.auto, zweimal: C('huelleBau', n, 'tunnel'), frei: !!o.GARD.build }; }));
  expect(r.an).toBe(true); expect(Math.hypot(r.nach[0] - r.vor[0], r.nach[1] - r.vor[1])).toBeCloseTo(r.weg, 1); expect(r.k).toBe('haus'); expect(r.auto).toBe(false); expect(r.zweimal).toBe(false); expect(r.frei).toBe(false);
  const l = await s.neuLaden().evaluate(() => window.__api.tx((o) => { const k = o.BEDS[0].huelle.k; window.__api.cmd('huelle', 0, null); return [k, o.BEDS[0].huelle, o.BEDS[0].spec.huelle === undefined]; }));
  expect(l).toEqual(['haus', null, true]);
});

test('Im Bild: Beet antippen, bauen; das Fenster zum Haus lüftet, der Knopf im Beet auch', async ({ page }) => {
  await open(page); await page.evaluate(() => window.__api.tx((o) => o.hPlaceStart('tunnel'))); await expect(page.locator('#placeGo')).toBeVisible(); await page.locator('#placeGo').click();
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.build && [o.GARD.build.k, o.GARD.build.art]))).toEqual(['huelle', 'tunnel']);
  await page.evaluate(() => window.__api.tx((o) => { o.buildFinish(); o.hInfo(o.BEDS.find((q) => q.huelle)); }));
  const regel = () => page.evaluate(() => window.__api.tx((o) => { const b = o.BEDS.find((q) => q.huelle); return b && o.hRegel(b, Math.floor(window.__st.day)); })), vor = await regel();
  await page.locator('[data-hx="luft"]').click(); expect(await regel()).not.toBe(vor);
});

test('Schneemann bleibt gespeichert, der Wintergast frisst nichts', async () => {
  for (const region of REGIONEN) {
    const g = rechner({ region }), r = await g.evaluate(() => { const E = window.__E, v = E('SIM.boar'); window.__st.sm = { x: 1, z: 1, y: window.__st.year, d: 1 }; E('wxNow').cover = 0.8; const d = [...Array(60).keys()].map((q) => q + 1).find((q) => E('winterGast')(q)); const w = d && E('winterGast')(d); window.__api.save(); return [!E('REG').wild || (!!w && !w.dig.length), v === E('SIM.boar')]; });
    expect(r, region).toEqual([true, true]); expect(await g.neuLaden(() => {}).evaluate(() => window.__st.sm && window.__st.sm.x), region).toBe(1);
  }
});

test('Unter Glas: Schnee und Regen bleiben draußen und auf den Scheiben, kein Schneemann, kein Wintergast, keine Regenjacke', async () => {
  const r = await rechner({ region: 'prpolar', pruef: true }).evaluate(() => {
    const E = window.__E, st = window.__st, n = { schnee: 0, regen: 0, drinnen: 0, dach: 0, nass: 0 }; E('glasTick')(0);
    for (let d = 1; d <= 365; d++) { st.day = d; E('updWeather')(d); E('glasTick')(0); const W = E('wxNow'); if (W.aus.cover > 0.12) n.schnee++; if (W.aus.rain) n.regen++; if (W.rain || W.snow || W.cover || E('winterGast')(d) || E('spassMenue()').some((q) => q[0] === 'schneemann') || E('wearOf')(d).w) n.drinnen++; if (W.aus.cover > 0.12 && E('glasWeiss').some((m) => m.visible) && E('glasWeiss').every((m) => m.visible || E('glasWeit')(m.userData.s) < 0.05)) n.dach++ /* die Seite zum Betrachter bleibt frei (Spieletest 4, 76) */; if (W.aus.rain && E('glasNass').every((m) => m.visible)) n.nass++; }
    return n;
  });
  expect(r.schnee).toBeGreaterThan(20); expect(r).toMatchObject({ drinnen: 0, dach: r.schnee, nass: r.regen });
});

test('Schnee auf dem Glasdach: Die Seite zum Betrachter bleibt frei, in jeder Richtung', async () => {
  const r = await rechner({ region: 'is' }).evaluate(() => { const E = window.__E, o = [];
    E("globalThis.sD = 0; for (let d = 1; d <= 365 && !sD; d++) { st.day = d; updWeather(d); if (wxNow.aus.cover > 0.6) sD = d; }");
    [45, 135, 225, 315].forEach((az) => { E(`st.az = ${az}; st.lvl = 'garden'; glasTick(0)`); o.push(E("glasWeiss.map((m) => [glasFern(m.userData.s), m.visible ? m.material.opacity : 0])")); });
    E("st.lvl = 'bed'; glasTick(0)"); return { o, beet: E("glasSparren.filter((q) => !glasFern(q[0])).map((q) => q[2]).some((m) => m.visible)") }; });
  for (const L of r.o) { expect(L.length).toBe(2); for (const [fern, v] of L) { if (fern) expect(v).toBeGreaterThan(0.5); else expect(v).toBeLessThan(0.05); } }
  expect(r.beet).toBe(false);
});

test('Schneeflocken werden mit dem Zoom kleiner und bleiben in Grenzen', async () => {
  const r = await rechner({ region: 'jp' }).evaluate(() => { const E = window.__E; E('snowP.visible = true, rainL.visible = false, wxNow.n = 200, 0'); return [20, 60, 150, 600].map((p) => { E(`st.ppm = ${p}, animWeather(0, 0.02), 0`); return E('snowP.children.map((q) => q.material.size)'); }); });
  const M = r.map((q) => Math.max(...q)); expect(M[0]).toBeLessThan(2.6); expect(M[1]).toBeGreaterThan(M[0]); expect(M[2]).toBeGreaterThan(M[1]); expect(M[3]).toBeLessThan(7); for (const q of r) expect(Math.min(...q)).toBeGreaterThan(1.2);
});

// Spieletest 8, Punkt 131: Hydroponik und ein Stromausfall im selben Jahr, und das Spiel ging nicht mehr auf
test('Stromausfall mit Hydroponik: der gespeicherte Garten öffnet sich wieder', () => {
  const r = rechner({ region: 'is' });
  const a = r.jetzt(() => { const E = window.__E; for (let y = 0; y < 30 && !E('[...thAusfaelle()].some((v) => v)'); y++) E('st.year++; WX = genWX(st.year, GARD.loc); 0'); E("packGarden(); { const s = GARD.beds[0]; s.nx = 8; s.nz = 3; s.form = { k: 'rinne', y: st.year, d: 1 }; s.cells = Array.from({ length: 24 }, () => []); } applyGarden(false); save(); 0"); return E('[st.year, thAusfaelle().filter((v) => v).length, BEDS[0].form && BEDS[0].form.k]'); });
  expect(a[1]).toBeGreaterThan(0); expect(a[2]).toBe('rinne');
  expect(r.neuLaden().jetzt(() => window.__E('[st.year, thAusfaelle().filter((v) => v).length, BEDS[0].form && BEDS[0].form.k]'))).toEqual(a);
});

// Spieletest 17, Punkte 228, 229 und 233
test('Hof in Island: neue Gärten starten ohne Deko, der Weg zur Tür ist offen und bleibt frei', async () => {
  const r = await rechner({ region: 'is', startgarten: true }).evaluate(() => { const E = window.__E, w = E('hofWeg()'), o = { deko: E('dekoList().length'), tief: E('GEL.hof.d'), frei: [], auf: [], beet: [] };
    E("globalThis.w0 = hofWeg(); 0");
    for (let z = w.z0 + 0.2; z < w.z1; z += 0.3) { o.frei.push(E(`hofWegIn(w0.x, ${z}, 0.05, 0.05)`)); o.auf.push(E(`onPath(w0.x, ${z})`)); }
    o.deko0 = [0, 2].map((dx) => E(`!!dekoSpotAt(w0.x + ${dx}, w0.z1 - 1.5, 'kuebel', 0)`)); o.rand = E('[w0.z1, GARD.lawn.d / 2 - 0.2]');
    o.beete = E('GARD.beds.some((b) => hofWegIn(b.x, b.z, b.w / 2, b.d / 2))'); return o; });
  expect(r.deko).toBe(0); expect(r.tief).toBe(6.4); expect(r.frei.length).toBeGreaterThan(10); expect(r.frei.every(Boolean)).toBe(true); expect(r.auf.every(Boolean)).toBe(true);
  expect(r.deko0).toEqual([false, true]); expect(r.beete).toBe(false); expect(r.rand[0]).toBeCloseTo(r.rand[1], 5);
});

test('Hof in Island: ein alter Garten bekommt den tieferen Hof einmal dazu, alles behält seinen Platz zum Glas', () => {
  const p = rechner({ region: 'is', startgarten: true }), lage = () => { const E = window.__E; return E("(() => { const h = hofZ(), r = (v) => Math.round(v * 100) / 100, L = (a) => (a || []).map((o) => [o.id, r(o.x), r(o.z - h)]); return { d: GARD.lawn.d, tief: GARD.hofTief, beete: L(GARD.beds), baeume: L(GARD.trees), deko: L(GARD.deko), fest: L([GARD.shed, GARD.heap, GARD.tankAt].filter(Boolean)) }; })()"); };
  p.jetzt(() => { window.__E('st.seen = 1; save(); 0'); });
  let tief = 0; // wie vor v0.169 gespeichert: 3,2 m weniger Hof, ohne hofTief, mit Deko
  const alt = p.neuLaden((g) => { const G = g.gard; delete G.hofTief; const d = Math.round((G.lawn.d - 3.2) * 10) / 10; G.lawn.d = d; tief = d; const zieh = (o) => { if (o && typeof o.z === 'number') o.z += 1.6; }; [G.beds, G.trees, G.deko, G.nutz].forEach((a) => (a || []).forEach(zieh)); [G.shed, G.heap, G.tankAt].forEach(zieh); (G.paths || []).forEach((w) => { if (Array.isArray(w)) w[1] += 1.6; }); G.deko = [{ id: 'dx', k: 'kuebel', x: 3, z: d / 2 - 1, r: 0 }]; });
  const a = alt.jetzt(lage), neu = p.jetzt(lage); expect(a.d).toBeCloseTo(neu.d, 2); expect(a.tief).toBe(6.4); expect(a.beete).toEqual(neu.beete); expect(a.baeume).toEqual(neu.baeume); expect(a.fest).toEqual(neu.fest); expect(a.deko.length).toBe(1);
  expect(a.deko[0][2]).toBeCloseTo(tief / 2 - 1 - (-0.2 + tief / 2 - 3.2), 2);
  expect(alt.neuLaden(() => {}).jetzt(lage)).toEqual(a); // kein zweites Mal
});

test('Islandpferde auf der Nachbarweide: bleiben im Zaun, lassen sich antippen und stehen danach im Gartenbuch', () => {
  const r = rechner({ region: 'is' }).jetzt(() => { const E = window.__E, o = { raus: 0, tut: {} }; let t = 1000; E('st.speed = 0.1; st.sound = false; 0');
    for (let i = 0; i < 6000; i++) { t += 100; E(`pferdTick(${t}, 0.1); 0`); if (i % 10 === 0) { const q = E('(() => { const W = pferdWeide(); return pferdL.map((P) => [P.tut, P.x > W.x0 && P.x < W.x1 && P.z > W.z0 && P.z < W.z1]); })()'); q.forEach(([k, da]) => { o.tut[k] = 1; if (!da) o.raus++; }); } }
    o.n = E('pferdL.length'); E("OBJX.find((x) => x.k === 'pferd0').auf(); 0"); o.nachher = E('!!(st.tiere && st.tiere.islandpferd)');
    o.knoepfe = E("OBJX.find((x) => x.k === 'pferd0').def().a.map((a) => a[0])"); o.schafe = E("!!OBJX.find((x) => x.k === 'nachbarWeide')"); o.nutz = E("'islandpferd' in NUTZ"); return o; });
  expect(r.n).toBe(4); expect(r.raus).toBe(0); expect(Object.keys(r.tut).length).toBeGreaterThan(2); expect(r.nachher).toBe(true); expect(r.knoepfe).toContain('kraul'); expect(r.schafe).toBe(false); expect(r.nutz).toBe(false);
});

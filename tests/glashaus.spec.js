// Beheiztes Glashaus (29t-treibhaus.js, 85t2-treibhaus.js): Wärme, Licht, Bestäuben, Hydroponik, Stromausfall und Roboterarm.
// Alles rechnet ohne Browser an der Prüfregion prpolar, der die Felder einer Region mit Glashaus mitgegeben werden.
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');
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
  expect(r.warmDunkel.tn).toBeGreaterThan(r.start.tn + 2); expect(r.warmDunkel.mol).toBeLessThan(r.start.mol - 4);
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
    o.vor = E("thAusbau('stromkreis')"); E("CMD.build({ k: 'up', up: 'stromkreis', on: true, steps: UPS.stromkreis.steps })"); o.baut = E("thAusbau('stromkreis')"); const h = E('thStunden()'); E('buildFinish()'); o.mehr = E('thStunden()') - h; o.nach = E("thAusbau('stromkreis')");
    o.brot = E("hofFest().some((q) => Math.abs(q[1] - brotOrt().x) < 0.01 && Math.abs(q[2] - brotOrt().z) < 0.01)"); return o; });
  expect(r.nacht).toBe(0); expect(r.vor).toContain('data-ub="stromkreis"'); expect(r.baut).toContain('Wird gerade gebaut'); expect(r.mehr).toBe(24); expect(r.nach).toBe(''); expect(r.brot).toBe(true);
});

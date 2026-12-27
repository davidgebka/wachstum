// Pflanzen und Beete: Kulturen, Dauerkulturen, Beetformen, Unkraut, Kompost, Ranken, Frost, Fruchtfolge
const { test, expect } = require('@playwright/test');
const { open, startCozy, ruhe, cozy, reiter, startTake, rueckgaengig } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

const tick = (page, txt) => page.locator('.tasks li', { hasText: txt }).locator('.tick').first().click();
// ein Feld wählen, auf dem nichts wächst, aber später etwas geplant ist
const plannedFree = (page) => page.evaluate(() => window.__api.tx((o) => { const d = Math.floor(window.__st.day); const c = o.cells.find((c) => !o.phaseOf(c, d) && c.plan.some((p) => p.a > d)); return c ? { k: c.k, b: c.b.n } : null; }));

test('Dauerkulturen: neu gepflanzt trägt erst in den Folgejahren, der Schnitt zählt, Himbeere und Topinambur wandern, der Stand übersteht das Laden', async () => {
  const s = rechner({}), r = await s.evaluate(() => window.__api.tx((o) => {
    const st = window.__st, b = o.BEDS[0], m = (b.nx >> 1), c = b.cells[b.nx + m], out = { kg: {}, f: [] };
    const jahre = (k, schnitt) => { b.cells.forEach((q) => { q.plan = []; }); c.plan = o.unpackPlan([[k, 100]]); const kg = []; for (let i = 0; i < 5; i++) { o.neuRechnen(); kg.push(c.plan[0].hw[0] > 366 ? 0 : +c.yf[0].toFixed(3)); if (i && schnitt) o.ACTS.push({ t: 'rute', b: b.id, d: 230, y: st.year }); st.day = 366; o.neuesJahr(); } return kg; };
    out.h = jahre('h'); out.j = jahre('j', true); { let p = c.plan[0]; out.jo = [0, 1, 2].map((i) => { Object.assign(p, o.dauerNeu(p, b, st.year + i, false)); return o.dauerF(p); }); } jahre('q', true); out.q = b.cells.filter((q) => q.plan.some((p) => p.k === 'q')).length; jahre('u'); out.u = b.cells.filter((q) => q.plan.some((p) => p.k === 'u')).length;
    b.cells.forEach((q) => { q.plan = []; }); c.plan = o.unpackPlan([['j', 1, null, null, null, st.year - 1, 1]]); out.auf = [o.ruteTask(b, 150), !!o.ruteTask(b, 230)]; out.dauer = o.dauerF(c.plan[0]); b.cells[0].plan = o.unpackPlan([['C', 100, null, null, 'eng']]); window.__api.save(); return out; }));
  expect(r.h[0]).toBe(0); expect(r.h[1]).toBeGreaterThan(0); expect(r.h[2]).toBeGreaterThan(r.h[1] * 1.3); expect(r.h[3]).toBeGreaterThan(r.h[2]);
  expect(r.j[4]).toBeGreaterThan(r.j[1]); expect(r.jo).toEqual([0.8, 0.6, 0.6]); expect(r.q).toBeGreaterThan(1); expect(r.u).toBeGreaterThan(1); expect(r.auf).toEqual([null, true]);
  expect(await s.neuLaden().evaluate(() => window.__api.tx((o) => { const b = o.BEDS[0], p = b.cells[b.nx + (b.nx >> 1)].plan[0]; return [p.k, p.ug, o.dauerF(p), b.cells[0].plan[0].ab]; }))).toEqual(['j', 1, r.dauer, 'eng']);
});

test('Beetformen: der Hügel düngt und wärmt anfangs, sackt zusammen und wird ein normales Beet; Spirale oben trocken; Korb und Stand überstehen das Laden', async () => {
  const s = rechner({}), r = await s.evaluate(() => window.__api.tx((o) => {
    const st = window.__st, y = st.year, b = o.BEDS[0], C = (...a) => window.__api.cmd(...a), out = {}; b.cells.forEach((q) => { q.plan = []; }); const c = b.cells[(b.nz >> 1) * b.nx + (b.nx >> 1)]; c.plan = o.unpackPlan([['T', 140]]);
    const mess = (f) => { b.form = b.spec.form = f; b.cells.forEach((q) => { q.dh = 0; q.wc = b.wc; q.fn = 0; q.fr = 1; }); o.neuRechnen(); return { n: c.ys[0].n, h: +c.dh.toFixed(2), wc: c.wc / b.wc, w: o.winIn('T', b)[0], fr: o.formFrueh(b) }; };
    out.ohne = mess(null); out.neu = mess({ k: 'huegel', y, d: 1 }); out.alt = mess({ k: 'huegel', y: y - 5, d: 1 }); o.formJahr(y); out.weg = [b.form, b.spec.form === undefined];
    const R = o.spiralRang(5, 5); out.sp = [R[20], R[12], new Set(R).size]; b.form = { k: 'spirale', y, d: 1 }; const E = (k, ft) => o.formErtrag({ b, ft }, { k }); out.kr = [E('t', 1) > E('t', 0), E('m', 0) > E('m', 1), E('T', 1)]; b.form = null;
    out.pass = [o.formPasst(8, 5, 'huegel'), o.formPasst(8, 7, 'huegel'), o.formPasst(5, 5, 'spirale'), o.formPasst(5, 5, 'keyhole'), o.formPasst(6, 6, 'keyhole')];
    b.cells.forEach((q) => { q.plan = []; }); o.GARD.beds.length; const id = C('formBau', 'spirale', null, 0, 0); out.bau = [!!id, o.GARD.build && o.GARD.build.k]; window.__api.save(); return Object.assign(out, { id }); }));
  expect(r.neu.n).toBeGreaterThanOrEqual(r.ohne.n); expect(r.neu.h).toBeGreaterThan(r.alt.h); expect(r.neu.wc).toBeLessThan(1); expect(r.neu.w).toBeLessThan(r.ohne.w); expect(r.alt.fr).toBe(0); expect(r.weg).toEqual([null, true]);
  expect(r.sp).toEqual([0, 1, 25]); expect(r.kr).toEqual([true, true, 1]); expect(r.pass).toEqual([true, false, true, false, true]); expect(r.bau).toEqual([true, 'form']);
  const s2 = s.neuLaden(); expect(await s2.evaluate((id) => window.__api.tx((o) => { const a = o.GARD.build && o.GARD.build.k; o.buildFinish(); window.__api.save(); const b = o.BEDS.find((q) => q.id === id); return [a, b.form && b.form.k]; }), r.id)).toEqual(['form', 'spirale']);
  expect(await s2.neuLaden().evaluate((id) => window.__api.tx((o) => o.BEDS.find((q) => q.id === id).form.k), r.id)).toBe('spirale');
});

test('Drei Schwestern, Mais, Jauche und Totholz: die Bohne klettert am Mais, einzelner Mais bleibt lückig, Jauche gärt zwei Wochen, die Hecke sackt', async () => {
  const s = rechner({}), r = await s.evaluate(() => window.__api.tx((o) => {
    const st = window.__st, b = o.BEDS.find((q) => q.nx >= 4 && q.nz >= 3), C = (...a) => window.__api.cmd(...a), out = {}; b.cells.forEach((q) => { q.plan = []; }); st.day = 100;
    out.an = C('drei', b.id); const P = b.cells.flatMap((c) => c.plan); out.ks = [...new Set(P.map((p) => p.k))].sort().join(''); o.neuRechnen(); const bo = P.filter((p) => p.k === 'B'); out.rank = bo.filter((p) => o.rankW(b, p) > 0.7).length / bo.length;
    const m = b.cells.find((c) => c.plan.some((p) => p.k === 'l')); out.mais = o.maisF(m, m.plan[0]); b.cells.forEach((c) => { if (c !== m) c.plan = []; }); out.allein = o.maisF(m, m.plan[0]);
    b.cells.forEach((q) => { q.plan = []; }); const c = b.cells[0]; c.plan = o.unpackPlan([['T', 140]]); st.day = 160; out.zart = [o.jaucheZart(b, 160)]; C('jauche', 'n'); out.zu = [o.jaucheIn(160), C('jaucheAuf', b.id)]; st.day = 174; out.auf = [C('jaucheAuf', b.id), C('jaucheAuf', b.id), o.GARD.jauche.rest, o.ACTS.filter((e) => e.t === 'jauche').length];
    c.plan = o.unpackPlan([['B', 140]]); out.zart.push(o.jaucheZart(b, 170)); const H = { s: 'W', k: 'tot', y: st.year - 3, d: 300 }; o.GARD.hedges = [H]; out.h = [o.hedgeH(Object.assign({}, H, { y: st.year }), st.year, 320), o.hedgeH(H, st.year, 200)]; out.igel = (o.hogHome() || {}).t; window.__api.save(); return out; }));
  expect(r.an).toBe(true); expect(r.ks).toBe('BQl'); expect(r.rank).toBeGreaterThan(0.6); expect(r.mais).toBeGreaterThan(0.8); expect(r.allein).toBe(0.5);
  expect(r.zart).toEqual([0, 0.04]); expect(r.zu).toEqual([14, false]); expect(r.auf).toEqual(['n', false, 5, 1]); expect(r.h[0]).toBeCloseTo(1.1); expect(r.h[1]).toBeCloseTo(0.68); expect(r.igel).toContain('Totholz');
  expect(await s.neuLaden().evaluate(() => window.__api.tx((o) => [o.GARD.jauche.rest, o.GARD.hedges.map((H) => H.k)]))).toEqual([5, ['tot']]);
});

test('Ausgeizen: Gurke, Paprika und Kürbis haben ihre Zeit und ihre Stellen, der Handgriff bringt etwas mehr Ertrag und bleibt gespeichert; Wurmhumus reift und wirkt sofort', async () => {
  const s = rechner({}), r = await s.evaluate(() => window.__api.tx((o) => {
    const st = window.__st, b = o.BEDS[0], c = b.cells[0], C = (...a) => window.__api.cmd(...a), out = {}; b.cells.forEach((q) => { q.plan = []; q.cut = [null, null, null]; });
    for (const [k, a, d, n] of [['U', 140, 190, 3], ['I', 145, 185, 1], ['Q', 142, 215, 3]]) { c.plan = o.unpackPlan([[k, a]]); c.cut = [null, null, null]; const p = c.plan[0], zu = (o.geizMaske(c, p, a + 10) || []).some((x) => x); st.day = d; o.neuRechnen(); C('wurm', false); const vor = c.yf[0], F = C('cut', c.k, 0), rest = C('cut', c.k); out[k] = [zu, F, rest === n - 1, o.geizF(c, p) > 1.02, c.yf[0] > vor, o.geizOffen(c)]; }
    b.cells.forEach((q) => { q.plan = []; }); c.plan = o.unpackPlan([['C', 120]]); st.day = 20; C('wurm', true); out.w = [o.wurmIn(20), C('wurmAuf', b.id)]; st.day = 140; o.neuRechnen(); const n0 = c.ns ? c.ns[145] : 0, y0 = c.yf[0]; out.w.push(C('wurmAuf', b.id), C('wurmAuf', b.id), o.GARD.wurm.rest, c.yf[0] >= y0, n0 != null); window.__api.save(); return out; }));
  expect(r.U).toEqual([false, 1, true, true, true, false]); expect(r.I).toEqual([false, 1, true, true, true, false]); expect(r.Q).toEqual([false, 1, true, true, true, false]); expect(r.w).toEqual([90, false, true, false, 2, true, true]);
  expect(await s.neuLaden().evaluate(() => window.__api.tx((o) => [o.GARD.wurm.rest, o.ACTS.filter((e) => e.t === 'wurm').length]))).toEqual([2, 1]);
});

test('Im Bild: Spirale aussuchen, Platz bestätigen, fertig bauen, wieder abbauen; Zonen öffnen', async ({ page }) => {
  await open(page); await page.evaluate(() => window.__api.tx((o) => o.formDialog())); await page.locator('[data-fo="spirale"]').click(); await page.locator('#placeGo').click();
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.build && o.GARD.build.k))).toBe('form');
  await page.evaluate(() => window.__api.tx((o) => { o.buildFinish(); o.formInfo(o.BEDS.find((b) => b.form)); })); await page.locator('[data-fx="weg"]').click();
  expect(await page.evaluate(() => window.__api.tx((o) => o.BEDS.some((b) => b.form)))).toBe(false);
  await page.evaluate(() => window.__api.tx((o) => o.zonenDialog())); await expect(page.locator('.zonPlan')).toBeVisible();
});

test('Herkunft: Samen brauchen Zeit auf der Fensterbank, gekauft geht sofort, veredelt trägt mehr und braucht mehr; der Stand übersteht das Laden', async () => {
  const s = rechner({}), r = await s.evaluate(() => window.__api.tx((o) => {
    const st = window.__st, b = o.BEDS[0], c = b.cells[0], C = (...a) => window.__api.cmd(...a), out = {}; b.cells.forEach((q) => { q.plan = []; });
    const mess = (hk) => { c.plan = o.unpackPlan([['T', 140, null, null, null, null, 0, hk]]); o.neuRechnen(); return { yf: c.yf[0], pre: o.preOf(c.plan[0]) }; };
    ['', 's', 'j', 'v'].forEach((h) => { out[h || 'ohne'] = mess(h); }); out.arten = ['T', 'K', 'M', 'P'].map((k) => o.herkArten(k).join(''));
    c.plan = []; st.day = 140; C('plant', c.k, 'T', 'now'); const p = () => c.plan.find((q) => q.k === 'T'); out.neu = [p().hk, p().a]; out.saat = C('herkunft', c.k, c.plan.indexOf(p()), 's'); C('herkunft', c.k, c.plan.indexOf(p()), 'v'); out.ver = p().hk; out.falsch = C('herkunft', c.k, c.plan.indexOf(p()), 'x');
    st.day = 60; out.wahl = [o.herkWahl('K', 120, 60), o.herkWahl('K', 70, 60), o.herkWahl('T', 140, 60)]; window.__api.save(); return out; }));
  expect(r.s.yf).toBe(r.ohne.yf); expect(r.j.yf).toBeLessThan(r.s.yf); expect(r.v.yf).toBeGreaterThan(r.s.yf); expect([r.s.pre, r.j.pre, r.v.pre]).toEqual([56, 0, 0]); expect(r.arten).toEqual(['sjv', 'sj', '', '']);
  expect(r.neu).toEqual(['j', 140]); expect(r.saat === false || r.saat >= 196).toBe(true); expect(r.ver).toBe('v'); expect(r.falsch).toBe(false); expect(r.wahl).toEqual(['s', 'j', 'v']);
  expect(await s.neuLaden().evaluate(() => window.__api.tx((o) => o.BEDS[0].cells[0].plan.find((q) => q.k === 'T').hk))).toBe('v');
});

test('Im Bild: Tomate pflanzen, im Beet auf veredelt stellen, Vergleich öffnen', async ({ page }) => {
  await open(page); await page.evaluate(() => { window.__st.day = 140; window.__api.focusBed(0); window.__api.tx((o) => { const c = o.BEDS[0].cells[0]; c.plan = []; window.__st.sel = c.k; window.__api.cmd('plant', c.k, 'T', 'now'); }); });
  await page.locator('[data-act="herk"][data-h="v"]').click(); await expect(page.locator('[data-act="herk"][data-h="v"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-act="herkInfo"]').click(); await expect(page.locator('.hkT')).toBeVisible();
});

test('Pflanzabstand: eng trägt mehr und zehrt mehr, weit umgekehrt; bleibt beim Speichern erhalten', async () => {
  const r = await rechner().evaluate(() => window.__api.tx((o) => {
    const c = o.cells.find((q) => q.plan.some((p) => p.k === 'C' || p.k === 'Z')), i = c.plan.findIndex((p) => ['C', 'Z'].includes(p.k)), p = c.plan[i], m = () => { o.runSim(); return [c.yf[i], c.ns[Math.min(360, p.m)]]; };
    const n = m(); p.ab = 'eng'; const e = m(), pk = o.unpackPlan(o.packPlan(c.plan))[i].ab; p.ab = 'weit'; const w = m(); delete p.ab; const n2 = m();
    return { n, e, w, n2, pk, ohne: o.packPlan([p])[0].length, falsch: o.unpackPlan([['S', 100, null, null, 'quatsch']])[0].ab };
  }));
  expect(r.e[0]).toBeGreaterThan(r.n[0]); expect(r.w[0]).toBeLessThan(r.n[0]);
  expect(r.e[1]).toBeLessThan(r.n[1]); expect(r.w[1]).toBeGreaterThan(r.n[1]);
  expect(r.n2).toEqual(r.n); expect(r.pk).toBe('eng'); expect(r.ohne).toBeLessThan(5); expect(r.falsch).toBeUndefined();
});

for (const reg of REGIONEN) test('Unkraut ' + reg + ': nie rückwirkend, kostet nur an gelebten Tagen, Jäten und Mulch helfen, ein sauberes Jahr zahlt sich aus', async () => {
  const r = await rechner({ region: reg }).evaluate(() => window.__api.tx((o) => {
    const sum = () => o.cells.reduce((a, c) => a + (c.yf || []).reduce((t, v) => t + v, 0), 0), mittel = (d) => o.BEDS.reduce((s, b) => s + o.ukBeet(b, d), 0) / o.BEDS.length, y = o.st.year, tag = Math.floor(o.st.day), out = {};
    o.cells.forEach((c) => { c.mulch = false; }); // überall mit offenem Boden beginnen: manche Startgärten sind schon zu drei Vierteln gemulcht
    out.seit = [o.GARD.unkraut.y === y, o.GARD.unkraut.d === tag]; out.vorher = mittel(tag - 5);
    // Vergleichswerte ganz ohne Unkraut am selben Tag: unter Glas hängt der Ertrag auch daran, bis wann bestäubt wurde
    const ohne = (d) => { o.GARD.unkraut = { y, d: 999 }; o.st.day = d; o.runSim(); return sum(); }; out.start = ohne(80); out.ende = ohne(365);
    o.GARD.unkraut = { y, d: 80 }; o.st.day = 80; o.runSim(); out.vorschau = sum(); out.sichtbar = mittel(220); // die Vorschau zeigt den Bewuchs, rechnet ihn aber nicht als Verlust
    o.st.day = 365; o.runSim(); out.nie = sum(); out.wild = mittel(240); out.aufgabe = o.BEDS.filter((b) => o.ukTask(b, 240)).length;
    o.ukJahr(); out.bankWild = Math.max(...o.BEDS.map((b) => o.ukBank(b))); o.GARD.unkraut = { y, d: 80 };
    const n = o.ACTS.length; for (let d = 100; d < 320; d += 21) o.BEDS.forEach((b) => o.ACTS.push({ t: 'weed', b: b.id, d, y })); o.runSim(); out.gejaetet = sum(); out.sauber = mittel(240); o.ukJahr(); out.bankSauber = Math.max(...o.BEDS.map((b) => o.ukBank(b)));
    o.ACTS.length = n; o.GARD.unkraut = { y, d: 80 }; for (let d = 100; d < 320; d += 28) o.BEDS.forEach((b) => o.ACTS.push({ t: 'gmulch', b: b.id, d, y, l: 10 })); o.runSim(); out.mulch = mittel(240); o.ACTS.length = n;
    return out;
  }));
  expect(r.seit).toEqual([true, true]); expect(r.vorher).toBe(0);
  expect(r.vorschau).toBeCloseTo(r.start, 6); expect(r.sichtbar).toBeGreaterThan(0.2);
  expect(r.nie).toBeLessThan(r.ende * 0.95); expect(r.gejaetet).toBeGreaterThan(r.ende * 0.95); expect(r.gejaetet).toBeGreaterThan(r.nie);
  expect(r.wild).toBeGreaterThan(0.35); expect(r.aufgabe).toBeGreaterThan(0); expect(r.sauber).toBeLessThan(r.wild * 0.7); expect(r.mulch).toBeLessThan(r.wild * 0.6);
  expect(r.bankSauber).toBeLessThan(1); expect(r.bankWild).toBeGreaterThan(r.bankSauber);
});

test('Unkraut im Spiel: Büschel stehen im Beet, die Aufgabe meldet sich, „Jäten“ räumt sie weg und bleibt nach dem Laden eingetragen', async ({ page }) => {
  const errs = await open(page);
  const vor = await page.evaluate(() => window.__api.tx((o) => { o.GARD.unkraut = { y: o.st.year, d: 100 }; o.st.day = 200; o.runSim(); window.__api.uiMode('cozy'); const b = o.BEDS.slice().sort((x, y) => o.ukBeet(y, 200) - o.ukBeet(x, 200))[0]; window.__b = b.id; window.__api.focusBed(b.n, b.cells[0].k); return o.ukBeet(b, 200); }));
  expect(vor).toBeGreaterThan(0.3);
  await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.ukMeshes().reduce((s, m) => s + m.count, 0)))).toBeGreaterThan(20);
  const knopf = page.locator('[data-act="czAct"][data-t="weed"]'); await expect(knopf).toContainText('Jäten'); await knopf.click();
  await expect(knopf).toContainText('Gejätet');
  const nach = await page.evaluate(() => window.__api.tx((o) => [o.ukBeet(o.BEDS.find((b) => b.id === window.__b), 200), o.ACTS.filter((e) => e.t === 'weed').length]));
  expect(nach[0]).toBeLessThan(0.05); expect(nach[1]).toBe(1); expect(errs).toEqual([]);
});

test('Kompost: Umsetzen und die richtige Mischung bringen mehr, zu viel Gras fault, Trockenheit bremst, Wasser hilft, alte Stände laufen weiter', async () => {
  const r = await rechner({ region: 'sued' }).evaluate(() => window.__api.tx((o) => {
    const y = o.st.year, n = o.ACTS.length, lauf = (f) => { o.ACTS.length = n; f((t, d, x) => o.ACTS.push(Object.assign({ t, b: 'heap', d, y }, x))); o.runSim(); return o.SIM.heap; }, reif = (H) => H.mat[300], tage = (a, b, s, f) => { for (let d = a; d < b; d += s) f(d); }, out = {};
    out.ohne = reif(lauf(() => {})); out.um = reif(lauf((p) => tage(75, 300, 45, (d) => p('turn', d))));
    const gras = (p) => tage(100, 280, 14, (d) => p('grass', d, { l: 40 })); let H = lauf(gras); out.gras = [H.mat[300] / (H.mat[300] + H.raw[300]), o.heapStand(200)[0], (o.heapTask(200) || {}).act];
    H = lauf((p) => { gras(p); tage(100, 280, 14, (d) => p('braun', d)); tage(110, 290, 45, (d) => p('turn', d)); }); out.misch = [H.mat[300] / (H.mat[300] + H.raw[300]), o.heapStand(200)[0]];
    H = lauf(() => {}); const f0 = H.feucht[202]; H = lauf((p) => p('kwasser', 200)); out.nass = [f0, H.feucht[202]];
    o.st.heap0 = [y, 200, 50]; H = lauf(() => {}); out.alt = [H.raw[1], H.mat[1], Number.isFinite(H.mat[366])]; o.st.heap0 = null;
    out.arten = Object.keys(o.KPART).map((k) => { o.GARD.kompArt = k; return reif(lauf(() => {})); }); return out;
  }));
  expect(r.um).toBeGreaterThan(r.ohne * 1.05);
  expect(r.gras[1]).toBe('faul'); expect(r.gras[2]).toBe('braun'); expect(r.misch[1]).not.toBe('faul'); expect(r.misch[0]).toBeGreaterThan(r.gras[0]);
  expect(r.nass[1]).toBeGreaterThan(r.nass[0] + 0.05); expect(Math.round(r.alt[0] / 10)).toBe(20); expect(Math.round(r.alt[1] / 10)).toBe(5); expect(r.alt[2]).toBe(true);
  expect(new Set(r.arten.map((v) => Math.round(v))).size).toBeGreaterThan(3);
});

test('Unkraut meldet sich nur, solange es wächst: im Winter keine Aufgabe', async () => {
  const r = await rechner({ region: 'sued' }).evaluate(() => window.__api.tx((o) => { o.GARD.unkraut = { y: o.st.year, d: 80 }; o.st.day = 365; o.runSim(); const n = (d) => o.BEDS.filter((b) => o.ukTask(b, d)).length; return [n(230), n(345), o.ukBeet(o.BEDS[0], 345)]; }));
  expect(r[0]).toBeGreaterThan(0); expect(r[1]).toBe(0); expect(r[2]).toBeGreaterThan(0.35);
});

for (const region of REGIONEN) test('Rankhilfen ' + region + ': Klettersorten brauchen sie, sie schadet nie, zu spät aufgestellt hilft sie weniger', async () => {
  const r = await rechner({ region }).evaluate(() => window.__api.tx((o) => {
    const y = o.st ? o.st.year : 2026, G0 = JSON.stringify(o.GARD), sorte = { T: '', U: '', H: '', W: '', B: 'k', Y: 't' }, out = {};
    Object.keys(sorte).forEach((k) => {
      const lauf = (rank) => { const g = JSON.parse(G0), gross = 'WYT'.includes(k); g.beds = [{ id: 'I', name: 'x', x: 0, z: 0, type: 'hoch', h: 0.3, nx: 4, nz: 3, cells: Array.from({ length: 12 }, (_, i) => (i === 5 || !gross ? [k, 0, [sorte[k] ? [k, 150, null, sorte[k]] : [k, 150]]] : ['.', 0, []])) }]; if (rank) g.beds[0].rank = rank; o.gardSet(g); o.neuRechnen(); return o.cells.reduce((s, c) => s + (c.yf[0] || 0), 0); };
      const ohne = lauf(null); out[k] = Object.fromEntries(Object.keys(o.RANKART).map((a) => [a, [lauf({ k: a, y, d: 100 }) / ohne, lauf({ k: a, y, d: 190 }) / ohne]]));
    });
    o.gardSet(JSON.parse(G0)); return { out, wirk: o.RANKART }; }));
  Object.entries(r.out).forEach(([k, A]) => Object.entries(A).forEach(([a, [frueh, spaet]]) => { const w = r.wirk[a].wirk[k] || 0, wo = region + ' ' + k + ' ' + a + ' ' + frueh.toFixed(2) + ' ' + spaet.toFixed(2);
    expect(spaet, wo).toBeGreaterThan(0.99); expect(frueh, wo).toBeGreaterThanOrEqual(spaet - 0.001); if (w >= 0.7) expect(frueh, wo).toBeGreaterThan('BY'.includes(k) ? 1.25 : 1.05); if (!w) expect(frueh, wo).toBeCloseTo(1, 5); }));
});

test('Haltbar machen: Ligurien trocknet in der Sonne, Japan unter dem Vordach, Süddeutschland kocht ein und vergärt; Verbrauch, Regen, Jahreswechsel und Rezepte stimmen', async () => {
  const lauf = (region, id, k, d, regen) => rechner({ region }).evaluate(([id, k, d, regen]) => window.__api.tx((o) => {
    const st = window.__st, D = o.haltDef(id); if (!D) return null; for (let q = 1; q <= 366; q++) { o.WX.rain[q] = regen; o.WX.tmax[q] = D.kalt ? 8 : 28; }
    st.day = d; st.pick = [{ y: st.year, d: d - 1, b: 'I', k, kg: D.kg * 1.5 }]; const A = window.__api, eins = A.cmd('trocknen', id), zwei = A.cmd('trocknen', id); let n = 0;
    while (st.darre.length && n < 60) { n++; st.day++; if (st.day > 366) { st.year++; st.day = 1; } o.haltTick(); }
    return { eins, zwei, n, tage: D.tage, glas: st.glas[id] || 0, rcp: Object.keys(st.rcp) }; }), [id, k, d, regen]);
  const [sonne, nass, kaki, rettich, fremd, kraut, glas] = await Promise.all([lauf('lig', 'pomodori', 'T', 200, 0), lauf('lig', 'pomodori', 'T', 200, 6), lauf('jp', 'hoshigaki', 'Ka', 300, 0), lauf('jp', 'kiriboshi', 'd', 362, 6), lauf('sued', 'pomodori', 'T', 200, 0), lauf('sued', 'kohlrabikraut', 'K', 200, 6), lauf('sued', 'zwetschgenglas', 'Zw', 230, 6)]);
  expect(sonne).toMatchObject({ eins: true, zwei: false, glas: 1 }); expect(Math.abs(sonne.n - sonne.tage)).toBeLessThan(2); expect(sonne.rcp).toContain('pasta_secchi');
  expect(nass).toMatchObject({ glas: 0 }); expect(nass.n).toBeLessThan(6); // Dauerregen verdirbt die Ladung
  expect(kaki).toMatchObject({ glas: 1, n: 28 }); expect(rettich.glas).toBe(1); expect(rettich.n).toBeGreaterThan(rettich.tage); expect(fremd).toBeNull();
  expect(kraut).toMatchObject({ eins: true, zwei: false, glas: 1, n: 21 }); expect(glas).toMatchObject({ glas: 1, n: 1 }); expect(glas.rcp).toContain('griess'); // das Wetter spielt keine Rolle
});

test('Trocknen übersteht das Neuladen', async () => {
  const r = rechner({ region: 'jp' }); await r.evaluate(() => { const st = window.__st; st.day = 300; st.pick = [{ y: st.year, d: 299, b: 'I', k: 'Ka', kg: 3 }]; window.__api.cmd('trocknen', 'hoshigaki'); });
  expect(await r.neuLaden().evaluate(() => [window.__st.darre.map((e) => e.id), window.__st.verbr.k.Ka])).toEqual([['hoshigaki'], 1.5]);
});

test('Trockenrost: niemand läuft hindurch, der Platz vor der Hütte bleibt erreichbar', async () => {
  const r = await rechner({ region: 'lig' }).evaluate(() => window.__api.tx((o) => { const st = window.__st; st.darre = []; const n0 = o.blockers().length; st.darre = ['pomodori', 'origano'].map((id) => ({ id, p: 1, y: st.year, d: st.day, s: 1 })); const B = o.blockers(), v = o.shedVorn(); return { mehr: B.length - n0, frei: !B.some(([t, x, z, a, b]) => (t === 'r' ? Math.abs(v.x - x) < a && Math.abs(v.z - z) < b : Math.hypot(v.x - x, v.z - z) < a)) }; }));
  expect(r).toEqual({ mehr: 2, frei: true });
});

test('Frost: robuste Saat friert nicht, die Tüte sagt es vorher', async ({ page }) => {
  const errors = await startCozy(page, 'fresh');
  const to = await page.evaluate(() => window.__api.bedXY(0)); await page.mouse.click(to.x, to.y);
  await ruhe(page);
  await page.click('[data-act=czPick]:visible');
  // am 21. März ist Frost angesagt: die Tüten sagen, was ihn verträgt
  await expect(page.locator('.pk .pkG', { hasText: 'verträgt Frost' }).first()).toBeVisible();
  await page.click('.pk[data-ch=Z]');
  const k = await page.evaluate(() => window.__st.sel);
  expect(await page.evaluate((k) => window.__api.mood(k), k)).not.toBe('cold');
  expect(errors).toEqual([]);
});

test('Fruchtfolge: die Tüte schlägt ein Beet vor, in dem die Familie zuletzt nicht stand', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 140 });
  await page.evaluate(() => window.__api.newYear());
  await page.waitForSelector('#dlg[open]'); await page.click('#dlg [data-x=close]');
  // ein Feld, auf dem letztes Jahr Tomaten standen, frei machen
  const k = await page.evaluate(() => window.__api.tx((o) => o.cells.find((c) => window.__api.rot(c.k, 'T') && c.b.n === 0).k));
  await page.evaluate((k) => { window.__st.day = 135; window.__api.tx((o) => { o.cells[k].plan = []; }); window.__api.sim(); }, k);
  await page.evaluate((k) => window.__api.focus(0, k), k);
  await ruhe(page);
  await page.click('[data-act=czPick]:visible');
  await page.click('[data-act=czAll]').catch(() => {});
  const alt = page.locator('.czAlt');
  await expect(alt).toBeVisible();
  await expect(alt).toContainText('lieber in Beet');
  const b = await alt.getAttribute('data-b'), ak = await alt.getAttribute('data-k'), ch = await alt.getAttribute('data-ch');
  expect(await page.evaluate(([ak, ch]) => window.__api.rot(+ak, ch), [ak, ch])).toBe('');
  await alt.click();
  await ruhe(page);
  expect(await page.evaluate(() => [window.__st.bed, window.__st.sel])).toEqual([+b, +ak]);
  // die gewünschte Tüte steht jetzt vorn
  expect(await page.locator('.pk').first().getAttribute('data-ch')).toBe(ch);
  expect(errors).toEqual([]);
});

test('Winterfest: abgedeckte leere Beete halten Stickstoff fürs nächste Jahr; Liste und Ziel', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.day = 320; window.__api.uiMode('plan'); });
  await ruhe(page);
  await reiter(page, 'garten');
  await expect(page.locator('.winter')).toContainText('Winterfest');
  await reiter(page, 'heute');
  // eine Aufgabe für alle leeren Beete, sie steht auch bei voller Liste noch da
  const covers = page.locator('.tasks li', { hasText: 'für den Winter mit Laub oder Kompost abdecken' });
  await expect(covers).toHaveCount(1);
  const before = await page.evaluate(() => window.__api.carryOf());
  await covers.locator('.tick').click();
  await expect(covers).toHaveCount(0);
  expect(await page.evaluate(() => window.__api.covered())).toBeGreaterThan(0);
  await tick(page, 'Regentonne vor dem ersten starken Frost leeren');
  await page.evaluate(() => { window.__api.cmd('pile'); window.__api.cmd('feeder'); });
  expect(await page.evaluate(() => window.__api.winter())).toEqual([true, true, true, true]);
  await reiter(page, 'garten');
  await expect(page.locator('.winter')).toContainText('4 von 4');
  // das Ziel kommt mit dem nächsten Tag, wenn die Zeit läuft
  await page.evaluate(() => { window.__st.speed = 1; });
  await page.waitForFunction(() => !!window.__st.goals.winterfest, null, { timeout: 8000 });
  await page.evaluate(() => { window.__st.speed = 0; });
  // Jahreswechsel: die abgedeckten Felder sind vermerkt und liegen im Januar noch unter Laub
  await page.evaluate(() => { window.__api.newYear(true); window.__st.day = 20; });
  await ruhe(page);
  expect(await page.evaluate(() => window.__api.carryOf())).toBeGreaterThan(before);
  expect(await page.evaluate(() => window.__api.covered())).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('Ganze Reihe sät auch dort, wo nur etwas geplant war, und meldet, was passiert ist; dann alle freien Felder im Beet', async ({ page }) => {
  const errors = await startTake(page, { raffer: 4 });
  const f = await plannedFree(page);
  expect(f).toBeTruthy();
  await page.evaluate((f) => window.__api.focus(f.b, f.k), f);
  await ruhe(page);
  await page.click('[data-act=czPick]:visible');
  const ch = await page.locator('.pk[data-ch]').first().getAttribute('data-ch');
  const tuete = await page.locator('.pk[data-ch]').first().innerText();
  await page.locator('.pk[data-ch]').first().click();
  await expect(page.locator('#brushBar')).toBeVisible();
  const hand = (await page.locator('#brushT').innerText()).match(/^Samentüte (.+?):/);
  expect(hand).toBeTruthy(); expect(tuete).toContain(hand[1]); // die gewählte Tüte ist in der Hand
  await page.click('#brushRow');
  const row = await page.evaluate((ch) => window.__api.tx((o) => { const d = Math.floor(window.__st.day), c0 = o.cells[window.__st.sel], b = c0.b, long = b.nx >= b.nz; return b.cells.filter((c) => (long ? c.j === c0.j : c.i === c0.i)).map((c) => { const p = o.phaseOf(c, d); return p ? p.k : '-'; }); }), ch);
  expect(row.includes('-')).toBe(false);
  // alle Felder der Reihe, die frei aussahen, tragen jetzt die gewählte Kultur
  expect(row.filter((k) => k === ch).length).toBeGreaterThan(2);
  await expect(page.locator('#toast')).toContainText('in der Reihe');
  await expect(page.locator('#toast')).toContainText('Rückgängig');
  expect(await page.evaluate(() => window.__st.goals.pinsel != null)).toBe(true);
  await rueckgaengig(page);
  await ruhe(page);
  // alle freien Felder im Beet auf einmal
  await page.click('#brushAll');
  const free = await page.evaluate((b) => window.__api.tx((o) => { const d = Math.floor(window.__st.day); return o.BEDS[b].cells.filter((c) => !o.phaseOf(c, d)).length; }), f.b);
  expect(free).toBe(0);
  await expect(page.locator('#toast')).toContainText('im Beet');
  // noch einmal: nichts mehr frei, nichts ändert sich, und das wird gesagt
  const vorher = await page.evaluate(() => window.__api.modelData());
  await page.click('#brushRow');
  expect(await page.evaluate(() => window.__api.modelData())).toBe(vorher);
  await expect(page.locator('#toast')).toContainText('kein Feld mehr frei', { timeout: 12000 }); // wartet, bis „Rückgängig“ (6 s) ausgeblendet ist
  await page.click('#brushOff');
  await expect(page.locator('#brushBar')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Samentüten unten im Garten, Pflanzarten in der Leiste, deutlicher Weg zurück', async ({ page }) => {
  const errors = await startTake(page);
  const f = await plannedFree(page);
  await page.evaluate((f) => window.__api.focus(f.b, f.k), f);
  await ruhe(page);
  await expect(page.locator('#backG')).toBeVisible();
  await page.click('[data-act=czPick]:visible');
  // die Tüten liegen in der Leiste über dem Garten, nicht im Panel
  await expect(page.locator('#seedSheet')).toBeVisible();
  expect(await page.locator('#seedSheet .pk').count()).toBeGreaterThan(2);
  expect(await page.locator('#secPlant .pk').count()).toBe(0);
  const sb = await page.locator('#seedSheet').boundingBox(), vp = page.viewportSize();
  expect(sb.y + sb.height).toBeLessThanOrEqual(vp.height);
  // Esc klappt die Tüten zu
  await page.keyboard.press('Escape');
  await expect(page.locator('#seedSheet')).toBeHidden();
  await page.click('[data-act=czPick]:visible');
  await page.locator('#seedSheet .pk').first().click();
  await expect(page.locator('#seedSheet')).toBeHidden();
  for (const s of ['#brushRow', '#brushAll', '#brushOff']) await expect(page.locator(s)).toBeVisible();
  // Esc legt die Samentüte weg, noch einmal Esc führt zurück zum Garten
  await page.keyboard.press('Escape');
  await expect(page.locator('#brushBar')).toBeHidden();
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => window.__st.lvl)).toBe('garden');
  await expect(page.locator('#backG')).toBeHidden();
  // der Knopf im Bild führt ebenso zurück
  await page.evaluate((f) => window.__api.focus(f.b, f.k), f);
  await ruhe(page);
  await page.click('#backG');
  expect(await page.evaluate(() => window.__st.lvl)).toBe('garden');
  expect(errors).toEqual([]);
});

test('Vlies, Baumscheibe und Gürtel sind im Bild; die Baumscheibe hilft jungen Bäumen bei Trockenheit', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => { const A = window.__api; return A.tx((o) => { const t = o.GARD.trees[0], bl = o.TSIM[t.id].bloom; window.__st.day = bl - 2; return { id: t.id, bl }; }); });
  await ruhe(page);
  await page.evaluate((r) => { const A = window.__api; A.cmd('tact', 'fleeceT', r.id, {}); A.cmd('tact', 'mulchT', r.id, {}); A.cmd('task', 'v|I', 'Vlies', 'I', 'fleece'); }, r);
  await ruhe(page);
  const ud = await page.evaluate(() => window.__api.states());
  expect(ud.some((u) => u.fleeceT)).toBe(true);
  expect(ud.some((u) => u.fleece === 'I')).toBe(true);
  expect(ud.some((u) => u.disc && /mulchT/.test(u.disc))).toBe(true);
  // nach fünf Tagen ist das Vlies wieder ab
  await page.evaluate(() => { window.__st.day += 6; });
  await ruhe(page);
  const ud2 = await page.evaluate(() => window.__api.states());
  expect(ud2.some((u) => u.fleeceT || u.fleece)).toBe(false);
  // Wirkung im Modell: ein junger Baum mit Mulch hat im Sommer mehr Wasser im Wurzelraum
  const ws = await page.evaluate(() => { const A = window.__api; return A.tx((o) => {
    const id = A.cmd('plantTree', 'apfel', 'topaz', 'm9', 2.6, -2.4); const t = o.GARD.trees.find((x) => x.id === id); const yr = window.__st.year;
    const run = (ev) => { const r = o.treeYear(t, { y: yr, wx: o.WX, wxp: o.wxYear(yr - 1, o.GARD.loc), ev, donors: [] }); let s = 0; for (let d = 150; d < 240; d++) s += r.ws[d]; return s / 90; };
    return [run([]), run([{ t: 'mulchT', tr: id, d: 100, y: yr }])];
  }); });
  expect(ws[1]).toBeGreaterThan(ws[0]);
  expect(errors).toEqual([]);
});

test('Neue Kulturen: Gurke, Zucchini, Radieschen, Spinat, Petersilie und Dill wachsen, blühen und bringen Ernte', async ({ page }) => {
  const errors = await startTake(page);
  const NEW = ['U', 'Y', 'D', 'N', 'J', 'X'];
  const r = await page.evaluate((NEW) => window.__api.tx((o) => {
    const b = o.BEDS[0], out = {};
    // jede Kultur bekommt eine Spalte im Beet, gesät bzw. gepflanzt zum Beginn ihres Fensters
    b.cells.forEach((c) => { const k = NEW[c.i % NEW.length]; c.plan = [o.mkPhase(k, o.WIN[k][0])]; c.ch = k; c.mulch = false; });
    o.resim();
    const hk = o.harvestByK(b.cells, 1, 366);
    NEW.forEach((k) => { const c = b.cells.find((x) => x.plan[0].k === k); if (!c) return; const p = c.plan[0];
      // Bild über die Saison: jede Stufe hat eine Textur
      const keys = new Set(); for (let d = p.a; d < p.e; d += 7) { const lk = o.lookOf(c, d); if (lk) keys.add(lk.key); }
      out[k] = { kg: hk[k] || 0, keys: [...keys], m: p.m, e: p.e, a: p.a }; });
    return out;
  }), NEW);
  // das erste Beet hat vier Spalten: Gurke, Zucchini, Radieschen, Spinat
  for (const k of ['U', 'Y', 'D', 'N']) {
    expect(r[k], k).toBeTruthy();
    expect(r[k].kg, k + ' trägt').toBeGreaterThan(0.05);
    expect(r[k].m).toBeGreaterThan(r[k].a);
  }
  // Gurke und Zucchini blühen und setzen Früchte an (eigene Bilder)
  expect(r.U.keys.some((k) => /f/.test(k))).toBe(true); expect(r.U.keys.some((k) => /1$/.test(k))).toBe(true);
  expect(r.Y.keys.some((k) => /1$/.test(k))).toBe(true);
  // in der Saatliste und im Sammelalbum
  const c = await page.evaluate((NEW) => window.__api.tx((o) => NEW.map((k) => !!o.CROP[k] && !!o.WIN[k])), NEW);
  expect(c.every(Boolean)).toBe(true);
  // Petersilie und Dill in einem zweiten Beet
  const r2 = await page.evaluate(() => window.__api.tx((o) => { const b = o.BEDS[1]; b.cells.forEach((c) => { const k = c.i % 2 ? 'J' : 'X'; c.plan = [o.mkPhase(k, 110)]; c.ch = k; c.mulch = false; }); o.resim(); const hk = o.harvestByK(b.cells, 1, 366); const dill = b.cells.find((c) => c.plan[0].k === 'X'); return { J: hk.J || 0, X: hk.X || 0, bloom: [...new Set(Array.from({ length: 30 }, (_, i) => o.lookOf(dill, 180 + i * 2)).filter(Boolean).map((l) => l.key))] }; }));
  expect(r2.J).toBeGreaterThan(0.05); expect(r2.X).toBeGreaterThan(0.02);
  expect(r2.bloom.some((k) => /f/.test(k))).toBe(true);
  // die Samentüten im Garten zeigen die neuen Kulturen an (Frühsommer: Gurke und Zucchini passen noch)
  const f = await page.evaluate(() => window.__api.tx((o) => { const c = o.BEDS[2].cells[0]; c.plan = []; c.ch = '.'; o.resim(); return { b: 2, k: c.k }; }));
  await page.evaluate((f) => window.__api.focus(f.b, f.k), f);
  await ruhe(page);
  await page.click('[data-act=czPick]:visible');
  await page.click('#seedSheet [data-act=czAll]');
  await expect(page.locator('#seedSheet .pk[data-ch=U]')).toBeVisible();
  await expect(page.locator('#seedSheet .pk[data-ch=D]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Neue Kulturen: wachsen, blühen, tragen; Minze wuchert, Erbse bringt Stickstoff', async () => {
  const page = rechner();
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const b0 = o.BEDS[0], b1 = o.BEDS[1], A = ['A', 'H', 'V', 'I'], B = ['c', 't', 's', 'm'];
    b0.cells.forEach((c, i) => { const k = A[i % 4]; c.plan = [o.mkPhase(k, o.WIN[k][0] + 5)]; c.mulch = false; });
    b1.cells.forEach((c, i) => { const k = B[i % 4]; c.plan = [o.mkPhase(k, o.WIN[k][0] + 5)]; c.mulch = false; });
    o.resim();
    const kg = o.harvestByK(b0.cells.concat(b1.cells), 1, 366), keys = {};
    [b0, b1].forEach((b) => b.cells.forEach((c) => { const p = c.plan[0], k = p.k; for (let d = 100; d <= 300; d += 5) { const lk = o.lookOf(c, d); if (lk) (keys[k] = keys[k] || new Set()).add(lk.key.replace(/[nwhu]$/, '')); } }));
    const ks = {}; Object.keys(keys).forEach((k) => { ks[k] = [...keys[k]].join(' '); });
    return { kg, ks, legum: !!o.LEGUM.H, peren: ['c', 't', 's', 'm'].every((k) => o.PEREN[k]) };
  }));
  ['A', 'H', 'V', 'I', 'c', 't', 's', 'm'].forEach((k) => expect(r.kg[k], k).toBeGreaterThan(0.02));
  expect(r.ks.H).toMatch(/Hf/); expect(r.ks.H).toMatch(/Hf?p/); // Erbse blüht, dann Hülsen
  expect(r.ks.I).toMatch(/Ir/); // Paprika wird rot
  ['c', 't', 's', 'm'].forEach((k) => expect(r.ks[k], k).toMatch(new RegExp(k + 'f'))); // Kräuter blühen
  expect(r.legum && r.peren).toBe(true);
  // Minze erobert im neuen Jahr ein freies Nachbarfeld im selben Beet
  const sp = await page.evaluate(() => window.__api.tx((o) => {
    const b = o.BEDS[2]; b.cells.forEach((c) => { c.plan = []; }); const c0 = b.cells[0]; c0.plan = [o.mkPhase('m', 1)]; o.resim();
    const n0 = b.cells.filter((c) => c.plan.some((p) => p.k === 'm')).length; o.mintSpread(o.st.year);
    return [n0, b.cells.filter((c) => c.plan.some((p) => p.k === 'm')).length, o.JOUR.some((j) => /Minze/.test(j.txt || ''))];
  }));
  expect(sp[1]).toBe(sp[0] + 1); expect(sp[2]).toBe(true);
  // Panel und Erklärung kennen die neuen Kulturen
  expect(await page.evaluate(() => window.__api.tx((o) => o.CROP.H.n + '|' + o.CROP.c.n))).toMatch(/Erbse.*\|Schnittlauch/);
});

// ---- Weniger Mühe im Beet (Spieletest 7, Punkte 96, 99, 101, 122) ----
const LEER = 'packGarden(); GARD.beds.forEach((b) => { b.cells = b.cells.map(() => []); }); applyGarden(false); st.day = 125;';
test('Alle freien Felder mit Kürbis: steht im richtigen Abstand; zu dichte Beete lassen sich ausdünnen, ein Schritt nimmt alles zurück', () => {
  const r = rechner({ region: 'sued' }).jetzt((s) => window.__E(s), `(() => { ${LEER} st.day = 145; const b = BEDS.slice().sort((x, y) => y.cells.length - x.cells.length)[0], n = () => b.cells.filter((c) => phaseOf(c, st.day)).length, o = {};
    window.__api.uiMode('cozy'); st.sel = b.cells[0].k; st.bed = b.n; st.brush = 'Q'; czBedAll(); o.passt = [n(), duennPlan(BEDS[b.n], st.day).weg.length]; o.mehr = czBedAll();
    const B = BEDS[b.n]; pushUndo(); B.cells.forEach((c) => { c.plan = [mkPhase('Q', st.day - 20)]; }); afterPlan(); const P = duennPlan(B, st.day); o.dicht = [B.cells.length, P.weg.length + P.bleibt.length]; CMD.raeumen(P.weg.map((c) => c.k)); o.danach = [BEDS[b.n].cells.filter((c) => phaseOf(c, st.day)).length === P.bleibt.length, duennPlan(BEDS[b.n], st.day).weg.length];
    undo(); o.zurueck = BEDS[b.n].cells.filter((c) => phaseOf(c, st.day)).length; return o; })()`);
  expect(r.passt[0]).toBeGreaterThan(0); expect(r.passt[0]).toBeLessThan(r.dicht[0] / 3); expect(r.passt[1]).toBe(0); expect(r.mehr).toBe(0);
  expect(r.dicht[1]).toBe(r.dicht[0]); expect(r.danach).toEqual([true, 0]); expect(r.zurueck).toBe(r.dicht[0]);
});

test('Abräumen: Feld, Reihe, Art oder ganzes Beet; Mehrjähriges bleibt stehen', () => {
  const r = rechner({ region: 'sued' }).jetzt((s) => window.__E(s), `(() => { ${LEER} const b = BEDS[0], per = CANDS.find((k) => k !== '.' && isPerennial(k)); b.cells.forEach((c, i) => { c.plan = [mkPhase(i === 0 ? per : i < b.nx ? 'S' : 'C', 100)]; }); afterPlan();
    const O = raeumWahl(b.cells[1], st.day), g = O[O.length - 1]; CMD.raeumen(g[1].map((c) => c.k)); return [O.map((o) => o[0].split(':')[0]), BEDS[0].cells.filter((c) => phaseOf(c, st.day)).map((c) => phaseOf(c, st.day).k === per), raeumWahl(BEDS[0].cells[0], st.day).length]; })()`);
  expect(r[0]).toContain('Ganzes Beet'); expect(r[0][0]).toBe('Dieses Feld'); expect(r[1]).toEqual([true]); expect(r[2]).toBe(1);
});

test('Empfehlung pflanzen: in jedem Garten übers Jahr passende Mischungen, ohne schlechte Nachbarn und nicht zu eng', () => {
  for (const region of REGIONEN) {
    const r = rechner({ region }).jetzt((s) => window.__E(s), `(() => { const F = []; let da = 0; for (const d of [125, 210]) { ${LEER} st.day = d; const b = BEDS[0], M = mischung(b, d, 0); if (!M) continue; da++;
      M.ks.forEach((x, i) => { if (winIn(x, b)[1] < d) F.push(d + ' ' + x + ' zu spät'); M.ks.slice(i + 1).forEach((y) => { const q = compat(x, y); if (q && q[0] < 0) F.push(d + ' ' + x + y + ' mögen sich nicht'); }); });
      CMD.mische(M); if (duennPlan(BEDS[0], d).weg.length) F.push(d + ' zu eng'); if (!Object.keys(harvestByK(BEDS[0].cells, d, 366)).length) F.push(d + ' keine Ernte'); }
      st.empf = true; ${LEER} const t = empfTasks(st.day).length; st.empf = false; return [da, F, t, empfTasks(st.day).length]; })()`);
    expect(r[0], region).toBeGreaterThan(0); expect(r[1], region).toEqual([]); expect(r[2], region).toBeGreaterThan(0); expect(r[3]).toBe(0);
  }
});

test('Beet: Pflege steht in drei Stufen mit Grund, Übriges hinter „Mehr“', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  await page.evaluate(() => window.__api.tx((o) => { o.st.day = 150; o.runSim(); window.__api.focusBed(0); })); if (await page.locator('[data-act=kurzAuf]:visible').count()) await page.locator('[data-act=kurzAuf]:visible').first().click();
  const feld = page.locator('#secPlant'), mehr = feld.locator('.czMehr'); await expect(mehr).toBeVisible(); const vor = await feld.locator('.czAct').count();
  await mehr.click(); expect(await feld.locator('.czAct').count()).toBeGreaterThan(vor); await expect(feld.locator('.czGut, .czActs.noetig').first()).toBeVisible();
  expect(errors).toEqual([]);
});

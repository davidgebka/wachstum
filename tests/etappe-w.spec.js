// Etappe W (docs/11-roadmap.md): Frühbeet, Folientunnel, Gewächshaus; Dauerkulturen und Beerensträucher
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
const { rechner } = require('./rechnen');

test('I9 Unter Glas: früher pflanzen, trockene Blätter, mehr Ernte; wer nicht lüftet, verliert, der Öffner und eine Pause schaden nicht', async () => {
  const r = await rechner({}).evaluate(() => window.__api.tx((o) => {
    const st = window.__st, b = o.BEDS[0], c = b.cells[0], y = st.year - 1; b.cells.forEach((q) => { q.plan = []; }); st.day = 225;
    const miss = (h) => { b.huelle = b.spec.huelle = h; const p = o.unpackPlan([['T', 130]])[0]; c.plan = [p]; o.neuRechnen(); return { yf: c.yf[0], h: c.ys[0].h, s: c.ys[0].s }; }, w = (h) => { b.huelle = h; return o.winIn('T', b)[0]; };
    const H = (z) => Object.assign({ k: 'haus', y, d: 1, s: 0 }, z), out = { win: [w(null), ...['kasten', 'tunnel', 'haus'].map((k) => w({ k, y, d: 1, s: 0 }))] };
    out.ohne = miss(null); out.auto = miss(H({ auto: 1 })); o.ACTS.push({ t: 'hzu', b: b.id, d: 100, y: st.year }); out.zu = miss(H()); out.warm = Math.max(...o.hKlima(b).tx);
    o.hFuell(100, 225); out.pause = miss(H()); return out; }));
  expect(r.win.slice(1).every((d) => d <= r.win[0] - 14)).toBe(true); expect(r.auto.h).toBeGreaterThan(r.ohne.h); expect(r.auto.yf).toBeGreaterThan(r.ohne.yf);
  expect(r.warm).toBeGreaterThan(38); expect(r.zu.s).toBeLessThan(r.auto.s * 0.7); expect(r.pause.s).toBeGreaterThan(r.auto.s * 0.95);
});

test('I9 Bauen: das Beet rückt bei Platzmangel, nach den Bautagen steht das Haus, bleibt nach dem Laden, und Abbauen räumt alles weg', async () => {
  const s = rechner({}), r = await s.evaluate(() => window.__api.tx((o) => {
    const C = (...a) => window.__api.cmd(...a), n = 0, vor = [o.BEDS[n].x, o.BEDS[n].z], p = o.hPasst(o.BEDS[n], 'haus'), an = C('huelleBau', n, 'haus'), nach = [o.BEDS[n].x, o.BEDS[n].z];
    o.buildFinish(); const b = o.BEDS[n]; window.__api.save(); return { vor, nach, weg: p.weg || 0, an, k: b.huelle && b.huelle.k, auto: !!b.huelle.auto, zweimal: C('huelleBau', n, 'tunnel'), frei: !!o.GARD.build }; }));
  expect(r.an).toBe(true); expect(Math.hypot(r.nach[0] - r.vor[0], r.nach[1] - r.vor[1])).toBeCloseTo(r.weg, 1); expect(r.k).toBe('haus'); expect(r.auto).toBe(false); expect(r.zweimal).toBe(false); expect(r.frei).toBe(false);
  const l = await s.neuLaden().evaluate(() => window.__api.tx((o) => { const k = o.BEDS[0].huelle.k; window.__api.cmd('huelle', 0, null); return [k, o.BEDS[0].huelle, o.BEDS[0].spec.huelle === undefined]; }));
  expect(l).toEqual(['haus', null, true]);
});

test('I9 Im Bild: Beet antippen, bauen; das Fenster zum Haus lüftet, der Knopf im Beet auch', async ({ page }) => {
  await open(page); await page.evaluate(() => window.__api.tx((o) => o.hPlaceStart('tunnel'))); await expect(page.locator('#placeGo')).toBeVisible(); await page.locator('#placeGo').click();
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.build && [o.GARD.build.k, o.GARD.build.art]))).toEqual(['huelle', 'tunnel']);
  await page.evaluate(() => window.__api.tx((o) => { o.buildFinish(); o.hInfo(o.BEDS.find((q) => q.huelle)); }));
  const regel = () => page.evaluate(() => window.__api.tx((o) => { const b = o.BEDS.find((q) => q.huelle); return b && o.hRegel(b, Math.floor(window.__st.day)); })), vor = await regel();
  await page.locator('[data-hx="luft"]').click(); expect(await regel()).not.toBe(vor);
});

test('I10 Dauerkulturen: neu gepflanzt trägt erst in den Folgejahren, der Schnitt zählt, Himbeere und Topinambur wandern, der Stand übersteht das Laden', async () => {
  const s = rechner({}), r = await s.evaluate(() => window.__api.tx((o) => {
    const st = window.__st, b = o.BEDS[0], m = (b.nx >> 1), c = b.cells[b.nx + m], out = { kg: {}, f: [] };
    const jahre = (k, schnitt) => { b.cells.forEach((q) => { q.plan = []; }); c.plan = o.unpackPlan([[k, 100]]); const kg = []; for (let i = 0; i < 5; i++) { o.neuRechnen(); kg.push(c.plan[0].hw[0] > 366 ? 0 : +c.yf[0].toFixed(3)); if (i && schnitt) o.ACTS.push({ t: 'rute', b: b.id, d: 230, y: st.year }); st.day = 366; o.neuesJahr(); } return kg; };
    out.h = jahre('h'); out.j = jahre('j', true); { let p = c.plan[0]; out.jo = [0, 1, 2].map((i) => { Object.assign(p, o.dauerNeu(p, b, st.year + i, false)); return o.dauerF(p); }); } jahre('q', true); out.q = b.cells.filter((q) => q.plan.some((p) => p.k === 'q')).length; jahre('u'); out.u = b.cells.filter((q) => q.plan.some((p) => p.k === 'u')).length;
    b.cells.forEach((q) => { q.plan = []; }); c.plan = o.unpackPlan([['j', 1, null, null, null, st.year - 1, 1]]); out.auf = [o.ruteTask(b, 150), !!o.ruteTask(b, 230)]; out.dauer = o.dauerF(c.plan[0]); b.cells[0].plan = o.unpackPlan([['C', 100, null, null, 'eng']]); window.__api.save(); return out; }));
  expect(r.h[0]).toBe(0); expect(r.h[1]).toBeGreaterThan(0); expect(r.h[2]).toBeGreaterThan(r.h[1] * 1.3); expect(r.h[3]).toBeGreaterThan(r.h[2]);
  expect(r.j[4]).toBeGreaterThan(r.j[1]); expect(r.jo).toEqual([0.8, 0.6, 0.6]); expect(r.q).toBeGreaterThan(1); expect(r.u).toBeGreaterThan(1); expect(r.auf).toEqual([null, true]);
  expect(await s.neuLaden().evaluate(() => window.__api.tx((o) => { const b = o.BEDS[0], p = b.cells[b.nx + (b.nx >> 1)].plan[0]; return [p.k, p.ug, o.dauerF(p), b.cells[0].plan[0].ab]; }))).toEqual(['j', 1, r.dauer, 'eng']);
});

test('I11 Bäume ohne Obst: wachsen über Jahre, werfen Schatten, trinken mit; Walnuss hemmt Tomaten, Linde blüht für Bienen, der Stand übersteht das Laden', async () => {
  const s = rechner({}), r = await s.evaluate(() => window.__api.tx((o) => {
    const st = window.__st, y = st.year, b = o.BEDS[0], c = b.cells[0], out = {}, C = (...a) => window.__api.cmd(...a); b.cells.forEach((q) => { q.plan = []; }); c.plan = o.unpackPlan([['T', 140]]);
    const messe = (k, alt, dx, dz) => { o.GARD.wald = k ? [{ id: 'W1', k, x: b.x + dx, z: b.z + dz, y: y - alt, d: 100 }] : []; o.neuRechnen(); return { l: b.cells.reduce((s, q) => s + q.rl[190], 0) / b.cells.length, w: c.ys[0].w, wa: c.ys[0].wa, yf: c.yf[0] }; };
    out.ohne = messe(null); out.jung = messe('linde', 0, 0, 1.6); out.alt = messe('linde', 20, 0, 1.6); out.nuss = messe('walnuss', 20, 0, -2.2); out.eiche = messe('eiche', 20, 0, -2.2);
    o.GARD.wald = [{ id: 'W1', k: 'linde', x: 0, z: 0, y: y - 20, d: 100 }]; out.bl = [o.waldBluete(178), o.waldBluete(120)]; const li = o.waldStreu(285); o.GARD.wald[0].k = 'eiche'; out.streu = [li[0] > 0, li[1], o.waldStreu(300)[1] > 0, o.waldVogel('haeher', 280)];
    out.wz = [0, 20].map((alt) => o.waldWurzel({ k: 'linde', x: 0, z: 0, y: y - alt, d: 100 }, { x: 1.8, z: 0 }));
    out.h = ['birke', 'eiche'].map((k) => [0, 5, 10, 60].map((a) => +o.waldH(k, a).toFixed(1))); o.GARD.wald = [];
    let p = null; for (let x = -9; x < 9 && !p; x += 0.4) for (let z = -7; z < 7 && !p; z += 0.4) p = o.waldPlatz(x, z, 'linde'); const id = C('waldPflanz', 'linde', p.x, p.z); out.id = id; out.belegt = o.waldPlatz(p.x + 0.3, p.z, 'birke'); window.__api.save(); return out; }));
  expect(r.jung.l).toBeGreaterThan(r.alt.l); expect(r.alt.l).toBeLessThan(r.ohne.l - 0.02); expect(r.wz[1]).toBeGreaterThan(r.wz[0]); expect(r.wz[0]).toBe(0); expect(r.ohne.wa).toBe(1); expect(r.nuss.wa).toBeLessThan(0.95); expect(r.eiche.wa).toBe(1);
  expect(r.bl[0]).toBeGreaterThan(2); expect(r.bl[1]).toBe(0); expect(r.streu).toEqual([true, 0, true, 2]); expect(r.h[0][2]).toBeGreaterThan(r.h[1][2]); expect(r.h[1]).toEqual([2.2, 3.7, 5.5, 10]); expect(r.id).toBe('W1'); expect(r.belegt).toBeNull();
  expect(await s.neuLaden().evaluate(() => window.__api.tx((o) => o.waldListe().map((t) => [t.id, t.k])))).toEqual([['W1', 'linde']]);
});

test('I11 Im Bild: Baum aussuchen, Platz bestätigen, antippen, wieder ausgraben', async ({ page }) => {
  await open(page); await page.evaluate(() => window.__api.tx((o) => o.waldDialog())); await page.locator('[data-wa="birke"]').click();
  await page.locator('#placeGo').click(); await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.waldListe().length))).toBe(1);
  await page.evaluate(() => window.__api.tx((o) => o.waldInfo(o.waldListe()[0]))); await expect(page.locator('[data-wx="um"]')).toBeVisible(); await page.locator('[data-wx="weg"]').click();
  expect(await page.evaluate(() => window.__api.tx((o) => o.waldListe().length))).toBe(0);
});

test('I12 Beetformen: der Hügel düngt und wärmt anfangs, sackt zusammen und wird ein normales Beet; Spirale oben trocken; Korb und Stand überstehen das Laden', async () => {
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

test('I12 Drei Schwestern, Mais, Jauche und Totholz: die Bohne klettert am Mais, einzelner Mais bleibt lückig, Jauche gärt zwei Wochen, die Hecke sackt', async () => {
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

test('I12 Im Bild: Spirale aussuchen, Platz bestätigen, fertig bauen, wieder abbauen; Zonen öffnen', async ({ page }) => {
  await open(page); await page.evaluate(() => window.__api.tx((o) => o.formDialog())); await page.locator('[data-fo="spirale"]').click(); await page.locator('#placeGo').click();
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.build && o.GARD.build.k))).toBe('form');
  await page.evaluate(() => window.__api.tx((o) => { o.buildFinish(); o.formInfo(o.BEDS.find((b) => b.form)); })); await page.locator('[data-fx="weg"]').click();
  expect(await page.evaluate(() => window.__api.tx((o) => o.BEDS.some((b) => b.form)))).toBe(false);
  await page.evaluate(() => window.__api.tx((o) => o.zonenDialog())); await expect(page.locator('.zonPlan')).toBeVisible();
});

test('I13 Herkunft: Samen brauchen Zeit auf der Fensterbank, gekauft geht sofort, veredelt trägt mehr und braucht mehr; der Stand übersteht das Laden', async () => {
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

test('I13 Im Bild: Tomate pflanzen, im Beet auf veredelt stellen, Vergleich öffnen', async ({ page }) => {
  await open(page); await page.evaluate(() => { window.__st.day = 140; window.__api.focusBed(0); window.__api.tx((o) => { const c = o.BEDS[0].cells[0]; c.plan = []; window.__st.sel = c.k; window.__api.cmd('plant', c.k, 'T', 'now'); }); });
  await page.locator('[data-act="herk"][data-h="v"]').click(); await expect(page.locator('[data-act="herk"][data-h="v"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-act="herkInfo"]').click(); await expect(page.locator('.hkT')).toBeVisible();
});

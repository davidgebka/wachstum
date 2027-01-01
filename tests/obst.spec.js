// Obstbäume: Ertrag, Blüte, Bestäubung, Alternanz, Schnitt, Schorf, Veredeln, Bedienung in beiden Modi
const { test, expect } = require('@playwright/test');
const { open, gaertnern, cozy, ruhe, startTake, bauen, panelText, reiter } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

// Modell im Browser rechnen: tx gibt Zugriff auf Baummodell und Befehle (ohne Modusschalter)
const tx = (page, fn, arg) => page.evaluate(([src, a]) => window.__api.tx((o) => (0, eval)('(' + src + ')')(o, a)), [fn.toString(), arg]);

test('Apfelbaum im Beispielgarten: Ertrag plausibel, Blüte im Südwesten früher', async () => {
  const page = rechner();
  const r = await tx(page, (o) => {
    const t = o.GARD.trees[0], out = {};
    ['ulm', 'hamburg', 'freiburg', 'berlin'].forEach((loc) => {
      const kg = [], bl = [];
      for (let y = 2018; y <= 2025; y++) { const q = o.treeYear(t, { y, wx: o.wxYear(y, loc), wxp: o.wxYear(y - 1, loc), ev: [], donors: [] }); kg.push(q.kg); bl.push(q.bloom); }
      kg.sort((a, b) => a - b);
      out[loc] = { med: kg[4], bloom: bl.reduce((a, v) => a + v, 0) / bl.length };
    });
    return out;
  });
  // 12-jähriger Boskoop auf MM106, ohne Pollenspender im Garten: 4–14 kg im mittleren Jahr
  for (const loc of Object.keys(r)) { expect(r[loc].med, loc).toBeGreaterThan(4); expect(r[loc].med, loc).toBeLessThan(14); }
  expect(r.freiburg.bloom).toBeLessThan(r.hamburg.bloom - 5);
});

test('Pollenspender, Ausdünnen und Alternanz', async () => {
  const page = rechner();
  const r = await tx(page, (o) => {
    const A = window.__api, kg0 = o.TSIM.O1.kg;
    // zwei diploide Sorten in der Nähe: der triploide Boskoop setzt besser an
    ['topaz', 'rewena'].forEach((v, i) => { const id = A.cmd('plantTree', 'apfel', v, 'mm106', 2.8, i ? 1.5 : -2.4); const t = o.GARD.trees.find((x) => x.id === id); t.s = JSON.parse(JSON.stringify(o.GARD.trees[0].s)); t.s.G.forEach((g) => { g.v = v; }); });
    o.treesRun(true);
    const r = o.TSIM.O1, t = o.GARD.trees[0], p = o.treePreview(t, { t: 'thin', d: r.bloom + 45 });
    const tasks = o.treeTasks(r.bloom + 45).filter((x) => x.tr === 'O1').map((x) => x.act);
    return { kg0, kg1: r.kg, donors: r.donor[1], thinKg: p.kg, bud: p.bud, mf: p.mf, tasks };
  });
  expect(r.kg1).toBeGreaterThan(r.kg0 * 1.3);
  expect(r.donors).toContain('topaz');
  // Ausdünnen: weniger, aber größere Früchte, und im nächsten Jahr wieder Blütenknospen
  expect(r.tasks).toContain('T:thin');
  expect(r.thinKg[1]).toBeLessThan(r.thinKg[0]);
  expect(r.mf[1]).toBeGreaterThan(r.mf[0]);
  expect(r.bud[1]).toBeGreaterThan(r.bud[0] * 1.5);
});

test('Schnitt: Winter treibt, Sommer beruhigt, Konkurrenztrieb raus bringt Licht', async () => {
  const page = rechner();
  const r = await tx(page, (o) => {
    const t = o.GARD.trees[0], P = (e) => o.treePreview(t, e);
    return { comp: P({ t: 'cut', k: 'comp', g: 4, d: 50 }).li, wsW: P({ t: 'cut', k: 'ws', g: -1, d: 50 }).ws, wsS: P({ t: 'cut', k: 'ws', g: -1, d: 185 }).ws, kopf: P({ t: 'cut', k: 'kopf', g: 1, d: 50 }).ws,
      summerComp: o.treeCan('cut', 'O1', { k: 'comp', g: 4 }, 180), winterComp: o.treeCan('cut', 'O1', { k: 'comp', g: 4 }, 50), sugg: o.pruneSuggest(t, 50).map((x) => x[0]) };
  });
  expect(r.comp[1]).toBeGreaterThan(r.comp[0] + 0.05);
  expect(r.wsS[1]).toBeLessThan(r.wsW[1]); // im Sommer gerissen treiben sie kaum nach
  expect(r.kopf[1]).toBeGreaterThan(r.kopf[0] + 2); // stark einkürzen: viele neue Wasserschosse
  expect(r.summerComp).not.toBe(''); expect(r.winterComp).toBe('');
  expect(r.sugg).toContain('comp'); expect(r.sugg).toContain('ws');
});

test('Schorf: resistente Sorte und Laubrechen helfen', async () => {
  const page = rechner();
  const r = await tx(page, (o) => {
    const t0 = o.GARD.trees[0], run = (v) => { const t = JSON.parse(JSON.stringify(t0)); t.v = v; t.s.G.forEach((g) => { g.v = v; }); let s = 0; for (let y = 2018; y <= 2025; y++) s += o.treeYear(t, { y, wx: o.wxYear(y, 'freiburg'), wxp: o.wxYear(y - 1, 'freiburg'), ev: [], donors: [] }).Sleaf; return s / 8; };
    const rk = o.treePreview(t0, { t: 'rake', d: 310 });
    return { bos: run('boskoop'), top: run('topaz'), els: run('elstar'), inoc: [o.TSIM.O1.end.inoc, rk.r.end.inoc] };
  });
  expect(r.top).toBeLessThan(r.bos / 3);
  expect(r.els).toBeGreaterThan(r.bos);
  expect(r.bos).toBeGreaterThan(0.1); expect(r.bos).toBeLessThan(0.7);
  expect(r.inoc[1]).toBeLessThan(r.inoc[0] * 0.6);
});

test('Veredeln: Reiser im Winter, Rindenpfropfen im Frühjahr, neue Sorte am Ast', async () => {
  const page = rechner();
  const r = await tx(page, (o) => {
    const A = window.__api, out = {};
    o.st.day = 120; out.noScion = o.treeCan('graft', 'O1', { g: 2, v: 'topaz', k: 'rind' }, 120);
    o.st.day = 30; out.r1 = A.cmd('tact', 'reiser', 'boerse', { v: 'topaz' }); out.r2 = A.cmd('tact', 'reiser', 'boerse', { v: 'rewena' });
    out.early = o.treeCan('graft', 'O1', { g: 2, v: 'topaz', k: 'rind' }, 60);
    o.st.day = 120; out.g = A.cmd('tact', 'graft', 'O1', { g: 2, v: 'topaz', k: 'rind' });
    out.graft = o.TSIM.O1.graft[0]; out.endV = o.TSIM.O1.end.G[2].v; out.bank = Object.keys(o.st.reiser);
    return out;
  });
  expect(r.noScion).not.toBe('');
  expect(r.r1).toBe(true); expect(r.r2).toBe(true);
  expect(r.early).not.toBe(''); // Rinde löst sich erst nach dem Austrieb
  expect(r.g).toBe(true);
  expect(r.graft.p).toBeGreaterThan(0.4); expect(r.graft.p).toBeLessThan(0.95);
  expect(r.endV).toBe(r.graft.ok ? 'topaz' : 'boskoop');
  expect(r.bank).toEqual(expect.arrayContaining(['topaz', 'rewena']));
});

test('Kirsche, Birne und Zwetschge tragen nach einigen Jahren', async () => {
  const page = rechner();
  const r = await tx(page, (o) => {
    const A = window.__api, out = {};
    [['kirsche', 'morellenfeuer', 'gisela'], ['birne', 'conference', 'quitte'], ['zwetschge', 'hauszwetschge', 'wavit']].forEach(([art, v, ul]) => {
      const id = A.cmd('plantTree', art, v, ul, 2.6, -2.4), t = o.GARD.trees.find((x) => x.id === id); let s = t.s, sum = 0, first = 0;
      for (let k = 0; k < 8; k++) { const y = 2026 + k, q = o.treeYear(Object.assign({}, t, { s }), { y, wx: o.wxYear(y, 'ulm'), wxp: o.wxYear(y - 1, 'ulm'), ev: [], donors: [] }); if (k < 2) first += q.kg; if (k >= 4) sum += q.kg; s = q.end; }
      out[art] = { first, late: sum / 4 }; A.cmd('removeTree', id);
    });
    return out;
  });
  for (const k of Object.keys(r)) { expect(r[k].first, k).toBeLessThan(0.5); expect(r[k].late, k).toBeGreaterThan(2); expect(r[k].late, k).toBeLessThan(25); }
});

test('Baum antippen, schneiden mit Vorschau, bleibt nach dem Neuladen', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.day = 50; window.__api.goGarden(); });
  await ruhe(page);
  await reiter(page, 'garten');
  await page.click('.bedRow[data-act="tree"]');
  await expect(page.locator('#secPlant h2')).toContainText('Boskoop');
  expect(await panelText(page)).toContain('Bestäubung');
  await page.click('[data-act="tCut"][data-k="comp"]');
  await expect(page.locator('.tprev')).toContainText('Konkurrenztrieb');
  await page.click('[data-act="tCutDo"]');
  expect(await page.locator('svg.treeSvg').first().evaluate((s) => s.getBoundingClientRect().height)).toBeGreaterThan(100); // war im langen Panel auf 0 gedrückt
  await page.click('[data-act="tGrp"][data-g="2"]', { force: true });
  expect(await panelText(page)).toContain('Leitast Süd');
  await page.click('[data-act="tProj"]');
  expect(await panelText(page)).toContain('Mit Erhaltungsschnitt');
  const before = await page.evaluate(() => window.__api.tx((o) => JSON.stringify(o.TACTS)));
  expect(before).toContain('"k":"comp"');
  await page.reload(); await page.waitForFunction(() => window.__api);
  expect(await page.evaluate(() => window.__api.tx((o) => JSON.stringify(o.TACTS)))).toBe(before);
  expect(errors).toEqual([]);
});

test('Cozy: Baumkarte, Stimmung und Pflege über dieselben Befehle', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.day = 50; window.__api.uiMode('cozy'); });
  await ruhe(page);
  if (await page.locator('#dlg[open]').count()) await page.click('#dlg [data-x=close]');
  // danach fragt der Cozy-Modus einmal, wer gießt
  await page.waitForSelector('#dlg [data-w=auto]', { timeout: 2000 }).then(() => page.click('#dlg [data-w=auto]')).catch(() => {});
  await page.evaluate(() => window.__api.goGarden());
  await ruhe(page);
  await reiter(page, 'garten');
  await page.click('.czBed[data-act="tree"]');
  await expect(page.locator('.czPlant')).toContainText('ruht');
  await page.click('[data-act="czTCut"]');
  const t = await page.evaluate(() => window.__api.tx((o) => o.TACTS.map((e) => e.t + ':' + e.k)));
  expect(t.length).toBe(1); expect(t[0]).toMatch(/^cut:/);
  expect(errors).toEqual([]);
});

test('Manipulierte Baumdaten werden bereinigt', async ({ page }) => {
  const bad = { v: 2, gv: 2, t: Date.now(), day: 150, gard: { name: 'G', loc: 'ulm', lawn: { w: 7.8, d: 5.6 }, beds: [], trees: [{ id: '<img src=x onerror=alert(1)>', art: 'mangofantasie', v: 'x', ul: '<b>', x: 1e9, z: 'a', s: { age: -5, G: [{ az: 'x', L: 99, ws: 1e6, v: '<i>' }] } }, { id: 'O2', art: 'apfel', v: 'topaz', ul: 'm9', x: 1, z: 1, s: { age: 3 } }] },
    tacts: [{ t: 'cut', tr: 'O2', d: 50, y: 2026, g: 1, k: '<svg onload=alert(2)>' }, { t: 'eval', tr: 'O2', d: 3, y: 2026 }, { t: 'graft', tr: 'O2', d: 120, y: 2026, g: 1, v: 'topaz', k: 'rind' }], st: { year: 2026, reiser: { '<b>': 2026, topaz: 'x', rewena: 2025 } } };
  const errors = await open(page, { before: (p) => p.addInitScript((v) => { if (!sessionStorage.getItem('x')) { localStorage.setItem('wachstum-prototyp-v1', v); sessionStorage.setItem('x', '1'); } }, JSON.stringify(bad)) });
  const r = await page.evaluate(() => window.__api.tx((o) => ({ trees: o.GARD.trees.map((t) => [t.id, t.art, t.ul, t.s.G.length, Math.max(...t.s.G.map((g) => g.L)), Math.max(...t.s.G.map((g) => g.ws))]), tacts: o.TACTS.map((e) => e.t + ':' + (e.k || '')), reiser: o.st.reiser })));
  expect(r.trees.every(([id]) => /^O\d{1,3}$/.test(id))).toBe(true);
  expect(r.trees.every(([, art]) => ['apfel', 'birne', 'kirsche', 'zwetschge'].includes(art))).toBe(true);
  expect(r.trees.every(([, , , n, L, ws]) => n === 5 && L <= 6 && ws <= 15)).toBe(true);
  expect(r.tacts).toEqual(['graft:rind']);
  expect(Object.keys(r.reiser).sort()).toEqual(['rewena', 'topaz']);
  expect(Object.values(r.reiser).every((y) => Number.isInteger(y))).toBe(true);
  expect(await page.evaluate(() => document.body.innerHTML)).not.toMatch(/<img src=x|onload=alert/);
  expect(errors).toEqual([]);
});

test('Sturm: wirft Obst ab, Stützen halten es, gebrochene kaum; das Aufgesammelte liegt im Korb und bleibt nach dem Laden', async () => {
  const s = rechner({ region: 'jp' }), r = await s.evaluate(() => window.__api.tx((o) => {
    const st = window.__st, t = o.GARD.trees.find((q) => q.art === 'kaki'), id = t.id, C = (...a) => window.__api.cmd(...a); o.WX._boar = []; o.WX.storm.fill(0); o.treesRun(true);
    const ruhig = o.TSIM[id].kg, h0 = Math.floor(o.TSIM[id].grp[0].hw[0]), tag = (b) => { let d = h0 - 15; while (o.stuetzBricht(d, st.year) !== b) d--; return d; }, out = { ruhig };
    [['haelt', false], ['bricht', true]].forEach(([n, b]) => { const d = tag(b); o.WX.storm.fill(0); o.WX.storm[d] = o.WX.storm[d + 1] = 1; o.treesRun(true); const ohne = o.TSIM[id].kg; st.day = d - 3; const an = C('tact', 'stuetz', id, {}); o.treesRun(true); out[n] = [an, ohne, o.TSIM[id].kg, o.TSIM[id].sturm.map((q) => q.s)]; C('untact', 'stuetz', id, d - 3); });
    const d = tag(false); o.WX.storm.fill(0); o.WX.storm[d] = 1; o.treesRun(true); st.day = d + 2; st.pick = []; const liegt = o.sturmLiegt(t, st.day).kg; out.auf = [C('tact', 'sturmobst', id, {}), liegt, st.pick.map((p) => [p.b, p.k, p.kg]), !!o.sturmLiegt(t, st.day)]; window.__api.save(); return out; }));
  for (const [k, z] of [['haelt', 'steht'], ['bricht', 'bricht']]) { const [an, ohne, mit, wie] = r[k]; expect(an).toBe(true); expect(ohne).toBeLessThan(r.ruhig * 0.95); expect(mit).toBeGreaterThan(ohne); expect(mit).toBeLessThan(r.ruhig); expect(wie).toEqual([z]); }
  const [auf, liegt, korb, noch] = r.auf; expect(auf).toBe(true); expect(noch).toBe(false); expect(korb).toHaveLength(1); expect(korb[0][1]).toBe('Ka'); expect(korb[0][2]).toBeCloseTo(liegt * 0.6, 2);
  expect(await s.neuLaden().evaluate(() => window.__st.pick.filter((p) => p.b === 'sturm').length)).toBe(1);
});

test('Schwerer Behang: ohne Stütze bricht ein Ast, gestützt oder ausgedünnt hält der Baum, und die Aufgabe kommt rechtzeitig', async () => {
  const r = await tx(rechner(), (o) => {
    const st = window.__st, t = o.GARD.trees.find((q) => q.art === 'apfel'), C = (...a) => window.__api.cmd(...a), Q = () => o.TSIM[t.id], out = {};
    out.leicht = [Q().schwer, o.treeCan('stuetz', t.id, {}, 200)]; t.s.G.forEach((g) => { g.bud = 1.3; }); o.treesRun(true); const bd = Q().bruchTag;
    out.bruch = [Q().schwer, Q().bruch && Q().bruch.d === bd, Q().bruch.kg > 0.3, Q().kg]; st.day = bd - 25; out.aufgabe = o.treeTasks(st.day).filter((q) => q.act === 'T:stuetz').length;
    out.an = C('tact', 'stuetz', t.id, {}); o.treesRun(true); out.stuetz = [Q().bruch, Q().kg]; out.fertig = o.treeTasks(st.day).filter((q) => q.act === 'T:stuetz').length; C('untact', 'stuetz', t.id, st.day);
    st.day = Q().bloom + 40; C('tact', 'thin', t.id, {}); o.treesRun(true); out.duenn = Q().bruch; return out; });
  expect(r.leicht[0]).toBe(false); expect(r.leicht[1]).toContain('nicht so schwer'); expect(r.bruch.slice(0, 3)).toEqual([true, true, true]); expect(r.aufgabe).toBe(1); expect(r.an).toBe(true);
  expect(r.stuetz[0]).toBeNull(); expect(r.stuetz[1]).toBeGreaterThan(r.bruch[3] * 1.08); expect(r.fertig).toBe(0); expect(r.duenn).toBeNull();
});

test('Bäume ohne Obst: wachsen über Jahre, werfen Schatten, trinken mit; Walnuss hemmt Tomaten, Linde blüht für Bienen, der Stand übersteht das Laden', async () => {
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

test('Im Bild: Baum aussuchen, Platz bestätigen, antippen, wieder ausgraben', async ({ page }) => {
  await open(page); await page.evaluate(() => window.__api.tx((o) => o.waldDialog())); await page.locator('[data-wa="birke"]').click();
  await page.locator('#placeGo').click(); await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.waldListe().length))).toBe(1);
  await page.evaluate(() => window.__api.tx((o) => o.waldInfo(o.waldListe()[0]))); await expect(page.locator('[data-wx="um"]')).toBeVisible(); await page.locator('[data-wx="weg"]').click();
  expect(await page.evaluate(() => window.__api.tx((o) => o.waldListe().length))).toBe(0);
});

test('Apfelbaum mit Schorf: Karte sagt, was es ist, was heute geht und was später hilft; Knopf führt zur widerstandsfähigen Sorte', async ({ page }) => {
  const errors = await open(page);
  await gaertnern(page, 200);
  await page.evaluate(() => window.__api.tx((o) => { const t = o.GARD.trees.find((x) => x.art === 'apfel'); o.TSIM[t.id].scab.fill(0.4); o.selectTree(t.id); o.renderPanel(); }));
  const note = page.locator('.scabNote'); await expect(note).toContainText('Apfelschorf auf 40'); await expect(note).toContainText('Laub zusammenrechen');
  await expect(page.locator('#secPlant')).not.toContainText('Der Baum braucht gerade nichts');
  await page.click('[data-act=czResist]');
  await expect(page.locator('#tcArt [aria-pressed=true]')).toHaveText('Apfelbaum');
  expect(await page.evaluate(() => window.__api.tx((o) => o.sortOf('apfel', document.querySelector('#tcV').value).sc))).toBeLessThan(0.21);
  expect(errors).toEqual([]);
});

test('Baumschnitt: das Astwerk zeigt, was weg soll; jeder Schnitt nimmt genau das heraus und hinterlässt eine Wunde am Baum', async () => {
  const r = await rechner({}).evaluate(() => window.__api.tx((o) => {
    const st = window.__st, t = o.GARD.trees[0], out = {}; st.day = 30; o.neuRechnen();
    t.s.G.forEach((g, i) => { if (i < 4) { g.L = Math.max(g.L, 1.2); g.d = 1.3; g.ws = 2; g.fw = 7; } else { g.L = 0.9; g.d = 0.4; } }); o.neuRechnen();
    const zahl = (art, g) => o.astwerk(t, o.groupsAt(t, 30), 30).filter((q) => q.art === art && (g == null || q.g === g)).length, alles = () => ({ innen: zahl('innen', 1), schoss: zahl('schoss', 1), alt: zahl('alt', 1), konkurrenz: zahl('konkurrenz'), seite: zahl('seite', 1), wunden: o.schnittstellen(t, o.groupsAt(t, 30), 30).length });
    const lang = () => o.groupsAt(t, 30)[1].L; out.vor = alles(); const l0 = lang(); [['inw', 1], ['ws', 1], ['verj', 1], ['comp', 4], ['ableit', 1]].forEach(([k, g]) => { const ok = window.__api.cmd('tact', 'cut', t.id, { k, g }); out[k] = ok ? alles() : 'ging nicht: ' + o.treeCan('cut', t.id, { k, g }, 30); }); out.kurz = lang() / l0; return out; }));
  expect(r.vor).toMatchObject({ konkurrenz: 1, seite: 3, wunden: 0, schoss: 2 }); expect(r.vor.innen).toBeGreaterThan(0); expect(r.vor.alt).toBeGreaterThan(0);
  expect(r.inw).toMatchObject({ innen: 0, schoss: 2 }); expect(r.ws).toMatchObject({ schoss: 0, konkurrenz: 1 }); expect(r.verj).toMatchObject({ alt: 0, seite: 3 }); expect(r.comp).toMatchObject({ konkurrenz: 0, seite: 3 });
  expect(r.kurz).toBeCloseTo(0.78, 2); const w = ['inw', 'ws', 'verj', 'comp', 'ableit'].map((k) => r[k].wunden); w.forEach((n, i) => expect(n).toBeGreaterThan(i ? w[i - 1] : 0));
});

test('Baumschnitt mit der Maus: zeigen erklärt, klicken schneidet, zurücknehmen geht, der Baum im Garten zeigt die Wunde', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => window.__api.tx((o) => { const t = o.GARD.trees[0]; window.__st.day = 30; t.s.G[1].ws = 3; t.s.G[1].L = 1.3; o.neuRechnen(); o.schnittDialog(t); }));
  const ast = page.locator('.snAst[data-sn="ws|1"]').first(), info = page.locator('.snI'), n = () => page.evaluate(() => window.__api.tx((o) => { const t = o.GARD.trees[0]; o.buildTree3(t, o.groupsAt(t, 30)); const w = o.TREES3[t.id].wunden; return [document.querySelectorAll('.snAst[data-sn="ws|1"]').length, w ? w.count : 0]; }));
  const punkt = async () => ast.evaluate((g) => { const l = g.querySelectorAll('line'), q = l[l.length - 1], m = q.ownerSVGElement.getScreenCTM(), x = (+q.getAttribute('x1') + 3 * +q.getAttribute('x2')) / 4, y = (+q.getAttribute('y1') + 3 * +q.getAttribute('y2')) / 4; return [m.a * x + m.e, m.d * y + m.f]; });
  const vor = await n(), p = await punkt(); expect(vor[0]).toBeGreaterThan(0);
  await page.mouse.move(p[0], p[1]); await expect(info).toContainText('Wasserschosse'); expect((await n())[0]).toBe(vor[0]);
  await page.mouse.click(p[0], p[1]); await expect.poll(async () => (await n())[0]).toBe(0); expect((await n())[1]).toBeGreaterThan(vor[1]);
  await page.click('[data-snr]'); await expect.poll(async () => (await n())[0]).toBe(vor[0]); expect(errors).toEqual([]);
});

test('Obst pflücken landet im Korb, die Figur holt die Leiter, die Rechnung bleibt gleich', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 262 });
  await ruhe(page);
  // statt der Merkzettel-Aufgabe „pflücken“ gibt es eine Ernte-Karte für den Baum
  const keys = await page.evaluate(() => [...document.querySelectorAll('[data-act=czDo]')].map((b) => b.dataset.k));
  expect(keys.some((k) => k.startsWith('pickT|'))).toBe(true);
  expect(await page.locator('.czCard p', { hasText: 'pflücken' }).count()).toBe(0);
  const h0 = await page.evaluate(() => window.__api.simHash());
  await page.click('[data-act=czDo][data-k^="pickT|"]');
  await ruhe(page);
  const fruit = await page.evaluate(() => window.__st.pick.filter((p) => /^O/.test(p.b)));
  expect(fruit.length).toBeGreaterThan(0);
  expect(fruit[0].kg).toBeGreaterThan(0.1);
  expect(await page.evaluate(() => window.__api.simHash())).toBe(h0);
  // die Leiter kommt aus dem Schuppen
  await page.waitForFunction(() => window.__api.carry() === 'leiter', null, { timeout: 90000 });
  // gleich danach ist der Baum leer gepflückt
  expect(await page.evaluate(() => [...document.querySelectorAll('[data-act=czDo]')].some((b) => b.dataset.k.startsWith('pickT|')))).toBe(false);
  // Obstrezepte zählen das Obst mit
  const rc = await page.evaluate(() => window.__api.rcp());
  expect(rc.some((r) => ['datschi', 'apfelmus', 'kirsch', 'birne'].includes(r))).toBe(true);
  expect(errors).toEqual([]);
});

test('Zwei Schnitte am selben Baum stehen unterscheidbar in der Liste', async ({ page }) => {
  const errors = await open(page);
  await cozy(page, { day: 322 });
  await ruhe(page);
  const lines = await page.evaluate(() => [...document.querySelectorAll('.czCard p')].map((p) => p.firstChild.textContent).filter((t) => /baum:/.test(t)));
  expect(lines.length).toBeGreaterThan(0);
  expect(new Set(lines).size).toBe(lines.length);
  expect(lines.some((t) => /: schneiden$/.test(t))).toBe(false);
  expect(errors).toEqual([]);
});

test('Baum pflanzen: Obstart wählen, freie Plätze sehen, Platz antippen, Schatten prüfen, pflanzen', async ({ page }) => {
  const errors = await startTake(page);
  await page.evaluate(() => { window.__st.day = 300; });
  await ruhe(page);
  const n0 = await page.evaluate(() => window.__api.tx((o) => o.GARD.trees.length));
  await bauen(page, 'Obstbaum pflanzen');
  await page.click('#dlg [data-art=kirsche]');
  await page.click('#treeGo');
  await expect(page.locator('#placeBar')).toBeVisible();
  // ein Platz ohne Schatten auf Beete ist schon vorgeschlagen
  await expect(page.locator('#placeGo')).toBeVisible(); await expect(page.locator('#placeT')).toContainText('Kein Schatten');
  const spots = await page.evaluate(() => window.__api.treeSpots());
  expect(spots.length).toBeGreaterThan(3);
  // die Zeit steht, solange man den Platz sucht
  expect(await page.evaluate(() => window.__st.speed)).toBe(0);
  // einen Platz ohne Schatten auf Beete wählen, wenn es einen gibt
  const s = spots.find((q) => !q.shade.length) || spots[0];
  const xy = await page.evaluate((s) => window.__api.xyOf(s.x, s.z), s);
  await page.mouse.click(xy.x, xy.y);
  await expect(page.locator('#placeGo')).toBeVisible();
  await expect(page.locator('#placeT')).toContainText(s.shade.length ? 'Schatten auf Beet' : 'Kein Schatten');
  await page.click('#placeGo');
  await expect(page.locator('#placeBar')).toBeHidden();
  const t = await page.evaluate(() => window.__api.tx((o) => o.GARD.trees.slice(-1)[0]));
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.trees.length))).toBe(n0 + 1);
  expect(t.art).toBe('kirsche');
  expect(Math.hypot(t.x - s.x, t.z - s.z)).toBeLessThan(0.3);
  // neben dem neuen Baum ist kein Platz mehr frei
  await bauen(page, 'Obstbaum pflanzen');
  await page.click('#dlg [data-art=apfel]');
  await page.click('#treeGo');
  const sp2 = await page.evaluate(() => window.__api.treeSpots());
  expect(sp2.every((q) => Math.hypot(q.x - t.x, q.z - t.z) >= 1.2)).toBe(true);
  await page.click('#placeOff');
  await expect(page.locator('#placeBar')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Obstbäume: keine feste Höchstzahl, nur der Platz entscheidet, und alle sind nach dem Laden noch da (E49)', () => {
  const r = rechner({ region: 'sued' }), J = (q, s) => JSON.parse(q.jetzt((x) => window.__E(x), s));
  const s = J(r, `(() => { GARD.beds = GARD.beds.slice(0, 1); GARD.lawn = Object.assign({}, GARD.lawn, { w: 24, d: 18 }); GARD.trees = []; applyGarden(false); let n = 0;
    for (;;) { const L = treeSpots('apfel', OUL.apfel[0].id); if (!L.length || n > 150) break; if (!CMD.plantTree('apfel', 'topaz', OUL.apfel[0].id, L[0].x, L[0].z)) break; n++; } save();
    return JSON.stringify([n, GARD.trees.length, new Set(GARD.trees.map((t) => t.id)).size, baumPasst('apfel'), baumVoll('apfel', OUL.apfel[0].id), treeNein(GARD.trees[n >> 1].x, GARD.trees[n >> 1].z, 'apfel', OUL.apfel[0].id)]); })()`);
  expect(s[0]).toBeGreaterThan(18); expect(s.slice(1, 3)).toEqual([s[0], s[0]]); expect(s[4]).toMatch(/Zwischen den Kronen/); expect(s[5]).toMatch(/Zu nah an: /);
  expect(J(r.neuLaden(), 'JSON.stringify(GARD.trees.length)')).toBe(s[0]);
});
test('Obstsorten: jede Art hat mindestens zwei, und sie unterscheiden sich in Reife, Lager oder Krankheit (E49)', () => {
  REGIONEN.forEach((region) => { const r = rechner({ region }), L = JSON.parse(r.jetzt((x) => window.__E(x), `JSON.stringify(baumArten().map((a) => [a, OSORT[a].map((v) => JSON.stringify(sorteZeilen(a, v.id))), OSORT[a].map((v) => sorteReif(a, v.id))]))`));
    L.forEach(([a, z, reif]) => { expect(reif.every((d) => d > 0 && d < 367), region + ' ' + a).toBe(true); expect(z.length, region + ' ' + a).toBeGreaterThanOrEqual(2); expect(new Set(z).size, region + ' ' + a).toBe(z.length); }); });
});
test('Kirschbaum: Stare holen einen Teil, das Netz über der Krone rettet ihn', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, id = A.cmd('plantTree', 'kirsche', null, null, 3, 3);
    const g = () => A.tx((o) => o.TSIM[id].grp.map((x) => x.bird));
    const b0 = g(), bloom = A.tx((o) => o.TSIM[id].bloom);
    const why = A.tx((o) => o.treeCan('netT', id, {}, bloom - 10));
    window.__st.day = bloom + 35; A.cmd('tact', 'netT', id, {});
    return { b0, b1: g(), why, n: A.tx((o) => o.TACTS.filter((e) => e.t === 'netT').length) };
  });
  expect(r.why).toContain('Juni');
  expect(r.n).toBe(1);
  expect(Math.max(...r.b0)).toBeGreaterThan(0.1);
  expect(Math.max(...r.b1)).toBeLessThan(Math.max(...r.b0) / 3);
});

test('Kronen aus Low-Poly-Büscheln: ein Mesh je Ballen, Blüten nur in der Blütezeit', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const t = o.GARD.trees[0], T = () => o.TREES3[t.id], bloom = o.TSIM[t.id].bloom, at = (d) => { window.__st.day = d; o.resim(); return { n: T().blosI.count, vis: T().blosI.visible, balls: T().balls.length, kids: T().g.children.length }; };
    return { b: at(bloom + 1), s: at(200) };
  }));
  expect(r.b.vis).toBe(true);
  expect(r.b.n).toBeGreaterThan(50);
  expect(r.s.vis).toBe(false);
  expect(r.s.kids).toBeLessThan(120); // Stamm, Äste, Ballen, Früchte, Blüten: keine Hunderte Einzelteile
  await ruhe(page);
  expect(errors).toEqual([]);
});

test('Obstbaum: Läuse mit Ameisen, Leimring hält sie unten; Ameisenstraße und Ring im Bild', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const t = o.GARD.trees.find((t) => t.art === 'apfel'), y = o.st.year, wx = o.wxYear(y, o.GARD.loc), wxp = o.wxYear(y - 1, o.GARD.loc);
    const a = o.treeYear(t, { y, wx, wxp, ev: [], donors: [] }), b = o.treeYear(t, { y, wx, wxp, ev: [{ t: 'leim', d: 70, y, tr: t.id }], donors: [] });
    return { id: t.id, a: [a.lausMax, a.ants, a.kg], b: [b.lausMax, b.ants, b.kg], can: [o.treeCan('leim', t.id, {}, 80), o.treeCan('leim', t.id, {}, 220)], kirsche: o.LAUSK.kirsche };
  }));
  expect(r.a[0]).toBeGreaterThan(0.3); // ohne Ring hüten Ameisen die Läuse
  expect(r.b[0]).toBeLessThan(r.a[0] / 2);
  expect(r.b[1]).toBe(0);
  expect(r.b[2]).toBeGreaterThan(r.a[2]);
  expect(r.can[0]).toBe(''); expect(r.can[1]).not.toBe('');
  // Vorschlag im Frühjahr, Ameisen am Stamm sichtbar, nach dem Ring nicht mehr
  const tasks = await page.evaluate(() => { window.__st.day = 100; return window.__api.tx((o) => { o.treesRun(true); return o.treeTasks(100).filter((x) => x.act === 'T:leim').length; }); });
  expect(tasks).toBeGreaterThan(0);
  await page.evaluate(() => { window.__st.day = 165; }); await ruhe(page);
  const ants = () => page.evaluate((id) => window.__api.tx((o) => [o.stG.children.filter((m) => m.userData.ant === id).reduce((n, m) => n + (m.count || 1), 0), o.stG.children.filter((m) => m.userData.leim === id).length]), r.id);
  expect((await ants())[0]).toBeGreaterThan(5);
  await page.evaluate((id) => { window.__st.day = 90; window.__api.cmd('tact', 'leim', id, {}); window.__st.day = 165; }, r.id); await ruhe(page);
  expect(await ants()).toEqual([0, 1]);
  expect(errors).toEqual([]);
});

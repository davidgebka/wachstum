// Obstbäume: Ertrag, Blüte, Bestäubung, Alternanz, Schnitt, Schorf, Veredeln, Bedienung in beiden Modi
const { test, expect } = require('@playwright/test');
const { open, panelText, reiter } = require('./helpers');
const { rechner } = require('./rechnen');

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
  await page.waitForTimeout(300);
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
  await page.waitForTimeout(1000);
  if (await page.locator('#dlg[open]').count()) await page.click('#dlg [data-x=close]');
  // danach fragt der Cozy-Modus einmal, wer gießt
  await page.waitForSelector('#dlg [data-w=auto]', { timeout: 2000 }).then(() => page.click('#dlg [data-w=auto]')).catch(() => {});
  await page.evaluate(() => window.__api.goGarden());
  await page.waitForTimeout(300);
  await reiter(page, 'garten');
  await page.click('.czBed[data-act="tree"]');
  await expect(page.locator('.czPlant')).toContainText('ruht');
  await page.click('[data-act="czTCut"]');
  const t = await page.evaluate(() => window.__api.tx((o) => o.TACTS.map((e) => e.t + ':' + e.k)));
  expect(t.length).toBe(1); expect(t[0]).toMatch(/^cut:/);
  expect(errors).toEqual([]);
});

test('Manipulierte Baumdaten werden bereinigt', async ({ page }) => {
  const bad = { v: 2, gv: 2, t: Date.now(), day: 150, gard: { name: 'G', loc: 'ulm', lawn: { w: 7.8, d: 5.6 }, beds: [], trees: [{ id: '<img src=x onerror=alert(1)>', art: 'mango', v: 'x', ul: '<b>', x: 1e9, z: 'a', s: { age: -5, G: [{ az: 'x', L: 99, ws: 1e6, v: '<i>' }] } }, { id: 'O2', art: 'apfel', v: 'topaz', ul: 'm9', x: 1, z: 1, s: { age: 3 } }] },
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

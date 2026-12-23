// Etappe V (docs/11-roadmap.md): wilde Gäste in Süddeutschland und Japan, Sturm am Obstbaum
const { test, expect } = require('@playwright/test');
const { rechner } = require('./rechnen');

test('I5 Kaninchen: frisst nur, was es mag; Zaun, Beetzaun und Hund helfen; ein alter Spielstand verliert nichts nachträglich', async () => {
  const r = await rechner({}).evaluate(() => window.__api.tx((o) => {
    const st = window.__st, y0 = st.year, out = { ruhe: o.boarDays().length, tage: 0, fras: [], schutz: 0, zaun: 0, hund: 0 };
    o.GARD.wildAb = { y: y0, d: 200 }; out.frueh = o.boarDays().filter((e) => e.d < 210).length; o.GARD.wildAb = { y: y0 - 1, d: 1 };
    for (let y = 0; y < 8; y++) { st.year = y0 + y; o.WX._boar = null; delete o.GARD.dog; delete o.GARD.zaun; out.tage += o.boarDays().length;
      o.boarVisits().forEach((v) => v.dig.forEach((e) => out.fras.push(o.phaseOf(o.cells[e.k], e.d).k)));
      o.BEDS.forEach((b) => { b.schutz = true; }); out.schutz += o.boarVisits().length; o.BEDS.forEach((b) => { b.schutz = false; });
      o.GARD.dog = { n: 'Bello' }; out.hund += o.boarVisits().filter((e) => e.ab === 'hund').length; o.GARD.zaun = { y: y0 - 1, d: 1 }; out.zaun += o.boarVisits().filter((e) => e.ab === 'zaun' && !e.dig.length).length; }
    out.mag = o.wildArt().mag; return out; }));
  expect(r.ruhe).toBe(0); expect(r.frueh).toBe(0); expect(r.tage).toBeGreaterThan(8); expect(r.fras.length).toBeGreaterThan(5); expect(r.fras.every((k) => r.mag.includes(k))).toBe(true);
  expect(r.schutz).toBe(0); expect(r.zaun).toBe(r.tage); expect(r.hund).toBeGreaterThan(0); expect(r.hund).toBeLessThan(r.tage);
});

test('I5 Makaken: holen reifes Obst; ein Netz schützt den Baum, der Elektrozaun alles', async () => {
  const r = await rechner({ region: 'jp' }).evaluate(() => window.__api.tx((o) => {
    const st = window.__st, t = o.GARD.trees.find((q) => q.art === 'kaki'), ernte = () => { o.treesRun(true); const R = o.TSIM[t.id]; return [R.kg, R.affe.reduce((a, q) => a + q.kg, 0)]; };
    o.GARD.wildAb = { y: st.year - 1, d: 1 }; delete o.GARD.dog; o.WX._boar = []; const ruhig = ernte(), d = Math.floor(o.TSIM[t.id].grp[0].hw[0]) + 2; o.WX._boar = [{ on: 1, d, pick: 0.3, hund: 1 }];
    const besuch = ernte(); o.GARD.zaun = { y: st.year, d: 1 }; const zaun = ernte(); delete o.GARD.zaun; ernte(); st.day = d - 5; const an = window.__api.cmd('tact', 'netT', t.id, {}); const netz = ernte(); return { ruhig, besuch, zaun, netz, an }; }));
  expect(r.besuch[0]).toBeLessThan(r.ruhig[0] * 0.9); expect(r.besuch[0] + r.besuch[1]).toBeCloseTo(r.ruhig[0], 3);
  expect(r.zaun[0]).toBeCloseTo(r.ruhig[0], 5); expect(r.an).toBe(true); expect(r.netz[0]).toBeCloseTo(r.ruhig[0], 5);
});

test('I4 Sturm: wirft Obst ab, Stützen halten es, gebrochene kaum; das Aufgesammelte liegt im Korb und bleibt nach dem Laden', async () => {
  const s = rechner({ region: 'jp' }), r = await s.evaluate(() => window.__api.tx((o) => {
    const st = window.__st, t = o.GARD.trees.find((q) => q.art === 'kaki'), id = t.id, C = (...a) => window.__api.cmd(...a); o.WX._boar = []; o.WX.storm.fill(0); o.treesRun(true);
    const ruhig = o.TSIM[id].kg, h0 = Math.floor(o.TSIM[id].grp[0].hw[0]), tag = (b) => { let d = h0 - 15; while (o.stuetzBricht(d, st.year) !== b) d--; return d; }, out = { ruhig };
    [['haelt', false], ['bricht', true]].forEach(([n, b]) => { const d = tag(b); o.WX.storm.fill(0); o.WX.storm[d] = o.WX.storm[d + 1] = 1; o.treesRun(true); const ohne = o.TSIM[id].kg; st.day = d - 3; const an = C('tact', 'stuetz', id, {}); o.treesRun(true); out[n] = [an, ohne, o.TSIM[id].kg, o.TSIM[id].sturm.map((q) => q.s)]; C('untact', 'stuetz', id, d - 3); });
    const d = tag(false); o.WX.storm.fill(0); o.WX.storm[d] = 1; o.treesRun(true); st.day = d + 2; st.pick = []; const liegt = o.sturmLiegt(t, st.day).kg; out.auf = [C('tact', 'sturmobst', id, {}), liegt, st.pick.map((p) => [p.b, p.k, p.kg]), !!o.sturmLiegt(t, st.day)]; window.__api.save(); return out; }));
  for (const [k, z] of [['haelt', 'steht'], ['bricht', 'bricht']]) { const [an, ohne, mit, wie] = r[k]; expect(an).toBe(true); expect(ohne).toBeLessThan(r.ruhig * 0.95); expect(mit).toBeGreaterThan(ohne); expect(mit).toBeLessThan(r.ruhig); expect(wie).toEqual([z]); }
  const [auf, liegt, korb, noch] = r.auf; expect(auf).toBe(true); expect(noch).toBe(false); expect(korb).toHaveLength(1); expect(korb[0][1]).toBe('Ka'); expect(korb[0][2]).toBeCloseTo(liegt * 0.6, 2);
  expect(await s.neuLaden().evaluate(() => window.__st.pick.filter((p) => p.b === 'sturm').length)).toBe(1);
});

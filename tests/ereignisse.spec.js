// Ereignisse im Garten: Nebel, Spuren im Schnee, Händler, Besuch, Zugvögel (E49, L2 bis L4)
const fs = require('fs'), path = require('path');
const { test, expect } = require('@playwright/test');
const { inRegion, openCozy } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');
const E = (r, x) => JSON.parse(r.jetzt((s) => window.__E(s), 'JSON.stringify((() => { ' + x + ' })())'));

// Seite mit Zugriff auf alle Namen des Spiels (window.__E)
const mitE = (page) => page.route(/index\.html|\/$/, (r) => r.fulfill({ contentType: 'text/html', body: fs.readFileSync(path.join(__dirname, '..', 'prototype', 'index.html'), 'utf8').replace('window.__api = {', () => 'window.__E = (s) => eval(s);\nwindow.__api = {') }));

test('Nebel: nur an wenigen Tagen, im Glashausgarten nie', () => {
  REGIONEN.forEach((region) => { const o = E(rechner({ region }), 'let n = 0; for (let d = 1; d <= 365; d++) n += nebelTag(d) ? 1 : 0; return { n, innen: !!GEL.innen }'); if (o.innen) expect(o.n, region).toBe(0); else { expect(o.n, region).toBeGreaterThan(0); expect(o.n, region).toBeLessThan(60); } });
});
test('Händler: Ware gegen eigene Ernte, nichts doppelt, ohne Ernte kein Tausch, bleibt nach dem Neuladen', () => {
  REGIONEN.forEach((region) => {
    const r = rechner({ region, startgarten: true }), vor = E(r, `st.pick = []; st.verbr = null; const e = ereigNeu('haendler', Math.floor(st.day)); return { n: e.a.length, doppelt: new Set(e.a.map((o) => o.t + o.k)).size, nein: CMD.tausch(0), namen: e.a.map(wareName) }`);
    expect(vor.n, region).toBeGreaterThan(0); expect(vor.doppelt, region).toBe(vor.n); expect(vor.nein, region).toBe(null); vor.namen.forEach((n) => expect(n, region).not.toMatch(/undefined|null/));
    const nach = E(r, `const k = REG.crops.find((q) => YLD[q]); st.pick = [{ k, kg: 5, y: st.year, d: Math.floor(st.day), b: GARD.beds[0].id }]; const a = haltDa(k), i = st.ereig.a.findIndex((o) => o.t === 'samen'), x = CMD.tausch(i), zwei = CMD.tausch(i); save(); return { i, ab: a - haltDa(k), soll: nbMenge(k), samen: !!st.seeds[st.ereig.a[i].k], ok: !!x, zwei }`);
    expect(nach, region).toMatchObject({ ok: true, zwei: null, samen: true }); expect(nach.ab, region).toBeCloseTo(nach.soll, 2);
    const neu = E(r.neuLaden(), 'return st.ereig'); expect(neu.a.filter((o) => o.w).length, region).toBe(1);
  });
});
test('Zugvögel: jedes Jahr je Fenster ein Zug, innerhalb der Zugzeit', () => {
  REGIONEN.forEach((region) => { const o = E(rechner({ region }), 'return [2030, 2031, 2037].map((y) => REG.zug.w.map(([a, b], i) => { const T = []; for (let d = 1; d <= 365; d++) { const z = zugHeute(y, d); if (z && z.i === i) T.push(d); } return [T.length, T[0] >= a && T[0] <= b]; }))'); o.flat().forEach((q) => expect(q, region).toEqual([4, true])); });
});
for (const region of REGIONEN) {
  test('Besuch kommt durch den Zugang herein, grüßt am Beet und geht wieder (' + region + ')', async ({ page }) => {
    await mitE(page);
    await inRegion(page, region); await openCozy(page, { startgarten: true, blatt: false });
    const los = await page.evaluate(() => window.__E("(() => { st.speed = 0; st.ereig = null; let e = null; if (nbListe().filter(nbDa).length) e = ereigNeu('besuch', Math.floor(st.day)); if (!e) return 'keiner'; buildGrid(); const ok = ggStart(e, performance.now()); const P = GARTENGAST.P, halt = P.filter((p) => p[2]).length, bad = P.slice(3, -3).filter((p) => BEDS.some((b) => Math.abs(p[0] - b.x) < b.w / 2 - 0.05 && Math.abs(p[1] - b.z) < b.d / 2 - 0.05)).length; for (let i = 0; i < 4000 && GARTENGAST.st; i++) ggTick(1e7 + i * 100, 0.1); return { ok, halt, bad, weg: GARTENGAST.st === '', fertig: st.ereig.f }; })()"));
    expect(await page.evaluate(() => window.__E('REGK'))).toBe(region); if (los === 'keiner') return; expect(los, region).toMatchObject({ ok: true, bad: 0, weg: true, fertig: 1 }); expect(los.halt, region).toBeGreaterThan(0);
  });
}
test('Spuren im Schnee: liegen nur bei Schnee, neuer Schnee deckt zu', async ({ page }) => {
  await mitE(page);
  await inRegion(page, 'sued'); await openCozy(page, { startgarten: true, blatt: false });
  const o = await page.evaluate(() => window.__E("(() => { st.speed = 0; const W = wxNow, c = W.cover, s = W.snow, n = () => Object.values(SPUR.A).reduce((a, m) => a + m.count, 0); W.cover = 0.5; W.snow = false; SPUR.tag = -1; spurTick(); spurZug('katze', [[0, 0], [2, 0]]); const a = n(); st.day += 1; W.snow = true; spurTick(); const b = n(); W.snow = false; W.cover = 0; spurTick(); const v = spurG.visible; st.day -= 1; W.cover = c; W.snow = s; return { a, b, v }; })()"));
  expect(o.a).toBeGreaterThan(10); expect(o.b).toBe(0); expect(o.v).toBe(false);
});
test('Der Händler in Tōhoku fährt mit dem Kleinlaster vor und wieder weg', async ({ page }) => {
  await mitE(page); await inRegion(page, 'jp'); await openCozy(page, { startgarten: true, blatt: false });
  const o = await page.evaluate(() => window.__E("(() => { st.speed = 0; st.ereig = null; let t = 1e7; const S = () => { for (let i = 0; i < 400; i++) { t += 50; haendlerTick(t); W.push([HDF.st, HDF.x, HAENDLER.m ? HAENDLER.m.visible : false]); } }, W = []; haendlerTick(t); eveL = 0; ereigNeu('haendler', Math.floor(st.day)); S(); const da = W[W.length - 1], halt = haendlerOrt()[2], kam = W.some((q) => q[0] === 'kommt' && !q[2]); st.ereig = null; S(); return { kam, da, halt, weg: hdG.visible, ging: W.some((q) => q[0] === 'geht'), rand: bachRandX(), max: Math.max(...W.map((q) => q[1])) }; })()"));
  expect(o.kam).toBe(true); expect(o.da[0]).toBe('da'); expect(o.da[2]).toBe(true); expect(Math.abs(o.da[1] - o.halt)).toBeLessThan(0.1); expect(o.ging).toBe(true); expect(o.weg).toBe(false); expect(o.max).toBeLessThan(o.rand[1]);
});
test('Nachbarn am Zaun: so oft, wie das Paket sagt, an zufälligen Tagen, in stillen Gärten selten, und jeder kommt mal dran', () => {
  REGIONEN.forEach((region) => {
    const o = E(rechner({ region, startgarten: true }), 'let n = 0; for (let y = 0; y < 40; y++) for (let d = 1; d <= 364; d++) n += zaunTag(st.year + y, d) ? 1 : 0; const Z = [0, 0, 0]; for (let t = 1; t < 3000; t++) Z[Math.floor(zaunLos(t)() * 3)]++; return { n: n / (40 * 13), soll: REG.besuch.zaun, wer: Math.min(...Z) / 3000 }');
    expect(Math.abs(o.n - o.soll), region).toBeLessThan(0.3); expect(o.wer, region).toBeGreaterThan(0.2); if (['sued', 'lig', 'jp', 'is'].includes(region)) expect(o.soll, region).toBeLessThanOrEqual(3);
  });
});
test('Gemeinschaftsgarten: Leute kommen durchs Tor, arbeiten an freien Stellen und gehen wieder; bei Regen und anderswo niemand', async ({ page }) => {
  await mitE(page); await inRegion(page, 'nyc'); await openCozy(page, { startgarten: true, blatt: false });
  const o = await page.evaluate(() => window.__E(`(() => {
    st.speed = 0; st.tut = null; st.ereig = null; st.day = [...Array(200)].map((_, i) => i + 130).find((d) => mithSoll(d) >= 2 && !festHeute()) || 0; const W = wxNow; W.rain = 0; buildGrid(); const A = ggAussen()[0], o = { tag: st.day, max: 0, soll: mithSoll(st.day), start: null, arbeit: new Set(), blockiert: 0, doppelt: 0 };
    let t = performance.now() + 1e6; for (let i = 0; i < 6000; i++) { t += 50; mithTick(t, 0.05); const L = MITHELFER.filter((H) => H.st); o.max = Math.max(o.max, L.length); if (L.length && !o.start) o.start = Math.hypot(L[0].x - A[0], L[0].z - A[1]);
      L.forEach((H) => { if (H.st === 'tut') { o.arbeit.add(H.pose); const q = gIdx(H.x, H.z); if (q < 0 || !GRID.free[q]) o.blockiert++; } }); const T = L.filter((H) => H.ort).map((H) => H.ort.id); if (new Set(T).size < T.length) o.doppelt++; }
    W.rain = 2; for (let i = 0; i < 3000; i++) { t += 50; mithTick(t, 0.05); } o.regen = MITHELFER.filter((H) => H.st).length; W.rain = 0; o.arbeit = o.arbeit.size; return o; })()`));
  expect(o.tag).toBeGreaterThan(0); expect(o.max).toBe(o.soll); expect(o.start).toBeLessThan(0.3); expect(o.arbeit).toBeGreaterThan(1); expect(o.blockiert).toBe(0); expect(o.doppelt).toBe(0); expect(o.regen).toBe(0);
  REGIONEN.filter((k) => k !== 'nyc').forEach((region) => expect(E(rechner({ region }), 'return mithSoll(200)'), region).toBe(0));
});
test('Sprüche: kein Satz kommt wieder, bevor die halbe Liste dran war, und jeder kommt dran; New York hat reichlich', () => {
  const o = E(rechner({ region: 'nyc' }), `const P = (L) => { const z = {}; let eng = 1e9; for (let i = 0; i < 40 * L.length; i++) { const s = satz(L); if (s in z) eng = Math.min(eng, i - z[s]); z[s] = i; } return [L.length, eng, Object.keys(z).length, new Set(L).size]; };
    return { L: [REG.passanten, REG.besuch.say, REG.tisch.say, REG.say.water, ...REG.nachbarn.flatMap((q) => Object.values(q.say))].map(P), gruss: Math.min(...REG.nachbarn.map((q) => q.say.gruss.length)), leute: REG.passanten.length, hilfe: REG.besuch.say.length, leer: satz([]), name: sayV('pet_own', 'Papito') };`);
  o.L.forEach(([n, eng, kam, versch]) => { expect(eng).toBeGreaterThanOrEqual(Math.floor(n / 2)); expect(kam).toBe(n); expect(versch).toBe(n); });
  expect(o.gruss).toBeGreaterThanOrEqual(12); expect(o.leute).toBeGreaterThanOrEqual(40); expect(o.hilfe).toBeGreaterThanOrEqual(30); expect(o.leer).toBe(''); expect(o.name).toContain('Papito');
});
test('Nachbarn am Zaun: an freien Tagen steht niemand da, an Besuchstagen schon', async ({ page }) => {
  await mitE(page); await inRegion(page, 'sued'); await openCozy(page, { startgarten: true, blatt: false }); const z = (x) => page.evaluate((q) => window.__E(q), x);
  await z("st.speed = 0; st.hour = 12; st.nb = {}; st.ereig = null; 0");
  const tag = (an) => z(`(() => { for (let d = 130; d < 250; d++) if (zaunTag(st.year, d) === ${an} && WX.rain[d] < 1 && WX.rain[d + 1] < 1) { st.day = d; st.nb = {}; refresh(true); return d; } return 0; })()`);
  for (const an of [true, false, true]) { expect(await tag(an)).toBeGreaterThan(0); await expect.poll(() => z(`st.nb = {}; zaunGastTick(performance.now()); ZAUNGAST.da`)).toBe(an); }
});

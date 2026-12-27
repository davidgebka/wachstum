// Nutztiere (Etappe N): Rechnung, Stallrunde, Platzwahl, Spielstand
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN, jeRegion } = require('./pruefregionen');
// Tiere ohne Baustelle in den Garten setzen; runde: Abstand der Stallrunden in Tagen (0 = nie)
const setzen = ({ k, tiere = 4, tag = 366, runde = 3, mehr = [], vor = 1, extra = {} }) => window.__api.tx((o) => {
  const st = window.__st, S = o.NUTZ[k]; o.acts().length = 0; st.day = tag;
  o.GARD.nutz = [o.sanNutzEins(Object.assign({ k, x: 3, z: 2, b: S.start[0], t: S.start[1], ex: 1, ez: -1, y: st.year - vor, d: 100 }, S.zahl ? { tiere: Array.from({ length: tiere }, (_, i) => ({ n: 'T' + i, f: 0, y: st.year - vor })) } : {}, extra))];
  if (runde) for (let d = 2; d <= tag; d += runde) o.acts().push({ t: 'nrunde', b: 'alle', d, y: st.year });
  mehr.forEach((e) => o.acts().push(Object.assign({ y: st.year }, e))); o.neuRechnen();
});

test('Ohne Tiere rechnet der Garten wie immer, mit Hühnern kommt Mist auf den Kompost', async () => {
  const p = rechner(), lies = () => window.__api.tx((o) => [o.sim().nutz, JSON.stringify(o.ernte()), Math.round(o.sim().heap.mat[366])]);
  await p.evaluate(() => window.__api.tx((o) => { window.__st.day = 366; o.acts().length = 0; o.neuRechnen(); })); const leer = await p.evaluate(lies); expect(leer[0]).toBeNull();
  await p.evaluate(setzen, { k: 'huhn' }); const mit = await p.evaluate(lies);
  expect(mit[1]).toBe(leer[1]); expect(mit[2]).toBeGreaterThan(leer[2] + 50);
});
test('Hühner: rund 180 Eier im Jahr, wenige im Winter, ohne Runde viel weniger (in Amerika gab es 1490 keine)', async () => {
  for (const region of REGIONEN.filter((k) => k !== 'xoc')) {
    const p = rechner(region === 'sued' ? {} : { region });
    await p.evaluate(setzen, { k: 'huhn' });
    const [jahr, dez, juni, vorrat] = await p.evaluate(() => window.__api.tx((o) => { const e = o.sim().nutz.huhn.ei, s = (a, b) => Array.from(e.slice(a, b)).reduce((x, y) => x + y, 0); return [s(1, 367) / 4, s(336, 366), s(152, 182), o.nutzVorrat('ei')]; }));
    expect(jahr, region).toBeGreaterThan(145); expect(jahr, region).toBeLessThan(215); expect(dez * 2, region).toBeLessThan(juni); expect(vorrat, region).toBeGreaterThan(500);
    await p.evaluate(setzen, { k: 'huhn', runde: 0 });
    const faul = await p.evaluate(() => window.__api.tx((o) => [Array.from(o.sim().nutz.huhn.ei).reduce((x, y) => x + y, 0) / 4, o.sim().nutz.huhn.besuch.length]));
    expect(faul[0]).toBeLessThan(jahr / 2); expect(faul[1]).toBeGreaterThan(2);
  }
});
test('Freilauf: scharren in Beeten ohne Zaun, eingezäunte bleiben verschont', async () => {
  const p = rechner(), frei = { k: 'huhn', mehr: [{ t: 'nfrei', b: 'huhn', d: 1, mm: 1 }] };
  await p.evaluate(setzen, frei); const n = await p.evaluate(() => window.__api.tx((o) => o.sim().nutzEv.length)); expect(n).toBeGreaterThan(3);
  await p.evaluate(() => window.__api.tx((o) => { o.GARD.beds.forEach((b, i) => window.__api.cmd('schutz', i, true)); }));
  expect(await p.evaluate(() => window.__api.tx((o) => o.sim().nutzEv.length))).toBe(0);
});
test('Spielstand: Tiere, Beetzaun und Runden bleiben, kaputte Angaben werden verworfen', async () => {
  const p = rechner(); await p.evaluate(setzen, { k: 'huhn', tag: 150 }); await p.evaluate(() => { window.__api.cmd('schutz', 0, true); window.__api.save(); });
  const vor = await p.evaluate(() => window.__api.tx((o) => o.nutzVorrat('ei')));
  const q = p.neuLaden(() => {}); expect(await q.evaluate(() => window.__api.tx((o) => [o.nutzVon('huhn').tiere.length, o.GARD.beds[0].schutz, o.nutzVorrat('ei')]))).toEqual([4, true, vor]);
  const r = p.neuLaden((g) => { g.gard.nutz = [{ k: 'drache' }, { k: 'huhn', x: 'a', b: 99, tiere: [{ n: '<b>X</b>', f: 77 }, null] }, { k: 'huhn' }]; });
  const o = await r.evaluate(() => window.__api.tx((x) => x.GARD.nutz)); expect(o.length).toBe(1); expect(o[0].b).toBeLessThanOrEqual(5); expect(o[0].tiere[0].n).not.toContain('<');
});
test('Zeitsprung: übersprungene Tage bekommen ihre Runden, in Gärtnern bleibt der Alltag bei dir', async () => {
  const p = rechner(); await p.evaluate(setzen, { k: 'huhn', tag: 100, runde: 0, vor: 0 });
  const r = await p.evaluate(() => window.__api.tx((o) => { const st = window.__st; st.mode = 'cozy'; st.speed = 0.05; o.nutzTag(100); st.day = 104; const n0 = o.acts().length; [101, 102, 103, 104].forEach((d) => { st.day = d; o.nutzTag(d); }); const alltag = o.acts().length - n0, faellig = o.nutzTasks(104).map((t) => t.act); st.day = 130; o.nutzTag(130); return [alltag, faellig, o.acts().length]; }));
  expect(r[0]).toBe(0); expect(r[1]).toContain('nrunde'); expect(r[2]).toBeGreaterThanOrEqual(8);
});
test('Hühner anschaffen: Platz antippen, ziehen, bauen, einziehen, Runde machen', async ({ page }) => {
  const err = await open(page, { raffer: 4 }); await page.evaluate(() => window.__api.uiMode('cozy'));
  await page.evaluate(() => window.__api.tx((o) => o.nutzDialog())); await page.click('[data-nt=huhn]'); await page.click('[data-x=go]');
  const r = await page.evaluate(() => window.__api.tx((o) => { const L = o.GARD.lawn; for (let x = -L.w / 2 + 1; x < L.w / 2; x += 0.3) for (let z = -L.d / 2 + 1; z < L.d / 2; z += 0.3) { const q = o.nutzNahe('huhn', x, z); if (q) { const g = o.nutzZieh('huhn', q, q.x + 3, q.z + 0.2), h = o.nutzZieh('huhn', q, q.x - 3, q.z - 0.2); return [q, g, h]; } } return null; }));
  expect(r[0].b).toBeGreaterThanOrEqual(2); expect(Math.max(r[1] ? r[1].b : 0, r[2] ? r[2].b : 0)).toBeGreaterThanOrEqual(r[0].b);
  expect(await page.evaluate((q) => window.__api.cmd('stall', Object.assign({ k: 'huhn' }, q)), r[0])).toBe(true);
  expect(await page.evaluate(() => window.__api.gard('build').k)).toBe('stall');
  await page.evaluate(() => window.__api.tx((o) => o.buildFinish()));
  expect(await page.evaluate(() => window.__api.tx((o) => [o.nutzVon('huhn').tiere.length >= 3, !!window.__st.goals.nt_huhn]))).toEqual([true, true]);
  await page.evaluate(() => { window.__st.day += 3; }); await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.nutzTasks(Math.floor(window.__st.day)).map((t) => t.act)))).toContain('nrunde');
  const eier = await page.evaluate(() => window.__api.tx((o) => { const n = o.nutzLiegt('ei'); o.nutzRundeZeigen(); return [n, o.nutzVorrat('ei'), o.nutzLucke(Math.floor(window.__st.day))]; })); expect(eier[1]).toBe(eier[0]); expect(eier[2]).toBe(0);
  await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.NHERDE.huhn.t.filter((t) => t.m.visible).length))).toBeGreaterThanOrEqual(3);
  await page.evaluate(() => window.__api.objOpen('nutz_huhn')); await page.click('#objMenu [data-o=nherde], [data-o=nherde]'); await page.fill('[data-nn="0"]', 'Mathilde'); await page.press('[data-nn="0"]', 'Tab');
  expect(await page.evaluate(() => window.__api.tx((o) => o.nutzVon('huhn').tiere[0].n))).toBe('Mathilde'); expect(err).toEqual([]);
});
const MITBIENEN = REGIONEN.filter((k) => !['is', 'xoc'].includes(k)); // Island hält statt Bienen einen Hummelkasten, in Amerika gibt es 1490 keine Honigbienen
test('Bienen: Honig nach Pflege und Region, Bestäubung, Schwarm wird zweites Volk, kein Volk stirbt', async () => {
  for (const [region, von, bis] of jeRegion({ sued: [12, 40], lig: [15, 45], jp: [2, 10], nyc: [12, 45] }, MITBIENEN)) {
    const p = rechner(region === 'sued' ? {} : { region }); await p.evaluate(setzen, { k: 'biene', runde: 0 });
    const r = await p.evaluate(() => window.__api.tx((o) => { const faul = [o.nutzVorrat('honig'), Math.min(...o.sim().nutz.biene.V.slice(1))]; o.nutzFuell(1, 366); o.neuRechnen(); return [...faul, o.nutzVorrat('honig'), o.sim().nutz.biene.V[366]]; }));
    expect(r[0]).toBe(0); expect(r[1], region).toBeGreaterThan(1); expect(r[2], region).toBeGreaterThan(von); expect(r[2], region).toBeLessThan(bis);
  }
  const p = rechner(), frucht = () => window.__api.tx((o) => { const h = o.ernte(); return (h.Q || 0) + (h.R || 0); });
  await p.evaluate(() => window.__api.tx((o) => { o.acts().length = 0; window.__st.day = 366; o.neuRechnen(); })); const ohne = await p.evaluate(frucht);
  await p.evaluate(setzen, { k: 'biene', runde: 0 }); expect(await p.evaluate(frucht)).toBeGreaterThan(ohne);
  const s = await p.evaluate(() => window.__api.tx((o) => { let d = 0; for (let i = 0; i < 12 && !d; i++) { window.__st.year += 1; o.neuRechnen(); d = o.sim().nutz.biene.schwarm; } window.__st.day = d; o.neuRechnen(); const da = o.schwarmJetzt(d); o.acts().push({ t: 'nschwarm', b: 'biene', d, y: window.__st.year }); o.neuRechnen(); return [da, o.schwarmJetzt(d), o.NUTZ.biene.jahr1(o.GARD.nutz[0], o.sim().nutz.biene).kol]; }));
  expect(s).toEqual([true, false, 2]);
});
test('Laufenten: Beet nach dem Führen fast ohne Schnecken, nasse Beete leiden', async () => {
  const p = rechner({ region: 'jp' }), mehr = []; for (let d = 100; d < 290; d += 13) ['I', 'II'].forEach((b, i) => mehr.push({ t: 'nfuehr', b, d: d + i }));
  await p.evaluate(setzen, { k: 'ente', tiere: 2, mehr }); const r = await p.evaluate(() => window.__api.tx((o) => [o.nutzVorrat('entenei') / 2, o.sim().nutzEv.length, o.nutzWarum('ente')])); expect(r[0]).toBeGreaterThan(80); expect(r[0]).toBeLessThan(180); expect(r[1]).toBeGreaterThan(0);
  const q = rechner(); expect(await q.evaluate(() => window.__api.tx((o) => { delete o.GARD.pond; window.__st.t0 = [window.__st.year - 2, 100]; return o.nutzWarum('ente'); }))).toContain('Teich');
});
test('Schafe: Weide wird kahl und erholt sich nach dem Umstecken, Wolle nach Futter, Rindenschutz am Baum', async () => {
  const p = rechner(); await p.evaluate(setzen, { k: 'schaf', tiere: 2 }); const g = () => window.__api.tx((o) => { const E = o.sim().nutz.schaf; return [E.gras[121], E.gras[135], E.kond[160]]; });
  const kahl = await p.evaluate(g); expect(kahl[1]).toBeLessThan(0.15); expect(kahl[0]).toBeGreaterThan(0.7);
  await p.evaluate(setzen, { k: 'schaf', tiere: 2, mehr: [128, 134, 140, 146, 152, 158].map((d) => ({ t: 'nweide', b: 'schaf', d })).concat([{ t: 'nschur', b: 'schaf', d: 160 }, { t: 'nwolle', b: 'I', d: 170 }]) });
  const gut = await p.evaluate(g); expect(gut[1]).toBeGreaterThan(0.5); expect(gut[2]).toBeGreaterThan(kahl[2]); const w = await p.evaluate(() => window.__api.tx((o) => o.nutzVorrat('wolle'))); expect(w).toBeGreaterThan(1.3); expect(w).toBeLessThan(2.4);
  const obst = () => window.__api.tx((o) => o.TSIM[o.GARD.trees[0].id].grp.reduce((x, q) => x + q.kg, 0));
  await p.evaluate(() => window.__api.tx((o) => { const t = o.GARD.trees[0]; o.GARD.nutz[0].x = t.x; o.GARD.nutz[0].z = t.z; o.neuRechnen(); })); const nackt = await p.evaluate(obst);
  await p.evaluate(() => window.__api.tx((o) => { window.__api.cmd('rinde', o.GARD.trees[0].id, true); })); expect(await p.evaluate(obst)).toBeGreaterThan(nackt);
});
test('Ziegen: Milch wird Käse, Käse reift, Ausreißer richten weniger an, wenn man sie lockt', async () => {
  const p = rechner({ region: 'lig' }); await p.evaluate(setzen, { k: 'ziege', tiere: 2, runde: 1, mehr: [100, 104, 108, 112].map((d) => ({ t: 'nkaese', b: 'ziege', d })) });
  const r = await p.evaluate(() => window.__api.tx((o) => { const E = o.sim().nutz.ziege.waren, s = (A, d) => Array.from(A.slice(0, d + 1)).reduce((x, y) => x + y, 0); return [s(E.kaese.geholt, 113), s(E.reif.geholt, 113), s(E.kaese.geholt, 200), s(E.reif.geholt, 200), Math.min(...Array.from({ length: 366 }, (_, d) => s(E.milch.geholt, d)))]; }));
  expect(r[0]).toBeCloseTo(2); expect(r[1]).toBe(0); expect(r[2]).toBeCloseTo(0); expect(r[3]).toBeCloseTo(1.6); expect(r[4]).toBeGreaterThan(-0.01);
  await p.evaluate(setzen, { k: 'ziege', tiere: 2, runde: 0 }); const a = await p.evaluate(() => window.__api.tx((o) => { const n = o.sim().nutzEv.length, L = o.sim().nutz.ziege.aus; L.forEach(([d]) => o.acts().push({ t: 'nlock', b: 'ziege', d, y: window.__st.year })); o.neuRechnen(); return [L.length, n, o.sim().nutzEv.length]; })); expect(a[0]).toBeGreaterThan(3); expect(a[2]).toBeLessThan(a[1]);
});
test('Seidenraupen: vier Wochen bis zum Kokon, wenig Laub gibt wenig Seide, Tuch verbraucht Faden', async () => {
  const p = rechner({ region: 'jp' }), lies = () => window.__api.tx((o) => [o.nutzVorrat('seide'), o.sim().nutz.seide.zucht[0].ende]), mehr = [{ t: 'nraupe', b: 'seide', d: 130 }, { t: 'nkokon', b: 'seide', d: 160 }];
  await p.evaluate(setzen, { k: 'seide', runde: 2, mehr }); const gut = await p.evaluate(lies); expect(gut[1]).toBe(158); expect(gut[0]).toBeGreaterThan(48); expect(gut[0]).toBeLessThanOrEqual(70);
  await p.evaluate(setzen, { k: 'seide', runde: 0, mehr }); expect((await p.evaluate(lies))[0]).toBeLessThan(gut[0] * 0.75);
  await p.evaluate(setzen, { k: 'seide', runde: 2, mehr: mehr.concat([{ t: 'nschal', b: 'seide', d: 170 }]) }); expect((await p.evaluate(lies))[0]).toBeCloseTo(gut[0] - 40);
});
test('Neu laden und Jahreswechsel: jede Art in jeder Region kommt gut ins nächste Jahr', async () => {
  for (const [region, arten] of [['sued', ['huhn', 'biene', 'schaf']], ['sued', ['ente']], ['lig', ['ziege', 'biene', 'huhn']], ['jp', ['seide', 'ente', 'biene']]]) {
    let p = rechner(region === 'sued' ? {} : { region });
    const y0 = await p.evaluate((A) => window.__api.tx((o) => { const s = window.__st; if (A.includes('ente') && !o.GARD.pond) window.__api.cmd('pond', { x: 0, z: 0, size: 'mittel', kind: 'natur' }); o.GARD.nutz = A.map((k, i) => o.sanNutzEins({ k, x: -4 + i * 4, z: 2, b: o.NUTZ[k].start[0], t: o.NUTZ[k].start[1], y: s.year, d: 100 })); o.acts().length = 0; s.day = 100; o.neuRechnen(); window.__api.save(); return s.year; }), arten);
    for (let j = 1; j <= 2; j++) {
      p = p.neuLaden(() => {}); await p.evaluate(() => window.__api.tx((o) => { const s = window.__st; o.nutzFuell(Math.floor(s.day), 366); s.day = 366; o.neuRechnen(); }));
      await p.evaluate(() => window.__api.newYear(true)); p = p.neuLaden(() => {});
      const r = await p.evaluate(() => window.__api.tx((o) => [window.__st.year, o.GARD.nutz.map((q) => q.k), !!o.sim().nutz, Object.keys((window.__st.yrs[window.__st.year - 1] || {}).nutz || {}).length]));
      expect(r[0], region).toBe(y0 + j); expect(r[1]).toEqual(arten); expect(r[2]).toBe(true); expect(r[3], region + ' ' + arten).toBeGreaterThan(0);
    }
  }
});
test('Gewürfelte Startgärten lassen Platz für das erste Gehege', async () => {
  for (const [region, arten] of [['sued', ['schaf']], ['lig', ['huhn', 'ziege']], ['jp', ['huhn', 'ente']]]) {
    const p = rechner({ region }); await p.evaluate(() => { window.__api.save(); });
    for (const z of [37, 777, 1147]) {
      const g = JSON.parse(await p.evaluate((z) => window.__api.tx((o) => JSON.stringify(o.wuerfeln(z))), z)), q = p.neuLaden((s) => { const G = s.beds ? s : Object.values(s).find((x) => x && x.beds && x.lawn); Object.assign(G, g, { nutz: [] }); });
      const r = await q.evaluate((A) => window.__api.tx((o) => [o.GARD.lawn.w, o.GARD.beds[0].x, A.filter((k) => !o.nutzFindet(k))]), arten); expect(r, region + ' ' + z).toEqual([g.lawn.w, g.beds[0].x, []]);
    }
  }
});
// Jeder Knopf jeder Art einmal gedrückt, dazu Aufgaben, Menü und Fenster
for (const [region, arten] of [['sued', ['biene', 'ente', 'schaf']], ['lig', ['ziege', 'biene']], ['jp', ['seide', 'ente']]]) test('Knöpfe und Aufgaben ohne Fehler: ' + region, async ({ page }) => {
  const err = await open(page, { startgarten: true, before: async (q) => { if (region !== 'sued') await q.addInitScript((r) => { if (!localStorage.getItem('wachstum-profil')) localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: r, st: {} })); }, region); } });
  await page.evaluate(() => window.__api.uiMode('cozy'));
  for (const k of arten) {
    const r = await page.evaluate((k) => window.__api.tx((o) => {
      const st = window.__st, S = o.NUTZ[k], getan = new Set(); st.t0 = [st.year - 1, 100]; if (k === 'ente' && !o.GARD.pond) window.__api.cmd('pond', { x: 2.2, z: 2.6, size: 'mittel', kind: 'natur' });
      let q = null; const L = o.GARD.lawn; for (let x = 1 - L.w / 2; x < L.w / 2 && !q; x += 0.4) for (let z = 1 - L.d / 2; z < L.d / 2 && !q; z += 0.4) q = o.nutzNahe(k, x, z); if (!q) return 'kein Platz';
      o.GARD.nutz = [o.sanNutzEins(Object.assign({ k, y: st.year - 1, d: 100 }, q))]; o.acts().length = 0; o.neuRechnen();
      let lastActs = -1;
      for (let d = 95; d <= 270; d += 1) { st.day = d; const o1 = o.nutzVon(k); if (d % 2) o.nutzRunde(true); if (d === 95 || d === 270 || d % 7 === 0 || o.acts().length !== lastActs) { o.neuRechnen(); lastActs = o.acts().length; } o.NMENU[k].lage(o1, d); if (o.NMENU[k].tag) o.NMENU[k].tag(o1, d); o.nutzTasks(d).forEach((t) => { getan.add(t.act); o.nutzTun(t); }); o.NMENU[k].knoepfe(o.nutzVon(k), d).filter((b) => b && b[2]).forEach(([a]) => { if (a === 'nfuehr') return; getan.add(a); o.NMENU[k].tun(a, o.nutzVon(k)); }); const dl = document.querySelector('dialog[open]'); if (dl) { const b = dl.querySelector('[data-wb]'); if (b) b.click(); else dl.close(); } }
      o.nutzHerdeDialog(k); return { getan: [...getan].sort(), ziele: Object.keys(st.goals).filter((g) => g.startsWith('nt_')) };
    }), k);
    const soll = { biene: ['nfutter', 'nhonig', 'nmilben', 'nraum'], ente: ['nfuehr'], schaf: ['nschur', 'nstrick', 'nweide', 'nwolle'], ziege: ['nkaese'], seide: ['nkokon', 'nlaub', 'nraupe', 'nschal', 'nlampe'] }[k]; soll.forEach((a) => expect(r.getan, region + ' ' + k).toContain(a)); expect(r.ziele.length).toBeGreaterThan(0);
    await expect(page.locator('dialog[open] h2').first()).toBeVisible(); await page.evaluate(() => document.querySelector('dialog[open]').close()); await page.evaluate((k) => window.__api.objOpen('nutz_' + k), k);
  }
  expect(err).toEqual([]);
});
test('Tor am Gehege: zu, wenn alle drin sind; offen, solange ein Tier draußen ist', async () => {
  const p = rechner({}); await p.evaluate(setzen, { k: 'ente', tag: 160 });
  const r = await p.evaluate(() => window.__E(`(() => { const o = GARD.nutz[0], soll = {}; nutzBaue(); const H = nutzHerde(o); H.t.forEach((P) => { P.x = o.x; P.z = o.z; P.m.visible = true; }); const lies = () => { nutzTore((k, L, s) => { soll[k] = s; }, () => false); return soll.nente; }; const zu = lies(); H.t[0].x = o.x + 4; return [!!nutzG.children[0].userData.tor, zu, lies()]; })()`));
  expect(r).toEqual([true, 0, 1]);
});

test('Kaninchen: Grünfutter einmal am Tag macht zahm, im Winter gibt es keins, der Mist kommt auf den Kompost (I15)', async () => {
  const p = rechner(), mist = () => p.evaluate(() => window.__E('SIM.heap.mat[366]')), leer = (await p.evaluate(() => window.__E('ACTS.length = 0; st.day = 366; runSim(); 0')), await mist());
  await p.evaluate(setzen, { k: 'kaninchen' }); expect(await mist()).toBeGreaterThan(leer + 20);
  const r = await p.evaluate(() => window.__E("(() => { for (let d = 130; d < 130 + KANIN.zahm; d++) { st.day = d; CMD.act('ngruen', 'kaninchen'); } const o = [gruenZahl(), gruenNein(st.day)]; WX.tmax[dI(340)] = 2; return o.concat(gruenNein(340)); })()"));
  expect(r[0]).toBe(8); expect(r[1]).toContain('schon'); expect(r[2]).toContain('Heu');
});

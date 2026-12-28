// Etappe Y: Hält das Spiel eine Region aus, die es nicht kennt? Vier ausgedachte Regionen (pruefregionen.js) laufen ein Jahr durch.
// Fällt eine neue Lücke auf, bekommt sie hier einen Test.
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { open } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN, PRUEF, einbauen } = require('./pruefregionen');

for (const region of PRUEF) test('Prüfregion ' + region + ': ein Jahr, alle Fenster, Jahreswechsel, Neuladen', async () => {
  const p = rechner({ region });
  const r = await p.evaluate(() => window.__api.tx((o) => {
    const s = window.__st, out = [];
    for (let d = 1; d <= 366; d += 5) { s.day = d; try { window.__api.urgent(); o.refresh(true); } catch (e) { out.push('Tag ' + d + ': ' + e.message); break; } }
    for (const f of ['landDialog', 'waldDialog', 'nutzDialog', 'gastDialog', 'kompostDialog', 'tankDialog', 'zonenDialog', 'haltDialog', 'naturBuch']) try { o[f](); } catch (e) { out.push(f + ': ' + e.message); }
    return { k: window.__api.region().k, out, kg: Object.values(o.ernte()).every((v) => Number.isFinite(v) && v >= 0), y: s.year };
  }));
  expect(r).toMatchObject({ k: region, out: [], kg: true });
  await p.evaluate(() => { window.__api.newYear(true); window.__api.save(); });
  const lies = () => window.__api.tx((o) => [window.__api.region().k, window.__st.year, o.GARD.beds.map((b) => [b.id, b.x, b.z]), o.GARD.trees.length]), vor = await p.evaluate(lies);
  expect(vor[1]).toBe(r.y + 1); expect(await p.neuLaden(() => {}).evaluate(lies)).toEqual(vor);
});

// jede echte Region als eigener Test, damit CI sie parallel über Shards/Worker verteilen kann
const webglHtml = () => einbauen(fs.readFileSync(path.join(__dirname, '..', 'prototype', 'index.html'), 'utf8'));
for (const region of REGIONEN) test('Region ' + region + ' (mit echter Grafik) zeichnet Garten, Haus und Figur ohne Fehler', async ({ page }) => {
  const html = webglHtml();
  await page.route(/index\.html/, (r) => r.fulfill({ contentType: 'text/html', body: html }));
  await page.addInitScript((k) => localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: k, st: {} })), region);
  const err = await open(page, { grafik: true, startgarten: true, path: process.env.PW_PORT ? `http://localhost:${process.env.PW_PORT}/index.html` : 'http://localhost:4173/index.html' });
  const r = await page.evaluate(() => [200, 15].map((d) => { window.__st.day = d; window.__api.tx((o) => o.refresh(true)); return window.__api.renderInfo(); }));
  expect(await page.evaluate(() => window.__api.region().k)).toBe(region);
  r.forEach((q) => expect(JSON.stringify(q), region).toMatch(/[1-9]\d{2,}/)); expect(err, region).toEqual([]);
});
test('Jede Prüfregion zeichnet Garten, Haus und Figur ohne Fehler', async ({ browser }) => {
  const html = webglHtml();
  for (const region of PRUEF) { // eigener Speicher je Region: beim Verlassen schreibt das Spiel sein Profil
    const c = await browser.newContext({ serviceWorkers: 'block' }), page = await c.newPage();
    await page.route(/index\.html/, (r) => r.fulfill({ contentType: 'text/html', body: html }));
    await page.addInitScript((k) => localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: k, st: {} })), region);
    const err = await open(page, { grafik: false, startgarten: true, path: process.env.PW_PORT ? `http://localhost:${process.env.PW_PORT}/index.html` : 'http://localhost:4173/index.html' });
    const r = await page.evaluate(() => [200, 15].map((d) => { window.__st.day = d; window.__api.tx((o) => o.refresh(true)); return window.__api.renderInfo(); }));
    expect(await page.evaluate(() => window.__api.region().k)).toBe(region);
    r.forEach((q) => expect(JSON.stringify(q), region).toMatch(/[1-9]\d{2,}/)); expect(err, region).toEqual([]);
    await c.close();
  }
});

test('Neues an einer Stelle: Kultur mit fremdem Buchstaben, Baum, Hecke, Vogel und Möbel (Y6)', async () => {
  const p = rechner({ region: 'prtropen' });
  const stand = () => window.__api.tx((o) => { const s = window.__st; s.day = 280; o.neuRechnen(); const G = o.GARD; return { ä: o.ernte()['ä'] || 0, zeile: o.BEDS[0].cells.map((c) => c.ch).join(''), baum: G.trees.map((t) => t.art).includes('pruefbaum'), hecke: G.hedges.map((h) => h.k), deko: G.deko.map((d) => d.k || d.art) }; });
  const vor = await p.evaluate(() => window.__api.tx((o) => { const G = JSON.parse(JSON.stringify(o.GARD)); const B = G.beds[0]; delete B.cells; delete B.nx; delete B.nz; B.rows = ['ääää', 'ääää']; G.trees = [Object.assign({}, G.trees[0], { art: 'pruefbaum', v: undefined, ul: undefined })]; G.hedges = [{ s: 'N', k: 'pruefhecke' }]; o.gardSet(G); o.buildGrid(); o.neuRechnen(); window.__api.urgent(); o.naturBuch(); window.__api.save(); return 'ääääääää'; }));
  const a = await p.evaluate(stand), b = await p.neuLaden(() => {}).evaluate(stand);
  expect(a).toMatchObject({ zeile: vor, baum: true, hecke: ['pruefhecke'] }); expect(a.ä).toBeGreaterThan(0.5); expect(b).toEqual(a);
  expect(await p.evaluate(() => window.__E("[nmK('ä'), COL['ä'], KULTKEY.test('ä'), !!CROP['ä'], CANDS.includes('ä'), ORDALL.includes('ä'), BIRDX.pruefvogel.n, DEKO_KAT.pruefbank.n, GETC.voegel.pruefvogel.body]"))).toEqual(['Prüfknolle', expect.stringMatching(/^#[0-9a-f]{6}$/), true, true, true, true, 'Prüfvogel', 'Prüfbank', expect.stringMatching(/^#[0-9a-f]{6}$/)]);
});

// Prüfregionen mit gemischten Bausteinen (pruefregionen.js): Terrasse mit Veranda und Bach, Haus im Norden mit Mauern ringsum, alles unter Glas
test('Gelände aus Bausteinen: jede Mischung hat ihre Wirkung, neues Land kommt auf jeder Seite dazu (Y4)', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => {
    const G = () => o.GARD, s = window.__st, k = (v) => Math.round(v * 100) / 100; o.gardSet(o.wuerfeln(7)); s.day = 150; window.__E('applyGarden(false)');
    const tr = o.terrasse(), v = o.veranda(), m = o.bachMitte(), wz = o.wegZ(), oben = tr ? tr.zEdge - 1 : 0, b0 = o.BEDS[0], w0 = k(o.WX.tmin[100]), hk = b0.huelle ? o.hNacht(b0, 100) > 0 : false;
    const out = { ebene: tr ? k(o.terraceY(3, oben)) : 0, veranda: v ? k(o.terraceY(v.x0 + 1, (v.z0 + v.z1) / 2)) : 0, unten: !(tr && v) || v.z0 > tr.zEdge, bach: !!o.GEL.bach && o.gelSperre(o.bachX(wz + 1.5), wz + 1.5, o.gelKey()), bruecke: !!o.GEL.bach && !o.gelSperre(m, wz, o.gelKey()), obenTrocken: !tr || !o.imBach(m, oben, 0), glas: hk, haus: o.hausWand().map((q) => q.slice(0, 4).map(k)) };
    const lage = () => G().beds.map((b) => [k(b.x - G().beds[0].x), k(b.z - G().beds[0].z)]), L0 = k(G().lawn.w) + 'x' + k(G().lawn.d), l0 = JSON.stringify(lage()), p0 = [G().beds[0].x + G().lawn.w / 2, G().beds[0].z + G().lawn.d / 2];
    s.t0 = [s.year - 1, 100]; for (let i = 0; i < 4; i++) { window.__api.cmd('land'); o.buildFinish(); }
    const p1 = [G().beds[0].x + G().lawn.w / 2, G().beds[0].z + G().lawn.d / 2];
    return Object.assign(out, { vor: L0, nach: k(G().lawn.w) + 'x' + k(G().lawn.d), fest: JSON.stringify(lage()) === l0, versatz: [k(p1[0] - p0[0]), k(p1[1] - p0[1])], frei: o.BEDS.every((b) => o.gelBeet(b.x, b.z, b.w / 2, b.d / 2)) });
  }));
  const [t, s, p] = await Promise.all(['prtropen', 'prsued', 'prpolar'].map(lies)); // versatz: so weit rückt das erste Beet vom West- und Nordrand ab
  expect(t).toMatchObject({ ebene: 0.5, veranda: 0.4, unten: true, bach: true, bruecke: true, obenTrocken: true, glas: false, fest: true, versatz: [0, 6], frei: true });
  expect(s).toMatchObject({ ebene: 0, veranda: 0, bach: true, bruecke: true, glas: false, fest: true, versatz: [0, 0], frei: true }); expect(s.haus[0][1]).toBe(s.haus[0][3]);
  expect(p).toMatchObject({ ebene: 0, veranda: 0, bach: false, glas: true, fest: true, versatz: [6, 0], frei: true }); expect(p.haus[0][0]).toBe(p.haus[0][2]); expect(p.haus[0][0]).toBeGreaterThan(0);
  for (const r of [t, s, p]) expect(r.nach).not.toBe(r.vor);
});

// Y2: derselbe Garten in vier Klimazonen. Im Freien am Polarkreis wird nichts Wärmeliebendes reif, unter Glas schon.
const FREI = { prpolar: 'gelaende: { terrasse: { y: 0.5, d: 2.6 } }' };
const jahr = (region, felder) => rechner({ region, felder }).evaluate(() => window.__api.tx((o) => {
  const E = window.__E; window.__st.day = 366; o.neuRechnen(); const T = E("cells.flatMap((c) => c.plan).find((q) => q.k === 'T')");
  return { e: o.ernte(), reif: E('fmt(' + Math.min(365, T.m) + ')'), tag: T.m, jz: [15, 110, 200, 345].map((d) => E('season(' + d + ')')), warm: E('[15, 200].map((d) => monVal(climNow().tx, d))'), sonne: E('[sunriseH(172), sunsetH(172), sunriseH(355), sunsetH(355), mittag()]'), nord: E('Math.abs(sunAt(172, mittag()).az % (2 * Math.PI)) < 0.01'), datum: [E('fmt(1)'), E('wdOf(2026, 200)'), E('jahrT(2026)'), E('monG(MONL, 0)')], winter: Array.from({ length: 53 }, (_, i) => E('nTasks(' + (1 + 7 * i) + ')')).flat().map((t) => t.t).filter((t) => /Winter|Frost|Eisheilig/.test(t)) };
}));
test('Klima überall richtig: zu kühl reift nicht, unter Glas schon, die Winterzwiebel wächst (Y2)', async () => {
  const [frei, glas, lig] = await Promise.all([jahr('prpolar', FREI), jahr('prpolar'), jahr('lig')]);
  for (const k of ['T', 'Y', 'e', 'Ol', 'Zi']) expect(frei.e[k] || 0, k).toBeLessThan(0.05);
  expect(frei.e.Z).toBeGreaterThan(0.05); expect(glas.e.T).toBeGreaterThan(2); expect(glas.e.Ol || 0).toBeLessThan(0.05); expect(lig.e.T).toBeGreaterThan(2);
  const [auf, unter] = frei.sonne; expect(unter - auf).toBeGreaterThan(19); expect(frei.sonne[3] - frei.sonne[2]).toBeLessThan(5);
});
test('Südhalbkugel: Das Gartenjahr beginnt im Juli, Tomaten reifen im Januar, mittags steht die Sonne im Norden (Y2)', async () => {
  const r = await jahr('prsued');
  expect(r.datum).toEqual(['1. Jul', 'Sa', '2026/27', 'Juli']); expect(r.warm[1]).toBeGreaterThan(r.warm[0] + 8); expect(r.nord).toBe(true);
  expect(r.e.T).toBeGreaterThan(2); expect(r.reif).toMatch(/Jan|Feb/); expect(r.jz).toEqual(['Winter', 'Frühling', 'Sommer', 'Herbst']);
  // Datum hin und zurück, Monate in Texten, gemessenes Wetter vom 1. Juli bis 30. Juni
  const d = await rechner({ region: 'prsued' }).evaluate(() => [1, 184, 185, 365].map((q) => [window.__E('plIso(' + q + ')'), window.__E("doyIso(plIso(" + q + "))"), window.__E('Math.round(fromM(mFrac(' + q + ')))')]).concat([[window.__E("mj('von November bis März')")]]));
  expect(d).toEqual([['2026-07-01', 1, 1], ['2026-12-31', 184, 184], ['2027-01-01', 185, 185], ['2027-06-30', 365, 365], ['von Mai bis September']]);
});
test('Tropen: Regen- und Trockenzeit statt Winter, zwei Regenzeiten aus dem Klima, das Paket geht vor (Y2)', async () => {
  const r = await jahr('prtropen'); expect(r.jz.every((q) => /zeit$/.test(q))).toBe(true); expect(new Set(r.jz).size).toBe(2); expect(r.e.T).toBeGreaterThan(2);
  expect(r.winter).toEqual([]);
  const lies = (felder) => rechner({ region: 'prtropen', felder }).evaluate(() => [window.__E('regenAlle()'), window.__E('regenBaender()'), window.__E("[1, 366].map((d) => seasonAt(d))")]);
  const [L, B, S] = await lies(); expect(L).toHaveLength(2); L.forEach(([a, b]) => expect(b - a).toBeGreaterThan(30)); expect(B[0][0]).toBe(1); expect(B[B.length - 1][1]).toBe(366); expect(S).not.toContain('win');
  expect((await lies({ prtropen: 'seas: { regenVon: 300, regenBis: 60 }' }))[0]).toEqual([[300, 60]]);
});
test('Sonne nach Ortszeit: In Japan geht sie im Winter vor fünf unter, in Süddeutschland bleibt alles wie es war (Y2)', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__E('[sunsetH(355), mittag(), sunSamples(172).length]')), [jp, sued] = await Promise.all([lies('jp'), lies('sued')]);
  expect(jp[0]).toBeLessThan(17); expect(jp[1]).toBeCloseTo(11.6, 1); expect(sued[1]).toBeCloseTo(13.33, 2); expect(sued[0]).toBeGreaterThan(17);
});

// prleer hat nichts davon: Hütte, Regenspeicher, Kompost, Bäume, Hecken, Katzen, Haustiere, Rasen, Strom, Hahn (Y5)
test('Nichts ist selbstverständlich: Was fehlt, bietet das Spiel nicht an und nennt den Grund (Y5)', async () => {
  const r = await rechner({ region: 'prleer' }).evaluate(() => window.__api.tx((o) => {
    const s = window.__st, E = window.__E; s.day = 200; o.neuRechnen(); o.refresh(true);
    const bau = E('bauenItems()'), alle = bau.flatMap((g) => g[1].filter(Boolean)), fehlt = E('fehltHier()');
    return { hatHierNicht: bau.some((g) => g[0] === 'Gibt es hier nicht'), gruende: fehlt.map((q) => q[1]), angebot: alle.filter((q) => !q[3]).map((q) => q[0]).join('|'), ziele: E('GOALS.filter(([k]) => ZIELBRAUCHT[k] && !GIBT[ZIELBRAUCHT[k]]).length'), tut: E("tutWeg('take').concat(tutWeg('fresh')).map((q) => q.k)"),
      aufgaben: Array.from({ length: 73 }, (_, i) => E('nTasks(' + (1 + 5 * i) + ')')).flat().map((t) => t.t).filter((t) => /Kompost|Tonne|Gießen|Katze|Obstbaum/.test(t)), voll: E('SIM.cat.length + SIM.tank.reduce((a, b) => a + b, 0) + heapLeft(200)'), kiste: E('SHN().n'), sperre: E('blockers().length') };
  }));
  expect(r.hatHierNicht).toBe(false); expect(r.gruende).toHaveLength(10); expect(r.gruende).toContain('Kein Kompost.');
  expect(r.angebot).not.toMatch(/Kompost|speicher|tonne|baum|Hecke|Schuppen|ausbauen/i); expect(r).toMatchObject({ ziele: 0, aufgaben: [], voll: 0, kiste: 'Werkzeugkiste' });
  expect(r.tut).not.toContain('kompost'); expect(r.tut).not.toContain('giessen'); expect(r.tut.length).toBeGreaterThan(3);
});

// Jedes darf auch einzeln fehlen, in einer Region, die sonst alles hat
test('Einzeln weggelassen: Speicher, Kompost, Katzen, Hütte, Bäume, Tiere (Y5)', async () => {
  const da = [];
  for (const f of ["tanks: []", "komposte: []", "cats: []", "shedStyle: 'kiste', tanks: ['ring']", "trees: []", "hedges: []", "haltbar: undefined", "pets: { arten: [], start: [], def: {}, names: {} }"]) try {
    await rechner({ region: 'prsued', felder: { prsued: f } }).evaluate(() => window.__api.tx((o) => { for (const d of [15, 105, 200, 300]) { window.__st.day = d; o.neuRechnen(); o.refresh(true); window.__api.urgent(); } window.__E('perches(); blockers(); bauenItems()'); for (const q of ['kompostDialog', 'tankDialog', 'haltDialog', 'naturBuch']) o[q](); }));
  } catch (e) { da.push(f + ': ' + e.message); }
  expect(da).toEqual([]);
});

test('Zeit (E33): Ort und Jahr zusammen entscheiden, was es gibt; gezeigt wird das Jahr der Region', async () => {
  const lies = (region, felder) => rechner({ region, felder }).evaluate(() => { const E = window.__E, g = (i) => E('gabEs')(i); return { jahr: E('jahrT(st.year)'), T: g('kult:T'), folie: g('huelle:tunnel'), kohl: g('kult:K'), formen: Object.keys(E('FORM')).filter((k) => E('formFrei')(k)), tank: E('tankFrei')('ibc'), hut: E("zeitKleid('hat', CHR.hat)"), wahl: E('chrHatsNow()'), roboter: g('robo:maeher') }; });
  const alt = await lies('prsued', { prsued: "jahr: 1300, welt: 'mitteleuropa'" }), heute = await lies('prsued', { prsued: "jahr: 2026, welt: 'mitteleuropa'" });
  expect([alt.jahr, alt.T, alt.folie, alt.kohl, alt.formen, alt.tank, alt.roboter]).toEqual(['1300/01', false, false, false, [], false, false]);
  expect(alt.hut).not.toContain('basecap'); expect(alt.wahl).not.toContain('basecap'); expect(alt.wahl).toContain('stroh'); // auch der Editor zeigt nur, was es gab
  expect([heute.jahr, heute.T, heute.folie, heute.roboter]).toEqual(['2026/27', true, true, true]); expect(heute.formen.length).toBeGreaterThan(1);
  // Xochimilco 1490: Eine Figur aus einem anderen Garten legt ab, was es dort nicht gab
  const x = await rechner({ region: 'xoc' }).evaluate(() => window.__api.tx((o) => { const E = (s) => window.__E(s), c = E("kleidZeit({ glasses: 'rund', hat: 'basecap', topArt: 'pulli', pants: 'schlag', over: 'mantel' }, REG.chr.def)");
    return { c, brillen: E("zeitKleid('glasses', Object.keys(PUP_KAT.glasses.items))"), matte: E("dekoFree(DEKO_KAT.holzbank)") !== undefined && E("gabEs('deko:holzbank')"), wuerfel: Array.from({ length: 40 }, () => E('chrRandom()')).filter((q) => q.glasses && q.glasses !== 'keine').length, vlies: E('VLIES') }; }));
  expect(x.c).toMatchObject({ glasses: 'keine', topArt: 'hemd', pants: 'rock' }); expect(x.c.hat).not.toBe('basecap'); expect(x.brillen).toEqual(['keine']); expect([x.matte, x.wuerfel]).toEqual([true, 0]);
  expect(x.vlies).toBe('Rohrgeflecht');
});

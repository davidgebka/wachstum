// Etappe Y: Hält das Spiel eine Region aus, die es nicht kennt? Vier ausgedachte Regionen (pruefregionen.js) laufen ein Jahr durch.
// Was heute noch nicht geht, steht mit der Nummer seines Pakets in einer Liste, die genau stimmen muss: Eine neue Lücke fällt
// sofort auf, und wer eine schließt, streicht sie hier.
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

test('Prüfregionen im Browser: Garten, Haus und Figur werden ohne Fehler gezeichnet', async ({ browser }) => {
  const html = einbauen(fs.readFileSync(path.join(__dirname, '..', 'prototype', 'index.html'), 'utf8'));
  for (const region of PRUEF) { // eigener Speicher je Region: beim Verlassen schreibt das Spiel sein Profil
    const c = await browser.newContext({ serviceWorkers: 'block' }), page = await c.newPage();
    await page.route(/index\.html/, (r) => r.fulfill({ contentType: 'text/html', body: html }));
    await page.addInitScript((k) => localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: k, st: {} })), region);
    const err = await open(page, { startgarten: true, path: process.env.PW_PORT ? `http://localhost:${process.env.PW_PORT}/index.html` : 'http://localhost:4173/index.html' });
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

test('Bekannte Lücken: Klima und Jahreslauf (Y2)', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => { window.__st.day = 366; o.neuRechnen(); const e = o.ernte(), P = o.cells.flatMap((c) => c.plan).filter((q) => q.k === 'T'); return { T: e.T || 0, Ol: e.Ol || 0, reif: P.length ? P[0].m : 0 }; }));
  const [polar, sued] = await Promise.all(['prpolar', 'prsued'].map(lies)), da = [];
  if (polar.T > 0.5) da.push('Polarkreis: Tomaten reifen im Freien');
  if (polar.Ol > 0.5) da.push('Polarkreis: Oliven reifen');
  if (sued.T > 0.5 && sued.reif > 120 && sued.reif < 305) da.push('Südhalbkugel: Tomaten reifen im Winter');
  expect(da).toEqual(['Polarkreis: Tomaten reifen im Freien', 'Polarkreis: Oliven reifen', 'Südhalbkugel: Tomaten reifen im Winter']);
});

// prleer hat nichts davon: Hütte, Regenspeicher, Kompost, Bäume, Hecken, Katzen, Haustiere, Rasen, Strom, Hahn (Y5)
test('Nichts ist selbstverständlich: Was fehlt, bietet das Spiel nicht an und nennt den Grund (Y5)', async () => {
  const r = await rechner({ region: 'prleer' }).evaluate(() => window.__api.tx((o) => {
    const s = window.__st, E = window.__E; s.day = 200; o.neuRechnen(); o.refresh(true);
    const bau = E('bauenItems()'), alle = bau.flatMap((g) => g[1].filter(Boolean)), hier = bau.find((g) => g[0] === 'Gibt es hier nicht');
    return { gruende: hier[1].map((q) => q[1]), zu: hier[1].every((q) => q[3]), angebot: alle.filter((q) => !q[3]).map((q) => q[0]).join('|'), ziele: E('GOALS.filter(([k]) => ZIELBRAUCHT[k] && !GIBT[ZIELBRAUCHT[k]]).length'), tut: E("tutWeg('take').concat(tutWeg('fresh')).map((q) => q.k)"),
      aufgaben: Array.from({ length: 73 }, (_, i) => E('nTasks(' + (1 + 5 * i) + ')')).flat().map((t) => t.t).filter((t) => /Kompost|Tonne|Gießen|Katze|Obstbaum/.test(t)), voll: E('SIM.cat.length + SIM.tank.reduce((a, b) => a + b, 0) + heapLeft(200)'), kiste: E('SHN().n'), sperre: E('blockers().length') };
  }));
  expect(r.gruende).toHaveLength(10); expect(r.gruende).toContain('Gesperrt: Kein Kompost.'); expect(r.zu).toBe(true);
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

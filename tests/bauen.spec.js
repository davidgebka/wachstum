// Bauen und Umsetzen: Hütte, Möbel, Lichterkette, Teich, Hecke, Beete
const { test, expect } = require('@playwright/test');
const { open, openCozy, inRegion, gaertnern, rueckgaengig, ruhe, startTake, tapFor, bauen } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN, jeRegion } = require('./pruefregionen');

const freeSpot = (page, size) => page.evaluate((size) => window.__api.tx((o) => { const L = o.GARD.lawn, out = []; for (let x = -L.w / 2; x <= L.w / 2; x += 0.25) for (let z = -L.d / 2; z <= L.d / 2; z += 0.25) { const s = o.pondSpotAt(x, z - 0.2, size); if (s) out.push(s); } return out; }), size);

test('Umsetzen: Beet, Baum und Schuppen wandern samt Drehung, Rückgängig stellt sie zurück', async () => {
  const r = await rechner({}).evaluate(() => {
    const E = window.__E, C = E('CMD'), G = () => E('GARD'), out = [], ort = (o) => [o.x, o.z];
    const b = G().beds[0].id, b0 = ort(G().beds[0]); C.bedMove(b, b0[0] + 0.2, b0[1]); out.push(G().beds.find((q) => q.id === b).x !== b0[0]); E('undo')(); out.push(JSON.stringify(ort(G().beds.find((q) => q.id === b))) === JSON.stringify(b0));
    const t = G().trees[0].id, t0 = ort(G().trees[0]); C.treeMove(t, t0[0] + 0.3, t0[1]); out.push(G().trees.find((q) => q.id === t).x !== t0[0]); E('undo')(); out.push(JSON.stringify(ort(G().trees.find((q) => q.id === t))) === JSON.stringify(t0));
    C.shedMove({ x: G().shed.x, z: G().shed.z, rot: 90 }); out.push(G().shed.rot === 90, E('shedHalb()[0]') === E('SHED.d / 2')); E('undo')(); out.push(!G().shed.rot); return out;
  });
  expect(r).toEqual(Array(7).fill(true));
});

test('Lichterkette: der Schuppen wird versetzt und gedreht, das Kettenende hängt am neuen Befestigungspunkt', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api; A.cmd('power', undefined);
    A.tx((o) => { const k = JSON.parse(JSON.stringify(o.kitOf())); k.solar = 2; o.GARD.shed.kit = k; });
    A.tx((o) => { const P = o.GARD.power || (o.GARD.power = {}); P.on = Object.assign({}, P.on, { lights: true }); });
    const sx = A.tx((o) => [o.GARD.shed.x, o.GARD.shed.z]);
    const e0 = A.lightsEnds();
    A.shedTo(sx[0] + 1.3, sx[1] - 0.9, 0);
    const e1 = A.lightsEnds();
    A.shedTo(sx[0] + 1.3, sx[1] - 0.9, 90);
    const e2 = A.lightsEnds();
    return { sx, e0, e1, e2 };
  });
  expect(r.e0).not.toBeNull();
  // verschoben: beide Enden wandern um denselben Versatz mit
  expect(r.e1[0][0] - r.e0[0][0]).toBeCloseTo(1.3, 1); expect(r.e1[0][2] - r.e0[0][2]).toBeCloseTo(-0.9, 1);
  expect(r.e1[1][0] - r.e0[1][0]).toBeCloseTo(1.3, 1);
  // gedreht um 90 Grad: die Kette läuft nun entlang z statt entlang x
  expect(Math.abs(r.e1[1][0] - r.e1[0][0])).toBeGreaterThan(0.5);
  expect(Math.abs(r.e2[1][2] - r.e2[0][2])).toBeGreaterThan(0.5); expect(Math.abs(r.e2[1][0] - r.e2[0][0])).toBeLessThan(0.1);
});

test('Deko-Katalog zeigt alle Einträge und respektiert R8-Freischaltung', async ({ page }) => {
  await openCozy(page);
  await page.evaluate(() => window.__api.open('deko'));
  await expect(page.locator('#dlgT')).toContainText('Gartenausstattung');
  expect(await page.locator('.dekoCard').count()).toBeGreaterThanOrEqual(4);
  // Standardteile frei
  await expect(page.locator('[data-dk="plastikstuhl"]')).toBeEnabled();
  await expect(page.locator('[data-dk="holzbank"]')).toBeEnabled();
});

test('Bank umsetzen: steht danach auf dem Boden, keine Reste der Markierung, Abbauen lässt sich zurücknehmen', async ({ page }) => {
  await inRegion(page, 'lig');
  const errors = await open(page);
  await gaertnern(page, 150);
  const r = await page.evaluate(() => window.__api.tx((o) => {
    o.GARD.deko = [{ id: 'b1', k: 'holzbank', x: 0, z: -2, y: 0.34, r: 1 }]; o.updDeko();
    const L = o.GARD.lawn; let p = null; for (let z = L.d / 2 - 0.6; z > -1 && !p; z -= 0.1) for (let x = -1.5; x < 1.6 && !p; x += 0.1) p = o.dekoSpotAt(x, z, 'holzbank');
    o.dekoPlaceStart('holzbank', 'b1'); const tp = o.treePlace(); tp.pick = p; o.tpBuild();
    const vor = { fl: o.tpG.children.filter((m) => m.geometry && m.geometry.type === 'CircleGeometry').length, alt: o.dekoMeshes.get('b1').visible };
    o.treePlaceGo(); const m = o.dekoMeshes.get('b1');
    return { p, vor, y: m.position.y, boden: o.terraceY(p.x, p.z), sicht: m.visible, rest: o.tpG.children.length, da: Math.hypot(m.position.x - p.x, m.position.z - p.z) };
  }));
  expect(r.p).not.toBeNull(); expect(r.vor).toEqual({ fl: 0, alt: false });
  expect(r.y).toBe(r.boden); expect(r.sicht).toBe(true); expect(r.rest).toBe(0); expect(r.da).toBeLessThan(0.01);
  await page.evaluate(() => window.__api.tx((o) => o.openDekoObj('b1')));
  await page.click('#objMenu [data-o=ddel]');
  expect(await page.evaluate(() => window.__api.tx((o) => (o.GARD.deko || []).length))).toBe(0);
  await rueckgaengig(page);
  const w = await page.evaluate(() => window.__api.tx((o) => { const m = o.dekoMeshes.get('b1'); return m && [m.position.x, m.position.y, m.position.z]; }));
  expect(w).toEqual([r.p.x, r.boden, r.p.z]);
  expect(errors).toEqual([]);
});

test('Schuppen: Fenster schließt nach „Bauen“, Gerüst umfasst den geplanten Schuppen, Kiste wandert mit, keine doppelten Farben', async ({ page }) => {
  const errors = await open(page);
  await gaertnern(page, 150);
  await page.evaluate(() => window.__api.tx((o) => o.shedKitDialog('farbe')));
  const doppelt = await page.evaluate(() => { const o = {}; document.querySelectorAll('#kitOpts .sw').forEach((b) => { (o[b.dataset.c] = o[b.dataset.c] || []).push(b.style.getPropertyValue('--c').toLowerCase()); }); return Object.entries(o).map(([k, v]) => [k, v.length, new Set(v).size, document.querySelectorAll('#kitOpts .sw[data-c=' + k + '][aria-pressed=true]').length]); });
  expect(doppelt.length).toBe(4); for (const [k, n, m, an] of doppelt) { expect(m, k).toBe(n); expect(n, k).toBeGreaterThan(1); expect(an, k).toBe(1); }
  await page.click('#kitTabs [data-v=form]');
  await page.click('#kitOpts [data-k=size]:not([disabled])[aria-pressed=false]');
  await page.click('#kitPlan [data-b=go]');
  await expect(page.locator('#dlg')).toBeHidden();
  await expect(page.locator('#toast')).toContainText('Umbau am Schuppen');
  await ruhe(page);
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const Q = o.buildG.children.find((c) => c.userData.geruest), b = new THREE.Box3().setFromObject(Q), s = new THREE.Box3().setFromObject(o.shedG), P = o.SHEDSIZE[o.GARD.build.kit.size];
    const rel = () => [o.crate.position.x - o.SHED.x, o.crate.position.z - o.SHED.z], k0 = rel();
    return { b: [b.max.x - b.min.x, b.max.z - b.min.z, b.max.y], s: [s.max.x - s.min.x, s.max.y], P: [P.w, P.d], k0 };
  }));
  expect(r.b[0]).toBeGreaterThan(r.P[0]); expect(r.b[1]).toBeGreaterThan(r.P[1]); expect(r.b[2]).toBeGreaterThan(r.s[1]);
  await page.evaluate(() => window.__api.tx((o) => { o.GARD.shed.x -= 1; o.placeProps(); }));
  await ruhe(page);
  const k1 = await page.evaluate(() => window.__api.tx((o) => [o.crate.position.x - o.SHED.x, o.crate.position.z - o.SHED.z]));
  expect(k1[0]).toBeCloseTo(r.k0[0], 5); expect(k1[1]).toBeCloseTo(r.k0[1], 5);
  expect(errors).toEqual([]);
});

test('Lichterkette: Anker je Region, Länge und Durchhang begrenzt, alte Spielstände und gefällter Baum', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => {
    const L = o.ankerListe(), paare = L.flatMap((a) => L.filter((b) => o.ankerOk(a, b)).map((b) => [a.p.distanceTo(b.p), o.lightsSag(a, b)]));
    const ende = (l) => o.lightsAnker(l).map((x) => x.k);
    return { orte: [...new Set(L.map((x) => x.k))].sort(), n: paare.length, lang: Math.max(...paare.map((p) => p[0])), kurz: Math.min(...paare.map((p) => p[0])), sag: Math.max(...paare.map((p) => p[1])),
      altS: o.sanPower({ lights: { where: 'schuppen' } }).lights, altB: ende(o.sanPower({ lights: { where: 'baum' } }).lights), neu: o.sanPower({ lights: { a: 'pfosten:0', b: 'pfosten:1' } }).lights, weg: ende({ a: 'dach:kl', b: 'baum:gibtsnicht' }), quatsch: o.sanPower({ lights: { a: '<b>', b: 'x' } }).lights.a };
  }));
  const [sued, lig, jp] = await Promise.all(['sued', 'lig', 'jp'].map(lies));
  expect(sued.orte).toEqual(['baum', 'dach', 'pfosten']); expect(jp.orte).toEqual(['baum', 'dach', 'pfosten']);
  expect(lig.orte).toEqual(['baum', 'dach', 'mauer', 'pergola', 'pfosten']);
  for (const r of [sued, lig, jp]) {
    expect(r.n).toBeGreaterThan(4); expect(r.lang).toBeLessThanOrEqual(14); expect(r.kurz).toBeGreaterThanOrEqual(1.2); expect(r.sag).toBeLessThanOrEqual(0.45);
    expect(r.altS).toMatchObject({ a: 'dach:kl', b: 'dach:kr' }); expect(r.altB).toEqual(['dach', 'baum']); expect(r.neu).toMatchObject({ a: 'pfosten:0', b: 'pfosten:1' });
    expect(r.weg).toEqual(['dach', 'dach']); expect(r.quatsch).toBe('dach:kl');
  }
});

test('Hütte und Kompost: jede Region eigene Bauart, jede Kombination baubar, Kompost ändert nur das Aussehen', async () => {
  const lies = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => {
    const k0 = o.kitOf(), feh = []; let n = 0; const T = THREE;
    Object.keys(o.SHEDSTIL).filter((k) => !o.SHEDSTIL[k].haus).forEach((stil) => ['klein', 'gross'].forEach((size) => ['holz', 'blech', 'stein'].forEach((wall) => ['sattel', 'pult', 'flach'].forEach((roof) => [['einzel', 'klein', 0], ['doppel', 'gross', 2]].forEach(([door, win, solar]) => {
      const G = new T.Group(), r = o.shedBuild(G, Object.assign({}, k0, { stil, size, wall, roof, door, win, solar })), b = new T.Box3().setFromObject(G), w = [b.min.x, b.max.x, b.min.y, b.max.y, b.min.z, b.max.z]; n++;
      if (!w.every(Number.isFinite) || b.min.y < -0.2 || b.max.y > 4 || G.userData.solar.length !== solar || !G.children.some((m) => m.userData.winGlow) || !(r.top > r.H - 0.2)) feh.push([stil, size, wall, roof, door, w.map((x) => +x.toFixed(2)), r.top, r.H].join()); o.teileWeg(G); })))));
    const vor = JSON.stringify([...o.SIM.tank]); window.__api.cmd('kompArt', Object.keys(o.KOMPART).find((k) => k !== o.kompArtK())); return { stil: o.stilOf(k0), komp: o.kompArtK(), gleich: vor === JSON.stringify([...o.SIM.tank]), n, feh };
  }));
  const R = await Promise.all(REGIONEN.map(lies)), stil = jeRegion({ sued: ['gartenhaus'], lig: ['rustico'], jp: ['engawa'], is: ['kiste'], nyc: ['kiste'], xoc: ['xacalli'] });
  expect(R.map((r) => r.stil)).toEqual(stil.map((q) => q[1]));
  for (const r of R) { if (!['kiste', 'xacalli'].includes(r.stil)) expect(r.feh).toEqual([]); expect(r.n).toBe(108); expect(r.gleich).toBe(true); } // Werkzeugkiste und Strohhütte: andere Bauarten stehen hier nicht zur Wahl
});

test('Gelbe Bank: 160 × 25 cm, Sitzhöhe 48 cm, zum Sitzen da; Landschildkröte ab Jahr 2 auch anderswo; Kronen verschieden', async () => {
  const r = await rechner({ speicher: { 'wachstum-profil': JSON.stringify({ v: 1, reg: 'jp', st: {}, stufen: true, unlocks: { allFree: false, items: {} } }) } }).evaluate(() => window.__api.tx((o) => {
    const G = new THREE.Group(), T = o.bauTeile(G); o.MOEBEL.gelbebank(T, '#f4c030'); T.fertig(); const b = new THREE.Box3().setFromObject(G);
    const ok = window.__api.cmd('dekoAdd', 'gelbebank', 0.2, 3.2, 0), d = o.GARD.deko.find((x) => x.k === 'gelbebank'), sitz = !!(d && o.dekoSitz(d)), y1 = window.__api.cmd('petAdd', 'schildkroete'); window.__st.year++; const y2 = window.__api.cmd('petAdd', 'schildkroete');
    return { mass: [b.max.x - b.min.x, b.max.y, b.max.z - b.min.z], ok: ok !== false, sitz, y1, y2, n: o.GARD.pets.map((p) => p.n), kronen: Object.values(o.OBST).map((a) => a.krone), da: Object.values(o.OBST).every((a) => o.KRONE[a.krone]) }; }));
  expect(r.mass[0]).toBeCloseTo(1.6, 1); expect(r.mass[1]).toBeCloseTo(0.48, 2); expect(r.mass[2]).toBeCloseTo(0.25, 1);
  expect(r).toMatchObject({ ok: true, sitz: true, y1: false, y2: true, da: true }); expect(r.n).toContain('Kame'); expect(new Set(r.kronen).size).toBe(r.kronen.length);
});

test('Veranda: ersetzt in Japan den Schuppen, sitzt fest am Haus, sammelt Regen vom Hausdach und lässt sich in jeder Form bauen', async () => {
  const r = await rechner({ region: 'jp' }).evaluate(() => window.__api.tx((o) => {
    const A = window.__api, feh = [], x0 = o.GARD.shed.x, dach = [], len = [];
    ['klein', 'mittel', 'gross'].forEach((size) => ['kawara', 'holz', 'well', 'trapez'].forEach((cover) => ['einfach', 'doppel'].forEach((door) => ['kein', 'klein', 'gross'].forEach((win) => {
      const G = new THREE.Group(), q = o.shedBuild(G, Object.assign({}, o.kitOf(), { size, cover, door, win, solar: 2 })), b = new THREE.Box3().setFromObject(G);
      if (b.min.y < -0.2 || b.max.y > 3.2 || G.userData.solar.length !== 2 || !(q.top > q.H)) feh.push([size, cover, door, win, b.min.y, b.max.y].join()); o.teileWeg(G); }))));
    ['klein', 'gross'].forEach((size) => { A.cmd('shedKit', Object.assign({}, o.kitOf(), { size })); const v = o.veranda(); len.push(v.len); dach.push(o.shedDim().area); if (Math.abs(o.GARD.shed.z - (v.z0 + v.z1) / 2) > 0.01 || v.z0 < -0.2 - o.GARD.lawn.d / 2 + 1.2) feh.push('Lage ' + size); });
    A.cmd('shedKit', Object.assign({}, o.kitOf(), { stil: 'naya' })); A.cmd('shedMove', { x: 2, z: 2 });
    return { feh, len, dach, stil: o.stilOf(o.kitOf()), x0, x: o.GARD.shed.x, bank: o.terraceY(...o.shedW(1, 0.2)) }; }));
  expect(r.feh).toEqual([]); expect(r.len[0]).toBe(4); expect(r.len[1]).toBeGreaterThan(6); expect(r.dach[1]).toBeGreaterThan(r.dach[0]);
  expect(r.stil).toBe('engawa'); expect(r.x).toBe(r.x0); expect(r.bank).toBeCloseTo(0.32, 3);
});

test('Bauen: ein flacher Katalog mit Suche und Filter stellt eine Bank direkt auf', async ({ page }) => {
  const errors = await open(page); await page.evaluate(() => { window.__api.uiMode('cozy'); window.__api.open('bauen'); });
  const da = page.locator('#secPlant [data-bg]:visible'), alle = await da.count(); expect(alle).toBeGreaterThan(20);
  await page.click('[data-bf="Möbel & Deko"]'); expect(await da.count()).toBeLessThan(alle); await page.fill('#bauSuch', 'xyz'); await expect(page.locator('#bauLeer')).toBeVisible();
  await page.fill('#bauSuch', 'holzbank'); await expect(da).toHaveCount(1); await da.click(); await expect(page.locator('#placeBar')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Vorschau im Baukasten: geht die Grafik verloren, kommt sie von selbst wieder', async ({ page }) => {
  await open(page, { grafik: true }); await page.evaluate(() => { window.__api.uiMode('cozy'); window.__api.open('shedKit'); });
  const cv = page.locator('#shedPrev'); await expect(cv).toBeVisible(); await cv.evaluate((c) => { window.__alt = c; const g = c.getContext('webgl2') || c.getContext('webgl'); g.getExtension('WEBGL_lose_context').loseContext(); });
  await expect.poll(() => cv.evaluate((c) => c !== window.__alt)).toBe(true); await expect(cv).toBeVisible();
  await expect.poll(() => cv.evaluate((c) => { const g = c.getContext('webgl2') || c.getContext('webgl'); return !!g && !g.isContextLost(); })).toBe(true);
});

test('Teich anlegen über den Schuppen: Art und Größe wählen, Platz antippen, anlegen', async ({ page }) => {
  const errors = await startTake(page);
  const spots = await freeSpot(page, 'klein');
  expect(spots.length).toBeGreaterThan(3);
  // über das Schuppenmenü
  await page.evaluate(() => { window.__st.day = 110; window.__st.follow = false; });
  await ruhe(page);
  const sh = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await tapFor(page, sh.x, sh.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=bauen]');
  await page.locator('#secPlant .tourPick button', { hasText: 'Teich anlegen' }).click();
  await page.click('#dlg [data-pk=fisch]');
  await page.click('#dlg [data-ps=klein]');
  await page.click('#dlg [data-x=pondGo]');
  await expect(page.locator('#placeBar')).toBeVisible();
  expect(await page.evaluate(() => window.__st.speed)).toBe(0);
  const s = spots[Math.floor(spots.length / 2)], xy = await page.evaluate((s) => window.__api.xyOf(s.x, s.z), s);
  await page.mouse.click(xy.x, xy.y);
  await expect(page.locator('#placeGo')).toHaveText('Hier anlegen');
  await page.click('#placeGo');
  const p = await page.evaluate(() => window.__api.tx((o) => o.GARD.pond));
  expect(p.kind).toBe('fisch'); expect(p.size).toBe('klein');
  expect(Math.hypot(p.x - s.x, p.z - s.z)).toBeLessThan(0.5);
  // die Figur läuft um den Teich herum, der Platz ist belegt
  expect(await page.evaluate(() => window.__api.tx((o) => o.gridFree(o.GARD.pond.x, o.GARD.pond.z)))).toBe(false);
  // Antippen öffnet das Teichmenü mit Füttern (in der Planung, damit die Kamera nicht der Figur folgt)
  await page.evaluate((p) => { window.__api.uiMode('plan'); window.__anim({ tx: p.x, tz: p.z, ty: 0, el: 85 }); }, p);
  await ruhe(page);
  await ruhe(page);
  await tapFor(page, p.x, p.z, 0.013, 'Fischteich');
  await expect(page.locator('#objMenu')).toContainText('Fischteich');
  await page.click('#objMenu [data-o=pfeed]');
  expect(await page.evaluate(() => JSON.parse(window.__api.modelData()).acts.filter((e) => e.t === 'fishfeed').length)).toBe(1);
  expect(errors).toEqual([]);
});

test('Mehrere Teiche: jeder mit eigenen Tieren und Algen, Frösche trotz Goldfischen nebenan, höchstens drei, Löschen und Laden lassen die anderen in Ruhe', async () => {
  const p = rechner(), r = await p.jetzt((q) => window.__E(q), `(() => { const o = {}; st.day = 60; CMD.pond(null); let F = null; for (let x = -6; x < 6 && !F; x += 0.25) for (let z = -4; z < 6 && !F; z += 0.25) F = pondSpotAt(x, z, 'klein'); CMD.pond({ x: F.x, z: F.z, size: 'klein', kind: 'fisch' }); o.fisch = (st.year += 2, pondAmph(200)); CMD.pond({ x: -2.2, z: 2.6, size: 'klein', kind: 'natur' }, 'neu'); st.year += 2; o.beide = pondAmph(200);
    o.platz = [!!pondSpotAt(F.x, F.z, 'klein', 'neu'), !!pondSpotAt(F.x, F.z, 'klein', 'pond')]; for (let d = 190; d < 204; d++) { st.day = d; CMD.act('fishfeed', 'pond'); } resim(); o.alg = [pondAlg(GARD.pond, 204) > 0.3, pondAlg(GARD.ponds[0], 204) < 0.1];
    CMD.pond({ x: 2.4, z: 2.6, size: 'klein', kind: 'natur' }, 'neu'); CMD.pond({ x: 4, z: 0, size: 'klein', kind: 'natur' }, 'neu'); o.ids = teiche().map(teichId); CMD.pond(null, 'pond'); o.rest = teiche().map(teichId); window.__api.save(); return o; })()`);
  expect(r.fisch).toBeLessThan(0.2); expect(r.beide).toBe(1); expect(r.platz).toEqual([false, true]); expect(r.alg).toEqual([true, true]); expect(r.ids).toEqual(['pond', 'pond2', 'pond3']); expect(r.rest).toEqual(['pond2', 'pond3']);
  expect(await p.neuLaden().jetzt((q) => window.__E(q), 'teiche().map((q) => [teichId(q), q.x, q.kind])')).toEqual([['pond2', -2.2, 'natur'], ['pond3', 2.4, 'natur']]);
});

test('Naturteich: Frösche ziehen zur Laichzeit ein und fressen Schnecken; Fischteich: zu viel Futter macht grünes Wasser', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, y0 = window.__st.year; window.__st.day = 140;
    A.cmd('pond', { x: -0.3, z: 1.8, size: 'mittel', kind: 'natur' });
    const amph = (y, d) => { window.__st.year = y; return A.tx((o) => o.pondAmph(d)); };
    const a = { now: amph(y0, 200), next: amph(y0 + 1, 100), later: amph(y0 + 2, 100) };
    window.__st.year = y0 + 2; A.sim(); const hN = A.simHash();
    A.cmd('pondKind', 'fisch'); const fish = A.tx((o) => o.pondAmph(200)); const hF = A.simHash();
    // Fischteich: zwei Wochen jeden Tag füttern
    for (let d = 190; d < 204; d++) { window.__st.day = d; A.cmd('act', 'fishfeed', 'pond'); }
    const alg = A.tx((o) => [o.SIM.pond[188], o.SIM.pond[204], o.SIM.pond[250]]);
    return { a, fish, hN, hF, alg };
  });
  expect(r.a.now).toBe(0); // im Mai angelegt: die Laichzeit ist vorbei
  expect(r.a.next).toBe(0.5);
  expect(r.a.later).toBe(1);
  expect(r.fish).toBeLessThan(0.2); // Fische fressen den Laich
  expect(r.hN).not.toBe(r.hF); // weniger Frösche, mehr Schneckenschaden
  expect(r.alg[1]).toBeGreaterThan(0.5);
  expect(r.alg[2]).toBeLessThan(r.alg[1] / 2);
  expect(r.alg[0]).toBeLessThan(0.3);
});

test('Hecke: Art und Seite wählen, Schatten im Lichtmodell, Formschnitt erst nach der Brutzeit', async ({ page }) => {
  const errors = await startTake(page);
  await page.evaluate(() => { window.__st.day = 100; window.__st.follow = false; });
  await ruhe(page);
  const sh = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await tapFor(page, sh.x, sh.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=bauen]');
  await page.locator('#secPlant .tourPick button', { hasText: 'Hecke pflanzen' }).click();
  await page.click('#dlg [data-hk=hainbuche]');
  await page.click('#dlg [data-hs=W]');
  await expect(page.locator('#hedgeShade')).toContainText('abends');
  await page.click('#dlg [data-hs=S]');
  await expect(page.locator('#hedgeShade')).toContainText('Sonne');
  await page.click('#dlg [data-hs=W]');
  await page.click('#dlg [data-x=hedgeGo]');
  const H = await page.evaluate(() => window.__api.tx((o) => o.GARD.hedges));
  expect(H.length).toBe(1); expect(H[0].s).toBe('W'); expect(H[0].k).toBe('hainbuche');
  // drei Jahre später: Die Hecke ist hoch und nimmt Beet I abends Licht
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const rl = () => o.cells.filter((c) => c.b.id === 'I').reduce((s, c) => s + c.rl[172], 0);
    o.st.year += 3; o.st.day = 130; o.resim(); const withH = rl(), h = o.hedgeH(o.GARD.hedges[0], o.st.year, 130);
    const keep = o.GARD.hedges; o.GARD.hedges = undefined; o.resim(); const without = rl(); o.GARD.hedges = keep; o.resim();
    return { withH, without, h };
  }));
  expect(r.h).toBeGreaterThan(1.5);
  expect(r.withH).toBeLessThan(r.without * 0.97);
  // im Mai brüten Vögel: Schneiden ist gesperrt; im Juli geht der Formschnitt und hält die Höhe
  await page.evaluate(() => { window.__api.uiMode('plan'); window.__anim({ tx: -(window.__api.tx((o) => o.GARD.lawn.w)) / 2 - 0.3, tz: -0.2, ty: 0, el: 85 }); });
  await page.waitForTimeout(1500);
  await tapFor(page, -(await page.evaluate(() => window.__api.tx((o) => o.GARD.lawn.w))) / 2 - 0.3, -0.2, 1.6, 'Hainbuchenhecke');
  await expect(page.locator('#objMenu')).toContainText('Brutzeit');
  await expect(page.locator('#objMenu [data-o=hcut]')).toBeDisabled();
  await page.evaluate(() => { window.__st.day = 200; });
  await page.click('#objMenu .omX');
  await ruhe(page);
  await tapFor(page, -(await page.evaluate(() => window.__api.tx((o) => o.GARD.lawn.w))) / 2 - 0.3, -0.2, 1.8, 'Hainbuchenhecke');
  await expect(page.locator('#objMenu [data-o=hcut]')).toBeEnabled();
  await page.click('#objMenu [data-o=hcut]');
  const h2 = await page.evaluate(() => window.__api.tx((o) => o.hedgeH(o.GARD.hedges[0], o.st.year, 260)));
  expect(h2).toBeLessThan(2);
  expect(errors).toEqual([]);
});

test('Schuppen-Baukasten: erst planen, dann bauen; Dachgröße und Eindeckung füllen die Tonne, bleibt nach dem Neuladen', async ({ page }) => {
  const errors = await startTake(page);
  await page.evaluate(() => { window.__st.day = 150; window.__st.follow = false; window.__api.uiMode('plan'); });
  const sh = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await page.evaluate((s) => window.__anim({ tx: s.x, tz: s.z, ty: 0, el: 80 }), sh);
  await ruhe(page);
  await tapFor(page, sh.x, sh.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=shedKit]');
  await expect(page.locator('#shedPrev')).toBeVisible();
  const tank0 = await page.evaluate(() => window.__api.tx((o) => [o.SIM.tank.reduce((a, b) => a + b, 0), o.SHED ? 0 : 0]));
  await page.click('#kitOpts [data-k=roof][data-v=pult]');
  await page.click('#kitTabs [data-v=dach]');
  await page.click('#kitOpts [data-k=cover][data-v=holz]');
  await page.click('#kitOpts [data-k=solar][data-v="2"]');
  await expect(page.locator('#kitInfo')).toContainText('80 %');
  await page.click('#kitTabs [data-v=farbe]');
  await page.click('#kitOpts [data-c=wall][data-v="#3d6597"]');
  // erst ein Plan: der Schuppen bleibt, bis gebaut ist
  expect(await page.evaluate(() => window.__api.tx((o) => (o.GARD.shed.kit || {}).roof || 'sattel'))).toBe('sattel');
  await expect(page.locator('#kitPlan')).toContainText('Arbeitstage');
  await expect(page.locator('#kitPlan')).toContainText('nicht bei Regen');
  await page.click('#kitPlan [data-b=go]');
  await expect(page.locator('#dlg')).toBeHidden(); // Auftrag erteilt: Fenster zu (R2-4.3); der Stand steht beim nächsten Öffnen da
  await page.evaluate(() => window.__api.tx((o) => o.shedKitDialog()));
  await expect(page.locator('#kitPlan')).toContainText('Schritt 1 von');
  const eta = await page.evaluate(() => window.__api.tx((o) => o.buildEta(o.GARD.build)));
  expect(eta).toBeGreaterThan(150); expect(eta).toBeLessThan(200);
  await page.click('#dlg [data-x=close]');
  await tapFor(page, sh.x, sh.z, 1.5, 'Schritt');
  await expect(page.locator('#objMenu [data-o=buildStop]')).toBeVisible();
  await page.evaluate(() => window.__api.tx((o) => 0)); await page.keyboard.press('Escape');
  await page.evaluate((d) => { window.__st.day = d; }, eta);
  await page.waitForFunction(() => window.__api.tx((o) => !o.GARD.build));
  const r = await page.evaluate(() => window.__api.tx((o) => ({ kit: o.GARD.shed.kit, tank: o.SIM.tank.reduce((a, b) => a + b, 0) })));
  expect(r.kit.roof).toBe('pult'); expect(r.kit.cover).toBe('holz'); expect(r.kit.solar).toBe(2); expect(r.kit.col.wall).toBe('#3d6597');
  expect(r.tank).toBeLessThan(tank0[0]); // Holzschindeln saugen etwas auf
  // nach dem Neuladen ist der Schuppen noch derselbe
  await page.evaluate(() => window.__api.save && window.__api.save());
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
  const k2 = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed.kit));
  expect(k2 && k2.roof).toBe('pult');
  expect(errors).toEqual([]);
});

test('Bauen braucht Zeit und Wetter: kein Fundament bei Frost, Werkzeugwand und Werkbank mit Licht helfen, eine Baustelle zur Zeit', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { window.__st.day = 20; window.__st.speed = 0; });
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const k0 = o.kitOf(), big = Object.assign({}, k0, { size: 'gross', wall: 'stein' }), steps = o.kitSteps(k0, big), B = (d, st2) => ({ k: 'kit', kit: big, steps: st2 || steps, y: o.st.year, d });
    const frostOk = (d) => o.WX.tmin[d] > -1 && o.WX.tmax[d] > 3;
    // im Januar: der erste Arbeitstag am Fundament ist ein frostfreier Tag
    const jan = o.buildAt(B(10), 60), firstOk = Array.from({ length: 200 }, (_, i) => i + 10).find(frostOk);
    const eta0 = o.buildEta(B(150));
    window.__api.cmd('ups', { tools: true }); const eta1 = o.buildEta(B(150));
    return { steps: steps.map((s) => s[2]), firstOk, jan, eta0, eta1, colour: o.kitSteps(k0, Object.assign({}, k0, { col: Object.assign({}, k0.col, { wall: '#3d6597' }) })) };
  }));
  expect(r.steps.slice(0, 2)).toEqual(['Fundament', 'Wände']);
  expect(r.colour).toEqual([['dry', 1, 'Streichen']]);
  if (r.firstOk > 60) expect(r.jan.step).toBe(0); // bis dahin kein Frosttag zum Bauen
  expect(r.eta1).toBeLessThanOrEqual(r.eta0); // Werkzeugwand: schneller
  // Werkbank mit Licht: Lampe muss Strom haben
  const lamp = await page.evaluate(() => window.__api.tx((o) => {
    const k0 = o.kitOf(), big = Object.assign({}, k0, { size: 'gross' }), steps = o.kitSteps(k0, big), B = { k: 'kit', kit: big, steps, y: o.st.year, d: 150 };
    window.__api.cmd('ups', { bench: true }); const a = o.buildEta(B);
    window.__api.cmd('shedKit', Object.assign({}, k0, { roof: 'pult', solar: 2 })); const p = JSON.parse(JSON.stringify(o.GARD.power || {})); p.on = Object.assign({}, p.on || {}, { lamp: true });
    window.__api.cmd('power', Object.assign({ order: ['vork', 'drip', 'pump', 'fountain', 'lights', 'lamp'], lights: { where: 'schuppen', col: 'warm', timer: true } }, p));
    return { a, b: o.buildEta(B), lampOk: o.powOk('lamp', 160) };
  }));
  expect(lamp.lampOk).toBe(true);
  expect(lamp.b).toBeLessThan(lamp.a);
  // große Tonne über die Baustelle; solange sie läuft, ist kein zweiter Bau möglich
  await page.evaluate(() => { window.__api.cmd('ups', {}); window.__st.day = 160; window.__api.uiMode('plan'); });
  await page.evaluate(() => window.__api.tx((o) => o.shedKitDialog()));
  await page.click('#kitTabs [data-v=ausbau]');
  await page.click('#kitOpts [data-up=tank500]');
  await expect(page.locator('#dlg')).toBeHidden(); // Fenster zu nach dem Auftrag (R2-4.3)
  await page.evaluate(() => window.__api.tx((o) => o.shedKitDialog('ausbau')));
  await expect(page.locator('#kitOpts [data-up=bench]')).toBeDisabled();
  await expect(page.locator('#kitOpts [data-up=tank500]')).toHaveText('im Bau');
  await page.click('#dlg [data-x=close]');
  expect(await page.evaluate(() => window.__api.tx((o) => o.TANK))).toBe(300);
  const eta = await page.evaluate(() => window.__api.tx((o) => o.buildEta(o.GARD.build)));
  await page.evaluate((d) => { window.__st.day = d; }, eta);
  await page.waitForFunction(() => window.__api.tx((o) => !o.GARD.build));
  expect(await page.evaluate(() => window.__api.tx((o) => [o.TANK, o.GARD.ups.tank500]))).toEqual([500, true]);
  // abbrechen
  await page.evaluate(() => { window.__api.cmd('build', { k: 'up', up: 'bench', on: true, steps: [['any', 2, 'Werkbank']] }); window.__api.cmd('buildStop'); });
  expect(await page.evaluate(() => window.__api.tx((o) => [!!o.GARD.build, !!o.GARD.ups.bench]))).toEqual([false, false]);
  expect(errors).toEqual([]);
});

test('Schatten von Hecke und Schuppen: im Lichtmodell und als Fläche in der Sonnenansicht', async ({ page }) => {
  const errors = await open(page, { grafik: true, path: 'index.html?stil=klassisch' });
  // C3-6: die gemalte Schattenfläche (wallShadow) gibt es nur in klassisch; papier zeichnet die Schattenkarte
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const b = o.BEDS[0], near = o.shedShadeEst(b.x, b.z + b.d / 2 + 0.7).length, far = o.shedShadeEst(b.x, b.z + b.d / 2 + 6).length;
    return { near, far, walls: o.shedWalls().length, sh: o.shadeAt(o.st.year, 172).length };
  }));
  expect(r.near).toBeGreaterThan(0); expect(r.far).toBe(0); expect(r.walls).toBe(4); expect(r.sh).toBeGreaterThanOrEqual(4);
  // Sonnenansicht am Abend mit Westhecke: die Schattenfläche ist zu sehen
  await page.evaluate(() => { window.__api.cmd('hedge', 'W', 'wild'); window.__api.tx((o) => { o.GARD.hedges.forEach((H) => { H.y = o.st.year - 6; }); o.resim(); }); const s = window.__st; s.day = 172; s.sun = true; s.hour = 18; });
  await ruhe(page);
  const vis = await page.evaluate(() => window.__api.tx((o) => [o.wallShadow.visible, o.wallShadow.geometry.attributes.position ? o.wallShadow.geometry.attributes.position.count : 0]));
  expect(vis[0]).toBe(true); expect(vis[1]).toBeGreaterThan(6);
  await page.evaluate(() => { window.__st.sun = false; }); await ruhe(page);
  expect(await page.evaluate(() => window.__api.tx((o) => o.wallShadow.visible))).toBe(false);
  expect(errors).toEqual([]);
});

test('Schuppen umsetzen über das Menü; Werkbank baut Vogelscheuche und Nistkasten', async ({ page }) => {
  test.setTimeout(120000);
  const errors = await startTake(page);
  const spots = await page.evaluate(() => window.__api.tx((o) => { const out = []; for (let x = -4; x <= 4; x += 0.5) for (let z = -2.5; z <= 2.5; z += 0.5) { const s = o.shedSpotAt(x, z); if (s && Math.hypot(s.x - o.GARD.shed.x, s.z - o.GARD.shed.z) > 1.5) out.push(s); } return out; }));
  expect(spots.length).toBeGreaterThan(2);
  await page.evaluate(() => { window.__st.day = 140; window.__st.follow = false; });
  const sh = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await tapFor(page, sh.x, sh.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=shedMove]');
  await expect(page.locator('#placeBar')).toBeVisible();
  const s = spots[0], xy = await page.evaluate((s) => window.__api.xyOf(s.x, s.z), s);
  await page.mouse.click(xy.x, xy.y);
  await expect(page.locator('#placeGo')).toHaveText('Hierher verschieben');
  await expect(page.locator('#placeT')).toContainText(/Schatten|Feldern/);
  await page.click('#placeGo');
  const n = await page.evaluate(() => window.__api.tx((o) => [o.GARD.shed.x, o.GARD.shed.z]));
  expect(Math.hypot(n[0] - s.x, n[1] - s.z)).toBeLessThan(0.3);
  // Werkbank: Vogelscheuche in zwei Tagen, danach aufstellen; Nistkasten hängt fertig am Baum
  await page.evaluate(() => { window.__api.cmd('ups', { bench: true }); window.__api.cmd('craft', 'scare'); });
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.build && o.GARD.build.item))).toBe('scare');
  await page.evaluate(() => { window.__st.day = 145; });
  await page.waitForFunction(() => window.__api.tx((o) => !o.GARD.build), null, { timeout: 90000 });
  expect(await page.evaluate(() => window.__api.tx((o) => [!!o.GARD.build, !!(o.GARD.made && o.GARD.made.scare)]))).toEqual([false, true]);
  const sh2 = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await page.evaluate(() => document.querySelector('#objMenu [data-o=x]') && document.querySelector('#objMenu [data-o=x]').click());
  await tapFor(page, sh2.x, sh2.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=bauen]');
  await page.locator('#secPlant .tourPick button', { hasText: 'Vogelscheuche aufstellen' }).click();
  await expect(page.locator('#placeBar')).toBeVisible(); await page.click('#placeOff'); // fertige Scheuche: gleich zur Platzwahl
  await bauen(page, 'Nistkasten aufhängen'); // mit Werkbank wird er dort gebaut
  await page.evaluate(() => { window.__st.day = 150; });
  await page.waitForFunction(() => window.__api.tx((o) => !o.GARD.build), null, { timeout: 90000 });
  expect(await page.evaluate(() => window.__api.tx((o) => [!!o.GARD.build, o.GARD.nest > 0]))).toEqual([false, true]);
  expect(errors).toEqual([]);
});

test('Neues Beet: an der Ecke ziehen ändert die Größe, das Beet entsteht genau so', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  await page.evaluate(() => { window.__st.year += 0; window.__api.tx((o) => o.ACT.addBed()); });
  await expect(page.locator('#griffe .griff').first()).toBeVisible(); const vor = await page.locator('#placeT').innerText(), n = await page.evaluate(() => window.__api.tx((o) => o.GARD.beds.length));
  const g = page.locator('#griffe .griff'); for (const i of [2, 0]) for (const t of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) { await g.nth(i).focus(); await page.keyboard.press(t); await page.keyboard.press(t); if ((await page.locator('#placeT').innerText()) !== vor) break; }
  const nach = await page.locator('#placeT').innerText(); expect(nach).not.toBe(vor);
  await page.click('#placeGo'); const b = await page.evaluate(() => window.__api.tx((o) => { const q = o.GARD.beds[o.GARD.beds.length - 1]; return [o.GARD.beds.length, q.nx * 0.3, q.nz * 0.3]; }));
  expect(b[0]).toBe(n + 1); const m = nach.match(/([\d,]+)\s×\s([\d,]+)/).slice(1).map((v) => parseFloat(v.replace(',', '.'))); expect(m[0]).toBeCloseTo(b[1], 1); expect(m[1]).toBeCloseTo(b[2], 1);
  expect(errors).toEqual([]);
});

test('Veranda: Eine Länge, die in diesem Garten nie geht, steht nicht zur Wahl', async () => {
  const r = await rechner({ region: 'jp' }).evaluate(() => { const E = window.__E, w = () => E("Object.keys(ENGAWA).filter(verandaJe).join()"); const o = []; [9, 10].forEach((d) => { E(`GARD.land.d = ${d}, 0`); o.push(w()); }); return o; });
  expect(r).toEqual(['klein,mittel', 'klein,mittel,gross']);
});

// Neue Beete so groß wie möglich: Die Figur kommt danach an jedes Beet, im Glashaus ohne durch die Scheibe zu greifen
test('Neue Beete, groß gezogen: jedes Beet bleibt erreichbar, die Figur steht auf der richtigen Seite der Scheibe', async () => {
  for (const { region, w } of REGIONEN.map((k) => ({ region: k, w: rechner({ region: k }) }))) {
    const r = await w.evaluate(() => { const E = window.__E; return E(`(() => {
      const schlecht = [], alle = () => { buildGrid(); return BEDS.filter((b) => ![[b.cells[0]], [b.cells[b.cells.length - 1]]].some(([c]) => { figPlace(null); return walkTo(c.x, c.z, c) && Math.hypot(...(FIG.path.length ? FIG.path[FIG.path.length - 1] : [FIG.x, FIG.z]).map((v, i) => Math.max(0, Math.abs(v - [b.x, b.z][i]) - [b.w, b.d][i] / 2))) < 0.75 && (!FIG.path.length || drinnen(...FIG.path[FIG.path.length - 1]) === drinnen(b.x, b.z)); })).map((b) => b.id); };
      const vorher = alle(); let neu = 0; for (let n = 0; n < 2; n++) {
        const A = pzFuer({ id: '', spec: { id: '' }, nx: 4, nz: 2, gang: GANG }), L = pzListe(A.frei); if (!L.length) break; treePlace = {};
        let p = Object.assign({}, pzVorschlag(L, A), { b: 4 * CELL, t: 2 * CELL }); treePlace = null; p = bedZieh(p, p.x + 5, p.z + 5, [1, 1]); p = bedZieh(p, p.x - 5, p.z - 5, [-1, -1]);
        CMD.bedNew(p.x, p.z, Math.round(p.b / CELL), Math.round(p.t / CELL)); neu++; alle().filter((q) => !vorher.includes(q)).forEach((q) => schlecht.push(q)); }
      return [neu, schlecht]; })()`); });
    expect(r[1], region).toEqual([]); expect(r[0], region).toBeGreaterThan(0);
  }
});

test('Drehen: beim Versetzen wandern die Felder mit, Permakultur-Beete entstehen gedreht, vier Drehungen sind keine', async () => {
  const r = await rechner({}).evaluate(() => { const E = window.__E; return E(`(() => {
    const b = BEDS[0].id, s = () => (packGarden(), specOf(b)), bild = () => JSON.stringify([s().nx, s().nz, s().cells]), v = bild(), [nx, nz] = [s().nx, s().nz]; CMD.bedMove(b, s().x, s().z, 1); const eins = [s().nx, s().nz, bild() !== v]; CMD.bedMove(b, s().x, s().z, 3);
    const o = { nx, nz, eins, vier: bild() === v }; const h = CMD.formBau('huegel', null, 0, 0, 1); o.huegel = [specOf(h).nx, specOf(h).nz]; delete GARD.build; const k = CMD.formBau('keyhole', null, 2, 0, 3); o.r = GARD.build.r; formBauFertig(GARD.build); o.form = specOf(k).form.r; return o; })()`); });
  expect(r.eins).toEqual([r.nz, r.nx, true]); expect(r.vier).toBe(true); expect(r.huegel).toEqual([5, 8]); expect([r.r, r.form]).toEqual([3, 3]);
});

test('Platzwahl beginnt frei: Die alte Meldung verschwindet, eine neue bleibt klein; „R“ dreht das Hügelbeet', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' }); await page.setViewportSize({ width: 1366, height: 820 });
  await page.evaluate(() => { window.__api.tx((o) => { o.toast('Neues Beet angelegt', () => {}, 'Rückgängig', 6000); o.formPlaceStart('huegel'); }); });
  await expect(page.locator('#toast')).not.toHaveClass(/\bon\b/); const t = await page.locator('#placeT').innerText(); await page.keyboard.press('r'); await expect(page.locator('#placeT')).not.toHaveText(t);
  await page.evaluate(() => window.__api.tx((o) => o.toast('Dort passt das Beet nicht hin'))); await expect(page.locator('#toast')).toHaveClass(/\bon\b/);
  expect((await page.locator('#toast').boundingBox()).height).toBeLessThan(120); expect(errors).toEqual([]);
});

test('Verschieben: gedrückt halten und ziehen, im Menü dann ziehen und loslassen, Rückgängig stellt zurück; Festes sagt, warum', async ({ page }) => {
  const errors = await openCozy(page); await page.evaluate(() => { window.__st.speed = 0; window.__st.follow = false; window.__api.tx((o) => o.toastWeg && o.toastWeg()); });
  const bank = () => page.evaluate(() => window.__api.tx((o) => [o.GARD.heap.x, o.GARD.heap.z])), xy = (x, z) => page.evaluate(([x, z]) => window.__api.xyOf(x, z), [x, z]);
  const frei = await page.evaluate(() => window.__api.tx((o) => { const b = o.GARD.heap, A = o.pzFuer('heap'); for (let r = 0.6; r < 3; r += 0.2) for (let i = 0; i < 16; i++) { const x = b.x + r * Math.cos(i * 0.39), z = b.z + r * Math.sin(i * 0.39); if (A.frei(x, z)) return [x, z]; } return null; }));
  await ruhe(page); expect(frei).not.toBeNull(); const a = await bank(), p = await xy(...a), q = await xy(...frei);
  // kurz drücken und ziehen schwenkt nur den Garten; gehalten wandert der Kompost mit und liegt beim Loslassen
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await expect(page.locator('#gl')).toHaveClass(/greif/);
  await page.mouse.move((p.x + q.x) / 2, (p.y + q.y) / 2, { steps: 3 }); await page.mouse.move(q.x, q.y, { steps: 3 }); await page.mouse.up();
  await expect(page.locator('#placeBar')).toBeHidden(); const b = await bank(); expect(Math.hypot(b[0] - frei[0], b[1] - frei[1])).toBeLessThan(0.35); await expect(page.locator('#toast')).toContainText('verschoben');
  await page.locator('#toast button').click(); await expect.poll(bank).toEqual(a);
  // aus dem Menü: das Stück liegt zuerst, wo es steht; ziehen und loslassen setzt es
  await page.evaluate(() => window.__api.tx((o) => o.CMD.scare(o.GARD.lawn.w / 2 - 1.2, 1.4))); const s = await page.evaluate(() => window.__api.tx((o) => [o.GARD.scare.x, o.GARD.scare.z]));
  await page.evaluate(() => { window.__api.objOpen('scare'); }); await page.click('#objMenu [data-o=smove]'); await expect(page.locator('#placeT')).toContainText('Ziehen und loslassen'); await expect(page.locator('#placeGo')).toBeHidden(); await ruhe(page);
  const s0 = await xy(...s), s1 = await xy(s[0] - 0.8, s[1] - 0.2); await page.mouse.move(s0.x, s0.y); await page.mouse.down(); await page.mouse.move(s1.x, s1.y, { steps: 4 }); await page.mouse.up(); await expect(page.locator('#placeBar')).toBeHidden();
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.scare.x))).toBeLessThan(s[0] - 0.4);
  await page.evaluate(() => window.__api.objOpen('tonne')); await expect(page.locator('#objMenu')).toContainText('kommt der Behälter mit'); expect(errors).toEqual([]);
});

// Spieletest 17, Punkt 231: eine Liste für alles Verschiebbare. Wer „Verschieben“ im Menü hat, lässt sich auch ziehen; was fest steht, nennt den Grund
test('Ziehen kennt alles, was ein „Verschieben“ im Menü hat, in jeder Region; Festes nennt den Grund', () => {
  for (const region of REGIONEN) {
    const r = JSON.parse(rechner({ region }).jetzt((s) => window.__E(s), `(() => {
      dekoList().forEach((q) => ensureDekoObj(q.id)); GARD.scare = GARD.scare || { x: 0, z: 0 }; const k = wegArten()[0].k; GARD.wege = GARD.wege || [[k, 0, 0]]; tippPkt = { x: GARD.wege[0][1], z: GARD.wege[0][2] };
      const L = OBJX.map((x) => x.k).concat(['heap', 'tonne', 'shed']), mit = [], fehlt = [], stumm = [];
      L.forEach((k) => { let d = null; try { d = objDef(k); } catch (e) { return; } if (!d) return; const h = k.startsWith('deko:') ? { k: 'deko', ref: k.slice(5) } : { k: 'obj', ref: { k } }, um = (d.a || []).some((a) => /erschieben$/.test(a[1]) && a[2] !== false); if (um) { mit.push(k); if (!schiebFuer(h)) fehlt.push(k); } else if (!schiebFuer(h) && !festGrund(h) && !/^(cat|dog|pcat|fig|schwarm|axolotl|boot|trajinera|pferd)/.test(k)) stumm.push(k); });
      dekoList().forEach((q) => { if (!schiebFuer({ k: 'deko', ref: q.id })) fehlt.push(q.id); });
      const alt = { id: 'W9', k: Object.keys(WALD)[0], x: 0, z: 0, y: st.year - 9, d: 1 }; GARD.wald = [alt]; const gross = [!!schiebFuer({ k: 'baum', ref: 'W9' }), festGrund({ k: 'baum', ref: 'W9' })]; alt.y = st.year; gross.push(!!schiebFuer({ k: 'baum', ref: 'W9' }));
      return JSON.stringify({ n: mit.length, fehlt, stumm, gross }); })()`));
    expect([region, r.fehlt, r.stumm]).toEqual([region, [], []]); expect(r.n).toBeGreaterThan(1); expect(r.gross).toEqual([false, 'Zum Verschieben ist der Baum zu groß.', true]);
  }
});

const zugHelfer = async (page) => {
  await page.evaluate(() => { window.__st.speed = 0; window.__st.follow = false; });
  const E = (f, a) => page.evaluate(({ f, a }) => window.__api.tx((o) => eval('(' + f + ')')(o, a)), { f: f.toString(), a });
  // ein Kübel, der schon einmal angetippt wurde (danach meldet er sich als Objekt „deko:id“), frei im Garten
  const id = await E((o) => { const L = o.GARD.lawn; for (let z = L.d / 2 - 1.2; z > -2; z -= 0.3) for (let x = -L.w / 2 + 2; x < L.w / 2 - 2; x += 0.3) if (o.dekoSpotAt(x, z, 'kuebel', 0) && o.dekoSpotAt(x + 1.2, z, 'kuebel', 0) && o.dekoSpotAt(x + 2, z, 'kuebel', 0)) { const i = o.CMD.dekoAdd('kuebel', x, z, 0); o.openDekoObj(i); document.querySelector("#objMenu [data-o=x]").click(); return i; } return null; });
  expect(id).not.toBeNull(); await ruhe(page);
  const wo = () => E((o, i) => { const q = o.GARD.deko.find((d) => d.id === i); return [q.x, q.z]; }, id), xy = (x, z, y) => page.evaluate(([x, z, y]) => window.__api.xyOf(x, z, y), [x, z, y || 0]), ansicht = () => page.evaluate(() => [window.__st.tx, window.__st.tz].map((v) => Math.round(v * 100) / 100));
  return { E, id, wo, xy, ansicht, greif: () => expect(page.locator('#gl')).toHaveClass(/greif/) };
};

test('Ziehen mit der Maus: sofort schwenkt, gehalten verschiebt, ausgewählt verschiebt sofort; Escape und kein Platz legen zurück', async ({ page }) => {
  const errors = await openCozy(page), { E, id, wo, xy, ansicht, greif } = await zugHelfer(page), a = await wo();
  let p = await xy(a[0], a[1], 0.25), q = await xy(a[0] + 1.2, a[1], 0.25); const m = page.mouse;
  const v0 = await ansicht(); await m.move(p.x, p.y); await m.down(); await m.move(q.x, q.y, { steps: 4 }); await m.up(); expect(await wo()).toEqual(a); expect(await ansicht()).not.toEqual(v0);
  await ruhe(page); p = await xy(a[0], a[1], 0.25); q = await xy(a[0] + 1.2, a[1], 0.25); const v1 = await ansicht();
  await m.move(p.x, p.y); await m.down(); await greif(); await m.move(q.x, q.y, { steps: 4 }); await page.keyboard.press('Escape'); await m.up(); await expect(page.locator('#placeBar')).toBeHidden(); expect(await wo()).toEqual(a);
  await m.move(p.x, p.y); await m.down(); await greif(); await m.move(q.x, q.y, { steps: 4 }); await m.up(); await expect.poll(async () => Math.round(((await wo())[0] - a[0]) * 10) / 10).toBe(1.2); expect(await ansicht()).toEqual(v1);
  // ausgewählt (Menü offen): ohne Warten
  await E((o, i) => o.openDekoObj(i), id); await expect(page.locator('#objMenu')).toBeVisible(); await m.move(q.x, q.y); await m.down(); await m.move(p.x, p.y, { steps: 4 }); await m.up(); await expect.poll(async () => Math.abs((await wo())[0] - a[0]) < 0.15).toBe(true);
  // weit hinaus: kein Platz, zurück mit Grund
  const b = await wo(), r = await xy(b[0], await E((o) => o.GARD.lawn.d / 2 + 2.3)); p = await xy(b[0], b[1], 0.25); await m.move(p.x, p.y); await m.down(); await greif(); await m.move(r.x, r.y, { steps: 6 }); await expect(page.locator('#gl')).toHaveClass(/nein/); await m.up();
  await expect(page.locator('#toast')).toContainText('geht es nicht'); expect(await wo()).toEqual(b); await expect(page.locator('#gl')).not.toHaveClass(/zieht|nein|greif/); expect(await E((o) => !!o.treePlace())).toBe(false); expect(errors).toEqual([]);
});

test.describe('Ziehen mit dem Finger', () => {
  test.use({ viewport: { width: 393, height: 727 }, hasTouch: true, isMobile: true });
  test('Halten und loslassen öffnet das Menü, halten und ziehen verschiebt, sofort ziehen schwenkt, zwei Finger zoomen', async ({ page }) => {
    const errors = await openCozy(page), { wo, xy, ansicht, greif } = await zugHelfer(page), a = await wo(), c = await page.context().newCDPSession(page), pie = page.locator('#pieMenu .pieX');
    const t = (type, ...P) => c.send('Input.dispatchTouchEvent', { type, touchPoints: P.map((p, i) => ({ x: p.x, y: p.y, id: i })) }), zu = async (p, q) => { for (let i = 1; i <= 4; i++) await t('touchMove', { x: p.x + (q.x - p.x) * i / 4, y: p.y + (q.y - p.y) * i / 4 }); };
    let p = await xy(a[0], a[1], 0.25), q = await xy(a[0] + 1.2, a[1], 0.25);
    await t('touchStart', p); await greif(); await expect(pie).toBeHidden(); await t('touchEnd'); await expect(pie).toBeVisible(); await expect(page.locator('#pieMenu')).toContainText('Schieben'); await pie.tap(); await expect(pie).toBeHidden(); expect(await wo()).toEqual(a);
    await t('touchStart', p); await greif(); await zu(p, q); await t('touchEnd'); await expect.poll(async () => Math.abs((await wo())[0] - a[0] - 1.2) < 0.15).toBe(true); await expect(pie).toBeHidden();
    // sofort ziehen: die Ansicht, nicht das Ding
    await ruhe(page); const b = await wo(), v = await ansicht(); p = await xy(b[0], b[1], 0.25); await t('touchStart', p); await zu(p, { x: p.x - 60, y: p.y }); await t('touchEnd'); expect(await wo()).toEqual(b); expect(await ansicht()).not.toEqual(v);
    // ein zweiter Finger während des Ziehens: Es steht wieder, wo es war, und der Garten zoomt
    await ruhe(page); p = await xy(b[0], b[1], 0.25); const z0 = await page.evaluate(() => window.__st.ppm); await t('touchStart', p); await greif(); await zu(p, { x: p.x - 40, y: p.y }); const f1 = { x: p.x - 40, y: p.y }, f2 = { x: p.x + 20, y: p.y - 120 };
    await t('touchStart', f1, f2); await t('touchMove', f1, { x: f2.x + 40, y: f2.y - 90 }); await t('touchMove', f1, { x: f2.x + 60, y: f2.y - 120 }); await t('touchEnd'); expect(await wo()).toEqual(b); expect(await page.evaluate(() => window.__st.ppm)).not.toBe(z0); await expect(page.locator('#placeBar')).toBeHidden(); expect(errors).toEqual([]);
  });
});

test('Eigene Wege: jede Region hat ihre Beläge, sie sperren Beete und Gras, wandern mit neuem Land mit und überstehen das Speichern; die Figur geht darauf', () => {
  for (const region of REGIONEN) {
    const R = rechner({ region }), r = JSON.parse(R.jetzt((s) => window.__E(s), `(() => { buildGrid(); const o = {}, k = wegArten()[0].k, F = wegFeld(); let P = null;
      for (let x = -6; x < 4 && !P; x += 0.4) for (let z = -3; z < 4 && !P; z += 0.4) { const L = Array.from({ length: 6 }, (q, i) => [F.x(F.i(x) + i), F.z(F.j(z))]); if (L.every((p) => wegGeht(p[0], p[1], k)) && L.every((p) => !drinnen(p[0], p[1]) === !drinnen(x, z))) P = L; }
      o.los = CMD.weg(k, P); o.n = GARD.wege.length; const m = P[3], b = { id: 'zz', x: m[0], z: m[1], nx: 4, nz: 2 }; o.beet = bedBlocked(b, null); o.gras = onPath(m[0], m[1]); o.doppelt = CMD.weg(k, P);
      const v = GARD.wege[0].slice(); schieben(-1.5, 0.25); o.mit = Math.abs(GARD.wege[0][1] - v[1] + 1.5) < 0.01 && !!wegAn(v[1] - 1.5, v[2] + 0.25); schieben(1.5, -0.25); save(); return JSON.stringify(o); })()`));
    expect([region, r]).toEqual([region, { los: true, n: 6, beet: true, gras: true, doppelt: false, mit: true }]); R.neuLaden(); expect([region, R.jetzt((s) => window.__E(s), 'GARD.wege.length + (GARD.paths || []).length')]).toEqual([region, R.jetzt((s) => window.__E(s), '6 + (GARD.paths || []).length')]);
  }
  // Umweg über den Weg statt quer über den Rasen
  const auf = JSON.parse(rechner({}).jetzt((s) => window.__E(s), `(() => { GARD.beds = []; GARD.trees = []; GARD.paths = []; applyGarden(false); buildGrid(); const k = wegArten()[0].k, a = [-2.4, 2], b = [2.4, 2], L = []; for (let x = -2.4; x < 2.5; x += 0.4) L.push([x, 1.2]); L.push([-2.4, 1.6], [2.4, 1.6]);
    const los = CMD.weg(k, L), W = astar(nearestFree(...a), nearestFree(...b)); return JSON.stringify([los, W.some((p) => Math.abs(p[1] - 1.2) < 0.25 && Math.abs(p[0]) < 2.3)]); })()`)); expect(auf).toEqual([true, true]);
});

test('Weg malen: ziehen legt Platten, ein Tipp nimmt eine weg; antippen verlängert, verschiebt und nimmt weg', async ({ page }) => {
  const errors = await openCozy(page); await page.evaluate(() => { window.__st.speed = 0; });
  await page.evaluate(() => window.__api.tx((o) => o.wegStart(o.wegArten()[0].k))); await expect(page.locator('#placeT')).toContainText('ziehen'); await expect(page.locator('#placeGo')).toBeHidden(); await ruhe(page);
  const O = await page.evaluate(() => window.__api.tx((o) => { const k = o.wegArten()[0].k; for (let z = 4; z > 0; z -= 0.4) for (let x = -2.8; x < 3; x += 0.4) if ([0, 1, 2, 3, 4].every((i) => o.wegGeht(x + i * 0.4, z, k) && o.wegGeht(x + i * 0.4, z + 0.4, k))) return [x, z]; return null; })); const xy = (i, j) => page.evaluate(([x, z]) => window.__api.xyOf(x, z), [O[0] + i * 0.4, O[1] + (j || 0) * 0.4]);
  const a = await xy(0), b = await xy(4); await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 3 }); await page.mouse.up(); await expect(page.locator('#placeT')).toContainText('2,0 m');
  await page.mouse.click(b.x, b.y); await expect(page.locator('#placeT')).toContainText('1,6 m'); await page.click('#placeGo'); const n = () => page.evaluate(() => window.__api.tx((o) => (o.GARD.wege || []).length)); expect(await n()).toBe(4);
  await ruhe(page); const c = await xy(1); await page.mouse.click(c.x, c.y); await expect(page.locator('#objMenu')).toContainText('1,6 m'); await page.click('#objMenu [data-o=wegUm]'); await ruhe(page);
  const d = await xy(1), e = await xy(1, 1); await page.mouse.move(d.x, d.y); await page.mouse.down(); await page.mouse.move(e.x, e.y, { steps: 4 }); await page.mouse.up(); await expect(page.locator('#placeBar')).toBeHidden();
  expect(await page.evaluate(([x, z]) => window.__api.tx((o) => [!!o.wegAn(x, z), !!o.wegAn(x, z + 0.4)]), O)).toEqual([false, true]);
  await ruhe(page); const f = await xy(1, 1); await page.mouse.click(f.x, f.y); await page.click('#objMenu [data-o=wegAb]'); expect(await n()).toBe(0); await rueckgaengig(page); expect(await n()).toBe(4); expect(errors).toEqual([]);
});

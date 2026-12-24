// Etappe F0b (docs/archiv/roadmap-bis-v0.45.md): Fehler aus Runde 2, je Punkt ein Test. Nummern wie in der Roadmap.
const { test, expect } = require('@playwright/test');
const { open, stufe, rueckgaengig } = require('./helpers');
const { rechner } = require('./rechnen');
const { EIGENE, jeRegion } = require('./pruefregionen');
const inRegion = (page, k) => page.addInitScript((r) => { if (!localStorage.getItem('wachstum-profil')) localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: r, st: {} })); localStorage.setItem('wachstum-intro-' + r, '1'); }, k);
const gaertnern = async (page, day) => { await page.evaluate((d) => { if (d) window.__st.day = d; window.__st.chrAuto = 0; window.__api.uiMode('cozy'); }, day); await page.waitForTimeout(400); };

test('R2-2.4 Hund steht erst auf, bevor er losläuft', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => window.__api.tx((o) => { o.GARD.dog = o.sanDog({ n: 'Bello' }); }));
  await gaertnern(page, 150);
  await page.waitForFunction(() => window.__api.tx((o) => o.DOG.m.visible));
  const r = await page.evaluate(() => new Promise((fertig) => window.__api.tx((o) => {
    const D = o.DOG, t0 = performance.now(), liegend = new Set(['belly0', 'lie0', 'lie1'].map((p) => o.dogTexFor(p))); let x = null, z = null, geglitten = 0, gelaufen = 0, lag = 0, los = 0;
    D.path = []; D.st = 'pet'; D.t0 = t0; D.heartT = 0;
    const bild = () => {
      const t = performance.now(), liegt = liegend.has(D.m.material.map); if (liegt) lag++;
      if (x != null && Math.hypot(D.x - x, D.z - z) > 1e-4) { gelaufen++; if (liegt) geglitten++; }
      x = D.x; z = D.z;
      if (!los && lag > 2) { los = t; D.path = [[D.x + 0.5, D.z], [D.x + 0.9, D.z]]; D.st = 'go'; D.act = 'sit'; }
      if (los && (gelaufen > 5 || t - los > 15000)) fertig({ geglitten, gelaufen, warten: D.upT - los }); else requestAnimationFrame(bild);
    }; requestAnimationFrame(bild);
  })));
  expect(r.gelaufen).toBeGreaterThan(5); expect(r.geglitten).toBe(0); expect(r.warten).toBeGreaterThan(300);
  expect(errors).toEqual([]);
});

test('R2-2.6 Vögel fliegen um den Schuppen herum oder darüber, nie hindurch', async () => {
  const page = rechner();
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const B = Object.assign({}, o.BIRDS[0]), S = o.SHED, out = { n: 0, gerade: 0, jetzt: 0 }, R = Math.hypot(S.w, S.d) / 2 + 0.7; // außerhalb der Wände, bei jeder Schuppengröße
    for (let i = 0; i < 24; i++) for (const y1 of [0, 0.6]) {
      const a = i / 24 * Math.PI * 2, b = a + 2.2 + (i % 5) * 0.35; Object.assign(B, { x: S.x + Math.cos(a) * R, y: 0, z: S.z + Math.sin(a) * R });
      o.flyTo(B, 0, S.x + Math.cos(b) * R, y1, S.z + Math.sin(b) * R);
      out.n++; if (o.flyHits(B.fl)) out.jetzt++; if (o.flyHits(Object.assign({}, B.fl, { h: 0.4, s: 0 }))) out.gerade++;
    }
    // Landung auf dem First bleibt möglich
    Object.assign(B, { x: S.x + R, y: 0, z: S.z }); o.flyTo(B, 0, S.x, S.top, S.z + 0.15); out.first = o.flyHits(B.fl);
    return out;
  }));
  expect(r.gerade).toBeGreaterThan(10); // ohne Ausweichen ginge es oft durch die Wand
  expect(r.jetzt).toBe(0); expect(r.first).toBe(0);
});

test('R2-2.7 Vögel fliegen auf, wenn eine Katze nah kommt (Besuch und eigene), und setzen sich woanders hin', async () => {
  const page = rechner();
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const B = o.BIRDS[0], out = {}; o.st.day = 150;
    const P = { m: { visible: true }, x: 0, z: 0 };
    for (const st of ['ground', 'perch']) for (const wer of ['besuch', 'eigen']) {
      Object.assign(B, { st, x: 0.3, y: st === 'perch' ? 0.4 : 0, z: 1.2, at: '', next: 1e9, fl: null, hop: null, peck: 0 });
      const K = wer === 'besuch' ? o.CAT : P; K.x = 0.5; K.z = 1.3; o.CAT.m.visible = wer === 'besuch'; o.PCAT.length = 0; if (wer === 'eigen') o.PCAT.push(P);
      o.animBird(B, 1000, 0.016, 150, 150);
      out[st + wer] = [B.st, B.fl ? B.fl.y1 >= 1 || Math.hypot(B.fl.x1 - K.x, B.fl.z1 - K.z) > 0.7 : null];
    }
    o.PCAT.length = 0; o.CAT.m.visible = false; return out;
  }));
  for (const [k, v] of Object.entries(r)) expect(v, k).toEqual(['fly', true]);
});

test('R2-4.2 Bank umsetzen: steht danach auf dem Boden, keine Reste der Markierung, Abbauen lässt sich zurücknehmen', async ({ page }) => {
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

test('R2-4.3/4.4 Schuppen: Fenster schließt nach „Bauen“, Gerüst umfasst den geplanten Schuppen, Kiste wandert mit, keine doppelten Farben', async ({ page }) => {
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
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const Q = o.buildG.children.find((c) => c.userData.geruest), b = new THREE.Box3().setFromObject(Q), s = new THREE.Box3().setFromObject(o.shedG), P = o.SHEDSIZE[o.GARD.build.kit.size];
    const rel = () => [o.crate.position.x - o.SHED.x, o.crate.position.z - o.SHED.z], k0 = rel();
    return { b: [b.max.x - b.min.x, b.max.z - b.min.z, b.max.y], s: [s.max.x - s.min.x, s.max.y], P: [P.w, P.d], k0 };
  }));
  expect(r.b[0]).toBeGreaterThan(r.P[0]); expect(r.b[1]).toBeGreaterThan(r.P[1]); expect(r.b[2]).toBeGreaterThan(r.s[1]);
  await page.evaluate(() => window.__api.tx((o) => { o.GARD.shed.x -= 1; o.placeProps(); }));
  await page.waitForTimeout(400);
  const k1 = await page.evaluate(() => window.__api.tx((o) => [o.crate.position.x - o.SHED.x, o.crate.position.z - o.SHED.z]));
  expect(k1[0]).toBeCloseTo(r.k0[0], 5); expect(k1[1]).toBeCloseTo(r.k0[1], 5);
  expect(errors).toEqual([]);
});

test('R2-1.3/1.5 Figur: kein grelles Augenweiß bei dunkler Haut, Kapuze verdeckt das Haar, Schirm und Mäher in der Hand, Gesten sichtbar', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => {
    const D = window.__api.chrDraw, S = 2;
    const px = (ch, pose, f, ex) => { const c = document.createElement('canvas'); c.width = D.CW * S; c.height = D.CH * S; const g = c.getContext('2d'); g.scale(S, S); D.draw(g, Object.assign({}, D.CHR0, { hat: 'keiner', topArt: 'tee' }, ch), pose, f, false, false, ex); return g.getImageData(0, 0, c.width, c.height); };
    const at = (I, x, y) => { const q = (Math.round(y * S) * I.width + Math.round(x * S)) * 4; return [...I.data.slice(q, q + 4)]; };
    const zahl = (I, ok, x0 = 0, y0 = 0, x1 = D.CW, y1 = D.CH) => { let n = 0; for (let y = y0; y < y1; y += 0.5) for (let x = x0; x < x1; x += 0.5) if (ok(at(I, x, y))) n++; return n; };
    const grell = D.CHR.skin.map((_, s) => zahl(px({ skin: s, pattern: 'uni' }, 'idle', 0, { angle: 'f' }), ([a, b, c, d]) => d > 200 && a > 225 && b > 215 && c > 195, 84, 76, 116, 92));
    // Haarfarbe Magenta: hinten und außerhalb der Öffnung darf nichts davon zu sehen sein
    const haar = {}; const mag = ([a, b, c, d]) => d > 200 && a > 200 && b < 80 && c > 200;
    for (const hair of ['zopf', 'lang', 'locken', 'dutt', 'pferdeschwanz', 'bob']) { const ch = { hair, hairC: '#ff00ff', wear: 'regen', hat: 'kapuze' }; haar[hair] = zahl(px(ch, 'idle', 0, { angle: 'b' }), mag) + zahl(px(ch, 'idle', 0, { angle: 'f' }), mag, 0, 110); }
    const hand = (ex, x, y) => at(px({ topArt: 'pulli' }, 'walk', 0, ex), x, y)[3];
    const bild = (p, f, ex) => { let h = 0; const d = px({}, p, f, Object.assign({ angle: 'q' }, ex)).data; for (let i = 0; i < d.length; i += 7) h = (h * 31 + d[i]) | 0; return h; };
    const leer = bild('idle', 0);
    return { grell, haar, schirm: ['q', 's', 'b', 'qb'].map((angle) => [hand({ angle, hold: 'schirm' }, 146, 90), hand({ angle }, 146, 90)]), push: ['q', 's', 'b', 'qb'].map((angle) => [hand({ angle, hold: 'push' }, 138, 136), hand({ angle }, 138, 136)]),
      gesten: [['look', 1], ['look', 2], ['scrape', 1], ['stretch', 0], ['phone', 0], ['buch', 0], ['notiz', 0], ['werkzeug', 0], ['ferne', 0]].filter(([p, f]) => bild(p, f) === leer) };
  });
  expect(r.grell[5]).toBe(0);
  for (const [k, n] of Object.entries(r.haar)) expect(n, k).toBe(0);
  for (const [mit, ohne] of [...r.schirm, ...r.push]) { expect(mit).toBeGreaterThan(200); expect(ohne).toBe(0); }
  expect(r.gesten).toEqual([]);
  expect(errors).toEqual([]);
});

test('R2-3.5 Apfelbaum mit Schorf: Karte sagt, was es ist, was heute geht und was später hilft; Knopf führt zur widerstandsfähigen Sorte', async ({ page }) => {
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

for (const [reg, wort, beet] of jeRegion({ lig: [/tesoro|dormito|fusa/, /^Beet „Basilikum & Tomaten“$/], jp: [/[\u3040-\u30ff]/, /^Beet „Rettich & Senfspinat“$/], is: [/elskan|rörið|skinn/, /^Beet „Tomaten & Basilikum“$/], nyc: [/sweetheart|warm enough|so soft/, /^Beet „Tomaten & Basilikum“$/] }, EIGENE)) test('R2-6.3 Sprechblasen ohne Deutsch: eigene Katze, Aufgaben und Bau in ' + reg, async () => {
  const page = rechner({ region: reg });
  const r = await page.evaluate(() => window.__api.tx((o) => ({
    katze: o.sayV('pet_own', 'Mia'), bau: ['build_go', 'build_wait', 'build_done'].map((k) => o.sayV(k)),
    name: [o.GARD.beds[0].name, o.beetQ('I')], aufg: o.taskSay({ b: 0, icon: 'dry', line: 'Beet I gießen' }), baum: o.GARD.trees.map((t) => o.taskSay({ b: -1, tr: t.id, icon: 'sick', line: 'Laub rechen' })), fremd: o.taskSay({ b: -1, icon: 'ok', line: 'Futterhaus nachfüllen' })
  })));
  // Schild, Aufgabe und Figur meinen dasselbe Beet: die Figur in ihrer Sprache, die Aufgabe auf Deutsch
  expect(r.aufg).toContain(r.name[0]); expect(r.name[1]).toMatch(beet);
  expect(r.katze).toContain('Mia'); expect(r.katze).toMatch(wort); expect(r.fremd).toBe('');
  for (const s of [...r.bau, r.aufg, ...r.baum]) { expect(s.length).toBeGreaterThan(3); expect(s).not.toMatch(/Beet|Laub|gießen|Schuppen|Baum\b/); }
});

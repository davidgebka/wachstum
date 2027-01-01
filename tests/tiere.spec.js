// Tiere im Garten: Katze, Meisen und Bestäubung wirken im Modell; Streicheln und Antippen laufen über dieselben Befehle
const { test, expect } = require('@playwright/test');
const { open, gaertnern, startCozy, ruhe, bauen, reiter, startTake, menue, tapFor } = require('./helpers');
const { rechner } = require('./rechnen');
const { REGIONEN } = require('./pruefregionen');

const stehend = async (page) => { const e = await startCozy(page); await page.evaluate(() => { window.__st.speed = 0; }); return e; };
const vorRegion = (k) => (p) => p.addInitScript((r) => { if (!localStorage.getItem('wachstum-profil')) localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: r, st: {} })); }, k);

// Tipp direkt auf die Zeichenfläche: Sprechblase oder Beetschilder darüber fangen ihn so nicht ab
const tapAt = (page, at) => page.evaluate(({ x, y }) => { const c = document.querySelector('#gl'), r = c.getBoundingClientRect(), o = { clientX: r.left + x, clientY: r.top + y, pointerId: 7, button: 0, bubbles: true, isPrimary: true }; c.dispatchEvent(new PointerEvent('pointerdown', o)); c.dispatchEvent(new PointerEvent('pointerup', o)); }, at);
const split = (s) => { const m = s.match(/^(\d+)(.+)$/); return [+m[1], m[2]]; };

test('Katze: feste Besuchstage, Zweige halten sie fern, der Haufen wird zur Aufgabe', async ({ page }) => {
  const errors = await open(page);
  const r = await page.evaluate(() => {
    const A = window.__api; A.cmd('dog', null); // ohne Hund: er hält die Katze sonst fern
    const digs = A.fauna().digs;
    A.sim(); const again = A.fauna().digs.join();
    return { digs, again, visits: A.faunaDays().cat.length };
  });
  expect(r.digs.length).toBeGreaterThan(2);
  expect(r.again).toBe(r.digs.join());
  expect(r.visits).toBeGreaterThan(30);
  const [d0, bed] = split(r.digs[0]);
  // Zweige im Beet: dort scharrt sie nicht mehr
  const z = await page.evaluate((bed) => { const A = window.__api, n = ['I', 'II', 'III'].indexOf(bed); A.cmd('twigs', n); const out = A.fauna().digs; A.cmd('twigs', n); return out; }, bed);
  expect(z.filter((x) => split(x)[1] === bed)).toEqual([]);
  // ein paar Tage später: Aufgabe in der Planung, Abhaken räumt den Haufen weg
  await page.evaluate((d) => { window.__st.day = d + 2; window.__api.goGarden(); }, d0);
  const tick = page.locator('.tasks .tick[data-a=poop]');
  await expect(tick).toHaveCount(1);
  await tick.click();
  await expect(page.locator('.tasks .tick[data-a=poop][aria-pressed=false]')).toHaveCount(0);
  const acts = await page.evaluate(() => JSON.parse(window.__api.modelData()).acts.filter((e) => e.t === 'poop'));
  expect(acts.length).toBe(1);
  expect(errors).toEqual([]);
});

test('Katzenhaufen wegräumen: dasselbe Ergebnis in Planung und Cozy', async () => {
  const res = [];
  for (const m of ['plan', 'cozy']) {
    const page = rechner();
    res.push(await page.evaluate((m) => { const A = window.__api, [d, b] = [+A.fauna().digs[0].match(/^\d+/)[0], A.fauna().digs[0].replace(/^\d+/, '')]; window.__st.day = d + 1; A.uiMode(m); A.cmd('act', 'poop', b); A.cmd('twigs', 0); return { data: A.modelData(), hash: A.simHash() }; }, m));
  }
  expect(res[1].data).toBe(res[0].data);
  expect(res[1].hash).toBe(res[0].hash);
});

test('Meisen im Nistkasten fressen Läuse, Bestäubung zählt beim Kürbis', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, S = window.__st; S.day = 60; A.sim();
    const ap0 = A.aphidMax(0), B0 = A.harvest().B;
    A.cmd('nest'); const ap1 = A.aphidMax(0), B1 = A.harvest().B;
    const gard = JSON.parse(A.modelData()).gard;
    return { ap0, ap1, B0, B1, nest: gard.nest, year: S.year, goal: !!S.goals.nest, ys: A.ystat() };
  });
  expect(r.nest).toBe(r.year); // bis Mitte April aufgehängt: zieht noch dieses Jahr ein
  expect(r.ap1).toBeLessThan(r.ap0);
  expect(r.B1).toBeGreaterThan(r.B0);
  expect(r.goal).toBeTruthy();
  expect(r.ys).toMatch(/Q [\d./]+ .*po0\.\d+/); // Kürbis: Bestäubung unter 100 %
});

test('Tiere sind gezeichnet und zu sehen, die Katze lässt sich über ihr Menü streicheln', async ({ page }) => {
  const errors = await open(page, { raffer: 4 });
  // jedes Bild enthält etwas
  const empty = await page.evaluate(() => window.__api.faunaTex().filter(([, c]) => { const a = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < a.length; i += 4) if (a[i] > 40) return false; return true; }).map(([k]) => k));
  expect(empty).toEqual([]);
  expect(await page.evaluate(() => ['mimi', 'karlo', 'paula', 'bo'].filter((k) => !window.__api.catTexOk(k)))).toEqual([]);
  // an einem Besuchstag im Sommer kommt die Katze in den Garten
  const day = await page.evaluate(() => { const A = window.__api; A.cmd('dog', null); return A.faunaDays().cat.find((d) => d > 160 && d < 240 && A.wx(d).tmax > 14 && A.tx((o) => o.catWho(d).id) === 'willy'); });
  expect(day).toBeTruthy();
  await page.evaluate((d) => { window.__st.day = d; window.__api.uiMode('cozy'); }, day);
  await page.waitForSelector('#dlg[open]', { timeout: 3000 }).then(() => page.click('#dlg [data-x=close]')).catch(() => {});
  await page.waitForSelector('#dlg [data-w=auto]', { timeout: 2000 }).then(() => page.click('#dlg [data-w=auto]')).catch(() => {});
  await page.waitForFunction(() => window.__api.fauna().cat.vis, null, { timeout: 5000 });
  const f = await page.evaluate(() => window.__api.fauna());
  expect(f.birds.filter((b) => !b.endsWith('-')).length).toBeGreaterThan(1);
  // warten, bis sie sitzt oder schläft, dann antippen
  // (lange Wege abkürzen: sie steht kurz vor dem Ziel und geht nur den Rest)
  await expect.poll(() => page.evaluate(() => window.__api.tx(({ CAT }) => { const n = CAT.path.length; if (n > 1 || (n && Math.hypot(CAT.path[0][0] - CAT.x, CAT.path[0][1] - CAT.z) > 0.5)) { const [x, z] = CAT.path[n - 1]; CAT.path = [[x, z]]; CAT.x = x + 0.4; CAT.z = z; } return ['sit', 'sleep'].includes(CAT.st); })), { timeout: 90000 }).toBe(true);
  await page.evaluate(() => { const c = window.__api.fauna().cat; window.__anim({ tx: c.x, tz: c.z, az: 135 }); }); // von dort verdeckt kein Komposthaufen sie
  // erst tippen, wenn Kamera und Katze stehen: auf langsamen Rechnern dauert die Fahrt länger als eine feste Zeit
  let vor = null; await expect.poll(async () => { const q = await page.evaluate(() => { const r = window.__api.faunaAt('cat'); return r && JSON.stringify(r, (k, v) => (typeof v === 'number' ? Math.round(v) : v)); }), gleich = !!q && q === vor; vor = q; return gleich; }, { timeout: 20000, intervals: [400] }).toBe(true);
  await tapAt(page, await page.evaluate(() => window.__api.faunaAt('cat')));
  // Antippen öffnet das Katzenmenü (Willy ist verschmust)
  await expect(page.locator('#objMenu')).toContainText('Willy');
  // in jedem Bild nachsehen, schon vor dem Klick: mit schneller Uhr dauert das Streicheln keine Sekunde
  const gekrault = page.waitForFunction(() => window.__api.fauna().cat.st === 'pet', null, { polling: 'raf', timeout: 9000 });
  await page.click('#objMenu [data-o=cpet]'); await gekrault;
  expect(await page.evaluate(() => !!window.__st.goals.katze)).toBeTruthy();
  expect(errors).toEqual([]);
});

test('Schnecke antippen sammelt die Schnecken im Beet ab', async ({ page }) => {
  const errors = await open(page);
  const day = await page.evaluate(() => window.__api.faunaDays().slug[0]);
  expect(day).toBeTruthy();
  await page.evaluate((d) => { window.__st.day = d; window.__api.focusBed(0); }, day);
  await page.waitForFunction(() => window.__api.fauna().slugs > 0, null, { timeout: 5000 }).catch(() => {});
  await ruhe(page); // Kamerafahrt zum Beet abwarten
  const n = await page.evaluate(() => window.__api.fauna().slugs);
  test.skip(!n, 'an diesem Tag keine Schnecken an Beet I');
  await tapAt(page, await page.evaluate(() => window.__api.faunaAt('slug', 0)));
  await expect.poll(() => page.evaluate(() => JSON.parse(window.__api.modelData()).acts.filter((e) => e.t === 'slug').length)).toBe(1);
  await expect(page.locator('#critTip')).toContainText('abgesammelt');
  expect(errors).toEqual([]);
});

test('Kaninchen: frisst nur, was es mag; Zaun, Beetzaun und Hund helfen; ein alter Spielstand verliert nichts nachträglich', async () => {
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

test('Makaken: holen reifes Obst; ein Netz schützt den Baum, der Elektrozaun alles', async () => {
  const r = await rechner({ region: 'jp' }).evaluate(() => window.__api.tx((o) => {
    const st = window.__st, t = o.GARD.trees.find((q) => q.art === 'kaki'), ernte = () => { o.treesRun(true); const R = o.TSIM[t.id]; return [R.kg, R.affe.reduce((a, q) => a + q.kg, 0)]; };
    o.GARD.wildAb = { y: st.year - 1, d: 1 }; delete o.GARD.dog; o.WX._boar = []; const ruhig = ernte(), d = Math.floor(o.TSIM[t.id].grp[0].hw[0]) + 2; o.WX._boar = [{ on: 1, d, pick: 0.3, hund: 1 }];
    const besuch = ernte(); o.GARD.zaun = { y: st.year, d: 1 }; const zaun = ernte(); delete o.GARD.zaun; ernte(); st.day = d - 5; const an = window.__api.cmd('tact', 'netT', t.id, {}); const netz = ernte(); return { ruhig, besuch, zaun, netz, an }; }));
  expect(r.besuch[0]).toBeLessThan(r.ruhig[0] * 0.9); expect(r.besuch[0] + r.besuch[1]).toBeCloseTo(r.ruhig[0], 3);
  expect(r.zaun[0]).toBeCloseTo(r.ruhig[0], 5); expect(r.an).toBe(true); expect(r.netz[0]).toBeCloseTo(r.ruhig[0], 5);
});

test('Standardwerte Süd: neuer Garten mit Hund Wolle schwarz-weiß, Besuchskatzen Willy, Bo, Nala, Luna, eigene Katze Minka', async () => {
  const page = rechner();
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.pets.filter((p) => p.sp === 'hund').map((p) => p.n + ':' + p.fur)))).toEqual(['Wolle:schwarzweiss']);
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.dog.fur))).toBe('schwarzweiss');
  const r = await page.evaluate(() => {
    const A = window.__api; A.cmd('pets', []); const leer = A.tx((o) => o.GARD.pets.length);
    return { cats: A.tx((o) => o.CATS.map((c) => c.n)), leer, texte: A.tx((o) => o.CATS.map((c) => c.t).join(' ')) };
  });
  expect(r.cats).toEqual(['Willy', 'Luna', 'Bo', 'Nala']);
  expect(r.texte).not.toMatch(/Mimi|Karlo|Paula/);
  const n = await page.evaluate(() => { const A = window.__api; A.cmd('petAdd', 'hund'); A.cmd('petAdd', 'katze'); return A.tx((o) => o.GARD.pets.map((p) => p.sp + ':' + p.n + ':' + p.fur)); });
  expect(n).toEqual(['hund:Wolle:schwarzweiss', 'katze:Minka:weiss']);
});

test('Alter Spielstand mit Hund Fiete und Katzen-ID mimi lädt ohne Fehler und behält Fiete', async () => {
  const page = rechner(); await page.evaluate(() => window.__api.save());
  const alt = page.neuLaden((g) => { delete g.gard.pets; g.gard.dog = { n: 'Fiete', fur: 'braun', size: 'mittel', ears: 'schlapp' }; g.gard.catWho = 'mimi'; });
  expect(await alt.evaluate(() => window.__api.tx((o) => o.GARD.pets.map((p) => p.n + ':' + p.fur)))).toEqual(['Fiete:braun']);
});

test('Hund steht erst auf, bevor er losläuft', async ({ page }) => {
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

test('Vögel fliegen um den Schuppen herum oder darüber, nie hindurch', async () => {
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

test('Vögel fliegen auf, wenn eine Katze nah kommt (Besuch und eigene), und setzen sich woanders hin', async () => {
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

test('Hund: alte Spielstände mit Größe laden, die Größe fällt weg', async () => {
  const d = await rechner().evaluate(() => window.__api.tx((o) => o.sanDog({ n: 'Bello', fur: 'schwarz', size: 'gross', ears: 'steh' })));
  expect(d).toEqual({ n: 'Bello', fur: 'schwarz', ears: 'steh', tail: 'rute' });
});

test('Haustiere: Schildkröte nur in Ligurien, Japan mit eigenen Namen, zwei alte Katzen bleiben beim Laden', async () => {
  const add = (region) => rechner({ speicher: { 'wachstum-profil': JSON.stringify({ v: 1, reg: region, st: {}, stufen: true }) } }).evaluate(() => [window.__api.cmd('petAdd', 'schildkroete'), window.__api.cmd('petAdd', 'katze'), window.__api.tx((o) => o.GARD.pets.map((p) => p.sp + ':' + p.n))]);
  const [lig, jp] = await Promise.all([add('lig'), add('jp')]);
  expect(lig[0]).toBe(true); expect(lig[2]).toContain('schildkroete:Tartuca');
  expect(jp[0]).toBe(false); expect(jp[2]).toContain('katze:Jiji');
  const alt = rechner(); await alt.evaluate(() => window.__api.save());
  const neu = alt.neuLaden((g) => { g.gard.pets = [{ sp: 'katze', n: 'Eins' }, { sp: 'katze', n: 'Zwei' }]; });
  expect(await neu.evaluate(() => window.__api.tx((o) => o.GARD.pets.map((p) => p.n)))).toEqual(['Eins', 'Zwei']);
});

test('Futterhaus: aufhängen, füllen, mehr Gäste im Winter; Vogelbuch zählt Arten und Punkte', async ({ page }) => {
  const errors = await stehend(page);
  await page.evaluate(() => { window.__st.day = 330; });
  await ruhe(page);
  const before = await page.evaluate(() => { let n = 0; for (let d = 330; d < 337; d++) n += window.__api.guests(d).length; return n; });
  await bauen(page, 'Futterhaus aufhängen');
  expect(await page.evaluate(() => window.__api.feedFull(330))).toBe(true);
  const after = await page.evaluate(() => { let n = 0; for (let d = 330; d < 337; d++) n += window.__api.guests(d).length; return n; });
  expect(after).toBeGreaterThan(before);
  // nach einer Woche ist es leer: dann zeigt die Planung „Futter nachfüllen“
  expect(await page.evaluate(() => window.__api.feedFull(338))).toBe(false);
  await page.evaluate(() => { window.__st.day = 338; window.__api.uiMode('plan'); });
  await ruhe(page); await reiter(page, 'heute');
  await expect(page.locator('.tasks', { hasText: 'Futterhaus: Futter nachfüllen' })).toHaveCount(1);
  await page.evaluate(() => window.__api.uiMode('cozy'));
  // Vogelbuch: fünf Arten bringen das Ziel, ein Wintergast ein eigenes, doppelt zählt nicht
  await page.evaluate(() => ['spatz', 'blaumeise', 'elster', 'kleiber', 'gimpel', 'gimpel'].forEach((k) => window.__api.saw(k)));
  expect(await page.evaluate(() => Object.keys(window.__st.vb).length)).toBe(5);
  expect(await page.evaluate(() => ({ v5: !!window.__st.goals.vogel5, wg: !!window.__st.goals.wintergast, fh: !!window.__st.goals.futterhaus }))).toEqual({ v5: true, wg: true, fh: true });
  await reiter(page, 'buecher');
  await expect(page.locator('#secPlant [data-act=nbuch]')).toContainText('5 Vögel');
  await page.click('#secPlant [data-act=nbuch]'); await page.click('#dlg [data-nbt=voegel]');
  await expect(page.locator('#dlg .note').first()).toContainText('5 von 25 Arten');
  await expect(page.locator('#dlg .note').first()).toContainText('8 Punkte');
  await expect(page.locator('#dlg .nbCard.yes')).toHaveCount(5);
  // gespeichert und nach dem Laden noch da
  await page.evaluate(() => window.__api.save());
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
  expect(await page.evaluate(() => Object.keys(window.__st.vb).length)).toBe(5);
  expect(await page.evaluate(() => window.__st.feed)).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

// ---------- Phase 4: Katzen mit Charakter, Hund, Schäden mit Gegenmaßnahme, Vogelscheuche ----------
test('Katzen haben Charakter, Verscheuchen verhindert das Scharren an diesem Tag, der Hund hält sie fern', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, who = new Set(), cats = A.tx((o) => o.CATS.map((c) => c.ch));
    const dog0 = A.tx((o) => o.GARD.dog && o.GARD.dog.n); A.cmd('dog', null); // der Hund ist von Anfang an da; zum Vergleich erst ohne
    for (let d = 100; d < 300; d++) who.add(A.tx((o) => o.catWho(d).id));
    const digs = A.fauna().digs, d0 = parseInt(digs[0], 10);
    window.__st.day = d0; A.cmd('act', 'shoo', 'cat');
    const after = A.fauna().digs;
    A.cmd('unact', 'shoo', 'cat', d0);
    A.cmd('dog', { n: 'Fiete', fur: 'braun', size: 'mittel', ears: 'schlapp' });
    const withDog = A.fauna().digs;
    return { dog0, cats, who: who.size, digs, d0, after, withDog };
  });
  expect(r.dog0).toBe('Wolle');
  expect(new Set(r.cats).size).toBe(4);
  expect(r.who).toBe(4);
  expect(r.after.some((x) => parseInt(x, 10) === r.d0)).toBeFalsy();
  expect(r.after.length).toBe(r.digs.length - 1);
  expect(r.withDog.length).toBeLessThan(r.digs.length);
});

test('Hund: gräbt im Beet, mit Buddelecke nicht mehr; nachgießen verhindert den gelben Fleck; Hund-Reiter im Charaktermenü', async ({ page }) => {
  const errors = await startTake(page);
  const r = await page.evaluate(() => {
    const A = window.__api; A.cmd('dog', { n: 'Bello', fur: 'hell', size: 'gross', ears: 'steh' });
    const holes = A.tx((o) => o.SIM.dog.length), dmg = A.tx((o) => o.SIM.dog.map((e) => e.b));
    A.cmd('dogCorner'); const holes2 = A.tx((o) => o.SIM.dog.length);
    const pee = A.tx((o) => o.dogDays().pee[3].d);
    window.__st.day = pee + 2; const spots = A.tx((o) => o.dogSpots(pee + 2).length);
    window.__st.day = pee; const fresh = A.tx((o) => o.dogFresh(pee)); A.cmd('act', 'rinse', 'lawn');
    window.__st.day = pee + 2; const spots2 = A.tx((o) => o.dogSpots(pee + 2).length), fresh2 = A.tx((o) => o.dogFresh(pee));
    return { holes, dmg, holes2, spots, spots2, fresh, fresh2 };
  });
  expect(r.holes).toBeGreaterThan(0);
  expect(r.holes2).toBe(0);
  expect(r.fresh).toBeTruthy();
  expect(r.fresh2).toBeFalsy();
  expect(r.spots2).toBe(r.spots - 1);
  // Fenster „Tiere und Roboter“: „Hund abgeben“ schaltet ihn ab
  await menue(page, 'tiere');
  await expect(page.locator('#dogName')).toHaveValue('Bello');
  await page.click('[data-dk=on][data-dv="0"]');
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.dog))).toBe(false);
  await expect(page.locator('#dogName')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Vögel an Erdbeeren: Netz und Vogelscheuche helfen, die Scheuche wirkt nach Wochen weniger, Umsetzen frischt sie auf', async ({ page }) => {
  const errors = await startTake(page);
  const r = await page.evaluate(() => {
    const A = window.__api, bed = () => A.tx((o) => { const b = o.BEDS[1], c = b.cells.find((c) => c.ys && c.ys[0] && c.ys[0].bi != null); return c ? c.ys[0].bi : null; });
    const b0 = bed(); A.cmd('net', 1); const bNet = bed(); A.cmd('net', 1);
    const B = A.tx((o) => ({ x: o.BEDS[1].x, z: o.BEDS[1].z }));
    window.__st.day = 120; A.cmd('scare', B.x, B.z); const bSc = bed();
    const e0 = A.tx((o) => o.scareEff(B.x, B.z, 121)), e6 = A.tx((o) => o.scareEff(B.x, B.z, 162)), far = A.tx((o) => o.scareEff(B.x + 6, B.z, 121));
    window.__st.day = 162; A.cmd('scare', B.x + 0.2, B.z); const eMove = A.tx((o) => o.scareEff(B.x, B.z, 163));
    return { b0, bNet, bSc, e0, e6, far, eMove };
  });
  expect(r.b0).toBeLessThan(0.95);
  expect(r.bNet).toBeGreaterThan(r.b0);
  expect(r.bSc).toBeGreaterThan(r.b0);
  expect(r.e6).toBeLessThan(r.e0 / 3);
  expect(r.far).toBe(0);
  expect(r.eMove).toBeGreaterThan(r.e6 * 3);
  expect(errors).toEqual([]);
});

test('Wasserschale: aufstellen, frisches Wasser hält im Sommer nur kurz, Vögel kommen öfter', async ({ page }) => {
  const errors = await startTake(page);
  await page.evaluate(() => { window.__st.day = 180; window.__st.follow = false; });
  await ruhe(page);
  const sh = await page.evaluate(() => window.__api.tx((o) => o.GARD.shed));
  await tapFor(page, sh.x, sh.z, 1.5, 'Schuppen');
  await page.click('#objMenu [data-o=bauen]');
  await page.locator('#secPlant .tourPick button', { hasText: 'Wasserschale aufstellen' }).click();
  await expect(page.locator('#placeBar')).toBeVisible();
  const s = await page.evaluate(() => window.__api.tx((o) => { for (let x = -1; x <= 2; x += 0.25) for (let z = 1.5; z <= 2.6; z += 0.25) { const b = o.bathSpotAt(x, z); if (b) return b; } return null; }));
  expect(s).not.toBe(null);
  const xy = await page.evaluate((s) => window.__api.xyOf(s.x, s.z), s);
  await page.mouse.click(xy.x, xy.y);
  await page.click('#placeGo');
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const dry = []; for (let d = 182; d < 230; d++) if (o.WX.rain[d] < 0.5 && o.WX.rain[d - 1] < 0.5) dry.push(d);
    const n = (on) => { let k = 0; const keep = o.GARD.bath; if (!on) o.GARD.bath = null; for (let d = 150; d < 250; d++) { if (on) o.ACTS.push({ t: 'bathfill', b: 'bath', d, y: o.st.year }); k += o.guestsOf(d).length; } o.GARD.bath = keep; return k; };
    return { bath: o.GARD.bath, full: o.bathFull(180), stale: dry.length ? o.bathFull(dry.find((d) => d > 186) || 230) : false, without: n(false), withB: n(true) };
  }));
  expect(r.bath).not.toBe(null);
  expect(r.full).toBe(true);
  expect(r.stale).toBe(false); // nach einer Woche ohne frisches Wasser
  expect(r.withB).toBeGreaterThan(r.without);
  expect(errors).toEqual([]);
});

test('Hund: markiert Pflanzen am Beetrand, abspülen verhindert braune Spitzen; Schwanzform wählbar', async ({ page }) => {
  const errors = await startTake(page);
  const m = await page.evaluate(() => window.__api.tx((o) => { o.resim(); return o.SIM.mark.find((e) => !e.rin) || null; }));
  expect(m).not.toBeNull();
  const r = await page.evaluate((m) => window.__api.tx((o) => { const c = o.cells[m.k]; window.__st.day = m.d + 0.3; return { mood: o.moodOf(c, m.d).k, look: o.lookOf(c, m.d + 4).key, why: o.yieldWhy(c, c.plan.indexOf(o.phaseOf(c, m.d))) }; }), m);
  expect(r.mood).toBe('pee'); expect(r.look).toMatch(/u$/); expect(r.why).toMatch(/Tiere/);
  // abspülen über das Hundemenü (Gießen am selben Tag)
  await page.evaluate((m) => window.__api.cmd('act', 'water', m.b), m);
  const r2 = await page.evaluate((m) => window.__api.tx((o) => { const e = o.SIM.mark.find((x) => x.k === m.k && x.d === m.d); return [e.rin, o.lookOf(o.cells[m.k], m.d + 4).key]; }), m);
  expect(r2[0]).toBe('abgespült'); expect(r2[1]).not.toMatch(/u$/);
  // Schwanz: vier Formen, gespeichert und gezeichnet
  const t = await page.evaluate(() => window.__api.tx((o) => {
    const px = (tail) => { const c = document.createElement('canvas'); c.width = 128; c.height = 96; const g = c.getContext('2d'); o.drawDog(g, { fur: 'braun', ears: 'steh', tail }, 'walk', 0); return c.toDataURL(); };
    return { diff: new Set(['rute', 'ringel', 'buschig', 'stummel'].map(px)).size, san: o.sanDog({ tail: 'ringel' }).tail, bad: o.sanDog({ tail: 'x' }).tail };
  }));
  expect(t).toEqual({ diff: 4, san: 'ringel', bad: 'rute' });
  expect(errors).toEqual([]);
});

test('Igel überwintert unter einer gewachsenen Wildhecke', async () => {
  const page = rechner();
  const r = await page.evaluate(() => window.__api.tx((o) => {
    o.GARD.pile = false; const none = o.hogHome();
    window.__api.cmd('hedge', 'W', 'wild'); const young = o.hogHome();
    o.GARD.hedges.forEach((H) => { H.y = o.st.year - 5; }); const old = o.hogHome();
    return [none, young, old && old.k, old && old.t];
  }));
  expect(r[0]).toBeNull(); expect(r[1]).toBeNull();
  expect(r[2]).toBe('hedge'); expect(r[3]).toMatch(/Wildhecke/);
});

test('Auf den Roboter getippt: Das Fenster steht gleich bei ihm, auch beim zweiten Mal', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 780 });
  const errors = await open(page, { stufe: 'cozy', before: vorRegion('is') });
  expect(await page.evaluate(() => window.__api.tx((o) => { o.CMD.petAdd('katze'); o.CMD.petAdd('katze');
    for (let x = -4; x < 4; x += 0.5) for (let z = -4; z < 4; z += 0.5) { const p = o.roboSpotAt(x, z); if (p) { o.CMD.roboBau('helfer', p.x, p.z); o.buildFinish(); return !!o.GARD.robo; } } return false; }))).toBe(true);
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => window.__api.objOpen('robo')); await page.click('#objMenu button:has-text("Einstellen")');
    const y = await page.evaluate(() => { const r = document.querySelector('#dlg [data-sp=robo]').getBoundingClientRect(), d = document.querySelector('#dlg').getBoundingClientRect(); return [r.top - d.top, d.height]; });
    expect(y[0]).toBeLessThan(y[1] * 0.5); expect(y[0]).toBeGreaterThan(-5);
    await page.click('#dlg [data-x=close]');
  }
  expect(errors).toEqual([]);
});

test('Nistkasten und Futterhaus ohne Baum: Sie hängen an einer Wand oder stehen auf einem Pfahl, nie in der Luft', async () => {
  for (const region of REGIONEN) {
    const r = await rechner({ region }).evaluate(() => { const E = window.__E; if (!E('GIBT.nest')) return null; E('GARD.trees = [], GARD.nest = st.year, GARD.feeder = true, placeNest(), placeFeeder(5), 0');
      return E('({ wand: GIBT.huette && !amHaus() && SHED.h > nestBox.position.y + 0.2, pfahl: nestPole.visible, futter: feedPole.visible, frei: [nestBox, feeder].map((g) => gIdx(g.position.x, g.position.z)).map((q) => q >= 0 && !!GRID.free[q]), weit: Math.hypot(nestBox.position.x - feeder.position.x, nestBox.position.z - feeder.position.z) })'); });
    if (!r) continue;
    expect(r.wand !== r.pfahl, region + ' ' + JSON.stringify(r)).toBe(true); expect(r.futter && r.frei[1], region).toBe(true); if (r.pfahl) { expect(r.frei[0], region).toBe(true); expect(r.weit, region).toBeGreaterThan(1); }
  }
});

test('Hund beim Planen: zu sehen, Streicheln zeigt ein Herz; Fell bürsten bleibt gespeichert und kommt auf den Kompost (33, I15)', async ({ page }) => {
  const errors = await stehend(page);
  await page.evaluate(() => { window.__st.mode = 'plan'; window.__st.day = 100; });
  await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.DOG.m.visible && o.DOG.x !== 0))).toBe(true);
  expect(await page.evaluate(() => window.__api.tx((o) => { const vor = o.DOG.st; o.petDog(); return [vor === 'pet', window.__st.mode]; }))).toEqual([false, 'plan']);
  await expect.poll(() => page.evaluate(() => window.__api.tx((o) => o.DOG.st))).toBe('pet');
  expect(errors).toEqual([]);
  const r = await rechner({ region: 'sued' }).evaluate(() => window.__E("(() => { st.day = 100; const vor = pflegeTasks(100).map((t) => t.sp); CMD.act('ppflege', PETSP.hund.id); return { vor, nach: pflegeTasks(100).map((t) => t.sp), kann: pflegeKann('hund', 104), wieder: pflegeKann('hund', 110), sommer: pflegeKann('hund', 180) }; })()"));
  expect(r.vor).toContain('hund'); expect(r.nach).not.toContain('hund'); expect([r.kann, r.wieder, r.sommer]).toEqual([false, true, false]);
});

test('Hunderassen und Nashornkäfer: jede Region ihre eigenen, alte Hunde bleiben, der Käfer lebt nur im Sommer oben (I15, N8)', async () => {
  const jp = rechner({ region: 'jp' });
  const r = await jp.evaluate(() => window.__E("(() => ({ rassen: hundRassen(), alt: sanDog({ sp: 'hund', n: 'X', fur: 'braun' }).rasse, auf: CMD.petAdd('kaefer'), da: [100, 200, 300].map(kaefDa), sommer: pflegeKann('kaefer', 200) }))()"));
  expect(r.rassen).toEqual(expect.arrayContaining(['shiba', 'akita'])); expect(r.alt).toBeUndefined(); expect(r.auf).toBeTruthy(); expect(r.da).toEqual([false, true, false]); expect(r.sommer).toBe(true);
  expect(await rechner({ region: 'sued' }).evaluate(() => window.__E("[hundRassen().includes('shiba'), !!CMD.petAdd('kaefer')]"))).toEqual([false, false]);
});

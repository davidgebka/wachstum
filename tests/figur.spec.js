// Figur: Aussehen, Kleidung, Gesten, Werkzeuge, Pause
const { test, expect } = require('@playwright/test');
const { open, ruhe, amZiel, gaertnern, cozy, startCozy, menue, startTake, reiter } = require('./helpers');
const { rechner } = require('./rechnen');
const { EIGENE, REGIONEN } = require('./pruefregionen');

// Cozy-Modus mit ruhigem Tag: kein dringender Handgriff offen (sonst macht die Figur keine Pause)
const cozyRuhig = async (page) => {
  await page.evaluate(() => { window.__api.uiMode('cozy'); });
  await ruhe(page);
  if (await page.locator('#dlg[open]').count()) await page.click('#dlg [data-x=close]');
  const d = await page.evaluate(() => { const A = window.__api; for (let d = 15; d < 70; d++) { window.__st.day = d; if (!A.urgent().length && A.tx((o) => o.WX.rain[d] < 1 && o.WX.tmax[d] < 20 && o.WX.tmax[d] > 5)) return d; } return -1; });
  await ruhe(page);
  return d;
};
// Bildschirmpunkt auf der Figur (Körpermitte)
// ein Punkt mitten auf der Figur (der Rand bewegt sich beim Atmen)
const figPunkt = (page) => page.evaluate(() => window.__api.tx((o) => { const r = document.querySelector('#gl').getBoundingClientRect(), P = []; for (let y = r.top + 40; y < r.bottom - 40; y += 6) for (let x = r.left + 20; x < r.right - 20; x += 6) { if (document.elementFromPoint(x, y) !== document.querySelector('#gl')) continue; const h = o.hitAt(x, y); if (h && h.k === 'figur') P.push([x, y]); } if (!P.length) return null; const my = P[P.length >> 1][1], Z = P.filter((p) => p[1] === my); return Z[Z.length >> 1]; }));
const until = async (page, fn, ms, arg) => { const t0 = Date.now(); for (;;) { const v = await page.evaluate(fn, arg); if (v) return v; if (Date.now() - t0 > ms) return v; await page.waitForTimeout(250); } };
const life = (page) => page.evaluate(() => window.__api.life());
const stehend = async (page) => { const e = await startCozy(page); await page.evaluate(() => { window.__st.speed = 0; }); return e; };
const actIs = (page, p) => amZiel(page, (p) => window.__api.tx((o) => o.FIG.act && o.FIG.act.pose === p), p);

test('Figur: Bart aus Teilen und mehrere Accessoires, alte Figuren bleiben gleich', async () => {
  const r = await rechner({}).evaluate(() => {
    const E = window.__E, bart = E('(b) => bartVon(bartTeile(b))'), san = E('sanChr'), C0 = E('CHR0'), mit = (o) => { const c = san(Object.assign({}, C0, o)); return [c.beard, c.extra, c.glasses, !!c.freckles]; };
    return { alt: ['keiner', 'stoppel', 'schnurrbart', 'spitzbart', 'vollbart'].map(bart), neu: bart('wangen+kinn'), unsinn: bart('zopf'), sprossen: mit({ extra: 'sommersprossen' }), brille: mit({ extra: 'brille' }), zwei: mit({ extra: ['guertel', 'halstuch', 'x'] }), eins: mit({ extra: 'halstuch' }) };
  });
  expect(r).toEqual({ alt: ['keiner', 'stoppel', 'schnurrbart', 'spitzbart', 'vollbart'], neu: 'kinn+wangen', unsinn: 'keiner', sprossen: ['keiner', 'keins', 'keine', true], brille: ['keiner', 'keins', 'rund', false], zwei: ['keiner', ['guertel', 'halstuch'], 'keine', false], eins: ['keiner', 'halstuch', 'keine', false] });
});

test('Badesachen: eigene Wahl, getrennt vom Alltag; ohne Wahl wie früher', async () => {
  const r = await rechner({}).evaluate(() => {
    const E = window.__E, san = E('sanChr'), bk = E('badeKleid'), C0 = E('CHR0'), an = (o) => { const c = san(Object.assign({}, C0, o)), b = bk(c); return [b.topArt, b.pants, b.top, c.topArt, c.pants]; };
    return { frei: an({ top: 2 }), bart: an({ beard: 'vollbart' }), wahl: an({ beard: 'vollbart', bade: 'zweiteiler', badeC: 3 }), hose: an({ bade: 'badehose', topArt: 'pulli' }), unsinn: an({ bade: 'x', badeC: 'y' }) };
  });
  expect(r).toEqual({ frei: ['badeanzug', 'bade', 2, 'tee', 'latz'], bart: ['ohne', 'bade', 1, 'tee', 'latz'], wahl: ['zweiteiler', 'bade', 3, 'tee', 'latz'], hose: ['ohne', 'bade', 1, 'pulli', 'latz'], unsinn: ['badeanzug', 'bade', 1, 'tee', 'latz'] });
});

test('Leiter: die Spitze liegt am Stamm (Abstand zur Achse gleich Stammradius), bei jungem und altem Baum', async () => {
  const page = rechner();
  const out = [];
  for (const [age, ul] of [[1, 'm9'], [25, 'saem']]) {
    const r = await page.evaluate(([age, ul]) => {
      const A = window.__api, ok = A.tx((o) => { if (!o.GARD.trees.length) return false; const t = o.GARD.trees[0]; t.s.age = age; if (o.ulOf(t.art, ul) && o.ulOf(t.art, ul).id === ul) t.ul = ul; o.runSim(); return true; });
      if (!ok) return null; return A.ladderAt(0);
    }, [age, ul]);
    out.push(r);
  }
  for (const r of out) {
    expect(r).not.toBeNull();
    expect(Math.abs(r.rTop - r.rStem)).toBeLessThan(0.005); // berührt, ohne einzudringen
    expect(r.dBase).toBeGreaterThan(r.rStem + 0.3); expect(r.dBase).toBeLessThan(r.rStem + 1.0); // Fuß nah davor, nicht an der Krone
  }
  expect(out[1].rStem).toBeGreaterThan(out[0].rStem); // alter Stamm dicker
});

// ---------------------------------------------------------------------------------------------------------------------
// Etappe 1b: Wasserquellen (Paketfeld water, Wasserhahn, Sprenkler) und Pause (Vesper, Paketfeld pause, Figur rast)
// ---------------------------------------------------------------------------------------------------------------------
test('Süd-Paket hat water und pause, Ligurien und Japan haben eigene', async () => {
  const page = rechner();
  const r = await page.evaluate(() => {
    const A = window.__api, S = A.tx((o) => o.REG);
    return { w: S.water.quellen.map((q) => q.k), g: S.water.geraete.map((q) => q.k + ':' + q.eff), p: S.pause.n, sp: S.pause.sprueche.length, ort: S.pause.ort, eff: A.tx((o) => [o.waterEff('kanne'), o.waterEff('tropf'), o.waterEff('sprenkler')]) };
  });
  expect(r.w).toEqual(expect.arrayContaining(['tonne', 'teich', 'hahn']));
  expect(r.g).toEqual(expect.arrayContaining(['kanne:1', 'tropf:0.78']));
  expect(r.eff[2]).toBeGreaterThan(r.eff[0]); expect(r.eff[0]).toBeGreaterThan(r.eff[1]); // Sprenkler > Hand > Tropf
  expect(r.p).toBe('Vesper'); expect(r.sp).toBeGreaterThanOrEqual(8); expect(r.sp).toBeLessThanOrEqual(10);
  expect(r.ort).toEqual(expect.arrayContaining(['bank', 'stuhl'])); // Platzhalter für A3
  // jede spielbare Region hat ein eigenes, vollständiges Paket
  const alle = await page.evaluate((E) => window.__api.tx((o) => E.map((k) => { const R = o.REGIONS[k], S = o.REGIONS.sued; return { k, eigen: R.pause !== S.pause && R.pause.n !== S.pause.n, w: R.water.quellen.length, g: R.water.geraete.length, sp: R.pause.sprueche.length, ort: R.pause.ort.includes('bank') }; })), EIGENE);
  for (const a of alle) { expect(a.eigen, a.k).toBe(true); expect(a.w, a.k).toBeGreaterThan(0); expect(a.g, a.k).toBeGreaterThan(0); expect(a.sp, a.k).toBeGreaterThanOrEqual(6); expect(a.ort, a.k).toBe(true); }
});

test('Figur macht im Leerlauf Pause (Haltung sit), ein Befehl beendet sie, die Tasse liegt danach am Platz', async ({ page }) => {
  test.setTimeout(150000); // wartet auf den Leerlauf der Figur; unter Last mit mehreren Workern langsamer
  const errors = await open(page, { raffer: 4 });
  const d = await cozyRuhig(page);
  expect(d).toBeGreaterThan(0);
  // Leerlauf: lange untätig, Zufall auf 1 gestellt; die Figur geht zum Pausenplatz und setzt sich
  await page.waitForFunction(() => window.__api.tx((o) => !o.FIG.path.length && !o.FIG.queue && !o.FIG.act && !o.FIG.ia), null, { timeout: 90000 }); // erst kommt die Figur im Garten an
  // Die automatische Prüfung (rastAuto) direkt aufrufen statt auf den nächsten Prüftakt zu warten: sonst läuft die Figur
  // unter Last manchmal vorher von selbst zu einer Pflanze und beendet den Leerlauf (Wettlauf, kein Fehler im Spiel).
  const started = await page.evaluate(() => window.__api.tx((o) => { o.FIG.carry = null; o.FIG.path = []; o.FIG.queue = null; o.FIG.idle = performance.now() - 30000; o.RAST.p = 1; o.RAST.next = 0; o.RAST.chk = 0; return o.rastAuto(performance.now()); }));
  expect(started).toBe(true);
  expect(await page.evaluate(() => window.__api.tx((o) => o.RAST.on))).toBe(true);
  await page.waitForFunction(() => window.__api.tx((o) => o.RAST.phase === 'sit' && o.FIG.act && o.FIG.act.pose === 'sit'), null, { timeout: 90000 });
  const sit = await page.evaluate(() => window.__api.tx((o) => ({ kit: o.RAST.kit, k: o.RAST.spot.k, trace: o.RAST.trace && [o.RAST.trace.x, o.RAST.trace.z], d: o.RAST.trace && o.RAST.trace.d, vis: o.rastTraceM.visible })));
  expect(sit.k).toBe('bank'); // die Bank im Startgarten kommt vor Schatten und Boden
  expect(sit.kit).toMatch(/^(most|apfelsaft)\|/);
  expect(sit.vis).toBe(true);
  // ein Befehl der Spielenden beendet die Pause sofort
  await page.evaluate(() => window.__api.tx((o) => o.figDo(o.bedSpot(o.BEDS[0]), 'kneel', 'Los geht’s.')));
  await page.waitForFunction(() => window.__api.tx((o) => !o.RAST.on), null, { timeout: 90000 });
  const after = await page.evaluate(() => window.__api.tx((o) => ({ act: o.FIG.act && o.FIG.act.pose, trace: o.RAST.trace && [o.RAST.trace.x, o.RAST.trace.z], vis: o.rastTraceM.visible, d: o.RAST.trace && o.RAST.trace.d, today: Math.floor(o.st.day) })));
  expect(after.act).not.toBe('sit');
  expect(after.vis).toBe(true); expect(after.trace).toEqual(sit.trace); // Tasse und Krümel bleiben am Platz …
  expect(after.d).toBe(after.today);
  await page.evaluate(() => { window.__st.day = Math.floor(window.__st.day) + 1; });
  await page.waitForFunction(() => window.__api.tx((o) => !o.rastTraceM.visible), null, { timeout: 90000 });
  expect(await page.evaluate(() => window.__api.tx((o) => o.rastTraceM.visible))).toBe(false); // … bis zum nächsten Tag
  expect(errors).toEqual([]);
});

test('Pause von Hand anstoßen (Befehl und Menü der Figur), Zeitraffer und Hitze, Regen, Wochenende, Werkbank', async ({ page }) => {
  const errors = await open(page, { raffer: 4 });
  const d = await cozyRuhig(page);
  const r = await page.evaluate(() => {
    const A = window.__api, out = {};
    // Menü der Figur: Beschriftung „Vesper machen“
    out.menu = A.tx((o) => o.OBJX.find((x) => x.k === 'fig').def().a.find((e) => e[0] === 'rast' || e[0] === 'rastEnd'));
    out.satz = A.tx((o) => o.REG.pause.sprueche.includes(A.sayV('rast')));
    // Haltung sit: vier Bilder, alle gezeichnet und verschieden
    out.bilder = [0, 1, 2, 3].map((f) => A.chrImg('sit', f, { rast: 'most|brot' }));
    // Zeitraffer: keine Pause
    window.__st.speed = 1; out.schnell = A.tx((o) => o.rastStart(performance.now(), true)); window.__st.speed = 0;
    // Plätze: Bank zuerst; ohne Bank an Werkbank oder Schwelle, auch bei Regen unter dem Dach; bei Hitze im Schatten
    out.ohne = A.tx((o) => o.rastSpot(Math.floor(o.st.day)).k);
    A.tx((o) => { o.GARD.deko = []; });
    A.cmd('ups', { bench: true });
    // bei trübem Wetter und bei Regen, wenn kein Baum da ist: Werkbank bzw. Schwelle unter dem Dach
    const T = A.tx((o) => o.GARD.trees); A.tx((o) => { o.GARD.trees = []; });
    out.bench = A.tx((o) => o.rastSpot(Math.floor(o.st.day)).k);
    out.dach = A.tx((o) => { const q = Math.floor(o.st.day); o.wxNow.rain = 1; const s = o.rastSpot(q); o.wxNow.rain = 0; return [s.k, s.roof]; });
    A.cmd('ups', {}); out.schwelle = A.tx((o) => o.rastSpot(Math.floor(o.st.day)).k);
    A.tx((o) => { o.GARD.trees = T; });
    A.cmd('ups', {});
    out.heiss = A.tx((o) => { const q = Math.floor(o.st.day), t = o.WX.tmax[q]; o.WX.tmax[q] = 31; const s = o.rastSpot(q); o.WX.tmax[q] = t; return [s.k, s.shade]; });
    out.regen = A.tx((o) => { const q = Math.floor(o.st.day); o.wxNow.rain = 1; const s = o.rastSpot(q); o.wxNow.rain = 0; return [s.k, s.roof]; });
    // Dauer: Wochenende länger als Werktag (der Garten spielt 2020: Tag 4 ist Samstag, Tag 6 Montag), bei Regen unter dem Dach länger
    window.__st.day = 6; const wk = A.tx((o) => { const sp = o.rastSpot(6); return [o.wdOf(o.st.year, 6), o.rastMs(6, sp)]; });
    window.__st.day = 4; const we = A.tx((o) => { const sp = o.rastSpot(4); return [o.wdOf(o.st.year, 4), o.rastMs(4, sp)]; });
    out.dauer = { wk, we };
    return out;
  });
  expect(r.menu[0]).toBe('rast'); expect(r.menu[1]).toBe('Vesper machen');
  expect(r.satz).toBe(true);
  expect(new Set(r.bilder).size).toBe(4);
  expect(r.schnell).toBe(false);
  expect(r.ohne).toBe('bank'); expect(r.bench).toBe('werkbank'); expect(r.schwelle).toBe('schwelle');
  expect(r.heiss[1]).toBeTruthy(); expect(r.regen[0]).toBe('schwelle'); expect(r.regen[1]).toBeTruthy(); expect(r.dach[1]).toBeTruthy();
  expect(r.dauer.wk[0]).toBe('Mo'); expect(r.dauer.we[0]).toBe('Sa');
  expect(r.dauer.we[1]).toBeGreaterThan(r.dauer.wk[1] * 1.2);
  // Befehl „Vesper machen“ (wie im Menü): die Figur geht hin und setzt sich
  await page.evaluate((d) => { window.__st.day = d; window.__api.tx((o) => { o.FIG.carry = null; }); }, d);
  await ruhe(page);
  expect(await page.evaluate(() => window.__api.cmd('rast'))).toBe(true);
  await amZiel(page, () => window.__api.tx((o) => o.RAST.phase === 'sit'));
  // Hund kommt und bettelt (Bild), Spatzen kommen zu den Krümeln
  await page.waitForFunction(() => window.__api.tx((o) => o.DOG.st === 'beg'), null, { timeout: 90000 });
  expect(errors).toEqual([]);
});

test('Werkzeuge behalten beim Tragen und Arbeiten ihre Farbe, in jeder Region', async ({ page }) => {
  const errors = await open(page), farben = {}; for (const region of REGIONEN) farben[region] = await rechner({ region }).evaluate(() => window.__api.tx((o) => Object.assign({}, o.TOOLC)));
  const R = await page.evaluate(async (farben) => {
    // feste Figur: die ausgewürfelte könnte eine Jacke in der Farbe des Werkzeugs tragen, die der Arm dann verdeckt
    Object.assign(window.__st.chr, { top: 0, topArt: 'hemd', over: 'keins', overC: 0, pants: 'lang', pantsC: 0, boots: 0, hat: 'stroh', hairC: 1, glasses: 'keine', extra: 'keins', pattern: 'uni', own: true }); // own: sonst gilt die Kleidung der Region, und das Hemd wechselt unten nicht
    const A = window.__api, T = A.tx((o) => o.TOOLC), alle = {}, hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
    const zahl = async (url, col) => { const i = new Image(); i.src = url; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const D = g.getImageData(0, 0, c.width, c.height).data, q = hex(col); let n = 0; for (let k = 0; k < D.length; k += 4) if (D[k + 3] > 200 && Math.abs(D[k] - q[0]) + Math.abs(D[k + 1] - q[1]) + Math.abs(D[k + 2] - q[2]) < 10) n++; return n; };
    for (const [region, F] of Object.entries(farben)) {
      Object.assign(T, F); A.tx((o) => Object.keys(o.toolTx).forEach((k) => { delete o.toolTx[k]; })); window.__st.chr.top = window.__st.chr.top ? 0 : 1; // gemerkte Bilder weg, auch die der Figur (anderes Hemd): sonst kämen die der vorigen Farben
      const out = (alle[region] = {});
      // [Werkzeug, Arbeitshaltung, Zusatz, Farbe]
      for (const [k, pose, ex, col] of [['kanne', 'water', {}, 'kanne'], ['schlauch', 'water', { tool: 'hose' }, 'schlauch'], ['spaten', 'dig', { tool: 'spaten' }, 'stahl'], ['gabel', 'dig', { tool: 'gabel' }, 'stahl'], ['rechen', 'rake', {}, 'zinken']]) {
        const leer = await zahl(A.chrImg('idle', 0, {}), T[col]);
        out[k] = [await zahl(A.chrImg('idle', 0, {}, k, 'carry'), T[col]) - leer, await zahl(A.chrImg(pose, 0, ex), T[col]) - leer];
      }
    }
    return alle;
  }, farben);
  expect(Object.keys(R)).toEqual(REGIONEN);
  for (const [region, r] of Object.entries(R)) for (const [k, [tragen, arbeit]] of Object.entries(r)) { expect(tragen, region + ': ' + k + ' getragen').toBeGreaterThan(15); expect(arbeit, region + ': ' + k + ' in Arbeit').toBeGreaterThan(15); }
  expect(errors).toEqual([]);
});

test('Tipp auf die Figur in der Beetansicht öffnet ihr Menü', async ({ page }) => {
  const errors = await open(page);
  await gaertnern(page);
  await page.evaluate(() => window.__api.focus(0)); await ruhe(page);
  let wo = ''; await expect.poll(async () => { const alt = wo; wo = await page.evaluate(() => window.__api.life().fig.join()); return wo === alt; }, { intervals: [400] }).toBe(true); // sie läuft noch ans Beet: erst antippen, wenn sie steht
  const p = await figPunkt(page); expect(p).not.toBeNull();
  await page.mouse.click(p[0], p[1]);
  const vesper = page.locator('#objMenu button', { hasText: 'Vesper machen' });
  await expect(vesper).toBeVisible();
  await vesper.click({ force: true }); // die Pause ist im Garten zu sehen
  await page.waitForFunction(() => window.__st.lvl === 'garden' && window.__api.tx((o) => o.RAST.on), null, { timeout: 90000 });
  expect(errors).toEqual([]);
});

test('Bank und Stuhl: die Figur sitzt auf dem Möbel, schaut nach vorn und steht davor wieder auf', async ({ page }) => {
  test.setTimeout(120000);
  const errors = await open(page);
  await gaertnern(page, 140);
  const r = await page.evaluate(() => window.__api.tx((o) => {
    const out = [];
    for (const [k, id] of [['holzbank', 'bank'], ['plastikstuhl', 'stuhl']]) for (const r of [0, 1, 2, 3]) {
      const m = { id: 'm1', k, x: 0.8, z: 1.6, r }; o.GARD.deko = [m]; o.GARD.trees = [];
      const s = o.RASTSPOT[id](); if (!s) { out.push([k, r, null]); continue; }
      const a = r * Math.PI / 2, vor = (x, z) => (x - m.x) * Math.sin(a) + (z - m.z) * Math.cos(a), quer = (x, z) => Math.abs((x - m.x) * Math.cos(a) - (z - m.z) * Math.sin(a));
      out.push([k, r, { sitzVor: vor(s.seat.x, s.seat.z), sitzQuer: quer(s.seat.x, s.seat.z), y: s.seat.y, zugangVor: vor(s.x, s.z), blick: [s.seat.fx * Math.sin(a) + s.seat.fz * Math.cos(a)][0] }]);
    }
    return out;
  }));
  expect(r).toHaveLength(8);
  for (const [k, q, s] of r) {
    const n = k + ' r' + q; expect(s, n).not.toBeNull();
    expect(s.sitzVor, n).toBeGreaterThan(0); expect(s.sitzVor, n).toBeLessThan(0.2); expect(s.sitzQuer, n).toBeLessThan(0.01); // auf der Sitzfläche, nicht in der Lehne
    expect(s.y, n).toBeGreaterThanOrEqual(0); expect(s.y, n).toBeLessThan(0.12); expect(s.zugangVor, n).toBeGreaterThan(0.25); expect(s.blick, n).toBeCloseTo(1, 5);
  }
  // im Spiel: hingehen, sitzen, aufstehen
  const vor = await page.evaluate(() => window.__api.tx((o) => { const d = Math.floor(o.st.day); o.WX.rain[d] = 0; o.WX.tmax[d] = 16; o.GARD.deko = [{ id: 'b1', k: 'holzbank', x: 0.8, z: 1.6, r: 1 }, { id: 't1', k: 'metalltisch', x: 0.8, z: 0.65, r: 0 }]; o.GARD.trees = []; const s = o.RASTSPOT.bank(); o.FIG.x = s.x; o.FIG.z = s.z; o.FIG.path = []; o.FIG.carry = null; o.st.speed = 0; return [o.rastSpot(d).k, o.rastStart(performance.now(), true)]; }));
  expect(vor).toEqual(['bank', true]);
  await page.waitForFunction(() => window.__api.tx((o) => o.RAST.phase === 'sit' && !!o.FIG.seat), null, { timeout: 90000 });
  // die Pause hat eine Dauer: davon hängen der zweite Spruch und die Vögel an den Krümeln ab
  expect(await page.evaluate(() => window.__api.tx((o) => o.RAST.until - o.RAST.t0))).toBeGreaterThan(5000);
  const sitz = await page.evaluate(() => window.__api.tx((o) => [o.FIG.x - 0.8, o.FIG.z - 1.6]));
  expect(sitz[0]).toBeGreaterThan(0); expect(sitz[0]).toBeLessThan(0.2); expect(Math.abs(sitz[1])).toBeLessThan(0.05);
  await page.evaluate(() => window.__api.tx((o) => o.rastEnd(performance.now())));
  const steht = await page.evaluate(() => window.__api.tx((o) => [o.FIG.x - 0.8, !!o.FIG.seat]));
  expect(steht[0]).toBeGreaterThan(0.25); expect(steht[1]).toBe(false);
  expect(errors).toEqual([]);
});

test('Figur: kein grelles Augenweiß bei dunkler Haut, Kapuze verdeckt das Haar, Schirm und Mäher in der Hand, Gesten sichtbar', async ({ page }) => {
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

test('Halsband trägt die Farbe des Oberteils; früher selbst geänderte Farben bleiben', async () => {
  const r = await rechner().evaluate(() => window.__api.tx((o) => { const st = window.__st, out = []; for (const top of [0, 2]) { st.chr = o.sanChr(Object.assign({}, o.CHR0, { top, own: true })); out.push([o.halsband(), o.CHR.top[top]]); } return out; }));
  r.forEach(([a, b]) => expect(a).toBe(b)); expect(r[0][0]).not.toBe(r[1][0]);
  const alt = await rechner({ speicher: { 'wachstum-palette-custom': '{"17":"#224466"}' } }).evaluate(() => window.__api.tx((o) => [o.STYLE.paletteName, o.STYLE.palette.rolle('Laub')]));
  expect(alt).toEqual(['basis20', '#224466']);
});

test('Gesten nach Region, Wetter und Uhrzeit: Handy nur in Süddeutschland, im Regen kein Buch', async () => {
  const sicht = (region) => rechner({ region }).evaluate(() => window.__api.tx((o) => {
    const alle = new Set(); [40, 100, 160, 200, 260, 320].forEach((d) => { window.__st.day = d; for (let h = 0; h < 24; h++) o.gestenJetzt(h).forEach((g) => alle.add(g[0])); });
    return { alle: [...alle], regen: (() => { o.wxNow.rain = 3; window.__st.day = 200; const l = []; for (let h = 0; h < 24; h++) o.gestenJetzt(h).forEach((g) => l.push(g[0])); return l; })(), mitZeichnung: [...alle].every((k) => o.IA[k] > 0) };
  }));
  const [sued, lig, jp] = await Promise.all(['sued', 'lig', 'jp'].map(sicht));
  expect(sued.alle).toContain('phone');
  for (const r of [lig, jp]) { expect(r.alle).not.toContain('phone'); expect(r.alle).toContain('buch'); expect(r.regen.length).toBeGreaterThan(0); expect(r.regen).not.toContain('buch'); expect(r.regen).not.toContain('notiz'); expect(r.mitZeichnung).toBe(true); }
  expect(jp.alle).toContain('notiz');
});

test('Pause: Steht eine Bank oder ein Stuhl bereit, sitzt bei mildem Wetter niemand auf dem Boden, in jeder Region', async () => {
  for (const region of REGIONEN) {
    const r = await rechner({ region }).evaluate(() => window.__E(`(() => {
      const d = Math.floor(st.day), q = dI(d), arten = [...SITZBANK, 'plastikstuhl', 'monobloc'], ort = (tmax, regen) => { WX.tmax[q] = tmax; WX.rain[q] = regen; wxNow.rain = regen; wxNow.snow = 0; const s = rastSpot(d); return s && s.k; };
      const x = [], frei = dekoList().filter((b) => !arten.includes(b.k)); let platz = null; GARD.deko = frei;
      for (let i = -30; i <= 30 && !platz; i++) for (let j = -30; j <= 30 && !platz; j++) { GARD.deko = frei.concat({ id: 'pr', k: 'gelbebank', x: i / 5, z: j / 5, r: 0 }); if (dekoSitz(GARD.deko[frei.length])) platz = [i, j]; }
      const mild = ort(17, 0), warm = ort(22, 0); GARD.deko = frei; const ohne = ort(12, 0); GARD.trees.forEach((t) => { t.s.age = 1; });
      return { platz: !!platz, mild, warm, ohne, hatBaumplatz: ohne === 'baum' }; })()`));
    expect(r, region).toMatchObject({ platz: true, mild: 'bank', warm: 'bank', hatBaumplatz: false });
  }
});

test('Klettern: erst zur Leiter gehen, dann Sprosse für Sprosse; oben hält eine Hand fest', async () => {
  const r = await rechner({}).evaluate(() => window.__E(`(() => { const C = { h: 1.2, sx: 0, sz: 0, x: 1, z: 0 }, L = []; for (let e = 0; e < CLIMBT[3]; e += 50) L.push([e, ...climbAt(e, C)]); return { L, T: CLIMBT }; })()`));
  const [a, b, c] = r.T, geh = r.L.filter((x) => x[0] < a), hoch = r.L.filter((x) => x[0] >= a && x[0] < b), oben = r.L.filter((x) => x[0] >= b && x[0] < c);
  expect(geh.every((x) => x[1] === 'walk' && x[3] === 0)).toBe(true); expect(hoch.every((x) => x[1] === 'climb')).toBe(true); expect(oben.every((x) => x[1] === 'reach')).toBe(true);
  expect(new Set(hoch.map((x) => x[2]))).toEqual(new Set([0, 1, 2, 3])); // beide Hände und beide Knie im Wechsel
  const stufen = hoch.map((x, i) => (i ? x[3] - hoch[i - 1][3] : 0)); expect(Math.min(...stufen)).toBeGreaterThanOrEqual(0); expect(stufen.filter((s) => s < 0.001).length).toBeGreaterThan(5); // steigt in Schritten, nicht gleichmäßig
});

test('Namenswürfel: Namen der Region, nie zweimal derselbe', async () => {
  const r = await rechner({ region: 'jp' }).evaluate(() => window.__api.tx((o) => { let n = 'Hanako'; const l = []; for (let i = 0; i < 40; i++) { const m = o.chrNameNeu(n); l.push(m !== n); n = m; } return { neu: l.every(Boolean), n }; }));
  expect(r.neu).toBe(true); expect(r.n).not.toBe('Gärtnerin');
});

test('Bank antippen: „Hier hinsetzen“; Editor: Namen würfeln und Rückgängig', async ({ page }) => {
  const errors = await open(page, { before: (p) => p.addInitScript(() => { if (!localStorage.getItem('wachstum-profil')) localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: 'lig', st: {} })); }) });
  await page.evaluate(() => { window.__st.day = 160; window.__api.uiMode('cozy'); });
  const id = await page.evaluate(() => window.__api.tx((o) => o.GARD.deko.find((d) => o.dekoSitz(d)).id));
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); // die Figur erscheint erst mit dem nächsten Bild
  expect(await page.evaluate((i) => window.__api.cmd('sitz', i), id)).toBe(true);
  await expect.poll(() => page.evaluate(() => window.__api.tx((o) => [o.RAST.phase, o.RAST.spot && o.RAST.spot.k].join())), { timeout: 30000 }).toBe('sit,bank');
  await page.evaluate(() => window.__api.open('chrEdit'));
  const vor = await page.inputValue('#chrName');
  await page.click('#chrNmDice');
  await expect(page.locator('#chrName')).not.toHaveValue(vor);
  await page.click('#chrUndo');
  await expect(page.locator('#chrName')).toHaveValue(vor);
  await expect(page.locator('#chrUndo')).toBeDisabled();
  expect(errors).toEqual([]);
});

test('Figur: Regionsstück frei, andere erst später; alte Figuren ohne neue Felder laden', async () => {
  const lies = (region) => rechner({ speicher: { 'wachstum-profil': JSON.stringify({ v: 1, reg: region, st: {}, stufen: true, unlocks: { allFree: false, items: {} } }) } }).evaluate(() => window.__api.tx((o) => ({ over: o.chrOverNow(), spaeter: (() => { for (let i = 0; i < 400 && o.fundGib('harvest'); i++); return o.chrOverNow(); })(), alt: o.sanChr({ name: 'Alt', topArt: 'hemd', top: 3 }), falsch: o.sanChr({ over: 'toga', face: 'x', overC: 99 }) })));
  const [sued, jp] = await Promise.all([lies('sued'), lies('jp')]);
  expect(sued.over).toContain('walk'); expect(sued.over).not.toContain('hanten');
  expect(jp.over).toContain('hanten'); expect(jp.over).not.toContain('leinen');
  expect(sued.spaeter).toEqual(expect.arrayContaining(['walk', 'leinen', 'hanten'])); // als Fundstücke (E47)
  expect(sued.alt).toMatchObject({ name: 'Alt', topArt: 'hemd', top: 3, over: 'keins', face: 'normal' });
  expect(sued.falsch.overC).toBeLessThan(6);
  expect(sued.falsch).toMatchObject({ over: 'keins', face: 'normal' });
});

test('Editor zeigt Gesichter und zweite Schicht, jedes Stück sieht anders aus; Lichterkette umhängen mit Vorschau', async ({ page }) => {
  const errors = await open(page);
  const gleich = await page.evaluate(() => {
    const D = window.__api.chrDraw, bild = (ch, angle) => { const c = document.createElement('canvas'); c.width = D.CW; c.height = D.CH; const g = c.getContext('2d'); D.draw(g, Object.assign({}, D.CHR0, { hat: 'keiner' }, ch), 'idle', 0, false, false, { angle }); return c.toDataURL(); };
    return ['f', 'q', 's'].flatMap((a) => [['face', D.CHR.face], ['over', D.CHR.over]].filter(([k, l]) => new Set(l.map((v) => bild({ [k]: v }, a))).size !== l.length).map(([k]) => a + k));
  });
  expect(gleich).toEqual([]);
  await page.evaluate(() => { window.__st.day = 170; window.__api.uiMode('cozy'); const k = window.__api.tx((o) => JSON.parse(JSON.stringify(o.kitOf()))); k.solar = 2; window.__api.cmd('shedKit', k); window.__api.open('chrEdit'); });
  await page.click('[data-k=face][data-v=reif]');
  await page.click('#chrTabs [data-v=kleid]');
  await page.click('[data-k=over][data-v=weste]');
  expect(await page.evaluate(() => [window.__st.chr.face, window.__st.chr.over])).toEqual(['reif', 'weste']);
  await page.click('#dlg [data-x=close]');
  await page.evaluate(() => window.__api.open('power'));
  await page.click('[data-pw=ort]');
  await expect(page.locator('#placeT')).toHaveText(/ bis .*, \d,\d m$/); await expect(page.locator('#placeGo')).toBeVisible(); // ein passendes Paar ist vorgeschlagen, ein Tipp beginnt neu
  const tipp = async (id) => { const wo = () => page.evaluate((i) => { const a = window.__api.tx((o) => o.ankerListe().find((x) => x.id === i)); return window.__api.xyOf(a.p.x, a.p.z, a.p.y); }, id); let v = await wo(); await expect.poll(async () => { const n = await wo(), d = Math.hypot(n.x - v.x, n.y - v.y); v = n; return d; }, { intervals: [250] }).toBeLessThan(0.5); await page.mouse.click(v.x, v.y); };
  await tipp('pfosten:0'); await expect(page.locator('#placeT')).toHaveText('Zweiten Punkt antippen'); await expect(page.locator('#placeGo')).toBeHidden();
  await tipp('pfosten:1'); await expect(page.locator('#placeT')).toHaveText(/^Pfosten bis Pfosten, \d,\d m$/);
  expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.power && o.GARD.power.lights && o.GARD.power.lights.a) || 'dach:kl')).toBe('dach:kl'); // erst die Vorschau
  await page.click('#placeGo');
  expect(await page.evaluate(() => window.__api.tx((o) => { const l = o.GARD.power.lights; return [l.a, l.b]; }))).toEqual(['pfosten:0', 'pfosten:1']);
  expect(errors).toEqual([]);
});

test('Freundschaftsbuch: neue Figur, Wechsel zurück, Aussehen bleibt bei der Figur, übersteht Neuladen und Regionswechsel', async () => {
  const r = rechner({}), eins = await r.evaluate(() => { const st = window.__st, A = window.__api; st.chr = Object.assign({}, st.chr, { name: 'Alma', own: true, hair: 1 }); A.save(); const a = st.figId; A.cmd('figNeu'); st.chr.name = 'Bruno'; A.save(); const b = st.figId; A.cmd('figWechsel', a); return { a, b, name: st.chr.name, hair: st.chr.hair, figs: st.figs.map((f) => f.c.name), selbst: A.cmd('figWeg', a) }; });
  expect(eins).toEqual({ a: 1, b: 2, name: 'Alma', hair: 1, figs: ['Alma', 'Bruno'], selbst: false });
  const zwei = await r.neuLaden((g, p) => { p.reg = 'jp'; }).evaluate(() => { const st = window.__st, A = window.__api, v = [st.figs.map((f) => f.c.name), st.chr.name]; A.cmd('figWeg', 2); return v.concat([st.figs.length]); });
  expect(zwei).toEqual([['Alma', 'Bruno'], 'Alma', 1]);
});

test('Tiererklärung in Ligurien: sieht aus wie ein Hinweis, die Figur spricht dabei nicht Deutsch', async ({ page }) => {
  await open(page); const s = await page.evaluate(() => { const t = document.querySelector('#critTip'), b = document.querySelector('#bubble'); t.hidden = false; const a = [getComputedStyle(t).backgroundColor, getComputedStyle(b).backgroundColor, getComputedStyle(t, '::after').content]; t.hidden = true; return a; });
  expect(s[0]).not.toBe(s[1]); expect(s[2]).toBe('none');
});

test('Sprüche: jede Handlung hat zehn Varianten, nie zweimal hintereinander derselbe Satz', async () => {
  const page = rechner();
  const n = await page.evaluate(() => window.__api.says());
  ['poop', 'twigs', 'nest', 'water', 'spray', 'comp', 'leaf', 'slug', 'fleece', 'turn', 'roof', 'cut', 'plant', 'clear', 'pile', 'done', 'pre', 'pick', 'pet',
    'Tcut', 'Tthin', 'TwaterT', 'TfleeceT', 'Tband', 'Tfall', 'Trake', 'Tmumien', 'Tmonilia', 'Tgraft', 'Treiser', 'Tleim',
    'tool_leiter', 'tool_spaten', 'tool_gabel', 'tool_rechen', 'tool_vlies', 'tool_kasten', 'tool_kanne', 'tool_schirm', 'tool_maeher', 'tool_schlauch'].forEach((k) => expect(n[k], k).toBeGreaterThanOrEqual(10));
  const seq = await page.evaluate(() => Array.from({ length: 40 }, () => window.__api.sayV('slug')));
  expect(new Set(seq).size).toBeGreaterThanOrEqual(6);
  for (let i = 1; i < seq.length; i++) expect(seq[i]).not.toBe(seq[i - 1]);
});

test('Gesten im Stand und Gedanken zwischendurch', async ({ page }) => {
  const errors = await open(page, { raffer: 4 });
  await cozy(page, { day: 160 });
  const ia = await until(page, () => window.__api.life().ia, 80000); // C3-6: in papier startet das Spiel rund 3 s später und die Gärtnerin läuft vorher eine Runde: mehr Zeit
  expect(['look', 'scrape', 'stretch', 'phone', 'buch', 'notiz', 'werkzeug', 'ferne']).toContain(ia);
  const th = await until(page, () => { window.__api.think(); return window.__api.life().thought; }, 40000);
  expect(th.length).toBeGreaterThan(3);
  expect(errors).toEqual([]);
});

test('Regen: die Figur holt den Schirm oder zieht die Regenjacke an', async ({ page }) => {
  const errors = await open(page, { raffer: 4 });
  const rd = await page.evaluate(() => window.__api.faunaDays().worm.find((d) => d > 150));
  await cozy(page, { day: rd + 0.3 });
  const w = (await life(page)).rainWear; expect(['schirm', 'jacke']).toContain(w);
  const ok = await until(page, () => { const l = window.__api.life(); return l.carry === 'schirm' || l.jacket; }, 80000);
  expect(ok).toBe(true);
  expect(errors).toEqual([]);
});

test('Steht die Figur hinter einem Baum, wird er halb durchsichtig, sonst nicht', async ({ page }) => {
  const errors = await stehend(page);
  const f0 = await page.evaluate(() => window.__api.fades());
  const t = f0.trees[0], c = f0.cam;
  // hinter dem Baum: von der Kamera aus gesehen ein Stück weiter weg
  await page.evaluate(([x, z]) => window.__api.figAt(x, z), [t.x - c[0] * 0.5, t.z - c[2] * 0.5]);
  await page.waitForFunction((id) => window.__api.fades().trees.find((q) => q.id === id).f === 0.4, t.id, { timeout: 5000 });
  // davor: der Baum ist wieder ganz zu sehen
  await page.evaluate(([x, z]) => window.__api.figAt(x, z), [t.x + c[0] * 0.8, t.z + c[2] * 0.8]);
  await page.waitForFunction((id) => window.__api.fades().trees.find((q) => q.id === id).f === 1, t.id, { timeout: 5000 });
  // in der Planung gibt es keine Figur, also blendet auch nichts aus
  await page.evaluate(([x, z]) => window.__api.figAt(x, z), [t.x - c[0] * 0.5, t.z - c[2] * 0.5]);
  await page.evaluate(() => window.__api.uiMode('plan'));
  await page.waitForFunction(() => window.__api.fades().trees.every((q) => q.f === 1), null, { timeout: 5000 });
  expect(errors).toEqual([]);
});

test('Kleidung nach Wetter: Regenjacke, Winterjacke, Sommersachen; abschaltbar', async ({ page }) => {
  const errors = await stehend(page);
  const r = await page.evaluate(() => {
    const D = window.__api.chrDraw, base = Object.assign({}, D.CHR0, { hat: 'kappe' });
    return {
      mild: D.dress(base, '', false), regen: D.dress(base, 'regen', true), kalt: D.dress(base, 'kalt', false),
      heiss: D.dress(Object.assign({}, base, { hat: 'muetze' }), 'heiss', false), nass: D.dress(base, '', true)
    };
  });
  expect(r.mild.wear).toBeUndefined();
  expect(r.regen).toMatchObject({ wear: 'regen', feet: 'gummi', hat: 'kapuze' });
  expect(r.kalt).toMatchObject({ wear: 'kalt', hat: 'muetze', feet: '' });
  expect(r.heiss).toMatchObject({ wear: 'heiss', feet: 'sandale', hat: 'stroh' });
  expect(r.nass).toMatchObject({ feet: 'gummi', hat: 'kappe' });
  // das Wetter des Tages bestimmt, was die Figur trägt; gespeichert bleibt die eigene Wahl
  const days = await page.evaluate(() => {
    const D = window.__api.chrDraw, out = {};
    for (let d = 1; d <= 365; d++) { const w = D.wearOf(d).w; if (w && !out[w]) out[w] = d; }
    return out;
  });
  expect(Object.keys(days)).toEqual(expect.arrayContaining(['regen', 'kalt', 'heiss']));
  await page.evaluate((d) => { window.__st.day = d; }, days.regen);
  expect(await page.evaluate(() => window.__api.chrDraw.worn().hat)).toBe('kapuze');
  expect(await page.evaluate(() => window.__st.chr.hat)).not.toBe('kapuze');
  // im Charaktermenü abschalten: dann trägt sie, was gewählt ist
  await menue(page, 'chrEdit');
  await page.waitForSelector('#chrPrev');
  await page.click('#chrWx'); await page.click('#chrWx'); await expect(page.locator('#chrWx')).toHaveAttribute('data-v', 'kalt');
  await page.uncheck('#chrWet');
  await page.click('#dlg [data-x=close]');
  expect(await page.evaluate(() => window.__st.chr.wetter)).toBe(false);
  expect(await page.evaluate(() => window.__api.chrDraw.worn().wear)).toBeUndefined();
  expect(errors).toEqual([]);
});

test('Werkzeuge: Spaten mit dem Fuß, Rechen, Gießkanne mit Strahl, alle Bilder gezeichnet', async ({ page }) => {
  const errors = await startTake(page);
  // jedes Arbeitsbild enthält etwas, auch Grabgabel und Leiterposen
  const empty = await page.evaluate(() => window.__api.tx((o) => {
    const out = []; [['dig', { tool: 'spaten' }], ['dig', { tool: 'gabel' }], ['rake', {}], ['water', {}], ['climb', {}], ['reach', {}], ['reach', { tool: 'pick' }]].forEach(([p, ex]) => { for (let f = 0; f < 4; f++) {
      const c = document.createElement('canvas'); c.width = 200; c.height = 240; const g = c.getContext('2d'); o.drawChr(g, o.chrWorn(), p, f, p === 'climb' || p === 'reach', false, ex);
      const a = g.getImageData(0, 0, 200, 240).data; let n = 0; for (let i = 3; i < a.length; i += 4) if (a[i] > 40) n++; if (n < 2000) out.push(p + f); } });
    return out; }));
  expect(empty).toEqual([]);
  await page.evaluate(() => window.__api.tx((o) => o.figDo(o.bedSpot(o.BEDS[0]), 'kneel', 'Kompost', null, 'comp')));
  await actIs(page, 'dig');
  expect(await page.evaluate(() => window.__api.tx((o) => o.FIG.carry))).toBe('spaten');
  await page.evaluate(() => window.__api.tx((o) => o.figDo(o.bedSpot(o.BEDS[1]), 'kneel', 'Rechen', null, 'cover')));
  await actIs(page, 'rake');
  expect(errors).toEqual([]);
});

test('Leiter: an den Baum lehnen, hochsteigen, in der Krone schneiden, wieder herunter', async ({ page }) => {
  const errors = await startTake(page, { raffer: 4 });
  await page.evaluate(() => window.__api.tx((o) => o.figDo(o.treeSpot(o.GARD.trees[0]), 'kneel', 'Schneiden', null, 'Tcut')));
  await actIs(page, 'climb');
  // oben: die Füße stehen über dem Boden, die Krone wird halb durchsichtig
  await page.waitForTimeout(650); // 2,6 s Spielzeit
  const top = await page.evaluate(() => window.__api.tx((o) => ({ h: o.FIG.climb && o.FIG.climb.h, up: o.chrY(), fade: Object.values(o.TREES3).map((T) => T.fw)[0] })));
  expect(top.h).toBeGreaterThan(0.15);
  expect(top.up).toBeGreaterThan(0.1);
  expect(top.fade).toBeLessThan(0.9);
  // nach gut sechs Sekunden Spielzeit wieder unten, Leiter weg
  await page.waitForFunction(() => window.__api.tx((o) => !o.FIG.climb && o.chrY() < 0.01), null, { timeout: 9000 });
  expect(errors).toEqual([]);
});

test('Ohne Haare ist der Kopf schräg von hinten so breit wie gerade von hinten', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  const breit = await page.evaluate(async () => {
    const hi = window.__api.tx((o) => o.CHR.hair.indexOf('glatze')); Object.assign(window.__st.chr, { hair: hi, hat: 'keiner' });
    const mass = async (angle) => { const i = new Image(); i.src = window.__api.chrImg('stand', 0, { angle }); await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const k = i.height / 240;
      return [72, 80, 90, 98].map((y) => { const d = g.getImageData(0, Math.round(y * k), i.width, 1).data, x = []; for (let q = 0; q < i.width; q++) if (d[q * 4 + 3] > 128) x.push(q); return (x[x.length - 1] - x[0]) / k; }); };
    return [await mass('qb'), await mass('b')];
  });
  breit[0].forEach((w, i) => expect(Math.abs(w - breit[1][i]), JSON.stringify(breit)).toBeLessThan(6));
  expect(errors).toEqual([]);
});

test('Falten und Wangen sind eigene Schalter; ältere Figuren sehen aus wie vorher', async () => {
  const r = await rechner({}).evaluate(() => { const E = window.__E, F = (o) => E(`(() => { const c = sanChr(Object.assign({}, CHR0, ${JSON.stringify(o)})); return [CHRM.freckles.hat(c, 'falten'), CHRM.freckles.hat(c, 'wangen'), c.face]; })()`);
    return { alt: F({ face: 'reif' }), ohne: F({ face: 'reif', falten: false }), wach: F({ face: 'wach', falten: true, wangen: false }), schlicht: F({}) }; });
  expect(r.alt).toEqual([true, true, 'reif']); expect(r.ohne).toEqual([false, true, 'reif']); expect(r.wach).toEqual([true, false, 'wach']); expect(r.schlicht.slice(0, 2)).toEqual([false, true]);
});

test('PUP_KAT: jede Katalog-Option und jede Ansicht rendert sauber', async ({ page }) => {
  const errors = await open(page, { keepTour: false });
  const res = await page.evaluate(() => window.__api.tx((o) => {
    const base = {
      skin: 1, hairC: 1, hair: 'dutt', hat: 'stroh',
      topArt: 'tee', top: 2, pattern: 'streifen',
      pants: 'shorts', pantsC: 1, bootArt: 'sandale', boots: 0,
      glasses: 'rund', beard: 'keiner', extra: 'guertel',
    };
    const pxCount = (ch, pose, f, back, blink, ex) => {
      const c = document.createElement('canvas');
      c.width = 200; c.height = 240;
      const g = c.getContext('2d');
      o.drawChr(g, ch, pose, f, !!back, !!blink, ex || {});
      const d = g.getImageData(0, 0, 200, 240).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++;
      return { n, url: c.toDataURL() };
    };

    const empty = [];
    const views = ['f', 'q', 's', 'qb', 'b'];
    views.forEach((angle) => {
      const { n } = pxCount(base, 'idle', 0, angle === 'b' || angle === 'qb', false, { angle });
      if (n < 2000) empty.push(`view:${angle}(${n})`);
    });

    // Katalog-Stichprobe für alle offenen Gruppen (Rückfall auf bekannte Schlüssel, falls PUP_KAT nicht exportiert)
    const keys = {
      hair: ['dutt', 'kurz', 'bob', 'lang', 'zopf', 'locken', 'glatze'],
      beard: ['keiner', 'stoppel', 'schnurrbart', 'spitzbart', 'vollbart'],
      glasses: ['keine', 'rund', 'eckig'],
      hat: ['keiner', 'stroh', 'sonne', 'kappe', 'muetze', 'kapuze', 'kranz', 'sugegasa'],
      topArt: ['tee', 'hemd', 'pulli', 'regen', 'winter'],
      pattern: ['uni', 'streifen', 'karo'],
      pants: ['hose', 'latz', 'shorts', 'rock'],
      bootArt: ['stiefel', 'sandale', 'gummi'],
      extra: ['', 'sommersprossen', 'brille', 'halstuch', 'guertel'],
    };
    Object.entries(keys).forEach(([field, vals]) => {
      vals.forEach((v) => {
        const ch = Object.assign({}, base, { [field]: v });
        const { n } = pxCount(ch, 'idle', 0, false, false, { angle: 'q' });
        if (n < 2000) empty.push(`${field}=${v}(${n})`);
      });
    });

    // Kernposen inkl. bruchzahliger Frame-Werte (Schutz gegen NaN-Requisiten)
    const poses = [
      ['idle', {}],
      ['walk', {}],
      ['dig', { tool: 'spaten' }],
      ['dig', { tool: 'gabel' }],
      ['rake', {}],
      ['water', {}],
      ['water', { tool: 'hose' }],
      ['kneel', {}],
      ['sit', {}],
      ['basket', {}],
      ['climb', {}],
      ['reach', { tool: 'pick' }],
    ];
    let waterUrl = null, hoseUrl = null;
    poses.forEach(([p, ex]) => {
      [0, 0.3, 1, 2, 3].forEach((f) => {
        const { n, url } = pxCount(base, p, f, p === 'climb' || p === 'reach', false, ex);
        if (n < 2000) empty.push(`pose:${p}:${ex.tool || ''}:${f}(${n})`);
        if (p === 'water' && !ex.tool && f === 0) waterUrl = url;
        if (p === 'water' && ex.tool === 'hose' && f === 0) hoseUrl = url;
      });
    });

    return { empty, hoseDiff: waterUrl !== hoseUrl };
  }));
  expect(res.empty).toEqual([]);
  expect(res.hoseDiff).toBe(true);
  expect(errors).toEqual([]);
});

test('Figur läuft zum gewählten Beet', async ({ page }) => {
  const errors = await open(page, { raffer: 4 });
  await cozy(page);
  const p0 = await page.evaluate(() => window.__fig());
  await reiter(page, 'garten');
  await page.click('.czBed[data-bed="2"]');
  await ruhe(page);
  expect((await page.evaluate(() => window.__fig())).n).toBeGreaterThan(0);
  await page.waitForFunction(() => window.__fig().n === 0, null, { timeout: 90000 });
  const p1 = await page.evaluate(() => window.__fig());
  expect(Math.hypot(p1.x - p0.x, p1.z - p0.z)).toBeGreaterThan(0.5);
  expect(errors).toEqual([]);
});

test('Hüte schneiden das Haar ab: nichts ragt über die Hutkante', async ({ page }) => {
  const errors = await open(page);
  // reine rote Haarfarbe zählen, oberhalb der Kante, bis zu der jeder Hut reicht (Kopfmitte y = 70 im Stand)
  const out = await page.evaluate(() => {
    const { CW, CH, CHR, CHR0, draw } = window.__api.chrDraw, cut = { stroh: 56, sonne: 53, muetze: 69, kappe: 63 }, res = [];
    const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d');
    CHR.hair.forEach((hs, i) => Object.keys(cut).forEach((hat) => [false, true].forEach((back) => {
      g.clearRect(0, 0, CW, CH); draw(g, Object.assign({}, CHR0, { hair: i, hairC: 5, hat }), 'idle', 0, back);
      const d = g.getImageData(0, 0, CW, cut[hat]).data; let n = 0;
      for (let q = 0; q < d.length; q += 4) if (d[q] === 184 && d[q + 1] === 72 && d[q + 2] === 58 && d[q + 3] === 255) n++;
      if (n) res.push(hs + '/' + hat + (back ? '/hinten' : '') + ': ' + n);
    })));
    return res;
  });
  expect(out).toEqual([]);
  expect(errors).toEqual([]);
});

test('Editor: Reiter, gesperrte Hüte nur anprobieren, alter Spielstand bleibt gültig', async ({ page }) => {
  const errors = await open(page);
  // Spielstand von vorher: ohne Muster und Extra und noch ohne Profil (wird vor dem Laden einmal untergeschoben)
  await page.addInitScript(() => { if (sessionStorage.getItem('alt')) return; sessionStorage.setItem('alt', '1'); localStorage.removeItem('wachstum-profil'); const sv = JSON.parse(localStorage.getItem('wachstum-prototyp-v1')); sv.st.chr = { name: 'Alt', skin: 4, hair: 4, hairC: 1, top: 2, pants: 'hose', pantsC: 1, boots: 2, hat: 'muetze' }; sv.st.chrAuto = 0; localStorage.setItem('wachstum-prototyp-v1', JSON.stringify(sv)); });
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(1100);
  await page.evaluate(() => { window.__st.speed = 0; window.__api.uiMode('cozy'); });
  expect(await page.evaluate(() => window.__st.chr)).toMatchObject({ name: 'Alt', hair: 4, pattern: 'uni', extra: 'keins' });
  await menue(page, 'chrEdit');
  await page.waitForSelector('#chrPrev');
  // Sonnenhut ist noch gesperrt: anprobieren geht, gespeichert bleibt die Mütze
  await page.click('.chrOpts [data-k=hat][data-v=sonne]');
  await expect(page.locator('#chrHint')).toContainText('Tomatenkorb');
  await page.click('.chrOpts [data-k=hair][data-v="6"]');
  await page.click('.chrOpts [data-k=freckles]'); // steht seit Etappe Z im Reiter Kopf
  await page.click('#chrTabs [data-v=kleid]');
  await page.click('.chrOpts [data-k=pattern][data-v=karo]');
  await page.click('.chrOpts [data-k=extra][data-v=halstuch]');
  for (let n = 0; n < 3; n++) await page.click('#chrView'); await expect(page.locator('#chrView')).toHaveAttribute('data-v', 'walk'); // ein Knopf, reihum (Spieletest 3, Punkt 54)
  await page.click('#chrUndo');
  await page.click('#dlg [data-x=close]');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('wachstum-prototyp-v1')).st.chr);
  expect(saved).toMatchObject({ name: 'Alt', skin: 4, hair: 6, hat: 'muetze', pattern: 'karo', extra: 'keins', freckles: true });
  expect(errors).toEqual([]);
});

test('Große Werkzeuge holt die Figur aus dem Schuppen, Kleinzeug trägt sie am Gürtel', async ({ page }) => {
  const errors = await open(page, { raffer: 4 });
  await cozy(page, { day: 150 });
  await page.evaluate(() => window.__api.goGarden()); await ruhe(page);
  const h0 = await page.evaluate(() => window.__api.simHash());
  // Kompost braucht den Spaten: erst zum Schuppen
  await page.evaluate(() => window.__api.cmd('act', 'comp', 'III'));
  await page.evaluate(() => window.__api.objOpen('heap')); await page.click('#objMenu [data-o=comp]');
  // erst tippen, wenn die Kamera steht: unterwegs läge das Beet beim Klick schon woanders
  const to = await page.evaluate(async () => { const bild = () => new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 60))); let a, b = window.__api.bedXY(0), n = 0; while (n < 4) { a = b; await bild(); b = window.__api.bedXY(0); n = Math.hypot(a.x - b.x, a.y - b.y) < 0.5 ? n + 1 : 0; } return b; });
  await page.mouse.click(to.x, to.y);
  const shed = await page.evaluate(() => window.__api.tx((o) => ({ x: o.GARD.shed.x - 0.18 * o.SHED.w, z: o.GARD.shed.z + o.SHED.d / 2 + 0.6 })));
  const end = await page.evaluate(() => window.__fig().end);
  expect(Math.hypot(end[0] - shed.x, end[1] - shed.z)).toBeLessThan(0.4);
  expect(await page.evaluate(() => window.__api.carry())).toBeNull();
  await amZiel(page, () => window.__api.carry() === 'spaten');
  // die Rechnung kennt den Gang nicht: Wirkung kam vorher über denselben Befehl
  const data = JSON.parse(await page.evaluate(() => window.__api.modelData()));
  expect(data.acts.filter((a) => a.t === 'comp').map((a) => a.b).sort()).toEqual(['I', 'III']);
  expect(await page.evaluate(() => window.__api.simHash())).not.toBe(h0);
  // nach der Arbeit kommt der Spaten zurück in den Schuppen
  await amZiel(page, () => window.__api.carry() === null);
  // Schere und Korb brauchen keinen Gang: Ausgeizen geht direkt ans Beet
  expect(await page.evaluate(() => window.__api.chrDraw.BIGT.cut)).toBeUndefined();
  expect(errors).toEqual([]);
});

test('Rauchen: von Haus aus aus, nur was es dort gab, nie im Regen; Erntegefäß je Region aus dem Paket (23, N10)', async () => {
  const beet = new Set();
  for (const region of REGIONEN) {
    const r = await rechner({ region }).evaluate(() => window.__E("(() => { const hat = () => gestenJetzt(12).some((g) => g[0] === 'rauch'), aus = [st.rauch, hat()]; wxNow.rain = wxNow.snow = 0; st.rauch = 'zigarette'; const an = hat(), n = rauchN(); wxNow.rain = 3; const nass = hat(); wxNow.rain = 0; st.rauch = 'joint'; return { aus, an, n, nass, joint: hat(), wahl: rauchWahl(), g: REG.gefaess && [gefaessArt(), gefaessArt(true)], echt: !!REG.gefaess && Object.values(REG.gefaess).every((k) => GEFAESS[k] && gabEs('gefaess:' + k)) }; })()"));
    expect(r.aus, region).toEqual(['aus', false]); expect(r.an, region).toBe(true); expect(r.nass, region).toBe(false); expect(r.joint, region).toBe(r.wahl.includes('joint'));
    if (region === 'jp') expect(r.wahl).toEqual(['aus', 'zigarette']); if (region === 'xoc') expect(r.n).toBe('Tabakrohr');
    expect(r.echt, region).toBe(true); beet.add(r.g[0]);
  }
  expect(beet.size).toBe(REGIONEN.length);
});

test('Figureneditor: alle Vorschaukarten und Figur malen sichtbar, ohne rohe Schlüssel oder Fehler', async ({ page }) => {
  const errors = await open(page, { grafik: true });
  await page.evaluate(() => window.__api.open('chrEdit'));
  await expect(page.locator('#chrPrev')).toBeVisible();
  for (const tab of ['kopf', 'kleid']) {
    await page.click('#chrTabs [data-v="' + tab + '"]');
    await expect(page.locator('.chrOpts .th').first()).toBeVisible();
    const res = await page.evaluate((t) => {
      const bad = [];
      const prev = document.getElementById('chrPrev');
      if (prev) {
        const ctx = prev.getContext('2d'), d = ctx.getImageData(0, 0, prev.width, prev.height).data;
        let s = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) s++;
        if (s < prev.width * prev.height * 0.03) bad.push(t + ':chrPrev-leer(' + s + ')');
      }
      document.querySelectorAll('.chrOpts .th').forEach((btn) => {
        const lbl = (btn.textContent || '').trim();
        if (!lbl || /undefined|NaN|\[object Object\]|^[a-z]+_[a-z]+$/.test(lbl)) bad.push(t + ':label:' + lbl);
        const cv = btn.querySelector('canvas');
        if (!cv) { bad.push(t + ':' + lbl + ':kein-canvas'); return; }
        const ctx = cv.getContext('2d'), px = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let solid = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 20) solid++;
        if (solid < cv.width * cv.height * 0.02) bad.push(t + ':' + lbl + ':kaum-Pixel(' + solid + ')');
      });
      return bad;
    }, tab);
    expect(res, 'Tab ' + tab).toEqual([]);
  }
  expect(errors).toEqual([]);
});

// Etappe F0 (docs/archiv/roadmap-bis-v0.45.md): acht gemeldete Fehler, je Fehler mindestens ein Test. Nummern wie in der Roadmap.
const { test, expect } = require('@playwright/test');
const { open, reiter, stufe, tempo } = require('./helpers');
const { REGIONEN, jeRegion } = require('./pruefregionen');
const inRegion = (page, k) => page.addInitScript((r) => { if (!localStorage.getItem('wachstum-profil')) localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: r, st: {} })); localStorage.setItem('wachstum-intro-' + r, '1'); }, k);
const gaertnern = async (page, day) => { await page.evaluate((d) => { if (d) window.__st.day = d; window.__st.chrAuto = 0; window.__api.uiMode('cozy'); }, day); await page.waitForTimeout(400); };
// Bildschirmpunkt auf der Figur (Körpermitte)
// ein Punkt mitten auf der Figur (der Rand bewegt sich beim Atmen)
const figPunkt = (page) => page.evaluate(() => window.__api.tx((o) => { const r = document.querySelector('#gl').getBoundingClientRect(), P = []; for (let y = r.top + 40; y < r.bottom - 40; y += 6) for (let x = r.left + 20; x < r.right - 20; x += 6) { if (document.elementFromPoint(x, y) !== document.querySelector('#gl')) continue; const h = o.hitAt(x, y); if (h && h.k === 'figur') P.push([x, y]); } if (!P.length) return null; const my = P[P.length >> 1][1], Z = P.filter((p) => p[1] === my); return Z[Z.length >> 1]; }));

test('#25 Zuschauen: hervorgehoben ist nur „Zuschauen“, die anderen Stufen sind schlichte Knöpfe', async ({ page }) => {
  const errors = await open(page);
  await gaertnern(page);
  await stufe(page, 'watch');
  await expect(page.locator('#modeSeg [aria-pressed=true]')).toHaveText('Zuschauen');
  const bg = await page.evaluate(() => [...document.querySelectorAll('#modeSeg button')].map((e) => [e.textContent, getComputedStyle(e).backgroundColor]));
  const by = Object.fromEntries(bg);
  expect(by['Gärtnern']).toBe(by['Planen']);
  expect(by['Zuschauen']).not.toBe(by['Gärtnern']);
  await stufe(page, 'cozy');
  await expect(page.locator('#modeSeg [data-m=cozy]')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

for (const reg of REGIONEN) {
  test('#35 Werkzeuge behalten beim Tragen und Arbeiten ihre Farbe: ' + reg, async ({ page }) => {
    await inRegion(page, reg);
    const errors = await open(page);
    const r = await page.evaluate(async () => {
      // feste Figur: die ausgewürfelte könnte eine Jacke in der Farbe des Werkzeugs tragen, die der Arm dann verdeckt
      Object.assign(window.__st.chr, { top: 0, topArt: 'hemd', over: 'keins', overC: 0, pants: 'lang', pantsC: 0, boots: 0, hat: 'stroh', hairC: 1, glasses: 'keine', extra: 'keins', pattern: 'uni' });
      const A = window.__api, T = A.tx((o) => o.TOOLC), hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
      const zahl = async (url, col) => { const i = new Image(); i.src = url; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const D = g.getImageData(0, 0, c.width, c.height).data, q = hex(col); let n = 0; for (let k = 0; k < D.length; k += 4) if (D[k + 3] > 200 && Math.abs(D[k] - q[0]) + Math.abs(D[k + 1] - q[1]) + Math.abs(D[k + 2] - q[2]) < 10) n++; return n; };
      const out = {};
      // [Werkzeug, Arbeitshaltung, Zusatz, Farbe]
      for (const [k, pose, ex, col] of [['kanne', 'water', {}, 'kanne'], ['schlauch', 'water', { tool: 'hose' }, 'schlauch'], ['spaten', 'dig', { tool: 'spaten' }, 'stahl'], ['gabel', 'dig', { tool: 'gabel' }, 'stahl'], ['rechen', 'rake', {}, 'zinken']]) {
        const leer = await zahl(A.chrImg('idle', 0, {}), T[col]);
        out[k] = [await zahl(A.chrImg('idle', 0, {}, k, 'carry'), T[col]) - leer, await zahl(A.chrImg(pose, 0, ex), T[col]) - leer];
      }
      return out;
    });
    for (const [k, [tragen, arbeit]] of Object.entries(r)) { expect(tragen, k + ' getragen').toBeGreaterThan(15); expect(arbeit, k + ' in Arbeit').toBeGreaterThan(15); }
    expect(errors).toEqual([]);
  });
}

test('#36 Tutorial „Vesper machen“: Schritt zeigt den Garten, Tipp auf die Figur wirkt auch im Beet, „Weiter“ hilft', async ({ page }) => {
  const errors = await open(page);
  await gaertnern(page);
  // so bleibt man nach „Gießen“ stehen: im Beet, Schritt „Gießen“ (3 von 8, seit Etappe X nach dem Wetter); „Weiter“ gibt es in jedem Schritt
  await page.evaluate(() => window.__api.tx((o) => { o.st.tut = { i: 2, fr: ['saeen', 'giessen', 'wetter'] }; }));
  await page.evaluate(() => window.__api.focus(0)); await page.waitForTimeout(900);
  expect(await page.evaluate(() => window.__st.lvl)).toBe('bed');
  const p = await figPunkt(page); expect(p).not.toBeNull(); // die Figur ist auch im Beet antippbar
  await expect(page.locator('#coach')).toContainText('3 von 8');
  await page.click('#coachOk');
  await expect(page.locator('#coach')).toContainText('4 von 8');
  await expect(page.locator('#coachOk')).toHaveText('Weiter');
  expect(await page.evaluate(() => window.__st.lvl)).toBe('garden');
  await page.waitForTimeout(1200);
  const vesper = page.locator('#objMenu button', { hasText: 'Vesper machen' });
  // die Figur kann zwischen Zielen und Tippen weitergehen: dann neu zielen
  await expect(async () => { const q = await figPunkt(page); expect(q).not.toBeNull(); await page.mouse.click(q[0], q[1]); await expect(vesper).toBeVisible({ timeout: 1500 }); }).toPass({ timeout: 20000 });
  // auch im Zeitraffer: der Befehl stellt auf langsam und die Figur macht Pause, das Tutorial geht weiter
  await page.evaluate(() => { window.__st.speed = 1; });
  await vesper.click({ force: true }); // Knopf pulsiert im Tutorial
  await expect(page.locator('#coach')).toContainText('5 von 8', { timeout: 20000 }); // Etappe X (X2): erst sieht man ihr beim Hinsetzen zu
  expect(await page.evaluate(() => window.__st.speed)).toBeLessThan(1);
  expect(errors).toEqual([]);
});

test('#36 Tipp auf die Figur in der Beetansicht öffnet ihr Menü', async ({ page }) => {
  const errors = await open(page);
  await gaertnern(page);
  await page.evaluate(() => window.__api.focus(0)); await page.waitForTimeout(1200);
  let wo = ''; await expect.poll(async () => { const alt = wo; wo = await page.evaluate(() => window.__api.life().fig.join()); return wo === alt; }, { intervals: [400] }).toBe(true); // sie läuft noch ans Beet: erst antippen, wenn sie steht
  const p = await figPunkt(page); expect(p).not.toBeNull();
  await page.mouse.click(p[0], p[1]);
  const vesper = page.locator('#objMenu button', { hasText: 'Vesper machen' });
  await expect(vesper).toBeVisible();
  await vesper.click({ force: true }); // die Pause ist im Garten zu sehen
  await page.waitForFunction(() => window.__st.lvl === 'garden' && window.__api.tx((o) => o.RAST.on), null, { timeout: 90000 });
  expect(errors).toEqual([]);
});

test('#37 Bank und Stuhl: die Figur sitzt auf dem Möbel, schaut nach vorn und steht davor wieder auf', async ({ page }) => {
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

test('#31 Grasschnitt: ohne Antwort gilt nach dem Countdown die beste Wahl, „Merken“ hält ihn an', async ({ page }) => {
  const errors = await open(page);
  await page.evaluate(() => { const si = window.setInterval; window.setInterval = (f, ms, ...a) => si(f, ms === 1000 ? 200 : ms, ...a); }); // der Countdown läuft fünfmal so schnell
  await gaertnern(page, 182); await page.waitForTimeout(1500);
  const maehen = () => page.evaluate(() => window.__api.tx((o) => { o.MEAD.cut.fill(o.MEAD.cut[0] - 40); o.st.speed = 1; o.startMow(); }));
  await maehen();
  await expect(page.locator('#dlgT')).toContainText('Grasschnitt');
  await expect(page.locator('#grassCd')).toContainText('Ohne Antwort in');
  const beste = await page.locator('#dlg .grassPick .best').getAttribute('data-gw');
  const n0 = await page.evaluate(() => window.__api.tx((o) => o.ACTS.length + o.TACTS.length));
  await expect(page.locator('#dlg')).toBeHidden({ timeout: 25000 });
  expect(['bed', 'tree', 'heap']).toContain(beste);
  expect(await page.evaluate(() => window.__api.tx((o) => o.ACTS.length + o.TACTS.length))).toBeGreaterThan(n0);
  expect(await page.evaluate(() => window.__st.grass)).toBeFalsy(); // die automatische Wahl wird nicht gemerkt
  await page.evaluate(() => { window.__st.speed = 0; window.__st.day = 200; }); await page.waitForTimeout(800);
  await maehen();
  await expect(page.locator('#grassCd')).toContainText('Ohne Antwort in');
  await page.check('#grassMem');
  await expect(page.locator('#grassCd')).toHaveText('');
  await page.waitForTimeout(3500);
  await expect(page.locator('#dlg')).toBeVisible();
  expect(errors).toEqual([]);
});

test('#32 „Während du weg warst“ sperrt nichts: Garten und Leiste bleiben bedienbar, „×“ und Esc schließen', async ({ page }) => {
  const errors = await open(page);
  await gaertnern(page, 180);
  const zeigen = () => page.evaluate(() => window.__api.tx((o) => { o.showAway(170, true); }));
  await zeigen();
  await expect(page.locator('#away')).toBeVisible();
  expect(await page.evaluate(() => document.querySelector('#away').matches(':modal'))).toBe(false);
  await reiter(page, 'garten'); // Klick geht durch, nichts liegt darüber
  await expect(page.locator('.sideTabs [data-st=garten]')).toHaveAttribute('aria-selected', 'true');
  await tempo(page, '[data-s="0.05"]');
  expect(await page.evaluate(() => window.__st.speed)).toBe(0.05);
  await expect(page.locator('#away')).toBeHidden(); // der Tipp daneben hat den Bericht zugleich geschlossen (v0.43)
  await zeigen(); await page.keyboard.press('Escape');
  await expect(page.locator('#away')).toBeHidden();
  await zeigen(); await page.click('#away [data-x=close]');
  await expect(page.locator('#away')).toBeHidden();
  expect(errors).toEqual([]);
});

test('#29a Ligurien hat keinen Rasen, sondern eine Trockenwiese (F5): kein Mäher, nirgends „Rasen mähen“', async ({ page }) => {
  await inRegion(page, 'lig');
  const errors = await open(page);
  await gaertnern(page, 182); await page.waitForTimeout(2000);
  const r = await page.evaluate(() => window.__api.tx((o) => { o.st.speed = 1; const a = o.startMow(); o.st.speed = 0; o.FIG.mow = null; return { rasen: o.regCan('lawn'), kraut: o.kraut(), wiese: !!o.MEAD.mesh, start: a !== false }; }));
  expect(r).toEqual({ rasen: false, kraut: true, wiese: true, start: true });
  // gemähte Kräuter lassen sich wie Grasschnitt verwenden; auch dieser Dialog spricht nicht von Rasen
  await expect(page.locator('#dlg')).toBeVisible(); expect(await page.locator('#dlg').innerText()).not.toMatch(/Rasen/); await page.keyboard.press('Escape'); await expect(page.locator('#dlg')).toBeHidden();
  await expect(page.locator('.czCard.mow', { hasText: 'Rasen' })).toHaveCount(0);
  await reiter(page, 'garten'); await page.click('#secPlant [data-act=bauen]');
  await expect(page.locator('#dlg .tourPick button').first()).toBeVisible();
  await expect(page.locator('#dlg', { hasText: 'Rasen mähen' })).toHaveCount(0);
  await page.evaluate(() => window.__api.save()); // Speichern geht auch ohne Wiese
  expect(errors).toEqual([]);
});

for (const [reg, az] of jeRegion({ sued: [225], lig: [135], jp: [135], is: [135], nyc: [135] })) {
  test('#3 Startkamera mit freier Sicht auf den Garten: ' + reg, async ({ page }) => {
    await inRegion(page, reg);
    const errors = await open(page, { startgarten: true });
    await gaertnern(page); await page.waitForTimeout(900);
    expect(await page.evaluate(() => window.__st.az)).toBe(az);
    // drehen geht weiter frei
    await page.click('#czR');
    await expect.poll(() => page.evaluate(() => ((window.__st.az % 360) + 360) % 360)).toBe((az + 90) % 360);
    expect(errors).toEqual([]);
  });
}

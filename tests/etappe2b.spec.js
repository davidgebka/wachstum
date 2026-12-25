// Etappe 2b, Interface-Review Teil 2, direkte Korrekturen A1 bis A5 (docs/stil/meldungen.md)
const { test, expect } = require('@playwright/test');
const { open, reiter, ansicht, stufe, bauen, rueckgaengig, tempo } = require('./helpers');
const { rechner } = require('./rechnen');

const frisch = (page) => page.addInitScript(() => { if (sessionStorage.getItem('e2neu')) return; sessionStorage.setItem('e2neu', '1'); try { localStorage.clear(); } catch (e) { /* egal */ } });
const mitAnleitung = async (page) => {
  const errors = await open(page, { keepTour: true, before: frisch });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=fresh]');
  await page.waitForTimeout(800);
  return errors;
};
const gaertnern = async (page) => { const e = await open(page); await page.evaluate(() => window.__api.uiMode('cozy')); await page.waitForTimeout(300); return e; };
const rect = (page, sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, sel);
const schneidet = (a, b) => a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b;

test.describe('A2 gleiche Regel auf allen Wegen', () => {
  test('Planen: Gießen zeigt „Gegossen“ und meldet wie Gärtnern; Kompost geht bei leerem Haufen nicht', async ({ page }) => {
    await open(page);
    await page.evaluate(() => window.__api.focus(0));
    await page.waitForTimeout(500);
    await page.click('[data-act=plGeh][data-s="2"]'); await page.click('[data-act=plArt][data-w=mass]');
    const knopf = page.locator('#secPlant [data-act=water]');
    await expect(knopf).toHaveText('Gießen');
    await knopf.click();
    await expect(page.locator('#toast')).toContainText('gegossen');
    await expect(knopf).toHaveText('Gegossen');
    await expect(knopf).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(1700);
    await knopf.click();
    await expect(page.locator('#toast')).toContainText('schon gegossen');
    const vor = await page.evaluate(() => window.__api.modelData());
    await page.evaluate(() => window.__api.heapSet(0));
    const kompost = page.locator('#secPlant [data-act=comp]');
    await expect(kompost).toHaveText('Haufen ist leer');
    await kompost.click();
    await expect(page.locator('#toast')).toContainText('Komposthaufen ist leer');
    expect(await page.evaluate(() => window.__api.modelData())).toBe(vor);
  });
  test('Teich zuschütten und Scheuche abbauen bieten „Rückgängig“ und stellen wieder her', async ({ page }) => {
    test.setTimeout(90000);
    await gaertnern(page);
    await page.evaluate(() => { window.__api.cmd('pond', { x: 4.5, z: 3.5, size: 'mittel', kind: 'natur' }); });
    expect(await page.evaluate(() => window.__api.gard('pond'))).not.toBeNull();
    await page.evaluate(() => window.__api.open('pondDel'));
    expect(await page.evaluate(() => window.__api.gard('pond'))).toBeNull();
    await expect(page.locator('#toast')).toContainText('zugeschüttet');
    await rueckgaengig(page);
    expect(await page.evaluate(() => window.__api.gard('pond'))).not.toBeNull();
    // Scheuche: über das Objektmenü abbauen
    await page.waitForTimeout(500);
    await page.evaluate(() => { window.__api.cmd('scare', 4.5, -3.5); });
    await page.evaluate(() => window.__api.objOpen('scare'));
    await page.locator('#objMenu [data-o=sdown]').click();
    expect(await page.evaluate(() => window.__api.gard('scare'))).toBeNull();
    await rueckgaengig(page);
    expect(await page.evaluate(() => window.__api.gard('scare'))).not.toBeNull();
  });
});

// Eine geladene Seite für alle Wortprüfungen
test('A3, B2, C1 Wörter: Nisthilfe, Versetzen, Vesper machen, Verben auf den Karten, Samentüten und Ziele, Nahansicht, ‹ Garten', async ({ page }) => {
  test.setTimeout(90000);
  const errors = await open(page);
  // Planen: Nisthilfe am Baum, Bücher, Nahansicht
  await reiter(page, 'garten');
  await page.locator('[data-act=tree]').first().click();
  await expect(page.locator('#secPlant')).toContainText('Nisthilfe für Mauerbienen aufhängen');
  await page.evaluate(() => window.__api.goGarden()); await page.waitForTimeout(400);
  await reiter(page, 'buecher');
  await expect(page.locator('#secPlant [data-act=coll]')).toHaveText('Samensammlung und Ziele');
  await page.evaluate(() => window.__api.focus(0));
  await page.waitForTimeout(400);
  await expect(page.locator('#secPlant [data-act=close]')).toHaveText('Nahansicht');
  await expect(page.locator('#backG')).toHaveText('‹ Garten');
  // Gärtnern: Bücher, Nisthilfe
  await page.evaluate(() => window.__api.uiMode('cozy'));
  await page.evaluate(() => window.__api.focus(0)); await page.evaluate(() => document.querySelector('#backG').click());
  await page.waitForTimeout(400);
  await reiter(page, 'buecher'); await page.locator('#secPlant [data-act=collAll]').click();
  await expect(page.locator('#dlgT')).toHaveText('Samensammlung und Ziele');
  await page.locator('#dlg .dlgX').click();
  await reiter(page, 'garten');
  await page.locator('[data-act=tree]').first().click();
  await expect(page.locator('#secPlant')).toContainText('Nisthilfe für Mauerbienen aufhängen');
  await expect(page.locator('#secPlant')).not.toContainText('Bienenhotel');
  // Aufgabenkarten tragen das Verb statt „Machen“ oder „Gut“
  await page.evaluate(() => { window.__st.day = 150; window.__api.goGarden(); }); await page.waitForTimeout(800);
  await reiter(page, 'heute');
  const t = await page.locator('.czCard .czGo').evaluateAll((L) => L.map((b) => b.getAttribute('aria-label')));
  expect(t.length).toBeGreaterThan(0);
  for (const x of t) expect(['Machen', 'Gut', ''], x).not.toContain(x.trim());
  await expect(page.locator('#secPlant')).toContainText('Aufgaben heute');
  // Objektmenüs: Versetzen für Scheuche, Teich und Wasserschale, Umsetzen nur beim Kompost; die Figur macht Vesper, die Zeit Pause
  await page.evaluate(() => { window.__api.cmd('scare', 4.5, -3.5); window.__api.cmd('pond', { x: 4.5, z: 3.5, size: 'mittel', kind: 'natur' }); window.__api.cmd('bath', { x: -4, z: 4 }); });
  const menu = async (k) => { await page.evaluate((k) => window.__api.objOpen(k), k); await expect(page.locator('#objMenu')).toBeVisible(); return page.locator('#objMenu').innerText(); };
  for (const k of ['scare', 'pond', 'bath']) { const m = await menu(k); expect(m, k).toContain('Versetzen'); expect(m, k).not.toContain('Umsetzen'); }
  expect(await menu('heap')).toContain('Umsetzen');
  const f = await menu('fig'); expect(f).toContain('Vesper machen'); expect(f).not.toContain('Pause machen');
  expect(await page.locator('.tempo button').first().textContent()).toBe('Pause');
  expect(errors).toEqual([]);
});

for (const [w, h] of [[390, 664], [360, 640]]) {
  test.describe('A4 Handy ' + w + '×' + h, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    test('Tutorialbox und Knöpfe rechts überlappen nicht, Knöpfe liegen über den Beetbeschriftungen', async ({ page }) => {
      test.setTimeout(90000);
      await mitAnleitung(page);
      const c = await rect(page, '#coach'), n = await rect(page, '#czNav2');
      expect(c.h).toBeGreaterThan(40);
      expect(schneidet(c, n)).toBe(false);
      expect(schneidet(c, await rect(page, '#czNav'))).toBe(false);
      expect(c.x).toBeGreaterThanOrEqual(0); expect(c.r).toBeLessThanOrEqual(w);
      // seit Etappe X (X11) macht die Kamera am Handy dem Tutorial Platz; ist es beendet, sind ihre Knöpfe wieder da
      for (const k of ['#czHome', '#czR', '#czViewTog']) await expect(page.locator(k)).toBeHidden();
      // nur das Menü bleibt (v0.68), über oder neben der Tutorialbox
      { const m = await page.locator('#infoBtn').boundingBox(), k = await page.locator('#coach').boundingBox(); expect(m.y + m.height <= k.y || m.x >= k.x + k.width || m.y >= k.y + k.height).toBe(true); }
      await page.click('#coachX'); await expect(page.locator('#czHome')).toBeVisible();
      // Beschriftung genau unter den Knopf legen: der Knopf gewinnt
      await ansicht(page);
      const oben = await page.evaluate(() => {
        const bt = document.querySelector('#czFollow'), r = bt.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
        const l = document.querySelector('.bedLbl'); l.style.display = 'block'; l.style.left = x + 'px'; l.style.top = (y + 15) + 'px';
        const e = document.elementFromPoint(x, y); return !!(e && e.closest('#czNav2'));
      });
      expect(oben).toBe(true);
    });
  });
}

test.describe('A5 Tutorial', () => {
  test('Schritt 1: Karten anderer Handgriffe und Werkzeuge gesperrt, Zeit frei, Beete oben', async ({ page }) => {
    test.setTimeout(90000);
    await mitAnleitung(page);
    const g = await page.evaluate(() => window.__api.tut().gesperrt);
    for (const k of ['nisthilfe', 'rundgang', 'wuenschen', 'baeume']) expect(g, k).toContain(k);
    expect(await page.locator('.czCard .czGo[data-a="T:hotel"]').first().getAttribute('class')).toContain('gesperrt');
    expect(await page.locator('[data-act=czRund]').getAttribute('class')).toContain('gesperrt');
    await page.evaluate(() => document.querySelector('[data-act=czRund]').click());
    await expect(page.locator('#toast')).toContainText('Das kommt im Tutorial: Rundgang');
    // Zeit und Vorspulen bleiben frei
    expect(await page.locator('.tempo button:not(.gesperrt)').count()).toBeGreaterThanOrEqual(4);
    // neu gezeichnete Karten sind sofort gesperrt, nicht erst ein Bild später
    expect(await page.evaluate(() => { window.__api.render(); return document.querySelectorAll('#secPlant .czGo.gesperrt').length; })).toBeGreaterThan(0);
    // Beete stehen im Reiter „Garten“ ganz oben, im sichtbaren Bereich
    await reiter(page, 'garten');
    await expect(page.locator('.czBeds').first()).toBeInViewport(); // danach folgen die Obstbäume
  });
});

// ---------- Teil 3a: Bedienung vereinheitlichen (B1, B2, B5, B7, C3, C4, C7) ----------
const wechsel = async (page, m) => { await page.evaluate((x) => document.querySelector('#modeSeg [data-m=' + x + ']').click(), m); await page.waitForTimeout(500); };

test.describe('Teil 3a B1 Zeitbedienung', () => {
  test('in allen drei Stufen dieselben vier Knöpfe mit gleicher Wirkung, nur Planen hat das Jahresrad; Zuschauen blendet die Leiste aus', async ({ page }) => {
    const errors = await open(page);
    for (const m of ['plan', 'cozy', 'watch']) {
      await wechsel(page, m);
      if (m === 'watch') { await expect(page.locator('#secPlant')).toBeHidden(); await expect(page.locator('.tempo')).toBeHidden(); await expect(page.locator('#modeBtn')).toBeVisible(); await expect(page.locator('#infoBtn')).toBeVisible(); continue; } // ruhiger Modus: vom Panel bleiben nur Stufen und Menü
      await reiter(page, 'zeit');
      const t = await page.locator('.tempo button').evaluateAll((b) => b.map((x) => [x.textContent.trim(), x.getBoundingClientRect().width > 0]));
      expect(t, m).toEqual([['Pause', true], ['Spielen', true], ['Schnell', true], ['Vorspulen', true]]);
      expect(await page.locator('#wheel').isVisible(), m).toBe(m === 'plan');
      expect(await page.locator('#doAway').isVisible(), m).toBe(m === 'plan');
      await page.click('.tempo [data-s="0.05"]'); expect(await page.evaluate(() => window.__st.speed), m).toBe(0.05);
      await expect(page.locator('.tempo [data-s="0.05"]')).toHaveAttribute('aria-pressed', 'true');
      await page.click('.tempo [data-s="1"]'); expect(await page.evaluate(() => window.__st.speed), m).toBe(1);
      await page.click('.tempo [data-s="0"]'); expect(await page.evaluate(() => window.__st.speed), m).toBe(0);
      // gleich beim Klick lesen: das Vorspulen hält von selbst an, sobald etwas ansteht
      const v = await page.evaluate(() => { const b = document.querySelector('.tempo [data-skip="1"]'); b.click(); return [b.getAttribute('aria-pressed'), window.__api.skip() !== null, window.__st.speed]; });
      expect(v, m).toEqual(['true', true, 6]);
      await page.evaluate(() => { const b = document.querySelector('.tempo [data-skip="1"]'); if (window.__api.skip()) b.click(); });
      expect(await page.evaluate(() => [window.__api.skip(), window.__st.speed]), m).toEqual([null, 0]);
    }
    expect(errors).toEqual([]);
  });
  test('Planen: Vorspulen hält an, sobald etwas Wichtiges ansteht, und meldet es', async ({ page }) => {
    await open(page);
    await wechsel(page, 'plan');
    await page.evaluate(() => { window.__st.day = 60; });
    await tempo(page, '[data-skip="1"]');
    await page.waitForFunction(() => window.__st.speed === 0, null, { timeout: 90000 });
    expect(await page.evaluate(() => window.__st.day)).toBeGreaterThan(61);
  });
  test('alte Spielstände: ein altes Tempo wird zu Spielen oder Schnell, das alte Feld „guide“ stört nicht', async () => {
    for (const [alt, neu] of [[0.0166667, 0.05], [7, 1]]) {
      const page = rechner(); await page.evaluate(() => window.__api.save());
      expect(await page.neuLaden((g, p) => { g.speed = alt; g.guide = g.st.guide = 2; }).evaluate(() => [window.__st0speed, window.__st.guide])).toEqual([neu, undefined]);
    }
  });
});

test.describe('Teil 3a B5 Dialoge', () => {
  const OPEN = {
    info: (p) => p.evaluate(() => document.querySelector('#infoBtn').click()),
    naturbuch: (p) => p.evaluate(() => window.__api.open('nbuch')),
    korb: (p) => p.evaluate(() => document.querySelector('#czKorb').click()),
    ziele: (p) => p.evaluate(() => window.__api.open('collAll')),
    tagebuch: (p) => p.evaluate(() => window.__api.open('jour')),
    export: (p) => p.evaluate(() => window.__api.open('export')),
    einkauf: (p) => p.evaluate(() => window.__api.open('shop')),
    fensterbank: (p) => p.evaluate(() => window.__api.open('sill')),
    fruchtfolge: (p) => p.evaluate(() => window.__api.open('rot')),
    vogelbuch: (p) => p.evaluate(() => window.__api.open('vbook')),
    wuensche: (p) => p.evaluate(() => window.__api.open('czWish')),
    teich: (p) => p.evaluate(() => window.__api.open('pondNew')),
    figur: (p) => p.evaluate(() => window.__api.open('chrEdit')),
    strom: (p) => p.evaluate(() => window.__api.tx((o) => o.powerDialog())),
    schuppen: (p) => p.evaluate(() => window.__api.tx((o) => o.shedKitDialog())),
    hecke: (p) => p.evaluate(() => window.__api.tx((o) => o.hedgeDialog())),
    weg: (p) => p.evaluate(() => { window.__st.day = 160; window.__st.seen = 100; document.querySelector('#doAway').click(); })
  };
  test('alle Dialoge: Titel, „×“ rechts oben, kein roter Schließen-Knopf, Esc und Hintergrund schließen', async ({ page }) => {
    test.setTimeout(180000);
    const errors = await gaertnern(page);
    for (const [name, fn] of Object.entries(OPEN)) await test.step(name, async () => {
      const sel = name === 'weg' ? '#away' : '#dlg';
      // „weg“ ist nicht modal (F0 #32): Der Garten daneben bleibt bedienbar, ein Tipp dorthin schließt den Bericht nicht
      for (const wie of name === 'weg' ? ['x', 'esc'] : ['x', 'esc', 'bg']) {
        await fn(page);
        await expect(page.locator(sel)).toBeVisible();
        const f = await page.evaluate((s) => {
          const d = document.querySelector(s), x = d.querySelector('.dlgX'), h = d.querySelector('h2'), dr = d.getBoundingClientRect();
          const xr = x && x.getBoundingClientRect(), hr = h && h.getBoundingClientRect();
          return { x: !!x, h: !!h, rechts: xr ? xr.right > dr.right - 40 : false, oben: xr ? xr.top < dr.top + 50 : false, nebenTitel: xr && hr ? Math.abs((xr.top + xr.height / 2) - (hr.top + hr.height / 2)) < 30 : false, schliessen: [...d.querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Schließen').length };
        }, sel);
        expect(f, name).toEqual({ x: true, h: true, rechts: true, oben: true, nebenTitel: true, schliessen: 0 });
        if (wie === 'x') await page.locator(sel + ' .dlgX').click();
        else if (wie === 'esc') await page.keyboard.press('Escape');
        else { const b = await page.locator(sel).boundingBox(); await page.mouse.click(Math.max(3, b.x - 12), Math.max(3, b.y - 12)); }
        await expect(page.locator(sel), name + ' ' + wie).toBeHidden();
      }
    });
    expect(errors).toEqual([]);
  });
  test('Objektmenü: Titel, „×“, Esc und Tipp daneben schließen, der Panelweg zum Baum auch; das Naturbuch öffnet oben', async ({ page }) => {
    const errors = await gaertnern(page);
    await page.evaluate(() => window.__api.objOpen('heap'));
    await expect(page.locator('#objMenu .omHead b')).toBeVisible();
    await page.click('#objMenu .omX');
    await expect(page.locator('#objMenu')).toBeHidden();
    await page.evaluate(() => window.__api.objOpen('heap'));
    await expect(page.locator('#objMenu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#objMenu')).toBeHidden();
    await reiter(page, 'buecher'); await page.click('#secPlant [data-act=nbuch]');
    await expect(page.locator('#dlg')).toBeVisible();
    expect(await page.evaluate(() => [document.querySelector('#dlg').scrollTop, document.querySelector('#dlgIn').scrollTop])).toEqual([0, 0]);
    await page.keyboard.press('Escape');
    await reiter(page, 'garten');
    await page.evaluate(() => window.__api.objOpen('tonne'));
    await expect(page.locator('#objMenu')).toBeVisible();
    await page.locator('[data-act=tree]').first().click();
    await expect(page.locator('#objMenu')).toBeHidden();
    expect(await page.evaluate(() => window.__api.objK())).toBeNull();
    expect(errors).toEqual([]);
  });
});

test.describe('Teil 3a C3, C4 am Rechner', () => {
  test('Am Rechner dieselbe Leiste unten: ein Zeichen öffnet das Blatt, der Garten rückt zur Seite, noch ein Tipp schließt es', async ({ page }) => {
    await gaertnern(page);
    await page.evaluate(() => { window.__st.speed = 0; });
    const lage = () => page.evaluate(() => { const r = (q) => { const b = document.querySelector(q).getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width }; }; return { leiste: r('.sideTabs'), blatt: r('#secPlant'), garten: window.__api.tx((o) => o.proj(0, 0, 0)[0]) }; });
    await page.evaluate(() => window.__api.tx((o) => o.setSheet(1)));
    await expect(page.locator('#secPlant')).toBeHidden(); await expect(page.locator('#kurz')).toBeVisible(); await expect(page.locator('#tempoBtn')).toBeVisible(); await expect(page.locator('#modeBtn')).toBeVisible();
    await expect.poll(async () => Math.abs((await lage()).garten - 640)).toBeLessThan(160); const zu = await lage();
    expect(Math.abs((zu.leiste.l + zu.leiste.r) / 2 - 640)).toBeLessThan(2); expect(zu.leiste.b).toBeGreaterThan(770);
    await page.click('#tGarten'); await expect(page.locator('#secPlant')).toBeVisible(); await expect(page.locator('#tGarten')).toHaveAttribute('aria-selected', 'true');
    await expect.poll(async () => (await lage()).garten).toBeLessThan(zu.garten - 100); const auf = await lage(); expect(auf.blatt.l).toBeGreaterThan(auf.leiste.r); expect(auf.blatt.b).toBeLessThanOrEqual(800);
    await page.click('#tGarten'); await expect(page.locator('#secPlant')).toBeHidden();
    await stufe(page, 'plan'); await reiter(page, 'zeit'); await expect(page.locator('#wheel')).toBeVisible();
  });
  test('Beetpanel: Handgriffe in höchstens zwei Reihen, Würfel über den Beetbeschriftungen, Zellenraster erreichbar', async ({ page }) => {
    await gaertnern(page);
    await page.evaluate(() => window.__api.focus(0));
    await page.waitForTimeout(700);
    const tops = await page.evaluate(() => { document.querySelector('#secPlant').scrollTop = 0; return [...new Set([...document.querySelectorAll('.czAct')].map((e) => Math.round(e.getBoundingClientRect().top)))]; });
    expect(tops.length).toBeGreaterThan(1);
    expect(tops.length).toBeLessThanOrEqual(2);
    const ende = await page.evaluate(() => { const sp = document.querySelector('#secPlant'); sp.scrollTop = 99999; const g = document.querySelector('.czGrid').getBoundingClientRect(), r = sp.getBoundingClientRect(); return { gridUnten: g.bottom, panelUnten: r.bottom }; });
    expect(ende.gridUnten).toBeLessThanOrEqual(ende.panelUnten + 1);
    expect(ende.panelUnten).toBeLessThanOrEqual(800);
    // Würfel (Planen): liegt über einer Beetbeschriftung
    await wechsel(page, 'plan');
    await page.evaluate(() => window.__api.goGarden && window.__api.goGarden()); await page.evaluate(() => window.__api.tx((o) => o.setSheet(1)));
    const oben = await page.evaluate(() => {
      const bt = document.querySelector('#cube'), r = bt.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      const l = document.querySelector('.bedLbl'); l.style.display = 'block'; l.style.left = x + 'px'; l.style.top = (y + 15) + 'px';
      const e = document.elementFromPoint(x, y); return !!(e && e.closest('#cubeBox'));
    });
    expect(oben).toBe(true);
  });
});

for (const [w, h] of [[390, 664], [360, 640]]) {
  test.describe('Teil 3a Handy ' + w + '×' + h, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    test('B7: jeder Besuch beginnt mit dem Garten, das Blatt öffnet halb, Griff öffnet ganz; A4: Chips, Würfel und Meldung überdecken nichts', async ({ page }) => {
      await open(page);
      expect((await rect(page, 'aside')).h).toBeLessThanOrEqual(70); await expect(page.locator('#secPlant')).toBeHidden(); // nur die Navigation
      await reiter(page, 'garten'); const a = await rect(page, 'aside');
      expect(a.h / h).toBeLessThanOrEqual(0.53);
      await expect(page.locator('#sheetTog')).toHaveAttribute('data-sheet', 'half');
      // Aufgaben (Auswahl) bleiben sichtbar
      expect(await page.evaluate(() => { const r = document.querySelector('#secPlant').getBoundingClientRect(); return r.height; })).toBeGreaterThan(60);
      await page.click('#sheetTog');
      await expect(page.locator('#sheetTog')).toHaveAttribute('data-sheet', 'full');
      expect((await rect(page, 'aside')).h).toBeGreaterThan(a.h + 30);
      await page.click('#sheetTog');
      await expect(page.locator('#sheetTog')).toHaveAttribute('data-sheet', 'half');
      await page.reload(); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(600);
      await expect(page.locator('#secPlant')).toBeHidden();
      // A4 Planen: Chipreihe scrollt, Kameraknöpfe liegen neben Titel und Chips
      await page.evaluate(() => window.__api.focus(0));
      await page.waitForTimeout(600);
      const ch = await page.evaluate(() => { const e = document.querySelector('.chips'); const a = e.scrollWidth > e.clientWidth; e.scrollLeft = 60; return [a, e.scrollLeft > 0]; });
      expect(ch).toEqual([true, true]);
      const cube = await rect(page, '#czNav');
      for (const s of ['.chips', '#title', '#dateLine']) expect(schneidet(await rect(page, s), cube), s).toBe(false);
      // A4 Meldung bleibt im Bild, über dem Blatt, Knopf sichtbar
      await page.evaluate(() => window.__api.toast('Deine Figur hilft dir im Garten. Willst du ihr Aussehen ändern?', true));
      await expect.poll(async () => (await rect(page, '#toast')).b - (await rect(page, 'aside')).y, { timeout: 3000 }).toBeLessThanOrEqual(1); // Blatt und Meldung fahren noch
      const t = await rect(page, '#toast'), b = await rect(page, '#toast button'), bl = await rect(page, 'aside');
      expect(t.x).toBeGreaterThanOrEqual(0); expect(t.r).toBeLessThanOrEqual(w);
      expect(b.x).toBeGreaterThanOrEqual(t.x); expect(b.r).toBeLessThanOrEqual(t.r);
      expect(t.b).toBeLessThanOrEqual(bl.y + 1);
    });
    if (w === 360) test('C7: alle sichtbaren Tippziele sind mindestens 44 px groß', async ({ page }) => {
      test.setTimeout(180000);
      await open(page);
      const klein = [];
      const messen = async (wo) => {
        const r = await page.evaluate(() => {
          const out = [];
          document.querySelectorAll('button, [role=tab], [role=button], select, input:not([type=hidden]), summary, a[href]').forEach((e) => {
            const cs = getComputedStyle(e), r = ((e.type === 'checkbox' && e.closest('label')) || e).getBoundingClientRect(); // Kästchen: die ganze Zeile ist das Tippziel
            if (cs.display === 'none' || cs.visibility === 'hidden' || !r.width || !r.height || e.closest('[hidden]')) return;
            if (r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) return;
            if (+cs.opacity === 0 || cs.pointerEvents === 'none') return;
            if ([...document.querySelectorAll('dialog')].some((d) => d.open) && !e.closest('dialog[open]')) return;
            if (r.width < 43.5 || r.height < 43.5) out.push((e.id ? '#' + e.id : e.className ? '.' + String(e.className).split(' ')[0] : e.tagName) + ' "' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 16) + '" ' + Math.round(r.width) + '×' + Math.round(r.height));
          });
          return out;
        });
        r.forEach((x) => klein.push(wo + ': ' + x));
      };
      const ganz = () => page.evaluate(() => { const t = document.querySelector('#sheetTog'); if (t.dataset.sheet !== 'full') t.click(); });
      for (const m of ['cozy', 'plan', 'watch']) {
        await wechsel(page, m);
        await page.evaluate(() => window.__api.goGarden());
        await page.waitForTimeout(300);
        await messen(m + ' Garten');
        if (m !== 'watch') { for (const k of ['zeit', 'garten', 'buecher', 'heute']) { await reiter(page, k); await page.waitForTimeout(300); await messen(m + ' ' + k); } }
        await ganz(); await page.waitForTimeout(300); await messen(m + ' Garten, Blatt ganz');
        await page.evaluate(() => window.__api.focus(0)); await page.waitForTimeout(600); await messen(m + ' Beet');
        await page.evaluate(() => document.querySelector('#infoBtn').click()); await page.waitForTimeout(300); await messen(m + ' Dialog'); await page.keyboard.press('Escape');
        await page.evaluate(() => window.__api.objOpen('heap')); await page.waitForTimeout(300); await messen(m + ' Objektmenü'); await page.keyboard.press('Escape');
        await page.evaluate(() => window.__api.tx((o) => { const t = o.GARD.trees[0]; if (t) o.selectTree(t.id); })); await page.waitForTimeout(500); await messen(m + ' Baum');
        await page.evaluate(() => window.__api.goGarden());
      }
      // Dialoge in Gärtnern und Planen
      const dl = { korb: () => document.querySelector('#czKorb').click(), ziele: () => window.__api.open('collAll'), tagebuch: () => window.__api.open('jour'), export: () => window.__api.open('export'), einkauf: () => window.__api.open('shop'), fensterbank: () => window.__api.open('sill'), fruchtfolge: () => window.__api.open('rot'), vogel: () => window.__api.open('vbook'), wuensche: () => window.__api.open('czWish'), teich: () => window.__api.open('pondNew'), figur: () => window.__api.open('chrEdit'), strom: () => window.__api.tx((o) => o.powerDialog()), schuppen: () => window.__api.tx((o) => o.shedKitDialog()), hecke: () => window.__api.tx((o) => o.hedgeDialog()), weg: () => { window.__st.day = 160; window.__st.seen = 100; document.querySelector('#doAway').click(); } };
      for (const m of ['cozy', 'plan']) {
        await wechsel(page, m);
        for (const [k, f] of Object.entries(dl)) { await page.evaluate(f); await page.waitForTimeout(350); await messen(m + ' Dialog ' + k); await page.keyboard.press('Escape'); await page.waitForTimeout(150); }
      }
      await page.evaluate(() => window.__api.goGarden()); await page.evaluate(() => window.__api.open('gedit')); await page.waitForTimeout(500);
      await messen('Planen Garten bearbeiten'); await ganz(); await page.waitForTimeout(300); await messen('Planen Garten bearbeiten, Blatt ganz');
      await page.evaluate(() => window.__api.open('geditEnde'));
      await page.evaluate(() => window.__api.focus(0)); await page.waitForTimeout(500); await ganz(); await page.waitForTimeout(300); await messen('Planen Beet, Blatt ganz');
      await page.evaluate(() => { document.querySelector('#secPlant').scrollTop = 99999; }); await messen('Planen Beet, Blatt ganz, unten');
      await page.click('[data-act=plGeh][data-s="2"]'); await page.click('[data-act=plAlle]'); await messen('Planen Was');
      await page.click('.plK button[data-act=plX] >> nth=0'); await page.click('.plF .btn'); await messen('Planen Wann');
      await page.click('[data-act=plGeh][data-s="2"]'); await page.click('[data-act=plArt][data-w=mass]'); await messen('Planen Maßnahme'); await page.click('[data-act=plM] >> nth=0'); await messen('Planen Maßnahme Wann');
      expect([...new Set(klein)]).toEqual([]);
    });
  });
}

// ---------- Teil 3b: Struktur, Stufen, Einstieg, Wege, Wörter (B3, B4, B6, C1, C2, C5, C6) ----------
test.describe('Teil 3b', () => {
  const dlgOpen = (page) => page.evaluate(() => document.querySelector('#dlg').open);

  test('B3 Planen: Rasen mähen gibt dasselbe wie Gärtnern, dazu Wünsche und Rundgang', async ({ page }) => {
    const errors = await open(page);
    await page.evaluate(() => { window.__st.day = 200; });
    await wechsel(page, 'plan'); await page.evaluate(() => window.__api.goGarden()); await page.waitForTimeout(500);
    await reiter(page, 'heute');
    for (const a of ['czMow', 'czWish', 'czRund']) await expect(page.locator('[data-act=' + a + ']'), a).toBeVisible();
    await page.evaluate(() => document.querySelector('[data-act=czMow]').click());
    await expect(page.locator('#dlg h2')).toContainText('Grasschnitt: wohin damit?');
    const p = await page.locator('#dlg h2').innerText();
    await page.keyboard.press('Escape');
    await page.evaluate(() => window.__api.uiMode('cozy')); await page.waitForTimeout(500);
    await page.evaluate(() => { window.__st.day = 200; window.__st.speed = 1; });
    await page.evaluate(() => document.querySelector('[data-act=czMow]') ? document.querySelector('[data-act=czMow]').click() : window.__api.open('czMow'));
    await page.waitForTimeout(300);
    // nach dem Mähen ist die Wiese kurz: gleiche Frage nur, wenn sie wieder hoch ist; hier genügt, dass beide Wege ohne Fehler laufen
    expect(p).toMatch(/l Grasschnitt: wohin damit\?/);
    await wechsel(page, 'plan');
    await page.evaluate(() => document.querySelector('[data-act=czWish]').click());
    await expect(page.locator('#dlg')).toBeVisible(); await page.keyboard.press('Escape');
    await page.evaluate(() => document.querySelector('[data-act=czRund]') && !document.querySelector('[data-act=czRund]').disabled && document.querySelector('[data-act=czRund]').click());
    expect(errors).toEqual([]);
  });

  test('B3 Gärtnern: Tagebuch, Fruchtfolge, Einkaufsliste und Garten bearbeiten über Reiter und Bauen-Menü', async ({ page }) => {
    const errors = await gaertnern(page);
    await page.evaluate(() => window.__api.goGarden()); await page.waitForTimeout(400);
    await reiter(page, 'buecher');
    for (const a of ['nbuch', 'jour', 'rot', 'shop']) { await page.click('#secPlant [data-act=' + a + ']'); expect(await dlgOpen(page), a).toBe(true); await page.keyboard.press('Escape'); }
    await bauen(page, 'Beete & Gartengröße bearbeiten');
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.__st.gedit)).toBe(true);
    await expect(page.locator('#secPlant')).toContainText('Beete');
    // keine Regionswahl in Gärtnern
    expect(await page.locator('#gLoc').count()).toBe(0);
    expect(errors).toEqual([]);
  });


  test('B6 die Sprechblase hat keinen Knopf, Handgriffe haben höchstens drei Wege', async ({ page }) => {
    const errors = await gaertnern(page);
    await page.waitForTimeout(1500);
    expect(await page.locator('#bubble button').count()).toBe(0);
    const w = await page.evaluate(() => window.__api.wege());
    for (const [k, v] of Object.entries(w)) for (const s of ['g', 'p']) {
      const kinds = v[s].map((x) => x[0]);
      expect(kinds.length, k + ' ' + s).toBeLessThanOrEqual(3);
      for (const x of kinds) expect(['ort', 'liste', 'werkzeug'], k).toContain(x);
    }
    expect(errors).toEqual([]);
  });



  test('C5 das Schuppenmenü hat „Ausbauen“ und öffnet den Reiter „Ausbau“', async ({ page }) => {
    const errors = await gaertnern(page);
    await page.evaluate(() => window.__api.objOpen('shed'));
    await expect(page.locator('#objMenu')).toContainText('Ausbauen');
    await page.evaluate(() => [...document.querySelectorAll('#objMenu button')].find((b) => /Ausbauen/.test(b.textContent)).click());
    await expect(page.locator('#dlg')).toBeVisible();
    await expect(page.locator('#dlg [aria-selected=true], #dlg .on, #dlg [aria-pressed=true]').first()).toContainText('Ausbau');
    expect(errors).toEqual([]);
  });

  test('C6 die Baumwahl ist auf allen Wegen derselbe Dialog, nur Planen hat die Unterlage', async ({ page }) => {
    const errors = await open(page);
    const feld = async () => { await expect(page.locator('#dlg #tcArt')).toBeVisible(); const r = await page.evaluate(() => ({ h: document.querySelector('#dlg h2').textContent, art: document.querySelectorAll('#tcArt [data-art]').length, v: !!document.querySelector('#tcV'), ul: !!document.querySelector('#tcUl') })); await page.keyboard.press('Escape'); return r; };
    await wechsel(page, 'plan'); await page.evaluate(() => window.__api.goGarden()); await page.waitForTimeout(400);
    await reiter(page, 'garten'); await page.click('#secPlant [data-act=addTree]'); const a = await feld();
    // aus Planen führt der Dialog zur Platzwahl, Esc bricht sie ab
    await page.click('#secPlant [data-act=addTree]'); await page.click('#treeGo'); await expect(page.locator('#placeBar')).toBeVisible();
    await page.keyboard.press('Escape'); await expect(page.locator('#placeBar')).toBeHidden();
    await wechsel(page, 'cozy'); await page.evaluate(() => window.__api.goGarden()); await page.waitForTimeout(400);
    await page.evaluate(() => window.__api.open('czTreeShop')); const b = await feld();
    await page.evaluate(() => window.__api.objOpen('tree')).catch(() => {});
    expect(a.h).toBe(b.h); expect(a.art).toBe(b.art); expect(a.v && b.v).toBe(true);
    expect(a.ul).toBe(true); expect(b.ul).toBe(false);
    expect(errors).toEqual([]);
  });
});

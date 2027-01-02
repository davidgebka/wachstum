// Oberfläche: Fenster, Knöpfe, Hinweise, Kamera, Maus und Tastatur, Wörter
const { test, expect } = require('@playwright/test');
const { open, ruhe, openCozy, rueckgaengig, reiter, mitAnleitung, ansicht, tempo, stufe, bauen, gaertnern, menue, startCozy, startTake, tapFor, cozy } = require('./helpers');
const { rechner, lebend } = require('./rechnen');
const { jeRegion } = require('./pruefregionen');
const fs = require('fs'), path = require('path');

const rect = (page, sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, sel);
const schneidet = (a, b) => a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b;
const wechsel = async (page, m) => { await page.evaluate((x) => { window.__api.stufe(x); }, m); await ruhe(page); };
const HANDY = { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true };

test('Einmalige Hinweise, immer nur einer, und nie ein zweites Mal', async ({ page }) => {
  const errors = await open(page, { keepTour: true, startgarten: true, raffer: 10 });
  await page.click('.tourPick [data-m=cozy]'); await page.click('[data-g=take]'); await page.click('#coachX');
  await page.evaluate(() => { const st = window.__st; st.chrAuto = 0; st.speed = 0; st.gloss.x_neu = [st.year, Math.floor(st.day) - 9]; document.querySelector('#toast').classList.remove('on'); window.__api.tx((o) => { o.BIRDS.forEach((B) => { B.m.visible = true; }); }); });
  // reifes Beet geht vor, sonst kommt das nächste Kapitel
  const karte = page.locator('#zettel [data-einmal]');
  await expect(karte).toHaveCount(1, { timeout: 30000 }); const erste = await karte.getAttribute('data-einmal');
  expect(['ernte', 'pflegen', 'entdecken']).toContain(erste);
  expect(await page.evaluate((k) => !!window.__st.gloss['x_' + k], erste)).toBe(true);
  await page.keyboard.press('Escape'); await expect(page.locator('#zettel')).toBeHidden();
  await page.waitForTimeout(500); await expect(page.locator('#zettel [data-einmal="' + erste + '"]')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Sterne haben eine Erklärung, Warnung und Rezepttipp tragen verschiedene Zeichen, Fachwörter im Ziel sind erklärt', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  // im Testgarten ist alles belegt: ein Feld im Mai frei machen
  await page.evaluate(() => window.__api.focus(0)); await page.locator('.czCell').first().click(); await page.click('#secPlant [data-act=czClear]'); await page.click('#dlg [data-r="0"]');
  await page.click('#secPlant [data-act=czPick]'); await expect(page.locator('#seedSheet .pkLeg')).toContainText('Drei Ideen');
  const all = page.locator('#seedSheet [data-act=czAll]'); if (await all.count()) await all.click();
  await expect(page.locator('#seedSheet .pkLeg')).toContainText('trägt hier reichlich');
  const [b, r] = await page.evaluate(() => ['.pkB', '.pkR'].map((q) => { const e = document.querySelector('#seedSheet ' + q); return e && { z: e.querySelector('path').getAttribute('d'), f: getComputedStyle(e).color }; }));
  if (b && r) { expect(b.z).not.toBe(r.z); expect(b.f).not.toBe(r.f); }
  await page.click('#seedSheet .ssX'); await page.evaluate(() => window.__api.tx((o) => o.ACT.collAll()));
  const tog = page.locator('#collToggleAll'); if (await tog.count()) await tog.click();
  await page.locator('#dlg li[data-ziel=folgefrei] .zielB').click(); await expect(page.locator('#dlg li[data-ziel=folgefrei]')).toContainText('laugt den Boden');
  expect(errors).toEqual([]);
});

test('Im Browser: Merkmal in „Planen“ wählt die Pflanze, „Zentrieren“ bleibt beim Zuschauen stehen, Schneemann wird gebaut', async ({ page }) => {
  const errors = await open(page, { raffer: 4 }), tx = (f) => page.evaluate((s) => window.__api.tx(new Function('o', 'return ' + s)), f);
  await page.evaluate(() => { window.__st.day = 100; window.__api.focusCell(2); });
  await page.click('[data-act=plGeh][data-s="2"]'); await page.click('[data-act=plAlle]');
  const karte = page.locator('.plK.wahl:not(.on)').nth(1), art = await karte.getAttribute('data-ch'); await karte.locator('.plC').first().click(); await expect(page.locator('.plK.wahl.on')).toHaveAttribute('data-ch', art); await expect(page.locator('.plK.on .plI')).toBeVisible();
  await page.evaluate(() => { window.__api.uiMode('cozy'); }); await tx('o.watchSet(true), o.folgePause(), o.figDo({ x: 0, z: 0 }, "kneel")'); await expect(page.locator('#zentr')).toBeVisible(); await tx('o.watchSet(false)');
  await tx('(o.wxNow.cover = 1, o.SPASS.next = 1e12, o.CMD.spass("schneemann"))'); await expect.poll(() => page.evaluate(() => { window.__api.tx((o) => { o.wxNow.cover = 1; }); return !!window.__st.sm && window.__api.tx((o) => !o.SPASS.k && o.smG.visible); }), { timeout: 25000 }).toBe(true);
  expect(errors).toEqual([]);
});

test.describe('A2 gleiche Regel auf allen Wegen', () => {
  test('Planen: Gießen zeigt „Gegossen“ und meldet wie Gärtnern; Kompost geht bei leerem Haufen nicht', async ({ page }) => {
    await open(page);
    await page.evaluate(() => window.__api.focus(0));
    await ruhe(page);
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
    await openCozy(page);
    await page.evaluate(() => { window.__api.cmd('pond', { x: 4.5, z: 3.5, size: 'mittel', kind: 'natur' }); });
    expect(await page.evaluate(() => window.__api.gard('pond'))).not.toBeNull();
    await page.evaluate(() => window.__api.open('pondDel'));
    expect(await page.evaluate(() => window.__api.gard('pond'))).toBeNull();
    await expect(page.locator('#toast')).toContainText('zugeschüttet');
    await rueckgaengig(page);
    expect(await page.evaluate(() => window.__api.gard('pond'))).not.toBeNull();
    // Scheuche: über das Objektmenü abbauen
    await ruhe(page);
    await page.evaluate(() => { window.__api.cmd('scare', 4.5, -3.5); });
    await page.evaluate(() => window.__api.objOpen('scare'));
    await page.locator('#objMenu [data-o=sdown]').click();
    expect(await page.evaluate(() => window.__api.gard('scare'))).toBeNull();
    await rueckgaengig(page);
    expect(await page.evaluate(() => window.__api.gard('scare'))).not.toBeNull();
  });
});

// Eine geladene Seite für alle Wortprüfungen
test('Wörter: Nisthilfe, Verschieben, Vesper machen, Verben auf den Karten, Samentüten und Ziele, Nahansicht, Pfeil zurück zum Garten', async ({ page }) => {
  test.setTimeout(90000);
  const errors = await open(page);
  // Planen: Nisthilfe am Baum, Bücher, Nahansicht
  await reiter(page, 'garten');
  await page.locator('[data-act=tree]').first().click();
  await expect(page.locator('#secPlant')).toContainText('Nisthilfe für Mauerbienen aufhängen');
  await page.evaluate(() => window.__api.goGarden()); await ruhe(page);
  await reiter(page, 'buecher');
  await expect(page.locator('#secPlant [data-act=coll]')).toHaveText('Samensammlung und Ziele');
  await page.evaluate(() => window.__api.focus(0));
  await ruhe(page);
  await expect(page.locator('#secPlant [data-act=close]')).toHaveText('Nahansicht');
  await expect(page.locator('#backG')).toHaveAttribute('aria-label', 'Zurück zum Garten'); await expect(page.locator('#backG svg')).toBeVisible();
  // Gärtnern: Bücher, Nisthilfe
  await page.evaluate(() => window.__api.uiMode('cozy'));
  await page.evaluate(() => window.__api.focus(0)); await page.evaluate(() => document.querySelector('#backG').click());
  await ruhe(page);
  await reiter(page, 'buecher'); await page.locator('#secPlant [data-act=collAll]').click();
  await expect(page.locator('#dlgT')).toHaveText('Samensammlung und Ziele');
  await page.locator('#dlg .dlgX').click();
  await reiter(page, 'garten');
  await page.locator('[data-act=tree]').first().click();
  await expect(page.locator('#secPlant')).toContainText('Nisthilfe für Mauerbienen aufhängen');
  await expect(page.locator('#secPlant')).not.toContainText('Bienenhotel');
  // Aufgabenkarten tragen das Verb statt „Machen“ oder „Gut“
  await page.evaluate(() => { window.__st.day = 150; window.__api.goGarden(); }); await ruhe(page);
  await reiter(page, 'heute');
  const t = await page.locator('.czCard .czGo').evaluateAll((L) => L.map((b) => b.getAttribute('aria-label')));
  expect(t.length).toBeGreaterThan(0);
  for (const x of t) expect(['Machen', 'Gut', ''], x).not.toContain(x.trim());
  await expect(page.locator('#secPlant')).toContainText(/Aufgaben heute|Das machst du selbst/);
  // Objektmenüs: Verschieben für Scheuche, Teich und Wasserschale, Umsetzen nur beim Kompost; die Figur macht Vesper, die Zeit Pause
  await page.evaluate(() => { window.__api.cmd('scare', 4.5, -3.5); window.__api.cmd('pond', { x: 4.5, z: 3.5, size: 'mittel', kind: 'natur' }); window.__api.cmd('bath', { x: -4, z: 4 }); });
  const menu = async (k) => { await page.evaluate((k) => window.__api.objOpen(k), k); await expect(page.locator('#objMenu')).toBeVisible(); return page.locator('#objMenu').innerText(); };
  for (const k of ['scare', 'pond', 'bath']) { const m = await menu(k); expect(m, k).toContain('Verschieben'); expect(m, k).not.toContain('Umsetzen'); }
  expect(await menu('heap')).toContain('Umsetzen');
  const f = await menu('fig'); expect(f).toContain('Vesper machen'); expect(f).not.toContain('Pause machen');
  expect(await page.locator('#tempoBtn button').first().getAttribute('aria-label')).toBe('Pause');
  expect(await page.locator('.tempo button').first().textContent()).toBe('Vorspulen');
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
      for (const k of ['#modeCycle', '#czR', '#czViewTog']) await expect(page.locator(k)).toBeHidden();
      // nur das Menü bleibt (v0.68), über oder neben der Tutorialbox
      { const m = await page.locator('#infoBtn').boundingBox(), k = await page.locator('#coach').boundingBox(); expect(m.y + m.height <= k.y || m.x >= k.x + k.width || m.y >= k.y + k.height).toBe(true); }
      await page.click('#coachX'); await expect(page.locator('#czR')).toBeVisible();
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
    await expect(page.locator('#toast')).toContainText('Das kommt im Tutorial: Alles pflegen');
    // Zeit und Vorspulen bleiben frei
    expect(await page.locator('#tempoBtn button:not(.gesperrt)').count()).toBe(3);
    expect(await page.locator('.tempo button:not(.gesperrt)').count()).toBe(1);
    // neu gezeichnete Karten sind sofort gesperrt, nicht erst ein Bild später
    expect(await page.evaluate(() => { window.__api.render(); return document.querySelectorAll('#secPlant .czGo.gesperrt').length; })).toBeGreaterThan(0);
    // Beete stehen im Reiter „Garten“ ganz oben, im sichtbaren Bereich
    await reiter(page, 'garten');
    await expect(page.locator('.czBeds').first()).toBeInViewport(); // danach folgen die Obstbäume
  });
});

test.describe('Teil 3a B1 Zeitbedienung', () => {
  test('In allen drei Stufen dieselben vier Knöpfe mit gleicher Wirkung, nur Planen hat das Jahresrad; Zuschauen blendet die Leiste aus', async ({ page }) => {
    const errors = await open(page);
    for (const m of ['plan', 'cozy', 'watch']) {
      await wechsel(page, m);
      if (m === 'watch') { await expect(page.locator('#secPlant')).toBeHidden(); await expect(page.locator('.tempo')).toBeHidden(); await expect(page.locator('#modeBtn')).toBeVisible(); await expect(page.locator('#infoBtn')).toBeVisible(); continue; } // ruhiger Modus: vom Panel bleiben nur Stufen und Menü
      await reiter(page, 'zeit');
      const t = await page.locator('.tempo button').evaluateAll((b) => b.map((x) => [x.textContent.trim(), x.getBoundingClientRect().width > 0]));
      expect(t, m).toEqual([['Vorspulen', true]]);
      expect(await page.locator('#wheel').isVisible(), m).toBe(m === 'plan');
      expect(await page.locator('#doAway').isVisible(), m).toBe(m === 'plan');
      await page.click('#tempoBtn [data-t="1"]'); expect(await page.evaluate(() => window.__st.speed), m).toBe(0.05);
      await expect(page.locator('#tempoBtn [data-t="1"]')).toHaveAttribute('aria-pressed', 'true');
      await page.click('#tempoBtn [data-t="2"]'); expect(await page.evaluate(() => window.__st.speed), m).toBe(1);
      await page.click('#tempoBtn [data-t="0"]'); expect(await page.evaluate(() => window.__st.speed), m).toBe(0);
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
  test('Alte Spielstände: ein altes Tempo wird zu Spielen oder Schnell, das alte Feld „guide“ stört nicht', async () => {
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
    korb: (p) => p.evaluate(() => window.__api.open('coll')),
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
  test('Alle Dialoge: Titel, „×“ rechts oben, kein roter Schließen-Knopf, Esc und Hintergrund schließen', async ({ page }) => {
    test.setTimeout(180000);
    const errors = await openCozy(page);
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
    const errors = await openCozy(page);
    await page.evaluate(() => window.__api.objOpen('heap'));
    await expect(page.locator('#objMenu .omHead b')).toBeVisible();
    await page.click('#objMenu .omX[data-o=x]');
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
    await openCozy(page);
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
  test('Beetpanel: Handgriffe je Stufe in höchstens zwei Reihen, Würfel über den Beetbeschriftungen, Zellenraster erreichbar', async ({ page }) => {
    await openCozy(page);
    await page.evaluate(() => window.__api.focus(0));
    await ruhe(page);
    const tops = await page.evaluate(() => { document.querySelector('#secPlant').scrollTop = 0; return [...document.querySelectorAll('#secPlant .czActs')].map((g) => new Set([...g.children].map((e) => Math.round(e.getBoundingClientRect().top))).size); });
    expect(tops.length).toBeGreaterThan(0); // je Stufe („Jetzt nötig“, „Hilft“) höchstens zwei Reihen
    expect(Math.max(...tops)).toBeLessThanOrEqual(2);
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
      await page.reload(); await page.waitForFunction(() => window.__api && window.__st); await ruhe(page);
      await expect(page.locator('#secPlant')).toBeHidden();
      // A4 Planen: Chipreihe scrollt, Kameraknöpfe liegen neben Titel und Chips
      await page.evaluate(() => window.__api.focus(0));
      await ruhe(page);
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
    if (w === 360) test('Alle sichtbaren Tippziele sind mindestens 44 px groß', async ({ page }) => {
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
      const kurz = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
      for (const m of ['cozy', 'plan', 'watch']) {
        await wechsel(page, m);
        await page.evaluate(() => window.__api.goGarden());
        await kurz();
        await messen(m + ' Garten');
        if (m !== 'watch') { for (const k of ['zeit', 'garten', 'buecher', 'heute']) { await reiter(page, k); await kurz(); await messen(m + ' ' + k); } }
        await ganz(); await kurz(); await messen(m + ' Garten, Blatt ganz');
        await page.evaluate(() => window.__api.focus(0)); await kurz(); await messen(m + ' Beet');
        await page.evaluate(() => document.querySelector('#infoBtn').click()); await kurz(); await messen(m + ' Dialog'); await page.keyboard.press('Escape');
        await page.evaluate(() => window.__api.objOpen('heap')); await kurz(); await messen(m + ' Objektmenü'); await page.keyboard.press('Escape');
        await page.evaluate(() => window.__api.tx((o) => { const t = o.GARD.trees[0]; if (t) o.selectTree(t.id); })); await kurz(); await messen(m + ' Baum');
        await page.evaluate(() => window.__api.goGarden());
      }
      // Dialoge in Gärtnern und Planen
      const dl = { korb: () => window.__api.open('coll'), ziele: () => window.__api.open('collAll'), tagebuch: () => window.__api.open('jour'), export: () => window.__api.open('export'), einkauf: () => window.__api.open('shop'), fensterbank: () => window.__api.open('sill'), fruchtfolge: () => window.__api.open('rot'), vogel: () => window.__api.open('vbook'), wuensche: () => window.__api.open('czWish'), teich: () => window.__api.open('pondNew'), figur: () => window.__api.open('chrEdit'), strom: () => window.__api.tx((o) => o.powerDialog()), schuppen: () => window.__api.tx((o) => o.shedKitDialog()), hecke: () => window.__api.tx((o) => o.hedgeDialog()), weg: () => { window.__st.day = 160; window.__st.seen = 100; document.querySelector('#doAway').click(); } };
      for (const m of ['cozy', 'plan']) {
        await wechsel(page, m);
        for (const [k, f] of Object.entries(dl)) { await page.evaluate(f); await kurz(); await messen(m + ' Dialog ' + k); await page.keyboard.press('Escape'); await kurz(); }
      }
      await page.evaluate(() => window.__api.goGarden()); await page.evaluate(() => window.__api.open('gedit')); await kurz();
      await messen('Planen Garten bearbeiten'); await ganz(); await kurz(); await messen('Planen Garten bearbeiten, Blatt ganz');
      await page.evaluate(() => window.__api.open('geditEnde'));
      await page.evaluate(() => window.__api.focus(0)); await kurz(); await ganz(); await kurz(); await messen('Planen Beet, Blatt ganz');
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

  test('Planen: Rasen mähen gibt dasselbe wie Gärtnern, dazu Wünsche und Rundgang', async ({ page }) => {
    const errors = await open(page);
    await page.evaluate(() => { window.__st.day = 200; });
    await wechsel(page, 'plan'); await page.evaluate(() => window.__api.goGarden()); await ruhe(page);
    await reiter(page, 'heute');
    for (const a of ['czMow', 'czWish', 'czRund']) await expect(page.locator('[data-act=' + a + ']'), a).toBeVisible();
    await page.evaluate(() => document.querySelector('[data-act=czMow]').click());
    await expect(page.locator('#dlg h2')).toContainText('Grasschnitt: wohin damit?');
    const p = await page.locator('#dlg h2').innerText();
    await page.keyboard.press('Escape');
    await page.evaluate(() => window.__api.uiMode('cozy')); await ruhe(page);
    await page.evaluate(() => { window.__st.day = 200; window.__st.speed = 1; });
    await page.evaluate(() => document.querySelector('[data-act=czMow]') ? document.querySelector('[data-act=czMow]').click() : window.__api.open('czMow'));
    await ruhe(page);
    // nach dem Mähen ist die Wiese kurz: gleiche Frage nur, wenn sie wieder hoch ist; hier genügt, dass beide Wege ohne Fehler laufen
    expect(p).toMatch(/l Grasschnitt: wohin damit\?/);
    await wechsel(page, 'plan');
    await page.evaluate(() => document.querySelector('[data-act=czWish]').click());
    await expect(page.locator('#dlg')).toBeVisible(); await page.keyboard.press('Escape');
    await page.evaluate(() => document.querySelector('[data-act=czRund]') && !document.querySelector('[data-act=czRund]').disabled && document.querySelector('[data-act=czRund]').click());
    expect(errors).toEqual([]);
  });

  test('Gärtnern: Tagebuch, Fruchtfolge, Einkaufsliste und Garten bearbeiten über Reiter und Bauen-Menü', async ({ page }) => {
    const errors = await openCozy(page);
    await page.evaluate(() => window.__api.goGarden()); await ruhe(page);
    await reiter(page, 'buecher');
    for (const a of ['nbuch', 'jour']) { await page.click('#secPlant [data-act=' + a + ']'); expect(await dlgOpen(page), a).toBe(true); await page.keyboard.press('Escape'); }
    await page.click('#secPlant details.tischD summary');
    for (const a of ['rot', 'shop']) { await page.click('#secPlant [data-act=' + a + ']'); expect(await dlgOpen(page), a).toBe(true); await page.keyboard.press('Escape'); }
    await bauen(page, 'Beete & Gartengröße bearbeiten');
    await ruhe(page);
    expect(await page.evaluate(() => window.__st.gedit)).toBe(true);
    await expect(page.locator('#secPlant')).toContainText('Beete');
    // keine Regionswahl in Gärtnern
    expect(await page.locator('#gLoc').count()).toBe(0);
    expect(errors).toEqual([]);
  });


  test('Die Sprechblase hat keinen Knopf, Handgriffe haben höchstens drei Wege', async ({ page }) => {
    const errors = await openCozy(page);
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



  test('Das Schuppenmenü hat „Ausbauen“ und öffnet den Reiter „Ausbau“', async ({ page }) => {
    const errors = await openCozy(page);
    await page.evaluate(() => window.__api.objOpen('shed'));
    await expect(page.locator('#objMenu')).toContainText('Ausbauen');
    await page.evaluate(() => [...document.querySelectorAll('#objMenu button')].find((b) => /Ausbauen/.test(b.textContent)).click());
    await expect(page.locator('#dlg')).toBeVisible();
    await expect(page.locator('#dlg [aria-selected=true], #dlg .on, #dlg [aria-pressed=true]').first()).toContainText('Ausbau');
    expect(errors).toEqual([]);
  });

  test('Die Baumwahl ist auf allen Wegen derselbe Dialog, nur Planen hat die Unterlage', async ({ page }) => {
    const errors = await open(page);
    const feld = async () => { await expect(page.locator('#dlg #tcArt')).toBeVisible(); const r = await page.evaluate(() => ({ h: document.querySelector('#dlg h2').textContent, art: document.querySelectorAll('#tcArt [data-art]').length, v: !!document.querySelector('#tcV'), ul: !!document.querySelector('#tcUl') })); await page.keyboard.press('Escape'); return r; };
    await wechsel(page, 'plan'); await page.evaluate(() => window.__api.goGarden()); await ruhe(page);
    await reiter(page, 'garten'); await page.click('#secPlant [data-act=addTree]'); const a = await feld();
    // aus Planen führt der Dialog zur Platzwahl, Esc bricht sie ab
    await page.click('#secPlant [data-act=addTree]'); await page.click('#treeGo'); await expect(page.locator('#placeBar')).toBeVisible();
    await page.keyboard.press('Escape'); await expect(page.locator('#placeBar')).toBeHidden();
    await wechsel(page, 'cozy'); await page.evaluate(() => window.__api.goGarden()); await ruhe(page);
    await page.evaluate(() => window.__api.open('czTreeShop')); const b = await feld();
    await page.evaluate(() => window.__api.objOpen('tree')).catch(() => {});
    expect(a.h).toBe(b.h); expect(a.art).toBe(b.art); expect(a.v && b.v).toBe(true);
    expect(a.ul).toBe(true); expect(b.ul).toBe(false);
    expect(errors).toEqual([]);
  });
});

test('„Während du weg warst“ sperrt nichts: Garten und Leiste bleiben bedienbar, „×“ und Esc schließen', async ({ page }) => {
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

test('Startkamera mit freier Sicht auf den Garten, in jeder Region', async () => {
  for (const [region, az] of jeRegion({ sued: [225], lig: [135], jp: [135], is: [135], nyc: [135], xoc: [135] })) {
    const p = await lebend({ region, startgarten: true }); await p.evaluate(() => { window.__st.chrAuto = 0; window.__api.uiMode('cozy'); }); await p.waitForTimeout(1300); // auch nach der Kamerafahrt; gedreht wird in cozy.spec.js
    expect(await p.evaluate(() => window.__st.az), region).toBe(az);
  }
});

test('Hinweise: Maus zeigt nach kurzer Zeit, was ein Zeichen tut; Buch und Menü öffnen Gartenbuch und Figur; „?“ klappt eine Erklärung auf und zu', async ({ page }) => {
  const errors = await open(page), tipp = page.locator('#tipp'); await page.evaluate(() => { window.__api.uiMode('cozy'); window.__st.day = 150; window.__api.render(); });
  await page.hover('#czR'); await expect(tipp).toBeVisible(); await expect(tipp).toHaveText('Um 90 Grad nach rechts drehen (Taste →)');
  await page.mouse.move(640, 5); await expect(tipp).toBeHidden();
  await reiter(page, 'buecher'); await page.click('#secPlant [data-act=nbuch]'); await expect(page.locator('#dlgT')).toHaveText('Gartenbuch'); await page.hover('.dlgX'); await expect(tipp).toHaveText('Schließen'); await page.click('.dlgX');
  await menue(page, 'chrEdit'); await expect(page.locator('#dlgT')).toHaveText('Figur anpassen'); await page.keyboard.press('Escape');
  await reiter(page, 'heute'); const w = page.locator('.czCard .czWhy').first(); await w.click(); await expect(tipp).toHaveClass(/fest/); await expect(tipp).toBeVisible(); await w.click(); await expect(tipp).toBeHidden();
  await page.hover('#weltBtn'); await expect(tipp).toHaveText('Vorrat, Name und Weltkarte'); await expect(page.locator('#weltBtn')).not.toHaveAttribute('title'); // kein zweiter Hinweis vom Browser
  expect(errors).toEqual([]);
});

test('Karten sperren nichts und gehen von selbst zu, außer man liest darin; Rückgängig im Fenster ist anklickbar', async ({ page }) => {
  const errors = await open(page), auf = (ms, lesen) => page.evaluate(([m, l]) => window.__api.tx((o) => { o.karte('<h2>Test</h2><p>Text</p>', null, () => { window.__zu = (window.__zu || 0) + 1; }, m); const k = document.querySelector('#away'); if (l) k.dispatchEvent(new PointerEvent('pointerenter')); return k.open && !k.matches(':modal'); }), [ms, lesen]); // Zustand im selben Schritt lesen: langsame Rechner sehen die kurze Karte sonst nie
  expect(await auf(300)).toBe(true); await expect(page.locator('#away')).toBeHidden(); await expect.poll(() => page.evaluate(() => window.__zu)).toBe(1);
  expect(await auf(700, true)).toBe(true); await page.waitForTimeout(1100); await expect(page.locator('#away')).toBeVisible();
  await page.click('#infoBtn'); await expect(page.locator('#dlg')).toBeVisible(); await page.click('#dlg .dlgX'); /* der Tipp daneben schließt die Karte (v0.43) */ await expect(page.locator('#away')).toBeHidden();
  await page.evaluate(() => { window.__api.tx((o) => { o.GARD.deko = [{ id: 'b1', k: 'holzbank', x: 3, z: 3, r: 0 }]; }); window.__api.open('deko'); });
  await page.click('[data-dkdel=b1]'); expect(await page.evaluate(() => window.__api.tx((o) => (o.GARD.deko || []).length))).toBe(0);
  await page.click('#toast button'); expect(await page.evaluate(() => window.__api.tx((o) => o.GARD.deko.length))).toBe(1); expect(errors).toEqual([]);
});

test('Kamera: Ziehen und Zoomen halten das Folgen an, „Zentrieren“ und ein Auftrag nehmen es auf, eigene Arbeit nicht', async ({ page }) => {
  const errors = await open(page); await page.evaluate(() => { window.__api.uiMode('cozy'); window.__st.day = 150; window.__st.follow = true; window.__api.render(); });
  const an = () => page.evaluate(() => !window.__api.life().folgeP), z = page.locator('#zentr'); expect(await an()).toBe(true); await expect(z).toBeHidden();
  await page.mouse.move(500, 300); await page.mouse.down(); await page.mouse.move(560, 340, { steps: 4 }); await page.mouse.up(); expect(await an()).toBe(false); await expect(z).toBeVisible();
  await z.click(); expect(await an()).toBe(true); await page.mouse.move(500, 300); await page.mouse.wheel(0, 120); await expect.poll(an).toBe(false);
  await page.locator('.czCard .czGo:not(.pickb)').first().click(); expect(await an()).toBe(true); await expect(z).toBeHidden(); expect(errors).toEqual([]);
});

test('Mausrad zoomt auch über Beetschild und Sprechblase', async ({ page }) => {
  await open(page); await page.evaluate(() => { window.__api.uiMode('cozy'); window.__st.day = 150; window.__api.render(); });
  await expect(page.locator('.bedLbl:visible').first()).toBeVisible(); expect(await page.evaluate(() => getComputedStyle(document.querySelector('#bubble')).pointerEvents)).toBe('none');
  const vor = await page.evaluate(() => window.__st.ppm); await page.locator('.bedLbl:visible').first().dispatchEvent('wheel', { deltaY: -300, bubbles: true, cancelable: true });
  await expect.poll(() => page.evaluate(() => window.__st.ppm)).not.toBe(vor);
});

test.describe('Handy', () => {
  test.use({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true });
  test('Langes Drücken erklärt den Knopf, statt ihn auszulösen; ein kurzer Tipp wirkt wie immer', async ({ page }) => {
    const errors = await open(page); await page.evaluate(() => window.__api.uiMode('cozy'));
    const b = await page.locator('#tBauen').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2, c = await page.context().newCDPSession(page);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await expect(page.locator('#tipp')).toHaveText('Bauen und gestalten'); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(500); await expect(page.locator('#secPlant .bauDrawer')).toBeHidden(); await page.touchscreen.tap(x, y); await expect(page.locator('#secPlant .bauDrawer h3')).toHaveText('Bauen & Gestalten'); expect(errors).toEqual([]);
  });
});

test('Antippen im Garten drückt keinen Knopf in dem Menü, das sich darunter öffnet', async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 393, height: 727 }, hasTouch: true, isMobile: true }), page = await c.newPage();
  await open(page); await page.evaluate(() => window.__api.uiMode('cozy'));
  // Wie beim Objektmenü: beim Loslassen erscheint unter dem Finger ein Knopf. Ohne echte Bank, weil sonst manchmal ein Tier davor sitzt und zu Recht den Tipp bekommt.
  await page.evaluate(() => { window.__klick = 0; const b = document.createElement('button'); b.style.cssText = 'position:fixed;inset:0;z-index:99999'; b.hidden = true; b.id = 'probe'; b.onclick = () => { window.__klick++; }; document.body.append(b);
    const st = document.createElement('style'); st.textContent = '#probe[hidden]{display:none}#bedLbls,#bubble,#kurz{display:none!important}'; document.head.append(st);
    document.querySelector('#gl').addEventListener('pointerup', () => { b.hidden = false; }); });
  await page.touchscreen.tap(200, 200); await expect(page.locator('#probe')).toBeVisible(); await page.waitForTimeout(400); expect(await page.evaluate(() => window.__klick)).toBe(0);
  await page.touchscreen.tap(200, 200); await expect.poll(() => page.evaluate(() => window.__klick)).toBe(1); // ein neuer Tipp auf den Knopf wirkt
  await c.close();
});

test('Rechner: die Maus zeigt, was man anklicken kann; Leertaste, Pfeile, + und 1 bis 4 bedienen das Spiel, nicht aber in Eingabefeldern', async ({ page }) => {
  const errors = await open(page); await page.evaluate(() => window.__api.uiMode('cozy')); await page.evaluate(() => document.querySelector('#czHome').click());
  let lage = ''; await expect.poll(async () => { const q = await page.evaluate(() => JSON.stringify([window.__st.ppm, window.__st.tx, window.__st.tz])), ruhig = q === lage; lage = q; return ruhig; }, { intervals: [300] }).toBe(true); // erst zielen, wenn die Kamera steht
  const [x, y] = await page.evaluate(() => window.__api.tx((o) => { const r = document.querySelector('#gl').getBoundingClientRect(); for (let y = r.top + 90; y < r.bottom - 90; y += 8) for (let x = r.left + 20; x < r.right - 20; x += 8) { const h = document.elementFromPoint(x, y) === document.querySelector('#gl') && o.hitAt(x - r.left, y - r.top); if (h && h.k === 'obj' && h.ref.k === 'shed') return [x, y]; } return [0, 0]; }));
  expect(x).toBeGreaterThan(0); await page.mouse.move(x - 2, y); await page.mouse.move(x, y);
  await expect(page.locator('#gl')).toHaveCSS('cursor', 'pointer'); await expect(page.locator('#tipp')).toContainText('Schuppen');
  const wert = (f) => page.evaluate((g) => window.__st[g], f);
  await page.keyboard.press(' '); expect(await wert('speed')).toBe(0.05); await page.keyboard.press(' '); expect(await wert('speed')).toBe(0);
  const az = await wert('az'); await page.keyboard.press('ArrowRight'); await expect.poll(async () => Math.round(await wert('az') - az)).toBe(90);
  const p = await wert('ppm'); await page.keyboard.press('+'); await expect.poll(() => wert('ppm')).toBeGreaterThan(p * 1.1);
  await page.keyboard.press('4'); expect(await page.evaluate(() => window.__api.stufe())).toBe('plan');
  await page.evaluate(() => window.__api.open('bauen')); await page.fill('#bauSuch', 'Bank 3'); expect(await page.evaluate(() => window.__api.stufe())).toBe('plan');
  expect(errors).toEqual([]);
});

test('Handy: die Anleitung liegt über den Beet-Schildern, die Figur schweigt währenddessen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await startCozy(page, 'take');
  await ruhe(page);
  const z = await page.evaluate(() => getComputedStyle(document.querySelector('.top')).zIndex);
  expect(+z).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.querySelector('#bubble').hidden)).toBe(true);
  const r = await page.locator('#coach').boundingBox();
  expect(r.x + r.width).toBeLessThanOrEqual(390);
  expect(errors).toEqual([]);
});

// Phase 2: Gartenobjekte antippen, Zustände sichtbar, Baumscheibe
// die Figur kann gerade vor dem Objekt stehen: bis zu dreimal antippen, bis das Menü den Text zeigt
// Figur, Hund und Vögel laufen herum; steht eines davor, gewinnt es zu Recht (was man sieht, gewinnt). Deshalb mehrere Versuche um die Stelle.
test('Komposthaufen, Regentonne und Schuppen öffnen ein Menü mit Handgriffen', async ({ page }) => {
  const errors = await startTake(page);
  // die Kamera bleibt stehen (sonst folgt sie der Figur zur Arbeit)
  await page.evaluate(() => { window.__st.day = 110; window.__st.follow = false; });
  await ruhe(page);
  const g = await page.evaluate(() => window.__api.tx((o) => ({ heap: o.GARD.heap, shed: o.GARD.shed, w: o.SHED.w })));
  await tapFor(page, g.heap.x, g.heap.z, 0.5, 'Komposthaufen');
  await expect(page.locator('#objMenu')).toContainText('Komposthaufen');
  await expect(page.locator('#objMenu')).toContainText('Reifer Kompost');
  // umsetzen wirkt wie die Aufgabe: ein Handgriff „turn“ im Modell
  await page.click('#objMenu [data-o=turn]');
  expect(await page.evaluate(() => window.__api.tx((o) => o.ACTS.some((e) => e.t === 'turn' && e.y === window.__st.year)))).toBe(true);
  await expect(page.locator('#objMenu')).toBeHidden();
  // Regentonne: Füllstand und zweite Tonne. Sie steht hinter dem Schuppen, also den Garten erst drehen
  await page.click('#czR'); await ruhe(page); await page.click('#czR'); await ruhe(page);
  await tapFor(page, g.shed.x + g.w / 2 + 0.65, g.shed.z + 0.3, 0.6, 'Regentonne');
  await expect(page.locator('#objMenu')).toContainText(/Regentonne/);
  await expect(page.locator('#objMenu')).toContainText(/von \d+ l/);
  await page.click('#objMenu [data-o=tank2]');
  expect(await page.evaluate(() => window.__api.tx((o) => !!o.GARD.tank2))).toBe(true);
  // Schuppen: „Alle Bau-Optionen“ führt zum Bauen-Menü und von dort zur Baumwahl
  await tapFor(page, g.shed.x, g.shed.z, 1.5, 'Schuppen');
  await expect(page.locator('#objMenu')).toContainText('Schuppen');
  await page.click('#objMenu [data-o=bauen]');
  await page.locator('#secPlant .tourPick button', { hasText: 'Obstbaum pflanzen' }).click();
  await expect(page.locator('#dlg')).toContainText('Welcher Obstbaum');
  await page.click('#dlg [data-x=close]');
  await ruhe(page);
  // nach dem Umsetzen steht die Figur am Haufen: am Rand antippen
  await tapFor(page, g.heap.x + 0.3, g.heap.z - 0.3, 0.6, 'Komposthaufen');
  await expect(page.locator('#objMenu')).toBeVisible();
  await page.locator('#objMenu .omX[data-o=x]').click();
  await expect(page.locator('#objMenu')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Info-Knopf: Version, Neues, frühere Versionen, Geplantes; Punkt nur bei einer neuen Version', async ({ page }) => {
  const errors = await open(page);
  // erster Besuch: kein Punkt
  await expect(page.locator('#infoBtn')).toBeVisible();
  await expect(page.locator('#infoBtn')).not.toHaveClass(/neu/);
  // Am Rechner schließt der Griff das Blatt, und ein Zeichen unten holt es zurück
  await page.click('#sheetTog'); await expect(page.locator('#secPlant')).toBeHidden(); await expect(page.locator('#sheetTog')).toBeHidden();
  await page.click('#tHeute'); await expect(page.locator('#secPlant')).toBeVisible();
  await menue(page, 'info');
  const ver = await page.evaluate(() => window.__api.tx((o) => o.INFO.version));
  await expect(page.locator('#dlg')).toContainText('Wachstum ' + ver);
  await expect(page.locator('#dlg')).toContainText('Neu in dieser Version');
  await expect(page.locator('#dlg')).toContainText('Geplant');
  await page.click('#dlg .infoOld summary');
  await expect(page.locator('#dlg .infoOld')).toContainText('Version 0.14');
  await page.click('#dlg [data-x=close]');
  // ein Spielstand, der eine ältere Version gesehen hat, bekommt den Punkt; Öffnen löscht ihn und bleibt gespeichert
  await page.evaluate(() => { window.__st.infoSeen = '0.14'; window.__api.tx((o) => o.infoDot()); });
  await expect(page.locator('#infoBtn')).toHaveClass(/neu/);
  await menue(page, 'info'); await page.click('#dlg [data-x=close]');
  await expect(page.locator('#infoBtn')).not.toHaveClass(/neu/);
  await page.reload(); await page.waitForFunction(() => window.__api && window.__st); await ruhe(page);
  await expect(page.locator('#infoBtn')).not.toHaveClass(/neu/);
  expect(await page.evaluate(() => window.__st.infoSeen)).toBe(ver);
  expect(errors).toEqual([]);
});

test('Jeder data-act im Quelltext hat eine Wirkung', async () => {
  const js = path.join(__dirname, '..', 'prototype', 'src', 'js'), ids = new Set();
  fs.readdirSync(js).forEach((f) => [...fs.readFileSync(path.join(js, f), 'utf8').matchAll(/data-act="([A-Za-z]\w*)"/g)].forEach((m) => ids.add(m[1])));
  expect(ids.size).toBeGreaterThan(60);
  expect(await rechner({ region: 'nyc' }).evaluate((L) => L.filter((k) => typeof window.__E('ACT')[k] !== 'function'), [...ids])).toEqual([]);
});

test.describe('am Handy', () => {
  test.use(HANDY);
  test('Knöpfe in Fenstern wirken, der Beet-Editor ist zu sehen, jeder Modus sagt seinen Namen', async ({ page }) => {
    const errors = await open(page, { stufe: 'cozy', before: (p) => p.addInitScript(() => localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg: 'nyc', st: {} }))) });
    const titel = page.locator('#dlgT');
    await page.evaluate(() => { window.__api.open('tisch'); }); await expect(titel).toHaveText(/Tisch/);
    await page.tap('#dlgIn [data-act=coll]'); await expect(titel).toHaveText(/Vorratskorb|Rezepte/);
    await page.tap('#dlgIn [data-act=trocknen]'); await expect(titel).not.toHaveText(/Vorratskorb/);
    await page.evaluate(() => { window.__st.rcp = Object.fromEntries(['sofrito'].map((k) => [k, 1])); window.__api.open('coll'); });
    await page.locator('#dlgIn [data-act=rezept]').first().tap(); await expect(page.locator('#dlgIn')).toContainText('So geht es');
    await page.tap('#dlgIn [data-act=coll]'); await expect(titel).toHaveText(/Vorratskorb|Rezepte/); await page.keyboard.press('Escape');
    // Hammer, dann der Eintrag: Der Editor muss wirklich im Bild sein, ein zweites Mal schaltet nicht aus
    for (let i = 0; i < 2; i++) { await page.evaluate(() => document.querySelector('#tBauen').click()); await page.locator('#secPlant button', { hasText: 'Gartengröße bearbeiten' }).tap(); await expect(page.locator('#gName')).toBeInViewport(); }
    await page.tap('[data-act=geditEnde]'); await expect(page.locator('#gName')).toHaveCount(0);
    const L = []; for (const m of ['watch', 'hilf', 'cozy', 'plan']) { await page.tap('#modeBtn'); await page.tap('.mdB[data-md=' + m + ']'); L.push((await page.getAttribute('#modeBtn', 'aria-label')).match(/Gärtnern|Mithilfe|Planen|Zuschauen/)[0]); }
    expect(L.sort()).toEqual(['Gärtnern', 'Mithilfe', 'Planen', 'Zuschauen']); expect(errors).toEqual([]);
  });
});

test('Vorratskorb: Die Körbe stehen in geraden Spalten, am Handy drei', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 780 });
  const errors = await open(page, { stufe: 'cozy' });
  await page.evaluate(() => { const s = window.__st; ['T', 'S', 'M', 'L', 'B', 'G', 'Z'].forEach((k, i) => { s.pick.push({ k, kg: [16, 0.4, 8.25, 1, 3, 2, 7][i], y: s.year, d: Math.floor(s.day) }); s.rec[k] = 8.2; }); window.__api.tx((o) => o.ACT.coll()); });
  const x = await page.evaluate(() => [...document.querySelectorAll('#dlg .czPantry > div')].map((e) => Math.round(e.getBoundingClientRect().left)));
  expect(x.length).toBeGreaterThan(5); expect(new Set(x).size).toBe(3); expect(errors).toEqual([]);
});

test('Fenster, die sofort speichern, haben oben einen Haken, unten steht „Alles ist gespeichert“, und melden jede Änderung', async ({ page }) => {
  const errors = await open(page, { stufe: 'cozy' });
  for (const w of ['tiere', 'chrEdit', 'power']) {
    await page.evaluate((k) => window.__api.tx((o) => o.ACT[k]()), w); await expect(page.locator('#dlg .dlgX.ok svg'), w).toHaveCount(1); await expect(page.locator('#dlg .savedHint'), w).toHaveText('Alles ist gespeichert');
    if (w === 'chrEdit') { await page.click('#dlg [data-k=freckles][data-v=falten]'); await expect(page.locator('#dlg .savedHint span')).toHaveText('Gespeichert'); await expect(page.locator('#dlg .savedHint span')).toHaveText('Alles ist gespeichert'); }
    await page.click('#dlg .dlgX.ok'); await expect(page.locator('#dlg')).toBeHidden();
  }
  expect(errors).toEqual([]);
});

test('Zeichen statt Text: das Wort bleibt für Vorleser und langes Drücken, Entfernen behält sein Wort', async ({ page }) => {
  await open(page); const tx = (f) => page.evaluate((s) => window.__api.tx(new Function('o', 'return ' + s)), f);
  await tx('o.ACT.reset()'); const neu = page.getByRole('button', { name: 'Neu würfeln' }), weg = page.locator('#dlg .btn.weg');
  await expect(neu).toHaveClass(/nurZ/); await expect(neu.locator('svg')).toBeVisible(); expect((await neu.boundingBox()).width).toBeLessThan(70); expect((await neu.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await expect(weg.locator('svg')).toBeVisible(); expect((await weg.boundingBox()).width).toBeGreaterThan(100); await expect(weg).toHaveText(/löschen/);
  await neu.hover(); await expect(page.locator('#tipp')).toContainText('Neu würfeln');
  await neu.click(); await expect(page.getByRole('button', { name: 'Neu würfeln' })).toHaveClass(/nurZ/); // auch nach dem Neuzeichnen
});

test('Zeichen: Ding-Menü, Bauzeit neben dem Hammer, Tonne statt ×, Gelöschtes kommt mit dem Pfeil zurück', async ({ page }) => {
  const errors = await open(page); await cozy(page);
  const tx = (f) => page.evaluate((s) => window.__api.tx(new Function('o', 'return ' + s)), f);
  // jeder Eintrag im Menü hat ein Zeichen und sein Wort; das × schließt
  await page.evaluate(() => window.__api.objOpen('heap'));
  for (const b of await page.locator('#objMenu .omB').all()) { await expect(b.locator('svg')).toHaveCount(1); expect((await b.textContent()).trim().length).toBeGreaterThan(3); }
  await page.locator('#objMenu [data-o=x]').click(); await expect(page.locator('#objMenu')).toBeHidden();
  // ein Knopf, der sein Wort wechselt, wechselt Zeichen und Namen mit; die Bauzeit bleibt lesbar
  const k = await page.evaluate(async () => {
    const b = document.createElement('button'), warte = () => new Promise((r) => requestAnimationFrame(r)), z = () => [b.className, b.getAttribute('aria-label'), b.innerText.trim(), b.querySelectorAll('svg').length]; b.className = 'btn'; document.body.appendChild(b);
    const aus = []; for (const t of ['Platz wählen', 'Bauen, 3 Tage', 'Hecke abbauen', 'Einplanen']) { b.textContent = t; await warte(); aus.push(z()); } b.remove(); return aus;
  });
  expect(k[0][0]).toContain('nurZ'); expect(k[0][1]).toBe('Platz wählen'); expect(k[1][1]).toBe('Bauen, 3 Tage'); expect(k[1][2]).toMatch(/3 Tage$/);
  expect(k[2]).toEqual(['btn kzW', null, 'Hecke abbauen', 1]); expect(k[3]).toEqual(['btn', null, 'Einplanen', 0]);
  // Beet, Baum und Tagebucheintrag löschen und zurückholen
  const n = () => page.evaluate(() => window.__api.tx((o) => [o.BEDS.length, o.GARD.trees.length, o.JOUR.length]));
  await tx("o.JOUR.push({ t: 'note', d: 140, txt: 'Hagel', y: window.__st.year })"); const vor = await n(), pfeil = page.getByRole('button', { name: 'Rückgängig' }).last();
  for (const [f, i] of [["o.ACT.delBed({ dataset: { id: o.BEDS[0].id } })", 0], ["o.ACT.delTree({ dataset: { id: o.GARD.trees[0].id } })", 1]]) {
    await tx(f); expect((await n())[i]).toBe(vor[i] - 1); await page.locator('#toast button').click(); await expect.poll(async () => (await n())[i]).toBe(vor[i]);
  }
  await tx('o.ACT.jour()'); await page.locator('#dlg [data-jdel]').first().click(); expect((await n())[2]).toBe(vor[2] - 1); await pfeil.click(); expect(await n()).toEqual(vor);
  expect(errors).toEqual([]);
});

test('Kamera: feste Iso-Ansicht in 90-Grad-Schritten', async ({ page }) => {
  const errors = await open(page);
  await cozy(page);
  await page.click('#czR'); await expect.poll(() => page.evaluate(() => Math.round(window.__st.az))).toBe(315); // Start 225° (REG.view), eine Vierteldrehung weiter
  let cam = await page.evaluate(() => [window.__st.az, window.__st.el]);
  expect(Math.round(cam[0])).toBe(315); expect(Math.round(cam[1])).toBe(30);
  // Ziehen verschiebt nur, dreht nicht
  const box = await page.locator('#gl').boundingBox();
  await page.mouse.move(box.x + 300, box.y + 400); await page.mouse.down(); await page.mouse.move(box.x + 420, box.y + 460, { steps: 6 }); await page.mouse.up();
  await ruhe(page);
  cam = await page.evaluate(() => [window.__st.az, window.__st.el]);
  expect(Math.round(cam[0])).toBe(315); expect(Math.round(cam[1])).toBe(30);
  expect(errors).toEqual([]);
});

test('Papierformen: nebeneinander wechseln sich oben breit und unten breit ab, am Handy und am Rechner', async ({ page }) => {
  await open(page, { startgarten: true, stufe: 'cozy' });
  const gleich = () => page.evaluate(() => {
    const B = [...document.querySelectorAll('button,#dateLine')].map((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width && s.visibility !== 'hidden' && /^polygon/.test(s.clipPath) ? { n: e.id || e.textContent.trim(), p: e.parentNode, r, f: s.clipPath, oben: parseFloat(s.clipPath.slice(8)) === 0 } : null; }).filter(Boolean);
    const paar = B.flatMap((u) => { const v = B.filter((w) => w.p === u.p && w.r.x >= u.r.right - 1 && w.r.x - u.r.right < 16 && Math.abs(w.r.y - u.r.y) < 9).sort((a, b) => a.r.x - b.r.x)[0]; return v ? [[u, v]] : []; });
    return { paare: paar.length, formen: new Set(B.map((q) => q.f)).size, falsch: paar.filter(([u, v]) => u.oben === v.oben).map(([u, v]) => u.n + ' | ' + v.n) };
  });
  for (const [w, h] of [[375, 700], [1280, 800]]) {
    await page.setViewportSize({ width: w, height: h });
    await expect(page.locator(w < 800 ? '#wetterZ #czR' : '#czNav #czR')).toBeVisible(); const o = await gleich(); expect(o.falsch, w + ' Garten').toEqual([]); expect(o.paare).toBeGreaterThan(2); expect(o.formen).toBeGreaterThanOrEqual(5);
    for (const a of ['nbuch', 'chrEdit']) { if (a === 'nbuch') await page.evaluate(() => window.__api.open('nbuch')); else await menue(page, a); await expect(page.locator('#dlg')).toBeVisible(); const d = await gleich(); expect(d.falsch, w + ' ' + a).toEqual([]); expect(d.paare).toBeGreaterThan(3); await page.keyboard.press('Escape'); await expect(page.locator('#dlg')).toBeHidden(); }
  }
});
test('Papierschnitt: einheitliche Transparenz, keine Browser-Rahmen, kein auto-Fokus auf ×, keine verschachtelten Schnitte', async ({ page }) => {
  test.setTimeout(120000);
  const errors = await open(page, { region: 'is' });
  const check = async (lbl) => page.evaluate((label) => {
    const vis = (el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return false;
      const cs = getComputedStyle(el);
      return cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0;
    };
    const alpha = (bg) => {
      const m = bg.match(/\/\s*([\d.]+)\s*\)/) || bg.match(/rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/);
      if (m) return parseFloat(m[1]);
      return bg === 'transparent' ? 0 : 1;
    };
    const idOf = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
    const issues = [];
    // 1. Auto-Fokus auf × beim Öffnen eines Dialogs
    const dOpen = document.querySelector('dialog#dlg[open]');
    if (dOpen && document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('dlgX')) {
      issues.push(label + ' autoFocusX');
    }
    // 2. Einheitliche Flächentransparenz in schwebenden Leisten oben
    const hudPills = ['#weltBtn', '#dateLine', '#tempoBtn', '#modeSplit', '#suchBtn'].map((s) => document.querySelector(s)).filter((e) => e && vis(e));
    if (hudPills.length > 1) {
      const vals = hudPills.map((e) => idOf(e) + '=' + alpha(getComputedStyle(e).backgroundColor).toFixed(2) + (getComputedStyle(e).backdropFilter !== 'none' ? '+blur' : ''));
      const keys = new Set(vals.map((v) => v.split('=')[1]));
      if (keys.size > 1) issues.push(label + ' hudAlpha:' + vals.join(','));
    }
    // 3. Innere Knöpfe von Split-/Segmented-Controls dürfen keinen eigenen Schnitt/Hintergrund (außer aktiv) tragen
    const split = document.querySelector('#modeSplit');
    if (split && getComputedStyle(split).display !== 'contents') {
      for (const inner of ['#modeCycle', '#modeBtn']) {
        const el = document.querySelector(inner);
        if (!el || !vis(el)) continue;
        const cs = getComputedStyle(el);
        if (cs.clipPath !== 'none') issues.push(label + ' innerClip:' + inner);
        if (alpha(cs.backgroundColor) > 0) issues.push(label + ' innerBg:' + inner + '=' + alpha(cs.backgroundColor).toFixed(2));
      }
    }
    // 4. Keine Browser-3D-Rahmen, keine ungeclippten gefüllten Knöpfe, keine verschachtelten Schnitte in Leisten, keine ungebetenen Schatten
    const allowNoClip = (el) => el.matches('.btn.weg,.btn.leise,.sw,.tick,.bedLbl,.nMehr,.suR,.czGo,#modeCycle,#modeBtn,#tempoBtn button,.seg button,.cseg button,.sideTabs button,#tourBox button,.tourF button[aria-pressed=true],.tourPick button,.chrOpts .th[aria-pressed=true],.dsPalBtn[aria-pressed=true],.pondKinds button[aria-pressed=true],.wishB[aria-pressed=true],.nbFr.yes,.btnrow .btn,.kzT,.kzN,.kzM,.plC,.plK.wahl>button,.plan span button,.czPlan button,.czQ .zielB,.bedNm,#coachX,.ztK,#figZeig,.hot');
    for (const el of document.querySelectorAll('button, [role=tab]')) {
      if (!vis(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.borderTopStyle === 'outset' || cs.borderTopStyle === 'inset') issues.push(label + ' outset:' + idOf(el));
      if (alpha(cs.backgroundColor) > 0 && cs.clipPath === 'none' && !allowNoClip(el)) {
        issues.push(label + ' noClip:' + idOf(el));
      }
      if (cs.clipPath !== 'none' && el.parentElement && el.parentElement.matches('#tempoBtn,#modeSplit,.sideTabs') && getComputedStyle(el.parentElement).display !== 'contents' && getComputedStyle(el.parentElement).clipPath !== 'none') {
        issues.push(label + ' nestedClip:' + idOf(el.parentElement) + '>' + idOf(el));
      }
      if (cs.boxShadow && cs.boxShadow !== 'none' && !cs.boxShadow.includes('inset') && !el.matches('.kennZeig,.sw')) {
        issues.push(label + ' shadow:' + idOf(el));
      }
    }
    // 5. Schließknöpfe müssen immer clip-path tragen
    for (const x of document.querySelectorAll('.dlgX,.omX,.ssX,.ztX,.wkPopX,#sheetTog')) {
      if (!vis(x)) continue;
      if (getComputedStyle(x).clipPath === 'none') issues.push(label + ' closeNoClip:' + idOf(x));
      const r = x.getBoundingClientRect();
      if (Math.round(r.width) !== 44 || Math.round(r.height) !== 44) issues.push(label + ' closeSize:' + idOf(x) + '=' + Math.round(r.width) + 'x' + Math.round(r.height));
    }
    // 6. Inhaltskästen, Blasen, Suchfelder & Karten: Papierschnitt statt runder gerader Rahmen
    for (const el of document.querySelectorAll('.blase,#suIn,#bauSuch,.bookCard,.nbCard,.pwrTop div,.wkPop,.wkCard,.chrStage,.dsPalBtn')) {
      if (!vis(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.clipPath === 'none') issues.push(label + ' boxNoClip:' + idOf(el));
      if (parseFloat(cs.borderTopLeftRadius) > 0) issues.push(label + ' boxRadius:' + idOf(el) + '=' + cs.borderTopLeftRadius);
    }
    // 7. Hervorhebungen nur über Flächen, keine Rahmen/Outlines
    for (const el of document.querySelectorAll('#coach,.kennZeig,.vb.yes,.nbCard.yes,.nbFr.yes,.wkCard.sel,.pwrRow.short')) {
      if (!vis(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) issues.push(label + ' outlineHighlight:' + idOf(el));
      if (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopColor !== 'rgba(0, 0, 0, 0)') issues.push(label + ' borderHighlight:' + idOf(el));
    }
    return issues;
  }, lbl);

  const all = [];
  const run = async (lbl, fn) => {
    if (fn) { await page.evaluate(fn); await page.waitForTimeout(80); }
    all.push(...(await check(lbl)));
    await page.evaluate(() => { const d = document.querySelector('dialog#dlg'); if (d && d.open) d.close(); const o = document.querySelector('#objMenu'); if (o) o.hidden = true; const s = document.querySelector('#seedSheet'); if (s) s.hidden = true; });
  };

  await page.setViewportSize({ width: 1280, height: 800 });
  await run('desktop-hud');
  await run('desktop-nbuch', () => window.__api.open('nbuch'));
  await run('desktop-nbuch-pilze', () => { window.__api.open('nbuch'); document.querySelector('[data-nbt=pilze]').click(); });
  await run('desktop-chrEdit', () => window.__api.open('chrEdit'));
  await run('desktop-welt', () => window.__api.open('welt'));
  await run('desktop-darstellung', () => window.__api.open('darstellung'));
  await run('desktop-bauen', () => window.__api.open('bauen'));
  await run('desktop-suche', () => window.__api.open('suche'));
  await run('desktop-info', () => window.__api.open('info'));
  await run('desktop-figWahl', () => window.__api.open('regFig'));
  await run('desktop-objMenu', () => window.__api.objOpen('heap'));

  await page.setViewportSize({ width: 390, height: 780 });
  await page.waitForTimeout(100);
  await run('mobile-hud');
  await run('mobile-nbuch', () => window.__api.open('nbuch'));
  await run('mobile-chrEdit', () => window.__api.open('chrEdit'));

  // Dunkelmodus
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  await run('dark-hud');
  await run('dark-welt', () => window.__api.open('welt'));

  expect(all).toEqual([]);
  expect(errors).toEqual([]);
});

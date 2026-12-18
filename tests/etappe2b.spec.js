// Etappe 2b, Interface-Review Teil 2, direkte Korrekturen A1 bis A5 (docs/12-interface-review.md)
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');

const frisch = (page) => page.addInitScript(() => { if (sessionStorage.getItem('e2neu')) return; sessionStorage.setItem('e2neu', '1'); try { localStorage.clear(); } catch (e) { /* egal */ } });
const mitAnleitung = async (page) => {
  const errors = await open(page, { keepTour: true, before: frisch });
  await page.waitForSelector('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-m=cozy]');
  await page.click('.tourPick [data-g=tutorial]');
  await page.waitForTimeout(800);
  return errors;
};
const gaertnern = async (page) => { const e = await open(page); await page.evaluate(() => window.__api.uiMode('cozy')); await page.waitForTimeout(300); return e; };
const rect = (page, sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, sel);
const schneidet = (a, b) => a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b;

test.describe('A1 Schließen und Öffnen', () => {
  test('Esc schließt das Objektmenü', async ({ page }) => {
    const errors = await gaertnern(page);
    await page.evaluate(() => window.__api.objOpen('heap'));
    await expect(page.locator('#objMenu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#objMenu')).toBeHidden();
    expect(errors).toEqual([]);
  });
  test('der Panelweg zum Baum schließt das Objektmenü', async ({ page }) => {
    await gaertnern(page);
    await page.evaluate(() => window.__api.objOpen('tonne'));
    await expect(page.locator('#objMenu')).toBeVisible();
    await page.locator('[data-act=tree]').first().click();
    await expect(page.locator('#objMenu')).toBeHidden();
    expect(await page.evaluate(() => window.__api.objK())).toBeNull();
  });
  test('Vorratskorb und Rezepte öffnet oben', async ({ page }) => {
    await gaertnern(page);
    await page.click('#czKorb');
    await expect(page.locator('#dlg')).toBeVisible();
    expect(await page.evaluate(() => [document.querySelector('#dlg').scrollTop, document.querySelector('#dlgIn').scrollTop])).toEqual([0, 0]);
  });
});

test.describe('A2 gleiche Regel auf allen Wegen', () => {
  test('Planen: Kompost bei leerem Haufen nicht möglich', async ({ page }) => {
    await open(page);
    await page.evaluate(() => window.__api.focus(0));
    await page.waitForTimeout(500);
    const vor = await page.evaluate(() => window.__api.modelData());
    await page.evaluate(() => window.__api.heapSet(0));
    const knopf = page.locator('#secPlant [data-act=comp]');
    await expect(knopf).toHaveText('Haufen ist leer');
    await knopf.click();
    await expect(page.locator('#toast')).toContainText('Komposthaufen ist leer');
    expect(await page.evaluate(() => window.__api.modelData())).toBe(vor);
  });
  test('Planen: Gießen zeigt „Gegossen“ und meldet wie Gärtnern', async ({ page }) => {
    await open(page);
    await page.evaluate(() => window.__api.focus(0));
    await page.waitForTimeout(500);
    const knopf = page.locator('#secPlant [data-act=water]');
    await expect(knopf).toHaveText('Gießen');
    await knopf.click();
    await expect(page.locator('#toast')).toContainText('gegossen');
    await expect(knopf).toHaveText('Gegossen');
    await expect(knopf).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(1700);
    await knopf.click();
    await expect(page.locator('#toast')).toContainText('schon gegossen');
  });
  test('Teich zuschütten und Scheuche abbauen bieten „Rückgängig“ und stellen wieder her', async ({ page }) => {
    test.setTimeout(90000);
    await gaertnern(page);
    await page.evaluate(() => { window.__api.cmd('pond', { x: 4.5, z: 3.5, size: 'mittel', kind: 'natur' }); });
    expect(await page.evaluate(() => window.__api.gard('pond'))).not.toBeNull();
    await page.evaluate(() => window.__api.open('pondDel'));
    expect(await page.evaluate(() => window.__api.gard('pond'))).toBeNull();
    await expect(page.locator('#toast')).toContainText('zugeschüttet');
    await page.locator('#toast button').click();
    expect(await page.evaluate(() => window.__api.gard('pond'))).not.toBeNull();
    // Scheuche: über das Objektmenü abbauen
    await page.waitForTimeout(500);
    await page.evaluate(() => { window.__api.cmd('scare', 4.5, -3.5); });
    await page.evaluate(() => window.__api.objOpen('scare'));
    await page.locator('#objMenu [data-o=sdown]').click();
    expect(await page.evaluate(() => window.__api.gard('scare'))).toBeNull();
    await page.locator('#toast button').click();
    expect(await page.evaluate(() => window.__api.gard('scare'))).not.toBeNull();
  });
});

test.describe('A3 Wörter', () => {
  test('Nisthilfe für Mauerbienen in Planen und Gärtnern', async ({ page }) => {
    await open(page);
    await page.locator('[data-act=tree]').first().click();
    await expect(page.locator('#secPlant')).toContainText('Nisthilfe für Mauerbienen aufhängen');
    await page.evaluate(() => window.__api.uiMode('cozy'));
    await page.waitForTimeout(300);
    await page.locator('#secPlant [data-act=garden]').first().click();
    await page.locator('[data-act=tree]').first().click();
    await expect(page.locator('#secPlant')).toContainText('Nisthilfe für Mauerbienen aufhängen');
    await expect(page.locator('#secPlant')).not.toContainText('Bienenhotel');
  });
  test('Versetzen statt Umsetzen für Scheuche, Teich und Wasserschale; Umsetzen bleibt dem Kompost', async ({ page }) => {
    await gaertnern(page);
    await page.evaluate(() => { window.__api.cmd('scare', 4.5, -3.5); window.__api.cmd('pond', { x: 4.5, z: 3.5, size: 'mittel', kind: 'natur' }); window.__api.cmd('bath', { x: -4, z: 4 }); });
    for (const k of ['scare', 'pond', 'bath']) {
      await page.evaluate((k) => window.__api.objOpen(k), k);
      const t = await page.locator('#objMenu').innerText();
      expect(t, k).toContain('Versetzen'); expect(t, k).not.toContain('Umsetzen');
    }
    await page.evaluate(() => window.__api.objOpen('heap'));
    expect(await page.locator('#objMenu').innerText()).toContain('Umsetzen');
  });
  test('Samentüten und Ziele, Nahansicht, ‹ Garten', async ({ page }) => {
    await open(page);
    await expect(page.locator('#secPlant [data-act=coll]')).toHaveText('Samentüten und Ziele');
    await page.evaluate(() => window.__api.focus(0));
    await page.waitForTimeout(400);
    await expect(page.locator('#secPlant [data-act=close]')).toHaveText('Nahansicht');
    await expect(page.locator('#backG')).toHaveText('‹ Garten');
    await page.evaluate(() => window.__api.uiMode('cozy'));
    await page.evaluate(() => window.__api.focus(0)); await page.evaluate(() => document.querySelector('#backG').click());
    await page.waitForTimeout(400);
    await page.locator('#secPlant [data-act=collAll]').click();
    await expect(page.locator('#dlgT')).toHaveText('Samentüten und Ziele');
  });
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
      // Beschriftung genau unter den Knopf legen: der Knopf gewinnt
      const oben = await page.evaluate(() => {
        const bt = document.querySelector('#czFollow'), r = bt.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
        const l = document.querySelector('.bedLbl'); l.style.display = 'block'; l.style.left = x + 'px'; l.style.top = (y + 15) + 'px';
        const e = document.elementFromPoint(x, y); return !!(e && e.closest('#czNav2'));
      });
      expect(oben).toBe(true);
    });
    test('Planen: Chipreihe scrollt, Würfel liegt neben Titel und Chips', async ({ page }) => {
      await open(page);
      await page.evaluate(() => window.__api.focus(0));
      await page.waitForTimeout(600);
      const ch = await page.evaluate(() => { const e = document.querySelector('.chips'); const a = e.scrollWidth > e.clientWidth; e.scrollLeft = 60; return [a, e.scrollLeft > 0]; });
      expect(ch).toEqual([true, true]);
      const cube = await rect(page, '#cubeBox');
      for (const s of ['.chips', '#title', '#dateLine']) expect(schneidet(await rect(page, s), cube), s).toBe(false);
    });
    test('Meldung bleibt im Bild, über dem Blatt, Knopf sichtbar', async ({ page }) => {
      await open(page);
      await page.evaluate(() => window.__api.focus(0));
      await page.evaluate(() => window.__api.toast('Deine Figur hilft dir im Garten. Willst du ihr Aussehen ändern?', true));
      await page.waitForTimeout(500);
      const t = await rect(page, '#toast'), b = await rect(page, '#toast button'), a = await rect(page, 'aside');
      expect(t.x).toBeGreaterThanOrEqual(0); expect(t.r).toBeLessThanOrEqual(w);
      expect(b.x).toBeGreaterThanOrEqual(t.x); expect(b.r).toBeLessThanOrEqual(t.r);
      expect(t.b).toBeLessThanOrEqual(a.y + 1);
    });
  });
}

test.describe('A5 Tutorial', () => {
  test('Schritt 1: Karten anderer Handgriffe und Werkzeuge gesperrt, Zeit frei, Beete oben', async ({ page }) => {
    test.setTimeout(90000);
    await mitAnleitung(page);
    const g = await page.evaluate(() => window.__api.tut().gesperrt);
    for (const k of ['nisthilfe', 'rundgang', 'werkzeug', 'blase', 'wuenschen', 'baeume', 'giessen']) expect(g, k).toContain(k);
    expect(await page.locator('.czCard .czGo[data-a="T:hotel"]').first().getAttribute('class')).toContain('gesperrt');
    expect(await page.locator('#czTools button').first().getAttribute('class')).toContain('gesperrt');
    expect(await page.locator('[data-act=czRund]').getAttribute('class')).toContain('gesperrt');
    await page.evaluate(() => document.querySelector('[data-act=czRund]').click());
    await expect(page.locator('#toast')).toContainText('Das kommt im Tutorial: Rundgang');
    // Zeit und Vorspulen bleiben frei
    expect(await page.locator('.czTempo button:not(.gesperrt)').count()).toBeGreaterThanOrEqual(4);
    // Beete stehen oben, vor den Aufgabenkarten
    expect(await page.evaluate(() => { const b = document.querySelector('.czBeds'), k = document.querySelector('.czCards'); return !!(b.compareDocumentPosition(k) & Node.DOCUMENT_POSITION_FOLLOWING); })).toBe(true);
  });
  test('neu gezeichnete Karten sind sofort gesperrt, nicht erst ein Bild später', async ({ page }) => {
    test.setTimeout(90000);
    await mitAnleitung(page);
    const n = await page.evaluate(() => { window.__api.render(); return document.querySelectorAll('#secPlant .czGo.gesperrt').length; });
    expect(n).toBeGreaterThan(0);
  });
  test('Ende des Tutorials: alles frei', async ({ page }) => {
    test.setTimeout(90000);
    await mitAnleitung(page);
    await page.evaluate(() => window.__api.tutEnd && window.__api.tutEnd());
    await page.waitForTimeout(300);
    const t = await page.evaluate(() => window.__api.tut());
    expect(t.tut).toBeNull(); expect(t.gesperrt).toEqual([]);
    expect(t.frei).toEqual(expect.arrayContaining(['nisthilfe', 'rundgang', 'wuenschen', 'jahr', 'werkzeug', 'blase', 'pflege']));
  });
});

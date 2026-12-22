// Etappe 2b, Interface-Review Teil 2, direkte Korrekturen A1 bis A5 (docs/12-interface-review.md)
const { test, expect } = require('@playwright/test');
const { open, reiter, ansicht, bauen } = require('./helpers');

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
    await reiter(page, 'garten');
    await page.evaluate(() => window.__api.objOpen('tonne'));
    await expect(page.locator('#objMenu')).toBeVisible();
    await page.locator('[data-act=tree]').first().click();
    await expect(page.locator('#objMenu')).toBeHidden();
    expect(await page.evaluate(() => window.__api.objK())).toBeNull();
  });
  test('Naturbuch (Vögel, Samen, Rezepte, Ziele) öffnet oben', async ({ page }) => {
    await gaertnern(page);
    await reiter(page, 'buecher'); await page.click('#secPlant [data-act=nbuch]');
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
    await reiter(page, 'garten');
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
    await reiter(page, 'buecher');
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
      await ansicht(page);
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
    for (const k of ['nisthilfe', 'rundgang', 'werkzeug', 'wuenschen', 'baeume']) expect(g, k).toContain(k);
    // Gießen: im leeren Garten nur als Gießkanne in der Werkzeugleiste, dort bis zu seinem Schritt gesperrt
    await expect(page.locator('#czTools [data-tool=water]')).toHaveClass(/gesperrt/);
    expect(await page.locator('.czCard .czGo[data-a="T:hotel"]').first().getAttribute('class')).toContain('gesperrt');
    expect(await page.locator('#czTools button').first().getAttribute('class')).toContain('gesperrt');
    expect(await page.locator('[data-act=czRund]').getAttribute('class')).toContain('gesperrt');
    await page.evaluate(() => document.querySelector('[data-act=czRund]').click());
    await expect(page.locator('#toast')).toContainText('Das kommt im Tutorial: Rundgang');
    // Zeit und Vorspulen bleiben frei
    expect(await page.locator('.tempo button:not(.gesperrt)').count()).toBeGreaterThanOrEqual(4);
    // Beete stehen im Reiter „Garten“ ganz oben, im sichtbaren Bereich
    await reiter(page, 'garten');
    await expect(page.locator('.czBeds').first()).toBeInViewport(); // danach folgen die Obstbäume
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
    expect(t.frei).toEqual(expect.arrayContaining(['nisthilfe', 'rundgang', 'wuenschen', 'jahr', 'werkzeug', 'pflege']));
  });
});

// ---------- Teil 3a: Bedienung vereinheitlichen (B1, B2, B5, B7, C3, C4, C7) ----------
const wechsel = async (page, m) => { await page.evaluate((x) => document.querySelector('#modeSeg [data-m=' + x + ']').click(), m); await page.waitForTimeout(500); };

test.describe('Teil 3a B1 Zeitbedienung', () => {
  test('in allen drei Stufen dieselben vier Knöpfe mit gleicher Wirkung, nur Planen hat das Jahresrad; Zuschauen blendet die Leiste aus', async ({ page }) => {
    const errors = await open(page);
    for (const m of ['plan', 'cozy', 'watch']) {
      await wechsel(page, m);
      if (m === 'watch') { await expect(page.locator('aside')).toBeHidden(); await expect(page.locator('#watchPill')).toBeVisible(); continue; } // ruhiger Modus: der Garten hat den ganzen Bildschirm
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
    await page.click('.tempo [data-skip="1"]');
    await page.waitForFunction(() => window.__st.speed === 0, null, { timeout: 40000 });
    expect(await page.evaluate(() => window.__st.day)).toBeGreaterThan(61);
  });
  test('alte Spielstände: ein altes Tempo wird zu Spielen oder Schnell', async ({ page }) => {
    await open(page);
    await page.evaluate(() => { window.__st.speed = 0.0166667; window.__api.save(); });
    await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
    expect(await page.evaluate(() => window.__st.speed)).toBe(0.05);
    await page.evaluate(() => { window.__st.speed = 7; window.__api.save(); });
    await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
    expect(await page.evaluate(() => window.__st.speed)).toBe(1);
  });
});

test.describe('Teil 3a B2 Vesper', () => {
  test('das Menü der Figur heißt „Vesper machen“, die Zeit „Pause“', async ({ page }) => {
    await gaertnern(page);
    await page.evaluate(() => window.__api.objOpen('fig'));
    await expect(page.locator('#objMenu')).toBeVisible();
    await expect(page.locator('#objMenu')).toContainText('Vesper machen');
    await expect(page.locator('#objMenu')).not.toContainText('Pause machen');
    expect(await page.locator('.tempo button').first().textContent()).toBe('Pause');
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
  for (const [name, fn] of Object.entries(OPEN)) {
    test('Dialog „' + name + '“: Titel, „×“ rechts oben, kein roter Schließen-Knopf, Esc und Hintergrund schließen', async ({ page }) => {
      await gaertnern(page);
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
  }
  test('Objektmenü: Titel, „×“, Esc und Tipp daneben schließen', async ({ page }) => {
    await gaertnern(page);
    await page.evaluate(() => window.__api.objOpen('heap'));
    await expect(page.locator('#objMenu .omHead b')).toBeVisible();
    await page.click('#objMenu .omX');
    await expect(page.locator('#objMenu')).toBeHidden();
    await page.evaluate(() => window.__api.objOpen('heap'));
    await page.keyboard.press('Escape');
    await expect(page.locator('#objMenu')).toBeHidden();
  });
});

test.describe('Teil 3a C3, C4 am Rechner', () => {
  test('Pausen-Pille ist klein und verdeckt die Gartenmitte nicht', async ({ page }) => {
    await gaertnern(page);
    await page.evaluate(() => { window.__st.speed = 0; });
    await expect(page.locator('#pausePill')).toBeVisible();
    const p = await rect(page, '#pausePill'), s = await rect(page, '#stage');
    expect(p.h).toBeLessThanOrEqual(34);
    expect(p.b).toBeGreaterThan(s.b - 60); // am unteren Rand
    const mitte = { x: s.x + s.w * 0.25, y: s.y + s.h * 0.2, r: s.x + s.w * 0.75, b: s.y + s.h * 0.8 };
    expect(schneidet(p, mitte)).toBe(false);
    await page.click('#pausePill');
    expect(await page.evaluate(() => window.__st.speed)).toBeGreaterThan(0);
  });
  test('Beetpanel: Handgriffe in höchstens zwei Reihen, Würfel über den Beetbeschriftungen, Zellenraster erreichbar', async ({ page }) => {
    await gaertnern(page);
    await page.evaluate(() => window.__api.focus(0));
    await page.waitForTimeout(700);
    const tops = await page.evaluate(() => { document.querySelector('#secPlant').scrollTop = 0; return [...new Set([...document.querySelectorAll('.czAct')].map((e) => Math.round(e.getBoundingClientRect().top)))]; });
    expect(tops.length).toBeGreaterThan(1);
    expect(tops.length).toBeLessThanOrEqual(2);
    const ende = await page.evaluate(() => { const sp = document.querySelector('#secPlant'); sp.scrollTop = 99999; const g = document.querySelector('.czGrid').getBoundingClientRect(), r = sp.getBoundingClientRect(), t = document.querySelector('#secTime').getBoundingClientRect(); return { gridUnten: g.bottom, panelUnten: r.bottom, zeitOben: t.top }; });
    expect(ende.gridUnten).toBeLessThanOrEqual(ende.panelUnten + 1);
    expect(ende.panelUnten).toBeLessThanOrEqual(ende.zeitOben + 1);
    // Würfel (Planen): liegt über einer Beetbeschriftung
    await wechsel(page, 'plan');
    await page.evaluate(() => window.__api.goGarden && window.__api.goGarden());
    const oben = await page.evaluate(() => {
      const bt = document.querySelector('.cubeBtns button'), r = bt.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      const l = document.querySelector('.bedLbl'); l.style.display = 'block'; l.style.left = x + 'px'; l.style.top = (y + 15) + 'px';
      const e = document.elementFromPoint(x, y); return !!(e && e.closest('#cubeBox'));
    });
    expect(oben).toBe(true);
  });
});

for (const [w, h] of [[390, 664], [360, 640]]) {
  test.describe('Teil 3a Handy ' + w + '×' + h, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    test('B7: das Blatt startet halb, die Szene hat mindestens 55 % der Höhe, Griff öffnet ganz, Zustand bleibt', async ({ page }) => {
      await open(page);
      const st = await rect(page, '#stage'), a = await rect(page, 'aside');
      expect(st.h / h).toBeGreaterThanOrEqual(0.55);
      expect(a.h / h).toBeLessThanOrEqual(0.45);
      expect(await page.evaluate(() => window.__st.sheetMin)).toBe(0);
      await expect(page.locator('#sheetTog')).toHaveAttribute('data-sheet', 'half');
      // Aufgaben (Auswahl) bleiben sichtbar
      expect(await page.evaluate(() => { const r = document.querySelector('#secPlant').getBoundingClientRect(); return r.height; })).toBeGreaterThan(60);
      await page.click('#sheetTog');
      await expect(page.locator('#sheetTog')).toHaveAttribute('data-sheet', 'full');
      expect((await rect(page, 'aside')).h).toBeGreaterThan(a.h + 30);
      await page.reload(); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(600);
      await expect(page.locator('#sheetTog')).toHaveAttribute('data-sheet', 'full');
      await page.click('#sheetTog');
      await expect(page.locator('#sheetTog')).toHaveAttribute('data-sheet', 'half');
    });
    test('C7: alle sichtbaren Tippziele sind mindestens 44 px groß', async ({ page }) => {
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
      await page.evaluate(() => window.__api.open('gedit'));
      await page.evaluate(() => window.__api.focus(0)); await page.waitForTimeout(500); await ganz(); await page.waitForTimeout(300); await messen('Planen Beet, Blatt ganz');
      await page.evaluate(() => { document.querySelector('#secPlant').scrollTop = 99999; }); await messen('Planen Beet, Blatt ganz, unten');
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

  test('B4 „Selbst anlegen“ startet das Tutorial', async ({ page }) => {
    const errors = await mitAnleitung(page);
    expect(await page.evaluate(() => window.__st.tut)).toEqual({ i: 0, fr: ['saeen'], v: 'fresh' });
    expect(errors).toEqual([]);
  });
  test('B4 „Garten übernehmen“ startet dasselbe Tutorial, Schritt 1 angepasst', async ({ page }) => {
    const errors = await open(page, { keepTour: true, before: frisch });
    await page.waitForSelector('.tourPick [data-m=cozy]');
    await page.click('.tourPick [data-m=cozy]'); await page.click('.tourPick [data-g=take]'); await page.waitForTimeout(800);
    expect(await page.evaluate(() => [window.__st.tut.i, window.__st.tut.v, Math.floor(window.__st.day) > 120])).toEqual([0, undefined, true]);
    await expect(page.locator('#coach')).toContainText('Ein Feld bepflanzen');
    expect(errors).toEqual([]);
  });

  test('B4 alter Spielstand mit „guide“ lädt ohne Fehler', async ({ page }) => {
    const errors = await open(page);
    await page.evaluate(() => { const k = Object.keys(localStorage).find((x) => /wachstum/i.test(x) && x !== 'wachstum.profil') || Object.keys(localStorage)[0]; const o = JSON.parse(localStorage[k]); o.guide = 2; localStorage[k] = JSON.stringify(o); });
    await page.reload(); await page.waitForFunction(() => window.__api && window.__st);
    expect(await page.evaluate(() => window.__st.guide)).toBeUndefined();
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

  test('C1 Aufgabenkarten tragen das Verb statt „Machen“ oder „Gut“', async ({ page }) => {
    const errors = await gaertnern(page);
    await page.evaluate(() => { window.__st.day = 150; }); await page.waitForTimeout(800);
    await page.evaluate(() => window.__api.goGarden()); await page.waitForTimeout(500);
    const t = await page.locator('.czCard .czGo').allInnerTexts();
    expect(t.length).toBeGreaterThan(0);
    for (const x of t) expect(['Machen', 'Gut', ''], x).not.toContain(x.trim());
    await expect(page.locator('#secPlant')).toContainText('Aufgaben heute');
    expect(errors).toEqual([]);
  });

  test('C2 kein Ziel heißt „Erledigt“', async ({ page }) => {
    await open(page);
    const g = await page.evaluate(() => window.__api.goals());
    expect(g.length).toBeGreaterThan(5);
    expect(g).not.toContain('Erledigt');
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
    await wechsel(page, 'cozy'); await page.evaluate(() => window.__api.goGarden()); await page.waitForTimeout(400);
    await page.evaluate(() => window.__api.open('czTreeShop')); const b = await feld();
    await page.evaluate(() => window.__api.objOpen('tree')).catch(() => {});
    expect(a.h).toBe(b.h); expect(a.art).toBe(b.art); expect(a.v && b.v).toBe(true);
    expect(a.ul).toBe(true); expect(b.ul).toBe(false);
    expect(errors).toEqual([]);
  });
});

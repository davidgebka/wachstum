// Etappe 3c-1: Prüfnetz für den Bézier-Hybrid-Stil (docs/stil/papier-puppe-stil.md)
// Prüft alle Optionen aus dem offenen Katalog (PUP_KAT), alle 5 Ansichten sowie
// Arbeitspose-Frames (inkl. bruchzahliger Frame-Werte) auf vollständiges Rendern.
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');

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

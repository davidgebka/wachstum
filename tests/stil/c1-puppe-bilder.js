// Bilder für Variante 23 (Gliederpuppe): Posenblatt (Zeiten × Kamerawinkel: Seite, Dreiviertel, vorn) und Szenenbilder.
// Aufruf aus tests/: node stil/c1-puppe-bilder.js
const { chromium } = require('playwright'); const path = require('path'); const out = path.resolve(__dirname, '../../docs/stil/c1-varianten') + '/', sp = out;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 900, height: 700 } }); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + out + 'varianten.html?still=1&v=23&sun=13'); await p.waitForTimeout(2000);
  // Zeiten × Kamerawinkel: Seite, Dreiviertel, vorn
  const times = [1.0, 1.27, 1.55, 3.0, 5.5, 8.0, 11.0, 11.3, 15.0, 20.0, 23.5];
  const rows = []; for (const az of [Math.PI, 2.3, 1.5708 + 0.0]) { const r = []; for (const t of times) r.push(await p.evaluate(([t, a]) => window.__pup(t, a), [t, az])); rows.push(r); }
  const s = await b.newPage({ viewport: { width: 11 * 150, height: 3 * 185 } });
  await s.setContent(`<body style="margin:0;background:#f2e4c2">${rows.map((r) => `<div style="display:flex">${r.map((u) => `<img src="${u}" style="width:150px;height:183px">`).join('')}</div>`).join('')}</body>`);
  await s.waitForTimeout(300); await s.screenshot({ path: sp + 'blatt-puppe-23.png' });
  for (const [k, t, f] of [['gesamt', 7.5, 0], ['nah', 8.0, 5], ['nah2', 11.2, 5], ['nah3', 15.2, 5]]) { const q = await b.newPage({ viewport: { width: 900, height: 700 } }); q.on('pageerror', (e) => errs.push(e.message));
    await q.goto('file://' + out + 'varianten.html?still=1&v=23&sun=13#f=' + f); await q.evaluate((t) => window.__T23 = t, t); await q.waitForTimeout(2000); await q.screenshot({ path: out + 'v23-' + k + '.jpg', quality: 88 }); await q.close(); }
  console.log('errors', errs); await b.close(); })();

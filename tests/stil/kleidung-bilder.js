// Bilder für die Kleidung (zu Variante 24): Blatt (Posen × Ansichten, oben ohne, unten mit Kleidung) und Nahaufnahme.
// Aufruf aus tests/: node stil/kleidung-bilder.js   (Seite per file://, kein Server nötig)
const { chromium } = require('playwright'); const path = require('path');
const out = path.resolve(__dirname, '../../docs/stil/c1-varianten') + '/', url = 'file://' + out + 'varianten.html?still=1&v=24&sun=13';
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [];
  const open = async (opt, hash = '') => { const p = await b.newPage(opt); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); await p.goto(url + hash); await p.waitForTimeout(2000); return p; };
  const p = await open({ viewport: { width: 900, height: 700 } });
  // Zeitpunkte: gehen (zwei Schrittphasen), gießen, graben, Stirn wischen, fröhlich zurück
  const zeiten = [[1.1, 'gehen'], [1.35, 'gehen'], [8, 'gießen'], [12.2, 'graben'], [15.5, 'Stirn'], [20, 'fröhlich']], ans = ['s', 'q', 'f'], kw = 'latzhose';
  const reihen = []; for (const k of [null, kw]) for (const v of ans) { const r = []; for (const [t] of zeiten) r.push(await p.evaluate(([t, v, k]) => { window.__kleid(k); return window.__vpupBild(t, v, k); }, [t, v, k])); reihen.push(r); }
  const w = 210, h = 260, s = await b.newPage({ viewport: { width: zeiten.length * w + 10, height: 6 * h + 20 } });
  await s.setContent(`<body style="margin:0;background:#f2e4c2;font:600 13px sans-serif;color:#3a2f28">${reihen.map((r, i) => `<div style="display:flex;${i == 3 ? 'margin-top:20px;' : ''}">${r.map((u) => `<img src="${u}" style="width:${w}px;height:${h}px">`).join('')}</div>`).join('')}</body>`);
  await s.waitForTimeout(300); await s.screenshot({ path: out + 'blatt-kleidung-24.jpg', quality: 90, type: 'jpeg' }); await s.close(); await p.close();
  for (const [name, hash, t] of [['latzhose-nah', '#f=5&k=latzhose', 8.0], ['latzhose-nah2', '#f=5&k=latzhose', 15.2]]) { const q = await open({ viewport: { width: 900, height: 700 } }, hash); await q.evaluate((t) => window.__T23 = t, t); await q.waitForTimeout(800); await q.screenshot({ path: out + 'v24-' + name + '.jpg', quality: 88, type: 'jpeg' }); await q.close(); }
  console.log('errors', errs); await b.close(); })();

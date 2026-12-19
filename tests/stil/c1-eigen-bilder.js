// Bilder für docs/stil/c1-eigen (eigene Mockups mit neuen Formen). Aufruf aus tests/: node stil/c1-eigen-bilder.js
const { chromium, devices } = require('playwright');
const path = require('path'), os = require('os'); const out = path.join(__dirname, '../../docs/stil/c1-eigen/');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const res = {};
  for (const [fmt, ctxo] of [['desktop', { viewport: { width: 1280, height: 800 } }], ['handy', devices['Pixel 7']]]) {
    const ctx = await b.newContext(ctxo); const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CERR', m.text()));
    for (const s of ['M', 'D']) for (const t of ['mittag', 'abend']) {
      await p.goto('file://' + out + 'szene.html?still=1&stil=' + s + '&tz=' + t);
      await p.waitForTimeout(1500);
      await p.screenshot({ path: out + s + '-' + t + '-' + fmt + '.jpg', quality: 88 });
      res[s + '-' + t + '-' + fmt] = await p.evaluate(() => Object.assign(window.__render(40), { soil: window.__xy(-1.4, 0.3, 0.6), lawn: window.__xy(-0.9, 0, 1.8) }));
      await p.evaluate(() => window.__plants(false)); await p.waitForTimeout(200); await p.screenshot({ path: path.join(os.tmpdir(), 'mess-') + s + '-' + t + '-' + fmt + '.jpg', quality: 88 });
    }
    await ctx.close();
  }
  console.log(JSON.stringify(res));
  await b.close();
})();

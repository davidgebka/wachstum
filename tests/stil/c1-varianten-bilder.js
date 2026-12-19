// Bilder und Messung für docs/stil/c1-varianten (zehn Varianten). Aufruf aus tests/: node stil/c1-varianten-bilder.js [nur desktop: d]
const { chromium, devices } = require('playwright');
const path = require('path'), os = require('os'), fs = require('fs');
const out = path.join(__dirname, '../../docs/stil/c1-varianten/');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const res = {}, fmts = [['desktop', { viewport: { width: 1280, height: 800 } }], ['handy', devices['Pixel 7']]].filter((f) => process.argv[2] !== 'd' || f[0] === 'desktop');
  for (const [fmt, ctxo] of fmts) {
    const ctx = await b.newContext(ctxo), p = await ctx.newPage();
    p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CERR', m.text()));
    for (let v = 1; v <= 10; v++) {
      await p.goto('file://' + out + 'varianten.html?still=1&v=' + v); await p.waitForTimeout(1200);
      await p.screenshot({ path: out + 'v' + String(v).padStart(2, '0') + '-' + fmt + '.jpg', quality: 88 });
      const r = await p.evaluate(() => Object.assign(window.__render(30), { soil: window.__xy(-1.4, 0.3, 0.6), lawn: window.__xy(-0.9, 0, 1.8), names: window.__names }));
      await p.evaluate(() => window.__plants(false)); await p.waitForTimeout(150);
      const shot = path.join(os.tmpdir(), 'var-' + v + '-' + fmt + '.png'); await p.screenshot({ path: shot });
      res[v + '-' + fmt] = Object.assign(r, { shot });
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(os.tmpdir(), 'varianten.json'), JSON.stringify(res));
  await b.close(); console.log('fertig');
})();

// Bilder für die Papierschnitt-Varianten (Standard 11–13, Detailstufen: 14,15) bei drei Sonnenständen (docs/stil/c1-varianten). Aufruf aus tests/: node stil/c1-papier-bilder.js [14,15]
const { chromium, devices } = require('playwright');
const path = require('path'), os = require('os'), fs = require('fs');
const out = path.join(__dirname, '../../docs/stil/c1-varianten/');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const res = {};
  for (const [fmt, ctxo, suns] of [['desktop', { viewport: { width: 1280, height: 800 } }, [9, 13, 17]], ['handy', devices['Pixel 7'], [9, 17]]]) {
    const ctx = await b.newContext(ctxo), p = await ctx.newPage();
    p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CERR', m.text().slice(0, 400)));
    for (const v of (process.argv[2] || '11,12,13').split(',').map(Number)) for (const sh of suns) {
      await p.goto('file://' + out + 'varianten.html?still=1&v=' + v + '&sun=' + sh); await p.waitForTimeout(1200);
      const k = 'v' + v + '-' + sh + 'uhr-' + fmt; await p.screenshot({ path: out + k + '.jpg', quality: 88 });
      const r = await p.evaluate(() => Object.assign(window.__render(20), { soil: window.__xy(-1.4, 0.3, 0.6), lawn: window.__xy(-0.9, 0, 1.8) }));
      await p.evaluate(() => window.__plants(false)); await p.waitForTimeout(150);
      const shot = path.join(os.tmpdir(), 'pap-' + k + '.png'); await p.screenshot({ path: shot }); res[k] = Object.assign(r, { shot });
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(os.tmpdir(), 'papier.json'), JSON.stringify(res)); await b.close(); console.log('fertig');
})();

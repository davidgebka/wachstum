// Bilder für Variante 25 (Dackel als Daumenkino): Blatt mit allen Bildern (oben das Original, unten der Vektor), Szenenbilder, Handy.
// Aufruf aus tests/: node stil/dackel-bilder.js   (Seite per file://, kein Server nötig)
const { chromium } = require('playwright'); const path = require('path');
const out = path.resolve(__dirname, '../../docs/stil/c1-varianten') + '/', orig = path.resolve(__dirname, '../../docs/stil/entwuerfe/dackel-extern-posen.jpg');
const url = 'file://' + out + 'varianten.html?still=1&v=25&sun=13';
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [];
  const open = async (opt = {}, hash = '', t = 0) => { const p = await b.newPage(opt); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    await p.goto(url + hash); await p.evaluate((t) => window.__T25 = t, t); await p.waitForTimeout(2000); return p; };
  const p = await open({ viewport: { width: 900, height: 700 } }); const info = await p.evaluate(() => window.__dackelInfo()); const names = Object.keys(info.f);
  const imgs = []; for (const n of names) imgs.push(await p.evaluate((n) => window.__dackel(n), n));
  const k = 0.0021 * 400, cols = 5, cw = 400, ch = 300, lab = 22;
  const cell = (n, u) => { const f = info.f[n], x = 200 - f.ax / info.s * k, y = 276 - f.h / info.s * k;
    return `<div style="width:${cw}px;margin:0 2px 8px"><div style="font:600 14px sans-serif;height:${lab}px;color:#3a2f28">${n}</div>
      <div style="position:relative;width:${cw}px;height:${ch}px;background:#fff;overflow:hidden"><div style="position:absolute;left:${x}px;top:${y}px;width:${f.q[2] * k}px;height:${f.q[3] * k}px;background:url(file://${orig}) -${f.q[0] * k}px -${f.q[1] * k}px/${2576 * k}px auto"></div></div>
      <img src="${u}" style="display:block;margin-top:2px;width:${cw}px;height:${ch}px"></div>`; };
  const s = await b.newPage({ viewport: { width: cols * (cw + 4), height: 3 * (2 * ch + lab + 20) } });
  require('fs').writeFileSync(out + '_blatt.html', `<body style="margin:6px;background:#f2e4c2;display:flex;flex-wrap:wrap">${names.map((n, i) => cell(n, imgs[i])).join('')}</body>`); await s.goto('file://' + out + '_blatt.html'); await s.waitForTimeout(800);
  await s.screenshot({ path: out + 'blatt-dackel-25.jpg', quality: 90, fullPage: true, type: 'jpeg' }); await p.close(); require('fs').unlinkSync(out + '_blatt.html');
  for (const [name, hash, t, vp] of [['gesamt', '', 7.5, { width: 900, height: 700 }], ['nah', '#f=7', 7.5, { width: 900, height: 700 }], ['handy', '#f=7', 7.5, { width: 412, height: 915 }]]) {
    const q = await open({ viewport: vp, deviceScaleFactor: 1 }, hash, t); await q.screenshot({ path: out + 'v25-' + name + '.jpg', quality: 88, type: 'jpeg' }); await q.close(); }
  console.log('errors', errs); await b.close(); })();

// C3-5 Blatt der Pflanzen in papier, aus dem SPIEL gerendert (Maler und Tafel aus 54-pflanzen-papier.js).
// Aufruf (aus tests/):  BV_PORT=4174 node stil/c3-5-blatt.js [Ausgabe.png]
// Teil 1: alle Arten x Stadien (Blatt, Blüte, grüne Frucht, reife Frucht, krank, trocken, Mangel, Draufsicht), links auf Erde, rechts auf Rasen.
// Teil 2: Detailstufen (punkt, einfach, voll, nah) in echter Pixelgröße und dreifach vergrößert. Haken nur in __api.tx (pflBild).
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), http = require('http');
const OUT = process.argv[2] || '/tmp/c3-5-blatt.png', PORT = +process.env.BV_PORT || 4174, URL = `http://localhost:${PORT}/index.html?stil=papier`;
const ARGS = ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'];
const laeuft = (u) => new Promise((ok) => http.get(u, (r) => { r.resume(); ok(true); }).on('error', () => ok(false)));
const warte = (u) => new Promise((ok, err) => { let n = 0; const t = () => http.get(u, (r) => { r.resume(); ok(); }).on('error', () => (++n > 50 ? err(new Error('Server startet nicht')) : setTimeout(t, 200))); t(); });
const SEITE = () => (o) => {
  const ERDE = '#c8727f', RASEN = '#9db57a'; // Erde und Rasen der Palette papier
  const A = { fl: true, fr: 'r', fruit: 'red', pk: false, sd: true, pd: true, pods: true, dorm: false }, FL = { fl: true, fr: '', fruit: 'none', pd: false }, G = { fl: false, fr: 'g', fruit: 'green', pd: true, pods: true }, C = {};
  const V = [['Blatt', C, null], ['Blüte', FL, null], ['grüne Frucht', G, null], ['reif', A, null], ['Krautfäule', A, o.BLIGHT], ['trocken', A, o.DRYPAL], ['Mangel', A, o.NPALE]];
  const keys = Object.keys(o.SHAPES), names = {}; Object.entries(o.PLAN).forEach(([k, a]) => { if (a[0]) names[k] = a[0].n.replace(/ ‚.*/, ''); a.forEach((x) => { if (x.k) names[x.k] = x.n.replace(/ ‚.*/, ''); }); });
  const rows = keys.map((k) => { const cells = V.map(([n, oo, ov], vi) => o.pflBild({ key: 'blatt' + k + vi, k, o: oo, ov, p: { k } }, false, 2.6, 'voll'));
    if (o.TOPV[k]) cells.push(o.pflBild({ key: 'blatt' + k + 'T', k, o: A, p: { k } }, true, 2.6, 'voll')); return [k, cells]; });
  const cw = 150, W = 150 + (V.length + 1) * cw + 20, rh = rows.map(([, c]) => Math.max(...c.map((x) => x.height)) + 8);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = rh.reduce((a, b) => a + b, 0) + 40; cv.id = 'blatt'; cv.style.cssText = 'position:absolute;left:0;top:0;z-index:99999';
  const g = cv.getContext('2d'); g.fillStyle = '#fbf2da'; g.fillRect(0, 0, W, cv.height); g.font = '600 13px sans-serif'; g.textBaseline = 'middle';
  g.fillStyle = '#1c1716'; V.forEach(([n], i) => g.fillText(n, 150 + i * cw + 6, 14)); g.fillText('von oben', 150 + V.length * cw + 6, 14);
  let y = 28;
  rows.forEach(([k, cells], r) => {
    g.fillStyle = ERDE; g.fillRect(150, y, 4 * cw, rh[r]); g.fillStyle = RASEN; g.fillRect(150 + 4 * cw, y, (V.length + 1 - 4) * cw, rh[r]);
    g.fillStyle = '#1c1716'; g.fillText(k + ' ' + (names[k] || ''), 6, y + rh[r] / 2);
    cells.forEach((c, i) => { const s = Math.min(1, (cw - 6) / c.width); g.drawImage(c, 150 + i * cw + (cw - c.width * s) / 2, y + rh[r] - 4 - c.height * s, c.width * s, c.height * s); });
    y += rh[r];
  });
  document.body.appendChild(cv); return rows.length;
};
const STUFEN = () => (o) => {
  const A = { fl: true, fr: 'r', fruit: 'red', pk: false, sd: true, pd: true, pods: true }, arten = ['T', 'Q', 'M', 'R', 'I', 'P', 'H', 'c'];
  const T = [['punkt', 1.2], ['einfach', 2.4], ['voll', 3.6], ['voll', 5]], cw = 330, Z = 3;
  const cv = document.createElement('canvas'); cv.width = 70 + T.length * cw; cv.height = arten.length * 215 + 30; cv.id = 'stufen'; cv.style.cssText = 'position:absolute;left:0;top:0;z-index:99999';
  const g = cv.getContext('2d'); g.fillStyle = '#c8727f'; g.fillRect(0, 0, cv.width, cv.height); g.font = '600 13px sans-serif'; g.fillStyle = '#fff6e0'; g.imageSmoothingEnabled = false;
  T.forEach(([a, px], i) => g.fillText(a + ' (' + px + ' px je Einheit), Maßstab 1x, daneben ' + Z + 'x', 70 + i * cw, 16));
  arten.forEach((k, r) => { const y = 30 + r * 215; g.fillStyle = '#fff6e0'; g.fillText(k, 20, y + 100);
    T.forEach(([a, px], i) => { const c = o.pflBild({ key: 'stufe' + k + i, k, o: A, p: { k } }, false, px, a); g.drawImage(c, 70 + i * cw, y + 190 - c.height); const w = Math.min(c.width * Z, 210), s = w / c.width; g.drawImage(c, 70 + i * cw + 80, y + 205 - c.height * s, w, c.height * s); });
  });
  document.body.appendChild(cv); return arten.length;
};
(async () => {
  let srv = null; if (!(await laeuft(URL))) srv = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', process.env.BV_DIR || path.join(__dirname, '..', '..', 'prototype')], { stdio: 'ignore' });
  let rc = 0;
  try {
    await warte(URL);
    const browser = await chromium.launch({ args: ARGS }), ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, serviceWorkers: 'block', timezoneId: 'Europe/Berlin', locale: 'de-DE' });
    const page = await ctx.newPage(), fehler = []; page.on('pageerror', (e) => fehler.push(e.message));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    await page.goto(URL); await page.waitForFunction(() => window.__api && window.__st && window.__api.pflInfo && window.__api.pflInfo());
    await page.addStyleTag({ content: '#app > :not(#stage){display:none!important}' });
    const e1 = await page.evaluate(`window.__api.tx(${SEITE().toString()})`);
    await page.locator('#blatt').screenshot({ path: OUT.replace(/\.png$/, '-arten.png') });
    await page.evaluate(() => document.querySelector('#blatt').remove());
    await page.evaluate(`window.__api.tx(${STUFEN().toString()})`);
    await page.locator('#stufen').screenshot({ path: OUT.replace(/\.png$/, '-stufen.png') });
    if (fehler.length) { console.error(fehler.join('\n')); rc = 1; }
    await browser.close();
  } catch (e) { console.error(e); rc = 1; } finally { if (srv) srv.kill(); }
  process.exit(rc);
})();

// C3-4 Bildkosten im Stil papier auf dem Pixel-7-Fenster: mittlere ms je Bild (__api.messe) im Cozy-Modus an Tag 140 mit vielen Tieren. Echte Uhr, Software-GL, nur Vergleichswert.
// Aufruf (aus tests/):  BV_DIR=<Ordner mit index.html> node stil/c3-4-messen.js     (ohne BV_DIR: prototype/)
const { chromium, devices } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), http = require('http');
const PORT = +process.env.BV_PORT || 4173, URL = `http://localhost:${PORT}/index.html?stil=papier`;
const laeuft = (u) => new Promise((ok) => http.get(u, (r) => { r.resume(); ok(true); }).on('error', () => ok(false)));
const warte = (u) => new Promise((ok, err) => { let n = 0; const t = () => http.get(u, (r) => { r.resume(); ok(); }).on('error', () => (++n > 50 ? err(new Error('Server')) : setTimeout(t, 200))); t(); });
(async () => {
  let srv = null; if (!(await laeuft(URL))) srv = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', process.env.BV_DIR || path.join(__dirname, '..', '..', 'prototype')], { stdio: 'ignore' });
  try {
    await warte(URL);
    const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
    const ctx = await b.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' }), p = await ctx.newPage();
    await p.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    await p.goto(URL); await p.waitForFunction(() => window.__api && window.__st); await p.waitForTimeout(1500);
    await p.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) s.click(); window.__st.speed = 0; window.__api.uiMode('cozy'); });
    await p.waitForTimeout(1500);
    await p.evaluate(() => { window.__st.day = 140.5; });
    await p.waitForTimeout(1500);
    const info = await p.evaluate(() => window.__api.tierInfo && window.__api.tierInfo());
    const R = [];
    for (let i = 0; i < 3; i++) R.push((await p.evaluate(() => window.__api.messe(120))).ms.toFixed(1));
    console.log('Tag 140 (Hund, Falter, Hummeln, Schnecken, Würmer), Pixel 7, ms/Bild (Aufruf 1-3):', R.join(' '), info ? JSON.stringify(info) : '(alter Stand)');
    console.log(JSON.stringify(await p.evaluate(() => window.__api.renderInfo())));
    await b.close();
  } finally { if (srv) srv.kill(); }
})();

// C3-3 Bildkosten im Stil papier auf dem Pixel-7-Fenster: mittlere ms je Bild (__api.messe) im Cozy-Modus, Gärtnerin steht / geht. Echte Uhr, Software-GL, nur Vergleichswert.
// Aufruf (aus tests/):  BV_DIR=<Ordner mit index.html> node stil/c3-3-messen.js     (ohne BV_DIR: prototype/)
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
    const R = [];
    for (let i = 0; i < 3; i++) R.push((await p.evaluate(() => window.__api.messe(120))).ms.toFixed(1));
    console.log('steht (Aufruf 1-3, ms/Bild):', R.join(' '));
    const hat = await p.evaluate(() => !!(window.__api.puppeInfo && window.__api.puppeInfo()));
    if (hat) { await p.evaluate(() => window.__api.puppe({ pose: 'gehen', speed: 1, x: 0.4, z: 1.7 })); await p.waitForTimeout(500); const W = []; for (let i = 0; i < 3; i++) W.push((await p.evaluate(() => window.__api.messe(120))).ms.toFixed(1)); console.log('Pose gehen animiert:', W.join(' ')); console.log(JSON.stringify(await p.evaluate(() => window.__api.renderInfo()))); }
    else console.log(JSON.stringify(await p.evaluate(() => window.__api.renderInfo())));
    await b.close();
  } finally { if (srv) srv.kill(); }
})();

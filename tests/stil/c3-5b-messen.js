// C3-5b Bildkosten (Kopie von c3-5-messen.js, zusätzlich kartenInfo): Zeit je Bild und Zeichenaufrufe im Cozy-Modus mit vollem Garten (Pixel 7, Software-Renderer), 120 Bilder im Ruhezustand.
// Aufruf (aus tests/):  BV_PORT=4174 [BV_DIR=<anderer Stand>/prototype] node stil/c3-5-messen.js [stil]   (Standard: papier)
const { chromium, devices } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), http = require('http');
const PORT = +process.env.BV_PORT || 4174, STIL = process.argv[2] || 'papier', URL = `http://localhost:${PORT}/index.html?stil=${STIL}`;
const laeuft = (u) => new Promise((ok) => http.get(u, (r) => { r.resume(); ok(true); }).on('error', () => ok(false)));
const warte = (u) => new Promise((ok, err) => { let n = 0; const t = () => http.get(u, (r) => { r.resume(); ok(); }).on('error', () => (++n > 50 ? err(new Error('Server startet nicht')) : setTimeout(t, 200))); t(); });
(async () => {
  let srv = null; if (!(await laeuft(URL))) srv = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', process.env.BV_DIR || path.join(__dirname, '..', '..', 'prototype')], { stdio: 'ignore' });
  try {
    await warte(URL);
    const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
    const ctx = await b.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block', timezoneId: 'Europe/Berlin', locale: 'de-DE' }), page = await ctx.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    await page.goto(URL); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(1500);
    await page.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s) s.click(); window.__st.speed = 0; window.__api.uiMode('cozy'); });
    await page.waitForTimeout(1500);
    const r = [];
    for (let i = 0; i < 3; i++) { const m = await page.evaluate(() => window.__api.messe(120)); r.push(m.ms.toFixed(1)); if (i === 2) console.log(JSON.stringify({ stil: STIL, msJeBild: r, calls: m.info.calls, dreiecke: m.info.triangles, kar: await page.evaluate(() => window.__api.kartenInfo && window.__api.kartenInfo()), pfl: await page.evaluate(() => window.__api.pflInfo && window.__api.pflInfo()) })); }
    await b.close();
  } finally { if (srv) srv.kill(); }
})();

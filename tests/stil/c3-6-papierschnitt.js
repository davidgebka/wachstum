// C3-6 Papierschnitt-Regler: dieselbe Nahszene (Gärtnerin, Hund, Katze, Beet, Baum) bei staerke 0, 1 und 2 (Ladeparameter ?schnitt=).
// Aufruf (aus tests/):  BV_PORT=4174 node stil/c3-6-papierschnitt.js <Ausgabeordner>   danach  python3 stil/c3-6-papierschnitt.py <Ausgabeordner> <Ausgabe.jpg>
// Haken nur in window.__api (tx, puppe, hund): Nicht Teil der Testreihe.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), http = require('http');
const OUT = process.argv[2] || '/tmp/c3-6', PORT = +process.env.BV_PORT || 4174, BASE = `http://localhost:${PORT}/index.html?stil=papier`;
const ARGS = ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'];
const INIT = () => {
  let s = 123456789; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const FIX = new Date(2026, 5, 15, 12, 0, 0).getTime(), D0 = Date, FD = function (...a) { return a.length ? new D0(...a) : new D0(FIX); }; FD.prototype = D0.prototype; FD.now = () => FIX; FD.UTC = D0.UTC; FD.parse = D0.parse; window.Date = FD;
  let T = 1000; const q = []; performance.now = () => T; window.requestAnimationFrame = (f) => { q.push(f); return q.length; }; window.cancelAnimationFrame = () => {};
  window.__schritt = (n) => { for (let i = 0; i < n; i++) { T += 1000 / 60; q.splice(0).forEach((f) => { try { f(T); } catch (e) { console.error(e); } }); } };
};
const laeuft = (u) => new Promise((ok) => http.get(u, (r) => { r.resume(); ok(true); }).on('error', () => ok(false)));
const warte = (u) => new Promise((ok, err) => { let n = 0; const t = () => http.get(u, (r) => { r.resume(); ok(); }).on('error', () => (++n > 50 ? err(new Error('Server startet nicht')) : setTimeout(t, 200))); t(); });
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  let srv = null; if (!(await laeuft(BASE))) srv = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', process.env.BV_DIR || path.join(__dirname, '..', '..', 'prototype')], { stdio: 'ignore' });
  let rc = 0;
  try {
    await warte(BASE);
    const browser = await chromium.launch({ args: ARGS });
    for (const q of (process.env.BV_STAERKE || '0,1,2').split(',')) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, serviceWorkers: 'block', timezoneId: 'Europe/Berlin', locale: 'de-DE' });
      const page = await ctx.newPage(), fehler = []; page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.|ERR_FAILED/.test(m.text())) fehler.push(m.text()); });
      await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
      await page.addInitScript(INIT); await page.goto(BASE + '&schnitt=' + q); await page.waitForFunction(() => window.__api && window.__st);
      await page.evaluate(() => window.__schritt(5)); await page.waitForTimeout(1100);
      await page.waitForFunction(() => !document.querySelector('#tour').hidden || window.__st.tour, null, { timeout: 8000 }).catch(() => {});
      await page.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) s.click(); window.__st.speed = 0; window.__st.wAsk = 1; });
      await page.evaluate(() => { window.__api.uiMode('cozy'); window.__st.az = 215; window.__st.el = 38; window.__st.day = 175.5; window.__schritt(40); });
      await page.addStyleTag({ content: '#app > :not(#stage){display:none!important} #stage > :not(#gl):not(#eveSky){display:none!important}' });
      const p = await page.evaluate(() => window.__api.tx((o) => { const t1 = o.GARD.trees[1]; return { x: t1.x, z: t1.z }; }));
      const P = { x: p.x - 0.4, z: p.z + 1.1 };
      await page.evaluate(([P]) => { window.__api.puppe({ pose: 'idle', te: 0, a: 20, x: P.x, z: P.z }); window.__api.hund({ pose: 'sit0', fur: 'braun', x: P.x + 0.9, z: P.z + 0.1 });
        window.__api.tx((o) => { const m = o.mkFlat(0.38, 0.285); window.__katze = () => o.showFlat(m, P.x - 0.85, 0.004, P.z - 0.35, o.catTex('willy', 'sit0')); window.__kmesh = m; });
        window.__anim({ tx: P.x - 0.2, ty: 0.3, tz: P.z - 1.0, ppm: 190, az: 215, el: 38 }); window.__schritt(60); window.__katze(); window.__schritt(30); window.__katze(); window.__schritt(3); }, [P]);
      const sz = await page.evaluate(() => ({ w: window.innerWidth, h: window.innerHeight }));
      await page.screenshot({ path: path.join(OUT, 'staerke-' + q + '.png'), clip: { x: sz.w / 2 - 330, y: sz.h / 2 - 250, width: 660, height: 440 } });
      console.log('katze', JSON.stringify(await page.evaluate(() => [window.__kmesh.visible, window.__kmesh.position.toArray(), window.__kmesh.scale.toArray(), !!window.__kmesh.material.map])));
      console.log('staerke', q, 'ok', JSON.stringify(await page.evaluate(() => window.__api.papierschnitt())));
      if (fehler.length) { console.error(fehler.join('\n')); rc = 1; }
      await ctx.close();
    }
    await browser.close();
  } catch (e) { console.error(e); rc = 1; } finally { if (srv) srv.kill(); }
  process.exit(rc);
})();

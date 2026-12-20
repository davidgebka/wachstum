// C3-4 Vorher-Nachher der Tiere: Ausschnitte mit Hund, Katze, Vogel, Schwalbe, Falter, Hummel, Schnecke, Wurm in Spielszenen (papier).
// Aufruf (aus tests/):  node stil/c3-4-vorher-nachher.js [Ausgabeordner]     schreibt Ausschnitte nach <Ordner>/ (Standard: /tmp/tiere-vn); mit BV_DIR=<alter prototype-Ordner> den alten Stand aufnehmen, danach
//                       python3 stil/c3-3-puppe-bilder.py <Ordner> ../docs/stil/c3-3-posen.jpg   setzt das Blatt zusammen.
// Haken nur in window.__api (puppe, puppeScreen): ohne Aufruf keine Wirkung. Läuft im Stil papier mit der festen Uhr wie der Bildvergleich. Nicht Teil der Testreihe.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), http = require('http');
const OUT = process.argv[2] || '/tmp/tiere-vn', PORT = 4173, URL = `http://localhost:${PORT}/index.html?stil=papier`;
const ARGS = ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'];
const INIT = () => {
  let s = 123456789; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const FIX = new Date(2026, 5, 15, 12, 0, 0).getTime(), D0 = Date, FD = function (...a) { return a.length ? new D0(...a) : new D0(FIX); }; FD.prototype = D0.prototype; FD.now = () => FIX; FD.UTC = D0.UTC; FD.parse = D0.parse; window.Date = FD;
  let T = 1000; const q = []; performance.now = () => T; window.requestAnimationFrame = (f) => { q.push(f); return q.length; }; window.cancelAnimationFrame = () => {};
  window.__schritt = (n) => { for (let i = 0; i < n; i++) { T += 1000 / 60; q.splice(0).forEach((f) => { try { f(T); } catch (e) { console.error(e); } }); } };
};
const laeuft = (url) => new Promise((ok) => http.get(url, (r) => { r.resume(); ok(true); }).on('error', () => ok(false)));
const warte = (url) => new Promise((ok, err) => { let n = 0; const t = () => http.get(url, (r) => { r.resume(); ok(); }).on('error', () => (++n > 50 ? err(new Error('Server startet nicht')) : setTimeout(t, 200))); t(); });
// Gleiche Zeit, gleicher Zufall in beiden Ständen: die Tiere stehen dann an denselben Orten. Funktioniert mit dem alten Stand (nur tx-Zugriffe, keine neuen Haken).
const SZ = [ // [Name, Tag, Ziel]
  ['uebersicht', 140, { z: 'mitte' }], ['hund', 140, { z: 'dog' }], ['schnecke', 140, { z: 'sig', w: 0.12 }], ['wurm', 140, { z: 'sig', w: 0.1, h: 0.036, nr: 3 }],
  ['falter', 140, { z: 'sig', w: 0.1, h: 0.082 }], ['hummel', 140, { z: 'sig', w: 0.075 }], ['vogel', 140, { z: 'vogel' }], ['schwalbe', 140, { z: 'sig', w: 0.22 }], ['katze', 110, { z: 'cat' }] ];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', process.env.BV_DIR || path.join(__dirname, '..', '..', 'prototype')], { stdio: 'ignore' });
  let rc = 0;
  try {
    await warte(URL);
    const browser = await chromium.launch({ args: ARGS }), ctx = await browser.newContext({ viewport: { width: 640, height: 480 }, deviceScaleFactor: 1, serviceWorkers: 'block', timezoneId: 'Europe/Berlin', locale: 'de-DE' });
    const page = await ctx.newPage(), fehler = []; page.on('pageerror', (e) => fehler.push(e.message));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    await page.addInitScript(INIT); await page.goto(URL); await page.waitForFunction(() => window.__api && window.__st);
    await page.evaluate(() => window.__schritt(5)); await page.waitForTimeout(1100);
    await page.waitForFunction(() => !document.querySelector('#tour').hidden || window.__st.tour, null, { timeout: 8000 }).catch(() => {});
    await page.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) s.click(); window.__st.speed = 0; window.__st.wAsk = 1; window.__st.az = 200; window.__st.el = 40; window.__api.uiMode('cozy'); });
    await page.addStyleTag({ content: '#app > :not(#stage){display:none!important} #stage > :not(#gl):not(#eveSky){display:none!important}' });
    for (const [name, tag, z] of SZ) {
      let p = null; for (const tg of (z.z === 'vogel' ? [tag, 110, 125, 160, 175, 196] : [tag])) { p = await page.evaluate(([tag, z]) => { window.__st.day = tag + 0.5; window.__schritt(90); if (z.z === 'dog') window.__api.tx((o) => { o.DOG.x = 0.7; o.DOG.z = 1.7; o.DOG.path = []; o.DOG.st = 'sit'; o.DOG.next = 1e12; o.DOG.todo = []; o.DOG.chaseT = 1e12; }); window.__schritt(30);
        return window.__api.tx((o) => { let m = null;
          if (z.z === 'dog') m = o.DOG.m; else if (z.z === 'cat') m = o.CAT.m; else if (z.z === 'vogel') { const B = o.BIRDS.find((q) => q.m.visible); m = B && B.m; }
          else if (z.z === 'sig') m = o.faunaG.children.filter((c) => c.visible && c.userData.w === z.w && (z.h == null || Math.abs(c.userData.h - z.h) < 0.002)).slice(z.nr || 0)[0];
          if (z.z === 'mitte') return { x: 0.4, y: 0.2, z: 1.4, ppm: 130 };
          return m ? { x: m.position.x, y: m.position.y + 0.06, z: m.position.z, ppm: z.z === 'dog' || z.z === 'cat' ? 420 : 520 } : null; }); }, [tg, z]); if (p) break; }
      if (!p) { console.log(name, 'nicht gefunden'); continue; }
      await page.evaluate((p) => { window.__anim({ tx: p.x, ty: p.y, tz: p.z, ppm: p.ppm, az: window.__st.az, el: window.__st.el }); window.__schritt(2); }, p);
      const W = name === 'uebersicht' ? 520 : 260, H = name === 'uebersicht' ? 380 : 190;
      await page.screenshot({ path: path.join(OUT, name + '.png'), clip: { x: 320 - W / 2, y: 240 - H / 2, width: W, height: H } });
    }
    if (fehler.length) { console.error(fehler.join('\n')); rc = 1; }
    await browser.close();
  } catch (e) { console.error(e); rc = 1; } finally { srv.kill(); }
  process.exit(rc);
})();

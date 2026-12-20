// C3-4 Tierblatt (Kleintiere in drei Stufen, Hund in allen Bildern und Fellen), aus dem SPIEL gerendert (nicht aus dem Mockup): jede Pose in fünf Ansichten (f, q, s, qb, b), dazu Kleidung.
// Aufruf (aus tests/):  node stil/c3-4-tiere-bilder.js [Ausgabeordner]     schreibt Ausschnitte nach <Ordner>/ (Standard: /tmp/tiere-blatt), danach
//                       python3 stil/c3-4-tiere-bilder.py <Ordner> ../docs/stil/c3-4-tiere.jpg   setzt das Blatt zusammen.
// Haken nur in window.__api (puppe, puppeScreen): ohne Aufruf keine Wirkung. Läuft im Stil papier mit der festen Uhr wie der Bildvergleich. Nicht Teil der Testreihe.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), http = require('http');
const OUT = process.argv[2] || '/tmp/tiere-blatt', PORT = 4173, URL = `http://localhost:${PORT}/index.html?stil=papier`;
const ARGS = ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'];
const INIT = () => {
  let s = 123456789; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const FIX = new Date(2026, 5, 15, 12, 0, 0).getTime(), D0 = Date, FD = function (...a) { return a.length ? new D0(...a) : new D0(FIX); }; FD.prototype = D0.prototype; FD.now = () => FIX; FD.UTC = D0.UTC; FD.parse = D0.parse; window.Date = FD;
  let T = 1000; const q = []; performance.now = () => T; window.requestAnimationFrame = (f) => { q.push(f); return q.length; }; window.cancelAnimationFrame = () => {};
  window.__schritt = (n) => { for (let i = 0; i < n; i++) { T += 1000 / 60; q.splice(0).forEach((f) => { try { f(T); } catch (e) { console.error(e); } }); } };
};
const laeuft = (url) => new Promise((ok) => http.get(url, (r) => { r.resume(); ok(true); }).on('error', () => ok(false)));
const warte = (url) => new Promise((ok, err) => { let n = 0; const t = () => http.get(url, (r) => { r.resume(); ok(); }).on('error', () => (++n > 50 ? err(new Error('Server startet nicht')) : setTimeout(t, 200))); t(); });
const PX = +(process.env.PX || 0.5), PZ = +(process.env.PZ || 1.3);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  let srv = null; if (!(await laeuft(URL))) srv = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', process.env.BV_DIR || path.join(__dirname, '..', '..', 'prototype')], { stdio: 'ignore' });
  let rc = 0;
  try {
    await warte(URL);
    const browser = await chromium.launch({ args: ARGS }), ctx = await browser.newContext({ viewport: { width: 640, height: 480 }, deviceScaleFactor: 1, serviceWorkers: 'block', timezoneId: 'Europe/Berlin', locale: 'de-DE' });
    const page = await ctx.newPage(), fehler = []; page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.|ERR_FAILED|ERR_INTERNET/.test(m.text())) fehler.push(m.text()); });
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    await page.addInitScript(INIT); await page.goto(URL); await page.waitForFunction(() => window.__api && window.__st);
    await page.evaluate(() => window.__schritt(5)); await page.waitForTimeout(1100);
    await page.waitForFunction(() => !document.querySelector('#tour').hidden || window.__st.tour, null, { timeout: 8000 }).catch(() => {});
    await page.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) s.click(); window.__st.speed = 0; window.__st.wAsk = 1; window.__st.day = 196.5; window.__st.az = 200; window.__st.el = 24; window.__api.uiMode('cozy'); });
    await page.addStyleTag({ content: '#app > :not(#stage){display:none!important} #stage > :not(#gl):not(#eveSky){display:none!important}' });
    await page.evaluate(() => { window.__schritt(30); window.__st.speed = 0; });
    await page.evaluate(([a, b]) => { window.__PX = a; window.__PZ = b; }, [PX, PZ]);
    const info = await page.evaluate(() => window.__api.tier({})); if (!info) throw new Error('Keine Papier-Tiere: ?stil=papier lädt sie nicht');
    console.log(JSON.stringify(info));
    const aufn = async (name, ty, ppm, W, H, vor) => {
      await page.evaluate(([ty, ppm]) => { window.__anim({ tx: window.__PX, ty, tz: window.__PZ, ppm, az: window.__st.az, el: window.__st.el }); window.__schritt(8); }, [ty, ppm]);
      await page.screenshot({ path: path.join(OUT, name + '.png'), clip: { x: 320 - W / 2, y: 240 - H / 2, width: W, height: H } });
    };
    // Kleintiere: groß (ruhig, Aktion) und in echter Größe (Körper 3, 10, 24 Pixel, 4-fach vergrößert im Blatt)
    const AKT = { marienkaefer: [{ wiggle: 1 }, { wiggle: 1 }], biene: [{ ofen: 0.3, hang: 1 }, { ofen: 1, s: 1, hang: 1 }], hummel: [{ ofen: 0.3, hang: 1 }, { ofen: 1, s: 1, hang: 1 }],
      schnecke: [{ st: 1 }, { ein: 0.15, st: 1.08 }], wurm: [{ st: 1 }, { st: 1.3 }], zitronenfalter: [{ ofen: 0 }, { ofen: 1, s: 0.9 }], pfau: [{ ofen: 0 }, { ofen: 1, s: 0.9 }], kohl: [{ ofen: 0 }, { ofen: 1, s: 0.9 }] };
    for (const [k, Wk] of Object.entries(info.arten)) {
      for (let z = 0; z < 2; z++) {
        await page.evaluate(([k, zu]) => window.__api.tier({ liste: [{ kind: k, x: window.__PX, z: window.__PZ, lv: 2, zust: zu, sg: 1 }] }), [k, AKT[k][z]]);
        await aufn(`${k}-gross${z}`, 0.5 * Wk, 170 / Wk, 300, 240);
      }
      for (const [lv, px] of [[0, 3], [1, 10], [2, 24]]) {
        await page.evaluate(([k, lv]) => window.__api.tier({ liste: [{ kind: k, x: window.__PX, z: window.__PZ, lv, zust: {}, sg: 1 }] }), [k, lv]);
        await aufn(`${k}-px${lv}`, 0.35 * Wk, px / Wk, 64, 48);
      }
    }
    await page.evaluate(() => window.__api.tier(null));
    // Hund: alle Bilder (Posen des Spiels) und die Felle
    const ho = await page.evaluate(() => window.__api.tier({}).hund), felle = info.felle;
    for (const [p, n] of [['walk', 4], ['run', 4], ['pee', 1], ['sit', 2], ['bark', 1], ['lie', 2], ['belly', 1], ['dig', 2], ['beg', 1], ['sleep', 1]]) for (let f = 0; f < n; f++) {
      await page.evaluate(([p]) => window.__api.hund({ pose: p, fur: 'braun', x: window.__PX, z: window.__PZ }), [p + f]);
      await aufn(`hund-${p}${f}`, 0.2, 330, 300, 230);
    }
    for (const fell of felle) { await page.evaluate(([fell]) => window.__api.hund({ pose: 'sit0', fur: fell, x: window.__PX, z: window.__PZ }), [fell]); await aufn(`fell-${fell}`, 0.2, 330, 300, 230); }
    await page.evaluate(() => window.__api.hund(null));
    if (fehler.length) { console.error('Fehler im Spiel:\n' + fehler.join('\n')); rc = 1; }
    await browser.close();
  } catch (e) { console.error(e); rc = 1; } finally { if (srv) srv.kill(); }
  process.exit(rc);
})();

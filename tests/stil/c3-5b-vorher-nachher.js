// C3-5b Spielszenen in papier: Obstgarten, Hecke, Wiese, Herbst, Winter, Igel/Kot/Laub/Nistkasten/Futterhaus (Ausschnitte, Cozy-Modus, feste Uhr).
// Aufruf (aus tests/):  BV_PORT=4174 node stil/c3-5b-vorher-nachher.js <Ausgabeordner> [Szene ...]
//   Alter Stand: BV_DIR=<Ordner prototype des alten Stands>. Danach  python3 stil/c3-5b-vorher-nachher.py <vorher> <nachher> <Ausgabe.jpg>  setzt den Bogen zusammen.
// Haken nur in window.__api (tx, cmd, uiMode, ...): läuft auch gegen den alten Stand. Nicht Teil der Testreihe.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), http = require('http');
const OUT = process.argv[2] || '/tmp/c3-5b-vn', PORT = +process.env.BV_PORT || 4174, URL = `http://localhost:${PORT}/index.html?stil=${process.env.BV_STIL || 'papier'}`;
const ARGS = ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'];
const INIT = () => {
  let s = 123456789; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const FIX = new Date(2026, 5, 15, 12, 0, 0).getTime(), D0 = Date, FD = function (...a) { return a.length ? new D0(...a) : new D0(FIX); }; FD.prototype = D0.prototype; FD.now = () => FIX; FD.UTC = D0.UTC; FD.parse = D0.parse; window.Date = FD;
  let T = 1000; const q = []; performance.now = () => T; window.requestAnimationFrame = (f) => { q.push(f); return q.length; }; window.cancelAnimationFrame = () => {};
  window.__schritt = (n) => { for (let i = 0; i < n; i++) { T += 1000 / 60; q.splice(0).forEach((f) => { try { f(T); } catch (e) { console.error(e); } }); } };
};
const laeuft = (u) => new Promise((ok) => http.get(u, (r) => { r.resume(); ok(true); }).on('error', () => ok(false)));
const warte = (u) => new Promise((ok, err) => { let n = 0; const t = () => http.get(u, (r) => { r.resume(); ok(); }).on('error', () => (++n > 50 ? err(new Error('Server startet nicht')) : setTimeout(t, 200))); t(); });
// Garten wie in den Bildvergleichs-Szenen (Hecken in drei Arten, Teich, Vogelbad, Schuppen mit Ausbauten), dazu Igel-Laubhaufen, Nistkasten, Futterhaus, Hecke Süd
const GARTEN = () => window.__api.tx((o) => {
  const A = window.__api;
  A.cmd('hedge', 'N', 'liguster'); A.cmd('hedge', 'W', 'wild'); A.cmd('hedge', 'O', 'hainbuche'); o.GARD.hedges.forEach((H) => { H.y = o.st.year - 3; });
  A.cmd('pond', { x: 4.5, z: 3.5, size: 'mittel', kind: 'natur' }); A.cmd('bath', { x: -4, z: 4 }); A.cmd('scare', 4.5, -3.5); A.cmd('scareDress', 0, 0);
  A.cmd('ups', { bench: true, tools: true, pump: true, hahn: true, sprinkler: true, tank500: true });
  o.GARD.pile = true; o.GARD.nest = o.st.year - 1; o.GARD.feeder = true; o.st.feed = o.st.year * 366 + 3; o.st.hedgehog = true;
  o.resim();
});
// Szenen: [Name, Tag, Ansicht, Größe]; Ansicht: 'baum' (Obstbaum 0), 'baum2', 'hecke' (Hecke Nord), 'wiese', 'garten' (Übersicht), 'igel', 'laub', 'nest', 'futter'
const SZ = [
  ['obst-sommer', 175, 'baum', 520, 380], ['obst-fruehling', 117, 'baum', 520, 380], ['obst-herbst', 288, 'baum', 520, 380], ['obst-winter', 15, 'baum', 520, 380],
  ['obstgarten', 245, 'garten', 700, 440], ['hecke-sommer', 175, 'hecke', 520, 380], ['hecke-winter', 15, 'hecke', 520, 380], ['wiese', 150, 'wiese', 520, 380],
  ['herbst', 288, 'garten', 700, 440], ['winter', 15, 'garten', 700, 440], ['igel', 140, 'igel', 360, 260], ['laub', 140, 'laub', 360, 260], ['nistkasten', 140, 'nest', 300, 240], ['futterhaus', 330, 'futter', 300, 240],
  // zuletzt: pflanzt fünf Bäume um und ändert den Garten für alle folgenden Szenen
  ['stufen-fruehling', 117, 'stufen', 760, 300], ['stufen-sommer', 245, 'stufen', 760, 300], ['stufen-herbst', 288, 'stufen', 760, 300], ['stufen-winter', 15, 'stufen', 760, 300]
];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  let srv = null; if (!(await laeuft(URL))) srv = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', process.env.BV_DIR || path.join(__dirname, '..', '..', 'prototype')], { stdio: 'ignore' });
  let rc = 0; const want = process.argv.slice(3);
  try {
    await warte(URL);
    const browser = await chromium.launch({ args: ARGS }), ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, serviceWorkers: 'block', timezoneId: 'Europe/Berlin', locale: 'de-DE' });
    const page = await ctx.newPage(), fehler = []; page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.|ERR_FAILED/.test(m.text())) fehler.push(m.text()); });
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    await page.addInitScript(INIT); await page.goto(URL); await page.waitForFunction(() => window.__api && window.__st);
    await page.evaluate(() => window.__schritt(5)); await page.waitForTimeout(1100);
    await page.waitForFunction(() => !document.querySelector('#tour').hidden || window.__st.tour, null, { timeout: 8000 }).catch(() => {});
    await page.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) s.click(); window.__st.speed = 0; window.__st.wAsk = 1; });
    await page.evaluate(GARTEN); await page.evaluate(() => { window.__api.uiMode('cozy'); window.__st.az = 215; window.__st.el = 38; window.__schritt(30); });
    await page.addStyleTag({ content: '#app > :not(#stage){display:none!important} #stage > :not(#gl):not(#eveSky){display:none!important}' });
    for (const [name, tag, ans, W, H] of SZ) {
      if (want.length && !want.includes(name)) continue;
      const v = await page.evaluate(([tag, ans]) => { window.__st.day = tag + 0.5; window.__schritt(40); return window.__api.tx((o) => {
        const t0 = o.GARD.trees[0], hedge = o.GARD.hedges.find((h) => h.s === 'N'), L = o.GARD.lawn;
        if (ans === 'stufen') { // fünf Apfelbäume im Alter 0, 2, 5, 9, 14 in einer Reihe (nur nachher-Bogen: plantTree, treesRun)
          if (!window.__stufen) { window.__stufen = 1; o.GARD.trees.slice().forEach((t) => window.__api.cmd('removeTree', t.id));
            [0, 2, 5, 9, 14].forEach((age, i) => { const id = window.__api.cmd('plantTree', 'apfel', undefined, undefined, -3.2 + i * 1.6, 2.6), t = o.GARD.trees.find((q) => q.id === id); for (let k = 0; k < age; k++) { o.treesRun(true); t.s = JSON.parse(JSON.stringify(o.TSIM[t.id].end)); } }); o.treesRun(true); }
          return { x: 0, y: 1.2, z: 2.6, ppm: 80 }; }
        if (ans === 'baum') return t0 ? { x: t0.x, y: 1.5, z: t0.z, ppm: 150 } : null;
        if (ans === 'hecke') return { x: 0, y: 0.7, z: -0.2 - L.d / 2 - 0.3, ppm: 130 };
        if (ans === 'wiese') return { x: -1.5, y: 0, z: 1.0, ppm: 230 };
        if (ans === 'garten') return { x: 0, y: 0.5, z: 0.5, ppm: 62 };
        if (ans === 'igel') return o.hog.visible ? { x: o.hog.position.x, y: 0.1, z: o.hog.position.z, ppm: 380 } : { x: o.pile.position.x, y: 0.1, z: o.pile.position.z, ppm: 380 };
        if (ans === 'laub') return { x: o.pile.position.x, y: 0.22, z: o.pile.position.z, ppm: 280 };
        if (ans === 'nest') { const n = o.scene.getObjectByProperty('isNest', true); return null; }
        return null; }); }, [tag, ans]);
      let p = v;
      if (ans === 'nest' || ans === 'futter') p = await page.evaluate((ans) => window.__api.tx((o) => { const m = ans === 'nest' ? o.nestBox : o.feeder; return { x: m.position.x, y: m.position.y + 0.1, z: m.position.z, ppm: 420 }; }), ans);
      if (!p) { console.log(name, 'nicht gefunden'); continue; }
      const AV = { igel: [215, 70], laub: [215, 70], nest: [Number(process.env.BV_NAZ || 35), 22], futter: [35, 22] }[ans] || [null, null];
      await page.evaluate(([p, av]) => { window.__anim({ tx: p.x, ty: p.y, tz: p.z, ppm: p.ppm, az: av[0] == null ? window.__st.az : av[0], el: av[1] == null ? window.__st.el : av[1] }); window.__schritt(60); }, [p, AV]);
      if (ans === 'igel') for (let k = 0; k < 3; k++) { // der Igel läuft: Kamera ihm nachführen, bis er im Bild steht
        const q = await page.evaluate(() => window.__api.tx((o) => (o.hog.visible ? { x: o.hog.position.x, y: 0.1, z: o.hog.position.z } : null))); if (!q) break;
        await page.evaluate(([q, av]) => { window.__anim({ tx: q.x, ty: q.y, tz: q.z, ppm: 380, az: av[0], el: av[1] }); window.__schritt(40); }, [q, AV]); }
      const sz = await page.evaluate(() => ({ w: window.innerWidth, h: window.innerHeight }));
      await page.screenshot({ path: path.join(OUT, name + '.png'), clip: { x: sz.w / 2 - W / 2 - 100, y: sz.h / 2 - H / 2, width: W, height: H } });
      if (process.env.BV_DBG) console.log(name, JSON.stringify(await page.evaluate(() => window.__api.tx((o) => Object.values(o.TREES3).map((T) => [T.shown, T.fwT, T.fw, T.fade, T.t.x.toFixed(1), T.t.z.toFixed(1)])))));
      console.log(name, 'ok');
    }
    if (fehler.length) { console.error(fehler.join('\n')); rc = 1; }
    await browser.close();
  } catch (e) { console.error(e); rc = 1; } finally { if (srv) srv.kill(); }
  process.exit(rc);
})();

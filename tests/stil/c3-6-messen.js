// C3-6 Teil 3: Bildkosten auf dem Handy (Pixel 7, Software-Renderer), voller Garten im Sommer, Übersicht und Cozy-Modus, je 120 Bilder im Ruhezustand.
// Je Lauf: Grundwert, dann der Reihe nach einzelne Teile abgeschaltet (Pixelverhältnis, Pflanzen, Wiese, Tiere, Gärtnerin, Schattenkarte, Himmel/Boden unberührt).
// Aufruf (aus tests/):  BV_PORT=4174 [BV_DIR=<anderer Stand>/prototype] node stil/c3-6-messen.js [stil]   (Standard: papier)
const { chromium, devices } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), http = require('http');
const PORT = +process.env.BV_PORT || 4174, STIL = process.argv[2] || 'papier', URL = `http://localhost:${PORT}/index.html?stil=${STIL}`;
const laeuft = (u) => new Promise((ok) => http.get(u, (r) => { r.resume(); ok(true); }).on('error', () => ok(false)));
const warte = (u) => new Promise((ok, err) => { let n = 0; const t = () => http.get(u, (r) => { r.resume(); ok(); }).on('error', () => (++n > 50 ? err(new Error('Server startet nicht')) : setTimeout(t, 200))); t(); });
const GARTEN = () => window.__api.tx((o) => {
  const A = window.__api;
  A.cmd('hedge', 'N', 'liguster'); A.cmd('hedge', 'W', 'wild'); A.cmd('hedge', 'O', 'hainbuche'); o.GARD.hedges.forEach((H) => { H.y = o.st.year - 3; });
  A.cmd('pond', { x: 4.5, z: 3.5, size: 'mittel', kind: 'natur' }); A.cmd('bath', { x: -4, z: 4 }); A.cmd('scare', 4.5, -3.5);
  A.cmd('ups', { bench: true, tools: true, pump: true, hahn: true, sprinkler: true, tank500: true });
  o.GARD.pile = true; o.GARD.nest = o.st.year - 1; o.GARD.feeder = true; o.st.feed = o.st.year * 366 + 3; o.st.hedgehog = true; o.resim();
});
(async () => {
  let srv = null; if (!(await laeuft(URL))) srv = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', process.env.BV_DIR || path.join(__dirname, '..', '..', 'prototype')], { stdio: 'ignore' });
  try {
    await warte(URL);
    const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
    const ctx = await b.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block', timezoneId: 'Europe/Berlin', locale: 'de-DE' }), page = await ctx.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    await page.goto(URL); await page.waitForFunction(() => window.__api && window.__st); await page.waitForTimeout(2000);
    await page.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s) s.click(); window.__st.speed = 0; window.__st.wAsk = 1; });
    await page.evaluate(GARTEN); await page.evaluate(() => { window.__st.day = 175.5; });
    const mess = async (name) => { const r = []; let info = null, m; for (let i = 0; i < (+process.env.BV_N || 3); i++) { m = await page.evaluate(() => window.__api.messe(120)); r.push(m.ms); } info = m.info;
      return { teil: name, ms: +Math.min(...r).toFixed(1), calls: info.calls, dreiecke: info.triangles }; };
    // Teile abschalten: je Eintrag [Name, an(), aus()] ; an stellt zurück
    const TEILE = [
      ['Pixelverhältnis 1', () => window.__api.tx((o) => { o.R.setPixelRatio(1); o.R.setSize(o.vp.w, o.vp.h, false); }), () => window.__api.tx((o) => { o.R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); o.R.setSize(o.vp.w, o.vp.h, false); })],
      ['Pixelverhältnis 1,5', () => window.__api.tx((o) => { o.R.setPixelRatio(1.5); o.R.setSize(o.vp.w, o.vp.h, false); }), () => window.__api.tx((o) => { o.R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); o.R.setSize(o.vp.w, o.vp.h, false); })],
      ['ohne Pflanzentafel', () => window.__api.tx((o) => { o.PB.gruppe.visible = false; }), () => window.__api.tx((o) => { o.PB.gruppe.visible = true; })],
      ['ohne Wiese (Karten und Büschel)', () => window.__api.tx((o) => { window.__w = []; if (o.K.G.wiese) o.K.G.wiese.nets.forEach((nm) => { window.__w.push(nm.mesh); nm.mesh.visible = false; }); }), () => window.__api.tx(() => { window.__w.forEach((m) => { m.visible = true; }); })],
      ['ohne Tiere', () => window.__api.tx((o) => { o.faunaG.visible = false; }), () => window.__api.tx((o) => { o.faunaG.visible = true; })],
      ['ohne Gärtnerin', () => window.__api.tx((o) => { o.chr.visible = false; window.__gp = o.scene.children.filter((c) => c.visible && c.type === 'Group'); }), () => window.__api.tx((o) => { o.chr.visible = true; })],
      ['ohne Schattenwerfer (Schattenkarte aus)', () => window.__api.tx((o) => { o.R.shadowMap.enabled = false; o.scene.traverse((q) => { if (q.isLight && q.shadow) { q.castShadow = false; } }); }), () => window.__api.tx((o) => { o.R.shadowMap.enabled = true; o.scene.traverse((q) => { if (q.isLight && q.shadow && q.userData.cs !== false) q.castShadow = true; }); })],
      // Schattenkarte jedes Bild neu: so teuer wie bei bewegter Figur und bewegten Tieren im ungünstigsten Fall
      ['Schattenkarte jedes Bild neu (Bewegung)', () => window.__api.tx((o) => { const k = o.STYLE.karte; window.__ka0 = k.alle; k.alle = 1; window.__ka = k; }), () => window.__api.tx((o) => { window.__ka.alle = window.__ka0; })],
    ];
    const NUR = process.env.BV_ROWS ? process.env.BV_ROWS.split(',') : null; // nur diese Zeilen messen (Grundwert immer)
    const out = {};
    for (const [ansicht, stellen] of [['Übersicht', () => window.__api.uiMode('plan')], ['Cozy', () => window.__api.uiMode('cozy')]]) {
      await page.evaluate(stellen); await page.waitForTimeout(1500); const tab = [await mess('Grundwert')];
      for (const [n, aus, an] of TEILE.filter((t) => !NUR || NUR.includes(t[0]))) { await page.evaluate(aus); await page.waitForTimeout(300); tab.push(await mess(n)); await page.evaluate(an); await page.waitForTimeout(300); }
      out[ansicht] = tab;
    }
    out.info = await page.evaluate(() => ({ dpr: window.devicePixelRatio, pr: window.__api.tx((o) => o.R.getPixelRatio()), css: [window.innerWidth, window.innerHeight], kartenInfo: window.__api.kartenInfo && window.__api.kartenInfo(), pfl: window.__api.pflInfo && window.__api.pflInfo() }));
    console.log(JSON.stringify(out, null, 1));
    await b.close();
  } finally { if (srv) srv.kill(); }
})();

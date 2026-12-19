// C2a Bildvergleich: feste Szenen des Spiels als Referenzbilder, danach Vergleich auf Pixelebene.
// Aufruf (aus tests/):  node stil/bildvergleich.js aufnehmen     schreibt stil/bildvergleich/ref/*.png
//                       node stil/bildvergleich.js vergleichen   schreibt stil/bildvergleich/neu/ (Bilder, Unterschiede, bericht.md)
// Endet mit Fehler, wenn eine Szene über der Toleranz liegt. Kein Playwright-Test, nicht Teil der Testreihe.
//
// Reproduzierbar, ohne das Spiel zu ändern: per addInitScript werden Zufall (festes Saatkorn), Datum, performance.now
// und requestAnimationFrame durch eine eigene Uhr ersetzt. Die Bilder des Spiels laufen nur, wenn das Skript sie
// Schritt für Schritt anstößt (feste 1/60 s). Danach wird der Bildschirm aufgenommen.
const { chromium, devices } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), http = require('http');

const DIR = path.join(__dirname, 'bildvergleich'), REF = path.join(DIR, 'ref'), NEU = path.join(DIR, 'neu');
const PORT = 4173, URL = `http://localhost:${PORT}/index.html`;
const ARGS = ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'];
const TOL = { kanal: 2, anteil: 0.05 }; // Abweichung über 2/255 in einem Kanal; erlaubter Anteil in Prozent
const SCHRITTE = 400; // Bilder, die vor jeder Aufnahme gerechnet werden (Übergänge wie Abend und Kamerafahrt laufen aus)

// Szenen: reg = Region, jz = Jahreszeit (Tag gesucht), abend = Abendansicht, regen = Regentag, handy = Pixel 7
const SZENEN = [
  { n: 'sued-sommer', reg: 'sued', jz: 'sommer' },
  { n: 'sued-herbst', reg: 'sued', jz: 'herbst' },
  { n: 'sued-winter', reg: 'sued', jz: 'winter' },
  { n: 'sued-nacht', reg: 'sued', jz: 'sommer', abend: true },
  { n: 'sued-regen', reg: 'sued', jz: 'regen' },
  { n: 'ligurien-sommer', reg: 'lig', jz: 'sommer' },
  { n: 'japan-sommer', reg: 'jp', jz: 'sommer' },
  { n: 'sued-sommer-handy', reg: 'sued', jz: 'sommer', handy: true }
];

// ---------- Uhr, Zufall, Datum: läuft vor dem Spielcode ----------
const INIT = () => {
  let s = 123456789; // mulberry32
  Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const FIX = new Date(2026, 5, 15, 12, 0, 0).getTime(), D0 = Date;
  const FD = function (...a) { return a.length ? new D0(...a) : new D0(FIX); };
  FD.prototype = D0.prototype; FD.now = () => FIX; FD.UTC = D0.UTC; FD.parse = D0.parse; window.Date = FD;
  let T = 1000; const q = [];
  performance.now = () => T;
  window.requestAnimationFrame = (f) => { q.push(f); return q.length; };
  window.cancelAnimationFrame = () => {};
  window.__schritt = (n) => { for (let i = 0; i < n; i++) { T += 1000 / 60; const l = q.splice(0); l.forEach((f) => { try { f(T); } catch (e) { console.error(e); } }); } };
};

const warte = (url) => new Promise((ok, err) => { let n = 0; const t = () => http.get(url, (r) => { r.resume(); ok(); }).on('error', () => (++n > 50 ? err(new Error('Server startet nicht')) : setTimeout(t, 200))); t(); });
const laeuft = (url) => new Promise((ok) => http.get(url, (r) => { r.resume(); ok(true); }).on('error', () => ok(false)));

// ---------- Szene aufbauen ----------
const oeffnen = async (browser, sz) => {
  const ctx = await browser.newContext(sz.handy ? { ...devices['Pixel 7'], serviceWorkers: 'block', timezoneId: 'Europe/Berlin', locale: 'de-DE' } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, serviceWorkers: 'block', timezoneId: 'Europe/Berlin', locale: 'de-DE' });
  const page = await ctx.newPage();
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|ERR_FAILED|ERR_INTERNET_DISCONNECTED/.test(m.text())) fehler.push(m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.addInitScript(INIT);
  await page.goto(URL);
  await page.waitForFunction(() => window.__api && window.__st);
  if (sz.reg !== 'sued') { // Regionswechsel lädt die Seite neu; die Uhr kommt per addInitScript wieder
    await Promise.all([page.waitForEvent('load'), page.evaluate((k) => window.__api.switchRegion(k), sz.reg)]);
    await page.waitForFunction(() => window.__api && window.__api.pkg);
  }
  await page.evaluate(() => window.__schritt(5));
  await page.waitForTimeout(1100);
  await page.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) s.click(); window.__st.speed = 0; window.__st.wAsk = 1; });
  return { ctx, page, fehler };
};

// Tag zur Jahreszeit suchen (aus dem Wetter der Region, deterministisch): Sommer mittags = Mitte Juli, Herbst = Mitte Oktober,
// Winter = Tag mit der dicksten Schneedecke, Regen = regenreichster Tag im Sommerhalbjahr (warm genug für Regen)
const tagFinden = (page, jz) => page.evaluate((jz) => window.__api.tx((o) => {
  const W = o.WX;
  if (jz === 'sommer') return 196;
  if (jz === 'herbst') return 288;
  if (jz === 'regen') { let b = 150, m = -1; for (let d = 150; d < 260; d++) if (W.tmax[d] > 12 && W.rain[d] > m) { m = W.rain[d]; b = d; } return b; }
  // Winter: Schneedecke wie im Spiel gerechnet (Schnee bei Höchstwert unter 2 Grad, Tauen ab 3 Grad)
  let best = 20, bc = -1;
  for (let d = 1; d <= 60; d++) { let c = 0; for (let q = Math.max(1, d - 40); q <= d; q++) { const t = W.tmax[q]; if (t < 2 && W.rain[q] > 0.3) c += W.rain[q]; else if (t > 3) c = Math.max(0, c - 4 * (t - 3)); } if (c > bc) { bc = c; best = d; } }
  return best;
}), jz);

const aufnehmen1 = async (browser, sz, datei) => {
  const { ctx, page, fehler } = await oeffnen(browser, sz);
  const tag = await tagFinden(page, sz.jz);
  await page.evaluate(([tag, abend, N]) => {
    const st = window.__st;
    st.speed = 0; st.day = tag + 0.5;
    window.__schritt(3);
    if (abend) window.__api.tx((o) => o.eveSet(true));
    window.__schritt(N);
  }, [tag, !!sz.abend, SCHRITTE]);
  // Kamera fest: Ausgangsstand des Spiels; bei der Abendansicht fährt das Spiel selbst auf die Lichterkette (bleibt wie es ist)
  await page.screenshot({ path: datei, animations: 'disabled', caret: 'hide' });
  const info = await page.evaluate(() => { const s = window.__st; return { day: s.day, year: s.year, az: s.az, el: s.el, ppm: s.ppm, rain: window.__api.tx((o) => o.wxNow.rain), snow: window.__api.tx((o) => o.wxNow.snow), cover: window.__api.tx((o) => o.wxNow.cover) }; });
  await ctx.close();
  return { tag, info, fehler };
};

// ---------- Vergleich auf Pixelebene (PNG im Browser über Canvas gelesen und geschrieben) ----------
const vergleichBild = async (cmp, a, b, ausDiff) => cmp.evaluate(async ([a, b, tol]) => {
  const laden = (u) => new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = u; });
  const daten = async (u) => { const i = await laden(u), c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return { w: i.width, h: i.height, d: g.getImageData(0, 0, i.width, i.height).data }; };
  const A = await daten(a), B = await daten(b);
  if (A.w !== B.w || A.h !== B.h) return { fehler: `Größe ${A.w}x${A.h} gegen ${B.w}x${B.h}` };
  const c = document.createElement('canvas'); c.width = A.w; c.height = A.h; const g = c.getContext('2d'), out = g.createImageData(A.w, A.h), o = out.data;
  let n = 0, nAny = 0, max = 0;
  for (let i = 0; i < A.d.length; i += 4) {
    let m = 0; for (let k = 0; k < 3; k++) { const v = Math.abs(A.d[i + k] - B.d[i + k]); if (v > m) m = v; }
    if (m > max) max = m; if (m > 0) nAny++;
    if (m > tol) { n++; o[i] = 255; o[i + 1] = 0; o[i + 2] = 255; o[i + 3] = 255; }
    else { const l = (B.d[i] + B.d[i + 1] + B.d[i + 2]) / 3 * 0.35 + 140 * 0.65 * 0.4; o[i] = o[i + 1] = o[i + 2] = l; o[i + 3] = 255; }
  }
  g.putImageData(out, 0, 0);
  return { px: A.w * A.h, ueber: n, irgend: nAny, max, diff: c.toDataURL('image/png') };
}, [a, b, TOL.kanal]);

const alsUrl = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');

(async () => {
  const modus = process.argv[2];
  if (!['aufnehmen', 'vergleichen'].includes(modus)) { console.error('Aufruf: node stil/bildvergleich.js aufnehmen | vergleichen'); process.exit(2); }
  const ziel = modus === 'aufnehmen' ? REF : NEU;
  fs.mkdirSync(ziel, { recursive: true });
  if (modus === 'vergleichen') for (const f of fs.readdirSync(NEU)) fs.unlinkSync(path.join(NEU, f));
  let srv = null;
  if (!(await laeuft(URL))) { srv = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', path.join(__dirname, '..', '..', 'prototype')], { stdio: 'ignore' }); }
  let rc = 0;
  try {
    await warte(URL);
    const browser = await chromium.launch({ args: ARGS });
    const bericht = ['# Bildvergleich', '', `Toleranz: Pixel mit Abweichung über ${TOL.kanal}/255 in einem Kanal, Grenze ${TOL.anteil} %.`, '', '| Szene | Tag | Anteil über Toleranz | Pixel über Toleranz | größte Kanalabweichung | Ergebnis |', '|---|---|---|---|---|---|'];
    const cmp = modus === 'vergleichen' ? await browser.newPage() : null;
    for (const sz of SZENEN) {
      const datei = path.join(ziel, sz.n + '.png');
      const r = await aufnehmen1(browser, sz, datei);
      let zeile;
      if (r.fehler.length) { console.error(sz.n + ': Fehler im Spiel: ' + r.fehler.join(' | ')); }
      if (modus === 'aufnehmen') { console.log(`${sz.n}: Tag ${r.tag}, Regen ${r.info.rain.toFixed(2)}, Schnee ${r.info.snow.toFixed(2)}, Decke ${r.info.cover.toFixed(2)} -> ${path.relative(process.cwd(), datei)}`); continue; }
      const ref = path.join(REF, sz.n + '.png');
      if (!fs.existsSync(ref)) { zeile = `| ${sz.n} | ${r.tag} | – | – | – | FEHLT (Referenz) |`; rc = 1; }
      else {
        const v = await vergleichBild(cmp, alsUrl(ref), alsUrl(datei));
        if (v.fehler) { zeile = `| ${sz.n} | ${r.tag} | – | – | – | FEHLER: ${v.fehler} |`; rc = 1; }
        else {
          const anteil = v.ueber / v.px * 100, ok = anteil <= TOL.anteil;
          if (!ok) rc = 1;
          fs.writeFileSync(path.join(NEU, sz.n + '-diff.png'), Buffer.from(v.diff.split(',')[1], 'base64'));
          zeile = `| ${sz.n} | ${r.tag} | ${anteil.toFixed(4)} % | ${v.ueber} von ${v.px} | ${v.max}/255 | ${ok ? 'ok' : 'ÜBER TOLERANZ'} |`;
          console.log(`${sz.n}: ${anteil.toFixed(4)} % über Toleranz (${v.ueber} Pixel), größte Abweichung ${v.max}, Pixel mit Abweichung überhaupt ${v.irgend}${ok ? '' : '  <-- ÜBER TOLERANZ'}`);
        }
      }
      bericht.push(zeile);
    }
    if (modus === 'vergleichen') { bericht.push('', rc ? 'Ergebnis: Abweichung über der Toleranz.' : 'Ergebnis: alle Szenen innerhalb der Toleranz.'); fs.writeFileSync(path.join(NEU, 'bericht.md'), bericht.join('\n') + '\n'); }
    await browser.close();
  } catch (e) { console.error(e); rc = 1; }
  finally { if (srv) srv.kill(); }
  process.exit(rc);
})();

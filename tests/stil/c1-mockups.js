// C1: erzeugt die Stil-Mockups, Kontaktbögen, Messung und README in docs/stil/c1/.
// Aufruf: node tests/stil/c1-mockups.js   (braucht playwright und Chromium; startet selbst einen Server auf Port 4174)
const { chromium, devices } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), http = require('http');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'docs', 'stil', 'c1'), REF = path.join(ROOT, 'docs', 'stil', 'vorbilder');
const URL = 'http://localhost:4174/index.html';
const STILE = [['heute', 'heute'], ['A', 'A Papier und Gouache'], ['B', 'B Comic, Kantenlinien'], ['C', 'C Ebenen-Diorama']];
const TZ = ['mittag', 'abend'];
const ARGS = ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'];

const warte = (url) => new Promise((ok, err) => { let n = 0; const t = () => http.get(url, (r) => { r.resume(); ok(); }).on('error', () => (++n > 50 ? err(new Error('Server startet nicht')) : setTimeout(t, 200))); t(); });

const lauf = async (browser, dev, fehler) => {
  const handy = dev === 'handy';
  const ctx = await browser.newContext(handy ? { ...devices['Pixel 7'], serviceWorkers: 'block' } : { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fehler.push(dev + ': ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|ERR_FAILED|ERR_INTERNET_DISCONNECTED/.test(m.text())) fehler.push(dev + ': ' + m.text()); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto(URL);
  await page.waitForFunction(() => window.__api && window.__st);
  await page.waitForTimeout(1100);
  await page.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) s.click(); window.__st.speed = 0; window.__st.wAsk = 1; });
  await page.addScriptTag({ path: path.join(__dirname, 'stile.js') });
  await page.evaluate(() => window.__stil.szene());
  const erg = {};
  for (const [k] of STILE) for (const tz of TZ) {
    await page.evaluate(([k, tz]) => { window.__stil.frozen = true; return window.__stil.apply(k, tz); }, [k, tz]);
    await page.locator('#stage').screenshot({ path: path.join(OUT, `${k}-${tz}-${dev}.jpg`), quality: 88 });
    erg[k + '-' + tz] = await page.evaluate(() => window.__stil.messen());
  }
  // Beet III in Gerätepixeln (für den 1:1-Ausschnitt)
  const bed = await page.evaluate(() => { const [x, y] = window.__api.tx((o) => o.proj(-0.05, 0.3, -2.45)); return { x, y, dpr: devicePixelRatio, w: document.querySelector('#stage').getBoundingClientRect().width, h: document.querySelector('#stage').getBoundingClientRect().height }; });
  await ctx.close();
  return { erg, bed };
};

const f2 = (v) => (v == null ? '–' : v.toFixed(2));
const blatt = async (browser, name, html, w) => {
  const file = path.join(OUT, '_' + name + '.html');
  fs.writeFileSync(file, html);
  const page = await browser.newPage({ viewport: { width: w, height: 800 }, deviceScaleFactor: 1 });
  await page.goto('file://' + file); await page.waitForLoadState('load'); await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, name + '.jpg'), fullPage: true, quality: 88 });
  await page.close(); fs.unlinkSync(file);
};
const CSS = 'body{margin:0;background:#f4efe6;font:600 15px system-ui,sans-serif;color:#2b2622}h1{font-size:20px;margin:0 0 4px}.k{padding:22px}.sub{font-weight:400;color:#6b6258;margin-bottom:14px}.refs{display:flex;gap:10px;align-items:flex-end;margin:6px 0 20px}.refs img{height:180px;display:block;border-radius:4px}.refs span{font-size:12px;font-weight:400;color:#6b6258;display:block;margin-top:3px}img{display:block}';

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = spawn('python3', ['-m', 'http.server', '4174', '--directory', path.join(ROOT, 'prototype')], { stdio: 'ignore' });
  const fehler = [];
  try {
    await warte(URL);
    const browser = await chromium.launch({ args: ARGS });
    const D = await lauf(browser, 'desktop', fehler), H = await lauf(browser, 'handy', fehler);

    // Messung zusammenführen
    const rows = [];
    for (const [k] of STILE) for (const tz of TZ) {
      const d = D.erg[k + '-' + tz], h = H.erg[k + '-' + tz], d0 = D.erg['heute-' + tz], h0 = H.erg['heute-' + tz];
      rows.push({ stil: k, tz, erdeRasen: d.erdeRasen, pflanzeErde: d.pflanzeErde, erde: d.erde, rasen: d.rasen, msDesktop: d.ms, msHandy: h.ms, faktorDesktop: +(d.ms / d0.ms).toFixed(2), faktorHandy: +(h.ms / h0.ms).toFixed(2), calls: d.calls, tris: d.tris, callsHandy: h.calls, trisHandy: h.tris });
    }
    fs.writeFileSync(path.join(OUT, 'messung.json'), JSON.stringify({ hinweis: 'Renderzeit in SwiftShader (Software), nur das Verhältnis zu heute ist aussagekräftig. Median von 60 Bildern mit Zwangs-Fertigstellung (readPixels).', zeilen: rows }, null, 1));

    // Kontaktbogen Desktop
    const refs = ['04-wintergarten-pstr', '06-mutazione-hirsch', '08-holzschnitt-kueste-abend', '11-iso-garten-muster', '12-iso-garten-lowpoly', '13-iso-hof-terrakotta'];
    const refHtml = refs.map((r) => `<div><img src="file://${REF}/${r}.jpg"><span>${r.replace(/^\d+-/, '')}</span></div>`).join('');
    let grid = '<div style="display:grid;grid-template-columns:150px 620px 620px;gap:10px 14px;align-items:center"><div></div><div style="font-size:18px">Mittag</div><div style="font-size:18px">Abend</div>';
    for (const [k, n] of STILE) { grid += `<div style="font-size:18px">${n}</div>`; for (const tz of TZ) grid += `<img src="file://${OUT}/${k}-${tz}-desktop.jpg" width="620" style="border-radius:6px">`; }
    grid += '</div>';
    await blatt(browser, 'blatt-desktop', `<style>${CSS}</style><div class="k"><h1>C1 Stilmockups, Desktop 1280 × 800 (Ausschnitt Spielfläche)</h1><div class="sub">Gleiche Testszene, Mitte Juli: ein Beet, ein Baum, Schuppen, Wiese. Oben die nächsten Vorbilder.</div><div class="refs">${refHtml}</div>${grid}</div>`, 1560);

    // Kontaktbogen Handy: 8 Bilder + 1:1-Ausschnitte
    const cw = 300, cropW = 300, cropH = 240, b = H.bed, sc = b.dpr;
    const cx = Math.max(0, Math.min(Math.round(b.x * sc - cropW / 2), Math.round(b.w * sc) - cropW)), cy = Math.max(0, Math.min(Math.round(b.y * sc - cropH / 2), Math.round(b.h * sc) - cropH));
    let top = '<div style="display:flex;gap:12px">', crop = '<div style="display:flex;gap:12px;margin-top:6px">';
    for (const [k, n] of STILE) for (const tz of TZ) {
      top += `<div style="width:${cw}px"><div style="margin-bottom:4px">${n}<br><span style="font-weight:400">${tz}</span></div><img src="file://${OUT}/${k}-${tz}-handy.jpg" width="${cw}" style="border-radius:6px"></div>`;
      crop += `<div style="width:${cw}px;height:${cropH}px;overflow:hidden;border-radius:6px;position:relative"><img src="file://${OUT}/${k}-${tz}-handy.jpg" style="position:absolute;left:${-cx}px;top:${-cy}px;width:${Math.round(b.w * sc)}px;max-width:none"></div>`;
    }
    top += '</div>'; crop += '</div>';
    await blatt(browser, 'blatt-handy', `<style>${CSS}</style><div class="k"><h1>C1 Stilmockups, Handy (Pixel 7, 412 CSS-px breit, Faktor ${sc})</h1><div class="sub">Oben die Spielfläche, unten ein 1:1-Ausschnitt um Beet III in Gerätepixeln (Lesbarkeit der Beete).</div>${top}<div class="sub" style="margin-top:14px">1:1-Ausschnitt Beet III (${cropW} × ${cropH} Gerätepixel)</div>${crop}</div>`, 8 * cw + 7 * 12 + 44);
    await browser.close();

    // README
    const tab = rows.map((r) => `| ${r.stil} | ${r.tz} | ${f2(r.erdeRasen)} | ${f2(r.pflanzeErde)} | ${f2(r.msDesktop)} | ${f2(r.msHandy)} | ${r.faktorDesktop} / ${r.faktorHandy} | ${r.calls} | ${r.tris} |`).join('\n');
    const readme = fs.readFileSync(path.join(__dirname, 'c1-readme.tpl.md'), 'utf8').replace('{{TABELLE}}', tab);
    fs.writeFileSync(path.join(OUT, 'README.md'), readme);
    console.log(tab);
    if (fehler.length) { console.log('FEHLER:\n' + fehler.join('\n')); process.exitCode = 1; } else console.log('keine Konsolenfehler');
  } finally { srv.kill(); }
})().catch((e) => { console.error(e); process.exit(1); });

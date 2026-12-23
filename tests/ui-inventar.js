// Bestandsaufnahme der Oberfläche: fährt Ansichten und Dialoge ab, fotografiert sie und misst die dargestellten Werte
// (Schriftgrößen, Radien, Abstände, Schatten, Knopfbauarten, Kontrast, Tippflächen). Ändert nichts am Spiel.
// Aufruf: node tests/ui-inventar.js <ausgabeordner> [manrope.woff2]   (vorher bauen: python3 prototype/build.py)
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const OUT = path.resolve(process.argv[2] || 'ui-inventar'), FONT = process.argv[3], ROOT = path.join(__dirname, '..', 'prototype');
const GARTEN = require('./testgarten.json');
fs.mkdirSync(path.join(OUT, 'bilder'), { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); } }); });

// Ansichten: [Name, Stufe, Aktion im Spiel]
const act = (k) => [k, (k2) => window.__api.open(k2), k];
const DIALOGE = ['bauen', 'sysMenu', 'darst', 'czMehr', 'deko', 'welt', 'tankArt', 'kompArt', 'land', 'rank', 'trocknen', 'gaeste', 'nutz', 'jour', 'export', 'sill', 'shop', 'czWish', 'collAll', 'coll', 'nbuch', 'vbook', 'rot', 'pondNew', 'hedgeNew', 'shedKit', 'power', 'chrEdit', 'czTreeShop', 'info'];
const reiter = (k) => ['reiter-' + k, (x) => { const b = document.querySelector('.sideTabs [data-st=' + x + ']'); if (b) b.click(); }, k];
const ANSICHTEN = {
  cozy: [reiter('heute'), reiter('garten'), reiter('buecher'), reiter('zeit'),
    ['beet', () => { window.__api.tx((o) => { window.__st.sel = 0; }); const b = document.querySelector('#secPlant [data-act=bed]'); if (b) b.click(); }],
    ['ansichtsmenue', () => document.querySelector('#czViewTog').click()],
    ['objektmenue-schuppen', () => window.__api.objOpen('shed')], ['objektmenue-kompost', () => window.__api.objOpen('heap')]],
  plan: [reiter('heute'), reiter('garten'), reiter('buecher'), reiter('zeit'),
    ['beet', () => { const b = document.querySelector('#secPlant [data-act=bed]'); if (b) b.click(); }],
    ['baum', () => window.__api.tx((o) => o.selectTree(window.__api.fades().trees[0].id))],
    ['garten-bearbeiten', () => window.__api.open('gedit')]],
  watch: [['garten', () => {}]]
};

const messen = () => {
  const sicht = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.right > 0 && r.left < innerWidth && (el.checkVisibility ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true); };
  const offen = document.querySelector('dialog[open]'), wurzel = offen || document.body;
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const grund = (el) => { let lay = []; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') return null; const c = rgba(s.backgroundColor); if (c[3] > 0) { lay.push(c); if (c[3] > 0.99) break; } if (e.id === 'stage') return null; } if (!lay.length) return null; let o = lay.pop().slice(0, 3); while (lay.length) { const c = lay.pop(); o = o.map((v, i) => c[i] * c[3] + v * (1 - c[3])); } return o; };
  const name = (el) => (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].join('.') : '') || el.tagName.toLowerCase() + (el.parentElement ? ' in ' + (el.parentElement.id ? '#' + el.parentElement.id : '.' + (el.parentElement.classList[0] || el.parentElement.tagName.toLowerCase())) : '');
  const text = [], box = [], knopf = [];
  wurzel.querySelectorAll('*').forEach((el) => {
    if (el.closest('svg') && el.tagName !== 'svg') return; if (!sicht(el)) return; if (!offen && el.closest('dialog,#tour,#print')) return;
    const s = getComputedStyle(el), eigen = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    if (eigen) {
      const g = grund(el), f = rgba(s.color); let k = null; if (g) { const m = f.slice(0, 3).map((v, i) => v * f[3] + g[i] * (1 - f[3])), a = lum(m), b = lum(g); k = +((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2); }
      let op = 1; for (let e = el; e && e !== document.body; e = e.parentElement) op *= +getComputedStyle(e).opacity;
      text.push({ n: name(el), fs: s.fontSize, fw: s.fontWeight, k, op: +op.toFixed(2), aus: !!el.closest(':disabled,.gesperrt'), t: eigen.slice(0, 30) });
    }
    if (el.tagName !== 'BUTTON' && (parseFloat(s.borderTopWidth) || s.boxShadow !== 'none' || rgba(s.backgroundColor)[3] > 0)) box.push({ n: name(el), r: s.borderTopLeftRadius, p: s.padding, g: s.gap, b: s.borderTopWidth, sh: s.boxShadow.replace(/(rgba?|color|oklab)\([^)]*\) ?/g, '') });
    if (el.matches('button,select,input,summary,[role=button]')) { const r = el.getBoundingClientRect(); knopf.push({ n: name(el), typ: el.tagName, t: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30), h: Math.round(r.height), w: Math.round(r.width), r: s.borderTopLeftRadius, b: s.borderTopWidth, sh: s.boxShadow.replace(/(rgba?|color|oklab)\([^)]*\) ?/g, ''), fs: s.fontSize, fw: s.fontWeight, p: s.paddingLeft }); }
  });
  const d = offen && offen.getBoundingClientRect(), i = document.querySelector('#dlgIn') || offen;
  return { offen: offen ? { id: offen.id, titel: (offen.querySelector('h2') || {}).textContent, w: Math.round(d.width), h: Math.round(d.height), seiten: +(Math.max(offen.scrollHeight, i.scrollHeight) / offen.clientHeight).toFixed(1), kicker: !!offen.querySelector('.kicker') } : null, ueber: document.documentElement.scrollWidth - innerWidth, text, box, knopf };
};

(async () => {
  await new Promise((r) => srv.listen(0, r)); const url = 'http://127.0.0.1:' + srv.address().port + '/index.html', alles = [];
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const nur = process.env.NUR; // z. B. NUR=mobil
  for (const [geraet, vp, mobil] of [['desktop', { width: 1280, height: 800 }, false], ['mobil', { width: 390, height: 780 }, true]]) for (const modus of ['cozy', 'plan', 'watch']) {
    if (nur && nur !== geraet) continue;
    const ctx = await br.newContext({ viewport: vp, isMobile: mobil, hasTouch: mobil, serviceWorkers: 'block', colorScheme: 'light', reducedMotion: 'reduce' }), page = await ctx.newPage();
    page.on('pageerror', (e) => console.log('FEHLER', geraet, modus, e.message));
    await page.route(/fonts\.googleapis\.com/, (r) => (FONT ? r.fulfill({ contentType: 'text/css', body: "@font-face{font-family:Manrope;font-weight:200 800;src:url(https://fonts.gstatic.com/m.woff2)}" }) : r.abort()));
    await page.route(/fonts\.gstatic\.com/, (r) => (FONT ? r.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(FONT) }) : r.abort()));
    await page.addInitScript((g) => { window.__testGarten = g; window.__testBild = 8; }, GARTEN);
    const start = async () => {
      await page.goto(url); await page.waitForFunction(() => window.__api && window.__st);
      await page.waitForFunction(() => window.__st.tour !== 0 || !document.querySelector('#tour').hidden, null, { timeout: 3000 }).catch(() => {});
      await page.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) s.click(); window.__st.speed = 0; window.__st.wAsk = 1; window.__st.day = 172; });
      await page.evaluate((m) => { const b = document.querySelector('#modeSeg [data-m=' + m + ']'); if (b) b.click(); }, modus); await page.waitForTimeout(900);
    };
    await start();
    const liste = ANSICHTEN[modus].concat(modus === 'cozy' ? DIALOGE.map(act).map(([k, f, a]) => ['dialog-' + k, f, a]) : []);
    for (const [name, fn, arg] of liste) {
      await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); const x = document.querySelector('#objMenu:not([hidden]) .omX'); if (x) x.click(); window.__st.speed = 0; });
      try { await page.evaluate(fn, arg); } catch (e) { console.log('–', geraet, modus, name, e.message.split('\n')[0]); continue; }
      await page.waitForTimeout(500);
      const m = await page.evaluate(messen); if (/^dialog/.test(name) && !m.offen) { console.log('kein Dialog:', geraet, name); continue; }
      const bild = [geraet, modus, name].join('_') + '.png'; await page.screenshot({ path: path.join(OUT, 'bilder', bild) }).catch((e) => console.log('Bild', bild, e.message.split('\n')[0]));
      alles.push(Object.assign({ geraet, modus, name, bild }, m));
    }
    await ctx.close();
  }
  await br.close(); srv.close(); fs.writeFileSync(path.join(OUT, 'messung.json'), JSON.stringify(alles)); console.log(alles.length, 'Ansichten');
})();

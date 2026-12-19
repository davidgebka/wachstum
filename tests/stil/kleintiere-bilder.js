// Bilder für Variante 26 (Kleintiere aus einer Vorlage): Blatt (je Art Seite und Aufsicht, ruhig und in Aktion, daneben der Parameterblock)
// und Szenenbilder. Aufruf aus tests/: node stil/kleintiere-bilder.js   (Seite per file://, kein Server nötig)
const { chromium } = require('playwright'); const path = require('path');
const out = path.resolve(__dirname, '../../docs/stil/c1-varianten') + '/', url = 'file://' + out + 'varianten.html?still=1&v=26&sun=13';
const ARTEN = [['marienkaefer', { amp: 1, gang: 1.2 }, { ofen: 1, s: 1, hang: 1 }], ['biene', { hang: 0.3 }, { ofen: 1, s: 1, hang: 1 }], ['schnecke', { st: 1 }, { ein: 0.15, st: 1.08 }], ['zitronenfalter', { ofen: 0 }, { ofen: 1, s: 0.9 }]];
const fmt = (sp) => Object.entries(sp).map(([k, v]) => { const j = JSON.stringify(v).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'").replace(/,(?=[a-z{\[])/gi, ', '); return `<b>${k}</b>: ${j}`; }).join('\n').replace(/&/g, '&amp;');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [];
  const open = async (opt, hash = '', t = 0) => { const p = await b.newPage(opt); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); await p.goto(url + hash); await p.evaluate((t) => window.__T26 = t, t); await p.waitForTimeout(2000); return p; };
  const p = await open({ viewport: { width: 900, height: 700 } }); const rows = [];
  for (const [n, ruhe, akt] of ARTEN) { const sp = await p.evaluate((n) => window.__kleinSpec(n), n); const im = [];
    for (const [v, o] of [['seite', ruhe], ['oben', ruhe], ['seite', akt], ['oben', akt]]) im.push(await p.evaluate(([n, v, o]) => window.__klein(n, v, o), [n, v, o]));
    rows.push(`<div style="display:flex;align-items:center;border-bottom:2px solid #d8c8a0"><pre style="width:760px;margin:0 10px;font:11px/1.35 monospace;white-space:pre-wrap;color:#3a2f28">${fmt(sp)}</pre>${im.map((u) => `<img src="${u}" style="width:300px;height:225px">`).join('')}</div>`); }
  const s = await b.newPage({ viewport: { width: 760 + 20 + 1200, height: 4 * 227 } });
  await s.setContent(`<body style="margin:0;background:#fff"><div style="display:flex;font:600 13px sans-serif;color:#3a2f28;padding:4px 10px"><span style="width:770px">Parameterblock</span><span style="width:600px">Seite, Aufsicht (ruhig)</span><span>Seite, Aufsicht (Aktion)</span></div>${rows.join('')}</body>`);
  await s.waitForTimeout(400); await s.screenshot({ path: out + 'blatt-kleintiere-26.jpg', quality: 90, type: 'jpeg', fullPage: true }); await s.close(); await p.close();
  for (const [name, hash, t, vp] of [['gesamt', '', 3, { width: 900, height: 700 }], ['nah', '#f=8', 3, { width: 900, height: 700 }], ['nah-kaefer', '#f=10', 9.5, { width: 900, height: 700 }], ['nah-biene', '#f=11', 4, { width: 900, height: 700 }], ['aufsicht', '#f=9', 3, { width: 900, height: 700 }]]) {
    const q = await open({ viewport: vp, deviceScaleFactor: 1 }, hash, t); await q.screenshot({ path: out + 'v26-' + name + '.jpg', quality: 88, type: 'jpeg' }); await q.close(); }
  console.log('errors', errs); await b.close(); })();

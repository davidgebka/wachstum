// Bilder für die Rückansicht (b) der Puppe (Varianten 23 und 24): Blatt mit Entwurf neben der zusammengesetzten Puppe und Posen
// von hinten (23 Leinwand, 24 Vektor, 24 mit Latzhose), dazu v24-hinten.jpg im Garten.
// Aufruf aus tests/: node stil/c1-puppe-hinten-bilder.js   (Seite per file://, kein Server)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const out = path.resolve(__dirname, '../../docs/stil/c1-varianten') + '/', ed = path.resolve(__dirname, '../../docs/stil/entwuerfe') + '/';
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [];
  const open = async (v, hash = '') => { const p = await b.newPage({ viewport: { width: 900, height: 700 } }); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    await p.goto('file://' + out + 'varianten.html?still=1&v=' + v + '&sun=13' + hash); await p.waitForTimeout(2500); return p; };
  const p23 = await open(23), p24 = await open(24);
  // Kamerawinkel, bei denen die Ansicht b gewählt wird (Mitte, nahe der Grenze 126°, gespiegelt)
  const winkel = (p, t, v = 'b') => p.evaluate(([t, v]) => { const ok = []; for (let a = 0; a < 6.2832; a += 0.02) { const o = window.__pose(t, a); if (o.v === v) ok.push([a, o.fl]); } return ok; }, [t, v]);
  const zeiten = [[1.1, 'gehen'], [1.35, 'gehen'], [3.0, 'gehen'], [8, 'gießen'], [12.2, 'graben'], [20, 'fröhlich'], [21.5, 'fröhlich']];
  const entw = fs.readFileSync(ed + 'gaertnerin-extern-hinten.jpg').toString('base64');
  const w = 210, h = 260, zeilen = [];
  const pick = (ok, k) => ok.length ? ok[k === 'mitte' ? ok.length >> 1 : k === 'rand' ? ok.length - 1 : 0][0] : 0;
  const zeile = async (fn) => { const r = []; for (const [t] of zeiten) r.push(await fn(t)); zeilen.push(r); };
  await zeile(async (t) => { const ok = await winkel(p23, t); return p23.evaluate(([t, a]) => window.__pup(t, a), [t, pick(ok, 'mitte')]); });
  for (const k of [null, 'latzhose']) await zeile((t) => p24.evaluate(([t, k]) => { window.__kleid(k); return window.__vpupBild(t, 'b', k); }, [t, k]));
  // Kamerawinkel am Rand von b (kurz hinter der Seitenansicht), beide Seiten (links und gespiegelt rechts), mit Latzhose
  for (const nr of ['erste', 'rand']) await zeile(async (t) => { const ok = await winkel(p24, t); const a = pick(ok, nr); return p24.evaluate(([t, a]) => window.__bildWinkel(t, a, 'latzhose'), [t, a]); });
  // Dreiviertel hinten (qb): 23, 24, 24 mit Latzhose, Kamerawinkel in der Mitte des qb-Bereichs
  await zeile(async (t) => { const ok = await winkel(p23, t, 'qb'); return p23.evaluate(([t, a]) => window.__pup(t, a), [t, pick(ok, 'mitte')]); });
  for (const k of [null, 'latzhose']) await zeile(async (t) => { const ok = await winkel(p24, t, 'qb'); return p24.evaluate(([t, a, k]) => { window.__kleid(k); return window.__vpupBild(t, 'qb', k, a); }, [t, pick(ok, 'mitte'), k]); });
  // Entwurf neben der Puppe (Ruhehaltung, Zeit 6)
  const puppe = await p24.evaluate(() => { window.__kleid(null); return window.__vpupBild(5.5, 'b', null); });
  // Höhenstreifen: dieselbe Haltung (stehend, Mitte eines Schritts) in f, q, s, qb, b auf einer Bodenlinie, waagerechte Linien auf den Marken der Vorderansicht
  const MARKEN = [[381, 'Dutt'], [398, 'Haaransatz'], [650, 'Schulter'], [800, 'Ellbogen'], [840, 'Hüfte'], [968, 'Knie'], [1110, 'Knöchel'], [1181, 'Boden']], ZW = 300, ZH = 371, sc = ZH / 520;
  const streifen = [];
  for (const [t, name] of [[5.5, 'stehend'], [1.1, 'Schritt']]) { const u = []; for (const v of ['f', 'q', 's', 'qb', 'b']) u.push(await p24.evaluate(([t, v]) => { window.__kleid(null); return window.__vpupBild(t, v, null); }, [t, v])); streifen.push([name, u]); }
  const linien = MARKEN.map(([y, n]) => { const py = (1.12 - (1181 - y) / 851) / 1.2 * 520 * sc; return `<div style="position:absolute;left:0;right:0;top:${py}px;border-top:1px solid ${n === 'Boden' ? '#222' : '#2060d0'}"></div>`; }).join('');
  const hoehen = streifen.map(([name, u]) => `<div style="position:relative;display:flex;width:${5 * ZW}px;height:${ZH}px">${u.map((x) => `<img src="${x}" style="width:${ZW}px;height:${ZH}px">`).join('')}${linien}<div style="position:absolute;left:6px;top:4px;font:600 12px sans-serif;color:#3a2f28">${name}: f, q, s, qb, b; Linien: Dutt, Haaransatz, Schulter, Ellbogen, Hüfte, Knie, Knöchel, Boden</div></div>`).join('');
  const s = await b.newPage({ viewport: { width: Math.max(zeiten.length * w + 10, 5 * ZW), height: 330 + zeilen.length * h + 10 + 2 * ZH } });
  await s.setContent(`<body style="margin:0;background:#f2e4c2">${hoehen}<div style="display:flex;align-items:flex-end;gap:30px;padding:10px"><div style="width:${427 * 0.243}px;height:300px;position:relative;overflow:hidden"><img src="data:image/jpeg;base64,${entw}" style="position:absolute;left:${-2012 * 0.243}px;top:${-104 * 0.243 + 0}px;width:${2576 * 0.243}px;height:${1449 * 0.243}px"></div><img src="${puppe}" style="height:300px"><div style="font:600 13px sans-serif;color:#3a2f28">links Rückfigur im Entwurf, rechts die zusammengesetzte Puppe (24)<br>darunter: gehen (3 Zeitpunkte), gießen, graben, fröhlich zurück (2)<br>Zeilen: 23 (Leinwand), 24, 24 mit Latzhose, dann 24 mit Latzhose bei Kamerawinkeln am Rand von b (zwei Seiten), unten dreiviertel hinten (qb): 23, 24, 24 mit Latzhose</div></div>${zeilen.map((r) => `<div style="display:flex">${r.map((u) => `<img src="${u}" style="width:${w}px;height:${h}px">`).join('')}</div>`).join('')}</body>`);
  await s.waitForTimeout(500); await s.screenshot({ path: out + 'blatt-puppe-hinten.jpg', quality: 90, type: 'jpeg' }); await s.close();
  // Garten: Kamera hinter ihr, sie geht weg (t = 20, Rückweg zum Rasen)
  for (const [name, t, k, v] of [['v24-hinten', 20.5, null, 'b'], ['v24-hinten-latzhose', 20.5, 'latzhose', 'b']]) { const q = await open(24, '#f=5' + (k ? '&k=' + k : '')); await q.evaluate((t) => { window.__T23 = t; }, t);
    const ok = await winkel(q, t, v); const a = pick(ok, 'mitte'); await q.evaluate((a) => window.__az(a), a); await q.waitForTimeout(800); await q.screenshot({ path: out + name + '.jpg', quality: 88, type: 'jpeg' }); await q.close(); }
  console.log('errors', errs); await b.close(); })();

#!/usr/bin/env node
// Bilderbögen einer Region für die Selbstabnahme (docs/regionen/ABLAUF.md, Phase 6).
//   node tools/region-bilder.js <k> [Bogen …] [--nach Ordner]     Bögen: start jahr richtung nah moebel gruen figur tiere fenster
// Liest das gebaute Spiel (vorher prototype/build.py). Auch Pakete im Bau (wip) und Prüfregionen (tests/pruefregionen.js) gehen.
// Die Bilder gehören nicht ins Repository; ohne --nach landen sie im Ordner für Zwischenablagen des Systems.
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..'), PROTO = path.join(ROOT, 'prototype');
const { chromium } = require(path.join(ROOT, 'tests', 'node_modules', 'playwright'));
const { PAKETE, istPruef, einbauen } = require('../tests/pruefregionen');
const arg = process.argv.slice(2), ni = arg.indexOf('--nach'), nach = ni >= 0 ? arg.splice(ni, 2)[1] : null, [k, ...wahl] = arg;
if (!k || !(PAKETE[k] || istPruef(k))) { console.error('Aufruf: node tools/region-bilder.js <k> [Bogen …] [--nach Ordner]; Regionen: ' + Object.keys(PAKETE).join(', ')); process.exit(2); }
const ZIEL = path.resolve(nach || path.join(os.tmpdir(), 'region-bilder', k)); fs.mkdirSync(ZIEL, { recursive: true });

const MARKE = 'window.__api = {', HOST = 'http://bilder.test/';
let html = fs.readFileSync(path.join(PROTO, 'index.html'), 'utf8');
if (istPruef(k)) html = einbauen(html);
if (html.split(MARKE).length !== 2) throw new Error('Marke nicht gefunden: ' + MARKE);
html = html.replace(MARKE, () => 'window.__E = (s) => eval(s);\n' + MARKE); // Zugriff in den Bereich des Spiels, nur in dieser Kopie
const GR = { pc: [1366, 820, 0], hoch: [393, 760, 1], quer: [800, 360, 1], tablet: [1024, 768, 1] };

let br; const mangel = [];
const seite = async (gr, bild, voll) => { // voll: mit Leisten und Karten; sonst nur der Garten
  const [width, height, m] = GR[gr], c = await br.newContext({ viewport: { width, height }, isMobile: !!m, hasTouch: !!m, serviceWorkers: 'block' }), p = await c.newPage();
  p.on('pageerror', (e) => mangel.push(gr + ': ' + e.message));
  await p.route('**/*', (r) => { const u = r.request().url(); if (!u.startsWith(HOST)) return r.abort(); const f = path.join(PROTO, decodeURIComponent(new URL(u).pathname)); return /index\.html$/.test(f) ? r.fulfill({ contentType: 'text/html', body: html }) : fs.existsSync(f) ? r.fulfill({ path: f }) : r.abort(); });
  await p.addInitScript(([reg, bild]) => { window.__testBild = 6; window.__testAlles = true; let z = 7; Math.random = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; /* immer derselbe Startgarten: Bögen vor und nach einem Umbau lassen sich vergleichen */ if (bild) localStorage.setItem('wachstum-bild', bild); if (!localStorage.getItem('wachstum-profil')) localStorage.setItem('wachstum-profil', JSON.stringify({ v: 1, reg, st: {} })); }, [k, bild]);
  await p.goto(HOST + 'index.html'); await p.waitForFunction(() => window.__api && window.__st); await p.waitForTimeout(700);
  await p.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) s.click(); window.__st.speed = 0; window.__st.wAsk = 1; });
  const da = await p.evaluate(() => window.__api.region().k); if (da !== k) throw new Error(`Region ${k} lädt nicht, das Spiel zeigt ${da}`);
  const E = (s) => p.evaluate((s) => window.__E(s), s), nur = gr === 'pc' && !voll;
  if (nur) { await p.addStyleTag({ content: '#stage>*:not(#gl):not(#eveSky){visibility:hidden!important}' }); await E('introI = -1, tutShow(), 0'); }
  const feld = nur ? await p.evaluate(() => { const r = document.querySelector('#stage').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }) : undefined;
  return { p, E, zu: () => c.close(),
    // Kamera sofort setzen: x, z, Bildpunkte je Meter, Richtung, Neigung
    cam: (x, z, ppm, az, el = 28, y = 0.4) => E(`(() => { st.follow = false; Object.assign(st, { tx: ${x}, tz: ${z}, ty: ${y}, ppm: ${ppm}, el: ${el} }); ${az == null ? '' : `st.az = ${az};`} applyCam(); })()`),
    tag: (d) => E(`(() => { st.day = ${d}; refresh(true); updWeather(st.day); })()`),
    knips: async (bilder, n, ms = 900) => { await p.waitForTimeout(ms); bilder.push([n, await p.screenshot({ type: 'jpeg', quality: 88, clip: feld })]); } };
};
const geh = async (s, was, n, f) => { try { await f(); } catch (e) { mangel.push(`${was} ${n}: ${String(e.message).split('\n')[0]}`); } };

const BOGEN = {
  start: async (B) => { for (const g of Object.keys(GR)) { const s = await seite(g, '', true); await s.knips(B, g, 1500); await s.zu(); } const s = await seite('pc', 'abstrakt', true); await s.knips(B, 'abstrakt', 1500); await s.zu(); },
  jahr: async (B) => {
    const s = await seite('pc');
    for (const [n, d] of [['Januar', 20], ['April', 110], ['Juli', 200], ['Oktober', 290]]) { await s.tag(d); await s.knips(B, n); }
    const W = await s.E(`(() => { const f = (g) => { for (let d = 1; d <= 365; d++) if (g(d)) return d; return 0; }; return { Regen: f((d) => d > 60 && WX.rain[d] >= 8 && WX.tmax[d] > 8), Schnee: f((d) => WX.tmax[d] < 2 && WX.rain[d] > 3), Sturm: f((d) => WX.storm && WX.storm[d]) }; })()`);
    for (const n in W) if (W[n]) { await s.tag(W[n]); await s.knips(B, n); }
    await s.tag(200); await s.E('eveSet(true)'); await s.knips(B, 'Abend', 1500); await s.zu();
  },
  richtung: async (B) => { const s = await seite('pc'); await s.tag(190); for (const a of [0, 90, 180, 270]) { await s.E(`(() => { st.follow = false; const h = homeView(${45 + a}, 30, true); Object.assign(st, h, { az: ${45 + a}, el: 30, ty: 0.3 }); applyCam(); })()`); await s.knips(B, 'aus ' + (45 + a) + '°'); } await s.E(`(() => { const h = homeView(180, 80, true); Object.assign(st, h, { az: 180, el: 80, ty: 0 }); applyCam(); })()`); await s.knips(B, 'von oben'); await s.zu(); },
  nah: async (B) => {
    const s = await seite('pc'); await s.tag(190);
    const L = await s.E(`[['Hütte', SHED.x, SHED.z, 130], ['Kompost', GARD.heap.x, GARD.heap.z, 230], ...GARD.beds.map((b) => ['Beet ' + b.name, b.x, b.z, 190]), ...GARD.trees.map((t) => [OBST[t.art].baum, t.x, t.z, 150])]`), az = await s.E('st.az');
    for (const [n, x, z, ppm] of L) { await s.cam(x, z, ppm, az, 28, 0.8); await s.knips(B, n); } await s.zu();
  },
  moebel: async (B) => {
    const s = await seite('pc'), A = await s.E('Object.keys(DEKO_KAT)'); await s.tag(190);
    for (let i = 0; i < A.length; i += 6) { const T = A.slice(i, i + 6); await s.E(`(() => { GARD.trees = []; GARD.wald = []; GARD.beds = GARD.beds.slice(0, 1); GARD.beds[0].x = -LAWN.w / 2 + 2; GARD.deko = ${JSON.stringify(T)}.map((k, i) => ({ id: 'm' + i, k, x: (i % 3) * 2.2 - 1, z: (i > 2 ? 1.6 : -0.8), r: 0 })); applyGarden(false); })()`); await s.p.waitForTimeout(700); await s.cam(1.2, 0.4, 150, null, 32); await s.knips(B, T.join(', ')); } await s.zu();
  },
  gruen: async (B) => {
    const s = await seite('pc'); await s.tag(190); const H = await s.E('REG.hedges || []'), W = await s.E('waldArten()');
    for (let i = 0; i < H.length; i += 2) { const T = H.slice(i, i + 2).map((h) => h.k || h); await s.E(`(() => { GARD.hedges = ${JSON.stringify(T)}.map((k, i) => ({ s: ['N', 'W'][i], k, y: st.year - 5, d: 1 })); applyGarden(false); })()`); await s.knips(B, 'Hecke N, W: ' + T.join(', ')); }
    if (W.length) { await s.E(`(() => { delete GARD.hedges; GARD.trees = []; GARD.wald = ${JSON.stringify(W)}.map((k, i) => ({ id: 'W' + (i + 1), k, x: -4 + i * 3, z: 2.2, y: st.year - 12, d: 1 })); applyGarden(false); const h = homeView(null, null, true); Object.assign(st, h); applyCam(); })()`); await s.knips(B, W.join(', '), 1500); } await s.zu();
  },
  figur: async (B) => { // Zeichnung der Figur selbst: alle Ansichten, dann jeder Hut der Region auf kurzem, langem und ohne Haar
    const s = await seite('pc'); const D = await s.E(`(() => {
      const mal = (ch, pose, f, back, angle, ex) => { const c = document.createElement('canvas'); c.width = CW * 2; c.height = CH * 2; const g = c.getContext('2d'); g.fillStyle = '#d9e0cc'; g.fillRect(0, 0, c.width, c.height); g.scale(2, 2); drawChr(g, ch, pose, f, back, false, Object.assign(angle ? { angle } : {}, ex)); return c.toDataURL('image/jpeg', 0.9); }, C = st.chr, out = [];
      [['vorn', 'idle', 0, false], ['Seite', 'idle', 0, false, 's'], ['hinten', 'idle', 0, true], ['Laufen', 'walk', 1, false, 's'], ['Gießen', 'water', 0, false, 's'], ['Sitzen', 'sit', 0, false]].forEach(([n, ...a]) => out.push([n, mal(C, ...a)]));
      [['Regen', { wear: 'regen', feet: 'gummi' }], ['Kälte', { wear: 'kalt' }], ['Schnee', { wear: 'schnee', feet: 'gummi' }], ['Hitze', { wear: 'heiss' }]].forEach(([n, w]) => [['', false], [', hinten', true]].forEach(([m, b]) => out.push([n + m, mal(Object.assign({}, C, w), 'idle', 0, b)])));
      REG.pause.trinken.forEach((k) => out.push(['Pause: ' + k, mal(C, 'sit', 0, false, null, { rast: k + '|' })])); REG.pause.essen.forEach((k) => out.push(['Pause: ' + k, mal(C, 'sit', 3, false, null, { rast: '|' + k })]));
      const H = (REG.chr && REG.chr.hats || []).map((h) => (Array.isArray(h) ? h[0] : h));
      H.forEach((h) => ['glatze', 'kurz', 'lang'].forEach((hair) => [['', false], [', Seite', false, 's'], [', hinten', true]].forEach(([n, b, a]) => out.push([h + ', ' + hair + n, mal(Object.assign({}, C, { hat: h, hair }), 'idle', 0, b, a)])))); return out; })()`);
    D.forEach(([n, u]) => B.push([n, Buffer.from(u.split(',')[1], 'base64')])); await s.zu();
  },
  tiere: async (B) => {
    const s = await seite('pc'); await s.tag(190);
    for (const a of await s.E('Object.keys(REG.nutz || {}).filter((k) => NUTZ[k])')) await geh(s, 'tiere', a, async () => { await s.E(`(() => { GARD.trees = []; GARD.nutz = [sanNutzEins({ k: '${a}', x: 1, z: GEL.hof ? hofZ() + GEL.hof.d / 2 : 1.4, b: NUTZ.${a}.start[0], t: NUTZ.${a}.start[1], ex: 1, ez: -1, y: st.year - 1, d: 100, tiere: [0, 1, 2].map((i) => ({ n: 'T' + i, f: i, y: st.year - 1 })) })]; applyGarden(false); })()`); await s.cam(1, 1.2, 150, null, 30); await s.knips(B, a, 1500); });
    await s.E(`(() => { GARD.nutz = []; applyGarden(false); })()`);
    for (const a of await s.E('(REG.pets && REG.pets.arten) || []')) await geh(s, 'tiere', a, async () => { await s.E(`(() => { GARD.pets = []; CMD.petAdd('${a}'); })()`); B.push(['Haustier ' + a, Buffer.from((await s.E(`(() => { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d'); g.fillStyle = '#d9e0cc'; g.fillRect(0, 0, 512, 384); g.scale(4, 4); PETSP['${a}'].draw(g, GARD.pets[0]); return c.toDataURL('image/jpeg', 0.9); })()`)).split(',')[1], 'base64')]); }); await s.zu();
  },
  fenster: async (B) => {
    for (const g of ['pc', 'hoch']) { const s = await seite(g, '', true);
      for (const [n, f] of [['Figur', 'chrEdit()'], ['Hütte', 'shedKitDialog()'], ['Weltkarte', 'weltDialog()'], ['Gartenbuch', 'naturBuch()'], ['Ausstattung', 'dekoDialog()'], ['Hecke', 'hedgeDialog()'], ['Neues Land', 'landDialog()'], ['Bäume', 'waldDialog()'], ['Nutztiere', 'nutzDialog()'], ['Gäste', 'gastDialog()'], ['Haltbar', 'haltDialog()'], ['Speicher', 'tankDialog()'], ['Kompost', 'kompostDialog()']]) await geh(s, 'fenster', g + ' ' + n, async () => { await s.E(f + ', 0'); await s.knips(B, g + ' ' + n, 700); await s.E('zuDlg(), 0'); }); await s.zu(); }
  }
};
const bogen = async (n, B) => { // Einzelbilder mit Beschriftung auf eine Seite, zum Überblicken
  const c = await br.newContext({ viewport: { width: 1640, height: 300 } }), p = await c.newPage(), spalten = n === 'figur' ? 9 : B.length > 12 ? 4 : 3;
  await p.setContent(`<style>body{margin:8px;background:#444;color:#fff;font:15px sans-serif;display:grid;grid-template-columns:repeat(${spalten},1fr);gap:8px;align-items:start;align-content:start}figure{margin:0}img{width:100%;display:block}</style>` + B.map(([t, b]) => `<figure>${t.replace(/[<&]/g, '')}<img src="data:image/jpeg;base64,${b.toString('base64')}"></figure>`).join(''));
  await p.waitForFunction(() => [...document.images].every((i) => i.complete)); await p.screenshot({ path: path.join(ZIEL, n + '.jpg'), type: 'jpeg', quality: 85, fullPage: true }); await c.close();
};
(async () => {
  const L = wahl.length ? wahl : Object.keys(BOGEN), fremd = L.filter((n) => !BOGEN[n]); if (fremd.length) { console.error('Unbekannter Bogen: ' + fremd.join(', ') + '; es gibt ' + Object.keys(BOGEN).join(' ')); process.exit(2); }
  br = await chromium.launch(); const rest = L.slice();
  await Promise.all([0, 1, 2].map(async () => { while (rest.length) { const n = rest.shift(), B = []; try { await BOGEN[n](B); } catch (e) { mangel.push(n + ': ' + String(e.message).split('\n')[0]); } if (B.length) { await bogen(n, B); console.log(`${path.join(ZIEL, n + '.jpg')}  (${B.length} Bilder)`); } } }));
  await br.close(); if (mangel.length) console.log('\nFehler:\n  ' + [...new Set(mangel)].join('\n  ')); process.exit(mangel.length ? 1 : 0);
})();

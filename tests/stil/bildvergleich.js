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

// Option --stil NAME (nur mit „aufnehmen“): nimmt die Szenen im Stil NAME auf (Adresse ?stil=NAME) nach bildvergleich/NAME/. Das sind Bilder zum
// Ansehen (Vorher-Nachher), kein strenger Vergleich.
const SI = process.argv.indexOf('--stil'), STIL = SI > 0 ? process.argv[SI + 1] : null; if (SI > 0) process.argv.splice(SI, 2);
const COZY = !!process.env.BV_COZY; // C3-3: Szenen im Cozy-Modus (mit Gärtnerin) nach bildvergleich/<stil>-cozy/, nur zum Ansehen
const DIR = path.join(__dirname, 'bildvergleich'), REF = process.env.BV_OUT || (STIL ? path.join(DIR, STIL + (COZY ? '-cozy' : '')) : path.join(DIR, 'ref')), NEU = path.join(DIR, 'neu');
const PORT = +process.env.BV_PORT || 4173, URL = `http://localhost:${PORT}/index.html?stil=${STIL || 'klassisch'}${process.env.BV_PALETTE ? '&palette=' + process.env.BV_PALETTE : ''}`; // C3-7: BV_PALETTE=NAME nimmt mit einer Palette auf (nur zum Ansehen, mit BV_OUT)
// // C3-6: Standard des Spiels ist papier, die Referenzen (ref/) sind klassisch: ausdrücklich wählen
const ARGS = ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'];
const TOL = { kanal: 2, anteil: 0.05 }; // Abweichung über 2/255 in einem Kanal; erlaubter Anteil in Prozent
const SCHRITTE = 400, SCHRITTE_BEET = 400; // Bilder, die vor jeder Aufnahme gerechnet werden (Übergänge wie Abend und Kamerafahrt laufen aus)

// Szenen: reg = Region, jz = Jahreszeit (Tag gesucht), abend = Abendansicht, regen = Regentag, handy = Pixel 7
const SZENEN = [
  { n: 'sued-sommer', reg: 'sued', jz: 'sommer' },
  { n: 'sued-herbst', reg: 'sued', jz: 'herbst' },
  { n: 'sued-winter', reg: 'sued', jz: 'winter' },
  { n: 'sued-nacht', reg: 'sued', jz: 'sommer', abend: true },
  { n: 'sued-regen', reg: 'sued', jz: 'regen' },
  { n: 'ligurien-sommer', reg: 'lig', jz: 'sommer' },
  { n: 'japan-sommer', reg: 'jp', jz: 'sommer' },
  { n: 'sued-sommer-handy', reg: 'sued', jz: 'sommer', handy: true },
  // C2b-2: Pflanzen und Tiere. Blüte und Früchte der Bäume, Beet aus der Nähe (Pflanzen, Marienkäfer, Bienen) und
  // Paraden: alle gemalten Bilder der Tiere und Pflanzen nebeneinander (die Tiere laufen im Spiel nur zu bestimmten Zeiten)
  { n: 'sued-bluete', reg: 'sued', jz: 'tag', tag: 117 },
  { n: 'sued-obst', reg: 'sued', jz: 'tag', tag: 245 },
  { n: 'sued-beet-nah', reg: 'sued', jz: 'sommer', beet: 0 },
  { n: 'parade-tiere', reg: 'sued', jz: 'sommer', parade: 'tiere' },
  { n: 'parade-voegel', reg: 'sued', jz: 'sommer', parade: 'voegel' },
  { n: 'parade-hunde', reg: 'sued', jz: 'sommer', parade: 'hunde' },
  { n: 'parade-pflanzen', reg: 'sued', jz: 'sommer', parade: 'pflanzen' },
  // C2b-3: Figuren (alle Haut-, Haar-, Kleiderfarben, Hüte, Wetterkleidung, Posen, Werkzeuge), Schuppen je Region
  // (alle Eindeckungen, Wände, Dächer, Farben), Garten mit Teich, Hecken, Vogelscheuche, Vogelbad und Ausbauten in vier
  // Jahreszeiten, Lichterkette am Abend in drei Farben
  { n: 'parade-figuren', reg: 'sued', jz: 'sommer', parade: 'figuren' },
  { n: 'parade-bauten', reg: 'sued', jz: 'sommer', parade: 'bauten' },
  { n: 'parade-bauten-lig', reg: 'lig', jz: 'sommer', parade: 'bauten' },
  { n: 'parade-bauten-jp', reg: 'jp', jz: 'sommer', parade: 'bauten' },
  { n: 'sued-garten-fruehling', reg: 'sued', jz: 'tag', tag: 130, garten: { kind: 'natur', coat: 0, hat: 0 } },
  { n: 'sued-garten-sommer', reg: 'sued', jz: 'tag', tag: 175, garten: { kind: 'fisch', coat: 1, hat: 1 } },
  { n: 'sued-garten-herbst', reg: 'sued', jz: 'tag', tag: 288, garten: { kind: 'natur', coat: 2, hat: 2 } },
  // maske: bekannter Wackler, ungeklärt (Schrift der Ansichtsknöpfe und Pfeil am Jahresrad weichen in manchen Läufen um 7 bis 137 Pixel ab)
  { n: 'sued-garten-winter', reg: 'sued', jz: 'winter', garten: { kind: 'fisch', coat: 3, hat: 3 }, maske: [[20, 156, 520, 172], [1238, 378, 1262, 396]] },
  { n: 'sued-abend-lichter', reg: 'sued', jz: 'sommer', abend: true, garten: { kind: 'fisch', coat: 1, hat: 0, col: 'bunt', where: 'schuppen' } },
  { n: 'sued-abend-lichter-kalt', reg: 'sued', jz: 'sommer', abend: true, garten: { kind: 'natur', coat: 2, hat: 1, col: 'kalt', where: 'baum' } },
  { n: 'sued-abend-lichter-warm', reg: 'sued', jz: 'sommer', abend: true, garten: { kind: 'natur', coat: 0, hat: 2, col: 'warm', where: 'schuppen' } }
];

// ---------- Uhr, Zufall, Datum: läuft vor dem Spielcode ----------
const INIT = () => {
  let s = 123456789; // mulberry32
  window.__rc = 0; Math.random = () => { window.__rc++; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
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
  // three.js erzeugt für jedes Objekt, jede Geometrie und jedes Material eine UUID aus Math.random. Wer Teile bündelt, ändert damit
  // die Zahl der Zufallsaufrufe und verschiebt die Zufallsfolge der Spielbilder (Teich, Wetter). Darum bekommt three.js hier
  // einen eigenen Zähler für UUIDs (Textersatz in three.min.js, die Funktion ist eingefroren); der Zufall des Spiels bleibt von der Zahl der Objekte unberührt.
  await page.route(/lib\/three\.min\.js/, async (r) => {
    const res = await r.fetch(), t = (await res.text()).replace(/(function \w+\(\)\{const t=)4294967295\*Math\.random\(\)\|0,e=4294967295\*Math\.random\(\)\|0,n=4294967295\*Math\.random\(\)\|0,i=4294967295\*Math\.random\(\)\|0/, '$1(self.__u=(self.__u|0)+1)*2654435761|0,e=self.__u*40503|0,n=self.__u*69069|0,i=self.__u*1103515245|0');
    await r.fulfill({ response: res, body: t });
  });
  await page.addInitScript(INIT);
  await page.goto(URL);
  await page.waitForFunction(() => window.__api && window.__st);
  if (sz.reg !== 'sued') { // Regionswechsel lädt die Seite neu; die Uhr kommt per addInitScript wieder
    await Promise.all([page.waitForEvent('load'), page.evaluate((k) => window.__api.switchRegion(k), sz.reg)]);
    await page.waitForFunction(() => window.__api && window.__api.pkg);
  }
  await page.evaluate(() => window.__schritt(5));
  await page.waitForTimeout(1100);
  // Die Tour startet im Spiel über setTimeout(…, 900) in echter Zeit. Unter Last kommt sie nach der festen Wartezeit,
  // dann stünde die Frage „Wie möchtest du gärtnern?“ im Bild (sued-beet-nah, einmal in mehreren Läufen). Also auf sie warten.
  await page.waitForFunction(() => !document.querySelector('#tour').hidden || window.__st.tour, null, { timeout: 8000 }).catch(() => {});
  await page.evaluate(() => { const s = document.querySelector('#tourSkip'); if (s && !document.querySelector('#tour').hidden) s.click(); window.__st.speed = 0; window.__st.wAsk = 1; });
  return { ctx, page, fehler };
};

// Tag zur Jahreszeit suchen (aus dem Wetter der Region, deterministisch): Sommer mittags = Mitte Juli, Herbst = Mitte Oktober,
// Winter = Tag mit der dicksten Schneedecke, Regen = regenreichster Tag im Sommerhalbjahr (warm genug für Regen)
const tagFinden = (page, jz, tag) => page.evaluate(([jz, tag]) => window.__api.tx((o) => {
  const W = o.WX;
  if (jz === 'sommer') return 196;
  if (jz === 'tag') return tag;
  if (jz === 'herbst') return 288;
  if (jz === 'regen') { let b = 150, m = -1; for (let d = 150; d < 260; d++) if (W.tmax[d] > 12 && W.rain[d] > m) { m = W.rain[d]; b = d; } return b; }
  // Winter: Schneedecke wie im Spiel gerechnet (Schnee bei Höchstwert unter 2 Grad, Tauen ab 3 Grad)
  let best = 20, bc = -1;
  for (let d = 1; d <= 60; d++) { let c = 0; for (let q = Math.max(1, d - 40); q <= d; q++) { const t = W.tmax[q]; if (t < 2 && W.rain[q] > 0.3) c += W.rain[q]; else if (t > 3) c = Math.max(0, c - 4 * (t - 3)); } if (c > bc) { bc = c; best = d; } }
  return best;
}), [jz, tag]);

// Garten mit allem, was die Ausbauten und Dekor-Teile ins Bild bringen (nur Zustand setzen, ohne optische Wirkung der Haken)
const GARTEN = (g) => window.__api.tx((o) => {
  const A = window.__api;
  A.cmd('hedge', 'N', 'liguster'); A.cmd('hedge', 'W', 'wild'); A.cmd('hedge', 'O', 'hainbuche');
  o.GARD.hedges.forEach((H) => { H.y = o.st.year - 3; });
  A.cmd('pond', { x: 4.5, z: 3.5, size: 'mittel', kind: g.kind });
  A.cmd('bath', { x: -4, z: 4 }); A.cmd('scare', 4.5, -3.5); A.cmd('scareDress', g.coat, g.hat);
  A.cmd('ups', { bench: true, tools: true, pump: true, hahn: true, sprinkler: true, tank500: true });
  const k = JSON.parse(JSON.stringify(o.kitOf())); k.solar = 2; o.GARD.shed.kit = k;
  A.cmd('power', { on: { vork: true, drip: true, pump: true, fountain: true, lights: true, lamp: true }, lights: { where: g.where || 'schuppen', col: g.col || 'warm', timer: false } });
  o.resim(); o.st.ppm = Math.round(o.curPPM() * 0.75); // Kamera etwas weiter weg, damit Schuppen, Teich und Hecken im Bild sind
});

// Parade: alle gemalten Bilder (Canvas) in Originalgröße (Pflanzen auf ein Viertel verkleinert) auf einer Fläche über dem Spiel
const PARADE = (art) => window.__api.tx((o) => {
  const L = [], VOEGEL = /^(amsel|rotk|meise|spatz|feldsp|star|blaumeise|elster|taube|kraehe|buchfink|gruenfink|rotschw|stieglitz|moench|kleiber|specht|gimpel|bergfink|zeisig|rauchschw|mehlschw|segler)(stand|peck|fly|0|1)/; // [Canvas, Maßstab]
  const dogPoses = [['walk', 4], ['pee', 1], ['sit', 2], ['bark', 1], ['lie', 2], ['belly', 1], ['dig', 2]], catPoses = [['walk', 4], ['sit', 1], ['blink', 1], ['sleep', 2], ['dig', 2], ['belly', 2]];
  const tex = (w, h, fn) => o.hiTex(w, h, fn).image;
  if (art === 'tiere') {
    const F = window.__api.faunaTex().filter(([k]) => !VOEGEL.test(k));
    F.forEach(([k, im]) => L.push([im, 1]));
    [o.beeT, o.hogT, o.ladyT].forEach((t) => L.push([t.image, 1]));
    ['luna', 'bo', 'nala'].forEach((w) => catPoses.forEach(([p, n]) => { for (let f = 0; f < n; f++) L.push([o.catTex(w, p + f).image, 1]); }));
    Object.keys(o.CATFUR).forEach((fur) => catPoses.forEach(([p, n]) => { for (let f = 0; f < n; f++) L.push([o.petCatTex(fur, p + f).image, 1]); }));
  } else if (art === 'voegel') {
    window.__api.faunaTex().filter(([k]) => VOEGEL.test(k)).forEach(([k, im]) => L.push([im, 1]));
  } else if (art === 'hunde') {
    Object.keys(o.DOGFUR).forEach((fur) => dogPoses.forEach(([p, n]) => { for (let f = 0; f < n; f++) L.push([tex(128, 96, (g) => o.drawDog(g, { fur, ears: 'schlapp', tail: 'rute' }, p, f)), 1]); }));
    ['steh', 'schlapp'].forEach((ears) => ['ringel', 'buschig', 'stummel'].forEach((tail) => ['walk', 'sit', 'lie'].forEach((p) => L.push([tex(128, 96, (g) => o.drawDog(g, { fur: 'gefleckt', ears, tail }, p, 0)), 1]))));
  } else if (art === 'pflanzen') {
    const A = { fl: true, fr: 'r', fruit: 'red', pk: true, sd: true, pd: true, pods: true, dorm: false }, B = { fl: false, fr: 'o', fruit: 'green', pk: false, sd: false, pd: false, dorm: true }, C = {};
    const V = [[A, null], [B, null], [C, null], [A, o.BLIGHT], [A, o.PEEPAL], [A, o.DRYPAL], [A, o.NPALE]];
    Object.keys(o.SHAPES).forEach((k) => V.forEach(([oo, ov], vi) => [false, true].forEach((top) => {
      const lk = { key: 'parade' + k + vi, k, o: oo, ov, p: { k } };
      if (!top || o.TOPV[k]) L.push([o.texFor(lk, top).cv, 0.25]);
    })));
  }
  else if (art === 'figuren') {
    const D = window.__api.chrDraw, cell = (ch, pose, f, back, blink, ex) => { const c = document.createElement('canvas'); c.width = D.CW; c.height = D.CH; D.draw(c.getContext('2d'), Object.assign({}, D.CHR0, { wetter: false }, ch), pose, f || 0, !!back, !!blink, ex || {}); L.push([c, 0.5]); };
    const C = D.CHR, H = C.hair.length;
    C.skin.forEach((_, i) => cell({ skin: i, hat: 'keiner' }, 'idle', 0));
    C.hair.forEach((h, i) => C.hairC.forEach((_, j) => cell({ hair: i, hairC: j, hat: 'keiner' }, 'idle', 0, i % 2 === 1)));
    C.hat.concat(['kapuze']).forEach((t) => C.hair.forEach((_, i) => cell({ hair: i, hat: t, hairC: i % 6 }, 'idle', 0, false, i === 3)));
    C.top.forEach((_, i) => C.pattern.forEach((p) => cell({ top: i, pattern: p, hat: 'keiner' }, 'idle', 0)));
    C.pants.forEach((p) => C.pantsC.forEach((_, i) => C.boots.forEach((_b, j) => { if (j === i) cell({ pants: p, pantsC: i, boots: j, hat: 'keiner' }, 'walk', 1); })));
    C.extra.forEach((e) => [false, true].forEach((b) => cell({ extra: e, hat: 'keiner' }, 'idle', 0, b, false)));
    ['regen', 'kalt', 'schnee', 'heiss'].forEach((w) => ['gummi', 'sandale', ''].forEach((fe) => [['idle', 0], ['walk', 2], ['water', 0]].forEach(([p, f]) => cell({ wear: w, feet: fe, hat: w === 'regen' ? 'kapuze' : 'stroh' }, p, f))));
    ['idle', 'walk', 'kneel', 'water', 'basket', 'climb', 'reach', 'look', 'phone', 'scrape', 'stretch'].forEach((p) => [0, 1, 2, 3].forEach((f) => cell({ hat: f % 2 ? 'stroh' : 'kappe' }, p, f, f === 3 && p === 'walk')));
    ['dig', 'rake'].forEach((p) => [0, 1, 2, 3].forEach((f) => ['spaten', 'gabel'].forEach((t) => cell({}, p, f, false, false, { tool: t }))));
    [{ tool: 'pick' }, { tool: 'hose' }, { tool: 'kanne' }, { jacket: true }, { hold: 'schirm' }, { hold: 'push' }].forEach((ex) => ['reach', 'water', 'idle', 'walk'].forEach((p) => cell({ hat: 'sonne' }, p, 1, false, false, ex)));
    ['apfelsaft|brezel', 'wasser|radi', 'wasser|brot', 'kaffee|speck'].forEach((r) => [0, 1, 2, 3].forEach((f) => cell({ hat: 'kranz' }, 'sit', f, false, false, { rast: r })));
    ['leiter', 'spaten', 'gabel', 'rechen', 'kasten', 'vlies', 'schirm', 'maeher', 'schlauch', 'kanne'].forEach((k) => ['lean', 'carry'].forEach((m) => { const c = document.createElement('canvas'); c.width = D.CW; c.height = D.CH; D.tool(c.getContext('2d'), k, m); L.push([c, 0.5]); }));
  } else if (art === 'bauten') {
    // Schuppen: Katalog der Region durchgehen (Eindeckung, Wand, Dach, Größe, Tür, Fenster, jede Farbe), je Bau ein Bild
    const R = o.regF('shed'), kits = [], base = o.KIT0();
    const add = (m) => kits.push(o.sanKit(Object.assign({}, base, m, { col: Object.assign({}, base.col, m.col || {}) })));
    Object.keys(o.SHEDCOVER).forEach((c) => { if (R.cover.includes(c)) add({ cover: c }); });
    R.wall.forEach((w) => R.roof.forEach((r) => add({ wall: w, roof: r, cover: R.cover[(kits.length) % R.cover.length], size: Object.keys(o.SHEDSIZE)[kits.length % 3], solar: kits.length % 3 })));
    R.door.forEach((d) => add({ door: d })); R.win.forEach((w) => add({ win: w }));
    ['wall', 'roof', 'door', 'frame'].forEach((k) => (R.col[k] || []).forEach((c) => R.wall.forEach((w) => { if (w === R.wall[0] || k !== 'wall') add({ wall: w, col: { [k]: c } }); })));
    const rr = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); rr.setSize(250, 220);
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 250 / 220, 0.1, 30), G = new THREE.Group();
    sc.add(new THREE.HemisphereLight(0xffffff, 0xa89878, 0.62)); const dl = new THREE.DirectionalLight(0xfff3dc, 0.5); dl.position.set(2, 4, 3); sc.add(dl); sc.add(G);
    cam.position.set(2.1, 1.5, 3.2); cam.lookAt(0.1, 0.55, 0);
    kits.forEach((kit) => { o.shedBuild(G, kit); rr.setClearColor(0xd9e3cf, 1); rr.render(sc, cam); const c = document.createElement('canvas'); c.width = 250; c.height = 220; c.getContext('2d').drawImage(rr.domElement, 0, 0); L.push([c, 1]); });
  }
  const cv = document.createElement('canvas'), W = art === 'pflanzen' || art === 'figuren' ? 1800 : 1280; let x = 4, y = 4, rowH = 0;
  const pos = L.map(([c, s]) => { const w = Math.round(c.width * s) + 4, h = Math.round(c.height * s) + 4; if (x + w > W) { x = 4; y += rowH; rowH = 0; } const r = [x, y, w - 4, h - 4]; x += w; rowH = Math.max(rowH, h); return r; });
  cv.width = W; cv.height = y + rowH + 4; cv.id = 'parade'; cv.style.cssText = 'position:absolute;left:0;top:0;z-index:99999';
  const g = cv.getContext('2d'); g.fillStyle = '#d9e3cf'; g.fillRect(0, 0, cv.width, cv.height);
  L.forEach(([c], i) => g.drawImage(c, pos[i][0], pos[i][1], pos[i][2], pos[i][3]));
  document.body.appendChild(cv); return L.length;
});

const aufnehmen1 = async (browser, sz, datei) => {
  const { ctx, page, fehler } = await oeffnen(browser, sz);
  const tag = await tagFinden(page, sz.jz, sz.tag);
  if (sz.garten) await page.evaluate(GARTEN, sz.garten);
  await page.evaluate(([tag, abend, N]) => {
    const st = window.__st;
    st.speed = 0; st.day = tag + 0.5;
    window.__schritt(3);
    if (abend) window.__api.tx((o) => o.eveSet(true));
    window.__schritt(N);
  }, [tag, !!sz.abend, SCHRITTE]);
  if (COZY) await page.evaluate(([N, nah]) => { window.__api.uiMode('cozy'); window.__schritt(N); if (nah) { const f = window.__fig(); window.__anim({ tx: f.x, ty: 0.3, tz: f.z, ppm: 420 }); window.__schritt(N); } }, [SCHRITTE_BEET, sz.beet != null]);
  else if (sz.beet != null) { await page.evaluate(([n, N]) => { window.__api.focus(n); window.__schritt(N); }, [sz.beet, SCHRITTE_BEET]); }
  // Kamera fest: Ausgangsstand des Spiels; bei der Abendansicht fährt das Spiel selbst auf die Lichterkette (bleibt wie es ist)
  if (sz.parade) { await page.evaluate(PARADE, sz.parade); await page.locator('#parade').screenshot({ path: datei, animations: 'disabled', caret: 'hide' }); }
  else await page.screenshot({ path: datei, animations: 'disabled', caret: 'hide' });
  if (process.env.BV_INFO === '2') console.log(await page.evaluate(() => window.__api.tx((o) => {
    const G = {}; o.scene.traverse((m) => { if (!(m.isMesh || m.isSprite || m.isLine || m.isPoints)) return; let v = true, p = m; while (p) { if (!p.visible) v = false; p = p.parent; } if (!v) return;
      const par = m.parent === o.scene ? 'scene' : (m.parent.children.length + 'ch/' + (m.parent.parent === o.scene ? 'top' : 'sub'));
      const k = [m.type, m.geometry && m.geometry.type, m.geometry && m.geometry.attributes.position ? m.geometry.attributes.position.count : 0, m.material.type + (m.material.transparent ? 'T' : ''), par].join(' '); (G[k] = G[k] || { n: 0, geo: new Set(), mat: new Set() }).n++; G[k].geo.add(m.geometry && m.geometry.uuid); G[k].mat.add(m.material.uuid); });
    return Object.entries(G).sort((a, b) => b[1].n - a[1].n).slice(0, 30).map(([k, g]) => g.n + 'x geo' + g.geo.size + ' mat' + g.mat.size + ' ' + k).join('\n'); })));
  if (process.env.BV_INFO) console.log(sz.n + ' renderInfo ' + JSON.stringify(await page.evaluate(() => Object.assign({ rc: window.__rc }, window.__api.renderInfo ? window.__api.renderInfo() : {}))));
  const info = await page.evaluate(() => { const s = window.__st; return { day: s.day, year: s.year, az: s.az, el: s.el, ppm: s.ppm, rain: window.__api.tx((o) => o.wxNow.rain), snow: window.__api.tx((o) => o.wxNow.snow), cover: window.__api.tx((o) => o.wxNow.cover) }; });
  await ctx.close();
  return { tag, info, fehler };
};

// ---------- Vergleich auf Pixelebene (PNG im Browser über Canvas gelesen und geschrieben) ----------
const vergleichBild = async (cmp, a, b, maske) => cmp.evaluate(async ([a, b, tol, maske]) => {
  const laden = (u) => new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = u; });
  const daten = async (u) => { const i = await laden(u), c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return { w: i.width, h: i.height, d: g.getImageData(0, 0, i.width, i.height).data }; };
  const A = await daten(a), B = await daten(b);
  if (A.w !== B.w || A.h !== B.h) return { fehler: `Größe ${A.w}x${A.h} gegen ${B.w}x${B.h}` };
  const c = document.createElement('canvas'); c.width = A.w; c.height = A.h; const g = c.getContext('2d'), out = g.createImageData(A.w, A.h), o = out.data;
  let n = 0, nAny = 0, max = 0;
  let mk = 0;
  for (let i = 0; i < A.d.length; i += 4) {
    const px = (i / 4) % A.w, py = Math.floor(i / 4 / A.w);
    if (maske.some(([x0, y0, x1, y1]) => px >= x0 && px < x1 && py >= y0 && py < y1)) { mk++; const l = (B.d[i] + B.d[i + 1] + B.d[i + 2]) / 3 * 0.35 + 140 * 0.65 * 0.4; o[i] = o[i + 1] = o[i + 2] = l; o[i + 3] = 255; continue; }
    let m = 0; for (let k = 0; k < 3; k++) { const v = Math.abs(A.d[i + k] - B.d[i + k]); if (v > m) m = v; }
    if (m > max) max = m; if (m > 0) nAny++;
    if (m > tol) { n++; o[i] = 255; o[i + 1] = 0; o[i + 2] = 255; o[i + 3] = 255; }
    else { const l = (B.d[i] + B.d[i + 1] + B.d[i + 2]) / 3 * 0.35 + 140 * 0.65 * 0.4; o[i] = o[i + 1] = o[i + 2] = l; o[i + 3] = 255; }
  }
  g.putImageData(out, 0, 0);
  return { maskiert: mk, px: A.w * A.h, ueber: n, irgend: nAny, max, diff: c.toDataURL('image/png') };
}, [a, b, TOL.kanal, maske || []]);

const alsUrl = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');

(async () => {
  const modus = process.argv[2];
  if (!['aufnehmen', 'vergleichen'].includes(modus)) { console.error('Aufruf: node stil/bildvergleich.js aufnehmen | vergleichen'); process.exit(2); }
  const nur = process.argv[3]; // optional: nur Szenen, deren Name so beginnt
  if (STIL && modus !== 'aufnehmen') { console.error('--stil gilt nur mit aufnehmen'); process.exit(2); }
  const ziel = modus === 'aufnehmen' ? REF : NEU;
  fs.mkdirSync(ziel, { recursive: true });
  if (modus === 'vergleichen' && !nur) for (const f of fs.readdirSync(NEU)) fs.unlinkSync(path.join(NEU, f));
  let srv = null;
  if (!(await laeuft(URL))) { srv = spawn('python3', ['-m', 'http.server', String(PORT), '--directory', process.env.BV_DIR || path.join(__dirname, '..', '..', 'prototype')], { stdio: 'ignore' }); }
  let rc = 0;
  try {
    await warte(URL);
    const browser = await chromium.launch({ args: ARGS });
    const bericht = ['# Bildvergleich', '', `Toleranz: Pixel mit Abweichung über ${TOL.kanal}/255 in einem Kanal, Grenze ${TOL.anteil} %.`, '', '| Szene | Tag | Anteil über Toleranz | Pixel über Toleranz | größte Kanalabweichung | Ergebnis |', '|---|---|---|---|---|---|'];
    const cmp = modus === 'vergleichen' ? await browser.newPage() : null;
    for (const sz of SZENEN) {
      if (nur && !sz.n.startsWith(nur)) continue;
      const datei = path.join(ziel, sz.n + '.png');
      const r = await aufnehmen1(browser, sz, datei);
      let zeile;
      if (r.fehler.length) { console.error(sz.n + ': Fehler im Spiel: ' + r.fehler.join(' | ')); }
      if (modus === 'aufnehmen') { console.log(`${sz.n}: Tag ${r.tag}, Regen ${r.info.rain.toFixed(2)}, Schnee ${r.info.snow.toFixed(2)}, Decke ${r.info.cover.toFixed(2)} -> ${path.relative(process.cwd(), datei)}`); continue; }
      const ref = path.join(REF, sz.n + '.png');
      if (!fs.existsSync(ref)) { zeile = `| ${sz.n} | ${r.tag} | – | – | – | FEHLT (Referenz) |`; rc = 1; }
      else {
        const v = await vergleichBild(cmp, alsUrl(ref), alsUrl(datei), sz.maske);
        if (v.fehler) { zeile = `| ${sz.n} | ${r.tag} | – | – | – | FEHLER: ${v.fehler} |`; rc = 1; }
        else {
          const anteil = v.ueber / v.px * 100, ok = anteil <= TOL.anteil;
          if (!ok) rc = 1;
          fs.writeFileSync(path.join(NEU, sz.n + '-diff.png'), Buffer.from(v.diff.split(',')[1], 'base64'));
          zeile = `| ${sz.n} | ${r.tag} | ${anteil.toFixed(4)} % | ${v.ueber} von ${v.px} | ${v.max}/255 | ${ok ? 'ok' : 'ÜBER TOLERANZ'}${v.maskiert ? ' (' + v.maskiert + ' Pixel maskiert)' : ''} |`;
          console.log(`${sz.n}: ${anteil.toFixed(4)} % über Toleranz (${v.ueber} Pixel), größte Abweichung ${v.max}, Pixel mit Abweichung überhaupt ${v.irgend}${v.maskiert ? ', maskiert ' + v.maskiert : ''}${ok ? '' : '  <-- ÜBER TOLERANZ'}`);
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

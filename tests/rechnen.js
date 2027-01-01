// Rechentests ohne Browser: Das ganze Spiel-Skript läuft in Node, jede Prüfung bekommt eine eigene frische Kopie.
// Die Seite selbst (DOM, Leinwand, WebGL) ist eine Attrappe ohne Inhalt. Hierher gehören nur Tests, die mit window.__api
// rechnen; alles mit Klicks, Bildern, Speichern und Neuladen oder Zeitablauf braucht den Browser (helpers.js).
const fs = require('fs'), path = require('path'), vm = require('vm'), v8 = require('v8');
const TESTGARTEN = require('./testgarten.json');
const PR = () => require('./pruefregionen'); // erst bei Bedarf: die Prüfregionen lesen das Schema, und das fragt dieses Spiel hier (tools/kern.js)
// Zugriff auf alles im Gültigkeitsbereich des Spiels, nur in der Kopie für Node: window.__E('AUSDRUCK')
const MARKE = 'window.__api = {', offen = (js) => { if (js.split(MARKE).length !== 2) throw new Error('Marke nicht genau einmal gefunden: ' + MARKE); return js.replace(MARKE, () => 'window.__E = (s) => eval(s);\n' + MARKE); };
const PROTO = path.join(__dirname, '..', 'prototype');
// In einer Kopie sucht Node jedes „Math“ über das globale Objekt, das ist langsam: als feste Namen gesetzt, rechnet das Spiel gut doppelt so schnell
const GRUND = new vm.Script(['Math', 'Object', 'Array', 'Number', 'String', 'JSON', 'Map', 'Set', 'WeakMap', 'Float32Array', 'Float64Array', 'Uint8Array', 'Uint16Array', 'Int16Array', 'Int32Array', 'Symbol', 'Boolean', 'RegExp', 'Error', 'Promise', 'isFinite', 'isNaN', 'parseInt', 'parseFloat'].map((k) => 'const ' + k + ' = globalThis.' + k + ';').join('\n'));
const skripte = {}; // je Fassung: das Spiel, wie es ist, oder mit Prüfregionen
const laden = (pruef, felder) => {
  const key = pruef ? 'pruef' + JSON.stringify(felder || {}) : 'spiel';
  if (skripte[key]) return skripte[key];
  const html = fs.readFileSync(path.join(PROTO, 'index.html'), 'utf8');
  const js = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).reduce((a, b) => (b.length > a.length ? b : a), '');
  return (skripte[key] = [new vm.Script(fs.readFileSync(path.join(PROTO, 'lib', 'three.min.js'), 'utf8'), { filename: 'three.min.js' }), new vm.Script(offen(pruef ? PR().einbauen(js, felder) : js), { filename: 'spiel.js' })]);
};
// Attrappe: jede Eigenschaft ist wieder eine Attrappe, als Zahl 0, als Text leer, als Liste leer. Gesetzte Werte bleiben.
const attrappe = (fest = {}) => {
  const p = new Proxy(function () {}, {
    get: (t, k) => {
      if (k in fest) return fest[k];
      if (k === Symbol.toPrimitive) return (h) => (h === 'string' ? '' : 0);
      if (k === Symbol.iterator) return function* () {};
      if (k === 'then' || typeof k === 'symbol') return undefined;
      if (k === 'length') return 0;
      return (fest[k] = attrappe());
    },
    set: (t, k, v) => { fest[k] = v; return true; },
    has: () => true, deleteProperty: (t, k) => { delete fest[k]; return true; },
    apply: () => attrappe(), construct: () => attrappe()
  });
  return p;
};
const knoten = () => attrappe({
  clientWidth: 1280, clientHeight: 800, width: 300, height: 150, hidden: false, open: false, value: '', textContent: '', innerHTML: '', style: attrappe(), dataset: {}, children: [], childNodes: [],
  getBoundingClientRect: () => ({ left: 0, top: 0, right: 1280, bottom: 800, width: 1280, height: 800, x: 0, y: 0 }),
  querySelector: () => knoten(), querySelectorAll: () => [], closest: () => null, matches: () => false, contains: () => false, getAttribute: () => null, hasAttribute: () => false,
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, getContext: () => leinwand()
});
const leinwand = () => attrappe({
  measureText: (s) => ({ width: String(s).length * 6 }),
  getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h) }), createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h) })
});
const speicher = (start) => { const m = new Map(Object.entries(start)); return { alle: () => Object.fromEntries(m), getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, clear: () => m.clear(), key: (i) => [...m.keys()][i] || null, get length() { return m.size; } }; };
const kopie = (v) => (v === undefined ? undefined : v8.deserialize(v8.serialize(v))); // in den Bereich des Tests holen, damit toEqual vergleicht

// Uhr des Tests: Bilder und Zeitgeber laufen nur, wenn der Test sie weiterdreht (lebend, unten)
const uhr = () => {
  let jetzt = 1000, nr = 1, bilder = new Map(), wecker = new Map();
  const rufe = (f) => { if (typeof f === 'function') f(jetzt); };
  const bild = () => {
    jetzt += 1000 / 60; const B = bilder; bilder = new Map();
    [...wecker].filter(([, q]) => q.t <= jetzt).sort((a, b) => a[1].t - b[1].t).forEach(([id, q]) => { if (!wecker.has(id)) return; if (q.alle) q.t = jetzt + q.alle; else wecker.delete(id); q.f(...q.a); });
    B.forEach(rufe);
  };
  return { bild, w: {
    performance: { now: () => jetzt, mark() {}, measure() {} }, requestAnimationFrame: (f) => { bilder.set(++nr, f); return nr; }, cancelAnimationFrame: (id) => { bilder.delete(id); },
    setTimeout: (f, ms = 0, ...a) => { wecker.set(++nr, { f, a, t: jetzt + ms }); return nr; }, setInterval: (f, ms = 0, ...a) => { wecker.set(++nr, { f, a, t: jetzt + ms, alle: Math.max(ms, 1) }); return nr; },
    clearTimeout: (id) => { wecker.delete(id); }, clearInterval: (id) => { wecker.delete(id); }
  } };
};

const rechner = (opt = {}) => {
  const pruef = opt.pruef || (opt.region && PR().istPruef(opt.region)), [three, spiel] = laden(pruef, opt.felder), koerper = knoten();
  const w = {
    console: Object.assign({}, console, { error: (...a) => { throw new Error('console.error: ' + a.join(' ')); } }), performance, // wie im Browser: jede Fehlermeldung lässt den Test scheitern
    structuredClone, URL, URLSearchParams, TextEncoder, TextDecoder, Blob,
    document: attrappe({ body: koerper, documentElement: knoten(), head: knoten(), hidden: false, cookie: '', activeElement: null, createElement: () => knoten(), createElementNS: () => knoten(), createTextNode: () => knoten(), createDocumentFragment: () => knoten(), getElementById: () => knoten(), querySelector: () => knoten(), querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} }),
    navigator: { language: 'de', languages: ['de'], userAgent: 'node', maxTouchPoints: 0 }, location: { href: 'http://localhost/', search: '', hash: '', protocol: 'http:', hostname: 'localhost', pathname: '/', origin: 'http://localhost', reload() {} },
    history: attrappe(), localStorage: speicher(Object.assign(opt.region ? { 'wachstum-profil': JSON.stringify({ v: 1, reg: opt.region, st: {} }) } : {}, opt.speicher)), sessionStorage: speicher({}),
    innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => attrappe({ getPropertyValue: () => '' }),
    requestAnimationFrame: () => 0, cancelAnimationFrame() {}, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, // Zeit läuft nur, wenn der Test sie stellt
    addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, fetch: () => new Promise(() => {}),
    Image: function () { return knoten(); }, Path2D: function () { return attrappe(); }, ResizeObserver: function () { return { observe() {}, disconnect() {} }; }, MutationObserver: function () { return { observe() {}, disconnect() {} }; }, IntersectionObserver: function () { return { observe() {}, disconnect() {} }; }
  };
  const zeit = opt.uhr ? uhr() : null; if (zeit) Object.assign(w, zeit.w, { __testBild: 8 });
  if (!opt.stufen && !/"stufen":true/.test((opt.speicher || {})['wachstum-profil'] || '')) w.__testAlles = true; // wie helpers.open: alles frei, außer der Test will Stufen
  w.window = w; w.self = w; w.globalThis = w;
  if (!opt.startgarten) w.__testGarten = JSON.parse(JSON.stringify(TESTGARTEN));
  vm.createContext(w);
  if (opt.heute) vm.runInContext('{ const D = Date, T = +new D(' + JSON.stringify(opt.heute) + '); Date = class extends D { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } }; }', w); // festes Datum, damit das Wetter des Tests jedes Jahr dasselbe ist
  GRUND.runInContext(w);
  three.runInContext(w);
  w.THREE.WebGLRenderer = function () { return attrappe({ domElement: knoten(), shadowMap: attrappe(), capabilities: { isWebGL2: true, maxTextureSize: 4096, getMaxAnisotropy: () => 1 }, info: attrappe() }); };
  spiel.runInContext(w);
  w.__st0speed = w.__st.speed; // Tempo, wie es geladen wurde
  w.__st.speed = 0; w.__st.wAsk = 1; // wie helpers.open
  // evaluate wie bei Playwright: Funktion im Spiel ausführen, Argument und Ergebnis als Kopie
  // neuLaden(ändern): wie Speichern und Neuladen im Browser; ändern(garten, profil) darf den gespeicherten Stand vorher umbauen, false löscht das Profil
  const neuLaden = (aendern) => {
    const sp = w.localStorage.alle(), P = 'wachstum-profil', reg = JSON.parse(sp[P] || '{}').reg, eigen = 'wachstum-garten-' + reg, G = sp[eigen] ? eigen : 'wachstum-prototyp-v1', g = JSON.parse(sp[G]), p = JSON.parse(sp[P] || 'null');
    const r = aendern && aendern(g, p); sp[G] = JSON.stringify(g); if (r === false) delete sp[P]; else if (p) sp[P] = JSON.stringify(p);
    return rechner({ speicher: sp, pruef, felder: opt.felder, uhr: opt.uhr, heute: opt.heute, startgarten: opt.startgarten, stufen: opt.stufen });
  };
  const los = (f, arg) => { w.__arg = arg === undefined ? undefined : kopie(arg); return vm.runInContext('(' + f.toString() + ')(window.__arg)', w); };
  return { neuLaden, evaluate: async (f, arg) => kopie(await los(f, arg)), jetzt: (f, arg) => kopie(los(f, arg)), bild: zeit && zeit.bild }; // jetzt: dasselbe ohne Warten
};

// Ein laufender Garten ohne Browser: dieselben Aufrufe wie bei einer Seite (evaluate, waitForTimeout, waitForFunction, reload), nur läuft die Zeit so schnell,
// wie der Rechner kann. Für alles, was der Figur, den Tieren oder dem Wetter zusieht, ohne zu klicken oder Bilder zu prüfen. Fehler im Spiel lassen den Test scheitern.
const lebend = async (opt = {}) => {
  let r = rechner(Object.assign({ uhr: true }, opt));
  const p = {
    evaluate: (f, a) => r.evaluate(f, a),
    waitForTimeout: async (ms) => { for (let n = Math.ceil(ms / (1000 / 60)); n > 0; n--) r.bild(); },
    waitForFunction: async (f, a, { timeout = 90000 } = {}) => { for (let n = 0; n <= timeout * 0.06; n++) { if (n % 4 === 0) { const v = await r.evaluate(f, a); if (v) return v; } r.bild(); } throw new Error('Tritt in ' + timeout / 1000 + ' s Spielzeit nicht ein: ' + f); },
    reload: async () => { r = r.neuLaden(() => {}); }
  };
  const bereit = async () => { await p.waitForTimeout(300); await p.evaluate(() => { window.__E('tourI = introI = -1'); window.__st.tour = 1; }); }, neu = p.reload; p.reload = async () => { await neu(); await bereit(); }; // Tour übersprungen
  await bereit(); await p.evaluate(() => { window.__api.uiMode('plan'); }); return p; // wie helpers.open: „Planen“, die Zeit steht
};
module.exports = { rechner, lebend };

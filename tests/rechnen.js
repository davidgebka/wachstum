// Rechentests ohne Browser: Das ganze Spiel-Skript läuft in Node, jede Prüfung bekommt eine eigene frische Kopie.
// Die Seite selbst (DOM, Leinwand, WebGL) ist eine Attrappe ohne Inhalt. Hierher gehören nur Tests, die mit window.__api
// rechnen; alles mit Klicks, Bildern, Speichern und Neuladen oder Zeitablauf braucht den Browser (helpers.js).
const fs = require('fs'), path = require('path'), vm = require('vm'), v8 = require('v8');
const TESTGARTEN = require('./testgarten.json');
const PR = () => require('./pruefregionen'); // erst bei Bedarf: die Prüfregionen lesen das Schema, und das fragt dieses Spiel hier (tools/kern.js)
// Zugriff auf alles im Gültigkeitsbereich des Spiels, nur in der Kopie für Node: window.__E('AUSDRUCK')
const MARKE = 'window.__api = {', offen = (js) => { if (js.split(MARKE).length !== 2) throw new Error('Marke nicht genau einmal gefunden: ' + MARKE); return js.replace(MARKE, () => 'window.__E = (s) => eval(s);\n' + MARKE); };
const PROTO = path.join(__dirname, '..', 'prototype');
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
  clientWidth: 1280, clientHeight: 800, width: 300, height: 150, hidden: false, value: '', textContent: '', innerHTML: '', style: attrappe(), dataset: {}, children: [], childNodes: [],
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
  w.window = w; w.self = w; w.globalThis = w;
  w.__testGarten = JSON.parse(JSON.stringify(TESTGARTEN));
  vm.createContext(w);
  if (opt.heute) vm.runInContext('{ const D = Date, T = +new D(' + JSON.stringify(opt.heute) + '); Date = class extends D { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } }; }', w); // festes Datum, damit das Wetter des Tests jedes Jahr dasselbe ist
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
    return rechner({ speicher: sp, pruef, felder: opt.felder });
  };
  const los = (f, arg) => { w.__arg = arg === undefined ? undefined : kopie(arg); return vm.runInContext('(' + f.toString() + ')(window.__arg)', w); };
  return { neuLaden, evaluate: async (f, arg) => kopie(await los(f, arg)), jetzt: (f, arg) => kopie(los(f, arg)) }; // jetzt: dasselbe ohne Warten
};
module.exports = { rechner };

// Kataloge und Tabellen aus dem gebauten Spiel, für alle Prüfwerkzeuge: Gefragt wird das laufende Spiel (tests/rechnen.js, ohne Browser),
// nicht der Quelltext. So stimmen auch Einträge, die erst beim Laden dazukommen (00-katalog.js). Vorher bauen: python3 prototype/build.py
let R = null;
const spiel = () => (R = R || require('../tests/rechnen').rechner());
// Werte eines Ausdrucks im Spiel; Funktionen werden zu true, damit sich alles kopieren lässt
const wert = (s) => spiel().jetzt((s) => JSON.parse(JSON.stringify(window.__E(s), (k, v) => (typeof v === 'function' ? true : v)) || 'null'), s);
const keys = (s) => spiel().jetzt((s) => Object.keys(window.__E(s) || {}), s);
module.exports = { wert, keys };

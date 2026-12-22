#!/usr/bin/env node
// Werkzeug für den Farbtopf (prototype/src/js/00-farbtopf.js), Erklärung in docs/stil/palette.md
//   node tools/palette.js                    Bericht: welche Region nutzt was, zu ähnliche Farben, unbenutzte Farben
//   node tools/palette.js --set holz=#7a4a2c Wert ändern (mehrere möglich); der alte Wert kommt nach TOPF_FRUEHER, damit Spielstände mitziehen
//   node tools/palette.js --check            nur prüfen (läuft auch in tests/check-regions.js)
const fs = require('fs'), path = require('path'), vm = require('vm');
const JS = path.join(__dirname, '..', 'prototype', 'src', 'js'), DATEI = path.join(JS, '00-farbtopf.js');
const lade = () => vm.runInNewContext(fs.readFileSync(DATEI, 'utf8') + '\n({ TOPF, HAUT, TOPF_FRUEHER, TOPF_ERSATZ, UEBERDRUCK })');
// Diese Dateien tragen eigene, abgeschlossene Farbtabellen (Stil „klassisch“, Paletten zum Ausprobieren, Tierbilder) und dürfen Werte enthalten
const EIGEN = /^(00-farbtopf|00-stil|00[a-l]-|00o-|85l-)/;
const HEX = /#[0-9a-fA-F]{6}\b/g;
const lab = (h) => { // CIELAB, für Abstände, wie das Auge sie sieht
  const n = parseInt(h.slice(1), 16), l = [16, 8, 0].map((s) => { const v = ((n >> s) & 255) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), x = f((0.4124 * l[0] + 0.3576 * l[1] + 0.1805 * l[2]) / 0.95047), y = f(0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]), z = f((0.0193 * l[0] + 0.1192 * l[1] + 0.9505 * l[2]) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
const abstand = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
const code = (f) => fs.readFileSync(path.join(JS, f), 'utf8').split('\n').map((z) => z.replace(/(^|\s)\/\/.*$/, ''));
const pruefe = () => {
  const { TOPF, HAUT, TOPF_FRUEHER, TOPF_ERSATZ } = lade(), fehler = [], namen = Object.keys(TOPF), wert = {};
  namen.forEach((n) => { const h = TOPF[n]; if (!/^#[0-9a-f]{6}$/.test(h)) fehler.push(`Farbtopf: ${n} braucht einen Wert wie #8c5432 (klein geschrieben)`); if (wert[h]) fehler.push(`Farbtopf: ${n} und ${wert[h]} haben denselben Wert ${h}`); wert[h] = n; });
  if (HAUT.length !== 6 || new Set(HAUT).size !== 6) fehler.push('Farbtopf: sechs verschiedene Hauttöne erwartet');
  Object.entries(TOPF_FRUEHER).forEach(([h, n]) => { if (!TOPF[n]) fehler.push(`Farbtopf: TOPF_FRUEHER ${h} nennt unbekannte Farbe ${n}`); });
  Object.entries(TOPF_ERSATZ).forEach(([n, s]) => [n, ...s.split(' ')].forEach((x) => { if (!TOPF[x]) fehler.push(`Farbtopf: TOPF_ERSATZ nennt unbekannte Farbe ${x}`); }));
  fs.readdirSync(JS).filter((f) => f.endsWith('.js') && f !== '00-farbtopf.js').forEach((f) => code(f).forEach((z, i) => {
    for (const m of z.matchAll(/\bTOPF\.(\w+)/g)) if (!TOPF[m[1]]) fehler.push(`${f}:${i + 1}: unbekannte Topffarbe ${m[1]}`);
    if (!EIGEN.test(f)) (z.match(HEX) || []).forEach((h) => { const n = wert[h.toLowerCase()]; if (n) fehler.push(`${f}:${i + 1}: ${h} bitte als TOPF.${n} schreiben`); else if (/^15-region-/.test(f)) fehler.push(`${f}:${i + 1}: ${h} ist nicht im Farbtopf (off-palette hex)`); });
  }));
  return { fehler, anzahl: namen.length };
};
const setze = (paare) => {
  let s = fs.readFileSync(DATEI, 'utf8'); const { TOPF } = lade();
  paare.forEach((p) => {
    const [n, roh] = p.split('='), h = (roh || '').toLowerCase(); if (!TOPF[n] || !/^#[0-9a-f]{6}$/.test(h)) throw new Error(`Nicht verstanden: ${p}. Beispiel: holz=#7a4a2c`); const alt = TOPF[n]; if (alt === h) return;
    const a = s.indexOf('const TOPF = {'), e = s.indexOf('};', a); s = s.slice(0, a) + s.slice(a, e).replace(new RegExp(`\\b${n}: '#[0-9a-f]{6}'`), `${n}: '${h}'`) + s.slice(e);
    s = s.replace(new RegExp(`^  '(${h}|${alt})': '\\w+',\\n`, 'gm'), '').replace('const TOPF_FRUEHER = {\n', `const TOPF_FRUEHER = {\n  '${alt}': '${n}',\n`); TOPF[n] = h; console.log(`${n}: ${alt} -> ${h}`);
  });
  fs.writeFileSync(DATEI, s);
};
const bericht = () => {
  const { TOPF } = lade(), R = require('./region-schema.js').loadRegions(), reg = Object.keys(R).filter((k) => R[k].farben), namen = Object.keys(TOPF);
  console.log('Farbe'.padEnd(14) + 'Wert'.padEnd(10) + reg.map((k) => k.padEnd(7)).join('') + 'im Code');
  const alles = fs.readdirSync(JS).filter((f) => f !== '00-farbtopf.js' && f.endsWith('.js')).map((f) => code(f).join('\n')).join('\n');
  namen.forEach((n) => console.log(n.padEnd(14) + TOPF[n].padEnd(10) + reg.map((k) => (R[k].farben.liste.includes(n) ? 'ja' : '·').padEnd(7)).join('') + (alles.match(new RegExp(`(TOPF|topf|FT|F|T)\\.${n}\\b`, 'g')) || []).length));
  const nah = (L) => { const o = []; L.forEach((a, i) => L.slice(i + 1).forEach((b) => { const d = abstand(TOPF[a], TOPF[b]); if (d < 18) o.push(`${a}/${b} ${d.toFixed(0)}`); })); return o.join(', ') || 'keine'; };
  console.log('\nLeicht zu verwechseln (Abstand unter 18):'); reg.forEach((k) => console.log(`  ${k}: ${nah(R[k].farben.liste)}`)); console.log(`  ganzer Topf: ${nah(namen)}`);
  console.log(`\nIn keiner Region: ${namen.filter((n) => !reg.some((k) => R[k].farben.liste.includes(n))).join(', ') || 'keine'}`);
};
module.exports = { pruefe, lade, abstand };
if (require.main === module) {
  const a = process.argv.slice(2);
  try { if (a[0] === '--set') setze(a.slice(1)); else if (a[0] !== '--check') bericht(); } catch (e) { console.error(e.message); process.exit(1); }
  const P = pruefe(); P.fehler.forEach((f) => console.error('FEHLER ' + f)); if (P.fehler.length) process.exit(1); if (a[0]) console.log('Farbtopf in Ordnung.' + (a[0] === '--set' ? ' Jetzt: python3 prototype/build.py' : ''));
}

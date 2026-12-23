#!/usr/bin/env node
// Stand einer Region: node tools/region-stand.js <k>   (Ablauf: docs/regionen/ABLAUF.md)
// 1. Verdrahtung außerhalb des Pakets, 2. offene Felder, 3. Tiefe gegenüber den ausgearbeiteten Regionen (ohne Süddeutschland),
// 4. Stellen im Code, die eine andere Region beim Namen kennen, diese aber nicht (dort greift still der Rückfall auf Süddeutschland).
// Ende mit Fehler, solange etwas aus 1 oder 2 fehlt. Was in 3 unter dem Maß liegt, braucht einen Grund im Steckbrief; 4 geht man einzeln durch.
const fs = require('fs'), path = require('path');
const schema = require('./region-schema');
const JS = path.join(__dirname, '..', 'prototype', 'src', 'js'), read = (f) => fs.readFileSync(path.join(JS, f), 'utf8');
const k = process.argv[2]; if (!/^[a-z]{2,8}$/.test(k || '')) { console.error('Aufruf: node tools/region-stand.js <k>, z. B. is'); process.exit(2); }
const R = schema.loadRegions(), P = R[k], live = Object.keys(R).filter((q) => q !== 'sued' && !R[q].wip);
let fehlt = 0, wenig = 0; const zeile = (ok, t) => { if (!ok) fehlt++; console.log(`  ${ok ? 'ok  ' : 'FEHLT'} ${t}`); };

console.log(`[${k}] ${P ? P.n + (P.wip ? ' (im Bau)' : ' (spielbar)') : 'noch kein Paket'}\n\n1. Verdrahtung`);
const locs = [...read('40-simulation.js').matchAll(/(\w+): \{ n: '[^']*', lat: [^}]*?reg: '(\w+)'/g)].filter((m) => m[2] === k).map((m) => m[1]);
zeile(k === 'sued' || locs.length, `Standorte in LOCS (40-simulation.js, nur hinten anhängen): ${locs.join(', ') || 'keiner'}`);
zeile(!P || k === 'sued' || locs.includes(P.loc0), `loc0 gehört zu dieser Region: ${P ? P.loc0 : '–'}`);
const welt = (read('85n-weltkarte.js').match(new RegExp(`\\{ k: '${k}'[^\\n]*?status: '(\\w+)'`)) || [])[1];
zeile(welt && (welt === 'gebaut') === !!(P && !P.wip), `Weltkarte (85n-weltkarte.js): ${welt || 'kein Eintrag'}`);

console.log('\n2. Paket');
if (!P) zeile(false, `15-region-${k}.js`);
else { const c = schema.checkRegion(k, P, R.sued), L = [...c.err, ...c.offen]; L.forEach((t) => zeile(false, t)); if (!L.length) zeile(true, 'alle Felder nach Schema'); }

console.log(`\n3. Tiefe (Maß: der kleinste Wert von ${live.join(', ')})`);
const n = (v) => (Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.keys(v).length : 0);
const MASS = {
  'Kulturen': (r) => n(r.crops), 'davon nicht in Süddeutschland': (r) => (r === R.sued ? null : n((r.crops || []).filter((x) => !R.sued.crops.includes(x)))),
  'Obstarten': (r) => n(r.trees), 'davon nicht in Süddeutschland ': (r) => (r === R.sued ? null : n((r.trees || []).filter((x) => !R.sued.trees.includes(x)))),
  'Bäume ohne Obst': (r) => n(r.wald), 'Hecken': (r) => n(r.hedges), 'Unkrautarten': (r) => n((r.unkraut || {}).arten),
  'Vögel': (r) => n(r.birds), 'Vogelstimmen': (r) => n(r.birdCalls), 'Wildtiere nach Rolle': (r) => n(r.fauna), 'wilder Gast': (r) => (r.wild ? 1 : 0), 'Nachbarskatzen': (r) => n(r.cats), 'Nutztierarten': (r) => n(r.nutz),
  'Namen der Figur': (r) => n((r.names || {}).figur), 'Gesten': (r) => n(r.gesten), 'Pausensprüche': (r) => n((r.pause || {}).sprueche), 'Essen und Trinken': (r) => n((r.pause || {}).essen) + n((r.pause || {}).trinken),
  'Ausstattung mit eigenem Namen': (r) => (r === R.sued ? null : n(r.deko)), 'Haltbar machen': (r) => n((r.haltbar || {}).sachen), 'Umgebungsgeräusche': (r) => n(r.amb),
  'Rezepte': (r) => (r === R.sued ? null : n(r.recipes)), 'Ziele': (r) => (r === R.sued ? null : n(r.goals)), 'Kapitel': (r) => (r === R.sued ? null : n(r.chapters)),
  'Sprüche insgesamt': (r) => (r === R.sued ? null : Object.values(r.say || {}).reduce((s, v) => s + (Array.isArray(v) ? v.length : 1), 0)), 'Schritte der Einführung': (r) => n(r.intro)
};
for (const [t, f] of Object.entries(MASS)) {
  const w = live.map((q) => f(R[q])).filter((v) => v != null), min = Math.min(...w), eigen = P && P !== R.sued ? f(P) : P ? f(P) : 0;
  if (eigen == null) continue; if (eigen < min) wenig++; console.log(`  ${eigen >= min ? 'ok  ' : 'WENIG'} ${t.trim()}: ${eigen} (Maß ${min})`);
}

console.log('\n4. Stellen, die andere Regionen kennen, diese nicht');
const andere = Object.keys(R).filter((q) => q !== k && q !== 'sued').join('|'), such = new RegExp(`(?:^|[\\s{(,])(?:${andere}): |'(?:${andere})'`), da = new RegExp(`\\b${k}: |'${k}'`), F = {};
fs.readdirSync(JS).filter((f) => f.endsWith('.js') && !f.startsWith('15-region-')).sort().forEach((f) => {
  const Z = read(f).split('\n').map((z) => (/ lat: .* reg: '/.test(z) ? '' : z.replace(/(^|\s)\/\/.*$/, '')));
  Z.forEach((z, i) => { if (such.test(z) && !Z.slice(Math.max(0, i - 3), i + 4).some((q) => da.test(q))) (F[f] = F[f] || []).push(i + 1); });
});
Object.entries(F).forEach(([f, L]) => console.log(`  ${f}: Zeile ${L.join(', ')}`)); if (!n(F)) console.log('  keine');
console.log(`\n${fehlt} offen, ${wenig} unter dem Maß, ${n(F)} Dateien zum Durchgehen`);
process.exit(fehlt ? 1 : 0);

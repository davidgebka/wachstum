#!/usr/bin/env node
// Validator für Regionspakete (docs/regionen/REGELWERK.md, Felder in tools/region-schema.js)
// Prüft für jede spielbare Region (`wip: false`), dass Flora, Fauna, Klima, Pause, Klang,
// Rezepte, Ziele, Labels, Einführung und Sprechblasen vollständig und fehlerfrei verdrahtet sind.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const schema = require('../tools/region-schema');

const ROOT = path.resolve(__dirname, '..');
const JS_DIR = path.join(ROOT, 'prototype', 'src', 'js');
const read = (f) => fs.readFileSync(path.join(JS_DIR, f), 'utf8');
const CSS_DIR = path.join(ROOT, 'prototype', 'src', 'css'), cssDateien = fs.readdirSync(CSS_DIR).filter((x) => x.endsWith('.css')).sort().map((f) => [f, fs.readFileSync(path.join(CSS_DIR, f), 'utf8')]), cssAlles = cssDateien.map((x) => x[1]).join('\n');

const fail = [];
const ok = (msg) => console.log('  OK ', msg);
const bad = (msg) => { fail.push(msg); console.error('  ERR', msg); };

// 0. Keine Reste einer Zusammenführung in Quellen und Werkzeugen
[...fs.readdirSync(JS_DIR).map((f) => path.join(JS_DIR, f)), ...fs.readdirSync(path.join(ROOT, 'tools')).map((f) => path.join(ROOT, 'tools', f))].forEach((f) => { if (fs.statSync(f).isFile() && /^(<{7}|>{7}) /m.test(fs.readFileSync(f, 'utf8'))) bad(`${path.basename(f)}: Konfliktmarken einer Zusammenführung`); });

// 1. Kompilierte index.html Syntax prüfen
const html = fs.readFileSync(path.join(ROOT, 'prototype', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const mainJs = scripts.reduce((a, b) => (b.length > a.length ? b : a), '');
try {
  new vm.Script(mainJs, { filename: 'prototype/index.html' });
  ok(`Compiled JS syntax valid (${mainJs.length} bytes)`);
} catch (e) {
  bad(`Compiled JS syntax error: ${e.message}`);
}

// 2. Kern-Tabellen aus dem gebauten Spiel (tools/kern.js)
const { wert, keys } = require('../tools/kern'), menge = (...s) => new Set(s.flatMap((q) => keys(q)));
const WARE = Object.fromEntries(Object.entries(wert('NWARE')).map(([k, w]) => [k, w.art])); // Waren der Nutztiere: Kennung → Tierart
const sayKeys = keys('SAYS').filter((k) => k !== 'rast');
const ambKeys = menge('AMBK'), musvKeys = menge('MUSV'), callkKeys = menge('CALLK'), rastKeys = menge('RASTDRAW'), birdDrawKeys = menge('BIRDX'), obstKeys = menge('OBST'), cropKeys = menge('CROP');
const obstK = new Set(wert('Object.keys(OBST).map((k) => OBST[k].k)')); // Kurzzeichen des Obsts im Erntekorb
const airKeys = new Set(['rauchschw', 'mehlschw', 'segler']);
// Farben des Stils; neue Einträge bringen ihre Farbe selbst mit (NEU, 00-katalog.js)
const farbe = (ort) => new Set([...keys(`STYLE.stil.${ort}`), ...keys('NEU').filter((k) => wert('NEU')[k].farben && wert('NEU')[k].farben[ort])]);
const voegelF = farbe('getier.voegel'), katzenF = farbe('getier.katzenfelle').add('willy');
for (const k of cropKeys) if (!wert(`KULTKEY.test(${JSON.stringify(k)}) && ${JSON.stringify(k)}.length === 1`)) bad(`crop '${k}': Schlüssel ist nicht genau ein Buchstabe`);

// Unbekannte Farbrollen (@Name) malt der Stil in grellem Pink: in keiner Farbtabelle darf eine stehen
for (const p of wert(`(() => { const o = [], S = new Set(), f = (x, p) => { if (typeof x === 'string') { if (x.toLowerCase() === '#ff00ff') o.push(p); } else if (x && typeof x === 'object' && !S.has(x)) { S.add(x); Object.keys(x).forEach((k) => f(x[k], p + '.' + k)); } }; Object.keys(STYLE.stil).forEach((k) => { if (typeof STYLE.stil[k] === 'object') f(STYLE.g(k), k); }); return o; })()`)) bad(`unknown colour role: ${p}`);

// Pflanzenbilder: jede Kultur braucht Seitenansicht und Draufsicht, und nur Farbrollen, die es in der Palette gibt.
// (Fehlt die Draufsicht, stürzt das Spiel beim ersten Bild ab: Feigenkaktus, 21.12.)
const pflBild = read('55-pflanzenbild.js') + read('28i-dauer.js') + read('28j-form.js') + fs.readdirSync(JS_DIR).filter((f) => /^00-neu-/.test(f)).map(read).join('\n');
const pflRollen = menge('STYLE.stil.pflanzen.pal', 'STYLE.stil.pflanzen.pal2');
const seiteKeys = menge('SHAPES'), obenKeys = menge('TOPV');
for (const c of cropKeys) {
  for (const t of ['LD', 'FAM', 'COL', 'PFLBUCH']) if (!menge(t).has(c)) bad(`crop '${c}' missing in ${t}`);
  if (!menge('YLD', 'NOHARV').has(c)) bad(`crop '${c}' missing in YLD (or NOHARV)`);
  if (!seiteKeys.has(c)) bad(`crop '${c}' missing in SHAPES (side view)`);
  if (!obenKeys.has(c)) bad(`crop '${c}' missing in TOPV (top view)`);
}
for (const m of pflBild.matchAll(/\bm\.[FLS]\('(\w+)'/g)) if (!pflRollen.has(m[1])) bad(`plant drawing uses unknown colour role '${m[1]}'`);
ok(`Plant drawings: ${seiteKeys.size} side views, ${obenKeys.size} top views, ${pflRollen.size} colour roles`);

// 3. Regionen aufbauen (wie im Spiel)
const REGIONS = schema.loadRegions();
if (Object.keys(REGIONS).length < 2) bad('Validator failed to load REGIONS');
console.log(`\nChecking regions: ${Object.keys(REGIONS).join(', ')}`);

if (schema.docStale()) bad('docs/regionen/REGELWERK.md: Feldtabelle veraltet, bitte node tools/region-schema.js --doc');
// Globale Mechanik kennt keine Region: Dateien 20 bis 49 fragen nur Paketfelder und Schalter, nie den Schlüssel
fs.readdirSync(JS_DIR).filter((f) => /^(2[0-9]|3[1-9]|4[0-9])/.test(f)).forEach((f) => { if (/\bREGK\b/.test(read(f).replace(/\/\/.*$/gm, ''))) bad(`${f}: globale Mechanik fragt nach einer Region (REGK); Feld oder Schalter im Paket nutzen`); });

for (const [k, R] of Object.entries(REGIONS)) {
  console.log(`\n[${k}] ${R.n} (wip=${!!R.wip})`);
  // Für alle Regionen (auch wip): eigene Palette darf nicht überschrieben werden
  if (k !== 'sued' && !R.ownLook) bad(`${k}: missing ownLook: true`);
  else ok(`${k}: ownLook=${!!R.ownLook}`);

  const c = schema.checkRegion(k, R, REGIONS.sued);
  c.err.forEach((e) => bad(`${k}: ${e}`));
  if (!c.err.length) ok(`${k}: Schema`);
  if (c.offen.length) console.log(`  ..  ${k}: offen: ${c.offen.join(', ')}`);

  if (R.wip) continue; // Strenge Vollständigkeitsprüfung nur für spielbare Regionen

  if (!R.gardenName) bad(`${k}: missing gardenName`);
  if (!Array.isArray(R.trees) || R.trees.length === 1) bad(`${k}: missing/too few trees`);
  else R.trees.forEach((t) => { if (!obstKeys.has(t)) bad(`${k}: unknown tree '${t}'`); });

  if (!Array.isArray(R.crops) || R.crops.length < 10) bad(`${k}: missing/too few crops`);
  else R.crops.forEach((c) => {
    if (!cropKeys.has(c)) bad(`${k}: unknown crop '${c}'`);
    if (!R.win || !R.win[c]) bad(`${k}: missing win window for crop '${c}'`);
  });

  if (!Array.isArray(R.birds) || R.birds.length < 15) bad(`${k}: birds list too small (${R.birds ? R.birds.length : 0})`);
  else {
    R.birds.forEach((b) => {
      if (!airKeys.has(b.k)) {
        if (!birdDrawKeys.has(b.k)) bad(`${k}: bird '${b.k}' missing in BIRDX`);
        if (!voegelF.has(b.k)) bad(`${k}: bird '${b.k}' has no colours (getier.voegel)`);
      }
    });
    if (!R.birds.some((b) => (b.ro || []).includes('laus'))) bad(`${k}: no bird with role 'laus'`);
    if (!R.birds.some((b) => (b.ro || []).includes('wurm'))) bad(`${k}: no bird with role 'wurm'`);
    ok(`${k}: ${R.birds.length} valid birds with sprites & roles`);
  }

  if (!R.fauna || !(R.fauna.schnecke || (R.grund || {}).igel)) bad(`${k}: missing fauna.schnecke`); // ohne Schneckenfresser sagt grund.igel, warum
  (R.cats || []).forEach((c) => {
    if (!katzenF.has(c.id)) bad(`${k}: cat '${c.id}' has no coat (getier.katzenfelle)`);
  });
  ok(`${k}: ${(R.cats || []).length} cats with coats`);

  // Pause & RASTDRAW
  if (!R.pause || !R.pause.essen || !R.pause.trinken) bad(`${k}: incomplete pause config`);
  else {
    [...R.pause.essen, ...R.pause.trinken].forEach((ic) => {
      if (!rastKeys.has(ic)) bad(`${k}: pause icon '${ic}' missing in RASTDRAW`);
    });
    ok(`${k}: pause icons valid (${[...R.pause.essen, ...R.pause.trinken].join(', ')})`);
  }

  // Ambience & AMBK
  if (!Array.isArray(R.amb) || !R.amb.length) bad(`${k}: empty amb array`);
  else {
    R.amb.forEach((a) => { if (!ambKeys.has(a.k)) bad(`${k}: unknown amb synth '${a.k}'`); });
    ok(`${k}: amb valid (${R.amb.map((a) => a.k).join(', ')})`);
  }

  // Regional music (MUSV) & birdCalls (CALLK)
  if (!R.music || !musvKeys.has(R.music.voice) || !Array.isArray(R.music.scale) || R.music.scale.length !== 7 || !Array.isArray(R.music.penta) || R.music.penta.length < 4 || !Array.isArray(R.music.progs) || !R.music.progs.length) {
    bad(`${k}: missing or invalid REG.music`);
  } else {
    ok(`${k}: music valid (voice=${R.music.voice}, scale=${R.music.scale.join(',')}, penta=${R.music.penta.join(',')})`);
  }
  // Weisen: genau acht Takte, sonst verrutscht die Begleitung
  ((R.music || {}).weisen || []).forEach((w) => { const z = w.m.replace(/\|/g, ' ').trim().split(/\s+/), n = (R.music.takt === 6 ? 6 : 8) * 8; if (z.length !== n || z.some((x) => !/^(\d+|[.-])$/.test(x))) bad(`${k}: Weise „${w.n}“ hat ${z.length} statt ${n} Stellen oder unbekannte Zeichen`); });
  if (!R.music || (R.music.weisen || []).length < 3) bad(`${k}: braucht mindestens drei eigene Weisen (REG.music.weisen)`);
  if (!Array.isArray(R.birdCalls) || R.birdCalls.length < 4) bad(`${k}: missing/too few birdCalls`);
  else {
    R.birdCalls.forEach((c) => {
      const ck = typeof c === 'string' ? c : c.k;
      if (!callkKeys.has(ck)) bad(`${k}: unknown birdCall synth '${ck}'`);
    });
    ok(`${k}: birdCalls valid (${R.birdCalls.map((c) => (typeof c === 'string' ? c : c.k)).join(', ')})`);
  }

  // Labels (Regenspeicher und Kompost prüft das Schema)
  if (!R.labels || !R.labels.tank) bad(`${k}: missing REG.labels.tank`);

  // Non-sued regions: full localization checks
  if (k !== 'sued') {
    if (!(R.intro || []).length) bad(`${k}: missing REG.intro`);
    if (typeof R.g0 !== 'function') bad(`${k}: missing g0()`);
    else {
      const g0 = R.g0();
      if (!g0.shed || !Number.isFinite(g0.shed.x) || !Number.isFinite(g0.shed.z)) bad(`${k}: g0() missing valid shed { x, z }`);
      if (!g0.heap || !Number.isFinite(g0.heap.x) || !Number.isFinite(g0.heap.z)) bad(`${k}: g0() missing valid heap { x, z }`);
      if (!g0.loc || !g0.name) bad(`${k}: g0() missing loc or name`);
      if (!Array.isArray(g0.paths) || g0.paths.some((p) => !Array.isArray(p) || p.length !== 4 || !p.every(Number.isFinite))) bad(`${k}: g0().paths must be [x, z, w, d] tuples`);
      if (!Array.isArray(g0.deko)) bad(`${k}: g0() has no deko list (an empty one is a decision, a missing one is a gap)`);
      g0.trees.forEach((t) => { if (!obstKeys.has(t.art)) bad(`${k}: g0 tree unknown art '${t.art}'`); });
      g0.beds.forEach((b) => {
        if (!b.name || !b.type) bad(`${k}: g0 bed '${b.id}' missing name or type`);
        b.rows.forEach((row) => [...row].forEach((ch) => {
          if (ch !== '.' && !cropKeys.has(ch)) bad(`${k}: g0 bed '${b.id}' unknown crop '${ch}'`);
        }));
      });
      ok(`${k}: g0() layout, trees (${g0.trees.map((t) => t.art).join(', ')}), and ${g0.beds.length} beds valid`);
    }
    if (Array.isArray(R.recipes)) { // Anzahl und Anleitungen prüft das Schema
      R.recipes.forEach(([id, , ing]) => Object.keys(ing).forEach((ck) => {
        if (!cropKeys.has(ck) && !obstK.has(ck) && !(R.haltbar && R.haltbar.sachen.some((s) => 'h:' + s.id === ck)) && !(ck.startsWith('n:') && R.nutz && R.nutz[WARE[ck.slice(2)]])) bad(`${k}: recipe '${id}' uses unknown crop '${ck}'`);
      }));
      ok(`${k}: ${R.recipes.length} recipes valid`);
    }
    if (!Array.isArray(R.goals) || R.goals.length < 10) bad(`${k}: fewer than 10 regional goals`);
    else {
      const gids = new Set(R.goals.map((g) => g[0]));
      ['korbT', 'folge', 'fleiss'].forEach((req) => { if (!gids.has(req)) bad(`${k}: goals missing HATGOAL id '${req}'`); });
      if (Array.isArray(R.chapters)) R.chapters.forEach(([nm, ids]) => ids.forEach((id) => { if (!gids.has(id)) bad(`${k}: chapter '${nm}' references missing goal '${id}'`); }));
      gids.forEach((id) => { if (!id.startsWith('nt_') && !mainJs.includes(`goal('${id}')`)) bad(`${k}: goal '${id}' is never granted`); });
      ok(`${k}: ${R.goals.length} regional goals valid`);
    }
    { // Pflanzen-Transfer: jede fremde Kultur und jeder fremde Baum hat Fenster oder Grund; was passt, hat einen Namen in der Landessprache
      const gast = R.gaeste || {}, fremd = new Set(Object.keys(REGIONS).filter((q) => q !== k && !REGIONS[q].wip).flatMap((q) => [...REGIONS[q].crops, ...REGIONS[q].trees]).filter((x) => !R.crops.includes(x) && !R.trees.includes(x)));
      const ohne = [...fremd].filter((x) => gast[x] == null), imBau = new Set(Object.keys(REGIONS).filter((q) => q !== k && REGIONS[q].wip).flatMap((q) => [...REGIONS[q].crops, ...REGIONS[q].trees])), zuviel = Object.keys(gast).filter((x) => !fremd.has(x) && !imBau.has(x)), stumm = R.cropNames ? Object.keys(gast).filter((x) => typeof gast[x] !== 'string' && (!R.cropNames[x] || (x.length > 2 && !R.treeSay[x]))) : [];
      if (ohne.length || zuviel.length || stumm.length) bad(`${k}: gaeste incomplete (missing: ${ohne}, unknown: ${zuviel}, no local name: ${stumm})`);
    }
    if (!R.chr || !R.chr.def) bad(`${k}: missing chr.def standard regional outfit`);
    if (k !== 'sued') {
      const noMood = ['dry', 'cold', 'bloom', 'heavy', 'sick', 'ripe', 'dense'].filter((m) => !R.treeMoodLine || !R.treeMoodLine[m]), noTree = (R.trees || []).filter((a) => !R.treeSay || !R.treeSay[a]);
      if (noMood.length || noTree.length || !R.bedSay) bad(`${k}: speech for trees/beds incomplete (treeMoodLine: ${noMood}, treeSay: ${noTree}, bedSay: ${!!R.bedSay})`);
    }
    const missingSay = sayKeys.filter((sk) => !R.say || !R.say[sk]);
    if (missingSay.length) bad(`${k}: missing say keys: ${missingSay.join(', ')}`);
    else ok(`${k}: 100% SAYS coverage (${sayKeys.length}/${sayKeys.length} + rast from pause)`);
    const mlKeys = keys('MOODLINE'), missML = mlKeys.filter((mk) => !R.moodLine || !R.moodLine[mk]);
    if (missML.length) bad(`${k}: missing moodLine keys: ${missML.join(', ')}`);
    else ok(`${k}: 100% moodLine coverage (${mlKeys.length}/${mlKeys.length})`);
  }
}

// 4. Weltkarten-Status (WELT_REG) muss zu REGIONS[k].wip passen
const weltSrc = read('85n-weltkarte.js');
const weltStatuses = Object.fromEntries(
  [...weltSrc.matchAll(/\{\s*k:\s*'([a-z]+)'[^\n]*?status:\s*'([a-z]+)'/g)].map((m) => [m[1], m[2]])
);
const weltNamen = Object.fromEntries([...weltSrc.matchAll(/\{ k: '([a-z]+)', local: '([^']+)', de: '([^']+)', land: '([^']+)'/g)].map((m) => [m[1], m[3]]));
Object.keys(weltStatuses).forEach((k) => { if (!weltNamen[k]) bad(`${k}: WELT_REG needs local, de (region) and land`); });
for (const [k, R] of Object.entries(REGIONS)) {
  if (!R.wip && weltNamen[k] !== R.n) bad(`${k}: name '${R.n}' differs from the world map ('${weltNamen[k]}')`);
  if (!R.wip && weltStatuses[k] !== 'gebaut') {
    bad(`${k}: live region has WELT_REG status '${weltStatuses[k] || 'missing'}' (expected 'gebaut')`);
  }
}

// 5. Keine hartkodierten deutschen figDo()-Strings und kein rohes st.year in UI-Texten
for (const f of fs.readdirSync(JS_DIR).filter((x) => x.endsWith('.js'))) {
  read(f).split('\n').forEach((ln, i) => {
    if (/\bfigDo\([^)]*['"][A-ZÄÖÜ]/.test(ln)) bad(`Hardcoded German figDo in ${f}:${i + 1}: ${ln.trim()}`);
    // Sprechblasen nur aus dem Paket: kein fester Satz in say(…) oder in line: … (sayV('…') || 'Satz' bleibt als Rückfall erlaubt)
    if (f !== '86-tagebuch.js' && /(^|[^.\w])say\((?!sayV)[^)]*['"`][A-ZÄÖÜ][a-zäöü]+ /.test(ln)) bad(`Hardcoded speech in ${f}:${i + 1}: ${ln.trim().slice(0, 160)}`);
    if (/FIG\.queue = \{[^}]*line: (?!sayV)[^}]*' ?,/.test(ln)) bad(`Hardcoded FIG line in ${f}:${i + 1}: ${ln.trim().slice(0, 160)}`);
    // Anzeigejahr muss über jahrT(st.year) laufen (Spieletest 11, #139); ausgenommen ICS-Kalenderexport
    if (/^[89]/.test(f) && !/ICS-Datei|jahrT\(/.test(ln) && /['"][A-ZÄÖÜ][^'"]*['"]\s*\+\s*st\.year\b/.test(ln)) bad(`Raw st.year in UI text (use jahrT(st.year)) in ${f}:${i + 1}: ${ln.trim().slice(0, 140)}`);
  });
}

// Farbwerte stehen nur im Farbtopf (00-farbtopf.js); Pakete und Kataloge nennen sie beim Namen (tools/palette.js)
{
  const P = require('../tools/palette.js').pruefe(); P.fehler.forEach((f) => { fail.push(f); console.error('  ERR ' + f); });
  if (!P.fehler.length) console.log(`  OK  Farbtopf: ${P.anzahl} Farben, keine festen Topffarben außerhalb`);
}

// Jeder Waldbaum in WALD braucht eine Kronenform in WALDKRONE (60b-wald-bild.js)
{
  const wb = read('60b-wald-bild.js'), m = wb.match(/const WALDKRONE = \{([\s\S]*?)\n\};/), wk = new Set([...(m ? m[1] : '').matchAll(/^\s*([a-z0-9_]+):/gm)].map((x) => x[1])), fehlt = keys('WALD').filter((k) => !wk.has(k));
  if (fehlt.length) bad(`WALDKRONE missing WALD entries: ${fehlt.join(', ')}`);
  else ok(`WALDKRONE covers all ${keys('WALD').length} WALD trees`);
}

// Jeder Wildpilz (PILZ_ARTEN), Zuchtpilz, Gartentier (TIER_ARTEN) und Nutztier (NUTZ) braucht vollständige Daten, gültige Farben & ein eigenes Gartenbuch-Bild
{
  const pilze = wert('PILZ_ARTEN'), tiere = wert('TIER_ARTEN'), topf = new Set(keys('TOPF'));
  const pilzCrops = wert("Object.keys(FAM).filter(k => FAM[k] === 'Pilze')"), nutzKeys = keys('NUTZ');
  const tierBild = read('66c-getier-neu.js') + read('67g-pferde.js') + read('85u9-pferde.js'), naturbuch = read('88c-naturbuch.js'), n0 = fail.length;
  const pilzIds = new Set(pilze.map((p) => p.id)), tierIds = new Set(tiere.map((t) => t.id));
  pilze.forEach((p) => {
    if (!p.id || !p.n || !p.l || !p.t) bad(`PILZ_ARTEN '${p.id || '?'}' missing id/n/l/t`);
    if (!topf.has(p.hut) || !topf.has(p.stiel)) bad(`PILZ_ARTEN '${p.id}' uses unknown TOPF colour (hut=${p.hut}, stiel=${p.stiel})`);
    if (p.tupf && !topf.has(p.tupf)) bad(`PILZ_ARTEN '${p.id}' uses unknown TOPF tupf colour (${p.tupf})`);
    if (!naturbuch.includes(`id === '${p.id}'`)) bad(`PILZ_ARTEN '${p.id}' missing dedicated SVG in nbPilzSvg (88c-naturbuch.js)`);
  });
  pilzCrops.forEach((k) => {
    if (!naturbuch.includes(`id === '${k}'`)) bad(`Pilze crop '${k}' missing dedicated SVG in nbPilzSvg (88c-naturbuch.js)`);
  });
  tiere.forEach((t) => {
    if (!t.id || !t.n || !t.l || !t.t) bad(`TIER_ARTEN '${t.id || '?'}' missing id/n/l/t`);
    if (!tierBild.includes(`'${t.id}'`) && !tierBild.includes(`"${t.id}"`)) bad(`TIER_ARTEN '${t.id}' missing garden sprite in 66c-getier-neu.js`);
    if (!naturbuch.includes(`${t.id}:`)) bad(`TIER_ARTEN '${t.id}' missing dedicated SVG in nbTierSvg (88c-naturbuch.js)`);
  });
  nutzKeys.forEach((nk) => {
    if (!naturbuch.includes(`${nk}:`)) bad(`NUTZ '${nk}' missing dedicated SVG in nbTierSvg (88c-naturbuch.js)`);
  });
  for (const [rk, R] of Object.entries(REGIONS)) {
    (R.pilze || []).forEach((id) => { if (!pilzIds.has(id)) bad(`${rk}: unknown REG.pilze id '${id}'`); });
    (R.tiere || []).forEach((id) => { if (!tierIds.has(id)) bad(`${rk}: unknown REG.tiere id '${id}'`); });
  }
  if (fail.length === n0) ok(`PILZ_ARTEN (${pilze.length}), Pilze crops (${pilzCrops.length}), TIER_ARTEN (${tiere.length}) & NUTZ (${nutzKeys.length}) have dedicated Gartenbuch SVGs`);
}

// Kein Code außerhalb der Pakete kennt eine Region beim Namen (Etappe Y3): Was anders aussieht oder wirkt, steht als Feld im Paket oder als Form
// in einem Katalog. Ausgenommen sind die Weltkarte, das Feld reg der Standorte und Süddeutschland als Grundlage, von der alle erben.
{
  const JS = fs.readdirSync(JS_DIR).filter((f) => f.endsWith('.js') && !f.startsWith('15-region-') && f !== '85n-weltkarte.js'), K = Object.keys(REGIONS).filter((k) => k !== 'sued').join('|');
  const GRUND = ['12-profil.js', '12c-figuren.js', '15-region.js', '15b-regionspalette.js', '30-garten.js', '40-simulation.js'];
  const re = new RegExp(`(?:^|[\\s{(,])(?:${K}): |['"\`](?:${K})['"\`]`), sued = /(?:^|[\s{(,])sued: |['"`]sued['"`]|REGIONS\.sued/, n0 = fail.length;
  JS.forEach((f) => read(f).split('\n').forEach((z, i) => {
    const c = z.replace(/(^|\s)\/\/.*$/, ''); if (/ lat: .* reg: '/.test(z)) return;
    if (re.test(c)) bad(`Region beim Namen in ${f}:${i + 1}: ${z.trim().slice(0, 140)}`);
    if (sued.test(c) && !GRUND.includes(f)) bad(`Süddeutschland beim Namen in ${f}:${i + 1}: ${z.trim().slice(0, 140)}`);
  }));
  if (fail.length === n0) ok('Regionsnamen nur in den Paketen');
}

// Oberfläche (docs/stil/oberflaeche.md): Regeln nennen Rollen und Maße beim Namen, keine Farbwerte und keine eigenen Größen
{
  const html = fs.readFileSync(path.join(JS_DIR, '..', 'shell.html'), 'utf8'), roh = cssAlles, js = fs.readdirSync(JS_DIR).filter((x) => x.endsWith('.js')).map(read).join('\n');
  const druck = roh.replace(/@media print\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/, ''), css = druck.replace(/\/\*[\s\S]*?\*\//g, '').replace(/:root[^{]*\{[^}]*\}/g, '').replace(/url\("[^"]*"\)/g, '');
  let n = 0; const mangel = (r, was) => { n++; bad(`src/css: ${was}: ${r.trim().slice(0, 130)}`); };
  for (const [r, sel, b] of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    if (!/#eveSky|stage\.eve/.test(sel) && /#[0-9a-f]{3,8}\b/i.test(b.replace(/mask-image:[^;]*/g, ''))) mangel(r, 'fester Farbwert statt Rolle');
    for (const [, px] of b.matchAll(/font-size:\s*([\d.]+)px/g)) if (+px > 0 && +px < 27) mangel(r, 'Schriftgröße statt --s-…');
    if (/var\(--frame\)/.test(b) || (/box-shadow:/.test(b) && /var\(--sh\)/.test(b))) mangel(r, 'kein Rand und kein Schatten: Fläche (--flaeche, --karte, --knopf) nehmen');
    if (/border-radius:[^;]*\dpx/.test(b)) mangel(r, 'Ecke statt --e-…');
    if (/font-weight:\s*(?!400|600|800)\d/.test(b)) mangel(r, 'Schriftstärke nur 400, 600, 800');
    if (/var\(--acc(-ink)?\)/.test(b)) mangel(r, 'Akzent nur über eine Rolle (--haupt, --weg, --eilt, --fokus)');
  }
  const da = new Set([...(roh + js).matchAll(/(--[a-z][\w-]*)['"]?\s*[:,]/g)].map((m) => m[1]).concat([...html.matchAll(/style="(--[\w-]+)/g)].map((m) => m[1])));
  for (const v of new Set([...css.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]))) if (!da.has(v)) mangel(v, 'Variable gibt es nicht');
  if (!n) ok('Oberfläche: Rollen und Maße beim Namen');
}

// Styling je Bauteil (prototype/src/css): ein Abschnitt „/* Name */“ je Bauteil, erst was immer gilt, dann jede Bedingung höchstens einmal; kein Selektor zweimal unter derselben Bedingung
{
  const n0 = fail.length, MEDIEN = ['(hover:hover)', '(pointer:coarse)', '(max-width:820px) and (max-aspect-ratio:5/4)', '(min-width:821px),(min-aspect-ratio:5/4)', '(min-width:821px)', '(min-width:900px)', '(min-width:900px) and (min-height:560px)', '(min-width:1100px) and (min-height:501px)', '(max-height:500px) and (min-aspect-ratio:5/4)', '(max-height:499px) and (min-width:560px)', '(max-width:900px)', 'not all and (max-width:820px) and (max-aspect-ratio:5/4)', '(max-width:700px)', '(max-width:600px)', '(max-width:520px)', '(max-width:380px)', '(prefers-reduced-motion:reduce)', '(prefers-reduced-transparency:reduce)', 'print'], wo = new Map(), namen = new Map();
  for (const [f, t] of cssDateien) t.split(/^(?=\/\* )/m).slice(1).forEach((teil) => {
    const name = f + ', ' + teil.slice(3, 60).split(/[:*]/)[0].trim(), da = new Set(); let media = '';
    if (namen.has(name)) bad(`Styling: „${name}“ gibt es zweimal`); namen.set(name, 1);
    for (const z of teil.split('\n')) {
      const m = z.match(/^@media (.*)\{$/); if (m) { media = m[1]; if (!MEDIEN.includes(media)) bad(`Styling: ${name}: neue Bedingung „${media}“; eine vorhandene nehmen (docs/stil/oberflaeche.md)`); if (da.has(media)) bad(`Styling: ${name}: „${media}“ steht zweimal`); da.add(media); continue; }
      if (z === '}') { media = ''; continue; }
      const r = z.match(/^ ?([^@/{][^{]*)\{/); if (!r) { if (z.trim() && !/^(\/\*|@keyframes)/.test(z)) bad(`Styling: ${name}: eine Regel je Zeile: ${z.slice(0, 80)}`); continue; }
      if (!media && da.size) bad(`Styling: ${name}: „${r[1].slice(0, 60)}“ steht hinter einer Bedingung, gehört davor`);
      const k = media + '|' + r[1]; if (wo.has(k)) bad(`Styling: „${r[1].slice(0, 80)}“ zweimal: ${wo.get(k)} und ${name}`); wo.set(k, name);
    }
  });
  if (fail.length === n0) ok(`Styling: ${namen.size} Bauteile, jedes an einer Stelle`);
}

// Beetregel (28j-form.js): Was auf einem Beet nicht geht, steht nur in FORM[…].ohne. Einzelabfragen einer Form gehören zu ihrem Bild und ihrer Rechnung.
{
  const n0 = fail.length, darf = ['28j-form.js', '29t-treibhaus.js', '59c-form-bild.js', '85x-form.js'];
  fs.readdirSync(JS_DIR).filter((f) => !darf.includes(f)).forEach((f) => { if (/ohneErde|form\.k === '/.test(read(f))) bad(`${f}: fragt nach einer einzelnen Beetform; stattdessen bedKann(b, 'handgriff') und FORM[…].ohne`); });
  if (fail.length === n0) ok('Beetregel steht an einer Stelle');
}

// Figureneditor (00n1-puppe-teile.js ↔ 50-zustand.js ↔ 83-cozy.js): kein gezeichnetes PUP_KAT-Teil darf still aus CHR, labels oder CHRTAB fallen
{
  const n0 = fail.length;
  const K = require(path.join(__dirname, '..', 'tools', 'kern.js'));
  const labels = K.wert('PUP_KAT.labels');
  const map = { hair: 'hair', beard: 'beard', glasses: 'glasses', hat: 'hat', top: 'topArt', over: 'over', face: 'face', pattern: 'pattern', bottom: 'pants', boots: 'bootArt', extra: 'extra' };
  const ausserhalb = { hat: new Set(['woll', 'stirnband', 'sugegasa', 'kapuze']), top: new Set(['regen', 'winter', 'zweiteiler']) };
  for (const [pk, ck] of Object.entries(map)) {
    const pks = K.keys(`PUP_KAT.${pk}.items`), cks = K.wert(`CHR.${ck}`), skip = ausserhalb[pk] || new Set();
    pks.filter((v) => !skip.has(v) && !cks.includes(v)).forEach((v) => bad(`Figureneditor: PUP_KAT.${pk}.${v} fehlt in CHR.${ck}`));
    [...new Set([...pks, ...cks])].filter((v) => !labels[v]).forEach((v) => bad(`Figureneditor: Label fehlt in PUP_KAT.labels für ${pk}.${v}`));
  }
  const chrtab = K.wert('CHRTAB');
  chrtab.forEach(([, , rows]) => rows.forEach(([k, , , order]) => {
    if (!Array.isArray(order)) return;
    const len = K.wert(`CHR.${k}`).length;
    for (let i = 0; i < len; i++) if (!order.includes(i)) bad(`Figureneditor: CHRTAB-Reihenfolge für ${k} lässt Index ${i} weg`);
  }));
  if (fail.length === n0) ok('Figureneditor: alle PUP_KAT-Teile, Labels und CHRTAB-Indizes vollständig');
}

// Gartenbuch-Vollständigkeit & Rundung (88c-naturbuch.js / 85s-haltbar.js): jedes Bild liefert echte Formen, kleine Mengen werden exakt angezeigt
{
  const n0 = fail.length;
  const K = require(path.join(__dirname, '..', 'tools', 'kern.js'));
  const res = K.wert(`(() => {
    const out = [], shape = /<(path|circle|ellipse|rect|polygon)\\b/;
    const chk = (lbl, s) => { if (!s || !s.includes('<svg') || !shape.test(s)) out.push(lbl); };
    PILZ_ARTEN.forEach((p) => chk('PILZ:' + p.id, nbPilzSvg(p.id, '', '', 0, true)));
    Object.keys(CROP).filter((c) => FAM[c] === 'Pilze').forEach((k) => chk('CROP_PILZ:' + k, nbPilzSvg(k, '', '', 0, true)));
    TIER_ARTEN.forEach((a) => chk('TIER:' + a.id, nbTierSvg(a.id, true)));
    Object.keys(NUTZ).forEach((nk) => chk('NUTZ:' + nk, nbTierSvg(nk, true)));
    TIERBUCH.forEach(([n]) => chk('TIERBUCH:' + n, nbTierSvg(n.toLowerCase(), true)));
    Object.entries(REGIONS).forEach(([rk, r]) => {
      if (r.wild) chk('WILD:' + rk + ':' + r.wild.n, nbTierSvg(r.wild.n.toLowerCase(), true));
      if (r.haltbar && Array.isArray(r.haltbar.sachen)) {
        r.haltbar.sachen.forEach((s) => {
          if (s.k && s.kg >= 0.2) {
            const shown = parseFloat(kg(s.kg).replace(',', '.'));
            if (shown > s.kg + 0.001 && s.kg < 0.2) out.push('RUNDUNG:' + rk + ':' + s.id);
          }
          if (s.k && s.kg < 0.2 && typeof haltKg !== 'function') out.push('RUNDUNG:haltKg fehlt für ' + rk + ':' + s.id);
        });
      }
    });
    Object.keys(CROP).forEach((k) => { if (!PFLBUCH[k]) out.push('PFLBUCH:CROP:' + k); });
    Object.keys(OBST).forEach((k) => { if (!PFLBUCH[k]) out.push('PFLBUCH:OBST:' + k); });
    Object.keys(WALD).forEach((k) => { if (!PFLBUCH[k]) out.push('PFLBUCH:WALD:' + k); });
    return out;
  })()`);
  res.forEach((m) => bad('Gartenbuch/Rundung: ' + m));
  if (fail.length === n0) ok('Gartenbuch & Rundung: alle SVGs mit Formen, alle PFLBUCH-Einträge und haltKg vorhanden');
}

// Enzyklopädie-Guard (213): Pflichtfelder (.l, .t, Mindestlänge), Wildpilz-Warnhinweise und Vogeltexte in allen Live-Regionen
{
  const n0 = fail.length;
  const K = require(path.join(__dirname, '..', 'tools', 'kern.js'));
  const res = K.wert(`(() => {
    const out = [];
    Object.entries(PFLBUCH).forEach(([k, v]) => {
      if (!v || !String(v.l || '').trim()) out.push('PFLBUCH:' + k + ' ohne .l');
      if (!v || String(v.t || '').trim().length < 40) out.push('PFLBUCH:' + k + ' Text < 40 Zeichen');
    });
    PILZ_ARTEN.forEach((p) => {
      if (!p.n || !p.l || !p.t) out.push('PILZ_ARTEN:' + p.id + ' Pflichtfeld fehlt');
      if (!p.warn || String(p.warn).trim().length < 20) out.push('PILZ_ARTEN:' + p.id + ' ohne warn');
    });
    TIER_ARTEN.forEach((a) => {
      if (!a.n || !a.l || String(a.t || '').trim().length < 40) out.push('TIER_ARTEN:' + a.id + ' unvollständig');
    });
    Object.entries(REGIONS).forEach(([rk, r]) => {
      if (r.wip || !Array.isArray(r.birds)) return;
      r.birds.forEach((b) => {
        if (!b.n || String(b.t || '').trim().length < 25) out.push('BIRD:' + rk + ':' + b.k + ' ohne Namen/Text');
      });
    });
    return out;
  })()`);
  res.forEach((m) => bad('Enzyklopädie: ' + m));
  if (fail.length === n0) ok('Enzyklopädie: PFLBUCH, PILZ_ARTEN (inkl. warn), TIER_ARTEN und alle regionalen Vogeltexte vollständig');
}

// 203-Guard: keine unerwünschten Text- oder Kasten-Umrisse (strokeRect, strokeText, text-stroke)
{
  const n0 = fail.length;
  const styles = cssAlles;
  if (/(?:-webkit-)?text-stroke\s*:/.test(styles)) bad('203-Guard: text-stroke in src/css gefunden');
  for (const f of fs.readdirSync(JS_DIR).filter((x) => x.endsWith('.js') && x !== '85z5-wandbild.js')) { // Wandbild-Entwurf auf Leinwand, keine UI
    const t = read(f);
    if (/\bstrokeText\s*\(/.test(t)) bad(`203-Guard: strokeText in ${f}`);
  }
  if (fail.length === n0) ok('203-Guard: kein text-stroke / strokeText in UI');
}

// 204-Guard: keine doppelten Top-Level const/let in JS und !important-Obergrenze in src/css
{
  const n0 = fail.length;
  const decls = new Map();
  for (const f of fs.readdirSync(JS_DIR).filter((x) => x.endsWith('.js')).sort()) {
    const t = read(f);
    for (const m of t.matchAll(/^(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=/gm)) {
      const k = m[1];
      if (!decls.has(k)) decls.set(k, []);
      decls.get(k).push(f);
    }
  }
  for (const [k, files] of decls) {
    if (files.length > 1) bad(`204-Guard: doppeltes Top-Level const/let "${k}" in ${files.join(', ')}`);
  }
  const styles = cssAlles;
  const imp = (styles.match(/!important/g) || []).length;
  if (imp > 34) bad(`204-Guard: !important in src/css gestiegen (${imp} > 34)`);
  if (fail.length === n0) ok(`204-Guard: 0 doppelte Top-Level const/let, !important=${imp}/34`);
}

// 7. Jeder Name, den das Programm benutzt, muss es auch geben (ein „typeof X !== 'undefined'“ verdeckt Tippfehler sonst für immer), und jeder Name,
// den es gibt, muss benutzt werden. NURTEST: lesen nur Tests und Werkzeuge (tools/kern.js, tests/rechnen.js)
{
  const { Linter } = require('eslint'), globals = require('globals'), zeilen = [], woher = [], NURTEST = ['KULTKEY', 'WELTGEGEND', 'BEDTUN', 'fehltHier'];
  for (const f of fs.readdirSync(JS_DIR).filter((x) => x.endsWith('.js')).sort()) read(f).split('\n').forEach((l, i) => { zeilen.push(l); woher.push(`${f}:${i + 1}`); });
  const funde = new Linter().verify(`(() => { const $ = null, INFO = null;${zeilen.join('\n')}\n})();`, { languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: { ...globals.browser, THREE: 'readonly' } }, rules: { 'no-undef': ['error', { typeof: true }], 'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none', varsIgnorePattern: `^(\\$|INFO|_.*|${NURTEST.join('|')})$` }], 'no-dupe-keys': 'error' } });
  funde.forEach((m) => bad(`${woher[m.line - 1]}: ${m.message}`));
  if (!funde.length) ok('Namen: alles, was das Programm benutzt, gibt es auch, und alles wird benutzt');
}

// 8. Zeichen: jedes genau einmal in 12e-zeichen.js, × ‹ › + − in Knöpfen gezeichnet, und jede Handlung im Menü eines Dings hat ihr Zeichen
{
  const n0 = fail.length, { Linter } = require('eslint'), shell = fs.readFileSync(path.join(ROOT, 'prototype', 'src', 'shell.html'), 'utf8');
  const Z = wert("({ zeichen: Object.keys(ZEICHEN), ding: Object.keys(DINGZ).concat(DINGW.map((w) => w[0]), NURZ.map((w) => w[0]), WORTZ.map((w) => w[0]), Object.keys(TUNZ)), ids: Object.values(DINGZ).join(' ').split(' '), wort: DINGW.map((w) => w[1].source + '/' + w[1].flags) })");
  Z.ding.filter((n) => !Z.zeichen.includes(n)).forEach((n) => bad(`Zeichen: „${n}“ gibt es nicht in ZEICHEN`));
  Z.ids.filter((n, i) => Z.ids.indexOf(n) !== i).forEach((n) => bad(`Zeichen: Kennung „${n}“ steht doppelt in DINGZ`));
  const wort = Z.wort.map((w) => new RegExp(w.slice(0, w.lastIndexOf('/')), w.slice(w.lastIndexOf('/') + 1)));
  const quellen = fs.readdirSync(JS_DIR).filter((x) => x.endsWith('.js')).map((f) => [f, read(f)]).concat([['shell.html', shell]]);
  for (const [f, t] of quellen) {
    if (f !== '12e-zeichen.js' && /<svg[^>]*viewBox="0 0 24 24"[^>]*stroke="currentColor"/.test(t)) bad(`Zeichen: ${f} zeichnet eins selbst statt zeichen('name')`);
    for (const m of t.matchAll(/<button[^<]*>\s*([×‹›+−↑↩✓])\s*</g)) bad(`Zeichen: ${f} schreibt „${m[1]}“ in einen Knopf statt zeichen('name')`);
    for (const m of t.matchAll(/(?<![\w.])zeichen\('(\w+)'/g)) if (!Z.zeichen.includes(m[1])) bad(`Zeichen: „${m[1]}“ in ${f} gibt es nicht`);
    if (!/OBJX|const objDef|Menue = |knoepfe: \(/.test(t)) continue;
    // Menüeinträge [Kennung, Wort, an, Grund] in def(), objDef und …Acts: ohne Kennung in DINGZ muss jedes Wort auf DINGW passen (Wörter aus Paketen prüft knoepfe.spec.js: dingZ meldet Unbekanntes als Fehler)
    const regel = { create: (c) => ({ ArrayExpression(n) {
      const [a, b] = n.elements; if (n.elements.length < 2 || n.elements.length > 4 || !a || !b || a.type !== 'Literal' || typeof a.value !== 'string' || !/^\w+$/.test(a.value)) return;
      const drin = c.sourceCode.getAncestors(n).some((p) => (p.type === 'Property' && ['a', 'def', 'knoepfe'].includes(p.key.name)) || (p.type === 'VariableDeclarator' && /^(objDef|\w+Acts|\w+Menue)$/.test(p.id.name || '')));
      if (!drin || Z.ids.includes(a.value)) return;
      const q = c.sourceCode.getText(b), woerter = [...q.matchAll(/'((?:[^'\\]|\\.)*[a-zäöü]{3}(?:[^'\\]|\\.)*)'/g)].map((m) => m[1]).filter((w) => /^[A-ZÄÖÜ]| /.test(w));
      if (woerter.some((w) => !wort.some((re) => re.test(w)))) c.report({ node: n, message: `kein Zeichen für „${a.value}“: ${q.slice(0, 80)}` });
    } }) };
    new Linter().verify(t, { plugins: { z: { rules: { r: regel } } }, rules: { 'z/r': 'error' }, languageOptions: { ecmaVersion: 2023, sourceType: 'script' } }).filter((m) => m.ruleId === 'z/r').forEach((m) => bad(`Zeichen: ${f}:${m.line} ${m.message}`));
  }
  if (fail.length === n0) ok(`Zeichen: ${Z.zeichen.length}, jedes einmal im Code, und jede Handlung im Menü hat eins`);
}

// 9. Werkzeug: Zufall kommt aus zufall() in 00-werkzeug.js, runde Ecken aus rundWeg/fR. Ausnahmen: rnd (Stand wird von außen gesetzt) und kroneRnd (teilt anders, alte Kronen bleiben gleich)
{
  const n0 = fail.length, DARF = { '00-werkzeug.js': 1, '01-formen.js': 1 };
  for (const f of fs.readdirSync(JS_DIR).filter((x) => x.endsWith('.js'))) {
    const t = read(f); if ((t.match(/\/ 2147483647/g) || []).length > (DARF[f] || 0)) bad(`Werkzeug: ${f} baut einen eigenen Zufall statt zufall(Startwert)`);
    if (f !== '00-werkzeug.js' && /arcTo\(x \+ w, y, x \+ w, y \+ h, r\)/.test(t)) bad(`Werkzeug: ${f} zeichnet ein Rechteck mit runden Ecken selbst statt rundWeg oder fR`);
  }
  if (fail.length === n0) ok('Werkzeug: Zufall und runde Ecken kommen aus 00-werkzeug.js');
}

if (fail.length) {
  console.error(`\nFAILED (${fail.length} issue(s))`);
  process.exit(1);
}
console.log('\nALL REGION CHECKS PASSED!');

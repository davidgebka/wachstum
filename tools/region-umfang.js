#!/usr/bin/env node
// Wiederholbare Erhebung: Umfang und Komplexität aller Regionen (Spieletest 14, Punkt 205).
// Nutzt tools/kern.js, fragt also das gebaute Spiel selbst ab (vorher: python3 prototype/build.py).
// Aufruf:
//   node tools/region-umfang.js          -> kompakte Tabelle + Lücken-Übersicht
//   node tools/region-umfang.js --json   -> vollständiges JSON für Vergleiche

const K = require('./kern.js');
const asJson = process.argv.includes('--json');

const data = K.wert(`(() => {
  const keys = Object.keys(REGIONS);
  const toArr = (v) => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.keys(v) : []);
  const idOf = (x) => (x && typeof x === 'object') ? (x.id || x.k || x.n || JSON.stringify(x)) : String(x);

  const split = (map) => {
    const freq = {};
    for (const r of keys) {
      const uniqR = [...new Set(toArr(map[r]).map(idOf))];
      for (const x of uniqR) freq[x] = (freq[x] || 0) + 1;
    }
    const out = {};
    for (const r of keys) {
      const s = [...new Set(toArr(map[r]).map(idOf))];
      const nur = s.filter((x) => freq[x] === 1).length;
      out[r] = { ges: s.length, nur, gem: s.length - nur };
    }
    return out;
  };

  const countNotes = (mStr) => {
    const toks = String(mStr || '').replace(/\\|/g, ' ').trim().split(/\\s+/).filter(Boolean);
    const notes = toks.filter((t) => /^\\d+$/.test(t));
    return { notes: notes.length, pitches: new Set(notes).size, tokens: toks.length };
  };

  const crops = {}, trees = {}, hedges = {}, birds = {}, cats = {}, fauna = {};
  const goals = {}, recipes = {}, amb = {}, calls = {}, farben = {}, pilzWild = {}, dekoMap = {};
  const meta = {}, music = {};

  const dekoAll = typeof DEKO_KAT === 'object' ? Object.keys(DEKO_KAT) : [];
  const pilzAll = typeof PILZ_ARTEN !== 'undefined' && Array.isArray(PILZ_ARTEN) ? PILZ_ARTEN : [];
  const tierAll = typeof TIER_ARTEN !== 'undefined' && Array.isArray(TIER_ARTEN) ? TIER_ARTEN : [];
  const planKeys = typeof PLAN === 'object' ? Object.keys(PLAN) : [];
  const zuchtPilze = planKeys.filter((k) => {
    const nm = (typeof NM2 === 'object' && NM2[k]) ? NM2[k] : '';
    return /shiitake|auster|champignon|maitake|huitlacoche|pilz/i.test(k + ' ' + nm);
  });

  for (const r of keys) {
    const R = REGIONS[r] || {};
    const jahr = R.jahr || 2020;
    crops[r] = toArr(R.crops).length ? toArr(R.crops) : planKeys;
    trees[r] = toArr(R.trees);
    hedges[r] = toArr(R.hedges);
    birds[r] = toArr(R.birds).map((b) => (b && typeof b === 'object' ? (b.k || b.id || b.n) : b));
    cats[r] = toArr(R.cats).map((c) => (c && typeof c === 'object' ? (c.k || c.id || c.n) : c));
    fauna[r] = toArr(R.fauna);
    goals[r] = toArr(R.goals);
    recipes[r] = toArr(R.recipes);
    amb[r] = toArr(R.amb);
    calls[r] = toArr(R.birdCalls);
    farben[r] = toArr(R.farben);
    pilzWild[r] = Array.isArray(R.pilze) ? R.pilze : [];
    dekoMap[r] = dekoAll.filter((k) => {
      const D = DEKO_KAT[k];
      if (!D) return false;
      const z = (typeof ZEIT === 'object' && ZEIT['deko:' + k] != null) ? ZEIT['deko:' + k] : 0;
      if (z > jahr) return false;
      if (Array.isArray(R.dekoNur) && !R.dekoNur.includes(k)) return false;
      if (Array.isArray(D.reg) && !D.reg.includes(r)) return false;
      if (Array.isArray(D.nicht) && D.nicht.includes(r)) return false;
      return true;
    });

    const m = R.music || {};
    const weisen = Array.isArray(m.weisen) ? m.weisen : [];
    let notes = 0, pitchMax = 0, tokens = 0;
    const pitchSet = new Set();
    for (const w of weisen) {
      const cn = countNotes(w.m);
      notes += cn.notes;
      tokens += cn.tokens;
      if (cn.pitches > pitchMax) pitchMax = cn.pitches;
      String(w.m || '').replace(/\\|/g, ' ').trim().split(/\\s+/).filter((t) => /^\\d+$/.test(t)).forEach((t) => pitchSet.add(t));
    }
    const progs = Array.isArray(m.progs) ? m.progs.length : 0;
    const chordsUniq = new Set((Array.isArray(m.progs) ? m.progs : []).flat()).size;
    music[r] = {
      voice: m.voice || 'classic',
      takt: m.takt || 8,
      zweit: m.zweit != null ? 1 : 0,
      weisen: weisen.length,
      progs,
      chordsUniq,
      notes,
      tokens,
      pitches: pitchSet.size,
      amb: toArr(R.amb).length,
      calls: toArr(R.birdCalls).length,
      score: weisen.length * 3 + progs * 2 + (m.zweit != null ? 2 : 0) + Math.round(notes / 12) + toArr(R.amb).length + toArr(R.birdCalls).length
    };

    meta[r] = {
      name: R.n || R.garden || r,
      wip: !!R.wip,
      jahr,
      ownLook: !!R.ownLook,
      chapters: toArr(R.chapters).length,
      nachbarn: toArr(R.nachbarn || R.neighbors).length,
      feste: toArr(R.feste).length,
      sprueche: R.pause && Array.isArray(R.pause.sprueche) ? R.pause.sprueche.length : 0,
      pauseIcons: R.pause && Array.isArray(R.pause.icons) ? R.pause.icons.length : 0,
      say: R.say ? Object.keys(R.say).length : 0,
      waterTypes: toArr(R.water).length,
      hasCustomG0: typeof R.g0 === 'function' ? 1 : 0,
      tierArten: Array.isArray(R.tiere) ? R.tiere.length : 0,
      zuchtPilze: crops[r].filter((k) => zuchtPilze.includes(k)).length
    };
  }

  return {
    regions: keys,
    catalog: {
      crops: planKeys.length,
      zuchtPilze: zuchtPilze.length,
      wildPilze: pilzAll.length,
      tierArten: tierAll.length,
      deko: dekoAll.length
    },
    split: {
      crops: split(crops),
      trees: split(trees),
      hedges: split(hedges),
      birds: split(birds),
      cats: split(cats),
      fauna: split(fauna),
      pilzWild: split(pilzWild),
      deko: split(dekoMap),
      goals: split(goals),
      recipes: split(recipes),
      amb: split(amb),
      calls: split(calls),
      farben: split(farben)
    },
    music,
    meta
  };
})()`);

if (asJson) {
  console.log(JSON.stringify(data, null, 2));
  process.exit(0);
}

const R = data.regions;
const pad = (s, w) => String(s).padEnd(w);
const fmtSplit = (o) => `${o.ges} (${o.nur}/${o.gem})`;

console.log(`Wachstum Regionen-Umfang (Spieletest 14, Punkt 205)`);
console.log(`Katalog: ${data.catalog.crops} Kulturen, ${data.catalog.zuchtPilze} Zuchtpilze, ${data.catalog.wildPilze} Wildpilze, ${data.catalog.tierArten} Gartentiere, ${data.catalog.deko} Deko-Stücke`);
console.log(`Format: gesamt (nur hier / gemeinsam mit anderen)\n`);

const rows = [
  ['Status', (r) => data.meta[r].wip ? 'WIP' : 'LIVE'],
  ['Jahr', (r) => data.meta[r].jahr],
  ['Kulturen', (r) => fmtSplit(data.split.crops[r])],
  ['Zuchtpilze', (r) => data.meta[r].zuchtPilze],
  ['Wildpilze', (r) => fmtSplit(data.split.pilzWild[r])],
  ['Bäume', (r) => fmtSplit(data.split.trees[r])],
  ['Hecken', (r) => fmtSplit(data.split.hedges[r])],
  ['Vögel', (r) => fmtSplit(data.split.birds[r])],
  ['Katzenfelle', (r) => fmtSplit(data.split.cats[r])],
  ['Gartentiere', (r) => data.meta[r].tierArten],
  ['Fauna-Rollen', (r) => fmtSplit(data.split.fauna[r])],
  ['Deko (ZEIT)', (r) => fmtSplit(data.split.deko[r])],
  ['Ziele', (r) => fmtSplit(data.split.goals[r])],
  ['Kapitel', (r) => data.meta[r].chapters],
  ['Rezepte', (r) => fmtSplit(data.split.recipes[r])],
  ['Nachbarn', (r) => data.meta[r].nachbarn],
  ['Feste', (r) => data.meta[r].feste],
  ['Pause-Icons', (r) => data.meta[r].pauseIcons],
  ['Pause-Sprüche', (r) => data.meta[r].sprueche],
  ['Lokalis. say', (r) => data.meta[r].say],
  ['Wasser-Typen', (r) => data.meta[r].waterTypes],
  ['Farbrollen', (r) => fmtSplit(data.split.farben[r])],
  ['Musik-Stimme', (r) => data.music[r].voice],
  ['Weisen / Progs', (r) => `${data.music[r].weisen} / ${data.music[r].progs}`],
  ['Noten / Höhen', (r) => `${data.music[r].notes} / ${data.music[r].pitches}`],
  ['Ambience', (r) => fmtSplit(data.split.amb[r])],
  ['Vogelrufe', (r) => fmtSplit(data.split.calls[r])],
  ['Klang-Score*', (r) => data.music[r].score],
];

const colW = [16, ...R.map((r) => Math.max(12, r.length + 2))];
console.log(pad('Kategorie', colW[0]) + R.map((r, i) => ' | ' + pad(r, colW[i + 1])).join(''));
console.log('-'.repeat(colW[0]) + R.map((_, i) => '-+-' + '-'.repeat(colW[i + 1])).join(''));
for (const [label, fn] of rows) {
  console.log(pad(label, colW[0]) + R.map((r, i) => ' | ' + pad(fn(r), colW[i + 1])).join(''));
}
console.log('\n* Klang-Score = weisen×3 + progs×2 + zweit×2 + round(noten/12) + amb + birdCalls');

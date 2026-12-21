#!/usr/bin/env node
// Lossless Region & Asset Database Extractor for Wachstum
// Reads live source files under prototype/src/js/ directly (no duplicated manual data).
//
// Usage:
//   node tools/region-db.js            # writes tools/region-db.json + prints matrix
//   node tools/region-db.js --json     # prints full canonical JSON to stdout
//   node tools/region-db.js --matrix   # prints compact region parity matrix
//   node tools/region-db.js --check    # exits 1 if any non-wip region fails checks
//   node tools/region-db.js --embed <html-file>  # injects DB into an inspector HTML file
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const JS_DIR = path.join(ROOT, 'prototype', 'src', 'js');
const read = (f) => fs.readFileSync(path.join(JS_DIR, f), 'utf8');

function extractDatabase() {
  // 1. Version metadata
  let version = '?';
  try {
    const info = JSON.parse(fs.readFileSync(path.join(ROOT, 'prototype', 'src', 'info.json'), 'utf8'));
    version = info.version || info.v || version;
  } catch (_) {}

  // 2. Load real STYLE engine (classic + paper palettes & color resolver)
  const styleCtx = {
    console, Math, Object, Array, Number, String, Boolean, JSON, RegExp, Set, Map,
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    location: { search: '', hash: '' },
    window: null, document: null
  };
  styleCtx.window = styleCtx;
  styleCtx.globalThis = styleCtx;
  vm.runInNewContext(
    read('00-stil.js') + '\n' +
    read('00a-stil-pflanzen.js') + '\n' +
    read('00b-stil-tiere.js') + '\n' +
    read('00h-stil-papier.js') + '\n' +
    read('00i-papier-gruppen.js') + '\n' +
    'this.__STYLE = STYLE;',
    styleCtx
  );
  const STYLE = styleCtx.__STYLE;
  const resolveVal = (v) => {
    if (typeof v === 'number') return '#' + v.toString(16).padStart(6, '0');
    if (typeof v !== 'string') return v;
    if (!v.startsWith('@')) return v;
    // Minimal faithful resolver for @Role, @Role.l, @Role.d, @Role/alpha, @Role#num, @Role%
    try {
      const m = v.match(/^@([A-Za-z0-9_]+)(\.[ld])?(?:\/([0-9.]+))?([#%])?$/);
      if (!m) return v;
      const base = STYLE.paletten.papier[m[1]];
      if (!base) return v;
      let hex = base;
      if (m[2]) {
        const n = parseInt(hex.slice(1), 16);
        let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
        if (m[2] === '.l') { r = Math.round(r + (255 - r) * 0.25); g = Math.round(g + (255 - g) * 0.25); b = Math.round(b + (255 - b) * 0.25); }
        else { r = Math.round(r * 0.78); g = Math.round(g * 0.78); b = Math.round(b * 0.78); }
        hex = '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
      }
      if (m[3] !== undefined) {
        const n = parseInt(hex.slice(1), 16);
        const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
        return `rgba(${r},${g},${b},${m[3]})`;
      }
      if (m[4] === '%') {
        const n = parseInt(hex.slice(1), 16);
        return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
      }
      return hex;
    } catch (_) {
      return v;
    }
  };
  const resolveObj = (o) => {
    if (!o || typeof o !== 'object') return resolveVal(o);
    if (Array.isArray(o)) return o.map(resolveObj);
    const out = {};
    for (const [k, v] of Object.entries(o)) out[k] = resolveObj(v);
    return out;
  };

  // 3. Extract Obst (OBST, OSORT, OUL)
  const obstCtx = {
    Math, Object, Array,
    STYLE: { g: () => STYLE.stile.klassisch.obst }
  };
  vm.runInNewContext(
    read('25-obst.js').split('// ----------')[1]
      ? read('25-obst.js').match(/const OBSTC = [\s\S]*?\n\};[\s\S]*?const OSORT = [\s\S]*?\n\};[\s\S]*?const OUL = [\s\S]*?\n\};/)[0] +
        '\nthis.__OBST = OBST; this.__OSORT = OSORT; this.__OUL = OUL;'
      : '',
    obstCtx
  );

  // 4. Extract Crops (PLAN, NM2, YLD, REL, FAM, PEREN, PRE, PIK, HARDEN)
  const kSrc = read('20-kulturen.js');
  const cropCtx = {
    Math, Object, Array,
    NM: { T: 'Tomate', b: 'Basilikum', M: 'Ringelblume', B: 'Buschbohne', K: 'Kohlrabi', C: 'Möhre', Z: 'Zwiebel', S: 'Salat', E: 'Endivie', F: 'Feldsalat', G: 'Phacelia' },
    STYLE: { g: () => STYLE.stile.klassisch.pflanzen }
  };
  const grab = (name) => {
    const m = kSrc.match(new RegExp(`const ${name} = ([\\s\\S]*?);\\n`));
    return m ? `const ${name} = ${m[1]};` : `const ${name} = {};`;
  };
  const cropBlock = [
    kSrc.match(/const PLAN = \{[\s\S]*?\n\};/)[0],
    grab('NM2'),
    grab('YLD'),
    kSrc.match(/const REL = \{[\s\S]*?\n\};/)[0],
    grab('FAM'),
    kSrc.match(/const PEREN = \{[^}]+\}/)[0] + ';',
    grab('PRE'),
    kSrc.match(/const PIK = \{[^}]+\},\s*HARDEN = \{[^}]+\}/)[0] + ';'
  ].join('\n') + '\nthis.__C = { PLAN, NM2, YLD, REL, FAM, PEREN, PRE, PIK, HARDEN };';
  vm.runInNewContext(cropBlock, cropCtx);
  const C = cropCtx.__C;

  // 5. Extract Birds (BIRDX + classic & paper palettes)
  const bSrc = read('66-getier.js');
  const birdXBlock = bSrc.match(/const BIRDX = \{[\s\S]*?\n\};/)[0];
  const birdCtx = { Object, Array };
  vm.runInNewContext(birdXBlock + '\nthis.__BIRDX = BIRDX;', birdCtx);
  const BIRDX = birdCtx.__BIRDX;
  const airMeta = {
    rauchschw: { n: 'Rauchschwalbe', wo: 'luft' },
    mehlschw: { n: 'Mehlschwalbe', wo: 'luft' },
    segler: { n: 'Mauersegler', wo: 'luft' }
  };

  // 6. Extract Pause Icons, Ambience Synths, SAYS
  const rastBlock = read('91b-rast.js').match(/const RASTDRAW = \{[\s\S]*?\n\};/)[0];
  const pauseIcons = [...rastBlock.matchAll(/^\s*([a-z]+):/gm)].map((m) => m[1]);
  const ambBlock = read('92-klang.js').match(/const AMBK = \{[\s\S]*?\n\};/)[0];
  const ambSynths = [...ambBlock.matchAll(/^\s*([a-z]+):/gm)].map((m) => m[1]);
  const musvBlock = read('92-klang.js').match(/const MUSV = \{([\s\S]*?)\n\};/)[0];
  const musVoices = [...musvBlock.matchAll(/^\s*([a-z]+):/gm)].map((m) => m[1]);
  const callkBlock = read('92-klang.js').match(/const CALLK = \{([\s\S]*?)\n\};/)[0];
  const birdCallSynths = [...callkBlock.matchAll(/^\s*([a-z]+):/gm)].map((m) => m[1]);
  const SAYS = eval('({' + read('64-sprueche.js').match(/const SAYS = \{([\s\S]*?)\n\};/)[1] + '})');
  const sayKeys = Object.keys(SAYS).filter((k) => k !== 'rast');

  // 7. Load all 15-region-*.js files dynamically
  const regFiles = fs.readdirSync(JS_DIR)
    .filter((f) => /^15-region-[a-z0-9_-]+\.js$/.test(f))
    .sort();
  const regCtx = {
    Math, Object, Array, JSON,
    regYr: (a, b) => [b, b, b, a, a, a, a, a, a, a, b, b],
    regMon: (ms, v, o) => Array.from({ length: 12 }, (_, i) => (ms.includes(i + 1) ? v : o || 0)),
    tree0: () => ({ id: 'O1', art: 'apfel', v: 'boskoop', ul: 'mm106', s: { age: 12, G: [] } }),
    plum0: () => ({ id: 'O2', art: 'zwetschge', v: 'hauszwetschge', ul: 'wavit', s: { age: 7, G: [] } }),
    olive0: () => ({ id: 'O1', art: 'olive', v: 'taggiasca', ul: 'terra', s: { age: 18, G: [] } }),
    lemon0: () => ({ id: 'O2', art: 'zitrone', v: 'sfusato', ul: 'volk', s: { age: 7, G: [] } }),
    fig0: () => ({ id: 'O3', art: 'feige', v: 'dottato', ul: 'wurzel', s: { age: 10, G: [] } }),
    kaki0: () => ({ id: 'O1', art: 'kaki', v: 'hiratanenashi', ul: 'kaki_s', s: { age: 14, G: [] } }),
    yuzu0: () => ({ id: 'O2', art: 'yuzu', v: 'kitou', ul: 'karatachi', s: { age: 8, G: [] } }),
    ume0: () => ({ id: 'O3', art: 'ume', v: 'nanko', ul: 'ume_s', s: { age: 11, G: [] } }),
    ROWS: ['TTTTT'],
    REG: { loc0: 'ulm' }
  };
  const regCode = [read('14-regionen.js'), ...regFiles.map(read)].join('\n') +
    '\nObject.keys(REGDEF).forEach((k) => { REGIONS[k] = REGDEF[k](REGIONS.sued); });\nthis.__R = REGIONS;';
  vm.runInNewContext(regCode, regCtx);
  const rawRegions = regCtx.__R;

  // Serialize each region cleanly (incl. g0() output)
  const regions = {};
  const regionFiles = {};
  for (const f of regFiles) {
    const k = f.replace(/^15-region-|\.js$/g, '');
    regionFiles[k] = `prototype/src/js/${f}`;
  }
  for (const [k, R] of Object.entries(rawRegions)) {
    const clone = JSON.parse(JSON.stringify(R));
    if (typeof R.g0 === 'function') {
      clone._g0 = JSON.parse(JSON.stringify(R.g0()));
    }
    clone._file = regionFiles[k] || null;
    regions[k] = clone;
  }

  // 8. Canonical asset catalogs
  const obst = {};
  for (const [k, v] of Object.entries(obstCtx.__OBST)) {
    obst[k] = {
      ...v,
      sorten: obstCtx.__OSORT[k] || [],
      unterlagen: obstCtx.__OUL[k] || [],
      colors: {
        classic: STYLE.stile.klassisch.obst[k] || null,
        paper: resolveObj(STYLE.stile.papier.obst[k] || null)
      },
      regions: Object.keys(regions).filter((rk) => (regions[rk].trees || []).includes(k))
    };
  }

  const crops = {};
  const allCropKeys = Object.keys(C.PLAN).filter((k) => k !== '.');
  for (const sub of ['G', 'E', 'F']) {
    if (!allCropKeys.includes(sub)) allCropKeys.push(sub);
  }
  for (const k of allCropKeys) {
    crops[k] = {
      k,
      name: C.NM2[k] || k,
      family: C.FAM[k] || null,
      yieldKg: C.YLD[k] ?? null,
      perennial: !!C.PEREN[k],
      preDays: C.PRE[k] || null,
      pik: !!C.PIK[k],
      harden: !!C.HARDEN[k],
      plan: C.PLAN[k] || [],
      rel: C.REL[k] || [],
      colors: {
        classic: STYLE.stile.klassisch.pflanzen.kultur[k] || null,
        paper: resolveVal((STYLE.stile.papier.pflanzen.kultur || {})[k] || null)
      },
      regions: Object.keys(regions).filter((rk) => (regions[rk].crops || []).includes(k))
    };
  }

  const birds = {};
  const allBirdKeys = new Set([
    ...Object.keys(BIRDX),
    ...Object.keys(airMeta),
    ...Object.values(regions).flatMap((r) => (r.birds || []).map((b) => b.k))
  ]);
  for (const k of [...allBirdKeys].sort()) {
    const meta = BIRDX[k] || airMeta[k] || {};
    const regData = {};
    for (const [rk, R] of Object.entries(regions)) {
      const hit = (R.birds || []).find((b) => b.k === k);
      if (hit) regData[rk] = { p: hit.p, ro: hit.ro || [], pt: hit.pt, fh: !!hit.fh, wg: !!hit.wg, wo: hit.wo };
    }
    birds[k] = {
      k,
      name: meta.n || k,
      wo: meta.wo || null,
      air: !!airMeta[k],
      hasBirdX: !!BIRDX[k],
      colors: {
        classic: STYLE.stile.klassisch.getier.voegel[k] || null,
        paper: resolveObj(STYLE.stile.papier.getier.voegel[k] || null)
      },
      inRegions: regData
    };
  }

  const cats = {};
  const catClassic = { willy: STYLE.stile.klassisch.getier.katze, ...STYLE.stile.klassisch.getier.katzenfelle };
  const catPaper = { willy: STYLE.stile.papier.getier.katze, ...STYLE.stile.papier.getier.katzenfelle };
  const allCatKeys = new Set([
    ...Object.keys(catClassic),
    ...Object.keys(catPaper),
    ...Object.values(regions).flatMap((r) => (r.cats || []).map((c) => c.id))
  ]);
  for (const k of [...allCatKeys].sort()) {
    cats[k] = {
      id: k,
      colors: {
        classic: catClassic[k] || null,
        paper: resolveObj(catPaper[k] || null)
      },
      regions: Object.keys(regions).filter((rk) => (regions[rk].cats || []).some((c) => c.id === k))
    };
  }

  // 9. Per-region checklist evaluation
  const checks = {};
  for (const [k, R] of Object.entries(regions)) {
    const items = [];
    const add = (id, label, status, detail) => items.push({ id, label, status, detail });
    add('ownLook', 'ownLook', (k === 'sued' || R.ownLook) ? 'ok' : 'err', String(!!R.ownLook));
    add('gardenName', 'gardenName', R.gardenName ? 'ok' : 'err', R.gardenName || 'fehlt');
    add('trees', 'trees', (R.trees || []).length >= 2 ? 'ok' : 'err', (R.trees || []).join(', ') || 'fehlt');
    const missingWin = (R.crops || []).filter((c) => !R.win || !R.win[c]);
    add('crops', 'crops + win', (R.crops || []).length >= 10 && !missingWin.length ? 'ok' : 'err',
      `${(R.crops || []).length} Kulturen` + (missingWin.length ? ` (win fehlt: ${missingWin.join(',')})` : ''));
    const badBirds = (R.birds || []).filter((b) => !airMeta[b.k] && (!BIRDX[b.k] || !STYLE.stile.klassisch.getier.voegel[b.k] || !STYLE.stile.papier.getier.voegel[b.k]));
    const hasLaus = (R.birds || []).some((b) => (b.ro || []).includes('laus'));
    const hasWurm = (R.birds || []).some((b) => (b.ro || []).includes('wurm'));
    add('birds', 'birds (≥15 + Sprites + Rollen)', (R.birds || []).length >= 15 && !badBirds.length && hasLaus && hasWurm ? 'ok' : 'err',
      `${(R.birds || []).length} Arten` + (badBirds.length ? ` (fehlerhaft: ${badBirds.map((b) => b.k).join(',')})` : '') + (!hasLaus ? ' [keine laus]' : '') + (!hasWurm ? ' [keine wurm]' : ''));
    const badCats = (R.cats || []).filter((c) => !catClassic[c.id] || !catPaper[c.id]);
    add('cats', 'cats (classic + paper)', !badCats.length && (R.cats || []).length > 0 ? 'ok' : 'err',
      `${(R.cats || []).length} Katzen` + (badCats.length ? ` (fehlt: ${badCats.map((c) => c.id).join(',')})` : ''));
    add('fauna', 'fauna.schnecke', R.fauna && R.fauna.schnecke ? 'ok' : 'err', Object.keys(R.fauna || {}).join(', ') || 'fehlt');
    const pIcons = [...((R.pause && R.pause.essen) || []), ...((R.pause && R.pause.trinken) || [])];
    const badPause = pIcons.filter((ic) => !pauseIcons.includes(ic));
    add('pause', 'pause (RASTDRAW)', pIcons.length > 0 && !badPause.length ? 'ok' : 'err', pIcons.join(', ') || 'fehlt');
    const badAmb = (R.amb || []).filter((a) => !ambSynths.includes(a.k));
    add('amb', 'amb (AMBK)', (R.amb || []).length > 0 && !badAmb.length ? 'ok' : 'err', (R.amb || []).map((a) => a.k).join(', ') || 'fehlt');
    const musOk = R.music && musVoices.includes(R.music.voice) && Array.isArray(R.music.scale) && R.music.scale.length === 7 && Array.isArray(R.music.penta) && R.music.penta.length >= 4 && Array.isArray(R.music.progs) && R.music.progs.length > 0;
    add('music', 'music (MUSV)', musOk ? 'ok' : 'err', musOk ? `${R.music.voice} (${R.music.penta.join(',')})` : 'fehlt');
    const badCalls = (R.birdCalls || []).filter((c) => !birdCallSynths.includes(typeof c === 'string' ? c : c.k));
    add('birdCalls', 'birdCalls (CALLK)', (R.birdCalls || []).length >= 4 && !badCalls.length ? 'ok' : 'err',
      `${(R.birdCalls || []).length} Rufe` + (badCalls.length ? ` (unbekannt: ${badCalls.map((c) => typeof c === 'string' ? c : c.k).join(',')})` : ''));
    add('waterVessel', 'waterVessel + labels', ['barrel', 'cistern'].includes(R.waterVessel) && R.labels && R.labels.tank ? 'ok' : 'err',
      `${R.waterVessel || '?'} / ${(R.labels && R.labels.tank) || '?'}`);
    add('edge', 'edge / pergola', R.edge ? 'ok' : 'warn', `${R.edge || 'keine'}${R.pergola ? ' + pergola' : ''}`);
    if (k !== 'sued') {
      add('intro', 'intro', R.intro ? 'ok' : (R.wip ? 'warn' : 'err'), R.intro ? 'vorhanden' : 'fehlt');
      add('g0', 'g0() Startgarten', R._g0 && R._g0.deko && R._g0.deko.length ? 'ok' : (R.wip ? 'warn' : 'err'),
        R._g0 ? `${R._g0.trees.length} Bäume, ${R._g0.beds.length} Beete, ${(R._g0.deko || []).length} Deko` : 'nutzt sued-Default');
      add('chrDef', 'chr.def Outfit', R.chr && R.chr.def ? 'ok' : (R.wip ? 'warn' : 'err'), R.chr && R.chr.def ? Object.keys(R.chr.def).join(', ') : 'fehlt');
      add('recipes', 'recipes (≥6)', Array.isArray(R.recipes) && R.recipes.length >= 6 ? 'ok' : (R.wip ? 'warn' : 'err'), `${(R.recipes || []).length} Rezepte`);
      const gids = new Set((R.goals || []).map((g) => g[0]));
      const reqGoals = ['korbT', 'folge', 'fleiss'].filter((id) => !gids.has(id));
      const badCh = [];
      if (Array.isArray(R.chapters)) R.chapters.forEach(([nm, ids]) => ids.forEach((id) => { if (!gids.has(id)) badCh.push(`${nm}:${id}`); }));
      add('goals', 'goals + chapters', Array.isArray(R.goals) && R.goals.length >= 10 && !reqGoals.length && !badCh.length ? 'ok' : (R.wip ? 'warn' : 'err'),
        `${(R.goals || []).length} Ziele, ${(R.chapters || []).length} Kapitel` + (reqGoals.length ? ` (fehlt: ${reqGoals.join(',')})` : '') + (badCh.length ? ` (Kapitel-Fehler: ${badCh.join(',')})` : ''));
      const missingSay = sayKeys.filter((sk) => !R.say || !R.say[sk]);
      add('say', 'SAYS 100%', !missingSay.length ? 'ok' : (R.wip ? 'warn' : 'err'),
        `${sayKeys.length - missingSay.length}/${sayKeys.length}` + (missingSay.length ? ` (fehlt: ${missingSay.slice(0, 6).join(',')}${missingSay.length > 6 ? '…' : ''})` : ''));
    } else {
      add('intro', 'intro', R.intro ? 'ok' : 'info', R.intro ? 'vorhanden' : 'Basisregion (optional)');
      add('say', 'SAYS (Basis)', 'ok', `${sayKeys.length}/${sayKeys.length} (Quelle: 64-sprueche.js)`);
    }
    const okCount = items.filter((i) => i.status === 'ok').length;
    const errCount = items.filter((i) => i.status === 'err').length;
    checks[k] = {
      okCount,
      errCount,
      total: items.length,
      pct: Math.round((okCount / items.length) * 100),
      items
    };
  }

  return {
    meta: {
      version,
      generatedAt: new Date().toISOString(),
      sourceDir: 'prototype/src/js',
      regionKeys: Object.keys(regions)
    },
    regions,
    assets: {
      obst,
      crops,
      birds,
      cats,
      pauseIcons,
      ambSynths,
      musVoices,
      birdCallSynths,
      sayKeys,
      saysDefault: SAYS,
      paperPalette: STYLE.paletten.papier
    },
    checks
  };
}

function printMatrix(db) {
  const keys = db.meta.regionKeys;
  console.log(`Wachstum Region & Asset DB — v${db.meta.version} (${keys.length} regions)`);
  console.log(`Catalog: ${Object.keys(db.assets.obst).length} trees, ${Object.keys(db.assets.crops).length} crops, ${Object.keys(db.assets.birds).length} birds, ${Object.keys(db.assets.cats).length} cat coats, ${db.assets.pauseIcons.length} pause icons, ${db.assets.ambSynths.length} amb synths, ${db.assets.musVoices.length} music voices, ${db.assets.birdCallSynths.length} bird calls, ${db.assets.sayKeys.length} SAYS keys\n`);
  const rows = [
    ['Status', ...keys.map((k) => db.regions[k].wip ? 'WIP' : 'LIVE')],
    ['Garden', ...keys.map((k) => db.regions[k].gardenName || '-')],
    ['ownLook', ...keys.map((k) => db.regions[k].ownLook ? 'yes' : 'no')],
    ['Edge', ...keys.map((k) => (db.regions[k].edge || 'keine') + (db.regions[k].pergola ? '+perg' : ''))],
    ['Water', ...keys.map((k) => db.regions[k].waterVessel || '-')],
    ['Trees', ...keys.map((k) => (db.regions[k].trees || []).length)],
    ['Crops', ...keys.map((k) => (db.regions[k].crops || []).length)],
    ['Birds', ...keys.map((k) => (db.regions[k].birds || []).length)],
    ['Cats', ...keys.map((k) => (db.regions[k].cats || []).length)],
    ['Fauna', ...keys.map((k) => Object.keys(db.regions[k].fauna || {}).join(','))],
    ['Amb', ...keys.map((k) => (db.regions[k].amb || []).map((a) => a.k).join(','))],
    ['Music', ...keys.map((k) => db.regions[k].music ? `${db.regions[k].music.voice}` : '-')],
    ['Calls', ...keys.map((k) => (db.regions[k].birdCalls || []).length)],
    ['Recipes', ...keys.map((k) => (db.regions[k].recipes || []).length || '(base)')],
    ['Goals', ...keys.map((k) => (db.regions[k].goals || []).length || '(base)')],
    ['SAYS', ...keys.map((k) => {
      if (k === 'sued') return `${db.assets.sayKeys.length}/${db.assets.sayKeys.length}`;
      const ok = db.assets.sayKeys.filter((sk) => db.regions[k].say && db.regions[k].say[sk]).length;
      return `${ok}/${db.assets.sayKeys.length}`;
    })],
    ['Checks', ...keys.map((k) => `${db.checks[k].pct}% (${db.checks[k].okCount}/${db.checks[k].total})`)]
  ];
  const widths = [10, ...keys.map((k, ci) => Math.max(k.length, ...rows.map((r) => String(r[ci + 1]).length)))];
  const fmt = (cols) => cols.map((c, i) => String(c).padEnd(widths[i])).join(' | ');
  console.log(fmt(['Field', ...keys]));
  console.log(widths.map((w) => '-'.repeat(w)).join('-+-'));
  rows.forEach((r) => console.log(fmt(r)));
}

const args = process.argv.slice(2);
const db = extractDatabase();

if (args.includes('--json')) {
  process.stdout.write(JSON.stringify(db, null, 2));
} else if (args.includes('--matrix')) {
  printMatrix(db);
} else {
  const outPath = path.join(__dirname, 'region-db.json');
  fs.writeFileSync(outPath, JSON.stringify(db, null, 2));
  printMatrix(db);
  console.log(`\nWrote ${path.relative(ROOT, outPath)} (${Math.round(fs.statSync(outPath).size / 1024)} KB)`);
}

const embedIdx = args.indexOf('--embed');
if (embedIdx !== -1 && args[embedIdx + 1]) {
  const target = path.resolve(args[embedIdx + 1]);
  const html = fs.readFileSync(target, 'utf8');
  const marker = /<script id="region-db-data" type="application\/json">[\s\S]*?<\/script>/;
  const safeJson = JSON.stringify(db).replace(/<\//g, '<\\/');
  const replacement = `<script id="region-db-data" type="application/json">${safeJson}</script>`;
  if (!marker.test(html)) throw new Error(`Missing <script id="region-db-data"> marker in ${target}`);
  fs.writeFileSync(target, html.replace(marker, replacement));
  console.log(`Embedded DB into ${path.relative(ROOT, target)}`);
}

if (args.includes('--check')) {
  const errs = [];
  for (const [k, R] of Object.entries(db.regions)) {
    if (!R.wip && db.checks[k].errCount > 0) {
      db.checks[k].items.filter((i) => i.status === 'err').forEach((i) => errs.push(`${k}.${i.id}: ${i.detail}`));
    }
  }
  if (errs.length) {
    console.error('\nCHECK FAILED:\n' + errs.map((e) => '  ERR ' + e).join('\n'));
    process.exit(1);
  }
  console.log('\nALL LIVE REGION CHECKS OK!');
}

// ---------- D3 Weltkarte & „Meine Gärten“ (docs/11-roadmap.md, D3 / E8) ----------
// Alle geplanten Regionen stehen von Anfang an in ihrer Landessprache auf einer Papierschnitt-Weltkarte.
// Anklickbar / spielbar ist eine Region erst, wenn sie gebaut (nicht wip) und im Profil freigeschaltet ist.
const WELT_REG = [
  { k: 'sued', local: 'Süddeutschland', de: 'Stückle / Gütle', era: '2020', status: 'gebaut', x: 374, y: 98, lx: 404, ly: 76, al: 'start', note: 'Gemäßigte vier Jahreszeiten — dein Ausgangsgarten mit Apfel, Zwetschge und Hochbeet.' },
  { k: 'lig', local: 'Liguria', de: 'Ligurien · Orto', era: '1990er', status: 'gebaut', x: 372, y: 112, lx: 334, ly: 126, al: 'end', note: 'Steinterrassen (fasce), Trockenmauern, Mokka-Pause, 1.200-l-Zisterne und knapper Sommerregen.' },
  { k: 'jp', local: '東北', de: 'Japan · Tōhoku', era: '1980er', status: 'wip', x: 616, y: 114, lx: 604, ly: 98, al: 'end', note: 'Regenzeit (Tsuyu), langer Schneewinter und Einmachen für die kalten Monate.' },
  { k: 'is', local: 'Ísland', de: 'Island · Gróðurhús', era: '2030', status: 'geplant', x: 318, y: 60, lx: 298, ly: 52, al: 'end', note: 'Gewächshaus mit Erdwärme, Lüftung und Pflanzenlicht im dunklen Winter.' },
  { k: 'nyc', local: 'New York', de: 'Community Garden', era: '1970er', status: 'geplant', x: 204, y: 112, lx: 186, ly: 114, al: 'end', note: 'Guerilla-Gärtnern in Kisten und Beeten auf einer Brachfläche.' },
  { k: 'lev', local: 'بلاد الشام', de: 'Levante · Klostergarten', era: 'Mittelalter', status: 'geplant', x: 432, y: 130, lx: 454, ly: 136, al: 'start', note: 'Mauern, Zisterne, Heilkräuter und Obstbäume im syrisch-orthodoxen Kloster.' },
  { k: 'ke', local: 'Kenya', de: 'Kenia · Shamba', era: 'offen', status: 'geplant', x: 436, y: 204, lx: 456, ly: 208, al: 'start', note: 'Trocken- und Regenzeit, Wassertanks und Sackgärten.' },
  { k: 'kl', local: 'കേരളം', de: 'Südindien · Kerala', era: 'offen', status: 'geplant', x: 522, y: 180, lx: 540, ly: 186, al: 'start', note: 'Mehrstöckiger Agroforst-Hausgarten mit Kokospalme, Banane und Pfeffer.' },
  { k: 'cr', local: 'Costa Rica', de: 'Huerta casera', era: 'offen', status: 'geplant', x: 170, y: 184, lx: 152, ly: 190, al: 'end', note: 'Regen- und Trockenzeit, sehr rasches tropisches Wachstum.' }
];

const weltPlayable = (r) => {
  if (!r || r.status !== 'gebaut') return false;
  if (typeof REGIONS !== 'undefined' && (!REGIONS[r.k] || REGIONS[r.k].wip)) return false;
  if (typeof isFrei === 'function' && !isFrei('region:' + r.k)) return false;
  return true;
};

const weltGardenMeta = (k) => {
  if (k === (typeof REGK !== 'undefined' ? REGK : 'sued')) {
    return { saved: true, active: true, year: st.year, day: Math.floor(st.day), beds: BEDS.length, name: GARD.name || (REG && REG.gardenName) || 'Unser Garten' };
  }
  if (!store) return { saved: false, active: false };
  try {
    const raw = JSON.parse(store.getItem(gardKey(k)) || 'null');
    if (!raw || !raw.st) return { saved: false, active: false };
    return { saved: true, active: false, year: raw.st.year || Y0, day: Math.floor(raw.day || 1), beds: raw.gard && Array.isArray(raw.gard.beds) ? raw.gard.beds.length : 0, name: (raw.gard && raw.gard.name) || '' };
  } catch (e) { return { saved: false, active: false }; }
};

// Hochwertige, geschichtete Papierschnitt-Weltkarte (Siebdruck-Atlas, ohne externe Bilder)
const weltMapSVG = (selK) => {
  const sea = '#dde6e4', seaDeep = '#d0dcda', grat = '#c2d0ce';
  const landA = '#cfc8ae', landB = '#c3bc9f', landSh = '#adb4aa';

  // Vereinfachte, organische Weltküsten (Robinson-ähnliche Projektion, 720×350)
  const paths = [
    // Nord- & Mittelamerika
    'M48,74 C64,52 96,42 134,42 C164,42 192,48 214,62 C228,72 238,84 226,96 C214,104 206,112 198,126 C188,140 176,144 166,142 C158,140 156,154 164,166 C172,178 180,188 174,196 C166,192 154,184 142,172 C132,160 124,148 112,138 C98,128 84,112 68,98 C56,88 42,84 48,74 Z',
    // Grönland
    'M252,26 C276,20 302,26 306,42 C308,56 292,70 274,72 C258,74 246,60 248,44 C248,34 246,28 252,26 Z',
    // Südamerika
    'M176,196 C198,192 222,202 238,220 C252,236 248,256 234,274 C222,292 208,312 196,322 C188,318 184,302 182,282 C180,260 174,242 168,226 C164,212 166,198 176,196 Z',
    // Island
    'M308,58 C316,55 326,57 328,63 C328,68 318,70 310,67 C305,65 304,60 308,58 Z',
    // Britische Inseln
    'M338,84 C344,78 350,82 349,92 C348,98 340,98 337,93 C335,89 335,86 338,84 Z',
    // Kontinentaleuropa + Skandinavien + Italien
    'M342,96 C348,88 358,82 362,68 C366,54 382,42 400,44 C414,46 420,58 414,70 C406,80 416,84 426,86 C428,96 426,112 418,122 C406,126 396,120 388,116 C384,122 380,128 376,126 C372,122 374,116 370,114 C362,118 352,120 342,118 C334,116 334,106 342,96 Z',
    // Afrika
    'M336,136 C356,128 386,126 410,136 C424,142 434,158 442,174 C448,186 458,192 454,204 C446,216 438,236 428,256 C418,274 406,292 392,294 C382,290 374,274 370,254 C364,234 358,216 344,204 C332,194 326,176 328,158 C330,146 330,138 336,136 Z',
    // Madagaskar
    'M452,248 C458,244 462,254 460,266 C458,276 452,278 449,268 C447,260 448,252 452,248 Z',
    // Asien + Indien + SO-Asien
    'M414,54 C456,40 526,38 592,48 C638,56 668,74 656,92 C642,102 628,108 614,114 C604,124 602,140 594,156 C582,168 566,174 556,184 C548,192 544,186 538,176 C530,186 526,198 520,198 C514,192 508,174 498,164 C484,158 470,164 456,160 C442,154 432,146 422,138 C416,132 412,124 416,116 C422,104 420,88 412,74 C406,66 406,58 414,54 Z',
    // Japan-Inseln
    'M612,104 C618,98 624,102 622,110 C620,118 616,124 610,128 C606,124 608,112 612,104 Z',
    // Indonesien / Sumatra / Java / Borneo (dezent)
    'M564,202 C576,204 588,210 598,212 C596,216 584,214 568,208 Z M602,196 C612,194 618,202 614,210 C606,212 598,204 602,196 Z',
    // Australien
    'M576,244 C598,236 626,238 644,252 C656,264 652,286 634,296 C614,302 588,296 574,284 C564,272 564,252 576,244 Z',
    // Neuseeland
    'M668,298 C674,294 678,302 674,312 C670,316 664,310 668,298 Z'
  ];

  // Feines Gradnetz
  const grid =
    '<line x1="0" y1="194" x2="720" y2="194" stroke="' + grat + '" stroke-width="1" stroke-dasharray="4 4"/>'
    + '<line x1="0" y1="138" x2="720" y2="138" stroke="' + grat + '" stroke-width="0.7" opacity="0.65"/>'
    + '<line x1="0" y1="250" x2="720" y2="250" stroke="' + grat + '" stroke-width="0.7" opacity="0.65"/>'
    + '<line x1="180" y1="0" x2="180" y2="350" stroke="' + grat + '" stroke-width="0.7" opacity="0.45"/>'
    + '<line x1="360" y1="0" x2="360" y2="350" stroke="' + grat + '" stroke-width="0.7" opacity="0.45"/>'
    + '<line x1="540" y1="0" x2="540" y2="350" stroke="' + grat + '" stroke-width="0.7" opacity="0.45"/>';

  // Kleiner gestempelter Kompass im Südpazifik
  const compass = '<g transform="translate(66,288)" opacity="0.7">'
    + '<circle r="20" fill="#ebe7d8" stroke="#8f8978" stroke-width="1.2"/>'
    + '<polygon points="0,-15 4,0 0,3 -4,0" fill="#b55d3a"/>'
    + '<polygon points="0,15 4,0 0,-3 -4,0" fill="#6f6a5f"/>'
    + '<text y="-23" text-anchor="middle" font-size="9" font-weight="800" fill="#5e594f">N</text>'
    + '</g>';

  // Zweischichtiger Papierschnitt: weicher Versatzschatten + Landfläche
  const shadows = paths.map((d) => '<path d="' + d + '" transform="translate(2,3)" fill="' + landSh + '" opacity="0.45"/>').join('');
  const lands = paths.map((d, i) => '<path d="' + d + '" fill="' + (i % 2 ? landB : landA) + '" stroke="#fbf7ec" stroke-width="1.1"/>').join('');

  // Beschriftete Pins mit feinen Hilfslinien (damit Europa nie überlappt)
  const pins = WELT_REG.map((r) => {
    const active = r.k === (typeof REGK !== 'undefined' ? REGK : 'sued');
    const play = weltPlayable(r);
    const sel = r.k === selK;
    const fill = active ? '#2f6b3e' : play ? '#c46336' : r.status === 'wip' ? '#8c816c' : '#b2aa99';
    const leader = '<line x1="' + r.x + '" y1="' + r.y + '" x2="' + r.lx + '" y2="' + (r.ly - 3) + '" stroke="' + (play ? '#5d5546' : '#8f8878') + '" stroke-width="' + (sel ? 1.5 : 1) + '" opacity="' + (play ? 0.8 : 0.45) + '"/>';
    const ring = (active || sel) ? '<circle cx="' + r.x + '" cy="' + r.y + '" r="' + (sel ? 11 : 9) + '" fill="none" stroke="' + (active ? '#2f6b3e' : '#8b4e2f') + '" stroke-width="1.8" opacity="0.8"/>' : '';
    const tx = r.al === 'start' ? r.lx + 3 : r.lx - 3;
    return '<g class="wkPin' + (play ? ' ok' : ' dim') + (active ? ' act' : '') + (sel ? ' sel' : '') + '" data-wk="' + r.k + '" tabindex="0" role="button" aria-label="' + esc(r.local + ' (' + r.status + ')') + '">'
      + leader + ring
      + '<circle cx="' + r.x + '" cy="' + r.y + '" r="' + (active ? 6 : play ? 5.2 : 4) + '" fill="' + fill + '" stroke="#fbf7ec" stroke-width="1.8"/>'
      + '<text x="' + tx + '" y="' + r.ly + '" text-anchor="' + r.al + '" class="wkLbl' + (active ? ' act' : '') + (play ? ' play' : '') + '">' + esc(r.local) + '</text>'
      + '</g>';
  }).join('');

  return '<svg class="wkMap" viewBox="0 0 720 350" role="img" aria-label="Weltkarte der Gartenregionen">'
    + '<defs><radialGradient id="wkSea" cx="50%" cy="48%" r="65%"><stop offset="0%" stop-color="' + sea + '"/><stop offset="100%" stop-color="' + seaDeep + '"/></radialGradient></defs>'
    + '<rect x="0" y="0" width="720" height="350" rx="12" fill="url(#wkSea)"/>'
    + grid + shadows + lands + compass + pins + '</svg>';
};

const weltDialog = (selK) => {
  const curK = selK || (typeof REGK !== 'undefined' ? REGK : 'sued');
  const sel = WELT_REG.find((r) => r.k === curK) || WELT_REG[0];
  const selPlay = weltPlayable(sel);
  const selMeta = weltGardenMeta(sel.k);
  const badge = sel.status === 'gebaut' ? (selMeta.active ? 'Aktiver Garten' : 'Spielbar') : sel.status === 'wip' ? 'In Arbeit' : 'Geplant';

  let h = '<div class="kicker">Weltatlas · Regionen & Reise</div><h2 id="dlgT">Weltkarte & Meine Gärten</h2>';
  h += weltMapSVG(sel.k);
  h += '<div class="wkLeg"><span><i class="d act"></i>Aktiv</span><span><i class="d play"></i>Spielbar</span><span><i class="d wip"></i>In Arbeit</span><span><i class="d plan"></i>Geplant</span></div>';
  h += '<div class="wkInfo"><div><b>' + esc(sel.local) + '</b> <span class="wkEra">' + esc(sel.de) + (sel.era && sel.era !== 'offen' ? ' · ' + esc(sel.era) : '') + '</span><p>' + esc(sel.note) + '</p></div>'
    + '<span class="wkBadge ' + sel.status + '">' + badge + '</span></div>';
  if (selPlay && !selMeta.active) {
    h += '<div class="btnrow"><button class="btn" id="wkGo" data-k="' + sel.k + '">Zu ' + esc(sel.local) + ' wechseln</button></div>';
  }

  h += '<h3>Meine Gärten</h3><div class="wkList">';
  WELT_REG.filter((r) => r.status !== 'geplant' || weltGardenMeta(r.k).saved).forEach((r) => {
    const m = weltGardenMeta(r.k), play = weltPlayable(r);
    const sub = m.active ? 'Jahr ' + m.year + ' · ' + season(m.day) + ' · ' + m.beds + ' Beete'
      : m.saved ? 'Gespeichert · Jahr ' + m.year + (m.beds ? ' · ' + m.beds + ' Beete' : '')
      : r.status === 'wip' ? 'Gerüst vorhanden — kommt als Nächstes'
      : 'Noch nicht gestartet';
    h += '<button class="wkCard' + (m.active ? ' act' : '') + (play ? '' : ' dim') + '" data-wk="' + r.k + '">'
      + '<div><b>' + esc(r.local) + '</b><span>' + esc(sub) + '</span></div>'
      + '<em class="wkTag ' + r.status + '">' + (m.active ? 'Aktiv' : play ? 'Öffnen' : r.status === 'wip' ? 'In Arbeit' : 'Geplant') + '</em></button>';
  });
  h += '</div>';

  modal(h, (el) => {
    dlg.classList.add('wide');
    el.querySelectorAll('[data-wk]').forEach((node) => {
      const pick = () => weltDialog(node.dataset.wk);
      node.onclick = pick;
      node.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
    });
    const go = el.querySelector('#wkGo');
    if (go) go.onclick = () => switchRegion(go.dataset.k);
  }, () => dlg.classList.remove('wide'));
};
ACT.welt = () => weltDialog();
{ const wb = typeof $ === 'function' ? $('#weltBtn') : null; if (wb) wb.onclick = () => weltDialog(); }

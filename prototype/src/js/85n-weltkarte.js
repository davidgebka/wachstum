// ---------- D3 Weltkarte & „Meine Gärten“ (docs/11-roadmap.md, D3 / E8) ----------
// Alle geplanten Regionen stehen von Anfang an in ihrer Landessprache auf der Karte.
// Anklickbar / spielbar ist eine Region erst, wenn sie gebaut (nicht wip) und im Profil freigeschaltet ist.
const WELT_REG = [
  { k: 'sued', local: 'Süddeutschland', de: 'Stückle / Gütle', era: '2020', status: 'gebaut', x: 325, y: 100, note: 'Gemäßigte vier Jahreszeiten — dein Ausgangsgarten.' },
  { k: 'lig', local: 'Liguria', de: 'Ligurien · Orto', era: '1990er', status: 'gebaut', x: 320, y: 118, note: 'Steinterrassen (fasce), Trockenmauern, Mokka-Pause und knapper Sommerregen.' },
  { k: 'jp', local: '東北', de: 'Japan · Tōhoku', era: '1980er', status: 'wip', x: 545, y: 116, note: 'Regenzeit, langer Schneewinter und Einmachen für die kalten Monate.' },
  { k: 'is', local: 'Ísland', de: 'Island · Gróðurhús', era: '2030', status: 'geplant', x: 266, y: 66, note: 'Gewächshaus mit Erdwärme und Kunstlicht.' },
  { k: 'nyc', local: 'New York', de: 'Community Garden', era: '1970er', status: 'geplant', x: 162, y: 114, note: 'Brachland-Garten in der Stadt.' },
  { k: 'lev', local: 'بلاد الشام', de: 'Levante · Klostergarten', era: 'Mittelalter', status: 'geplant', x: 382, y: 132, note: 'Mauern, Zisterne, Kräuter und Obstbäume.' },
  { k: 'ke', local: 'Kenya', de: 'Kenia · Shamba', era: 'offen', status: 'geplant', x: 380, y: 196, note: 'Trockenzeit, Wassertanks und Sackgärten.' },
  { k: 'kl', local: 'കേരളം', de: 'Südindien · Kerala', era: 'offen', status: 'geplant', x: 458, y: 172, note: 'Mehrstöckiger Agroforst-Hausgarten.' },
  { k: 'cr', local: 'Costa Rica', de: 'Huerta casera', era: 'offen', status: 'geplant', x: 138, y: 178, note: 'Regen- und Trockenzeit, rasches Wachstum.' }
];

const weltPlayable = (r) => {
  if (!r || r.status !== 'gebaut') return false;
  if (typeof REGIONS !== 'undefined' && (!REGIONS[r.k] || REGIONS[r.k].wip)) return false;
  if (typeof isFrei === 'function' && !isFrei('region:' + r.k)) return false;
  return true;
};

const weltGardenMeta = (k) => {
  if (k === (typeof REGK !== 'undefined' ? REGK : 'sued')) {
    return { saved: true, active: true, year: st.year, day: Math.floor(st.day), beds: BEDS.length, name: GARD.name || 'Unser Garten' };
  }
  if (!store) return { saved: false, active: false };
  try {
    const raw = JSON.parse(store.getItem(gardKey(k)) || 'null');
    if (!raw || !raw.st) return { saved: false, active: false };
    return { saved: true, active: false, year: raw.st.year || Y0, day: Math.floor(raw.day || 1), beds: raw.gard && Array.isArray(raw.gard.beds) ? raw.gard.beds.length : 0, name: (raw.gard && raw.gard.name) || '' };
  } catch (e) { return { saved: false, active: false }; }
};

// Schlichte, kantenlose Papierschnitt-Weltkarte (Siebdruck-Optik, keine externen Bilder)
const weltMapSVG = (selK) => {
  const land = '#c9c4a8', landD = '#b8b293', sea = '#ebe6d6';
  const continents =
    // Nord- & Mittelamerika
    '<path d="M52,58 L128,46 L192,66 L196,94 L172,118 L156,142 L134,162 L144,186 L124,182 L106,154 L86,128 L66,98 Z" fill="' + land + '"/>'
    // Grönland
    + '<path d="M214,32 L252,26 L262,52 L236,64 L216,52 Z" fill="' + landD + '"/>'
    // Südamerika
    + '<path d="M144,186 L186,192 L212,220 L196,264 L168,296 L154,284 L148,236 L136,204 Z" fill="' + land + '"/>'
    // Europa + Island
    + '<path d="M262,62 L276,60 L274,72 L258,72 Z" fill="' + landD + '"/>'
    + '<path d="M286,78 L334,54 L364,62 L372,96 L354,118 L322,124 L292,114 Z" fill="' + land + '"/>'
    // Afrika
    + '<path d="M292,130 L348,128 L388,154 L394,196 L368,256 L334,262 L316,216 L290,172 Z" fill="' + landD + '"/>'
    // Asien + Indien + Japan
    + '<path d="M364,62 L462,48 L560,64 L574,98 L534,126 L496,154 L464,184 L444,162 L416,144 L372,136 L368,96 Z" fill="' + land + '"/>'
    + '<path d="M540,104 L554,96 L556,122 L542,128 Z" fill="' + landD + '"/>'
    // Australien
    + '<path d="M500,226 L554,220 L570,254 L538,272 L498,258 Z" fill="' + landD + '"/>';

  const pins = WELT_REG.map((r) => {
    const active = r.k === (typeof REGK !== 'undefined' ? REGK : 'sued');
    const play = weltPlayable(r);
    const sel = r.k === selK;
    const fill = active ? '#3f7a4d' : play ? '#b8683a' : r.status === 'wip' ? '#9c927d' : '#c0b8a6';
    const ring = (active || sel) ? '<circle cx="' + r.x + '" cy="' + r.y + '" r="' + (sel ? 14 : 11) + '" fill="none" stroke="' + (active ? '#3f7a4d' : '#5e5546') + '" stroke-width="2" opacity="0.65"/>' : '';
    const align = r.x > 490 ? 'end' : r.x < 180 ? 'start' : 'middle';
    const tx = r.x > 490 ? r.x - 10 : r.x < 180 ? r.x + 10 : r.x;
    const ty = r.y < 80 ? r.y + 20 : r.y - 11;
    return '<g class="wkPin' + (play ? ' ok' : ' dim') + (active ? ' act' : '') + '" data-wk="' + r.k + '" tabindex="0" role="button" aria-label="' + esc(r.local + ' (' + r.status + ')') + '">'
      + ring
      + '<circle cx="' + r.x + '" cy="' + r.y + '" r="' + (active ? 7 : play ? 6 : 4.5) + '" fill="' + fill + '" stroke="#fbf8f0" stroke-width="1.8"/>'
      + '<text x="' + tx + '" y="' + ty + '" text-anchor="' + align + '" class="wkLbl' + (active ? ' act' : '') + '">' + esc(r.local) + '</text>'
      + '</g>';
  }).join('');

  return '<svg class="wkMap" viewBox="0 0 640 310" role="img" aria-label="Weltkarte der Gartenregionen">'
    + '<rect x="0" y="0" width="640" height="310" rx="10" fill="' + sea + '"/>'
    + continents + pins + '</svg>';
};

const weltDialog = (selK) => {
  const curK = selK || (typeof REGK !== 'undefined' ? REGK : 'sued');
  const sel = WELT_REG.find((r) => r.k === curK) || WELT_REG[0];
  const selPlay = weltPlayable(sel);
  const selMeta = weltGardenMeta(sel.k);
  const badge = sel.status === 'gebaut' ? (selMeta.active ? 'Aktiver Garten' : 'Bereit') : sel.status === 'wip' ? 'In Arbeit' : 'Geplant';

  let h = '<div class="kicker">Etappe 4 · Regionen & Reise</div><h2 id="dlgT">Weltkarte & Meine Gärten</h2>';
  h += weltMapSVG(sel.k);
  h += '<div class="wkInfo"><div><b>' + esc(sel.local) + '</b> <span class="wkEra">' + esc(sel.de) + (sel.era && sel.era !== 'offen' ? ' · ' + esc(sel.era) : '') + '</span><p>' + esc(sel.note) + '</p></div>'
    + '<span class="wkBadge ' + sel.status + '">' + badge + '</span></div>';
  if (selPlay && !selMeta.active) {
    h += '<div class="btnrow"><button class="btn" id="wkGo" data-k="' + sel.k + '">Zu diesem Garten wechseln</button></div>';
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

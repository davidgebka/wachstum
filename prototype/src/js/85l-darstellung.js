// ---------- Menü „Darstellung“ (C3-8, überarbeitet Welle 2 / P0-2): Palette als Farbkarten-Raster + Technik-Zeile ----------
// Palette wechselt durch Neuladen (vorher save()), gespeichert in localStorage 'wachstum-palette'.
const darstNeu = (fn) => { try { save(); fn(); } catch (e) { console.error(e); } try { const u = new URL(location.href); ['palette', 'bild'].forEach((k) => u.searchParams.delete(k)); location.replace(u.href); } catch (e) { location.reload(); } };
const darstPaletten = () => ['region', 'standard'].concat(Object.keys(STYLE.labor || {}));
const TOPFN = { waldgruen: 'Waldgrün', maigruen: 'Maigrün', blattgruen: 'Blattgrün', kirschbluete: 'Kirschblüte' };
const topfName = (n) => TOPFN[n] || n[0].toUpperCase() + n.slice(1);
const darstSwatches = (n) => {
  if (n === 'region') return FARBEN.abstrakt.farben.filter((x) => x !== 'papier' && x !== 'tinte').map((x) => STYLE.topf[x]); // ihre auffälligsten Farben
  if (n === 'standard') return [TOPF.altrosa, TOPF.papier, TOPF.tinte, TOPF.waldgruen];
  const p = STYLE.labor && STYLE.labor[n];
  if (p && Array.isArray(p.farben) && p.farben.length) return p.farben.slice(0, 4).map((f) => f.farbe || f).filter(Boolean);
  return [TOPF.papier, TOPF.tinte, TOPF.waldgruen, TOPF.terrakotta];
};
const darstLabel = (n) => (n === 'region' ? REG.n : n === 'standard' ? 'Standard' : n.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()));
// Zeile „Technik“: zeigt, ob Bildtafel, Karten und Kantenglättung laufen, den ersten Fehler und die GPU
const darstTechnik = () => {
  let gpu = ''; try { const gl = R.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); gpu = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch (e) { /* ohne WebGL */ }
  const t = ['Bildtafel ' + (PB.an ? 'an' : PB.fall ? 'Rückfall' : 'aus'), 'Karten ' + (kAn() ? 'an' : K.fall ? 'Rückfall' : 'aus'), 'Kantenglättung ' + (PB.a2c ? 'an' : 'aus')];
  if (PB.msg || K.msg) t.push('Fehler: ' + (PB.msg || K.msg)); if (gpu) t.push('GPU: ' + gpu); t.push('Pixel ' + R.getPixelRatio().toFixed(2));
  return t.join(' · ');
};
const bequemHtml = () => '<h2 id="dlgT">Bequem spielen</h2><div class="dsMenu">'
  + '<h3>Lesbarkeit &amp; Bewegung</h3>'
  + '<label class="chrRow chrWet"><input type="checkbox" id="dsRuhig"' + (PROFILE.ruhig ? ' checked' : '') + '><span>Ruhige Bewegung</span></label>'
  + '<label class="chrRow chrWet"><input type="checkbox" id="dsGross"' + (PROFILE.grossText ? ' checked' : '') + '><span>Größere Schrift</span></label>'
  + '<label class="chrRow chrWet"><input type="checkbox" id="dsCb"' + (PROFILE.cbPat ? ' checked' : '') + '><span>Farbenblind-Muster bei Ansichten</span></label>'
  + '<h3>Kurz anhalten beim Vorspulen</h3>'
  + '<label class="chrRow chrWet"><input type="checkbox" id="dsSkE"' + (skipStopPref().ernte ? ' checked' : '') + '><span>Erste Ernte</span></label>'
  + '<label class="chrRow chrWet"><input type="checkbox" id="dsSkF"' + (skipStopPref().frost ? ' checked' : '') + '><span>Frostwarnung</span></label>'
  + '<label class="chrRow chrWet"><input type="checkbox" id="dsSkS"' + (skipStopPref().sturm ? ' checked' : '') + '><span>Sturmwarnung</span></label>'
  + '<label class="chrRow chrWet"><input type="checkbox" id="dsSkV"' + (skipStopPref().vogel ? ' checked' : '') + '><span>Neuer Vogel</span></label>'
  + '<label class="chrRow chrWet"><input type="checkbox" id="dsLeerT"' + (PROFILE.leerTipps === false ? '' : ' checked') + '><span>Vorschläge für leere Beete</span></label>'
  + '<label class="chrRow chrWet"><input type="checkbox" id="dsTft"' + (st.tagFuerTag ? ' checked' : '') + '><span>Tag für Tag (hält nach jedem Tag an)</span></label></div>';
const bindBequem = (el) => {
  const sw = (id, key) => { const c = el.querySelector(id); if (c) c.onchange = () => { PROFILE[key] = c.checked; applyA11y(); save(); }; };
  sw('#dsRuhig', 'ruhig'); sw('#dsGross', 'grossText'); sw('#dsCb', 'cbPat');
  const lt = el.querySelector('#dsLeerT'); if (lt) lt.onchange = () => { PROFILE.leerTipps = lt.checked; save(); if (typeof renderPanel === 'function') renderPanel(); };
  [['#dsSkE', 'ernte'], ['#dsSkF', 'frost'], ['#dsSkS', 'sturm'], ['#dsSkV', 'vogel']].forEach(([id, k]) => { const c = el.querySelector(id); if (c) c.onchange = () => { PROFILE.skipStop = Object.assign(skipStopPref(), { [k]: c.checked }); save(); }; });
  const tft = el.querySelector('#dsTft'); if (tft) tft.onchange = () => { st.tagFuerTag = tft.checked; save(); };
};
ACT.bequem = () => modal(bequemHtml(), bindBequem);
const darstPreviewCols = (pal, bild, nacht, sz) => {
  const abstr = bild === 'abstrakt';
  const lab = STYLE.labor && STYLE.labor[pal];
  const baseLab = lab ? (lab.wie ? STYLE.labor[lab.wie] : lab) : null;
  const fromPal = (i, fb) => {
    if (pal === 'region') return (STYLE.topf && STYLE.topf[FARBEN.liste[i]]) || fb;
    if (pal === 'standard') return [TOPF.altrosa, TOPF.papier, TOPF.tinte, TOPF.waldgruen, TOPF.terrakotta, TOPF.maigruen, TOPF.meer, TOPF.holz][i % 8] || fb;
    if (baseLab && Array.isArray(baseLab.farben) && baseLab.farben.length) {
      const f = baseLab.farben[i % baseLab.farben.length];
      return (f && (f.farbe || f)) || fb;
    }
    return fb;
  };
  const sw = darstSwatches(pal);
  const pick = (k, fb) => (pal === 'region' && STYLE.topf && STYLE.topf[k]) || fb;
  let sky = nacht ? pick('indigo', TOPF.indigo) : (pal === 'standard' ? TOPF.meer : pick('meer', fromPal(0, TOPF.meer)));
  let hill = nacht ? pick('tinte', TOPF.tinte) : (pal === 'standard' ? TOPF.waldgruen : (sw[1] || pick('waldgruen', TOPF.waldgruen)));
  let lawn = sz === 'winter' ? pick('schnee', TOPF.schnee) : sz === 'herbst' ? pick('ocker', TOPF.ocker) : abstr ? (sw[0] || pick('maigruen', TOPF.maigruen)) : (pal === 'standard' ? TOPF.maigruen : pick('maigruen', fromPal(2, TOPF.maigruen)));
  let leaf = sz === 'winter' ? pick('sand', TOPF.sand) : sz === 'herbst' ? pick('terrakotta', TOPF.terrakotta) : sz === 'frueh' ? pick('kirschbluete', TOPF.kirschbluete) : (pal === 'standard' ? TOPF.waldgruen : pick('waldgruen', sw[2] || TOPF.waldgruen));
  const wall = pick('creme', TOPF.creme), roof = pick('terrakotta', pal === 'standard' ? TOPF.altrosa : (sw[0] || TOPF.terrakotta)), soil = pick('dunkelholz', TOPF.dunkelholz);
  const bed = pick('holz', TOPF.holz), water = nacht ? pick('indigo', TOPF.indigo) : pick('schieferblau', TOPF.schieferblau), fig = pick('altrosa', sw[3] || TOPF.altrosa);
  const crop = sz === 'winter' ? pick('sand', TOPF.sand) : pick('blattgruen', TOPF.blattgruen), ink = pick('tinte', TOPF.tinte), sun = nacht ? pick('creme', TOPF.creme) : pick('ocker', TOPF.ocker);
  if (nacht) { lawn = 'color-mix(in srgb,' + lawn + ' 55%,' + ink + ')'; leaf = 'color-mix(in srgb,' + leaf + ' 58%,' + ink + ')'; }
  return { sky, hill, lawn, leaf, wall, roof, soil, bed, water, fig, crop, ink, sun, nacht };
};
const darstPreviewSvg = (pal, bild, nacht, sz) => {
  const c = darstPreviewCols(pal, bild, nacht, sz);
  return '<svg viewBox="0 0 360 128" width="100%" aria-hidden="true" style="display:block;width:100%;height:auto;background:' + esc(c.sky) + '">'
    + '<rect x="0" y="0" width="360" height="74" fill="' + esc(c.sky) + '"/>'
    + (c.nacht ? '<circle cx="312" cy="24" r="10" fill="' + esc(c.sun) + '"/><circle cx="316" cy="21" r="8" fill="' + esc(c.sky) + '"/>' : '<circle cx="312" cy="24" r="12" fill="' + esc(c.sun) + '"/>')
    + '<polygon points="0,72 68,42 152,66 238,38 320,62 360,48 360,76 0,76" fill="' + esc(c.hill) + '" opacity="0.55"/>'
    + '<rect x="0" y="68" width="360" height="60" fill="' + esc(c.lawn) + '"/>'
    // Teich
    + '<ellipse cx="292" cy="100" rx="44" ry="15" fill="' + esc(c.water) + '"/>'
    + '<ellipse cx="288" cy="98" rx="22" ry="6" fill="' + esc(c.sky) + '" opacity="0.28"/>'
    // Hütte / Schuppen
    + '<rect x="40" y="54" width="58" height="36" fill="' + esc(c.wall) + '"/>'
    + '<polygon points="32,56 69,34 106,56" fill="' + esc(c.roof) + '"/>'
    + '<rect x="61" y="68" width="15" height="22" fill="' + esc(c.soil) + '"/>'
    // Baum
    + '<rect x="130" y="58" width="9" height="34" fill="' + esc(c.soil) + '"/>'
    + '<circle cx="134" cy="48" r="21" fill="' + esc(c.leaf) + '"/>'
    + '<circle cx="148" cy="54" r="13" fill="' + esc(c.leaf) + '" opacity="0.82"/>'
    // Hochbeet + Pflanzen
    + '<rect x="168" y="84" width="70" height="20" fill="' + esc(c.bed) + '"/>'
    + '<rect x="172" y="80" width="62" height="9" fill="' + esc(c.soil) + '"/>'
    + '<circle cx="184" cy="79" r="5" fill="' + esc(c.crop) + '"/><circle cx="203" cy="78" r="6" fill="' + esc(c.crop) + '"/><circle cx="222" cy="79" r="5" fill="' + esc(c.crop) + '"/>'
    // Figur
    + '<rect x="112" y="84" width="10" height="16" fill="' + esc(c.fig) + '"/>'
    + '<circle cx="117" cy="79" r="5" fill="' + esc(c.wall) + '"/>'
    + '<path d="M111 76 Q117 70 123 76 Z" fill="' + esc(c.ink) + '"/>'
    // Vogel / Tier
    + '<ellipse cx="262" cy="108" rx="7" ry="4" fill="' + esc(c.wall) + '"/>'
    + '<circle cx="269" cy="104" r="3" fill="' + esc(c.wall) + '"/>'
    + '<polygon points="272,104 276,105 272,106" fill="' + esc(c.roof) + '"/>'
    + '</svg>';
};
const darstHtml = () => {
  const pal = STYLE.paletteName || 'standard';
  const maxN = STYLE.paletteMaxN || 0;
  const custom = STYLE.paletteCustom || {};
  const baseCols = STYLE.paletteBaseColors || [];
  const lab = STYLE.labor && STYLE.labor[pal];
  const baseLab = lab ? (lab.wie ? STYLE.labor[lab.wie] : lab) : null;
  const cards = darstPaletten().map((n) => {
    const sw = darstSwatches(n).map((c) => '<i style="background:' + esc(c) + '"></i>').join('');
    return '<button type="button" class="dsPalBtn" data-v="' + esc(n) + '" aria-pressed="' + (n === pal) + '"><span class="dsSw">' + sw + '</span><b>' + esc(darstLabel(n)) + '</b></button>';
  }).join('');
  const countOpts = [[0, 'Alle'], [4, '4'], [8, '8'], [12, '12'], [16, '16'], [20, '20']];
  const countBtns = countOpts.map(([n, t]) => '<button type="button" data-n="' + n + '" aria-pressed="' + (maxN === n) + '">' + t + '</button>').join('');
  const swEdit = baseCols.map((c, i) => {
    const cur = (custom[i] && /^#[0-9a-f]{6}$/i.test(custom[i])) ? custom[i] : c;
    const tip = pal === 'region' ? topfName(FARBEN.liste[i]) : baseLab && baseLab.farben[i] ? baseLab.farben[i].info : 'Farbe ' + (i + 1);
    return '<label class="dsEditSw" title="' + esc(tip) + '"><input type="color" data-i="' + i + '" value="' + esc(cur) + '"><span>' + esc(cur.toUpperCase()) + '</span></label>';
  }).join('');
  return '<h2 id="dlgT">Darstellung</h2><div class="dsMenu">'
    + '<div id="dsPrev" style="overflow:hidden;background:var(--soft)">' + darstPreviewSvg(pal, STYLE.abstrakt ? 'abstrakt' : '', false, 'sommer') + '</div>'
    + '<div class="btnrow" style="margin:6px 0 8px;flex-wrap:wrap"><div class="cseg" id="dsPrevZeit" role="group" aria-label="Tageszeit">'
    + [['tag', 'Tag', 'sonne'], ['nacht', 'Nacht', 'mond']].map(([k, t, z]) => '<button type="button" data-z="' + k + '" aria-pressed="' + (k === 'tag') + '" aria-label="' + t + '" data-tip="' + t + '">' + zeichen(z, { g: 22 }) + '</button>').join('')
    + '</div><div class="cseg" id="dsPrevSz" role="group" aria-label="Jahreszeit">'
    + [['frueh', 'Frühling', 'bluete'], ['sommer', 'Sommer', 'sonne'], ['herbst', 'Herbst', 'blatt'], ['winter', 'Winter', 'flocke']].map(([k, t, z]) => '<button type="button" data-s="' + k + '" aria-pressed="' + (k === 'sommer') + '" aria-label="' + t + '" data-tip="' + t + '">' + zeichen(z, { g: 22 }) + '</button>').join('')
    + '</div><button type="button" class="mini" id="dsCmp" aria-pressed="false">Vergleichen</button></div>'
    + '<h3>Beetschilder</h3><div class="cseg" id="dsBedLbls" role="group" aria-label="Beetschilder">'
    + [['auto', 'Automatisch'], ['on', 'Immer zeigen'], ['off', 'Aus']].map(([v, t]) => '<button type="button" data-v="' + v + '" aria-pressed="' + ((PROFILE.bedLbls || 'auto') === v) + '">' + t + '</button>').join('')
    + '</div><p class="dsHint">Automatisch blendet die Namen beim Beobachten nach ein paar Sekunden aus; reife Beete zeigen weiter den Korb.</p>'
    + '<h3>Bild</h3><div class="cseg" id="dsBild" role="group" aria-label="Bild"><button type="button" data-v="" aria-pressed="' + !STYLE.abstrakt + '">Darstellend</button><button type="button" data-v="abstrakt" aria-pressed="' + STYLE.abstrakt + '">Abstrakt</button></div>'
    + '<p class="dsHint">Abstrakt zeigt den Garten in sechs Druckfarben, ohne Zwischentöne und mit farbigem Rasen.</p>'
    + '<h3>Farbpalette</h3><div class="dsPalGrid" id="dsPal" role="group" aria-label="Farbpalette wählen">' + cards + '</div>'
    + '<p class="dsHint">Erst „Übernehmen“ speichert und lädt neu. So kannst du alle Paletten in Ruhe in der Vorschau vergleichen.</p>'
    + '<div class="btnrow"><button type="button" class="btn" id="dsSave" disabled>Übernehmen</button><button type="button" class="btn ghost" id="dsCancel">Zurück</button></div>'
    + '<div class="btnrow"><button type="button" class="btn ghost" id="dsGoBequem">Bequem spielen (Schrift, Bewegung, Pausen)</button></div>'
    + '<h3>Technik</h3><p class="dsHint" id="dsTechnik">' + esc(darstTechnik()) + '</p>'
    + (baseCols.length ? '<details class="tischD"><summary>Farbwerte bearbeiten (' + baseCols.length + ')</summary>'
      + '<h3>Farbanzahl (Reduktion)</h3><div class="cseg" id="dsCount" role="group" aria-label="Anzahl Farben">' + countBtns + '</div>'
      + '<div class="dsEditGrid" id="dsEdit">' + swEdit + '</div>'
      + '<div class="dsActions"><button type="button" class="btn ghost" id="dsReset">Zurücksetzen</button><button type="button" class="btn ghost" id="dsCopy">JSON kopieren</button></div></details>' : '')
    + '</div>';
};
const applyA11y = () => {
  REDUCE = !!PROFILE.ruhig || matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.toggle('ruhig', !!PROFILE.ruhig);
  document.body.classList.toggle('grossText', !!PROFILE.grossText);
  document.body.classList.toggle('cbPat', !!PROFILE.cbPat);
  document.body.classList.toggle('bedLblAn', PROFILE.bedLbls === 'on');
  document.body.classList.toggle('bedLblAus', PROFILE.bedLbls === 'off');
};
applyA11y();
ACT.darst = () => modal(darstHtml(), (el) => {
  const origPal = STYLE.paletteName || 'standard';
  const origBild = STYLE.abstrakt ? 'abstrakt' : '';
  const origN = STYLE.paletteMaxN || 0;
  const origCustomJson = JSON.stringify(STYLE.paletteCustom || {});
  let draftPal = origPal, draftBild = origBild, prevNacht = false, prevSz = 'sommer', cmpOn = false;
  const draftCustom = Object.assign({}, STYLE.paletteCustom || {});
  let draftN = origN;
  const saveBtn = el.querySelector('#dsSave'), prevEl = el.querySelector('#dsPrev'), cmpBtn = el.querySelector('#dsCmp');
  const updPrev = () => {
    if (prevEl) {
      prevEl.innerHTML = cmpOn
        ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px"><div><small style="display:block;padding:2px 4px;font-weight:700">Aktuell: ' + esc(darstLabel(origPal)) + '</small>' + darstPreviewSvg(origPal, origBild, prevNacht, prevSz) + '</div><div><small style="display:block;padding:2px 4px;font-weight:700">Vorschau: ' + esc(darstLabel(draftPal)) + '</small>' + darstPreviewSvg(draftPal, draftBild, prevNacht, prevSz) + '</div></div>'
        : darstPreviewSvg(draftPal, draftBild, prevNacht, prevSz);
    }
    const dirty = draftPal !== origPal || draftBild !== origBild || draftN !== origN || JSON.stringify(draftCustom) !== origCustomJson;
    if (saveBtn) saveBtn.disabled = !dirty;
  };
  if (cmpBtn) cmpBtn.onclick = () => { cmpOn = !cmpOn; cmpBtn.setAttribute('aria-pressed', String(cmpOn)); updPrev(); };
  el.querySelectorAll('#dsPrevZeit button').forEach((b) => { b.onclick = () => { prevNacht = b.dataset.z === 'nacht'; el.querySelectorAll('#dsPrevZeit button').forEach((x) => x.setAttribute('aria-pressed', x === b)); updPrev(); }; });
  el.querySelectorAll('#dsPrevSz button').forEach((b) => { b.onclick = () => { prevSz = b.dataset.s; el.querySelectorAll('#dsPrevSz button').forEach((x) => x.setAttribute('aria-pressed', x === b)); updPrev(); }; });
  const gb = el.querySelector('#dsGoBequem'); if (gb) gb.onclick = () => { zuDlg(); ACT.bequem(); };
  const cn = el.querySelector('#dsCancel'); if (cn) cn.onclick = () => zuDlg();
  bindBequem(el);
  el.querySelectorAll('#dsBedLbls button').forEach((b) => {
    b.onclick = () => {
      PROFILE.bedLbls = b.dataset.v;
      el.querySelectorAll('#dsBedLbls button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      applyA11y();
      save();
    };
  });
  el.querySelectorAll('#dsBild button').forEach((b) => { b.onclick = () => { draftBild = b.dataset.v || ''; el.querySelectorAll('#dsBild button').forEach((x) => x.setAttribute('aria-pressed', x === b)); updPrev(); }; });
  el.querySelectorAll('#dsPal button').forEach((b) => { b.onclick = () => { draftPal = b.dataset.v; el.querySelectorAll('#dsPal button').forEach((x) => x.setAttribute('aria-pressed', x === b)); updPrev(); }; });
  if (saveBtn) saveBtn.onclick = () => darstNeu(() => {
    if (draftBild) localStorage.setItem('wachstum-bild', draftBild); else localStorage.removeItem('wachstum-bild');
    if (draftPal !== origPal) {
      if (draftPal === 'region') localStorage.removeItem('wachstum-palette'); else localStorage.setItem('wachstum-palette', draftPal);
      localStorage.removeItem('wachstum-palette-custom'); localStorage.removeItem('wachstum-palette-n');
    } else {
      if (draftN > 0) localStorage.setItem(STYLE.paletteKeys.n, String(draftN)); else localStorage.removeItem(STYLE.paletteKeys.n);
      if (Object.keys(draftCustom).length) localStorage.setItem(STYLE.paletteKeys.c, JSON.stringify(draftCustom)); else localStorage.removeItem(STYLE.paletteKeys.c);
    }
  });
  const markCount = () => { el.querySelectorAll('#dsEdit .dsEditSw').forEach((sw, i) => { const weg = draftN > 0 && i >= draftN; sw.style.opacity = weg ? '0.28' : '1'; sw.style.filter = weg ? 'grayscale(1)' : 'none'; }); };
  markCount();
  el.querySelectorAll('#dsCount button').forEach((b) => {
    b.onclick = () => {
      draftN = parseInt(b.dataset.n, 10) || 0;
      el.querySelectorAll('#dsCount button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      markCount();
      updPrev();
    };
  });
  el.querySelectorAll('#dsEdit input[type=color]').forEach((inp) => {
    inp.oninput = () => {
      draftCustom[inp.dataset.i] = inp.value;
      const sp = inp.parentNode.querySelector('span'); if (sp) sp.textContent = inp.value.toUpperCase();
      updPrev();
    };
  });
  const rs = el.querySelector('#dsReset');
  if (rs) rs.onclick = () => darstNeu(() => { localStorage.removeItem(STYLE.paletteKeys.c); localStorage.removeItem(STYLE.paletteKeys.n); });
  const cp = el.querySelector('#dsCopy');
  if (cp) cp.onclick = () => {
    const base = (STYLE.paletteBaseColors || []).map((c, i) => draftCustom[i] || c);
    const json = JSON.stringify({ palette: STYLE.paletteName, maxColors: draftN || base.length, colors: base }, null, 2);
    try { navigator.clipboard.writeText(json); toast('Paletten-JSON kopiert.'); } catch (e) { console.log(json); toast('JSON in die Konsole ausgegeben.'); }
  };
});

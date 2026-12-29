// ---------- Menü „Darstellung“ (C3-8, überarbeitet Welle 2 / P0-2): Palette als Farbkarten-Raster + Technik-Zeile ----------
// Palette wechselt durch Neuladen (vorher save()), gespeichert in localStorage 'wachstum-palette'.
// Der archivierte Stil `klassisch` (E15) und weiße Schnittkanten (E16) sind nicht mehr im Spielermenü; ?stil=klassisch bleibt rein intern als Rückfallpfad erreichbar.
const darstNeu = (fn) => { try { save(); fn(); } catch (e) { console.error(e); } try { const u = new URL(location.href); ['stil', 'palette', 'bild'].forEach((k) => u.searchParams.delete(k)); location.replace(u.href); } catch (e) { location.reload(); } };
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
  + '<label class="chrRow chrWet"><input type="checkbox" id="dsTft"' + (st.tagFuerTag ? ' checked' : '') + '><span>Tag für Tag (hält nach jedem Tag an)</span></label></div>';
const bindBequem = (el) => {
  const sw = (id, key) => { const c = el.querySelector(id); if (c) c.onchange = () => { PROFILE[key] = c.checked; applyA11y(); save(); }; };
  sw('#dsRuhig', 'ruhig'); sw('#dsGross', 'grossText'); sw('#dsCb', 'cbPat');
  [['#dsSkE', 'ernte'], ['#dsSkF', 'frost'], ['#dsSkS', 'sturm'], ['#dsSkV', 'vogel']].forEach(([id, k]) => { const c = el.querySelector(id); if (c) c.onchange = () => { PROFILE.skipStop = Object.assign(skipStopPref(), { [k]: c.checked }); save(); }; });
  const tft = el.querySelector('#dsTft'); if (tft) tft.onchange = () => { st.tagFuerTag = tft.checked; save(); };
};
ACT.bequem = () => modal(bequemHtml(), bindBequem);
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
    + '<h3>Beetschilder</h3><div class="cseg" id="dsBedLbls" role="group" aria-label="Beetschilder">'
    + [['auto', 'Automatisch'], ['on', 'Immer zeigen'], ['off', 'Aus']].map(([v, t]) => '<button type="button" data-v="' + v + '" aria-pressed="' + ((PROFILE.bedLbls || 'auto') === v) + '">' + t + '</button>').join('')
    + '</div><p class="dsHint">Automatisch blendet die Namen beim Beobachten nach ein paar Sekunden aus; reife Beete zeigen weiter den Korb.</p>'
    + '<h3>Bild</h3><div class="cseg" id="dsBild" role="group" aria-label="Bild"><button type="button" data-v="" aria-pressed="' + !STYLE.abstrakt + '">Darstellend</button><button type="button" data-v="abstrakt" aria-pressed="' + STYLE.abstrakt + '">Abstrakt</button></div>'
    + '<p class="dsHint">Abstrakt zeigt den Garten in sechs Druckfarben, ohne Zwischentöne und mit farbigem Rasen.</p>'
    + '<h3>Farbpalette</h3><div class="dsPalGrid" id="dsPal" role="group" aria-label="Farbpalette wählen">' + cards + '</div>'
    + '<p class="dsHint">Jede Region hat ihre eigenen Farben; Garten, Kleidung und Oberfläche richten sich danach. Eine andere Palette gilt in allen Regionen. Änderungen speichern den Garten und laden die Seite neu.</p>'
    + '<div class="btnrow"><button type="button" class="btn ghost" id="dsGoBequem">Bequem spielen (Schrift, Bewegung, Pausen)</button></div>'
    + '<h3>Technik</h3><p class="dsHint" id="dsTechnik">' + esc(darstTechnik()) + '</p>'
    + (baseCols.length ? '<details class="tischD"><summary>Farbwerte bearbeiten (' + baseCols.length + ')</summary>'
      + '<h3>Farbanzahl (Reduktion)</h3><div class="cseg" id="dsCount" role="group" aria-label="Anzahl Farben">' + countBtns + '</div>'
      + '<div class="dsEditGrid" id="dsEdit">' + swEdit + '</div>'
      + '<div class="dsActions"><button type="button" class="btn" id="dsApply">Übernehmen &amp; neu laden</button><button type="button" class="btn ghost" id="dsReset">Zurücksetzen</button><button type="button" class="btn ghost" id="dsCopy">JSON kopieren</button></div></details>' : '')
    + '</div>';
};
const applyA11y = () => {
  REDUCE = !!PROFILE.ruhig || matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.toggle('ruhig', !!PROFILE.ruhig);
  document.body.classList.toggle('grossText', !!PROFILE.grossText);
  document.body.classList.toggle('cbPat', !!PROFILE.cbPat);
  document.body.classList.toggle('bedLblAn', PROFILE.bedLbls === 'on');
  document.body.classList.toggle('bedLblAus', PROFILE.bedLbls === 'off');
  if (typeof THAUS !== 'undefined') document.body.classList.toggle('thEpaper', !!THAUS);
};
applyA11y();
ACT.darst = () => modal(darstHtml(), (el) => {
  const draftCustom = Object.assign({}, STYLE.paletteCustom || {});
  let draftN = STYLE.paletteMaxN || 0;
  const gb = el.querySelector('#dsGoBequem'); if (gb) gb.onclick = () => { zuDlg(); ACT.bequem(); };
  bindBequem(el);
  el.querySelectorAll('#dsBedLbls button').forEach((b) => {
    b.onclick = () => {
      PROFILE.bedLbls = b.dataset.v;
      el.querySelectorAll('#dsBedLbls button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      applyA11y();
      save();
    };
  });
  el.querySelectorAll('#dsBild button').forEach((b) => { b.onclick = () => { if (b.getAttribute('aria-pressed') !== 'true') darstNeu(() => { if (b.dataset.v) localStorage.setItem('wachstum-bild', b.dataset.v); else localStorage.removeItem('wachstum-bild'); }); }; });
  el.querySelectorAll('#dsPal button').forEach((b) => {
    b.onclick = () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      darstNeu(() => { if (b.dataset.v === 'region') localStorage.removeItem('wachstum-palette'); else localStorage.setItem('wachstum-palette', b.dataset.v); localStorage.removeItem('wachstum-palette-custom'); localStorage.removeItem('wachstum-palette-n'); });
    };
  });
  const markCount = () => { el.querySelectorAll('#dsEdit .dsEditSw').forEach((sw, i) => { const weg = draftN > 0 && i >= draftN; sw.style.opacity = weg ? '0.28' : '1'; sw.style.filter = weg ? 'grayscale(1)' : 'none'; }); };
  markCount();
  el.querySelectorAll('#dsCount button').forEach((b) => {
    b.onclick = () => {
      draftN = parseInt(b.dataset.n, 10) || 0;
      el.querySelectorAll('#dsCount button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      markCount();
    };
  });
  el.querySelectorAll('#dsEdit input[type=color]').forEach((inp) => {
    inp.oninput = () => {
      draftCustom[inp.dataset.i] = inp.value;
      const sp = inp.parentNode.querySelector('span'); if (sp) sp.textContent = inp.value.toUpperCase();
    };
  });
  const ap = el.querySelector('#dsApply');
  if (ap) ap.onclick = () => darstNeu(() => {
    if (draftN > 0) localStorage.setItem(STYLE.paletteKeys.n, String(draftN)); else localStorage.removeItem(STYLE.paletteKeys.n);
    if (Object.keys(draftCustom).length) localStorage.setItem(STYLE.paletteKeys.c, JSON.stringify(draftCustom)); else localStorage.removeItem(STYLE.paletteKeys.c);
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

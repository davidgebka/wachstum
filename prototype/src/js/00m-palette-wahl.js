// ---------- Palettenlabor (C3-7): Palette per Adresse wählen ----------
// ?palette=NAME wählt eine Palette (STYLE.paletten oder die Tabellen in 00l-paletten-labor.js) und merkt sie in localStorage 'wachstum-palette'; ?palette=standard löscht die Wahl.
// Unbekannte Namen: Warnung in der Konsole, es gilt der Standard. Die Wahl gilt beim Laden (Gruppen werden beim Laden gelesen); gewählt wird obenauf über die Palette des Stils.
STYLE.effekte = STYLE.effekte || {}; // Effektwerte je Palette (siehe 00l)
(() => {
  for (const n in STYLE.labor || {}) { // Tabelle „Farbe -> Rollen“ in die flache Palette Rolle -> Farbe umsetzen
    const L = STYLE.labor[n], B = L.wie ? STYLE.labor[L.wie] : L, t = {};
    (B.farben || []).forEach((f) => f.rollen.split(/\s+/).filter(Boolean).forEach((r) => { t[r] = f.farbe; }));
    STYLE.paletten[n] = Object.assign(t, B.stufen || {});
    STYLE.effekte[n] = Object.assign({}, B.effekte, L.effekte);
  }
  const KEY = 'wachstum-palette', KEY_N = 'wachstum-palette-n', KEY_C = 'wachstum-palette-custom';
  let q = null, s = null, name = null, custom = {}, maxN = 0;
  try {
    q = new URLSearchParams(location.search).get('palette');
    if (q === 'standard') localStorage.setItem(KEY, 'standard');
    s = localStorage.getItem(KEY);
    maxN = parseInt(localStorage.getItem(KEY_N) || '0', 10) || 0;
    const rawC = localStorage.getItem(KEY_C);
    if (rawC) custom = JSON.parse(rawC) || {};
  } catch (e) {}
  const explicitStd = q === 'standard' || (!q && s === 'standard');
  name = explicitStd ? null : (q || s);
  const a = STYLE.stile[STYLE.akt];
  // Ohne Wahl gelten die Farben der Region (15b-regionspalette.js). Wer früher basis20 von Hand geändert hat, behält basis20 mit seinen Farben.
  if (!name && !explicitStd && (Object.keys(custom).length || maxN)) name = 'basis20';
  const useDefault = !name && !explicitStd && a && a.defaultPalette && Object.prototype.hasOwnProperty.call(STYLE.paletten, a.defaultPalette);
  if (useDefault) name = a.defaultPalette;
  if (name && !Object.prototype.hasOwnProperty.call(STYLE.paletten, name)) { console.warn('Palette „' + name + '“ ist unbekannt, es gilt der Standard. Bekannt: ' + Object.keys(STYLE.paletten).join(', ')); if (name === s) try { localStorage.removeItem(KEY); } catch (e) {} name = null; }
  else if (name && q && !useDefault) try { localStorage.setItem(KEY, name); } catch (e) {}

  // Perzeptuelle Farbabstands-Hilfe für strikte Palettenbindung & Farbreduktion (z. B. 4/8/12/16/20 Farben)
  const hexToRgb = (h) => {
    if (!h || typeof h !== 'string') return null;
    const m = h.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i); if (!m) return null;
    let x = m[1]; if (x.length === 3) x = x[0] + x[0] + x[1] + x[1] + x[2] + x[2];
    const n = parseInt(x, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const normHex = (h) => { const c = hexToRgb(h); return c ? '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('') : h; };
  const cDist = (a1, b1) => 0.3 * (a1[0] - b1[0]) ** 2 + 0.59 * (a1[1] - b1[1]) ** 2 + 0.11 * (a1[2] - b1[2]) ** 2;
  const pickNearest = (hex, pool) => {
    const rgb = hexToRgb(hex); if (!rgb || !pool || !pool.length) return hex;
    let best = pool[0], bd = Infinity;
    for (let i = 0; i < pool.length; i++) {
      const pr = hexToRgb(pool[i]); if (!pr) continue;
      const d = cDist(rgb, pr); if (d < bd) { bd = d; best = pool[i]; }
    }
    return best;
  };
  // Deterministische Teilmenge von N Farben (spreizt Helligkeit + Kontrast gleichmäßig über die Basisfarben)
  const reducePool = (cols, n) => {
    const uniq = [...new Set(cols.map(normHex).filter((x) => /^#[0-9a-f]{6}$/i.test(x)))];
    if (!n || n <= 0 || uniq.length <= n) return uniq;
    const luma = (h) => { const [r, g, b] = hexToRgb(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const sorted = uniq.slice().sort((x, y) => luma(x) - luma(y));
    const out = [];
    for (let i = 0; i < n; i++) out.push(sorted[Math.round(i * (sorted.length - 1) / Math.max(1, n - 1))]);
    return [...new Set(out)];
  };

  // Aktive Farbliste aus dem gewählten Preset + Benutzer-Überschreibungen + optionalem Farbenlimit
  const lab = name && STYLE.labor && STYLE.labor[name];
  const baseLab = lab ? (lab.wie ? STYLE.labor[lab.wie] : lab) : null;
  const presetCols = baseLab && Array.isArray(baseLab.farben) ? baseLab.farben.map((f) => normHex(f.farbe)) : [];
  const editedCols = presetCols.map((c, i) => (custom[i] && hexToRgb(custom[i])) ? normHex(custom[i]) : (custom[c] && hexToRgb(custom[c])) ? normHex(custom[c]) : c);
  const activeColors = editedCols.length ? reducePool(editedCols, maxN) : [];

  if (name && a && a.palette) { // nur Stile mit Palette (papier); klassisch bleibt bei Literalen
    // Benutzer-Änderungen & Farbanzahl-Limit in die aktive Palette einspielen
    if (editedCols.length && STYLE.paletten[name]) {
      const t = Object.assign({}, STYLE.paletten[name]);
      if (baseLab && Array.isArray(baseLab.farben)) {
        baseLab.farben.forEach((f, i) => {
          const col = editedCols[i];
          const finalCol = activeColors.length ? pickNearest(col, activeColors) : col;
          f.rollen.split(/\s+/).filter(Boolean).forEach((r) => { t[r] = finalCol; });
        });
      }
      Object.keys(t).forEach((k) => { if (activeColors.length && hexToRgb(t[k])) t[k] = pickNearest(t[k], activeColors); });
      STYLE.paletten[name] = t;
    }
    a.palette = [].concat(a.palette, name);
    const e = STYLE.effekte[name] || {};
    if (e.flach) STYLE.palette.flach = true;
    ['nach', 'papierschnitt', 'beet'].forEach((k) => { if (e[k]) a[k] = Object.assign({}, a[k], e[k]); });
    STYLE._leeren();
  } else name = null;

  STYLE.paletteName = name || 'standard';
  STYLE.paletteUser = !!(name && !useDefault);
  STYLE.paletteMaxN = maxN;
  STYLE.paletteCustom = custom;
  STYLE.paletteBaseColors = presetCols;
  STYLE.paletteActiveColors = activeColors;
  STYLE.palErsatz = null; // Regionspalette: feste Zuordnung Topffarbe -> Regionsfarbe
  STYLE.palNah = pickNearest;
  STYLE.palSnap = (hex) => { const P = STYLE.paletteActiveColors; if (!P.length || !hexToRgb(hex)) return hex; const h = normHex(hex); const E = STYLE.palErsatz; return E ? E[h] || E[pickNearest(h, Object.keys(E))] : pickNearest(h, P); }; // fremde Farbe: erst die nächste Topffarbe, dann deren Ersatz
  STYLE.paletteRegion = !!useDefault;
  STYLE.paletteKeys = { n: KEY_N, c: KEY_C };
  STYLE.palHex = (role, fallback) => {
    try { const v = STYLE.palette && STYLE.palette.rolle(role); if (v && v !== '#ff00ff') return STYLE.palSnap(v); } catch (e) {}
    return fallback ? STYLE.palSnap(fallback) : TOPF.papier;
  };
  STYLE.palReduce = reducePool;
})();
const palSnap = (hex) => (typeof STYLE !== 'undefined' && STYLE.palSnap ? STYLE.palSnap(hex) : hex);
const palHex = (role, fallback) => (typeof STYLE !== 'undefined' && STYLE.palHex ? STYLE.palHex(role, fallback) : fallback);

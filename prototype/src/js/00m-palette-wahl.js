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
  const KEY = 'wachstum-palette'; let q = null, s = null, name = null;
  try { q = new URLSearchParams(location.search).get('palette'); if (q === 'standard') localStorage.setItem(KEY, 'standard'); s = localStorage.getItem(KEY); } catch (e) {}
  const explicitStd = q === 'standard' || (!q && s === 'standard');
  name = explicitStd ? null : (q || s);
  const a = STYLE.stile[STYLE.akt];
  const useDefault = !name && !explicitStd && a && a.defaultPalette && Object.prototype.hasOwnProperty.call(STYLE.paletten, a.defaultPalette);
  if (useDefault) name = a.defaultPalette;
  if (name && !Object.prototype.hasOwnProperty.call(STYLE.paletten, name)) { console.warn('Palette „' + name + '“ ist unbekannt, es gilt der Standard. Bekannt: ' + Object.keys(STYLE.paletten).join(', ')); if (name === s) try { localStorage.removeItem(KEY); } catch (e) {} name = null; }
  else if (name && q && !useDefault) try { localStorage.setItem(KEY, name); } catch (e) {}
  if (name && a && a.palette) { // nur Stile mit Palette (papier); klassisch bleibt bei Literalen
    a.palette = [].concat(a.palette, name);
    const e = STYLE.effekte[name] || {};
    if (e.flach) STYLE.palette.flach = true;
    ['nach', 'papierschnitt', 'beet'].forEach((k) => { if (e[k]) a[k] = Object.assign({}, a[k], e[k]); });
    STYLE._leeren();
  } else name = null;
  STYLE.paletteName = name || 'standard';
  STYLE.paletteUser = !!(name && !useDefault);
})();

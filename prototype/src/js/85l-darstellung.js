// ---------- Menü „Darstellung“ (C3-8, überarbeitet Welle 2 / P0-2): Palette als Farbkarten-Raster + Technik-Zeile ----------
// Palette wechselt durch Neuladen (vorher save()), gespeichert in localStorage 'wachstum-palette'.
// Der archivierte Stil `klassisch` (E15) und weiße Schnittkanten (E16) sind nicht mehr im Spielermenü; ?stil=klassisch bleibt rein intern als Rückfallpfad erreichbar.
const darstNeu = (fn) => { try { save(); fn(); } catch (e) { console.error(e); } try { const u = new URL(location.href); ['stil', 'palette'].forEach((k) => u.searchParams.delete(k)); location.replace(u.href); } catch (e) { location.reload(); } };
const darstPaletten = () => ['standard'].concat(Object.keys(STYLE.labor || {}));
const darstSwatches = (n) => {
  if (n === 'standard') return ['#d98d96', '#f2e4c2', '#1c1716', '#3d862c'];
  const p = STYLE.labor && STYLE.labor[n];
  if (p && Array.isArray(p.farben) && p.farben.length) return p.farben.slice(0, 4).map((f) => f.farbe || f).filter(Boolean);
  return ['#ede5d4', '#1c1716', '#3d862c', '#c84429'];
};
const darstLabel = (n) => (n === 'standard' ? 'Standard' : n.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()));
// Zeile „Technik“: zeigt, ob Bildtafel, Karten und Kantenglättung laufen, den ersten Fehler und die GPU
const darstTechnik = () => {
  let gpu = ''; try { const gl = R.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); gpu = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch (e) { /* ohne WebGL */ }
  const t = ['Bildtafel ' + (PB.an ? 'an' : PB.fall ? 'Rückfall' : 'aus'), 'Karten ' + (kAn() ? 'an' : K.fall ? 'Rückfall' : 'aus'), 'Kantenglättung ' + (PB.a2c ? 'an' : 'aus')];
  if (PB.msg || K.msg) t.push('Fehler: ' + (PB.msg || K.msg)); if (gpu) t.push('GPU: ' + gpu); t.push('Pixel ' + R.getPixelRatio().toFixed(2));
  return t.join(' · ');
};
const darstHtml = () => {
  const pal = STYLE.paletteName || 'standard';
  const cards = darstPaletten().map((n) => {
    const sw = darstSwatches(n).map((c) => '<i style="background:' + esc(c) + '"></i>').join('');
    return '<button type="button" class="dsPalBtn" data-v="' + esc(n) + '" aria-pressed="' + (n === pal) + '"><span class="dsSw">' + sw + '</span><b>' + esc(darstLabel(n)) + '</b></button>';
  }).join('');
  return '<h2 id="dlgT">Darstellung</h2><div class="dsMenu">'
    + '<h3>Farbpalette</h3><div class="dsPalGrid" id="dsPal" role="group" aria-label="Farbpalette wählen">' + cards + '</div>'
    + '<p class="dsHint">Die Gartenwelt läuft im Siebdruck-Stil ohne weiße Schnittkanten. Ein Palettenwechsel speichert den Garten und lädt die Seite neu.</p>'
    + '<h3>Technik</h3><p class="dsHint" id="dsTechnik">' + esc(darstTechnik()) + '</p></div>';
};
ACT.darst = () => modal(darstHtml(), (el) => {
  el.querySelectorAll('#dsPal button').forEach((b) => { b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') return; darstNeu(() => { if (b.dataset.v === 'standard') localStorage.removeItem('wachstum-palette'); else localStorage.setItem('wachstum-palette', b.dataset.v); }); }; });
});

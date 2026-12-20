// ---------- Menü „Darstellung“ (C3-8): Stil, Palette und Papierschnitt, erreichbar über „Mehr im Garten“ ----------
// Stil und Palette wechseln durch Neuladen (vorher save()). Gespeichert wird wie bei der Adresswahl: localStorage 'wachstum-stil' und 'wachstum-palette'.
// Papierschnitt: localStorage 'wachstum-schnitt' = { an, staerke }; wirkt sofort (PSC.setze), gilt beim Laden und gewinnt vor den Werten der Palette; ?schnitt= gewinnt vor ihm.
const DARST_SCHNITT = 'wachstum-schnitt';
const darstSchnittSpeichern = () => { try { localStorage.setItem(DARST_SCHNITT, JSON.stringify({ an: PSC.an, staerke: PSC.staerke })); } catch (e) { /* ohne Speicher */ } };
const darstNeu = (fn) => { try { save(); fn(); } catch (e) { console.error(e); } try { const u = new URL(location.href); ['stil', 'palette'].forEach((k) => u.searchParams.delete(k)); location.replace(u.href); } catch (e) { location.reload(); } }; // Adresswahl entfernen, sonst überstimmt sie die neue Wahl
const darstPaletten = () => ['standard'].concat(Object.keys(STYLE.labor || {}));
// Zeile „Technik“ (20.12.): zeigt, ob Bildtafel und Karten laufen, den ersten Fehler und die GPU; zum Abfotografieren, wenn auf einem Gerät etwas fehlt
const darstTechnik = () => {
  let gpu = ''; try { const gl = R.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); gpu = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch (e) { /* ohne WebGL */ }
  const t = ['Bildtafel ' + (PB.an ? 'an' : PB.fall ? 'Rückfall' : 'aus'), 'Karten ' + (kAn() ? 'an' : K.fall ? 'Rückfall' : 'aus'), 'Kantenglättung ' + (PB.a2c ? 'an' : 'aus')];
  if (PB.msg || K.msg) t.push('Fehler: ' + (PB.msg || K.msg)); if (gpu) t.push('GPU: ' + gpu); t.push('Pixel ' + R.getPixelRatio().toFixed(2));
  return t.join(' · ');
};
const darstHtml = () => {
  const pap = !!PSG, pal = STYLE.paletteName || 'standard', sg = (id, items, cur, lab, off) => '<div class="cseg" id="' + id + '" role="group" aria-label="' + lab + '">' + items.map(([v, t]) => '<button data-v="' + v + '" aria-pressed="' + (v === cur) + '"' + (off ? ' disabled' : '') + '>' + esc(t) + '</button>').join('') + '</div>';
  return '<h2 id="dlgT">Darstellung</h2><div class="dsMenu">'
    + '<h3>Stil</h3>' + sg('dsStil', [['papier', 'Papier'], ['klassisch', 'Klassisch']], pap ? 'papier' : 'klassisch', 'Stil')
    + '<h3>Palette</h3>' + sg('dsPal', darstPaletten().map((n) => [n, n === 'standard' ? 'Standard' : n]), pal, 'Palette', !pap)
    + (pap ? '' : '<p class="dsHint" id="dsPalHint">Paletten gibt es nur im Stil Papier.</p>')
    + '<h3>Papierschnitt</h3><label class="dsRow"><span>Stärke <b id="dsVal"></b></span><input type="range" id="dsSchnitt" min="0" max="2" step="0.25" aria-label="Papierschnitt, Stärke von 0 bis 2"' + (pap ? '' : ' disabled') + '></label>'
    + '<button class="switch" id="dsAn" aria-pressed="true"' + (pap ? '' : ' disabled') + '><span>Papierschnitt an</span></button>'
    + '<p class="dsHint">Pflanzen, Karten und Gärtnerin ändern sich sofort, die gemalten Tiertafeln beim nächsten Laden. Der Wert gilt auch nach dem Neuladen und geht der Palette vor.</p>'
    + '<p class="dsHint">Stil oder Palette wechseln lädt die Seite neu; der Spielstand wird vorher gespeichert.</p>'
    + '<h3>Technik</h3><p class="dsHint" id="dsTechnik">' + esc(darstTechnik()) + '</p></div>';
};
ACT.darst = () => modal(darstHtml(), (el) => {
  const r = el.querySelector('#dsSchnitt'), v = el.querySelector('#dsVal'), an = el.querySelector('#dsAn');
  const zeige = () => { r.value = PSC.staerke; v.textContent = String(PSC.staerke).replace('.', ','); an.setAttribute('aria-pressed', String(!!PSC.an)); an.firstChild.textContent = 'Papierschnitt ' + (PSC.an ? 'an (antippen: aus)' : 'aus (antippen: an)'); };
  zeige();
  r.oninput = () => { PSC.setze({ staerke: +r.value }); darstSchnittSpeichern(); zeige(); };
  an.onclick = () => { PSC.setze({ an: !PSC.an }); darstSchnittSpeichern(); zeige(); };
  el.querySelectorAll('#dsStil button').forEach((b) => { b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') return; darstNeu(() => localStorage.setItem('wachstum-stil', b.dataset.v)); }; });
  el.querySelectorAll('#dsPal button').forEach((b) => { b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') return; darstNeu(() => { if (b.dataset.v === 'standard') localStorage.removeItem('wachstum-palette'); else localStorage.setItem('wachstum-palette', b.dataset.v); }); }; });
});

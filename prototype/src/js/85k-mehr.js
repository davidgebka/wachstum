// ---------- Mehr im Garten: Handgriffe aus Planen, die auch in Gärtnern gehen (Interface-Review B3) ----------
// Die Stufen unterscheiden sich in Tiefe, nicht in Handgriffen: Tagebuch, Fruchtfolge, Garten bearbeiten und Vogelbuch
// stehen in Gärtnern hinter „Mehr“ in der Gartenkarte. Die Dialoge sind dieselben wie in Planen.
const MEHR = [
  ['welt', 'Weltkarte & Gärten', 'Alle Regionen und deine gespeicherten Gärten'],
  ['nbuch', 'Naturbuch', 'Vögel, Samentüten, Rezepte und Ziele'],
  ['deko', 'Deko-Katalog', 'Stuhl, Bank, Tisch und Außendusche aufstellen'],
  ['jour', 'Tagebuch', 'Ernte und Arbeit eintragen'],
  ['rot', 'Fruchtfolge', 'Was nächstes Jahr in welches Beet kommt'],
  ['gedit', 'Garten bearbeiten', 'Beete, Bäume, Schuppen und Teich ändern'],
  ['vbook', 'Vogelbuch', 'Welche Vögel schon zu Gast waren'],
  ['chrEdit', 'Figur anpassen', 'Aussehen, Kleidung und Name der Gärtnerin'],
  ['darst', 'Darstellung', 'Stil, Palette und Papierschnitt']
];
ACT.czMehr = () => modal('<h2 id="dlgT">Mehr im Garten</h2><div class="tourPick mehr">' + MEHR.map(([a, t, s]) => '<button data-m="' + a + '"><b>' + t + '</b><span>' + s + '</span></button>').join('') + '</div>',
  (el) => el.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { const a = b.dataset.m; dlgClose = null; dlg.close(); ACT[a](); }; }));
// Garten bearbeiten in Gärtnern: dasselbe Blatt wie in Planen, im Panel
const czEdit = () => '<div class="kicker">' + season(Math.floor(st.day)) + ' ' + st.year + ' · ' + BEDS.length + ' Beete · ' + AREA.toFixed(1).replace('.', ',') + ' m²</div><h2>' + esc(GARD.name || 'Unser Garten') + '</h2>' + gardenEditor();

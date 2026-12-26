// ---------- Knopf einer Aufgabe: ein Zeichen statt des Worts, in der Leiste und in der Schublade gleich ----------
// Das Wort bleibt für Vorleseprogramme, Maus und langes Drücken. Neue Verben hier eintragen. Gießen ist ein Tropfen, die Kanne steht oben schon für „Gärtnern“
const TUNZ = {
  korb: ['<path d="M3 10h18l-2 10H5zM8 10c0-7 8-7 8 0M9.500 13.500v3M14.500 13.500v3"/>', 'Ernten Aufsammeln Holen'],
  tropfen: ['<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z"/>', 'Gießen Abspritzen Leeren Füllen Hinführen'],
  spross: ['<path d="M12 21v-9M12 12c0-4.500 3-7.500 8-7.500 0 4.500-3 7.500-8 7.500zM12 15.500c0-3.500-2.500-6-7-6 0 3.500 2.500 6 7 6z"/>', 'Säen Pflanzen Stecken Veredeln Baum_pflanzen'],
  schere: ['<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.100 15.900M14.500 14.500L20 20M8.100 8.100L12 12"/>', 'Schneiden Ausdünnen Ausgeizen'],
  schaufel: ['<path d="M9 3h6M12 3v10M7 13h10v3c0 2.500-2 4-5 5.500-3-1.500-5-3-5-5.500z"/>', 'Düngen Umsetzen Untermischen Mulchen Räumen Freihalten Wegräumen Rechen'],
  haube: ['<path d="M3 19c0-14 18-14 18 0zM12 8.500V19"/>', 'Auflegen Abdecken Zumachen Unterlegen Lüften'],
  hammer: ['<path d="M12.500 9.500L4 18l2 2 8.500-8.500M9.500 6.500L13 3l8 8-3 3-3-3-1 .5-2-2z"/>', 'Bauen Flicken Aufhängen Anlegen Aufsetzen Stützen Anbinden Ausbauen'],
  tuete: ['<path d="M6 3h12v18H6zM6 7h12M12 18v-5M12 13.500c0-2 1.300-3 3-3 0 2-1.300 3-3 3zM12 15c0-1.500-1-2.400-2.600-2.400 0 1.600 1 2.400 2.600 2.400z"/>', 'Samen_ernten Stehen_lassen'],
  napf: ['<path d="M3 12h18c0 5-3 8-6 8H9c-3 0-6-3-6-8zM12 4v4M8 5.500V8M16 5.500V8"/>', 'Versorgen Füttern Nachfüllen Käse_machen Kochen Decken Packen Einlegen'],
  geschenk: ['<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-6 0-5-5-2-4 1.500.5 2 4 2 4zM12 7c6 0 5-5 2-4-1.500.5-2 4-2 4z"/>', 'Schenken'],
  hand: ['<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.500V6a2 2 0 0 0-4 0v8M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.800 0-4.500-.9-6-2.300l-3.600-3.600a2 2 0 0 1 2.800-2.800L7 15"/>', 'Abzupfen Abnehmen Sammeln Jäten Verscheuchen Zurücklocken Einfangen Behandeln Pflegen'],
  herz: ['<path d="M12 20C3 13.500 3.500 5 8.500 5c2 0 3 1.300 3.500 2.500C12.500 6.300 13.500 5 15.500 5c5 0 5.500 8.500-3.500 15z"/>', 'Wünschen'],
  sense: ['<path d="M6 21L16 4M16 4C9 2.500 4.500 6 2.500 11 7 7.500 10.500 7 14.300 7M9 15.500h4"/>', 'Mähen Sicheln'],
  auge: ['<path d="M2.500 12c5-8.500 14-8.500 19 0-5 8.500-14 8.500-19 0z"/><circle cx="12" cy="12" r="3"/>', 'Ansehen'],
  haken: ['<path d="M4.500 12.500l5 5 10-11"/>', 'Verstanden Erledigen Los Jahr_abschließen']
};
const tunZ = (wort) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (Object.values(TUNZ).find((z) => z[1].split(' ').includes(wort.replace(' ', '_'))) || TUNZ.haken)[0] + '</svg>';
const tunKnopf = (wort, attr, art) => '<button class="czGo' + (art ? ' ' + art : '') + '" ' + attr + ' aria-label="' + esc(wort) + '" data-tip="' + esc(wort) + '"><i>' + tunZ(wort) + '</i></button>';
// ---------- Knöpfe in Fenstern und Leisten: ein Zeichen statt des Worts (Spieletest 4, Punkt 80) ----------
// Nur häufige, eindeutige Handlungen. Der Code schreibt weiter das Wort in den Knopf; steht es hier, zeigt der Knopf das Zeichen, und das Wort bleibt
// für Vorleseprogramme, Maus und langes Drücken. Was etwas entfernt (.weg), behält sein Wort und bekommt die Tonne dazu. Liste: docs/stil/oberflaeche.md
const KNOPFZ = {
  haken: [TUNZ.haken[0], ['Fertig']],
  schieben: ['<path d="M12 3v18M3 12h18M9.500 5.500L12 3l2.500 2.500M9.500 18.500L12 21l2.500-2.500M5.500 9.500L3 12l2.500 2.500M18.500 9.500L21 12l-2.500 2.500"/>', ['Verschieben', 'Station verschieben']],
  drehen: ['<path d="M20 12a8 8 0 1 1-2.500-5.800M18.500 2.500v4h-4"/>', ['Drehen', 'Drehen ›']],
  drehenL: ['<path d="M4 12a8 8 0 1 0 2.500-5.800M5.500 2.500v4h4"/>', ['‹ Drehen']],
  zurueck: ['<path d="M8.500 4L3.500 9l5 5M4 9h10.500a5.500 5.500 0 0 1 0 11H9"/>', ['Rückgängig', 'Letzten Schnitt zurück']],
  wuerfel: ['<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.500 8.500v.01M15.500 8.500v.01M12 12v.01M8.500 15.500v.01M15.500 15.500v.01"/>', ['Neu würfeln', 'Würfeln', 'Zufall']],
  strom: ['<path d="M13 2.500L5 13.500h6l-1 8 8-11h-6z"/>', ['Stromkarte']],
  pinsel: ['<path d="M20.500 3.500c-4 1-9 5-11 9l2 2c4-2 8-7 9-11zM8.500 14c-2.500 0-3.500 1.500-3.500 3.500 0 1.500-.8 2.500-2 3 3.500 1 7.500 0 7.500-4z"/>', ['Aussehen', 'Malen']],
  auge: [TUNZ.auge[0], ['Ansehen']],
  napf: [TUNZ.napf[0], ['Futter nachfüllen']],
  weg: ['<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13.500h9l1-13.500M10.500 11v5.500M13.500 11v5.500"/>', []]
};
const knopfZ = (p) => '<svg class="kz" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
const knopfZeichen = () => document.querySelectorAll('.btn:not(:has(svg)),#objMenu button:not(:has(svg)),#placeBar button:not(:has(svg))').forEach((b) => {
  const t = b.textContent.trim(); if (!t) return;
  if (b.classList.contains('weg') || t === 'Abbauen') { b.insertAdjacentHTML('afterbegin', knopfZ(KNOPFZ.weg[0])); b.classList.add('kzW'); return; }
  const z = Object.values(KNOPFZ).find((q) => q[1].includes(t)); b.classList.toggle('nurZ', !!z); if (!z) return;
  const wort = b.getAttribute('aria-label') || t.replace(/[‹›]/g, '').trim(); b.setAttribute('aria-label', wort); b.dataset.tip = b.dataset.tip || b.title || wort;
  b.innerHTML = knopfZ(z[0]) + '<span>' + esc(t) + '</span>';
});
new MutationObserver(knopfZeichen).observe(document.body, { childList: true, subtree: true }); // läuft vor dem nächsten Bild, das Wort blitzt also nicht auf

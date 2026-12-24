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

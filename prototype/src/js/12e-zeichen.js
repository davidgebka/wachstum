// ---------- Alle Zeichen des Spiels, jedes genau einmal (docs/stil/oberflaeche.md) ----------
// Ein Feld von 24 × 24, alle Striche gleich dick (2,2, am <svg>). In shell.html steht ZEICHEN(name) oder ZEICHEN(name klasse), build.py setzt das Bild ein
const ZEICHEN = {
  // Handgriffe
  korb: '<path d="M3 10h18l-2 10H5zM8 10c0-7 8-7 8 0M9.500 13.500v3M14.500 13.500v3"/>',
  tropfen: '<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z"/>',
  spross: '<path d="M12 21v-9M12 12c0-4.500 3-7.500 8-7.500 0 4.500-3 7.500-8 7.500zM12 15.500c0-3.500-2.500-6-7-6 0 3.500 2.500 6 7 6z"/>',
  schere: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.100 15.900M14.500 14.500L20 20M8.100 8.100L12 12"/>',
  schaufel: '<path d="M9 3h6M12 3v10M7 13h10v3c0 2.500-2 4-5 5.500-3-1.500-5-3-5-5.500z"/>',
  haube: '<path d="M3 19c0-14 18-14 18 0zM12 8.500V19"/>',
  hammer: '<path d="M12.500 9.500L4 18l2 2 8.500-8.500M9.500 6.500L13 3l8 8-3 3-3-3-1 .5-2-2z"/>',
  tuete: '<path d="M6 3h12v18H6zM6 7h12M12 18v-5M12 13.500c0-2 1.300-3 3-3 0 2-1.300 3-3 3zM12 15c0-1.500-1-2.400-2.600-2.400 0 1.600 1 2.400 2.600 2.400z"/>',
  napf: '<path d="M3 12h18c0 5-3 8-6 8H9c-3 0-6-3-6-8zM12 4v4M8 5.500V8M16 5.500V8"/>',
  geschenk: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-6 0-5-5-2-4 1.500.5 2 4 2 4zM12 7c6 0 5-5 2-4-1.500.5-2 4-2 4z"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.500V6a2 2 0 0 0-4 0v8M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.800 0-4.500-.9-6-2.300l-3.600-3.600a2 2 0 0 1 2.800-2.800L7 15"/>',
  herz: '<path d="M12 20C3 13.500 3.500 5 8.500 5c2 0 3 1.300 3.500 2.500C12.500 6.300 13.500 5 15.500 5c5 0 5.500 8.500-3.500 15z"/>',
  sense: '<path d="M6 21L16 4M16 4C9 2.500 4.500 6 2.500 11 7 7.500 10.500 7 14.300 7M9 15.500h4"/>',
  kanne: '<path d="M7 10.500h9V20H7zM16 15.500l5-6M19 7.500l3 3M7 12.500c-4 0-4 5.500 0 5.500M8.500 10.500c0-5 6-5 6 0"/>',
  pinsel: '<path d="M20.500 3.500c-4 1-9 5-11 9l2 2c4-2 8-7 9-11zM8.500 14c-2.500 0-3.500 1.500-3.500 3.500 0 1.500-.8 2.500-2 3 3.500 1 7.500 0 7.500-4z"/>',
  stift: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
  nadel: '<path d="M12 21.500C7.500 16 5 13 5 9.500a7 7 0 0 1 14 0c0 3.500-2.500 6.500-7 12z"/><circle cx="12" cy="9.500" r="2.500"/>',
  groesse: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  rufen: '<path d="M4 5h16v11h-8.500L7 20v-4H4zM8.500 10.500v.01M12 10.500v.01M15.500 10.500v.01"/>',
  regler: '<path d="M4 7h7.500M16.500 7H20M4 17h3.500M12.500 17H20"/><circle cx="14" cy="7" r="2.500"/><circle cx="10" cy="17" r="2.500"/>',
  klatschen: '<path d="M9 14V7a1.5 1.5 0 0 1 3 0v5M12 12V5.500a1.5 1.5 0 0 1 3 0V12M15 12V8a1.5 1.5 0 0 1 3 0v6a6 6 0 0 1-12 0v-3a1.5 1.5 0 0 1 3 0"/>',
  // Bedienen
  haken: '<path d="M4.500 12.500l5 5 10-11"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  tonne: '<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13.500h9l1-13.500M10.500 11v5.500M13.500 11v5.500"/>',
  rueck: '<path d="M8.500 4L3.500 9l5 5M4 9h10.500a5.500 5.500 0 0 1 0 11H9"/>',
  links: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  rechts: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  hoch: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  winkelL: '<path d="M15 6l-6 6 6 6"/>',
  winkelR: '<path d="M9 6l6 6-6 6"/>',
  winkelU: '<path d="M6 9l6 6 6-6"/>',
  winkelO: '<path d="M6 15l6-6 6 6"/>',
  doppelt: '<path d="M3 12h18M7.500 7.500L3 12l4.500 4.500M16.500 7.500L21 12l-4.500 4.500"/>',
  schieben: '<path d="M12 3v18M3 12h18M9.500 5.500L12 3l2.500 2.500M9.500 18.500L12 21l2.500-2.500M5.500 9.500L3 12l2.500 2.500M18.500 9.500L21 12l-2.500 2.500"/>',
  drehen: '<path d="M20 12a8 8 0 1 1-2.500-5.800M18.500 2.500v4h-4"/>',
  drehenL: '<path d="M4 12a8 8 0 1 0 2.500-5.800M5.500 2.500v4h4"/>',
  wuerfel: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.500 8.500v.01M15.500 8.500v.01M12 12v.01M8.500 15.500v.01M15.500 15.500v.01"/>',
  speichern: '<path d="M12 3v11.500M7 10l5 5 5-5M4 16v4.500h16V16"/>',
  kopieren: '<path d="M8 8h12v13H8zM16 8V3H4v13h4"/>',
  teilen: '<circle cx="18" cy="5.500" r="2.500"/><circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="18.500" r="2.500"/><path d="M8.300 10.800l7.400-4.100M8.300 13.200l7.400 4.100"/>',
  mehr: '<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="4"/>',
  menue: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  lupe: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
  nah: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M10.500 8v5M8 10.500h5"/>',
  auge: '<path d="M2.500 12c5-8.500 14-8.500 19 0-5 8.500-14 8.500-19 0z"/><circle cx="12" cy="12" r="3"/>',
  info: '<path d="M9.500 10.500H12V18M9.500 18h5M12 6v.01"/>',
  achtung: '<path d="M12 4L2.500 20h19zM12 10v4.500M12 17.400v.01"/>',
  // Zeit und Tempo
  uhr: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  spielen: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>',
  schnell: '<path d="M4 6l8 6-8 6zM12 6l8 6-8 6z" fill="currentColor"/>',
  // Modus
  fernglas: '<circle cx="6.500" cy="16" r="4"/><circle cx="17.500" cy="16" r="4"/><path d="M2.800 14.500L5.500 5.500h3.500l1.500 9.500M21.200 14.500l-2.700-9H15l-1.500 9.500M9.500 9.500h5"/>',
  leute: '<circle cx="8.500" cy="8" r="3"/><circle cx="16.500" cy="9" r="2.400"/><path d="M3 19.500c0-4 2.400-6 5.500-6s5.500 2 5.500 6M16.500 14c2.700 0 4.500 1.700 4.500 5"/>',
  plan: '<path d="M4 4h16v16H4zM4 10h9M13 4v16M13 15h7"/>',
  // Ansicht
  haus: '<path d="M3 11l9-7 9 7M6 10v10h12V10"/>',
  oben: '<rect x="5" y="5" width="14" height="14" rx="1.500"/><path d="M12 9v6M9 12h6"/>',
  schraeg: '<path d="M12 4l8 4.500v7L12 20l-8-4.500v-7zM4 8.500l8 4.500 8-4.500M12 13v7"/>',
  magnet: '<path d="M6 3v8a6 6 0 0 0 12 0V3M6 7h4M14 7h4"/>',
  ziel: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.400" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  klang: '<path d="M4 9h4l5-4v14l-5-4H4zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>',
  musik: '<path d="M9 18V6l11-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',
  wurzeln: '<path d="M12 3v18M12 12c-3 2-4 5-4 9M12 12c3 2 4 5 4 9"/>',
  schild: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4"/>',
  // Himmel und Wetter
  sonne: '<circle cx="12" cy="12" r="4.500"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M4.900 4.900l1.800 1.800M17.300 17.300l1.800 1.800M4.900 19.100l1.800-1.800M17.300 6.700l1.800-1.800"/>',
  mond: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z"/>',
  mild: '<circle cx="8" cy="8" r="3.200"/><path d="M8 1.800v1.400M1.800 8h1.400M3.600 3.600l1 1M12.400 3.600l-1 1M9 19.500h8.500a3.500 3.500 0 0 0 0-7 5 5 0 0 0-9.500 1 3 3 0 0 0 1 6z"/>',
  regen: '<path d="M7 14.500h10a4 4 0 0 0 .3-8A5.500 5.500 0 0 0 6.800 7.500a3.500 3.500 0 0 0 .2 7zM8.500 18l-1 3M12.500 18l-1 3M16.500 18l-1 3"/>',
  flocke: '<path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200L3.800 16.800M9.500 4L12 6.500 14.500 4M9.500 20l2.500-2.500 2.500 2.500"/>',
  baden: '<path d="M2 14c2 0 2 1.500 4 1.500S8 14 10 14s2 1.500 4 1.500 2-1.500 4-1.500 2 1.500 4 1.500M2 19c2 0 2 1.500 4 1.500S8 19 10 19s2 1.500 4 1.500 2-1.500 4-1.500 2 1.500 4 1.500M6 11l5-4.500 4 4.500"/><circle cx="17.500" cy="6.500" r="2"/>',
  // Figur
  hemd: '<path d="M8.500 3.500L3 6.500l1.800 4.500 2.200-.8V20.500h10V10.200l2.200.8L21 6.500l-5.500-3c-.8 1.800-2 2.600-3.500 2.600S9.300 5.300 8.500 3.500z"/>',
  hemdW: '<path d="M8.500 3.500L3 6.500l1.800 4.500 2.200-.8V20.500h10V10.200l2.200.8L21 6.500l-5.500-3c-.8 1.800-2 2.600-3.500 2.600S9.300 5.300 8.500 3.500zM10 11.500v.01M14 11.500v.01M12 14v.01M10 16.500v.01M14 16.500v.01"/>', // mit Würfelaugen: würfelt das Aussehen, nicht den Namen
  vorn: '<circle cx="12" cy="8" r="4.500"/><path d="M10.500 8h.01M13.500 8h.01M4.500 20.500c0-4.500 3-7 7.500-7s7.500 2.500 7.500 7"/>',
  seite: '<path d="M8 11.500c-1.500-4 .5-8 4.500-8 3 0 4.300 2 4.200 4.200l1.500 2-1.500.5c0 1.800-.5 2.800-2.700 2.600M7 20.500c0-4 2-7 5-7s4.500 3 4.500 7"/>',
  hinten: '<circle cx="12" cy="8" r="4.500"/><path d="M8.500 6.500c2 1.500 5 1.500 7 0M4.500 20.500c0-4.500 3-7 7.500-7s7.500 2.500 7.500 7M12 16v4.500"/>',
  laufen: '<circle cx="13" cy="4.500" r="2"/><path d="M12.500 8.500L10.500 14l3.500 2.500 1 5M10.500 14l-1.500 4-3.500 2.500M7 12l2-3 3.500-.5 2 3 3 1"/>',
  // Gartenbuch, Jahreszeiten, Himmelsrichtung
  pilz: '<path d="M3.500 12c0-11 17-11 17 0zM9.500 12v6a2.500 2.500 0 0 0 5 0v-6"/>',
  vogel: '<path d="M4.500 10c0-6.500 8-6.500 8.500-.5 1 3 4 4 8.500 3-1.500 4.500-5 6.500-9 6.500-5 0-8-3.500-8-9zM4.500 9L1.500 10.500l3 1M8.500 8.500v.01M11.500 19v2.500"/>',
  pfote: '<path d="M12 11.500c3 0 5.500 4 5 6.500-.5 2-3 1.500-5 1.500s-4.500.5-5-1.500c-.5-2.500 2-6.500 5-6.500z"/><path d="M5 11v.01M9.500 6.500v.01M14.500 6.500v.01M19 11v.01" stroke-width="3.600"/>',
  kalender: '<path d="M4 6h16v14H4zM4 10.500h16M8.500 3.500v4M15.500 3.500v4"/>',
  bluete: '<circle cx="12" cy="12" r="2.400"/><path d="M12 9.600c-4-2.600-2.500-6.600 0-6.600s4 4 0 6.600zM14.300 11.300c1.200-4.600 5.500-4.300 6.300-1.900s-2.500 5.100-6.300 1.900zM13.400 13.900c4.700-.3 5.800 3.900 3.700 5.400s-5.600-.8-3.700-5.400zM10.600 13.900c1.800 4.500-1.700 6.900-3.700 5.400s-1.200-5.700 3.700-5.400zM9.700 11.300c-3.700 3-7.100.4-6.300-1.900s5-3 6.300 1.900z"/>',
  blatt: '<path d="M5.500 18.500C3 8 10 4 20 4c0 10-4 17-14.500 14.500zM3 21L14 10M9 15v-4M9 15h4"/>',
  windrose: '<circle cx="12" cy="12" r="9"/><path d="M12 5.500l2.500 6.500-2.500 6.500L9.500 12z"/>',
  roboter: '<path d="M5 9h14v11H5zM12 9V4.500M9 13.500v.01M15 13.500v.01M9.500 17h5M2 13v3M22 13v3"/>',
  // Dinge
  beet: '<path d="M3 8h18v12H3zM3 14h18M9 8v12M15 8v12"/>',
  baum: '<path d="M12 21v-9M9 10.500l3 2.500 3-2.500"/><circle cx="12" cy="9" r="6"/>',
  deko: '<path d="M6 12V7h12v5M4 12h16v4H4zM7 16v4M17 16v4"/>',
  weg: '<path d="M4 19l4-14M20 19l-4-14M9.500 8h5M8.500 12h7M7.500 16h9"/>',
  stern: '<path d="M12 3.500l2.300 6.200 6.200 2.300-6.200 2.300-2.300 6.200-2.300-6.200L3.500 12l6.200-2.300z"/>',
  laterne: '<path d="M9 7c0-5.500 6-5.500 6 0M6.500 7h11M8 7v10.500M16 7v10.500M6 17.500h12V21H6zM12 14.500c-2-1.500-.5-3 0-4.500.5 1.500 2 3 0 4.500z"/>',
  glas: '<path d="M7 7h10l1.500 3v10.500h-13V10zM8 3.500h8V7H8zM9 14h6"/>',
  topf: '<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 10h20M9 3.500v3M14 3.500v3"/>',
  fisch: '<path d="M3 12c3.500-5.500 9.500-5.500 13 0-3.500 5.500-9.500 5.500-13 0zM16 12l5-4v8zM7.500 11v.01"/>',
  buch: '<path d="M12 7c-2-1.700-4.700-2.200-8.500-2v13c3.800-.2 6.500.3 8.500 2 2-1.700 4.700-2.200 8.500-2V5c-3.800-.2-6.500.3-8.500 2zM12 7v13"/>',
  liste: '<path d="M10 6h10M10 12h10M10 18h10M3.500 6l1.200 1.200L7 4.800M3.500 12l1.200 1.200L7 10.800M3.500 18l1.200 1.200L7 16.800"/>',
  strom: '<path d="M13 2.500L5 13.500h6l-1 8 8-11h-6z"/>',
  fahne: '<path d="M6 21.500V3M6 4h11.500l-2.500 4 2.500 4H6"/>',
  wimpel: '<path d="M2.500 5c6 4 13 4 19 0M5 6.500l1.500 6 3-4.700M10.300 8l1.700 6 1.700-6M14.500 7.800l3 4.700 1.500-6"/>',
  brief: '<path d="M3.500 6h17v12.500h-17zM4 6.500l8 6.500 8-6.500"/>',
  globus: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  zug: '<rect x="5" y="4" width="14" height="13" rx="3"/><path d="M5 11h14M9 17l-2 3M15 17l2 3"/>',
  boot: '<path d="M3 16c2 2 4 2 6 0s4-2 6 0 4 2 6 0M5 14l2-5h10l2 5M12 9V4l4 2-4 2"/>',
  flugzeug: '<path d="M21 16v-2l-8-5V3.500a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.500V19l-2 1.500V22l3.500-1 3.500 1v-1.500L13 19v-5.500l8 2.500z"/>'
};
// o: { g: Größe in px (sonst bestimmt sie das CSS), kl: Klasse, f: Farbe }
const zeichen = (n, o = {}) => {
  if (!ZEICHEN[n]) console.error('zeichen: unbekannt', n);
  return '<svg' + (o.kl ? ' class="' + o.kl + '"' : '') + ' viewBox="0 0 24 24"' + (o.g ? ' width="' + o.g + '" height="' + o.g + '"' : '') + ' fill="none" stroke="' + (o.f || 'currentColor') + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ZEICHEN[n] || '') + '</svg>';
};
// ---------- Knopf einer Aufgabe: ein Zeichen statt des Worts, in der Leiste und in der Schublade gleich ----------
// Das Wort bleibt für Vorleseprogramme, Maus und langes Drücken. Neue Verben hier eintragen. Gießen ist ein Tropfen, die Kanne steht oben schon für „Gärtnern“
const TUNZ = {
  korb: 'Ernten Aufsammeln Holen',
  tropfen: 'Gießen Abspritzen Leeren Füllen Hinführen',
  spross: 'Säen Pflanzen Stecken Veredeln Baum_pflanzen',
  schere: 'Schneiden Ausdünnen Ausgeizen',
  schaufel: 'Düngen Umsetzen Untermischen Mulchen Räumen Freihalten Wegräumen Rechen',
  haube: 'Auflegen Abdecken Zumachen Unterlegen Lüften',
  hammer: 'Bauen Flicken Aufhängen Anlegen Aufsetzen Stützen Anbinden Ausbauen',
  tuete: 'Samen_ernten Stehen_lassen',
  napf: 'Versorgen Füttern Nachfüllen Käse_machen Kochen Decken Packen Einlegen',
  geschenk: 'Schenken',
  hand: 'Abzupfen Abnehmen Sammeln Jäten Verscheuchen Zurücklocken Einfangen Behandeln Pflegen',
  herz: 'Wünschen',
  sense: 'Mähen Sicheln',
  auge: 'Ansehen',
  haken: 'Verstanden Erledigen Los Jahr_abschließen'
};
const tunZ = (wort) => zeichen(Object.keys(TUNZ).find((n) => TUNZ[n].split(' ').includes(wort.replace(' ', '_'))) || 'haken');
const tunKnopf = (wort, attr, art) => '<button class="czGo' + (art ? ' ' + art : '') + '" ' + attr + ' aria-label="' + esc(wort) + '" data-tip="' + esc(wort) + '"><i>' + tunZ(wort) + '</i></button>';
// ---------- Knöpfe in Fenstern und Leisten (Spieletest 4, Punkt 80; seit v0.174 überall) ----------
// Der Code schreibt weiter das Wort in den Knopf. Passt es auf NURZ, zeigt der Knopf nur das Zeichen, und das Wort bleibt für Vorleseprogramme, Maus und
// langes Drücken. Passt es auf WORTZ, steht das Zeichen vor dem Wort. Liste: docs/stil/oberflaeche.md
const NURZ = [
  ['haken', /^(Fertig|Übernehmen|Eintragen|Hier(her)? (?!bauen)\S+)$/],
  ['nadel', /^(Platz|Beet) wählen$/],
  ['x', /^Abbrechen$/],
  ['links', /^Zurück(: .+| zum (Garten|Beet))?$/],
  ['spross', /^(Säen|Pflanzen)$/],
  ['hammer', /^(Hier bauen|Bauen|Aufstellen|Anlegen)$/],
  ['groesse', /^Größe$/],
  ['schieben', /^(Station v|V)erschieben$/],
  ['drehen', /^Drehen$/],
  ['drehenL', /^Nach links drehen$/],
  ['rueck', /^(Rückgängig|Letzten Schnitt zurück)$/],
  ['wuerfel', /^(Neu würfeln|Würfeln|Zufall)$/],
  ['speichern', /^Als Bild speichern$/],
  ['kopieren', /^JSON kopieren$/],
  ['teilen', /^Teilen$/],
  ['strom', /^Stromkarte$/],
  ['pinsel', /^(Aussehen|Malen)$/],
  ['auge', /^Ansehen$/],
  ['napf', /^Futter nachfüllen$/]
];
const WORTZ = [
  ['tonne', /^(Abbauen|Zuschütten|Einebnen|Wirklich abgeben\?)$|\S (abbauen|abgeben|roden|löschen|fällen)$|^Baustelle abbrechen$/],
  ['hammer', /^Danach bauen$/],
  ['hand', /^Alles pflegen$/],
  ['nah', /^Nahansicht$/],
  ['speichern', / speichern( \(PNG\))?$/]
];
const findZ = (L, t) => (L.find(([, re]) => re.test(t)) || [])[0];
const KNOPFE = ['.btn', '.chipb', '#objMenu .omX', '#placeBar button', '#brushBar button', '#toast button'].map((s) => s + ':not(:has(svg,canvas,img))').join(',');
const knopfZeichen = () => document.querySelectorAll(KNOPFE).forEach((b) => {
  const t = b.textContent.trim(); if (!t) return;
  if (b.dataset.zw) { if (b.getAttribute('aria-label') === b.dataset.zw) b.removeAttribute('aria-label'); if (b.dataset.tip === b.dataset.zw) delete b.dataset.tip; delete b.dataset.zw; } // der Knopf hat ein neues Wort bekommen
  const chip = b.classList.contains('chipb'), nur = !chip && !b.classList.contains('weg') && findZ(NURZ, t), mit = nur ? '' : b.classList.contains('weg') ? 'tonne' : findZ(WORTZ, t);
  b.classList.toggle('nurZ', !!nur); b.classList.toggle('kzW', !!mit);
  if (mit) { b.insertAdjacentHTML('afterbegin', zeichen(mit, { kl: 'kz' })); return; }
  if (nur) { if (!b.getAttribute('aria-label')) { b.setAttribute('aria-label', t); b.dataset.zw = t; } b.dataset.tip = b.dataset.tip || b.title || b.getAttribute('aria-label'); b.innerHTML = zeichen(nur, { kl: 'kz' }) + '<span>' + esc(t) + '</span>'; return; }
  const m = chip ? null : t.match(/^(Bauen|Aufstellen|Anlegen)(, )(.+)$/); // die Bauzeit bleibt neben dem Hammer stehen
  if (m) { b.classList.add('kzW'); if (!b.getAttribute('aria-label')) { b.setAttribute('aria-label', t); b.dataset.zw = t; } b.innerHTML = zeichen('hammer', { kl: 'kz' }) + '<span class="kzS">' + m[1] + m[2] + '</span>' + esc(m[3]); }
});
new MutationObserver(knopfZeichen).observe(document.body, { childList: true, subtree: true }); // läuft vor dem nächsten Bild, das Wort blitzt also nicht auf
// ---------- Menü eines Dings und Kreismenü: welches Zeichen zu welcher Handlung gehört (Kennung aus objDef, OBJX, spassMenue) ----------
const DINGZ = {
  korb: 'pick markt nhonig nkokon nlaub',
  tropfen: 'water wasserRat dpump drinse dwash dspass hyd hydk kuehl bfill kwasser dusche tonne hydrant',
  baden: 'bad bbad kbad pbad rbad ddampf teich ring kanal bach dampf topf',
  schaufel: 'comp schoepf raeum turn braun dcorner nputz',
  hammer: 'bauen shedUps tankArt dcat nraum',
  schere: 'nschur',
  laufen: 'nfrei nfuehr',
  schild: 'nrinde',
  topf: 'nkaese',
  vogel: 'nflug',
  schieben: 'bmove dmove heapWeg nmove pmove rum shedMove smove tankWeg wegUm nweide',
  drehen: 'drot',
  tonne: 'bdel buildStop ddel hdel pdel sdown smweg weg wegAb',
  groesse: 'pgr wegMehr wildMehr',
  hand: 'cpet cshoo dpet fang kraul moosAb moosWeg nstr ppet tpet cpfl dpfl ppfl nmilben nraupe nschwarm nwolle',
  rufen: 'ccall dcall pcall rhallo swap nlock',
  napf: 'moehre nfutter ngruen nrunde pfeed rast tsalat',
  pinsel: 'dset holzNeu pset',
  hemd: 'chr sdress nschal nstrick',
  stift: 'note tset',
  regler: 'grassPref kset rset thlicht',
  deko: 'dcasita dsit dtisch',
  sense: 'mow wildAb',
  glas: 'dvorrat trocknen',
  tuete: 'dsamen',
  musik: 'dradio',
  laterne: 'dlaterne nlampe',
  klatschen: 'dklatsch',
  mond: 'dpagode',
  fisch: 'pkind',
  strom: 'power',
  auge: 'kisten nherde',
  buch: 'buch',
  spielen: 'rastEnd',
  flocke: 'schneemann'
};
// Kennungen, hinter denen je nach Lage Verschiedenes steckt: das Wort entscheidet
const DINGW = [['auge', /ansehen/i], ['tonne', /abbauen$|entfernen$/], ['pinsel', /gestalten$|^Wandbild/], ['napf', /^Decken/], ['hammer', /aufstellen$|ansetzen$|nach(ge)?leg/i], ['schere', /schnitt|schneid|lichten/i], ['spross', / setzen$/]];
const dingVon = (i) => Object.keys(DINGZ).find((q) => DINGZ[q].split(' ').includes(i));
const dingZ = (id, wort) => {
  const n = dingVon(id.split(':')[0]) || (DINGW.find(([, re]) => re.test(wort)) || [])[0];
  if (!n) console.error('dingZ: kein Zeichen für', id, wort);
  return n || 'hand';
};
const aufgabeZ = (act) => (!act ? 'hand' : act === 'harvest' || act === 'harvestT' || /fall|sturmobst/.test(act) ? 'korb' : /water|kwasser|empty/.test(act) ? 'tropfen' : /cut|thin|rute|monilia/.test(act) ? 'schere' : /comp|braun|turn|mulch|disc|rake/.test(act) ? 'schaufel' : /weed|leaf|slug|spray|poop|mumien|band|zaun/.test(act) ? 'hand' : dingVon(act) || 'hammer');

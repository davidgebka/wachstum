// ---------- Was es wann und wo gab (Etappe R, E33) ----------
// Regel (docs/regionen/REGELWERK.md, 5): Ort und Jahr zählen zusammen. Jede Region nennt REG.jahr und REG.welt, der Katalog ein „gibt es ab“:
//   eine Zahl = überall ab diesem Jahr (Technik) · { gegend: Jahr, …, alle: Jahr } = je Weltgegend, alle = überall sonst · 0 = seit alter Zeit
// Fehlt die Weltgegend im Katalog, gilt zur Laufzeit „ja“ (damit nichts versehentlich verschwindet); tests/check-regions.js meldet die Lücke für jede spielbare Region.
// Was es nicht gab, taucht in keiner Auswahl auf. Was schon im Garten steht (alter Spielstand), bleibt stehen.
// Für Kleidung gilt dasselbe (David, 26.12.2026, „Brille zb“): Auch der Figureneditor zeigt nur, was es dort gab (zeitKleid, kleidZeit).
// Quellen und was davon geschätzt ist: docs/modell.md, „Zeit“. Jahre heißen „spätestens“: Sie sperren nur das Unmögliche.
const WELTGEGEND = ['mitteleuropa', 'nordeuropa', 'mittelmeer', 'levante', 'ostasien', 'nordamerika', 'mesoamerika', 'ostafrika', 'westafrika', 'suedasien', 'ozeanien'];
// Maßstab (E36): ob es damals technisch möglich war, nicht, ab wann es das Produkt im Handel gab. MODERN steht für Gartenideen, die nur Handarbeit brauchen,
// aber Gedanken des 20. Jahrhunderts sind: In den alten Regionen fehlen sie, in allen neueren gibt es sie.
const MODERN = 1950;
const NIE = 9999; // gehört nicht hierher
const HANDEL = 1970; // ab hier gab es fremdes Saatgut im Versand, auch ohne eigene Anbautradition (Annahme)
// Pflanzen: Mitteleuropa, Nordeuropa, Mittelmeer, Ostasien. Nordeuropa meint den hohen Norden: vieles erst mit den ersten beheizten Gewächshäusern (1924).
// Weitere Weltgegenden kommen dazu, wenn dort eine Region entsteht.
const PFLZEIT = {
  T: [1550, 1924, 1544, 1670], b: [0, 1924, 0, 1700], M: [0, 1850, 0, 1870], B: [1550, 1924, 1550, 1650], G: [1850, 1900, 1900, HANDEL], K: [1550, 1900, 1550, 1870], E: [1550, 1924, 0, 1870],
  C: [0, 1800, 0, 1650], Z: [0, 1850, 0, 1871], S: [0, 1850, 0, 1870], F: [0, 1900, 0, HANDEL], P: [1650, 1760, 1600, 1598], Q: [1550, 1924, 1550, 1600], R: [1780, 1924, 1780, 1870], L: [0, 1850, 0, 1870],
  U: [1550, 1924, 0, 0], Y: [HANDEL, HANDEL, 1901, HANDEL], W: [1600, 1924, 0, 0], D: [1550, 1850, 0, 1870], N: [1300, 1900, 1200, 1650], J: [0, 1850, 0, 1870], X: [0, 1850, 0, 1870], A: [0, 1900, 0, 1700],
  H: [0, 1850, 0, 1870], V: [0, 1850, 0, 1870], I: [1550, 1924, 1550, 1650], c: [0, 1800, 0, 1870], t: [0, 0, 0, 1870], s: [0, 1850, 0, 1870], m: [1750, 1850, 1750, 1870], h: [1800, 1850, 1850, 1870],
  u: [1650, 1900, 1620, 1870], j: [1500, 1800, 1800, 1870], q: [1500, 1850, 1500, 1870], l: [1550, HANDEL, 1500, 1600], a: [1550, HANDEL, 1450, 1870], f: [1700, HANDEL, 1600, 1870], e: [1600, 1924, 1300, 800],
  r: [0, 1924, 0, 1870], o: [0, 1900, 0, 1870], p: [HANDEL, HANDEL, 1550, HANDEL], d: [HANDEL, HANDEL, HANDEL, 0], y: [1900, HANDEL, HANDEL, 0], i: [HANDEL, HANDEL, HANDEL, 0], n: [HANDEL, HANDEL, HANDEL, 0],
  g: [HANDEL, HANDEL, HANDEL, 0], 'é': [1550, 1924, 1550, 1650], 'ó': [1650, 1850, 1850, 1870], 'á': [0, 1800, 0, 1870], 'ú': [HANDEL, HANDEL, HANDEL, 0], 'ö': [0, 1900, 0, 0],
  'ò': [1700, 1950, 0, HANDEL], 'è': [HANDEL, HANDEL, 1500, 1870], 'ì': [HANDEL, HANDEL, 1550, 1605], 'ñ': [1570, 1900, 1550, 1670], 'ù': [HANDEL, HANDEL, HANDEL, HANDEL], 'ź': [1800, 1920, 1800, 1860], 'ĉ': [1800, 1920, 1800, 1879], 'ü': [1910, HANDEL, 1950, 1875],
  'õ': [HANDEL, HANDEL, HANDEL, HANDEL], 'ã': [1600, HANDEL, 1600, HANDEL], 'ï': [HANDEL, HANDEL, HANDEL, HANDEL], 'ç': [HANDEL, HANDEL, 1900, 1917], 'ë': [1700, HANDEL, 1650, HANDEL], 'ŕ': [HANDEL, HANDEL, HANDEL, HANDEL], 'đ': [1800, 1870, 1800, 1842], 'ć': [1550, 1870, 1550, 1680]
};
const OBSTZEIT = {
  apfel: [0, 1900, 0, 1871], birne: [0, 1900, 0, 0], kirsche: [0, 1900, 0, 1871], zwetschge: [0, 1900, 0, 1871], olive: [HANDEL, HANDEL, 0, 1908], feige: [0, 1924, 0, 1650], zitrone: [1650, 1924, 1000, 1870],
  kaki: [HANDEL, HANDEL, 1870, 0], yuzu: [HANDEL, HANDEL, HANDEL, 0], ume: [HANDEL, HANDEL, HANDEL, 0], banane: [1850, 1945, 1850, 1870], pfirsich: [0, 1924, 0, 0], maulbeere: [1550, HANDEL, 0, 0],
  avocado: [HANDEL, HANDEL, HANDEL, HANDEL], capulin: [HANDEL, HANDEL, HANDEL, HANDEL]
};
const WALDZEIT = { linde: [0, 1900, 0, HANDEL], birke: [0, 0, 0, 0], eiche: [0, HANDEL, 0, 0], walnuss: [0, HANDEL, 0, 1700], kiefer: [0, 1900, 0, 0], ahorn: [1850, HANDEL, 1850, 0], pinie: [1850, HANDEL, 0, HANDEL], zypresse: [1850, HANDEL, 0, HANDEL], steineiche: [1850, HANDEL, 0, HANDEL], goetterbaum: [1780, HANDEL, 1760, 0], gleditschie: [1700, HANDEL, 1720, HANDEL], ahuejote: [HANDEL, HANDEL, HANDEL, HANDEL], sakura: [1880, HANDEL, 1880, 0] };
// Nordamerika meint die Ostküste. Heimisch: Mais, Bohne, Kürbis, Topinambur, Erdbeere; das Übliche aus Europa kam mit den Siedlern ab 1625 (gerundet, geschätzt).
const NAZEIT = {
  kult: { heimisch: 'BQulRñ', siedler: 'bMKCZSLUDNJXAHVctsmhjqWréóáEöaòźĉ', è: 1720, ì: 1650, ù: 1950, T: 1800, P: 1720, I: 1800, Y: 1920, e: 1800, o: 1900, f: 1800, G: 1900, ü: 1880, đ: 1830, ć: 1780, ã: 1750, ë: 1750, handel: 'Fpdyingúõïçŕ' },
  obst: { apfel: 1625, birne: 1630, kirsche: 1630, zwetschge: 1630, feige: 1900, olive: HANDEL, zitrone: HANDEL, kaki: HANDEL, yuzu: HANDEL, ume: HANDEL, banane: HANDEL, pfirsich: 1625, maulbeere: 1625, avocado: HANDEL, capulin: HANDEL },
  wald: { linde: 0, birke: 0, eiche: 0, walnuss: 0, kiefer: 0, ahorn: 0, pinie: HANDEL, zypresse: HANDEL, steineiche: HANDEL, goetterbaum: 1784, gleditschie: 0, ahuejote: HANDEL, sakura: 1912 },
  nutz: { huhn: 1625, biene: 1640, ente: 1625, truthahn: 0, schaf: 1625, ziege: 1625, seide: HANDEL, taube: 1625, kaninchen: 1650 }
};
// Mesoamerika meint das Hochtal von Mexiko. Vor 1521 nur, was dort oder in den Nachbartälern angebaut wurde; aus der Alten Welt kam alles erst mit den Spaniern (gerundet).
const MAZEIT = {
  kult: { heimisch: 'TBQlIépñìùźĉõãïçëŕđć', spanier: 'bMKCZSLUDNJXAHVctsmhjqWróáöoefP', d: HANDEL, y: HANDEL, i: HANDEL, n: HANDEL, g: HANDEL, G: HANDEL, E: 1525, F: 1530, a: 1550, u: HANDEL, R: 1600, Y: 1900, ú: HANDEL, ü: HANDEL, ò: 1525, è: 1600 },
  obst: { apfel: 1530, birne: 1530, kirsche: 1560, zwetschge: 1560, feige: 1525, olive: 1530, zitrone: 1525, kaki: HANDEL, yuzu: HANDEL, ume: HANDEL, banane: 1530, pfirsich: 1530, maulbeere: 1535, avocado: 0, capulin: 0 },
  wald: { linde: HANDEL, birke: HANDEL, eiche: 0, walnuss: 1550, kiefer: 0, ahorn: HANDEL, pinie: HANDEL, zypresse: HANDEL, steineiche: HANDEL, goetterbaum: HANDEL, gleditschie: HANDEL, ahuejote: 0, sakura: HANDEL },
  nutz: { huhn: 1525, biene: 1760, ente: 0, truthahn: 0, schaf: 1525, ziege: 1525, seide: 1535, taube: 1525, kaninchen: 1525 },
  // Kleidung: nur diese Stücke gab es vor den Spaniern; Brille, Hose, Knöpfe, Filz und Strick kamen mit ihnen
  kleid: { glasses: 'keine', hat: 'keiner kranz stirnband kopftuch', topArt: 'hemd ohne', pants: 'rock', bootArt: 'sandale', over: 'keins huipil tilma', extra: 'keins sommersprossen', pattern: 'uni streifen karo' }
};
const zeitSpalten = (pre, T) => Object.fromEntries(Object.entries(T).map(([k, a]) => [pre + k, Object.fromEntries(['mitteleuropa', 'nordeuropa', 'mittelmeer', 'ostasien'].map((w, i) => [w, a[i]]))]));
const ZEIT = Object.assign({
  // Regenspeicher, Kompost, Rankhilfen
  schere: { mesoamerika: 1525, alle: 0 }, // Baumschere aus Eisen
  hotel: { ostasien: 1945, alle: MODERN }, // Nisthilfe für Mauerbienen: in Japans Obstgärten seit den 1940ern
  'tank:tonne': 0, 'tank:fass': 0, 'tank:zisterne': 0, 'tank:ibc': 1980, 'tank:amamizu': 1960, 'tank:ring': 1920, 'tank:oelfass': 1905,
  'komp:latten': 0, 'komp:draht': 1870, 'komp:thermo': 1955, 'komp:miete': 0, 'komp:bokashi': MODERN, 'komp:wurm': MODERN,
  'rank:bambus': { ostasien: 0, alle: 1850 }, 'rank:canne': { mittelmeer: 0, alle: 1950 }, 'rank:spalier': 0, 'rank:pyramide': 0, 'rank:spirale': 1960,
  // Schuppen: Bauart, Wand, Dach
  'stil:gartenhaus': { mesoamerika: 1525, alle: 0 }, 'stil:rustico': { mesoamerika: 1525, alle: 0 }, 'stil:naya': { mesoamerika: 1525, alle: 0 }, 'stil:engawa': 0, 'stil:xacalli': 0, 'stil:kiste': 0,
  // unter Glas und Folie, Beetformen
  'huelle:kasten': { mitteleuropa: 1600, nordeuropa: 1850, mittelmeer: 1600, alle: 1850 }, 'huelle:tunnel': 1955, 'huelle:haus': 1850, 'huelle:auto': 1960,
  'form:huegel': MODERN, 'form:spirale': MODERN, 'form:keyhole': MODERN, 'form:rinne': 1970, 'form:ring': { nordamerika: 1970, alle: NIE }, 'form:auto': { nordamerika: 1970, alle: NIE },
  // Ausbauten mit Technik
  'up:bench': 0, 'up:tools': 0, 'up:pump': 1950, 'up:hahn': 1880, 'up:sprinkler': 1900, 'up:gefaelle': 1965, 'up:tank500': 0, 'up:schirm': 1970, 'up:stromkreis': 1900, solar: 1990,
  // Möbel
  'deko:plastikstuhl': 1960, 'deko:holzbank': { mesoamerika: 1525, alle: 0 }, 'deko:gelbebank': { mesoamerika: 1525, alle: 0 }, 'deko:metalltisch': 1850, 'deko:seidenlaterne': { ostasien: 0, alle: 1870 }, 'deko:dusche': 1900, 'deko:monobloc': 1960, 'deko:regal': 1900, 'deko:brunnen': 0, 'deko:kuebel': 0, 'deko:krautturm': 2020, 'deko:saattresor': 2020,
  'deko:samenkasten': { mitteleuropa: 0, alle: NIE }, 'deko:casita': { nordamerika: 1960, alle: NIE }, 'deko:kabelrolle': { nordamerika: 1920, alle: NIE }, 'deko:stumpf': { nordamerika: 0, alle: NIE }, 'deko:schild': { nordamerika: 0, alle: NIE }, 'deko:temazcal': { mesoamerika: 0, alle: NIE }, 'deko:cuexcomatl': { mesoamerika: 0, alle: NIE }, 'deko:comal': { mesoamerika: 0, alle: NIE }, 'deko:erntekorb': { mesoamerika: 0, alle: NIE }, 'deko:radio': { nordamerika: 1955, alle: NIE },
  // Tiere
  'pet:hund': 0, 'pet:katze': 0, 'pet:schildkroete': { mittelmeer: 0, levante: 0, alle: 1850 }, 'pet:kaefer': { ostasien: 1700, alle: NIE },
  'nutz:truthahn': { mitteleuropa: 1530, nordeuropa: 1700, mittelmeer: 1520, ostasien: HANDEL }, 'nutz:huhn': { mitteleuropa: 0, nordeuropa: 900, mittelmeer: 0, ostasien: 0 }, 'nutz:biene': { mitteleuropa: 0, nordeuropa: 1930, mittelmeer: 0, ostasien: 0 }, 'nutz:ente': { mitteleuropa: 1950, nordeuropa: 1950, mittelmeer: 1950, ostasien: 0 },
  'nutz:kaninchen': { mitteleuropa: 1150, nordeuropa: 1900, mittelmeer: 0, ostasien: 1550, alle: NIE },
  'nutz:schaf': { mitteleuropa: 0, nordeuropa: 900, mittelmeer: 0, ostasien: 1870 }, 'nutz:ziege': { mitteleuropa: 0, nordeuropa: 900, mittelmeer: 0, ostasien: 1870 }, 'nutz:seide': { mitteleuropa: 1750, nordeuropa: HANDEL, mittelmeer: 1200, ostasien: 0 }, 'nutz:taube': { alle: 0 },
  // Leerlauf und Kleidung; was hier nicht steht (Hemd, Rock, Strohhut …), ist alt
  'pants:schlag': 1965, 'hat:stirnband': 0, 'hat:kopftuch': 0,
  'geste:phone': { westafrika: 2011, alle: 2005 }, 'geste:buch': { mesoamerika: 1525, alle: 0 }, 'geste:notiz': { mesoamerika: 1525, alle: 0 }, 'geste:werkzeug': { mesoamerika: 1525, alle: 0 },
  // Rauchen: Zigaretten seit etwa 1850, davor in Mesoamerika Rohre mit Tabak; Hanf: Jahre geschätzt
  'rauch:zigarette': { mesoamerika: 0, alle: 1850 }, 'rauch:joint': { nordamerika: 1920, mitteleuropa: 1965, mittelmeer: 1965, nordeuropa: 1970, alle: NIE },
  'gefaess:weidenkorb': 0, 'gefaess:sack': 0, 'gefaess:holzkiste': 0, 'gefaess:bambuskorb': { ostasien: 0, alle: NIE }, 'gefaess:obstkiste': 1965, 'gefaess:klappkiste': 1985, 'gefaess:papiertuete': 1880, 'gefaess:milchkiste': 1965, 'gefaess:palmkorb': { mesoamerika: 0, alle: NIE }, 'gefaess:tragnetz': { mesoamerika: 0, alle: NIE },
  // Gartenideen und Hilfsmittel
  'garten:nest': { mesoamerika: 1900, alle: 0 }, 'garten:futterhaus': { mesoamerika: 1950, alle: 1850 }, 'garten:teich': { mesoamerika: 1525, alle: 0 }, 'garten:zonen': MODERN, 'garten:wurm': MODERN, 'garten:jauche': { mesoamerika: 1525, alle: 0 }, 'garten:vlies': MODERN, 'garten:leim': 1850,
  'hat:kappe': 1850, 'hat:basecap': 1950, 'hat:basken': 1850, 'hat:fischer': 1900, 'hat:sugegasa': { ostasien: 0, alle: 1950 }, 'topArt:tee': 1920, 'topArt:pulli': 1890, 'topArt:zopfstrick': 1890, 'topArt:badeanzug': 1900, 'topArt:zweiteiler': 1946, 'pants:latz': 1890, 'pants:shorts': 1930, 'pants:bade': 1900,
  'bootArt:gummi': 1855, 'bootArt:turnschuh': 1920, 'bootArt:halbschuh': 0, 'glasses:rund': 1300, 'glasses:eckig': 1900, 'glasses:schildpatt': 1920, 'glasses:sonnenbrille': 1930, 'over:hosentraeger': 1820, 'over:strick': 1860, 'over:arbeit': 1870, 'over:huipil': { mesoamerika: 0, alle: 1950 }, 'over:tilma': { mesoamerika: 0, alle: 1950 }, 'over:hanten': { ostasien: 1700, alle: 1950 }, 'pattern:passe': { nordeuropa: 1950, alle: 1960 },
  // Roboter: 1995 kam der erste Mähroboter in den Handel; der Helfer auf Rollen ist nahe Zukunft
  'robo:maeher': 1995, 'robo:helfer': 2028,
  'kult:ô': { westafrika: 1900, alle: HANDEL }, 'kult:ž': { westafrika: 1600, alle: HANDEL },
  'kult:k': { ostasien: 0, alle: HANDEL },
  'kult:v': { mitteleuropa: 0, mittelmeer: 0, ostasien: 0, nordamerika: 0, alle: HANDEL },
  'kult:w': { mitteleuropa: 1700, nordeuropa: 1900, mittelmeer: 1700, ostasien: 1920, nordamerika: 1880, alle: HANDEL },
  'kult:x': { ostasien: 0, nordamerika: 0, alle: HANDEL },
  'kult:z': { mesoamerika: 0, nordamerika: 1850, alle: HANDEL },
  'kult:O': { mitteleuropa: 0, nordeuropa: 1850, mittelmeer: 0, nordamerika: 1700, alle: HANDEL },
  'kult:ä': { mitteleuropa: 0, nordeuropa: 0, mittelmeer: 0, ostasien: 0, nordamerika: 1700, alle: HANDEL },
  'kult:í': { mitteleuropa: 0, nordeuropa: 0, mittelmeer: 0, ostasien: 0, nordamerika: 1625, alle: HANDEL },
  'kult:š': { nordamerika: 0, mesoamerika: 0, alle: HANDEL },
  'wald:baobab': { westafrika: 0, alle: NIE },
  'wald:moringa': { westafrika: 1900, alle: HANDEL },
  'obst:mango': { westafrika: 1880, alle: HANDEL }, 'obst:orange': { westafrika: 1900, alle: HANDEL }, 'obst:limette': { westafrika: 1900, alle: HANDEL }
}, zeitSpalten('kult:', PFLZEIT), zeitSpalten('obst:', OBSTZEIT), zeitSpalten('wald:', WALDZEIT));
// Westafrika meint den Sahel (Senegal, Ferlo). Vor 2011 kein Handyempfang (Alsobrook 2015).
const WAZEIT = {
  kult: { heimisch: 'àâêîûèW', alt: 'TZCBPSQlmeW', kolonial: 'bMKUDNJXAHVctshjqróáöofGRLFIYE', 'ô': 1900, 'ž': 1600, 'ì': 1600, 'é': 1600, 'ù': HANDEL, 'ñ': HANDEL, 'ź': HANDEL, 'ĉ': HANDEL, 'ü': HANDEL, 'õ': HANDEL, 'ã': HANDEL, 'ï': HANDEL, 'ç': HANDEL, 'ë': HANDEL, 'ŕ': HANDEL, 'đ': HANDEL, 'ć': HANDEL, d: HANDEL, y: HANDEL, i: HANDEL, n: HANDEL, g: HANDEL, 'ú': HANDEL, 'ò': HANDEL, u: HANDEL, a: HANDEL, p: HANDEL, r: HANDEL, o: HANDEL },
  obst: { apfel: HANDEL, birne: HANDEL, kirsche: HANDEL, zwetschge: HANDEL, olive: HANDEL, feige: HANDEL, zitrone: 1900, kaki: HANDEL, yuzu: HANDEL, ume: HANDEL, banane: 1850, pfirsich: HANDEL, maulbeere: HANDEL, avocado: 1900, capulin: HANDEL, mango: 1880, orange: 1900, jujube: 0, limette: 1900 },
  wald: { linde: HANDEL, birke: HANDEL, eiche: HANDEL, walnuss: HANDEL, kiefer: HANDEL, ahorn: HANDEL, pinie: HANDEL, zypresse: HANDEL, steineiche: HANDEL, goetterbaum: HANDEL, gleditschie: HANDEL, ahuejote: HANDEL, gummiakazie: 0, wuestendattel: 0, schirmakazie: 0, sakura: HANDEL },
  nutz: { huhn: 0, biene: 0, ente: 1950, truthahn: HANDEL, schaf: 0, ziege: 0, seide: HANDEL, taube: 0, kaninchen: 1950 }
};
// Spalte einer weiteren Weltgegend; Buchstabengruppen in kult: heimisch = seit alters, siedler/spanier = mit den ersten Europäern, handel = Versand
[[NAZEIT, 'nordamerika', { heimisch: 0, siedler: 1625, handel: HANDEL }], [MAZEIT, 'mesoamerika', { heimisch: 0, spanier: 1525 }], [WAZEIT, 'westafrika', { heimisch: 0, alt: 1650, kolonial: 1900 }]].forEach(([Z, w, gr]) => {
  const setz = (id, j) => { if (ZEIT[id] && typeof ZEIT[id] === 'object') ZEIT[id][w] = j; else if (ZEIT[id] === undefined && j === 0) ZEIT[id] = { [w]: 0, alle: HANDEL }; };
  Object.entries(Z.kult).forEach(([k, v]) => (k in gr ? v.split('').forEach((q) => setz('kult:' + q, gr[k])) : setz('kult:' + k, v)));
  ['obst', 'wald', 'nutz'].forEach((p) => Object.entries(Z[p]).forEach(([k, v]) => setz(p + ':' + k, v)));
});
// Gab es das in dieser Region? Ohne Eintrag gilt ja: Dann fehlt er im Katalog, und die Prüfung meldet es
// Eine Region kann eine Bank durch eine Sitzmatte ersetzen: die gab es immer
const gabEs = (id, R = REG) => { const z = id.startsWith('deko:') && R.deko && (R.deko[id.slice(5)] || {}).form === 'matte' ? undefined : ZEIT[id], j = Number.isFinite(R.jahr) ? R.jahr : 2026; if (z === undefined) return true; const v = typeof z === 'number' ? z : z[R.welt] != null ? z[R.welt] : z.alle; return v != null && j >= v; };
const zeitListe = (pre, ks) => ks.filter((k) => gabEs(pre + k)); // Schlüssel eines Katalogs, die es hier gibt
const zeitKat = (pre, K) => Object.fromEntries(Object.entries(K).filter(([k]) => gabEs(pre + k)));
Object.entries(MAZEIT.kleid).forEach(([k, da]) => Object.keys(k === 'topArt' ? PUP_KAT.top.items : k === 'pants' ? PUP_KAT.bottom.items : k === 'bootArt' ? PUP_KAT.boots.items : PUP_KAT[k].items).forEach((v) => {
  const id = k + ':' + v, z = ZEIT[id], a = da.split(' ').includes(v) ? 0 : Math.max(1525, typeof z === 'number' ? z : (z && z.alle) || 0); ZEIT[id] = Object.assign({}, z && typeof z === 'object' ? z : { alle: z || 0 }, { mesoamerika: a }); }));
const zeitKleid = (k, L, R = REG) => L.filter((v) => gabEs(k + ':' + v, R)); // was es an Kleidung hier gab: für Auswahl, Würfel und erste Figur
// Eine Figur mit Stücken, die es hier noch nicht gab (aus einem früheren Spielstand): Sie trägt stattdessen das Übliche der Region
const kleidZeit = (c, def) => { let o = c; ['glasses', 'hat', 'topArt', 'pants', 'bootArt', 'over', 'pattern'].forEach((k) => { if (c[k] != null && !gabEs(k + ':' + c[k])) { if (o === c) o = Object.assign({}, c); o[k] = def[k] != null && gabEs(k + ':' + def[k]) ? def[k] : { glasses: 'keine', hat: 'keiner', over: 'keins', pattern: 'uni' }[k] || def[k]; } });
  if (c.extra && c.extra !== 'keins') { const L = extraListe(c.extra).filter((v) => gabEs('extra:' + v)), x = extraVon(L); if (JSON.stringify(x) !== JSON.stringify(c.extra)) { if (o === c) o = Object.assign({}, c); o.extra = x; } } return o; };

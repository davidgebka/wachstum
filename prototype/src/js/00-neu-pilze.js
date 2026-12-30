// ---------- Pilze (Zucht & Wild) + fehlende Wildpflanzen & Bäume (Aufbau: 00-katalog.js) ----------
// Zuchtpilze (Schlüssel: k, v, w, x, z) sind eigene Kulturen mit FAM: 'Pilze' (keine pflanzliche Fruchtfolge-Pause),
// Schattenverträglichkeit (niedriges LD), hoher Feuchtevorliebe und vollständigen Seiten-/Draufsichten.
// Wildpilze (PILZ_ARTEN) wachsen abhängig von Region, Jahreszeit, Regen/Feuchte und Partnerbaum (28p-pilze.js, 68e-pilze-bild.js).

// ---- 5 Zuchtpilze ----
// k: Shiitake (Lentinula edodes)
NEU.k = {
  PLAN: [{ n: 'Shiitake', a: 105, m: 250, e: 325, hw: [235, 320], s0: 0.35, s1: 0.7, root: [4, 18], bio: 'dikot' }],
  NM2: 'Shiitake', YLD: 0.9, LD: 0.15, FAM: 'Pilze', KC: 0.6, NUP: 20, BT: 6, SLUG: 0.9, FROSTK: 0.2, APH: 0, ZEHR: 1, HEAT: 28,
  SOWN: 1, EMERGE: 18, WISHK: true, ORDALL: true, HF0: 0.25,
  REL: [['wächst auf Laubholzstämmen im Schatten', 'belegt'], ['bei Trockenheit bildet er keine Fruchtkörper', 'belegt']],
  HARV: 'Shiitake schneiden, solange der Hutrand noch leicht eingerollt ist',
  REIF: 'der Hutrand ist noch leicht eingerollt, die Lamellen hell',
  farben: { 'pflanzen.kultur': '@B' },
  PFLBUCH: { l: 'Lentinula edodes', h: 'Ostasien', t: 'Wird in Japan seit Jahrhunderten auf Eichen- oder Buchenstämmen (Shii) gezogen. Braucht Schatten und gleichmäßige Feuchte; das Myzel baut totes Holz zu Humus ab.' },
  SHAPES: (o) => { const m = mk(); m.F('twig', ell(0, -3, 18, 5.2)); if (o.fr || o.fl) [[-10, -7, 6.2], [0, -10, 7.6], [10, -6.5, 5.8]].forEach(([x, y, r]) => { m.S('bulb2', 'M' + P(x, y + 6) + 'V' + r1(y), 2.8); m.F('twig', 'M' + P(x - r, y) + 'Q' + P(x, y - r * 1.15) + ' ' + P(x + r, y) + 'Z'); m.F('bulb2', ell(x, y + 0.3, r * 0.92, 1.4)); }); else m.F('bulb2', circ(-4, -6, 2.2)); return m.s; },
  TOPV: (o) => { const m = mk(); m.F('twig', ell(0, 0, 14, 7)); if (o.fr || o.fl) [[-6, -1, 5.8], [3, -2, 6.6], [7, 4, 4.8]].forEach(([x, y, r]) => { m.F('twig', circ(x, y, r)); m.F('bulb2', circ(x - r * 0.25, y - r * 0.25, r * 0.2)); }); return m.s; }
};

// v: Austernseitling (Pleurotus ostreatus)
NEU.v = {
  PLAN: [{ n: 'Austernseitling', a: 110, m: 245, e: 335, hw: [225, 332], s0: 0.35, s1: 0.65, root: [4, 15], bio: 'dikot' }],
  NM2: 'Austernseitling', YLD: 1.2, LD: 0.2, FAM: 'Pilze', KC: 0.65, NUP: 20, BT: 5, SLUG: 0.85, FROSTK: 0.1, APH: 0, ZEHR: 1, HEAT: 29,
  SOWN: 1, EMERGE: 14, WISHK: true, ORDALL: true, HF0: 0.22,
  REL: [['ein Holzzersetzer, der auch im Spätherbst nach Kältereiz fruchtet', 'belegt'], ['wächst auf Stroh oder Laubholz im Halbschatten', 'belegt']],
  HARV: 'Austernseitlinge in ganzen Büscheln abschneiden, bevor die Hüte trocken werden',
  REIF: 'muschelförmige Hüte 5 bis 12 cm breit, Ränder noch straff',
  farben: { 'pflanzen.kultur': '@Metall' },
  PFLBUCH: { l: 'Pleurotus ostreatus', h: 'Europa, Asien und Nordamerika', t: 'Ein genügsamer Speisepilz, der sogar kleine Fadenwürmer im Holz fangen kann. Er wächst auf Stroh, Kaffeesatz oder Buchenholz und fruchtet oft erst nach kühlen Nächten.' },
  SHAPES: (o) => { const m = mk(); m.F('twig', ell(-2, -4, 14, 6)); if (o.fr || o.fl) [[-8, -11, 8], [-1, -15, 9], [7, -10, 7.5], [2, -8, 6.5]].forEach(([x, y, r]) => { m.S('bulb2', 'M' + P(x - 1, y + 6) + 'Q' + P(x, y + 2) + ' ' + P(x, y), 2.5); m.F('bulb', 'M' + P(x - r, y) + 'Q' + P(x, y - r * 0.9) + ' ' + P(x + r, y) + 'Z'); }); else m.F('bulb2', ell(0, -8, 5, 2.5)); return m.s; },
  TOPV: (o) => { const m = mk(); m.F('twig', ell(0, 0, 12, 8)); if (o.fr || o.fl) [[-6, -3, 6.5], [3, -5, 7], [7, 2, 6], [-2, 5, 5.5]].forEach(([x, y, r]) => m.F('bulb', ell(x, y, r, r * 0.68))); return m.s; }
};

// w: Kulturchampignon (Agaricus bisporus)
NEU.w = {
  PLAN: [{ n: 'Kulturchampignon', a: 115, m: 215, e: 320, hw: [200, 315], s0: 0.25, s1: 0.55, root: [4, 15], bio: 'dikot' }],
  NM2: 'Champignons', YLD: 1.5, LD: 0.1, FAM: 'Pilze', KC: 0.7, NUP: 25, BT: 8, SLUG: 0.8, FROSTK: 0.35, APH: 0, ZEHR: 1, HEAT: 26,
  SOWN: 1, EMERGE: 12, WISHK: true, ORDALL: true, HF0: 0.2,
  REL: [['braucht keinen Lichteinfall, aber kühle Luft und feuchten Kompost', 'belegt'], ['zersetzt reifen Pferdemist-Kompost', 'belegt']],
  HARV: 'Champignons vorsichtig herausdrehen, solange die Lamellen geschlossen sind',
  REIF: 'der Hut ist fest geschlossen, das Häutchen unten kaum gerissen',
  farben: { 'pflanzen.kultur': '@C' },
  PFLBUCH: { l: 'Agaricus bisporus', h: 'Europa und Nordamerika', t: 'Der häufigste Zuchtpilz der Welt. Im Unterschied zu grünen Pflanzen braucht er kein Licht für Fotosynthese, sondern ernährt sich von humosem Kompost.' },
  SHAPES: (o) => { const m = mk(); m.F('twig', ell(0, -1.5, 16, 3.2)); if (o.fr || o.fl) [[-9, -6, 5.2], [0, -9, 6.8], [9, -5.5, 4.8]].forEach(([x, y, r]) => { m.S('flowerW', 'M' + P(x, y + 6) + 'V' + r1(y), 3.1); m.F('flowerW', 'M' + P(x - r, y) + 'A' + r1(r) + ' ' + r1(r * 0.9) + ' 0 0 1 ' + P(x + r, y) + 'Z'); m.F('bulb2', ell(x, y + 0.4, r * 0.85, 1.3)); }); else [[-4, -3], [5, -3]].forEach(([x, y]) => m.F('flowerW', circ(x, y, 2.4))); return m.s; },
  TOPV: (o) => { const m = mk(); if (o.fr || o.fl) [[-7, -2, 5.6], [3, -5, 6.4], [6, 5, 4.8], [-4, 6, 4.2]].forEach(([x, y, r]) => { m.F('flowerW', circ(x, y, r)); m.F('bulb2', circ(x + r * 0.15, y - r * 0.15, r * 0.32)); }); return m.s; }
};

// x: Maitake / Klapperschwamm (Grifola frondosa)
NEU.x = {
  PLAN: [{ n: 'Maitake', a: 120, m: 265, e: 325, hw: [252, 322], s0: 0.3, s1: 0.65, root: [6, 22], bio: 'dikot' }],
  NM2: 'Maitake', YLD: 0.85, LD: 0.15, FAM: 'Pilze', KC: 0.65, NUP: 20, BT: 6, SLUG: 0.7, FROSTK: 0.25, APH: 0, ZEHR: 1, HEAT: 28,
  SOWN: 1, EMERGE: 20, WISHK: true, ORDALL: true, HF0: 0.25,
  REL: [['erscheint im Herbst am Fuß alter Eichen und auf Laubholz', 'belegt'], ['die fächerigen Hüte sitzen dicht in einer Rosette', 'belegt']],
  HARV: 'Ganze Maitake-Rosette dicht über dem Substrat schneiden',
  REIF: 'fächerige grau-braune Hüte noch fest und saftig',
  farben: { 'pflanzen.kultur': '@B.l' },
  PFLBUCH: { l: 'Grifola frondosa', h: 'Japan, Nordamerika und Europa', t: 'In Tōhoku ein geschätzter Herbstpilz (舞茸, „tanzender Pilz“). Er bildet große, blumenkohlartige Rosetten aus vielen graubraunen Fächern.' },
  SHAPES: (o) => { const m = mk(); m.F('twig', ell(0, -2, 16, 4)); if (o.fr || o.fl) { [[-9, -6, 6], [9, -6, 6], [-5, -11, 7], [5, -11, 7], [0, -14, 7.5], [0, -7, 6]].forEach(([x, y, r], i) => m.F(i % 2 ? 'twig' : 'bulb2', ell(x, y, r, r * 0.45))); } else m.F('bulb2', ell(0, -5, 6, 3)); return m.s; },
  TOPV: (o) => { const m = mk(); if (o.fr || o.fl) for (let q = 0; q < 9; q++) { const e = pol(q * 40, q % 2 ? 7 : 3.5); m.F(q % 2 ? 'twig' : 'bulb2', ell(e[0], e[1], 5.5, 4)); } return m.s; }
};

// z: Huitlacoche / Maisbeulenbrand (Ustilago maydis)
NEU.z = {
  PLAN: [{ n: 'Huitlacoche', a: 140, m: 235, e: 295, hw: [222, 290], s0: 0.35, s1: 1.4, root: [12, 50], bio: 'monokot' }],
  NM2: 'Huitlacoche', YLD: 0.5, LD: 0.9, FAM: 'Pilze', KC: 1.0, NUP: 90, BT: 12, SLUG: 0.2, FROSTK: 1, APH: 0.2, ZEHR: 2, HEAT: 38,
  SOWN: 1, EMERGE: 8, WISHK: true, ORDALL: true, HF0: 0.35,
  REL: [['ein Pilz auf jungen Maiskolben — in Mexiko seit Jahrhunderten eine Delikatesse', 'belegt'], ['braucht warme, feuchte Witterung zur Maisblüte', 'belegt']],
  HARV: 'Silbergraue Huitlacoche-Gallen ernten, bevor sie aufplatzen und schwarze Sporen freisetzen',
  REIF: 'prall und silbergrau, noch nicht schwarz aufgeplatzt',
  farben: { 'pflanzen.kultur': '@Metall.d' },
  PFLBUCH: { l: 'Ustilago maydis', h: 'Mexiko (Mesoamerika)', t: 'Auf Nahuatl cuitlacochi. Der Pilz wächst auf jungen Maiskolben zu silbergrauen, erdigen Knollen heran — in Europa gefürchtet, in Mexiko hoch geschätzt.' },
  SHAPES: (o) => { const m = mk(); m.S('stem', 'M0 0V-44', 2.4); [[-12, -150], [-20, -30], [-28, -145], [-36, -35]].forEach(([y, a], i) => m.L(i % 2 ? 'leaf' : 'leaf2', 0, y, a, 12, 3.2)); if (o.fr || o.fl) { m.F('leaf3', ell(4, -22, 4.5, 9)); [[-1, -26], [3, -23], [6, -27], [1, -19], [5, -18], [4, -30]].forEach(([x, y], i) => m.F(i % 2 ? 'bulb' : 'stem', circ(x, y, 2.8 + (i % 2) * 0.8))); } return m.s; },
  TOPV: (o) => { const m = mk(); for (let q = 0; q < 6; q++) m.L(q % 2 ? 'leaf' : 'leaf2', 0, 0, q * 60, 12, 3.2); if (o.fr || o.fl) [[0, 0], [-3, 3], [4, -2], [2, 4]].forEach(([x, y], i) => m.F(i % 2 ? 'bulb' : 'stem', circ(x, y, 2.8))); return m.s; }
};

// ---- 4 fehlende Wild-/Nützlingspflanzen als echte Kulturen ----
// O: Beinwell (Symphytum officinale)
NEU.O = {
  PLAN: [{ n: 'Beinwell', a: 95, m: 170, e: 300, hw: [150, 285], s0: 0.45, s1: 1.5, root: [25, 110], bio: 'stauden' }],
  NM2: 'Beinwell', YLD: 1.8, LD: 0.65, FAM: 'Raublatt', KC: 1.0, NUP: 90, BT: 5, SLUG: 0.3, FROSTK: 0.05, APH: 0.1, ZEHR: 1, HEAT: 34,
  PEREN: 1, PERBL: [140, 225], BLUMEN: 1, WISHK: true, ORDALL: true, HF0: 0.45,
  REL: [['tiefe Pfahlwurzel holt Kalium und Nährstoffe aus dem Unterboden', 'belegt'], ['die Glockenblüten sind bei Hummeln sehr beliebt', 'belegt']],
  HARV: 'Beinwellblätter mehrmals im Jahr tief schneiden — ideal für Mulch und Jauche',
  REIF: 'kräftige raue Blätter ab 25 cm Länge, ideal vor der Vollblüte',
  farben: { 'pflanzen.kultur': '@Wein.l' },
  PFLBUCH: { l: 'Symphytum officinale', h: 'Europa und Westasien', t: 'Aus den rauen Blättern entsteht eine kaliumreiche Pflanzenjauche für Fruchtgemüse. Wegen seiner tiefen Wurzeln bleibt er am besten dauerhaft an einem Randbeet.' },
  SHAPES: (o) => { const m = mk(); [[-16, -18], [-8, -28], [0, -34], [8, -28], [16, -18]].forEach(([x, y], i) => { m.S('stem', 'M0 0Q' + P(x * 0.4, y * 0.5) + ' ' + P(x, y), 1.6); m.L(i % 2 ? 'leaf' : 'leaf2', x * 0.4, y * 0.4, x < 0 ? -145 : -35, 12, 5.5); }); if (o.fl) [[-6, -28], [0, -35], [6, -28]].forEach(([x, y]) => m.F('bulb', ell(x, y, 2.2, 3.8))); return m.s; },
  TOPV: (o) => { const m = mk(); for (let q = 0; q < 8; q++) m.L(q % 2 ? 'leaf' : 'leaf2', 0, 0, q * 45, 14, 5.5); if (o.fl) [[-4, -3], [5, 2], [0, 5]].forEach(([x, y]) => m.F('bulb', circ(x, y, 2.3))); return m.s; }
};

// ä: Große Brennnessel (Urtica dioica)
NEU['ä'] = {
  PLAN: [{ n: 'Brennnessel', a: 85, m: 165, e: 300, hw: [130, 275], s0: 0.4, s1: 1.5, root: [10, 45], bio: 'stauden' }],
  NM2: 'Brennnessel', YLD: 1.1, LD: 0.55, FAM: 'Brennnesseln', KC: 0.95, NUP: 110, BT: 4, SLUG: 0.05, FROSTK: 0.02, APH: 0.3, ZEHR: 2, HEAT: 34,
  PEREN: 1, PERBL: [165, 250], WISHK: true, ORDALL: true, HF0: 0.4,
  REL: [['Futterpflanze für Raupen von Tagpfauenauge und Kleinem Fuchs', 'belegt'], ['Zeiger für stickstoffreichen Boden und Grundstoff für Jauche', 'belegt']],
  HARV: 'Junge Triebe mit Handschuhen vor der Blüte schneiden',
  REIF: 'junge Triebspitzen im Frühjahr für Tee oder Küche, größere Stängel für Jauche',
  farben: { 'pflanzen.kultur': '@LaubD' },
  PFLBUCH: { l: 'Urtica dioica', h: 'Europa, Asien und Nordamerika', t: 'Keine lästige Ecke, sondern Kinderstube für über 40 Schmetterlingsarten, darunter das Tagpfauenauge. Ergibt eine stickstoffreiche Jauche.' },
  SHAPES: () => { const m = mk(); [[-10, -34], [-2, -42], [6, -38], [13, -30]].forEach(([x, y], j) => { m.S('stem', 'M' + P(x * 0.2, 0) + 'Q' + P(x * 0.4, y * 0.5) + ' ' + P(x, y), 1.4); [0.25, 0.48, 0.72, 0.92].forEach((f, i) => [-152, -28].forEach((a) => m.L((i + j) % 2 ? 'leaf' : 'leaf4', x * f, y * f, a, 8.5 - i, 3.8))); }); return m.s; },
  TOPV: () => { const m = mk(); for (let q = 0; q < 10; q++) { const e = pol(q * 36, q % 2 ? 6 : 2); m.L(q % 2 ? 'leaf' : 'leaf4', e[0], e[1], q * 36, 9, 3.8); } return m.s; }
};

// í: Löwenzahn (Taraxacum officinale)
NEU['í'] = {
  PLAN: [{ n: 'Löwenzahn', a: 75, m: 125, e: 295, hw: [100, 275], s0: 0.3, s1: 0.85, root: [15, 75], bio: 'stauden' }],
  NM2: 'Löwenzahn', YLD: 0.35, LD: 0.7, FAM: 'Korbblütler', KC: 0.8, NUP: 55, BT: 3, SLUG: 0.2, FROSTK: 0.02, APH: 0.15, ZEHR: 1, HEAT: 34,
  PEREN: 1, PERBL: [100, 240], BLUMEN: 1, WISHK: true, ORDALL: true, HF0: 0.22,
  REL: [['eine der wichtigsten frühen Nektar- und Pollenquellen für Bienen', 'belegt'], ['die Blätter sind als leicht bitterer Salat essbar', 'belegt']],
  HARV: 'Junge Blätter vor der Blüte pflücken oder offene Blüten ernten',
  REIF: 'junge, zarte Rosettenblätter im Frühjahr am mildesten',
  farben: { 'pflanzen.kultur': '@Y' },
  PFLBUCH: { l: 'Taraxacum officinale', h: 'Europa und Westasien', t: 'Liefert im Frühjahr wertvollen Pollen für Hummeln und Honigbienen. Seine lange Pfahlwurzel lockert verdichtete Böden.' },
  SHAPES: (o) => { const m = mk(); [[-165, 16], [-138, 18], [-108, 16], [-72, 16], [-42, 18], [-15, 16]].forEach(([a, l], i) => m.L(i % 2 ? 'leaf' : 'leaf2', 0, -1, a, l, 3.8)); if (o.fl) [[-7, -20], [2, -24], [9, -18]].forEach(([x, y]) => { m.S('stem', 'M0 -1Q' + P(x * 0.4, y * 0.5) + ' ' + P(x, y), 1.3); m.F('flower', petals(x, y, 4.6, 12)); m.F('flower2', circ(x, y, 1.8)); }); return m.s; },
  TOPV: (o) => { const m = mk(); for (let q = 0; q < 10; q++) m.L(q % 2 ? 'leaf' : 'leaf2', 0, 0, q * 36, 12, 3.6); if (o.fl) [[-5, -4], [5, -3], [1, 6]].forEach(([x, y]) => { m.F('flower', petals(x, y, 4.2, 12)); m.F('flower2', circ(x, y, 1.6)); }); return m.s; }
};

// š: Seidenpflanze / Milkweed (Asclepias syriaca)
NEU['š'] = {
  PLAN: [{ n: 'Seidenpflanze', a: 120, m: 205, e: 295, s0: 0.4, s1: 1.6, root: [15, 70], bio: 'stauden' }],
  NM2: 'Seidenpflanze', NOHARV: 1, LD: 0.9, FAM: 'Hundsgiftgewächse', KC: 0.8, NUP: 60, BT: 10, SLUG: 0.1, FROSTK: 0.1, APH: 0.4, ZEHR: 1, HEAT: 38,
  PEREN: 1, PERBL: [175, 240], BLUMEN: 1, WISHK: true, ORDALL: true, HF0: 0.45,
  REL: [['einzige Futterpflanze der Raupen des Monarchfalters', 'belegt'], ['duftende Dolden ziehen Hummeln und Schmetterlinge an', 'belegt']],
  REIF: 'nur für Falter und Bienen — nicht ernten',
  farben: { 'pflanzen.kultur': '@P' },
  PFLBUCH: { l: 'Asclepias syriaca', h: 'Östliches Nordamerika', t: 'Ohne Seidenpflanzen gibt es keine Monarchfalter: Nur hier legen sie ihre Eier ab. Die Blätter enthalten bitteren Milchsaft (nicht essbar), der die Raupen vor Fressfeinden schützt.' },
  SHAPES: (o) => { const m = mk(); [[-6, -38], [6, -34]].forEach(([x, y]) => { m.S('stem', 'M' + P(x * 0.2, 0) + 'Q' + P(x * 0.4, y * 0.5) + ' ' + P(x, y), 1.8); [0.3, 0.55, 0.78].forEach((f, i) => [-152, -28].forEach((a) => m.L(i % 2 ? 'leaf' : 'leaf2', x * f, y * f, a, 10, 4.4))); if (o.fl) m.F('radish', petals(x, y, 5.2, 9)); }); return m.s; },
  TOPV: (o) => { const m = mk(); for (let q = 0; q < 8; q++) m.L(q % 2 ? 'leaf' : 'leaf2', 0, 0, q * 45, 11, 4.6); if (o.fl) [[-4, -4], [5, 3]].forEach(([x, y]) => m.F('radish', petals(x, y, 4.8, 9))); return m.s; }
};

// ---- 2 fehlende Sahel-Bäume (WALD) ----
NEU.baobab = {
  WALD: { n: 'Affenbrotbaum (Baobab)', rate: 0.14, max: 6.2, breit: 0.28, stamm: 0.36, dicht: 0.55, wurzel: 0.65, streu: 0.85, laub: [15, 210], farbe: 'oliv', herbst: 'stroh', t: 'Adansonia digitata. Speichert Wasser im mächtigen Stamm; die nährstoffreichen Früchte liefern Baobab-Pulver.' },
  PFLBUCH: { l: 'Adansonia digitata', h: 'Tropisches Afrika (Sahel & Savanne)', t: 'Einer der ältesten Bäume Afrikas. Sein dicker Stamm speichert Regenwasser für die Trockenzeit; Blätter und Fruchtfleisch (Pain de singe) werden in Widou zu Brei und Getränken verarbeitet.' }
};
NEU.moringa = {
  WALD: { n: 'Moringabaum', rate: 0.45, max: 5.0, breit: 0.18, stamm: 0.28, dicht: 0.48, wurzel: 0.45, streu: 0.9, farbe: 'maigruen', t: 'Moringa oleifera. Wächst sehr schnell im Sahel; seine Blätter sind ein wichtiges, eiweißreiches Gemüse.' },
  PFLBUCH: { l: 'Moringa oleifera', h: 'Nordindien, weltweit in den Tropen verbreitet', t: 'Heißt wegen seines schnellen Wuchses und seiner genügsamen Art oft „Wunderbaum“. In Senegal kommen die feinen Blätter in Soßen und Breie.' }
};

// ---- 8 Wildpilze (PILZ_ARTEN) mit Ökologie, Partnerbaum, Jahreszeit & Essbarkeits-Hinweis ----
// e = essbar / giftig / toedlich. Keine Vergiftungs-Mechanik: nur Entdeckung & Naturwissen.
const PILZ_ARTEN = [
  { id: 'steinpilz', n: 'Steinpilz', l: 'Boletus edulis', e: 'essbar', hut: 'bronze', stiel: 'creme', von: 205, bis: 310, baum: 'eiche', feucht: 0.6, h: 'Europa, Asien und Nordamerika', t: 'Lebt in Symbiose (Mykorrhiza) mit Eichen, Buchen, Fichten und Kiefern. Unter seinem Hut sitzen feine Röhren statt Lamellen.', warn: 'Verwechslungsgefahr u. a. mit dem bitteren Gallenröhrling. Dieses Buch ist keine Bestimmungshilfe zum Sammeln.' },
  { id: 'pfifferling', n: 'Pfifferling', l: 'Cantharellus cibarius', e: 'essbar', hut: 'ocker', stiel: 'stroh', von: 175, bis: 295, baum: 'birke', feucht: 0.55, h: 'Europa und Nordamerika', t: 'Bildet dottergelbe Leisten statt echter Lamellen, die weit am Stiel herablaufen. Wächst gern im moosigen Halbschatten unter Birken oder Nadelbäumen.', warn: 'Verwechslungsgefahr mit dem giftigen Ölbaumpilz und dem Falschen Pfifferling. Keine Bestimmungshilfe zum Sammeln.' },
  { id: 'fliegenpilz', n: 'Fliegenpilz', l: 'Amanita muscaria', e: 'giftig', hut: 'zinnober', stiel: 'schnee', tupf: 'schnee', von: 225, bis: 315, baum: 'birke', feucht: 0.5, h: 'Nordhalbkugel', t: 'Unverwechselbar rot mit weißen Flocken. Ein treuer Mykorrhiza-Partner der Birke und Kiefer — nicht essen, aber für den Baum ein wichtiger Helfer.', warn: 'Giftig: niemals sammeln oder verzehren. Keine Bestimmungshilfe zum Sammeln.' },
  { id: 'riesenbovist', n: 'Riesenbovist', l: 'Calvatia gigantea', e: 'essbar', hut: 'schnee', stiel: 'schnee', form: 'kugel', von: 215, bis: 295, feucht: 0.5, h: 'Europa und Nordamerika', t: 'Kann fußballgroß werden und erscheint nach warmem Regen auf nährstoffreichen Wiesen. Nur jung essbar, solange er innen reinweiß ist.', warn: 'Im jungen Stadium Verwechslungsgefahr mit Eiern giftiger Wulstlinge oder Kartoffelbovisten. Keine Bestimmungshilfe zum Sammeln.' },
  { id: 'schopftintling', n: 'Schopftintling', l: 'Coprinus comatus', e: 'essbar', hut: 'papier', stiel: 'schnee', form: 'kegel', von: 210, bis: 315, feucht: 0.45, h: 'weltweit in gemäßigten Zonen', t: 'Liebt gestörte, nährstoffreiche Erde an Wegrändern. Im Alter zerfließen seine Lamellen zu schwarzer Sporentinte.', warn: 'Verwechslungsgefahr mit anderen Tintlingen (z. B. Falten-Tintling, giftig mit Alkohol). Keine Bestimmungshilfe zum Sammeln.' },
  { id: 'matsutake', n: 'Matsutake', l: 'Tricholoma matsutake', e: 'essbar', hut: 'dunkelholz', stiel: 'creme', von: 255, bis: 315, baum: 'kiefer', feucht: 0.5, h: 'Ostasien und Nordeuropa', t: 'Der berühmte Herbstpilz der japanischen Rotkiefer (アカマツ). Sein würziger Duft macht ihn in Tōhoku zu einer Seltenheit; er lässt sich nicht züchten.', warn: 'Verwechslungsgefahr mit anderen Ritterlingen; wildes Sammeln nur mit fachkundiger Prüfung. Keine Bestimmungshilfe zum Sammeln.' },
  { id: 'knollenblaetter', n: 'Grüner Knollenblätterpilz', l: 'Amanita phalloides', e: 'toedlich', hut: 'oliv', stiel: 'schnee', ring: 1, von: 205, bis: 305, baum: 'eiche', feucht: 0.55, h: 'Europa, eingeschleppt in Nordamerika', t: 'Verursacht die meisten tödlichen Pilzvergiftungen. Erkennungsmerkmale: weiße Lamellen, Ring am Stiel und eine häutige Scheide an der Knolle. Immer stehen lassen.', warn: 'Tödlich giftig! Schon kleine Mengen können lebensgefährlich sein — niemals anfassen oder verzehren.' },
  { id: 'termitomyces', n: 'Termitenpilz', l: 'Termitomyces letestui', e: 'essbar', hut: 'creme', stiel: 'sand', von: 185, bis: 270, feucht: 0.5, h: 'West- und Zentralafrika', t: 'Sprießt in der Regenzeit aus Termitenhügeln: Die Termiten pflegen den Pilz unterirdisch als Nahrung und öffnen nach starken Regenfällen den Weg für die Fruchtkörper.', warn: 'Wildpilze immer fachkundig bestimmen lassen — Verwechslungsgefahr mit giftigen Lamellenpilzen. Keine Bestimmungshilfe zum Sammeln.' }
];

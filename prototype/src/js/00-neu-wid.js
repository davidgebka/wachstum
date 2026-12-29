// ---------- Neues aus Widou (Ferlo, Senegal, 2010): Kulturen, Bäume, Vögel, Klänge, Pause (Aufbau: 00-katalog.js) ----------
// Alle Tageszahlen sind Gartentage für das Normaljahr; Quellen & Schätzungen: docs/regionen/widou.txt und docs/modell.md.

// ---- Waldbäume (Sahel / Grüne Mauer) ----
NEU.gummiakazie = { WALD: { n: 'Gummiakazie', rate: 0.2, max: 4.5, breit: 0.14, stamm: 0.22, dicht: 0.45, wurzel: 0.55, streu: 0.8, farbe: 'oliv', t: 'Senegalia senegal (pattuki). Wächst langsam im Sand, bindet Stickstoff und liefert das begehrte Harz.' } };
NEU.wuestendattel = { WALD: { n: 'Wüstendattel', rate: 0.18, max: 4.8, breit: 0.12, stamm: 0.24, dicht: 0.55, wurzel: 0.6, streu: 0.9, farbe: 'waldgruen', t: 'Balanites aegyptiaca (murtooki). Immergrün, stachelig, übersteht auch lange Dürre und schenkt süß-bittere Früchte.' } };
NEU.schirmakazie = { WALD: { n: 'Schirmakazie', rate: 0.22, max: 5.5, breit: 0.22, stamm: 0.28, dicht: 0.5, wurzel: 0.65, streu: 1.0, farbe: 'oliv', t: 'Vachellia tortilis. Ihre breite, flache Krone wirft den kühlsten Schatten im Ferlo, unter dem die Matte liegt.' } };

// ---- Eigene Kronenformen für die vier Sahel-Obstbäume (bauen.spec.js: jede Obstart hat ihre eigene Krone) ----
NEU.mangokrone = { KRONE: { art: 'huelle', profil: [[0, 0.72], [0.22, 0.98], [0.55, 1], [0.82, 0.78], [0.96, 0.4]], lappen: 6, tiefe: 0.06, breit: 1.14, tief: 0.14 } };
NEU.orangekrone = { KRONE: { art: 'huelle', profil: [[0, 0.58], [0.2, 0.92], [0.5, 1], [0.8, 0.86], [0.96, 0.5]], lappen: 4, tiefe: 0.04, breit: 0.92, tief: 0.1 } };
NEU.jujubekrone = { KRONE: { art: 'huelle', profil: [[0, 0.36], [0.18, 0.68], [0.46, 0.94], [0.74, 0.98], [0.94, 0.54]], lappen: 7, tiefe: 0.1, breit: 0.96, hoch: 0.14 } };
NEU.limettekrone = { KRONE: { art: 'huelle', profil: [[0, 0.78], [0.24, 1], [0.56, 0.92], [0.8, 0.66], [0.95, 0.38]], lappen: 5, tiefe: 0.08, breit: 0.88, tief: 0.18 } };

// ---- Obstbäume ----
NEU.mango = { OBST: { krone: 'mangokrone', n: 'Mango', baum: 'Mangobaum', pl: 'Mangos', k: 'Mg', bloom: 255, chill: 0, triebAb: 1, frostMin: 1, evergreen: true, leafCol: TOPF.waldgruen, fruitS: 0.048, fruitSy: 1.25, ykg: 3.2, sizeK: 0.16, scab: null, mon: null, wick: null, wf: 0, neigh: 0.9, cut: 'ernte', kc: 0.9 },
  OSORT: [{ id: 'boukodi', n: 'Sahel-Mango', bl: 0, pl: 4, sf: 0.7, sc: 0.1, alt: 1.0, m: 0.35, h: 105, hl: 40, lager: 'schattig lagern, rasch essen', note: 'Süß, faserig, blüht in der kühlen Zeit mit rötlichen Rispen' }],
  OUL: [{ id: 'saemling', n: 'Sämling', w: 'stark', H: 4.8, R: 2.2, vig: 1, cap: 130, ff: 4, stem: 0.9, root: 0.9, form: 'Halbstamm', note: 'Braucht im Ferlo mehrere Jahre, bis er Schatten und Früchte gibt' }],
  LAUSK: 0.3, farben: { obst: { col: '@Or', unripe: '@Laub', blos: '@R.l' } }, PFLBUCH: { l: 'Mangifera indica', h: 'Südasien, seit 1880 in Westafrika', t: 'Wichtigster Schatten- und Obstbaum in Widou. 2014 waren die Bäume von 2010 erst zwei bis vier Meter hoch.' } };
NEU.orange = { OBST: { krone: 'orangekrone', n: 'Orange', baum: 'Orangenbaum', pl: 'Orangen', k: 'Or', bloom: 185, chill: 0, triebAb: 1, frostMin: -2, evergreen: true, leafCol: TOPF.waldgruen, fruitS: 0.042, fruitSy: 1, ykg: 2.4, sizeK: 0.14, scab: null, mon: null, wick: null, wf: 0, neigh: 0.85, cut: 'ernte', kc: 0.85 },
  OSORT: [{ id: 'locale', n: 'Oranger local', bl: 0, pl: 3, sf: 0.65, sc: 0.1, alt: 0.8, m: 0.18, h: 200, hl: 55, lager: 'kühl und trocken aufbewahren', note: 'Saftig, oft mit noch grün-gelber Schale reif' }],
  OUL: [{ id: 'veredelt', n: 'Veredelt', w: 'mittelstark', H: 3.4, R: 1.4, vig: 1, cap: 90, ff: 3, stem: 0.7, root: 0.7, form: 'Buschbaum', note: 'Trägt im dritten Jahr, mag Windschutz durch Akazien' }],
  LAUSK: 0.4, farben: { obst: { col: '@Or', unripe: '@LaubJung', blos: '@Weiss' } }, PFLBUCH: { l: 'Citrus × sinensis', h: 'Südostasien, in Senegal seit 1900', t: 'Liefert Vitamin C in der kühlen und heißen Trockenzeit. Braucht regelmäßiges Gießen aus dem Becken.' } };
NEU.jujube = { OBST: { krone: 'jujubekrone', n: 'Jujube', baum: 'Jujubenbaum', pl: 'Jujuben', k: 'Jj', bloom: 90, chill: 0, triebAb: 1, frostMin: 0, leafCol: TOPF.maigruen, fruitS: 0.026, fruitSy: 1.05, ykg: 1.8, sizeK: 0.12, scab: null, mon: null, wick: null, wf: 0, neigh: 0.8, cut: 'ernte', kc: 0.65 },
  OSORT: [{ id: 'jaabi', n: 'Jujube du Ferlo', bl: 0, pl: 2, sf: 0.85, sc: 0.05, alt: 0.5, m: 0.02, h: 80, hl: 45, lager: 'getrocknet haltbar', note: 'Kleine rotbraune Früchte, die nach Apfel schmecken' }],
  OUL: [{ id: 'saemling', n: 'Sämling', w: 'mittelstark', H: 4.0, R: 1.8, vig: 1.1, cap: 100, ff: 2, stem: 0.8, root: 0.9, form: 'Buschbaum', note: 'Sehr genügsam und dornig, hält auch als lebender Windschutz' }],
  LAUSK: 0.25, farben: { obst: { col: '@Or.d', unripe: '@LaubJung', blos: '@Y' } }, PFLBUCH: { l: 'Ziziphus mauritiana', h: 'Sahel & Südasien', t: 'Im Ferlo als „pomme du Sahel“ bekannt. Die süß-säuerlichen Früchte werden am Anfang der Trockenzeit gesammelt und getrocknet.' } };
NEU.limette = { OBST: { krone: 'limettekrone', n: 'Limette', baum: 'Limettenbaum', pl: 'Limetten', k: 'Lm', bloom: 140, chill: 0, triebAb: 1, frostMin: 0, evergreen: true, leafCol: TOPF.waldgruen, fruitS: 0.032, fruitSy: 1.1, ykg: 2.1, sizeK: 0.12, scab: null, mon: null, wick: null, wf: 0, neigh: 0.85, cut: 'ernte', kc: 0.85 },
  OSORT: [{ id: 'citronvert', n: 'Citron vert', bl: 0, pl: 3, sf: 0.75, sc: 0.1, alt: 0.7, m: 0.06, h: 120, hl: 60, lager: 'schattig einige Wochen haltbar', note: 'Unverzichtbar zu Fisch, Kuhbohnensalat und Bissap' }],
  OUL: [{ id: 'saemling', n: 'Sämling', w: 'mittelstark', H: 3.1, R: 1.35, vig: 1.05, cap: 85, ff: 3, stem: 0.65, root: 0.65, form: 'Buschbaum', note: 'Trägt im dritten Jahr, mag geschützte Plätze am Rand' }],
  LAUSK: 0.45, farben: { obst: { col: '@LaubJung', unripe: '@Laub', blos: '@Weiss' } }, PFLBUCH: { l: 'Citrus × aurantiifolia', h: 'Südostasien, in Senegal weit verbreitet', t: 'Die kleine grüne Limette duftet intensiv und trägt im Sahel oft mehrmals im Jahr.' } };

// ---- 7 neue Kulturen für Widou (Schlüssel: à â ê î ô û ž) ----
// à: Kuhbohne (ñebbe) — Regenzeit-Hauptkultur im Ferlo
NEU['à'] = { VBDAUER: [-18, -36, 40, 46], PLAN: [{ n: 'Kuhbohne', a: 10, m: 62, e: 120, hw: [52, 118], s0: 0.35, s1: 1.4, root: [12, 55], bio: 'dikot' }], NM2: 'Kuhbohnen', YLD: 0.38, LD: 0.7, FAM: 'Hülsenfrüchte', KC: 0.85, NUP: 95, LEGUM: 1, NFIX: 0.65, BT: 16, SLUG: 0.3, FROSTK: 1, APH: 0.6, ZEHR: 0, HEAT: 42, SOWN: 1, EMERGE: 6, BLOOMW: [38, 65], MOMBLOOM: 'Die Kuhbohnen blühen hell.', WISHK: true, ORDALL: true, HF0: 0.42,
  REL: [['bindet Stickstoff im Sandboden (Hülsenfrucht)', 'belegt'], ['kommt im Ferlo fast allein mit dem Regen aus', 'belegt']], HARV: 'Schoten pflücken, wenn sie voll oder trocken sind',
  farben: { 'pflanzen.kultur': '@Laub' }, PFLBUCH: { l: 'Vigna unguiculata', h: 'Westafrika', t: 'Auf Pulaar ñebbe. Die wichtigste Eiweißpflanze des Ferlo: Blätter, frische Schoten und getrocknete Bohnen werden gegessen.' },
  SHAPES: (o) => { const m = mk(); [[-14, -24], [-4, -32], [6, -30], [14, -22]].forEach(([x, y], j) => { m.S('stem', 'M0 0Q' + P(x * 0.4, y * 0.5) + ' ' + P(x, y), 1.4); [-140, -90, -40].forEach((a, i) => m.L((i + j) % 2 ? 'leaf' : 'leaf2', x * 0.65, y * 0.65, a, 9, 4.8)); if (o.fl) m.F('flowerW', petals(x, y - 3, 2.8, 5)); if (o.fr) m.S('leaf3', 'M' + P(x, y) + 'Q' + P(x + (j % 2 ? 4 : -4), y + 8) + ' ' + P(x + (j % 2 ? 2 : -2), y + 16), 2.1); }); return m.s; },
  TOPV: (o) => { const m = mk(); for (let q = 0; q < 9; q++) { const e = pol(q * 40, q % 2 ? 7 : 3); m.L(q % 2 ? 'leaf' : 'leaf2', e[0], e[1], q * 40, 8, 5); } if (o.fl) [[4, -4], [-5, 3]].forEach(([x, y]) => m.F('flowerW', petals(x, y, 2.6, 5))); if (o.fr) [[5, 5], [-6, -2]].forEach(([x, y]) => m.S('leaf3', 'M' + P(x, y) + 'l5 6', 2)); return m.s; } };

// â: Wassermelone (Regenzeit)
NEU['â'] = { VBDAUER: [-20, -48, 52, 60], PLAN: [{ n: 'Wassermelone', a: 12, m: 92, e: 150, hw: [80, 148], s0: 0.4, s1: 1.9, root: [15, 70], bio: 'dikot' }], NM2: 'Wassermelonen', YLD: 1.8, LD: 1.0, FAM: 'Kürbis', KC: 0.95, NUP: 130, BT: 16, SLUG: 0.25, FROSTK: 1, APH: 0.5, ZEHR: 2, HEAT: 43, SOWN: 1, EMERGE: 7, BLOOMW: [46, 82], MOMBLOOM: 'Die Wassermelonen blühen gelb.', WISHK: true, ORDALL: true, HF0: 0.45,
  REL: [['braucht Windschutz gegen fliegenden Sand', 'belegt'], ['liefert in der heißen Zeit viel Wasser', 'belegt']], HARV: 'Ernten, wenn die Ranke neben dem Stiel eintrocknet und es dumpf klingt',
  farben: { 'pflanzen.kultur': '@LaubD' }, PFLBUCH: { l: 'Citrullus lanatus', h: 'Afrika', t: 'Wächst im Ferlo in der Regenzeit über den Sand und wird gern in der Hitze geteilt.' },
  SHAPES: (o) => { const m = mk(); m.S('stem', 'M-18 -2Q-4 -10 10 -4Q18 0 22 -3', 1.7); [-12, -2, 8, 16].forEach((x, i) => m.L(i % 2 ? 'leaf' : 'leaf2', x, -5, -135 + i * 25, 10, 5.5)); if (o.fl) m.F('flower', petals(-6, -12, 3.2, 5)); if (o.fr) { m.F('leaf4', ell(6, -7, 9.5, 7.2)); m.S('leaf3', 'M0 -10Q6 -12 12 -10M-1 -6Q6 -7 13 -6M1 -2Q6 -1 11 -2', 1.3); } return m.s; },
  TOPV: (o) => { const m = mk(); for (let q = 0; q < 8; q++) { const e = pol(q * 45, 7); m.L(q % 2 ? 'leaf' : 'leaf2', e[0], e[1], q * 45, 8.5, 5); } if (o.fr) { m.F('leaf4', circ(0, 0, 7.2)); m.S('leaf3', 'M-5 -4Q0 -6 5 -4M-6 0Q0 -1 6 0M-5 4Q0 5 5 4', 1.2); } return m.s; } };

// ê: Jaxatu (bittere Aubergine)
NEU['ê'] = { VBDAUER: [-26, -54, 58, 60], PLAN: [{ n: 'Jaxatu', a: 15, m: 95, e: 210, hw: [88, 205], s0: 0.4, s1: 1.5, root: [12, 60], bio: 'jungpflanze' }], NM2: 'Jaxatu', YLD: 0.75, LD: 0.85, FAM: 'Nachtschatten', KC: 1.0, NUP: 150, BT: 15, SLUG: 0.25, FROSTK: 1, APH: 0.5, ZEHR: 2, HEAT: 42, PRE: 28, HARDEN: 1, HFRUCHT: 1, BLOOMW: [60, 145], MOMBLOOM: 'Die Jaxatu-Büsche blühen weiß.', WISHK: true, ORDALL: true, HF0: 0.45,
  REL: [['hält Hitze im Sahel besser aus als europäische Auberginen', 'belegt'], ['gehört in fast jede Soße und in thiébou dieune', 'belegt']], HARV: 'Pflücken, solange die kleinen Früchte noch fest und orange-grün sind',
  farben: { 'pflanzen.kultur': '@Or' }, PFLBUCH: { l: 'Solanum aethiopicum', h: 'Westafrika', t: 'Die bittere afrikanische Aubergine. Kleine gerippte Früchte, die Soßen ihre würzige Tiefe geben.' },
  SHAPES: (o) => { const m = mk(); [[-11, -28], [0, -36], [11, -26]].forEach(([x, y], j) => { m.S('stem', 'M0 0Q' + P(x * 0.4, y * 0.5) + ' ' + P(x, y), 1.6); [-140, -40].forEach((a, i) => m.L((i + j) % 2 ? 'leaf' : 'leaf2', x * 0.65, y * 0.65, a, 10, 5.8)); if (o.fl) m.F('flowerW', petals(x, y, 2.8, 5)); if (o.fr) m.F(j === 1 ? 'flower2' : 'leaf3', ell(x, y + 6, 4.2, 3.6)); }); return m.s; },
  TOPV: (o) => { const m = mk(); for (let q = 0; q < 8; q++) { const e = pol(q * 45, 5); m.L(q % 2 ? 'leaf' : 'leaf2', e[0], e[1], q * 45, 9, 5.5); } if (o.fr) [[-5, 3], [5, -3]].forEach(([x, y], j) => m.F(j ? 'flower2' : 'leaf3', circ(x, y, 3.2))); return m.s; } };

// î: Bissap (Roselle / Hibiscus sabdariffa)
NEU['î'] = { VBDAUER: [-26, -68, 72, 74], PLAN: [{ n: 'Bissap', a: 15, m: 148, e: 215, hw: [132, 210], s0: 0.4, s1: 1.8, root: [12, 65], bio: 'dikot' }], NM2: 'Bissap', YLD: 0.35, LD: 0.85, FAM: 'Malven', KC: 0.85, NUP: 90, BT: 16, SLUG: 0.2, FROSTK: 1, APH: 0.4, ZEHR: 1, HEAT: 43, SOWN: 1, EMERGE: 6, BLOOMW: [110, 155], MOMBLOOM: 'Der Bissap trägt rote Kelche.', WISHK: true, ORDALL: true, HF0: 0.5,
  REL: [['Kelche ergeben getrocknet den tiefroten Bissap-Trank', 'belegt'], ['auch die Blätter werden als Gemüse gekocht', 'belegt']], HARV: 'Rote Kelche pflücken und in der Sonne trocknen',
  farben: { 'pflanzen.kultur': '@R.d' }, PFLBUCH: { l: 'Hibiscus sabdariffa', h: 'Westafrika', t: 'Aus den leuchtend roten Kelchen kocht man im Senegal das erfrischende Bissap-Getränk; grüne Blätter kommen in Soßen.' },
  SHAPES: (o) => { const m = mk(); m.S('chard', 'M0 0Q-2 -22 0 -46', 2.0); [[-10, -145], [-18, -35], [-26, -150], [-34, -30], [-42, -135]].forEach(([y, a], i) => m.L(i % 2 ? 'leaf' : 'leaf2', 0, y, a, 11, 5)); if (o.fl || o.fr) [[-7, -24], [8, -30], [-6, -38], [6, -44], [0, -50]].forEach(([x, y]) => { m.F('berry', petals(x, y, 3.8, 5)); m.F('beet', circ(x, y, 2.0)); }); return m.s; },
  TOPV: (o) => { const m = mk(); for (let q = 0; q < 8; q++) { const e = pol(q * 45, 5); m.L(q % 2 ? 'leaf' : 'leaf2', e[0], e[1], q * 45, 9, 4.5); } if (o.fl || o.fr) [[0, 0], [-5, 4], [5, -4]].forEach(([x, y]) => m.F('berry', petals(x, y, 3.5, 5))); return m.s; } };

// ô: Kohlkopf (runder Weißkohl für die kühle Zeit)
NEU['ô'] = { VBDAUER: [-26, -54, 48, 52], PLAN: [{ n: 'Kohlkopf', a: 130, m: 215, e: 295, hw: [200, 290], s0: 0.4, s1: 1.4, root: [10, 45], bio: 'jungpflanze' }], NM2: 'Kohlköpfe', YLD: 1.4, LD: 0.9, FAM: 'Kohl', KC: 1.0, NUP: 200, BT: 10, SLUG: 0.5, FROSTK: 0.2, APH: 0.5, ZEHR: 3, HEAT: 30, PRE: 30, HARDEN: 1, WISHK: true, ORDALL: true, HF0: 0.35,
  REL: [['braucht die kühle Zeit von November bis März', 'belegt'], ['kommt vorgezogen aus dem Saatbeet', 'belegt']], HARV: 'Kopf abschneiden, sobald er sich fest anfühlt',
  farben: { 'pflanzen.kultur': '@LaubL' }, PFLBUCH: { l: 'Brassica oleracea var. capitata', h: 'Europa, im Senegal in der Trockenzeit angebaut', t: 'Wichtiger Bestandteil von thiébou dieune. Wird im Ferlo im Saatbeet vorgezogen und im November ausgepflanzt.' },
  SHAPES: () => { const m = mk(); [[-14, -155], [14, -25], [-10, -135], [10, -45]].forEach(([x, a], i) => m.L(i % 2 ? 'leaf' : 'leaf2', x * 0.4, -4, a, 12, 7.5)); m.F('leaf3', circ(0, -13, 10.5)); m.S('leaf2', 'M-7 -15Q0 -20 7 -15M-6 -10Q0 -5 6 -10', 1.1); return m.s; },
  TOPV: () => { const m = mk(); for (let q = 0; q < 7; q++) { const e = pol(q * 51, 6); m.L(q % 2 ? 'leaf' : 'leaf2', e[0], e[1], q * 51, 9, 6.2); } m.F('leaf3', circ(0, 0, 7.8)); m.S('leaf2', 'M-5 -2Q0 -5 5 -2', 1.0); return m.s; } };

// û: Perlhirse (gawri) — Beet der Erinnerung
NEU['û'] = { VBDAUER: [-20, -64, 55, 62], PLAN: [{ n: 'Perlhirse', a: 335, m: 95, e: 130, hw: [85, 128], s0: 0.35, s1: 2.0, root: [15, 75], bio: 'monokot' }], NM2: 'Perlhirse', YLD: 0.25, LD: 0.9, FAM: 'Süßgräser', KC: 0.7, NUP: 90, BT: 16, SLUG: 0.1, FROSTK: 1, APH: 0.2, ZEHR: 1, HEAT: 44, SOWN: 1, EMERGE: 5, WISHK: true, ORDALL: true, HF0: 0.55,
  REL: [['hält extrem trockene Wochen auf reinem Sand aus', 'belegt'], ['Traditionsgetreide der Großeltern vor 1972/73', 'belegt']], HARV: 'Ährenkolben schneiden, wenn die Körner hart sind',
  farben: { 'pflanzen.kultur': '@Y.d' }, PFLBUCH: { l: 'Cenchrus americanus', h: 'Westafrika (Sahel)', t: 'Auf Pulaar gawri. Die Älteren erinnern sich, wie das ganze Dorf Hirse für couscous und ñiiri anbaute.' },
  SHAPES: (o) => { const m = mk(); [[-8, -50], [0, -56], [8, -48]].forEach(([x, y], j) => { m.S('stem', 'M0 0Q' + P(x * 0.4, y * 0.5) + ' ' + P(x, y), 1.8); [-155, -25].forEach((a, i) => m.L(i % 2 ? 'leaf' : 'leaf2', x * 0.5, y * 0.5, a, 12, 3)); if (o.fl || o.fr) m.F('twig', ell(x, y - 4, 2.6, 8.5)); }); return m.s; },
  TOPV: (o) => { const m = mk(); for (let q = 0; q < 8; q++) { const e = pol(q * 45, 4); m.L(q % 2 ? 'leaf' : 'leaf2', e[0], e[1], q * 45, 11, 2.8); } if (o.fr) [[0, 0], [-5, 4], [5, -3]].forEach(([x, y]) => m.F('twig', circ(x, y, 2.6))); return m.s; } };

// ž: Erdnuss (Beet der Erinnerung)
NEU['ž'] = { VBDAUER: [-20, -68, 52, 60], PLAN: [{ n: 'Erdnuss', a: 12, m: 105, e: 148, hw: [95, 145], s0: 0.35, s1: 1.0, root: [10, 45], bio: 'dikot' }], NM2: 'Erdnüsse', YLD: 0.32, LD: 0.65, FAM: 'Hülsenfrüchte', KC: 0.85, NUP: 95, LEGUM: 1, NFIX: 0.55, BT: 16, SLUG: 0.2, FROSTK: 1, APH: 0.3, ZEHR: 0, HEAT: 42, SOWN: 1, EMERGE: 7, BLOOMW: [40, 72], MOMBLOOM: 'Die Erdnüsse blühen gelb.', WISHK: true, ORDALL: true, HF0: 0.38,
  REL: [['Hülsenfrucht: versorgt den Sandboden mit Stickstoff', 'belegt'], ['die Hülsen reifen unter der Erde heran', 'belegt']], HARV: 'Ganze Pflanze aus dem Sand ziehen und Hülsen trocknen',
  farben: { 'pflanzen.kultur': '@LaubJung' }, PFLBUCH: { l: 'Arachis hypogaea', h: 'Südamerika, seit 1600 in Senegal', t: 'Nach der Blüte biegen sich die Stiele in den lockeren Sandboden. Unverzichtbar für domoda, mbahaal und ngalakh.' },
  SHAPES: (o) => { const m = mk(); [[-14, -18], [-5, -24], [5, -24], [14, -18]].forEach(([x, y], j) => { m.S('stem', 'M0 0Q' + P(x * 0.5, y * 0.5) + ' ' + P(x, y), 1.3); [-140, -40].forEach((a, i) => m.L((i + j) % 2 ? 'leaf' : 'leaf2', x * 0.65, y * 0.65, a, 7.5, 4.2)); if (o.fl) m.F('flower', circ(x, y + 3, 2.2)); }); if (o.fr) [[-7, 3], [2, 4], [8, 2]].forEach(([x, y]) => m.F('twig', ell(x, y, 4.2, 2.1))); return m.s; },
  TOPV: (o) => { const m = mk(); for (let q = 0; q < 10; q++) { const e = pol(q * 36, 4); m.L(q % 2 ? 'leaf' : 'leaf2', e[0], e[1], q * 36, 7.5, 4); } if (o.fl) [[4, -4], [-5, 3]].forEach(([x, y]) => m.F('flower', circ(x, y, 2.2))); return m.s; } };

// ---- Vögel des nördlichen Ferlo (GBIF-Liste in widou.txt) ----
const wiVogel = (x, f, ruf) => Object.assign({ BIRDX: x, farben: { 'getier.voegel': f } }, ruf ? { CALLK: ruf } : {});
NEU.senegalracke = wiVogel({ n: 'Senegalracke', bk: 'lang', w: 0.32, tl: 1.5, slim: 1 }, { body: '@Bu.l', back: '@B', belly: '@Bu.l', head: '@Bu.l', beak: '@K', wing: '@Bu.d', tail: '@Bu.l' }, (t) => { [0, 0.14, 0.28].forEach((o) => noise(t + o, 0.09, 'bandpass', 1400, 3, 0.02, 0.008)); });
NEU.weisskehlspint = wiVogel({ n: 'Weißkehlspint', bk: 'lang', w: 0.2, tl: 1.4, slim: 1 }, { body: '@LaubL', back: '@LaubL', belly: '@LaubJung', head: '@Weiss', cap: '@K', mask: '@K', beak: '@K', wing: '@Or.l', tail: '@LaubL' }, (t) => { [0, 0.12].forEach((o) => tone(t + o, 2400, 2900, 0.09, 0.015)); });
NEU.toko = wiVogel({ n: 'Rotschnabeltoko', bk: 'lang', w: 0.42, tl: 1.4, slim: 1 }, { body: '@Weiss', back: '@B.d', belly: '@Weiss', head: '@Weiss', beak: '@R', wing: '@K', bar: '@Weiss', tail: '@K' }, (t) => { [0, 0.16, 0.32, 0.46, 0.58].forEach((o, i) => tone(t + o, 920 + i * 35, 760, 0.1, 0.02, 'triangle', 0.01)); });
NEU.dotterweber = wiVogel({ n: 'Dotterweber', bk: 'dick', w: 0.15 }, { body: '@Y', back: '@LaubL', belly: '@Y', head: '@Y', mask: '@K', eye: '@R', beak: '@K', tail: '@LaubL' }, (t) => { noise(t, 0.24, 'bandpass', 2800, 4, 0.014, 0.02); tone(t + 0.12, 3200, 2100, 0.18, 0.012, 'sawtooth', 0.01); });
NEU.alektoweber = wiVogel({ n: 'Alektoweber', bk: 'dick', w: 0.24 }, { body: '@K', back: '@K', belly: '@K', head: '@K', beak: '@Weiss', wing: '@K', bar: '@Weiss', tail: '@K' });
NEU.glanzstar = wiVogel({ n: 'Rotbauchglanzstar', bk: 'lang', w: 0.24, slim: 1 }, { body: '@Teal.d', back: '@Teal.d', belly: '@Or.d', head: '@Teal.d', beak: '@K', wing: '@Bu.d', tail: '@Teal.d' }, (t) => { [0, 0.1, 0.24].forEach((o, i) => tone(t + o, [1800, 2400, 2100][i], [2600, 2900, 1700][i], 0.12, 0.016)); });
NEU.palmtaube = wiVogel({ n: 'Palmtaube', w: 0.25, round: 1, tl: 1.0 }, { body: '@Wein.l', back: '@B', belly: '@C', head: '@Wein.l', beak: '@K', wing: '@Bu.l', tail: '@B.d' }, (t) => { [0, 0.18, 0.34, 0.56].forEach((o) => tone(t + o, 540, 460, 0.14, 0.018, 'sine', 0.02)); });
NEU.kaptaeub = wiVogel({ n: 'Kaptäubchen', w: 0.16, tl: 1.8, slim: 1 }, { body: '@C', back: '@B', belly: '@Weiss', head: '@B', mask: '@K', beak: '@Or', tail: '@K' });
NEU.silberschn = wiVogel({ n: 'Afrikasilberschnabel', bk: 'dick', w: 0.11 }, { body: '@HolzL', back: '@B', belly: '@C', head: '@HolzL', beak: '@Metall.l', tail: '@K' });
NEU.goldsperling = wiVogel({ n: 'Braunrücken-Goldsperling', bk: 'dick', w: 0.13 }, { body: '@Y', back: '@B.d', belly: '@Y', head: '@Y', beak: '@K', wing: '@B.d', tail: '@B.d' });
NEU.rotkopfwuerg = wiVogel({ n: 'Rotkopfwürger', bk: 'dick', w: 0.18 }, { body: '@Weiss', back: '@K', belly: '@Weiss', head: '@Or.d', mask: '@K', beak: '@K', bar: '@Weiss', tail: '@K' });
NEU.russheck = wiVogel({ n: 'Rußheckensänger', bk: 'lang', w: 0.18, tl: 1.2 }, { body: '@K.l', back: '@B.d', belly: '@C', head: '@K.l', beak: '@K', tail: '@K' });
NEU.rohrweihe = wiVogel({ n: 'Rohrweihe', bk: 'dick', w: 0.52, tl: 1.2 }, { body: '@B', back: '@B.d', belly: '@Or.d', head: '@C', beak: '@K', wing: '@B.d', tail: '@Metall' });
NEU.kuhreiher = wiVogel({ n: 'Kuhreiher', bk: 'lang', w: 0.48, reiher: 1, slim: 1, tl: 0.6 }, { body: '@Weiss', back: '@Weiss', belly: '@Weiss', head: '@Weiss', cap: '@Or.l', beak: '@Y', leg: '@K', tail: '@Weiss' });

// ---- Umgebungsklänge ----
NEU.pumpe = { AMBK: () => { const t = AC.currentTime + 0.05; for (let q = 0; q < 6; q++) tone(t + q * 0.45, 78, 72, 0.25, 0.008, 'triangle', 0.06); } };
NEU.rinder = { AMBK: () => { const t = AC.currentTime + 0.1; tone(t, 128, 96, 1.1, 0.012, 'sawtooth', 0.2); noise(t, 1.0, 'lowpass', 380, 1.2, 0.008, 0.18); } };
NEU.esel = { AMBK: () => { const t = AC.currentTime + 0.08; [0, 0.42, 0.84].forEach((o) => { tone(t + o, 420, 620, 0.16, 0.008, 'sawtooth', 0.03); tone(t + o + 0.18, 560, 290, 0.18, 0.007, 'sawtooth', 0.03); }); } };
NEU.moerser = { AMBK: () => { const t = AC.currentTime + 0.05; for (let q = 0; q < 6; q++) { noise(t + q * 0.52, 0.08, 'bandpass', 340, 2.2, 0.014, 0.004); tone(t + q * 0.52, 160, 95, 0.09, 0.01, 'sine', 0.004); } } };
NEU.trockenwind = { AMBK: () => { const t = AC.currentTime + 0.05; noise(t, 2.8, 'bandpass', 620, 1.2, 0.009, 0.5); } };

// ---- Musik: Laute (hoddu) & Hirtenflöte (frei erfunden, Stimmung des Sahel) ----
const wiHoddu = (m, t, v, dec) => { const f = mtof(m); nyTon(f, t, 'triangle', 0.006, v * 0.7, dec || 0.42, 1800); nyTon(f * 2, t, 'sine', 0.004, v * 0.22, (dec || 0.42) * 0.55, 2800); };
const wiFloete = (m, t, v, dur) => { const f = mtof(m); nyTon(f, t, 'sine', 0.06, v * 0.55, dur, 3200); noise(t, Math.min(0.35, dur), 'bandpass', f * 2, 3, v * 0.09, 0.03, MUSIN); };
NEU.hoddu = { MUSV: { chord: 'quartal', laut: 1.5,
  pad: (m, t, dur, v) => nyTon(mtof(m), t, 'triangle', 0.6, v * 0.28, dur * 0.9, 650),
  begl: (i, t, acht, h) => { const b = i % 8, v = h.v; if (b === 0 || b === 3 || b === 6) wiHoddu(h.ton(b === 3 ? 4 : 0) - 12, t, 0.045 * v, 0.28); if (b === 2 || b === 5) noise(t, 0.05, 'bandpass', 1800, 2.0, 0.009 * v, 0.005, MUSIN); },
  lied: (m, t, dauer, v) => wiFloete(m, t, v * 0.8, Math.min(2.0, 0.25 + dauer)),
  pluck: (m, t, v, dec) => wiHoddu(m, t, v * 0.85, dec || 0.35),
  bell: (m, t, v) => wiHoddu(m + 12, t, v * 0.45, 0.55) } };

// ---- Pause (RASTDRAW) ----
NEU.ataaye = { RASTDRAW: (g, x, y) => { fP(g, TOPF.papier, [[x - 3.6, y - 6], [x + 3.6, y - 6], [x + 2.8, y + 2.4], [x - 2.8, y + 2.4]]); fP(g, TOPF.ocker, [[x - 2.9, y - 2.5], [x + 2.9, y - 2.5], [x + 2.4, y + 2.0], [x - 2.4, y + 2.0]]); fE(g, x, y - 5.2, 3.2, 1.3, TOPF.papier); } };
NEU.niebe = { RASTDRAW: (g, x, y) => { fP(g, TOPF.terrakotta, [[x - 7, y - 3], [x + 7, y - 3], [x + 4.5, y + 2.6], [x - 4.5, y + 2.6]]); [[-3, -2], [0, -3], [3, -2], [-1.5, -1], [2, -1]].forEach(([a, b]) => fE(g, x + a, y + b, 1.5, 1.0, TOPF.papier)); } };
NEU.tufam = { RASTDRAW: (g, x, y) => { fP(g, TOPF.indigo, [[x - 6.2, y - 4], [x + 6.2, y - 4], [x + 3.6, y + 2.8], [x - 3.6, y + 2.8]]); fE(g, x, y - 4, 6.2, 1.6, TOPF.papier); } };
NEU.wassermelone = { RASTDRAW: (g, x, y) => { fP(g, TOPF.waldgruen, [[x - 7.5, y + 2], [x, y - 5.5], [x + 7.5, y + 2]]); fP(g, TOPF.zinnober, [[x - 5.8, y + 1], [x, y - 4.5], [x + 5.8, y + 1]]); [[-2, -0.5], [1.5, -1], [0, -2.5]].forEach(([a, b]) => fE(g, x + a, y + b, 0.7, 0.7, TOPF.tinte)); } };
NEU.beignet = { RASTDRAW: (g, x, y) => { [[-3.5, 0], [2.8, -1.2], [0.2, 1.2]].forEach(([a, b]) => { fE(g, x + a, y + b, 4.0, 2.8, TOPF.ocker); fE(g, x + a, y + b - 0.8, 3.2, 1.6, TOPF.papier); }); } };

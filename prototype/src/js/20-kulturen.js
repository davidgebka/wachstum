// ---------- Anbauplan ----------
// a: Pflanzung/Aussaat, m: erntereif, e: Ende, hw: Erntefenster (sonst m..e), root: Wurzeltiefe cm [jung, ausgewachsen]
const PLAN = kat('PLAN', {
  T: [{ n: 'Tomate ‚Ochsenherz‘', a: 135, m: 215, e: 282, hw: [200, 282], s0: 1.0, s1: 2.2, root: [35, 90], bio: 'jungpflanze' }],
  b: [{ n: 'Basilikum', a: 140, m: 195, e: 272, s0: 0.6, s1: 1.3, root: [12, 30], bio: 'jungpflanze' }],
  M: [{ n: 'Ringelblume', a: 112, m: 165, e: 290, s0: 0.35, s1: 1.25, root: [10, 40], bio: 'dikot' }],
  B: [{ n: 'Buschbohne', a: 136, m: 185, e: 226, s0: 0.8, s1: 1.3, root: [12, 60], bio: 'dikot' }, { n: 'Phacelia', k: 'G', a: 232, m: 270, e: 310, s0: 0.4, s1: 1.4, root: [8, 70], bio: 'dikot' }],
  K: [{ n: 'Kohlrabi', a: 100, m: 150, e: 172, s0: 0.45, s1: 1.15, root: [8, 45], bio: 'dikot' }, { n: 'Endivie', k: 'E', a: 182, m: 245, e: 290, s0: 0.4, s1: 1.2, root: [8, 40], bio: 'dikot' }],
  C: [{ n: 'Möhre', a: 110, m: 200, e: 286, s0: 0.3, s1: 1.45, root: [4, 60], bio: 'dikot' }],
  Z: [{ n: 'Zwiebel', a: 84, m: 195, e: 214, s0: 0.45, s1: 1.3, root: [6, 25], bio: 'monokot' }],
  S: [{ n: 'Salat', a: 105, m: 140, e: 162, s0: 0.4, s1: 1.25, root: [6, 30], bio: 'dikot' }, { n: 'Salat, 2. Satz', a: 190, m: 228, e: 248, s0: 0.4, s1: 1.2, root: [6, 30], bio: 'dikot' }, { n: 'Feldsalat', k: 'F', a: 262, m: 320, e: 345, s0: 0.3, s1: 0.7, root: [4, 15], bio: 'dikot' }],
  P: [{ n: 'Kartoffel ‚Linda‘', a: 108, m: 196, e: 225, hw: [198, 225], s0: 0.35, s1: 1.45, root: [10, 60], bio: 'knolle' }, { n: 'Phacelia', k: 'G', a: 232, m: 270, e: 310, s0: 0.4, s1: 1.4, root: [8, 70], bio: 'dikot' }],
  Q: [{ n: 'Kürbis ‚Hokkaido‘', a: 142, m: 250, e: 285, hw: [255, 285], s0: 0.45, s1: 1.6, root: [20, 80], bio: 'dikot' }],
  R: [{ n: 'Erdbeere ‚Mieze Schindler‘', a: 1, m: 150, e: 366, hw: [152, 192], s0: 0.75, s1: 1.15, root: [15, 30], bio: 'stauden' }],
  L: [{ n: 'Lauch ‚Blaugrüner Winter‘', a: 150, m: 262, e: 366, hw: [275, 366], s0: 0.35, s1: 1.3, root: [10, 40], bio: 'monokot' }],
  // neu (Runde 12): Gurke und Zucchini als Jungpflanzen nach den Eisheiligen, Radieschen, Spinat, Petersilie und Dill gesät.
  // Termine nach Aussaatkalendern (Mittelwerte), Ertrag je Feld bzw. Pflanze als Größenordnung für Hausgärten.
  U: [{ n: 'Gurke ‚Einlegegurke‘', a: 140, m: 195, e: 258, hw: [192, 258], s0: 0.4, s1: 1.7, root: [12, 50], bio: 'jungpflanze' }],
  Y: [{ n: 'Zucchini', a: 138, m: 185, e: 275, hw: [183, 275], s0: 0.45, s1: 1.5, root: [20, 70], bio: 'jungpflanze' }],
  W: [{ n: 'Zuckermelone', a: 145, m: 225, e: 265, hw: [222, 265], s0: 0.4, s1: 1.7, root: [20, 70], bio: 'jungpflanze' }],
  D: [{ n: 'Radieschen', a: 85, m: 117, e: 130, s0: 0.3, s1: 1.0, root: [4, 15], bio: 'dikot' }],
  N: [{ n: 'Spinat', a: 80, m: 130, e: 150, s0: 0.35, s1: 1.1, root: [6, 30], bio: 'dikot' }],
  J: [{ n: 'Petersilie', a: 100, m: 175, e: 320, s0: 0.3, s1: 1.1, root: [8, 40], bio: 'dikot' }],
  X: [{ n: 'Dill', a: 110, m: 160, e: 230, s0: 0.3, s1: 1.4, root: [6, 40], bio: 'dikot' }],
  // neu (Phase 3, Dezember 2026): Mangold, Erbse, Rote Bete gesät, Paprika als Jungpflanze nach den Eisheiligen;
  // Schnittlauch, Thymian, Salbei und Pfefferminze sind mehrjährig (stehen wie die Erdbeere das ganze Jahr).
  A: [{ n: 'Mangold', a: 110, m: 170, e: 305, hw: [165, 305], s0: 0.4, s1: 1.4, root: [8, 60], bio: 'dikot' }],
  H: [{ n: 'Erbse ‚Markerbse‘', a: 95, m: 170, e: 196, hw: [166, 196], s0: 0.4, s1: 1.5, root: [10, 60], bio: 'dikot' }],
  V: [{ n: 'Rote Bete', a: 125, m: 200, e: 290, hw: [195, 290], s0: 0.35, s1: 1.2, root: [8, 50], bio: 'dikot' }],
  I: [{ n: 'Paprika', a: 145, m: 220, e: 282, hw: [215, 282], s0: 0.5, s1: 1.4, root: [15, 50], bio: 'jungpflanze' }],
  c: [{ n: 'Schnittlauch', a: 1, m: 100, e: 366, hw: [100, 290], s0: 0.6, s1: 1.1, root: [10, 30], bio: 'stauden' }],
  t: [{ n: 'Thymian', a: 1, m: 130, e: 366, hw: [130, 280], s0: 0.7, s1: 1.1, root: [10, 40], bio: 'stauden' }],
  s: [{ n: 'Salbei', a: 1, m: 120, e: 366, hw: [120, 280], s0: 0.7, s1: 1.15, root: [12, 50], bio: 'stauden' }],
  m: [{ n: 'Pfefferminze', a: 1, m: 120, e: 366, hw: [120, 290], s0: 0.5, s1: 1.2, root: [8, 30], bio: 'stauden' }],
  // Dauerkulturen und Beerensträucher (Etappe W, I10; Aufbau über Jahre in 28i-dauer.js)
  h: [{ n: 'Rhabarber', a: 1, m: 108, e: 366, hw: [108, 175], s0: 0.5, s1: 1.5, root: [25, 90], bio: 'stauden' }],
  u: [{ n: 'Topinambur', a: 1, m: 230, e: 366, hw: [300, 366], s0: 0.3, s1: 2.1, root: [15, 60], bio: 'stauden' }],
  j: [{ n: 'Johannisbeere', a: 1, m: 172, e: 366, hw: [174, 205], s0: 1.0, s1: 1.45, root: [20, 45], bio: 'stauden' }],
  q: [{ n: 'Himbeere', a: 1, m: 176, e: 366, hw: [178, 212], s0: 0.9, s1: 1.45, root: [15, 40], bio: 'stauden' }],
  // Etappe W, I12: Mais, im Block gesät (der Wind bestäubt), Stütze für Stangenbohnen (28j-form.js)
  l: [{ n: 'Zuckermais', a: 132, m: 226, e: 262, hw: [220, 246], s0: 0.35, s1: 2.0, root: [12, 80], bio: 'monokot' }],
  // Mediterrane Kulturen (z. B. Ligurien; regional über REG.crops eingeblendet)
  a: [{ n: 'Artischocke ‚Perinaldo‘', a: 1, m: 115, e: 366, hw: [95, 165], s0: 0.65, s1: 1.4, root: [25, 90], bio: 'stauden' }],
  f: [{ n: 'Fenchel ‚Finocchio‘', a: 205, m: 290, e: 355, hw: [285, 355], s0: 0.35, s1: 1.25, root: [12, 50], bio: 'dikot' }],
  e: [{ n: 'Aubergine ‚Violetta‘', a: 135, m: 215, e: 290, hw: [205, 290], s0: 0.5, s1: 1.45, root: [20, 75], bio: 'jungpflanze' }],
  r: [{ n: 'Rosmarin', a: 1, m: 100, e: 366, hw: [1, 366], s0: 0.75, s1: 1.2, root: [15, 55], bio: 'stauden' }],
  o: [{ n: 'Oregano', a: 1, m: 125, e: 366, hw: [110, 295], s0: 0.65, s1: 1.15, root: [10, 40], bio: 'stauden' }],
  p: [{ n: 'Feigenkaktus (Fico d\'India)', a: 1, m: 215, e: 366, hw: [215, 305], s0: 0.75, s1: 1.3, root: [15, 45], bio: 'stauden' }],
  // Japanische Kulturen (Tōhoku; regional über REG.crops eingeblendet)
  d: [{ n: 'Daikon (Rettich)', a: 225, m: 300, e: 366, hw: [295, 366], s0: 0.35, s1: 1.35, root: [15, 70], bio: 'dikot' }],
  y: [{ n: 'Edamame (Sojabohne)', a: 138, m: 220, e: 255, hw: [212, 255], s0: 0.5, s1: 1.35, root: [15, 65], bio: 'dikot' }],
  i: [{ n: 'Shiso (Perilla)', a: 135, m: 185, e: 275, hw: [175, 275], s0: 0.45, s1: 1.25, root: [10, 40], bio: 'dikot' }],
  n: [{ n: 'Negi (Japanischer Lauch)', a: 125, m: 275, e: 366, hw: [270, 366], s0: 0.4, s1: 1.35, root: [12, 45], bio: 'monokot' }],
  g: [{ n: 'Komatsuna (Senfspinat)', a: 95, m: 138, e: 168, hw: [130, 168], s0: 0.35, s1: 1.15, root: [6, 30], bio: 'dikot' }],
  '.': []
});
const NM2 = kat('NM2', Object.assign({}, NM, { P: 'Kartoffel', Q: 'Kürbis', R: 'Erdbeere', L: 'Lauch', U: 'Gurke', Y: 'Zucchini', W: 'Melone', D: 'Radieschen', N: 'Spinat', J: 'Petersilie', X: 'Dill', A: 'Mangold', H: 'Erbse', V: 'Rote Bete', I: 'Paprika', c: 'Schnittlauch', t: 'Thymian', s: 'Salbei', m: 'Pfefferminze', a: 'Artischocke', f: 'Fenchel', e: 'Aubergine', r: 'Rosmarin', o: 'Oregano', p: 'Feigenkaktus', d: 'Daikon', y: 'Edamame', i: 'Shiso', n: 'Negi', g: 'Komatsuna', h: 'Rhabarber', u: 'Topinambur', j: 'Johannisbeere', q: 'Himbeere', l: 'Mais', '.': 'Strohmulch' }));
const COL = kat('COL', Object.assign({}, STYLE.g('pflanzen').kultur)); // Farben je Kultur im Stil; Obstarten kommen in 25-obst.js dazu
// Ernte in kg je Pflanze und Saison (Beispielwerte für Hausgärten)
const YLD = kat('YLD', { T: 4, W: 2.4, b: 0.15, B: 0.25, K: 0.35, E: 0.4, C: 0.12, Z: 0.1, S: 0.35, F: 0.06, P: 0.65, Q: 3.5, R: 0.35, L: 0.3, U: 2.5, Y: 4, D: 0.12, N: 0.25, J: 0.15, X: 0.08, A: 0.9, H: 0.12, V: 0.25, I: 0.6, c: 0.3, t: 0.08, s: 0.15, m: 0.3, a: 0.6, f: 0.45, e: 1.6, r: 0.18, o: 0.12, p: 0.9, d: 1.2, y: 0.35, i: 0.2, n: 0.35, g: 0.28, h: 3.5, u: 1.4, j: 2.8, q: 0.6, l: 0.25 });
const REL = kat('REL', {
  T: [[mj('Kohlrabi dahinter im Schatten, ab Juli −12 %'), 'belegt'], ['Basilikum gegen Weiße Fliege', 'Überlieferung'], ['nicht neben Kartoffeln: gleiche Kraut- und Braunfäule', 'belegt']],
  b: [['Basilikum gegen Weiße Fliege an Tomaten', 'Überlieferung'], ['steht im Halbschatten der Tomaten', 'Modell']],
  M: [['lockt Schwebfliegen und Bestäuber an', 'plausibel']],
  B: [['bindet Stickstoff, Rest bleibt für Folgekultur', 'belegt'], ['Phacelia danach hält N im Beet', 'belegt']],
  K: [['steht im Schatten der Tomaten', 'belegt'], ['Kohlhernie: 4 Jahre Pause für Kohl', 'belegt']],
  C: [['Zwiebel gegen Möhrenfliege', 'schwach'], ['tiefe Pfahlwurzel lockert den Boden', 'plausibel']],
  Z: [['Zwiebel gegen Möhrenfliege', 'schwach']],
  S: [['flach wurzelnd, ergänzt tiefe Tomaten', 'plausibel']],
  P: [['Anhäufeln fördert den Knollenansatz', 'plausibel'], ['Krautfäule kommt von Tomaten und umgekehrt', 'belegt'], ['Phacelia danach: Boden bleibt bedeckt', 'belegt']],
  Q: [['Starkzehrer: braucht reifen Kompost', 'belegt'], ['große Blätter unterdrücken Beikraut', 'plausibel']],
  R: [['Stroh hält Früchte sauber und trocken', 'belegt'], ['Lauch daneben gegen Grauschimmel', 'Überlieferung'], ['abends Schatten vom Apfelbaum', 'Modell']],
  L: [['Lauch und Erdbeere: klassische Mischkultur', 'Überlieferung'], ['frosthart bis etwa −15 °C', 'belegt']],
  U: [['am Rankgitter: Früchte bleiben sauber, Laub trocknet schneller', 'plausibel'], ['Dill daneben: alte Gärtnerregel', 'Überlieferung'], ['braucht gleichmäßig feuchten Boden, sonst bitter', 'belegt']],
  Y: [['sehr ertragreich: zwei Pflanzen reichen für eine Familie', 'plausibel'], ['Echter Mehltau im Spätsommer', 'belegt'], ['Früchte mit 20 cm ernten, dann kommen neue', 'belegt']],
  D: [['nach vier bis sechs Wochen erntereif: guter Lückenfüller', 'belegt'], ['Kreuzblütler: zählt in der Fruchtfolge zum Kohl', 'belegt'], ['Markiersaat zwischen langsam keimenden Möhren', 'plausibel']],
  N: [['verträgt Halbschatten, schießt bei langen Tagen', 'belegt'], ['lagert bei wenig Licht mehr Nitrat ein', 'belegt']],
  J: [['keimt langsam: drei bis vier Wochen', 'belegt'], ['nicht nach anderen Doldenblütlern säen', 'belegt']],
  X: [['Dolden locken Schwebfliegen und Florfliegen an', 'plausibel'], ['Dill zu Gurken: alte Gärtnerregel', 'Überlieferung']],
  A: [['äußere Blätter laufend ernten, das Herz wächst nach', 'belegt'], ['verträgt Halbschatten und leichten Frost bis etwa −5 °C', 'belegt'], ['nicht nach Spinat oder Roter Bete: gleiche Familie', 'belegt']],
  H: [['bindet mit Knöllchenbakterien Luftstickstoff', 'belegt'], ['klettert an Reisig oder Netz', 'belegt'], ['verträgt Kälte: früh säen, im Hochsommer ist sie fertig', 'belegt']],
  V: [['ein Samenknäuel bringt mehrere Pflanzen: vereinzeln', 'belegt'], ['Knollen mit 5 bis 8 cm ernten, größer werden sie holzig', 'plausibel']],
  I: [['braucht viel Wärme: im Freiland an die sonnigste Stelle', 'belegt'], ['Früchte erst grün, rot nach weiteren drei bis vier Wochen', 'belegt']],
  c: [['mehrjährig: treibt jedes Frühjahr neu aus', 'belegt'], [mj('lila Blüten im Juni locken Bienen und Hummeln'), 'belegt'], ['nach der Blüte zurückschneiden, dann kommen zarte Halme', 'plausibel']],
  t: [['mehrjährig, mag es mager, trocken und sonnig', 'belegt'], ['Blüten sind eine gute Bienenweide', 'belegt'], ['braucht kaum Wasser und Dünger', 'belegt']],
  s: [['mehrjährig, halbstrauchig: im Frühjahr zurückschneiden', 'belegt'], ['blau-violette Blüten für Hummeln', 'belegt']],
  m: [['wuchert mit Ausläufern in die Nachbarfelder: am besten mit Wurzelsperre oder im eigenen Eck', 'belegt'], ['mag feuchten Boden und Halbschatten', 'belegt'], ['Blüten im Sommer für Schwebfliegen und Bienen', 'plausibel']],
  a: [['mehrjährige Mittelmeerstaude: mag tiefe, gut drainierte Terrassenerde', 'belegt'], ['Blütenköpfe im milden Winter und Frühjahr ernten', 'belegt']],
  f: [['klassisches Herbst- und Wintergemüse am Mittelmeer', 'belegt'], ['bei Trockenheit und Hitze schießt die Knolle schneller', 'belegt']],
  W: [['braucht den wärmsten Platz im Garten', 'belegt'], ['am Spalier: Früchte in ein Netz hängen, dann bleiben sie sauber', 'plausibel'], ['wenig gießen, wenn die Früchte reifen: süßer', 'plausibel']],
  e: [['braucht viel Sonne und Wärme; verwandt mit Tomate und Paprika', 'belegt'], ['nicht nach Tomate, Kartoffel oder Paprika pflanzen', 'belegt']],
  r: [['immergrüner Halbstrauch, extrem trockenheitsfest an der Trockenmauer', 'belegt'], ['frühe Blüten sind eine wertvolle Bienenweide', 'belegt']],
  o: [['trockenheitsfestes Gewürzkraut, blüht im Sommer voller Bienen', 'belegt'], ['Aroma wird in voller Sonne am stärksten', 'belegt']],
  '.': [['Stroh hält Feuchte, Kürbis rankt hinein', 'plausibel']], h: [['nach der Pflanzung zwei Jahre schonen, dann wird der Stock kräftig', 'belegt'], [mj('nach dem 24. Juni nicht mehr ernten: Die Pflanze sammelt Kraft, und die Säure nimmt zu'), 'belegt'], ['Starkzehrer: jedes Jahr Kompost', 'belegt']],
  u: [['kommt jedes Jahr aus vergessenen Knollen wieder und breitet sich aus', 'belegt'], ['wird bis drei Meter hoch und wirft Schatten', 'belegt'], ['Knollen erst ernten, wenn man sie braucht: Sie halten sich im Boden', 'belegt']],
  j: [['trägt am besten an zwei- und dreijährigem Holz: nach der Ernte alte Triebe herausschneiden', 'belegt'], ['Amseln holen die reifen Beeren: Netz auflegen', 'belegt']],
  q: [['abgetragene Ruten nach der Ernte bodennah abschneiden, sie tragen nicht noch einmal', 'belegt'], ['macht Ausläufer in die Nachbarfelder', 'belegt']], l: [['im Block säen, mindestens drei Reihen: Der Wind bestäubt ihn', 'belegt'], ['Stangenbohnen klettern an ihm hoch, Kürbis deckt den Boden zu: die drei Schwestern', 'belegt'], ['Starkzehrer: vorher Kompost geben', 'belegt']]
});
const EVWORT = { plausibel: 'wahrscheinlich, wenig untersucht', Modell: 'so rechnet das Spiel', schwach: 'nur schwache Hinweise', Überlieferung: 'alte Gärtnerregel, nicht sicher bewiesen' };
// ---------- Kulturvorlagen: Termine relativ zur Pflanzung ----------
// Jede Kultur einmal, aus dem Beispielplan abgeleitet. Ein Feld trägt eine Liste von Pflanzungen (c.plan),
// jede mit eigenem Datum; Entwicklungsstadien und Erntefenster verschieben sich mit.
const CROP = {};
Object.entries(PLAN).forEach(([ch, ps]) => ps.forEach((p) => { const k = p.k || ch; if (!CROP[k]) CROP[k] = Object.assign({}, p, { k, n: p.n.split(',')[0] }); }));
// Pflanz- bzw. Saatfenster (Tag im Jahr): aus dem Regionen-Paket (15-region.js)
const WIN = REG.win;
const SOWN = kat('SOWN', { B: 1, C: 1, F: 1, G: 1, M: 1, D: 1, N: 1, J: 1, X: 1, A: 1, H: 1, V: 1, f: 1, d: 1, y: 1, i: 1, g: 1, l: 1 });
const VERB = kat('VERB', { P: 'legen', Z: 'stecken' });
// Lichtbedarf: 1 = volle Sonne nötig, 0,3 = verträgt Halbschatten
const LD = kat('LD', { T: 1, W: 1, Q: 0.9, b: 0.9, P: 0.8, B: 0.8, C: 0.7, Z: 0.7, R: 0.7, M: 0.6, K: 0.5, L: 0.5, E: 0.4, G: 0.4, S: 0.3, F: 0.3, U: 0.9, Y: 0.9, D: 0.6, N: 0.4, J: 0.5, X: 0.7, A: 0.5, H: 0.7, V: 0.6, I: 1, c: 0.5, t: 1, s: 0.9, m: 0.5, a: 0.9, f: 0.7, e: 1, r: 1, o: 0.9, p: 1, d: 0.7, y: 0.9, i: 0.6, n: 0.7, g: 0.5, h: 0.5, u: 0.8, j: 0.6, q: 0.7, l: 0.9 });
// Pflanzenfamilien und Anbaupause in Jahren (Fruchtfolge)
const FAM = kat('FAM', { W: 'Kürbis', T: 'Nachtschatten', P: 'Nachtschatten', K: 'Kohl', B: 'Hülsenfrüchte', Q: 'Kürbis', C: 'Doldenblütler', Z: 'Lauch', L: 'Lauch', S: 'Korbblütler', E: 'Korbblütler', M: 'Korbblütler', F: 'Baldrian', b: 'Lippenblütler', G: 'Phacelia', R: 'Rosen', U: 'Kürbis', Y: 'Kürbis', D: 'Kohl', N: 'Fuchsschwanz', J: 'Doldenblütler', X: 'Doldenblütler' , A: 'Fuchsschwanz', H: 'Hülsenfrüchte', V: 'Fuchsschwanz', I: 'Nachtschatten', c: 'Lauch', t: 'Lippenblütler', s: 'Lippenblütler', m: 'Lippenblütler', a: 'Korbblütler', f: 'Doldenblütler', e: 'Nachtschatten', r: 'Lippenblütler', o: 'Lippenblütler', p: 'Kakteen', d: 'Kohl', y: 'Hülsenfrüchte', i: 'Lippenblütler', n: 'Lauch', g: 'Kohl', h: 'Knöterich', u: 'Korbblütler', j: 'Stachelbeeren', q: 'Rosen', l: 'Süßgräser' });
const PAUSE = { Nachtschatten: [3, 0.8, 'Krautfäule und Nematoden'], Kohl: [4, 0.6, 'Kohlhernie'], 'Hülsenfrüchte': [3, 0.85, 'Bodenmüdigkeit'], Lauch: [3, 0.85, 'Lauchmotte und Fäulen'], Doldenblütler: [3, 0.85, 'Möhrenfliege'], Kürbis: [2, 0.9, 'Mehltau im Boden'], Korbblütler: [2, 0.93, 'Fäulen'], Fuchsschwanz: [3, 0.9, 'Fußkrankheiten'] };
const PEREN = kat('PEREN', { R: 1, c: 1, t: 1, s: 1, m: 1, a: 1, r: 1, o: 1, p: 1, h: 1, u: 1, j: 1, q: 1 }), isPerennial = (k) => !!PEREN[k];
// Kräuter kommen als Topfpflanze und tragen schon im ersten Jahr; junge Erdbeeren erst im nächsten
const YOUNGNEXT = kat('YOUNGNEXT', { R: 1, h: 1, j: 1, q: 1 });
// Blüte der mehrjährigen Kräuter (Tag im Jahr): Bienenweide und Nützlinge
const PERBL = kat('PERBL', { c: [150, 182], t: [160, 205], s: [150, 182], m: [195, 245], a: [115, 165], r: [65, 150], o: [170, 235], p: [145, 190], h: [135, 158], u: [228, 275], j: [102, 122], q: [138, 162] });
// Hülsenfrüchte binden Stickstoff selbst
const LEGUM = kat('LEGUM', { B: 1, H: 1, y: 1 });
// Vorkultur: so viele Tage vor dem Auspflanzen wird auf der Fensterbank gesät (Mittelwerte aus Aussaatkalendern); Kartoffeln werden vorgekeimt
const PRE = kat('PRE', { W: 30, L: 70, T: 56, b: 42, K: 35, E: 35, S: 28, P: 28, Q: 25, U: 25, Y: 25, I: 70, e: 65, n: 55 });
const PIK = kat('PIK', { T: 1, b: 1, K: 1, E: 1, L: 1, S: 1, I: 1, e: 1 }), HARDEN = kat('HARDEN', { T: 1, W: 1, b: 1, Q: 1, U: 1, Y: 1, I: 1, e: 1 });
// Wo Jungpflanzen gezogen werden (REG.anzucht), sonst auf der Fensterbank. wuerfel: draußen in Würfeln aus Schlamm, ohne Pikieren und Abhärten
const ANZ = Object.assign({ n: 'Fensterbank', auf: 'auf der Fensterbank', fuer: 'für die Fensterbank', stueck: ['Topf', 'Töpfe', 'Töpfen'], t: '', herk: {}, veredelt: true, wuerfel: false }, REG.anzucht);
if (ANZ.wuerfel) [PIK, HARDEN].forEach((o) => Object.keys(o).forEach((k) => delete o[k]));
// Sorten: d = Tage früher/später reif, y = Ertrag, bl = Anfälligkeit für Krautfäule (1 = wie Standardsorte). Freigeschaltet mit der Samentüte der Kultur.
const VAR = kat('VAR', {
  T: [{ id: 'h', n: 'Tomate ‚Harzfeuer‘', d: -12, y: 0.75, bl: 1, note: 'früh, robust im Freiland, kleinere Früchte' }, { id: 'p', n: 'Tomate ‚Phantasia‘', d: -4, y: 0.9, bl: 0.35, note: 'krautfäuletolerant (F1)' }],
  P: [{ id: 'a', n: 'Kartoffel ‚Annabelle‘', d: -24, y: 0.75, bl: 1, note: 'früh, oft vor der Krautfäule geerntet' }, { id: 's', n: 'Kartoffel ‚Sarpo Mira‘', d: 14, y: 1.05, bl: 0.25, note: 'sehr krautfäuleresistent, spät' }],
  // Klettersorten: rk = Anteil des Ertrags ohne Rankhilfe (28e-ranken.js), s1 = Größe ausgewachsen
  B: [{ id: 'k', n: 'Stangenbohne ‚Neckarkönigin‘', d: 12, y: 1.6, bl: 1, rk: 0.45, s1: 2.1, note: 'klettert 2–3 m, trägt länger als Buschbohnen, braucht eine Rankhilfe' }],
  Y: [{ id: 't', n: 'Trompetenzucchini ‚Trombetta d’Albenga‘', d: 10, y: 1.1, bl: 1, rk: 0.65, s1: 1.9, note: 'rankt meterweit, lange gebogene Früchte, am Gerüst gerade und sauber' }],
  Q: [{ id: 'b', n: 'Kürbis ‚Butternut‘', d: 14, y: 1.15, bl: 1, note: 'braucht Wärme und einen langen Sommer' }],
  C: [{ id: 'r', n: 'Möhre ‚Rodelika‘', d: 20, y: 1.25, bl: 1, note: 'späte Lagermöhre' }]
});
// Alte Sorten der Region (REG.sorten, 28x-sorten.js): stehen nur dort in VAR und sind erst mit einem Tütchen wählbar (erb)
if (REG.sorten) REG.sorten.liste.forEach((s) => { (VAR[s.k] = VAR[s.k] || []).push({ id: s.id, n: s.n, d: s.d, y: s.y, bl: s.bl || 1, rk: s.rk, s1: s.s1, note: s.kurz, erb: true }); });
// Samenträger (28x-sorten.js): sa = Tag, ab dem die besten Pflanzen stehen bleiben. SAMREIF: Tage nach der ersten Ernte, bis der Samen reif ist (0 = zweijährig, kommt in den Keller)
const SAMREIF = { B: 38, T: 10, S: 55, H: 24, D: 60, P: 20, Z: 0, A: 0, K: 0 }, SAMTEIL = 0.4;
// Blühen lassen (85-spass.js): blu = [Tag der Entscheidung, Anteil der Ernte, der bis dahin im Korb ist]. BLUEHT: Tage nach der ersten Ernte, ab denen die Blüten offen sind und bis zu denen der Samen reift
const BLUEHT = { S: [30, 55] }, bluBlueht = (p, d) => !!BLUEHT[p.k] && (!!p.blu || p.sa != null) && d >= Math.max(p.m + BLUEHT[p.k][0], p.blu ? p.blu[0] : p.sa), bluReif = (p) => { const r = Math.floor(p.m + BLUEHT[p.k][1]) - 1; return r <= 365 && r < endOf(p) ? r : null; };
const varOf = (k, v) => (v && VAR[k] ? VAR[k].find((x) => x.id === v) : null);
// Pflanzung: absolute Termine aus Vorlage und Datum; stop = vorzeitig abgeräumt
const mkPhase = (k, a, o) => {
  const t = CROP[k]; if (!t) return null;
  // mehrjährig: steht das ganze Jahr. Nach dem Jahresbeginn gepflanzt, trägt sie erst im nächsten Jahr
  const young = isPerennial(k) && a > t.a && YOUNGNEXT[k], a0 = a, late = isPerennial(k) && a > t.a && !young;
  if (isPerennial(k)) a = t.a;
  const vr = varOf(k, o && o.v), vd = vr ? vr.d : 0, sh = a - t.a, capv = (v) => Math.min(366, v + sh + vd);
  const ph = Object.assign({ n: t.n, k, a, m: capv(t.m), e: capv(t.e), hw: t.hw ? [capv(t.hw[0]), capv(t.hw[1])] : null, s0: t.s0, s1: t.s1, root: t.root, sh }, o || {});
  if (vr) { ph.v = vr.id; ph.n = vr.n; ph.vy = vr.y; ph.vb = vr.bl; if (vr.rk != null) ph.rk = vr.rk; if (vr.s1) ph.s1 = vr.s1; } else delete ph.v;
  if (ph.sa != null && SAMREIF[k] && ph.m + SAMREIF[k] > ph.e) { if (!ph.hw) ph.hw = [ph.m, ph.e]; ph.e = Math.min(366, ph.m + SAMREIF[k]); } // Samenträger stehen länger
  if (ph.blu) { if (!ph.hw) ph.hw = [ph.m, ph.e]; ph.e = Math.min(366, Math.max(ph.e, ph.m + BLUEHT[k][1])); } // blühender Salat auch
  ph.m0 = ph.m; ph.e0 = ph.e; ph.hw0 = ph.hw ? ph.hw.slice() : null; // Kalenderwerte im Normaljahr, die Wärmesumme verschiebt m, e, hw
  if (young) Object.assign(ph, { a: a0, hw: [400, 401], n: t.n.split(' ‚')[0] + ' (trägt nächstes Jahr)' });
  if (late) { const m1 = Math.max(ph.m, a0 + 28); Object.assign(ph, { a: a0, m: m1, m0: m1, hw: ph.hw ? [Math.max(ph.hw[0], m1), ph.hw[1]] : null }); ph.hw0 = ph.hw ? ph.hw.slice() : null; } // Topfkräuter: nach vier Wochen ernten
  return ph;
};
// Im beheizten Glashaus gibt es eigene Pflanztage über das ganze Jahr (treibhaus.anbau, 29t-treibhaus.js); neu = ohne das, was am 1. Januar schon steht
const defPlan = (ch, neu) => (THAUS && THAUS.anbau && THAUS.anbau[ch] ? thPlan(ch, neu) : PLAN[ch] || []).map((p) => mkPhase(p.k || ch, p.a, p.vor ? { vor: p.vor, vq: 1 } : p.n !== CROP[p.k || ch].n ? { n: p.n } : null));
// Pflanzungen eines Felds dürfen sich nicht überlappen: die frühere endet, wenn die spätere beginnt
const fixOverlap = (pl) => { pl.sort((x, y) => x.a - y.a); for (let i = 0; i + 1 < pl.length; i++) if (endOf(pl[i]) > pl[i + 1].a) pl[i].stop = pl[i + 1].a; return pl; };
// Pflanzabstand innerhalb eines Felds (Etappe F2). Boden, Wasser und Licht rechnen weiter je Feld (30 × 30 cm); „ab“ sagt, wie dicht das Feld
// bepflanzt ist. n, w: Bedarf an Stickstoff und Wasser, y: Ertrag je Feld, kr: Schneckenfraß (dichter Bestand hält feucht). Größenordnung, plausibel.
// Große Pflanzen mit eigenem Platzbedarf (SPC, 40-simulation.js) haben keinen Abstand: eine Pflanze füllt ihr Feld.
const ABST = { eng: { n: 1.15, w: 1.08, y: 1.12, kr: 1.15, t: 'mehr Ertrag, wenn Kompost, Wasser und Schneckenschutz mithalten' }, weit: { n: 0.85, w: 0.93, y: 0.86, kr: 0.87, t: 'weniger Ertrag, dafür genügsam und luftig' } };
const abOf = (p, f) => (p.ab && ABST[p.ab] ? ABST[p.ab][f] : 1) * herkOf(p, f === 'n' ? 'n2' : f); // Abstand und Herkunft (28k)
const packPlan = (pl) => pl.map((p) => (p.blu ? [p.k, p.a, p.stop != null ? p.stop : null, p.v || null, p.ab || null, p.y || null, p.ug || 0, p.hk || null, 0, 1, p.sa != null ? p.sa : null, p.blu] : p.vor ? [p.k, p.a, p.stop != null ? p.stop : null, p.v || null, p.ab || null, p.y || null, p.ug || 0, p.hk || null, p.vor, p.vq || 1] : p.sa != null ? [p.k, p.a, p.stop != null ? p.stop : null, p.v || null, p.ab || null, p.y || null, p.ug || 0, p.hk || null, 0, 1, p.sa] : p.hk ? [p.k, p.a, p.stop != null ? p.stop : null, p.v || null, p.ab || null, p.y || null, p.ug || 0, p.hk] : p.y ? [p.k, p.a, p.stop != null ? p.stop : null, p.v || null, p.ab || null, p.y, p.ug || 0] : p.ab ? [p.k, p.a, p.stop != null ? p.stop : null, p.v || null, p.ab] : p.v ? [p.k, p.a, p.stop != null ? p.stop : null, p.v] : p.stop != null ? [p.k, p.a, p.stop] : [p.k, p.a]));
const unpackPlan = (a) => fixOverlap((a || []).map(([k, d, stop, v, ab, y, ug, hk, vor, vq, sa, blu]) => mkPhase(k, d, stop != null || v || ab || y || hk || vor || sa != null || blu ? Object.assign({ stop: stop != null ? stop : undefined, v: v || undefined }, ABST[ab] ? { ab } : {}, y ? { y, ug: ug || 0 } : {}, HERK[hk] ? { hk } : {}, vor > 0 && d < 1 ? { vor: +vor, vq: cl01(+vq || 1) } : {}, Number.isFinite(sa) && SAMREIF[k] != null ? { sa } : {}, BLUEHT[k] && Array.isArray(blu) && blu.length === 2 && blu.every(Number.isFinite) ? { blu: [blu[0], cl01(blu[1])] } : {}) : null)).filter(Boolean));
// Entwicklungstag: welcher Tag im Normaljahr dem Stand der Pflanze entspricht (für Bild und Stadium)
const devDay = (p, d) => { const t = CROP[p.k]; if (!t || p.m0 == null || p.m === Math.min(366, t.m + (p.sh || 0))) return d - (p.sh || 0); if (d < p.m) return t.a + (d - p.a) * (t.m - t.a) / Math.max(1, p.m - p.a); return t.m + (d - p.m); };
const endOf = (p) => (p.stop != null ? p.stop : p.e);
// Anteil der Saisonernte bis Tag d: linear über das Erntefenster, endet mit der Pflanzung.
// Endet das Fenster vor seinem Beginn (Frost vor der Reife), wird am Frosttag alles auf einmal geerntet.
const harvFrac = (p, d) => { const f = p.blu ? Math.min(p.blu[1], harvRoh(p, d)) : harvRoh(p, d); if (p.sa == null) return f; const g = harvRoh(p, p.sa); return f <= g ? f : g + (f - g) * (1 - SAMTEIL); }; // was für Samen stehen bleibt, kommt nicht in den Korb
const harvRoh = (p, d) => { const [h0, h1] = p.hw || [p.m, p.e]; if (h1 <= h0) return d >= h1 && endOf(p) >= h1 ? 1 : 0; const f = cl01((Math.min(d, endOf(p)) - h0) / (h1 - h0)); return p.schon ? p.schon + (1 - p.schon) * f : f; }; // schon: im Vorjahr geerntet (29t-treibhaus.js)
const phaseOf = (c, d) => { for (const p of c.plan) if (d >= p.a && d < endOf(p)) return p; return null; };
const phaseIdx = (c, d) => c.plan.findIndex((p) => d >= p.a && d < endOf(p));
// Hauptkultur eines Felds: die mit dem größten Ertrag, sonst die erste
const mainK = (c) => { let best = null, bv = -1; c.plan.forEach((p) => { const v = (YLD[p.k] || 0.01) * (p.e - p.a); if (v > bv) { bv = v; best = p.k; } }); return best || '.'; };
// Aufgaben aus den Pflanzungen
const TT = kat('TT', {
  T: [['a', 10, 'm', 30, 'Tomaten ausgeizen', { shoots: 1 }]], P: [['a', 30, 'a', 62, 'Kartoffeln anhäufeln']],
  R: [[null, 110, null, 140, 'Erdbeeren mit Stroh unterlegen'], [null, 180, null, 235, 'Erdbeer-Ausläufer kappen']], Q: [['a', 45, 'm', -10, 'Kürbis: Ranken hinter dem fünften Blatt einkürzen', { shoots: 1 }], ['m', -40, 'm', -10, 'Kürbis: Früchte auf ein Brett legen']],
  W: [['a', 20, 'a', 50, 'Melonen: Ranken hochleiten oder auf Stroh legen']],
  U: [['a', 14, 'a', 45, 'Gurken an der Rankhilfe hochleiten'], ['a', 28, 'm', 30, 'Gurken unten ausgeizen', { shoots: 1 }]], H: [['a', 20, 'a', 40, 'Erbsen: Reisig oder Netz stecken']],
  V: [['a', 18, 'a', 35, 'Rote Bete vereinzeln']], I: [['a', 10, 'a', 40, 'Paprika an einen Stab binden'], ['a', 26, 'm', -18, 'Paprika: die Königsblüte ausbrechen', { shoots: 1 }]],
  c: [[null, 185, null, 200, 'Schnittlauch nach der Blüte zurückschneiden']], s: [[null, 90, null, 110, 'Salbei zurückschneiden']], h: [[null, 128, null, 155, 'Rhabarber: Blütenstiele ausbrechen, sie kosten Kraft']], u: [[null, 312, null, 340, 'Topinambur: Stängel handbreit über dem Boden abschneiden']]
});
const HARV = kat('HARV', { A: 'Mangold: äußere Blätter abschneiden', H: 'Erbsen pflücken, solange die Hülsen prall und grün sind', V: 'Rote Bete mit 5–8 cm ziehen', I: 'Paprika grün oder rot ernten', c: 'Schnittlauch handbreit über dem Boden schneiden', t: 'Thymianzweige schneiden', s: 'Salbeiblätter zupfen', m: 'Minzetriebe schneiden', U: 'Gurken jung ernten, alle 2–3 Tage', Y: 'Zucchini mit etwa 20 cm ernten', W: 'Melonen ernten, wenn sie duften und sich der Stiel löst', D: 'Radieschen ernten, bevor sie pelzig werden', N: 'Spinat vor dem Schossen ernten', J: 'Petersilie außen abschneiden', X: 'Dillspitzen laufend ernten', B: 'Bohnen alle 2–3 Tage pflücken', R: 'Erdbeeren pflücken', K: 'Kohlrabi ernten, bevor er holzig wird', P: 'Kartoffeln ernten, wenn das Kraut welkt', Q: 'Kürbisse ernten, wenn der Stiel verkorkt', L: 'Lauch nach Bedarf ernten', b: 'Basilikum laufend entspitzen und ernten', C: 'Möhren nach Bedarf ziehen', h: 'Rhabarberstangen herausdrehen, nicht abschneiden, höchstens die Hälfte', u: 'Topinambur ausgraben, so viel du brauchst', j: 'Johannisbeeren mit der ganzen Rispe pflücken', q: 'Himbeeren pflücken, wenn sie sich leicht lösen', l: 'Maiskolben ernten, wenn die Fäden braun sind und die Körner milchig' });
const NOHARV = kat('NOHARV', { M: 1, G: 1 });
// Namen, die eine Region anders sagt (REG.kultNamen)
Object.entries(REG.kultNamen || {}).forEach(([k, n]) => { if (CROP[k]) CROP[k].n = n; if (NM2[k]) NM2[k] = n; if (NM[k]) NM[k] = n; (PLAN[k] || []).forEach((p) => { if (!p.k) p.n = n; }); });
// Folgekulturen, die es hier und damals nicht gab, fallen aus dem Plan (12a-zeit.js)
Object.keys(PLAN).forEach((k) => { if (PLAN[k].some((p) => p.k && !gabEs('kult:' + p.k))) PLAN[k] = PLAN[k].filter((p) => !p.k || gabEs('kult:' + p.k)); });

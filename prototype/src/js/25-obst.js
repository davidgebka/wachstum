// ---------- Obstbäume: Arten, Sorten, Unterlagen ----------
// Kenngrößen sind gerundete Werte aus Baumschul- und Sortenbeschreibungen, Phänologie des DWD und Obstbau-Lehrbüchern.
// bloom: Vollblüte im Normaljahr in Ulm (Tag im Jahr), chill: Kältebedarf in Stunden zwischen 0 und 7,2 °C,
// ykg: Ertrag in kg je m² Kronenfläche bei gutem Behang, sizeK: wie stark die Fruchtgröße auf den Behang reagiert,
// triebAb: frühester Tag, ab dem Wärme zählt (Zitrone: ohne Kältebedarf, im milden Winter blühte sie sonst im Januar; am Mittelmeer ist die Hauptblüte im April und Mai),
// neigh: Pollen aus der Nachbarschaft (Bäume in Nachbargärten), cut: Hauptschnittzeit, bruch: Äste brechen unter schwerem Behang.
const OBSTC = STYLE.g('obst'); // Fruchtfarben je Art im Stil-Paket
const OBST = kat('OBST', {
  apfel: { krone: 'rund', n: 'Apfel', baum: 'Apfelbaum', pl: 'Äpfel', k: 'Ap', col: OBSTC.apfel.col, unripe: OBSTC.apfel.unripe, blos: OBSTC.apfel.blos, bloom: 120, chill: 1000, ykg: 4, sizeK: 0.35, scab: 'Apfelschorf', mon: 'frucht', wick: 'Apfelwickler', wf: 1, neigh: 0.5, cut: 'winter', kc: 0.95, bruch: 1 },
  birne: { krone: 'kegel', n: 'Birne', baum: 'Birnbaum', pl: 'Birnen', k: 'Bi', col: OBSTC.birne.col, unripe: OBSTC.birne.unripe, blos: OBSTC.birne.blos, bloom: 112, chill: 900, ykg: 3.5, sizeK: 0.3, scab: 'Birnenschorf', mon: 'frucht', wick: 'Apfelwickler', wf: 0.5, neigh: 0.35, cut: 'winter', kc: 0.95, bruch: 1 },
  kirsche: { krone: 'haenge', n: 'Sauerkirsche', baum: 'Sauerkirsche', pl: 'Sauerkirschen', k: 'Ki', col: OBSTC.kirsche.col, unripe: OBSTC.kirsche.unripe, blos: OBSTC.kirsche.blos, bloom: 114, chill: 900, ykg: 2.2, sizeK: 0.12, scab: null, mon: 'bluete', wick: null, wf: 0, neigh: 0.5, cut: 'ernte', kc: 0.9 },
  zwetschge: { krone: 'oval', n: 'Zwetschge', baum: 'Zwetschgenbaum', pl: 'Zwetschgen', k: 'Zw', col: OBSTC.zwetschge.col, unripe: OBSTC.zwetschge.unripe, blos: OBSTC.zwetschge.blos, bloom: 108, chill: 850, ykg: 3, sizeK: 0.22, scab: null, mon: 'frucht', wick: 'Pflaumenwickler', wf: 0.8, neigh: 0.4, cut: 'winter', kc: 0.9 },
  olive: { krone: 'wolken', n: 'Olive', baum: 'Olivenbaum', pl: 'Oliven', k: 'Ol', col: OBSTC.olive.col, unripe: OBSTC.olive.unripe, blos: OBSTC.olive.blos, bloom: 148, chill: 200, chillMin: 120, frostMin: -6, evergreen: true, leafCol: TOPF.schiefer, fruitS: 0.022, fruitSy: 1.25, ykg: 1.8, sizeK: 0.1, scab: null, mon: null, wick: 'Olivenfliege', wf: 0.6, neigh: 0.45, cut: 'winter', kc: 0.65, polArt: 'wind' },
  feige: { krone: 'schalen', n: 'Feige', baum: 'Feigenbaum', pl: 'Feigen', k: 'Fi', col: OBSTC.feige.col, unripe: OBSTC.feige.unripe, blos: OBSTC.feige.blos, bloom: 132, chill: 150, chillMin: 80, frostMin: -10, leafCol: TOPF.oliv, fruitS: 0.044, fruitSy: 1.18, ykg: 2.8, sizeK: 0.2, scab: null, mon: null, wick: null, wf: 0, neigh: 0.9, cut: 'winter', kc: 0.8, polArt: 'partheno' },
  zitrone: { krone: 'kugel', n: 'Zitrone', baum: 'Zitronenbaum', pl: 'Zitronen', k: 'Zi', col: OBSTC.zitrone.col, unripe: OBSTC.zitrone.unripe, blos: OBSTC.zitrone.blos, bloom: 118, chill: 0, triebAb: 90, frostMin: 0, evergreen: true, leafCol: TOPF.waldgruen, fruitS: 0.048, fruitSy: 1.28, ykg: 2.4, sizeK: 0.18, scab: null, mon: null, wick: null, wf: 0, neigh: 0.9, cut: 'ernte', kc: 0.7 },
  kaki: { krone: 'schirm', n: 'Kaki', baum: 'Kakibaum', pl: 'Kakis', k: 'Ka', col: OBSTC.kaki.col, unripe: OBSTC.kaki.unripe, blos: OBSTC.kaki.blos, bloom: 150, chill: 350, chillMin: 200, frostMin: -12, leafCol: TOPF.waldgruen, fruitS: 0.048, fruitSy: 0.92, ykg: 3.1, sizeK: 0.25, scab: null, mon: null, wick: null, wf: 0, neigh: 0.85, cut: 'winter', kc: 0.85 },
  yuzu: { krone: 'busch', n: 'Yuzu', baum: 'Yuzubaum', pl: 'Yuzus', k: 'Yz', col: OBSTC.yuzu.col, unripe: OBSTC.yuzu.unripe, blos: OBSTC.yuzu.blos, bloom: 138, chill: 150, frostMin: -7, evergreen: true, leafCol: TOPF.waldgruen, fruitS: 0.044, fruitSy: 0.95, ykg: 2.0, sizeK: 0.18, scab: null, mon: null, wick: null, wf: 0, neigh: 0.9, cut: 'ernte', kc: 0.72 },
  ume: { krone: 'etagen', n: 'Ume', baum: 'Umebaum', pl: 'Ume-Früchte', k: 'Um', col: OBSTC.ume.col, unripe: OBSTC.ume.unripe, blos: OBSTC.ume.blos, bloom: 78, chill: 500, frostMin: -15, leafCol: TOPF.waldgruen, fruitS: 0.032, fruitSy: 1.0, ykg: 2.5, sizeK: 0.2, scab: null, mon: 'bluete', wick: null, wf: 0, neigh: 0.65, cut: 'winter', kc: 0.85 }
});
// Sorten: bl Blüte in Tagen gegenüber der Art, pl Chromosomensatz (triploide Sorten geben keinen brauchbaren Pollen),
// sf Selbstfruchtbarkeit, sc Anfälligkeit (Schorf bei Kernobst, Monilia bei Steinobst), alt Neigung zur Alternanz,
// m Fruchtgewicht in kg, h Tage von der Vollblüte bis zur Pflückreife, hl Länge der Ernte, q verträgt Quitte als Unterlage
Object.keys(OBST).forEach((k) => { OBST[k] = Object.assign({}, OBSTC[k], OBST[k]); }); // Farben neuer Arten kommen aus dem Stil-Paket (farben: { obst: … })
const OSORT = kat('OSORT', {
  apfel: [
    { id: 'boskoop', n: 'Boskoop', bl: -2, pl: 3, sf: 0, sc: 0.55, alt: 1.35, m: 0.21, h: 150, hl: 14, lager: mj('bis März'), note: 'säuerlich, der Backapfel. Triploid: braucht zwei Befruchter und gibt selbst keinen Pollen ab' },
    { id: 'topaz', n: 'Topaz', bl: 0, pl: 2, sf: 0, sc: 0.12, alt: 1.0, m: 0.17, h: 162, hl: 12, lager: mj('bis März'), note: 'schorfresistent (Vf), süß-säuerlich, guter Pollenspender' },
    { id: 'goldparmaene', n: 'Goldparmäne', bl: -1, pl: 2, sf: 0, sc: 0.6, alt: 1.15, m: 0.12, h: 138, hl: 14, lager: mj('bis Dezember'), note: 'alte Sorte, nussiges Aroma, mag es warm' },
    { id: 'gravensteiner', n: 'Gravensteiner', bl: -4, pl: 3, sf: 0, sc: 0.55, alt: 1.3, m: 0.16, h: 118, hl: 12, lager: mj('bis Oktober'), note: 'früh, sehr aromatisch, blüht früh, triploid' },
    { id: 'rewena', n: 'Rewena', bl: 1, pl: 2, sf: 0, sc: 0.08, alt: 0.9, m: 0.17, h: 152, hl: 14, lager: mj('bis Februar'), note: 'Re-Sorte aus Dresden-Pillnitz: widerstandsfähig gegen Schorf, Mehltau und Feuerbrand' },
    { id: 'elstar', n: 'Elstar', bl: 0, pl: 2, sf: 0, sc: 0.85, alt: 1.3, m: 0.15, h: 138, hl: 12, lager: mj('bis Januar'), note: 'beliebt, aber schorfanfällig und alternierend' },
    { id: 'santana', n: 'Santana', bl: 1, pl: 2, sf: 0, sc: 0.15, alt: 1.0, m: 0.16, h: 140, hl: 12, lager: mj('bis Dezember'), note: 'schorfresistent, für viele Apfelallergiker verträglich' },
    { id: 'berlepsch', n: 'Berlepsch', bl: 0, pl: 2, sf: 0, sc: 0.55, alt: 1.1, m: 0.14, h: 158, hl: 14, lager: mj('bis März'), note: 'aromatisch, viel Vitamin C, alte Sorte aus dem Rheinland' },
    { id: 'bohnapfel', n: 'Rheinischer Bohnapfel', bl: 1, pl: 3, sf: 0, sc: 0.25, alt: 1.2, m: 0.13, h: 170, hl: 18, lager: mj('bis Mai'), note: 'sehr robuster Streuobst-Klassiker, hält bis ins Frühjahr' },
    { id: 'fuji', n: 'Fuji', bl: 2, pl: 2, sf: 0, sc: 0.5, alt: 1.0, m: 0.2, h: 176, hl: 16, lager: mj('bis April'), note: 'sehr süß, knackig und lagerfähig (Japan)' },
    { id: 'mcintosh', n: 'McIntosh', bl: -1, pl: 2, sf: 0, sc: 0.7, alt: 1.0, m: 0.16, h: 136, hl: 12, lager: mj('bis Januar'), note: 'klassische Sorte aus dem Nordosten Amerikas' },
    { id: 'liberty', n: 'Liberty', bl: 0, pl: 2, sf: 0, sc: 0.05, alt: 1.0, m: 0.15, h: 142, hl: 14, lager: mj('bis Januar'), note: 'aus der Versuchsstation Geneva im Staat New York: bekam dort in 22 Jahren keinen Schorf' },
    { id: 'newtown', n: 'Newtown Pippin', bl: 1, pl: 2, sf: 0, sc: 0.55, alt: 1.1, m: 0.17, h: 172, hl: 14, lager: mj('bis März'), note: 'seit dem frühen 18. Jahrhundert aus Newtown, heute Queens. Spät reif, wird im Lager erst richtig gut' },
    { id: 'tsugaru', n: 'Tsugaru (つがる)', bl: 0, pl: 2, sf: 0, sc: 0.5, alt: 0.95, m: 0.19, h: 124, hl: 12, lager: mj('bis Oktober'), note: 'der frühe Apfel aus Aomori: süß und saftig, hält aber nur etwa einen Monat' }
  ],
  birne: [
    { id: 'williams', n: 'Williams Christ', bl: 0, pl: 2, sf: 0, sc: 0.5, alt: 1.0, m: 0.19, h: 118, hl: 10, lager: 'kaum lagerfähig', q: false, note: 'saftig und würzig. Auf Quitte nur mit Zwischenveredlung' },
    { id: 'conference', n: 'Conference', bl: 1, pl: 2, sf: 0.5, sc: 0.35, alt: 0.9, m: 0.18, h: 150, hl: 12, lager: mj('bis Dezember'), q: true, note: 'setzt auch ohne Befruchtung Früchte an (Jungfernfrüchte)' },
    { id: 'guteluise', n: 'Gute Luise', bl: 0, pl: 2, sf: 0, sc: 0.85, alt: 1.0, m: 0.16, h: 132, hl: 12, lager: mj('bis Oktober'), q: true, note: 'feines Aroma, aber schorfanfällig' },
    { id: 'gellerts', n: 'Gellerts Butterbirne', bl: 0, pl: 2, sf: 0, sc: 0.3, alt: 0.95, m: 0.2, h: 138, hl: 12, lager: mj('bis November'), q: true, note: 'robuste Tafelbirne mit schmelzendem Fruchtfleisch' },
    { id: 'charneux', n: 'Köstliche von Charneux', bl: 1, pl: 2, sf: 0, sc: 0.45, alt: 1.0, m: 0.18, h: 154, hl: 14, lager: mj('bis Dezember'), q: true, note: 'fein-süßes Aroma, klassische Herbstbirne' },
    { id: 'graefin', n: 'Gräfin von Paris', bl: 2, pl: 2, sf: 0, sc: 0.4, alt: 1.05, m: 0.17, h: 168, hl: 14, lager: mj('bis Februar'), q: true, note: 'späte Winterbirne, lagert bis ins neue Jahr' }
  ],
  kirsche: [
    { id: 'morellenfeuer', n: 'Morellenfeuer', bl: 0, pl: 2, sf: 1, sc: 0.45, alt: 0.6, m: 0.006, h: 80, hl: 12, lager: 'frisch oder eingekocht', note: 'selbstfruchtbar, weniger anfällig für Monilia als die Schattenmorelle' },
    { id: 'schattenmorelle', n: 'Schattenmorelle', bl: 2, pl: 2, sf: 1, sc: 1.0, alt: 0.6, m: 0.005, h: 86, hl: 14, lager: 'frisch oder eingekocht', note: 'selbstfruchtbar, sehr anfällig für Monilia-Spitzendürre' },
    { id: 'koeroeser', n: 'Köröser Weichsel', bl: -1, pl: 2, sf: 0.2, sc: 0.5, alt: 0.7, m: 0.007, h: 78, hl: 12, lager: 'frisch oder als Saft', note: 'großfruchtig und sehr aromatisch, braucht Bestäuber' },
    { id: 'achat', n: 'Achat', bl: -2, pl: 2, sf: 1, sc: 0.18, alt: 0.55, m: 0.0065, h: 72, hl: 12, lager: 'frisch oder eingekocht', note: 'sehr robust gegen Monilia, frühe Ernte' },
    { id: 'safir', n: 'Safir', bl: 1, pl: 2, sf: 1, sc: 0.25, alt: 0.6, m: 0.006, h: 84, hl: 12, lager: 'frisch oder eingekocht', note: 'als Ersatz für die Schattenmorelle gezüchtet: reift fast so spät, bekommt viel seltener Monilia' },
    { id: 'traubige', n: 'Ungarische Traubige', bl: 0, pl: 2, sf: 0.6, sc: 0.2, alt: 0.6, m: 0.006, h: 76, hl: 12, lager: 'frisch oder als Saft', note: 'reift früh, wenig Spitzendürre. Nur zum Teil selbstfruchtbar, eine zweite Sorte hilft' }
  ],
  zwetschge: [
    { id: 'hauszwetschge', n: 'Hauszwetschge', bl: 0, pl: 2, sf: 1, sc: 0.6, alt: 1.1, m: 0.03, h: 148, hl: 18, lager: 'zum Backen und Trocknen', note: 'selbstfruchtbar, die klassische Kuchenzwetschge' },
    { id: 'ortenauer', n: 'Ortenauer', bl: -1, pl: 2, sf: 1, sc: 0.4, alt: 1.0, m: 0.035, h: 138, hl: 14, lager: 'zum Backen', note: 'selbstfruchtbar, robust, steinlösend' },
    { id: 'buehler', n: 'Bühler Frühzwetschge', bl: -3, pl: 2, sf: 1, sc: 0.35, alt: 0.9, m: 0.028, h: 118, hl: 14, lager: 'frisch oder zum Backen', note: 'bewährte frühe Sorte aus Baden, robust' },
    { id: 'hanita', n: 'Hanita', bl: 0, pl: 2, sf: 1, sc: 0.25, alt: 0.95, m: 0.04, h: 128, hl: 14, lager: 'vielseitig', note: 'Scharka-tolerant, ertragreich und aromatisch' },
    { id: 'cacak', n: 'Cacaks Schöne', bl: -1, pl: 2, sf: 1, sc: 0.3, alt: 0.9, m: 0.042, h: 124, hl: 14, lager: 'zum Backen', note: 'großfruchtig, zuverlässig und steinlösend' }
  ],
  olive: [
    { id: 'taggiasca', n: 'Taggiasca', bl: 0, pl: 2, sf: 0.5, sc: 0.25, alt: 1.15, m: 0.003, h: 165, hl: 42, lager: 'eingelegt oder gepresst', note: 'die ligurische Hausolive: mildes Öl, kleine aromatische Früchte, liebt Steinterrassen' },
    { id: 'maurino', n: 'Maurino', bl: -2, pl: 2, sf: 0.4, sc: 0.2, alt: 0.9, m: 0.003, h: 155, hl: 35, lager: 'eingelegt oder gepresst', note: 'robuster Bestäuber für Taggiasca, etwas kältetoleranter' },
    { id: 'pendolino', n: 'Pendolino', bl: 1, pl: 2, sf: 0.4, sc: 0.2, alt: 0.95, m: 0.0025, h: 160, hl: 35, lager: 'eingelegt oder gepresst', note: 'überhängender Wuchs, klassischer Pollenspender im Olivenhain' },
    { id: 'lavagnina', n: 'Lavagnina', bl: 0, pl: 2, sf: 0.5, sc: 0.2, alt: 0.9, m: 0.003, h: 162, hl: 38, lager: 'eingelegt oder gepresst', note: 'robuste ligurische Küstensorte' },
    { id: 'razzola', n: 'Razzola', bl: -1, pl: 2, sf: 0.4, sc: 0.22, alt: 0.95, m: 0.0032, h: 158, hl: 36, lager: 'eingelegt oder gepresst', note: 'kräuteriges Öl, widerstandsfähig gegen Wind' }
  ],
  feige: [
    { id: 'dottato', n: 'Dottato', bl: 0, pl: 2, sf: 1, sc: 0.15, alt: 0.7, m: 0.05, h: 112, hl: 30, lager: 'frisch oder getrocknet', note: 'honigsüß, hellgrüne Schale, verträgt Trockenheit auf der Terrasse' },
    { id: 'brogiotto', n: 'Brogiotto Nero', bl: 2, pl: 2, sf: 1, sc: 0.2, alt: 0.75, m: 0.055, h: 122, hl: 28, lager: 'frisch genießen', note: 'dunkelviolette, sehr aromatische Herbstfeige aus Ligurien' },
    { id: 'brownturkey', n: 'Brown Turkey', bl: -1, pl: 2, sf: 1, sc: 0.15, alt: 0.7, m: 0.048, h: 108, hl: 28, lager: 'frisch genießen', note: 'kühltolerant, trägt auch in raueren Lagen zuverlässig' },
    { id: 'gentile', n: 'Gentile Bianco', bl: -2, pl: 2, sf: 1, sc: 0.18, alt: 0.7, m: 0.06, h: 104, hl: 22, lager: 'frisch genießen', note: 'die helle Feige aus Genua, reift vor der Dottato' }
  ],
  zitrone: [
    { id: 'sfusato', n: 'Sfusato (Limone)', bl: 0, pl: 2, sf: 1, sc: 0.25, alt: 0.5, m: 0.14, h: 185, hl: 55, lager: 'lange am Baum', note: 'längliche, dicke, duftende Schale — frostempfindlich ab 0 °C' },
    { id: 'chinotto', n: 'Chinotto di Savona', bl: 3, pl: 2, sf: 1, sc: 0.2, alt: 0.5, m: 0.055, h: 195, hl: 60, lager: 'kandiert oder eingelegt', note: 'ligurische Spezialität: kleine herb-aromatische Bitterorange' },
    { id: 'meyer', n: 'Meyer', bl: -2, pl: 2, sf: 1, sc: 0.18, alt: 0.45, m: 0.12, h: 170, hl: 50, lager: 'lange am Baum', note: 'kompakt, etwas milder und kältetoleranter' },
    { id: 'femminello', n: 'Femminello', bl: 0, pl: 2, sf: 1, sc: 0.45, alt: 0.35, m: 0.11, h: 165, hl: 95, lager: 'lange am Baum', note: 'blüht und trägt fast das ganze Jahr. Anfällig für die Welkekrankheit Mal secco' },
    { id: 'monachello', n: 'Monachello', bl: -4, pl: 2, sf: 1, sc: 0.05, alt: 0.7, m: 0.1, h: 158, hl: 45, lager: 'lange am Baum', note: 'widersteht der Welkekrankheit Mal secco, trägt dafür weniger' }
  ],
  kaki: [
    { id: 'hiratanenashi', n: 'Hiratanenashi (渋柿)', bl: 0, pl: 2, sf: 1, sc: 0.15, alt: 0.85, m: 0.16, h: 162, hl: 28, lager: 'getrocknet als Hoshigaki', note: 'klassische herbe Kaki für Hoshigaki unterm Dachüberstand' },
    { id: 'fuyu', n: 'Fuyū (富有柿)', bl: 2, pl: 2, sf: 0.8, sc: 0.15, alt: 0.8, m: 0.21, h: 168, hl: 26, lager: 'frisch oder kühl gelagert', note: 'süße, knackige Kaki zum Direktessen' },
    { id: 'aizu', n: 'Aizu Mishirazu (会津身不知)', bl: 1, pl: 2, sf: 1, sc: 0.15, alt: 0.8, m: 0.18, h: 165, hl: 28, lager: 'nachgereift oder getrocknet', note: 'traditionelle Tōhoku-Sorte aus Aizu' },
    { id: 'jiro', n: 'Jirō (次郎)', bl: 0, pl: 2, sf: 0.9, sc: 0.18, alt: 0.8, m: 0.22, h: 158, hl: 24, lager: 'frisch essen', note: 'eckige, süße Kaki, knackig wie ein Apfel, etwas vor der Fuyū reif' },
    { id: 'saijo', n: 'Saijō (西条)', bl: 1, pl: 2, sf: 1, sc: 0.15, alt: 0.9, m: 0.13, h: 160, hl: 24, lager: 'getrocknet oder entherbt', note: 'schmal und spitz. Ganz herb, bis man sie trocknet oder entherbt, danach besonders süß' }
  ],
  yuzu: [
    { id: 'kitou', n: 'Kitō-Yuzu (木頭柚子)', bl: 0, pl: 2, sf: 1, sc: 0.15, alt: 0.65, m: 0.11, h: 180, hl: 48, lager: 'lange am Baum', note: 'aromatische, kältetolerante japanische Zitrusfrucht' },
    { id: 'hanayu', n: 'Hanayu (花柚子)', bl: -2, pl: 2, sf: 1, sc: 0.12, alt: 0.55, m: 0.055, h: 160, hl: 42, lager: 'Schale und Saft', note: 'kompakter Busch, trägt früh und reichlich' },
    { id: 'tadanishiki', n: 'Tadanishiki (多田錦)', bl: 1, pl: 2, sf: 1, sc: 0.15, alt: 0.6, m: 0.09, h: 172, hl: 42, lager: 'Saft und Schale', note: 'fast ohne Kerne, aus Tokushima. Kleiner als die Kitō-Yuzu' }
  ],
  ume: [
    { id: 'nanko', n: 'Nankō-Ume (南高梅)', bl: 0, pl: 2, sf: 0.5, sc: 0.25, alt: 0.8, m: 0.032, h: 98, hl: 22, lager: 'eingelegt als Umeboshi', note: 'weiche, fruchtige Ume für klassische Umeboshi' },
    { id: 'shirokaga', n: 'Shirokaga (白加賀)', bl: -4, pl: 2, sf: 0.6, sc: 0.2, alt: 0.75, m: 0.03, h: 94, hl: 20, lager: 'Umeboshi oder Sirup', note: 'robuste Sorte aus Ostjapan, duftende weiße Vorfrühlingsblüte' },
    { id: 'bungo', n: 'Bungo (豊後)', bl: 7, pl: 2, sf: 0.08, sc: 0.3, alt: 0.85, m: 0.05, h: 108, hl: 18, lager: 'Umeboshi, Sirup oder Wein', note: 'Kreuzung mit der Aprikose: große Früchte, verträgt Kälte und blüht spät. Braucht eine zweite Sorte' },
    { id: 'koume', n: 'Ryūkyō-Koume (竜峡小梅)', bl: -3, pl: 2, sf: 0.6, sc: 0.2, alt: 0.7, m: 0.005, h: 80, hl: 16, lager: 'knackig eingelegt', note: 'winzige Früchte, sehr früh reif' }
  ]
});
// Unterlagen: H Endhöhe, R Kronenradius ausgewachsen (m), vig Wuchskraft, cap Wasserspeicher im Wurzelraum (mm),
// ff Standjahre bis zur ersten nennenswerten Ernte, stem Stammhöhe, root Wurzelreichweite und -kraft, pfahl braucht dauerhaft einen Pfahl
const OUL = kat('OUL', {
  apfel: [
    { id: 'm9', n: 'M9', w: 'schwach', H: 2.5, R: 0.95, vig: 0.55, cap: 65, ff: 2, stem: 0.55, root: 0.55, pfahl: true, form: 'Spindel', note: 'trägt ab dem 2. Jahr, flache Wurzeln: braucht Pfahl und bei Trockenheit Wasser' },
    { id: 'm26', n: 'M26', w: 'mittelschwach', H: 3.2, R: 1.25, vig: 0.72, cap: 90, ff: 3, stem: 0.6, root: 0.75, pfahl: true, form: 'Buschbaum', note: 'für kleine Gärten, trägt früh' },
    { id: 'mm106', n: 'MM106', w: 'mittelstark', H: 4.2, R: 1.7, vig: 0.95, cap: 120, ff: 4, stem: 1.1, root: 1.0, form: 'Halbstamm', note: 'robust, trägt ab dem 4. Jahr' },
    { id: 'saem', n: 'Sämling (Bittenfelder)', w: 'stark', H: 7, R: 3.2, vig: 1.4, cap: 170, ff: 7, stem: 1.8, root: 1.35, form: 'Hochstamm', note: 'für die Streuobstwiese, sehr langlebig, trägt spät' }
  ],
  birne: [
    { id: 'quitte', n: 'Quitte A', w: 'mittelschwach', H: 3.5, R: 1.3, vig: 0.75, cap: 80, ff: 3, stem: 0.6, root: 0.7, form: 'Buschbaum', note: 'nicht jede Birnensorte verträgt Quitte' },
    { id: 'saem', n: 'Sämling (Kirchensaller)', w: 'stark', H: 8, R: 3, vig: 1.4, cap: 170, ff: 7, stem: 1.8, root: 1.35, form: 'Hochstamm', note: 'sehr groß und langlebig' }
  ],
  kirsche: [
    { id: 'gisela', n: 'GiSelA 5', w: 'schwach', H: 3, R: 1.3, vig: 0.7, cap: 90, ff: 2, stem: 0.6, root: 0.7, form: 'Buschbaum', note: 'trägt früh, bleibt klein' },
    { id: 'mahaleb', n: 'Steinweichsel (Mahaleb)', w: 'mittelstark', H: 5, R: 2.2, vig: 1.1, cap: 150, ff: 4, stem: 1.1, root: 1.1, form: 'Halbstamm', note: 'verträgt Trockenheit und Kalk' }
  ],
  zwetschge: [
    { id: 'wavit', n: 'Wavit', w: 'schwach', H: 3, R: 1.2, vig: 0.65, cap: 90, ff: 3, stem: 0.6, root: 0.7, form: 'Buschbaum', note: 'bleibt klein, wenig Wurzelausläufer' },
    { id: 'julien', n: 'St. Julien A', w: 'mittelstark', H: 4.5, R: 1.8, vig: 0.95, cap: 130, ff: 4, stem: 1.1, root: 1.0, form: 'Halbstamm', note: 'bewährt, verträgt schwere Böden' }
  ],
  olive: [
    { id: 'terra', n: 'Terrassen-Olive (Wurzelecht)', w: 'mittelstark', H: 4.0, R: 1.9, vig: 0.7, cap: 165, ff: 4, stem: 1.0, root: 1.3, form: 'Olivenbaum', note: 'tiefwurzelnd und extrem trockenheitsfest auf Steinterrassen' },
    { id: 'topf', n: 'Kompakt (Sämling)', w: 'schwach', H: 2.8, R: 1.2, vig: 0.55, cap: 110, ff: 3, stem: 0.7, root: 0.9, form: 'Kleinbaum', note: 'handliche Größe für schmale fasce' }
  ],
  feige: [
    { id: 'wurzel', n: 'Wurzelecht', w: 'mittelstark', H: 3.8, R: 1.8, vig: 0.85, cap: 140, ff: 3, stem: 0.85, root: 1.2, form: 'Feigenbaum', note: 'robust, treibt bei Frost wieder aus der Basis aus' }
  ],
  zitrone: [
    { id: 'volk', n: 'Volkameriana', w: 'schwach', H: 2.6, R: 1.1, vig: 0.6, cap: 95, ff: 2, stem: 0.6, root: 0.8, form: 'Zitrusbäumchen', note: 'kompakt, sonnige geschützte Mauer empfohlen' },
    { id: 'macro', n: 'Citrus macrophylla', w: 'mittelstark', H: 3.2, R: 1.35, vig: 0.75, cap: 120, ff: 2, stem: 0.75, root: 0.95, form: 'Halbstamm', note: 'trägt reichlich in milden Küstenlagen' }
  ],
  kaki: [
    { id: 'kaki_s', n: 'Kaki-Sämling (D. kaki)', w: 'mittelstark', H: 4.5, R: 1.9, vig: 0.9, cap: 135, ff: 4, stem: 1.1, root: 1.15, form: 'Halbstamm', note: 'robust, bildet im Herbst leuchtendes Laub und Hoshigaki-Früchte' }
  ],
  yuzu: [
    { id: 'karatachi', n: 'Karatachi (P. trifoliata)', w: 'schwach', H: 2.7, R: 1.1, vig: 0.62, cap: 100, ff: 3, stem: 0.65, root: 0.85, form: 'Kompaktbaum', note: 'winterharte Zitrus-Unterlage für kühle Regionen wie Tōhoku' }
  ],
  ume: [
    { id: 'ume_s', n: 'Ume-Sämling', w: 'mittelstark', H: 3.6, R: 1.55, vig: 0.82, cap: 120, ff: 3, stem: 0.95, root: 1.05, form: 'Hausbaum', note: 'blüht oft noch vor dem letzten Schnee' }
  ]
});
const sortOf = (art, v) => (OSORT[art] || []).find((x) => x.id === v) || (OSORT[art] || [])[0];
const ulOf = (art, u) => (OUL[art] || []).find((x) => x.id === u) || (OUL[art] || [])[0];
const sortArt = (v) => Object.keys(OSORT).find((a) => OSORT[a].some((x) => x.id === v));
// Erntenamen und Farben für Vorratskorb, Bilanz und Erntekurve
Object.values(OBST).forEach((o) => { NM2[o.k] = o.pl; COL[o.k] = o.col; });
// Astgruppen: 0 Mitte, 1–3 Leitäste, 4 Konkurrenztrieb (L = 0: nicht vorhanden).
// az Himmelsrichtung (0 = Nord, im Uhrzeigersinn), a Winkel zur Senkrechten, L Länge (m), d Dichte des Seitenholzes (gut ≈ 0,7),
// ws Wasserschosse, fw Alter des Fruchtholzes (Jahre), v Sorte, bud Blütenknospen für dieses Jahr (1 = voller Blütenansatz)
const COMPASS = ['Nord', 'Nordost', 'Ost', 'Südost', 'Süd', 'Südwest', 'West', 'Nordwest'];
const grpName = (g, i) => (i === 0 ? 'Mitte' : i === 4 ? 'Konkurrenztrieb' : 'Leitast ' + COMPASS[Math.round(((g.az % 360) + 360) % 360 / 45) % 8]);
const newTreeState = (v) => ({
  age: 0, stim: 0, inoc: 0.6, pop: 0.6, mon: 0.5,
  G: [{ az: 0, a: 6, L: 0.55, d: 0.3, ws: 0, fw: 0, v, bud: 0 }, { az: 60, a: 36, L: 0.4, d: 0.3, ws: 0, fw: 0, v, bud: 0 }, { az: 180, a: 38, L: 0.4, d: 0.3, ws: 0, fw: 0, v, bud: 0 }, { az: 300, a: 35, L: 0.4, d: 0.3, ws: 0, fw: 0, v, bud: 0 }, { az: 200, a: 14, L: 0, d: 0, ws: 0, fw: 0, v, bud: 0 }]
});
// Beispielgarten: ein zwölfjähriger Boskoop auf MM106, lange nicht geschnitten (dicht, Wasserschosse, Konkurrenztrieb, altes Fruchtholz)
const tree0 = () => ({
  id: 'O1', art: 'apfel', v: 'boskoop', ul: 'mm106', x: -3.3, z: 0.1, py: 2014,
  s: { age: 12, stim: 0, inoc: 1, pop: 0.8, mon: 0.5, G: [
    { az: 0, a: 8, L: 2.2, d: 0.9, ws: 1, fw: 5, v: 'boskoop', bud: 1.05 },
    { az: 60, a: 44, L: 1.3, d: 1.25, ws: 2, fw: 7, v: 'boskoop', bud: 1.05 },
    { az: 180, a: 50, L: 1.35, d: 1.1, ws: 1, fw: 6, v: 'boskoop', bud: 1.0 },
    { az: 300, a: 38, L: 1.25, d: 1.3, ws: 2, fw: 7, v: 'boskoop', bud: 1.05 },
    { az: 200, a: 14, L: 1.5, d: 0.7, ws: 0, fw: 3, v: 'boskoop', bud: 0.6 }
  ] }
});
// Ligurien: Olive (Taggiasca), Zitrone (Sfusato) und Feige (Dottato)
const olive0 = () => ({
  id: 'O1', art: 'olive', v: 'taggiasca', ul: 'terra', x: -3.8, z: -1.45, py: 2008,
  s: { age: 18, stim: 0, inoc: 0.3, pop: 0.4, mon: 0.1, G: [
    { az: 0, a: 12, L: 1.65, d: 0.85, ws: 1, fw: 4, v: 'taggiasca', bud: 1.0 },
    { az: 85, a: 48, L: 1.25, d: 0.9, ws: 0, fw: 5, v: 'taggiasca', bud: 1.0 },
    { az: 200, a: 52, L: 1.3, d: 0.85, ws: 1, fw: 4, v: 'taggiasca', bud: 0.95 },
    { az: 310, a: 46, L: 1.2, d: 0.9, ws: 0, fw: 4, v: 'taggiasca', bud: 1.0 },
    { az: 140, a: 18, L: 0, d: 0, ws: 0, fw: 0, v: 'taggiasca', bud: 0 }
  ] }
});
const lemon0 = () => ({
  id: 'O2', art: 'zitrone', v: 'sfusato', ul: 'volk', x: 3.95, z: -1.25, py: 2019,
  s: { age: 7, stim: 0, inoc: 0.2, pop: 0.3, mon: 0.1, G: [
    { az: 0, a: 8, L: 1.2, d: 0.8, ws: 0, fw: 3, v: 'sfusato', bud: 1.0 },
    { az: 70, a: 42, L: 0.85, d: 0.8, ws: 0, fw: 3, v: 'sfusato', bud: 1.0 },
    { az: 195, a: 44, L: 0.9, d: 0.75, ws: 0, fw: 3, v: 'sfusato', bud: 1.0 },
    { az: 300, a: 40, L: 0.85, d: 0.8, ws: 0, fw: 3, v: 'sfusato', bud: 1.0 },
    { az: 150, a: 14, L: 0, d: 0, ws: 0, fw: 0, v: 'sfusato', bud: 0 }
  ] }
});
// Japan / Tōhoku: Kaki (Hiratanenashi), Yuzu (Kitō) und Ume (Nankō)
const kaki0 = () => ({
  id: 'O1', art: 'kaki', v: 'hiratanenashi', ul: 'kaki_s', x: -3.55, z: -1.5, py: 2012,
  s: { age: 14, stim: 0, inoc: 0.25, pop: 0.35, mon: 0.1, G: [
    { az: 0, a: 10, L: 1.75, d: 0.8, ws: 1, fw: 4, v: 'hiratanenashi', bud: 1.0 },
    { az: 75, a: 45, L: 1.25, d: 0.85, ws: 0, fw: 4, v: 'hiratanenashi', bud: 1.0 },
    { az: 195, a: 48, L: 1.3, d: 0.8, ws: 0, fw: 4, v: 'hiratanenashi', bud: 0.95 },
    { az: 305, a: 42, L: 1.2, d: 0.85, ws: 1, fw: 4, v: 'hiratanenashi', bud: 1.0 },
    { az: 145, a: 16, L: 0, d: 0, ws: 0, fw: 0, v: 'hiratanenashi', bud: 0 }
  ] }
});
const yuzu0 = () => ({
  id: 'O2', art: 'yuzu', v: 'kitou', ul: 'karatachi', x: 3.6, z: -1.45, py: 2018,
  s: { age: 8, stim: 0, inoc: 0.2, pop: 0.25, mon: 0.1, G: [
    { az: 0, a: 8, L: 1.15, d: 0.8, ws: 0, fw: 3, v: 'kitou', bud: 1.0 },
    { az: 65, a: 42, L: 0.82, d: 0.8, ws: 0, fw: 3, v: 'kitou', bud: 1.0 },
    { az: 185, a: 44, L: 0.85, d: 0.75, ws: 0, fw: 3, v: 'kitou', bud: 1.0 },
    { az: 295, a: 40, L: 0.82, d: 0.8, ws: 0, fw: 3, v: 'kitou', bud: 1.0 },
    { az: 140, a: 14, L: 0, d: 0, ws: 0, fw: 0, v: 'kitou', bud: 0 }
  ] }
});
// Island: Bananenstaude (Zwerg-Cavendish) und eine junge Feige im Glashaus
const banane0 = () => ({
  id: 'O1', art: 'banane', v: 'cavendish', ul: 'kindel', x: 5.5, z: -4.2, py: 2027,
  s: { age: 3, stim: 0, inoc: 0, pop: 0.1, mon: 0, G: [
    { az: 0, a: 8, L: 0.7, d: 0.7, ws: 0, fw: 2, v: 'cavendish', bud: 1.0 },
    { az: 70, a: 42, L: 0.55, d: 0.7, ws: 0, fw: 2, v: 'cavendish', bud: 1.0 },
    { az: 195, a: 44, L: 0.55, d: 0.7, ws: 0, fw: 2, v: 'cavendish', bud: 1.0 },
    { az: 300, a: 40, L: 0.55, d: 0.7, ws: 0, fw: 2, v: 'cavendish', bud: 1.0 },
    { az: 150, a: 14, L: 0, d: 0, ws: 0, fw: 0, v: 'cavendish', bud: 0 }
  ] }
});
// Maulbeere, die sich vor sechs Jahren im Schutt selbst gesät hat
const maulbeere0 = () => ({
  id: 'O1', art: 'maulbeere', v: 'weiss', ul: 'saemling', x: 0, z: 0, py: 2020,
  s: { age: 6, stim: 0, inoc: 0, pop: 0.1, mon: 0, G: [
    { az: 0, a: 9, L: 1.3, d: 0.9, ws: 1, fw: 4, v: 'weiss', bud: 1.0 },
    { az: 70, a: 42, L: 0.9, d: 0.85, ws: 0, fw: 4, v: 'weiss', bud: 1.0 },
    { az: 190, a: 46, L: 0.95, d: 0.8, ws: 1, fw: 4, v: 'weiss', bud: 1.0 },
    { az: 310, a: 38, L: 0.85, d: 0.85, ws: 0, fw: 4, v: 'weiss', bud: 1.0 },
    { az: 150, a: 14, L: 0, d: 0, ws: 0, fw: 0, v: 'weiss', bud: 0 }
  ] }
});
const feigeis0 = () => ({
  id: 'O2', art: 'feige', v: 'dottato', ul: 'wurzel', x: 5.6, z: 0.6, py: 2025,
  s: { age: 5, stim: 0, inoc: 0, pop: 0.1, mon: 0, G: [
    { az: 0, a: 10, L: 0.9, d: 0.75, ws: 0, fw: 3, v: 'dottato', bud: 1.0 },
    { az: 60, a: 44, L: 0.6, d: 0.75, ws: 0, fw: 3, v: 'dottato', bud: 1.0 },
    { az: 190, a: 42, L: 0.65, d: 0.75, ws: 0, fw: 3, v: 'dottato', bud: 1.0 },
    { az: 300, a: 40, L: 0.6, d: 0.75, ws: 0, fw: 3, v: 'dottato', bud: 1.0 },
    { az: 150, a: 14, L: 0, d: 0, ws: 0, fw: 0, v: 'dottato', bud: 0 }
  ] }
});
// geladene Bäume prüfen: bekannte Art, Sorte und Unterlage, Zahlen begrenzt, die Obergrenze schützt nur vor kaputten Dateien, so viele passen in keinen Garten
const sanTrees = (g) => {
  if (!Array.isArray(g.trees)) g.trees = g.tree ? (g.tree.on === false ? [] : [Object.assign(tree0(), { x: g.tree.x, z: g.tree.z })]) : [tree0()];
  delete g.tree;
  const seen = {};
  g.trees = g.trees.slice(0, 200).filter((t) => t && typeof t === 'object' && OBST[t.art]).map((t, n) => {
    let id = typeof t.id === 'string' && /^O[0-9]{1,3}$/.test(t.id) ? t.id : 'O' + (n + 1);
    while (seen[id]) id = 'O' + (+id.slice(1) + 1); seen[id] = 1;
    const art = t.art, v = sortOf(art, t.v).id, ul = ulOf(art, t.ul).id, s = t.s && typeof t.s === 'object' ? t.s : newTreeState(v);
    const G = (Array.isArray(s.G) ? s.G : []).slice(0, 5);
    while (G.length < 5) G.push({ az: [0, 60, 180, 300, 200][G.length], a: 30, L: 0, d: 0, ws: 0, fw: 0, v, bud: 0 });
    const S = { age: Math.round(fin(s.age, 0, 999, 0)), stim: fin(s.stim, 0, 1, 0), inoc: fin(s.inoc, 0.1, 2, 0.6), pop: fin(s.pop, 0.1, 2, 0.6), mon: fin(s.mon, 0.1, 2, 0.5),
      G: G.map((q, i) => ({ az: fin(q && q.az, -360, 720, [0, 60, 180, 300, 200][i]), a: fin(q && q.a, 0, 95, 30), L: fin(q && q.L, 0, 6, 0), d: fin(q && q.d, 0, 2.5, 0), ws: Math.round(10 * fin(q && q.ws, 0, 15, 0)) / 10, fw: fin(q && q.fw, 0, 30, 0), v: q && sortOf(art, q.v).id === q.v ? q.v : v, bud: fin(q && q.bud, 0, 2, 0) })) };
    return { id, art, v, ul, x: fin(t.x, -16, 16, -3), z: fin(t.z, -16, 16, 0), py: Math.round(fin(t.py, 1400, 2200, Y0BASE)), s: S, ...(t.rs ? { rs: 1 } : {}), ...(t.alt ? { alt: 1 } : {}) };
  });
  g.hotel = !!g.hotel; // g.nest (Nistkasten, Einzugsjahr) prüft sanGard
};
const Y0BASE = 2026;

// ---------- Ausgeizen und Einkürzen (I18): Tomate, Gurke, Paprika, Kürbis ----------
// Jede Kultur hat bis zu drei Stellen, die man in der Nahansicht antippt. c.cut[q] ist der Tag des Handgriffs (gesichert in 30-garten.js).
// von/bis: Tage nach dem Pflanzen und bis zur Reife, in denen es sich lohnt; je: Abstand der Stellen in Tagen; node: Höhe und Seite im Pflanzenbild;
// plus: Mehrertrag, wenn alle Stellen rechtzeitig dran waren. Ohne Handgriff bleibt der Ertrag wie bisher. Richtung und Regeln belegt, die Höhe geschätzt (docs/modell.md).
const GEIZ = kat('GEIZ', {
  T: { n: 'Ausgeizen', plus: 0.05, stellen: 3, node: [[-18, -1], [-27, 1], [-36, -1]],
    offen: 'Die Geiztriebe ziehen Zucker von der Traube ab.', fertig: 'Ausgegeizt. Neue Triebe kommen in etwa einer Woche.' },
  U: { n: 'Unten ausgeizen', plus: 0.03, stellen: 3, von: 28, je: 5, bis: 30, node: [[-8, -1], [-16, 1], [-26, -1]],
    offen: 'An der Rankhilfe kommen bis etwa 50 cm Höhe alle Seitentriebe weg. Dann steht die Gurke luftig, und die Blätter trocknen schneller.', fertig: 'Unten ist sie frei und luftig.' },
  I: { n: 'Königsblüte ausbrechen', plus: 0.05, stellen: 1, von: 26, je: 0, bis: -18, node: [[-24, 1]],
    offen: 'Die erste Blüte sitzt in der Gabel. Ohne sie wächst die Pflanze erst kräftig und setzt danach mehr Früchte an.', fertig: 'Die Königsblüte ist weg, jetzt wächst sie buschig.' },
  Q: { n: 'Ranken einkürzen', plus: 0.04, stellen: 3, von: 45, je: 4, bis: -10, node: [[1, -1], [2, 1], [-11, -1]],
    offen: 'Hinter dem fünften Blatt gekappt, steckt der Kürbis die Kraft in wenige große Früchte.', fertig: 'Die Ranken sind eingekürzt.' }
});
// Was an der Pflanze gerade offen ist: 0 nichts, 1 klein, 2 groß (nur Tomate, shootState in 55-pflanzenbild.js)
const geizMaske = (c, p, d) => { const G = GEIZ[p.k]; if (!G || p.k === 'T') return null; return Array.from({ length: G.stellen }, (_, q) => (d >= p.a + G.von + q * G.je && d <= p.m + G.bis && !(c.cut[q] != null && c.cut[q] >= p.a && c.cut[q] <= d) ? 1 : 0)); };
const geizOffen = (c) => !!(c && c.look && c.look.mask && c.look.mask.some((x) => x > 0));
const geizF = (c, p) => { const G = GEIZ[p.k]; return G ? 1 + G.plus * c.cut.slice(0, G.stellen).filter((x) => x != null && x >= p.a && x <= p.m + 30).length / G.stellen : 1; };
const geizSag = (k) => (k === 'T' ? LINE.cut : sayV('done')); // die Sprüche zum Ausgeizen reden von Tomaten

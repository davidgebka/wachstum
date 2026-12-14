// ---------- Schäden und Gegenmaßnahmen (Roadmap Phase 4) ----------
// Alles, was hier steht, rechnet die Simulation; das Bild zeigt es nur (66-getier.js, 67-hund.js, 85c-vogelscheuche.js).
// Es gibt keine Minuspunkte, aber zu jedem Schaden eine Gegenmaßnahme.

// Nachbarskatzen: wer an einem Besuchstag kommt, hängt fest an Tag und Jahr (wie das Wetter). Der Charakter ändert,
// wie gern sie scharrt, wie sie auf Streicheln, Rufen und Verscheuchen reagiert. Die getigerte Mimi kommt am häufigsten.
const CATS = [
  { id: 'mimi', n: 'Mimi', fell: 'getigert', ch: 'verschmust', dig: 1, p: 40, t: 'Mimi ist verschmust. Sie lässt sich gern kraulen und kommt, wenn man sie ruft.' },
  { id: 'luna', n: 'Luna', fell: 'grau', ch: 'Jägerin', dig: 0.8, p: 25, t: 'Luna ist eine Jägerin. Sie lauert den Vögeln auf, die fliegen aber rechtzeitig weg. Streicheln mag sie nur kurz.' },
  { id: 'karlo', n: 'Karlo', fell: 'schwarz', ch: 'scheu', dig: 0.6, p: 20, t: 'Karlo ist scheu. Kommt die Figur zu nah, verschwindet er unter der Hecke.' },
  { id: 'paula', n: 'Paula', fell: 'dreifarbig', ch: 'neugierig', dig: 1.3, p: 15, t: 'Paula ist neugierig und verspielt. Frisch gesäte Erde findet sie besonders spannend.' }
];
const catWho = (d) => { const h = ((Math.floor(d) * 2654435761 + st.year * 97) >>> 0) % 100; let s = 0; return CATS.find((c) => (s += c.p) > h) || CATS[0]; };

// Hund: gehört zum eigenen Haushalt (GARD.dog, im Charaktermenü). Katzen meiden Gärten mit Hund: sie scharren seltener.
// Er gräbt etwa alle drei Wochen ein Loch, zwischen April und September; mit einer Buddelecke (GARD.dogCorner) gräbt er
// dort und nicht im Beet. Gelbe Flecken im Rasen: gleich nachgießen verdünnt den Urin, dann bleibt kein Fleck.
const dogOn = () => !!GARD.dog;
const DOGCAT = 0.4; // Anteil der Katzen-Scharrtage, die mit Hund bleiben (Größenordnung, plausibel)
const dogDays = () => {
  if (!dogOn()) return { dig: [], pee: [] };
  if (WX._dog && WX._dog.k === GARD.dog.size + '|' + (GARD.dogCorner ? 1 : 0)) return WX._dog;
  let s = (st.year * 53 + 17) % 2147483646 + 1; const r = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  const dig = [], pee = [], big = { klein: 0.6, mittel: 1, gross: 1.4 }[GARD.dog.size] || 1;
  for (let d = 100 + Math.floor(r() * 14); d <= 270; d += 16 + Math.floor(r() * 12)) dig.push({ d, pick: r() });
  for (let d = 80 + Math.floor(r() * 6); d <= 300; d += 5 + Math.floor(r() * 6)) pee.push({ d, x: r(), z: r(), s: big * (0.7 + 0.6 * r()) });
  // ab und zu markiert er eine Pflanze am Beetrand (nach den Flecken gezogen, damit Graben und Flecken gleich bleiben)
  const mark = []; for (let d = 110 + Math.floor(r() * 10); d <= 265; d += 20 + Math.floor(r() * 14)) mark.push({ d, pick: r() });
  return (WX._dog = { k: GARD.dog.size + '|' + (GARD.dogCorner ? 1 : 0), dig, pee, mark });
};
// Braune Spitzen: Hundeurin enthält viel Harnstoff und Salz, auf Blättern und im Wurzelraum verbrennt er die Spitzen
// (Größenordnung: ein Teil der Blattmasse, keine ganze Pflanze). Gleich mit der Gießkanne abspülen oder kräftiger Regen
// am selben oder nächsten Tag verdünnt ihn, dann bleibt nichts. Nur Pflanzen am Beetrand, die er im Vorbeigehen erreicht.
const edgeCell = (c) => Math.abs(c.x - c.b.x) > c.b.w / 2 - 0.32 || Math.abs(c.z - c.b.z) > c.b.d / 2 - 0.32;
const dogMarks = () => {
  if (!dogOn()) return [];
  return dogDays().mark.map((e) => { const cand = cells.filter((c) => phaseOf(c, e.d) && !c.b.twigs && edgeCell(c) && (HF0[phaseOf(c, e.d).k] || 0) >= 0.12); if (!cand.length) return null; const c = cand[Math.floor(e.pick * cand.length)]; return { d: e.d, k: c.k, b: c.b.id, ck: phaseOf(c, e.d).k }; }).filter(Boolean);
};
// Wo der Hund an diesem Tag gräbt: ein Feld mit Pflanze (frisch gelockerte Erde riecht spannend), sonst nichts
const dogDigs = () => {
  if (!dogOn() || GARD.dogCorner) return [];
  return dogDays().dig.map((e) => { const cand = cells.filter((c) => phaseOf(c, e.d) && !c.b.twigs); if (!cand.length) return null; const c = cand[Math.floor(e.pick * cand.length)]; return { d: e.d, k: c.k, b: c.b.id }; }).filter(Boolean);
};

// Vogelfraß: Amseln an reifen Erdbeeren, Stare an Kirschen. Ohne Schutz holen sie im Hausgarten grob ein Viertel
// der Erdbeeren und ein Drittel der Kirschen (Größenordnung aus Gartenratgebern, noch zu prüfen).
// Ein Netz hält bis auf wenige Prozent ab. Eine Vogelscheuche wirkt anfangs deutlich, aber Vögel gewöhnen sich:
// nach etwa zwei Wochen ist die Wirkung halbiert (Gewöhnung an Scheuchen ist in Versuchen gut belegt). Umsetzen frischt sie auf.
const BIRDL = { R: 0.25 }, BIRDTREE = { kirsche: 0.33 };
const SCARER = 3; // Schutzkreis der Vogelscheuche in m
const scareAge = (d) => { const s = GARD.scare; return s ? (st.year - s.y) * 366 + d - s.d : Infinity; };
const scareEff = (x, z, d) => { const s = GARD.scare; if (!s || Math.hypot(x - s.x, z - s.z) > SCARER) return 0; const a = scareAge(d); return a < 0 ? 0 : 0.6 * Math.pow(0.5, a / 14); };
const birdLoss = (k, x, z, net, d) => (k ? k * (net ? 0.1 : 1) * (1 - scareEff(x, z, d)) : 0);
// mittlerer Verlust über das Erntefenster einer Pflanzung im Beet
const birdBed = (c, p) => { const k = BIRDL[p.k]; if (!k) return 0; const [h0, h1] = p.hw || [p.m, p.e]; let s = 0, n = 0; for (let d = Math.floor(h0); d <= Math.min(366, h1); d += 2) { s += birdLoss(k, c.x, c.z, c.b.net, d); n++; } return n ? s / n : 0; };

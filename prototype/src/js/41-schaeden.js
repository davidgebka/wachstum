// ---------- Schäden und Gegenmaßnahmen (Roadmap Phase 4) ----------
// Alles, was hier steht, rechnet die Simulation; das Bild zeigt es nur (66-getier.js, 67-hund.js, 85c-vogelscheuche.js).
// Es gibt keine Minuspunkte, aber zu jedem Schaden eine Gegenmaßnahme.

// Nachbarskatzen: wer an einem Besuchstag kommt, hängt fest an Tag und Jahr (wie das Wetter). Der Charakter ändert,
// wie gern sie scharrt, wie sie auf Streicheln, Rufen und Verscheuchen reagiert. Der getigerte Willy kommt am häufigsten.
// Die Liste kommt aus dem Regionen-Paket (REG.cats); ohne Eintrag besucht nur Willy den Garten.
const CATS = REG.cats || [{ id: 'willy', n: 'Willy', fell: 'getigert', ch: 'verschmust', dig: 1, p: 100, t: 'Willy ist verschmust. Er lässt sich gern kraulen und kommt, wenn man ihn ruft.' }];
const catWho = (d) => { const h = ((Math.floor(d) * 2654435761 + st.year * 97) >>> 0) % 100; let s = 0; return CATS.find((c) => (s += c.p) > h) || CATS[0]; };

// Hund: gehört zum eigenen Haushalt (GARD.dog, im Charaktermenü). Katzen meiden Gärten mit Hund: sie scharren seltener.
// Er gräbt etwa alle drei Wochen ein Loch, zwischen April und September; mit einer Buddelecke (GARD.dogCorner) gräbt er
// dort und nicht im Beet. Gelbe Flecken im Rasen: gleich nachgießen verdünnt den Urin, dann bleibt kein Fleck.
const dogOn = () => !!GARD.dog;
const DOGCAT = 0.4; // Anteil der Katzen-Scharrtage, die mit Hund bleiben (Größenordnung, plausibel)
const dogDays = () => {
  if (!dogOn()) return { dig: [], pee: [], mark: [] };
  if (WX._dog && WX._dog.k === (GARD.dogCorner ? 1 : 0)) return WX._dog;
  let s = (st.year * 53 + 17) % 2147483646 + 1; const r = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  const dig = [], pee = [];
  for (let d = seas('hundGrabVon') + Math.floor(r() * 14); d <= seas('hundGrabBis'); d += 16 + Math.floor(r() * 12)) dig.push({ d, pick: r() });
  for (let d = seas('hundMarkVon') + Math.floor(r() * 6); d <= seas('hundMarkBis'); d += 5 + Math.floor(r() * 6)) pee.push({ d, x: r(), z: r(), s: (0.7 + 0.6 * r()) });
  // ab und zu markiert er eine Pflanze am Beetrand (nach den Flecken gezogen, damit Graben und Flecken gleich bleiben)
  const mark = []; for (let d = seas('hundBeetVon') + Math.floor(r() * 10); d <= seas('hundBeetBis'); d += 20 + Math.floor(r() * 14)) mark.push({ d, pick: r() });
  return (WX._dog = { k: (GARD.dogCorner ? 1 : 0), dig, pee, mark });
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

// Eigene Katze (GARD.pets, Art katze, 16-haustiere.js): Sie hält ihr Revier. Mit eigener Katze kommen die Nachbarskatzen an etwa
// einem Fünftel weniger Tagen (Freigänger meiden besetzte Reviere, Kämpfe sind selten; Größenordnung, plausibel). Zwei eigene
// Katzen zählen wie eine: das Revier ist belegt oder nicht. Selbst scharrt sie selten in frischer Saat: an etwa einem von 80 Tagen
// der Scharrzeit, also ein- bis zweimal im Jahr (die Nachbarskatzen zusammen etwa zehnmal; Größenordnung, plausibel). Frische Saat wie
// bei den Nachbarskatzen (catSpot = 3), Zweige schützen. Sie hat ihr Katzenklo und macht nicht ins Beet: kein Haufen.
// Minuspunkte gibt es keine. Ohne eigene Katze bleibt alles wie vorher.
const PETCATREV = 0.8, PETCATDIG = 0.0125;
const ownCats = () => (GARD.pets || []).filter((p) => p.sp === 'katze');
const ownCatDigs = () => {
  const n = ownCats().length, out = []; if (!n) return out;
  let s = (st.year * 67 + 11) % 2147483646 + 1; const r = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < n; i++) for (let d = seas('katzeGrabVon'); d <= seas('katzeBis'); d++) {
    const a = r(), b = r(); if (a >= PETCATDIG || WX.tmax[d] < 6) continue;
    const cand = cells.filter((c) => catSpot(c, d) === 3); if (!cand.length) continue;
    const c = cand[Math.floor(b * cand.length)]; out.push({ d, k: c.k, b: c.b.id, who: 'eigene', own: i + 1 });
  }
  return out;
};

// Wildschwein (Regionsfeld wild): kommt in manchen Nächten im Herbst (Eicheln, weiche Erde) und seltener im Frühjahr und bricht den Boden nach
// Wurzeln und Larven auf. Je Besuch ein Feld ganz, die Nachbarn zum Teil. Tage davor liegen Wühlspuren vor dem Garten. Ein Zaun hält es ab
// (belegt: bodennaher Draht), ein Hund verscheucht es in etwa sechs von zehn Nächten (Größenordnung, geschätzt).
const BOARWARN = 12, BOARHUND = 0.6;
const boarDays = () => {
  if (!REG.wild) return []; if (WX._boar) return WX._boar;
  let s = (st.year * 53 + Object.keys(LOCS).indexOf(GARD.loc) * 19 + 5) % 2147483646 + 1; const r = () => { s = (s * 48271) % 2147483647; return s / 2147483647; }; r();
  return (WX._boar = [[60, 130, 0.35], [240, 330, 0.75]].map(([a, b, p]) => ({ on: r() < p, d: a + Math.floor(r() * (b - a)), pick: r(), hund: r() })).filter((e) => e.on));
};
const boarVisits = () => boarDays().map((e) => {
  const z = GARD.zaun, ab = z && (z.y < st.year || (z.y === st.year && z.d <= e.d)) ? 'zaun' : dogOn() && e.hund < BOARHUND ? 'hund' : '', cand = ab ? [] : cells.filter((c) => phaseOf(c, e.d)); if (!cand.length) return { d: e.d, ab, dig: [] };
  const c = cand[Math.floor(e.pick * cand.length)], neb = c.nb.filter(([o, w]) => w < 1.2 && phaseOf(o, e.d)).map(([o]) => o);
  return { d: e.d, ab, dig: [{ d: e.d, k: c.k, b: c.b.id, s: 0.6 }].concat(neb.map((o) => ({ d: e.d, k: o.k, b: o.b.id, s: 0.25 }))) };
}).filter((v) => v.ab || v.dig.length);

// Vogelfraß (Rolle beere): Amseln an reifen Erdbeeren, Stare an Kirschen. Ohne Schutz holen sie im Hausgarten grob ein Viertel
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

// ---------- Schäden und Gegenmaßnahmen (Roadmap Phase 4) ----------
// Alles, was hier steht, rechnet die Simulation; das Bild zeigt es nur (66-getier.js, 67-hund.js, 85c-vogelscheuche.js).
// Es gibt keine Minuspunkte, aber zu jedem Schaden eine Gegenmaßnahme.

// Nachbarskatzen: wer an einem Besuchstag kommt, hängt fest an Tag und Jahr (wie das Wetter). Der Charakter ändert,
// wie gern sie scharrt, wie sie auf Streicheln, Rufen und Verscheuchen reagiert. Der getigerte Willy kommt am häufigsten.
// Die Liste kommt aus dem Regionen-Paket (REG.cats); ohne Eintrag besucht nur Willy den Garten.
const CATS = REG.cats || [{ id: 'willy', n: 'Willy', fell: 'getigert', ch: 'verschmust', dig: 1, p: 100, t: 'Willy ist verschmust. Er lässt sich gern kraulen und kommt, wenn man ihn ruft.' }];
const catWho = (d) => { const h = ((Math.floor(d) * 2654435761 + st.year * 97) >>> 0) % 100; let s = 0; return CATS.find((c) => (s += c.p) > h) || CATS[0]; }; // nur an Besuchstagen gefragt (catDays), ohne Katzen gibt es keine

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
  return dogDays().dig.map((e) => { const cand = cells.filter((c) => phaseOf(c, e.d) && !c.b.twigs && !hDicht(c.b, e.d)); if (!cand.length) return null; const c = cand[Math.floor(e.pick * cand.length)]; return { d: e.d, k: c.k, b: c.b.id }; }).filter(Boolean);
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

// Wilde Gäste mit Hunger (Regionsfeld wild, wild.k wählt die Art): Wildschwein in Ligurien, Kaninchen in Süddeutschland, Japanmakaken in Tōhoku.
// zeit = Zeiträume [von, bis, Wahrscheinlichkeit], je Zeitraum höchstens ein Besuch; mag = Kulturen, die er sucht (ohne: jede); s/nb = Schaden am
// Feld und an bis zu n Nachbarn (0 bis 1); obst = Anteil der noch hängenden Früchte je reifem Baum. Zeiten und Mengen: Größenordnung, geschätzt.
// Ein Zaun hält alle ab: Wildschwein bodennaher Draht, Kaninchen engmaschig und 20 cm eingegraben (Bezirksamt Lichtenberg), Makaken Strom (sie
// klettern über alles andere). Ein Hund verscheucht sie in etwa sechs von zehn Nächten. Am Beet hilft gegen Kaninchen der Beetzaun, am Baum gegen Makaken ein Netz.
const BOARWARN = 12, BOARHUND = 0.6, WILDRUHE = 10;
const WILDART = kat('WILDART', {
  cinghiale: { zeit: [[60, 130, 0.35], [240, 330, 0.75]], s: 0.6, nb: 0.25, n: 8,
    zaun: 'Wildschweinzaun', steht: 'Der Zaun steht. Wildschweine kommen nicht mehr in den Garten.', haelt: 'Der Zaun steht: Wildschweine kommen nicht in die Beete.', hilft: 'Ein Zaun mit einem Draht dicht am Boden hält es sicher ab, ein Hund verscheucht es in gut der Hälfte der Nächte.',
    warn: 'Wühlspuren vor dem Garten: Zaun gegen das Wildschwein bauen', war: 'gewühlt', why: 'vom Wildschwein halb ausgegraben' },
  kaninchen: { zeit: [[80, 118, 0.6], [122, 165, 0.7], [170, 225, 0.5], [230, 300, 0.6]], mag: ['S', 'E', 'F', 'K', 'C', 'J', 'B', 'H', 'N', 'A'], s: 0.4, nb: 0.2, n: 3, beet: true,
    zaun: 'Kaninchenzaun', steht: 'Der Zaun steht. Kaninchen kommen nicht mehr in den Garten.', haelt: 'Der Zaun steht: Kaninchen kommen nicht an die Beete.', hilft: 'Ein engmaschiger Zaun, unten eingegraben, hält es sicher ab. Für ein einzelnes Beet reicht der Beetzaun, ein Hund verscheucht es in gut der Hälfte der Nächte.',
    warn: 'Kaninchenspuren am Rand: Zaun bauen, bevor es an Salat und Möhren geht', war: 'gefressen', why: 'vom Kaninchen angefressen' },
  saru: { zeit: [[160, 215, 0.5], [235, 275, 0.5], [294, 332, 0.8]], mag: ['d', 'y', 'P', 'Q', 'C', 'B', 'T', 'U', 'e', 'I'], s: 0.5, nb: 0.2, n: 2, obst: 0.25,
    zaun: 'Elektrozaun', steht: 'Der Zaun steht unter Strom. Makaken kommen nicht mehr in den Garten.', haelt: 'Der Zaun steht: Makaken kommen nicht an Obst und Gemüse.', hilft: 'Über einen gewöhnlichen Zaun klettern sie. Strom hält sie ab, ein Netz schützt den einzelnen Obstbaum, ein Hund verscheucht sie in gut der Hälfte der Fälle.',
    warn: 'Makaken in der Nähe: Netz über reifes Obst oder Elektrozaun bauen', war: 'Gemüse geholt', why: 'von Makaken herausgerissen' },
  maus: { zeit: [[1, 60, 0.6], [100, 150, 0.35], [255, 300, 0.7], [305, 360, 0.7]], mag: ['R', 'H', 'S', 'F', 'C', 'V', 'ó', 'l', 'P'], s: 0.3, nb: 0.12, n: 2, beet: true, katze: true,
    zaun: 'Mausgitter', steht: 'Das Gitter am Sockel ist dicht. Mäuse kommen nicht mehr ins Glashaus.', haelt: 'Das Gitter am Sockel hält: Mäuse kommen nicht ins Glashaus.', hilft: 'Ein feines Gitter rund um den Sockel hält sie sicher ab. Eine eigene Katze vertreibt sie in gut der Hälfte der Nächte, für ein einzelnes Beet reicht der Beetzaun.',
    warn: 'Mäusekot am Sockel: Gitter anbringen, bevor es an Erdbeeren und Rüben geht', war: 'angenagt', why: 'von einer Maus angenagt' }
});
const wildArt = () => (REG.wild ? WILDART[REG.wild.k] || WILDART.cinghiale : null);
// Kaninchen und Makaken kamen mit v0.47 dazu: Sie zählen erst ab dem Tag, an dem ein Garten sie kennenlernt, dazu ein paar Tage Ruhe (GARD.wildAb).
// So verliert kein alter Spielstand nachträglich Ernte. Der Testgarten (Vergleichsstand Süddeutschland) bleibt ohne Gäste.
const wildAb = () => {
  if (REG.wild.k === 'cinghiale') return null; if (!GARD.wildAb && window.__testGarten && !REG.g0) return { y: 9999, d: 1 };
  return GARD.wildAb || (GARD.wildAb = { y: st.year, d: Math.max(1, Math.min(366, Math.floor(st.day) || 1)) });
};
const boarDays = () => {
  if (!REG.wild) return []; const ab = wildAb();
  if (!WX._boar) { let s = (st.year * 53 + Object.keys(LOCS).indexOf(GARD.loc) * 19 + 5) % 2147483646 + 1; const r = () => { s = (s * 48271) % 2147483647; return s / 2147483647; }; r();
    WX._boar = wildArt().zeit.map(([a, b, p]) => ({ on: r() < p, d: a + Math.floor(r() * (b - a)), pick: r(), hund: r() })).filter((e) => e.on); }
  return ab ? WX._boar.filter((e) => st.year > ab.y || (st.year === ab.y && e.d >= ab.d + WILDRUHE)) : WX._boar;
};
const wildWache = () => (wildArt() && wildArt().katze ? (GARD.pets || []).some((p) => p.sp === 'katze') : dogOn()); // Mäuse vertreibt die eigene Katze, alle anderen der Hund
// wer den Gast an diesem Tag abhält: 'zaun', 'hund' oder ''
const wildHalt = (e) => { const z = GARD.zaun; return z && (z.y < st.year || (z.y === st.year && z.d <= e.d)) ? 'zaun' : wildWache() && e.hund < BOARHUND ? 'hund' : ''; };
const boarVisits = () => { const A = wildArt(), sucht = (c, d) => { const p = phaseOf(c, d); return !!p && !hDicht(c.b, d) && !(A.beet && c.b.schutz) && (!A.mag || (A.mag.includes(p.k) && d >= p.a + (EMERGE[p.k] || 0))); }; return boarDays().map((e) => {
  const ab = wildHalt(e), cand = ab ? [] : cells.filter((c) => sucht(c, e.d)); if (!cand.length) return { d: e.d, ab, dig: [] };
  const c = cand[Math.floor(e.pick * cand.length)], neb = c.nb.filter(([o, w]) => w < 1.2 && sucht(o, e.d)).slice(0, A.n).map(([o]) => o);
  return { d: e.d, ab, dig: [{ d: e.d, k: c.k, b: c.b.id, s: A.s }].concat(neb.map((o) => ({ d: e.d, k: o.k, b: o.b.id, s: A.nb }))) };
}).filter((v) => v.ab || v.dig.length || A.obst); };
// Makaken am Obst: Tage im Zeitraum h0 bis h1, an denen sie an diesen Baum kommen, mit dem Anteil der noch hängenden Früchte
const affenObst = (ev, h0, h1) => { const A = wildArt(); if (!A || !A.obst) return []; return boarDays().filter((e) => e.d >= h0 - 5 && e.d < h1 && !netTOn(ev, e.d) && !wildHalt(e)).map((e) => [e.d, A.obst]); };
const netzBaum = (art) => !!BIRDTREE[art] || !!(wildArt() && wildArt().obst); // Bäume, für die sich ein Netz lohnt

// Vogelfraß (Rolle beere): Amseln an reifen Erdbeeren, Stare an Kirschen. Ohne Schutz holen sie im Hausgarten grob ein Viertel
// der Erdbeeren und ein Drittel der Kirschen (Größenordnung aus Gartenratgebern, noch zu prüfen).
// Ein Netz hält bis auf wenige Prozent ab. Eine Vogelscheuche wirkt anfangs deutlich, aber Vögel gewöhnen sich:
// nach etwa zwei Wochen ist die Wirkung halbiert (Gewöhnung an Scheuchen ist in Versuchen gut belegt). Umsetzen frischt sie auf.
const BIRDL = kat('BIRDL', { R: 0.25, j: 0.3, q: 0.08 }), BIRDTREE = { kirsche: 0.33 };
const SCARER = 3; // Schutzkreis der Vogelscheuche in m
const scareAge = (d) => { const s = GARD.scare; return s ? (st.year - s.y) * 366 + d - s.d : Infinity; };
const scareEff = (x, z, d) => { const s = GARD.scare; if (!s || Math.hypot(x - s.x, z - s.z) > SCARER) return 0; const a = scareAge(d); return a < 0 ? 0 : 0.6 * Math.pow(0.5, a / 14); };
const birdLoss = (k, x, z, net, d) => (k ? k * (net ? 0.1 : 1) * (1 - scareEff(x, z, d)) : 0);
// mittlerer Verlust über das Erntefenster einer Pflanzung im Beet
const birdBed = (c, p) => { const k = BIRDL[p.k]; if (!k) return 0; const [h0, h1] = p.hw || [p.m, p.e]; let s = 0, n = 0; for (let d = Math.floor(h0); d <= Math.min(366, h1); d += 2) { s += hDicht(c.b, d) ? 0 : birdLoss(k, c.x, c.z, c.b.net, d); n++; } return n ? s / n : 0; };

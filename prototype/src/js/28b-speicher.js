// ---------- Regenspeicher und Kompost als Kataloge (Etappe F4): Modell ----------
// Die Region nennt in REG.tanks und REG.komposte, was es dort von Anfang an gibt (der erste Eintrag steht im Startgarten).
// Alles andere kommt ab dem zweiten Gartenjahr dazu (12c-frei.js). Gewählt wird im Menü des Speichers bzw. Komposts (85o-auswahl.js);
// GARD.tankArt und GARD.kompArt stehen nur im Garten, wenn sie vom Standard der Region abweichen.
// hw, hd = halbe Breite (Ost–West) und Tiefe in Metern, h = Höhe, rund = runder Grundriss.
// kap = Liter; ohne kap gilt, was die Region und der Ausbau vorgeben (300 oder 500 l, Zisterne in Ligurien 1200 l).
// offen = offene Wasserfläche in m²: Dort fällt Regen direkt hinein, und an heißen Tagen verdunstet Wasser.
// frei = steht nicht am Schuppen, sondern wo man will; das Fallrohr läuft unter der Erde hin.
const TANKART = kat('TANKART', {
  tonne: { n: 'Regentonne', t: 'Rund, mit Deckel. Als große Tonne auch mit 500 l.', hw: 0.325, hd: 0.325, h: 0.95, rund: 1 },
  fass: { n: 'Holzfass (Oke)', t: 'Aus Zedernholz, mit Reifen gespannt. Auch mit 500 l.', hw: 0.325, hd: 0.325, h: 0.95, rund: 1 },
  zisterne: { n: 'Gemauerte Zisterne', t: 'Der Schacht reicht tief in die Terrasse, oben ist nur der gemauerte Kopf mit Deckel zu sehen.', hw: 0.41, hd: 0.41, h: 0.91 },
  ibc: { n: 'IBC-Container', t: 'Kunststofftank im Gitterkorb, gebraucht vom Hof. Du siehst, wie voll er ist.', hw: 0.6, hd: 0.5, h: 1.16, kap: 1000 },
  amamizu: { n: 'Schmaler Wandtank (Amamizu)', t: 'Flach an der Wand, direkt am Fallrohr. Passt in enge Ecken.', hw: 0.2, hd: 0.36, h: 1.25, kap: 200 },
  ring: { n: 'Betonring-Zisterne', t: 'Offener Ring, zwei Meter breit, steht frei im Garten. Im Hochsommer verdunstet ein Teil.', hw: 1, hd: 1, h: 0.85, rund: 1, kap: 1800, offen: 2.5, frei: 1 },
  // offen: Fläche in m², von der Regen hineinläuft; dunst: offene Wasserfläche, wenn sie kleiner ist
  oelfass: { n: 'Ölfässer am Fallrohr', t: 'Zwei ausgewaschene Fässer, oben offen. Ein Fallrohr leitet den Regen von einem Stück Nachbardach hinein.', hw: 0.6, hd: 0.3, h: 0.88, kap: 400, offen: 14, dunst: 0.5, frei: 1 }
});
const KOMPART = kat('KOMPART', {
  latten: { n: 'Lattensilo', t: 'Vier Pfosten und Holzlatten mit Luft dazwischen.', h: 0.8 },
  draht: { n: 'Drahtgitter', t: 'Ein Ring aus Draht: billig, luftig, schnell versetzt.', h: 0.8 },
  thermo: { n: 'Thermokomposter', t: 'Geschlossen und gedämmt, mit Deckel und Klappe unten.', h: 0.95, zu: 1 },
  miete: { n: 'Erdmiete', t: 'Ein flacher Haufen, abgedeckt mit einer Strohmatte.', h: 0.5 },
  bokashi: { n: 'Bokashi-Eimer', t: 'Küchenreste gären luftdicht im Eimer und reifen dann in der Erde daneben.', h: 0.5, zu: 1 },
  wurm: { n: 'Wurmkiste', t: 'Drei Etagen, in denen Kompostwürmer arbeiten.', h: 0.8, zu: 1 }
});
Object.entries(TANKART).forEach(([k, A]) => unlockReg('tank:' + k, { cat: 'bau', label: A.n, hint: 'Ab Stufe Beetkenner', defaultFree: false, year: 2 }));
Object.entries(KOMPART).forEach(([k, A]) => unlockReg('komp:' + k, { cat: 'bau', label: A.n, hint: 'Ab Stufe Beetkenner', defaultFree: false, year: 2 }));
const tankFrei = (k) => GIBT.speicher && (regF('tanks').includes(k) || isFrei('tank:' + k)), kompFrei = (k) => GIBT.kompost && (regF('komposte').includes(k) || isFrei('komp:' + k));
const TANKOHNE = { n: '', t: '', hw: 0, hd: 0, h: 0, kap: 0 }; // Region ohne Regenspeicher (28a-gibt.js)
const tankArtK = () => (TANKART[GARD.tankArt] ? GARD.tankArt : regF('tanks')[0] || '');
const kompArtK = () => (KOMPART[GARD.kompArt] ? GARD.kompArt : regF('komposte')[0] || '');
// Maße des Speichers, der gerade steht; off = Abstand der Mitte von der Schuppenwand. Nur Tonne, Fass und Zisterne wachsen mit dem Ausbau „500 l“.
const tankMass = (art) => {
  const k = art || tankArtK(), A = TANKART[k] || TANKOHNE, big = !A.kap && !!(GARD.ups && GARD.ups.tank500), f = big ? 1.22 : 1;
  return Object.assign({}, A, { k, hw: A.hw * f, hd: A.hd * f, h: A.h * (big ? 1.18 : 1), off: A.kap ? A.hw + 0.35 : (k === 'zisterne' ? 0.75 : 0.65) + (big ? 0.07 : 0) });
};
// So weit reicht der Speicher an der Ostwand über den Schuppen hinaus (für Platzprüfungen)
const tankRaum = (art) => { if (!GIBT.speicher) return 0.15; const M = tankMass(art); return Math.max(GARD.ups && GARD.ups.tank500 ? 1.15 : 1.05, M.kap && !M.frei ? M.off + M.hw + 0.1 : 0); };
// Fassungsvermögen: zwei verbundene Speicher zählen zusammen
const tankKap = () => {
  if (!GIBT.speicher) return 0;
  const A = TANKART[tankArtK()], reg = REG && Number.isFinite(REG.waterCap) ? REG.waterCap : null;
  if (A.kap) return A.kap * (GARD.tank2 && !A.frei ? 2 : 1);
  return (reg != null ? reg : GARD.ups && GARD.ups.tank500 ? 500 : TANK1) + (GARD.tank2 ? (reg != null ? Math.round(reg * 0.5) : TANK1) : 0);
};
// Beim Laden: unbekannte Arten fallen weg, ein freier Speicher braucht einen Platz
const sanSpeicher = (g) => {
  if (!GIBT.kompost) { delete g.kompArt; delete g.heap2; } if (!GIBT.speicher) { ['tankArt', 'tankAt', 'tank2', 'crack'].forEach((k) => delete g[k]); if (GIBT.kompost && !KOMPART[g.kompArt]) delete g.kompArt; return; }
  if (!TANKART[g.tankArt] || g.tankArt === regF('tanks')[0]) delete g.tankArt;
  if (!KOMPART[g.kompArt] || g.kompArt === regF('komposte')[0]) delete g.kompArt;
  const A = TANKART[g.tankArt || regF('tanks')[0]], p = g.tankAt;
  if (A.frei && p && Number.isFinite(p.x) && Number.isFinite(p.z)) { g.tankAt = { x: Math.max(-10, Math.min(10, p.x)), z: Math.max(-10, Math.min(10, p.z)) }; delete g.tank2; } else { delete g.tankAt; if (A.frei) delete g.tankArt; }
};
// Steht der freie Speicher näher als m Meter an diesem Punkt? (Pflanzplätze, neue Beete)
// Speicher am Schuppen dreht sich mit: halbe Maße im Garten und der Platz davor
const tankHalb = () => { const M = tankMass(); return !M.frei && !amHaus() && GARD.shed.rot % 180 ? [M.hd, M.hw] : [M.hw, M.hd]; };
const tankVor = () => { const M = tankMass(), a = M.frei || amHaus() ? 0 : (GARD.shed.rot || 0) * Math.PI / 180, w = M.hd + 0.47; return { x: BARREL.x + Math.sin(a) * w - 0.05 * Math.cos(a), z: BARREL.z + Math.cos(a) * w + 0.05 * Math.sin(a) }; };
const tankNah = (x, z, m) => !!GARD.tankAt && Math.hypot(x - GARD.tankAt.x, z - GARD.tankAt.z) < TANKART[tankArtK()].hw + m;

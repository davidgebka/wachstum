// ---------- Kaninchen (I15) ----------
// Ein Gehege mit Stall für zwei bis vier Tiere, mindestens 3 m² je Tier und nie eins allein (Merkblatt 157 der TVT). Heu und Wasser gehören zur Stallrunde.
// Löwenzahn, Gras und Möhrenkraut gibt es aus der Hand, solange draußen etwas wächst. Der Mist geht mit der Einstreu auf den Kompost (Menge geschätzt).
const KANIN = { je: 3, zahm: 8, warm: 6 };
NZIEL.push(['nt_kaninchen', 'Lange Ohren', 'Kaninchen sind eingezogen', 'kaninchen'], ['nt_zahm', 'Aus der Hand', 'An acht Tagen in einem Jahr Grünfutter gebracht', 'kaninchen']);
NUTZ.kaninchen = {
  n: 'Kaninchen', ein: 'Kaninchen', jahr: 1, mass: [3.2, 1.9, 4.6, 3.4], start: [3.2, 1.9], zahl: [2, 4, 2], stall: [1.1, 0.7], mist: [0.1, 0.1],
  platz: (o) => Math.max(2, Math.min(4, Math.floor(o.b * o.t / KANIN.je))),
  schritte: [['any', 2, 'Stall zimmern'], ['frost', 1, 'Pfosten setzen, Draht eingraben'], ['any', 1, 'Zaun spannen, Stroh einstreuen']],
  sim: (o, P) => ({ pflege: P, waren: {} })
};
const gruenZahl = () => new Set(nutzTage('ngruen', 'kaninchen')).size;
const gruenNein = (d) => (hasAct('ngruen', 'kaninchen', d) ? 'Heute gab es schon Grünfutter.' : inSnow() || WX.tmax[dI(d)] < KANIN.warm ? 'Im Winter gibt es Heu, draußen wächst nichts.' : '');

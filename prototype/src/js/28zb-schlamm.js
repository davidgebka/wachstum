// ---------- Kanal und Schlamm (REG.schlamm): Regeln und Stand; Bedienung in 85zb-schlamm.js, Bootsfahrt in 67zb-boot.js ----------
// Schlamm vom Grund des Kanals ist hier der Dünger und der Baustoff für neues Land. Er ersetzt den Kompost: derselbe Handgriff 'comp', derselbe Vorrat
// (SIM.heap.mat, in Litern), nur mit eigenen Worten (DW). Der Kanal verschlammt langsam: Dann ziehen die Beete weniger Wasser von unten, und das Boot
// trägt weniger. Verloren geht nie etwas. Eine Fahrt am Tag, jede macht den Kanal ein Stück klarer.
// REG.schlamm = { fahrt: Liter je Fahrt, beet: Liter je m², max: Platz am Ufer, t }. Zahlen und Belege: docs/modell.md
// ACTS 'schoepf' (b 'kanal' = selbst geholt, b 'gabe' = geschenkt), 'schlammweg' (l Liter für den Inselbau). GARD.kanal = { y, v, m }: Stand am Jahresanfang
const KANACT = ['schoepf', 'schlammweg'], KANALZU = 1 / 420, KANALKLAR = 0.11, KANALTRUEB = 0.55; // zu je Tag, klarer je Fahrt; ab hier trübe
const VONUNTEN = { ziel: 0.72, zuZiel: 0.34, rate: 0.3, zuRate: 0.6, frost: 1.5 }; // Kapillarwasser: Ziel als Anteil des Speichers, Tagesrate; was Schlamm davon nimmt; Frostschutz in °C
const schlammAn = () => !!REG.schlamm && !!KAN;
const kanalNeu = () => ({ y: 0, v: 0.35, m: 2 * REG.schlamm.fahrt }), kanalV = () => GARD.kanal || kanalNeu();
const sanKanal = (g) => { if (!schlammAn()) { delete g.kanal; return; } const v = g.kanal; if (!v || typeof v !== 'object') { delete g.kanal; return; } g.kanal = { y: Math.round(fin(v.y, 0, 2200, 0)), v: fin(v.v, 0, 1, 0.35), m: fin(v.m, 0, REG.schlamm.max, 0) }; };
// Verlauf eines Jahres: v[d] Verschlammung 0–1, m[d] Liter Schlamm am Ufer
const schlammJahr = (y = st.year) => {
  const S = REG.schlamm, k = kanalV(), v = new Float32Array(368), m = new Float32Array(368), rein = {}, raus = {}; let a = k.v, b = k.m; const zu = (o, d, l) => { o[d] = (o[d] || 0) + l; };
  ACTS.forEach((e) => { if ((e.y || Y0) !== y) return; if (e.t === 'schoepf') { zu(rein, e.d, S.fahrt); if (e.b === 'kanal') zu(raus, 'k' + e.d, 1); } else if (e.t === 'schlammweg') zu(raus, e.d, e.l || 0); else if (e.t === 'comp') { const q = BEDS.find((x) => x.id === e.b); if (q) zu(raus, e.d, compNeed(q)); } });
  for (let d = 1; d <= 367; d++) { a = Math.max(0, Math.min(1, a + KANALZU - KANALKLAR * (raus['k' + d] || 0))); b = Math.max(0, Math.min(S.max, b + (rein[d] || 0)) - (raus[d] || 0)); v[d] = a; m[d] = b; } v[0] = v[1]; m[0] = m[1];
  return { v, m };
};
const schlammSim = () => { const J = schlammJahr(), L = () => new Float32Array(368); return { raw: L(), mat: J.m, buy: 0, zu: J.v }; };
const kanalZu = (d) => (SIM && SIM.heap && SIM.heap.zu ? SIM.heap.zu[dI(d)] : 0);
const kanalWort = (d) => { const v = kanalZu(d); return v < 0.25 ? 'klar bis zum Grund' : v < KANALTRUEB ? 'gut befahrbar' : v < 0.8 ? 'trüb und flach' : 'fast zugewachsen'; };
// Wasser von unten: Der Boden saugt sich aus dem Kanal voll, bis etwa ziel · Speicher (mm). Nur Beete auf den Streifen
const kapillar = (w, cap, zu) => { const z = cap * (VONUNTEN.ziel - VONUNTEN.zuZiel * zu); return w >= z ? w : w + (z - w) * VONUNTEN.rate * (1 - VONUNTEN.zuRate * zu); };
const amKanal = (b) => { if (!KAN) return false; const q = landStueck(b.x, b.z, 0); return !!q && !q.ufer; };
const ZWECKLOS = () => '';
ZWECK.schlamm = { an: schlammAn, san: sanKanal, akt: ['schoepf'], zeile: ZWECKLOS, tag: () => {}, jahr: (y) => { const J = schlammJahr(y); GARD.kanal = { y: y + 1, v: +J.v[366].toFixed(3), m: Math.round(J.m[366]) }; } };
// Worte für den Dünger: Kompost oder Schlamm
const DUENGER = GIBT.kompost || !!REG.schlamm;
const DW = REG.schlamm ? { n: 'Schlamm', geben: 'Schlamm geben', liegt: 'Schlamm liegt', leer: 'Kein Schlamm mehr', leerS: 'Am Ufer liegt nicht genug Schlamm. Fahr mit dem Boot hinaus und schöpf neuen.', aus: 'vom Ufer', gab: 'Schlamm verteilt', schon: 'liegt schon frischer Schlamm', hilft: 'Schlamm hilft.', alle: 'In allen Beeten liegt schon frischer Schlamm.', wo: 'Schlamm am Ufer' }
  : { n: 'Kompost', geben: 'Kompost geben', liegt: 'Kompost liegt', leer: 'Haufen ist leer', leerS: 'Der Komposthaufen ist leer.', aus: 'aus dem Haufen', gab: 'Kompost gegeben', schon: 'liegt schon frischer Kompost', hilft: 'Kompost hilft.', alle: 'In allen Beeten liegt schon frischer Kompost.', wo: 'Kompost' };

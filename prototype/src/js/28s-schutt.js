// ---------- Schutt und alter Boden (New York, Phase 3): Regeln und Vorrat; Bedienung in 85z3-schutt.js, Bild in 67s-strasse.js ----------
// GARD.schutt = [{ x, z, n }]: Haufen, n = Schubkarren, die noch darin stecken. GARD.mat = { z: Ziegel, b: Bretter, y, d, n: Karren an diesem Tag }.
// REG.schutt = { karre: [Ziegel, Bretter] je Karre, tag: Karren am Tag von Hand }. REG.altboden = { ertrag, stoff, t }: Im gewachsenen Boden wächst alles
// schwächer, und Blatt- und Wurzelgemüse taugt dort nicht zum Essen. Hochbeete und Sonderformen haben eigene, saubere Erde. Ohne die Felder ändert sich nichts.
const SCHUTTMAX = 24, HOCHSOCKEL = [['frost', 1, 'Boden ebnen'], ['frost', 1, 'Kanten mauern'], ['any', 1, 'Erde und Mist einfüllen']];
const HOCHZIEGEL = 8, HOCHBRETT = 1; // je Meter Kante, gerundet; Spielwerte, so dass drei Karren ein Beet von 1,8 × 0,9 m ergeben
const schuttAn = () => !!REG.schutt, schuttListe = () => (Array.isArray(GARD.schutt) ? GARD.schutt : []);
const schuttRest = () => schuttListe().reduce((s, o) => s + o.n, 0), schuttR = (o) => 0.32 + 0.08 * o.n;
const matVon = () => GARD.mat || { z: 0, b: 0 };
const sanSchutt = (g) => {
  if (!schuttAn()) { delete g.schutt; delete g.mat; return; }
  g.schutt = (Array.isArray(g.schutt) ? g.schutt : []).filter((o) => o && Number.isFinite(o.x) && Number.isFinite(o.z) && o.n >= 1).slice(0, SCHUTTMAX).map((o) => ({ x: fin(o.x, -16, 16, 0), z: fin(o.z, -16, 16, 0), n: Math.round(fin(o.n, 1, 5, 1)) }));
  const m = g.mat; if (!m || typeof m !== 'object') { delete g.mat; return; }
  g.mat = { z: Math.round(fin(m.z, 0, 9999, 0)), b: Math.round(fin(m.b, 0, 999, 0)) }; if (m.n) Object.assign(g.mat, { y: Math.round(fin(m.y, 2000, 2200, 2026)), d: Math.round(fin(m.d, 1, 366, 1)), n: Math.round(fin(m.n, 1, 9, 1)) });
};
const schuttHeute = () => { const m = GARD.mat; return m && m.y === st.year && m.d === today() ? m.n : 0; };
const schuttFrei = () => schuttRest() > 0 && schuttHeute() < REG.schutt.tag;
// Was im alten Boden wächst, aber nicht auf den Teller soll: Blätter nehmen den Staub auf, Wurzeln stecken im Boden. Früchte und Samen bleiben sauber.
const NICHTESSBAR = kat('NICHTESSBAR', Object.fromEntries('SFENAJXbcCZLPDVKtsmáódngi'.split('').concat('ú').map((k) => [k, 1])));
const altBoden = (b) => !!REG.altboden && b.type === 'boden' && !b.form && !b.huelle;
const altF = (b, k) => (!altBoden(b) ? 1 : NICHTESSBAR[k] ? 0 : REG.altboden.ertrag);
// Was ein Hochbeet kostet: nach der Länge seiner Kante
const hochPreis = (nx, nz) => { const m = 2 * (nx + nz) * CELL; return { z: Math.round(m * HOCHZIEGEL), b: Math.max(1, Math.round(m * HOCHBRETT)) }; };
const hochReicht = (P) => matVon().z >= P.z && matVon().b >= P.b;
const matTxt = (P) => P.z + ' Ziegel und ' + P.b + (P.b === 1 ? ' Brett' : ' Bretter');
const karrenFehlt = (P) => { const [z, b] = REG.schutt.karre, m = matVon(); return Math.max(0, Math.ceil((P.z - m.z) / z), Math.ceil((P.b - m.b) / b)); };

// ---------- Frisches in der dunklen Zeit (Roadmap S4, Südisland): Regeln und Stand; Bedienung in 85za-kisten.js, Bild in 67z-kisten.js ----------
// REG.kisten = { n, t, von, bis: die dunkle Zeit, stufen: [[Kisten in einem Winter, wen das versorgt, ein Satz]], spar: [Kisten je 100 kWh], say }. Braucht REG.treibhaus.
// Was in der dunklen Zeit unter Glas reift, kommt frisch in Kisten für den Ort. Eine Kiste fasst je Kultur eine übliche Menge (nbMenge: 1 kg Tomaten, 300 g Salat, 100 g Kräuter), gemischt geht auch, höchstens FRISCH Tage nach der Ernte.
// Maß: Kisten je 100 kWh Lampenstrom, gezählt über die ganze dunkle Zeit. Grenze: die Lampenstunden am Tag. Wer sparsam ist, bekommt sie erweitert:
// Jede erreichte Marke in spar bringt SPARPLUS Lampenstunden am Tag, für immer. Fehlt etwas, bleibt nur eine Kiste leer, verloren geht nichts.
// GARD.kisten = { w: Winter (Jahr seines Beginns), n: Kisten, e: kWh, b: beste Zahl Kisten, m: bestes Maß, z: erreichte Marken, h: [Jahr, Tag, Anzahl] zuletzt gepackt }
const FRISCH = 7, SPARPLUS = 8, KISTEMIN = 8; // ab so vielen Kisten zählt das Maß
const LAMPKW = 0.067; // kW je m² Beet: 200 µmol je m² und s bei 3 µmol je Joule (gute LED-Lampen)
const kistenAn = () => !!REG.kisten && !!THAUS, kistenNeu = () => ({ w: 0, n: 0, e: 0, b: 0, m: 0, z: 0, h: null }), kistenV = () => GARD.kisten || (GARD.kisten = kistenNeu());
const sanKisten = (g) => {
  if (!REG.kisten) { delete g.kisten; return; } const v = g.kisten; if (!v || typeof v !== 'object') { delete g.kisten; return; }
  const z = (x, m) => Math.round(fin(x, 0, m, 0)), h = Array.isArray(v.h) && v.h.length === 3 ? [z(v.h[0], 2200), z(v.h[1], 366), z(v.h[2], 99)] : null;
  g.kisten = { w: z(v.w, 2200), n: z(v.n, 9999), e: fin(v.e, 0, 1e5, 0), b: Math.max(z(v.b, 9999), z(v.n, 9999)), m: fin(v.m, 0, 9999, 0), z: z(v.z, REG.kisten.spar.length), h };
};
const dunkel = (y, d) => (d >= REG.kisten.von ? y : d <= REG.kisten.bis ? y - 1 : null); // welcher Winter; null in der hellen Zeit
const kistenPlus = () => (kistenAn() && GARD.kisten ? SPARPLUS * GARD.kisten.z : 0); // zusätzliche Lampenstunden am Tag
const kistenMass100 = (V) => (V.e > 0.5 ? V.n / V.e * 100 : 0);
// Strom der Lampen eines Beets am Tag d in kWh
const lampKwh = (b, d) => { const s = thLicht().std[b.id]; return s ? s[dI(d)] * b.w * b.d * LAMPKW : 0; };
// Frisch und noch nicht verpackt: [[Eintrag im Korb, kg]]; x am Eintrag = schon verpackt
const frischDa = (d) => ownPicks().filter((p) => { const alt = (st.year - p.y) * 365 + d - p.d; return alt >= 0 && alt < FRISCH && dunkel(p.y, p.d) != null && essbar(p.k); }).map((p) => [p, p.kg - (p.x || 0)]).filter((e) => e[1] > 0.004);
const kistenFrei = (d) => Math.floor(frischDa(d).reduce((s, e) => s + e[1] / nbMenge(e[0].k), 0) + 0.001);
ZWECK.kisten = { an: kistenAn, san: sanKisten, akt: ['kiste'] };

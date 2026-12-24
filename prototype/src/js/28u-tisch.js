// ---------- Der Tisch am Zaun (Roadmap S4): Regeln und Stand; Bedienung in 85z6-tisch.js, Bild in 67u-tisch.js ----------
// Zweck der Ernte: Was der Garten hergibt, kommt gekocht oder frisch auf einen Tisch am Zaun, und der Block isst mit. Kein Geld, und nie ein Verlust:
// Steht nichts da, passiert nichts. Maß: Teller in einem Gartenjahr (REG.tisch.stufen). Grenze: Der Tisch fasst nur so viel, und am Tag kommen nur so viele
// Leute, wie davon wissen. Mehr werden es durch Freunde, durch Abwechslung und einen größeren Tisch. Wer satt ist, packt mit an (Hände).
// GARD.tisch = { s: Größe 1–3, L: [[Zutat oder 'r:Rezept', Teller]], j: { Jahr: gegessene Teller }, h: helfende Hände, r: Teller bis zur nächsten Hand }.
// GARD.koch = { Rezept: wie oft gekocht }. Mengen sind Spielwerte: 250 g sind ein Teller, gekocht reicht dasselbe doppelt so weit.
const TISCHG = [null, { n: 'Klapptisch', voll: 14, l: 1.1, mat: { z: 0, b: 4 }, h: 0, tage: 1 }, { n: 'Langer Tisch', voll: 24, l: 1.6, mat: { z: 0, b: 10 }, h: 1, tage: 2 }, { n: 'Straßenküche', voll: 40, l: 2.1, mat: { z: 16, b: 14 }, h: 3, tage: 3 }];
const TELLERKG = 0.25, HANDTELLER = 25, HANDMAX = 6;
const WUERZE = kat('WUERZE', Object.fromEntries([...'bZJXctsroiéúñù'].map((k) => [k, 1]))); // würzt ein Gericht, macht allein aber niemanden satt
const tischAn = () => !!REG.tisch && !!STR, tischDa = () => (tischAn() && GARD.tisch) || null, tischG = () => TISCHG[tischDa() ? GARD.tisch.s : 0];
const sanTisch = (g) => {
  if (!REG.tisch) { delete g.tisch; delete g.koch; return; }
  const t = g.tisch; if (!t || typeof t !== 'object' || !TISCHG[t.s]) delete g.tisch; else {
    const j = {}; Object.keys(t.j && typeof t.j === 'object' ? t.j : {}).forEach((y) => { if (+y >= 1000 && +y <= 2200) j[+y] = Math.round(fin(t.j[y], 0, 1e5, 0)); });
    let frei = TISCHG[t.s].voll; const L = (Array.isArray(t.L) ? t.L : []).filter((e) => Array.isArray(e) && essbar(e[0]) && e[1] >= 1).map(([k, n]) => { const m = Math.min(frei, Math.round(fin(n, 1, 99, 1))); frei -= m; return [k, m]; }).filter((e) => e[1] > 0);
    g.tisch = { s: t.s, L, j, h: Math.round(fin(t.h, 0, HANDMAX, 0)), r: Math.round(fin(t.r, 0, HANDTELLER - 1, 0)) };
  }
  const k = {}; Object.keys(g.koch && typeof g.koch === 'object' ? g.koch : {}).forEach((id) => { if ((REG.recipes || []).some((r) => r[0] === id) && +g.koch[id] >= 1) k[id] = Math.round(fin(g.koch[id], 1, 999, 1)); });
  if (Object.keys(k).length) g.koch = k; else delete g.koch;
};
ZWECK.tisch = { an: () => tischAn(), san: sanTisch, akt: ['decken'], zeile: () => tischZeile(), tasks: (d) => tischTasks(d), tun: () => tischTun(), tag: (d) => tischTag(d), karte: (run) => [REG.tisch.n, tischDa() ? tischG().n + ', Platz für ' + tischG().voll + ' Teller. Hier decken und vergrößern' : 'Ernte und Gekochtes für den ganzen Block', run(() => tischDialog())] };
const essbar = (k) => typeof k === 'string' && (k.slice(0, 2) === 'r:' ? (REG.recipes || []).some((r) => r[0] === k.slice(2)) : k.slice(0, 2) === 'n:' ? !!NWARE[k.slice(2)] : k.slice(0, 2) === 'h:' ? !!haltDef(k.slice(2)) : !!(CROP[k] || NM2[k]));
const tischVoll = () => GARD.tisch.L.reduce((s, e) => s + e[1], 0), tischFrei = () => TISCHG[GARD.tisch.s].voll - tischVoll();
const tellerJahr = (y = st.year) => (tischDa() && GARD.tisch.j[y]) || 0, tellerBest = () => (tischDa() ? Math.max(0, ...Object.values(GARD.tisch.j)) : 0);
// Wie weit der Garten reicht: Stufe nach dem besten Jahr. Einmal erreicht, bleibt sie
const blockStufe = () => REG.tisch.stufen.filter((e) => tellerBest() >= e[0]).length;
// So viele Leute kommen am Tag: zwei immer, dazu jeder beschenkte Nachbar und jedes verschiedene Gericht (höchstens vier); bei starkem Regen halb so viele
const tischLeute = (d) => { const n = 2 + nbListe().filter((q) => nbSt(q.id).f > 0).length + Math.min(4, GARD.tisch.L.length); return WX.rain[dI(d)] > 6 ? Math.ceil(n / 2) : n; };

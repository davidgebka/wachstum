// ---------- Islandpferde antippen (Bild und Verhalten: 67g-pferde.js) ----------
// Antippen: Das Pferd kommt an den Zaun zum Hof, schnaubt, lässt sich kraulen und nimmt einmal am Tag eine Möhre
const pferdHer = (P) => { const W = pferdWeide(), x = W.x1 - 0.75, z = Math.max(W.hof + 0.9, Math.min(W.z1 - 0.9, P.z)); P.zaun = true; P.next = performance.now() + 30000; if (REDUCE || !pferdFrei(P.x, P.z, x, z)) { if (!REDUCE) return pferdGeh(P, [W.x0 + 2.6, Math.min(W.z1 - 1, W.hof + 2.6)], 'geh', 'steh'); P.x = x; P.z = z; P.h = Math.PI / 2; } else { pferdGeh(P, [x, z], 'geh', 'steh'); P.dh = Math.PI / 2; } };
const pferdSchnaub = () => { if (!st.sound || !AC || !AMB) return; tonFolge([[95, 70, 0.05, 'sawtooth', 0.35], [88, 64, 0.05, 'sawtooth', 0.45], [82, 60, 0.06, 'sawtooth', 0.4], [74, 52, 0.09, 'sawtooth', 0.25]]); };
let pferdMoehre = -1;
PFERDE.forEach((C, i) => OBJX.push({ k: 'pferd' + i, lebt: 1, mesh: () => (pferdL[i] && pferdAn() && pferdL[i].m.visible ? pferdL[i].m : null),
  auf: () => { tierEntdeckt('islandpferd'); pferdSchnaub(); if (!st.watch) pferdHer(pferdL[i]); },
  def: () => { const h = tagNr(st.year, today()), P = pferdL[i] || {}; return { t: C.n + ', Islandpferd', i: C.farbe + '. ' + C.n + ' ' + (PFTUT[P.zaun && P.ziel ? 'zaun' : P.tut || 'steh']).replace('steht am Zaun', P.ziel ? 'kommt an den Zaun' : 'steht am Zaun') + '. Die Herde gehört zum Nachbarhof.',
    a: [['kraul', 'Stirn kraulen', true], ['moehre', 'Möhre geben', pferdMoehre !== h, 'Heute gab es schon eine.'], ['buch', 'Im Gartenbuch ansehen', true]] }; },
  run: (a) => {
    const P = pferdL[i], W = pferdWeide(), h = tagNr(st.year, today()); if (a === 'buch') { objClose(); naturBuch('tiere', 'tier:islandpferd'); return; }
    const z = Math.max(W.hof + 0.9, Math.min(W.z1 - 0.9, P.z)), hin = (pose, line) => { if (isCozy() && chr.visible) figDo({ x: W.x1 + 0.55, z }, pose, line, heart, 'pferd'); }; objClose(); pferdHer(P); P.herz = [performance.now() + 2600, 3];
    if (a === 'kraul') { hin('reach', sayV('nt_streicheln', C.n)); toast(C.n + ' schnaubt leise und hält still.'); return; }
    if (a === 'moehre') { if (pferdMoehre === h) return; pferdMoehre = h; hin('reach', sayV('nt_runde')); toast(C.n + ' nimmt die Möhre ganz vorsichtig mit den Lippen.'); return; }
  } }));

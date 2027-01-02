// ---------- Gemeinschaftsgarten: Leute aus dem Viertel helfen mit (REG.besuch.helfer, New York) ----------
// Sie kommen durchs Tor, arbeiten an ein paar Stellen und gehen wieder. Nur Bild: Was wirklich im Beet geschieht, entscheidet weiter, wer spielt.
// Wie viele da sind, hängt von Wetter, Woche und Zahl der Beete ab. In Gärten ohne das Feld bleibt man für sich.
const MITHELFER = [], MITHNEXT = { t: 0 };
const hilftGerade = (q) => MITHELFER.some((H) => H.st && H.p.nb === q);
const mithSoll = (d) => {
  const n = REG.besuch.helfer || 0; if (!n || WX.rain[dI(d)] >= 4 || WX.tmax[dI(d)] < 6) return 0; const r = zaunLos(Math.floor(tagNr(st.year, d) / 4) + 5000);
  return Math.min(WX.tmax[dI(d)] < 13 ? 1 : n, 1 + Math.floor(BEDS.length / 2), 1 + Math.floor(r() * n));
};
// Arbeitsplätze: [x, z, wohin man schaut, Haltungen, belegt von]; Schutt zuerst, solange welcher liegt
const mithOrte = () => {
  const O = []; BEDS.forEach((b) => [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([a, c]) => O.push({ id: 'b' + b.id, x: b.x + a * (b.w / 2 + 0.26), z: b.z + c * (b.d / 2 + 0.26), look: b, pose: ['kneel', 'kneel', 'water', 'rake'] })));
  GARD.trees.forEach((q) => O.push({ id: 't' + q.id, x: q.x + 0.5, z: q.z + 0.5, look: q, pose: ['water', 'rake'] })); schuttListe().forEach((q, i) => O.push({ id: 's' + i, x: q.x, z: q.z + 0.6, look: q, pose: ['dig', 'dig', 'kneel'] })); if (GARD.heap) O.push({ id: 'k', x: GARD.heap.x, z: GARD.heap.z + 0.85, look: GARD.heap, pose: ['dig'] });
  return O;
};
const mithWeg = (H) => { H.st = ''; H.ort = null; if (H.m) H.m.visible = false; if (H.p) Object.values(H.p.tex).forEach((x) => x.dispose()); H.p = null; };
// Weg zur nächsten Stelle; ohne Stelle (oder wenn Schluss ist) zurück zum Tor
const mithWeiter = (H, schluss) => {
  buildGrid(); const A = ggAussen(), v = nearestFree(H.x, H.z); H.ort = null; H.st = 'geh';
  if (!schluss && H.n > 0) {
    const frei = mithOrte().filter((o) => o.id !== H.war && !MITHELFER.some((q) => q !== H && q.st && q.ort && q.ort.id === o.id) && Math.hypot(o.x - FIG.x, o.z - FIG.z) > 0.9);
    for (let i = 0; i < 3 && frei.length; i++) {
      const o = frei.splice(Math.floor(Math.random() * frei.length), 1)[0], c = nearestFree(o.x, o.z), [cx, cz] = gPos(c); if (Math.hypot(cx - o.x, cz - o.z) > 0.5) continue;
      const w = astar(v, c); if (w) { H.ort = o; H.war = o.id; H.n--; H.pose = wahl(o.pose); H.p.tool = H.pose === 'dig' ? 'spaten' : undefined; H.P = w; H.P[w.length - 1] = [cx, cz, o.look]; return; }
    }
  }
  const r = astar(v, nearestFree(...A[A.length - 1])); H.n = 0; H.P = (r || []).concat(A.slice().reverse());
};
const mithNeu = (t) => {
  const A = ggAussen(); if (!A) return; let H = MITHELFER.find((q) => !q.st); if (!H) { H = { m: mkFlat(1, 1) }; MITHELFER.push(H); }
  const e = ereigAn('besuch') /* wer am Fenster sitzt, bleibt dort */, L = nbListe().filter((q) => nbDa(q) && q.fenster == null && !hilftGerade(q) && !(e && e.q === q.id) && !PASSANT.L.some((p) => p.da && p.nb === q) && !STOOP.L.some((p) => p.da && p.nb === q)), nb = L.length && Math.random() < 0.4 ? wahl(L) : null;
  H.p = { tex: {}, nb, bas: nb ? nbChr(nb) : passantChr(Math.random), tag: -1 }; H.gr = nb ? (nb.klein ? 0.76 : 0.98) : Math.random() < 0.2 ? 0.74 : 0.94 + Math.random() * 0.1;
  buildGrid(); const q = gPos(nearestFree(...A[A.length - 1])); Object.assign(H, { x: q[0], z: q[1], walk: 0, dir: 0, n: 3 + Math.floor(Math.random() * 3), war: '', ruf: t + 4000 + Math.random() * 20000 }); mithWeiter(H); H.P.unshift(...A); [H.x, H.z] = A[0];
};
const mithRuf = (H) => ruf(H.m, wahl(H.p.nb ? H.p.nb.say.gruss : REG.besuch.say), 4200);
const mithTick = (t, dt) => {
  if (!REG.besuch.helfer) return; const an = !st.roots && eveL < 0.1 && isCozy() && st.tut == null && st.lvl === 'garden' && !REDUCE && !festHeute() && !festTafel(); if (!an) { MITHELFER.forEach((H) => H.st && mithWeg(H)); return; }
  const d = Math.floor(st.day), soll = BEDS.length && !(wxNow && wxNow.rain > 0.6) ? mithSoll(d) : 0, da = MITHELFER.filter((H) => H.st);
  if (st.speed < 1 && t > MITHNEXT.t) { if (da.length < soll) mithNeu(t); MITHNEXT.t = t + 5000 + Math.random() * 9000; }
  MITHELFER.forEach((H) => {
    if (!H.st) return; if (GARTENGAST.st && GARTENGAST.p.nb === H.p.nb) { mithWeg(H); return; }
    const tag = st.year * 400 + d; if (H.p.tag !== tag) { H.p.tag = tag; const neu = passantKleid(H.p); if (JSON.stringify(neu) !== H.p.key) { H.p.key = JSON.stringify(neu); H.p.ch = neu; Object.values(H.p.tex).forEach((x) => x.dispose()); H.p.tex = {}; } }
    if (H.st === 'tut' && (t > H.bis || !soll)) mithWeiter(H, !soll);
    if (H.st === 'geh' && st.speed < 1) { const q = gastGeh(H, 0.8 * dt); if (q) { H.st = 'tut'; H.bis = t + 7000 + Math.random() * 9000; H.dir = Math.atan2(q.x - H.x, q.z - H.z); } else if (!H.P.length) { mithWeg(H); return; } }
    gastBild(H, t, H.st === 'geh' ? 'walk' : H.p.ch.hold ? 'idle' : H.pose, H.gr);
    if (t > H.ruf && H.m.visible) { mithRuf(H); H.ruf = t + 30000 + Math.random() * 30000; }
  });
};
[0, 1, 2, 3].forEach((i) => OBJX.push({ k: 'mithilfe' + i, mesh: () => { const H = MITHELFER[i]; return H && H.st && H.m.visible ? H.m : null; }, def: () => null, tipp: () => { const H = MITHELFER[i]; if (H.p.nb) nbDialog(H.p.nb.id); else mithRuf(H); return true; } }));

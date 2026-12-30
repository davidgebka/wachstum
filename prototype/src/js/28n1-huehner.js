// ---------- Hühner ----------
// Legen richtet sich nach dem Tageslicht (voll ab etwa 14 Stunden), im Herbst ruht es während der Mauser sechs bis acht Wochen.
// Ein Jahr bringt so rund 180 bis 200 Eier je Huhn. Mistmenge, Scharrschaden und Wirkung auf Schnecken sind geschätzt.
const HUHN = { hof: 1.25, mauser: [250, 300], schnecke: [0.62, 0.85], scharr: 0.04, putz: [3, 45, 0.35], fuchs: 0.12, nest: 6 };
NWARE.ei = { n: 'Eier', e: 'Ei', art: 'huhn', z: (n) => n + (n === 1 ? ' Ei' : ' Eier') };
NZIEL.push(['nt_huhn', 'Gackern im Garten', 'Hühner sind eingezogen', 'huhn'], ['nt_w_ei', 'Frühstücksei', 'Die ersten Eier aus dem Nest geholt', 'huhn'], ['nt_ei100', 'Eierkorb', 'Hundert Eier in einem Jahr', 'huhn'], ['nt_putz', 'Fleißige Scharrer', 'Hühner haben ein abgeerntetes Beet aufgeräumt', 'huhn']);
NUTZ.huhn = {
  n: 'Hühner', ein: 'Huhn', jahr: 1, mass: [2, 1.8, 5, 4], start: [2.6, 2.2], zahl: [3, 6], stall: [1.05, 0.85], mist: [0.12, 0.09],
  platz: (o) => Math.max(3, Math.min(6, Math.floor(o.b * o.t / HUHN.hof))),
  schritte: [['any', 2, 'Stall zimmern'], ['frost', 1, 'Pfosten setzen'], ['any', 1, 'Zaun spannen, Nest einstreuen']],
  sim(o, P) {
    const F = () => new Float32Array(368), ei = F(), da = F(), geholt = F(), schreck = F(), besuch = [], r = nutzRnd(1), n = o.tiere.length, frei = nutzSchalter('nfrei', 'huhn'), enge = n > NUTZ.huhn.platz(o) ? 0.8 : 1, leg = nutzDef('huhn').leg || 1;
    let nest = [], sch = 0;
    for (let d = 1; d <= 366; d++) {
      const zahl = o.tiere.map(() => r()), nacht = r(); if (d < P.an) continue;
      // offene Klappe: Nach der letzten Runde schließt sie noch vier Abende, danach steht sie nachts auf
      if (P.lucke[d] > RUNDE.satt && d <= P.heute && nacht < HUHN.fuchs && !(besuch.length && d - besuch[besuch.length - 1] < 14)) { besuch.push(d); sch = 6; }
      const L = taglicht(d), licht = 0.1 + 0.78 * Math.max(0, Math.min(1, (L - 8.5) / 5.5)), mau = d >= HUHN.mauser[0] && d <= HUHN.mauser[1] ? 0.25 : 1, heiss = WX.tmax[d] > 32 ? 0.75 : 1;
      const p = licht * mau * heiss * P.satt[d] * (sch > 3 ? 0 : sch > 0 ? 0.5 : 1) * enge * (frei[d] ? 1.05 : 1) * leg;
      zahl.forEach((v, i) => { const alt = st.year - o.tiere[i].y; if (v < p * (alt > 2 ? 0.7 : alt > 1 ? 0.86 : 1)) ei[d]++; });
      schreck[d] = sch / 6; if (sch) sch--;
      nest.push(ei[d]); if (nest.length > HUHN.nest) nest.shift(); da[d] = nest.reduce((s, v) => s + v, 0); // was länger liegt, wird angepickt
      if (P.runde[d]) { geholt[d] = da[d]; da[d] = 0; nest = []; }
    }
    return { pflege: P, ei, schreck, besuch, frei, waren: { ei: { da, geholt } } };
  },
  // Freilauf: Sie holen Schnecken, scharren aber in jungen Beeten ohne Zaun. Aufräumen: drei Tage in einem abgeernteten Beet.
  wirk(o, W) {
    const frei = nutzSchalter('nfrei', 'huhn'), an = o.y === st.year ? o.d : 0, r = nutzRnd(2), weg = new Set(nutzTage('nhusch', 'huhn')), pu = {};
    actsOf('nputz', null, st.year).forEach((e) => { (pu[e.b] = pu[e.b] || []).push(e.d); });
    W.schnecken((b, d) => (d >= an && frei[d] ? HUHN.schnecke[b.schutz ? 1 : 0] : 1) * ((pu[b.id] || []).some((q) => d >= q && d < q + HUHN.putz[1]) ? HUHN.putz[2] : 1));
    for (let d = 1; d <= 366; d++) BEDS.forEach((b) => {
      const v = r(), w = r(); if (d < an || !frei[d] || b.schutz || !bedKann(b, 'schutz') || weg.has(d) || WX.rain[d] >= 4 || WX.tmax[d] < 1 || v > HUHN.scharr) return;
      const J = b.cells.filter((c) => { const p = phaseOf(c, d); return p && !isPerennial(p.k) && d - p.a < 30; }), A = J.length ? J : b.cells.filter((c) => { const p = phaseOf(c, d); return p && (SLUG[p.k] || 0) >= 0.6; }); if (!A.length) return;
      W.schaden(A[Math.floor(w * A.length)], d, J.length ? 0.3 : 0.12, 'huhn');
    });
  }
};
const huhnFrei = (d) => !!(SIM && SIM.nutz && SIM.nutz.huhn && SIM.nutz.huhn.frei[dI(d)]);
// Beet zum Aufräumen: ohne Pflanzen, die noch stehen
const putzBeete = (d) => BEDS.filter((b) => bedKann(b, 'nputz') && !b.cells.some((c) => phaseOf(c, d)));
const putzJetzt = (d) => { const e = ACTS.filter((q) => q.t === 'nputz' && (q.y || Y0) === st.year && d >= q.d && d < q.d + HUHN.putz[0]).pop(); return e ? BEDS.find((b) => b.id === e.b) || null : null; };

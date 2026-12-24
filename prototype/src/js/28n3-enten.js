// ---------- Laufenten ----------
// Die besten Schneckenjäger: Sie scharren kaum, brauchen aber Wasser in der Nähe (Teich oder Bach). Die Figur führt den Trupp in ein Beet, dort suchen sie zwei Stunden lang.
// Laufenten legen etwa 100 bis 180 Eier im Jahr. Nasse Beete zertreten sie, junger Salat schmeckt ihnen. Wirkung auf Schnecken und Schäden sind geschätzt.
const ENTE = { hof: 1.1, weit: 5, garten: 0.7, beet: [0.15, 12], nest: 5, nass: 5 };
NWARE.entenei = { n: 'Enteneier', e: 'Entenei', art: 'ente', z: (n) => n + (n === 1 ? ' Entenei' : ' Enteneier') };
NZIEL.push(['nt_ente', 'Watschelparade', 'Laufenten sind eingezogen', 'ente'], ['nt_fuehr', 'Im Gänsemarsch', 'Die Enten in ein Beet geführt', 'ente'], ['nt_schneck', 'Schneckenpolizei', 'Die Enten waren in einem Jahr zehnmal in den Beeten', 'ente']);
// Wasser für die Enten: nächster Punkt am Teich oder Bach
const entenWasser = (x, z) => {
  const L = []; if (GARD.pond) { const [w, d] = pondWD(), p = GARD.pond; L.push({ x: p.x, z: p.z, rx: w / 2 - 0.25, rz: d / 2 - 0.2, art: 'teich', n: Math.max(0, Math.hypot(Math.max(0, Math.abs(x - p.x) - w / 2), Math.max(0, Math.abs(z - p.z) - d / 2))) }); }
  if (GEL.bach) L.push({ x: bachX(z), z, rx: 0.12, rz: 0.9, art: 'bach', n: Math.max(0, Math.abs(x - bachX(z)) - BACHB) }); return L.sort((a, b) => a.n - b.n)[0] || null;
};
const entenSalat = kat('entenSalat', { S: 1, E: 1, F: 0.6, K: 0.5 }); // was sie jung anknabbern
NUTZ.ente = {
  n: 'Laufenten', ein: 'Ente', jahr: 2, mass: [1.8, 1.6, 4, 3.4], start: [2.2, 2], zahl: [2, 5, 3], stall: [0.95, 0.75], mist: [0.14, 0.06],
  platz: (o) => Math.max(2, Math.min(5, Math.floor(o.b * o.t / ENTE.hof))),
  schritte: [['any', 1, 'Entenhaus zimmern'], ['frost', 1, 'Pfosten setzen'], ['any', 1, 'Zaun spannen, Badewanne füllen']],
  braucht: () => (GARD.pond || GEL.bach ? '' : 'braucht einen Teich im Garten'),
  platzOk: (x, z, b, t) => { const w = entenWasser(x, z); return !!w && w.n < ENTE.weit; },
  sim(o, P) {
    const F = () => new Float32Array(368), ei = F(), da = F(), geholt = F(), r = nutzRnd(5), leg = nutzDef('ente').leg || 1, enge = o.tiere.length > NUTZ.ente.platz(o) ? 0.8 : 1; let nest = [];
    for (let d = 1; d <= 366; d++) {
      const zahl = o.tiere.map(() => r()); if (d < P.an) continue;
      const p = 0.85 * Math.max(0, Math.min(1, (taglicht(d) - 9.8) / 3)) * (d > 215 && d < 345 ? 0.12 : 1) * P.satt[d] * enge * leg; // ab August mausern sie und legen bis zum Winter kaum
      zahl.forEach((v, i) => { if (v < p * (st.year - o.tiere[i].y > 2 ? 0.75 : 1)) ei[d]++; });
      nest.push(ei[d]); if (nest.length > ENTE.nest) nest.shift(); da[d] = nest.reduce((s, v) => s + v, 0); if (P.runde[d]) { geholt[d] = da[d]; da[d] = 0; nest = []; }
    }
    return { pflege: P, ei, waren: { entenei: { da, geholt } } };
  },
  wirk(o, W) {
    const an = o.y === st.year ? o.d : 0, r = nutzRnd(6), im = {}; actsOf('nfuehr', null, st.year).forEach((e) => { (im[e.b] = im[e.b] || []).push(e.d); });
    W.schnecken((b, d) => (d >= an ? ENTE.garten : 1) * ((im[b.id] || []).some((q) => d >= q && d < q + ENTE.beet[1]) ? ENTE.beet[0] : 1));
    BEDS.forEach((b) => (im[b.id] || []).forEach((d) => { const v = r(), nass = WX.rain[d] + WX.rain[Math.max(1, d - 1)] * 0.5 >= ENTE.nass;
      const J = b.cells.filter((c) => { const p = phaseOf(c, d); return p && !isPerennial(p.k) && d - p.a < 35 && (nass || entenSalat[p.k]); }); if (J.length && (nass || v < 0.6)) W.schaden(J[Math.floor(v * 7.3 * J.length) % J.length], d, nass ? 0.22 : 0.15, 'ente'); }));
  }
};
// In welchem Beet sind sie heute?
const entenBeet = (d) => { const e = ACTS.filter((q) => q.t === 'nfuehr' && (q.y || Y0) === st.year && q.d === d).pop(); return e ? BEDS.find((b) => b.id === e.b) || null : null; };
const entenWarum = (b, d) => { if (!bedKann(b, 'nfuehr')) return 'Hier gibt es keine Schnecken.'; if (d < 60 || d > 325 || WX.tmax[dI(d)] < 3) return 'Es ist zu kalt für Schnecken.'; if (WX.rain[dI(d)] + WX.rain[dI(d - 1)] * 0.5 >= ENTE.nass) return 'Der Boden ist nass: Sie zertreten ihn.'; const n = b.cells.filter((c) => { const p = phaseOf(c, d); return p && entenSalat[p.k] && d - p.a < 35; }).length; return n ? 'Hier steht junger Salat oder Kohl: Den knabbern sie an.' : ''; };

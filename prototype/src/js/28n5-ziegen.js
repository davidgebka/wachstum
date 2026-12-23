// ---------- Ziegen ----------
// Zwei Ziegen auf der Terrasse. Milch gibt es von März bis Oktober mit dem Höhepunkt im Frühling; gute Milchziegen geben 2,5 bis 3 l am Tag, kleine Landrassen weniger.
// Aus fünf Litern wird rund ein halbes Kilo Käse (9 bis 10 l je kg). Ausreißer kommen vor, vor allem wenn lange niemand nach dem Tor geschaut hat.
const ZIEGE = { melk: [62, 300], gipfel: 112, liter: 1.6, kaese: [5, 0.5], reif: [30, 0.4], haelt: 3, aus: [0.06, 0.008], bleibt: 2, land: 0.5 };
NWARE.milch = { n: 'Ziegenmilch', e: 'Milch', art: 'ziege', rest: 1, z: (n) => kg(n) + ' l Ziegenmilch' };
NWARE.kaese = { n: 'Frischer Ziegenkäse', e: 'Käse', art: 'ziege', rest: 1, z: (n) => kg(n) + ' kg frischer Ziegenkäse' };
NWARE.reif = { n: 'Reifer Ziegenkäse', e: 'Käse', art: 'ziege', z: (n) => kg(n) + ' kg reifer Ziegenkäse' };
NZIEL.push(['nt_ziege', 'Meckern erlaubt', 'Ziegen sind auf der Terrasse eingezogen', 'ziege'], ['nt_w_kaese', 'Käserei', 'Den ersten Ziegenkäse gemacht', 'ziege'], ['nt_w_reif', 'Geduld zahlt sich aus', 'Ein Käse ist dreißig Tage gereift', 'ziege'], ['nt_lock', 'Komm, Ziege, komm!', 'Eine ausgerissene Ziege zurückgelockt', 'ziege']);
// Ausreißer dieses Jahres: [Tag, wieder da]; nur für Tage, die schon waren
const ziegeAus = (o, P) => { const r = nutzRnd(8), L = [], lock = nutzTage('nlock', 'ziege'); for (let d = 1; d <= 366; d++) { const v = r(); if (d < P.an + 6 || d > P.heute || WX.rain[d] > 6 || (L.length && d - L[L.length - 1][0] < 20) || v > ZIEGE.aus[P.lucke[d] >= 3 ? 0 : 1]) continue; const z = lock.find((q) => q >= d && q < d + ZIEGE.bleibt); L.push([d, z != null ? z : d + ZIEGE.bleibt]); } return L; };
NUTZ.ziege = {
  n: 'Ziegen', ein: 'Ziege', jahr: 2, mass: [2, 1.8, 4.6, 4], start: [2.6, 2.2], zahl: [2, 3, 2], stall: [1.15, 0.85], mist: [0.16, 0.14],
  platz: (o) => Math.max(2, Math.min(3, Math.floor(o.b * o.t / 2))),
  schritte: [['frost', 2, 'Unterstand aus Stein mauern'], ['any', 1, 'Dach decken'], ['frost', 1, 'Zaun und Tor setzen']],
  sim(o, P) {
    const F = () => new Float32Array(368), mi = F(), da = F(), m = F(), k = F(), rf = F(), kaes = new Set(nutzTage('nkaese', 'ziege')), n = o.tiere.length, lg = nutzDef('ziege').milch || 1; let vor = [], roh = 0;
    for (let d = 1; d <= 366; d++) {
      if (d >= P.an) { const [a, e] = ZIEGE.melk, c = d < a || d > e ? 0 : d < ZIEGE.gipfel ? 0.45 + 0.55 * (d - a) / (ZIEGE.gipfel - a) : Math.max(0.12, 1 - 0.8 * (d - ZIEGE.gipfel) / (e - ZIEGE.gipfel)); mi[d] = n * ZIEGE.liter * c * P.satt[d] * (WX.tmax[d] > 31 ? 0.85 : 1) * lg; }
      roh = Math.min(roh + mi[d], (mi[d] + mi[Math.max(1, d - 1)])); da[d] = roh; let s = vor.reduce((x, q) => x + q[1], 0);
      const alt = vor.filter((q) => d - q[0] >= ZIEGE.haelt); if (alt.length) { m[d] -= alt.reduce((x, q) => x + q[1], 0); vor = vor.filter((q) => d - q[0] < ZIEGE.haelt); s += m[d]; } // sauer geworden
      if (P.runde[d] && roh > 0) { m[d] += roh; vor.push([d, roh]); s += roh; roh = 0; da[d] = 0; }
      if (kaes.has(d) && s >= ZIEGE.kaese[0] - 0.01) { let w = ZIEGE.kaese[0]; m[d] -= w; vor.forEach((q) => { const x = Math.min(q[1], w); q[1] -= x; w -= x; }); k[d] += ZIEGE.kaese[1]; if (d + ZIEGE.reif[0] <= 366) { k[d + ZIEGE.reif[0]] -= ZIEGE.kaese[1]; rf[d + ZIEGE.reif[0]] += ZIEGE.reif[1]; } }
    }
    return { pflege: P, milch: mi, aus: ziegeAus(o, P), waren: { milch: { da, geholt: m }, kaese: { da: F(), geholt: k }, reif: { da: F(), geholt: rf } } };
  },
  wirk(o, W) {
    const r = nutzRnd(9), P = nutzPflege(o);
    ziegeAus(o, P).forEach(([a, z]) => { const v = r(), u = r(), B = BEDS.filter((b) => !b.schutz && b.cells.some((c) => phaseOf(c, a))); if (!B.length) return; const lieb = B.filter((b) => b.cells.some((c) => { const p = phaseOf(c, a); return p && (p.k === 'Y' || p.k === 'S'); })), b = (lieb.length ? lieb : B)[Math.floor(v * (lieb.length || B.length))];
      for (let d = a; d <= Math.min(z, a + ZIEGE.bleibt - 1); d++) { const C = b.cells.filter((c) => phaseOf(c, d)); if (C.length) W.schaden(C[Math.floor(((u + (d - a) * 0.37) % 1) * C.length)], d, z === a ? 0.12 : 0.3, 'ziege'); } });
  },
  kalender: () => { const L = []; for (let d = ZIEGE.melk[0] + 6; d <= 285; d += 6) L.push([d, 'nkaese', d - 5, d]); return L; }
};
const ziegeWeg = (d) => { const E = SIM && SIM.nutz && SIM.nutz.ziege; return !!E && E.aus.some(([a, z]) => d >= a && d < z); };

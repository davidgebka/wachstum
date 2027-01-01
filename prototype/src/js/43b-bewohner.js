// ---------- Bewohner (E49, L6): wer im Garten ein Zuhause hat ----------
// Jedes Tier zieht ein, wenn man ihm etwas lässt. Ohne Zuhause schaut es nur ab und zu vorbei.
// heim(d): { x, z, t: wo } oder null; hilft: wem es nützt; frei: was fehlt. st.wohnt = { id: [Jahr, Tag] } merkt den Einzug. Gerechnet wird hier nichts, das machen Teich, Nistkasten, Igel und wilde Ecke selbst.
const heimWild = (a, d) => { const M = wildAlter(st.year, d) >= a && wildMitte(); return M ? { x: M.x, z: M.z, t: REG.wildnis.wo } : null; };
const heimTeich = () => { const p = teiche()[0]; return p ? { x: p.x + 0.4, z: p.z + 0.5, t: 'am Teich' } : null; };
const heimHecke = (d, nur) => { const H = (GARD.hedges || []).find((h) => (!nur || h.k === nur) && hedgeH(h, st.year, d) >= (h.k === 'tot' ? 0.6 : 1)); if (!H) return null; const g = hedgeSeg(H.s), x = (g.ax + g.bx) / 2, z = (g.az + g.bz) / 2; return { x: x - Math.sign(x) * (g.dir === 'z' ? 0.5 : 0), z: z - Math.sign(z + 0.2) * (g.dir === 'x' ? 0.5 : 0), t: H.k === 'tot' ? 'in der Totholzhecke' : 'in der Hecke' }; };
const heimBluete = () => { let b = null, m = 1; BEDS.forEach((q) => { const n = q.cells.filter((c) => c.plan.some((p) => PERBL[p.k] || BLUMEN[p.k])).length; if (n > m) { m = n; b = q; } }); return b ? { x: b.x, z: b.z, t: 'zwischen den Blüten' } : null; };
const heimLaub = (d) => { const h = hogHome(); return h ? { x: h.x, z: h.z, t: h.t } : null; };
// Ein Obstbaum von über zwanzig Jahren hat Höhlen
const HOEHLE = 20, hoehleBaum = () => GARD.trees.find((t) => t.s.age >= HOEHLE) || null;
const gibtTier = (id) => Array.isArray(REG.tiere) && REG.tiere.includes(id);
const BEWOHNER = [
  { id: 'meise', da: () => GIBT.nest || GIBT.hecken || GIBT.baeume, n: () => roleName('laus'), pic: null, hilft: 'holt Läuse und Raupen von Beeten und Bäumen', frei: 'Nistkasten, Hecke oder ein alter Obstbaum', heim: (d) => { const t = nestTree(), h = hoehleBaum(); return titsOn() ? { x: t ? t.x : GARD.shed ? GARD.shed.x : 0, z: t ? t.z : GARD.shed ? GARD.shed.z : 0, t: 'im Nistkasten' } : h ? { x: h.x, z: h.z, t: 'in einer Höhle im alten ' + OBST[h.art].baum } : heimHecke(d); } },
  { id: 'schnecke', da: () => GIBT.igel && !!REG.fauna, n: () => fauna('schnecke').n, pic: () => fauna('schnecke').k, hilft: 'frisst nachts Schnecken', frei: 'Laubhaufen oder eine Totholzhecke', heim: (d) => (st.hedgehog ? heimLaub(d) : null) },
  { id: 'kroete', da: () => gibtTier('kroete') && fauna('schnecke').k !== 'kroete' && GIBT.teich, hilft: 'frisst Schnecken und Asseln', frei: 'Teich', heim: heimTeich },
  { id: 'libelle', da: () => GIBT.teich || !!KAN, n: () => 'Libelle', pic: () => 'libelle', hilft: 'jagt Mücken über dem Wasser', frei: 'Teich', heim: () => heimTeich() || (KAN ? { x: 0, z: kanalPlan().u, t: 'am Kanal' } : null) },
  { id: 'florfliege', da: () => gibtTier('florfliege'), hilft: 'Ihre Larven fressen Blattläuse', frei: 'Blumen und Kräuter im Beet oder eine wilde Ecke', heim: (d) => heimBluete() || heimWild(0.1, d) },
  { id: 'marien', da: () => !THAUS, n: () => 'Marienkäfer', pic: () => 'marien', hilft: 'frisst Blattläuse, Dutzende am Tag', frei: 'Blumen und Kräuter im Beet oder eine wilde Ecke', heim: (d) => heimWild(0.3, d) || heimBluete() },
  { id: 'wildbiene', da: () => gabEs('garten:hotel') && !GEL.innen, n: () => 'Mauerbiene', pic: () => 'biene', hilft: 'bestäubt die Obstblüte', frei: 'Insektenhotel', heim: () => (GARD.hotel ? { x: LAWN.x, z: LAWN.z, t: 'im Insektenhotel' } : null) },
  { id: 'falter', da: () => true, n: () => (gibtTier('monarch') ? 'Monarchfalter' : 'Tagfalter'), pic: () => (gibtTier('monarch') ? 'monarch' : 'tagpfauenauge'), hilft: 'fliegt von Blüte zu Blüte und bestäubt', frei: 'wilde Ecke', heim: (d) => heimWild(0.1, d) },
  { id: 'kreuzspinne', da: () => gibtTier('kreuzspinne'), hilft: 'fängt Mücken und fliegende Läuse', frei: 'Hecke oder wilde Ecke', heim: (d) => heimWild(0.4, d) || heimHecke(d) },
  { id: 'ohrwurm', da: () => gibtTier('ohrwurm'), hilft: 'frisst nachts Blattläuse', frei: 'wilde Ecke oder Totholzhecke', heim: (d) => heimWild(0.6, d) || heimHecke(d, 'tot') },
  { id: 'laufkaefer', da: () => gibtTier('laufkaefer'), hilft: 'jagt kleine Schnecken und Raupen', frei: 'wilde Ecke, nach einem Jahr', heim: (d) => heimWild(1, d) },
  { id: 'gluehwuermchen', da: () => gibtTier('gluehwuermchen'), hilft: 'Seine Larven fressen Schnecken', frei: 'Laubhaufen oder eine wilde Ecke, die zwei Jahre alt ist', heim: (d) => heimWild(2, d) || (GARD.pile ? { x: GARD.heap.x + 0.75, z: GARD.heap.z + 0.05, t: 'im Laubhaufen' } : null) }
];
const bewohner = () => BEWOHNER.filter((b) => b.da()), bwName = (b) => (b.n ? b.n() : TIER_ARTEN.find((a) => a.id === b.id).n);
const wohnHeim = (() => { let key = '', M = {}; return (id) => { const d = Math.floor(st.day), k = [st.year, d, GARD.nest, !!GARD.pile, GARD.hotel, teiche().length, (GARD.hedges || []).length, GARD.trees.length, GARD.beds.length, wildFeld().n, wildFeld().t, st.hedgehog].join(); if (k !== key) { key = k; M = {}; bewohner().forEach((b) => { M[b.id] = b.heim(d); }); } return M[id] || null; }; })();
const wohnSatz = (id) => { const h = wohnHeim(id); return h ? ' Wohnt ' + h.t + '.' : ''; };
// Ohne Zuhause nur jeden dritten Tag zu Gast
const wohntOderGast = (id, d) => !!wohnHeim(id) || (d + id.length) % 3 === 0;
const wohnTag = (d) => {
  const L = bewohner().filter((b) => wohnHeim(b.id)), neu = !st.wohnt, W = st.wohnt || (st.wohnt = {}); Object.keys(W).forEach((id) => { if (!L.some((b) => b.id === id)) delete W[id]; });
  const b = L.find((q) => !W[q.id]); if (!b) return; if (neu) { L.forEach((q) => { W[q.id] = [st.year, d]; }); return; }
  W[b.id] = [st.year, d]; const t = 'Eingezogen: ' + bwName(b) + ' wohnt jetzt ' + wohnHeim(b.id).t + '.'; JOUR.push({ t: 'note', y: st.year, d, txt: t }); if (st.speed < 1 && st.tut == null) toast(t, () => naturBuch('tiere'), 'Wer wohnt hier?', 7000);
};

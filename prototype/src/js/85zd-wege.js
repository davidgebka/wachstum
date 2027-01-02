// ---------- Eigene Wege: Bild, Malen und Menü (Regeln: 29w-wege.js) ----------
// Muster je Belag. L: Platten [Art, x, z]; quer: der Weg läuft von links nach rechts
const WEGMALER = {
  flach: (T, x, y, z, c, h) => T.kasten(WEGC + 0.004, h || 0.012, WEGC + 0.004, c, x, y + (h || 0.012) / 2, z),
  kies: (T, w, f, r) => { WEGMALER.flach(T, w.x, w.y, w.z, f[0]); for (let i = 0; i < 7; i++) { const s = 0.03 + r() * 0.035; T.kasten(s, 0.016, s * 0.8, f[1 + (i % (f.length - 1))], w.x + (r() - 0.5) * 0.34, w.y + 0.014, w.z + (r() - 0.5) * 0.34, 0, r() * 3); } },
  mulch: (T, w, f, r) => { WEGMALER.flach(T, w.x, w.y, w.z, f[0]); for (let i = 0; i < 8; i++) T.kasten(0.06 + r() * 0.05, 0.014, 0.025, f[1], w.x + (r() - 0.5) * 0.32, w.y + 0.015, w.z + (r() - 0.5) * 0.32, 0, r() * 3); },
  ziegel: (T, w, f, r) => { WEGMALER.flach(T, w.x, w.y, w.z, f[1], 0.006); [-0.1, 0.1].forEach((a, i) => [-0.1, 0.1].forEach((b, j) => [-0.05, 0.05].forEach((c) => { const q = (i + j + w.i + w.j) % 2; T.kasten(q ? 0.186 : 0.088, 0.022, q ? 0.088 : 0.186, f[0] + (r() < 0.3 ? '|0.85' : ''), w.x + a + (q ? 0 : c), w.y + 0.011, w.z + b + (q ? c : 0)); }))); },
  platten: (T, w, f, r) => [-0.1, 0.1].forEach((a) => T.kasten(w.quer ? 0.175 : 0.36, 0.024, w.quer ? 0.36 : 0.175, f[Math.floor(r() * f.length)], w.x + (w.quer ? a : 0), w.y + 0.012, w.z + (w.quer ? 0 : a), 0, (r() - 0.5) * 0.12)),
  beton: (T, w, f, r) => T.kasten(0.375, 0.026, 0.375, f[r() < 0.7 ? 0 : 1], w.x, w.y + 0.013, w.z, 0, (r() - 0.5) * 0.07),
  tritt: (T, w, f, r) => T.rund(0.135 + r() * 0.03, 0.16, 0.035, 7, f[r() < 0.75 ? 0 : 1], w.x + (r() - 0.5) * 0.05, w.y + 0.016, w.z + (r() - 0.5) * 0.05, 0, r() * 3),
  bohlen: (T, w, f, r) => [-0.1, 0.1].forEach((a) => T.kasten(w.quer ? 0.18 : 0.42, 0.028, w.quer ? 0.42 : 0.18, f[r() < 0.7 ? 0 : 1], w.x + (w.quer ? a : 0), w.y + 0.014, w.z + (w.quer ? 0 : a))),
  erde: (T, w, f, r) => { WEGMALER.flach(T, w.x, w.y, w.z, f[0]); if (r() < 0.5) T.kasten(0.12, 0.004, 0.05, f[1], w.x + (r() - 0.5) * 0.2, w.y + 0.013, w.z + (r() - 0.5) * 0.2, 0, r() * 3); },
  matte: (T, w, f) => { WEGMALER.flach(T, w.x, w.y, w.z, f[0]); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) T.kasten(0.09, 0.008, 0.09, f[1], w.x - 0.15 + i * 0.1, w.y + 0.014, w.z - 0.15 + j * 0.1); },
  creuza: (T, w, f, r) => { WEGMALER.flach(T, w.x, w.y, w.z, f[1], 0.01); const q = w.quer; [-0.1, 0.1].forEach((a) => T.kasten(q ? 0.186 : 0.13, 0.024, q ? 0.13 : 0.186, f[0], w.x + (q ? a : 0), w.y + 0.012, w.z + (q ? 0 : a))); [-1, 1].forEach((s) => { for (let i = 0; i < 4; i++) { const u = -0.15 + i * 0.1, v = s * (0.11 + r() * 0.055); T.kasten(0.05, 0.022, 0.045, f[2], w.x + (q ? u : v), w.y + 0.011, w.z + (q ? v : u), 0, r() * 3); } }); }
};
const wegMale = (G, L) => {
  const T = bauTeile(G), F = wegFeld(), S = new Map(L.map((w) => [F.i(w[1]) + ',' + F.j(w[2]), w[0]])), an = (i, j, k) => S.get(i + ',' + j) === k;
  L.forEach(([k, x, z]) => { const A = wegArt(k); if (!A) return; const tr = Math.round(trittAt(x, z) * 3) / 3, AF = tr ? A.f.map((c) => c + '|' + (1 + 0.15 * tr)) : A.f, i = F.i(x), j = F.j(z); const r = zufall(Math.abs(i * 7919 + j * 104729) % 2147483646 + 1); r(); WEGMALER[A.bild](T, { x, y: terraceY(x, z) + 0.002, z, i: i & 1, j: j & 1, quer: an(i - 1, j, k) || an(i + 1, j, k) }, AF, r); });
  T.fertig(); G.children.forEach((m) => { m.receiveShadow = true; });
};
const wegG = new THREE.Group(); scene.add(wegG); let wegVon = null, wegBK = '', wegAus = null; // wegAus: Stück, das gerade verschoben wird
const wegBild = () => { wegG.visible = !st.roots; const L = GARD.wege || null, k = REGK + gelKey(); if (L === wegVon && k === wegBK + '') return; wegVon = L; wegBK = k; teileWeg(wegG); if (L) wegMale(wegG, wegAus ? L.filter((w) => !wegAus.includes(w)) : L); };
CMD.wegSetz = (L) => { pushUndo(); if (L.length) GARD.wege = L.slice(0, WEGMAX); else delete GARD.wege; buildGrid(); refresh(true); save(); return true; };
CMD.weg = (k, P) => { buildGrid(); const F = wegFeld(), da = new Set(F.M.keys()), neu = []; P.forEach(([x, z]) => { const i = F.i(x), j = F.j(z), s = i + ',' + j; if (da.has(s) || !wegGeht(F.x(i), F.z(j), k)) return; da.add(s); neu.push([k, F.x(i), F.z(j)]); }); return neu.length ? CMD.wegSetz((GARD.wege || []).concat(neu)) : false; };
// ---- Malen auf dem Raster der Wege (Wege hier, Wildnis in 85zg): ziehen legt Felder, ein Tipp legt oder nimmt eines ----
// F Raster, geht(x, z) erlaubt, max Felder, zelle(x, z) Eintrag, wo(Eintrag) → [x, z], pinsel Felder je Tupfer, fein: dicht tupfen statt Feld für Feld, voll Satz bei max, bild(G, L)
const malGitter = ({ F, geht, max, zelle, wo, pinsel = [[0, 0]], fein, voll, bild }) => {
  const M = new Map(), ok = (i, j) => { const s = i + ',' + j; if (!M.has(s)) M.set(s, !F.M.has(s) && geht(F.x(i), F.z(j))); return M.get(s); }, ist = (w, i, j) => { const [x, z] = wo(w); return F.i(x) === i && F.j(z) === j; };
  const pick = (L) => { const l = L.length ? wo(L[L.length - 1]) : null; return l && { x: l[0], z: l[1], L }; }, da = () => (treePlace.pick ? treePlace.pick.L : []), zurueck = (p) => { treePlace.pick = p; tpBuild(); tpBar(); };
  const dazu = (L, i, j) => pinsel.reduce((q, [a, b]) => (ok(i + a, j + b) && q.length < max && !q.some((w) => ist(w, i + a, j + b)) ? q.concat([zelle(F.x(i + a), F.z(j + b))]) : q), L);
  const spur = (a, b) => {
    if (fein) { const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (WEGC * 0.6))); return Array.from({ length: n + 1 }, (_, q) => [F.i(a.x + (b.x - a.x) * q / n), F.j(a.z + (b.z - a.z) * q / n)]); }
    let i = F.i(a.x), j = F.j(a.z); const i1 = F.i(b.x), j1 = F.j(b.z), S = [[i, j]]; while (i !== i1 || j !== j1) { if (Math.abs(i1 - i) > Math.abs(j1 - j)) i += Math.sign(i1 - i); else j += Math.sign(j1 - j); S.push([i, j]); } return S;
  };
  return {
    spotAt: (x, z) => { const i = F.i(x), j = F.j(z); return ok(i, j) ? { x: F.x(i), z: F.z(j) } : null; }, rect: pzMitte(WEGC / 2), start: () => null,
    startCtx: (o) => { const p = pick(dazu([], F.i(o.x), F.j(o.z))); if (p) [p.x, p.z] = wo(p.L[0]); return p; },
    mal: (a, b) => { const vor = da(), L = spur(a, b).reduce((q, [i, j]) => dazu(q, i, j), vor); if (L !== vor) zurueck(pick(L)); }, zurueck,
    tap: (sx, sy) => { const g = groundAt(sx, sy); if (!g) return; const i = F.i(g.x), j = F.j(g.z), L = da(), ohne = L.filter((w) => !ist(w, i, j)); if (ohne.length < L.length) { zurueck(pick(ohne)); return; } const neu = dazu(L, i, j); if (neu === L) toast(max <= L.length ? voll : treePlace.gen.no, null, null, undefined, true); else zurueck(pick(neu)); },
    draw: (G, p) => { if (p) bild(G, p.L); }
  };
};
const wegStart = (k) => {
  const A = wegArt(k); if (!A) return; if (st.lvl !== 'garden') goGarden(); objClose(); buildGrid();
  const gitter = malGitter({ F: wegFeld(), geht: (x, z) => wegGeht(x, z, k), max: WEGMAX - (GARD.wege || []).length, zelle: (x, z) => [k, x, z], wo: (w) => [w[1], w[2]], voll: 'Mehr Wege passen nicht in den Garten.', bild: wegMale });
  treePlace = { pick: null, gen: { ...gitter,
    text: (p) => A.n + (p ? ': ' + (p.L.length === 1 ? 'eine Platte' : m1t(p.L.length * WEGC) + ' m') + '. Weiter ziehen, antippen nimmt ein Stück weg' : '. Über den Boden ziehen, wo der Weg langgehen soll'), go: 'Weg legen',
    no: 'Dort geht kein Weg' + (A.wo === 'innen' ? ': Diese gehören unter Glas.' : A.wo === 'aussen' ? ': Dieser gehört nach draußen.' : ': Es fehlt der Platz neben Beeten, Bäumen und Mauern.'),
    done: (p) => { if (!CMD.weg(k, p.L.map((w) => [w[1], w[2]]))) return; undoToast('Weg angelegt: ' + A.n); const l = p.L[p.L.length - 1]; if (isCozy()) figDo({ x: l[1], z: l[2] }, 'kneel', sayV('deko'), heart); renderPanel(); }
  } };
  holdTime(); tpBuild(); tpBar();
};
const wegDialog = () => {
  const D = wegArten(); if (D.length === 1) { wegStart(D[0].k); return; }
  const bild = artBilder(D.map((w) => w.k), (G, k) => { const T = bauTeile(G); for (let i = -1; i < 2; i++) { WEGMALER[wegArt(k).bild](T, { x: i * WEGC, y: 0, z: 0, i: i & 1, j: 0, quer: true }, wegArt(k).f, zufall(77 + i * 31)); } T.fertig(); });
  modal('<div class="kicker">Beete & Boden</div><h2 id="dlgT">Weg anlegen</h2><div class="dekoGrid">' + D.map((w) => '<div class="dekoCard artCard">' + (bild[w.k] ? '<img src="' + bild[w.k] + '" width="84" height="66" alt="">' : '') + '<div><b>' + esc(w.n) + '</b><small>' + esc(w.t) + '</small></div><button class="btn" data-wg="' + w.k + '">Anlegen</button></div>').join('') + '</div>',
    (el) => el.querySelectorAll('[data-wg]').forEach((b) => { b.onclick = () => { zuDlg(); wegStart(b.dataset.wg); }; }));
};
// ---- Antippen: verlängern, verschieben, wegnehmen ----
let wegSel = null; // beim Antippen gemerkt: Der Trefferpunkt wandert mit der Maus weiter
const wegNimm = () => { wegSel = (tippPkt && wegAn(tippPkt.x, tippPkt.z)) || null; return wegSel; }, wegGewaehlt = () => (wegSel && (GARD.wege || []).includes(wegSel) ? wegSel : null);
const wegSchieb = () => {
  const w = wegGewaehlt(); if (!w) return; const S = wegStueck(w), F = wegFeld(), alle = GARD.wege, rest = alle.filter((q) => !S.includes(q)), xs = S.map((q) => q[1]), zs = S.map((q) => q[2]), o = { x: w[1], z: w[2] }, h = WEGC / 2; if (st.lvl !== 'garden') goGarden(); objClose(); buildGrid();
  const M = new Map(), voll = new Set(rest.map((q) => F.i(q[1]) + ',' + F.j(q[2]))), ok = (i, j) => { const s = i + ',' + j; if (!M.has(s)) M.set(s, !voll.has(s) && wegGeht(F.x(i), F.z(j), w[0])); return M.get(s); }, am = (p) => S.map((q) => [q[0], r2w(q[1] + p.x - o.x), r2w(q[2] + p.z - o.z)]);
  wegAus = S; wegVon = undefined;
  treePlace = { pick: null, heim: { n: wegArt(w[0]).n, o }, gen: {
    spotAt: (x, z) => { const a = F.i(x) - F.i(o.x), b = F.j(z) - F.j(o.z); return S.every((q) => ok(F.i(q[1]) + a, F.j(q[2]) + b)) ? { x: r2w(o.x + a * WEGC), z: r2w(o.z + b * WEGC) } : null; },
    rect: (p) => [Math.min(...xs) - o.x + p.x - h, Math.max(...xs) - o.x + p.x + h, Math.min(...zs) - o.z + p.z - h, Math.max(...zs) - o.z + p.z + h],
    draw: (G, p) => { if (p) wegMale(G, am(p)); }, ende: () => { wegAus = null; wegVon = undefined; }, text: () => 'Den Weg hierher verschieben?', go: 'Hierher verschieben', no: 'Dort passt der Weg nicht ganz hin.',
    done: (p) => { CMD.wegSetz(rest.concat(am(p))); undoToast('Weg verschoben'); renderPanel(); }
  } };
  holdTime(); tpBuild(); tpBar();
};
OBJX.push({ k: 'weg', mesh: () => (wegG.children.length && wegG.visible ? wegG : null),
  def: () => { const w = wegGewaehlt(); if (!w) return null; const n = wegStueck(w).length; return { t: wegArt(w[0]).n, i: 'Ein Weg von ' + m1t(n * WEGC) + ' m. Hier wächst kein Gras, und ' + figN(true) + ' geht lieber hier entlang.', a: [['wegMehr', 'Verlängern', true], ['wegUm', 'Verschieben', true], ['wegAb', 'Wegnehmen', true]] }; },
  tipp: () => { const p = tippPkt && tippPkt.clone(); if (wegNimm()) objOpen('weg', wegPunkt(p)); },
  run: (a) => { const w = wegGewaehlt(); if (!w) { objClose(); return; } if (a === 'wegUm') { wegSchieb(); return; } objClose(); if (a === 'wegMehr') wegStart(w[0]); if (a === 'wegAb') { const S = wegStueck(w); CMD.wegSetz(GARD.wege.filter((q) => !S.includes(q))); undoToast('Weg weggenommen'); renderPanel(); } } });
const wegMarke = new THREE.Mesh(TPG.dot, tpOkM), wegPunkt = (p) => { wegMarke.position.set(p.x, p.y, p.z); wegMarke.updateMatrixWorld(); return wegMarke; }; // das Menü steht an der angetippten Stelle

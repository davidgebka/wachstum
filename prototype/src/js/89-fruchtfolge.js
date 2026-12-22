// ---------- Fruchtfolge-Assistent ----------
// Nährstoffbedarf: 3 Starkzehrer, 2 Mittelzehrer, 1 Schwachzehrer (Einteilung wie in Anbauratgebern), 0 Gründüngung
const ZEHR = { W: 3, T: 3, Q: 3, P: 3, L: 3, K: 2, C: 2, Z: 2, S: 2, E: 2, b: 2, B: 1, F: 1, M: 1, G: 0, U: 3, Y: 3, D: 1, N: 2, J: 2, X: 1, A: 2, H: 1, V: 2, I: 3, c: 1, t: 0, s: 1, m: 1 };
const ZN = ['Gründüngung', 'Schwachzehrer', 'Mittelzehrer', 'Starkzehrer'];
const FAMZ = { Nachtschatten: 3, Kürbis: 3, Lauch: 3, Kohl: 2, Doldenblütler: 2, Korbblütler: 2, Lippenblütler: 2, 'Hülsenfrüchte': 1, Baldrian: 1, Phacelia: 0 };
// im Kreis: Stark → Mittel → Schwach → Stark (Kompost nach den Schwachzehrern)
const nextZ = (z) => (z <= 1 ? 3 : z - 1);
const bedZ = (plans) => { const w = [0, 0, 0, 0]; plans.forEach((pl) => pl.forEach((p) => { if (ZEHR[p.k] != null) w[ZEHR[p.k]] += Math.max(1, Math.min(366, endOf(p)) - p.a); })); const m = Math.max(...w); return m ? w.lastIndexOf(m) : -1; };
const famZ = (fams) => { let z = -1; fams.forEach((f) => { if (FAMZ[f] != null) z = Math.max(z, FAMZ[f]); }); return z; };
const fixedBed = (b) => b.cells.filter((c) => c.plan.some((p) => isPerennial(p.k))).length >= b.cells.length / 2;
// Belegung eines Beets auf ein anderes übertragen (bei anderer Größe nach Lage im Beet)
const srcCell = (src, dst, c) => src.cells[Math.min(src.nz - 1, Math.floor(c.j * src.nz / dst.nz)) * src.nx + Math.min(src.nx - 1, Math.floor(c.i * src.nx / dst.nx))];
const copyPlan = (pl) => fixOverlap(pl.map((p) => mkPhase(p.k, p.a, Object.assign({}, p.n !== CROP[p.k].n && !/nächstes/.test(p.n) ? { n: p.n } : {}, p.stop != null ? { stop: p.stop } : {}, p.v ? { v: p.v } : {}, p.ab ? { ab: p.ab } : {}))).filter(Boolean));
// Plan für das Zieljahr: Familien je Feld aus HIST, im Plan-für-nächstes-Jahr-Modus zählt das laufende Jahr als Vorjahr
const rotPlan = (next) => {
  const y = next ? st.year + 1 : st.year, beds = BEDS.filter((b) => !fixedBed(b)), lay = {};
  beds.forEach((b) => { lay[b.id] = b.cells.map((c) => c.plan); });
  const famsAt = (c, yr, sim) => { const k = cellKey(c); if (sim && sim[k] && sim[k][yr]) return sim[k][yr]; if (next && yr === st.year) return [...new Set(c.plan.map((p) => FAM[p.k]).filter(Boolean))]; const e = (HIST[k] || []).find((x) => x[0] === yr); return e ? e[1].split(',') : []; };
  const conf = (src, dst, yr, sim) => { let n = 0; const seen = new Set(); dst.cells.forEach((c) => srcCell(src, dst, c).plan.forEach((p) => { const pz = PAUSE[FAM[p.k]]; if (!pz || !YLD[p.k]) return; for (let back = 1; back < pz[0]; back++) if (famsAt(c, yr - back, sim).includes(FAM[p.k])) { n++; seen.add(nmK(p.k)); break; } })); return [n, [...seen]]; };
  const prevZ = (b) => { const z = famZ([...new Set(b.cells.flatMap((c) => famsAt(c, y - 1)))]); return z; };
  const zOf = {}; beds.forEach((b) => { zOf[b.id] = bedZ(b.cells.map((c) => c.plan)); });
  const cost = (dst, src, yr, sim) => { const [n] = conf(src, dst, yr, sim), pz = prevZ(dst), zz = zOf[src.id]; return n * 10 + (pz < 0 || zz < 0 ? 0 : zz === nextZ(pz) ? 0 : zz === pz ? 3 : 1); };
  // beste Zuordnung: alle Vertauschungen bei bis zu 7 Beeten, sonst schrittweise
  let best = null, bc = Infinity;
  const perm = (i, used, acc, c0) => {
    if (c0 >= bc) return; if (i === beds.length) { bc = c0; best = acc.slice(); return; }
    beds.forEach((s, j) => { if (used & (1 << j)) return; acc.push(s); perm(i + 1, used | (1 << j), acc, c0 + cost(beds[i], s, y)); acc.pop(); });
  };
  if (beds.length <= 7) perm(0, 0, [], 0);
  else { best = []; const left = beds.slice(); beds.forEach((d) => { let bj = 0, bv = Infinity; left.forEach((s, j) => { const v = cost(d, s, y); if (v < bv) { bv = v; bj = j; } }); best.push(left.splice(bj, 1)[0]); }); }
  const map = {}; beds.forEach((d, i) => { map[d.id] = best ? best[i].id : d.id; });
  // Vorschau: dieselbe Drehung drei Jahre lang
  const rows = beds.map((d) => ({ b: d, yrs: [] })), sim = {};
  let cur = {}; beds.forEach((d) => { cur[d.id] = d.id; }); // welches Ausgangsbeet liegt im Jahr auf d
  const was = {}; beds.forEach((d) => { was[d.id] = { z: next ? zOf[d.id] : prevZ(d), ks: next ? [...new Set(d.cells.flatMap((c) => c.plan.map((p) => p.k)))] : [] }; });
  for (let t = 0; t < 4; t++) {
    const yr = y + t, nxt = {}; beds.forEach((d) => { nxt[d.id] = cur[map[d.id]]; });
    rows.forEach((r) => {
      const src = BEDS.find((b) => b.id === nxt[r.b.id]), [n, ks] = conf(src, r.b, yr, sim);
      r.yrs.push({ y: yr, z: zOf[src.id], ks: [...new Set(src.cells.flatMap((c) => c.plan.filter((p) => YLD[p.k] || p.k === 'G').map((p) => p.k)))].slice(0, 4), n, bad: ks, from: src.id });
    });
    rows.forEach((r) => { const src = BEDS.find((b) => b.id === nxt[r.b.id]); r.b.cells.forEach((c) => { const k = cellKey(c); (sim[k] = sim[k] || {})[yr] = [...new Set(srcCell(src, r.b, c).plan.map((p) => FAM[p.k]).filter(Boolean))]; }); });
    cur = nxt;
  }
  return { y, map, rows, was, fixed: BEDS.filter(fixedBed), now: rows.reduce((s, r) => s + conf(r.b, r.b, y)[0], 0) };
};
const applyRot = (map) => {
  const src = {}; Object.values(map).forEach((id) => { const b = BEDS.find((x) => x.id === id); src[id] = b.cells.map((c) => c.plan); });
  Object.entries(map).forEach(([dId, sId]) => { if (dId === sId) return; const d = BEDS.find((x) => x.id === dId), s = BEDS.find((x) => x.id === sId); d.cells.forEach((c) => { const sc = srcCell(s, d, c); c.plan = copyPlan(src[sId][s.cells.indexOf(sc)]); c.cut = [null, null, null]; c.ch = mainK(c); c.mulch = c.plan.length === 0 || c.plan.some((p) => p.k === 'R'); }); });
};
ACT.rot = () => {
  const thisY = st.day < seas('fruchtfolgeBis') && BEDS.some((b) => b.cells.some((c) => (HIST[cellKey(c)] || []).some((e) => e[0] === st.year - 1))), R = rotPlan(!thisY);
  let h = '<div class="kicker">Fruchtfolge · ' + (thisY ? 'Plan für ' + R.y : 'Vorschlag für ' + R.y) + '</div><h2 id="dlgT">Fruchtfolge-Assistent</h2>';
  h += '<div class="note">Starkzehrer, dann Mittelzehrer, dann Schwachzehrer; danach Kompost und wieder von vorn. Dabei bleibt jede Familie so lange vom Feld weg, wie es Krankheiten im Boden verlangen (Kohl 4 Jahre, Nachtschatten 3, …).' + ok('belegt') + '</div>';
  if (!R.rows.length) { modal(h + '<div class="note">Kein Beet zum Drehen: mehrjährige Beete bleiben stehen.</div>'); return; }
  h += '<div class="rotW" tabindex="0" role="region" aria-label="Fruchtfolge der nächsten vier Jahre"><table class="shop rot"><thead><tr><th>Beet</th>' + R.rows[0].yrs.map((e) => '<th>' + e.y + '</th>').join('') + '</tr></thead><tbody>';
  R.rows.forEach((r) => { h += '<tr><td><b>' + esc(r.b.id) + '</b><br><span class="jl">' + esc(r.b.title) + '</span></td>' + r.yrs.map((e) => '<td><b>' + (ZN[e.z] || '–') + '</b><br>' + e.ks.map((k) => '<i style="background:' + (COL[k] || UIC.kulturStandard) + '"></i>' + nmK(k)).join('<br>') + (e.n ? '<br><span class="rbad">Pause fehlt: ' + e.bad.join(', ') + '</span>' : '') + (e.from !== r.b.id ? '<br><span class="jl">Plan von Beet ' + esc(e.from) + '</span>' : '') + '</td>').join('') + '</tr>'; });
  h += '</tbody></table></div>';
  const moves = Object.entries(R.map).filter(([a, b]) => a !== b), n1 = R.rows.reduce((s, r) => s + r.yrs[0].n, 0);
  if (R.fixed.length) h += '<div class="note">Bleiben stehen (mehrjährig): ' + R.fixed.map((b) => 'Beet ' + esc(b.id)).join(', ') + '.</div>';
  if (!moves.length) h += '<div class="note">Der Plan passt so: kein Tausch nötig.</div>';
  else if (thisY) h += '<div class="note">Mit diesem Tausch ' + R.now + ' → ' + n1 + ' Konflikte.</div><div class="btnrow"><button class="btn" data-x="rotgo">Für ' + R.y + ' übernehmen</button></div>';
  else h += '<div class="note">Zum Jahreswechsel werden die Pläne so verschoben (' + n1 + ' Konflikte im nächsten Jahr). Pflanztermine bleiben gleich.</div><div class="btnrow"><button class="btn" data-x="rotgo" aria-pressed="' + !!st.rotNext + '">' + (st.rotNext ? 'Vorgemerkt ✓' : 'Für ' + R.y + ' vormerken') + '</button>' + (st.rotNext ? '<button class="btn ghost" data-x="rotno">Nicht drehen</button>' : '') + '</div>';
  modal(h, (el) => {
    const go = el.querySelector('[data-x=rotgo]'); if (go) go.onclick = () => { if (thisY) { pushUndo(); applyRot(R.map); planVer++; packGarden(); applyGarden(false); dlg.close(); toast('Fruchtfolge für ' + R.y + ' übernommen'); } else { st.rotNext = R.map; save(); ACT.rot(); } };
    const no = el.querySelector('[data-x=rotno]'); if (no) no.onclick = () => { st.rotNext = null; save(); ACT.rot(); };
  });
};

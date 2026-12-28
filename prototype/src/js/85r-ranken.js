// ---------- Rankhilfe wählen (28e-ranken.js) ----------
const rankPl = (b, d) => b.cells.flatMap((c) => c.plan.filter((p) => endOf(p) > d && (klettert(p) || (VAR[p.k] || []).some((v) => v.rk != null))));
const rankPasst = (b, d) => !b.form && !!b.rank || !b.form && rankPl(b, d).length > 0;
// Klettersorte ohne Gerüst, die in den nächsten Wochen hochwill: die einzige Lage, in der die Rankhilfe wirklich fehlt
const rankFehlt = (b, d) => rankPl(b, d).some((p) => p.rk != null && p.a <= d && d < p.m && rankW(b, p) < 0.3);
const rankName = (k) => (k === 'B' ? 'Stangenbohne' : k === 'Y' ? 'Trompetenzucchini' : nmK(k));
const rankSatz = (b, d) => { const ks = [...new Set(rankPl(b, d).filter(klettert).map((p) => p.k))]; return ks.length ? listK(ks.map(rankName)) + (ks.length > 1 ? ' klettern' : ' klettert') + ' daran hoch: mehr Ertrag, weniger Bruch im Sturm.' : 'Hilft allen Klettersorten in diesem Beet.'; };
// Junge oder geplante Pflanzung zur Klettersorte machen und zurück
const rankSorten = (b, d) => Object.keys(VAR).map((k) => { const v = VAR[k].find((x) => x.rk != null); if (!v) return null; const P = []; b.cells.forEach((c) => c.plan.forEach((p, i) => { if (p.k === k && p.a > d - 21 && endOf(p) > d) P.push([c, i, p]); })); return P.length ? { k, v, P, an: P.every(([, , p]) => p.v === v.id) } : null; }).filter(Boolean);
const rankDialog = (b) => {
  const d = Math.floor(st.day), F = [0, 1].flatMap((j) => [0, 1, 2].map((i) => [(i - 1) * CELL, (0.5 - j) * CELL, i, j])), bilder = artBilder(zeitListe('rank:', Object.keys(RANKART)), (G, k) => { G.add(rankNetz(k, F, CELL)); const h = new THREE.Mesh(new THREE.BoxGeometry(CELL * 2.1, k === 'pyramide' ? 1.55 : 1.35, CELL * 1.4)); h.position.y = 0.72; h.material.visible = false; G.add(h); });
  const ks = [...new Set(rankPl(b, d).filter(klettert).map((p) => p.k))], sorten = rankSorten(b, d);
  const wirkt = (k) => { const g = ks.filter((q) => (RANKART[k].wirk[q] || 0) >= 0.6); return ks.length ? g.length ? ' Passt zu ' + listK(g.map(rankName)) + '.' : ' Bringt den Pflanzen in diesem Beet wenig.' : ''; };
  modal('<div class="kicker">' + beetN(b) + '</div><h2 id="dlgT">Rankhilfe wählen</h2><div class="note">' + rankSatz(b, d) + ' Früh aufgestellt hilft sie am meisten.</div>'
    + sorten.map((s) => '<div class="act"><p><b>' + esc(s.v.n) + '</b><br>' + esc(s.v.note) + '</p><button class="btn ghost" data-sorte="' + s.k + '">' + (s.an ? 'Wieder ' + nmK(s.k) : 'Diese Sorte nehmen') + '</button></div>').join('')
    + artKarten(zeitKat('rank:', RANKART), b.rank ? b.rank.k : '', rankFrei, bilder, wirkt, () => true) + (b.rank ? '<div class="btnrow"><button class="btn weg" data-rweg="1">Rankhilfe abbauen</button></div>' : ''),
    (el) => {
      const zu = () => { dlgClose = null; dlg.close(); };
      el.querySelectorAll('[data-art]').forEach((q) => { q.onclick = () => { zu(); if (CMD.rank(b.n, q.dataset.art)) { figDo(bedSpot(BEDS[b.n]), 'kneel', LINE.tie, heart, 'tie'); undoToast(RANKART[q.dataset.art].n + ' steht in ' + beetQ(b) + '.'); renderPanel(); } }; });
      el.querySelectorAll('[data-sorte]').forEach((q) => { q.onclick = () => { const s = sorten.find((x) => x.k === q.dataset.sorte); zu(); CMD.sorteBeet(b.n, s.k, s.an ? '' : s.v.id); rankDialog(BEDS[b.n]); }; });
      const w = el.querySelector('[data-rweg]'); if (w) w.onclick = () => { zu(); CMD.rank(b.n, null); undoToast('Rankhilfe abgebaut'); renderPanel(); };
    });
};
ACT.rank = () => rankDialog(cells[st.sel].b);

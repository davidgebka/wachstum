// ---------- R8 Einheitliches Naturbuch (Vögel · Samentüten & Reiser · Rezepte · Ziele) ----------
// Führt Vogelbuch (88b), Samentüten/Reiser (88), Rezepte (85) und nach Art gegliederte Ziele (12c)
// in einem Dialog mit Reitern zusammen. Bestehende Aufrufe (ACT.vbook, ACT.coll, ACT.collAll) bleiben unberührt.
const nbTabs = [
  ['voegel', 'Vögel'],
  ['samen', 'Samen & Reiser'],
  ['rezepte', 'Rezepte'],
  ['ziele', 'Ziele']
];
const nbBody = (tab) => {
  const y = st.year;
  if (tab === 'voegel') {
    const list = REG.birds, seen = vbYear(y);
    return '<div class="note">' + esc(REG.n) + ': <b>' + seen.length + ' von ' + list.length + '</b> Arten in ' + y + ' · ' + vbPts(y) + ' Punkte. Tippe Vögel im Garten an, um sie einzutragen.</div>'
      + '<div class="vbGrid">' + list.map((b) => {
        const e = st.vb[b.k] || [], ey = e.find((q) => q[0] === y), ever = e.length > 0;
        return '<div class="vb' + (ey ? ' yes' : '') + '"><canvas width="96" height="80" data-k="' + b.k + '" data-s="' + (ever ? 1 : 0) + '" aria-hidden="true"></canvas><b>' + (ever ? b.n : '?') + '</b><small>'
          + (ey ? 'gesehen am ' + fmt(ey[1]) : ever ? 'zuletzt ' + e[e.length - 1][0] : birdMonths(b)) + ' · ' + b.pt + ' P.' + (b.wg ? ' · Wintergast' : '') + '</small></div>';
      }).join('') + '</div>';
  }
  if (tab === 'samen') {
    const ks = ORDALL.filter((k) => CROP[k] && kultListe().includes(k)), got = ks.filter((k) => st.seeds[k]);
    return '<div class="note"><b>' + got.length + ' von ' + ks.length + '</b> Samentüten gesammelt.</div><div class="seeds">'
      + ks.map((k) => {
        const has = st.seeds[k], c = CROP[k], w = WIN[k];
        return '<div class="seed' + (has ? '' : ' no') + '" style="--c:' + (COL[k] || UIC.kulturStandard) + '"><b>' + (has ? c.n : '???') + '</b>'
          + (has ? '<span>' + FAM[k] + ' · ' + (isPerennial(k) ? 'mehrjährig' : (SOWN[k] ? 'Aussaat ' : 'Pflanzung ') + fmt(w[0]) + '–' + fmt(w[1])) + '</span><span>' + (SEEDNOTE[k] || '') + '</span><em>seit ' + has + '</em>'
            : '<span>noch nicht geerntet</span>') + '</div>';
      }).join('') + '</div><div class="btnrow"><button class="btn ghost" data-act="gaeste">Aus deinen anderen Gärten</button></div>' + (typeof reiserBank === 'function' ? reiserBank() : '');
  }
  if (tab === 'rezepte') {
    const own = typeof yearPick === 'function' ? yearPick(true) : {};
    const nr = Object.keys(st.rcp).length;
    return '<div class="note">' + esc(REG.n) + ': <b>' + nr + ' von ' + RCP.length + '</b> Rezepten freigeschaltet. Rezepte entstehen durch deine eigene Ernte eines Jahres.</div>'
      + '<div class="rcps">' + RCP.map(([id, nm, z]) => {
        const ok = !!st.rcp[id];
        return '<div class="rcp' + (ok ? ' yes' : '') + '"><b>' + (ok ? nm : '???') + '</b><span>'
          + Object.entries(z).map(([k, q]) => '<em class="' + (zutatDa(own, k, q) || ok ? 'ok' : '') + '" style="--c:' + (COL[k] || UIC.kulturStandard) + '">' + nmK(k) + '</em>').join('')
          + '</span></div>';
      }).join('') + '</div>';
  }
  // Ziele nach Art gegliedert (R8): Können / Garten / Region
  const doneTot = Object.keys(st.goals).length;
  let h = '<div class="note"><b>' + doneTot + ' von ' + GOALS.length + '</b> Zielen erreicht — gegliedert nach Können, Garten und Region.</div>';
  GOAL_CATS.forEach(([ck, label, sub]) => {
    const list = GOALS.filter((g) => goalCat(g) === ck);
    if (!list.length) return;
    const done = list.filter((g) => !!st.goals[g[0]]).length;
    h += '<h3>' + esc(label) + ' · ' + done + ' von ' + list.length + '</h3><small class="nbSub">' + esc(sub) + '</small><ul class="goals">'
      + list.map(([id, t, ds]) => '<li class="' + (st.goals[id] ? 'yes' : '') + '"><i>' + (st.goals[id] ? '✓' : '') + '</i><div><b>' + esc(t) + '</b><span>' + esc(ds) + (st.goals[id] ? ' · ' + fmt(st.goals[id][1]) + ' ' + st.goals[id][0] : '') + '</span></div></li>').join('')
      + '</ul>';
  });
  return h;
};
const naturBuch = (tab) => {
  const t = nbTabs.some(([k]) => k === tab) ? tab : 'voegel';
  const nav = '<div class="nbTabs" role="tablist" aria-label="Naturbuch">'
    + nbTabs.map(([k, lbl]) => '<button role="tab" data-nbt="' + k + '" aria-selected="' + (k === t) + '">' + lbl + '</button>').join('')
    + '</div>';
  const h = '<div class="kicker">' + esc(REG.n) + ' · Jahr ' + st.year + '</div><h2 id="dlgT">Naturbuch</h2>' + nav + '<div class="nbPane">' + nbBody(t) + '</div>';
  modal(h, (el) => {
    dlg.classList.add('wide');
    el.querySelectorAll('[data-nbt]').forEach((b) => { b.onclick = () => naturBuch(b.dataset.nbt); });
    if (t === 'voegel') el.querySelectorAll('canvas[data-k]').forEach((cv) => drawVb(cv, cv.dataset.k, cv.dataset.s === '1'));
  }, () => dlg.classList.remove('wide'));
};
ACT.nbuch = (tab) => naturBuch(typeof tab === 'string' ? tab : 'voegel');

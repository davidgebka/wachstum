// ---------- Einmal zeigen (Etappe X, X3 und X7): was das Spiel kann, im passenden Moment und nur beim ersten Mal ----------
// Nur für neue Spiele: das erste Öffnen setzt st.gloss.x_neu (95-tour.js). Was gezeigt wurde, steht als st.gloss.x_<id> im Profil, gilt also für alle Gärten.
// Immer eine Karte auf einmal (docs/stil/meldungen.md), nie während Tutorial, Vorspulen oder Zuschauen; dazwischen bleibt Ruhe.
const reifesBeet = (d) => BEDS.find((b) => ripeIn(b, d).length);
const EINMAL = [
  // nie: schon bekannt, dann wird es still abgehakt · wann: jetzt passt es
  { id: 'ernte', nie: () => ownPicks().length > 0, wann: (d) => !!reifesBeet(d), eilt: true,
    k: 'Erntezeit', t: () => 'Zum ersten Mal reif: ' + listK(ripeIn(reifesBeet(today()), today()).map(([k]) => nmK(k))),
    x: () => 'Reifes erntest du selbst: Tippe im Garten auf die Pflanze oder im Beet auf „Ernten“. Es bleibt ein paar Tage gut.', b: 'Zum Beet', f: () => { const b = reifesBeet(today()); if (b) focusBed(b.n); } }
];
const einmalMerken = (id) => { st.gloss['x_' + id] = [st.year, Math.floor(st.day)]; };
let einmalT = 0, einmalZuletzt = -1e9;
const einmalTick = (t) => {
  if (t < einmalT) return; einmalT = t + 1000;
  if (!st.gloss.x_neu || !isCozy() || st.watch || st.tut != null || introI >= 0 || tourI >= 0 || czSkip || dlg.open || karteEl.open || objAt || treePlace || czPick || !SIM) return;
  if (toastUndo || $('#toast').classList.contains('on')) return; // erst die Meldung lesen lassen
  const d = Math.floor(st.day);
  for (const e of EINMAL) {
    if (st.gloss['x_' + e.id]) continue;
    if (e.nie && e.nie(d)) { einmalMerken(e.id); continue; }
    if (!e.wann(d) || (!e.eilt && t - einmalZuletzt < 40000)) continue;
    einmalMerken(e.id); einmalZuletzt = t; save();
    karte('<div class="kicker">' + esc(e.k) + '</div><h2 id="awayT">' + esc(typeof e.t === 'function' ? e.t() : e.t) + '</h2><div class="note">' + esc(typeof e.x === 'function' ? e.x() : e.x) + '</div><div class="btnrow"><button class="btn" data-einmal="' + e.id + '">' + esc(e.b) + '</button></div>',
      (el) => { el.querySelector('[data-einmal]').onclick = () => { karteZu(); e.f(); }; }, null, 45000);
    return;
  }
};

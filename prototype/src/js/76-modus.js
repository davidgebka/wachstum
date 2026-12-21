// ---------- Stufen: Zuschauen, Gärtnern, Planen (docs/11-roadmap.md, D1) ----------
// Eine Achse „wie viel will ich steuern“. Die Stufe ist reine Ansicht und Bedienung, nie Modelldaten.
// Sie gilt im Profil, also für alle Gärten. Intern bleiben st.mode und st.watch:
// Planen = mode plan · Zuschauen = mode cozy + watch · Gärtnern = mode cozy ohne watch.
const stufeOf = () => (!isCozy() ? 'plan' : st.watch ? 'watch' : 'cozy');
const setStufe = (s) => {
  if (s === stufeOf()) return;
  if (s === 'watch' && !frei('zuschauen')) { toast('Zuschauen kommt im Tutorial.'); return; }
  if (s === 'plan') { st.watch = false; setUiMode('plan'); return; }
  if (!isCozy()) setUiMode('cozy');
  if (st.watch !== (s === 'watch')) watchSet(s === 'watch');
  updModeSeg();
};
// ---------- Modus: Planung oder Cozy ----------
// Der Modus ist reine Ansicht. Er ändert nur Kamera, Panel und Figur, nie Modelldaten.
const setUiMode = (m) => {
  if (treePlace) treePlaceEnd();
  st.mode = m === 'cozy' ? 'cozy' : 'plan';
  if (!isCozy() && typeof tutEnd === 'function') tutEnd(); // wer Planen wählt, bekommt alles frei
  if (!isCozy() && typeof eveOn !== 'undefined' && eveOn && typeof eveSet === 'function') eveSet(false);
  document.body.classList.toggle('cozy', isCozy());
  updModeSeg(); if (isCozy()) cozyEnter(); else cozyLeave();
  refresh(true); save();
};

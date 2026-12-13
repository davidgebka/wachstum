// ---------- Modus: Planung oder Cozy ----------
// Der Modus ist reine Ansicht. Er ändert nur Kamera, Panel und Figur, nie Modelldaten.
const setUiMode = (m) => {
  if (treePlace) treePlaceEnd();
  st.mode = m === 'cozy' ? 'cozy' : 'plan';
  document.body.classList.toggle('cozy', isCozy());
  updModeSeg(); if (isCozy()) cozyEnter(); else cozyLeave();
  refresh(true); save();
};

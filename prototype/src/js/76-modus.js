// ---------- Modus: Planung oder Cozy ----------
// Der Modus ist reine Ansicht. Er ändert nur Kamera, Panel und Figur, nie Modelldaten.
const isCozy = () => st.mode === 'cozy';
const setUiMode = (m) => {
  st.mode = m === 'cozy' ? 'cozy' : 'plan';
  document.body.classList.toggle('cozy', isCozy());
  if (typeof cozyEnter === 'function') { if (isCozy()) cozyEnter(); else cozyLeave(); }
  refresh(true); save();
};

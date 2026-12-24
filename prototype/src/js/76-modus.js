// ---------- Stufen: Zuschauen, Mithilfe, Gärtnern, Planen (docs/archiv/roadmap-bis-v0.45.md, D1 und F7 #27) ----------
// Eine Achse „wie viel will ich steuern“. Die Stufe ist reine Ansicht und Bedienung, nie Modelldaten.
// Sie gilt im Profil, also für alle Gärten. Intern bleiben st.mode und st.watch:
// Planen = mode plan · Zuschauen = mode cozy + watch · Mithilfe = mode cozy + hilf · Gärtnern = mode cozy ohne beides.
const stufeOf = () => (!isCozy() ? 'plan' : st.watch ? 'watch' : st.hilf ? 'hilf' : 'cozy');
const setStufe = (s) => { const war = st.watch; stufeSetz(s); vorhZeig(); if (war && !st.watch) vorhBericht(); };
const stufeSetz = (s) => {
  if (s === stufeOf()) return; if (toolArm) toolSetz(null);
  if (s === 'plan' && !darf('planen')) { toast('„Planen“ kommt mit der Stufe Beetkenner dazu.'); return; }
  if ((s === 'watch' || s === 'hilf') && !frei('zuschauen')) { toast((s === 'watch' ? 'Zuschauen' : 'Mithilfe') + ' kommt im Tutorial.'); return; }
  for (let i = toastQ.length - 1; i >= 0; i--) if (toastQ[i].startsWith('Mithilfe:')) toastQ.splice(i, 1); // gilt nicht mehr
  if (/^(Mithilfe|Zuschauen):/.test($('#toast').textContent)) toastEnd();
  if (s === 'plan') { if (st.watch) folgeVorher(); st.watch = st.hilf = false; setUiMode('plan'); return; }
  if (!isCozy()) setUiMode('cozy');
  st.hilf = s === 'hilf';
  if (st.watch !== (s === 'watch')) watchSet(s === 'watch');
  if (st.hilf) toast('Mithilfe: ' + figN() + ' gießt, düngt und pflegt von allein und schlägt vor, was man im Garten verbessern kann. Säen und ernten bleiben bei dir.', null, null, 0, true);
  updModeSeg(); save();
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
  refresh(true); save(); $('#secPlant').scrollTop = 0;
};

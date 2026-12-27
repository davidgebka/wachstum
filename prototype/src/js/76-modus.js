// ---------- Stufen: Zuschauen, Mithilfe, Gärtnern, Planen (docs/archiv/roadmap-bis-v0.45.md, D1 und F7 #27) ----------
// Eine Achse „wie viel will ich steuern“. Die Stufe ist reine Ansicht und Bedienung, nie Modelldaten.
// Sie gilt im Profil, also für alle Gärten. Intern bleiben st.mode und st.watch:
// Planen = mode plan · Zuschauen = mode cozy + watch · Mithilfe = mode cozy + hilf · Gärtnern = mode cozy ohne beides.
const stufeOf = () => (!isCozy() ? 'plan' : st.watch ? 'watch' : st.hilf ? 'hilf' : 'cozy');
// Alle vier sagen gleich kurz, wie sie heißen und was sie tun; die neue Meldung ersetzt die alte sofort (Spieletest 3, Punkt 68)
const MODUSTXT = {
  watch: () => 'Zuschauen: ' + figN() + ' macht alles allein.', hilf: () => 'Mithilfe: ' + figN() + ' pflegt, du säst und erntest.',
  cozy: () => 'Gärtnern: Du machst alles selbst.', plan: () => 'Planen: Beete planen und Werte ansehen.'
};
// Dasselbe in der Auswahl (modeDialog in 83-cozy.js), ein Satz mehr
const MODUSSATZ = {
  watch: () => figN() + ' macht alles allein, baut auch und stellt um. Du siehst zu.', hilf: () => figN() + ' gießt, jätet und düngt. Du säst, erntest und entscheidest.',
  cozy: () => 'Du machst alle Handgriffe selbst.', plan: () => 'Alles auf einen Blick: Beete, Fruchtfolge und Termine im Einzelnen.'
};
const modusSagt = (s) => toast(MODUSTXT[s](), null, null, 0, true);
const setStufe = (s, still) => { const war = st.watch; stufeSetz(s, still); vorhZeig(); if (war && !st.watch) vorhBericht(); };
const watchFrei = () => { if (!stufenAn() || PROFILE.watchFrei || gartenJahr() >= 2 || (typeof ownPicks === 'function' && ownPicks().length > 0) || (typeof ACTS !== 'undefined' && ACTS.length >= 3)) { if (stufenAn()) PROFILE.watchFrei = true; return true; } return false; };
const stufeSetz = (s, still) => { // still: gerade in der Auswahl gelesen
  if (s === stufeOf()) return; if (toolArm) toolSetz(null);
  if (s === 'plan' && !darf('planen')) { toast('„Planen“ kommt mit der Stufe Beetkenner dazu.'); return; }
  if ((s === 'watch' || s === 'hilf') && !frei('zuschauen')) { toast((s === 'watch' ? 'Zuschauen' : 'Mithilfe') + ' kommt im Tutorial.'); return; }
  if (s === 'watch' && !watchFrei()) { toast('Zuschauen wird frei, sobald du ein paar Handgriffe selbst gemacht hast.'); return; }
  benutzt('m_' + s); if (!still) modusSagt(s);
  if (s === 'plan') { if (st.watch) folgeVorher(); st.watch = st.hilf = false; setUiMode('plan'); return; }
  if (!isCozy()) setUiMode('cozy');
  st.hilf = s === 'hilf';
  if (st.watch !== (s === 'watch')) watchSet(s === 'watch');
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

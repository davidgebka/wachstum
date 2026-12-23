// ---------- Tutorial mit Freischalten (docs/archiv/roadmap-bis-v0.45.md, D4) ----------
// Der einzige Einstieg (B4): „Garten übernehmen“ (bepflanzt, Mitte Mai) und „Selbst anlegen“ (leer, Ende März) sind zwei Startpunkte desselben Tutorials.
// Stufe Gärtnern, neues Spiel: jeder Schritt erklärt kurz, schaltet eine Kennung frei (12b-kennung.js) und wartet,
// bis man es getan hat. Der Stand steht im Profil (st.tut = { i, fr }); null heißt: alles frei.
// Ohne Tutorialfeld (alter Spielstand, Überspringen, Stufe Planen, fertig) ist immer alles frei.
// Das Tutorial zeigt nur auf Kennungen; welche Knöpfe dazugehören, steht allein im Verzeichnis KENN.
const tutNow = () => ({
  s: cells.reduce((n, c) => n + c.plan.length, 0), // auch Kräuter und andere Mehrjährige zählen
  w: ACTS.filter((e) => e.t === 'water' && (e.y || Y0) === st.year).length,
  h: ownPicks().length,
  c: ACTS.filter((e) => (e.t === 'comp' || e.t === 'turn') && (e.y || Y0) === st.year).length,
  t: GARD.trees.length,
  f: cells.filter((c) => !phaseOf(c, st.day)).length,
  r: typeof RAST !== 'undefined' && !!RAST.on
});
// k: Kennung, die der Schritt freischaltet · ok: Knopf „Verstanden“ statt Handlung · done(Anfang, jetzt): geschafft?
// alt: zusätzlich ein Knopf „Weiter“, falls die Handlung gerade nicht geht (Kompost: Haufen leer; Pause: Figur verdeckt) · garten: Schritt zeigt den ganzen Garten
const TUT = [
  { k: 'saeen', get t() { return tutFresh() ? 'Erstes Beet säen' : 'Ein Feld bepflanzen'; },
    x: () => (tutFresh() ? 'Tippe auf ein Beet, dann auf ein freies Feld und auf „Säen und pflanzen“. Such dir eine Samentüte aus.'
      : 'Tippe auf ein Beet. Such ein Feld, das frei oder abgeerntet ist, und tippe auf „Säen und pflanzen“. Ist alles belegt, räum ein Feld mit „Abräumen“ frei.'), done: (b, n) => n.s > b.s || n.f > b.f },
  { k: 'giessen', t: 'Gießen', x: () => 'Pflanzen brauchen Wasser. Tippe in einem Beet mit Pflanzen auf „Gießen“. Deine Figur holt die Kanne.', done: (b, n) => n.w > b.w },
  { k: 'wetter', t: 'Wetter lesen', x: () => 'Oben stehen Tag, Wärme und Regen. Heiß und trocken heißt gießen. Nach Regen darf die Kanne stehen bleiben.', ok: true, garten: true },
  { k: 'rast', get t() { return (REG.pause && REG.pause.kopf) || 'Pause machen'; }, x: () => 'Tippe im Garten auf deine Figur und dann auf „' + ((REG.pause && REG.pause.kopf) || 'Pause machen') + '“. Gärtnern darf gemütlich sein.', done: (b, n) => n.r, alt: true, garten: true },
  { k: 'ernten', t: 'Ernten', x: () => 'Reifes erntest du im Beet oder bei den Aufgaben. Noch nichts reif? Unter „Zeit“ lässt „Vorspulen“ die Tage laufen.', done: (b, n) => n.h > b.h },
  { k: 'kompost', t: 'Kompost', x: () => 'Kompost macht den Boden satt. Tippe im Beet auf „Düngen“ oder setze unter „Garten“ den Haufen um. Ist der Haufen noch nicht reif, geht es mit „Weiter“.', done: (b, n) => n.c > b.c, alt: true },
  { k: 'baeume', t: 'Bäume', x: () => 'Ein Obstbaum trägt jahrelang. Tippe unter „Garten“ auf „Obstbaum pflanzen“ und such dir eine freie Ecke.', done: (b, n) => n.t > b.t || n.t >= 6 },
  { k: 'planen', t: 'Planen & Erweitern', x: () => 'Dein Garten lässt bewusst Platz frei. Tippe auf „Planen“, um eigene Beete, Wege oder Deko anzulegen — dann ist alles frei.', garten: true }
];
// Stand bei Schritt i: alle Kennungen bis dahin sind frei
const tutAt = (i, v) => (v === 'fresh' ? { i, fr: TUT.slice(0, i + 1).map((s) => s.k), v } : { i, fr: TUT.slice(0, i + 1).map((s) => s.k) });
// Kurzer Einstieg je Region (I6): beim ersten Besuch drei Schritte zu dem, was hier anders ist. Er steht im selben Kasten wie das Tutorial und kommt davor, nie daneben.
let introI = -1;
const introWeiter = (ende) => { introI = ende || introI + 1 >= REG.intro.length ? -1 : introI + 1; tutTxt = ''; tutShow(); layoutBars(); };
const tutFresh = () => !!(st.tut && st.tut.v === 'fresh');
let tutB = null, tutTxt = '';
const tutShow = () => {
  const el = $('#coach'), neu = introI >= 0, on = neu || (st.tut != null && isCozy()), S = on && !neu && TUT[st.tut.i];
  el.hidden = !on; document.body.classList.toggle('guiding', on); document.body.classList.remove('gsow'); document.body.classList.toggle('gwetter', !!S && S.k === 'wetter');
  if (neu) {
    const [t, x] = REG.intro[introI], txt = 'neu|' + introI; if (txt === tutTxt) return; tutTxt = txt;
    el.innerHTML = '<span>Neu hier: ' + esc(REG.n) + ' · ' + (introI + 1) + '\u00a0von\u00a0' + REG.intro.length + '</span><b>' + esc(t) + '</b><p>' + esc(x) + '</p><div class="coachB"><button id="coachOk">' + (introI + 1 < REG.intro.length ? 'Weiter' : 'Los geht’s') + '</button><button id="coachX">Überspringen</button></div>';
    $('#coachOk').onclick = () => introWeiter(); $('#coachX').onclick = () => introWeiter(true); return;
  }
  if (!on) { tutTxt = ''; return; }
  const txt = S.t + '|' + S.x() + '|' + st.tut.i; if (txt === tutTxt) return; tutTxt = txt;
  el.innerHTML = '<span>Tutorial · ' + (st.tut.i + 1) + ' von ' + TUT.length + '</span><b>' + esc(S.t) + '</b><p>' + esc(S.x()) + '</p><div class="coachB">' + (S.ok || S.alt ? '<button id="coachOk">' + (S.ok ? 'Verstanden' : 'Weiter') + '</button>' : '') + '<button id="coachX">Überspringen</button></div>';
  $('#coachX').onclick = () => tutEnd();
  if (S.ok || S.alt) $('#coachOk').onclick = tutNext;
  kennApply();
};
const tutNext = () => {
  if (st.tut == null) return;
  const i = st.tut.i + 1; if (i >= TUT.length) { tutEnd(true); return; }
  st.tut = tutAt(i, st.tut.v); tutB = Object.assign({ i }, tutNow()); tutTxt = ''; // Anfang sofort merken, sonst zählt ein schneller Handgriff nicht
  if (mq.matches) tab('plant');
  if (TUT[i].garten && st.lvl !== 'garden') goGarden(); // die Figur steht im Garten, nicht im Beetbild
  tutShow(); renderPanel(); save();
};
// fertig (done) oder übersprungen: alles frei
const tutEnd = (done) => {
  if (st.tut == null) return;
  const last = st.tut.i >= TUT.length - 1; st.tut = null; tutB = null; tutTxt = '';
  tutShow(); kennApply(); renderPanel(); save();
  toast(done || last ? 'Geschafft! Jetzt ist alles frei. Viel Freude im Garten.' : 'Alles ist frei. Die Lupe oben im Panel erklärt jederzeit, warum.');
  if (st.chrAuto) setTimeout(chrOffer, 3800);
};
// in jedem Bild (Cozy): Schritt prüfen
const tutTick = () => {
  if (st.tut == null || !isCozy()) return;
  if (!tutB || tutB.i !== st.tut.i) { tutB = Object.assign({ i: st.tut.i }, tutNow()); tutShow(); }
  const S = TUT[st.tut.i]; if (dlg.open || !S.done) return;
  if (S.done(tutB, tutNow())) tutNext();
};
const freiesFeld = (b) => b.cells.find((c) => !phaseOf(c, st.day) && !c.plan.some((p) => p.a > st.day)) || b.cells.find((c) => !phaseOf(c, st.day));
const tutFreiBeet = () => { const b = BEDS.slice().sort((x, y) => y.cells.filter((c) => !phaseOf(c, st.day)).length - x.cells.filter((c) => !phaseOf(c, st.day)).length)[0]; return b && freiesFeld(b) && document.querySelector('.czBed[data-bed="' + b.n + '"]'); };
// liegt der Knopf in einem anderen Bereich, zeigt das Tutorial auf dessen Reiter (Ernten ohne Reifes: „Zeit“, dort auf Vorspulen)
const tutBereich = (k) => { const t = { ernten: czTasks(Math.floor(st.day)).some((x) => /^harvest/.test(x.act)) ? 'heute' : 'zeit', kompost: 'garten', baeume: 'garten' }[k]; if (!t) return null; const e = [...document.querySelectorAll(st.sideTab === t || (t === 'zeit' && zeitUnten()) ? (t === 'zeit' ? '[data-skip]' : '.none') : '.sideTabs [data-st=' + t + ']')].find((x) => x.getClientRects().length); return e || null; };
// Sperre und Zeiger auf die Elemente setzen, immer neu (das Panel wird laufend neu gezeichnet)
const kennApply = () => {
  document.querySelectorAll('.gesperrt,.kennZeig').forEach((e) => { e.classList.remove('gesperrt', 'kennZeig'); if (e.dataset.kennung) { delete e.dataset.kennung; e.removeAttribute('aria-disabled'); } });
  if (st.tut == null) return;
  KENN_KEYS.forEach((k) => { if (!frei(k)) kennEls(k).forEach((e) => { e.classList.add('gesperrt'); e.dataset.kennung = k; e.setAttribute('aria-disabled', 'true'); }); });
  const S = TUT[st.tut.i], z = S && ((S.k === 'saeen' && st.lvl === 'garden' && tutFreiBeet()) || kennZiel(S.k) || tutBereich(S.k)); if (z) z.classList.add('kennZeig');
};
// Gesperrtes antippen: nichts tun, kurzer Hinweis
document.addEventListener('click', (e) => {
  if (st.tut == null || !e.target.closest) return;
  const g = e.target.closest('.gesperrt'); if (!g) return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  toast('Das kommt im Tutorial: ' + (KENN[g.dataset.kennung] ? KENN[g.dataset.kennung].n : 'mehr') + '.');
}, true);
let kennQ = 0;
new MutationObserver(() => { if (kennQ || (st.tut == null && !document.querySelector('.gesperrt,.kennZeig'))) return; kennQ = requestAnimationFrame(() => { kennQ = 0; kennApply(); }); }).observe(document.body, { childList: true, subtree: true });
// Start: neues Spiel oder „Kurze Tour“ in Gärtnern. fresh: leere Beete Ende März, sonst der bepflanzte Garten wie er ist.
const tutBegin = (fresh) => {
  if (fresh) { CMD.fresh(); st.day = 80; st.seen = 80; lastDay = 80; lbls.forEach((el, n) => { const b = BEDS[n]; if (b) el.innerHTML = beetN(b); }); }
  st.tut = tutAt(0, fresh ? 'fresh' : undefined); st.t0 = [st.year, Math.floor(st.day)]; tutB = null; tutTxt = ''; czSkip = null; setSpeed(0);
  if (st.lvl !== 'garden') goGarden();
  updWheel(); refresh(true); tutShow(); save(); if (mq.matches) tab('plant');
};
// Einmalige Regionsbegrüßung (REG.intro), falls noch nicht gesehen
const regIntroMaybe = () => {
  if (!REG || !(REG.intro || []).length || !store) return;
  const key = 'wachstum-intro-' + (typeof REGK !== 'undefined' ? REGK : 'sued');
  try { if (store.getItem(key)) return; store.setItem(key, '1'); } catch (e) { return; }
  const zeig = () => {
    if (dlg.open || tourI >= 0) { setTimeout(zeig, 800); return; }
    introI = 0; tutTxt = ''; tutShow(); layoutBars();
  };
  setTimeout(zeig, 900);
};
regIntroMaybe();

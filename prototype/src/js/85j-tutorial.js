// ---------- Tutorial mit Freischalten (docs/archiv/roadmap-bis-v0.45.md, D4) ----------
// Der einzige Einstieg (B4): „Garten übernehmen“ (bepflanzt, Mitte Mai) und „Selbst anlegen“ (leer, Ende März) sind zwei Startpunkte desselben Tutorials.
// Stufe Gärtnern, neues Spiel: jeder Schritt erklärt kurz, schaltet eine Kennung frei (12b-kennung.js) und wartet,
// bis man es getan hat. Der Stand steht im Profil (st.tut = { i, fr }); null heißt: alles frei.
// Ohne Tutorialfeld (alter Spielstand, Überspringen, Stufe Planen, fertig) ist immer alles frei.
// Das Tutorial zeigt nur auf Kennungen; welche Knöpfe dazugehören, steht allein im Verzeichnis KENN.
const tutNow = () => ({
  s: SAAT.n, // nur, was wirklich in die Erde kommt; Vorgemerktes zählt nicht (78-befehle.js)
  w: ACTS.filter((e) => e.t === 'water' && (e.y || Y0) === st.year).length,
  h: ownPicks().length,
  c: ACTS.filter((e) => (e.t === 'comp' || e.t === 'turn') && (e.y || Y0) === st.year).length,
  z: wishOn() ? wishOn().k.length : 0,
  beet: st.lvl === 'bed', v: Object.keys(st.vb).length, u: Object.fromEntries(['rezepte', 'buch', 'suche', 'bauen', 'modus'].map((k) => [k, PROFILE.nutzt[k] || 0])),
  r: typeof RAST !== 'undefined' && !!RAST.on
});
const regnet = (d) => WX.rain[dI(d)] >= 0.5;
const amZeitKnopf = () => 'Unten bei der Uhr lässt „Vorspulen“';
const pauseN = () => (REG.pause && REG.pause.kopf) || 'Pause machen';
// k: Kennung, die der Schritt freischaltet · auch: weitere · done(Anfang, jetzt): geschafft? · gut: Text, während die Figur es noch tut
// garten: Schritt zeigt den ganzen Garten. „Weiter“ gibt es in jedem Schritt, „Tutorial beenden“ schaltet alles frei.
const TUTS = {
  saeen: { k: 'saeen', get t() { return tutFresh() ? 'Erstes Beet säen' : 'Ein Feld bepflanzen'; },
    x: () => (tutFresh() ? 'Tippe auf ein Beet, dann auf ein freies Feld und auf „Säen und pflanzen“. Such dir eine Samentüte aus.'
      : 'Tippe auf ein Beet, dann auf ein freies Feld und auf „Säen und pflanzen“. Ist alles belegt, räum ein Feld mit „Abräumen“ frei.'), done: (b, n) => n.s > b.s, gut: 'Gut so! Deine Figur bringt es in die Erde.' },
  wetter: { k: 'wetter', t: 'Wetter lesen', x: () => (regnet(st.day) ? 'Oben stehen Tag, Wärme und Regen. Heute regnet es, da bleibt die Kanne stehen. Wir warten, bis es trocken ist.' : 'Oben stehen Tag, Wärme und Regen. Heute ist es trocken, da ist Gießen dran. Nach Regen darf die Kanne stehen bleiben.'), garten: true },
  giessen: { k: 'giessen', t: 'Gießen', x: () => 'Frisch Gesätes und Gepflanztes braucht gleich Wasser. Tippe in deinem Beet auf „Gießen“. Deine Figur holt die Kanne.', done: (b, n) => n.w > b.w, gut: 'Gut so! Schau zu, wie deine Figur gießt.' },
  // Kapitel nach dem Ankommen (85z-einmal.js). ziel: worauf gezeigt wird, wenn es keine Kennung dafür gibt
  noetig: { k: 'pflege', t: 'Was braucht das Beet?', x: () => 'Tippe auf ein Beet. Oben steht, was es jetzt braucht. Was nur hilft, steht darunter.', done: (b, n) => n.beet, ziel: ['.bedLbl', '.czBed'], garten: true },
  korb: { k: 'pflege', t: 'Was wird daraus?', x: () => 'Deine Ernte liegt im Vorratskorb. Öffne unten die Bücher und dann „Vorratskorb und Rezepte“.', done: (b, n) => n.u.rezepte > b.u.rezepte, ziel: ['#secPlant [data-act=czColl]', '.sideTabs [data-st=buecher]'], garten: true },
  vogel: { k: 'pflege', t: 'Einen Vogel antippen', x: () => 'Vögel kommen und gehen. Siehst du einen, tippe ihn an, dann kommt er ins Vogelbuch.', done: (b, n) => n.v > b.v, garten: true },
  buch: { k: 'pflege', t: 'Das Gartenbuch', x: () => 'Pflanzen, Vögel, Rezepte und Ziele: Hier schlägst du alles nach. Öffne unten die Bücher.', done: (b, n) => n.u.buch > b.u.buch, ziel: ['#secPlant [data-act=nbuch]', '.sideTabs [data-st=buecher]'], garten: true },
  suche: { k: 'pflege', t: 'Die Suche', x: () => 'Du findest etwas nicht? Tippe auf die Lupe, ein paar Buchstaben genügen.', done: (b, n) => n.u.suche > b.u.suche, ziel: ['#suchBtn'], garten: true },
  bauen: { k: 'pflege', t: 'Etwas bauen', x: () => 'Tippe auf den Hammer und sieh dich um. Wie wäre es mit einer Bank?', done: (b, n) => n.u.bauen > b.u.bauen, ziel: ['#secPlant [data-act=bauen]', '.sideTabs [data-st=garten]'], garten: true },
  modus: { k: 'pflege', t: 'Wer macht was?', x: () => 'Du kannst alles selbst machen, dir helfen lassen oder nur zusehen. Tippe oben auf den Modus.', done: (b, n) => n.u.modus > b.u.modus, ziel: ['#modeBtn'], garten: true },
  rast: { k: 'rast', get t() { return pauseN(); }, x: () => 'Tippe im Garten auf deine Figur und dann auf „' + pauseN() + '“. Gärtnern darf gemütlich sein.', done: (b, n) => n.r, garten: true },
  ernten: { k: 'ernten', t: 'Ernten', x: () => 'Reifes erntest du im Beet oder bei den Aufgaben. Noch nichts reif? ' + amZeitKnopf() + ' die Tage laufen, bis etwas zu tun ist.', done: (b, n) => n.h > b.h, gut: 'Deine erste eigene Ernte!' },
  kompost: { k: 'kompost', get t() { return DW.n; }, x: () => DW.n + ' macht den Boden satt. Tippe im Beet auf „Düngen“ oder im Garten auf den ' + (GIBT.kompost ? 'Komposthaufen' : 'Schlammplatz am Ufer') + '.', done: (b, n) => n.c > b.c, gut: 'Gut so! Das freut den Boden.' },
  wuenschen: { k: 'wuenschen', t: 'Wunschgemüse', x: () => 'Was möchtest du dieses Jahr ernten? Tippe auf „Wünschen“ und such dir bis zu drei aus. Zur Säzeit erinnere ich dich.', done: (b, n) => n.z > b.z, garten: true },
  // Schluss in „Gärtnern“ (X6): kein Zeiger, kein Handgriff, nur wie es weitergeht
  schluss: { k: 'planen', t: 'Das war’s, der Garten gehört dir', x: () => '' + 'Unten ganz links stehen alle Aufgaben und Ziele, der Hammer öffnet Beete, Bäume und Deko.' + (stufenAn() ? ' Mit jedem geschafften Ziel wächst deine Stufe, dann kommt Neues dazu.' : ' Alles andere zeige ich dir, wenn es so weit ist.'), garten: true, ende: true }
};
// Zwei Wege: Im bepflanzten Garten wird bald geerntet. Wer selbst anlegt, sät erst weiter; die erste Ernte erklärt später eine Karte (85z-einmal.js).
const ANKOMMEN = ['saeen', 'wetter', 'giessen', 'rast', 'schluss'];
const TUTWEG = { take: ANKOMMEN, fresh: ANKOMMEN, pflegen: ['noetig', 'kompost', 'wuenschen'], ernte: ['ernten', 'korb'], entdecken: ['vogel', 'buch', 'suche'], gestalten: ['bauen', 'modus'] };
const istKap = (v) => KAPV.includes(v) && v !== 'fresh';
const tutWeg = (v) => TUTWEG[KAPV.includes(v) ? v : 'take'].filter((id) => (id !== 'kompost' || DUENGER) && (id !== 'giessen' || GIBT.wasser)).map((id) => TUTS[id]);
const tutS = () => (st.tut == null ? null : tutWeg(st.tut.v)[st.tut.i]);
// Stand bei Schritt i: alle Kennungen bis dahin sind frei
const tutAt = (i, v) => Object.assign({ i, fr: istKap(v) ? KENN_KEYS.slice() : [...new Set(tutWeg(v).slice(0, i + 1).flatMap((s) => [s.k].concat(s.auch || [])))] }, KAPV.includes(v) ? { v } : {});
// Kurzer Einstieg je Region (I6): beim ersten Besuch drei Schritte zu dem, was hier anders ist. Er steht im selben Kasten wie das Tutorial und kommt davor, nie daneben.
let introI = -1, introBald = false; // introBald: Die Begrüßung steht an, andere Karten warten
const introDa = () => introI >= 0 || introBald || st.tut != null; // erst die Einführung, dann Vorschläge
// Der letzte Schritt nennt immer das Ziel des Gartens (REG.ziel, Spieletest 7, Punkt 114)
const introL = () => (REG.intro.length ? REG.intro.concat(REG.ziel ? [['Darum geht es hier', REG.ziel]] : []) : []);
const introWeiter = (ende) => { introI = ende || introI + 1 >= introL().length ? -1 : introI + 1; tutTxt = ''; tutShow(); layoutBars(); if (introI < 0) vorhZeig(); };
const tutFresh = () => !!(st.tut && st.tut.v === 'fresh');
let tutB = null, tutTxt = '', tutWart = 0, tutRuhe = 0, tutTag = -1;
const tutShow = () => {
  if (st.tut != null && !tutS()) st.tut = null; // Stand aus einer Version mit mehr Schritten
  const el = $('#coach'), neu = introI >= 0, on = neu || (st.tut != null && isCozy()), S = on && !neu && tutS();
  el.hidden = !on; document.body.classList.toggle('guiding', on); document.body.classList.remove('gsow'); document.body.classList.toggle('gwetter', !!S && S.k === 'wetter'); document.body.classList.toggle('gsuche', !!S && S === TUTS.suche);
  if (neu) {
    const [t, x] = introL()[introI], txt = 'neu|' + introI; if (txt === tutTxt) return; tutTxt = txt;
    el.innerHTML = '<span>Neu hier: ' + esc(REG.n) + ' · ' + (introI + 1) + '\u00a0von\u00a0' + introL().length + '</span><b>' + esc(t) + '</b><p>' + esc(x) + '</p><div class="coachB"><button id="coachOk">' + (introI + 1 < introL().length ? 'Weiter' : 'Los geht’s') + '</button><button id="coachX">Überspringen</button></div>';
    $('#coachOk').onclick = () => introWeiter(); $('#coachX').onclick = () => introWeiter(true); return;
  }
  if (!on) { tutTxt = ''; return; }
  if (!st.tut.fr.includes(S.k)) st.tut = tutAt(st.tut.i, st.tut.v); // Stand aus einer älteren Version mit anderer Reihenfolge
  const x = tutWart ? S.gut : S.x(), warten = S.k === 'wetter' && regnet(st.day), txt = S.t + '|' + x + '|' + st.tut.i + '|' + warten; if (txt === tutTxt) return; tutTxt = txt;
  el.innerHTML = '<span>' + (istKap(st.tut.v) ? KAPITEL.find((k) => k[0] === st.tut.v)[1] : 'Tutorial') + ' · ' + (st.tut.i + 1) + ' von ' + tutWeg(st.tut.v).length + '</span><b>' + esc(S.t) + '</b><p>' + esc(x) + '</p><div class="coachB"><button id="coachOk">' + (S.ende ? 'Los geht’s' : warten ? 'Warten' : 'Weiter') + '</button>' + (S.ende ? '' : '<button id="coachX" aria-label="Tutorial beenden"><i>Tutorial beenden</i><i>Beenden</i></button>') + '</div>';
  if (!S.ende) $('#coachX').onclick = () => tutEnd();
  $('#coachOk').onclick = () => (S.k === 'wetter' && regnet(st.day) ? tutTrocken() : tutNext());
  kennApply();
};
// Es regnet: die Tage laufen bis zum nächsten trockenen (czSkipDay in 83-cozy.js), dort geht das Tutorial weiter
const tutTrocken = () => { czSkipStart(false); czSkip.trocken = true; };
const tutNext = () => {
  if (st.tut == null) return;
  const i = st.tut.i + 1; tutWart = 0; if (i >= tutWeg(st.tut.v).length) { tutEnd(true); return; }
  st.tut = tutAt(i, st.tut.v); tutB = Object.assign({ i }, tutNow()); tutTxt = ''; // Anfang sofort merken, sonst zählt ein schneller Handgriff nicht
  tab('plant');
  if (tutS().garten && st.lvl !== 'garden') goGarden(); // die Figur steht im Garten, nicht im Beetbild
  tutShow(); renderPanel(); $('#secPlant').scrollTop = 0; save();
};
// fertig (done) oder beendet: alles frei
const tutEnd = (done) => {
  if (st.tut == null) return;
  const last = st.tut.i >= tutWeg(st.tut.v).length - 1, kap = istKap(st.tut.v) && KAPITEL.find((k) => k[0] === st.tut.v); if (done || (last && !kap)) PROFILE.kap[kap ? kap[0] : 'start'] = 1; einmalZuletzt = performance.now() - 25000; // eine Viertelminute Ruhe, dann darf der nächste Zettel kommen
  st.tut = null; tutB = null; tutTxt = ''; tutWart = 0; figZeig();
  if (!kap && (done || last) && st.speed === 0) tempoSetz(1); // 1 = „Spielen“, nicht „Schnell“
  tutShow(); kennApply(); renderPanel(); save();
  if (kap) { if (done) toast('Geschafft: „' + kap[1] + '“'); } else toast(done || last ? 'Viel Freude im Garten!' : (stufenAn() ? '' : 'Alles ist frei. ') + 'Das Tutorial findest du jederzeit im Menü wieder.');
};
// in jedem Bild (Cozy): Schritt prüfen. Ist es geschafft, sieht man der Figur erst noch zu (höchstens zwölf Sekunden).
const tutTick = () => {
  if (st.tut == null || !isCozy()) return;
  if (!tutB || tutB.i !== st.tut.i) { tutB = Object.assign({ i: st.tut.i }, tutNow()); tutWart = 0; tutShow(); }
  if (tutTag !== Math.floor(st.day)) { tutTag = Math.floor(st.day); tutShow(); }
  figZeig();
  const S = tutS(); if (dlg.open || !S.done) return;
  const t = performance.now();
  if (!tutWart) { if (!S.done(tutB, tutNow())) return; if (!S.gut) { if (S.k !== 'rast') { tutNext(); return; } } tutWart = tutRuhe = t; if (S.gut) tutShow(); return; }
  if (S.k === 'rast' ? RAST.phase !== 'sit' && RAST.on : FIG.path.length || FIG.act || FIG.queue || FIG.carry) tutRuhe = t;
  // Im Beet bleibt der Schritt stehen, bis man „Weiter“ tippt oder selbst zurück in den Garten geht (144)
  if ((S.k === 'saeen' || S.k === 'giessen') && st.lvl === 'bed') return;
  if (t - tutRuhe > (S.k === 'rast' ? 2500 : 1200) || t - tutWart > 12000) tutNext();
};
// Pause: ein Ring um die Figur zeigt, wen man antippt, und macht sie auch am Handy leicht zu treffen
const figRing = $('#figZeig');
const figZeig = () => {
  const S = tutS(), an = !!S && S.k === 'rast' && st.lvl === 'garden' && !objAt && !RAST.on && chr.visible && !dlg.open; figRing.hidden = !an; if (!an) return;
  const [x, y] = proj(chr.position.x, chr.position.y + CHRH * 0.5, chr.position.z); figRing.style.left = r1(x) + 'px'; figRing.style.top = r1(y) + 'px';
};
figRing.onclick = () => { const x = OBJX.find((o) => o.k === 'fig'), m = x && x.mesh(); if (m) objOpen('fig', m); };
// Schritte, in denen gesät wird: ein angetipptes Beet öffnet gleich ein freies Feld
const tutSaet = () => { const S = tutS(); return !!S && S.k === 'saeen'; };
const freiesFeld = (b) => b.cells.find((c) => !phaseOf(c, st.day) && !c.plan.some((p) => p.a > st.day)) || b.cells.find((c) => !phaseOf(c, st.day));
const beetZiel = (n) => (!blattAuf() ? lbls[n] : document.querySelector('.czBed[data-bed="' + n + '"]')); // am Handy ist die Liste zu, dort zeigt es auf das Schild im Garten
const tutFreiBeet = () => { const b = BEDS.slice().sort((x, y) => y.cells.filter((c) => !phaseOf(c, st.day)).length - x.cells.filter((c) => !phaseOf(c, st.day)).length)[0]; return b && freiesFeld(b) && beetZiel(b.n); };
// liegt der Knopf in einem anderen Bereich, zeigt das Tutorial auf dessen Reiter (Ernten ohne Reifes: „Zeit“, dort auf Vorspulen)
const tutBereich = (k) => { const t = { ernten: czTasks(Math.floor(st.day)).some((x) => /^harvest/.test(x.act)) ? 'heute' : 'zeit', kompost: 'garten', wuenschen: 'heute' }[k]; if (!t) return null; const e = [...document.querySelectorAll((st.sideTab === t && !(mq.matches && !blattAuf())) ? (t === 'zeit' ? '[data-skip]' : '.none') : '.sideTabs [data-st=' + t + ']')].find((x) => x.getClientRects().length); return e || null; };
const zielSicht = (L) => { for (const s of L) { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); if (e) return e; } return null; };
// Sperre und Zeiger auf die Elemente setzen, immer neu (das Panel wird laufend neu gezeichnet)
const kennApply = () => {
  const S = tutS(), z = st.tut != null && S && introI < 0 && !tutWart && !S.ende && ((S.ziel && zielSicht(S.ziel)) || (S.k === 'saeen' && st.lvl === 'garden' && tutFreiBeet()) || (S.k === 'giessen' && st.lvl === 'garden' && beetZiel(SAAT.b)) || kennZiel(S.k) || tutBereich(S.k)) || null;
  document.querySelectorAll('.gesperrt').forEach((e) => { e.classList.remove('gesperrt'); if (e.dataset.kennung) { delete e.dataset.kennung; e.removeAttribute('aria-disabled'); } });
  document.querySelectorAll('.kennZeig').forEach((e) => { if (e !== z) e.classList.remove('kennZeig'); });
  if (st.tut == null) return;
  KENN_KEYS.forEach((k) => { if (!frei(k)) kennEls(k).forEach((e) => { e.classList.add('gesperrt'); e.dataset.kennung = k; e.setAttribute('aria-disabled', 'true'); }); });
  if (z && !z.classList.contains('kennZeig')) z.classList.add('kennZeig');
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
const freshDay = () => (REG.jahrAb && REG.jahrAb !== 1 ? 10 : 80);
const tutBegin = (fresh) => {
  if (stufeOf() !== 'cozy') setStufe('cozy', true);
  if (fresh) { const fd = freshDay(); CMD.fresh(); st.day = fd; st.seen = fd; lastDay = fd; lbls.forEach((el, n) => { const b = BEDS[n]; if (b) el.innerHTML = beetN(b); }); }
  st.tut = tutAt(0, fresh ? 'fresh' : undefined); st.t0 = [st.year, Math.floor(st.day)]; tutB = null; tutTxt = ''; czSkip = null; setSpeed(0);
  if (st.lvl !== 'garden') goGarden();
  updWheel(); refresh(true); tutShow(); save(); tab('plant');
};
// Einmalige Regionsbegrüßung (REG.intro), falls noch nicht gesehen
const regIntroMaybe = () => {
  if (!REG || !(REG.intro || []).length || !store) return;
  const key = 'wachstum-intro-' + REGK;
  try { if (store.getItem(key)) return; store.setItem(key, '1'); } catch (e) { return; }
  const zeig = () => {
    if (dlg.open || tourI >= 0) { setTimeout(zeig, 800); return; }
    introBald = false; introI = 0; vorhSchild(); tutTxt = ''; tutShow(); layoutBars();
  };
  introBald = true;
  setTimeout(zeig, 900);
};
regIntroMaybe();

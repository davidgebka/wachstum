// ---------- Einmal zeigen (Etappe X, X3 und X7): was das Spiel kann, im passenden Moment und nur beim ersten Mal ----------
// Nur für neue Spiele: das erste Öffnen setzt st.gloss.x_neu (95-tour.js). Was gezeigt wurde, steht als st.gloss.x_<id> im Profil, gilt also für alle Gärten.
// Immer eine Karte auf einmal (docs/stil/meldungen.md), nie während Tutorial, Vorspulen oder Zuschauen; dazwischen bleibt Ruhe.
const reifesBeet = (d) => BEDS.find((b) => ripeIn(b, d).length);
const EINMAL = [
  { id: 'kiste', nie: () => GIBT.huette, wann: () => st.lvl === 'garden',
    k: 'Bauen', t: () => 'Die rote ' + SHN().n, x: 'Darin steckt alles zum Bauen und Einrichten: neue Beete, Möbel, Lampen und Technik. Tippe sie im Garten an, wenn du etwas verändern willst.', b: 'Kiste öffnen', f: () => objOpen('shed', shedG) },
  { id: 'schuppen', nie: () => !GIBT.huette || !!st.gloss.x_shed, wann: (d) => st.lvl === 'garden' && seitNeu(d) >= 12,
    k: 'Bauen', t: () => 'Schon ' + (SHN().am ? 'hineingeschaut?' : 'entdeckt?'), x: () => SHN().n + ': Tippe darauf, dann kannst du bauen, einrichten und umgestalten.', b: 'Ansehen', f: () => objOpen('shed', shedG) },
  // nie: schon bekannt, dann wird es still abgehakt · wann: jetzt passt es
  { id: 'ernte', nie: () => ownPicks().length > 0, wann: (d) => !!reifesBeet(d), eilt: true,
    k: 'Erntezeit', t: () => 'Zum ersten Mal reif: ' + listK(ripeIn(reifesBeet(today()), today()).map(([k]) => nmK(k))),
    x: () => 'Reifes erntest du selbst: Tippe im Garten auf die Pflanze oder im Beet auf „Ernten“. Es bleibt ein paar Tage gut.', b: 'Zum Beet', f: () => { const b = reifesBeet(today()); if (b) focusBed(b.n); } },
  { id: 'vogel', nie: () => Object.keys(st.vb).length > 0, wann: () => st.lvl === 'garden' && BIRDS.some((B) => B.m.visible),
    k: 'Besuch im Garten', t: 'Ein Vogel ist da', x: 'Tippe ihn an, dann kommt er ins Vogelbuch. Seltene Arten bringen mehr Punkte.', b: 'Ins Vogelbuch', f: () => birdBook() },
  { id: 'rezepte', nie: () => Object.keys(st.rcp).length > 1, wann: () => ownPicks().length > 0,
    k: 'Aus deiner Ernte', t: 'Was wird daraus?', x: 'Deine Ernte liegt im Vorratskorb. Mit den passenden Zutaten kommen nach und nach Rezepte aus der Gegend dazu.', b: 'Rezepte ansehen', f: () => czColl() },
  { id: 'tisch', nie: () => !tischAn() || !!tischDa(), wann: () => ownPicks().length > 0 && !tischBauNein(1),
    k: 'Wofür die Ernte?', t: 'Ein Tisch am Zaun', x: 'Du hast genug Bretter für einen Tisch. Was du darauf stellst, isst der Block, und wer satt ist, hilft dir im Garten.', b: 'Ansehen', f: () => tischDialog() },
  { id: 'kisten', nie: () => !kistenAn() || kistenV().n > 0, wann: (d) => st.lvl === 'garden' && dunkel(st.year, d) != null,
    k: 'Wofür die Ernte?', t: 'Frisches in der dunklen Zeit', x: () => 'Draußen ist es dunkel, und Grünes kommt nur mit dem Schiff. Was unter deinen Lampen reift, geht jetzt in Kisten in den Ort.', b: 'Ansehen', f: () => kistenDialog() },
  { id: 'winter', nie: () => !vorratAn() || vorratTage() > 0, wann: (d) => st.lvl === 'garden' && d > 180 && rohListe().length > 0,
    k: 'Wofür die Ernte?', t: 'Der Schnee kommt', x: () => 'Vier Monate liegt hier Schnee. Trockne und leg ein, was der Garten hergibt, dann isst das Haus den Winter über davon.', b: 'Ansehen', f: () => haltDialog() },
  { id: 'mauern', nie: () => !mauernAn() || mauerV().v > 0, wann: () => st.lvl === 'garden' && rohListe().length > 0,
    k: 'Wofür die Ernte?', t: 'Die Mauern am Hang', x: 'Über dem Garten sind vier Terrassen eingefallen. Pack aus deiner Ernte eine Vesper, dann kommen samstags Leute und bauen mit dir die Mauern wieder auf.', b: 'Ansehen', f: () => mauerDialog() },
  { id: 'sorten', nie: () => !sortenAn() || !!st.goals.sam1, wann: (d) => st.lvl === 'garden' && seitNeu(d) >= 6,
    k: 'Wofür die Ernte?', t: 'Alte Sorten weitergeben', x: () => 'In deinem Samenkasten liegen ' + listK(REG.sorten.start.map((id) => sorteDef(id).n)) + ', zwei alte Sorten aus der Gegend. Sä sie aus, ernte Samen und verschenk sie im Ort.', b: 'Ansehen', f: () => samDialog() },
  { id: 'welt', nie: () => stufenAn() || WELT_REG.some((r) => r.k !== REGK && weltGardenMeta(r.k).saved), wann: (d) => ownPicks().length > 0 && seitNeu(d) >= 21,
    k: 'Weltkarte', t: 'Es gibt mehr als einen Garten', x: () => 'In ' + listK(WELT_REG.filter((r) => r.k !== REGK && weltPlayable(r)).map((r) => r.de)) + ' wartet je ein eigener Garten, mit anderem Klima, anderen Pflanzen und Festen. Dieser hier bleibt, wie er ist.', b: 'Karte ansehen', f: () => weltDialog() },
  { id: 'klang', nie: () => !!st.sound || !!st.music, wann: (d) => seitNeu(d) >= 5,
    k: 'Klang', t: 'Den Garten hören', x: 'Vögel, Regen und Grillen, dazu leise Musik aus der Gegend. Lautstärke und Auswahl stellst du im Menü ein.', b: 'Klang einschalten', f: () => { setAmb(true); setMusic(true); navBtns(); } },
  { id: 'tiere', nie: () => stufenAn() || nutzAlle().length > 0 || !!nutzBau(), wann: () => nutzArten().some((k) => !nutzWarum(k)) && ownPicks().length > 0 && gartenJahr() >= 2,
    k: 'Stall und Weide', t: 'Platz für Tiere', x: () => 'Dein Garten ist jetzt eingespielt. Wenn du magst, ziehen ' + listK(nutzArten().slice(0, 3).map((k) => NUTZ[k].n)) + ' ein.', b: 'Nutztiere ansehen', f: () => ACT.bauen('Nutztiere') }
];
// Tage, seit dieses Spiel begonnen hat
const seitNeu = (d) => { const a = st.gloss.x_neu; return a ? (st.year - a[0]) * 365 + d - a[1] : 0; };
const einmalMerken = (id) => { st.gloss['x_' + id] = [st.year, Math.floor(st.day)]; };
let einmalT = 0, einmalZuletzt = -1e9;
const einmalTick = (t) => {
  if (t < einmalT) return; einmalT = t + 1000;
  stufenCss(); if ((!st.gloss.x_neu && !stufenAn()) || !isCozy() || st.watch || st.tut != null || introI >= 0 || introBald || tourI >= 0 || czSkip || dlg.open || karteEl.open || objAt || treePlace || czPick || !SIM) return;
  if (toastUndo || $('#toast').classList.contains('on')) return; // erst die Meldung lesen lassen
  const d = Math.floor(st.day);
  if (t - einmalZuletzt > 15000 && stufenAuf()) { einmalZuletzt = t; return; }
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

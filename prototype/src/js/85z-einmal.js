// ---------- Im passenden Moment: Kapitel des Tutorials, Einmal-Zettel und Hinweise (Etappe X; Spieletest 7, Punkte 106 und 107) ----------
// Alles hier kommt als Zettel (85y-zettel.js), immer einer auf einmal, nie während Tutorial, Vorspulen oder Zuschauen; dazwischen bleibt Ruhe.
// EINMAL: nur neue Spiele (das erste Öffnen setzt st.gloss.x_neu, 95-tour.js), jedes genau einmal. Gezeigtes steht als st.gloss.x_<id> im Profil, gilt also für alle Gärten.
// HINWEIS: auch für alte Spielstände, nur für offensichtlich Unbekanntes, höchstens einer je Sitzung und jeder höchstens zweimal.
const reifesBeet = (d) => BEDS.find((b) => ripeIn(b, d).length);
// ---- Kapitel: Das Tutorial begleitet die erste Saison, dazwischen spielt man frei. Die Schritte stehen in TUTWEG (85j-tutorial.js) ----
const KAPITEL = [
  ['start', 'Ankommen', 'Säen, Wetter lesen, gießen und eine Pause machen', () => false],
  ['pflegen', 'Pflegen', 'Was ein Beet braucht, düngen, Lieblingsgemüse wünschen', () => false],
  ['ernte', 'Erste Ernte', 'Reifes erkennen, ernten und Rezepte finden', () => ownPicks().length > 0 && kennt('rezepte')],
  ['entdecken', 'Entdecken', 'Vögel, das Gartenbuch und die Suche', () => kennt('buch') && kennt('suche')],
  ['gestalten', 'Gestalten', 'Etwas bauen, und wer im Garten was macht', () => kennt('bauen') && kennt('modus')]
];
const kapDa = (id) => !!PROFILE.kap[id] || KAPITEL.find((k) => k[0] === id)[3]();
const kapStart = (id) => {
  if (id === 'start') { tutBegin(false); return; } if (stufeOf() !== 'cozy') setStufe('cozy', true);
  st.tut = tutAt(0, id); tutB = null; tutTxt = ''; tutWart = 0; czSkip = null; if (st.lvl !== 'garden') goGarden(); tab('plant'); if (mq.matches) setSheet(SH_MIN); refresh(true); tutShow(); save();
};
const kapDialog = () => modal('<h2 id="dlgT">Was du schon kannst</h2><div class="tourPick kapL">' + KAPITEL.map(([id, n, x]) => '<button data-kap="' + id + '"><b>' + (kapDa(id) ? '<i role="img" aria-label="geschafft">' + zeichen('haken', { g: 16 }) + '</i> ' : '') + n + '</b><span>' + x + '</span></button>').join('')
  + (darf('welt') ? '' : '<button disabled data-sperr="' + esc(NEUES.welt.zu) + '"><b>Die Weltkarte</b></button>') + '</div><div class="note">Tippe ein Kapitel an, dann zeige ich es dir im Garten.</div>', (el) => { el.querySelectorAll('[data-kap]').forEach((b) => { b.onclick = () => { zuDlg(); kapStart(b.dataset.kap); }; }); });
const saisonTxt = () => { const n = new Set(ownPicks().map((p) => p.k)).size, z = Object.keys(st.goals).length; return (n ? 'Du hast ' + (n === 1 ? 'eine Pflanze' : n + ' verschiedene Pflanzen') + ' geerntet' + (z ? ' und ' + zielZ(z) + ' geschafft' : '') + '. ' : '') + 'Jetzt öffnet sich die Weltkarte: Dort warten Gärten an anderen Orten. Dieser hier bleibt, wie er ist.'; };
const EINMAL = [
  // nie: schon bekannt, dann wird es still abgehakt · wann: jetzt passt es
  { id: 'ernte', nie: () => kapDa('ernte') || ownPicks().length > 3, wann: (d) => !!reifesBeet(d), eilt: true,
    k: 'Erntezeit', t: () => 'Zum ersten Mal reif: ' + listK(ripeIn(reifesBeet(today()), today()).map(([k]) => nmK(k))), x: 'Ernten und was daraus wird: Ich zeige es dir.', b: 'Zeig es mir', f: () => kapStart('ernte') },
  { id: 'pflegen', nie: () => kapDa('pflegen'), wann: (d) => seitNeu(d) >= 2 && (seitNeu(d) >= 8 || BEDS.some((b) => compFuer(b, d))),
    k: 'Kurz erklärt', t: 'Was braucht ein Beet?', x: 'Nicht alles ist dringend. Ich zeige dir, woran du erkennst, was jetzt nötig ist.', b: 'Zeig es mir', f: () => kapStart('pflegen') },
  { id: 'tisch', nie: () => !tischAn() || !!tischDa(), wann: () => ownPicks().length > 0 && !tischBauNein(1),
    k: 'Dein Ziel', t: 'Ein Tisch am Zaun', x: 'Du hast genug Bretter für einen Tisch. Was du darauf stellst, isst der Block, und wer satt ist, hilft dir im Garten.', b: 'Ansehen', f: () => tischDialog() },
  { id: 'kisten', nie: () => !kistenAn() || kistenV().n > 0, wann: (d) => st.lvl === 'garden' && dunkel(st.year, d) != null,
    k: 'Dein Ziel', t: 'Frisches in der dunklen Zeit', x: () => 'Draußen ist es dunkel, und Grünes kommt nur mit dem Schiff. Was unter deinen Lampen reift, geht jetzt in Kisten in den Ort.', b: 'Ansehen', f: () => kistenDialog() },
  { id: 'winter', nie: () => !vorratAn() || vorratTage() > 0, wann: (d) => st.lvl === 'garden' && d > 180 && rohListe().length > 0,
    k: 'Dein Ziel', t: 'Der Schnee kommt', x: () => 'Vier Monate liegt hier Schnee. Trockne und leg ein, was der Garten hergibt, dann isst das Haus den Winter über davon.', b: 'Ansehen', f: () => haltDialog() },
  { id: 'mauern', nie: () => !mauernAn() || mauerV().v > 0, wann: () => st.lvl === 'garden' && rohListe().length > 0,
    k: 'Dein Ziel', t: 'Die Mauern am Hang', x: 'Über dem Garten sind vier Terrassen eingefallen. Pack aus deiner Ernte eine Vesper, dann kommen samstags Leute und bauen mit dir die Mauern wieder auf.', b: 'Ansehen', f: () => mauerDialog() },
  { id: 'sorten', nie: () => !sortenAn() || !!st.goals.sam1, wann: (d) => st.lvl === 'garden' && seitNeu(d) >= 1,
    k: 'Dein Ziel', t: 'Alte Sorten weitergeben', x: () => 'In deinem Samenkasten liegen ' + listK(REG.sorten.start.map((id) => sorteDef(id).n)) + ', zwei alte Sorten aus der Gegend. Sä sie aus, ernte Samen und verschenk sie im Ort.', b: 'Ansehen', f: () => samDialog() },
  { id: 'entdecken', nie: () => kapDa('entdecken'), wann: (d) => seitNeu(d) >= 6 && BIRDS.some((B) => B.m.visible),
    k: 'Kurz erklärt', t: 'Ein Vogel ist da', x: 'Im Garten gibt es viel zu entdecken, und ein Buch dafür. Kommst du mit?', b: 'Zeig es mir', f: () => kapStart('entdecken') },
  { id: 'gestalten', nie: () => kapDa('gestalten'), wann: (d) => seitNeu(d) >= 12,
    k: 'Kurz erklärt', t: 'Mach ihn zu deinem Garten', x: 'Beete, Möbel, Lampen: Ich zeige dir, wo du baust und wer dir hilft.', b: 'Zeig es mir', f: () => kapStart('gestalten') },
  { id: 'klang', nie: () => !!st.sound || !!st.music, wann: (d) => seitNeu(d) >= 5,
    k: 'Klang', t: 'Den Garten hören', x: 'Vögel, Regen und Grillen, dazu leise Musik aus der Gegend. Lautstärke und Auswahl stellst du im Menü ein.', b: 'Klang einschalten', f: () => { setAmb(true); setMusic(true); navBtns(); } },
  { id: 'welt', nie: () => kennt('welt') || WELT_REG.some((r) => r.k !== REGK && weltGardenMeta(r.k).saved), wann: () => darf('welt') && saisonUm(),
    k: 'Saisonende', t: 'Deine erste Saison', x: () => saisonTxt(), b: 'Weltkarte öffnen', f: () => weltDialog() },
  { id: 'tiere', nie: () => stufenAn() || nutzAlle().length > 0 || !!nutzBau(), wann: () => nutzArten().some((k) => !nutzWarum(k)) && ownPicks().length > 0 && gartenJahr() >= 2,
    k: 'Stall und Weide', t: 'Platz für Tiere', x: () => 'Dein Garten ist jetzt eingespielt. Wenn du magst, ziehen ' + listK(nutzArten().slice(0, 3).map((k) => NUTZ[k].n)) + ' ein.', b: 'Nutztiere ansehen', f: () => ACT.bauen('Nutztiere') },
  { id: 'kontext', nie: () => !!st.gloss.x_kontext, wann: (d) => seitNeu(d) >= 3 && st.lvl === 'garden',
    k: 'Kurz erklärt', t: 'Schnell an einer Stelle bauen', x: 'Halte auf freiem Rasen kurz gedrückt (oder Rechtsklick am Rechner), dann öffnet sich dort „Hier bauen“. Auf einem Beet oder Möbel gehalten und dann gezogen, verschiebst du es.', b: 'Verstanden', f: () => {} }
];
// Was offensichtlich noch unbekannt ist. nie: schon benutzt · wann: der Anlass passt
const HINWEIS = [
  { id: 'hFigur', nie: () => kennt('figur') || !!(st.chr && st.chr.own), wann: () => wearOf(st.day).w === 'kalt' || ownPicks().length > 3, k: 'Deine Figur', t: () => (wearOf(st.day).w === 'kalt' ? 'Zeit für etwas Warmes?' : 'Neu einkleiden?'), x: 'Gesicht, Haare und Kleidung kannst du jederzeit ändern.', b: 'Ausprobieren', f: () => chrEdit(false) },
  { id: 'hHilfe', nie: () => kennt('modus') || kennt('m_hilf') || kennt('m_watch') || !!st.hilf, wann: () => ACTS.filter((e) => (e.t === 'water' || e.t === 'weed') && (e.y || Y0) === st.year).length >= 25, k: 'Wer macht was?', t: 'Soll deine Figur mithelfen?', x: 'In „Mithilfe“ gießt, jätet und düngt sie. Du säst, erntest und entscheidest.', b: 'Ausprobieren', f: () => setStufe('hilf') },
  { id: 'hPlanen', nie: () => kennt('m_plan'), wann: () => darf('planen') && (gartenJahr() >= 2 || st.day >= seas('winterBeginn')), k: 'Wer macht was?', t: 'Alles auf einen Blick', x: 'Im Modus „Planen“ siehst du alle Beete, Termine und die erwartete Ernte.', b: 'Ausprobieren', f: () => setStufe('plan') },
  { id: 'hVogel', nie: () => kennt('vogelbuch') || Object.keys(st.vb).length > 0, wann: () => BIRDS.some((B) => B.m.visible), k: 'Besuch im Garten', t: 'Kennst du das Vogelbuch?', x: 'Tippe einen Vogel an, dann kommt er ins Buch. Seltene Arten bringen mehr Punkte.', b: 'Ansehen', f: () => birdBook() },
  { id: 'hBauen', nie: () => kennt('bauen') || dekoList().length > 3, wann: () => ownPicks().length > 3, k: 'Bauen', t: 'Lust, etwas zu bauen?', x: 'Hinter dem Hammer findest du neue Beete, Möbel, Lampen und Technik.', b: 'Ansehen', f: () => ACT.bauen() },
  { id: 'hSuche', nie: () => kennt('suche'), wann: () => ownPicks().length > 5, k: 'Suche', t: 'Suchst du etwas?', x: 'Die Lupe oben findet alles im Spiel. Ein paar Buchstaben genügen.', b: 'Ausprobieren', f: () => ACT.suche() }
];
const HINWRUHE = 120000, HINWTAGE = 20, hinwKennt = (id) => { PROFILE.hinw[id] = [2, 0, 0]; };
let hinwDa = false; // in dieser Sitzung kam schon einer
const hinwNaechst = (d) => HINWEIS.find((e) => { const h = PROFILE.hinw[e.id]; return !(h && (h[0] > 1 || (st.year - h[1]) * 365 + d - h[2] < HINWTAGE)) && !e.nie(d) && e.wann(d); });
// Tage, seit dieses Spiel begonnen hat
const seitNeu = (d) => { const a = st.gloss.x_neu; return a ? (st.year - a[0]) * 365 + d - a[1] : 0; };
const einmalMerken = (id) => { st.gloss['x_' + id] = [st.year, Math.floor(st.day)]; };
const compFuer = (b, d) => b.cells.some((c) => { const p = phaseOf(c, d); return p && YLD[p.k] && !LEGUM[p.k] && nNeed(c, d) < 0.7; });
let einmalT = 0, einmalZuletzt = -1e9;
const zetVon = (e) => { const s = (v) => (typeof v === 'function' ? v() : v); zettel({ i: e.id, k: e.k, t: s(e.t), x: s(e.x), b: e.b }); };
const einmalTick = (t) => {
  if (t < einmalT) return; einmalT = t + 1000; stufenCss();
  if (!isCozy() || st.watch || st.tut != null || introI >= 0 || introBald || tourI >= 0 || czSkip || dlg.open || karteEl.open || objAt || treePlace || toolArm || czPick || !SIM) return;
  const d = Math.floor(st.day);
  if (zetAn) { const e = EINMAL.concat(HINWEIS).find((q) => q.id === zetAn.i); if (e && e.nie(d)) zetZu(true); else if (zetEl.hidden) zetZeig(zetAn); einmalZuletzt = t; return; } // getan: Der Zettel geht von selbst
  if (toastUndo || $('#toast').classList.contains('on')) return; // erst die Meldung lesen lassen
  const alt = briefe().find((e) => e.o); if (alt) { zetZeig(alt); return; } // stand beim letzten Mal noch da
  const alle = !!st.gloss.x_neu || stufenAn();
  if (alle && t - einmalZuletzt > 15000 && stufenAuf()) { einmalZuletzt = t; return; }
  if (alle) for (const e of EINMAL) {
    if (st.gloss['x_' + e.id]) continue;
    if (e.nie(d)) { einmalMerken(e.id); continue; }
    if (!e.wann(d) || (!e.eilt && t - einmalZuletzt < 40000)) continue;
    einmalMerken(e.id); einmalZuletzt = t; zetVon(e); return;
  }
  if (hinwDa || (window.__testAlles && !window.__testHinweis) || t < HINWRUHE || t - einmalZuletzt < HINWRUHE || seitNeu(d) < 15 && st.gloss.x_neu) return;
  const h = hinwNaechst(d); if (!h) return; const n = (PROFILE.hinw[h.id] || [0])[0]; PROFILE.hinw[h.id] = [n + 1, st.year, d]; hinwDa = true; einmalZuletzt = t; zetVon(h);
};

// ---------- Schnellsuche: jede Funktion mit ein paar Buchstaben finden und gleich ausführen (Spieletest 4, Punkt 81) ----------
// Offen mit der Lupe oder Strg+K; auf breiten Bildschirmen steht sie als Feld da. Bauen und Menü kommen aus denselben Listen wie ihre Fenster (bauenItems, smItems), damit nichts veraltet;
// geprüft in tests/suche.spec.js. Ein Eintrag: { t Name, s Zeile darunter, g Bereich, w weitere Suchwörter, f was er tut, zu Grund, wenn er noch gesperrt ist }
// Verwandte Wörter: Steckt links ein Wortteil im Namen des Eintrags, findet man ihn auch mit den Wörtern rechts
const SUCHW = [
  ['schuppen veranda huette', 'Schuppen Scheune Haus Hütte Laube Gartenhaus Geräteschuppen Werkzeug Dach'],
  ['beet', 'Beet Feld Acker Erde Parzelle'], ['hochbeet', 'Kasten Ziegel'], ['gartengroesse grundstueck', 'Garten vergrößern verkleinern Rasen Platz Maße Fläche Land'],
  ['fruehbeet gewaechshaus tunnel', 'Glashaus Treibhaus Folie Glas Frost Anzucht'], ['obstbaum', 'Apfel Birne Kirsche Pflaume Baum Obst'], ['baum ohne', 'Schatten Birke Wald'],
  ['zonen', 'Zaun'], ['hecke', 'Zaun Sichtschutz Busch Strauch Windschutz'], ['teich', 'Wasser Frosch Tümpel Pfütze See'], ['wasserschale', 'Vogelbad Tränke Vögel'], ['nistkasten', 'Vogelhaus Meise Vögel Brutkasten'],
  ['futterhaus', 'Vogelhaus Vogelfutter Körner Winter'], ['vogelscheuche', 'Strohmann Krähe'], ['laubhaufen', 'Igel Blätter'], ['regentonne speicher tank zisterne mehr wasser', 'Tonne Fass Regenwasser Zisterne Behälter gießen Wasser'],
  ['jauche', 'Dünger Brennnessel düngen'], ['wurm', 'Dünger Würmer Wurmkiste Wurmhumus düngen'], ['kompost', 'Dünger Erde Haufen Mist'], ['strom solar', 'Licht Lichterkette Lampe Laterne Leuchte Akku Batterie Sonne Energie Steckdose'], ['abend', 'Nacht Dämmerung dunkel Licht Lichterkette'],
  ['figur', 'Aussehen Kleidung Haare Frisur Hut Gesicht Avatar Charakter Person Name Falten Wangen'], ['tiere und', 'Hund Katze Schildkröte Haustier'], ['ringelblume phacelia kapuzinerkresse sonnenblume tagetes', 'Blume Blumen Blüten Bienen'], ['roboter', 'Mähroboter Helfer Drohne Automat Rasenmäher'],
  ['nutztiere', 'Huhn Hühner Bienen Honig Enten Schafe Ziegen Stall Eier'], ['darstellung', 'Farbe Palette Grafik Design Aussehen Optik'], ['musik', 'Ton Klang Lied Lautstärke Sound stumm leise'], ['geraeusche', 'Ton Klang Sound Lautstärke stumm leise Vögel'],
  ['stufe', 'Level freischalten Fortschritt Erfahrung'], ['echtes wetter', 'Vorhersage Regen Temperatur online'], ['vogelbuch', 'Vogel Vögel Buch Arten Bestimmung Vogelkunde'], ['kalender', 'Datum Monat Termine Aussaatkalender'], ['tutorial tour', 'Hilfe Anleitung Einführung lernen erklären'],
  ['version', 'Neuigkeiten Update Info Über'], ['datenschutz', 'Impressum Rechtliches Lizenz Cookies Quellen'], ['neuen garten', 'löschen zurücksetzen Reset Neustart würfeln'], ['pause', 'anhalten Stopp Zeit stehen'], ['schnell', 'vorspulen Zeit Tempo beschleunigen'], ['spielen', 'Zeit weiter Tempo'],
  ['zuschauen', 'Modus automatisch Autopilot ansehen'], ['mithilfe', 'Modus helfen Vorschläge'], ['gaertnern', 'Modus selbst spielen'], ['planen', 'Modus Profi Zahlen Beetplan'], ['wurzeln', 'Ansicht unterirdisch Boden'], ['licht', 'Ansicht Sonne Schatten'], ['stickstoff', 'Ansicht Nährstoffe Dünger Boden'],
  ['gesundheit', 'Ansicht krank Schädlinge'], ['weltkarte', 'Reise Region Ort Länder Welt wechseln anderer Garten'], ['vorratskorb', 'Ernte Lager Keller Korb Rezepte Kochbuch kochen Küche'], ['haltbar', 'einmachen trocknen einlegen Marmelade Vorrat Glas'], ['tagebuch', 'Notizen eintragen Journal'], ['fruchtfolge', 'nächstes Jahr Rotation planen'],
  ['einkaufsliste', 'Saatgut Samen kaufen Shop'], ['export', 'drucken PDF CSV speichern Datei'], ['samensammlung', 'Ziele Erfolge Samentüten'], ['ziele', 'Erfolge Aufgaben Quests'], ['rasen maehen wiese', 'Gras Sense Mäher schneiden'], ['nachbarn', 'Leute schenken Freunde'], ['bank', 'sitzen Möbel Stuhl'], ['alles pflegen', 'erledigen Aufgaben automatisch Rundgang'],
  ['giessen', 'Wasser bewässern Kanne'], ['duengen', 'Kompost Dünger Nährstoffe'], ['wunsch', 'Lieblingsgemüse merken'], ['von oben', 'Draufsicht Karte Ansicht'], ['ganzer garten', 'Übersicht zurück Haus Ansicht'], ['drehen', 'Kamera Ansicht rotieren']
];
// Alles auf einfache Buchstaben: ä, ae und a sind dasselbe
const suNorm = (s) => String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/([aou])e/g, '$1').replace(/[\u00ad]/g, '');
const suWorte = (s) => suNorm(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const suAbstand = (a, b, max) => { // Tippfehler zählen (auch zwei vertauschte Buchstaben), Abbruch über max
  if (Math.abs(a.length - b.length) > max) return max + 1; let v2 = [], v = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) { n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n[j] = Math.min(n[j], v2[j - 2] + 1); } if (Math.min(...n) > max) return max + 1; v2 = v; v = n; }
  return v[b.length];
};
const suWort = (q, w) => {
  if (w === q) return 100; if (w.startsWith(q)) return 88; if (w.length > 3 && q.length - w.length < 3 && q.startsWith(w)) return 84; if (q.length > 2 && w.includes(q)) return 66;
  const max = q.length > 7 ? 2 : q.length > 3 ? 1 : 0; if (!max) return 0;
  if (w.length < 4 || (q.length < 5 && q[0] !== w[0])) return 0;
  const d = Math.min(suAbstand(q, w, max), suAbstand(q, w.slice(0, q.length), max)); return d <= max ? 58 - d * 12 : 0;
};
const suSchuppen = suNorm(SHN().n); // heißt je nach Region anders
const SUCHS = SUCHW.map(([a, b]) => [a.split(' ').length > 1 && /^(baum ohne|mehr wasser|echtes wetter|neuen garten|von oben|ganzer garten)$/.test(a) ? [suNorm(a)] : a.split(' ').map(suNorm), suWorte(b)]);
const suBereit = (e) => { if (e.W) return e; const t = suNorm(e.t); e.W = [[suWorte(e.t), 1], [(e.w ? suWorte(e.w) : []).concat(...SUCHS.filter(([a], i) => a.some((x) => t.includes(x)) || (!i && t.includes(suSchuppen))).map((x) => x[1])), 0.8], [suWorte((e.s || '') + ' ' + (e.g || '')), 0.45]]; return e; };
// Tätigkeiten, die als gleich gelten (Spieletest 7, Punkt 98). Der Wortanfang zählt: „neues“ und „neu“
const SUTAT = ['bauen anlegen machen erstellen hinzufugen neu mehr aufstellen aufhangen setzen pflanzen kaufen holen besorgen errichten sahen san anbauen', 'andern umbauen gestalten anpassen vergrossern verkleinern bearbeiten ausbauen einrichten renovieren', 'weg loschen entfernen fallen abbauen abreissen wegmachen ausgraben', 'verschieben versetzen umsetzen bewegen umstellen verrucken'].map((g) => g.split(' ').map(suNorm));
const suTat = (w) => SUTAT.findIndex((g) => g.some((x) => w === x || (x.length > 4 && w.startsWith(x.slice(0, -2)) && /^(e|en|n|t|st|et|est|te|ten)?$/.test(w.slice(x.length - 2))) || (x === 'neu' && /^neue?[srnm]?$/.test(w))));
const SUFUELL = 'der die das den dem ein eine einen einem im in zu und wie ich mein meine meinen kann will mochte mir mich wo was man auf fur am'.split(' ').map(suNorm);
// Wie gut passt ein Eintrag? Jedes Hauptwort der Eingabe muss irgendwo treffen, Füllwörter zählen nicht
const suWert = (e, q) => {
  suBereit(e); let L = suWorte(q); const M = L.filter((w) => !SUFUELL.includes(w)); if (M.length) L = M; if (!L.length) return 0;
  const best = (w, bis) => { let b = 0; e.W.slice(0, bis).forEach(([ws, f]) => ws.forEach((x) => { const v = suWort(w, x) * f; if (v > b) b = v; })); return b; };
  // Hauptwörter müssen treffen, im Namen mehr als in der Beschreibung. Tätigkeiten schieben den Treffer nur nach vorn oder hinten: „Beet bauen“ findet „Neues Beet anlegen“
  let sum = 0, n = 0, tat = 0, m = 0;
  for (const w of L) { const g = suTat(w); if (g < 0) { const b = best(w, 2) || best(w, 3) * 0.6; if (!b) return 0; sum += b; n++; } else { tat += Math.max(best(w, 1), e.W[0][0].some((x) => suTat(x) === g) ? 80 : 0, best(w, 2) * 0.7); m++; } }
  if (!n && !tat) return 0;
  return (!n ? tat / m : m ? sum / n * 0.7 + tat / m * 0.3 : sum / n) - (e.zu ? 8 : 0) + (suNorm(e.t).startsWith(suNorm(q).trim()) ? 12 : 0);
};
const suNah = (e, q) => { const p = (s) => { const o = new Set(); s = ' ' + s + ' '; for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); return o; }, a = p(suNorm(q)); suBereit(e); return Math.max(0, ...e.W.slice(0, 2).flatMap(([ws]) => ws.map((x) => { const b = p(x); let n = 0; a.forEach((y) => { if (b.has(y)) n++; }); return 2 * n / (a.size + b.size); }))); };
const sucheListe = () => {
  const L = [], d = Math.floor(st.day), spielt = isCozy() && !st.watch, zu = (f) => () => { zuDlg(); f(); renderPanel(); }, dazu = (g, t, s, f, w, mehr) => L.push(Object.assign({ g, t, s: s || '', f, w: w || '' }, mehr)), klick = (el) => zu(() => el.click());
  const inB = (b) => [...new Set(b.cells.map((c) => phaseOf(c, d)).filter(Boolean).map((p) => p.k))], namen = (ks) => ks.map(nmK).join(', '), alleN = (ks) => ks.map((k) => nmK(k) + ' ' + nmSay(k)).join(' ');
  if (spielt) {
    czTasks(d).forEach((t) => dazu('Aufgabe', t.line, t.btn, zu(() => czRun(t)), t.btn, { heute: 1 }));
    if (rgList(d).length) dazu('Aufgabe', 'Alles pflegen', 'Gießen, jäten, düngen und mehr auf einmal', zu(() => ACT.czRund()), 'Rundgang alle Aufgaben erledigen');
    BEDS.forEach((b) => { const ks = inB(b); [['water', 'gießen'], ['comp', 'düngen']].forEach(([t, v]) => { if (toolGeht(t, b)) dazu('Handgriff', beetN(b) + ' ' + v, namen(ks), zu(() => toolUse(t, b)), alleN(ks)); }); });
  }
  bauenItems().forEach(([g, items]) => { if (g !== 'Gibt es hier nicht') items.forEach(([t, s, f, gesperrt]) => dazu(g, t, gesperrt ? '' : s, f, t === 'Weg anlegen' ? 'Pfad Gehweg Platten Pflaster Trittsteine' : '', gesperrt ? { zu: s.replace('Gesperrt: ', '') } : null)); });
  if (regCan('power') && darf('solar')) dazu('Strom & Licht', 'Lichterkette aufhängen', 'Über Strom und Akku verwalten', () => powerDialog(), 'Licht Lampe Laterne Beleuchtung Leuchte Abend Nacht');
  // 217: Beet-Aktionen (Regendach, Rankhilfe, Größe, Hüllen, Mulch, Zweige) und Nistkasten immer findbar; ohne offenes Beet fragt die Suche „Für welches Beet?“
  const suBeetWahl = (titel, filter, fn) => {
    const L2 = BEDS.filter(filter);
    if (!L2.length) { toast('Gerade passt das für kein Beet.'); return; }
    if (st.lvl !== 'garden' && BEDS[st.bed] && filter(BEDS[st.bed])) { fn(BEDS[st.bed]); return; }
    if (L2.length === 1) { fn(L2[0]); return; }
    modal('<div class="kicker">Schnellsuche</div><h2 id="dlgT">' + esc(titel) + '</h2><div class="note">Für welches Beet?</div><div class="btnrow">' + L2.map((b) => '<button class="btn ghost" data-sb="' + b.n + '">' + esc(beetN(b)) + '</button>').join('') + '</div>', (el) => {
      el.querySelectorAll('[data-sb]').forEach((btn) => { btn.onclick = () => { zuDlg(); fn(BEDS[+btn.dataset.sb]); }; });
    });
  };
  if (BEDS.length) {
    dazu('Beete & Boden', 'Regendach anbringen', 'Schützt Tomaten & Co. vor Regen', () => suBeetWahl('Regendach anbringen', (b) => bedKann(b, 'roof'), (b) => { focusBed(b.n); if (typeof ACT.roof === 'function') ACT.roof(); }), 'Regen Dach Schutz Überdachung Folie Tomatendach Regenschutz');
    dazu('Beete & Boden', 'Rankhilfe aufstellen', 'Für Bohnen, Erbsen und Tomaten', () => suBeetWahl('Rankhilfe aufstellen', (b) => bedKann(b, 'rank'), (b) => { focusBed(b.n); if (typeof ACT.rank === 'function') ACT.rank(); }), 'Ranke Stange Klettern Tomate Bohne Gerüst');
    dazu('Beete & Boden', 'Zweige stecken', 'Schützt frisch Gesätes vor Katzen', () => suBeetWahl('Zweige stecken', (b) => bedKann(b, 'twigs'), (b) => { focusBed(b.n); if (typeof ACT.twigs === 'function') ACT.twigs(); }), 'Zweig Katze Schutz Reisig');
    dazu('Beete & Boden', 'Mulch ausbringen', 'Hält den Boden feucht und schützt vor Unkraut', () => suBeetWahl('Mulch ausbringen', (b) => bedKann(b, 'mulch'), (b) => { focusBed(b.n); if (typeof ACT.mulch === 'function') ACT.mulch(); }), 'Mulch Stroh Boden Schutz Feuchtigkeit');
    dazu('Beete & Boden', 'Beetgröße ändern', 'Breite, Tiefe und Höhe anpassen', () => suBeetWahl('Beetgröße ändern', (b) => !b.form, (b) => ACT.bedSize({ dataset: { id: b.id } })), 'Größe Breite Tiefe Höhe kleiner größer anpassen');
    dazu('Beete & Boden', 'Unter Glas und Folie', 'Frühbeet, Folientunnel und Gewächshaus', () => hDialog(null), 'Frühbeet Folientunnel Gewächshaus Dach Schutz Glas Folie Regen Kasten');
    Object.keys(HUELLE).forEach((hk) => { const hn = typeof hName === 'function' ? hName(hk) : HUELLE[hk].n; dazu('Beete & Boden', hn, 'Über ein Beet bauen', () => hDialog(null), 'Glas Folie Schutz Dach Regen Wärme ' + hk); });
  }
  if (typeof GIBT !== 'undefined' && GIBT.nest && !GARD.nest) dazu('Bäume & Natur', 'Nistkasten aufhängen', 'Hilft Meisen und Vögeln im Garten', () => { if (GARD.trees.length) { if (st.lvl !== 'garden') goGarden(); selectTree(GARD.trees[0].id); } else toast('Pflanz zuerst einen Obstbaum.'); }, 'Vogel Meise Nest Brut Haus Nistkasten');
  if (typeof ACT.bedLbl === 'function') dazu('Ansicht', 'Beetschilder umschalten', 'Namen über den Beeten ein- oder ausblenden', zu(() => ACT.bedLbl()), 'Schild Name Etikett Beschriftung Schildchen');
  Object.entries(NEUES).forEach(([id, W]) => { if (!darf(id)) dazu('Kommt noch', W.n, '', null, W.x, { zu: W.zu || 'Ab Stufe ' + GSTUFE[W.s] }); });
  smItems().forEach(([g, items]) => items.forEach(([k, t, s]) => dazu(g, t.replace(' · Neu!', ''), s, () => smLos(k))));
  dazu('Klang & Musik', st.music ? 'Musik ausschalten' : 'Musik einschalten', '', zu(() => { setMusic(!st.music); navBtns(); })); dazu('Klang & Musik', st.sound ? 'Geräusche ausschalten' : 'Geräusche einschalten', 'Vögel, Arbeit, Wetter', zu(() => { setAmb(!st.sound); navBtns(); }));
  dazu('Einstellungen', 'Menü & Einstellungen', 'Klang, Figur, Hilfe', () => ACT.sysMenu());
  STUFEN.forEach(([k, n], i) => { if (k !== stufeOf() && frei(i < 2 ? 'zuschauen' : i === 3 ? 'planen' : '') | i === 2) dazu('Modus', n, $('#modeSeg [data-m=' + k + ']').dataset.tip, zu(() => setStufe(k))); });
  [['0', 'Pause', 'Die Zeit anhalten'], ['1', 'Spielen', 'Die Zeit läuft gemütlich'], ['2', 'Schnell', 'Die Zeit läuft schnell']].forEach(([t0, t, x]) => { const b = document.querySelector('#tempoBtn [data-t="' + t0 + '"]'); if (b) dazu('Zeit', t, x, klick(b)); });
  document.querySelectorAll('.chips .chip').forEach((b) => dazu('Ansicht', b.textContent.trim(), b.getAttribute('aria-pressed') === 'true' ? 'Ansicht ausschalten' : 'Ansicht einschalten', klick(b)));
  document.querySelectorAll('#czNav button,#czR,#czNav2 button').forEach((b) => { if (['vLinks', 'vHaus', 'suchBtn', 'infoBtn', 'czSnd', 'czEve', 'czViewTog'].includes(b.id) || b.classList.contains(isCozy() ? 'nurPlan' : 'nurSpiel')) return; const t = b.getAttribute('aria-label') || b.textContent.trim(); dazu('Ansicht', t, '', klick(b)); });
  BEDS.forEach((b) => { const ks = inB(b); dazu('Beet', beetN(b), ks.length ? namen(ks) : 'noch leer', zu(() => focusBed(b.n)), b.title + ' ' + beetDe(b.title) + ' ' + alleN(ks)); dazu('Beete & Boden', beetN(b) + ' verschieben', 'Neuen Platz im Garten wählen', zu(() => bedPlaceStart(b.id)), 'Beet ' + b.title); });
  GARD.trees.forEach((t) => dazu('Baum', treeName(t), 'Zum Baum', zu(() => { if (st.lvl !== 'garden') goGarden(); selectTree(t.id); }), OBST[t.art].baum + ' ' + OBST[t.art].n));
  GARD.trees.forEach((t) => dazu('Bäume & Natur', treeName(t) + ' verschieben', 'Neuen Platz im Garten wählen', zu(() => treeMoveStart(t.id)), OBST[t.art].baum + ' Baum'));
  GARD.trees.forEach((t) => dazu('Bäume & Natur', treeName(t) + ' fällen', 'Lässt sich gleich danach rückgängig machen', zu(() => { const n = treeName(t); CMD.removeTree(t.id); if (st.lvl !== 'garden') goGarden(); undoToast(n + ' gefällt'); }), OBST[t.art].baum + ' Baum'));
  waldListe().forEach((t) => dazu('Baum', waldName(t.k), 'Ansehen, verschieben oder fällen', () => waldInfo(t), 'Baum fällen entfernen verschieben'));
  [['Gartenbuch', 'Pflanzen, Tiere, Rezepte, Kalender', () => ACT.nbuch()], ...nbTabs.slice(1).map(([k, n]) => ['Gartenbuch: ' + n, '', () => naturBuch(k)]), ['Vorratskorb und Rezepte', 'Was du geerntet hast', () => ACT.coll()], ['Tagebuch', 'Ernte und Arbeit eintragen', () => ACT.jour()], ['Fruchtfolge', 'Nächstes Jahr planen', () => ACT.rot()], [LISTEN, 'Saatgut und Bedarf', () => ACT.shop()], ['Exportieren', 'Druck, CSV und Kalender', () => ACT.export()],
    ['Samensammlung und alle Ziele', '', () => ACT.collAll()], spielt && ['Wunschgemüse aussuchen', 'Bis zu drei, zur Säzeit kommt eine Erinnerung', () => ACT.czWish()], REG.haltbar && darf('halt') && ['Haltbar machen', REG.haltbar.n || '', () => ACT.trocknen()], GIBT.wasser && darf('ausbau') && wasserAlle().length && ['Mehr Wasser', 'Ausbauten zum Gießen und Speichern', () => ACT.wasserRat()],
    GIBT.speicher && darf('arten') && ['Regenspeicher wählen', '', () => ACT.tankArt()], GIBT.kompost && darf('arten') && ['Kompost gestalten', '', () => ACT.kompArt()], nbListe().length && ['Nachbarn', '', () => ACT.nachbarn()]].forEach((x) => { if (x && !L.some((e) => e.t === x[0])) dazu('Bücher & Vorrat', x[0], x[1], x[2]); });
  dazu('Garten', 'Garten: ' + (GARD.name || 'Unser Garten'), 'Vorrat, Name und deine anderen Gärten', () => gartenDialog(), 'Garten umbenennen Name');
  if (darf('welt')) { dazu('Garten', 'Weltkarte', 'In einem anderen Garten weiterspielen', () => weltDialog()); WELT_REG.filter(weltPlayable).forEach((r) => { if (r.k !== REGK) dazu('Garten', r.de, r.land + ', auf der Weltkarte zeigen', () => weltDialog(r.k), r.local + ' ' + r.note); }); }
  if (schlammAn()) dazu('Garten', 'Kanal', kanalWort(d) + ', ' + Math.round(heapLeft(d)) + ' l Schlamm am Ufer', () => kanalDialog(), 'Schlamm schöpfen Boot Wasser'); if (marktAn()) dazu('Garten', REG.markt.n, marktKurz(), () => marktDialog(), 'Markt tauschen beladen ' + Object.values(REG.markt.waren).map((w) => w.n).join(' '));
  const saat = spielt && st.tut == null; kultListe().concat(baumArten()).forEach((k) => {
    if (saat && CROP[k] && !isPerennial(k) && WIN[k] && d >= WIN[k][0] && d <= WIN[k][1]) dazu('Säen & Pflanzen', nmK(k) + (SOWN[k] ? ' säen' : ' pflanzen'), 'Zeit bis ' + fmt(WIN[k][1]) + ', freies Feld suchen', zu(() => ACT.czWishGo({ dataset: { ch: k } })), nmSay(k) + ' anbauen säen pflanzen');
    else if (saat && CROP[k] && !isPerennial(k) && WIN[k]) dazu('Säen & Pflanzen', nmK(k) + (SOWN[k] ? ' säen' : ' pflanzen'), '', null, nmSay(k), { zu: (d > WIN[k][1] ? 'Dieses Jahr zu spät, wieder ab ' : 'Geht ab ') + fmt(WIN[k][0]) });
    if (PFLBUCH[k]) dazu('Pflanze', nbName(k), 'Steckbrief im Gartenbuch', () => naturBuch('pflanzen', k), (CROP[k] ? nmSay(k) + ' ' + FAM[k] : OSORT[k].map((s) => s.n).join(' ')) + ' ' + PFLBUCH[k].l); });
  dazu('Gartenbuch', 'Vogelbuch', vbYear(st.year).length + ' von ' + REG.birds.length + ' Arten in diesem Jahr', () => birdBook());
  RCP.forEach((r) => { if (st.rcp[r[0]]) dazu('Rezept', r[1], 'Zutaten und Schritte zum Nachkochen', () => rezeptDialog(r[0]), Object.keys(r[2] || {}).map(nmK).join(' ')); });
  GARD.pets.forEach((p, i) => dazu('Tier', p.n, PETSP[p.sp].n, () => tierDialog(p.sp, GARD.pets.slice(0, i).filter((q) => q.sp === p.sp).length), PETSP[p.sp].n));
  return L;
};
const suchBtn = $('#suchBtn'), SUCHMAX = 24, SUSCHWACH = 30; // darunter ist es nur ein Zufallstreffer in der Beschreibung
const suTreffer = (L, q) => {
  if (!q.trim()) { const alt = (st.suchZ || []).map((t) => L.find((e) => e.t === t && !e.zu)).filter(Boolean); return [alt.length ? ['Zuletzt', alt] : null, ['Jetzt', L.filter((e) => e.heute && !alt.includes(e)).slice(0, 4).concat(['Bau', 'Pause', 'Weltkarte', 'Gartenbuch', 'Figur anpassen'].map((t) => L.find((e) => e.t === t)).filter((e) => e && !alt.includes(e))).slice(0, 7)]].filter((x) => x && x[1].length); }
  const W = L.map((e, i) => [suWert(e, q), i, e]).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, SUCHMAX), M = W.map((x) => x[2]); if (M.length && W[0][0] >= SUSCHWACH) return [['', M]];
  return [['Nichts genau so gefunden. Vielleicht das?', M.length ? M.slice(0, 5) : L.filter((e) => !e.zu).map((e, i) => [suNah(e, q), i, e]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 3).map((x) => x[2])]];
};
ACT.suche = (q0) => {
  benutzt('suche');
  if (typeof tipZu === 'function') tipZu();
  if (dlg.open) dlg.close(); if (treePlace) treePlaceEnd(); if (objAt) objClose(); const L = sucheListe(); let R = [], n = 0;
  modal('<h2 id="dlgT" class="nurVor">Suche</h2><input type="search" id="suIn" role="combobox" aria-expanded="true" aria-controls="suL" aria-autocomplete="list" aria-label="Alles durchsuchen" enterkeyhint="go" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Was suchst du?"><div id="suN" class="nurVor" role="status" aria-live="polite"></div><div id="suL" role="listbox" aria-label="Treffer"></div>', (el) => {
    const box = el.querySelector('#suL'), ein = el.querySelector('#suIn'), cnt = el.querySelector('#suN');
    const aktiv = () => [...box.querySelectorAll('.suR:not(:disabled)')];
    const wahl = (i) => { const B = aktiv(); box.querySelectorAll('.suR').forEach((b) => b.setAttribute('aria-selected', 'false')); if (!B.length) { n = -1; ein.removeAttribute('aria-activedescendant'); return; } const p = (i + B.length) % B.length; n = +B[p].dataset.i; B[p].setAttribute('aria-selected', 'true'); ein.setAttribute('aria-activedescendant', B[p].id); B[p].scrollIntoView({ block: 'nearest' }); };
    const schritt = (d) => { const B = aktiv(); if (!B.length) return; const cur = B.findIndex((b) => +b.dataset.i === n); wahl((cur < 0 ? 0 : cur) + d); };
    const los = (i) => { const e = R[i]; if (!e || e.zu || !e.f) return; st.suchZ = [e.t].concat((st.suchZ || []).filter((t) => t !== e.t)).slice(0, 4); save(); e.f(); };
    const zeig = () => { const G = suTreffer(L, ein.value); R = G.flatMap((g) => g[1]); let i = 0;
      box.innerHTML = G.map(([t, E]) => (t ? '<div class="mehrGrp">' + t + '</div>' : '') + E.map((e) => '<button class="suR" role="option" tabindex="-1" id="su' + i + '" data-i="' + i++ + '"' + (e.zu ? ' disabled aria-disabled="true"' : '') + '><span><b>' + esc(e.t) + '</b>' + (e.zu || e.s ? '<small>' + esc(e.zu || e.s) + '</small>' : '') + '</span><em>' + esc(e.g) + '</em></button>').join('')).join('');
      box.querySelectorAll('.suR').forEach((b) => { b.onclick = () => los(+b.dataset.i); }); wahl(0);
      const a = aktiv().length; if (cnt) cnt.textContent = ein.value.trim() ? (a === 1 ? '1 Treffer' : a + ' Treffer') : ''; };
    ein.oninput = zeig; ein.value = typeof q0 === 'string' ? q0 : '';
    ein.onkeydown = (e) => { if (e.isComposing) return; if (e.key === 'ArrowDown') schritt(1); else if (e.key === 'ArrowUp') schritt(-1); else if (e.key === 'Enter') los(n); else return; e.preventDefault(); };
    zeig();
    // Lage und Form vor showModal setzen (modal ruft bind davor auf), sonst steht das Fenster ein Bild lang oben links
    const o = suchBtn.getBoundingClientRect(); if (o.width) { dlg.style.setProperty('--sx', o.left + 'px'); dlg.style.setProperty('--sy', o.top + 'px'); }
    dlg.classList.add('suche');
  });
  $('#suIn').focus();
};
suchBtn.onclick = () => ACT.suche(); suchBtn.dataset.taste = /Mac|iP/.test(navigator.platform || '') ? '⌘K' : 'Strg+K';
document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); if (tourI >= 0 || !suchBtn.offsetWidth) return; if (dlg.classList.contains('suche') && dlg.open) dlg.close(); else ACT.suche(); } else if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') && typeof undo === 'function' && typeof UNDO !== 'undefined' && UNDO.length) { e.preventDefault(); undo(); renderPanel(); toast('Letzter Schritt rückgängig gemacht.'); } });

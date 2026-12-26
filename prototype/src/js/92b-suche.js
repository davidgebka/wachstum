// ---------- Schnellsuche: jede Funktion mit ein paar Buchstaben finden und gleich ausführen (Spieletest 4, Punkt 81) ----------
// Offen mit der Lupe oben links oder Strg+K; auf breiten Bildschirmen steht sie als Feld da. Bauen und Menü kommen aus denselben Listen wie ihre Fenster (bauenItems, smItems), damit nichts veraltet;
// geprüft in tests/suche.spec.js. Ein Eintrag: { t Name, s Zeile darunter, g Bereich, w weitere Suchwörter, f was er tut, zu Grund, wenn er noch gesperrt ist }
// Verwandte Wörter: Steckt links ein Wortteil im Namen des Eintrags, findet man ihn auch mit den Wörtern rechts
const SUCHW = [
  ['schuppen veranda huette', 'Schuppen Scheune Haus Hütte Laube Gartenhaus Geräteschuppen Werkzeug Dach'],
  ['beet', 'Beet Feld Acker Erde Parzelle'], ['hochbeet', 'Kasten Ziegel'], ['gartengroesse grundstueck', 'Garten vergrößern verkleinern Rasen Platz Maße Fläche Land'],
  ['fruehbeet gewaechshaus tunnel', 'Glashaus Treibhaus Folie Glas Frost Anzucht'], ['obstbaum', 'Apfel Birne Kirsche Pflaume Baum Obst'], ['baum ohne', 'Schatten Birke Wald'],
  ['hecke', 'Zaun Sichtschutz Busch Strauch Windschutz'], ['teich', 'Wasser Frosch Tümpel Pfütze See'], ['wasserschale', 'Vogelbad Tränke Vögel'], ['nistkasten', 'Vogelhaus Meise Vögel Brutkasten'],
  ['futterhaus', 'Vogelhaus Vogelfutter Körner Winter'], ['vogelscheuche', 'Strohmann Krähe'], ['laubhaufen', 'Igel Blätter'], ['regentonne speicher tank zisterne mehr wasser', 'Tonne Fass Regenwasser Zisterne Behälter gießen Wasser'],
  ['jauche', 'Dünger Brennnessel düngen'], ['kompost', 'Dünger Erde Haufen Mist'], ['strom solar', 'Licht Lampe Akku Batterie Sonne Energie Steckdose'], ['abend', 'Nacht Dämmerung dunkel Licht Lichterkette'],
  ['figur', 'Aussehen Kleidung Haare Frisur Hut Gesicht Avatar Charakter Person Name Falten Wangen'], ['tiere haustier', 'Hund Katze Schildkröte Haustier'], ['roboter', 'Mähroboter Helfer Drohne Automat Rasenmäher'],
  ['nutztiere', 'Huhn Hühner Bienen Honig Enten Schafe Ziegen Stall Eier'], ['darstellung', 'Farbe Palette Grafik Design Aussehen Optik'], ['musik', 'Ton Klang Lied Lautstärke Sound stumm leise'], ['geraeusche', 'Ton Klang Sound Lautstärke stumm leise Vögel'],
  ['stufe', 'Level freischalten Fortschritt Erfahrung'], ['echtes wetter', 'Vorhersage Regen Temperatur online'], ['kalender', 'Datum Monat Termine Aussaatkalender'], ['tutorial tour', 'Hilfe Anleitung Einführung lernen erklären'],
  ['version', 'Neuigkeiten Update Info Über'], ['datenschutz', 'Impressum Rechtliches Lizenz Cookies Quellen'], ['neuen garten', 'löschen zurücksetzen Reset Neustart würfeln'], ['pause', 'anhalten Stopp Zeit stehen'], ['schnell', 'vorspulen Zeit Tempo beschleunigen'], ['spielen', 'Zeit weiter Tempo'],
  ['zuschauen', 'Modus automatisch Autopilot ansehen'], ['mithilfe', 'Modus helfen Vorschläge'], ['gaertnern', 'Modus selbst spielen'], ['planen', 'Modus Profi Zahlen Beetplan'], ['wurzeln', 'Ansicht unterirdisch Boden'], ['licht', 'Ansicht Sonne Schatten'], ['stickstoff', 'Ansicht Nährstoffe Dünger Boden'],
  ['gesundheit', 'Ansicht krank Schädlinge'], ['weltkarte', 'Reise Region Ort Länder Welt wechseln anderer Garten'], ['vorratskorb', 'Ernte Lager Keller Korb Rezepte kochen'], ['haltbar', 'einmachen trocknen einlegen Marmelade Vorrat Glas'], ['tagebuch', 'Notizen eintragen Journal'], ['fruchtfolge', 'nächstes Jahr Rotation planen'],
  ['einkaufsliste', 'Saatgut Samen kaufen Shop'], ['export', 'drucken PDF CSV speichern Datei'], ['samensammlung', 'Ziele Erfolge Samentüten'], ['ziele', 'Erfolge Aufgaben Quests'], ['rasen maehen wiese', 'Gras Sense Mäher schneiden'], ['nachbarn', 'Leute schenken Freunde'], ['bank', 'sitzen Möbel Stuhl'], ['rundgang', 'alles erledigen Aufgaben automatisch'],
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
  if (w === q) return 100; if (w.startsWith(q)) return 88; if (q.length > 2 && w.includes(q)) return 66;
  const max = q.length > 7 ? 2 : q.length > 3 ? 1 : 0; if (!max) return 0;
  const d = Math.min(suAbstand(q, w, max), suAbstand(q, w.slice(0, q.length), max)); return d <= max ? 58 - d * 12 : 0;
};
const suSchuppen = suNorm(SHN().n); // heißt je nach Region anders
const SUCHS = SUCHW.map(([a, b]) => [a.split(' ').length > 1 && /^(baum ohne|mehr wasser|echtes wetter|neuen garten|von oben|ganzer garten)$/.test(a) ? [suNorm(a)] : a.split(' ').map(suNorm), suWorte(b)]);
const suBereit = (e) => { if (e.W) return e; const t = suNorm(e.t); e.W = [[suWorte(e.t), 1], [(e.w ? suWorte(e.w) : []).concat(...SUCHS.filter(([a], i) => a.some((x) => t.includes(x)) || (!i && t.includes(suSchuppen))).map((x) => x[1])), 0.8], [suWorte((e.s || '') + ' ' + (e.g || '')), 0.45]]; return e; };
// Wie gut passt ein Eintrag? Jedes Wort der Eingabe muss irgendwo treffen, Füllwörter zählen nicht
const suWert = (e, q) => {
  suBereit(e); let L = suWorte(q); const M = L.filter((w) => !['der', 'die', 'das', 'den', 'ein', 'eine', 'im', 'in', 'zu', 'und'].includes(w)); if (M.length) L = M; if (!L.length) return 0; let sum = 0;
  for (const w of L) { let b = 0; e.W.forEach(([ws, f]) => ws.forEach((x) => { const v = suWort(w, x) * f; if (v > b) b = v; })); if (!b) return 0; sum += b; }
  return sum / L.length - (e.zu ? 8 : 0) + (suNorm(e.t).startsWith(suNorm(q).trim()) ? 12 : 0);
};
const suNah = (e, q) => { const p = (s) => { const o = new Set(); s = ' ' + s + ' '; for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); return o; }, a = p(suNorm(q)); suBereit(e); return Math.max(0, ...e.W.slice(0, 2).flatMap(([ws]) => ws.map((x) => { const b = p(x); let n = 0; a.forEach((y) => { if (b.has(y)) n++; }); return 2 * n / (a.size + b.size); }))); };
const sucheListe = () => {
  const L = [], d = Math.floor(st.day), spielt = isCozy() && !st.watch, zu = (f) => () => { zuDlg(); f(); renderPanel(); }, dazu = (g, t, s, f, w, mehr) => L.push(Object.assign({ g, t, s: s || '', f, w: w || '' }, mehr)), klick = (el) => zu(() => el.click());
  const inB = (b) => [...new Set(b.cells.map((c) => phaseOf(c, d)).filter(Boolean).map((p) => p.k))], namen = (ks) => ks.map(nmK).join(', '), alleN = (ks) => ks.map((k) => nmK(k) + ' ' + nmSay(k)).join(' ');
  if (spielt) {
    czTasks(d).forEach((t) => dazu('Aufgabe', t.line, t.btn, zu(() => czRun(t)), t.btn, { heute: 1 }));
    if (rgList(d).length) dazu('Aufgabe', 'Rundgang', 'Alle Handgriffe von heute nacheinander', zu(() => ACT.czRund()));
    BEDS.forEach((b) => { const ks = inB(b); [['water', 'gießen'], ['comp', 'düngen']].forEach(([t, v]) => { if (toolGeht(t, b)) dazu('Handgriff', beetN(b) + ' ' + v, namen(ks), zu(() => toolUse(t, b)), alleN(ks)); }); });
  }
  bauenItems().forEach(([g, items]) => { if (g !== 'Gibt es hier nicht') items.forEach(([t, s, f, gesperrt]) => dazu(g, t, gesperrt ? '' : s, f, '', gesperrt ? { zu: s.replace('Gesperrt: ', '') } : null)); });
  Object.entries(NEUES).forEach(([id, W]) => { if (!darf(id)) dazu('Kommt noch', W.n, '', null, W.x, { zu: 'Ab Stufe ' + GSTUFE[W.s] }); });
  smItems().forEach(([g, items]) => items.forEach(([k, t, s]) => dazu(g, t.replace(' · Neu!', ''), s, () => smLos(k))));
  dazu('Klang & Musik', st.music ? 'Musik ausschalten' : 'Musik einschalten', '', zu(() => { setMusic(!st.music); navBtns(); })); dazu('Klang & Musik', st.sound ? 'Geräusche ausschalten' : 'Geräusche einschalten', 'Vögel, Arbeit, Wetter', zu(() => { setAmb(!st.sound); navBtns(); }));
  dazu('Einstellungen', 'Menü & Einstellungen', 'Klang, Figur, Hilfe', () => ACT.sysMenu());
  STUFEN.forEach(([k, n], i) => { if (k !== stufeOf() && frei(i < 2 ? 'zuschauen' : i === 3 ? 'planen' : '') | i === 2) dazu('Modus', n, $('#modeSeg [data-m=' + k + ']').dataset.tip, zu(() => setStufe(k))); });
  [['0', 'Pause', 'Die Zeit anhalten'], ['0.05', 'Spielen', 'Die Zeit läuft gemütlich'], ['1', 'Schnell', 'Die Zeit läuft schnell']].forEach(([s, t, x]) => { const b = document.querySelector('.tempo [data-s="' + s + '"]'); if (b) dazu('Zeit', t, x, klick(b)); });
  document.querySelectorAll('.chips .chip').forEach((b) => dazu('Ansicht', b.textContent.trim(), b.getAttribute('aria-pressed') === 'true' ? 'Ansicht ausschalten' : 'Ansicht einschalten', klick(b)));
  document.querySelectorAll('#czNav button,#czNav2 button').forEach((b) => { if (['vLinks', 'infoBtn', 'czSnd', 'czEve', 'czViewTog'].includes(b.id) || b.classList.contains(isCozy() ? 'nurPlan' : 'nurSpiel')) return; const t = b.getAttribute('aria-label') || b.textContent.trim(); dazu('Ansicht', t, '', klick(b)); });
  BEDS.forEach((b) => { const ks = inB(b); dazu('Beet', beetN(b), ks.length ? namen(ks) : 'noch leer', zu(() => focusBed(b.n)), b.title + ' ' + beetDe(b.title) + ' ' + alleN(ks)); });
  GARD.trees.forEach((t) => dazu('Baum', treeName(t), 'Zum Baum', zu(() => { if (st.lvl !== 'garden') goGarden(); selectTree(t.id); }), OBST[t.art].baum + ' ' + OBST[t.art].n));
  [['Gartenbuch', 'Pflanzen, Tiere, Rezepte, Kalender', () => ACT.nbuch()], ...nbTabs.slice(1).map(([k, n]) => ['Gartenbuch: ' + n, '', () => naturBuch(k)]), ['Vorratskorb und Rezepte', 'Was du geerntet hast', () => ACT.coll()], ['Tagebuch', 'Ernte und Arbeit eintragen', () => ACT.jour()], ['Fruchtfolge', 'Nächstes Jahr planen', () => ACT.rot()], [LISTEN, 'Saatgut und Bedarf', () => ACT.shop()], ['Exportieren', 'Druck, CSV und Kalender', () => ACT.export()],
    ['Samensammlung und alle Ziele', '', () => ACT.collAll()], spielt && ['Wunschgemüse aussuchen', 'Bis zu drei, zur Säzeit kommt eine Erinnerung', () => ACT.czWish()], REG.haltbar && darf('halt') && ['Haltbar machen', REG.haltbar.n || '', () => ACT.trocknen()], GIBT.wasser && darf('ausbau') && wasserAlle().length && ['Mehr Wasser', 'Ausbauten zum Gießen und Speichern', () => ACT.wasserRat()],
    GIBT.speicher && darf('arten') && ['Regenspeicher wählen', '', () => ACT.tankArt()], GIBT.kompost && darf('arten') && ['Kompost gestalten', '', () => ACT.kompArt()], nbListe().length && ['Nachbarn', '', () => ACT.nachbarn()]].forEach((x) => { if (x && !L.some((e) => e.t === x[0])) dazu('Bücher & Vorrat', x[0], x[1], x[2]); });
  dazu('Garten', 'Garten: ' + (GARD.name || 'Unser Garten'), 'Vorrat, Name und deine anderen Gärten', () => gartenDialog(), 'Garten umbenennen Name');
  if (darf('welt')) { dazu('Garten', 'Weltkarte', 'In einem anderen Garten weiterspielen', () => weltDialog()); WELT_REG.filter(weltPlayable).forEach((r) => { if (r.k !== REGK) dazu('Garten', r.de, r.land + ', auf der Weltkarte zeigen', () => weltDialog(r.k), r.local + ' ' + r.note); }); }
  if (schlammAn()) dazu('Garten', 'Kanal', kanalWort(d) + ', ' + Math.round(heapLeft(d)) + ' l Schlamm am Ufer', () => kanalDialog(), 'Schlamm schöpfen Boot Wasser'); if (marktAn()) dazu('Garten', REG.markt.n, marktKurz(), () => marktDialog(), 'Markt tauschen beladen ' + Object.values(REG.markt.waren).map((w) => w.n).join(' '));
  const saat = spielt && st.tut == null; kultListe().concat(baumArten()).forEach((k) => {
    if (saat && CROP[k] && !isPerennial(k) && WIN[k] && d >= WIN[k][0] && d <= WIN[k][1]) dazu('Säen & Pflanzen', nmK(k) + (SOWN[k] ? ' säen' : ' pflanzen'), 'Zeit bis ' + fmt(WIN[k][1]) + ', freies Feld suchen', zu(() => ACT.czWishGo({ dataset: { ch: k } })), nmSay(k) + ' anbauen säen pflanzen');
    if (PFLBUCH[k]) dazu('Pflanze', nbName(k), 'Steckbrief im Gartenbuch', () => naturBuch('pflanzen', k), (CROP[k] ? nmSay(k) + ' ' + FAM[k] : OSORT[k].map((s) => s.n).join(' ')) + ' ' + PFLBUCH[k].l); });
  RCP.forEach((r) => { if (st.rcp[r[0]]) dazu('Rezept', r[1], 'Zutaten und Schritte zum Nachkochen', () => rezeptDialog(r[0]), Object.keys(r[2] || {}).map(nmK).join(' ')); });
  GARD.pets.forEach((p, i) => dazu('Tier', p.n, PETSP[p.sp].n, () => tierDialog(p.sp, GARD.pets.slice(0, i).filter((q) => q.sp === p.sp).length), PETSP[p.sp].n));
  return L;
};
const suchBtn = $('#suchBtn'), SUCHMAX = 24;
const suTreffer = (L, q) => {
  if (!q.trim()) { const alt = (st.suchZ || []).map((t) => L.find((e) => e.t === t && !e.zu)).filter(Boolean); return [alt.length ? ['Zuletzt', alt] : null, ['Jetzt', L.filter((e) => e.heute && !alt.includes(e)).slice(0, 4).concat(['Bau', 'Pause', 'Weltkarte', 'Gartenbuch', 'Figur anpassen'].map((t) => L.find((e) => e.t === t)).filter((e) => e && !alt.includes(e))).slice(0, 7)]].filter((x) => x && x[1].length); }
  const M = L.map((e, i) => [suWert(e, q), i, e]).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, SUCHMAX).map((x) => x[2]); if (M.length) return [['', M]];
  return [['Nichts genau so gefunden. Vielleicht das?', L.filter((e) => !e.zu).map((e, i) => [suNah(e, q), i, e]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 3).map((x) => x[2])]];
};
ACT.suche = (q0) => {
  if (dlg.open) dlg.close(); if (treePlace) treePlaceEnd(); if (objAt) objClose(); const L = sucheListe(); let R = [], n = 0;
  modal('<h2 id="dlgT" class="nurVor">Suche</h2><input type="search" id="suIn" role="combobox" aria-expanded="true" aria-controls="suL" aria-autocomplete="list" aria-label="Alles durchsuchen" enterkeyhint="go" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Was suchst du?"><div id="suL" role="listbox" aria-label="Treffer"></div>', (el) => {
    const box = el.querySelector('#suL'), ein = el.querySelector('#suIn');
    const wahl = (i) => { const B = [...box.querySelectorAll('.suR')]; n = B.length ? (i + B.length) % B.length : 0; B.forEach((b, j) => b.setAttribute('aria-selected', j === n)); if (B[n]) { ein.setAttribute('aria-activedescendant', B[n].id); B[n].scrollIntoView({ block: 'nearest' }); } };
    const los = (i) => { const e = R[i]; if (!e || e.zu || !e.f) return; st.suchZ = [e.t].concat((st.suchZ || []).filter((t) => t !== e.t)).slice(0, 4); save(); e.f(); };
    const zeig = () => { const G = suTreffer(L, ein.value); R = G.flatMap((g) => g[1]); let i = 0;
      box.innerHTML = G.map(([t, E]) => (t ? '<div class="mehrGrp">' + t + '</div>' : '') + E.map((e) => '<button class="suR" role="option" tabindex="-1" id="su' + i + '" data-i="' + i++ + '"' + (e.zu ? ' disabled' : '') + '><span><b>' + esc(e.t) + '</b>' + (e.zu || e.s ? '<small>' + esc(e.zu || e.s) + '</small>' : '') + '</span><em>' + esc(e.g) + '</em></button>').join('')).join('');
      box.querySelectorAll('.suR').forEach((b) => { b.onclick = () => los(+b.dataset.i); }); wahl(0); };
    ein.oninput = zeig; ein.value = typeof q0 === 'string' ? q0 : '';
    ein.onkeydown = (e) => { if (e.isComposing) return; if (e.key === 'ArrowDown') wahl(n + 1); else if (e.key === 'ArrowUp') wahl(n - 1); else if (e.key === 'Enter') los(n); else return; e.preventDefault(); };
    zeig();
  });
  const o = suchBtn.getBoundingClientRect(); if (o.width) dlg.style.setProperty('--sx', o.left + 'px'); if (o.width) dlg.style.setProperty('--sy', o.top + 'px'); // breiter Bildschirm: klappt aus dem Feld auf
  dlg.classList.add('suche'); $('#suIn').focus();
};
suchBtn.onclick = () => ACT.suche(); suchBtn.dataset.taste = /Mac|iP/.test(navigator.platform || '') ? '⌘K' : 'Strg+K';
document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); if (tourI >= 0 || !suchBtn.offsetWidth) return; if (dlg.classList.contains('suche') && dlg.open) dlg.close(); else ACT.suche(); } });

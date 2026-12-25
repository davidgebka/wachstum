// Einheitlicher Bauen-Hub (Phase 2): alles, was man im Garten baut, pflanzt oder aufstellt, an einem Ort
const bauenItems = () => {
  const cz = isCozy(), d = Math.floor(st.day);
  const run = (fn) => () => { dlgClose = null; dlg.close(); fn(); renderPanel(); };
  return [
    thItems(run),
    ['Beete & Boden', [
      REG.altboden && GARD.beds.length < MAXBEDS && ['Hochbeet bauen', 'Aus Ziegeln und Brettern vom Schutt: Platz wählen, dann mauern', run(() => bedPlaceStart(null, true))],
      GARD.beds.length < MAXBEDS && ['Neues Beet anlegen', REG.altboden ? 'Im alten Boden: gut für Tomaten und Bohnen' : 'Platz und Größe wählen, danach die Bodenart', run(() => bedPlaceStart())],
      darf('umbau') && ['Beete & Gartengröße bearbeiten', 'Beete anlegen, Größe, Bodenart, Gartenmaß', run(() => ACT.gedit())],
      !THAUS && darf('glas') && ['Frühbeet, Folientunnel, Gewächshaus', 'Früher säen, trockene Blätter, länger ernten', run(() => hDialog())],
      darf('perma') && [formTitel(), (THAUS && THAUS.rinne ? 'Rinne mit Nährlösung, ' : '') + zeitListe('form:', Object.keys(FORM)).filter((k) => !FORM[k].haus).map((k) => FORM[k].n).join(', ') + ', drei Schwestern', run(() => formDialog())],
      darf('perma') && ['Jauche', GARD.jauche ? jaucheZeile(d) : 'Flüssiger Dünger aus Brennnesseln oder Beinwell', run(() => jaucheDialog())],
      darf('perma') && ['Zonen im Garten', 'Was nah ' + anTuer() + ' liegen sollte und was weiter weg', run(() => zonenDialog())],
      landDef() && (darf('land') || landFertig()) ? ['Grundstück erweitern', landDef().n + ': ' + landZeile(), run(() => landDialog())] : null,
      GIBT.speicher && darf('tonne2') && [GARD.tank2 ? regLbl('tank2Del', 'Zweite Regentonne abbauen') : regLbl('tank2Add', 'Zweite Regentonne aufstellen'), 'Fängt doppelt so viel Regenwasser auf', run(() => { CMD.tank2(); toast(GARD.tank2 ? 'Steht. Jetzt kommt doppelt so viel Regen zusammen.' : 'Abgebaut.'); })]
    ].filter(Boolean)],
    ['Bäume & Natur', [
      darf('baeume') && GARD.trees.length < 6 && baumArten().length ? ['Obstbaum pflanzen', GARD.trees.length + ' von 6 Bäumen · ' + (treePlantTime(d) ? 'jetzt ist Pflanzzeit' : 'Standort frei wählen'), run(() => treeChoose())] : null,
      darf('baeume') && waldArten().length ? ['Baum ohne Obst pflanzen', waldListe().length ? waldListe().length + ' von ' + WALDMAX + ' Bäumen' : 'Schatten, Laub und Tiere: ' + waldArten().slice(0, 3).map(waldName).join(', '), run(() => waldDialog())] : null,
      darf('baeume') && GIBT.hecken && (GARD.hedges || []).length < 4 ? ['Hecke pflanzen', 'Windschutz, Lebensraum und Laub', run(() => hedgeDialog())] : null,
      !GARD.pond && darf('teich') ? ['Teich anlegen', 'Frösche, Libellen und kühles Mikroklima', run(() => pondDialog())] : null,
      STR ? ['Samenbombe werfen', bombNein(d) || 'Blumen für den kahlen Streifen am Zaun, sie locken Bestäuber an', run(() => bombWerfen()), !!bombNein(d)] : null,
      !GARD.bath ? ['Wasserschale aufstellen', 'Tränke für Vögel und Insekten', run(() => bathPlaceStart())] : null,
      GIBT.igel && darf('natur') && !GARD.pile ? ['Laubhaufen anlegen', 'Winterquartier für den Igel gegen Schnecken', run(() => CMD.pile())] : null,
      !GARD.nest && darf('natur') ? ['Nistkasten aufhängen', 'Für ' + rolePl('laus') + ' gegen Raupen und Blattläuse', run(() => (GARD.ups && GARD.ups.bench && OBJRUN.craftNest && !GARD.build ? OBJRUN.craftNest() : CMD.nest()))] : null,
      !GARD.feeder ? darf('natur') && ['Futterhaus aufhängen', 'Lockt im Winter mehr Vogelarten an', run(() => CMD.feeder())] : (feedSeason(d) && !feedFull(d) ? ['Futterhaus nachfüllen', 'Wintervögel freuen sich über Futter', run(() => CMD.feed())] : null),
      !GARD.scare && darf('natur') ? ['Vogelscheuche aufstellen', 'Schützt reife Erdbeeren vor Vögeln', run(() => (GARD.ups && GARD.ups.bench && !(GARD.made && GARD.made.scare) && OBJRUN.craftScare && !GARD.build ? OBJRUN.craftScare() : scarePlaceStart()))] : null
    ].filter(Boolean)],
    nutzArten().length && darf('nutz') ? ['Nutztiere', nutzItems(run)] : null,
    [SHN().n + (regCan('power') ? ' & Strom' : ''), [
      GIBT.huette && [GARD.build ? 'Baustelle ansehen' : SHN().n + ' gestalten', GARD.build ? buildLine(GARD.build) : 'Dach, Farbe, Fenster und Stil anpassen', run(() => shedKitDialog())],
      GARD.build ? ['Baustelle abbrechen', 'Laufendes Bauvorhaben beenden', run(() => CMD.buildStop())] : null,
      GIBT.huette && darf('ausbau') && [SHN().n + ' ausbauen', 'Werkbank, Dachrinne und Erweiterungen', run(() => shedKitDialog('ausbau'))],
      !GIBT.huette && GIBT.wasser && wasserAlle().length && ['Mehr Wasser', 'Ausbauten zum Gießen und Speichern', run(() => wasserDialog())],
      !GARD.build && !amHaus() ? [SHN().n + ' umsetzen', 'Einen neuen Platz im Garten wählen', run(() => shedPlaceStart())] : null,
      regCan('power') && darf('solar') && [netz() ? (THAUS || kabelDa() ? 'Strom' : 'Hausstrom') : solarN() ? 'Strom und Akku' : 'Strom vom Dach', netz() ? 'Verbraucher ein- und ausschalten' : 'Solarmodule und Speicher verwalten', run(() => powerDialog())],
      ['Abend ansehen', stromDa() ? 'Licht ' + SHN().am + ' bei Dämmerung zeigen' : 'Den Garten in der Dämmerung zeigen', run(() => eveSet(true))]
    ].filter(Boolean)],
    roboArten().length && darf('robo') ? ['Roboter', roboItems(run)] : null,
    ['Möbel & Deko', zeitListe('deko:', Object.keys(DEKO_KAT)).map((k) => {
      const v = dekoVar(k), ok = dekoFree(v), n = dekoList().filter((o) => o.k === k).length;
      return [v.n, ok ? v.desc + (n ? ' · ' + n + ' im Garten' : '') : 'Gesperrt: ' + unlockHint(v.unlock), run(() => dekoPlaceStart(k)), !ok, dekoIcon(k, v.c, v.c2)];
    }).concat([
      ...zwecke().map((z) => z.karte(run)),
      wandDa() ? ['Wandbild malen', wandZeile(), run(() => wandDialog()), !!wandNein()] : null,
      dekoList().length ? ['Aufgestelltes ansehen', dekoList().length + ' von ' + DEKO_MAX + ' Teilen stehen im Garten, hier auch abbauen', run(() => dekoDialog())] : null,
      hasLawn() && !FIG.mow ? [WTXT().tun, WTXT().info, run(() => { startMow(); })] : null
    ].filter(Boolean))],
    fehltHier().length ? ['Gibt es hier nicht', fehltHier().map(([n, t]) => [n, 'Gesperrt: ' + t, () => {}, true])] : null
  ].filter(Boolean);
};
// Ein flacher Katalog (R2-4.5): alles in einer Liste, oben Suche und Schnellfilter. gruppe: gleich mit diesem Filter öffnen
ACT.bauen = (gruppe) => {
  const secs = bauenItems(), G = secs.map((x) => x[0]); let fil = G.includes(gruppe) ? gruppe : '', such = '';
  const h = '<h2 id="dlgT">Bauen & Gestalten</h2><input type="text" enterkeyhint="search" id="bauSuch" placeholder="Suchen, zum Beispiel Bank" aria-label="Im Katalog suchen"><div class="bauFil" role="group" aria-label="Filter">' + [''].concat(G).map((g) => '<button class="chipb" data-bf="' + esc(g) + '">' + (g ? esc(g) : 'Alles') + '</button>').join('') + '</div>'
    + secs.map(([g, items], gi) => '<section data-g="' + esc(g) + '"><div class="mehrGrp">' + esc(g) + '</div><div class="tourPick">'
      + items.map(([t, s, , zu, ico], ii) => '<button data-bg="' + gi + '" data-bi="' + ii + '"' + (zu ? ' disabled data-sperr="' + esc(s.replace('Gesperrt: ', '')) + '"' : '') + (ico ? ' class="mitIco"' : '') + '>' + (ico ? '<i>' + ico + '</i>' : '') + '<b>' + esc(t) + '</b><span>' + esc(s) + '</span></button>').join('') + '</div></section>').join('') + '<div class="note" id="bauLeer" hidden>Nichts gefunden.</div>';
  modal(h, (el) => {
    const zeig = () => {
      let n = 0; el.querySelectorAll('section').forEach((s) => { let m = 0; s.querySelectorAll('[data-bg]').forEach((b) => { const an = (!fil || s.dataset.g === fil) && (!such || (s.dataset.g + ' ' + b.textContent).toLowerCase().includes(such)); b.hidden = !an; if (an) m++; }); s.querySelectorAll('.sperr').forEach((p) => { p.hidden = !!such && !p.textContent.toLowerCase().includes(such); if (!p.hidden && (!fil || s.dataset.g === fil)) m++; }); s.hidden = !m; n += m; });
      el.querySelector('#bauLeer').hidden = n > 0; el.querySelectorAll('[data-bf]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.bf === fil));
    };
    el.querySelector('#bauSuch').oninput = (e) => { such = e.target.value.trim().toLowerCase(); if (such) fil = ''; zeig(); };
    el.querySelectorAll('[data-bf]').forEach((b) => { b.onclick = () => { fil = b.dataset.bf; such = el.querySelector('#bauSuch').value = ''; zeig(); }; });
    el.querySelectorAll('[data-bg]').forEach((b) => { b.onclick = secs[+b.dataset.bg][1][+b.dataset.bi][2]; }); zeig();
  });
};
// Datenschutz, Quellen und Lizenzen (Spieletest 4, Punkt 82). Kommt ein Dienst oder eine Bibliothek dazu, gehört sie hier hinein.
const linkA = (u, t) => '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + t + '</a>';
const wetterQ = () => 'Wetterdaten: ' + linkA('https://open-meteo.com/', 'Open-Meteo.com') + ', ' + linkA('https://creativecommons.org/licenses/by/4.0/deed.de', 'CC BY 4.0');
ACT.recht = () => modal('<h2 id="dlgT">Datenschutz & Quellen</h2><div class="recht">'
  + '<p>Wachstum ist ein privates, kostenloses Projekt. Es gibt keine Werbung, keine Konten, keine Cookies und keine Auswertung, wer wie spielt.</p>'
  + '<h3>Auf deinem Gerät</h3><p>Gärten, Figuren und Einstellungen liegen nur im Speicher deines Browsers, dazu eine Kopie des Spiels, damit es ohne Internet läuft. Löschst du die Daten dieser Website im Browser, ist beides weg.</p>'
  + '<h3>Beim Laden der Seite</h3><p>Das Spiel liegt bei GitHub Pages (GitHub Inc., USA). GitHub speichert dabei die IP-Adresse der Besucher aus Sicherheitsgründen. ' + linkA('https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement', 'Datenschutz bei GitHub') + '</p>'
  + '<h3>Nur wenn du „Echtes Wetter laden“ antippst</h3><p>Dann fragt dein Browser Open-Meteo nach dem Wetter am Ort des Gartens. Dein eigener Standort wird nicht gesendet, deine IP-Adresse sieht der Dienst wie bei jedem Aufruf. ' + linkA('https://open-meteo.com/en/terms', 'Bedingungen und Datenschutz bei Open-Meteo') + '</p>'
  + '<h3>Fragen</h3><p>Schreib über ' + linkA('https://github.com/davidgebka/wachstum/issues', 'GitHub') + '. Was du dort schreibst, ist öffentlich.</p>'
  + '<h3>Quellen und Lizenzen</h3><ul class="infoList"><li>' + wetterQ() + ', für das Spiel gemittelt und gerundet. Grundlage der Klimawerte: ERA5 und ERA5-Land, Copernicus Climate Change Service</li>'
  + '<li>Weltkarte: ' + linkA('https://www.naturalearthdata.com/', 'Natural Earth') + ', gemeinfrei</li><li>Schrift: Manrope, ' + linkA('lib/manrope-LICENSE.txt', 'SIL Open Font License') + '</li><li>3D-Bild: three.js, ' + linkA('lib/three-LICENSE.txt', 'MIT-Lizenz') + '</li>'
  + '<li>Pflanzen, Böden und Ernten: ' + linkA('https://github.com/davidgebka/wachstum/blob/claude/vigilant-curie-2dicyl/docs/modell.md', 'alle Quellen im Einzelnen') + '</li></ul></div>');
// Einheitliches System-Menü „⋯“ neben der Weltkarte (Phase 2)
ACT.sysMenu = () => {
  const neu = !!st.infoSeen && st.infoSeen !== INFO.version;
  const h = '<h2 id="dlgT">Menü & Einstellungen</h2>'
    + '<div class="mehrGrp">Figur & Aussehen</div><div class="tourPick">'
    + '<button data-sm="chrEdit"><b>Figur anpassen</b><span>Aussehen, Kleidung und Name von ' + esc(chrNow().name) + '</span></button>'
    + (tierGibt() ? '<button data-sm="tiere"><b>' + tierTitel() + '</b><span>Aufnehmen, Namen geben, aussuchen, wie sie aussehen</span></button>' : '')
    + '<button data-sm="darst"><b>Darstellung</b><span>Farbpalette und Technik</span></button>'
    + '</div>'
    + '<div class="mehrGrp">Klang & Musik</div>'
    + '<label class="sysRow"><span>Musik</span><input type="checkbox" id="smMus"' + (st.music ? ' checked' : '') + '></label>'
    + '<label class="sysRow"><span>Geräusche (Vögel, Arbeit, Wetter)</span><input type="checkbox" id="smAmb"' + (st.sound ? ' checked' : '') + '></label>'
    + '<div class="sysSliders"><label class="fld"><span>Lautstärke Musik</span><input type="range" id="smVolM" min="0" max="1" step="0.05" value="' + (st.vol ? st.vol.m : 0.6) + '"></label>'
    + '<label class="fld"><span>Lautstärke Geräusche</span><input type="range" id="smVolS" min="0" max="1" step="0.05" value="' + (st.vol ? st.vol.s : 0.6) + '"></label></div>'
    + '<div class="mehrGrp">Einstellungen</div><div class="tourPick">'
    + '<button data-sm="stufen"><b>Gärtner-Stufe: ' + GSTUFE[gstufe()] + '</b><span>' + (stufenAn() ? 'Was dazugekommen ist, was als Nächstes kommt, alles freischalten' : 'Alles ist frei. Hier kannst du mit Stufen spielen') + '</span></button>'
    + (!GIBT.wasser ? '' : '<button data-sm="autoW"><b>' + (autoWater ? GIESSER[3] : 'Ich gieße selbst') + '</b><span>Tippen zum Umschalten</span></button>')
    + '<button data-sm="realwx"><b>Echtes Wetter laden</b><span>Messwerte und Vorhersage für ' + esc(locNow().n) + ' von Open-Meteo. Gesendet wird nur die Lage des Orts</span></button>'
    + '<button data-sm="realCal"><b>Echter Kalender ' + (st.realCal ? '(an)' : '(aus)') + '</b><span>Das Gartenjahr folgt dem heutigen Datum</span></button>'
    + '</div><div class="note">' + wetterQ() + '</div>'
    + '<div class="mehrGrp">Hilfe & Info</div><div class="note">Was macht dieser Knopf? Mit der Maus kurz darauf bleiben, auf dem Handy lange drücken.</div><div class="tourPick">'
    + '<button data-sm="tour"><b>' + (isCozy() ? 'Tutorial öffnen' : 'Kurze Tour starten') + '</b><span>Die wichtigsten Handgriffe noch einmal zeigen</span></button>'
    + '<button data-sm="info"><b>Version ' + esc(INFO.version) + (neu ? ' · Neu!' : '') + '</b><span>Neuerungen, frühere Versionen und Pläne</span></button>'
    + '<button data-sm="recht"><b>Datenschutz & Quellen</b><span>Was gespeichert wird, woher Daten und Schrift kommen</span></button>'
    + '<button data-sm="reset"><b>Neuen Garten anfangen</b><span>Einen neuen Startgarten würfeln und von vorn beginnen</span></button>'
    + '</div>';
  modal(h, (el) => {
    const smMus = el.querySelector('#smMus'), smAmb = el.querySelector('#smAmb'), vm = el.querySelector('#smVolM'), vs = el.querySelector('#smVolS');
    if (smMus) smMus.onchange = (e) => { setMusic(e.target.checked); navBtns(); };
    if (smAmb) smAmb.onchange = (e) => { setAmb(e.target.checked); navBtns(); };
    if (vm) vm.oninput = (e) => { st.vol.m = +e.target.value; if (!st.music && st.vol.m > 0) setMusic(true); klVol(); navBtns(); };
    if (vs) vs.oninput = (e) => { st.vol.s = +e.target.value; if (!st.sound && st.vol.s > 0) setAmb(true); klVol(); navBtns(); };
    el.querySelectorAll('[data-sm]').forEach((b) => {
      b.onclick = () => {
        const a = b.dataset.sm;
        if (a === 'autoW') { CMD.autoWater(!autoWater); st.wAsk = 1; ACT.sysMenu(); renderPanel(); return; }
        dlgClose = null; dlg.close();
        if (a === 'info') { infoOpen(); return; }
        if (ACT[a]) ACT[a]();
      };
    });
  });
};
// Garten bearbeiten in Gärtnern: dasselbe Blatt wie in Planen, im Panel
const czEdit = () => '<div class="kicker">' + season(Math.floor(st.day)) + ' ' + jahrT(st.year) + ' · ' + BEDS.length + ' Beete · ' + AREA.toFixed(1).replace('.', ',') + ' m²</div><h2>' + esc(GARD.name || 'Unser Garten') + '</h2>' + gardenEditor();

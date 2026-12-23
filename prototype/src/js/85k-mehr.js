// ---------- Mehr im Garten: Handgriffe aus Planen, die auch in Gärtnern gehen (Interface-Review B3) ----------
// Die Stufen unterscheiden sich in Tiefe, nicht in Handgriffen: Tagebuch, Fruchtfolge, Garten bearbeiten und Vogelbuch
// stehen in Gärtnern hinter „Mehr“ in der Gartenkarte. Die Dialoge sind dieselben wie in Planen.
const MEHR = [
  ['Bauen & Garten', [
    ['bauen', 'Bauen & Gestalten', 'Beete, Bäume, Teich, Hecke, ' + SHN().n + ' und Deko'],
    ['welt', 'Weltkarte & Gärten', 'Alle Regionen und deine gespeicherten Gärten'],
    ['gedit', 'Garten bearbeiten', amHaus() ? 'Beete, Bäume und Teich ändern' : 'Beete, Bäume, Schuppen und Teich ändern']
  ]],
  ['Bücher & Planung', [
    ['nbuch', 'Gartenbuch', 'Pflanzen, Tiere, Rezepte, Kalender, Karte und Freunde'],
    ['jour', 'Tagebuch', 'Ernte und Arbeit eintragen'],
    ['rot', 'Fruchtfolge', 'Was nächstes Jahr in welches Beet kommt'],
    ['shop', 'Einkaufsliste', 'Saatgut und Bedarf für die Saison'],
    ['export', 'Exportieren', 'Druckansicht, CSV und Kalender']
  ]],
  ['Figur & System', [
    ['chrEdit', 'Figur anpassen', 'Aussehen, Kleidung und Name der Gärtnerin'],
    ['darst', 'Darstellung', 'Farbpalette und Technik'],
    ['sysMenu', 'Einstellungen & Info', 'Klang, Gießen, Wetter, Tour und Version']
  ]]
];
ACT.czMehr = () => modal('<h2 id="dlgT">Mehr im Garten</h2>' + MEHR.map(([g, items]) => '<div class="mehrGrp">' + g + '</div><div class="tourPick mehr">' + items.map(([a, t, s]) => '<button data-m="' + a + '"><b>' + t + '</b><span>' + s + '</span></button>').join('') + '</div>').join(''),
  (el) => el.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { const a = b.dataset.m; dlgClose = null; dlg.close(); ACT[a](); }; }));
// Einheitlicher Bauen-Hub (Phase 2): alles, was man im Garten baut, pflanzt oder aufstellt, an einem Ort
const bauenItems = () => {
  const cz = isCozy(), d = Math.floor(st.day);
  const run = (fn) => () => { dlgClose = null; dlg.close(); fn(); renderPanel(); };
  return [
    ['Beete & Boden', [
      ['Beete & Gartengröße bearbeiten', 'Beete anlegen, Größe, Bodenart, Gartenmaß', run(() => ACT.gedit())],
      landDef() ? ['Grundstück erweitern', landDef().n + ': ' + landZeile(), run(() => landDialog())] : null,
      [GARD.tank2 ? 'Zweite Regentonne abbauen' : 'Zweite Regentonne aufstellen', 'Fängt doppelt so viel Regenwasser auf', run(() => { CMD.tank2(); toast(GARD.tank2 ? 'Die zweite Tonne steht.' : 'Die zweite Tonne ist abgebaut.'); })]
    ].filter(Boolean)],
    ['Bäume & Natur', [
      GARD.trees.length < 6 ? ['Obstbaum pflanzen', GARD.trees.length + ' von 6 Bäumen · ' + (treePlantTime(d) ? 'jetzt ist Pflanzzeit' : 'Standort frei wählen'), run(() => treeChoose())] : null,
      (GARD.hedges || []).length < 4 ? ['Hecke pflanzen', 'Windschutz, Lebensraum und Laub für den Igel', run(() => hedgeDialog())] : null,
      !GARD.pond ? ['Teich anlegen', 'Frösche, Libellen und kühles Mikroklima', run(() => pondDialog())] : null,
      !GARD.bath ? ['Wasserschale aufstellen', 'Tränke für Vögel und Insekten', run(() => bathPlaceStart())] : null,
      !GARD.pile ? ['Laubhaufen anlegen', 'Winterquartier für den Igel gegen Schnecken', run(() => CMD.pile())] : null,
      !GARD.nest ? ['Nistkasten aufhängen', 'Für Meisen gegen Raupen und Blattläuse', run(() => (GARD.ups && GARD.ups.bench && OBJRUN.craftNest && !GARD.build ? OBJRUN.craftNest() : CMD.nest()))] : null,
      !GARD.feeder ? ['Futterhaus aufhängen', 'Lockt im Winter mehr Vogelarten an', run(() => CMD.feeder())] : (feedSeason(d) && !feedFull(d) ? ['Futterhaus nachfüllen', 'Wintervögel freuen sich über Futter', run(() => CMD.feed())] : null),
      !GARD.scare ? ['Vogelscheuche aufstellen', 'Schützt reife Erdbeeren vor Vögeln', run(() => (GARD.ups && GARD.ups.bench && !(GARD.made && GARD.made.scare) && OBJRUN.craftScare && !GARD.build ? OBJRUN.craftScare() : scarePlaceStart()))] : null
    ].filter(Boolean)],
    nutzArten().length ? ['Nutztiere', nutzItems(run)] : null,
    [SHN().n + (regCan('power') ? ' & Strom' : ''), [
      [GARD.build ? 'Baustelle ansehen' : SHN().n + ' gestalten', GARD.build ? buildLine(GARD.build) : 'Dach, Farbe, Fenster und Stil anpassen', run(() => shedKitDialog())],
      GARD.build ? ['Baustelle abbrechen', 'Laufendes Bauvorhaben beenden', run(() => CMD.buildStop())] : null,
      [SHN().n + ' ausbauen', 'Werkbank, Dachrinne und Erweiterungen', run(() => shedKitDialog('ausbau'))],
      !GARD.build && !amHaus() ? ['Schuppen umsetzen', 'Einen neuen Platz im Garten wählen', run(() => shedPlaceStart())] : null,
      regCan('power') && [netz() ? 'Hausstrom' : solarN() ? 'Strom und Akku' : 'Strom vom Dach', netz() ? 'Verbraucher ein- und ausschalten' : 'Solarmodule und Speicher verwalten', run(() => powerDialog())],
      ['Abend ansehen', stromDa() ? 'Licht ' + SHN().am + ' bei Dämmerung zeigen' : 'Den Garten in der Dämmerung zeigen', run(() => eveSet(true))]
    ].filter(Boolean)],
    ['Möbel & Deko', Object.keys(DEKO_KAT).map((k) => {
      const v = dekoVar(k), ok = dekoFree(v), n = dekoList().filter((o) => o.k === k).length;
      return [v.n, ok ? v.desc + (n ? ' · ' + n + ' im Garten' : '') : 'Gesperrt: ' + unlockHint(v.unlock), run(() => dekoPlaceStart(k)), !ok, dekoIcon(k, v.c, v.c2)];
    }).concat([
      dekoList().length ? ['Aufgestelltes ansehen', dekoList().length + ' von ' + DEKO_MAX + ' Teilen stehen im Garten, hier auch abbauen', run(() => dekoDialog())] : null,
      hasLawn() && !FIG.mow ? [WTXT().tun, WTXT().info, run(() => { startMow(); })] : null
    ].filter(Boolean))]
  ].filter(Boolean);
};
// Ein flacher Katalog (R2-4.5): alles in einer Liste, oben Suche und Schnellfilter. gruppe: gleich mit diesem Filter öffnen
ACT.bauen = (gruppe) => {
  const secs = bauenItems(), G = secs.map((x) => x[0]); let fil = G.includes(gruppe) ? gruppe : '', such = '';
  const h = '<h2 id="dlgT">Bauen & Gestalten</h2><input type="text" enterkeyhint="search" id="bauSuch" placeholder="Suchen, zum Beispiel Bank" aria-label="Im Katalog suchen"><div class="bauFil" role="group" aria-label="Filter">' + [''].concat(G).map((g) => '<button class="chipb" data-bf="' + esc(g) + '">' + (g ? esc(g) : 'Alles') + '</button>').join('') + '</div>'
    + secs.map(([g, items], gi) => '<section data-g="' + esc(g) + '"><div class="mehrGrp">' + esc(g) + '</div><div class="tourPick">'
      + items.map(([t, s, , zu, ico], ii) => '<button data-bg="' + gi + '" data-bi="' + ii + '"' + (zu ? ' disabled' : '') + (ico ? ' class="mitIco"' : '') + '>' + (ico ? '<i>' + ico + '</i>' : '') + '<b>' + esc(t) + '</b><span>' + esc(s) + '</span></button>').join('') + '</div></section>').join('') + '<div class="note" id="bauLeer" hidden>Nichts gefunden.</div>';
  modal(h, (el) => {
    const zeig = () => {
      let n = 0; el.querySelectorAll('section').forEach((s) => { let m = 0; s.querySelectorAll('[data-bg]').forEach((b) => { const an = (!fil || s.dataset.g === fil) && (!such || (s.dataset.g + ' ' + b.textContent).toLowerCase().includes(such)); b.hidden = !an; if (an) m++; }); s.hidden = !m; n += m; });
      el.querySelector('#bauLeer').hidden = n > 0; el.querySelectorAll('[data-bf]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.bf === fil));
    };
    el.querySelector('#bauSuch').oninput = (e) => { such = e.target.value.trim().toLowerCase(); if (such) fil = ''; zeig(); };
    el.querySelectorAll('[data-bf]').forEach((b) => { b.onclick = () => { fil = b.dataset.bf; such = el.querySelector('#bauSuch').value = ''; zeig(); }; });
    el.querySelectorAll('[data-bg]').forEach((b) => { b.onclick = secs[+b.dataset.bg][1][+b.dataset.bi][2]; }); zeig();
  });
};
// Einheitliches System-Menü „⋯“ neben der Weltkarte (Phase 2)
ACT.sysMenu = () => {
  const neu = !!st.infoSeen && st.infoSeen !== INFO.version;
  const h = '<h2 id="dlgT">Menü & Einstellungen</h2>'
    + '<div class="mehrGrp">Figur & Aussehen</div><div class="tourPick">'
    + '<button data-sm="chrEdit"><b>Figur anpassen</b><span>Aussehen, Kleidung und Name von ' + esc(chrNow().name) + '</span></button>'
    + '<button data-sm="darst"><b>Darstellung</b><span>Farbpalette und Technik</span></button>'
    + '</div>'
    + '<div class="mehrGrp">Klang & Musik</div>'
    + '<label class="sysRow"><span>Musik</span><input type="checkbox" id="smMus"' + (st.music ? ' checked' : '') + '></label>'
    + '<label class="sysRow"><span>Geräusche (Vögel, Arbeit, Wetter)</span><input type="checkbox" id="smAmb"' + (st.sound ? ' checked' : '') + '></label>'
    + '<div class="sysSliders"><label class="fld"><span>Lautstärke Musik</span><input type="range" id="smVolM" min="0" max="1" step="0.05" value="' + (st.vol ? st.vol.m : 0.6) + '"></label>'
    + '<label class="fld"><span>Lautstärke Geräusche</span><input type="range" id="smVolS" min="0" max="1" step="0.05" value="' + (st.vol ? st.vol.s : 0.6) + '"></label></div>'
    + '<div class="mehrGrp">Einstellungen</div><div class="tourPick">'
    + '<button data-sm="autoW"><b>' + (autoWater ? 'Regner gießt automatisch' : 'Ich gieße selbst') + '</b><span>Tippen zum Umschalten</span></button>'
    + '<button data-sm="realwx"><b>Echtes Wetter laden</b><span>Wetterdaten und 7-Tage-Vorhersage für ' + esc(locNow().n) + '</span></button>'
    + '<button data-sm="realCal"><b>Echter Kalender ' + (st.realCal ? '(an)' : '(aus)') + '</b><span>Das Gartenjahr folgt dem heutigen Datum</span></button>'
    + '</div>'
    + '<div class="mehrGrp">Hilfe & Info</div><div class="note">Was macht dieser Knopf? Mit der Maus kurz darauf bleiben, auf dem Handy lange drücken.</div><div class="tourPick">'
    + '<button data-sm="tour"><b>' + (isCozy() ? 'Tutorial öffnen' : 'Kurze Tour starten') + '</b><span>Die wichtigsten Handgriffe noch einmal zeigen</span></button>'
    + '<button data-sm="info"><b>Version ' + esc(INFO.version) + (neu ? ' · Neu!' : '') + '</b><span>Neuerungen, frühere Versionen und Pläne</span></button>'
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
const czEdit = () => '<div class="kicker">' + season(Math.floor(st.day)) + ' ' + st.year + ' · ' + BEDS.length + ' Beete · ' + AREA.toFixed(1).replace('.', ',') + ' m²</div><h2>' + esc(GARD.name || 'Unser Garten') + '</h2>' + gardenEditor();

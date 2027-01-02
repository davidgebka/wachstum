// Einheitlicher Bauen-Hub (Phase 2): alles, was man im Garten baut, pflanzt oder aufstellt, an einem Ort
const bauenItems = () => {
  const d = Math.floor(st.day);
  const run = (fn) => () => { dlgClose = null; dlg.close(); fn(); renderPanel(); };
  return [
    thItems(run),
    ['Beete & Boden', [
      REG.altboden && GARD.beds.length < MAXBEDS && ['Hochbeet bauen', 'Aus Ziegeln und Brettern vom Schutt: Platz wählen, dann mauern', run(() => bedPlaceStart(null, true)), false, bauBild('hochbeet')],
      GARD.beds.length < MAXBEDS && ['Neues Beet anlegen', REG.altboden ? 'Im alten Boden: gut für Tomaten und Bohnen' : 'Platz und Größe wählen, danach die Bodenart', run(() => bedPlaceStart()), false, bauBild('beet')],
      darf('umbau') && ['Beete & Gartengröße bearbeiten', 'Beete anlegen, Größe, Bodenart, Gartenmaß', run(() => ACT.gedit()), false, bauBild('umbau')],
      !THAUS && zeitListe('huelle:', Object.keys(HUELLE)).length && darf('glas') && ['Frühbeet, Folientunnel, Gewächshaus', 'Früher säen, trockene Blätter, länger ernten', run(() => hDialog()), false, bauBild('glas')],
      darf('perma') && [formTitel(), !formArten().length ? 'Mais, Bohnen und Kürbis in einem Beet' : (THAUS && THAUS.rinne ? 'Rinne mit Nährlösung, ' : '') + formArten().map((k) => FORM[k].n).join(', ') + ', drei Schwestern', run(() => formDialog()), false, bauBild(!formArten().length ? 'schwestern' : 'form')],
      darf('perma') && GIBT.jauche && ['Jauche', GARD.jauche ? jaucheZeile(d) : 'Flüssiger Dünger aus Brennnesseln oder Beinwell', run(() => jaucheDialog()), false, bauBild('jauche')],
      darf('perma') && wurmGibt() && ['Wurmfarm', GARD.wurm ? wurmZeile(d) : 'Der stärkste Dünger, aus Küchenresten', run(() => wurmDialog()), false, bauBild('wurm')],
      darf('perma') && gabEs('garten:zonen') && ['Zonen im Garten', 'Was nah ' + anTuer() + ' liegen sollte und was weiter weg', run(() => zonenDialog()), false, bauBild('zonen')],
      wegArten().length && darf('wege') ? ['Weg anlegen', wegArten().map((w) => w.n).join(', '), run(() => wegDialog()), false, bauBild('weg')] : null,
      KAN && darf('stege') ? ['Brücke bauen', stegNein() || 'Quer über den Kanal, von Beet zu Beet', run(() => stegPlatz()), !!stegNein(), bauBild('bruecke')] : null,
      landDef() ? ['Grundstück erweitern', landDef().n + ': ' + landZeile(), run(() => landDialog()), false, bauBild('land')] : null,
      GIBT.speicher && darf('tonne2') && !tankMass().frei && [GARD.tank2 ? regLbl('tank2Del', 'Zweite Regentonne abbauen') : regLbl('tank2Add', 'Zweite Regentonne aufstellen'), 'Fängt doppelt so viel Regenwasser auf', run(() => { CMD.tank2(); toast(GARD.tank2 ? 'Steht. Jetzt kommt doppelt so viel Regen zusammen.' : 'Abgebaut.'); }), false, bauBild('speicher')]
    ].filter(Boolean)],
    ['Bäume & Natur', [
      darf('baeume') && baumArten().length ? ['Obstbaum pflanzen', (GARD.trees.length ? GARD.trees.length + (GARD.trees.length === 1 ? ' Baum' : ' Bäume') + ' · ' : '') + (treePlantTime(d) ? 'jetzt ist Pflanzzeit' : 'Standort frei wählen'), run(() => treeChoose()), false, bauBild('obst')] : null,
      darf('baeume') && waldArten().length ? ['Baum ohne Obst pflanzen', waldListe().length ? waldListe().length + ' von ' + WALDMAX + ' Bäumen' : 'Schatten, Laub und Tiere: ' + waldArten().slice(0, 3).map(waldName).join(', '), run(() => waldDialog()), false, bauBild('wald')] : null,
      darf('baeume') && GIBT.hecken && (GARD.hedges || []).length < 4 ? ['Hecke pflanzen', 'Windschutz, Lebensraum und Laub', run(() => hedgeDialog()), false, bauBild('hecke')] : null,
      teiche().length < TEICHMAX && GIBT.teich && darf('teich') ? [GARD.pond ? 'Weiteren Teich anlegen' : 'Teich anlegen', GARD.pond ? teiche().length + ' von ' + TEICHMAX + ' · Frösche und Goldfische vertragen sich nur in getrennten Teichen' : 'Frösche, Libellen und kühles Mikroklima', run(() => pondDialog()), false, bauBild('teich')] : null,
      STR ? ['Samenbombe werfen', bombNein(d) || 'Blumen für den kahlen Streifen am Zaun, sie locken Bestäuber an', run(() => bombWerfen()), !!bombNein(d), bauBild('bombe')] : null,
      REG.wildnis && darf('wildnis') && (GARD.wildnis || []).length < WILDMAX ? [GARD.wildnis ? REG.wildnis.n + ' vergrößern' : REG.wildnis.n + ' anlegen', REG.wildnis.t, run(() => wildStart()), false, bauBild('wildnis')] : null,
      !GARD.bath ? ['Wasserschale aufstellen', 'Tränke für Vögel und Insekten', run(() => bathPlaceStart()), false, bauBild('schale')] : null,
      GIBT.igel && darf('natur') && !GARD.pile ? ['Laubhaufen anlegen', 'Winterquartier für den Igel gegen Schnecken', run(() => { CMD.pile(); toast('Laubhaufen im Garten angelegt.'); if (GARD.pile && isCozy()) figDo(GARD.pile, 'kneel', null, heart); }), false, bauBild('laub')] : null,
      !GARD.nest && GIBT.nest && darf('natur') ? ['Nistkasten aufhängen', 'Für ' + rolePl('laus') + ' gegen Raupen und Blattläuse', run(() => { if (GARD.ups && GARD.ups.bench && OBJRUN.craftNest && !GARD.build) { OBJRUN.craftNest(); return; } CMD.nest(); const t = typeof nestTree === 'function' ? nestTree() : null; toast(t ? 'Nistkasten am ' + OBST[t.art].baum + ' aufgehängt.' : 'Nistkasten aufgehängt.'); if (isCozy() && t) figDo(treeSpot(t), 'reach', null, heart); }), false, bauBild('nistkasten')] : null,
      !GARD.feeder ? GIBT.futterhaus && darf('natur') && ['Futterhaus aufhängen', 'Lockt im Winter mehr Vogelarten an', run(() => { CMD.feeder(); toast('Futterhaus aufgehängt.'); if (GARD.feeder && isCozy()) figDo(GARD.feeder, 'reach', null, heart); }), false, bauBild('futterhaus')] : (feedSeason(d) && !feedFull(d) ? ['Futterhaus nachfüllen', 'Wintervögel freuen sich über Futter', run(() => { CMD.feed(); toast('Futterhaus nachgefüllt.'); if (GARD.feeder && isCozy()) figDo(GARD.feeder, 'reach', null, heart); }), false, bauBild('futterhaus')] : null),
      !GARD.scare && darf('natur') ? ['Vogelscheuche aufstellen', GIBT.nest ? 'Schützt reife Erdbeeren vor Vögeln' : 'Hält Vögel von der reifen Ernte fern', run(() => (GARD.ups && GARD.ups.bench && !(GARD.made && GARD.made.scare) && OBJRUN.craftScare && !GARD.build ? OBJRUN.craftScare() : scarePlaceStart())), false, bauBild('scheuche')] : null
    ].filter(Boolean)],
    nutzArten().length && darf('nutz') ? ['Nutztiere', nutzItems(run)] : null,
    [SHN().n + (regCan('power') ? ' & Strom' : ''), [
      GARD.build ? ['Baustelle ansehen', buildName(GARD.build) + ': ' + bauRest(bauStand()), run(() => bauDialog()), false, bauBild('baustelle')] : null,
      GIBT.huette && !GARD.build && [SHN().n + ' gestalten', 'Dach, Farbe, Fenster und Stil anpassen', run(() => shedKitDialog()), false, bauBild('huette')],
      GIBT.huette && darf('ausbau') && [SHN().n + ' ausbauen', GIBT.speicher ? 'Werkbank, Dachrinne und Erweiterungen' : 'Werkbank und Werkzeugwand', run(() => shedKitDialog('ausbau')), false, bauBild('ausbau')],
      !GIBT.huette && GIBT.wasser && wasserAlle().length && ['Mehr Wasser', 'Ausbauten zum Gießen und Speichern', run(() => wasserDialog()), false, bauBild('hahn')],
      !GARD.build && !amHaus() ? [SHN().n + ' verschieben', 'Einen neuen Platz im Garten wählen', run(() => shedPlaceStart()), false, bauBild(GIBT.huette ? 'schieben' : 'kiste')] : null,
      regCan('power') && darf('solar') && [netz() ? (THAUS || kabelDa() ? 'Strom' : 'Hausstrom') : solarN() ? 'Strom und Akku' : 'Strom vom Dach', netz() ? 'Verbraucher ein- und ausschalten' : 'Solarmodule und Speicher verwalten', run(() => powerDialog()), false, bauBild(netz() ? 'strom' : 'solar')],
      ['Abend ansehen', stromDa() ? 'Licht ' + SHN().am + ' bei Dämmerung zeigen' : 'Den Garten in der Dämmerung zeigen', run(() => eveSet(true)), false, bauBild('abend')]
    ].filter(Boolean)],
    roboArten().length && darf('robo') ? ['Roboter', roboItems(run)] : null,
    ['Möbel & Deko', zeitListe('deko:', Object.keys(DEKO_KAT)).filter((k) => fundOk('deko:' + k)).map((k) => {
      const v = dekoVar(k), ok = dekoFree(v), n = dekoList().filter((o) => o.k === k).length;
      return [v.n, ok ? v.desc + (n ? ' · ' + n + ' im Garten' : '') : 'Gesperrt: ' + unlockHint(v.unlock), run(() => dekoPlaceStart(k)), !ok, dekoIcon(k, v.c, v.c2)];
    }).concat([
      ...zweckKarten(run),
      wandDa() ? [GARD.wandbild ? 'Wandbild ändern' : 'Wandbild malen', wandZeile(), run(() => wandDialog()), !!wandNein(), bauBild('wandbild')] : null,
      fundAn() && fundRest().length ? fundZeile() : null,
      dekoList().length ? ['Aufgestelltes ansehen', dekoList().length + ' von ' + DEKO_MAX + ' Teilen stehen im Garten, hier auch abbauen', run(() => dekoDialog()), false, bauBild('steht')] : null,
      hasLawn() && !FIG.mow ? [WTXT().tun, WTXT().info, run(() => { startMow(); }), false, bauBild('rasen')] : null
    ].filter(Boolean))],
    null
  ].filter(Boolean);
};
// Ein flacher Katalog (R2-4.5): im selben Blatt rechts (bzw. unten am Handy) wie Aufgaben, Garten, Bücher und Zeit
let bauFil0 = '', bauSuch0 = '', bauSecs = [];
const BAUGRP = { Glashaus: 'haube', 'Beete & Boden': 'beet', 'Bäume & Natur': 'baum', Nutztiere: 'pfote', Roboter: 'roboter', 'Möbel & Deko': 'deko' }; // Zeichen der Gruppen; sonst ist es die Gruppe ums Haus
const bauenHtml = () => {
  bauSecs = bauenItems();
  const G = bauSecs.map((x) => x[0]);
  if (bauFil0 && !G.includes(bauFil0)) bauFil0 = '';
  return '<div class="bauDrawer"><h3>Bauen & Gestalten</h3>'
    + '<input type="text" enterkeyhint="search" id="bauSuch" value="' + esc(bauSuch0) + '" placeholder="Suchen, zum Beispiel Bank" aria-label="Im Katalog suchen">'
    + '<div class="bauFil" role="group" aria-label="Filter">' + [''].concat(G).map((g) => '<button class="chipb" data-bf="' + esc(g) + '">' + (g ? zeichen(BAUGRP[g] || 'haus', { g: 18 }) + esc(g) : 'Alles') + '</button>').join('') + '</div>'
    + bauSecs.map(([g, items], gi) => '<section data-g="' + esc(g) + '"><div class="mehrGrp">' + esc(g) + '</div><div class="tourPick">'
      + items.map(([t, s, , zu, ico], ii) => '<button data-bg="' + gi + '" data-bi="' + ii + '"' + (zu ? ' disabled data-sperr="' + esc(s.replace('Gesperrt: ', '')) + '"' : '') + (ico ? ' class="mitIco"' : '') + '>' + (ico ? '<i>' + ico + '</i>' : '') + '<b>' + esc(t) + '</b><span>' + esc(s) + '</span></button>').join('') + '</div></section>').join('')
    + '<div class="note" id="bauLeer" hidden>Nichts gefunden.</div></div>';
};
const bauenBind = (el) => {
  const root = el.querySelector('.bauDrawer'); if (!root) return;
  nutzMale(root); const secs = bauSecs, E = secs.map(([g, items]) => items.map(([t, x]) => ({ t, s: x, g })));
  const zeig = () => {
    let n = 0;
    root.querySelectorAll('section').forEach((s) => {
      let m = 0;
      s.querySelectorAll('[data-bg]').forEach((b) => {
        const an = (!bauFil0 || s.dataset.g === bauFil0) && (!bauSuch0 || suWert(E[+b.dataset.bg][+b.dataset.bi], bauSuch0) > 0);
        b.hidden = !an; if (an) m++;
      });
      s.hidden = !m; n += m;
    });
    const leer = root.querySelector('#bauLeer'); if (leer) leer.hidden = n > 0;
    root.querySelectorAll('[data-bf]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.bf === bauFil0));
  };
  const inp = root.querySelector('#bauSuch');
  if (inp) inp.oninput = (e) => { bauSuch0 = e.target.value.trim(); if (bauSuch0) bauFil0 = ''; zeig(); };
  root.querySelectorAll('[data-bf]').forEach((b) => { b.onclick = () => { bauFil0 = b.dataset.bf; bauSuch0 = ''; if (inp) inp.value = ''; zeig(); }; });
  root.querySelectorAll('[data-bg]').forEach((b) => { b.onclick = secs[+b.dataset.bg][1][+b.dataset.bi][2]; });
  zeig();
};
ACT.bauen = (gruppe) => {
  benutzt('bauen');
  bauFil0 = typeof gruppe === 'string' ? gruppe : ''; bauSuch0 = '';
  if (dlg.open) dlg.close();
  if (st.lvl !== 'garden') goGarden();
  tab('bauen'); setSheet(SH_HALF); $('#secPlant').scrollTop = 0;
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
// Wie sicher ist, was das Spiel sagt? An einer Stelle, mit den wichtigsten Quellen (Spieletest 7, Punkt 108)
ACT.wissen = () => modal('<h2 id="dlgT">Woher wissen wir das?</h2><div class="recht">'
  + '<p>Fast alles stammt aus Messungen von Versuchsgärten, Hochschulen und Ämtern. Steht nichts dabei, ist es gut belegt oder folgt aus der Rechnung im Spiel.</p>'
  + '<h3>Wahrscheinlich, wenig untersucht</h3><p>Die Erklärung passt zu dem, was man über Pflanzen weiß, gemessen wurde es aber selten. Zum Beispiel, dass Katzen Beete mit kurzen Stäben zwischen den Reihen meiden.</p>'
  + '<h3>Alte Gärtnerregel</h3><p>Viele machen es so, bewiesen ist es nicht. Manche Mischkultur gehört dazu.</p>'
  + '<h3>So rechnet das Spiel</h3><p>Wachstum, Wasser und Nährstoffe rechnet das Spiel jeden Tag aus Wetter, Boden und Pflanze aus. Das ist vereinfacht: Dein echter Garten kann abweichen.</p>'
  + '<h3>Quellen</h3><ul class="infoList"><li>Wasserbedarf: FAO, Bewässerung und Verdunstung (Heft 56)</li><li>Nährstoffe: Düngeverordnung, Leibniz-Institut für Gemüse- und Zierpflanzenbau, Bayerische Landesanstalt für Landwirtschaft</li><li>Reife: Beratungsdienste der Universitäten Iowa, Michigan, New Mexico und Purdue</li><li>' + linkA('https://github.com/davidgebka/wachstum/blob/claude/vigilant-curie-2dicyl/docs/modell.md', 'Alle Quellen im Einzelnen') + '</li></ul></div>');
// Einträge des Menüs: [Bereich, [[Kennung, Name, Zeile darunter]]]; daraus entstehen das Fenster und die Schnellsuche (92b-suche.js)
const smItems = () => { const neu = !!st.infoSeen && st.infoSeen !== INFO.version; return [
  ['Figur & Aussehen', [['chrEdit', 'Figur anpassen', 'Aussehen, Kleidung und Name von ' + chrNow().name], tierGibt() ? ['tiere', tierTitel(), 'Aufnehmen, Namen geben, aussuchen, wie sie aussehen'] : null, rauchWahl().length > 1 ? ['rauch', 'Rauchen: ' + rauchN(), 'Ab 18, nur ein Bild: Die Figur raucht ab und zu im Stehen. Tippen zum Umschalten'] : null, ['darst', 'Darstellung', 'Farbpalette und Technik']]],
  ['Einstellungen', [['bequem', 'Bequem spielen', 'Schrift, Bewegung, Farbenblind-Muster und Pausen'], ['stufen', 'Gärtner-Stufe: ' + GSTUFE[gstufe()], stufenAn() ? 'Was dazugekommen ist, was als Nächstes kommt, alles freischalten' : 'Alles ist frei. Hier kannst du mit Stufen spielen'],
    GIBT.wasser ? ['autoW', autoWater ? GIESSER[3] : 'Ich gieße selbst', 'Tippen zum Umschalten'] : null,
    ['realwx', 'Echtes Wetter laden', 'Messwerte und Vorhersage für ' + locNow().n + ' von Open-Meteo. Gesendet wird nur die Lage des Orts'], ['realCal', 'Echter Kalender ' + (st.realCal ? '(an)' : '(aus)'), 'Das Gartenjahr folgt dem heutigen Datum']]],
  ['Hilfe & Info', [['tour', isCozy() ? 'Was du schon kannst' : 'Kurze Tour starten', isCozy() ? 'Jedes Kapitel des Tutorials noch einmal zeigen' : 'Die wichtigsten Handgriffe noch einmal zeigen'], ['info', 'Version ' + INFO.version + (neu ? ' · Neu!' : ''), 'Neuerungen, frühere Versionen und Pläne'],
    ['recht', 'Datenschutz & Quellen', 'Was gespeichert wird, woher Daten und Schrift kommen'], ['reset', 'Neuen Garten anfangen', 'Einen neuen Startgarten würfeln und von vorn beginnen']]]
].map(([g, L]) => [g, L.filter(Boolean)]); };
const smLos = (a) => {
  if (a === 'autoW') { CMD.autoWater(!autoWater); st.wAsk = 1; ACT.sysMenu(); renderPanel(); return; }
  zuDlg(); if (a === 'info') { infoOpen(); return; } if (ACT[a]) ACT[a]();
};
// Einheitliches System-Menü „⋯“ neben der Weltkarte (Phase 2)
ACT.sysMenu = () => {
  const [FI, EI, HI] = smItems(), grp = ([g, L], vor) => '<div class="mehrGrp">' + g + '</div>' + (vor || '') + '<div class="tourPick">' + L.map(([k, t, x]) => '<button data-sm="' + k + '"><b>' + esc(t) + '</b><span>' + esc(x) + '</span></button>').join('') + '</div>';
  const h = '<h2 id="dlgT">Menü & Einstellungen</h2>' + grp(FI)
    + '<div class="mehrGrp">Klang & Musik</div>'
    + '<label class="sysRow"><span>Musik</span><input type="checkbox" id="smMus"' + (st.music ? ' checked' : '') + '></label>'
    + '<label class="sysRow"><span>Geräusche (Vögel, Arbeit, Wetter)</span><input type="checkbox" id="smAmb"' + (st.sound ? ' checked' : '') + '></label>'
    + '<div class="sysSliders"><label class="fld"><span>Lautstärke Musik</span><input type="range" id="smVolM" min="0" max="1" step="0.05" value="' + (st.vol ? st.vol.m : 0.6) + '"></label>'
    + '<label class="fld"><span>Lautstärke Geräusche</span><input type="range" id="smVolS" min="0" max="1" step="0.05" value="' + (st.vol ? st.vol.s : 0.6) + '"></label></div>'
    + grp(EI) + '<div class="note">' + wetterQ() + '</div>'
    + grp(HI, '<div class="note">Was macht dieser Knopf? Mit der Maus kurz darauf bleiben, auf dem Handy lange drücken.</div>');
  modal(h, (el) => {
    const smMus = el.querySelector('#smMus'), smAmb = el.querySelector('#smAmb'), vm = el.querySelector('#smVolM'), vs = el.querySelector('#smVolS');
    if (smMus) smMus.onchange = (e) => { setMusic(e.target.checked); navBtns(); };
    if (smAmb) smAmb.onchange = (e) => { setAmb(e.target.checked); navBtns(); };
    if (vm) vm.oninput = (e) => { st.vol.m = +e.target.value; if (!st.music && st.vol.m > 0) setMusic(true); klVol(); navBtns(); };
    if (vs) vs.oninput = (e) => { st.vol.s = +e.target.value; if (!st.sound && st.vol.s > 0) setAmb(true); klVol(); navBtns(); };
    el.querySelectorAll('[data-sm]').forEach((b) => { b.onclick = () => smLos(b.dataset.sm); });
  });
};
// Garten bearbeiten in Gärtnern: dasselbe Blatt wie in Planen, im Panel
const czEdit = () => '<div class="kicker">' + season(Math.floor(st.day)) + ' ' + jahrT(st.year) + ' · ' + BEDS.length + ' Beete · ' + AREA.toFixed(1).replace('.', ',') + ' m²</div><h2>' + esc(GARD.name || 'Unser Garten') + '</h2>' + gardenEditor();

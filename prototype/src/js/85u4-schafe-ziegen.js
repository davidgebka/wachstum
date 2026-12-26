// ---------- Schafe und Ziegen: Menü, Weide umstecken, Wolle, Käse, Ausreißer ----------
CMD.rinde = (id, an) => { const t = GARD.trees.find((q) => q.id === id); if (!t) return; if (an) t.rs = 1; else delete t.rs; resim(); };
Object.assign(NUTZ.schaf, {
  kurz: mj('Mähen die Wiese und geben Wolle, von Mai bis Oktober'), herdeN: 'Schafe ansehen', weg: 'Die Schafe gehen zurück zu ihrer Schäferin.', bau: 'Weide',
  einzug: (o) => { const N = listK(o.tiere.map((a) => a.n)); return schafDa(today()) ? N + ' sind da und fangen gleich an zu grasen.' : 'Die Weide ist fertig. ' + N + ' kommen am ' + fmt(SCHAF.gast[0]) + '.'; },
  platzNein: 'Dort ist zu wenig Platz: Die Weide braucht freien Rasen. Bäume dürfen darin stehen, Beete und Wege nicht.',
  regeln: [['Sommergäste', mj('Sie kommen im Mai und gehen Mitte Oktober zurück zur Schäferin. Den Rasen auf der Weide musst du nicht mähen.')], ['Umstecken', 'Nach etwa einer Woche ist die Weide kahl, eine ganz kleine schon nach drei Tagen. Ein Tipp steckt den Zaun auf frisches Gras um, der Karren zieht mit.'], ['Schur', mj('Zwischen Ende Mai und Anfang Juli wird geschoren. Aus der Wolle machst du Ringe gegen Schnecken oder strickst eine Mütze.')], ['Obstbäume', 'Steht ein Baum in der Weide, knabbern sie die Rinde an. Ein Schutz aus Latten hilft.']]
});
// frischer Platz: möglichst weit weg von der alten Weide, sonst bleibt der Zaun stehen und die Schafe grasen am Rand
const weideZieh = () => { const o = nutzVon('schaf'); let best = null; const L = GARD.lawn; for (let x = -L.w / 2 + o.b / 2; x <= L.w / 2 - o.b / 2; x += 0.4) for (let z = -0.2 - L.d / 2 + o.t / 2; z <= -0.2 + L.d / 2 - o.t / 2; z += 0.4) { const w = Math.hypot(x - o.x, z - o.z); if (w < 0.8 || (best && Math.abs(w - 3) >= best.w)) continue; const q = nutzPlatz('schaf', x, z, o.b, o.t, o); if (q) best = { w: Math.abs(w - 3), q }; } if (best) CMD.nutzSet('schaf', best.q); return !!best; };
const NTUN = (a, o, text, line, art) => { rcpCheck(); toast(text); if (isCozy()) figDo(nTor(o), art || 'kneel', sayV(line), heart, a); };
const wolleRing = () => modal('<div class="kicker">Wolle</div><h2 id="dlgT">Um welches Beet?</h2><div class="note">Ein Ring aus Rohwolle ist den Schnecken zu kratzig: etwa sechs Wochen lang halb so viel Fraß. Er braucht 0,25 kg Wolle.</div><div class="btnrow">' + BEDS.filter((b) => bedKann(b, 'nwolle')).map((b) => '<button class="btn" data-wb="' + b.n + '">' + beetQ(b.id) + '</button>').join('') + '</div>',
  (el) => el.querySelectorAll('[data-wb]').forEach((q) => { q.onclick = () => { const b = BEDS[+q.dataset.wb]; dlgClose = null; dlg.close(); CMD.act('nwolle', b.id); toast('Wollring um ' + beetQ(b.id) + ' gelegt.'); if (isCozy()) figDo(b.cells[0], 'kneel', sayV('nt_wolle'), heart, 'nwolle'); renderPanel(); }; }));
NMENU.schaf = {
  acts: ['nweide', 'nschur', 'nrinde'],
  lage: (o, d) => { const E = SIM.nutz.schaf, q = dI(d), g = E.gras[q]; if (!schafDa(d)) return 'Die Schafe sind bei ihrer Schäferin und kommen am ' + fmt(SCHAF.gast[0]) + '.'; return listK(o.tiere.map((a) => a.n)) + '. ' + (g > 0.6 ? 'Auf der Weide steht saftiges Gras.' : g > 0.25 ? 'Das Gras wird kürzer.' : g > 0.1 ? 'Die Weide ist fast kahl.' : 'Die Weide ist kahl, sie haben Hunger.') + (E.schur && d >= E.schur ? ' Sie sind frisch geschoren.' : d >= SCHAF.schur[0] && d <= SCHAF.schur[1] ? ' Die Wolle ist dicht, Zeit zum Scheren.' : '') + (GARD.trees.some(rindeOffen) ? ' Sie knabbern an einem Baum!' : ''); },
  knoepfe: (o, d) => { const da = schafDa(d), w = nutzVorrat('wolle'); return [['nweide', 'Weide umstecken', da && !hasAct('nweide', 'schaf', d), da ? 'Heute schon umgesteckt.' : 'Die Schafe sind noch nicht da.'], d >= SCHAF.schur[0] && d <= SCHAF.schur[1] && !SIM.nutz.schaf.schur && da ? ['nschur', 'Schafe scheren', true] : null, GARD.trees.some(rindeOffen) ? ['nrinde', 'Bäume schützen', true] : null, w >= SCHAF.ring[2] ? ['nwolle', 'Wollring gegen Schnecken legen', true] : null, w >= SCHAF.muetze && !(st.goals && st.goals.nt_muetze) ? ['nstrick', 'Mütze stricken', true] : null]; },
  tun(a, o) {
    const d = today();
    if (a === 'nweide') { if (hasAct('nweide', 'schaf', d)) return; CMD.act('nweide', 'schaf'); const z = weideZieh(); if (nutzTage('nweide', 'schaf').length >= 10) goal('nt_weide'); NTUN(a, nutzVon('schaf'), z ? 'Umgesteckt: frisches Gras für alle.' : 'Der Zaun bleibt, es gibt keinen anderen Platz. Heute grasen sie am Wegrand, die Weide erholt sich.', 'nt_weide'); return; }
    if (a === 'nschur') { CMD.act('nschur', 'schaf'); nutzWarenZiele(); NTUN(a, o, 'Geschoren! ' + nutzMenge('wolle') + ' im Korb.', 'nt_schur', 'basket'); return; }
    if (a === 'nrinde') { pushUndo(); GARD.trees.filter(rindeOffen).forEach((t) => { t.rs = 1; }); resim(); NTUN(a, o, 'Latten um den Stamm: Hier knabbert keiner mehr.', 'nt_bau'); return; }
    if (a === 'nwolle') { wolleRing(); return; } if (a === 'nstrick') { CMD.act('nstrick', 'schaf'); goal('nt_muetze'); unlockGrant('hat:woll'); NTUN(a, o, 'Fertig gestrickt! Die Wollmütze liegt jetzt bei deinen Kleidern.', 'nt_wolle'); }
  },
  aufgaben(o, d) {
    const out = [], E = SIM.nutz.schaf, g = E.gras[dI(d)], neu = (act, btn, w, line) => out.push({ key: act + '|' + st.year + '|' + d, b: -1, act, icon: act === 'nschur' ? 'ripe' : 'hungry', btn, w, sig: act, line });
    if (!schafDa(d)) return out; if (g < 0.25 && !hasAct('nweide', 'schaf', d)) neu('nweide', 'Umstecken', g < 0.1 ? 6 : 4, 'Die Weide ist kahl: Zaun auf frisches Gras umstecken'); if (d >= SCHAF.schur[0] + 8 && d <= SCHAF.schur[1] && !E.schur) neu('nschur', 'Scheren', 5, 'Die Wolle ist dicht: Schafe scheren'); if (GARD.trees.some(rindeOffen)) neu('nrinde', 'Schützen', 6, 'Schafe knabbern am Obstbaum: Stamm schützen'); return out;
  },
  tag(o, d) { if (d === SCHAF.gast[0]) toast(listK(o.tiere.map((a) => a.n)) + ' sind für den Sommer da.'); if (d === SCHAF.gast[1] + 1) toast(mj('Die Schafe gehen in den Winter zurück zur Schäferin. Bis Mai!')); const e = ACTS.filter((q) => q.t === 'nweide' && q.l && q.d === d && (q.y || Y0) === st.year).pop(); if (e && !e.z && st.speed < 0.9 && !czSkip) { e.z = 1; weideZieh(); } }
};
Object.assign(NUTZ.ziege, {
  kurz: 'Milch und Käse, dazu Hilfe beim Roden', herdeN: 'Ziegen ansehen',
  regeln: [['Milch', mj('Von März bis Oktober gibt es bei jeder Stallrunde Milch, am meisten im Frühling. Sie hält drei Tage.')], ['Käse', 'Aus fünf Litern Milch wird ein halbes Kilo Käse. Nach dreißig Tagen ist er gereift und schmeckt kräftiger.'], ['Roden', 'Ziegen lieben Gestrüpp. Solange sie da sind, geht die Arbeit an der dritten Terrasse anderthalbmal so schnell.'], ['Ausreißer', 'Manchmal klettert eine über den Zaun und steht im Beet, vor allem, wenn lange niemand am Tor war. Locke sie schnell zurück. Ein Zaun ums Beet hilft.']]
});
NMENU.ziege = {
  acts: ['nlock', 'nkaese'],
  lage(o, d) { const m = nutzLiegt('milch'), v = nutzVorrat('milch'), x = d >= ZIEGE.melk[0] && d <= ZIEGE.melk[1]; return listK(o.tiere.map((a) => a.n)) + '. ' + (ziegeWeg(d) ? o.tiere[0].n + ' ist ausgerissen und steht im Beet!' : x ? (m >= 0.5 ? 'Es warten etwa ' + kg(m) + ' l Milch.' : 'Gerade gemolken.') : 'Im Winter geben sie keine Milch.') + (v >= 0.5 ? ' In der Kanne: ' + kg(v) + ' l.' : '') + (GARD.build && GARD.build.k === 'land' ? ' Beim neuen Land helfen sie mit.' : ''); },
  knoepfe: (o, d) => [ziegeWeg(d) ? ['nlock', 'Zurücklocken', true] : null, ['nkaese', 'Käse machen (5 l Milch)', nutzVorrat('milch') >= ZIEGE.kaese[0] - 0.01 && !hasAct('nkaese', 'ziege', d), hasAct('nkaese', 'ziege', d) ? 'Für heute ist genug gemacht.' : 'Dafür reicht die Milch noch nicht.']],
  tun(a, o) {
    const d = today(); if (a === 'nkaese' && nutzVorrat('milch') >= ZIEGE.kaese[0] - 0.01) { CMD.act('nkaese', 'ziege'); nutzWarenZiele(); NTUN(a, o, 'Ein halbes Kilo Ziegenkäse. In dreißig Tagen ist er reif.', 'nt_kaese', 'basket'); }
    if (a === 'nlock' && ziegeWeg(d)) { const e = SIM.nutzEv && SIM.nutzEv.find((x) => x.wer === 'ziege' && x.d === d), c = e && cells[e.k]; CMD.act('nlock', 'ziege'); goal('nt_lock'); toast(o.tiere[0].n + ' läuft brav hinterher, für eine Handvoll Hafer.'); if (isCozy()) figDo(c || nTor(o), 'kneel', sayV('nt_lock'), heart, 'nlock'); }
  },
  aufgaben(o, d) { const out = []; if (ziegeWeg(d) && !hasAct('nlock', 'ziege', d)) out.push({ key: 'nlock|' + st.year + '|' + d, b: -1, act: 'nlock', icon: 'hurt', btn: 'Zurücklocken', w: 9, sig: 'nlock', line: o.tiere[0].n + ' ist ausgerissen: zurücklocken' }); if (nutzVorrat('milch') >= ZIEGE.kaese[0] - 0.01 && !hasAct('nkaese', 'ziege', d)) out.push({ key: 'nkaese|' + st.year + '|' + d, b: -1, act: 'nkaese', icon: 'ripe', btn: 'Käse machen', w: 4, sig: 'nkaese', line: 'Fünf Liter Milch: Käse machen' }); return out; },
  tag(o, d) { if (SIM.nutz.ziege.aus.some(([a]) => a === d)) toast(o.tiere[0].n + ' ist über den Zaun geklettert und steht im Beet.', null, null, 6000); if (nutzVorrat('reif') > 0) goal('nt_w_reif'); }
};
// Der Zaun ums Beet hält auch Ziegen ab
NMENU.ziege.herde = () => NMENU.huhn.herde().replace(/<div class="note">.*?<\/div>/, '<div class="note">Eingezäunte Beete lassen Ausreißer in Ruhe.</div>'); NMENU.ziege.bind = (el, o, neu) => NMENU.huhn.bind(el, o, neu);

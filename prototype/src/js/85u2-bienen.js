// ---------- Bienen: Menü, Aufgaben, Schwarm fangen ----------
Object.assign(NUTZ.biene, {
  kurz: 'Honig und mehr Früchte an Obst, Kürbis und Erdbeeren', herdeN: 'Volk ansehen', weg: 'Eine Imkerin aus der Nachbarschaft übernimmt das Volk.',
  einzug: () => 'Ein Bienenvolk ist eingezogen und fliegt schon die ersten Runden.',
  platzText: () => 'Bienenstand: Das Flugloch zeigt zur Seite mit der dicken Linie', platzNein: 'Dort ist zu wenig Platz: Der Bienenstand braucht freien Rasen und davor eine Stelle, an der du stehen kannst.',
  vorschau: (G, p, set) => set(new THREE.Mesh(TPG.plane, tpOkM), p.x, p.z - p.ez * p.t / 2, p.b, 0.12, 0.038),
  regeln: [['Honig', 'Wie viel es wird, hängt am Wetter und daran, was blüht: in der Landschaft und bei dir im Garten. Blühlücken kosten Honig.'], ['Früchte', 'Ein starkes Volk bestäubt Obstbäume, Kürbis, Zucchini und Erdbeeren besser. Das zählt sofort beim Ertrag.'], ['Das Bienenjahr', mj('Im Frühling Platz geben, im Mai und Juni auf den Schwarm achten, dann ernten, im Spätsommer füttern. Jede Arbeit steht rechtzeitig in deiner Liste.')], ['Schwarm', 'Wird es eng, zieht die Hälfte aus und hängt drei Tage lang im Garten. Fängst du sie ein, hast du ein zweites Volk.']]
});
if (nutzDef('biene') && !nutzDef('biene').milben) NUTZ.biene.regeln = NUTZ.biene.regeln.concat([['Heimische Biene', 'Sie bringt weniger Honig und schwärmt gern, wird aber mit Milben allein fertig. Geerntet wird nur einmal, im Herbst.']]);
const BIENTU = {
  nraum: ['Honigraum geben', 'Die Bienen haben jetzt Platz für Honig.', 'nt_raum'], nmilben: ['Gegen Milben behandeln', 'Behandelt. So kommen gesunde Winterbienen auf die Welt.', 'nt_milben'], nfutter: ['Zuckerwasser füttern', 'Fünf Kilo Futter sind im Stock.', 'nt_futter'], nhonig: ['Honig ernten', '', 'nt_honig'], nschwarm: ['Schwarm einfangen', '', 'nt_schwarm']
};
const bieneGeht = (a, o, d) => { // sinnvoll an diesem Tag?
  const T = bieneTage(), E = SIM.nutz.biene, war = (x, von, bis) => nutzTage(x, 'biene').some((q) => q >= von && q <= bis), i = dI(d);
  if (a === 'nraum') return d >= T.raum[0] - 15 && d <= 190 && !war('nraum', 1, d); if (a === 'nhonig') return d <= 290 && E.H[i] >= 0.5; if (a === 'nmilben') return !!T.milben && d >= T.milben[0] && d <= T.milben[1] && !war('nmilben', T.milben[0], d);
  if (a === 'nfutter') return d >= 212 && d <= T.futter[1] && E.R[i] < BIENE.winter - 1 && !hasAct('nfutter', 'biene', d); return a === 'nschwarm' && schwarmJetzt(d);
};
const schwarmTipp = () => { // erst zieht er noch einmal um, beim zweiten Mal klappt es
  const L = schwarmOrte(), E = SIM.nutz.biene, da = () => L[(BIENB.ort + E.schwarm) % L.length], p = da();
  if (BIENB.ort < 1 && L.length > 1 && !st.watch && !st.hilf) { BIENB.ort++; const n = da(); toast('Noch nicht! Der Schwarm fliegt auf und hängt jetzt hier: ' + n.n + '.'); if (isCozy()) figDo({ x: p.x + 0.3, z: p.z + 0.4 }, 'basket', sayV('nt_schwarm_weg'), null, 'nschwarm'); return; }
  const zwei = nutzVon('biene').kol < 2; CMD.act('nschwarm', 'biene'); goal('nt_schwarm'); toast(zwei ? 'Eingefangen! Der Schwarm zieht in eine eigene Beute, ab nächstem Jahr hast du zwei Völker.' : 'Eingefangen! Eine Imkerin aus der Nachbarschaft freut sich über das Volk.');
  if (isCozy()) figDo({ x: p.x + 0.3, z: p.z + 0.4 }, 'basket', sayV('nt_schwarm'), heart, 'nschwarm');
};
NMENU.biene = {
  acts: ['nraum', 'nhonig', 'nschwarm', 'nmilben', 'nfutter'],
  lage(o, d) { const E = SIM.nutz && SIM.nutz.biene, q = dI(d); if (!E) return ''; const v = E.V[q], T = E.tr[q]; return (o.kol > 1 ? 'Zwei Völker, ' : 'Ein Volk, ') + (v < 8 ? 'noch klein' : v < 18 ? 'mittelstark' : 'stark') + (st.lupe || !isCozy() ? ' (rund ' + Math.round(v) + ' 000 Bienen)' : '') + '. ' + (schwarmJetzt(d) ? 'Ein Schwarm ist ausgezogen und hängt im Garten!' : d > 290 || d < 60 ? 'Sie sitzen dicht beieinander und wärmen sich. ' + (E.R[q] < 5 ? 'Der Vorrat ist knapp.' : 'Der Vorrat reicht.') : (T > 0.5 ? 'Gerade blüht viel.' : T > 0.2 ? 'Es blüht ein wenig.' : 'Gerade blüht wenig, eine Blühlücke.') + (E.H[q] >= 0.5 ? ' Im Honigraum sind etwa ' + kg(E.H[q]) + ' kg.' : '')) + (E.M[q] > 0.35 ? ' Es sind viele Milben im Stock.' : ''); },
  knoepfe: (o, d) => ['nschwarm', 'nraum', 'nhonig', 'nmilben', 'nfutter'].filter((a) => bieneGeht(a, o, d)).map((a) => [a, BIENTU[a][0], true]),
  tun(a, o) {
    const d = today(); if (!bieneGeht(a, o, d)) return; if (a === 'nschwarm') { schwarmTipp(); return; }
    const n = SIM.nutz.biene.H[dI(d)]; CMD.act(a, 'biene'); if (a === 'nhonig') nutzWarenZiele(); rcpCheck(); toast(a === 'nhonig' ? 'Geerntet: ' + kg(n) + ' kg Honig.' : BIENTU[a][1]); if (isCozy()) figDo(nTor(o), a === 'nhonig' ? 'basket' : 'kneel', sayV(BIENTU[a][2]), heart, a);
  },
  aufgaben(o, d) {
    const T = bieneTage(), E = SIM.nutz.biene, q = dI(d), out = [], neu = (a, icon, w, line) => { if (bieneGeht(a, o, d)) out.push({ key: a + '|' + st.year + '|' + d, b: -1, act: a, icon, btn: { nraum: 'Aufsetzen', nhonig: 'Ernten', nmilben: 'Behandeln', nfutter: 'Füttern', nschwarm: 'Einfangen' }[a], w, sig: a, line }); };
    neu('nschwarm', 'bloom', 9, 'Ein Bienenschwarm hängt im Garten: einfangen'); if (d >= T.raum[0] && d <= T.raum[1] + 15) neu('nraum', 'bloom', 5, 'Bienen brauchen Platz: Honigraum aufsetzen');
    if (T.ernte.some(([a, b]) => d >= a + 6 && d <= b) && E.H[q] >= 1) neu('nhonig', 'ripe', 6, 'Der Honig ist reif: ernten'); neu('nmilben', 'heal', 6, 'Bienen gegen Milben behandeln'); if (d >= T.futter[0] && E.H[q] < 2) neu('nfutter', 'hungry', 5, 'Bienen für den Winter füttern'); return out;
  },
  tag(o, d) { const E = SIM.nutz.biene; if (d === E.schwarm && !E.fang) toast('Es brummt! Ein Bienenschwarm ist ausgezogen und hängt im Garten. Drei Tage bleibt er.', null, null, 6000); if (E.schwarm && d === E.schwarm + BIENE.schwarmTage && !E.fang) toast('Der Schwarm ist weitergezogen. Dein Volk ist jetzt kleiner und erholt sich.'); if (o.y < st.year && d === 75 && E.V[75] > 9 * Math.min(1, nutzDef('biene').kraft)) goal('nt_winter'); },
  herde: (o, d) => { const E = SIM.nutz.biene, P = (A, m, c) => '<path d="M' + Array.from({ length: 61 }, (_, i) => { const q = 1 + i * 6; return (10 + i * 5).toFixed(0) + ' ' + (74 - 62 * Math.min(1, A[q] / m)).toFixed(1); }).join('L') + '" fill="none" stroke="' + c + '" stroke-width="2.6" stroke-linejoin="round"/>'; return '<h3>Das Bienenjahr</h3><svg viewBox="0 0 320 92" class="nKurve" role="img" aria-label="Volk, Honig und Blüte im Lauf des Jahres"><g opacity=".45">' + P(E.tr, 1.3, UIC.stimmungBluete) + '</g>' + P(E.V, 42, UIC.korbBraun) + P(E.H, 16, UIC.sonneIcon) + '<line x1="' + (10 + d / 6 * 5) + '" x2="' + (10 + d / 6 * 5) + '" y1="6" y2="76" stroke="' + UIC.akzent + '" stroke-width="1.5"/>' + ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].map((m, i) => '<text x="' + (22 + i * 25.4) + '" y="89" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor" opacity=".6">' + m + '</text>').join('') + '</svg><div class="nLeg"><span style="--c:' + UIC.korbBraun + '">Bienen</span><span style="--c:' + UIC.sonneIcon + '">Honig</span><span style="--c:' + UIC.stimmungBluete + '">Blüte ringsum</span></div>'; }
};
OBJX.push({ k: 'schwarm', mesh: () => (BIENB.schw && BIENB.schw.visible ? BIENB.schw : null), def: () => ({ t: 'Bienenschwarm', i: 'Tausende Bienen mit ihrer alten Königin suchen ein neues Zuhause. Schwarmbienen sind friedlich.', a: [['fang', 'Einfangen', true]] }), run: () => { objClose(); schwarmTipp(); renderPanel(); } });

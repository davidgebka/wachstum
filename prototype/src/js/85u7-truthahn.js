// ---------- Truthühner: Menü ----------
Object.assign(NUTZ.truthahn, {
  kurz: 'Eier in der warmen Zeit, Federn im Herbst, und sie picken Heuschrecken', herdeN: 'Truthühner ansehen',
  regeln: [['Eier', mj('Von März bis Anfang September liegen Eier im Nest, bis du sie holst, höchstens sechs Tage. Danach ist Pause.')], ['Federn', mj('Von August bis Oktober lassen sie Federn fallen. Du sammelst sie bei der Stallrunde auf.')], ['Freilauf', 'Draußen picken sie Heuschrecken und Schnecken. Anders als Hühner scharren sie kaum.']]
});
NMENU.truthahn = {
  lage: (o, d) => { const n = nutzLiegt('putenei'), f = nutzLiegt('feder'); return o.tiere.length + ' Truthühner. ' + (n ? 'Im Nest ' + (n === 1 ? 'liegt ein Ei.' : 'liegen ' + n + ' Eier.') : puteLegt(d) ? 'Das Nest ist leer.' : 'Um diese Zeit legen sie nicht.') + (f ? ' Am Zaun ' + (f === 1 ? 'liegt eine Feder.' : 'liegen ' + f + ' Federn.') : '') + (nutzLucke(d) > RUNDE.satt ? ' Futter und Wasser sind knapp.' : '') + (puteFrei(d) ? ' Sie laufen frei umher.' : ''); },
  knoepfe: (o, d) => [['nfrei', puteFrei(d) ? 'Im Auslauf lassen' : 'Frei laufen lassen', true]],
  tun(a, o) { if (a !== 'nfrei') return; const an = !puteFrei(today()); CMD.nutzSchalter('nfrei', 'truthahn', an); toast(an ? 'Die Truthühner laufen frei und picken Heuschrecken.' : 'Die Truthühner bleiben im Auslauf.'); if (isCozy()) figDo(nTor(o), 'kneel', sayV(an ? 'nt_frei' : 'nt_rein'), heart, 'nfrei'); },
  tag() { if (nutzVorrat('feder') >= 20) goal('nt_feder'); }
};

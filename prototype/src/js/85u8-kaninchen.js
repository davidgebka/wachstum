// ---------- Kaninchen: Menü ----------
Object.assign(NUTZ.kaninchen, {
  kurz: 'Fressen Löwenzahn aus der Hand, ihr Mist macht den Kompost fett', herdeN: 'Kaninchen ansehen',
  regeln: [['Zu zweit', 'Kaninchen leben nie allein. Es ziehen mindestens zwei ein, und jedes braucht drei Quadratmeter.'], ['Grünfutter', 'Solange draußen etwas wächst, bringst du Löwenzahn, Gras und Möhrenkraut. Im Winter reicht Heu.'], ['Mist', 'Mit der Stallrunde kommt er samt Stroh auf den Kompost.']]
});
NMENU.kaninchen = {
  acts: ['ngruen'],
  lage: (o, d) => o.tiere.length + ' Kaninchen. ' + (st.goals.nt_zahm ? 'Sie kommen schon angehoppelt, wenn sie dich sehen.' : hasAct('ngruen', 'kaninchen', d) ? 'Sie mümmeln noch am Löwenzahn.' : 'Noch sind sie etwas scheu.') + ' Ihr Mist macht den Kompost reich.' + (nutzLucke(d) > RUNDE.satt ? ' Heu und Wasser sind knapp.' : ''),
  knoepfe: (o, d) => [['ngruen', 'Grünfutter geben', !gruenNein(d), gruenNein(d)]],
  tun(a, o) {
    if (a !== 'ngruen' || gruenNein(today())) return; CMD.act('ngruen', 'kaninchen'); if (gruenZahl() >= KANIN.zahm) goal('nt_zahm');
    const H = NHERDE.kaninchen; if (H) H.t.forEach((P) => { P.path = []; P.st = 'froh'; P.t0 = performance.now(); P.heartT = 0; });
    toast('Löwenzahn, Gras und Möhrenkraut: Alle kommen angehoppelt.'); if (isCozy()) figDo(nTor(o), 'kneel', sayV('nt_runde'), heart, 'ngruen');
  },
  aufgaben: (o, d) => (d % 3 === 1 && !gruenNein(d) ? [{ key: 'ngruen|' + st.year + '|' + d, b: -1, act: 'ngruen', icon: 'hungry', btn: 'Füttern', w: 1.5, sig: 'ngruen', line: 'Grünfutter für die Kaninchen' }] : [])
};

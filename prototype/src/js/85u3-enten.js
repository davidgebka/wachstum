// ---------- Laufenten: Menü, in Beete führen ----------
Object.assign(NUTZ.ente, {
  kurz: 'Die besten Schneckenjäger, dazu ein paar Eier', herdeN: 'Enten ansehen', platzNein: 'Hier geht es nicht: Das Entenhaus braucht freien Rasen und Wasser in höchstens fünf Metern Entfernung.',
  regeln: [['Schnecken', 'Schon ihr Rundgang hält die Schnecken klein. Führst du den Trupp in ein Beet, ist es dort fast zwei Wochen lang ruhig.'], ['Vorsicht', 'Nach Regen zertreten sie nasse Beete, und jungen Salat knabbern sie an. Das Menü sagt dir, welches Beet gerade passt.'], ['Wasser', 'Sie baden jeden Tag, im Teich oder im Bach. Ohne Wasser in der Nähe geht es nicht.'], ['Eier', mj('Von Februar bis Juli legen sie, danach mausern sie. Enteneier isst man gut durchgegart.')]]
});
const entenWahl = () => {
  const d = today(); modal('<div class="kicker">Laufenten</div><h2 id="dlgT">In welches Beet?</h2><div class="note">Sie suchen dort heute alles ab. Danach kommen etwa zwölf Tage lang kaum Schnecken.</div><div class="dekoGrid">' + BEDS.map((b) => { const w = entenWarum(b, d); return '<div class="dekoCard artCard"><span class="nPunkt" style="--c:' + (w ? UIC.sonneIcon : UIC.blatt || UIC.akzent) + '" aria-hidden="true"></span><div><b>' + beetN(b) + '</b><small>' + esc(w || 'Passt gut.') + '</small></div><button class="btn' + (w ? ' ghost' : '') + '" data-eb="' + b.n + '">Hinführen</button></div>'; }).join('') + '</div>',
    (el) => el.querySelectorAll('[data-eb]').forEach((q) => { q.onclick = () => { dlgClose = null; dlg.close(); entenFuehr(BEDS[+q.dataset.eb]); renderPanel(); }; }));
};
const entenFuehr = (b) => { if (entenBeet(today())) return; const w = entenWarum(b, today()); CMD.act('nfuehr', b.id); goal('nt_fuehr'); if (actsOf('nfuehr', null, st.year).length >= 10) goal('nt_schneck'); toast(w ? 'Achtung bei ' + beetQ(b.id) + ': ' + w : 'Gut so: Die Enten fressen Schnecken in ' + beetQ(b.id) + '.'); if (isCozy()) figDo(b.cells[0], 'kneel', sayV('nt_fuehr'), heart, 'nfuehr'); };
NMENU.ente = {
  acts: ['nfuehr'],
  lage: (o, d) => { const b = entenBeet(d), n = nutzLiegt('entenei'), w = entenWasser(o.x, o.z); return o.tiere.length + ' Laufenten. ' + (b ? 'Heute suchen sie ' + beetQ(b.id) + ' ab.' : inSnow() ? 'Bei Schnee bleiben sie am Haus.' : 'Sie drehen ihre Runde und baden im ' + (w && w.art === 'bach' ? 'Bach' : 'Teich') + '.') + (n ? ' Im Nest ' + (n === 1 ? 'liegt ein Ei.' : 'liegen ' + n + ' Eier.') : '') + (nutzLucke(d) > RUNDE.satt ? ' Das Futter ist knapp.' : ''); },
  knoepfe: (o, d) => [['nfuehr', 'In ein Beet führen', !entenBeet(d) && !inSnow(), entenBeet(d) ? 'Heute waren sie schon in einem.' : 'Bei Schnee bleiben sie am Haus.']],
  tun(a, o, t) { if (a !== 'nfuehr') return; const b = t && t.bed != null ? BEDS[t.bed] : null; if (b) entenFuehr(b); else entenWahl(); },
  // Sind Schnecken unterwegs und ein Beet passt, steht das Führen auf der Liste
  aufgaben: (o, d) => { if (entenBeet(d) || d % 2) return []; const war = (b) => actsOf('nfuehr', b.id, st.year).some((e) => d >= e.d && d < e.d + ENTE.beet[1]), wert = (b) => b.cells.reduce((s, c) => { const p = phaseOf(c, d); return s + (p ? (SLUG[p.k] || 0) * (d - p.a < 50 ? 1 : 0.4) : 0); }, 0), b = BEDS.filter((x) => !war(x) && !entenWarum(x, d) && wert(x) > 1).sort((x, y) => wert(y) - wert(x))[0]; return b && WX.rain[dI(d - 2)] + WX.rain[dI(d - 1)] > 1 ? [{ key: 'nfuehr|' + st.year + '|' + d, b: -1, bed: b.n, act: 'nfuehr', icon: 'slug', btn: 'Hinführen', w: 4, sig: 'nfuehr', line: 'Schneckenwetter: Enten in ' + beetQ(b.id) + ' führen' }] : []; }
};

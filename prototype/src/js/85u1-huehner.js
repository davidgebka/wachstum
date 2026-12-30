// ---------- Hühner: Menü, Aufgaben, Beete einzäunen ----------
Object.assign(NUTZ.huhn, {
  kurz: 'Eier, Mist für den Kompost und Hilfe gegen Schnecken', herdeN: 'Hühner ansehen',
  regeln: [['Eier', 'Bei langen Tagen legt jedes Huhn fast täglich, im Winter und in der Mauser im Herbst wenig. Die Eier liegen im Nest, bis du sie holst, höchstens sechs Tage.'], ['Freilauf', 'Draußen fressen sie Schnecken, scharren aber gern in jungen Beeten. Ein Zaun ums Beet hilft.'], ['Aufräumen', 'Ein abgeerntetes Beet scharren sie in drei Tagen sauber: weniger Schnecken, weniger Unkraut.'], ['Nachts', 'Wer lange keine Runde macht, lässt die Klappe offen. Dann kommt Besuch, und die Hühner legen vor Schreck ein paar Tage nicht.']]
});
const huhnJung = (d) => BEDS.filter((b) => !b.schutz && b.cells.some((c) => { const p = phaseOf(c, d); return p && !isPerennial(p.k) && d - p.a < 30; }));
const huhnPutz = (b) => { CMD.act('nputz', b.id); goal('nt_putz'); toast('Die Hühner räumen ' + beetQ(b.id) + ' auf.'); if (isCozy()) figDo(nTor(nutzVon('huhn')), 'kneel', sayV('nt_putz'), heart, 'nputz'); renderPanel(); };
const putzWahl = () => {
  const d = today(), L = putzBeete(d);
  modal('<div class="kicker">Hühner</div><h2 id="dlgT">Welches Beet sollen sie aufräumen?</h2><div class="note">' + (L.length ? 'Drei Tage lang scharren sie dort. Danach sind eine Weile weniger Schnecken im Beet, und das Unkraut ist weg.' : 'Gerade ist kein Beet leer. Nach der Ernte geht es.') + '</div><div class="btnrow">' + L.map((b) => '<button class="btn" data-pb="' + b.n + '">' + beetN(b) + '</button>').join('') + '</div>',
    (el) => el.querySelectorAll('[data-pb]').forEach((q) => { q.onclick = () => { dlgClose = null; dlg.close(); huhnPutz(BEDS[+q.dataset.pb]); }; }));
};
NMENU.huhn = {
  acts: ['nhusch'],
  lage: (o, d) => { const E = SIM.nutz && SIM.nutz.huhn, q = dI(d), n = nutzLiegt('ei'), l = nutzLucke(d), p = putzJetzt(d); return o.tiere.length + ' Hühner. ' + (n ? 'Im Nest ' + (n === 1 ? 'liegt ein Ei.' : 'liegen ' + n + ' Eier.') : 'Das Nest ist leer.') + (E && E.schreck[q] ? ' Nachts war ' + nutzDef('huhn').feind + ' da: Vor Schreck legen sie ein paar Tage kaum.' : l > RUNDE.satt ? ' Futter und Wasser sind knapp, sie legen weniger.' : d >= HUHN.mauser[0] && d <= HUHN.mauser[1] ? ' Sie sind in der Mauser und legen kaum.' : taglicht(d) < 10 ? ' Die Tage sind kurz, da legen sie wenig.' : '') + (p ? ' Sie räumen ' + beetQ(p) + ' auf.' : huhnFrei(d) ? ' Sie laufen frei im Garten.' : ''); },
  knoepfe: (o, d) => [['nfrei', huhnFrei(d) ? 'Im Auslauf lassen' : 'Frei laufen lassen', true], ['nputz', 'Leeres Beet aufräumen lassen', putzBeete(d).length > 0 && !putzJetzt(d), putzJetzt(d) ? 'Sie sind schon dabei.' : 'Gerade ist kein Beet leer.']],
  tun(a, o, t) {
    const d = today();
    if (a === 'nfrei') { const an = !huhnFrei(d), J = an ? huhnJung(d) : []; CMD.nutzSchalter('nfrei', 'huhn', an); toast(an ? 'Die Hühner laufen frei und suchen Schnecken.' + (J.length ? ' In ' + beetQs(J) + ' stehen junge Pflanzen: besser einzäunen.' : '') : 'Die Hühner bleiben im Auslauf.', J.length ? () => nutzHerdeDialog('huhn') : null, 'Einzäunen', J.length ? 8000 : 0); if (isCozy()) figDo(nTor(o), 'kneel', sayV(an ? 'nt_frei' : 'nt_rein'), heart, 'nfrei'); return; }
    if (a === 'nputz') { putzWahl(); return; }
    if (a === 'nhusch') { const c = cells[t.c]; CMD.act('nhusch', 'huhn'); toast('Verscheucht, bevor mehr passiert.'); if (isCozy() && c) figDo(c, 'kneel', sayV('nt_husch'), heart, 'nhusch'); }
  },
  aufgaben: (o, d) => { const e = !hasAct('nhusch', 'huhn', d) && SIM.nutzEv && SIM.nutzEv.find((x) => x.wer === 'huhn' && x.d === d); return e ? [{ key: 'nhusch|' + st.year + '|' + d, b: -1, c: e.k, act: 'nhusch', icon: 'hurt', btn: 'Verscheuchen', w: 5, sig: 'nhusch', line: 'Ein Huhn scharrt in Beet ' + e.b + ' bei den Pflanzen' }] : []; },
  tag(o, d) { const E = SIM.nutz.huhn; if (E.besuch.includes(d)) { toast('In der Nacht war ' + nutzDef('huhn').feind + ' am Hühnerstall, weil die Klappe offen stand. Allen geht es gut, aber sie legen ein paar Tage nicht.', null, null, 6000); if (isCozy()) say(sayV('nt_fuchs'), 3600); } if (nutzVorrat('ei') >= 100) goal('nt_ei100'); },
  herde: () => { const L = BEDS.filter((b) => bedKann(b, 'schutz')); return L.length ? '<h3>Zaun ums Beet</h3><div class="note">Eingezäunte Beete lassen die Hühner im Freilauf in Ruhe. Am Zaun fressen sie trotzdem ein paar Schnecken.</div><div class="chrOpts">' + L.map((b) => '<button class="chipb" data-zb="' + b.n + '" aria-pressed="' + !!b.schutz + '">' + beetN(b) + '</button>').join('') + '<button class="chipb" data-zb="alle">' + (L.every((b) => b.schutz) ? 'Alle abbauen' : 'Alle') + '</button></div>' : ''; },
  bind(el, o, neu) { el.querySelectorAll('[data-zb]').forEach((q) => { q.onclick = () => { const v = q.dataset.zb, L = BEDS.filter((b) => bedKann(b, 'schutz')); if (v === 'alle') { const an = !L.every((b) => b.schutz); L.forEach((b) => { b.spec.schutz = b.schutz = an; }); resim(); } else CMD.schutz(+v); const y = dlg.scrollTop; neu(); dlg.scrollTop = y; }; }); }
};

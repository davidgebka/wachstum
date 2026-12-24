// ---------- Die Mauern am Hang (S4): Vesper richten, Steine sammeln, Arbeitstag, Fenster (Regeln: 28w-mauern.js) ----------
const mTxt = (m) => (Math.round(m * 10) / 10).toString().replace('.', ',') + ' m';
CMD.steine = (d = today()) => { if (!mauernAn() || steinNein(d)) return false; const M = mauerV(); M.s = +Math.min(STEINVOLL, M.s + STEINFUHRE).toFixed(1); M.c = tagNr(st.year, d); save(); return true; };
const mauerOrt = () => ({ x: 1.2, z: -0.2 - GARD.lawn.d / 2 + 0.7, look: { x: 1.2, z: -0.2 - GARD.lawn.d / 2 } });
const mauerGeste = (pose, L) => { if (isCozy()) figDo(mauerOrt(), pose, wahl(L), heart); };
// ---- Arbeitstag ----
const mauerTag = (d) => {
  const M = mauerV(); if (!samstag(d) && !M.auf) return; if (WX.rain[dI(d)] > MAUERREGEN) { M.auf = 1; return; } M.auf = 0;
  const n = mauerHelfer(); if (n < 1) return; const vor = mauerStufe().i, m = Math.min(n * HELFM, M.s), rest = n - m / HELFM;
  M.L = tafelIss(M.L, n, d); M.m = +(M.m + m).toFixed(1); M.s = +Math.min(STEINVOLL, M.s - m + rest * HELFSTEIN).toFixed(1); M.v++; M.z = [tagNr(st.year, d), n];
  goal('mauer1'); if (n >= 8) goal('helfer8'); const T = mauerStufe();
  if (T.i > vor) {
    if (T.i === 1 && landDef() && landStand() < LANDZAHL - 1) { if (GARD.build && GARD.build.k === 'land') CMD.buildStop(); GARD.land.n = LANDZAHL - 1; landTick(); } // die eigene Mauer steht: Vom neuen Land fehlt nur noch die Erde
    if (T.i === 1) goal('terr1'); if (!T.E) goal('terr4'); const E = T.da; JOUR.push({ t: 'note', y: st.year, d, txt: 'Gerettet: ' + E[1] + '. ' + E[2] }); toast('Gerettet: ' + E[1] + '. ' + E[2], () => mauerDialog(), 'Ansehen', 10000); if (isCozy()) say(sayV('build_done'), 3200);
  } else if (st.speed < 1 && !st.watch) toast(n + ' Leute haben geholfen. ' + (m > 0 ? mTxt(m) + ' Mauer stehen wieder.' : 'Sie haben Steine gesammelt.') + (rest > 0.9 && m > 0 ? ' Dann fehlten Steine.' : ''), () => mauerDialog(), 'Ansehen', 7000);
  renderPanel();
};
// ---- Aufgaben und Zuschauen ----
const mauerTasks = (d) => {
  const M = mauerV(), o = [], n = mauerHelfer(), T = (act, btn, w, line) => o.push({ key: act + '|' + st.year + '|' + d, b: -1, act, icon: 'bloom', btn, w, sig: act, line });
  if (n < Math.min(4, mauerLeute()) && (kochbar().length || rohListe().length)) T('vesper', 'Packen', 1.4, M.L.length ? 'Vesper für die Helfer am Samstag auffüllen' : 'Vesper für die Helfer am Samstag packen');
  if (M.s < Math.max(1, n * HELFM) && !steinNein(d)) T('steine', 'Sammeln', 1.3, 'Für die Mauer fehlen Steine: am Hang sammeln'); return o;
};
const steinTun = (leise) => { if (!CMD.steine()) return false; mauerGeste('kneel', REG.mauern.say); if (!leise) toast(STEINFUHRE + ' Tonnen Stein liegen bereit, Karre für Karre. Das reicht für ' + mTxt(STEINFUHRE) + ' Mauer.'); renderPanel(); return true; };
const mauerSelbst = () => { if (tafelFuell(mauerLeute())) mauerGeste('basket', REG.mauern.richten); };
const mauerTun = (t) => { if (t.act === 'steine') steinTun(selbst); else if (selbst) mauerSelbst(); else mauerDialog(); };
// ---- Fenster ----
const mauerMass = () => { const M = mauerV(), T = mauerStufe(); return { kopf: M.m > 0 ? mTxt(M.m) + ' Mauer stehen wieder' : 'Die Mauern am Hang sind eingefallen', rest: T.E ? 'Noch ' + mTxt(T.E[0] - M.m) + ' bis: ' + T.E[1] : 'Der ganze Hang ist gerettet', p: T.p }; };
const mauerWann = (d) => { const M = mauerV(), s = mauerNaechst(M.z[0] === tagNr(st.year, d) ? d + 1 : d); return M.auf ? 'Am nächsten trockenen Tag geht es weiter.' : s ? 'Nächster Arbeitstag: Samstag, ' + fmt(s) + '.' : 'Weiter geht es im neuen Jahr.'; };
const mauerDialog = () => {
  if (!mauernAn()) return; const R = REG.mauern, M = mauerV(), d = Math.floor(st.day), n = mauerHelfer(), nein = steinNein(d), sc = dlg.open && $('#dlgIn').querySelector('[data-maud]') ? dlg.scrollTop + $('#dlgIn').scrollTop : 0, i = mauerStufe().i;
  modal('<div class="kicker" data-maud="1">Trockenmauern</div><h2 id="dlgT">' + esc(R.n) + '</h2><div class="note">' + esc(R.t) + '</div>' + zweckMass(mauerMass())
    + '<h3>' + (n ? n + (n === 1 ? ' Helfer kommt' : ' Helfer kommen') : 'Noch kommt niemand') + '</h3><div class="note">' + esc(mauerWann(d)) + ' ' + (n ? 'Zusammen schaffen sie bis zu ' + mTxt(n * HELFM) + '. ' : 'Ohne Vesper bleibt der Hang, wie er ist. ') + 'Je bunter die Vesper, desto mehr Leute, im Moment höchstens ' + mauerLeute() + '.</div>'
    + zeileB('Steine: ' + (M.s ? M.s.toString().replace('.', ',') : 'keine') + (M.s ? ' t' : ''), 'Ein Meter Mauer braucht eine Tonne. ' + (nein || 'Du trägst zwei Tonnen zusammen.'), 'data-ms="1"', 'Sammeln', !!nein)
    + tafelTeil('Im Vesperkorb', 'Der Korb')
    + '<h3>Der Hang</h3><ol class="bSteps">' + R.stufen.map((E, k) => '<li' + (k < i ? '' : ' style="opacity:.7"') + '><b>' + esc(E[1][0].toUpperCase() + E[1].slice(1)) + '</b> <small>' + (k < i ? 'gerettet' : 'bei ' + E[0] + ' m') + '</small>' + (k < i ? '<br><small>' + esc(E[2]) + '</small>' : '') + '</li>').join('') + '</ol>'
    + '<div class="btnrow"><button class="btn ghost" data-act="coll" data-swap>Vorratskorb und Rezepte</button></div>',
  (el) => { tafelKnoepfe(el, (r, txt) => { if (!r) return; mauerGeste('basket', R.richten); mauerDialog(); if (txt) toast(txt); renderPanel(); }); const b = el.querySelector('[data-ms]'); if (b) b.onclick = () => { steinTun(); mauerDialog(); }; });
  if (sc) { dlg.scrollTop = sc; $('#dlgIn').scrollTop = sc; }
};
ACT.mauern = () => mauerDialog();
Object.assign(ZWECK.mauern, { zeile: () => zweckMass(mauerMass(), 'mauern'), tasks: mauerTasks, tun: mauerTun, tag: mauerTag, karte: (run) => [REG.mauern.n, mTxt(mauerV().m) + ' stehen wieder. Vesper packen und Steine sammeln', run(() => mauerDialog())] });
OBJX.push({ k: 'mauern', mesh: () => (mauernAn() && !st.roots && mauerG.children.length && mauerG.scale.y === 1 ? mauerG : null), def: () => ({ t: REG.mauern.n, i: mauerMass().kopf + '.', a: [['auf', 'Ansehen', true]] }), tipp: () => mauerDialog() });

// ---------- Permakultur: Beetform wählen und bauen, drei Schwestern, Jauche, Zonen (Rechnung: 28j-form.js) ----------
const zuDlg = () => { dlgClose = null; dlg.close(); };
const formBauName = (B) => FORM[B.art].n + (BEDS.find((b) => b.id === B.bed) ? ', ' + beetQ(B.bed) : '');
const formBauOrt = armBauOrt;
const formBauFertig = (B) => {
  const b = BEDS.find((q) => q.id === B.bed); if (!b) return; packGarden();
  if ((b.huelle && !b.huelle.raum) || !formPasst(b.nx, b.nz, B.art)) { toast(FORM[B.art].n + ' passt nicht mehr auf ' + beetQ(b) + '.'); return; }
  CMD.form(b.id, { k: B.art, y: st.year, d: today(), r: B.r }); toast(FORM[B.art].n + ' ist fertig. ' + ({ huegel: 'In den ersten zwei Jahren gedeihen darauf Starkzehrer wie Kürbis, Tomaten und Kohl.', spirale: 'Oben mögen es Thymian und Rosmarin, unten Minze und Schnittlauch.', keyhole: 'Küchenabfälle kommen jetzt auch in den Korb.', rinne: 'Salat, Kräuter und Erdbeeren sind hier richtig.', ring: 'In die Mitte passt, was es warm und trocken mag.', auto: 'Kräuter, Salat und Blumen fühlen sich hinter den Scheinwerfern wohl.' })[B.art], null, null, 8000); if (isCozy()) say(sayV('build_done'), 3200);
};
// Form setzen oder wegnehmen (null); ein Beet mit Form ist immer ein Bodenbeet
CMD.form = (id, f) => { packGarden(); const s = specOf(id); if (!s) return false; if (f) { s.form = sanForm(f); s.type = 'boden'; s.h = 0.1; delete s.rank; delete s.roof; } else delete s.form; applyGarden(false); save(); return true; };
// Bauen: auf einem leeren Beet (id) oder als neues Beet am Platz (x, z)
CMD.formBau = (k, id, x, z, r) => {
  const F = FORM[k], q9 = !F.dreh && r % 2, nx = q9 ? F.nz : F.nx, nz = q9 ? F.nx : F.nz; if (GARD.build && bqList().length >= BQUEUE_MAX) return false; let s = id && specOf(id);
  if (!id) { if (GARD.beds.length >= MAXBEDS) return false; pushUndo(); packGarden(); s = { id: ROMAN.find((r) => !GARD.beds.some((q) => q.id === r)), name: F.n, x, z, type: 'boden', h: 0.1, nx, nz, cells: Array.from({ length: nx * nz }, () => ['.', 0, []]) }; GARD.beds.push(s); applyGarden(false); } else { const b = BEDS.find((q) => q.id === id); if (!b || formNein(b, k)) return false; }
  CMD.build({ k: 'form', bed: s.id, art: k, r: F.dreh && r, steps: F.schritte }); return s.id;
};
const bedLeer = (b, d) => !b.cells.some((c) => c.plan.some((p) => endOf(p) > d));
// Warum die Form auf diesem Beet nicht geht, sonst leer
const formNein = (b, k) => (b.form ? 'Das Beet hat schon eine Form.' : b.huelle && !b.huelle.raum ? 'Über dem Beet steht ' + hName(b.huelle.k) + '.' : !formPasst(b.nx, b.nz, k) ? 'Braucht ' + (k === 'huegel' ? 'mindestens 1,5 × 0,9 m und höchstens 1,8 m Breite' : k === 'spirale' ? '1,2 bis 1,8 m in Breite und Tiefe' : k === 'rinne' ? 'mindestens 1,2 × 0,6 m und höchstens 1,2 m Breite' : k === 'ring' ? '1,8 bis 3 m und eine gerade Zahl von Feldern' : k === 'auto' ? 'mindestens 2,1 × 1,2 m und höchstens 1,5 m Breite' : '1,2 bis 2,4 m und eine gerade Zahl von Feldern') + '.' : !bedLeer(b, today()) ? 'Erst muss das Beet leer sein.' : '');
const formPlaceStart = (k) => {
  if (GARD.beds.length >= MAXBEDS) { toast('Mehr als ' + MAXBEDS + ' Beete gehen nicht. Entferne eins oder baue auf einem leeren Beet.'); return; }
  if (st.lvl !== 'garden') goGarden(); objClose(); buildGrid(); packGarden(); const F = FORM[k]; let r = 0, nx, nz, A, w, d; const setz = () => { const q = !F.dreh && r % 2; nx = q ? F.nz : F.nx; nz = q ? F.nx : F.nz; A = pzFuer({ spec: { id: '' }, nx, nz, gang: GANG }); w = nx * CELL / 2; d = nz * CELL / 2; }; setz();
  const frei = (x, z) => { x = Math.round(x * 20) / 20; z = Math.round(z * 20) / 20; return !(terraceY(x, z) > 0) && !onPath(x, z) && ![[-w, 0], [w, 0], [0, -d], [0, d], [-w, -d], [w, d], [-w, d], [w, -d]].some(([a, b]) => onPath(x + a, z + b) || extraBlocked(x + a, z + b, 0.1) || nutzIn(x + a, z + b, 0.1) || nearShed(x + a, z + b, 0.35) || tankNah(x + a, z + b, 0.2)) && !dekoList().some((o) => Math.abs(o.x - x) < w + 0.3 && Math.abs(o.z - z) < d + 0.3) && ![GARD.heap, GARD.heap2].some((h) => h && Math.abs(h.x - x) < w + 0.55 && Math.abs(h.z - z) < d + 0.55) ? A.frei(x, z) : null; };
  treePlace = { pick: null, gen: {
    spotAt: frei, dreh: () => { r = (r + 1) % 4; setz(); }, rect: (p) => [p.x - w, p.x + w, p.z - d, p.z + d], draw: (G, p) => { if (!p) return; const M = formModell(k, F.dreh && r); if (k === 'huegel') { M.scale.x = F.nx / 7; M.rotation.y = r * Math.PI / 2; } M.position.set(p.x, terraceY(p.x, p.z), p.z); G.add(M); },
    text: (p) => (p ? F.n + ', ' + m1(2 * w) + ' × ' + m1(2 * d) + ' m' : F.n + ': freien Platz antippen'), go: 'Hier bauen', no: 'Dort ist kein Platz für ' + m1(2 * w) + ' × ' + m1(2 * d) + ' m.', done: (p) => formLos(k, null, p, r)
  } };
  holdTime(); tpBuild(); tpBar();
  if (treePlace && !treePlace.liste.length) toast('Gerade ist kein Platz für ' + m1(2 * w) + ' × ' + m1(2 * d) + ' m frei. Ein leeres Beet geht auch: im Planen unter „Beetform“.', null, null, 7000);
};
const formLos = (k, b, p, r) => { const id = CMD.formBau(k, b && b.id, p && p.x, p && p.z, r); if (!id) { toast(GARD.build ? bauGrund() : b ? formNein(b, k) || 'Das geht hier gerade nicht.' : 'Mehr als ' + MAXBEDS + ' Beete passen nicht in den Garten.'); return; } const eta = buildEta(GARD.build); toast('Der Platz ist abgesteckt.' + (eta ? ' Fertig etwa am ' + fmt(eta) + '.' : '')); if (isCozy()) figDo(formBauOrt(GARD.build), 'kneel', sayV('form_bau'), heart); renderPanel(); };
// Eine Karte je Bauart; b: für dieses Beet, sonst neues Beet mit Platzwahl
const formArten = () => zeitListe('form:', Object.keys(FORM)).filter((k) => !FORM[k].haus);
const formTitel = () => (!formArten().length ? 'Drei Schwestern' : THAUS && THAUS.rinne ? 'Hydroponik und Permakultur' : 'Permakultur-Beete');
// Der Hügel braucht Zeit: Ist es für die Starkzehrer danach zu spät, steht das vor dem Bauen da, mit dem, was noch passt
const huegelSpaet = (F) => { const e = planEta({ k: 'form', steps: F.schritte }), ks = ['Q', 'T', 'C'].filter((k) => CANDS.includes(k) && WIN[k]), weg = ks.filter((k) => WIN[k][1] < (e || 366)); if (!weg.length) return ''; const noch = e ? CANDS.filter((k) => k !== '.' && WIN[k] && !isPerennial(k) && WIN[k][1] >= e && YLD[k]).slice(0, 3) : [];
  return (e ? ' Fertig etwa am ' + fmt(e) + ', für ' : ' Für ') + listK(weg.map(nmK)) + ' ist es dann zu spät.' + (noch.length ? ' Dieses Jahr passen noch ' + listK(noch.map(nmK)) + '.' : ' Säen geht dort ab dem nächsten Jahr.'); };
const formDialog = (b, merke) => {
  if (b && b.form) { formInfo(b); return; } const ks = Object.keys(FORM).sort((x, y) => !!FORM[y].haus - !!FORM[x].haus).filter((k) => formFrei(k) && (!b || !FORM[k].haus || (b.huelle && b.huelle.raum))), B = GARD.build, d = today(), bild = artBilder(ks, (G, k) => G.add(formModell(k))), drei = b ? !!dreiPlan(b, d) && bedLeer(b, d) : BEDS.some((q) => dreiPlan(q, d) && bedLeer(q, d));
  modal('<div class="kicker">' + (b ? beetN(b) : 'Beete & Boden') + '</div><h2 id="dlgT">' + formTitel() + '</h2><div class="note">' + (b ? 'Auf diesem Beet bauen. Es muss leer sein und die richtige Größe haben.' : 'Du suchst einen freien Platz aus, gebaut wird in ein paar Tagen.') + '</div>' + bauNotiz() + '<div class="dekoGrid">'
    + ks.map((k) => { const F = FORM[k], nein = b ? formNein(b, k) : '', active = merke && merke.k === k; return '<div class="dekoCard artCard">' + (bild[k] ? '<img src="' + bild[k] + '" width="84" height="66" alt="">' : '') + '<div><b>' + F.n + '</b><small>' + F.t + ' ' + buildDays(F.schritte) + ' Arbeitstage.' + (nein ? ' ' + esc(nein) : k === 'huegel' && !b && !B ? huegelSpaet(F) : '') + '</small>' + ok(F.beleg) + '</div><button class="btn" data-fo="' + k + '"' + ((B && bqList().length >= BQUEUE_MAX) || nein ? ' disabled' : '') + '>' + (active ? esc(merke.txt) : bauKnopf(b ? 'Bauen' : 'Platz wählen')) + '</button></div>'; }).join('')
    + '<div class="dekoCard artCard"><div><b>Drei Schwestern</b><small>Mais, Stangenbohnen und Kürbis in einem Beet: Die Bohne klettert am Mais, der Kürbis deckt den Boden zu. Eine Pflanzung aus Mittelamerika.' + (drei ? '' : mj(' Geht auf einem leeren Beet ab 1,2 × 0,9 m, gesät wird im Mai.')) + '</small>' + ok('belegt') + '</div><button class="btn" data-fo="drei"' + (drei ? '' : ' disabled') + '>' + (b ? 'Einplanen' : 'Beet wählen') + '</button></div></div><div class="btnrow"><button class="btn" data-bau="ok">Fertig</button></div>',
  (el) => {
    bauDlgMerke(() => formDialog(b));
    bauNotizBind(el);
    const okB = el.querySelector('[data-bau=ok]'); if (okB) okB.onclick = () => zuDlg();
    el.querySelectorAll('[data-fo]').forEach((q) => { q.onclick = () => {
      const k = q.dataset.fo;
      if (k === 'drei') { if (b) { dreiLos(b); zuDlg(); } else bauPlatzStart(() => formDialog(null), () => dreiPlaceStart()); return; }
      if (!b) { bauPlatzStart(() => formDialog(null), () => formPlaceStart(k)); return; }
      const was = !!GARD.build; formLos(k, b);
      const msg = was ? 'In der Bauliste, Platz ' + bqList().length : 'Gestartet';
      formDialog(b, { k, txt: msg });
    }; });
  });
};
const formZeile = (b) => {
  const k = b.form.k, a = formAlter(b, st.year); if (k === 'rinne') return FORM[k].t + (naehrBis(b, today()) < today() ? ' <b>Die Nährlösung ist verbraucht.</b>' : ' Die Lösung reicht bis zum ' + fmt(Math.min(366, naehrBis(b, today()))) + '.'); if (k !== 'huegel') return FORM[k].t;
  return (a < 2 ? 'Der Kern verrottet und wärmt: ' + (a ? 'zweites' : 'erstes') + ' Jahr, gut für Kürbis, Tomaten und Kohl.' : a < 4 ? 'Im ' + (a + 1) + '. Jahr düngt der Kern noch ein wenig, jetzt passen Salat, Möhren und Kohlrabi.' : 'Der Kern ist fast verrottet, jetzt passen Bohnen, Erbsen und Kräuter.') + ' Der Hügel ist noch ' + Math.round(HUEGELH[Math.min(5, a)] * 100) + ' cm hoch' + (a < 5 ? ' und sackt weiter zusammen.' : ' und wird bald ein normales Beet.') + (formFrueh(b) ? ' Säen geht hier ' + (formFrueh(b) / 7 > 1 ? 'zwei Wochen' : 'eine Woche') + ' früher.' : '');
};
const formInfo = (b) => {
  const k = b.form.k, tr = b.cells.filter((c) => wAt(c, today()) < 0.35).length;
  modal('<div class="kicker">' + beetN(b) + '</div><h2 id="dlgT">' + FORM[k].n + '</h2><div class="note">' + formZeile(b) + ok(FORM[k].beleg) + '</div>' + (tr ? '<div class="note"><b>' + (tr === b.cells.length ? 'Das ganze Beet ist trocken.' : 'Oben ist es trocken.') + '</b> ' + (k === 'huegel' ? 'Auf dem Hügel läuft Regen seitlich ab: lieber öfter und langsam gießen.' : 'Eine Kanne Wasser hilft.') + '</div>' : '')
    + (k === 'spirale' ? '<div class="note"><b>Oben, trocken:</b> Thymian, Salbei, Rosmarin, Oregano. <b>Unten, feucht:</b> Minze, Schnittlauch, Petersilie.</div>' : '') + '<div class="btnrow"><button class="btn weg" data-fx="weg">' + (k === 'huegel' ? 'Einebnen' : 'Abbauen') + '</button></div>',
  (el) => { el.querySelector('[data-fx]').onclick = () => { zuDlg(); pushUndo(); CMD.form(b.id, null); undoToast(FORM[k].n + (k === 'huegel' ? ' eingeebnet' : ' abgebaut')); renderPanel(); }; });
};
ACT.form = () => { const b = cells[st.sel].b; if (b.form) formInfo(b); else formDialog(b); };
ACT.formInfo = (el) => { const b = BEDS.find((q) => q.id === el.dataset.id); if (b) formInfo(b); };
// ---- Drei Schwestern ----
CMD.drei = (id) => { const b = BEDS.find((q) => q.id === id), P = b && bedLeer(b, today()) && dreiPlan(b, today()); if (!P) return false; pushUndo(); b.cells.forEach((c, i) => { const p = P[i]; if (!p) return; c.plan = fixOverlap(c.plan.concat([mkPhase(p[0], p[1], p[2] ? { v: p[2] } : null)])); c.ch = mainK(c); }); afterPlan(true); return true; };
const dreiLos = (b) => { const P = dreiPlan(b, today()); if (!CMD.drei(b.id)) return; const a = Math.min(...P.filter((p) => p && p[0] === 'l').map((p) => p[1])), h = P.find((p) => p && p[0] === 'B')[1]; undoToast('Drei Schwestern in ' + beetQ(b) + ': Mais ab ' + fmt(a) + ', Bohnen ab ' + fmt(h) + '.'); if (isCozy()) figDo(bedSpot(b), 'kneel', LINE.plant, FX.plant, 'plant'); renderPanel(); };
const dreiPlaceStart = () => {
  if (st.lvl !== 'garden') goGarden(); objClose(); buildGrid(); const d = today(), geht = (b) => !!dreiPlan(b, d) && bedLeer(b, d), am = (x, z) => { const b = BEDS.find((q) => Math.abs(q.x - x) < q.w / 2 + 0.05 && Math.abs(q.z - z) < q.d / 2 + 0.05); return b && geht(b) ? { x: b.x, z: b.z, n: b.n } : null; };
  treePlace = { pick: null, gen: { spotAt: am, rect: (p) => { const b = BEDS[p.n]; return [b.x - b.w / 2, b.x + b.w / 2, b.z - b.d / 2, b.z + b.d / 2]; },
    draw: (G, p) => BEDS.forEach((b) => { const q = new THREE.Mesh(TPG.plane, hPlatzM[geht(b) ? 1 : 0]); q.scale.set(b.w, b.d, 1); q.rotation.x = -Math.PI / 2; q.position.set(b.x, b.h + (p && p.n === b.n ? 0.06 : 0.03), b.z); q.renderOrder = 5; G.add(q); }),
    text: (p) => (p ? 'Drei Schwestern in ' + beetQ(BEDS[p.n]) : 'Drei Schwestern: grünes Beet antippen'), go: 'Hier einplanen', no: 'Dieses Beet ist nicht leer oder zu klein.', done: (p) => dreiLos(BEDS[p.n]) } };
  holdTime(); tpBuild(); tpBar();
};
// Wer das Beet größer oder kleiner machen will, baut die Form vorher ab
const formFest = (id) => { const s = specOf(id); if (!s || !(s.form || (GARD.build && GARD.build.k === 'form' && GARD.build.bed === id))) return false; toast('Zum Ändern der Größe erst ' + (s.form ? 'die Form abbauen.' : 'die Baustelle abbrechen.')); return true; };
['bedW', 'bedD', 'bedH', 'bedType'].forEach((k) => { const alt = ACT[k]; ACT[k] = (el) => { if (!formFest(el.dataset.id)) alt(el); }; });
// ---- Jauche ----
CMD.jauche = (k) => { if (k && !JAUCHE[k]) return false; if (k) GARD.jauche = { k, y: st.year, d: today(), rest: JAUCHE[k].rest }; else delete GARD.jauche; refresh(true); save(); return true; };
CMD.jaucheAuf = (id) => { const j = GARD.jauche; if (!j || jaucheIn(today()) > 0 || hasAct('jauche', id, today()) || !beetGeht(id, 'jauche')) return false; j.rest--; const k = j.k; if (j.rest <= 0) delete GARD.jauche; CMD.act('jauche', id, { k }); return k; };
const jaucheZeile = (d) => { const j = GARD.jauche, n = jaucheIn(d); return JAUCHE[j.k].n + (n > 0 ? ': gärt noch ' + n + (n === 1 ? ' Tag' : ' Tage') : ': fertig, reicht für ' + (j.rest === 1 ? 'ein Beet' : j.rest + ' Beete')); };
const jaucheGiessen = (b) => {
  const zart = GARD.jauche && GARD.jauche.k === 'n' && jaucheZart(b, today()) > 0; if (zart && !jaucheGiessen.sicher) { modal('<div class="kicker">' + beetN(b) + '</div><h2 id="dlgT">Hier ist sie zu stark</h2><div class="note">In diesem Beet stehen vor allem Pflanzen, die wenig Stickstoff wollen. Mit Brennnesseljauche werden sie weich und ziehen Blattläuse an.</div><div class="btnrow"><button class="btn" data-j="0">Lieber nicht</button><button class="btn ghost" data-j="1">Trotzdem gießen</button></div>', (el) => el.querySelectorAll('[data-j]').forEach((q) => { q.onclick = () => { zuDlg(); if (q.dataset.j === '1') { jaucheGiessen.sicher = 1; try { jaucheGiessen(b); } finally { jaucheGiessen.sicher = 0; } } }; })); return; }
  const k = CMD.jaucheAuf(b.id); if (!k) return; toast(JAUCHE[k].n + ' auf ' + beetQ(b) + ', eins zu zehn verdünnt.' + (GARD.jauche ? '' : ' Das Fass ist leer.')); if (isCozy()) figDo(bedSpot(b), 'water', sayV('jauche'), heart, 'water'); renderPanel();
};
const jaucheDialog = () => {
  const j = GARD.jauche, d = today(), kalt = WX.tmax[dI(d)] < 8;
  modal('<div class="kicker">Neben dem Kompost</div><h2 id="dlgT">Jauche</h2><div class="note">Ein Kilo Pflanzen auf zehn Liter Wasser, zwei Wochen gären lassen, jeden Tag rühren. Gegossen wird eins zu zehn verdünnt, auf die Erde und nicht auf die Blätter. Sie riecht.</div>'
    + (j ? '<div class="act"><p><b>' + JAUCHE[j.k].n + '</b><br>' + esc(jaucheZeile(d).replace(/^[^:]+: /, '')).replace(/^./, (c) => c.toUpperCase()) + '.' + (jaucheIn(d) ? '' : ' Gegossen wird im Beet unter „Jauche gießen“.') + '</p><button class="btn weg" data-ja="weg">Wegkippen</button></div>'
      : '<div class="dekoGrid">' + Object.keys(JAUCHE).map((k) => '<div class="dekoCard artCard"><div><b>' + JAUCHE[k].n + '</b><small>' + JAUCHE[k].t + ' Reicht für ' + JAUCHE[k].rest + ' Beete.</small>' + ok(JAUCHE[k].beleg) + '</div><button class="btn" data-ja="' + k + '"' + (kalt ? ' disabled' : '') + '>Ansetzen</button></div>').join('') + '</div>' + (kalt ? '<div class="note">Bei Kälte gärt nichts. Warte auf Tage über 8 °C.</div>' : '')),
  (el) => el.querySelectorAll('[data-ja]').forEach((q) => { q.onclick = () => { const k = q.dataset.ja; zuDlg(); if (k === 'weg') { pushUndo(); CMD.jauche(null); undoToast('Das Fass ist leer.'); } else { CMD.jauche(k); toast(JAUCHE[k].n + ' ist angesetzt, in ' + JAUCHET + ' Tagen ist sie fertig.'); if (isCozy()) figDo({ x: GARD.heap.x, z: GARD.heap.z + 0.75 }, 'kneel', sayV('jauche'), null); } renderPanel(); }; }));
};
OBJRUN.jauche = () => jaucheDialog(); ACT.jauche = () => (jaucheIn(today()) === 0 ? jaucheGiessen(cells[st.sel].b) : jaucheDialog());
// ---- Wurmfarm ----
CMD.wurm = (an) => { if (an && !wurmGibt()) return false; if (an) GARD.wurm = { y: st.year, d: today(), rest: WURM.rest }; else delete GARD.wurm; refresh(true); save(); return true; };
CMD.wurmAuf = (id) => { const w = GARD.wurm; if (!w || wurmIn(today()) > 0 || hasAct('wurm', id, today()) || !beetGeht(id, 'wurm')) return false; w.rest--; if (w.rest <= 0) GARD.wurm = { y: st.year, d: today(), rest: WURM.rest }; CMD.act('wurm', id); return true; };
const wurmZeile = (d) => { const n = wurmIn(d); return n > 0 ? 'Arbeitet noch ' + n + (n === 1 ? ' Tag' : ' Tage') : 'Wurmhumus ist fertig, reicht für ' + (GARD.wurm.rest === 1 ? 'ein Beet' : GARD.wurm.rest + ' Beete'); };
const wurmGeben = (b) => { if (!CMD.wurmAuf(b.id)) return; const n = wurmIn(today()); toast('Wurmhumus in ' + beetQ(b) + ' eingearbeitet.' + (n > 0 ? ' Die Kiste ist leer, in ' + n + ' Tagen ist sie wieder voll.' : '')); if (isCozy()) figDo(bedSpot(b), 'kneel', LINE.comp, heart, 'comp'); renderPanel(); };
const wurmDialog = () => {
  const w = GARD.wurm, d = today();
  modal('<div class="kicker">Neben dem Kompost</div><h2 id="dlgT">Wurmfarm</h2><div class="note">Kompostwürmer machen aus Küchenresten den stärksten Dünger im Garten. Er wirkt sofort und verbrennt nichts. Dafür ist es wenig: alle drei Monate genug für ' + WURM.rest + ' Beete.</div>'
    + (w ? '<div class="act"><p><b>' + esc(wurmZeile(d)) + '</b>' + (wurmIn(d) ? '' : '<br>Verteilt wird im Beet unter „Wurmhumus“.') + '</p><button class="btn weg" data-wf="0">Abbauen</button></div>' : '<div class="btnrow"><button class="btn" data-wf="1">Aufstellen</button></div>'),
  (el) => el.querySelectorAll('[data-wf]').forEach((q) => { q.onclick = () => { const an = q.dataset.wf === '1'; zuDlg(); pushUndo(); CMD.wurm(an); if (an) { toast('Die Würmer sind eingezogen. In ' + WURM.tage + ' Tagen ist der erste Humus fertig.'); if (isCozy()) figDo({ x: GARD.heap.x, z: GARD.heap.z + 0.75 }, 'kneel', LINE.comp, null); } else undoToast('Die Wurmfarm ist abgebaut.'); renderPanel(); }; }));
};
OBJRUN.wurm = () => wurmDialog(); ACT.wurm = () => (wurmIn(today()) === 0 ? wurmGeben(cells[st.sel].b) : wurmDialog());
// ---- Zonen: Plan von oben mit zwei Bögen um die Tür, darunter, was besser woanders stünde ----
const anTuer = () => (amHaus() || GIBT.huette ? 'an der Tür' : SHN().am);
const zonenDialog = () => {
  const L = GARD.lawn, s = shedSpot(), x0 = -L.w / 2, z0 = -0.2 - L.d / 2, rat = BEDS.map((b) => [b, zoneRat(b)]).filter((q) => q[1]), Z = BEDS.map((b) => zoneVon(b.x, b.z)), nm = ZONEN.map((q, i) => BEDS.filter((b, n) => Z[n] === i).map((b) => beetN(b)));
  modal('<div class="kicker">Beete & Boden</div><h2 id="dlgT">Zonen im Garten</h2><div class="note">In der Permakultur liegt nah ' + anTuer() + ', was du oft brauchst. Weiter weg darf es wilder werden.' + ok('Überlieferung') + '</div>'
    + '<svg class="zonPlan" viewBox="' + [x0 - 0.2, z0 - 0.2, L.w + 0.4, L.d + 0.4].map((v) => v.toFixed(2)).join(' ') + '" role="img" aria-label="Plan des Gartens mit drei Zonen"><clipPath id="zonC"><rect x="' + x0 + '" y="' + z0 + '" width="' + L.w + '" height="' + L.d + '" rx=".25"/></clipPath><g clip-path="url(#zonC)"><rect class="z3" x="' + x0 + '" y="' + z0 + '" width="' + L.w + '" height="' + L.d + '"/><circle class="z2" cx="' + s.x + '" cy="' + s.z + '" r="8"/><circle class="z1" cx="' + s.x + '" cy="' + s.z + '" r="4"/></g>'
    + BEDS.map((b) => '<rect class="zb" x="' + (b.x - b.w / 2) + '" y="' + (b.z - b.d / 2) + '" width="' + b.w + '" height="' + b.d + '" rx=".08"/>').join('') + GARD.trees.concat(waldListe()).map((t) => '<circle class="zt" cx="' + t.x + '" cy="' + t.z + '" r=".45"/>').join('') + '<circle class="zd" cx="' + s.x + '" cy="' + s.z + '" r=".28"/></svg>'
    + '<div class="zonL">' + ZONEN.map((q, i) => '<div><i class="z' + (i + 1) + '"></i><p><b>' + q.n + '</b> ' + q.t + '.' + (nm[i].length ? '<br><small>Hier: ' + esc(nm[i].join(', ')) + '</small>' : '') + '</p></div>').join('') + '</div>'
    + (rat.length ? rat.map(([b, r]) => '<div class="note"><b>' + esc(beetN(b)) + '</b>: ' + (r === 'weit' ? 'Hier wächst viel, was du oft holst, aber der Weg ist weit. Näher ' + anTuer() + ' wäre es bequemer.' : 'Hier steht vor allem, was nur einmal geerntet wird. Das darf weiter weg, der Platz ' + anTuer() + ' ist gut für Kräuter und Salat.') + '</div>').join('') : '<div class="note">Deine Beete liegen passend: Nichts, was du oft brauchst, steht weit weg.</div>'));
};

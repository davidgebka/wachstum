// ---------- Schutt räumen und Hochbeete bauen: Bedienung, Aufgabe, Vorhaben (Regeln: 28s-schutt.js) ----------
const schuttNah = (x, z) => schuttListe().slice().sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
// Welcher Haufen als Nächstes: der, der am dichtesten am schon geräumten Teil liegt
const schuttNext = () => schuttListe().slice().sort((a, b) => a.x + 0.3 * a.z - b.x - 0.3 * b.z)[0];
CMD.schutt = (o) => {
  o = o || schuttNext(); if (!schuttAn() || !o || !schuttFrei() || !schuttListe().includes(o)) return false;
  const [z, b] = REG.schutt.karre, m = matVon(); GARD.mat = { z: m.z + z, b: m.b + b, y: st.year, d: today(), n: schuttHeute() + 1 };
  if (--o.n < 1) GARD.schutt = GARD.schutt.filter((q) => q !== o);
  buildGrid(); goal('schutt1'); if (!schuttRest()) { goal('schuttweg'); jourBau('Der letzte Schutt ist weg.', o); } save(); return true;
};
const schuttTun = (o) => {
  o = o || schuttNext(); if (!o) return; const p = { x: o.x - schuttR(o) - 0.3, z: o.z }; if (!CMD.schutt(o)) { toast('Für heute reicht es. Morgen geht es mit der nächsten Karre weiter.'); return; }
  const [z, b] = REG.schutt.karre; if (isCozy()) figDo(p, 'kneel', sayV(schuttRest() ? 'schutt' : 'schutt_weg'), heart, 'schutt');
  if (!selbst) toast('Eine Karre weggeräumt: ' + matTxt({ z, b }) + ' sind noch gut.');
};
// Aufgabe: jeden zweiten trockenen Tag eine Karre, weit unten in der Liste
const schuttTasks = (d) => (schuttAn() && schuttFrei() && !schuttHeute() && (d % 2 === 0 || st.watch) && WX.rain[dI(d)] < 4 && WX.tmax[dI(d)] > 3 ? [{ key: 'schutt|' + st.year + '|' + d, b: -1, act: 'schutt', icon: 'ok', btn: 'Räumen', w: st.goals.hochbeet && !st.watch ? 0.5 : 2.6, /* bis zum ersten Hochbeet ist der Schutt die wichtigste Arbeit */ sig: 'schutt', line: 'Eine Karre Schutt räumen' }] : []);
const schuttZeile = () => (schuttAn() ? '<span>' + matTxt(matVon()) + (schuttRest() ? ', noch ' + schuttRest() + (schuttRest() === 1 ? ' Karre' : ' Karren') + ' Schutt' : '') + '</span>' : '');
// Antippen: Alle Haufen sind ein Bild; schuttZeig steht für den getroffenen und gibt dem Menü seinen Platz
const schuttZeig = new THREE.Mesh(new THREE.BoxGeometry(1, 0.4, 1)); let schuttO = null;
const schuttWahl = (p) => { schuttO = schuttNah(p.x, p.z); if (schuttO) schuttZeig.position.set(schuttO.x, 0.15, schuttO.z); schuttZeig.updateMatrixWorld(); return schuttZeig; };
OBJX.push({
  k: 'schutt', mesh: () => (schuttListe().length ? schuttG : null),
  def: () => { if (!schuttListe().includes(schuttO)) return null; return { t: 'Schutt', i: 'Ziegel, Brocken und Bretter vom Haus, das hier stand. In diesem Haufen: ' + schuttO.n + (schuttO.n === 1 ? ' Karre' : ' Karren') + '. Was noch gut ist, wird zu Beetkanten. Vorrat: ' + matTxt(matVon()) + '.', a: [['raeum', schuttFrei() ? 'Eine Karre räumen' : 'Morgen geht es weiter', schuttFrei()]] }; },
  run: (a) => { const o = schuttO; objClose(); if (a === 'raeum') schuttTun(o); renderPanel(); }
});
// ---- Hochbeet bauen ----
const hochBett = (id) => BEDS.find((b) => b.id === id), hochNein = (b) => (!b || !altBoden(b) ? 'Hier gibt es nichts zu bauen.' : !hochReicht(hochPreis(b.nx, b.nz)) ? 'Es fehlt Material: noch ' + karrenFehlt(hochPreis(b.nx, b.nz)) + (karrenFehlt(hochPreis(b.nx, b.nz)) === 1 ? ' Karre' : ' Karren') + ' Schutt räumen.' : '');
const matMinus = (P, f = 1) => { const m = matVon(); GARD.mat = Object.assign({}, m, { z: Math.max(0, m.z - f * P.z), b: Math.max(0, m.b - f * P.b) }); };
CMD.hochBau = (id) => { const b = hochBett(id); if ((GARD.build && bqList().length >= BQUEUE_MAX) || hochNein(b)) return false; matMinus(hochPreis(b.nx, b.nz)); CMD.build({ k: 'hoch', bed: id, mat: hochPreis(b.nx, b.nz), steps: HOCHSOCKEL }); return true; };
const hochSetz = (id) => { packGarden(); const s = specOf(id); if (!s) return false; s.type = 'hoch'; s.h = 0.36; s.border = 'ziegel'; delete s.wc; delete s.n0; delete s.minr; applyGarden(false); return true; };
const hochBauOrt = (B) => { const b = hochBett(B.bed); return b ? { x: b.x, z: b.z + b.d / 2 + 0.4 } : shedSpot(); };
const hochBauName = (B) => 'Hochbeet' + (hochBett(B.bed) ? ' für ' + beetQ(B.bed) : '');
const hochFertig = (B) => { if (!hochSetz(B.bed)) return; goal('hochbeet'); toast('Das Hochbeet ist fertig. Hier kommt alles auf den Teller, auch Salat und Wurzeln.', null, null, 8000); if (isCozy()) say(sayV('build_done'), 3200); };
const hochDialog = (b, merke) => {
  const P = hochPreis(b.nx, b.nz), nein = hochNein(b), B = GARD.build;
  const inQ = bqList().findIndex((q) => q.k === 'hoch' && q.bed === b.id);
  modal('<div class="kicker">' + beetN(b) + '</div><h2 id="dlgT">Hochbeet bauen</h2><div class="note">' + REG.altboden.t + ' Ein Hochbeet mit frischer Erde und Pferdemist löst beides.</div><div class="note"><b>Kosten:</b> ' + matTxt(P) + '. Vorrat: ' + matTxt(matVon()) + '.</div>'
    + bauNotiz() + stepsHtml(HOCHSOCKEL) + (nein ? '<div class="note">' + nein + '</div>' : '') + '<div class="btnrow"><button class="btn" data-hb="1"' + (nein || inQ >= 0 || (B && bqList().length >= BQUEUE_MAX) ? ' disabled' : '') + '>' + (merke ? esc(merke) : inQ >= 0 ? 'In der Bauliste, Platz ' + (inQ + 1) : bauKnopf('Bauen')) + '</button>' + (b && altBoden(b) && nein && schuttFrei() ? '<button class="btn" data-hs="1">Schutt räumen</button>' : '') + '<button class="btn ghost" data-bau="ok">Fertig</button></div>',
  (el) => {
    bauDlgMerke(() => hochDialog(b));
    bauNotizBind(el);
    const okB = el.querySelector('[data-bau=ok]'); if (okB) okB.onclick = () => zuDlg();
    const hs = el.querySelector('[data-hs]'); if (hs) hs.onclick = () => { zuDlg(); schuttTun(); renderPanel(); };
    el.querySelector('[data-hb]').onclick = () => {
      const was = !!GARD.build; if (!CMD.hochBau(b.id)) return;
      const eta = buildEta(GARD.build); toast('Die Steine liegen bereit.' + (eta ? ' Fertig etwa am ' + fmt(eta) + '.' : ''));
      if (isCozy() && !was) figDo(hochBauOrt(GARD.build), 'kneel', sayV('build_go'), heart);
      renderPanel();
      hochDialog(b, was ? 'In der Bauliste, Platz ' + bqList().length : 'Gestartet');
    };
  });
};
ACT.hochbau = (el) => { const b = el.dataset.id ? hochBett(el.dataset.id) : cells[st.sel].b; if (b) hochDialog(b); };

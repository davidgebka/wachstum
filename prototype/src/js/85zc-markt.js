// ---------- Das Boot zum Markt: beladen, losfahren, tauschen (Regeln: 28zc-markt.js) ----------
SAYS.markt_los = ['Auf zum Markt!', 'Das Boot liegt tief, so soll es sein.', 'Bis heute Abend!'];
SAYS.markt_da = ['Das war ein guter Tausch.', 'Alles weg, nur Leute zum Reden gab es genug.', 'Schau, was ich mitgebracht habe.'];
const blumenDa = (d) => (tagNr(st.year, d) - marktV().bl < REG.markt.alle ? 0 : Math.floor(cells.filter((c) => blooms(c, d) && marktBlume(phaseOf(c, d).k)).length / BLUMENJE));
const marktBlume = (k) => !!BLUMEN[k] && !YLD[k]; // was nur blüht, geht als Schnittblume mit
const marktName = (k) => (k === STRAUSS ? 'Blumen' : nmK(k));
// Was sich laden lässt: [Kultur, Körbe], am meisten zuerst
const marktKann = (d) => { const L = Object.keys(yearPick(true)).filter((k) => marktDa(k)).map((k) => [k, Math.floor((haltDa(k) + 0.001) / korbKg(k))]).filter((e) => e[1] > 0).sort((a, b) => b[1] - a[1]), b = blumenDa(d); return b ? [[STRAUSS, b]].concat(L) : L; };
const marktFrei = (d) => Math.max(0, marktPlatz(d) - marktLad());
CMD.laden = (k, n = 1) => {
  const d = today(), e = marktKann(d).find((q) => q[0] === k); n = Math.min(n, marktFrei(d), e ? e[1] : 0); if (n < 1) return 0; const M = marktV();
  if (k === STRAUSS) M.bl = tagNr(st.year, d); else verbrauch(k, n * korbKg(k)); const q = M.L.find((x) => x[0] === k); if (q) q[1] += n; else M.L.push([k, n]); save(); return n;
};
CMD.marktWare = (k) => { if (REG.markt.waren[k]) { marktV().z = k; save(); } };
CMD.markt = () => {
  const d = today(), M = marktV(), n = marktLad(); if (marktIn(d) || !n) return null; const W = REG.markt.waren[M.z], vor = zweckStufe(REG.markt.stufen, M.n).i; M.g += n; const s = Math.floor(M.g / W.preis); M.g -= s * W.preis; if (s) M.w[M.z] = (M.w[M.z] || 0) + s; M.n += n; M.f++; const was = M.L.slice(); M.L = [];
  (W.frei || []).forEach(([m, id]) => { if (M.w[M.z] >= m) unlockGrant(id); }); goal('markt1'); if (Object.keys(REG.markt.waren).every((k) => M.w[k])) goal('markt3'); const T = zweckStufe(REG.markt.stufen, M.n); if (!T.E) goal('markt4');
  const txt = n + (n === 1 ? ' Korb' : ' Körbe') + ' getauscht' + (s ? ': ' + s + ' × ' + W.n : ', für ' + W.n + ' fehlt noch etwas'); JOUR.push({ t: 'note', y: st.year, d, txt: 'Markt: ' + txt + '.' }); if (T.i > vor) JOUR.push({ t: 'note', y: st.year, d, txt: T.da[1] + '. ' + T.da[2] }); save();
  return { n, s, W, was, txt, stufe: T.i > vor ? T.da : null };
};
const marktLos = () => {
  const r = CMD.markt(); if (!r) return; const w = !selbst || !st.watch, sag = () => { if (r.stufe) zweckDank(r.stufe[1], r.stufe[2] || '', () => marktDialog()); else if (st.speed < 1 && w) toast(r.txt[0].toUpperCase() + r.txt.slice(1) + '.', () => marktDialog(), 'Ansehen', 8000); if (isCozy() && st.speed < 1) say(sayV('markt_da'), 3200); };
  kanuFahrt('markt', sayV('markt_los'), sag); renderPanel();
};
const marktKurz = () => { const n = marktLad(), i = marktIn(today()); return n + ' von ' + marktPlatz(today()) + ' Körben geladen. ' + (i ? 'Markt ist in ' + i + (i === 1 ? ' Tag.' : ' Tagen.') : 'Heute ist Markttag!'); };
const marktMass = () => { const M = marktV(), T = zweckStufe(REG.markt.stufen, M.n); return { kopf: T.da ? T.da[1] : M.n + (M.n === 1 ? ' Korb' : ' Körbe') + ' getauscht', rest: T.E ? 'Noch ' + (T.E[0] - M.n) + (T.E[0] - M.n === 1 ? ' Korb' : ' Körbe') + ': ' + T.E[1] : M.n + ' Körbe getauscht', p: T.p }; };
const marktTasks = (d) => {
  const n = marktLad(), T = (act, btn, w, line) => [{ key: act + '|' + st.year + '|' + d, b: -1, act, icon: 'ripe', btn, w, sig: act, line }];
  if (!marktIn(d) && n && WX.rain[dI(d)] < 20) return T('markt', 'Losfahren', 7, 'Heute ist Markt: ' + n + (n === 1 ? ' Korb liegt' : ' Körbe liegen') + ' im Boot'); const L = marktKann(d), k = Math.min(marktFrei(d), L.reduce((s, e) => s + e[1], 0));
  return k >= 1 && (k >= 3 || marktIn(d) <= 1) ? T('laden', 'Beladen', marktIn(d) <= 1 ? 4 : 1.5, 'Für den Markt: ' + listK(L.slice(0, 2).map((e) => marktName(e[0]))) + (L.length > 2 ? ' und mehr' : '')) : [];
};
// Beim Zuschauen: von allem reihum, aber eine Hälfte der Ernte bleibt im Haus
const marktSelbst = (d) => { let n = 0; marktKann(d).forEach(([k, m]) => { n += CMD.laden(k, k === STRAUSS ? m : Math.ceil(m / 2)); }); if (n && !(marktV().f % 3)) CMD.marktWare(Object.keys(REG.markt.waren).sort((a, b) => (marktV().w[a] || 0) - (marktV().w[b] || 0))[0]); return n; };
const marktTun = (t) => { if (t.act === 'markt') { marktLos(); return; } if (!selbst) { marktDialog(); return; } if (marktSelbst(today())) { figDo(kanuPlatz(), 'basket', sayV('done'), heart, 'laden'); renderPanel(); } };
const marktDialog = () => {
  const d = today(), M = marktV(), R = REG.markt, L = marktKann(d), frei = marktFrei(d), i = marktIn(d), n = marktLad();
  const korb = (k) => '<b>' + esc(marktName(k)) + '</b><small>' + (k === STRAUSS ? 'ein Korb Schnittblumen' : 'ein Korb: ' + nbKg(korbKg(k))) + '</small>';
  modal('<div class="kicker">' + esc(R.n) + '</div><h2 id="dlgT">Boot beladen</h2>' + zweckMass(marktMass()) + '<div class="note">' + esc(R.t) + '</div>'
    + '<h3>Im Boot: ' + n + ' von ' + marktPlatz(d) + ' Körben</h3>' + (n ? '<div class="note">' + M.L.map((e) => e[1] + ' × ' + esc(marktName(e[0]))).join(', ') + '</div>' : '') + (marktPlatz(d) < R.platz ? '<div class="note">Der Kanal ist ' + kanalWort(d) + '. Schlamm schöpfen schafft wieder Platz für ' + R.platz + ' Körbe.</div>' : '')
    + (L.length ? '<div class="mkL">' + L.map(([k, m]) => '<div class="act"><p>' + korb(k) + '</p><button class="btn ghost" data-ml="' + k + '"' + (frei ? '' : ' disabled') + '>+1</button><button class="btn ghost" data-ml="' + k + '" data-n="' + m + '"' + (frei ? '' : ' disabled') + '>' + Math.min(m, frei || m) + '</button></div>').join('') + '</div>' : '<div class="note">Gerade ist nichts da, was für einen Korb reicht. Ernte mehr davon.</div>')
    + '<h3>Dagegen tauschen</h3><div class="seg" role="group" aria-label="Ware">' + Object.entries(R.waren).map(([k, w]) => '<button data-mw="' + k + '" aria-pressed="' + (M.z === k) + '">' + esc(w.n) + (M.w[k] ? ' · ' + M.w[k] : '') + '</button>').join('') + '</div><div class="note">' + esc(R.waren[M.z].t) + ' ' + R.waren[M.z].preis + ' Körbe für eins.' + (M.g ? ' Du hast noch ' + M.g + (M.g === 1 ? ' Korb' : ' Körbe') + ' gut.' : '') + '</div>'
    + '<div class="btnrow"><button class="btn" data-mf="1"' + (n && !i ? '' : ' disabled') + '>' + (i ? 'Markt in ' + i + (i === 1 ? ' Tag' : ' Tagen') : 'Losfahren') + '</button></div>',
  (el) => { el.querySelectorAll('[data-ml]').forEach((b) => { b.onclick = () => { if (CMD.laden(b.dataset.ml, +b.dataset.n || 1)) marktDialog(); }; }); el.querySelectorAll('[data-mw]').forEach((b) => { b.onclick = () => { CMD.marktWare(b.dataset.mw); marktDialog(); }; }); el.querySelector('[data-mf]').onclick = () => { zuDlg(); marktLos(); }; });
};
ACT.markt = () => marktDialog();
Object.assign(ZWECK.markt, { zeile: () => zweckMass(marktMass(), 'markt'), tasks: marktTasks, tun: marktTun, tag: () => {}, karte: (run) => [REG.markt.n, marktKurz(), run(() => marktDialog())] });

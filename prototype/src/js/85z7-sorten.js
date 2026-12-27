// ---------- Alte Sorten weitergeben (S4): Samenkasten, Dorf, Aufgaben, Zuschauen (Regeln: 28x-sorten.js) ----------
const sorteK = (id) => sorteDef(id).n, sorteArt = (s) => (s.rk != null ? rankName(s.k) : nmK(s.k)), tueTxt = (n) => n + ' Tütchen';
// ---- Befehle ----
CMD.samTrag = (k, i) => { const c = cells[k]; if (!c || samNein(c, i, today())) return false; pushUndo(); samPhase(c, i, today()); return true; };
CMD.samWeg = (k, i) => { const c = cells[k], p = c && c.plan[i]; if (!p || p.sa == null || samGeerntet(c, p)) return false; pushUndo(); samPhase(c, i, null); return true; };
CMD.samErnten = (d = today()) => {
  const S = sortenV(), out = { n: {}, keller: [], misch: [] }; if (S.h[0] !== st.year) S.h = [st.year];
  samBereit(d).forEach(({ c, p, i }) => { const n = samMenge(c, i), m = samMisch(c, p); if (m) out.misch.push([p.v, m]); if (SAMREIF[p.k]) out.n[p.v] = (out.n[p.v] || 0) + n; else { S.w.push([p.v, n, st.year + 1]); out.keller.push(p.v); } S.h.push(samKey(c, p)); });
  kellerBereit(d).forEach((e) => { out.n[e[0]] = (out.n[e[0]] || 0) + e[1]; S.w = S.w.filter((x) => x !== e); });
  Object.entries(out.n).forEach(([id, n]) => { S.p[id] = Math.min(99, (S.p[id] || 0) + n); }); if (Object.keys(out.n).length) goal('sam1');
  if (Object.keys(out.n).length || out.keller.length) { JOUR.push({ t: 'note', y: st.year, d, txt: Object.entries(out.n).map(([id, n]) => 'Samen geerntet: ' + sorteDef(id).n + ', ' + n + ' Tütchen.').concat(out.keller.map((id) => sorteDef(id).n + ' überwintert im Keller und blüht im nächsten Sommer.')).join(' ') }); save(); return out; } return null;
};
CMD.samGeben = (gid, id) => {
  const q = sortenAn() && dorfDef(gid); if (!q || !dorfKann(q).includes(id)) return null; const S = sortenV(), erst = !dorfHat(q).length, vor = zweckStufe(REG.sorten.stufen, dorfZahl()).i;
  S.p[id]--; S.g[gid] = dorfHat(q).concat([id]); const neu = erst && !hatSorte(q.gibt) ? q.gibt : null; if (neu) S.p[neu] = 1;
  goal('samgeb'); if (sorteIn(id) >= SICHER) goal('sicher'); const T = zweckStufe(REG.sorten.stufen, dorfZahl()); if (!T.E) goal('dorf');
  JOUR.push({ t: 'note', y: st.year, d: today(), txt: q.n + ': ' + sorteDef(id).n + ' weitergegeben.' + (neu ? ' Dafür kam ' + sorteDef(neu).n + ' in den Samenkasten.' : '') }); save(); return { neu, stufe: T.i > vor ? T.da : null, sicher: sorteIn(id) === SICHER };
};
CMD.samBoerse = (id) => { if (!sortenAn() || !boerseOffen(today()) || !boerseListe().some((s) => s.id === id)) return false; const S = sortenV(); S.p[id] = 1; S.m = st.year; save(); return true; };
const samGeste = (was) => { if (!isCozy()) return; const o = dekoList().find((q) => q.k === 'samenkasten'), ort = was && was.x != null ? was : o ? { x: o.x, z: o.z + 0.5 } : shedSpot(); figDo(ort, was && was.x != null ? 'kneel' : 'basket', wahl(REG.sorten.say), heart); };
const samErnteTxt = (r) => Object.entries(r.n).map(([id, n]) => sorteK(id) + ': ' + tueTxt(n) + ' mehr.').concat(r.keller.length ? [listK([...new Set(r.keller)].map(sorteK)) + ' überwintert im Keller. Samen gibt es im nächsten Sommer.'] : [], r.misch.length ? ['Ein Teil hat sich gemischt: ' + r.misch[0][1].n + ' stand zu nah.'] : []).join(' ');
const samErnten = (leise) => { const e = samBereit(today())[0], r = CMD.samErnten(); if (!r) return false; samGeste(e && e.c); if (!leise) toast(samErnteTxt(r), () => samDialog(), 'Zum Kasten', 9000); renderPanel(); return true; };
const samGeben = (gid, id, leise) => {
  const r = CMD.samGeben(gid, id); if (!r) return false; if (!leise) samGeste(); const q = dorfDef(gid);
  if (r.stufe) zweckDank('Deine Sorten kennt jetzt ' + r.stufe[1], r.stufe[2], () => samDialog()); else if (st.speed < 1) toast(r.neu ? q.n + ' schenkt dir dafür ' + sorteK(r.neu) + '.' : r.sicher ? sorteK(id) + ' wächst jetzt in drei Gärten und ist gesichert.' : q.n + ' sät ' + sorteK(id) + '.', () => samDialog(), 'Ansehen', 8000); renderPanel(); return true;
};
// ---- Aufgaben: Reifes ernten, eine schöne Pflanze stehen lassen, ein Tütchen verschenken ----
const samVorschlag = (d) => { const da = new Set(samTraeger().map((e) => e.p.v)); let best = null; cells.forEach((c) => { const i = phaseIdx(c, d), p = c.plan[i]; if (!p || !istErb(p.k, p.v) || da.has(p.v) || samNein(c, i, d) || (tuetchen(p.v) > 6)) return; const w = (c.yf[i] || 0) - (samMisch(c, p) ? 0.5 : 0); if (!best || w > best.w) best = { c, i, p, w }; }); return best; };
const samTasks = (d) => {
  const o = [], r = samBereit(d), w = kellerBereit(d), v = samVorschlag(d), g = dorfNaechste(), T = (act, btn, icon, wt, line) => o.push({ key: act + '|' + st.year + '|' + d, b: -1, act, icon, btn, w: wt, sig: act, line });
  if (r.length || w.length) T('samen', 'Samen ernten', 'ripe', 6, 'Samen reif: ' + listK([...new Set(r.map((e) => e.p.v).concat(w.map((e) => e[0])))].slice(0, 2).map(sorteK)));
  if (v) T('samtrag', 'Stehen lassen', 'bloom', 1.3, beetN(v.c.b) + ': ' + sorteK(v.p.v) + ' für Samen stehen lassen');
  if (g) T('samgeb', 'Schenken', 'bloom', 1.2, g.n + ': über ' + sorteK(dorfKann(g)[0]) + ' freut man sich dort'); return o;
};
const samTun = (t) => {
  if (t.act === 'samen') { samErnten(selbst); return; }
  if (t.act === 'samtrag') { const v = samVorschlag(Math.floor(st.day)); if (v) samLass(v.c, v.i, selbst); return; }
  const g = dorfNaechste(); if (g) samGeben(g.id, dorfKann(g)[0], false);
};
const samLass = (c, i, leise) => { const id = c.plan[i].v; if (!CMD.samTrag(c.k, i)) return false; if (isCozy()) figDo(c, 'kneel', wahl(REG.sorten.say), heart); if (!leise) undoToast(samLassTxt(c, i, id)); renderPanel(); return true; };
const samLassTxt = (c, i, id) => { const p = c.plan[i], m = samMisch(c, p); return SAMREIF[p.k] ? 'Samen von ' + sorteK(id) + ' reift bis etwa ' + fmt(samReif(p)) + '.' + (m ? ' ' + m.n + ' steht zu nah, die Hälfte mischt sich.' : '') : sorteK(id) + ' bleibt für den Keller stehen und blüht im nächsten Sommer.'; };
// ---- Jeder gelebte Tag: Am Samenkasten holen sich die Leute ihre Tütchen selbst; beim Zuschauen sät die Figur alte Sorten ----
const samTag = (d) => {
  const S = sortenV(), t = tagNr(st.year, d); if (kastenDa() && t - (S.k || 0) >= SAMHOL) { const g = dorfNaechste(); if (g) { S.k = t; samGeben(g.id, dorfKann(g)[0], true); } }
  if (!st.watch) return; if (boerseOffen(d) && boerseListe()[0]) CMD.samBoerse(boerseListe()[0].id); let neu = false;
  cells.forEach((c) => c.plan.forEach((p, i) => { if (p.v || p.a > d || d - p.a > 3 || !SAMREIF.hasOwnProperty(p.k)) return; const L = REG.sorten.liste.filter((s) => s.k === p.k && hatSorte(s.id)).sort((a, b) => tuetchen(a.id) - tuetchen(b.id)); if (L.length) { c.plan[i] = mkPhase(p.k, p.a, { v: L[0].id, ab: p.ab, hk: p.hk, stop: p.stop != null ? p.stop : undefined }); neu = true; } })); if (neu) afterPlan();
};
// vor dem Jahreswechsel: Was noch steht, wird geerntet, damit nichts verloren geht
const samJahr = () => { CMD.samErnten(366); };
// ---- Fenster ----
const samMassT = () => { const n = dorfZahl(), S = REG.sorten.stufen, T = zweckStufe(S, n); return { kopf: T.da ? 'Deine Sorten kennt ' + T.da[1] : 'Deine Sorten wachsen nur bei dir', rest: T.E ? 'Noch ' + (T.E[0] - n) + (T.E[0] - n === 1 ? ' Garten' : ' Gärten') + ', dann kennt sie ' + T.E[1] : 'In allen ' + n + ' Gärten', p: T.p }; };
const samZeile = () => zweckMass(samMassT(), 'samen');
const samStand = (id, d) => { // was mit der Sorte gerade ist und was man tun kann
  const s = sorteDef(id), wo = cells.flatMap((c) => c.plan.map((p, i) => ({ c, p, i })).filter((e) => e.p.v === id && e.p.k === s.k && d < endOf(e.p))), tr = samTraeger().filter((e) => e.p.v === id), kel = sortenV().w.filter((e) => e[0] === id);
  const jetzt = wo.filter((e) => e.p.a <= d), kann = jetzt.filter((e) => !samNein(e.c, e.i, d)).sort((a, b) => (b.c.yf[b.i] || 0) - (a.c.yf[a.i] || 0))[0], W = winIn(s.k, null), T = [];
  if (tr.length) T.push(SAMREIF[s.k] ? 'Samen reift bis ' + fmt(samReif(tr[0].p)) + '.' : 'Kommt im Herbst für Samen in den Keller.'); else if (kel.length) T.push('Überwintert im Keller, Samen im ' + (kel[0][2] > st.year ? 'nächsten ' : '') + 'Sommer.');
  else if (jetzt.length) T.push('Wächst in ' + beetQ(jetzt[0].c.b) + '. ' + (kann ? 'Die schönsten Pflanzen können für Samen stehen bleiben, das kostet dort ' + pct(SAMTEIL) + ' der weiteren Ernte.' : samNein(jetzt[0].c, jetzt[0].i, d))); else if (wo.length) T.push('Kommt ab ' + fmt(wo[0].p.a) + ' ins Beet.');
  const sa = !wo.length && W && d <= W[1]; if (sa) T.push(d >= W[0] ? 'Kann jetzt gesät werden.' : 'Saat ab ' + fmt(W[0]) + '.'); else if (!wo.length && !kel.length) T.push('Saat wieder im nächsten Jahr.');
  return { txt: T.join(' '), kann: !tr.length && kann, sa: sa && d >= W[0] };
};
const samStory = (s) => '<details class="tischD"><summary>' + esc(s.her) + '</summary><div class="note">' + esc(s.t) + '</div></details>';
const samDialog = () => {
  if (!sortenAn()) return; const S = sortenV(), d = Math.floor(st.day), R = REG.sorten, mein = R.liste.filter((s) => hatSorte(s.id)), reif = samBereit(d).length + kellerBereit(d).length, sc = dlg.open && $('#dlgIn').querySelector('[data-samd]') ? dlg.scrollTop + $('#dlgIn').scrollTop : 0;
  const gaerten = R.gaerten.map((q) => ({ q, k: dorfKann(q) })).sort((a, b) => (b.k.length ? 1 : 0) - (a.k.length ? 1 : 0) || dorfHat(a.q).length - dorfHat(b.q).length), B = GARD.build && GARD.build.k === 'deko' && GARD.build.deko.k === 'samenkasten';
  const gz = ({ q, k }) => { const H = dorfHat(q), will = q.mag.filter((x) => !H.some((id) => sorteDef(id).k === x)), txt = (H.length ? 'Dort wächst ' + listK(H.map(sorteK)) + '. ' : '') + (will.length ? 'Gesucht: ' + listK(will.map((x) => (x === 'B' ? 'Bohnen' : nmK(x)))) + '.' : 'Hat alles, was dort wachsen soll.'); return k.length ? '<div class="act"><p><b>' + esc(q.n) + '</b><br>' + esc(txt) + ' Du kannst ' + esc(sorteK(k[0])) + ' geben.</p>' + tunKnopf('Schenken', 'data-sg="' + q.id + '" data-id="' + k[0] + '"') + '</div>' : '<div class="act"><p><b>' + esc(q.n) + '</b><br>' + esc(txt) + '</p></div>'; };
  const gebe = gaerten.filter((e) => e.k.length), rest = gaerten.filter((e) => !e.k.length);
  modal('<div class="kicker" data-samd="1">Für das Städtle</div><h2 id="dlgT">' + esc(R.n) + '</h2><div class="note">' + esc(R.t) + '</div>' + zweckMass(samMassT())
    + (reif ? zeileB('Samen sind reif', 'Ausschütteln, trocknen und in Tütchen füllen.', 'data-se="1"', 'Ernten') : '')
    + '<h3>Dein Samenkasten: ' + mein.length + ' von ' + R.liste.length + ' Sorten</h3>' + mein.map((s) => { const z = samStand(s.id, d), n = sorteIn(s.id); return '<div class="act samS"><p><b>' + esc(s.n) + '</b><small>' + sorteArt(s) + ' · ' + tueTxt(tuetchen(s.id)) + (n ? ' · in ' + n + (n === 1 ? ' Garten' : ' Gärten') + (n >= SICHER ? ', gesichert' : '') : '') + '</small>' + esc(z.txt) + '</p>' + samStory(s) + (z.kann ? '<button class="btn" data-sl="' + z.kann.c.k + '" data-i="' + z.kann.i + '">Stehen lassen</button>' : z.sa ? '<button class="btn" data-ss="' + s.id + '">Säen</button>' : '') + '</div>'; }).join('')
    + '<div class="note">Ein Tütchen jeder Sorte bleibt immer bei dir. Andere Sorten derselben Kultur brauchen ' + SAMNAH + ' m Abstand, sonst mischt sich die Hälfte. Bei Zwiebeln, Mangold, Kohlrabi und Radieschen trägt am besten nur eine Sorte im Jahr Samen.</div>'
    + (boerseOffen(d) && boerseListe().length ? '<h3>Saatgutbörse</h3><div class="note">Bis Ende März darfst du dir eine Sorte mitnehmen.</div>' + boerseListe().slice(0, 4).map((s) => zeileB(s.n, sorteArt(s) + ', ' + s.her + '. ' + s.kurz[0].toUpperCase() + s.kurz.slice(1) + '.', 'data-sb="' + s.id + '"', 'Mitnehmen')).join('') : '')
    + '<h3>Im Ort: ' + dorfZahl() + ' von ' + R.gaerten.length + ' Gärten</h3>' + gebe.map(gz).join('') + (gebe.length ? '' : '<div class="note">Zum Verschenken braucht es mehr als ein Tütchen einer Sorte. Lass Pflanzen für Samen stehen. Wer zum ersten Mal etwas bekommt, gibt eine eigene Sorte zurück.</div>') + '<details class="tischD"><summary>' + (gebe.length ? 'Die anderen Gärten' : 'Alle Gärten') + ' (' + rest.length + ')</summary>' + rest.map(gz).join('') + '</details>'
    + (kastenDa() ? '' : '<h3>Samenkasten im Garten</h3>' + zeileB('Samenkasten', 'Steht er im Garten, holt sich jede Woche jemand aus dem Ort selbst ein Tütchen. ' + (B ? buildLine(GARD.build) : dekoBauNein('samenkasten')), 'data-sk="1"', 'Bauen', B || !!dekoBauNein('samenkasten'))),
  (el) => { const auf = (s, f) => el.querySelectorAll('[' + s + ']').forEach((b) => { b.onclick = () => f(b); });
    auf('data-se', () => { samErnten(); samDialog(); }); auf('data-sl', (b) => { samLass(cells[+b.dataset.sl], +b.dataset.i); samDialog(); }); auf('data-sg', (b) => { samGeben(b.dataset.sg, b.dataset.id); samDialog(); });
    auf('data-sb', (b) => { if (CMD.samBoerse(b.dataset.sb)) { toast(sorteK(b.dataset.sb) + ' liegt im Samenkasten.'); samDialog(); renderPanel(); } }); auf('data-ss', (b) => { zuDlg(); samSaeen(b.dataset.ss); }); auf('data-sk', () => { zuDlg(); dekoPlaceStart('samenkasten'); }); });
  if (sc) { dlg.scrollTop = sc; $('#dlgIn').scrollTop = sc; }
};
const samSaeen = (id) => { const s = sorteDef(id); st.vpick[s.k] = id; ACT.czWishGo({ dataset: { ch: s.k } }); };
ACT.samen = () => samDialog();
Object.assign(ZWECK.sorten, { zeile: samZeile, tasks: samTasks, tun: samTun, tag: samTag, jahr: samJahr, karte: (run) => [REG.sorten.n, dorfZahl() + ' von ' + REG.sorten.gaerten.length + ' Gärten im Ort haben Samen von dir', run(() => samDialog())] });
// ---- Samentüten im Beet: je eigene alte Sorte ein Tütchen neben der gewöhnlichen Saat ----
const erbTueten = (x) => (sortenAn() ? REG.sorten.liste.filter((s) => s.k === x && hatSorte(s.id)) : []);
// ---- Knopf im Beet ----
const samKnopf = (b, c, d, need, btn) => {
  if (!sortenAn()) return ''; const F = [c].concat(b.cells.filter((q) => q !== c)).map((q) => ({ c: q, i: phaseIdx(q, d) })).filter((e) => e.i >= 0 && istErb(e.c.plan[e.i].k, e.c.plan[e.i].v)); if (!F.length) return '';
  if (F.some((e) => samTraeger().some((t) => t.c === e.c && samReif(t.p) <= d))) { need.add('sam'); return btn('sam', 'Samen ernten', UIC.ertragMit, false, false, 'ist reif'); }
  const e = F.find((q) => q.c.plan[q.i].sa != null) || F[0], p = e.c.plan[e.i]; if (p.sa != null) return btn('sam', samGeerntet(e.c, p) ? 'Samen geerntet' : 'Trägt Samen', UIC.ertragMit, true, samGeerntet(e.c, p), samGeerntet(e.c, p) ? '' : 'bis ' + fmt(samReif(p)));
  const f = F.find((q) => !samNein(q.c, q.i, d)); return f ? btn('sam', 'Für Samen', UIC.ertragMit, false, false, 'stehen lassen') : '';
};
const samCare = (b) => { const d = Math.floor(st.day); if (samBereit(d).some((e) => e.c.b === b)) { samErnten(); return; } const F = [cells[st.sel]].concat(b.cells).map((c) => ({ c, i: phaseIdx(c, d) })).filter((e) => e.i >= 0), an = F.find((e) => e.c.plan[e.i].sa != null && !samGeerntet(e.c, e.c.plan[e.i])), f = F.find((e) => !samNein(e.c, e.i, d)); if (an) { CMD.samWeg(an.c.k, an.i); undoToast('Diese Pflanzen kommen wieder in den Korb.'); renderPanel(); } else if (f) { if (isCozy() && typeof forkDialog === 'function') forkDialog('sam', () => samLass(f.c, f.i), () => toast('Alles bleibt für den Korb und die Küche.')); else samLass(f.c, f.i); } };

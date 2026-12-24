// ---------- Frisches in der dunklen Zeit (S4): Kisten packen, Strom zählen, Fenster (Regeln: 28z-kisten.js) ----------
const kistenWinter = (d) => { const w = dunkel(st.year, d), V = kistenV(); if (w != null && V.w !== w) { V.w = w; V.n = 0; V.e = 0; } return w != null; };
CMD.kisten = () => {
  const d = today(); if (!kistenAn() || !kistenWinter(d)) return 0; const n = kistenFrei(d); if (!n) return 0; const V = kistenV(), vor = zweckStufe(REG.kisten.stufen, V.b).i; let rest = n;
  frischDa(d).sort((a, b) => a[0].y - b[0].y || a[0].d - b[0].d).forEach(([p, q]) => { const g = nbMenge(p.k), m = Math.min(rest, q / g) * g; if (m <= 0) return; p.x = +((p.x || 0) + m).toFixed(3); rest -= m / g; if (p.y === st.year) { if (!st.verbr || st.verbr.y !== st.year) st.verbr = { y: st.year, k: {} }; st.verbr.k[p.k] = +((st.verbr.k[p.k] || 0) + m).toFixed(3); } });
  V.n += n; V.b = Math.max(V.b, V.n); V.h = [st.year, d, n]; goal('kiste1'); if (V.b >= 30) goal('kiste30'); const T = zweckStufe(REG.kisten.stufen, V.b); if (!T.E) goal('kiste4');
  JOUR.push({ t: 'work', y: st.year, d, txt: n + (n === 1 ? ' frische Kiste' : ' frische Kisten') + ' gepackt.' });
  if (T.i > vor) { JOUR.push({ t: 'note', y: st.year, d, txt: 'Das Glashaus versorgt jetzt ' + T.da[1] + '. ' + T.da[2] }); toast('Dein Glashaus versorgt jetzt ' + T.da[1] + '. ' + T.da[2], () => kistenDialog(), 'Ansehen', 9000); }
  save(); return n;
};
// Jeder gelebte Tag der dunklen Zeit: Der Stromzähler läuft mit; ist eine Sparmarke erreicht, gibt es mehr Lampenstunden
const kistenTag = (d) => {
  if (!kistenWinter(d)) return; const V = kistenV(), S = REG.kisten.spar; thHaus().forEach((b) => { V.e += lampKwh(b, d); }); if (V.n < KISTEMIN) return; V.e = +V.e.toFixed(2);
  if (d !== REG.kisten.bis) return; V.m = Math.max(V.m, +kistenMass100(V).toFixed(1)); const z = S.filter((e) => V.m >= e).length; if (z <= V.z) return; const mehr = (z - V.z) * SPARPLUS; V.z = z; goal('spar1');
  const t = 'So viele Kisten mit so wenig Strom: Das Kraftwerk gibt dem Glashaus ' + mehr + ' Lampenstunden am Tag dazu.'; JOUR.push({ t: 'note', y: st.year, d, txt: t }); toast(t, () => kistenDialog(), 'Ansehen', 9000); resim();
};
const kistenTasks = (d) => { const n = dunkel(st.year, d) != null ? kistenFrei(d) : 0; return n ? [{ key: 'kiste|' + st.year + '|' + d, b: -1, act: 'kiste', icon: 'ripe', btn: 'Packen', w: 1.4, sig: 'kiste', line: 'Frisch geerntet: ' + (n === 1 ? 'eine Kiste' : n + ' Kisten') + ' für ' + REG.kisten.ort + ' packen' }] : []; };
const kistenTun = () => { const n = CMD.kisten(); if (!n) return; if (isCozy()) figDo(kistenOrt(), 'basket', wahl(REG.kisten.say), heart); if (!selbst) toast(n + (n === 1 ? ' Kiste steht' : ' Kisten stehen') + ' an der Tür.', () => kistenDialog(), 'Ansehen'); renderPanel(); };
// ---- Maß und Fenster ----
const kZahl = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
const kistenMass = () => {
  const V = kistenV(), d = today(), w = dunkel(st.year, d), n = w != null && V.w === w ? V.n : 0, T = zweckStufe(REG.kisten.stufen, V.b), q = kistenMass100(V);
  return { kopf: T.i ? 'Das Glashaus versorgt ' + T.da[1] : 'Noch keine Kiste für ' + REG.kisten.ort, rest: (w != null ? n + (n === 1 ? ' Kiste' : ' Kisten') + (n && q ? ', ' + kZahl(q) + ' je 100 kWh' : '') : 'Die dunkle Zeit beginnt am ' + fmt(REG.kisten.von)) + (T.E ? '. Ab ' + T.E[0] + ' Kisten: ' + T.E[1] : ''), p: T.E ? Math.max(0.03, Math.min(1, (w != null ? n : V.b) / T.E[0])) : 1 };
};
const kistenDialog = () => {
  const R = REG.kisten, V = kistenV(), d = today(), w = dunkel(st.year, d), n = w != null ? kistenFrei(d) : 0, E = R.spar[V.z], F = {}, B = thHaus().map((b) => [b, lampKwh(b, d)]).sort((a, b) => b[1] - a[1]); if (w != null) frischDa(d).forEach(([p, q]) => { F[p.k] = (F[p.k] || 0) + q; });
  const L = Object.entries(F).map(([k, q]) => kg(q) + ' kg ' + nmK(k)), ganz = B.reduce((s, e) => s + e[1], 0), q = kistenMass100(V);
  modal('<div class="kicker">Glashaus</div><h2 id="dlgT">' + esc(R.n) + '</h2><div class="note">' + esc(R.t) + ' Die dunkle Zeit geht hier vom ' + fmt(R.von) + ' bis zum ' + fmt(R.bis) + '.</div>' + zweckMass(kistenMass())
    + (w == null ? '' : '<h3>Frisch geerntet</h3>' + zeileB(n ? n + (n === 1 ? ' Kiste' : ' Kisten') : 'Noch keine volle Kiste', (L.length ? L.join(', ') + '. ' : '') + 'In eine Kiste passen 1 kg Tomaten, 300 g Salat oder 100 g Kräuter, auch gemischt und höchstens ' + FRISCH + ' Tage alt.', 'data-ki="1"', 'Packen', !n))
    + '<h3>Strom für die Lampen</h3><div class="pwrTop"><div><b>' + kZahl(ganz) + ' kWh</b><span>heute</span></div><div><b>' + (w != null ? Math.round(V.e) + ' kWh' : '0 kWh') + '</b><span>in dieser dunklen Zeit</span></div><div><b>' + (V.n && w != null && q ? kZahl(q) : V.m ? kZahl(V.m) : '0') + '</b><span>Kisten je 100 kWh</span></div></div>'
    + '<div class="note">' + (E ? 'Schaffst du bis zum ' + fmt(R.bis) + ' ' + kZahl(E) + ' Kisten je 100 kWh, gibt es ' + SPARPLUS + ' Lampenstunden am Tag dazu. ' : 'Sparsamer geht es kaum, du hast alle Lampenstunden, die es gibt. ') + 'Salat und Spinat füllen Kisten mit dem wenigsten Strom, auch Kräuter und Radieschen sind sparsam, Tomaten und Paprika brauchen viel.</div>'
    + B.filter((e) => e[1] > 0.005).map(([b, e]) => '<div class="act"><p><b>' + esc(beetN(b)) + '</b><br>' + kZahl(e) + ' kWh heute, ' + esc([...new Set(b.cells.map((c) => phaseOf(c, d)).filter(Boolean).map((p) => nmK(p.k)))].slice(0, 3).join(', ')) + '</p></div>').join('')
    + '<div class="btnrow"><button class="btn" data-ki="2">Lampen einteilen</button></div>',
    (el) => el.querySelectorAll('[data-ki]').forEach((b) => { b.onclick = () => { if (b.dataset.ki === '2') { zuDlg(); thDialog(); return; } if (!CMD.kisten()) return; if (isCozy()) figDo(kistenOrt(), 'basket', wahl(R.say), heart); kistenDialog(); renderPanel(); }; }));
};
OBJRUN.kisten = ACT.kisten = () => kistenDialog();
Object.assign(ZWECK.kisten, { zeile: () => zweckMass(kistenMass(), 'kisten'), tasks: kistenTasks, tun: kistenTun, tag: kistenTag, karte: (run) => [REG.kisten.n, 'Frische Kisten für ' + REG.kisten.ort + ', möglichst viele je Kilowattstunde', run(() => kistenDialog())] });
OBJX.push({ k: 'kisten', mesh: () => kistenG.children[0] || null, def: () => ({ t: REG.kisten.n, i: kistenMass().kopf + '. ' + kistenMass().rest + '.', a: [['kisten', 'Ansehen', true]] }) });

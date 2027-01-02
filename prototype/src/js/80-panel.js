// ---------- Modi ----------
const MODES = { roots: '#mRoots', sun: '#mSun', soil: '#mSoil', water: '#mWater', health: '#mHealth' };
const setMode = (k, on) => {
  if (on && k !== 'roots') ['sun', 'soil', 'water', 'health'].forEach((q) => { if (q !== k && st[q]) setMode(q, false); });
  st[k] = on; $(MODES[k]).setAttribute('aria-pressed', on); setLegend();
  if (k === 'sun') { $('#sunR').value = st.hour; const hh = Math.floor(st.hour), mm = Math.round((st.hour - hh) * 60); $('#sunT').textContent = hh + ':' + String(mm).padStart(2, '0'); } $('#sunBar').style.display = st.sun ? 'flex' : 'none'; layoutBars();
  if (k === 'roots' && on) { if (st.lvl === 'garden') { st.bed = cells[st.sel].b.n; st.lvl = 'bed'; drawWheel(); updWheel(); scheduleThumbs(); } const b = BEDS[st.bed]; animTo(st.close ? { el: Math.min(st.el, 22) } : { tx: b.x, ty: b.h - 0.25, tz: b.z, ppm: fitBed(b) * 0.85, el: st.el > 40 ? 22 : st.el }, 600); }
  if (k === 'roots' && !on && st.lvl !== 'plant') { const b = BEDS[st.bed]; animTo({ ty: b.h + 0.05 }); }
  if (k === 'sun' && on) { if (st.lvl === 'garden') animTo({ ppm: Math.min(curPPM(), fitGarden() * 0.78), ty: 1.0, el: Math.min(st.el, 36) }); else { const b = BEDS[st.bed]; animTo({ el: Math.min(st.el, 34), ppm: Math.min(curPPM(), fitBed(b) * 0.62), tx: b.x, ty: b.h + 0.5, tz: b.z }); } }
  refresh(true);
};
Object.keys(MODES).forEach((k) => { $(MODES[k]).onclick = () => setMode(k, !st[k]); });
const LEG = {
  soil: ['Stickstoff im Boden', 'linear-gradient(90deg,' + PFLC.nA + ',' + PFLC.nB + ' 47%,' + PFLC.nC + ')', ['0', '5', '10', '15 g/m² = 150 kg/ha']],
  water: ['Wasser im Boden', 'linear-gradient(90deg,' + PFLC.wA + ',' + PFLC.wB + ' 50%,' + PFLC.wC + ')', ['trocken', 'unter 45 % durstig', 'voll']],
  health: ['Krautfäule und Schneckenfraß', 'linear-gradient(90deg,' + PFLC.hLeer + ',' + PFLC.hA + ' 15%,' + PFLC.hB + ' 40%,' + PFLC.hC + ')', ['gesund', 'leicht', 'stark']]
};
// Der Zustand in Worten und seine Stelle auf der Leiste (Punkt 19): [Satz, 0 bis 1]
const LEGW = {
  soil: () => { const L = scopeCells(), v = L.reduce((s, c) => s + nAt(c, st.day), 0) / Math.max(1, L.length); return [v < 4 ? 'Wenig Stickstoff, Kompost hilft' : v < 9 ? 'Genug Stickstoff' : 'Reichlich Stickstoff', v / 15]; },
  water: () => { const L = scopeCells().filter((c) => phaseOf(c, st.day)), t = L.filter((c) => wAt(c, st.day) < 0.45).length; return [!L.length ? 'Hier wächst noch nichts' : t ? t + ' von ' + L.length + (L.length === 1 ? ' Pflanzfeld ist' : ' Pflanzfeldern sind') + ' durstig' : 'Überall genug Wasser', L.length ? L.reduce((s, c) => s + wAt(c, st.day), 0) / L.length : null]; },
  health: () => { const L = scopeCells().filter((c) => phaseOf(c, st.day)), V = L.map((c) => krankAt(c)), n = V.filter((v) => v > KRANK).length; return [!L.length ? 'Hier wächst noch nichts' : n ? n + ' von ' + L.length + ' Pflanzfeldern befallen' : 'Alles gesund', Math.max(0, ...V)]; }
};
const setLegend = () => {
  const m = ['soil', 'water', 'health'].find((k) => st[k]), lb = $('#legBar'); lb.style.display = m ? 'flex' : 'none'; if (!m) return;
  const [satz, wo] = LEGW[m](); $('#legT').innerHTML = '<b>' + satz + '</b><small>' + LEG[m][0] + '. Die Farbe der Felder im Garten zeigt, wo.</small>'; $('#legR').innerHTML = wo == null ? '' : '<i style="left:' + Math.round(Math.max(0, Math.min(1, wo)) * 100) + '%"></i>'; $('#legR').style.background = LEG[m][1]; $('#legK').innerHTML = LEG[m][2].map((t) => '<span>' + t + '</span>').join('');
};
$('#mClose').onclick = () => (st.close ? unfocus() : focusCell(st.sel));
$('#sunR').oninput = (e) => { st.hour = +e.target.value; const h = Math.floor(st.hour), m = Math.round((st.hour - h) * 60); $('#sunT').textContent = h + ':' + String(m).padStart(2, '0'); refresh(); };
// ---------- Titel ----------
const esc = (t) => String(t).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const pct = (v) => Math.round(v * 100) + ' %';
// Wie gut ist das gesichert? Die Einstufung steht an jeder Aussage im Code. Zu lesen ist sie nur, wo sie für die Entscheidung zählt (Spieletest 7, Punkt 108); den Rest erklärt „Woher wissen wir das?“.
const EVSATZ = { Überlieferung: 'Alte Gärtnerregel, nicht sicher bewiesen.', schwach: 'Dafür gibt es bisher nur schwache Hinweise.' };
const ok = (t) => (EVSATZ[t] ? ' <em class="evS">' + EVSATZ[t] + '</em>' : '');
const wissenK = () => '<button class="wissenK" data-act="wissen">Woher wissen wir das?</button>';
const updTitle = () => {
  const b = BEDS[st.bed], tr = st.lvl === 'garden' ? treeSel() : null;
  // deutlicher Weg zurück: in jeder herangezoomten Ansicht und bei einem gewählten Baum
  $('#backG').hidden = st.lvl === 'garden' && !tr; { const t = st.lvl === 'plant' ? 'Zurück zum Beet' : 'Zurück zum Garten'; $('#backG').setAttribute('aria-label', t); $('#backG').dataset.tip = t; }
  $('#title').textContent = tr ? treeName(tr) : st.lvl === 'garden' ? (GARD.name || 'Unser Garten') : beetN(b);
  // im Garten ist der Name selbst der Knopf zur Weltkarte
  const gn = GARD.name || 'Unser Garten'; $('#ortN').textContent = gn; $('#weltBtn').setAttribute('aria-label', gn + ': Vorrat, Name und Weltkarte'); document.body.classList.toggle('imGarten', st.lvl === 'garden' && !tr);
  updDate(); setLegend(); layoutBars();
};
$('#backG').onclick = () => (st.lvl === 'plant' ? focusBed(st.bed) : goGarden());
// Esc: erst Samentüten oder Samentüte weglegen, dann zurück zum Garten
addEventListener('keydown', (e) => { if (e.key !== 'Escape' || dlg.open || tourI >= 0 || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName)) return; if (pzZug && pzZug.hand) handZurueck(); else if (objAt) objClose(); else if (treePlace) treePlaceEnd(); else if (czPick) { czPick = false; renderPanel(); } else if (st.brush) { st.brush = null; updBrushBar(); renderPanel(); } else if (st.lvl !== 'garden' || treeSel()) goGarden(); else if (blattAuf()) setSheet(SH_MIN); });
const fmtDeg = (v) => String(Math.round(v)).replace('-', '−');
const wxWord = (r, tx) => (tx < 2 ? 'Schnee' : 'Regen');
const updDate = () => {
  const d = Math.floor(st.day), [dd, m] = dm(d);
  const r = WX.rain[dI(d)], tx = WX.tmax[dI(d)], tn = WX.tmin[dI(d)], wx = fmtDeg(tx) + ' °C' + (tn < 0.5 ? '<span class="grDat"> / Nacht ' + fmtDeg(tn) + ' °C</span>' : '') + ', ' + (r >= 0.5 ? wxWord(r, tx) + ' ' + r.toFixed(0) + ' mm' : windAm(d) ? REG.wind.n : 'trocken') + (THAUS ? '<span class="grDat"> · drinnen ' + fmtDeg(thDrinnen(dI(d))[0]) + ' °C</span>' : '');
  // genau zwei Zeilen (Tag, Wetter), damit nichts springt, wenn sich das Wetter ändert
  $('#dateLine').innerHTML = '<span class="dZ"><span class="dW">' + wdOf(st.year, d) + ' </span>' + dd + '. ' + (MONL[m].length > 6 ? MONL[m].slice(0, 3) + '.' : MONL[m]) + ' ' + jahrZ(jahrVon(st.year, m)) + '</span><span class="dZ">' + wx + '</span>';
  const bd = $('#badge'), t = tod(); bd.style.display = d === t ? 'none' : 'block';
  bd.textContent = st.year > HEUT.y ? 'Plan · Gartenjahr ' + jahrT(st.year) : st.year < HEUT.y ? 'Rückblick · ' + jahrT(st.year) : d > t ? 'Vorschau · ' + (d - t) + (d - t === 1 ? ' Tag' : ' Tage') + ' voraus' : 'Rückblick · vor ' + (t - d) + (t - d === 1 ? ' Tag' : ' Tagen');
};
// ---------- Ernte ----------
const harvestOf = (list, d) => { let s = 0; list.forEach((c) => c.plan.forEach((p, pi) => { const y = YLD[p.k] || 0; if (!y) return; s += y * c.yf[pi] * harvFrac(p, d); })); if (list === cells) s += fruitTo(d); return s; };
const bandAt = (list, d) => { const t = tod(), base = harvestOf(list, Math.min(d, t)); if (d <= t) return [base, base, base]; const f = harvestOf(list, d) - harvestOf(list, t), k = Math.min(1, (d - t) / 120); return [base + f * (1 - 0.32 * k), base + f, base + f * (1 + 0.22 * k)]; };
const scopeCells = () => (st.lvl === 'garden' ? cells : BEDS[st.bed].cells);
const D0 = 60, D1 = 340;
// Tagebuch-Ernte im selben Bereich (Beet oder Garten), aufsummiert
const jourCum = (list) => { const ids = new Set(list.map((c) => c.b.id)); return JOUR.filter((j) => j.t === 'harvest' && j.y === st.year && (!j.b || ids.has(j.b)) && (list === cells || j.b)).sort((a, b) => a.d - b.d); };
const harvestSVG = (list) => {
  const t = tod(), J = jourCum(list), jt = J.reduce((s, j) => s + (+j.kg || 0), 0);
  const W = 320, H = 96, L = 6, Rr = 6, T = 14, Bt = 18, xs = (d) => L + (d - D0) / (D1 - D0) * (W - L - Rr), end = Math.max(bandAt(list, D1)[2], jt) || 1, ys = (v) => T + (1 - v / end) * (H - T - Bt);
  const t0 = Math.min(D1, Math.max(D0, t));
  let act = 'M' + xs(D0) + ' ' + ys(0), lo = [], mid = [], hi = [];
  for (let d = D0; d <= t0; d += 4) act += 'L' + r1(xs(d)) + ' ' + r1(ys(harvestOf(list, d)));
  act += 'L' + r1(xs(t0)) + ' ' + r1(ys(harvestOf(list, t0)));
  for (let d = t0; d <= D1; d += 4) { const [a, b, c] = bandAt(list, d); lo.push([xs(d), ys(a)]); mid.push([xs(d), ys(b)]); hi.push([xs(d), ys(c)]); }
  const band = 'M' + hi.map((p) => r1(p[0]) + ' ' + r1(p[1])).join('L') + 'L' + lo.reverse().map((p) => r1(p[0]) + ' ' + r1(p[1])).join('L') + 'Z';
  const area = act + 'L' + r1(xs(t0)) + ' ' + ys(0) + 'Z';
  const d = Math.max(D0, Math.min(D1, st.day)), bv = bandAt(list, d), cx = xs(d);
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Kumulierte Ernte über die Saison, bis heute gemessen, danach Prognose mit Unsicherheitsband' + (J.length ? ', Punkte: eingetragene Ernte aus dem Tagebuch' : '') + '. Tippen setzt das Datum.">';
  s += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + ys(0) + '" y2="' + ys(0) + '" stroke="currentColor" stroke-opacity="0.25"/>';
  [91, 121, 152, 182, 213, 244, 274, 305].forEach((m, q) => { s += '<text x="' + r1(xs(m + 15)) + '" y="' + (H - 4) + '" font-size="9" font-weight="700" text-anchor="middle" fill="currentColor" opacity="0.6">' + 'AMJJASON'[q] + '</text>'; });
  if (mid.length > 1) s += '<path d="' + band + '" fill="var(--ok)" opacity="0.18"/>';
  if (mid.length > 1) s += '<path d="M' + mid.map((p) => r1(p[0]) + ' ' + r1(p[1])).join('L') + '" fill="none" stroke="var(--ok)" stroke-width="2" stroke-dasharray="4 3"/>';
  if (t0 > D0) s += '<path d="' + area + '" fill="var(--ok)" opacity="0.28"/><path d="' + act + '" fill="none" stroke="var(--ok)" stroke-width="2"/>';
  if (t > D0 && t <= D1) s += '<line x1="' + r1(xs(t)) + '" x2="' + r1(xs(t)) + '" y1="' + T + '" y2="' + ys(0) + '" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="2 2"/>';
  if (J.length) { let cum = 0, pth = 'M' + xs(D0) + ' ' + ys(0); J.forEach((j) => { const x = xs(Math.max(D0, Math.min(D1, j.d))); pth += 'L' + r1(x) + ' ' + r1(ys(cum)); cum += +j.kg || 0; pth += 'L' + r1(x) + ' ' + r1(ys(cum)); }); s += '<path d="' + pth + '" fill="none" stroke="var(--ink)" stroke-width="1.5"/>'; cum = 0; J.forEach((j) => { cum += +j.kg || 0; s += '<circle cx="' + r1(xs(Math.max(D0, Math.min(D1, j.d)))) + '" cy="' + r1(ys(cum)) + '" r="2.6" fill="var(--ink)"/>'; }); }
  s += '<line x1="' + r1(cx) + '" x2="' + r1(cx) + '" y1="' + (T - 4) + '" y2="' + ys(0) + '" stroke="' + UIC.akzent + '" stroke-width="2"/><circle cx="' + r1(cx) + '" cy="' + r1(ys(bv[1])) + '" r="4.5" fill="' + UIC.akzent + '" stroke="var(--soft)" stroke-width="2"/>';
  const lab = kg(bv[1]) + ' kg', tx = Math.min(W - Rr - 2, Math.max(L + 2, cx + (cx > W * 0.7 ? -6 : 6)));
  s += '<text x="' + r1(tx) + '" y="' + (T - 3) + '" font-size="10.5" font-weight="800" fill="currentColor" text-anchor="' + (cx > W * 0.7 ? 'end' : 'start') + '">' + lab + '</text>';
  return s + '</svg>';
};
const harvestCard = (list, label) => {
  const t = tod(), now = harvestOf(list, t), e = bandAt(list, D1), J = jourCum(list), jt = J.reduce((s, j) => s + (+j.kg || 0), 0);
  return '<div class="harv"><p><strong>Ernte ' + label + ':</strong> ' + (t ? kg(now) + ' kg bis heute · ' : '') + 'Saison ' + kg(e[0]) + '–' + kg(e[2]) + ' kg erwartet' + (J.length ? '<br><span class="jl">Linie mit Punkten: im Tagebuch eingetragen, ' + kg(jt) + ' kg</span>' : '') + '</p>' + harvestSVG(list) + '</div>';
};
const bindHarvest = () => { const svg = document.querySelector('.harv svg'); if (!svg) return; const set = (e) => { const r = svg.getBoundingClientRect(), f = (e.clientX - r.left) / r.width; st.day = Math.round(Math.max(1, Math.min(365, D0 + (f * 320 - 6) / 308 * (D1 - D0)))); updWheel(); refresh(true); }; svg.onpointerdown = (e) => { svg.setPointerCapture(e.pointerId); set(e); svg.onpointermove = set; }; svg.onpointerup = () => { svg.onpointermove = null; }; };
// ---------- Panel ----------
const stageText = (c, d) => {
  const p = phaseOf(c, d);
  if (!p) { const nx = c.plan.find((q) => q.a > d); return (c.mulch ? 'Mulch' : 'frei') + (nx ? ' · ' + nmK(nx.k) + ' ab ' + fmt(nx.a) : c.plan.length ? ' bis zum nächsten Jahr' : ' · Platz für Nachbarn'); }
  const k = p.k, x = devDay(p, d);
  if (k === 'T') return x < 165 ? 'Blüte 1. Traube · BBCH 61' : x < 206 ? 'Früchte setzen an · BBCH 71' : 'Früchte reifen · BBCH 81';
  if (k === 'P') return x < 165 ? 'Kraut wächst · BBCH 3x' : x < 194 ? 'Blüte, Knollen setzen an · BBCH 6x' : x < 198 ? 'Knollen wachsen' : 'Kraut welkt, Schale festigt sich · BBCH 9x';
  if (k === 'R') return d < seas('erdbWinterBis') ? 'Winterruhe' : d < seas('erdbBlueteVon') ? 'treibt aus' : d < seas('erdbBlueteBis') ? 'Blüte · BBCH 6x' : d < seas('erdbReifBis') ? 'Erntezeit · BBCH 8x' : 'bildet Ausläufer';
  if (k === 'W') return x < 180 ? 'Ranken wachsen' : x < 222 ? 'Blüte, Früchte schwellen' : 'Erntezeit: reif, wenn sie duftet';
  if (k === 'U') return x < 172 ? 'Ranken klettern am Gitter' : x < 192 ? 'Blüte, erste Früchte' : 'Erntezeit: jung pflücken, dann kommen neue';
  if (k === 'Y') return x < 168 ? 'Blätter wachsen' : x < 183 ? 'Blüte, erste Früchte' : 'Erntezeit: mit 20 cm pflücken';
  if (DAUERTEXT[k]) return dauerStufe(p, d);
  if (PERBL[k]) return d < jt(85, 's') ? 'Winterruhe' : d < p.m ? 'treibt aus' : d >= PERBL[k][0] && d < PERBL[k][1] ? 'Blüte · Bienenweide, weiter ernten' : d < p.hw[1] ? 'Erntezeit: laufend schneiden' : 'zieht ein, Winterruhe';
  if (k === 'H') return x < 150 ? 'rankt am Reisig' : x < 166 ? 'Blüte, Hülsen setzen an' : 'Hülsen prall: pflücken';
  if (k === 'I') return x < 185 ? 'wächst, braucht Wärme' : x < 215 ? 'Blüte, grüne Früchte' : 'Früchte färben sich rot';
  if (k === 'X') return x < 185 ? 'Laub wächst · Spitzen ernten' : x < 225 ? 'Dolden blühen, Schwebfliegen kommen' : 'Samen reifen';
  if (k === 'Q') return x < 185 ? 'Ranken wachsen' : x < 238 ? 'Blüte, Früchte setzen an' : x < 255 ? 'Früchte färben sich' : 'erntereif, wenn der Stiel verkorkt';
  return d < p.m - 8 ? 'wächst · ' + Math.round(SS(p.a, p.m, d) * 100) + ' %' : d < p.m ? 'fast erntereif' : 'erntereif bis ' + fmt(endOf(p));
};
const gdd = (a, d) => { let s = 0; for (let q = a; q < d; q++) s += Math.max(0, WX.tmax[q] - 7 - 3); return Math.round(s); };
const season = (d) => (jahrlos() ? (regenzeit(d) ? 'Regenzeit' : 'Trockenzeit') : d < seas('winterEnde') ? 'Winter' : d < seas('eisVon') || !seas('eisVon') && d < 128 ? 'Frühling' : d <= seas('eisBis') ? 'Eisheiligen' : d < seas('fruehlingEnde') ? 'Spätfrühling' : d < seas('sommerEnde') ? 'Sommer' : d < seas('herbstEnde') ? 'Herbst' : 'Winter');
const cropsIn = (list, d) => { const out = []; list.forEach((c) => { const p = phaseOf(c, d); if (!p) return; const n = nmK(p.k); if (!out.find((o) => o[0] === n)) out.push([n, COL[p.k] || COL[c.ch] || UIC.kulturGrau]); }); return out; };
const geizDa = (b, k) => BEDS[b] && BEDS[b].cells.some((c) => geizOffen(c) && c.look.p.k === k);
// Erledigte Aufgaben: einmalige gelten für ihren Termin, länger laufende für die Woche
const taskKey = (t, d) => st.year + '|' + (t.b >= 0 && BEDS[t.b] ? BEDS[t.b].id : '-') + '|' + t.t.slice(0, 90) + '|' + (t.a == null || t.e - t.a > 14 ? 'w' + Math.floor(d / 7) : Math.round(t.a));
const tasksAt = (d) => {
  const all = nTasks(d).concat(genTasks().filter((t) => t.a <= d + 3 && t.e >= d && (!t.shoots || geizDa(t.b, t.c))), treeTasks(d).filter((t) => t.a == null || (t.a <= d + 3 && t.e >= d))).map((t) => Object.assign({}, t, { key: taskKey(t, d) })).map((t) => Object.assign(t, { done: st.done[t.key] != null }));
  // höchstens 8 offene, dazu eine, die nicht eilt (soft: Beete abdecken), damit sie nicht von der Liste fällt; abgehakte bleiben dahinter sichtbar, damit man sie zurücknehmen kann
  return all.filter((t) => !t.done && !t.soft).slice(0, 8).concat(all.filter((t) => !t.done && t.soft).slice(0, 1)).concat(all.filter((t) => t.done).slice(0, 4));
};
const openTasks = (d) => tasksAt(d).filter((t) => !t.done);
const bedById = (id) => BEDS.find((b) => b.id === id);
// Ertrag erklären: welche Faktoren kosten wie viel
const yieldWhy = (c, pi) => {
  const y = c.ys && c.ys[pi]; if (!y) return '';
  const rF = y.hr == null ? y.r : y.hr;
  const parts = [['Stickstoff', 0.5 + 0.5 * y.n], ['Wasser', 0.5 + 0.5 * y.w], ['Licht', y.l], ['Krautfäule', y.h], ['Schäden durch Schnecken, Frost und Tiere', y.s], ['Fruchtfolge', rF], ['Rankhilfe', y.rk == null ? 1 : y.rk], ['Altlasten im Boden', y.bo == null ? 1 : y.bo], ['Sorte', y.vy == null ? 1 : y.vy], [c.plan[pi] && c.plan[pi].ug ? 'junger oder ungeschnittener Stock' : 'der Stock ist noch jung', y.al == null ? 1 : y.al], ['Walnuss in der Nähe', y.wa == null ? 1 : y.wa], ['falscher Platz in der Kräuterspirale', y.fo == null ? 1 : y.fo], ['zu wenig Mais daneben für den Wind', y.ma == null ? 1 : y.ma], ['Platz', y.p == null ? 1 : y.p], ['Blattläuse', y.a == null ? 1 : y.a], ['Bestäubung', y.po == null ? 1 : y.po], ['Vögel', y.bi == null ? 1 : y.bi], ['zu kühl zum Reifen', y.wk == null ? 1 : y.wk]].filter(([, v]) => v < 0.985);
  const plus = (n, v) => (v > 1.005 ? ', ' + n + ' +' + Math.round((v - 1) * 100) + ' %' : '');
  const ab = c.plan[pi] && c.plan[pi].ab, av = ab ? Math.round((ABST[ab].y - 1) * 100) : 0;
  return (parts.length ? parts.map(([n, v]) => n + ' −' + Math.round((1 - v) * 100) + ' %').join(', ') : 'nichts bremst') + (ab ? ', ' + ab + ' gepflanzt ' + (av > 0 ? '+' : '−') + Math.abs(av) + ' %' : '') + plus('Sorte', y.vy) + plus('Jauche', y.jf) + plus('Ausgeizen', y.gf) + plus('längere Ernte unter Glas und Folie', y.he);
};
// Wetter der nächsten 7 Tage: Wetterbericht, wenn geladen, sonst die Witterung des Modells
const wxIcon = (r, tx, wind) => { const sun = '<circle cx="12" cy="11" r="4.2" fill="' + UIC.sonneIcon + '"/>', cloud = '<path d="M7 17h10a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.2A3 3 0 0 0 7 17z" fill="' + UIC.wolkeIcon + '"/>', drops = '<path d="M9 19l-1 2.5M13 19l-1 2.5M17 19l-1 2.5" stroke="' + UIC.regenIcon + '" stroke-width="1.8" stroke-linecap="round"/>', flocken = [[8, 19.6], [12, 21.4], [16, 19.6]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1.4" fill="' + UIC.regenIcon + '"/>').join(''); return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' + (wind ? '<path d="M3 9h10a2.6 2.6 0 1 0-2.6-2.6M3 13h15a2.6 2.6 0 1 1-2.6 2.6M3 17h7a2.2 2.2 0 1 1-2.2 2.2" fill="none" stroke="' + UIC.regenIcon + '" stroke-width="1.8" stroke-linecap="round"/>' : r >= 1 ? cloud + (wxWord(r, tx) === 'Schnee' ? flocken : drops) : r >= 0.2 || tx < 8 ? sun + cloud : sun) + '</svg>'; };
const fcStrip = (d) => {
  if (d !== tod() || d > 358) return '';
  const real = WX.real && WX.fcTo > d, part = real && WX.fcTo < d + 7; let h = '<h3>' + (real ? 'Wetterbericht ' + locNow().n + (part ? ' bis ' + fmt(WX.fcTo) + ', danach Modellwetter' : '') : 'Aussicht (Modellwetter)') + '</h3><div class="fc" role="list">';
  for (let q = d + 1; q <= d + 7; q++) { const r = WX.rain[q], tx = Math.round(WX.tmax[q]), tn = Math.round(WX.tmin[q]); h += '<div role="listitem" aria-label="' + wdOf(st.year, q) + ' ' + fmt(q) + ': ' + fmtDeg(tx) + ' bis ' + fmtDeg(tn) + ' Grad, ' + r.toFixed(0) + ' mm ' + wxWord(r, tx) + (REG.wind && WX.wind && WX.wind[q] ? ', ' + REG.wind.n : '') + '"><b>' + wdOf(st.year, q) + '</b>' + wxIcon(r, tx, REG.wind && WX.wind && WX.wind[q]) + fmtDeg(tx) + '°<br><span class="' + (tn <= 0 ? 'fr' : 'rn') + '">' + fmtDeg(tn) + '°</span>' + (r >= 1 ? '<br><span class="rn">' + Math.round(r) + ' mm</span>' : '') + '</div>'; }
  return h + '</div>' + (real ? '' : '<div class="note" style="margin-top:-4px">Echtes Wetter und Wetterbericht lädst du in „Menü & Einstellungen“ unter „Echtes Wetter“.</div>');
};
const planBooksHtml = (d) => {
  const vn = typeof vbYear === 'function' ? vbYear(st.year).length : 0, vt = REG.birds ? REG.birds.length : 0;
  const sn = Object.keys(st.seeds || {}).length, gn = Object.keys(st.goals || {}).length, gt = typeof GOALS !== 'undefined' ? GOALS.length : 0;
  const rn = Object.keys(st.rcp || {}).length, rt = typeof RCP !== 'undefined' ? RCP.length : 0;
  const jn = typeof JOUR !== 'undefined' ? JOUR.filter((j) => j.y === st.year).length : 0;
  const sOpen = typeof sillNow === 'function' ? sillNow(d).length : 0;
  return '<h3>Sammlung & Planung</h3><div class="bookGrid">'
    + '<button class="bookCard" data-act="nbuch"><b>Gartenbuch</b><span>' + vn + '/' + vt + ' Vögel · ' + sn + ' Samen</span><em>' + gn + '/' + gt + ' Ziele · ' + rn + '/' + rt + ' Rezepte</em></button>'
    + '<button class="bookCard" data-act="jour"><b>Tagebuch</b><span>Ernte & Arbeit eintragen</span><em>' + jn + ' Einträge ' + jahrT(st.year) + '</em></button>'
    + '<button class="bookCard" data-act="rot"><b>Fruchtfolge</b><span>Plan fürs nächste Jahr</span></button>'
    + '<button class="bookCard" data-act="shop"><b>' + LISTEN + '</b><span>Saatgut & Bedarf</span></button>'
    + '<button class="bookCard" data-act="sill"><b>' + ANZ.n + '</b><span>' + (ANZ.wuerfel ? 'Jungpflanzen' : 'Vorkultur in Töpfen') + '</span><em>' + (sOpen ? sOpen + ' aktiv' : 'Ansehen') + '</em></button>'
    + '<button class="bookCard" data-act="export"><b>Exportieren</b><span>Druck, CSV & Kalender</span></button>'
    + '</div>'
    + '<div class="btnrow"><button class="btn ghost" data-act="coll">Samensammlung und Ziele</button></div>';
};
// Wo eine Aufgabe zu tun ist: Fensterbank, Baum, Beete oder Garten
const aufgWo = (t) => (t.pre ? ANZ.n : t.tr && treeById(t.tr) ? treeShort(treeById(t.tr)) : t.bs && t.bs.length > 1 ? t.bs.map(beetN).join(', ') : t.b < 0 ? 'Garten' : beetN(BEDS[t.b]));
const renderGarden = (d) => {
  const tb = st.sideTab || 'heute';
  let h = '<div class="kicker">' + season(d) + ' ' + jahrT(st.year) + ' · ' + BEDS.length + ' Beete · ' + AREA.toFixed(1).replace('.', ',') + ' m²</div>';
  if (st.gedit) return h + '<h2>' + esc(GARD.name || 'Unser Garten') + '</h2>' + gardenEditor();
  if (tb === 'buecher') return h + planBooksHtml(d);
  if (tb === 'garten') {
    h += '<button class="bauBtn" data-act="bauen"><span>Bauen & Gestalten<small>Beete, Bäume, Teich, ' + (GIBT.hecken ? 'Hecke, ' : '') + SHN().n + ' & Deko</small></span>' + zeichen('winkelR', { g: 20 }) + '</button>';
    h += '<div style="display:flex;flex-direction:column;gap:8px">';
    h += treeRows(d);
    h += waldKarten(d);
    if (baumArten().length) h += '<button class="btn ghost" data-act="addTree">+ Obstbaum pflanzen' + (treePlantTime(d) ? ' (jetzt ist Pflanzzeit)' : '') + '</button>';
    BEDS.forEach((b) => {
      const cr = cropsIn(b.cells, d), lt = b.cells.reduce((s, c) => s + c.rl[dI(d)], 0) / b.cells.length;
      h += '<button class="bedRow" data-act="bed" data-bed="' + b.n + '"><b>' + beetN(b) + '</b><span class="crops">' + (cr.length ? cr.map(([n, col]) => '<span><i style="background:' + col + '"></i>' + n + '</span>').join('') : 'gerade leer') + '</span><span class="yl">' + (d === tod() ? 'Ernte bis heute ' : 'Ernte bis ' + fmt(d) + (isFut(d) ? ' (Prognose) ' : ' ')) + kg(bandAt(b.cells, d)[1]) + ' kg'
        + (st.sun ? ' · Licht ' + pct(lt) + ' der freien Sonne' : '') + (st.soil ? ' · Boden Ø ' + (b.cells.reduce((s2, c) => s2 + nAt(c, d), 0) / b.cells.length).toFixed(1).replace('.', ',') + ' g N/m²' : '') + (st.water ? ' · Feuchte Ø ' + pct(b.cells.reduce((s2, c) => s2 + wAt(c, d), 0) / b.cells.length) : '') + '</span></button>';
    });
    h += '</div>';
    if (GIBT.wasser) { const dd = dI(d), tank = SIM.tank[dd], used = SIM.tap[dd] + SIM.from[dd], from = SIM.from[dd]; let rs = 0; for (let q = NSTART; q <= dd; q++) rs += WX.rain[q];
      h += '<div class="water"><b>Wasser</b>' + (!GIBT.speicher ? '' : '<div>' + regLbl('tank', 'Regentonne') + ' ' + Math.round(tank) + ' von ' + TANK + ' l' + (SIM.cap[dd] < TANK ? ', gerissen: hält nur ' + Math.round(SIM.cap[dd]) + ' l' : '') + '</div><div class="tankbar"><i style="width:' + Math.round(tank / TANK * 100) + '%"></i></div>')
        + mj('<div class="note" style="margin:0">Seit März ') + Math.round(rs) + ' mm Regen. Gegossen ' + Math.round(used) + ' l: ' + (kanalQ() ? '' : Math.round(from) + ' l Regenwasser aus der Tonne, ') + Math.round(SIM.tap[dd]) + ' l ' + zweitW() + '.' + (SIM.beck ? ' Im offenen Becken stehen ' + Math.round(SIM.beck[dd]) + ' von ' + beckenQ().becken.kap + ' l.' : '') + (isFut(dd) ? (WX.real && dd <= WX.realTo ? ' (Wetterdaten)' : ' (Klimamittel)') : '') + '</div>'
        + (GIBT.speicher && dryDays(dd) ? '<div class="note" style="margin:0">' + SPN() + ' war dieses Jahr an ' + dryDays(dd) + ' Tagen leer.</div>' : '')
        + '<button class="switch" data-act="autoW" aria-pressed="' + autoWater + '"><span>Automatisch gießen, wenn ein Beet unter 40 % fällt</span><i></i></button>'
        + (tankMass().frei || !GIBT.speicher ? '' : '<button class="btn ghost" data-act="tank2">' + (GARD.tank2 ? 'Zweite Tonne wieder abbauen' : 'Zweite Regentonne anschließen (+' + (REG.waterCap && !tankMass().kap ? Math.round(REG.waterCap / 2) : tankMass().kap || TANK1) + ' l)') + '</button>') + (GIBT.speicher ? '<button class="btn ghost" data-act="tankArt">Anderer Regenspeicher</button>' : '') + (wasserAlle().some((k) => k !== 'tonne2') ? '<button class="btn ghost" data-act="wasserRat">Mehr Wasser: Ausbauten</button>' : '') + '</div>'; }
    h += healthCard(d);
    h += faunaCard(d);
    h += winterCard(d);
    h += harvestCard(cells, 'Garten');
    if (st.water) h += '<div class="note">Hochbeete trocknen am schnellsten aus: wenig Speicher, warme Seitenwände. Mulch bremst die Verdunstung.' + ok('plausibel') + '</div>';
    if (st.soil) h += '<div class="note">Stickstoff ist knapp, wo Starkzehrer (Tomate, Kürbis, Kohl, Lauch) dicht stehen. Bohnen geben nach der Ernte Stickstoff ab, Phacelia hält ihn über den Winter im Beet.' + ok('belegt') + '</div>';
    if (st.sun) h += '<div class="note">Licht zählt für den Ertrag: Unter etwa drei Viertel der freien Sonne verlieren Tomate und Kürbis deutlich, Salat und Feldsalat kaum (Rechnung für ' + locNow().n + ', ' + locNow().lat.toFixed(1).replace('.', ',') + '° N).' + ok('plausibel') + '</div>';
    if (GIBT.kompost) { const hp = SIM.heap, dd2 = dI(d); h += actRow('Komposthaufen', Math.round(hp.mat[dd2]) + ' l reifer Kompost, ' + Math.round(hp.raw[dd2]) + ' l rotten noch. ' + heapStand(d)[1] + ' ' + heapWerte(d) + '. Am besten rottet es halb grün, halb braun, feucht wie ein ausgedrückter Schwamm und mit Luft.' + (hp.buy > 0 ? ' Für die Kompostgaben dieses Jahr fehlen ' + Math.round(hp.buy) + ' l, die zugekauft werden.' : '') + ok('plausibel'), 'turnheap', heapNeu('turn', dd2) ? 'Umsetzen' : 'Umgesetzt', null, !heapNeu('turn', dd2)) + ['braun', 'kwasser'].map((t) => actRow(HEAPTXT[t][0], t === 'braun' ? KP.braunL + ' l Häcksel, Stroh oder Karton gegen Nässe und Geruch.' : KP.wasserL + ' l aus dem Regenspeicher, wenn er zu trocken ist.', 'heap_' + t, heapNeu(t, dd2) ? (t === 'braun' ? 'Zugeben' : 'Gießen') : 'Erledigt', null, !heapNeu(t, dd2))).join(''); }
    { const sn = sillNow(d), soon = preGroups().filter((o) => o.s > d && o.s <= d + 14); if (sn.length || soon.length) h += actRow(ANZ.n, (sn.length ? sn.map((o) => o.n + ' × ' + nmK(o.k)).join(', ') + ' in ' + ANZ.stueck[2] : '') + (soon.length ? (sn.length ? '. Bald: ' : 'Bald säen: ') + soon.map((o) => nmK(o.k) + ' ab ' + fmt(o.s)).join(', ') : '') + '.', 'sill', 'Ansehen'); }
    h += '<div class="note">Ziehen dreht und kippt, Mausrad oder zwei Finger zoomen. Ein Beet antippen geht hinein.</div>';
    return h;
  }
  // Tab „Aufgaben“ (Standard): Aufgaben + Wetterbericht + Jahresabschluss
  const tasks = tasksAt(d);
  h += '<h3>Aufgaben diese Woche</h3>' + (tasks.length ? '<ul class="tasks">' + tasks.map((t) => '<li' + (t.done ? ' class="done"' : '') + '><span class="czIco">' + moodSVG(czTaskOf(t).icon, 30) + '</span><div><span>' + t.t + '</span><small>' + (t.n && !t.done ? '<b class="eilt">eilt</b> · ' : '') + esc(aufgWo(t)) + (t.e != null && t.e < 366 && t.e >= d ? ' · bis ' + fmt(t.e) : '') + '</small></div><button class="tick" data-act="taskDone" data-k="' + esc(t.key) + '" data-t="' + esc(t.t) + '" data-b="' + (t.bs ? t.bs.join(',') : t.b >= 0 && BEDS[t.b] ? BEDS[t.b].id : '') + '" data-a="' + (t.act || '') + '" data-tr="' + (t.tr || '') + '" aria-pressed="' + t.done + '" aria-label="' + (t.done ? 'Erledigt, zurücknehmen: ' : 'Als erledigt abhaken: ') + esc(t.t) + '"></button></li>').join('') + '</ul>' : '<div class="note">Nichts Dringendes. Zeit für eine Tasse Tee im Garten.</div>');
  // Dieselben Handgriffe wie in Gärtnern (B3): die Stufen unterscheiden sich in der Tiefe, nicht darin, was geht
  h += '<div class="btnrow"><button class="btn ghost" data-act="czRund"' + (rgList(d).length ? '' : ' disabled') + '>Alles pflegen</button><button class="btn ghost" data-act="czWish">Wünsche</button>' + (hasLawn() ? '<button class="btn ghost" data-act="czMow">' + WTXT().tun + '</button>' : '') + '</div>';
  h += fcStrip(d);
  if (d >= seas('jahrAbschlussVon')) h += actRow('Gartenjahr abschließen', 'Bilanz ziehen und das Jahr ' + jahrT(st.year + 1) + ' planen. Der Boden merkt sich Stickstoff und Fruchtfolge.', 'nextYear', 'Nächstes Jahr');
  return h;
};
// Gesundheit: Krautfäule-Wetter, Schnecken, Igel
const healthCard = (d) => {
  const dd = dI(d), kp = SIM.kp[dd], sp = SIM.sp[dd];
  const blight = cells.filter((c) => c.hs[dd] > 0.02), slugs = cells.filter((c) => c.sd[dd] > 0.08 && phaseOf(c, d));
  if (!st.health && kp < 1.6 && sp < 1.6 && !blight.length && !slugs.length && !BEDS.some((b) => b._ap && b._ap[dd] > 0.3)) return '';
  let h = '<div class="water health"><b>Gesundheit</b>';
  h += '<div class="meter"><span>Krautfäule-Wetter</span><i><u style="width:' + Math.min(100, kp / 2 * 100) + '%;background:' + hCol(Math.min(0.9, kp / 2.2)) + '"></u></i><em>' + (kp > 1.4 ? 'Hutton-Periode' : kp > 0.9 ? 'mittel' : 'gering') + '</em></div>';
  { const ap = Math.max(...BEDS.map((b) => (b._ap ? b._ap[dd] : 0))), ld = Math.max(...BEDS.map((b) => (b._ld ? b._ld[dd] : 0)));
    h += '<div class="meter"><span>Blattläuse</span><i><u style="width:' + Math.round(ap * 100) + '%;background:' + hCol(Math.min(0.9, ap)) + '"></u></i><em>' + (ap > 0.45 ? 'viele' : ap > 0.15 ? 'einige' : 'wenige') + '</em></div>';
    h += '<div class="meter"><span>Nützlinge</span><i><u style="width:' + Math.round(ld * 100) + '%;background:var(--ok)"></u></i><em>' + (ld > 0.3 ? 'viele' : ld > 0.1 ? 'einige' : 'wenige') + '</em></div>';
    if (ap > 0.15) h += '<div class="note" style="margin:0"><strong>Blattläuse</strong> mögen warmes, trockenes Wetter; Starkregen spült sie ab. Marienkäfer, Schwebfliegen und Florfliegen kommen mit etwas Verzug, Blühpflanzen wie Ringelblume und Phacelia locken sie an.' + ok('belegt') + '</div>'; }
  h += '<div class="meter"><span>Schnecken</span><i><u style="width:' + Math.min(100, sp / 3.5 * 100) + '%;background:' + hCol(Math.min(0.9, sp / 4)) + '"></u></i><em>' + (sp > 2.4 ? 'viele' : sp > 1.2 ? 'einige' : 'wenige') + '</em></div>';
  if (blight.length) h += '<div class="note" style="margin:0"><strong>Krautfäule</strong> an ' + blight.length + ' Pflanzen (' + [...new Set(blight.map((c) => nmK(phaseOf(c, d) ? phaseOf(c, d).k : c.ch)))].join(', ') + '). Pilzsporen keimen bei nassen Blättern und 15–25 °C.' + ok('belegt') + '</div>';
  h += '<div class="note" style="margin:0">' + (st.hedgehog ? fauna('schnecke').a + ' ' + fauna('schnecke').n + ' wohnt ' + (hogHome() || { t: 'im Garten' }).t + ' und frisst nachts Schnecken.' + ok('plausibel') : GARD.pile ? 'Der Laubhaufen liegt bereit. Vielleicht zieht im Frühjahr ' + fauna('schnecke').a.toLowerCase() + ' ' + fauna('schnecke').n + ' ein.' : hogHedge() ? 'Unter der Wildhecke liegt genug Laub: Vielleicht überwintert dort bald ' + fauna('schnecke').a.toLowerCase() + ' ' + fauna('schnecke').n + '.' : !GIBT.igel ? 'Schnecken kommen mit Erde und Pflanzen herein. Such sie abends unter Töpfen und Brettern.' : 'Eine Wildhecke oder ein Laubhaufen in einer ruhigen Ecke lädt ' + fauna('schnecke').pl + ' ein, die Schnecken fressen.') + '</div>';
  if (GIBT.igel && !GARD.pile) h += '<button class="btn ghost" data-act="pile">Laubhaufen anlegen</button>';
  return h + '</div>';
};
// Winterfest: was im Herbst für den Winter zu tun ist, abgehakt aus Garten und Eingriffen
const winterList = (d) => {
  const need = BEDS.filter((b) => bedKann(b, 'cover') && (actsOf('cover', b.id, st.year).length || b.cells.filter((c) => !phaseOf(c, d) && !c.mulch).length >= b.cells.length / 2)), cov = need.filter((b) => actsOf('cover', b.id, st.year).length).length;
  return [GIBT.igel && ['Laubhaufen für den Igel', !!GARD.pile, 'Igel überwintern darin und fressen im Frühjahr Schnecken'], GIBT.futterhaus && ['Futterhaus aufgehängt', !!GARD.feeder, mj('von November bis März füllen')],
    GIBT.speicher && !GEL.innen && [regLbl('tank', 'Regentonne') + ' geleert', actsOf('empty', 'tonne', st.year).length > 0, 'gefrierendes Wasser sprengt die Wand'], ['Leere Beete abgedeckt', !need.length || cov === need.length, need.length ? cov + ' von ' + need.length + ' Beeten, das hält Stickstoff im Boden' : 'überall wächst etwas oder liegt Mulch']].filter(Boolean);
};
const winterCard = (d) => {
  if (d < seas('winterfestVon')) return '';
  const l = winterList(d), ok = l.filter((x) => x[1]).length;
  return '<div class="water winter"><b>Winterfest · ' + ok + ' von ' + l.length + '</b><ul class="czQ ch">' + l.map(([t, y, s]) => '<li class="' + (y ? 'yes' : '') + '"><i></i><div><b>' + t + '</b><span>' + s + '</span></div></li>').join('') + '</ul></div>';
};
// an wie vielen Tagen seit März die Tonne leer war (dann kam das Gießwasser aus der Leitung)
const dryDays = (dd) => { let n = 0; for (let q = NSTART; q <= dd; q++) if (SIM.tank[q] < 8 && q < seas('giessBis')) n++; return n; };
// Tiere im Garten: was sie tun und was man für sie tun kann
const faunaCard = (d) => {
  const dd = dI(d), cv = catDays().v[dd], digs = SIM.cat ? SIM.cat.filter((e) => !e.own && e.d <= d) : [], poo = catPoops(d);
  let h = '<div class="water"><b>Tiere im Garten</b>';
  if (GIBT.katzen) h += '<div class="note" style="margin:0"><strong>Nachbarskatze</strong> · ' + (cv ? 'ist heute zu Besuch. ' : '') + (digs.length ? 'Hat dieses Jahr ' + digs.length + '-mal in offener Erde gescharrt' + (poo.length ? (poo.length > 1 ? ', ' + poo.length + ' Haufen liegen noch' : ', ein Haufen liegt noch') : '') + '. ' : '') + 'Frische Saat und abgeerntete Felder ohne Mulch sind ihr Katzenklo; Zweige zwischen den Reihen halten sie fern. Katzenkot gehört nicht ans Gemüse (Toxoplasmose).' + ok('plausibel') + '</div>';
  if (GIBT.nest) h += '<div class="note" style="margin:0"><strong>' + rolePl('laus') + '</strong> · ' + (titsOn() ? (d >= seas('brutVon') && d <= seas('brutBis') ? 'Ein Paar füttert gerade Junge im Nistkasten, auch mit Blattläusen und Raupen.' : 'Wohnen im Nistkasten, im Frühjahr brüten sie.') : GARD.nest ? 'Der Nistkasten hängt. ' + rolePl('laus') + mj(' suchen im März und April nach Höhlen, im nächsten Frühjahr ziehen sie ein.') : 'Ein Nistkasten am Baum lädt ' + rolePl('laus') + ' ein. Ihre Jungen fressen viele Raupen und Blattläuse.') + ok('plausibel') + '</div>';
  if (REG.wild) { const v = (SIM.boar || []).filter((e) => e.d <= d).pop(); h += '<div class="note" style="margin:0"><strong>' + REG.wild.n + '</strong> · ' + (GARD.zaun ? wildArt().haelt : (v ? 'Zuletzt am ' + fmt(v.d) + ': ' + (v.ab ? (wildArt().katze ? 'Die Katze war schneller. ' : 'Der Hund war schneller. ') : v.dig.length ? 'In ' + beetQ(v.dig[0].b) + ' ' + wildArt().war + '. ' : 'Nur vorbeigeschaut. ') : REG.wild.t + ' ') + wildArt().hilft) + ok('plausibel') + '</div>'; }
  { const pK = [...new Set(cells.flatMap((c) => c.plan.map((p) => p.k)).filter((k) => POLL[k]))].slice(0, 3).map(nmK),
      wildB = cells.filter((c) => { const p = phaseOf(c, d); return p && insectary(p, d); }).length;
    h += '<div class="note" style="margin:0"><strong>Bienen und Hummeln</strong> · bestäuben ' + (pK.length ? listK(pK) : 'Blüten und Fruchtgemüse') + '. Hummeln fliegen schon ab etwa 8 °C' + (gabEs('nutz:biene') ? ', Honigbienen ab gut 12 °C.' : '. Honigbienen gibt es hier noch nicht.') + (wildB >= 2 ? ' Deine Blühpflanzen und wilden Ecken locken gerade spürbar mehr Bestäuber an.' : '') + ok('belegt') + '</div>'; }
  { const n = vbYear(st.year).length, gs = guestsOf(Math.floor(d)).map((k) => birdOf(k).n);
    h += '<div class="note" style="margin:0"><strong>Vögel</strong> · ' + n + ' von ' + REG.birds.length + ' Arten dieses Jahr im Vogelbuch, ' + vbPts(st.year) + ' Punkte. ' + (gs.length ? 'Heute zu Gast: ' + gs.join(', ') + '. ' : '')
      + (GARD.feeder ? (feedFull(d) ? 'Das Futterhaus ist gefüllt.' : feedSeason(d) ? 'Das Futterhaus ist leer.' : mj('Gefüttert wird von November bis März.')) : GIBT.futterhaus ? 'Ein Futterhaus lockt im Winter mehr Arten an.' : '') + '</div>'; }
  h += '<div class="btnrow" style="margin:0">' + (GARD.nest || !GIBT.nest ? '' : '<button class="btn ghost" data-act="nest">Nistkasten aufhängen</button>') + '<button class="btn ghost" data-act="vbook">Vogelbuch</button>'
    + (!GARD.feeder ? (GIBT.futterhaus ? '<button class="btn ghost" data-act="feeder">Futterhaus aufhängen</button>' : '') : feedSeason(d) && !feedFull(d) ? '<button class="btn ghost" data-act="feed">Futter nachfüllen</button>' : '') + '</div>';
  return h + '</div>';
};
const nTiles = (c, d, p) => {
  const k = p.k, s = stressAt(c, d, 7), v = nAt(c, d), sw = wstressAt(c, d, 3), wf = wAt(c, d), sl = lstressAt(c, d), hv = c.hs[dI(d)], dm2 = c.sd[dI(d)], warn = (x) => (x ? ' style="color:var(--eilt)"' : '');
  return '<div class="m"><span>Stickstoff gedeckt</span><b' + warn(!LEGUM[k] && s < 0.72) + '>' + (LEGUM[k] ? 'bindet selbst' : pct(s)) + '</b></div><div class="m"><span>Boden-N hier</span><b>' + v.toFixed(1).replace('.', ',') + ' g/m²</b></div>'
    + '<div class="m"><span>Wasser gedeckt</span><b' + warn(sw < 0.6) + '>' + pct(sw) + '</b></div><div class="m"><span>Bodenfeuchte</span><b>' + pct(wf) + '</b></div>'
    + '<div class="m"><span>Licht gedeckt</span><b' + warn(sl < 0.85) + '>' + pct(sl) + '</b></div><div class="m"><span>Gesundheit</span><b' + warn(hv > 0.1 || dm2 > 0.2) + '>' + (hv > 0.02 ? 'Krautfäule ' + pct(hv) : dm2 > 0.05 ? 'Fraß ' + pct(dm2) : 'gesund') + '</b></div>';
};
const nNote = (c, d, p) => {
  const k = p.k, pi = c.plan.indexOf(p), yf = c.yf[pi], sp = SPREAD[k] != null ? SPREAD[k] : 0.12;
  const share = [...new Set(c.nb.filter(([o]) => phaseOf(o, d)).map(([o]) => nmK(phaseOf(o, d).k)))];
  let t = '';
  if (YLD[k]) { const why = yieldWhy(c, pi); t += '<details class="warumC"><summary>Warum? <b>' + pct(yf) + '</b> vom möglichen Ertrag</summary><div>' + why + '.' + ok('Modell') + '</div></details> '; }
  { const y = c.ys && c.ys[pi]; if (SPC[k] && y && y.room != null) t += '<strong>Platz:</strong> ' + (y.room * SPC[k]).toFixed(1).replace('.', ',') + ' von ' + SPC[k] + ' Feldern, ' + nmK(k) + ' braucht ' + SPCT[k] + (y.room < 0.85 ? '. Freie oder niedrig bepflanzte Nachbarfelder geben ihr Raum' : '') + '.' + ok('plausibel') + ' '; }
  if (BIRDL[k]) { const y = c.ys && c.ys[pi], lo = y && y.bi != null ? 1 - y.bi : 0; t += '<strong>' + rolePl('beere') + ':</strong> holen ohne Schutz ' + (BIRDL[k] < 0.15 ? 'ein paar der reifen Beeren' : 'etwa ein Viertel der reifen Beeren') + (c.b.net ? '; das Netz hält sie ab' : GARD.scare && scareEff(c.x, c.z, Math.floor(d)) > 0.05 ? '; die Vogelscheuche schreckt sie noch ab' : '') + '. Hier: ' + pct(lo) + ' Verlust.' + ok('plausibel') + ' '; }
  if (POLL[k]) t += (k === 'Q' || k === 'U' || k === 'Y' || k === 'W' ? (k === 'W' ? 'Melonen' : k === 'Q' ? 'Kürbis' : k === 'U' ? 'Gurken' : 'Zucchini') + 'blüten sind nur einen Vormittag offen und brauchen Hummeln oder Bienen.' : 'Gut bestäubte Erdbeeren werden größer und gleichmäßiger.') + ' Bestäuber fliegen bei Wärme und ohne Regen; Ringelblume, Phacelia und Basilikum locken mehr davon an.' + ok('belegt') + ' ';
  if (LEGUM[k]) t += 'Knöllchenbakterien binden Luftstickstoff. Nach der Ernte bleiben Wurzeln und Blätter mit etwa 25 kg N/ha im Beet.' + ok('belegt');
  else if (share.length) t += 'Teilt Wurzelraum mit ' + share.join(', ') + (sp >= 0.3 ? '; reicht weit in die Nachbarfelder.' : '.');
  const rl = c.rl[dI(d)]; if (rl < 0.7) t += ' Bekommt heute ' + pct(rl) + ' der freien Sonne' + (treeShades(c, d) ? ', der Baum beschattet.' : ', Nachbarpflanzen beschatten.');
  const rt = rotOf(c, k, st.year); if (rt[1]) t += ' <span style="color:var(--eilt)">' + rt[1] + '.</span>';
  return t ? '<div class="note">' + t + '</div>' : '';
};
const treeShades = (c, d) => { const sun = sunSamples(Math.round(d / 10) * 10 || 70); return treeAt(d).some(([x, z, cyT, r]) => r > 0 && sun.some(([, , sx, sy, sz]) => { const cx = x - c.x, cy = cyT - c.h, cz = z - c.z, t = cx * sx + cy * sy + cz * sz; return t > 0 && cx * cx + cy * cy + cz * cz - t * t < r * r; })); };
const actRow = (title, txt, act, btn, col, pressed) => '<div class="act" style="background:var(--soft)"><p><strong>' + title + '</strong> · ' + txt + '</p><button class="btn' + (pressed != null ? ' tog' : '') + '" data-act="' + act + '"' + (col ? ' style="background:' + col + '"' : '') + (pressed != null ? ' aria-pressed="' + pressed + '"' : '') + '>' + btn + '</button></div>';
// Frost in den nächsten Nächten, wenn junge empfindliche Pflanzen im Beet stehen (mit echtem Wetter nur so weit, wie der Wetterbericht reicht)
const frostHorizon = (d) => (WX.real ? Math.max(0, Math.min(10, (WX.fcTo || WX.realTo) - d)) : 10);
const frostAhead = (b, d) => { const h = frostHorizon(d); for (let q = Math.max(1, d); q <= Math.min(365, d + h); q++) { if (WX.tmin[q] + mauerWarm(b) + hNacht(b, q) >= 0.5 || q > frostSplit()) continue; if (b.cells.some((c) => { const p = phaseOf(c, q); return p && (FROSTK[p.k] || 0) >= 0.5; })) return [q, WX.tmin[q]]; } return null; };
const fleeceOnAt = (b, d) => actsOf('fleece', b.id, st.year).some((e) => d >= e.d && d - e.d < 5);
// Sturm angesagt (WX.storm, nur an Standorten mit Taifunen): erster Sturmtag in den nächsten Tagen, wenn hohe Kulturen im Beet stehen
const stormAhead = (b, d) => { if (!WX.storm) return 0; const h = frostHorizon(d); for (let q = Math.max(1, d); q <= Math.min(365, d + h); q++) { if (WX.storm[q] && !hDicht(b, q) && b.cells.some((c) => { const p = phaseOf(c, q); return p && STORMK[p.k]; })) return q; } return 0; };
const tieOnAt = (b, d) => actsOf('tie', b.id, st.year).some((e) => d >= e.d && d - e.d < 5);
// Maßnahme in einer kurzen Zeile: Name und Knopf, die Erklärung zum Aufklappen; „Termin“ führt zu Schritt 3 (82c-planen.js)
const massRow = (P, title, txt, act, btn, col, pressed) => '<div class="act plM"><div><strong>' + title + '</strong>' + plAuf(P, 'm' + act, 'Was bringt das?', '<div class="note">' + txt + '</div>') + '</div>' + (PLMASS[act] ? '<button class="mini" data-act="plM" data-m="' + act + '">Termin</button>' : '') + '<button class="btn' + (pressed != null ? ' tog' : '') + '" data-act="' + act + '"' + (col ? ' style="background:' + col + '"' : '') + (pressed != null ? ' aria-pressed="' + pressed + '"' : '') + '>' + btn + '</button></div>';
const actionsBox = (b, d, P) => {
  const nm = { comp: DW.n, water: 'Gießen', leaf: 'Blätter entfernt', slug: 'Schnecken gesammelt', fleece: VLIES, tie: 'Angebunden', spray: 'Blattläuse abgespritzt', rute: 'Beeren geschnitten', jauche: 'Jauche gegossen', wurm: 'Wurmhumus', hauf: 'Gelüftet', hzu: 'Zugemacht', turn: 'Kompost umgesetzt', poop: 'Katzenhaufen weg', weed: 'Gejätet' };
  const lst = ACTS.filter((e) => e.b === b.id && (e.y || Y0) === st.year).sort((x, y) => x.d - y.d);
  const when = d === tod() ? 'heute' : 'am ' + fmt(d), lit = Math.round(10 * b.w * b.d);
  const hasT = b.cells.some((c) => c.plan.some((p) => p.k === 'T')), sick = b.cells.some((c) => c.hs[dI(d)] > 0.02 && phaseOf(c, d) && phaseOf(c, d).k === 'T');
  let h = '<h3>Für ' + beetQ(b.id) + ', ' + when + '</h3><div class="note">Der große Knopf wirkt sofort, „Termin“ trägt es für später ein.</div>';
  const fa = frostAhead(b, d);
  if (fa || fleeceOnAt(b, d)) h += massRow(P, VLIES + ' auflegen', (fa ? 'Frost bis ' + fa[1].toFixed(0).replace('-', '−') + ' °C in der Nacht zum ' + fmt(fa[0]) + ' erwartet. ' : 'Liegt gerade. ') + VLIES + ' hält etwa 2,5 Grad ab und bleibt fünf Nächte liegen.' + ok('belegt'), 'fleece', fleeceOnAt(b, d) ? 'Liegt' : 'Auflegen', UIC.vlies);
  { const w = windBald(d); if (w) { const s = windSchutz(b, w); h += '<div class="note"><b>' + REG.wind.n + (w > Math.floor(d) ? ' ab ' + fmt(w) : ' heute') + '.</b> ' + (b._hd ? 'Unter Glas weht nichts.' : s >= 0.5 ? (mauerW(b) > 0 && REG.wind.aus === 'N' ? 'Die Mauer' : 'Die Hecke') + ' hält den Wind ab, das Beet trocknet kaum schneller.' : 'Das Beet liegt offen und trocknet schneller aus. Eine Hecke im ' + HSIDE[REG.wind.aus] + ' hält den Wind ab.') + '</div>'; } }
  { const sa = stormAhead(b, d); if (sa || tieOnAt(b, d)) h += massRow(P, 'Anbinden', (sa ? 'Sturm am ' + fmt(sa) + ' angesagt. ' : 'Ist angebunden. ') + 'Mit Schnur an Stäben festgebunden, brechen Tomaten, Bohnen und Gurken viel seltener.' + ok('plausibel'), 'tie', tieOnAt(b, d) ? 'Angebunden' : 'Anbinden', UIC.vlies, tieOnAt(b, d)); }
  if (DUENGER && bedKann(b, 'comp')) h += massRow(P, DW.geben, (REG.schlamm ? REG.schlamm.beet + ' l/m² (' + Math.round(compNeed(b)) + ' l, am Ufer liegen ' + Math.round(heapLeft(d)) + ' l)' : 'Etwa 3 l/m² (' + Math.round(3 * b.w * b.d) + ' l vom Haufen, dort ' + (SIM.heap ? Math.round(SIM.heap.mat[dI(d)]) : 0) + ' l reif)') + ', in zwei Monaten werden rund 60 kg N/ha pflanzenverfügbar.', 'comp', hasAct('comp', b.id, d) ? DW.liegt : heapLeft(d) < compNeed(b) ? DW.leer : 'Düngen', null, hasAct('comp', b.id, d));
  if (GIBT.wasser && bedKann(b, 'water')) h += massRow(P, 'Gießen', '10 l/m², für dieses Beet ' + lit + ' l. ' + (hoseTap() ? 'Der Schlauch hängt am Wasserhahn: Leitungswasser.' : !GIBT.speicher ? (kanalQ() ? 'Mit der Schale aus dem Kanal' : bachQ() ? 'Aus dem Bach' : 'Aus der Leitung') + '.' : 'Erst aus der Regentonne, dann ' + (regCan('tap') ? zweitW() : 'nichts mehr: Wenn sie leer ist, ist sie leer') + '.'), 'water', hasAct('water', b.id, d) ? 'Gegossen' : 'Gießen', UIC.wasser, hasAct('water', b.id, d));
  if (bedKann(b, 'weed') && (ukZeit(d, b) || ukBeet(b, d) > 0.12)) h += massRow(P, 'Jäten', ukSatz(b, d) + 'Es nimmt Wasser und Stickstoff und überwächst vor allem junge Pflanzen.' + ok('belegt'), 'weed', hasAct('weed', b.id, d) ? 'Gejätet' : 'Jäten', UIC.kulturKurz, hasAct('weed', b.id, d));
  if (b.form) h += massRow(P, FORM[b.form.k].n, formZeile(b), 'form', 'Ansehen', UIC.erde);
  if (!b.form && bedLeer(b, d)) h += massRow(P, 'Beetform', 'Hügelbeet, Kräuterspirale, Schlüssellochbeet oder die drei Schwestern auf diesem leeren Beet.', 'form', 'Aussuchen', UIC.erde);
  h += thZeilen(P, b, d);
  if (!(THAUS && b.huelle && b.huelle.raum) && (b.huelle || zeitListe('huelle:', Object.keys(HUELLE)).length)) h += massRow(P, b.huelle ? hName(b.huelle.k) : 'Unter Glas und Folie', b.huelle ? hLage(b, d) : 'Frühbeet, Folientunnel oder Gewächshaus: früher säen, länger ernten, trockene Blätter. Dafür gießen und lüften.' + ok('belegt'), 'huelle', b.huelle ? 'Ansehen' : 'Aussuchen', UIC.dach);
  if (hasT && (b.roof || !b.huelle)) h += massRow(P, 'Regendach über den Tomaten', 'Hält die Blätter trocken, Krautfäule bricht viel seltener aus.' + ok('belegt'), 'roof', b.roof ? 'Dach steht' : 'Aufstellen', null, b.roof);
  if (sick) h += massRow(P, 'Kranke Blätter abzupfen', 'Bremst die Ausbreitung der Krautfäule, heilt aber nicht.' + ok('plausibel'), 'leaf', 'Abzupfen', UIC.erde);
  if (bedKann(b, 'collar')) h += massRow(P, 'Schneckenkragen', 'Ringe aus Kunststoff um Jungpflanzen, schützen etwa vier Fünftel.' + ok('plausibel'), 'collar', b.collar ? 'Liegen' : 'Setzen', null, b.collar);
  if (b._ap && b._ap[dI(d)] > 0.2) h += massRow(P, 'Blattläuse abspritzen', 'Mit scharfem Wasserstrahl, wirft rund zwei Drittel ab. Marienkäfer ' + (b._ld[dI(d)] > 0.2 ? 'sind schon da und fressen mit.' : 'kommen erst, wenn genug Läuse da sind.') + ok('plausibel'), 'spray', 'Abspritzen', UIC.wasser);
  { const poo = catPoops(d).filter((e) => e.b === b.id); if (poo.length) h += massRow(P, 'Katzenhaufen entfernen', 'Die Nachbarskatze hat am ' + fmt(poo[0].d) + ' hier gescharrt. Mit der Schaufel weg, nicht auf den Kompost.' + ok('plausibel'), 'poop', 'Wegräumen', UIC.erde); }
  if (b.twigs || bedKann(b, 'twigs') && ((SIM.cat && SIM.cat.some((e) => e.b === b.id && e.d <= d)) || b.cells.some((c) => { const p = phaseOf(c, d); return p && SOWN[p.k] && d - p.a < CATSEED; }))) h += massRow(P, 'Zweige stecken', 'Zweige oder Stöckchen zwischen den Reihen: Katzen scharren nicht gern zwischen ihnen.' + ok('plausibel'), 'twigs', b.twigs ? 'Stecken drin' : 'Stecken', null, b.twigs);
  if (rankPasst(b, d)) h += massRow(P, 'Rankhilfe', (b.rank ? rankStand(b) + ' steht. ' : '') + rankSatz(b, d) + ok('plausibel'), 'rank', b.rank ? 'Ändern' : 'Aufstellen', UIC.erde);
  if (b.net || b.cells.some((c) => c.plan.some((p) => BIRDL[p.k]))) h += massRow(P, 'Vogelnetz', 'Ein Netz über den Beeren hält ' + rolePl('beere') + ' ab; sonst holen sie etwa ein Viertel der reifen Früchte.' + ok('plausibel'), 'net', b.net ? 'Liegt' : 'Auflegen', null, b.net);
  if (bedKann(b, 'slug') && (SIM.sp[dI(d)] > 1.2 || (d > jt(60, 's') && d < jt(305, 'a')))) h += massRow(P, 'Schnecken absammeln', (SIM.sp[dI(d)] > 1.2 ? '' : 'Gerade sind kaum welche unterwegs. ') + 'Abends nach Regen, wirkt ein paar Tage.', 'slug', 'Sammeln', UIC.schnecke);
  const mean = b.cells.reduce((s2, c) => s2 + nAt(c, d), 0) / b.cells.length;
  if (d >= seas('auswaschVon') && mean > 6) h += '<div class="note">Im Beet stecken noch ' + Math.round(mean * 10) + ' kg N/ha. Über den Winter wäscht Regen auf nacktem Boden einen großen Teil aus. Gründüngung oder Wintergemüse hält ihn fest.' + ok('belegt') + '</div>';
  if (lst.length) h += '<div class="plan">Eingetragen: ' + lst.map((e) => '<span>' + nm[e.t] + ' ' + fmt(e.d) + '<button data-act="unact" data-t="' + e.t + '" data-d="' + e.d + '" aria-label="' + nm[e.t] + ' am ' + fmt(e.d) + ' entfernen">' + zeichen('tonne', { g: 20 }) + '</button></span>').join('') + '</div>';
  return h;
};
// Stickstoff jetzt und in den nächsten vier Wochen: dieselbe Regel für die Aufgabe und das Gesicht im Cozy-Modus
const nNeed = (c, d) => Math.min(stressAt(c, d, 7), stressAt(c, d + 14, 14), stressAt(c, d + 28, 14));
const nTasks = (d) => {
  const out = [], dd = dI(d);
  BEDS.forEach((b) => {
    if (!bedKann(b, 'comp') || actsOf('comp', b.id, st.year).some((e) => e.d <= d && e.d > d - 30)) return;
    let worst = null;
    b.cells.forEach((c) => { const p = phaseOf(c, d); if (!p || LEGUM[p.k] || !YLD[p.k]) return; const s = nNeed(c, d); if (s < 0.72 && (!worst || s < worst[1])) worst = [nmK(p.k), s]; });
    if (worst) out.push({ b: b.n, t: worst[0] + ': Stickstoff wird knapp, ' + (DUENGER ? DW.geben : 'Jauche hilft'), n: true, ...(DUENGER ? { act: 'comp' } : {}) });
  });
  if (!autoWater && GIBT.wasser) BEDS.forEach((b) => { if (!bedKann(b, 'water') || actsOf('water', b.id, st.year).some((e) => e.d <= d && e.d > d - 3)) return; const dryC = b.cells.find((c) => phaseOf(c, d) && Math.min(wstressAt(c, d + 3, 3), wstressAt(c, d, 2)) < 0.7); if (dryC) out.push({ b: b.n, t: 'Boden trocknet aus, gießen', n: true, act: 'water' }); else { const w = REG.wind && windTrocken(b, Math.floor(d)); if (w) out.push({ b: b.n, t: REG.wind.n + (w > d ? ' ab ' + fmt(w) + ': vorher' : ' heute:') + ' gießen, der Wind trocknet das Beet aus', n: false, act: 'water' }); } });
  if (autoWater && GIBT.speicher && SIM.tank[dd] < 25 && WX.rain[dd] < 1) out.push({ b: -1, t: regLbl('tank', 'Regentonne') + ' fast leer, ' + (regCan('tap') ? 'es wird ' + zweitW() + ' gegossen' : 'die Beete müssen auf Regen warten'), n: false });
  BEDS.forEach((b) => {
    const tom = b.cells.filter((c) => { const p = phaseOf(c, d); return p && (p.k === 'T' || p.k === 'P'); });
    if (!tom.length) return;
    if (tom.some((c) => c.hs[dd] > 0.08)) out.push({ b: b.n, act: 'leaf', t: 'Krautfäule: befallene Blätter entfernen' + (tom.some((c) => phaseOf(c, d).k === 'T') && !b.roof && !b.huelle ? ', Regendach aufstellen' : ''), n: true });
    else if (SIM.kp[dd] > 0.9 && !hDicht(b, d) && !(b.roof && tom.every((c) => phaseOf(c, d).k === 'T'))) out.push({ b: b.n, t: 'Krautfäule-Wetter: Blätter trocken halten, nur von unten gießen', n: false });
  });
  BEDS.forEach((b) => { const u = ukTask(b, d); if (u) out.push({ b: b.n, act: 'weed', t: 'Unkraut jäten: ' + ukNamen(d) + (ukJung(b, d) ? ' überwächst die jungen Pflanzen' : ''), n: u.n }); });
  if (SIM.sp[dd] > 1.6) BEDS.forEach((b) => { if (b.collar || !bedKann(b, 'slug')) return; if (b.cells.some((c) => { const p = phaseOf(c, d); return p && SLUG[p.k] && d - p.a < 28; })) out.push({ b: b.n, t: 'Schnecken unterwegs: Jungpflanzen schützen', n: true, act: 'slug' }); });
  BEDS.forEach((b) => { if (!b._ap || b._ap[dd] < 0.4 || b._ld[dd] > 0.3) return; const h = b.cells.map((c) => phaseOf(c, d)).filter((p) => p && APH[p.k] >= 0.5).sort((x, y) => APH[y.k] - APH[x.k])[0]; if (h) out.push({ b: b.n, act: 'spray', n: true, t: 'Blattläuse an ' + (h.k === 'B' ? 'den Bohnen' : nmK(h.k)) + ': mit scharfem Wasserstrahl abspritzen' }); });
  BEDS.forEach((b) => { const sa = stormAhead(b, d); if (sa && !tieOnAt(b, sa)) out.push({ b: b.n, t: 'Sturm am ' + fmt(sa) + ': Tomaten, Bohnen und Gurken anbinden', n: true, act: 'tie' }); });
  BEDS.forEach((b) => { const fa = frostAhead(b, d); if (fa && !fleeceOnAt(b, fa[0])) out.push({ b: b.n, t: 'Frost in der Nacht zum ' + fmt(fa[0]) + ': ' + VLIES + ' über die jungen Pflanzen', n: true, act: 'fleece' }); });
  BEDS.forEach((b) => { const t = ruteTask(b, Math.floor(d)); if (t) out.push(Object.assign({ b: b.n }, t)); });
  BEDS.forEach((b) => { const h = b.huelle && hTask(b, Math.floor(d)); if (h) out.push(Object.assign({ b: b.n }, h)); });
  out.push(...thTasks(Math.floor(d)));
  { const af = autumnFrost(); if (af - d >= 0 && af - d <= frostHorizon(d) && cells.some((c) => { const p = phaseOf(c, d); return p && p.frost === af && YLD[p.k]; })) out.push({ b: -1, t: 'Erster Frost um den ' + fmt(af) + ': Tomaten, Kürbis und Bohnen vorher ernten', n: true }); }
  if (GIBT.igel && !GARD.pile && d >= seas('harkeVon') && d <= seas('laubhaufenBis')) out.push({ b: -1, t: 'Laub nicht wegräumen: Laubhaufen für den Igel anlegen', n: false });
  // Winterfest: Regentonne vor dem Frost leeren, gerissene flicken, leere Beete abdecken
  { const frost = [0, 1, 2, 3, 4, 5, 6, 7].some((q) => d + q <= 366 && WX.tmin[d + q] <= -5);
    if (GIBT.speicher && !GEL.innen && d >= seas('tonneVon') && !actsOf('empty', 'tonne', st.year).length && SIM.cap[dd] >= TANK && SIM.tank[dd] > 0.3 * TANK) out.push({ b: -1, t: regLbl('tank', 'Regentonne') + ' vor dem ersten starken Frost leeren: voll friert sie auf und reißt', n: frost, act: 'empty' });
    if (SIM.cap[dd] < TANK) out.push({ b: -1, t: 'Die Regentonne hat im Frost einen Riss bekommen: flicken', n: true, act: 'mend' });
    if (d >= seas('abdeckenVon') && d <= seas('abdeckenBis')) { const bs = BEDS.filter((b) => bedKann(b, 'cover') && !actsOf('cover', b.id, st.year).length && b.cells.filter((c) => !phaseOf(c, d) && !c.mulch).length >= b.cells.length / 2);
      if (bs.length) out.push({ b: bs.length === 1 ? bs[0].n : -1, bs: bs.map((b) => b.id), t: 'Leere Felder ' + (bs.length > 1 ? 'in ' + beetQs(bs) + ' ' : '') + 'für den Winter mit Laub' + (GIBT.kompost ? ' oder Kompost' : '') + ' abdecken: das hält Stickstoff im Boden', n: false, act: 'cover', soft: true }); } }
  { const k = heapTask(d); if (k) out.push(k); }
  if (GARD.feeder && feedSeason(d) && !feedFull(d)) out.push({ b: -1, t: 'Futterhaus: Futter nachfüllen, es reicht etwa eine Woche', n: false, act: 'feed' });
  else if (!GARD.feeder && GIBT.futterhaus && d >= seas('futterAufhaengenVon') && d <= seas('futterAufhaengenBis')) out.push({ b: -1, t: 'Futterhaus aufhängen: im Winter kommen dann mehr Vögel in den Garten', n: false, act: 'feeder' });
  if (!GARD.nest && GIBT.nest && d >= seas('nistVon') && d <= seas('nistBis')) out.push({ b: -1, t: 'Nistkasten für ' + rolePl('laus') + ' aufhängen: sie suchen jetzt nach Höhlen', n: false });
  if (!GARD.zaun) { const e = boarDays().find((q) => q.d > d && q.d - d <= BOARWARN); if (e) out.push({ b: -1, t: wildArt().warn, n: true, act: 'zaun' }); }
  [...new Set(catPoops(d).map((e) => e.b))].forEach((id) => { const b = BEDS.find((x) => x.id === id); if (b) out.push({ b: b.n, t: 'Die Katze hat ins Beet gemacht: Haufen wegräumen', n: false, act: 'poop' }); });
  return out;
};
// Klicks im Panel: data-act → Funktion
const ACT = {
  bed: (el) => focusBed(+el.dataset.bed), close: () => (st.close ? unfocus() : focusCell(st.sel)), garden: () => goGarden(),
  cut: () => CMD.cut(st.sel),
  autoW: () => CMD.autoWater(),
  unact: (el) => CMD.unact(el.dataset.t, cells[st.sel].b.id, +el.dataset.d),
  roof: () => CMD.roof(cells[st.sel].b.n),
  collar: () => CMD.collar(cells[st.sel].b.n),
  pile: () => CMD.pile(),
  nest: () => CMD.nest(),
  twigs: () => CMD.twigs(cells[st.sel].b.n),
  net: () => CMD.net(cells[st.sel].b.n),
  reset: (el) => {
    if (!el || !el.dataset.sure) { wurfDialog(); return; }
    GARD = WURF || G0(); WURF = null; ACTS = []; TACTS = []; st.tsel = null; CARRY = {}; HIST = {}; JOUR = []; autoWater = true; Object.assign(st, { day: TODAY, year: Y0, seen: TODAY, seenY: Y0, pl: null, gedit: false, brush: null, hedgehog: false, yrs: {}, goals: {}, seeds: {}, reiser: {}, pick: [], done: {}, vpick: {}, hpick: {}, rotNext: null, heap0: null, rcp: {}, rec: {}, gloss: {}, t0: null, stuf: stufNeu() }); heutSetz();
    undoStack.length = 0; applyGarden(true);
  }
};
const addAct = (t) => CMD.act(t, cells[st.sel].b.id);
// Gießen und Kompost in der Planung: dieselben Regeln und Meldungen wie in Gärtnern (toolUse, czAct)
const careAct = (t) => {
  const b = cells[st.sel].b, d = today();
  if (hasAct(t, b.id, d)) { toast(t === 'water' ? beetQ(b.id) + ' ist heute schon gegossen.' : 'In ' + beetQ(b.id) + ' ' + DW.schon + '.'); return; }
  if (t === 'comp' && heapLeft(d) < compNeed(b)) { toast(DW.leerS); return; }
  addAct(t); toast(t === 'water' ? beetQ(b.id) + ' gegossen.' : DW.n + ' auf ' + beetQ(b.id) + ' gegeben.');
};
ACT.tank2 = () => CMD.tank2();
ACT.taskDone = (el) => CMD.task(el.dataset.k, el.dataset.t, el.dataset.b, el.dataset.a, el.dataset.tr || undefined);
ACT.nextYear = () => newYear(); ACT.fleece = () => addAct('fleece'); ACT.tie = () => addAct('tie'); ACT.comp = () => careAct('comp'); ACT.water = () => careAct('water'); ACT.leaf = () => addAct('leaf'); ACT.weed = () => addAct('weed'); ACT.slug = () => addAct('slug'); ACT.spray = () => addAct('spray'); ACT.poop = () => addAct('poop'); ACT.sound = toggleSound; ACT.turnheap = () => { CMD.turnHeap(); toast(HEAPTXT.turn[1]); }; ACT.heap_braun = () => heapTun('braun'); ACT.heap_kwasser = () => heapTun('kwasser');
const resim = () => { runSim(); refresh(true); scheduleThumbs(); save(); };
$('#secPlant').addEventListener('change', (e) => { const el = e.target.closest('select[data-act]'); if (el && ACT[el.dataset.act]) ACT[el.dataset.act](el); });
$('#seedSheet').addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; const f = ACT[el.dataset.act]; if (f) f(el); });
$('#secPlant').addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (!el || el.disabled || el.tagName === 'SELECT') return; const f = ACT[el.dataset.act]; if (f) f(el); });
// In der Aufgabenliste auf eine Aufgabe zeigen (Maus, Tastatur) oder sie antippen: ihr Beet, Baum oder die Tonne bleibt kräftig, der Rest wird blasser
const taskTarget = (li) => {
  const t = li && li.querySelector('.tick'); if (!t) return null; const { b, tr, a } = t.dataset;
  if (tr && treeById(tr)) return { tr }; if (b && b.includes(',')) return { bs: b.split(',') }; if (b && BEDS.some((q) => q.id === b)) return { b };
  if (a === 'empty' || a === 'mend') return { x: 'tonne' }; if (HEAPACT.includes(a)) return { x: 'heap' };
  if ((a === 'feed' || a === 'feeder') && GARD.trees.length) { const f = feedTree(); return f ? { tr: f.id } : null; }
  return null;
};
const taskHover = (e) => {
  const li = e.target.closest ? e.target.closest('.tasks li') : null, t = li && !li.classList.contains('done') ? taskTarget(li) : null;
  document.querySelectorAll('.tasks li.hl').forEach((x) => { if (x !== li || !t) x.classList.remove('hl'); }); if (t) li.classList.add('hl');
  setHover(t);
};
document.addEventListener('pointerover', taskHover); document.addEventListener('focusin', taskHover);
const renderPanel = () => {
  const d = Math.floor(st.day), sec = $('#secPlant'), top = sec.scrollTop;
  const tr = st.lvl === 'garden' && !st.gedit ? treeSel() : null;
  const inCtx = !!(tr || st.gedit || st.lvl !== 'garden'); document.body.classList.toggle('imBeet', st.lvl !== 'garden');
  if (typeof aside !== 'undefined') {
    aside.classList.toggle('ctx', inCtx);
    if (inCtx && aside.dataset.tab === 'zeit') {
      aside.dataset.tab = 'heute';
      document.querySelectorAll('.sideTabs [data-st]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.st === 'heute')));
    }
  }
  const isBau = !tr && !st.gedit && st.lvl === 'garden' && st.sideTab === 'bauen' && typeof bauenHtml === 'function';
  sec.innerHTML = isBau ? (isCozy() ? czHead(d) : '') + bauenHtml() : tr ? (isCozy() ? czTree(tr, d) : renderTree(tr, d)) : isCozy() ? czPanel(d) : st.lvl === 'garden' ? renderGarden(d) : renderPlant(cells[st.sel], d);
  if (isBau) bauenBind(sec);
  sec.scrollTop = top; seedSheet();
  if (typeof updTabBadge === 'function') updTabBadge();
  if (st.tut != null) kennApply(); // neu gezeichnete Karten sind sofort gesperrt
  if (isBau) return;
  if (isCozy() || tr) { if (isCozy() && st.gedit && st.lvl === 'garden') bindGardenEditor(); return; }
  bindHarvest(); if (st.gedit) bindGardenEditor();
};

// ---------- Jahresrad ----------
const wheel = $('#wheel'), ORDALL = kat('ORDALL', ['T', 'U', 'b', 'J', 'X', 'M', 'B', 'K', 'D', 'E', 'C', 'Z', 'S', 'N', 'F', 'P', 'Q', 'Y', 'W', 'R', 'L', 'G', 'A', 'H', 'V', 'I', 'c', 't', 's', 'm', 'a', 'f', 'e', 'r', 'o', 'd', 'y', 'i', 'n', 'g', 'h', 'u', 'j', 'q', 'l']);
const ang = (mf) => mf * 30 - 90;
const evList = () => (st.lvl === 'garden' ? EVG : evOfBed(BEDS[st.bed]));
const drawWheel = () => {
  const list = scopeCells(), PK = {}; list.forEach((c) => c.plan.forEach((p) => { const id = p.a + '|' + endOf(p); (PK[p.k] = PK[p.k] || {})[id] = p; })); const ord = ORDALL.filter((ch) => PK[ch]), n = ord.length, rw = Math.min(8.6, 69 / n), bw = rw - 1.6;
  let s = '';
  (jahrlos() ? regenBaender().map(([a, b, r]) => [mFrac(a), b >= 366 ? 12 : mFrac(b), r ? UIC.radFruehling : UIC.radSommer]) : [[2.66, 5.66, UIC.radFruehling], [5.66, 8.73, UIC.radSommer], [8.73, 11.7, UIC.radHerbst], [11.7, 14.66, UIC.radWinter]]).forEach(([a, b, col]) => { s += '<path d="' + arcP(0, 0, 104, 110, ang(a), ang(b)) + '" fill="' + col + '"/>'; });
  ord.forEach((ch, q) => { const rr = 96 - q * rw, r0 = rr - bw; s += '<path d="' + arcP(0, 0, r0, rr, -89.5, 269.5) + '" fill="var(--soft)"/>'; Object.values(PK[ch]).forEach((p) => { const [h0, h1] = p.hw || [p.m, Math.min(p.e, endOf(p))]; s += '<path d="' + arcP(0, 0, r0 + 1.2, rr - 1.2, ang(mFrac(p.a)), ang(mFrac(Math.min(endOf(p), 365)))) + '" fill="' + COL[ch] + '" opacity="0.38"/><path d="' + arcP(0, 0, r0, rr, ang(mFrac(h0)), ang(mFrac(Math.min(h1, 365)))) + '" fill="' + COL[ch] + '"/>'; }); });
  MON.map((_, i) => monG(MON, i)).forEach((m, q) => { const a = ang(q + 0.5) * Math.PI / 180, b = ang(q) * Math.PI / 180; s += '<text x="' + r1(Math.cos(a) * 116) + '" y="' + r1(Math.sin(a) * 116 + 3) + '" font-size="8.5" font-weight="700" text-anchor="middle" fill="currentColor">' + m.charAt(0) + '</text><line x1="' + r1(Math.cos(b) * 25) + '" y1="' + r1(Math.sin(b) * 25) + '" x2="' + r1(Math.cos(b) * 104) + '" y2="' + r1(Math.sin(b) * 104) + '" stroke="currentColor" stroke-opacity="0.12"/>'; });
  evList().forEach(([d]) => { const a = ang(mFrac(d)) * Math.PI / 180; s += '<circle cx="' + r1(Math.cos(a) * 107) + '" cy="' + r1(Math.sin(a) * 107) + '" r="3.2" fill="var(--panel)" stroke="currentColor" stroke-width="1.4"/>'; });
  if (tod()) { const ta = ang(mFrac(tod())) * Math.PI / 180; s += '<circle cx="' + r1(Math.cos(ta) * 107) + '" cy="' + r1(Math.sin(ta) * 107) + '" r="3.2" fill="currentColor"/>'; }
  s += '<g id="hand"><line id="handL" stroke="' + UIC.akzent + '" stroke-width="2.5" stroke-linecap="round"/><circle id="handC" r="7" fill="' + UIC.akzent + '" stroke="' + UIC.weiss + '" stroke-width="2"/></g>';
  s += '<text id="wD" y="-2" text-anchor="middle" font-size="15" font-weight="800" fill="currentColor"></text><text id="wS" y="13" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor" opacity="0.7"></text>';
  wheel.innerHTML = s;
  const lg = $('#legend'); lg.classList.toggle('many', n > 8);
  lg.innerHTML = ord.map((ch) => '<span><i style="background:' + COL[ch] + '"></i>' + nmK(ch) + '</span>').join('');
};
const updWheel = () => {
  const a = ang(mFrac(st.day)) * Math.PI / 180;
  const L = $('#handL'), C = $('#handC'); L.setAttribute('x1', r1(Math.cos(a) * 26)); L.setAttribute('y1', r1(Math.sin(a) * 26)); L.setAttribute('x2', r1(Math.cos(a) * 104)); L.setAttribute('y2', r1(Math.sin(a) * 104)); C.setAttribute('cx', r1(Math.cos(a) * 104)); C.setAttribute('cy', r1(Math.sin(a) * 104));
  const d = Math.floor(st.day), [dd, m] = dm(d), t = tod(), rel = !t ? 'Jahr ' + jahrT(st.year) : d === t ? 'heute' : d > t ? 'Vorschau' : 'Rückblick';
  $('#wD').textContent = dd + '. ' + MON[m]; $('#wS').textContent = rel;
  wheel.setAttribute('aria-valuenow', d); wheel.setAttribute('aria-valuetext', dd + '. ' + MONL[m]);
  updDate(); updStrip(); updCzTime();
};
let wDrag = false;
const wheelSet = (e) => {
  const r = wheel.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; let a = Math.atan2(y, x) * 180 / Math.PI + 90; if (a < 0) a += 360;
  let nd = Math.max(1, Math.min(365, Math.round(fromM(a / 30))));
  const snapE = evList().concat(tod() ? [[tod()]] : []).find(([q]) => Math.abs(q - nd) <= 2); if (snapE) nd = snapE[0];
  st.day = nd; updWheel(); refresh();
};
wheel.addEventListener('pointerdown', (e) => { wDrag = true; wheel.setPointerCapture(e.pointerId); wheelSet(e); });
wheel.addEventListener('pointermove', (e) => { if (wDrag) wheelSet(e); });
wheel.addEventListener('pointerup', () => { wDrag = false; });
wheel.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 }[e.key]; if (k) { e.preventDefault(); st.day = Math.max(1, Math.min(365, Math.floor(st.day) + k)); updWheel(); refresh(); } });
$('#toToday').onclick = () => { if (!tod()) return; st.day = tod(); updWheel(); refresh(); };
// ---------- Während du weg warst ----------
const harvestByK = (list, d0, d1) => { const o = {}; list.forEach((c) => c.plan.forEach((p, pi) => { const y = YLD[p.k] || 0; if (!y) return; const g = y * c.yf[pi] * (harvFrac(p, d1) - harvFrac(p, d0)); if (g > 0.005) o[p.k] = (o[p.k] || 0) + g; })); if (list === cells) Object.entries(fruitByK(d0, d1)).forEach(([k, v]) => { o[k] = (o[k] || 0) + v; }); return o; };
const awayReport = (d0, d1, got) => {
  d0 = Math.max(NSTART, Math.floor(d0)); d1 = Math.floor(d1);
  if (d1 <= d0) return mj('<h2 id="awayT">Winterpause</h2><div class="note">Im Winter ruht der Garten. Weiter geht es am ' + fmt(NSTART) + '.</div>');
  const rows = [], row = (ic, col, t) => rows.push('<div class="row"><i style="background:' + col + '">' + ic + '</i><div>' + t + '</div></div>');
  let rain = 0, rd = 0, tmax = -99, dry = 0, run = 0;
  for (let q = d0 + 1; q <= d1; q++) { const r = WX.rain[dI(q)]; rain += r; if (r >= 1) { rd++; run = 0; } else dry = Math.max(dry, ++run); tmax = Math.max(tmax, WX.tmax[dI(q)]); }
  row('<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="' + UIC.weiss + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14a8 8 0 0 1 16 0z"/><path d="M12 14v4a2 2 0 0 1-4 0"/></svg>', UIC.wasser, 'Wetter: ' + Math.round(rain) + ' mm Regen an ' + rd + ' Tagen' + (dry >= 5 ? ', längste Trockenphase ' + dry + ' Tage' : '') + ', bis ' + Math.round(tmax) + ' °C.' + (isFut(d1) && !(WX.real && d1 <= WX.fcTo) ? ' <span class="note">(Klimamittel, keine echte Vorhersage)</span>' : ''));
  const byCrop = harvestByK(cells, d0, d1);
  const hv = Object.entries(byCrop).sort((a, b) => b[1] - a[1]);
  row('<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="' + UIC.weiss + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10h14l-2 9H7z"/><path d="M9 10l3-5 3 5"/></svg>', UIC.ernteRot, hv.length ? 'Geerntet: ' + hv.map(([k, v]) => v < 0.05 ? 'ein wenig ' + nmK(k) : nmK(k) + ' ' + kg(v) + ' kg').join(', ') + '.' : 'Nichts reif geworden.');
  if (got && Object.keys(got).length) row(basketSVG(UIC.weiss).replace('width="30" height="26"', 'width="18" height="16"'), UIC.nachbarin, 'Deine Nachbarin hat für dich geerntet, was sonst verdorben wäre: ' + Object.entries(got).map(([k, v]) => nmK(k) + ' ' + kg(v) + ' kg').join(', ') + '. Es liegt im Vorratskorb.');
  if (got && nutzAlle().length) row(basketSVG(UIC.weiss).replace('width="30" height="26"', 'width="18" height="16"'), UIC.nachbarin, 'Um deine Tiere hat sie sich auch gekümmert. ' + (nutzZeile() ? 'Im Vorrat dieses Jahr: ' + Object.keys(NWARE).filter((id) => nutzVon(NWARE[id].art) && nutzVorrat(id) > 0).map(nutzMenge).join(', ') + '.' : ''));
  const w0 = SIM.tap[dI(d0)] + SIM.from[dI(d0)], w1 = SIM.tap[dI(d1)] + SIM.from[dI(d1)], f = SIM.from[dI(d1)] - SIM.from[dI(d0)];
  row('<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="' + UIC.weiss + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4c3 4 5 7 5 10a5 5 0 0 1-10 0c0-3 2-6 5-10z"/></svg>', UIC.wasserZeile, (w1 - w0 > 0.5 ? (autoWater ? 'Automatisch gegossen: ' : 'Gegossen: ') + Math.round(w1 - w0) + ' l' + (kanalQ() ? ' aus dem Kanal.' : ': ' + Math.round(f) + ' l Regenwasser aus der Tonne, ' + Math.round(w1 - w0 - f) + ' l ' + zweitW() + '.') : 'Nicht gegossen.') + (GIBT.speicher ? ' Tonne jetzt ' + Math.round(SIM.tank[dI(d1)]) + ' l.' : ''));
  const ev = []; BEDS.forEach((b) => { const seen = {}; b.cells.forEach((c) => c.plan.forEach((p) => { const nm = nmK(p.k); if (seen[nm + p.a]) return; seen[nm + p.a] = 1; if (p.a > d0 && p.a <= d1) ev.push([p.a, nm + ' gesetzt']); if (p.hw && p.hw[0] > d0 && p.hw[0] <= d1) ev.push([p.hw[0], nm + ' erntereif']); if (p.e > d0 && p.e <= d1) ev.push([p.e, nm + ' abgeräumt']); })); });
  const evU = [...new Map(ev.sort((a, b) => a[0] - b[0]).map((e) => [e[1], e])).values()].slice(0, 5);
  if (evU.length) row('<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="' + UIC.weiss + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20v-8"/><path d="M12 12c0-4 3-7 7-7 0 4-3 7-7 7z"/><path d="M12 14c0-3-2-5-6-5 0 3 2 5 6 5z"/></svg>', UIC.wachsGruen, evU.map(([q, t]) => fmt(q) + ': ' + t).join(' · '));
  const prob = []; BEDS.forEach((b) => b.cells.forEach((c) => { const p = phaseOf(c, d1); if (!p || !YLD[p.k]) return; let sn = 1, sw = 1; for (let q = d0 + 1; q <= d1; q++) { sn = Math.min(sn, stressAt(c, q, 1)); sw = Math.min(sw, wstressAt(c, q, 1)); } const nm = nmK(p.k); if (p.k !== 'B' && sn < 0.6) prob.push(nm + ' (' + beetN(b) + '): Stickstoff knapp'); if (c.hs[d1] > 0.1) prob.push(nm + ' (' + beetN(b) + '): Krautfäule'); if (c.sd[d1] > 0.3) prob.push(nm + ' (' + beetN(b) + '): Schneckenfraß'); if (sw < 0.5) prob.push(nm + ' (' + beetN(b) + '): zu trocken'); }));
  const probU = [...new Set(prob)].slice(0, 4);
  if (probU.length) row('!', UIC.warnung, '<span class="warn">' + probU.join('<br>') + '</span>');
  const tk = openTasks(d1);
  if (tk.length) row('<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="' + UIC.weiss + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>', UIC.schnecke, 'Jetzt zu tun: ' + tk.slice(0, 3).map((t) => t.t).join(' · '));
  return '<div class="kicker">' + fmt(d0) + ' bis ' + fmt(d1) + ' · ' + (d1 - d0) + ' Tage</div><h2 id="awayT">Während du weg warst</h2><div class="rows">' + rows.join('') + '</div>';
};
// nb: echte Abwesenheit. Im Cozy-Modus erntet dann die Nachbarin, was sonst verdorben wäre (nur Vorratskorb, keine Rechnung).
// Dann kommt der Bericht von selbst und geht auch von selbst wieder; wer „Rückblick“ tippt, schließt ihn selbst.
const showAway = (d0, nb) => {
  const d1 = Math.floor(st.day); if (d1 - Math.floor(d0) < 1) return;
  if (nb && nutzFuell(Math.floor(d0) + 1, d1) + hFuell(Math.floor(d0) + 1, d1) + thFuell(Math.floor(d0) + 1, d1)) { runSim(); refresh(true); }
  if (nb) festWeg(d0, d1); karte(awayReport(d0, d1, nb && isCozy() ? nbPick(Math.floor(d0), d1) : null), null, () => { st.seen = Math.floor(st.day); save(); }, nb ? 45000 : 0);
};
$('#doAway').onclick = () => { if (st.seen > st.day) st.seen = Math.max(NSTART, Math.floor(st.day) - 7); showAway(Math.min(st.seen, Math.floor(st.day) - 7)); };
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); save(); return; }
  if (st.realCal && hiddenAt) { hiddenAt = 0; syncCal(true); return; } // echter Kalender: es ist so viel Zeit vergangen wie wirklich
  if (!hiddenAt || st.speed <= 0) return;
  const from = st.day, add = Math.min(isCozy() ? AWAYCZ : 120, (Date.now() - hiddenAt) / 1000 * st.speed); hiddenAt = 0;
  if (add < 0.05) return;
  const mit = isCozy() || amHeute(); st.day = Math.min(365, st.day + add); if (mit) heutSetz(); updWheel(); refresh(true);
  if (Math.floor(st.day) - Math.floor(from) >= 2) showAway(from, true);
});
addEventListener('pagehide', save);
// ---------- Zeitstreifen: Momentaufnahmen ----------
const strip = $('#strip'), TW = 248, TH = 150;
const rt = new THREE.WebGLRenderTarget(TW, TH), tcam = new THREE.OrthographicCamera(-1, 1, 1, -1, -60, 60), tbuf = new Uint8Array(TW * TH * 4);
let snapDays = [];
const buildStrip = () => {
  const ev = evList(), all = ev.concat(tod() ? [[tod(), 'heute']] : []).sort((a, b) => a[0] - b[0]);
  snapDays = all.map((e) => e[0]);
  strip.innerHTML = '<span class="lbl">Zeitstreifen</span>' + all.map(([d, t]) => '<button class="snapB" data-d="' + d + '"><canvas width="' + TW + '" height="' + TH + '"></canvas><b>' + fmt(d) + (d === tod() && t !== 'heute' ? ' · heute' : '') + '</b><span>' + t + '</span></button>').join('');
  strip.querySelectorAll('.snapB').forEach((el) => { el.onclick = () => { st.day = +el.dataset.d; updWheel(); refresh(true); }; });
};
const updStrip = () => { let cur = -1; snapDays.forEach((d, i) => { if (d <= st.day + 0.5) cur = i; }); strip.querySelectorAll('.snapB').forEach((el, i) => el.setAttribute('aria-current', i === cur)); };
let thumbT = 0;
const scheduleThumbs = (ms) => { clearTimeout(thumbT); thumbT = setTimeout(makeThumbs, ms || 260); };
const makeThumbs = () => {
  if (!strip.isConnected || strip.offsetParent === null) return;
  buildStrip();
  const sv = { day: st.day, sun: st.sun, roots: st.roots, el: st.el, soil: st.soil, water: st.water, health: st.health };
  st.sun = false; st.roots = false; st.soil = false; st.water = false; st.health = false; st.el = 30; const lv = st.lvl; st.lvl = 'garden'; selOff = true; updFade(); st.lvl = lv;
  let t, p;
  if (st.lvl === 'garden') { t = new THREE.Vector3(LAWN.x, 0.7, LAWN.z); p = Math.min(TW / (LAWN.w * 1.23), TH / (LAWN.d + 0.2)); }
  else { const b = BEDS[st.bed], s2 = b.w + b.d; t = new THREE.Vector3(b.x, b.h + 0.45, b.z); p = Math.min(TW / (s2 * 0.74 + 0.25), TH / (s2 * 0.36 + 1.1)); }
  setOrtho(tcam, TW, TH, p, t, near(st.az, 45, 0), 30);
  const bg = new THREE.Color(getComputedStyle(stageEl).backgroundColor);
  strip.querySelectorAll('.snapB').forEach((el) => {
    st.day = +el.dataset.d; refresh(true, true); cells.forEach(setVis);
    R.setRenderTarget(rt); R.setClearColor(bg, 1); R.clear(); R.render(scene, tcam); R.readRenderTargetPixels(rt, 0, 0, TW, TH, tbuf); R.setRenderTarget(null);
    const g = el.querySelector('canvas').getContext('2d'), img = g.createImageData(TW, TH);
    for (let y = 0; y < TH; y++) img.data.set(tbuf.subarray((TH - 1 - y) * TW * 4, (TH - y) * TW * 4), y * TW * 4);
    g.putImageData(img, 0, 0);
  });
  // Panel nicht neu aufbauen: der Stand ist derselbe wie vorher, und ein Tipp genau jetzt ginge sonst ins Leere
  selOff = false; Object.assign(st, sv); refresh(true, false, true); applyCam(); updStrip();
};
const mq = schmal; // schmal: Das Blatt liegt unten statt rechts daneben
let blattB = 0; // Was unten vom Garten verdeckt ist (92a-handy.js)
const layoutBars = () => {
  strip.style.display = isCozy() ? 'none' : 'flex';
  $('#brushBar').style.bottom = $('#sunBar').style.bottom = $('#legBar').style.bottom = 'calc(var(--blatt) + 12px)';
  const chipsBot = !isCozy() && window.innerWidth <= 600;
  // Der Text oben schwebt nur über dem Garten: fester Rand statt gemessener Texthöhe, sonst rutscht der Garten mit Wetter und Datum
  vp.t = !mq.matches ? 110 : document.body.classList.contains('guiding') ? 134 : 104; vp.zb = blattB + (chipsBot ? 56 : 12); if (window.__testBild || vp.b === 0) { vp.b = vp.zb; vp.s = vp.zs; } // sonst gleitet es hinterher (kurzTick)
  applyCam();
};
// Kopf: Am Handy zwei Zeilen, Name | Suche, Menü und darunter Tempo, Datum | Modus, Drehen, Ansicht. Auf breiten Bildschirmen stehen dieselben Knöpfe in zwei Gruppen
const kopfSatz = () => {
  const nav = $('#czNav'), ort = $('#ortZ'), zeile = $('#wetterZ'), such = $('#suchBtn'), R = $('#czR'), auge = $('#czViewTog'), datum = $('#dateLine');
  if (schmal.matches) { nav.insertBefore(such, infoBtn); zeile.insertBefore(datum, $('#modeSplit')); zeile.append(R, auge); }
  else { ort.append(datum); zeile.append(such); nav.insertBefore(R, infoBtn); nav.insertBefore(auge, infoBtn); }
};
schmal.addEventListener('change', kopfSatz);
const placeStrip = () => { $('#czNav').appendChild(infoBtn); kopfSatz(); $('#secTime').insertBefore(strip, $('.tempo')); layoutBars(); scheduleThumbs(120); };
$('#mStrip').onclick = (e) => { st.strip = !st.strip; e.currentTarget.setAttribute('aria-pressed', st.strip); layoutBars(); if (st.strip) scheduleThumbs(50); };
// 4-Tab-Seitenleiste (Desktop & Handy): Heute · Garten · Bücher · Zeit
const aside = document.querySelector('aside');
const reiterEl = document.querySelector('.sideTabs');
const SIDE_TABS = ['heute', 'garten', 'bauen', 'buecher', 'zeit'];
const updTabBadge = () => {
  const el = $('#tBuecherN'); if (!el) return;
  const n = typeof vbYear === 'function' ? vbYear(st.year).length : 0;
  const pk = typeof pickedKg === 'function' ? Math.round(pickedKg()) : 0;
  el.textContent = isCozy() ? (n || pk ? String(n + (pk ? 0 : 0) || '') : '') : (Object.keys(st.goals || {}).length ? String(Object.keys(st.goals).length) : '');
};
const tab = (t) => {
  const k = t === 'plant' ? 'heute' : t === 'time' ? 'zeit' : SIDE_TABS.includes(t) ? t : 'heute';
  if (typeof tipZu === 'function') tipZu();
  st.sideTab = k;
  aside.dataset.tab = k;
  document.querySelectorAll('.sideTabs [data-st]').forEach((b) => {
    const on = b.dataset.st === k;
    b.setAttribute('aria-selected', String(on));
    b.setAttribute('tabindex', on ? '0' : '-1');
    b.setAttribute('aria-controls', b.dataset.st === 'zeit' ? 'secTime' : 'secPlant');
  });
  if (k === 'zeit') { scheduleThumbs(60); if (typeof updWheel === 'function') updWheel(); }
  else if (typeof renderPanel === 'function') renderPanel();
  if (typeof updCzTime === 'function') updCzTime();
  updTabBadge();
};
document.querySelectorAll('.sideTabs [data-st]').forEach((b) => {
  b.setAttribute('aria-controls', b.dataset.st === 'zeit' ? 'secTime' : 'secPlant');
  b.onclick = () => navTipp(b.dataset.st);
});
if (reiterEl) reiterEl.addEventListener('keydown', (e) => {
  const B = [...reiterEl.querySelectorAll('[role="tab"]')];
  const i = B.indexOf(document.activeElement);
  if (i < 0) return;
  let j = -1;
  if (e.key === 'ArrowRight') j = (i + 1) % B.length;
  else if (e.key === 'ArrowLeft') j = (i - 1 + B.length) % B.length;
  else if (e.key === 'Home') j = 0;
  else if (e.key === 'End') j = B.length - 1;
  if (j < 0) return;
  e.preventDefault();
  navTipp(B[j].dataset.st);
  B[j].focus();
});
if (!SIDE_TABS.includes(st.sideTab)) st.sideTab = 'heute';
aside.dataset.tab = st.sideTab;
document.querySelectorAll('.sideTabs [data-st]').forEach((b) => b.setAttribute('tabindex', b.dataset.st === st.sideTab ? '0' : '-1'));
// ---------- Overlays ----------
const hots = [...document.querySelectorAll('.hot')];
hots.forEach((b) => { b.onclick = () => CMD.cut(st.sel, +b.dataset.i); });
const lblBox = $('#bedLbls');
// Ziehen, das auf einem Beetschild beginnt, bewegt den Garten wie überall sonst; ein Tipp öffnet weiter das Beet
let lblZug = null;
lblBox.addEventListener('pointerdown', (e) => { lblZug = e.button === 0 && e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY, e } : null; });
addEventListener('pointermove', (e) => {
  if (!lblZug || e.pointerId !== lblZug.id || !e.isTrusted) return; if (!e.buttons) { lblZug = null; return; } if (Math.hypot(e.clientX - lblZug.x, e.clientY - lblZug.y) < 6) return;
  const z = lblZug; lblZug = null; canvas.dispatchEvent(new PointerEvent('pointerdown', { pointerId: z.id, pointerType: e.pointerType, isPrimary: true, button: 0, buttons: 1, clientX: z.x, clientY: z.y, shiftKey: e.shiftKey, bubbles: true }));
  canvas.dispatchEvent(new PointerEvent('pointermove', { pointerId: z.id, pointerType: e.pointerType, isPrimary: true, buttons: 1, clientX: e.clientX, clientY: e.clientY, bubbles: true })); if (!canvas.hasPointerCapture(z.id)) canvas.setPointerCapture(z.id);
});
['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { lblZug = null; }));
// Beschriftungen neu, sobald sich die Beete ändern (Löschen, Hinzufügen, Umbenennen)
let lbls = [];
let lblVer = ''; // Namen folgen der Bepflanzung
// Beetschild: Name, dazu ein Korb, sobald etwas reif ist, sonst auf breiten Bildschirmen, was in den nächsten Tagen kommt (Spieletest 7, Punkt 97)
let reifK = '';
const lblText = (b) => { const d = Math.floor(st.day), de = beetDe(b.title), bald = isCozy() && st.speed < 0.5 && baldReif(b, d), leer = isCozy() && b.cells.length > 0 && b.cells.every((q) => !phaseOf(q, d) && !q.plan.some((p) => p.a > d)); return '<span class="lbN">' + (de ? esc(b.title) + '<small>' + de + '</small>' : beetN(b)) + (leer ? '<small class="lbB">+ frei</small>' : bald && !ripeIn(b, d).length ? '<small class="lbB">' + esc(nmK(bald[0]) + (bald[1] === 1 ? ' morgen' : ' in etwa ' + bald[1] + ' Tagen')) + '</small>' : '') + '</span>' + '<i class="lbK">' + basketSVG(UIC.akzent) + '</i>'; };
const lblReif = () => { const d = Math.floor(st.day), k = [d, simVer, planVer, st.pick.length, st.year, isCozy(), st.speed < 0.5].join('|'); if (k === reifK) return; reifK = k; lbls.forEach((el) => { const b = BEDS[+el.dataset.bed]; if (!b) return; const r = isCozy() && ripeIn(b, d).length > 0; el.innerHTML = lblText(b); el.classList.toggle('reif', r); if (r) el.setAttribute('aria-label', beetN(b) + ': reif zum Ernten'); else el.removeAttribute('aria-label'); el._w = 0; el._h = 0; }); };
const buildLbls = () => { reifK = ''; lblVer = planVer + '|' + Math.floor(st.day);
  lblBox.innerHTML = BEDS.map((b) => '<button class="bedLbl" data-bed="' + b.n + '"><span class="lbN">' + beetN(b) + '</span></button>').join(''); // Korb und Vorschau kommen mit lblReif im nächsten Bild: Hier ist der neue Garten noch nicht gerechnet
  lbls = [...lblBox.children]; lbls.forEach((el) => { el.onclick = (e) => { const b = BEDS[+el.dataset.bed]; if (!b || toolTap({ b })) return; if (e && e.target && el.classList.contains('reif') && (e.target.closest('.lbK') || (el.classList.contains('still') && !document.body.classList.contains('bedLblAn')) || document.body.classList.contains('bedLblAus'))) { czHarvestBed(b); return; } if (blattAuf() && st.lvl === 'garden') setSheet(SH_MIN); focusBed(+el.dataset.bed); }; }); lblBox.appendChild(bauSchild);
};
buildLbls();
const _projV = new THREE.Vector3();
const proj = (x, y, z) => { _projV.set(x, y, z).project(cam); return [(_projV.x + 1) / 2 * vp.w, (1 - _projV.y) / 2 * vp.h]; };
let _ovAvoid = [], _ovAvoidK = '', _ovAvoidT = 0;
const _ovSet = (el, disp, l, t) => {
  if (el._disp !== disp) { el._disp = disp; el.style.display = disp; }
  if (disp === 'none') return;
  if (l != null && el._lx !== l) { el._lx = l; el.style.left = l; }
  if (t != null && el._ty !== t) { el._ty = t; el.style.top = t; }
};
const _ovAvoidGet = (now) => {
  const k = vp.w + '|' + vp.h + '|' + vp.t + '|' + vp.b + '|' + vp.s + '|' + st.lvl + '|' + st.sheetMin + '|' + (st.watch ? 1 : 0) + '|' + document.body.className;
  if (k === _ovAvoidK && now - _ovAvoidT < 250) return _ovAvoid;
  _ovAvoidK = k; _ovAvoidT = now;
  const stR = stageEl.getBoundingClientRect();
  const out = [];
  const pushEl = (e) => { if (!e || getComputedStyle(e).display === 'none') return; const r = e.getBoundingClientRect(); if (r.width > 1 && r.height > 1) out.push({ l: r.left - stR.left - 6, t: r.top - stR.top - 4, r: r.right - stR.left + 6, b: r.bottom - stR.top + 6 }); };
  document.querySelectorAll('.top > :not(.chips)').forEach(pushEl);
  ['#cubeBox', '#czNav', '#czNav2', '#zentr', '#kurz'].forEach((s) => pushEl(document.querySelector(s)));
  pushEl(document.querySelector('.chips'));
  return (_ovAvoid = out);
};
const placeOverlay = () => {
  lblReif();
  const now = performance.now();
  lbls.forEach((el) => { const b = BEDS[+el.dataset.bed], dim = !!(b && b.sdim); if (el._dim !== dim) { el._dim = dim; el.classList.toggle('dim', dim); } });
  const garden = st.lvl === 'garden' && !st.roots;
  const avoid = garden ? _ovAvoidGet(now) : [];
  const placed = [];
  const B = !bubble.hidden ? [parseFloat(bubble.style.left) || 0, parseFloat(bubble.style.top) || 0, bubble._w || (bubble._w = bubble.offsetWidth), bubble._h || (bubble._h = bubble.offsetHeight), bubble.classList.contains('below')] : (bubble._w = 0, bubble._h = 0, null);
  const by = B && (B[4] ? B[1] : B[1] - B[3] - 10);
  const F = garden && chr.visible && isCozy() && st.watch ? proj(FIG.x, CHRH / 2, FIG.z) : null;
  const bedPref = PROFILE.bedLbls || 'auto';
  const stillOn = bedPref === 'off' ? true : bedPref === 'on' ? false : !toolArm && st.tut == null && (st.watch || isCozy()) && now - tippT > 6000;
  // Pass 1: compute coordinates & read any uncached label sizes once
  const plans = lbls.map((el, n) => {
    const b = BEDS[n]; if (!garden || !b) return null;
    const center = proj(b.x, b.h, b.z);
    if (center[0] < -10 || center[0] > vp.w + 10 || center[1] < 0 || center[1] > vp.h + 10) return null;
    let bestY = Infinity; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => { const q = proj(b.x + sx * b.w / 2, b.h, b.z + sz * b.d / 2); if (q[1] < bestY) bestY = q[1]; });
    return { el, cx: center[0], top: bestY - 2 };
  });
  // Ensure displayed labels have cached dimensions without interleaved read/write reflow
  plans.forEach((p) => { if (p && p.el._disp !== 'block') { p.el._disp = 'block'; p.el.style.display = 'block'; p.el._w = 0; p.el._h = 0; } });
  plans.forEach((p) => { if (p && (!p.el._w || !p.el._h)) { p.el._w = p.el.offsetWidth || 84; p.el._h = p.el.offsetHeight || 30; } });
  // Pass 2: collision resolution & write only changed styles
  plans.forEach((p, n) => {
    if (!p) { _ovSet(lbls[n], 'none'); return; }
    const el = p.el, w = el._w, h = el._h;
    let cx = Math.max(w / 2 + 8, Math.min(vp.w - w / 2 - 8, p.cx));
    let top = Math.max(h + 8, Math.min(vp.h - 8, p.top));
    for (let ai = 0; ai < avoid.length; ai++) {
      const A = avoid[ai], l = cx - w / 2, r = cx + w / 2, t = top - h, bt = top;
      if (l < A.r && r > A.l && t < A.b && bt > A.t) {
        if (A.t > vp.h / 2) top = A.t - 4;
        else if (A.t - 4 >= h + 8) top = A.b + h + 4;
        else if (A.b + h + 4 < vp.h - 40) top = A.b + h + 4;
        else cx = Math.max(w / 2 + 8, A.l - w / 2 - 4);
      }
    }
    for (let pi = 0; pi < placed.length; pi++) {
      const A = placed[pi], l = cx - w / 2, r = cx + w / 2, t = top - h, bt = top;
      if (l < A.r && r > A.l && t < A.b && bt > A.t) {
        if (A.t - 4 >= h + 8) top = A.t - 4;
        else if (A.b + h + 4 < vp.h - 40) top = A.b + h + 4;
        else cx = Math.max(w / 2 + 8, A.l - w / 2 - 4);
      }
    }
    top = Math.max(h + 8, Math.min(vp.h - 8, top));
    if (avoid.some((A) => cx - w / 2 < A.r - 6 && cx + w / 2 > A.l + 6 && top - h + 7 < A.b - 6 && top > A.t + 4)) { _ovSet(el, 'none'); return; }
    placed.push({ l: cx - w / 2 - 2, t: top - h - 2, r: cx + w / 2 + 2, b: top + 2 });
    _ovSet(el, 'block', r1(cx) + 'px', r1(top) + 'px');
    const l = cx - w / 2, o = top - h;
    const leise = !!((B && l < B[0] + B[2] / 2 && l + w > B[0] - B[2] / 2 && o < by + B[3] && top > by) || (F && F[0] > l && F[0] < l + w && F[1] > o && F[1] < top));
    if (el._leise !== leise) { el._leise = leise; el.classList.toggle('leise', leise); }
    if (el._still !== stillOn) { el._still = stillOn; el.classList.toggle('still', stillOn); }
  });
  { const an = garden && !document.body.classList.contains('platzwahl') && bauSchildZeig(); let zu = !an; // Schild an der Baustelle
    if (an) { const b = bauOrt(GARD.build), amS = b === GARD.shed && GIBT.huette, o = amS ? shedVorn() : b, q = proj(o.x, (amS ? 0.1 : 1.1) /* vor der Tür, damit der Schuppen antippbar bleibt */ + (typeof terraceY === 'function' ? terraceY(o.x, o.z) : 0), o.z); if (bauSchild._disp !== 'block') { bauSchild._disp = 'block'; bauSchild.style.display = 'block'; bauSchild._w = 0; bauSchild._h = 0; } const w = bauSchild._w || (bauSchild._w = bauSchild.offsetWidth || 90), h = bauSchild._h || (bauSchild._h = bauSchild.offsetHeight || 44); let t = q[1]; const x = Math.max(w / 2 + 8, Math.min(vp.w - w / 2 - 8, q[0]));
      if (q[0] < -10 || q[0] > vp.w + 10 || t < 0 || t > vp.h) zu = true; else { for (const A of placed) if (x - w / 2 < A.r && x + w / 2 > A.l && t - h < A.b && t > A.t) t = A.t - 2; zu = t < h || avoid.some((A) => x - w / 2 < A.r - 6 && x + w / 2 > A.l + 6 && t - h + 7 < A.b - 6 && t > A.t + 4); _ovSet(bauSchild, 'block', r1(x) + 'px', r1(t) + 'px'); } }
    if (zu) _ovSet(bauSchild, 'none'); }
  const c = cells[st.sel], lk = c.look, tag = $('#tag'), p = curPPM();
  if (garden || !lk || !c.spr.visible) { _ovSet(tag, 'none'); hots.forEach((b) => _ovSet(b, 'none')); return; }
  const [sx, sy] = proj(c.x, c.h, c.z), hpx = c.spr.scale.y * p;
  const ty = sy - hpx * (lk.k === 'T' ? 76 / 88 : 0.86) - 8; _ovSet(tag, ty - 30 < vp.t ? 'none' : 'block', sx + 'px', ty + 'px');
  const ph = phaseOf(c, st.day), tn = ph ? nmK(ph.k) : ''; if (tag._txt !== tn) { tag._txt = tn; tag.textContent = tn; }
  const G = GEIZ[lk.p.k], show = G && lk.mask && (p > 480 || st.lvl === 'plant') && st.el < 60, vb = show ? PFL_VB(lk, false) : null, ky = show ? c.spr.scale.y / (vb[3] / 100) : 1;
  hots.forEach((b, q) => {
    const m = lk.mask ? lk.mask[q] : 0; if (!show || !m) { _ovSet(b, 'none'); return; }
    const [y, sd] = G.node[q], sa = sd > 0 ? -62 : -118, o = lk.p.k === 'I' ? [0, 0] : lk.p.k === 'Q' ? [[-33, 30, -16][q], 0] : pol(sa, m === 2 ? 13 : 6), kx = c.spr.scale.x / (vb[2] / 100);
    _ovSet(b, 'block', (sx + o[0] / 100 * kx * p) + 'px', (sy + (y - 1 + o[1]) / 100 * ky * p) + 'px');
  });
};

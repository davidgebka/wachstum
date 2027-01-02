// ---------- Pflanzplan-Editor ----------
// Ein Feld trägt mehrere Pflanzungen nacheinander. "Ab heute" lässt Vergangenes stehen, "ganze Saison" plant neu.
const CANDS = (typeof REG !== 'undefined' && Array.isArray(REG.crops) && REG.crops.length ? REG.crops.concat(['.']) : ['T', 'b', 'M', 'B', 'K', 'C', 'Z', 'S', 'P', 'Q', 'R', 'L', 'E', 'F', 'G', 'U', 'Y', 'D', 'N', 'J', 'X', 'A', 'H', 'V', 'I', 'c', 't', 's', 'm', '.']);
const undoStack = [];
const pushUndo = () => { undoStack.push(JSON.stringify({ g: packGarden(), a: ACTS, ta: TACTS })); if (undoStack.length > 30) undoStack.shift(); };
const undo = () => { const s = undoStack.pop(); if (!s) return; const o = JSON.parse(s); GARD = o.g; ACTS = o.a; if (o.ta) TACTS = o.ta; st.tsel = st.tsel && GARD.trees.some((t) => t.id === st.tsel) ? st.tsel : null; applyGarden(false); };
const edMode = () => (st.day < seas('planungBis') ? 'season' : 'now');
// neuer Plan für ein Feld; null, wenn die Kultur nicht mehr in dieses Jahr passt
const newPlanFor = (c, x, mode, d) => {
  if (mode === 'season' && AUFBAU[x]) return [mkPhase(x, Math.max(d, winIn(x, c.b)[0]))]; // neu gepflanzt, nicht schon seit Jahren da
  if (mode === 'season') return x === '.' ? [] : defPlan(x, true);
  const keep = [];
  c.plan.forEach((p) => { if (endOf(p) <= d) keep.push(p); else if (p.a < d) keep.push(Object.assign({}, p, { stop: d })); });
  if (x === '.') return keep;
  if (x === 'R') return keep.concat([mkPhase('R', d)]);
  const w = winIn(x, c.b), a = Math.max(d, w[0]); if (a > w[1]) return null;
  const main = mkPhase(x, a, st.vpick[x] ? { v: st.vpick[x] } : null), out = keep.concat([main]), dl = a - CROP[x].a;
  (PLAN[x] || []).slice(1).forEach((p) => { const k = p.k || x, na = p.a + dl, wk = winIn(k, c.b); if (wk && na <= wk[1] && na >= wk[0]) out.push(mkPhase(k, na)); });
  return out;
};
// Folgekultur: was passt nach der letzten Pflanzung noch dieses Jahr?
const nextSlot = (c, d) => { const last = c.plan.length ? Math.max(...c.plan.map(endOf)) : 0; return Math.max(d, last + 1); };
const followFor = (c, x, d) => { const a0 = nextSlot(c, d), w = winIn(x, c.b); if (!w || isPerennial(x)) return null; const a = Math.max(a0, w[0]); if (a > w[1]) return null; const ph = mkPhase(x, a, st.vpick[x] ? { v: st.vpick[x] } : null); if (ph.m > 345 && x !== 'L' && x !== 'F' && x !== 'G') return null; return c.plan.concat([ph]); };
// Bewertung: Saisonertrag nach allen Faktoren, Wirkung auf die Nachbarn, Mischkultur, Fruchtfolge
const evalCache = {};
const evalPlan = (c, plan, x) => {
  const orig = c.plan, base = c.b.cells.map((o) => o.yf[mainPi(o)]), lb = bedLight(c.b);
  // Licht nur im Umkreis neu: eigenes Feld und alle, auf die es Schatten werfen oder von denen es Schatten bekommen kann
  const near = new Set(c.b.cells.filter((o) => Math.hypot(o.x - c.x, o.z - c.z) < 0.65));
  c.plan = plan; const yf = runSim({ dry: true, bed: c.b.n, lightPart: { b: c.b, base: lb, near } }); c.plan = orig;
  let dn = 0, nn = 0; c.nb.forEach(([o]) => { const mp = o.plan[mainPi(o)]; if (!mp || !YLD[mp.k]) return; const q = c.b.cells.indexOf(o); dn += yf[q][mainPi(o)] - base[q]; nn++; });
  const qi = c.b.cells.indexOf(c); let np = -1; plan.forEach((p, i) => { if (p.k === x && !orig.includes(p) && p.stop == null && np < 0) np = i; });
  const good = [], bad = []; [...new Set(c.nb.map(([o]) => mainK(o)))].forEach((y) => { const r = compat(x, y); if (!r) return; (r[0] > 0 ? good : bad).push([nmK(y), r[1], r[2]]); });
  const A = np >= 0 ? yf.pa[qi][np] : null, da = A && A.w > 0; // Licht und Wasser über die Zeit im Beet (Planen, 82c)
  return { l: da ? A.l / A.lw : null, w: da ? A.sw / A.w : null, own: YLD[x] && np >= 0 ? yf[qi][np] : null, alt: altF(c.b, x), nb: nn ? dn / nn : 0, good, bad, rot: rotOf(c, x, st.year)[1] };
};
const evalCands = (c, d, mode) => {
  const key = c.k + '|' + simVer + '|' + planVer + '|' + mode + '|' + (mode === 'now' ? d : 0);
  if (evalCache[key]) return evalCache[key];
  const out = {}; CANDS.forEach((x) => { const pl = newPlanFor(c, x, mode, d); out[x] = pl ? evalPlan(c, pl, x) : { late: true }; });
  const fol = {}; CANDS.forEach((x) => { if (x === '.') return; const pl = followFor(c, x, d); if (pl) fol[x] = Object.assign(evalPlan(c, pl, x), { a: pl[pl.length - 1].a }); });
  const keys = Object.keys(evalCache); if (keys.length > 40) delete evalCache[keys[0]];
  return (evalCache[key] = { out, fol });
};
const planSVG = (c, d) => {
  const W = 300, H = 40, xs = (v) => 4 + (Math.max(60, Math.min(366, v)) - 60) / 306 * (W - 8);
  let s = '<svg class="ptl" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Zeitleiste der Pflanzungen auf diesem Feld">';
  [60, 91, 121, 152, 182, 213, 244, 274, 305, 335].forEach((m, q) => { s += '<text x="' + r1(xs(m + 15)) + '" y="38" font-size="8.5" font-weight="700" text-anchor="middle" fill="currentColor" opacity="0.55">' + 'MAMJJASOND'[q] + '</text>'; });
  c.plan.forEach((p) => { if (preOf(p) && p.a - PRE[p.k] >= 60) { const xa = xs(p.a - PRE[p.k]); s += '<rect x="' + r1(xa) + '" y="10" width="' + r1(Math.max(2, xs(p.a) - xa)) + '" height="10" rx="4" fill="' + (COL[p.k] || UIC.kulturKurz) + '" opacity="0.3"><title>Vorkultur auf der Fensterbank ab ' + fmt(p.a - PRE[p.k]) + '</title></rect>'; }
    const x0 = xs(p.a), x1 = xs(endOf(p)); s += '<rect x="' + r1(x0) + '" y="6" width="' + r1(Math.max(3, x1 - x0)) + '" height="18" rx="5" fill="' + (COL[p.k] || UIC.kulturKurz) + '" opacity="0.9"/>'; if (p.hw || YLD[p.k]) { const [h0, h1] = p.hw || [p.m, p.e]; const a = xs(h0), b = xs(Math.min(h1, endOf(p))); if (b > a) s += '<rect x="' + r1(a) + '" y="20" width="' + r1(b - a) + '" height="4" fill="' + UIC.weiss + '" opacity="0.7"/>'; } if (x1 - x0 > 34) s += '<text x="' + r1(x0 + 5) + '" y="18.5" font-size="9" font-weight="800" fill="' + UIC.weiss + '">' + nmK(p.k) + '</text>'; });
  s += '<line x1="' + r1(xs(d)) + '" x2="' + r1(xs(d)) + '" y1="2" y2="28" stroke="' + UIC.akzent + '" stroke-width="2"/>';
  return s + '</svg>';
};
// Auswahl des Pflanzabstands (weit, normal, eng) für die Pflanzung i des Felds
const abstRow = (c, i, all) => { const p = c.plan[i]; if (!p || SPC[p.k]) return ''; return '<div class="seg abst" role="group" aria-label="Pflanzabstand">' + [['weit', 'weit'], ['', 'normal'], ['eng', 'eng']].map(([v, n]) => '<button data-act="abstand" data-i="' + i + '" data-v="' + v + '"' + (all ? ' data-all="1"' : '') + ' aria-pressed="' + ((p.ab || '') === v) + '">' + n + '</button>').join('') + '</div>' + (p.ab ? '<div class="note">' + p.ab[0].toUpperCase() + p.ab.slice(1) + ' gepflanzt: ' + ABST[p.ab].t + '.</div>' : ''); };
const afterPlan = (quick) => { planVer++; runSim(); drawWheel(); updWheel(); refresh(true); scheduleThumbs(); save(); };
const setPlan = (c, plan, x, mode) => { c.plan = plan; c.cut = [null, null, null]; if (x === '.') c.mulch = true; else if ((mode || edMode()) === 'season') c.mulch = x === 'R'; c.ch = mainK(c); };
ACT.shift = (el) => CMD.shift(st.sel, +el.dataset.i, +el.dataset.dl);
ACT.unplant = (el) => { const p = cells[st.sel].plan[+el.dataset.i], run = p && p.a <= Math.floor(st.day); if (!p) return; CMD.unplant(st.sel, +el.dataset.i); undoToast(nmK(p.k) + (run ? ' abgeräumt' : ' gestrichen')); };
ACT.abstand = (el) => CMD.abstand(st.sel, +el.dataset.i, el.dataset.v, !!el.dataset.all);
ACT.variety = (el) => CMD.variety(st.sel, +el.dataset.i, el.value || undefined);
ACT.undo = () => undo();
// frei ist, was im Bild leer aussieht: nichts wächst gerade. Eine nur geplante spätere Pflanzung wird ersetzt, wie beim Säen über das Panel.
const czFree = (c, d) => !phaseOf(c, d);
const paintCell = (c, pt) => {
  if (pt.done.has(c)) return 'done'; const d = Math.floor(st.day), cz = isCozy();
  // Cozy: die Samentüte sät nur in freie Felder und ab heute, wie „Säen und pflanzen“
  if (cz && !czFree(c, d)) return 'busy';
  const m = cz ? 'now' : edMode(), pl = newPlanFor(c, st.brush, m, d); if (!pl) return 'late';
  if (!pt.done.size) pushUndo();
  pt.done.add(c); setPlan(c, pl, st.brush, m); if (!pt.many) { st.sel = c.k; runSim({ bed: c.b.n }); refresh(true, true); }
  return 'ok';
};
const paintDone = (pt) => { afterPlan(); goal('pinsel'); if (isCozy()) { goal('plan'); if (pt && pt.done.size) { const c = [...pt.done].pop(); figDo(c, 'kneel', LINE.plant, FX.plant, 'plant'); } } };
const updBrushBar = () => {
  const bb = $('#brushBar'); if (!bb) return; bb.style.display = st.brush && st.lvl !== 'garden' ? 'flex' : 'none'; $('#brushRow').hidden = $('#brushAll').hidden = !isCozy();
  if (st.brush) $('#brushT').textContent = isCozy() ? 'Samentüte ' + nmK(st.brush) + (SPC[st.brush] ? ' braucht ' + SPC[st.brush] + ' Felder' : '') + ': über freie Felder wischen' : 'Pinsel: ' + (st.brush === '.' ? 'Mulch' : nmK(st.brush)) + ' · über Felder ziehen';
};
// Cozy: die ganze Reihe entlang der langen Seite des Beets, nur freie Felder
// Mehrere Felder auf einmal (Reihe, alle freien Felder): einmal rechnen, dann eine Meldung mit Rückgängig.
// Passiert nichts, sagt die Meldung warum.
const czFill = (list, where) => {
  const x = st.brush; if (!x || !list.length) return 0; const pt = { done: new Set(), many: true }, why = { busy: 0, late: 0 };
  const d = Math.floor(st.day), b = list[0].b, L0 = list.filter((c) => { const ph = phaseOf(c, d); return !(ph && ph.k === x); }), frei = L0.filter((c) => czFree(c, d)), eng = isCozy() && SPC[x];
  // Große Pflanzen von selbst im richtigen Abstand (Spieletest 7, Punkt 99); Feld für Feld geht es weiterhin enger
  const pr = eng && frei[0] && newPlanFor(frei[0], x, 'now', d), bed = pr ? rankPlatz(b, pr.find((p) => p.k === x)) : 0, passt = bed ? platzWahl(b, frei, bed, b.cells.map((c) => [c, phaseOf(c, d)]).filter((e) => e[1] && SPC[e[1].k]).map(([c, p]) => [c, rankPlatz(b, p)])) : null;
  if (passt && !passt.length) { toast('Mehr ' + nmK(x) + ' passt nicht, sonst steht alles zu eng.'); return 0; }
  (passt || L0).forEach((c) => { const r = paintCell(c, pt); if (why[r] != null) why[r]++; }); const luecke = passt ? frei.length - passt.length : 0;
  const n = pt.done.size, nm = nmK(x);
  if (n) { const c = [...pt.done].pop(); st.sel = c.k; runSim({ bed: c.b.n }); refresh(true, true); paintDone(pt); undoToast(nm + ': ' + n + (n === 1 ? ' Feld ' : ' Felder ') + where + (why.busy ? ' (' + why.busy + ' belegt)' : '') + (luecke ? ', mit genug Abstand' : '')); }
  else if (why.late) toast(nm + ' passt dieses Jahr nicht mehr: ' + (SOWN[x] ? 'Aussaat' : 'Pflanzung') + ' bis ' + fmt(winIn(x, list[0].b)[1]) + '.');
  else toast(where === 'in der Reihe' ? 'In dieser Reihe ist kein Feld mehr frei.' : 'In diesem Beet ist kein Feld mehr frei.');
  return n;
};
const czRow = () => { const c0 = cells[st.sel]; if (!c0) return 0; const b = c0.b, long = b.nx >= b.nz; return czFill(b.cells.filter((c) => (long ? c.j === c0.j : c.i === c0.i)), 'in der Reihe'); };
const czBedAll = () => { const c0 = cells[st.sel]; if (!c0) return 0; return czFill(c0.b.cells.slice(), 'im Beet'); };
// ganzen Garten neu anwenden (Laden, Rückgängig, Bearbeiten)
const applyGarden = (cam) => {
  buildModel(); LAT = locNow().lat * Math.PI / 180; WX = genWX(st.year, GARD.loc);
  if (st.bed >= BEDS.length) st.bed = 0; if (st.sel >= cells.length) st.sel = 0;
  rebuildScene(); buildPergola(); buildHouse(); buildLbls(); runSim(); lastKey = ''; drawWheel(); updWheel();
  if (cam) goGarden(); else refresh(true);
  scheduleThumbs(); save(); updBrushBar();
};

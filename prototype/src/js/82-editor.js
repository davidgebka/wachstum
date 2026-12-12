// ---------- Pflanzplan-Editor ----------
// Ein Feld trägt mehrere Pflanzungen nacheinander. "Ab heute" lässt Vergangenes stehen, "ganze Saison" plant neu.
const CANDS = ['T', 'b', 'M', 'B', 'K', 'C', 'Z', 'S', 'P', 'Q', 'R', 'L', 'E', 'F', 'G', '.'];
const undoStack = [];
const pushUndo = () => { undoStack.push(JSON.stringify({ g: packGarden(), a: ACTS })); if (undoStack.length > 30) undoStack.shift(); };
const undo = () => { const s = undoStack.pop(); if (!s) return; const o = JSON.parse(s); GARD = o.g; ACTS = o.a; applyGarden(false); };
const edMode = () => st.edMode || (st.day < 100 ? 'season' : 'now');
// neuer Plan für ein Feld; null, wenn die Kultur nicht mehr in dieses Jahr passt
const newPlanFor = (c, x, mode, d) => {
  if (mode === 'season') return x === '.' ? [] : defPlan(x);
  const keep = [];
  c.plan.forEach((p) => { if (endOf(p) <= d) keep.push(p); else if (p.a < d) keep.push(Object.assign({}, p, { stop: d })); });
  if (x === '.') return keep;
  if (x === 'R') return keep.concat([Object.assign(mkPhase('R', 1), { a: d, hw: [400, 401], n: 'Erdbeere (trägt nächstes Jahr)' })]);
  const w = WIN[x], a = Math.max(d, w[0]); if (a > w[1]) return null;
  const main = mkPhase(x, a, st.vpick[x] ? { v: st.vpick[x] } : null), out = keep.concat([main]), dl = a - CROP[x].a;
  (PLAN[x] || []).slice(1).forEach((p) => { const k = p.k || x, na = p.a + dl, wk = WIN[k]; if (na <= wk[1] && na >= wk[0]) out.push(mkPhase(k, na)); });
  return out;
};
// Folgekultur: was passt nach der letzten Pflanzung noch dieses Jahr?
const nextSlot = (c, d) => { const last = c.plan.length ? Math.max(...c.plan.map(endOf)) : 0; return Math.max(d, last + 1); };
const followFor = (c, x, d) => { const a0 = nextSlot(c, d), w = WIN[x]; if (!w || isPerennial(x)) return null; const a = Math.max(a0, w[0]); if (a > w[1]) return null; const ph = mkPhase(x, a, st.vpick[x] ? { v: st.vpick[x] } : null); if (ph.m > 345 && x !== 'L' && x !== 'F' && x !== 'G') return null; return c.plan.concat([ph]); };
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
  return { own: YLD[x] && np >= 0 ? yf[qi][np] : null, nb: nn ? dn / nn : 0, good, bad, rot: rotOf(c, x, st.year)[1] };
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
  c.plan.forEach((p) => { if (PRE[p.k] && !isPerennial(p.k) && p.a - PRE[p.k] >= 60) { const xa = xs(p.a - PRE[p.k]); s += '<rect x="' + r1(xa) + '" y="10" width="' + r1(Math.max(2, xs(p.a) - xa)) + '" height="10" rx="4" fill="' + (COL[p.k] || '#9a8') + '" opacity="0.3"><title>Vorkultur auf der Fensterbank ab ' + fmt(p.a - PRE[p.k]) + '</title></rect>'; }
    const x0 = xs(p.a), x1 = xs(endOf(p)); s += '<rect x="' + r1(x0) + '" y="6" width="' + r1(Math.max(3, x1 - x0)) + '" height="18" rx="5" fill="' + (COL[p.k] || '#9a8') + '" opacity="0.9"/>'; if (p.hw || YLD[p.k]) { const [h0, h1] = p.hw || [p.m, p.e]; const a = xs(h0), b = xs(Math.min(h1, endOf(p))); if (b > a) s += '<rect x="' + r1(a) + '" y="20" width="' + r1(b - a) + '" height="4" fill="#fff" opacity="0.7"/>'; } if (x1 - x0 > 34) s += '<text x="' + r1(x0 + 5) + '" y="18.5" font-size="9" font-weight="800" fill="#fff">' + nmK(p.k) + '</text>'; });
  s += '<line x1="' + r1(xs(d)) + '" x2="' + r1(xs(d)) + '" y1="2" y2="28" stroke="#e0603f" stroke-width="2"/>';
  return s + '</svg>';
};
const candBtn = (x, e, act, extra) => {
  const nm = x === '.' ? 'Frei lassen (Mulch)' : nmK(x);
  if (e.late) return '<button class="cand" disabled><b><i style="background:' + (COL[x] || '#c8ad74') + '"></i>' + nm + '</b><span>zu spät, ' + (SOWN[x] ? 'Aussaat' : 'Pflanzung') + ' bis ' + fmt(WIN[x][1]) + '</span></button>';
  let line = e.own != null ? 'Ertrag ' + pct(e.own) : (x === '.' ? 'Platz für Nachbarn' : x === 'G' ? 'Gründüngung' : x === 'M' ? 'Blühpflanze' : 'kein Ertrag dieses Jahr');
  if (Math.abs(e.nb) >= 0.01) line += ' · Nachbarn ' + (e.nb > 0 ? '+' : '−') + Math.round(Math.abs(e.nb) * 100) + ' %';
  if (SPC[x]) line = 'braucht ' + SPCT[x] + ' · ' + line;
  if (extra) line = extra + ' · ' + line;
  const gb = (e.rot ? ['<span class="bad">' + e.rot + '</span>'] : []).concat(e.good.map((g) => '<span class="good">gut neben ' + g[0] + '</span>'), e.bad.map((g) => '<span class="bad">nicht neben ' + g[0] + (g[2] ? ': ' + g[2] : '') + '</span>')).slice(0, 2).join('');
  return '<button class="cand" data-act="' + act + '" data-ch="' + x + '" aria-pressed="' + (act === 'brush' ? st.brush === x : false) + '"><b><i style="background:' + (COL[x] || '#c8ad74') + '"></i>' + nm + '</b><span>' + line + '</span>' + gb + '</button>';
};
const editorBox = (c, d) => {
  const mode = edMode(), ev = evalCands(c, d, mode);
  let h = '<div class="edit"><h3>Pflanzplan dieses Felds</h3>' + planSVG(c, d);
  h += '<div class="plist">' + (c.plan.length ? c.plan.map((p, i) => {
    const done = endOf(p) <= d, run = p.a <= d && !done, [h0, h1] = p.hw || [p.m, p.e], prev = c.plan[i - 1], next = c.plan[i + 1], w = WIN[p.k] || [p.a, p.a];
    const can = (dl) => !isPerennial(p.k) && p.a > d && p.a + dl >= w[0] && p.a + dl <= w[1] && p.a + dl > d && (!prev || endOf(prev) < p.a + dl) && (!next || Math.min(366, p.e + dl) < next.a);
    const vs = VAR[p.k] && p.a > d ? '<select class="vsel" data-act="variety" data-i="' + i + '" aria-label="Sorte">' + [{ id: '', n: CROP[p.k].n }].concat(VAR[p.k]).map((v) => '<option value="' + v.id + '"' + ((p.v || '') === v.id ? ' selected' : '') + (v.id && !st.seeds[p.k] ? ' disabled' : '') + '>' + v.n.replace(/^[^‚]*‚|‘$/g, '') + (v.id && !st.seeds[p.k] ? ' (Samentüte fehlt)' : '') + '</option>').join('') + '</select>' : '';
    const vn = varOf(p.k, p.v);
    return '<div class="prow"><i style="background:' + (COL[p.k] || '#9a8') + '"></i><div><b>' + p.n + '</b>' + vs + (vn ? '<span class="vnote">' + vn.note + '</span>' : '') + '<span>' + (isPerennial(p.k) ? 'mehrjährig' : (SOWN[p.k] ? 'gesät ' : 'gesetzt ') + fmt(p.a)) + (YLD[p.k] && h0 < 366 ? ' · Ernte ' + fmt(h0) + '–' + fmt(Math.min(h1, endOf(p))) : '') + (p.stop != null ? ' · abgeräumt ' + fmt(p.stop) : p.frost ? ' · Frost ' + fmt(p.frost) : '') + '</span></div>'
      + '<button class="mini" data-act="shift" data-i="' + i + '" data-dl="-7" aria-label="Eine Woche früher"' + (can(-7) ? '' : ' disabled') + '>−7</button><button class="mini" data-act="shift" data-i="' + i + '" data-dl="7" aria-label="Eine Woche später"' + (can(7) ? '' : ' disabled') + '>+7</button>'
      + '<button class="mini" data-act="unplant" data-i="' + i + '" aria-label="' + (run ? 'Jetzt abräumen' : 'Entfernen') + '"' + (done ? ' disabled' : '') + '>' + (run ? 'ab' : '×') + '</button></div>';
  }).join('') : '<div class="note">Noch nichts geplant.</div>') + '</div>';
  const fk = Object.keys(ev.fol);
  if (fk.length) h += '<h4>Danach noch säen oder pflanzen</h4><div class="cands">' + fk.map((x) => candBtn(x, ev.fol[x], 'follow', 'ab ' + fmt(ev.fol[x].a))).join('') + '</div>';
  h += '<h4>Feld neu belegen</h4><div class="seg" role="group" aria-label="Wie neu belegen"><button data-act="edmode" data-m="now" aria-pressed="' + (mode === 'now') + '">Ab ' + (d === tod() ? 'heute' : fmt(d)) + '</button><button data-act="edmode" data-m="season" aria-pressed="' + (mode === 'season') + '">Ganze Saison planen</button></div>';
  h += '<div class="note">' + (mode === 'now' ? 'Was schon gewachsen ist, bleibt; die neue Kultur startet frühestens jetzt.' : 'Plant das Feld für das ganze Jahr neu, mit üblichen Terminen.') + ' Bewertet wird der Saisonertrag nach Stickstoff, Wasser, Licht, Gesundheit und Fruchtfolge.</div>';
  h += '<div class="cands">' + CANDS.map((x) => candBtn(x, ev.out[x], 'plant')).join('') + '</div>';
  h += '<h4>Mehrere Felder</h4><div class="note">Pinsel wählen, dann im Beet über Felder ziehen oder tippen.</div><div class="cands brush">' + CANDS.map((x) => (ev.out[x].late ? '' : '<button class="chipb" data-act="brush" data-ch="' + x + '" aria-pressed="' + (st.brush === x) + '"><i style="background:' + (COL[x] || '#c8ad74') + '"></i>' + (x === '.' ? 'Mulch' : nmK(x)) + '</button>')).join('') + '</div>';
  h += '<div class="btnrow"><button class="btn ghost" data-act="undo"' + (undoStack.length ? '' : ' disabled') + '>Rückgängig</button></div>';
  return h + '</div>';
};
const afterPlan = (quick) => { planVer++; runSim(); drawWheel(); updWheel(); refresh(true); scheduleThumbs(); save(); };
const setPlan = (c, plan, x) => { c.plan = plan; c.cut = [null, null, null]; if (x === '.') c.mulch = true; else if (edMode() === 'season') c.mulch = x === 'R'; c.ch = mainK(c); };
ACT.plant = (el) => { const c = cells[st.sel], x = el.dataset.ch, pl = newPlanFor(c, x, edMode(), Math.floor(st.day)); if (!pl) return; pushUndo(); setPlan(c, pl, x); afterPlan(); goal('plan'); };
ACT.follow = (el) => { const c = cells[st.sel], x = el.dataset.ch, pl = followFor(c, x, Math.floor(st.day)); if (!pl) return; pushUndo(); c.plan = pl; c.ch = mainK(c); afterPlan(); goal('folge'); };
ACT.shift = (el) => { const c = cells[st.sel], i = +el.dataset.i, p = c.plan[i]; pushUndo(); c.plan[i] = mkPhase(p.k, p.a + +el.dataset.dl, { n: p.n, v: p.v }); afterPlan(); };
ACT.unplant = (el) => { const c = cells[st.sel], i = +el.dataset.i, p = c.plan[i], d = Math.floor(st.day); pushUndo(); if (p.a <= d) c.plan[i] = Object.assign({}, p, { stop: d }); else c.plan.splice(i, 1); c.ch = mainK(c); afterPlan(); };
ACT.variety = (el) => { const c = cells[st.sel], i = +el.dataset.i, p = c.plan[i], v = el.value || undefined; if (v && !st.seeds[p.k]) return; pushUndo(); c.plan[i] = mkPhase(p.k, p.a, { v, stop: p.stop != null ? p.stop : undefined }); if (v) st.vpick[p.k] = v; else delete st.vpick[p.k]; fixOverlap(c.plan); afterPlan(); };
ACT.edmode = (el) => { st.edMode = el.dataset.m; refresh(true); };
ACT.brush = (el) => { st.brush = st.brush === el.dataset.ch ? null : el.dataset.ch; refresh(true); updBrushBar(); };
ACT.undo = () => undo();
const paintCell = (c, pt) => {
  if (pt.done.has(c)) return; const pl = newPlanFor(c, st.brush, edMode(), Math.floor(st.day)); if (!pl) return;
  if (!pt.done.size) pushUndo();
  pt.done.add(c); setPlan(c, pl, st.brush); st.sel = c.k; runSim({ bed: c.b.n }); refresh(true, true);
};
const paintDone = () => { afterPlan(); goal('pinsel'); };
const updBrushBar = () => { const bb = $('#brushBar'); if (!bb) return; bb.style.display = st.brush && st.lvl !== 'garden' ? 'flex' : 'none'; if (st.brush) $('#brushT').textContent = 'Pinsel: ' + (st.brush === '.' ? 'Mulch' : nmK(st.brush)) + ' · über Felder ziehen'; };
// ganzen Garten neu anwenden (Laden, Rückgängig, Bearbeiten)
const applyGarden = (cam) => {
  buildModel(); LAT = locNow().lat * Math.PI / 180; WX = genWX(st.year, GARD.loc);
  if (st.bed >= BEDS.length) st.bed = 0; if (st.sel >= cells.length) st.sel = 0;
  rebuildScene(); runSim(); lastKey = ''; drawWheel(); updWheel();
  if (cam) goGarden(); else refresh(true);
  scheduleThumbs(); save(); updBrushBar();
};

// ---------- Kamera ----------
const SZKC = STYLE.g('szene'); // Farben der Szene im Stil-Paket (00d-stil-bauten.js)
const vp = { w: 1, h: 1, t: 0, b: 0, s: 0, zs: 0 }; // t, b, s: oben, unten und rechts verdeckt (zb, zs: wohin es gleitet)
const wFrei = () => Math.max(200, vp.w - vp.zs);
const hEff = () => Math.max(120, vp.h - 0.6 * (vp.t + (vp.zb == null ? vp.b : vp.zb)));
const fitBed = (b) => Math.min(wFrei() / (Math.max(1.8, b.w) + 0.9), hEff() / (Math.max(1, b.d) + 1.1)); // kleine Beete nicht größer als das übliche
const fitGarden = () => Math.min(wFrei() / (LAWN.w + 0.8), hEff() / (LAWN.d + 0.7));
// Startansicht: am Rechner das ganze Grundstück; auf kleinen Bildschirmen füllen Beete und Schuppen das Bild, und der freie Rasen darf über den Rand laufen
// (höchstens doppelt so nah wie der ganze Garten). Der Hausknopf zeigt überall das ganze Grundstück (ganz).
// Gerechnet wird in Bildrichtung: u nach rechts, v nach oben, für die Blickrichtung (az, el).
const homeView = (az, el, ganz) => {
  const a = (az != null ? az : st.az) * Math.PI / 180, e = Math.max(12, Math.min(89, el != null ? el : st.el)) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), se = Math.sin(e), ce = Math.cos(e);
  const uv = (x, y, z) => [-ca * x - sa * z, y * ce + (ca * z - sa * x) * se];
  if (ganz == null) ganz = vp.w >= 900 && vp.h > 500;
  const E = ganz ? [-1, 1].flatMap((i) => [-1, 1].map((j) => uv(LAWN.x + i * LAWN.w / 2, 0, LAWN.z + j * LAWN.d / 2))).concat(waldListe().map((t) => uv(t.x, 0.9 * waldH(t.k, waldAlt(t, st.day)), t.z))).concat(STR ? [-1, 1].map((i) => uv(LAWN.x + i * LAWN.w / 2, 0, strZ() + STR.gehweg)) : []).concat(ganz ? hausKanten(a).map((p) => uv(...p)) : []) : [];
  const P = E.concat(BEDS.flatMap((b) => [-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [uv(b.x + i * b.w / 2, 0, b.z + j * b.d / 2), uv(b.x + i * b.w / 2, 1, b.z + j * b.d / 2)]))).concat([uv(SHED.x, 0, SHED.z), uv(SHED.x, SHED.top, SHED.z)]));
  const us = P.map((p) => p[0]), vs = P.map((p) => p[1]), u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
  const f = fitGarden(), r = ganz ? 0.6 : 2.2, p = Math.min(wFrei() / (u1 - u0 + r), hEff() / (v1 - v0 + r)), ppm = ganz ? p : Math.max(f, Math.min(f * 2, p));
  const u = (u0 + u1) / 2, w = ((v0 + v1) / 2 - 0.3 * ce) / se; return { tx: -ca * u - sa * w, tz: -sa * u + ca * w, ppm };
};
const fitPPM = () => (st.lvl === 'garden' ? homeView().ppm : fitBed(BEDS[st.bed]));
const curPPM = () => st.ppm || fitPPM();
const camDir = (az, el) => { const a = az * Math.PI / 180, e = Math.min(el, 89.95) * Math.PI / 180; return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };
const setOrtho = (c, w, h, p, t, az, el, oy = 0, ox = 0) => { c.left = (ox - w / 2) / p; c.right = (ox + w / 2) / p; c.top = (h / 2 + oy) / p; c.bottom = -(h / 2 - oy) / p; c.position.copy(t).add(camDir(az, el).multiplyScalar(25)); c.up.set(0, 1, 0); c.lookAt(t); c.updateProjectionMatrix(); };
const applyCam = () => {
  setOrtho(cam, vp.w, vp.h, curPPM(), new THREE.Vector3(st.tx, st.ty, st.tz), st.az, st.el, (vp.t - vp.b) / 2, vp.s / 2);
  updFade();
  cells.forEach(setVis);
  $('#angle').textContent = Math.round(((st.az % 360) + 360) % 360) + '° · ' + Math.round(st.el) + '°';
};
let anim = null;
// Zoom: im Cozy-Modus nur zwischen Garten und Beet
const zoomClamp = (p) => (isCozy() ? Math.max(Math.min(fitGarden(), homeView(st.az, st.el, true).ppm) * 0.85, Math.min(fitBed(BEDS[st.bed]) * 1.45, p)) : Math.max(40, Math.min(2600, p)));
const animTo = (to, dur) => { const from = { az: st.az, el: st.el, ppm: curPPM(), tx: st.tx, ty: st.ty, tz: st.tz }; anim = { from, to: Object.assign({}, from, to), t0: performance.now(), dur: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : (dur || 420) }; };
const near = (v, step, off) => Math.round((v - off) / step) * step + off;
const snapNow = () => {
  scheduleThumbs();
  if (isCozy()) { if (Math.abs(st.el - 30) > 0.5) animTo({ el: 30 }, 260); return; }
  if (!st.snap) return;
  const to = {};
  const a45 = near(st.az, 45, 0); if (Math.abs(a45 - st.az) < 9) to.az = a45;
  if (st.el > 80) to.el = 90; else if (Math.abs(st.el - 30) < 7) to.el = 30; else if (st.el < 6) to.el = 0;
  if (to.el === 90 && to.az === undefined) to.az = near(st.az, 90, 0);
  if (Object.keys(to).length) animTo(to, 260);
};
// Zoomstufen
const firstPlant = (b) => (b.cells.find((c) => c.ch === 'T') || b.cells.find((c) => phaseOf(c, st.day)) || b.cells[0]).k;
const setClose = (on) => { st.close = on; $('#mClose').setAttribute('aria-pressed', on); };
const focusBed = (n, k) => {
  const b = BEDS[n], changed = st.bed !== n || st.lvl === 'garden';
  st.bed = n; st.lvl = 'bed'; setClose(false); st.tsel = null; sheetNah();
  if (k != null && cells[k].b === b) st.sel = k; else if (cells[st.sel].b !== b || tutSaet()) { const f = tutSaet() && freiesFeld(b); st.sel = f ? f.k : firstPlant(b); }
  animTo({ tx: b.x, ty: b.h + 0.05, tz: b.z, ppm: fitBed(b), el: st.el > 75 ? st.el : Math.max(20, st.el) }, 650);
  if (changed) { drawWheel(); updWheel(); scheduleThumbs(); }
  refresh(true);
};
const goGarden = (ganz) => {
  if (blattAuf() && (ganz === true || nahDran())) setSheet(SH_MIN);
  st.tsel = null;
  if (st.roots) setMode('roots', false);
  st.lvl = 'garden'; setClose(false);
  { const el = st.el > 75 ? st.el : 30; animTo(Object.assign({ ty: 0.3, el }, homeView(st.az, el, ganz === true ? true : null)), 650); }
  drawWheel(); updWheel(); scheduleThumbs(); refresh(true);
};
const focusCell = (k) => {
  if (isCozy()) return focusBed(cells[k].b.n, k); // Cozy kennt nur Garten und Beet
  const c = cells[k], h = Math.max(0.25, heightOf(c.look)), was = st.bed;
  st.sel = k; st.bed = c.b.n; st.lvl = 'plant'; setClose(true);
  animTo({ tx: c.x, ty: c.h + h * 0.55, tz: c.z, ppm: Math.min(vp.h * 0.7 / (h + 0.15), 2400), el: Math.min(st.el, 22) }, 650);
  if (was !== st.bed) { drawWheel(); updWheel(); scheduleThumbs(); }
  refresh(true);
};
const unfocus = () => focusBed(st.bed);
// Zoomen ändert nur die Ansicht: Ins Beet geht es nur durch Antippen. Wer aus einem Beet weit herauszoomt, ist wieder im Garten.
const autoLevel = () => {
  const p = curPPM();
  if (st.lvl === 'plant' && p < fitBed(BEDS[st.bed]) * 1.5) { st.lvl = 'bed'; setClose(false); refresh(true); }
  else if (st.lvl === 'bed' && p < fitBed(BEDS[st.bed]) * 0.5) { st.lvl = 'garden'; drawWheel(); updWheel(); scheduleThumbs(); refresh(true); }
};
// Eingabe
const ptrs = new Map(); let gest = null, moved = 0, lastTap = 0;
// Treffer auf Pflanze (Sprite mit Deckkraft) oder Beet; d ist der Abstand zur Kamera an der Tippstelle
const pickAt = (x, y) => {
  const ndc = new THREE.Vector2(x / vp.w * 2 - 1, -(y / vp.h) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(ndc, cam);
  if (st.el <= 75) { const hits = rc.intersectObjects(cells.filter((c) => c.spr.visible).map((c) => c.spr)); for (const h of hits) { const c = h.object.userData.cell, tx = texFor(c.look, false), u = h.uv; if (!u) continue; const px = Math.floor(u.x * tx.cv.width), py = Math.floor((1 - u.y) * tx.cv.height); if (tx.alpha[(py * tx.cv.width + px) * 4 + 3] > 40) return { c, d: h.distance - 0.001, plant: true }; } }
  const objs = []; BEDS.forEach((b) => { if (b.top.visible) objs.push(b.top); if (b.box.visible) objs.push(b.box); });
  const hit = rc.intersectObjects(objs)[0];
  if (hit) { const b = hit.object.userData.bed, i = Math.max(0, Math.min(b.nx - 1, Math.floor((hit.point.x - (b.x - b.w / 2)) / CELL))), j = Math.max(0, Math.min(b.nz - 1, Math.floor((b.z + b.d / 2 - hit.point.z) / CELL))); return { c: b.cells[j * b.nx + i], d: hit.distance, plant: false }; }
  return null;
};
const pick = (x, y) => { const r = pickAt(x, y); return r ? r.c : null; };
// Obstbaum antippen: Stamm, Äste oder Krone
const pickTree = (x, y) => {
  const ndc = new THREE.Vector2(x / vp.w * 2 - 1, -(y / vp.h) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(ndc, cam); if (kAn()) rc.layers.enable(1); // Ebene 1: Träger der Baumkarten (nur Papier)
  const h = rc.intersectObjects(Object.values(TREES3).filter((T) => T.fade > 0.5).map((T) => T.g), true).find((q) => q.object.visible); if (!h) return null;
  let o = h.object; while (o && !o.userData.tree) o = o.parent; return o ? { id: o.userData.tree, d: h.distance } : null;
};
// Antippen: eine Regel. Was man sieht und genau trifft, gewinnt (Interface-Review A6).
// Alle Kandidaten mit genauem Treffer (Sprite mit Deckkraft, Mesh im Strahl) werden gesammelt, der vorderste zählt.
// Tiere ziehen nur bei genauem Treffer vor (Tiere unter 14 px Bildbreite: Mindestfläche mit 7 px Radius); der große Radius gilt nur, wenn sonst nichts getroffen ist.
const hitAt = (x, y) => {
  const ndc = new THREE.Vector2(x / vp.w * 2 - 1, -(y / vp.h) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(ndc, cam);
  const out = [], ppm = curPPM(), org = rc.ray.origin, dir = rc.ray.direction;
  const pc = pickAt(x, y); if (pc) out.push({ k: pc.plant ? 'pflanze' : 'beet', ref: pc.c, dist: pc.d });
  if (st.lvl === 'garden') { const h = huelleTreffer(rc); if (h && !(pc && pc.c.b.n === h.b)) out.push({ k: 'beet', ref: BEDS[h.b].cells[0], dist: h.d + 3 }); } // Dach und Wände führen zum Beet darunter
  if (!st.brush) { const t = pickTree(x, y); if (t) out.push({ k: 'baum', ref: t.id, dist: t.d }); }
  if (st.lvl === 'garden' && !st.brush && !st.gedit) { const o = objPick(x, y, true); if (o) out.push({ k: o.k === 'fig' ? 'figur' : 'obj', ref: o, dist: o.d }); const dk = dekoPickAt(x, y); if (dk) out.push({ k: 'deko', ref: dk.k.slice(5), dist: dk.d }); }
  // Die Figur lässt sich in Gärtnern auch in der Beetansicht antippen (dort bleibt man nach dem Gießen oft stehen)
  else if (isCozy() && !st.brush && !st.gedit) { const o = objPick(x, y, true); if (o && o.k === 'fig') out.push({ k: 'figur', ref: o, dist: o.d }); }
  const tl = faunaG.visible && !st.roots ? tapList() : [];
  tl.forEach((e) => {
    const [m, cy, size] = e, h = rayHit(rc, m); if (h) { out.push({ k: 'tier', ref: e, dist: h.distance - 0.002 }); return; }
    if ((m.isSprite ? m.scale.x : Math.min(m.userData.w || size, m.userData.h || size)) * ppm < 14) { // schmale Seite zählt: eine Schnecke ist breit, aber flach
      const p = m.position, [px, py] = proj(p.x, p.y + cy + (m.userData.h || 0) * 0.35, p.z); if (Math.hypot(px - x, py - y) < 7) out.push({ k: 'tier', ref: e, dist: p.clone().sub(org).dot(dir) - 0.002, klein: Math.hypot(px - x, py - y) < 3 }); }
  });
  // Mindestfläche: ein kleines Tier (Schnecke) geht einer Pflanze an der Stelle vor, einem Beet nicht
  out.forEach((q) => { if (q.klein) out.forEach((o) => { if (o.k === 'pflanze' && o.dist - 0.002 < q.dist) q.dist = o.dist - 0.002; }); });
  // Die Trefferfläche der Gärtnerin ist ein Sprite (in papier das Bild einer Pose, größer als die Puppe): trifft nur sie, zählt ein Tier im Radius trotzdem vorn (Katze neben ihr streicheln)
  if (!out.length || (out.every((q) => q.k === 'figur'))) {
    let best = null, bd = 1e9;
    tl.forEach((e) => { const [m, cy, size] = e, p = m.position, [px, py] = proj(p.x, p.y + cy + (m.userData.h || 0) * 0.35, p.z), r = Math.max(16, size * ppm * 0.6), dist = Math.hypot(px - x, py - y); if (dist < r && dist < bd) { bd = dist; best = e; } });
    if (best) out.push({ k: 'tier', ref: best, dist: 0 });
  }
  out.sort((a, b) => a.dist - b.dist);
  return out[0] || null;
};
const ctxZeig = (ox, oy) => {
  if (treePlace || st.gedit || st.watch || toolArm || st.roots) return;
  const h = hitAt(ox, oy);
  if (h) {
    if (h.k === 'obj' || h.k === 'figur') { objShow(h.ref); return; }
    if (h.k === 'deko') { openDekoObj(h.ref); return; }
    if (h.k === 'baum') { const w = waldById(h.ref); if (w) waldInfo(w); else selectTree(h.ref); return; }
    if ((h.k === 'pflanze' || h.k === 'beet') && h.ref) { focusBed(h.ref.b.n, h.ref.k); return; }
    return;
  }
  if (st.lvl !== 'garden') return;
  const g = groundAt(ox, oy); if (!g || !inLawn(g.x, g.z, 0)) return;
  const menu = typeof objEl !== 'undefined' && objEl; if (!menu) return;
  objAt = { k: 'boden', o: null, p: [g.x, g.y || 0, g.z] };
  const rows = [
    ['b_beet', 'Beet', () => ACT.bauen('Beete & Boden')],
    ['b_baum', 'Baum', () => ACT.bauen('Bäume & Natur')],
    ['b_deko', 'Deko & Möbel', () => ACT.bauen('Möbel & Deko')],
    ['b_weg', 'Weg', () => (typeof wegDialog === 'function' ? wegDialog() : ACT.bauen('Beete & Boden'))]
  ];
  menu.innerHTML = '<div class="omH" style="grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;padding-left:6px"><b>Hier bauen</b><button type="button" class="omX" aria-label="Schließen">×</button></div>'
    + rows.map(([id, lbl]) => '<button type="button" class="omB" data-ctx="' + id + '">' + esc(lbl) + '</button>').join('');
  menu.hidden = false;
  menu.querySelector('.omX').onclick = () => objClose();
  menu.querySelectorAll('[data-ctx]').forEach((btn) => {
    btn.onclick = () => { const r = rows.find((x) => x[0] === btn.dataset.ctx); objClose(); if (r) r[2](); };
  });
  if (typeof knopfZeichen === 'function') knopfZeichen();
  const r = stageEl.getBoundingClientRect(), mw = menu.offsetWidth || 200, mh = menu.offsetHeight || 180;
  menu.style.left = Math.max(8, Math.min(r.width - mw - 8, ox - mw / 2)) + 'px';
  menu.style.top = Math.max(8, Math.min(r.height - mh - 8, oy - 24)) + 'px';
};
canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); ctxZeig(e.offsetX, e.offsetY); });
// Malen (Pflanz-Editor mit gewähltem Pinsel) und Verschieben (Garten bearbeiten)
let paintS = null, drag = null;
const groundAt = (x, y) => { const ndc = new THREE.Vector2(x / vp.w * 2 - 1, -(y / vp.h) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(ndc, cam); const t = -rc.ray.origin.y / rc.ray.direction.y; return t > 0 || rc.ray.direction.y !== 0 ? rc.ray.origin.clone().add(rc.ray.direction.clone().multiplyScalar(t)) : null; };
const pickMovable = (x, y) => {
  const ndc = new THREE.Vector2(x / vp.w * 2 - 1, -(y / vp.h) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(ndc, cam); if (kAn()) rc.layers.enable(1);
  const cand = Object.values(TREES3).filter((T) => !T.t.k).map((T) => [T.g, { tree: T.t, spec: T.t, id: T.t.id }]).concat([[shedG, 'shed'], [heap, 'heap'], [barrel, 'shed']].concat(GARD.heap2 ? [[heap2, 'heap2']] : []).concat(BEDS.map((b) => [b.box, b]).concat(BEDS.map((b) => [b.top, b]))));
  let best = null; cand.forEach(([o, w]) => { const h = rc.intersectObject(o, true)[0]; if (h && (!best || h.distance < best.d)) best = { d: h.distance, w }; });
  return best ? best.w : null;
};
// Ein Tipp, der im Garten beginnt, gehört dem Garten: Öffnet er beim Loslassen ein Menü unter dem Finger, schickt der Browser den Klick
// noch an den Knopf, der jetzt dort liegt (so war eine Bank sofort wieder abgebaut). Dieser eine Klick wird verworfen.
let tippStart = null;
document.addEventListener('pointerdown', (e) => { tippStart = e.target; }, true);
document.addEventListener('click', (e) => { if (e.detail > 0 && tippStart === canvas && e.target !== canvas) { e.stopImmediatePropagation(); e.preventDefault(); } tippStart = null; }, true);
// Mit der Maus gedrückt halten und ziehen verschiebt, was darunter steht (Spieletest 8, Punkt 133); Touch-Langdruck öffnet das Kontextmenü (216)
let haltZug = 0, ctxTmr = 0; const ctxRingEl = document.getElementById('ctxRing');
const haltAus = () => { clearTimeout(haltZug); haltZug = 0; clearTimeout(ctxTmr); ctxTmr = 0; if (ctxRingEl) { ctxRingEl.classList.remove('run'); ctxRingEl.hidden = true; } };
canvas.addEventListener('pointerdown', (e) => {
  haltAus(); if (e.pointerType === 'mouse' && e.button === 0 && !e.shiftKey && !treePlace && !st.brush && !st.gedit && !st.watch && !toolArm && st.lvl === 'garden' && !st.roots) { const { pointerId, offsetX, offsetY, clientX, clientY } = e; haltZug = setTimeout(() => { haltZug = 0; if (ptrs.has(pointerId) && moved < 6 && !treePlace) handGreif({ pointerId, offsetX, offsetY, clientX, clientY }); }, 380); }
  if (e.pointerType === 'touch' && ptrs.size === 0 && !treePlace && !st.brush && !st.gedit && !st.watch && !toolArm && !st.roots) { const { pointerId, offsetX, offsetY, clientX, clientY } = e; if (ctxRingEl) { ctxRingEl.style.left = clientX + 'px'; ctxRingEl.style.top = clientY + 'px'; ctxRingEl.hidden = false; void ctxRingEl.offsetWidth; ctxRingEl.classList.add('run'); } ctxTmr = setTimeout(() => { ctxTmr = 0; if (ctxRingEl) { ctxRingEl.classList.remove('run'); ctxRingEl.hidden = true; } if (ptrs.size === 1 && ptrs.has(pointerId) && moved < 8) { ptrs.delete(pointerId); try { navigator.vibrate && navigator.vibrate(18); } catch (_) {} ctxZeig(offsetX, offsetY); } }, 500); }
  if (st.brush && st.lvl !== 'garden' && ptrs.size === 0) { const c = pick(e.offsetX, e.offsetY); if (c && c.b.n === st.bed && (!isCozy() || czFree(c, Math.floor(st.day)))) { canvas.setPointerCapture(e.pointerId); paintS = { id: e.pointerId, done: new Set() }; paintCell(c, paintS); e.preventDefault(); return; } }
  if (zugAn(e)) { canvas.setPointerCapture(e.pointerId); return; } zugZwei();
  if (pzZug && pzZug.mal) pzZwei();
  if (treePlace && ptrs.size === 0 && pzGreif(e)) { canvas.setPointerCapture(e.pointerId); return; }
  if (st.gedit && !treePlace && st.lvl === 'garden' && ptrs.size === 0) { const w = pickMovable(e.offsetX, e.offsetY), g = groundAt(e.offsetX, e.offsetY); if (w && g) { canvas.setPointerCapture(e.pointerId); const o = typeof w === 'string' ? GARD[w] : w.spec; drag = { id: e.pointerId, w, o, x0: o.x, z0: o.z, gx: g.x, gz: g.z, A: pzFuer(w) }; gselect(w); return; } }
 ptrs.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); moved = 0; anim = null; camBack = null; gest = ptrs.size === 1 ? (e.button === 2 || e.shiftKey || isCozy() ? 'pan' : 'rot') : 'two'; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; gest = { d: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; } });
const panBy = (dx, dy) => { const p = curPPM(); const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1); const m = right.multiplyScalar(-dx / p).add(up.multiplyScalar(dy / p)); st.tx = Math.max(-5, Math.min(5, st.tx + m.x)); st.ty = Math.max(-0.6, Math.min(3, st.ty + m.y)); st.tz = Math.max(-4, Math.min(4, st.tz + m.z)); };
canvas.addEventListener('pointermove', (e) => {
  if (paintS && e.pointerId === paintS.id) { const c = pick(e.offsetX, e.offsetY); if (c && c.b.n === st.bed) paintCell(c, paintS); return; }
  if (pzZieh(e) || zugWeiter(e)) return;
  if (drag && e.pointerId === drag.id) { const g = groundAt(e.offsetX, e.offsetY); if (g) { if (drag.A && !drag.zeigt) { drag.zeigt = 1; pzZeichne(pzListe(drag.A.frei), drag.A.rect); } moveThing(drag, drag.x0 + g.x - drag.gx, drag.z0 + g.z - drag.gz); } return; }
  const p = ptrs.get(e.pointerId); if (!p) return;
  const dx = e.offsetX - p.x, dy = e.offsetY - p.y; p.x = e.offsetX; p.y = e.offsetY; moved += Math.abs(dx) + Math.abs(dy);
  // Planung: Ziehen nach rechts dreht den Garten mit nach rechts
  if (ptrs.size === 1) { if (gest === 'rot') { st.az += dx * 0.4; st.el = Math.max(0, Math.min(90, st.el + dy * 0.35)); } else panBy(dx, dy); }
  else if (ptrs.size === 2 && typeof gest === 'object') { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; st.ppm = zoomClamp(curPPM() * d / gest.d); if (!isCozy()) st.az -= (ang - gest.ang) * 180 / Math.PI; panBy(mx - gest.mx, my - gest.my); gest = { d, ang, mx, my }; }
  if (moved >= 6) { haltAus(); folgePause(); }
  applyCam();
});
const endPtr = (e) => { haltAus();
  if (paintS && e.pointerId === paintS.id) { const p = paintS; paintS = null; paintDone(p); return; }
  if (drag && e.pointerId === drag.id) { const d = drag; drag = null; pzWeg(); moveDone(d); return; }
  if (pzEnde(e) || zugEnde(e)) return;
  if (!ptrs.has(e.pointerId)) return; const wasTwo = typeof gest === 'object'; ptrs.delete(e.pointerId);
  if (ptrs.size === 0) {
    if (moved < 6) {
      const now = e.timeStamp || performance.now(); // Zeitpunkt des Tippens, nicht der Verarbeitung: sonst geht der Doppeltipp verloren, wenn das Bild stockt
      // Baum pflanzen: der Tipp wählt den Platz
      if (tpTap(e.offsetX, e.offsetY)) { lastTap = now; return; }
      // Cozy: ein gewähltes Werkzeug geht vor, sonst fängt ein vorbeifliegendes Tier den Tipp ab
      if (isCozy() && toolTap(pick(e.offsetX, e.offsetY))) { lastTap = now; return; }
      // eine Regel: der vorderste genaue Treffer gewinnt (hitAt)
      const h = hitAt(e.offsetX, e.offsetY), c = h && (h.k === 'pflanze' || h.k === 'beet') ? h.ref : null;
      // Handy: Ein Tipp neben das offene Blatt schließt es; im Beet-Fokus führt er zurück in den Garten
      if (blattAuf() && !st.gedit && !st.brush && !czPick && (st.lvl === 'garden' || (isCozy() && !h))) { setSheet(SH_MIN); if (!h) { if (st.lvl !== 'garden') goGarden(); lastTap = now; return; } }
      if (st.watch && h && h.k !== 'tier' && st.lvl === 'garden' && schauTipp(h)) { lastTap = now; return; }
      if (h && h.k === 'tier') { if (st.watch) schauTier(h.ref[0]); const txt = h.ref[3](); if (txt) showTip(h.ref[0], txt); lastTap = now; return; }
      // Cozy: reife Pflanze antippen erntet
      if (isCozy() && c && czTapRipe(c)) { lastTap = now; return; }
      if (h && h.k === 'baum') { if (isCozy() && ripeTree(treeById(h.ref) || {}, today()).length) { czPickShow(treeById(h.ref)); lastTap = now; return; } objClose(); const w = waldById(h.ref); if (w) waldInfo(w); else selectTree(h.ref); lastTap = now; return; }
      // Kompost, Tonne, Schuppen, Figur: kleines Menü am Objekt; ein Tipp ins Leere schließt ein offenes Menü
      if (h && (h.k === 'obj' || h.k === 'figur')) { objShow(h.ref); lastTap = now; return; }
      if (h && h.k === 'deko') { openDekoObj(h.ref); lastTap = now; return; }
      if (!h && objTap(e.offsetX, e.offsetY)) { lastTap = now; return; }
      // 215: Klick nach draußen verlässt den Beet-Fokus (laufendes Säen/Auswählen wird zuerst beendet)
      if (!h && st.lvl !== 'garden' && !st.gedit) {
        if (st.brush) { st.brush = null; updBrushBar(); renderPanel(); lastTap = now; return; }
        if (czPick) { czPick = false; renderPanel(); lastTap = now; return; }
        goGarden();
        if (isCozy()) { const g = groundAt(e.offsetX, e.offsetY); if (g) { FIG.queue = null; folgeAn(); walkTo(g.x, g.z); } }
        lastTap = now; return;
      }
      if (!h && isCozy()) { const g = groundAt(e.offsetX, e.offsetY); if (g) { FIG.queue = null; folgeAn(); walkTo(g.x, g.z); } }
      if (c) {
        if (st.lvl === 'garden' || c.b.n !== st.bed) focusBed(c.b.n, c.k);
        else { if (now - lastTap < 350 && c.k === st.sel && !isCozy()) focusCell(c.k); else { st.sel = c.k; refresh(); } }
      }
      lastTap = now;
    } else { if (wasTwo) autoLevel(); snapNow(); }
  }
};
canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', endPtr);
let wheelT = 0;
const radZoom = (e) => { e.preventDefault(); anim = null; camBack = null; folgePause(); st.ppm = zoomClamp(curPPM() * Math.exp(-e.deltaY * 0.0015)); applyCam(); clearTimeout(wheelT); wheelT = setTimeout(autoLevel, 180); };
[canvas, $('#bedLbls')].forEach((el) => el.addEventListener('wheel', radZoom, { passive: false })); // auch über den Beetschildern
// ---------- Ansichtswürfel ----------
const cubeC = $('#cube'), CR = new THREE.WebGLRenderer({ canvas: cubeC, antialias: LIC.antialias, alpha: true }); CR.setPixelRatio(Math.min(window.devicePixelRatio || 1, LIC.pixelMax));
const cScene = new THREE.Scene(), cCam = new THREE.OrthographicCamera(-1.75, 1.75, 1.75, -1.75, -10, 10);
const faceTex = (t, bg) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const north = t === 'N', ink = SZKC.wuerfelRand || SZKC.wuerfelSchrift, acc = STYLE.c('akzent') || TOPF.terrakotta, paper = bg || SZKC.wuerfelSeite; g.fillStyle = north ? acc : paper; g.fillRect(0, 0, 128, 128); g.strokeStyle = ink; g.lineWidth = 8; g.strokeRect(4, 4, 120, 120); g.strokeStyle = north ? 'rgba(247,242,231,0.55)' : 'rgba(28,23,22,0.18)'; g.lineWidth = 2; g.strokeRect(14, 14, 100, 100); if (t === 'Oben') { g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.arc(64, 64, 34, 0, Math.PI * 2); g.stroke(); g.fillStyle = acc; g.beginPath(); g.moveTo(64, 22); g.lineTo(72, 36); g.lineTo(56, 36); g.closePath(); g.fill(); } g.fillStyle = north ? (SZKC.wuerfelSeite || TOPF.papier) : (SZKC.wuerfelSchrift || ink); g.font = '800 ' + (t.length > 4 ? 26 : t.length > 2 ? 32 : 48) + 'px Manrope, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 64, 67); return new THREE.CanvasTexture(c); };
const cube = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), [['O', SZKC.wuerfelSeite], ['W', SZKC.wuerfelSeite], ['Oben', SZKC.wuerfelOben], ['Unten', SZKC.wuerfelUnten], ['S', SZKC.wuerfelSeite], ['N', SZKC.wuerfelSeite]].map(([t, b]) => new THREE.MeshBasicMaterial({ map: faceTex(t, b) })));
cube.material[2].map.center.set(0.5, 0.5); cube.material[2].map.rotation = Math.PI; cScene.add(cube);
const ringM = new THREE.Mesh(new THREE.RingGeometry(1.74, 1.92, 64), new THREE.MeshBasicMaterial({ color: SZKC.kompassRing || SZKC.wuerfelRand, side: THREE.DoubleSide })); ringM.rotation.x = -Math.PI / 2; ringM.position.y = -1.05; cScene.add(ringM);
const hl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshBasicMaterial({ color: SZKC.kompassPunkt || STYLE.c('akzent'), transparent: true, opacity: 0.9, depthTest: false })); hl.visible = false; cScene.add(hl);
let _cubeKey = '';
const cubeSize = () => { const r = cubeC.getBoundingClientRect(); CR.setSize(r.width, r.height, false); _cubeKey = ''; };
const renderCube = () => {
  const k = st.az.toFixed(2) + '|' + st.el.toFixed(2) + '|' + (hl.visible ? hl.position.x + ',' + hl.position.y + ',' + hl.position.z : '0');
  if (k === _cubeKey) return;
  _cubeKey = k;
  cCam.position.copy(camDir(st.az, st.el).multiplyScalar(5)); cCam.up.set(0, 1, 0); cCam.lookAt(0, 0, 0); cCam.zoom = 0.72; cCam.updateProjectionMatrix(); CR.render(cScene, cCam);
};
const cubeHit = (e) => { const r = cubeC.getBoundingClientRect(), ndc = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(ndc, cCam); const h = rc.intersectObject(cube)[0]; if (!h) return null; const p = h.point; return [p.x, p.y, p.z].map((q) => (Math.abs(q) > 0.55 ? Math.sign(q) : 0)); };
cubeC.addEventListener('pointermove', (e) => { const v = cubeHit(e); hl.visible = !!v; if (v) hl.position.set(v[0] * 1.02, v[1] * 1.02, v[2] * 1.02); });
cubeC.addEventListener('pointerleave', () => { hl.visible = false; });
cubeC.addEventListener('click', (e) => {
  const v = cubeHit(e); if (!v) return; const [x, y, z] = v, to = {};
  if (x || z) { let a = Math.atan2(x, -z) * 180 / Math.PI; a = st.az + ((((a - st.az) % 360) + 540) % 360 - 180); to.az = a; }
  to.el = y > 0 ? (x || z ? 30 : 90) : 0;
  if (to.el === 90 && to.az === undefined) to.az = near(st.az, 90, 0);
  animTo(to); scheduleThumbs(500);
});
$('#vTop').onclick = () => animTo({ el: 90, az: near(st.az, 90, 0) });
$('#vIso').onclick = () => { animTo({ el: 30, az: near(st.az - 45, 90, 0) + 45 }); scheduleThumbs(500); };
$('#snap').onclick = (e) => { st.snap = !st.snap; e.currentTarget.setAttribute('aria-pressed', st.snap); };

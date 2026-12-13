// ---------- Figur im Cozy-Modus ----------
// Flach gezeichnet wie die Pflanzen. Reine Darstellung: die Figur ändert nie Modelldaten.
const CW = 160, CH = 240;
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')'; };
// pose: idle | walk | kneel | water | basket; f: Bild im Laufzyklus 0–3; back: von hinten
const drawChr = (g, ch, pose, f, back) => {
  const skin = CHR.skin[ch.skin], hairC = CHR.hairC[ch.hairC], top = CHR.top[ch.top], pants = CHR.pantsC[ch.pantsC], boots = CHR.boots[ch.boots];
  const ph = f / 4 * Math.PI * 2, walk = pose === 'walk', sw = walk ? Math.sin(ph) : 0, bob = walk ? -Math.abs(Math.cos(ph)) * 4 : 0;
  const kneel = pose === 'kneel', low = kneel ? 46 : 0, cx = 80, by = bob + low;
  const rr = (x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); };
  const circ = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  // Schatten am Boden
  g.fillStyle = 'rgba(40,30,20,0.18)'; g.beginPath(); g.ellipse(cx, 234, 34, 6, 0, 0, 7); g.fill();
  // Beine und Stiefel
  if (kneel) {
    rr(cx - 26, 196, 52, 22, 10, pants); rr(cx - 30, 212, 26, 20, 7, boots); rr(cx + 6, 214, 28, 18, 7, shade(boots, 0.85));
  } else {
    [-1, 1].forEach((s) => { const o = s * sw * 9, lift = walk && s * sw > 0.3 ? -5 : 0, x = cx + s * 13 - 10 + o; rr(x, 158 + by, 20, 62 + lift, 8, s < 0 ? pants : shade(pants, 0.9)); rr(x - 2, 210 + by + lift, 24, 22, 8, s < 0 ? boots : shade(boots, 0.88)); });
  }
  // Rumpf
  const ty = 96 + by;
  rr(cx - 30, ty, 60, 70, 22, top);
  if (ch.pants === 'latz') { rr(cx - 22, ty + 26, 44, 46, 10, pants); if (!back) { rr(cx - 10, ty + 34, 20, 14, 4, shade(pants, 0.85)); circ(cx - 17, ty + 30, 3.2, '#e8d48a'); circ(cx + 17, ty + 30, 3.2, '#e8d48a'); } g.strokeStyle = pants; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 17, ty + 30); g.lineTo(cx - 20, ty + 4); g.moveTo(cx + 17, ty + 30); g.lineTo(cx + 20, ty + 4); g.stroke(); }
  else rr(cx - 30, ty + 52, 60, 18, 8, pants);
  // Arme: schwingen beim Gehen gegen die Beine
  const arm = (s, ang, len) => { const x0 = cx + s * 27, y0 = ty + 14, x1 = x0 + Math.sin(ang) * len * s, y1 = y0 + Math.cos(ang) * len; g.strokeStyle = s < 0 ? top : shade(top, 0.9); g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); circ(x1, y1 + 3, 7.5, skin); return [x1, y1 + 3]; };
  let hand = null;
  if (pose === 'water') { arm(-1, 0.15, 44); hand = arm(1, 1.25, 40); }
  else if (pose === 'basket') { arm(-1, 0.55, 40); hand = arm(1, 0.55, 40); }
  else if (kneel) { arm(-1, 0.6, 46); hand = arm(1, 0.5, 48); }
  else { arm(-1, 0.18 - sw * 0.45, 46); arm(1, 0.18 + sw * 0.45, 46); }
  // Gießkanne oder Korb in der Hand
  if (pose === 'water' && hand) { const [hx, hy] = hand; rr(hx - 4, hy - 6, 30, 24, 6, '#5f9a8a'); g.strokeStyle = '#5f9a8a'; g.lineWidth = 5; g.beginPath(); g.moveTo(hx + 24, hy); g.lineTo(hx + 40, hy - 12); g.stroke(); g.fillStyle = 'rgba(120,180,220,0.75)'; [0, 1, 2].forEach((q) => { g.beginPath(); g.arc(hx + 42 + q * 3, hy - 4 + q * 9, 2.2, 0, 7); g.fill(); }); }
  if (pose === 'basket') { const yb = ty + 54; g.strokeStyle = '#a5763a'; g.lineWidth = 4; g.beginPath(); g.arc(cx, yb, 20, Math.PI, 0); g.stroke(); rr(cx - 26, yb, 52, 26, 8, '#c8964f'); circ(cx - 10, yb - 2, 7, '#e0603f'); circ(cx + 6, yb - 4, 7, '#7aa84e'); }
  // Kopf
  const hy = 62 + by, hr = 32;
  rr(cx - 8, hy + 24, 16, 14, 5, shade(skin, 0.9));
  circ(cx, hy, hr, skin);
  const hs = CHR.hair[ch.hair];
  if (back) {
    if (hs !== 'glatze') { g.fillStyle = hairC; g.beginPath(); g.arc(cx, hy, hr + 1.5, Math.PI * 0.92, Math.PI * 2.08); g.lineTo(cx + hr * 0.9, hy + 16); g.quadraticCurveTo(cx, hy + 30, cx - hr * 0.9, hy + 16); g.fill(); }
    if (hs === 'locken') for (let q = 0; q < 9; q++) circ(cx + Math.cos(Math.PI + q / 8 * Math.PI) * hr, hy - 2 + Math.sin(Math.PI + q / 8 * Math.PI) * hr * 0.9, 9, hairC);
  } else {
    if (hs === 'kurz' || hs === 'zopf' || hs === 'dutt') { g.fillStyle = hairC; g.beginPath(); g.arc(cx, hy, hr + 1.5, Math.PI * 1.03, Math.PI * 1.97); g.quadraticCurveTo(cx + 14, hy - 16, cx - 4, hy - 20); g.quadraticCurveTo(cx - 20, hy - 10, cx - hr - 1, hy - 1); g.fill(); }
    if (hs === 'locken') for (let q = 0; q < 9; q++) circ(cx + Math.cos(Math.PI + q / 8 * Math.PI) * (hr - 2), hy - 4 + Math.sin(Math.PI + q / 8 * Math.PI) * (hr - 4), 10, hairC);
    // Gesicht
    if (pose === 'idle' && f === 1) { g.strokeStyle = '#2b2320'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 16, hy + 5); g.lineTo(cx - 8, hy + 5); g.moveTo(cx + 8, hy + 5); g.lineTo(cx + 16, hy + 5); g.stroke(); } else { circ(cx - 12, hy + 4, 3.6, '#2b2320'); circ(cx + 12, hy + 4, 3.6, '#2b2320'); }
    g.fillStyle = 'rgba(230,110,100,0.35)'; g.beginPath(); g.arc(cx - 20, hy + 13, 5.5, 0, 7); g.arc(cx + 20, hy + 13, 5.5, 0, 7); g.fill();
    g.strokeStyle = '#7a3b2a'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.arc(cx, hy + 11, 6, 0.25, Math.PI - 0.25); g.stroke();
  }
  if (hs === 'zopf') { for (let q = 0; q < 4; q++) circ(cx + (back ? -1 : 1) * (hr - 2) + q * 1.5, hy + 12 + q * 11, 8 - q * 0.8, shade(hairC, q % 2 ? 0.88 : 1)); }
  if (hs === 'dutt') circ(cx, hy - hr - 6, 13, hairC);
  // Hut
  if (ch.hat === 'stroh') { g.fillStyle = '#e6c46e'; g.beginPath(); g.ellipse(cx, hy - 18, 54, 12, 0, 0, 7); g.fill(); rr(cx - 26, hy - 44, 52, 28, 12, '#ebcd7c'); g.fillStyle = '#c9553a'; g.fillRect(cx - 26, hy - 24, 52, 7); }
  else if (ch.hat === 'sonne') { g.fillStyle = '#f2e2c0'; g.beginPath(); g.ellipse(cx, hy - 16, 62, 15, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx, hy - 26, 30, 22, 0, Math.PI, 0); g.fill(); g.fillStyle = '#7fb0c9'; g.fillRect(cx - 30, hy - 26, 60, 7); circ(cx + 26, hy - 22, 6, '#e0603f'); }
  else if (ch.hat === 'kranz') { ['#e0603f', '#f2c14e', '#ffffff', '#b0546e', '#f2c14e', '#e8902c', '#ffffff'].forEach((col, q) => { const a = Math.PI * (1.08 + q * 0.14), x = cx + Math.cos(a) * (hr + 1), y = hy - 6 + Math.sin(a) * (hr * 0.72); circ(x, y, 7, col); circ(x, y, 2.6, '#c98a1f'); }); g.strokeStyle = '#5a8f4e'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, hy - 6, hr + 1, hr * 0.72, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
  else if (ch.hat === 'kappe') { const kc = CHR.pantsC[(ch.pantsC + 1) % CHR.pantsC.length]; g.fillStyle = kc; g.beginPath(); g.arc(cx, hy - 4, hr + 2, Math.PI, 0); g.fill(); if (!back) { g.fillStyle = shade(kc, 0.8); g.beginPath(); g.ellipse(cx + 22, hy - 6, 26, 7, 0.08, 0, 7); g.fill(); } circ(cx, hy - hr - 2, 4, shade(kc, 0.8)); }
  else if (ch.hat === 'muetze') { const mc = CHR.top[(ch.top + 2) % CHR.top.length]; g.fillStyle = mc; g.beginPath(); g.arc(cx, hy - 6, hr + 2, Math.PI, 0); g.fill(); rr(cx - hr - 3, hy - 12, 2 * hr + 6, 13, 6, shade(mc, 0.85)); circ(cx, hy - hr - 10, 9, '#f4efe4'); }
};
// Texturen je Pose und Bild, neu bei geändertem Aussehen
let chrTex = {}, chrKey = '';
const chrNow = () => (st.chr ? Object.assign({}, CHR0, st.chr) : CHR0);
const texChr = (pose, f, back) => {
  const key = JSON.stringify(chrNow()); if (key !== chrKey) { Object.values(chrTex).forEach((t) => t.dispose()); chrTex = {}; chrKey = key; }
  const k = pose + f + (back ? 'b' : 'f'); if (chrTex[k]) return chrTex[k];
  return (chrTex[k] = spriteTex(CW, CH, (g) => drawChr(g, chrNow(), pose, f, back)));
};
// senkrechte Fläche, die sich nur um die Hochachse zur Kamera dreht: so verdecken Beete die Figur richtig
const chrGeo = new THREE.PlaneGeometry(1, 1); chrGeo.translate(0, 0.5, 0);
const chrM = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
const chr = new THREE.Mesh(chrGeo, chrM); chr.visible = false; scene.add(chr);
const CHRH = 0.7; // Höhe in Metern: klein und rund, passend zu den Beeten
const FIG = { x: 0, z: 0, path: [], face: 1, back: false, pose: 'idle', t: 0, goal: '', look: null, act: null, queue: null, ripeT: 0, idle: 0, slow: false, blink: 0 };
// Arbeit zeigen: hinlaufen, dann die passende Haltung. Die Wirkung kam vorher schon über CMD.
const figDo = (target, pose, line, fx) => { if (!isCozy()) return; if (target) walkTo(target.x, target.z, target); FIG.slow = false; FIG.queue = { pose, line, fx }; };
// ---------- Laufraster und Wegsuche (A*) ----------
const GRID = { s: 0.1, nx: 0, nz: 0, x0: 0, z0: 0, free: null, key: '' };
const blockers = () => {
  const out = [];
  BEDS.forEach((b) => out.push(['r', b.x, b.z, b.w / 2 + 0.12, b.d / 2 + 0.12]));
  if (GARD.tree.on) out.push(['c', TREE.x, TREE.z, 0.24]);
  out.push(['r', SHED.x, SHED.z, 0.6, 0.5], ['c', BARREL.x, BARREL.z, 0.36], ['r', GARD.heap.x, GARD.heap.z, 0.52, 0.52]);
  if (GARD.pile) out.push(['c', GARD.heap.x + 0.75, GARD.heap.z + 0.05, 0.34]);
  return out;
};
const buildGrid = () => {
  const bl = blockers(), key = JSON.stringify([LAWN.w, LAWN.d, bl]); if (key === GRID.key) return; GRID.key = key;
  const s = GRID.s, m = 0.22; GRID.x0 = LAWN.x - LAWN.w / 2 + m; GRID.z0 = LAWN.z - LAWN.d / 2 + m;
  GRID.nx = Math.max(2, Math.floor((LAWN.w - 2 * m) / s) + 1); GRID.nz = Math.max(2, Math.floor((LAWN.d - 2 * m) / s) + 1);
  GRID.free = new Uint8Array(GRID.nx * GRID.nz);
  for (let j = 0; j < GRID.nz; j++) for (let i = 0; i < GRID.nx; i++) {
    const x = GRID.x0 + i * s, z = GRID.z0 + j * s;
    GRID.free[j * GRID.nx + i] = bl.some(([t, bx, bz, a, b]) => (t === 'r' ? Math.abs(x - bx) < a && Math.abs(z - bz) < b : Math.hypot(x - bx, z - bz) < a)) ? 0 : 1;
  }
};
const gIdx = (x, z) => { const i = Math.round((x - GRID.x0) / GRID.s), j = Math.round((z - GRID.z0) / GRID.s); return i < 0 || j < 0 || i >= GRID.nx || j >= GRID.nz ? -1 : j * GRID.nx + i; };
const gPos = (q) => [GRID.x0 + (q % GRID.nx) * GRID.s, GRID.z0 + Math.floor(q / GRID.nx) * GRID.s];
const nearestFree = (x, z, score) => { let best = -1, bv = 1e9; for (let q = 0; q < GRID.free.length; q++) { if (!GRID.free[q]) continue; const [px, pz] = gPos(q), v = Math.hypot(px - x, pz - z) + (score ? score(px, pz) : 0); if (v < bv) { bv = v; best = q; } } return best; };
const losFree = (a, b) => { const [ax, az] = gPos(a), [bx, bz] = gPos(b), n = Math.ceil(Math.hypot(bx - ax, bz - az) / (GRID.s * 0.5)); for (let k = 1; k < n; k++) { const q = gIdx(ax + (bx - ax) * k / n, az + (bz - az) * k / n); if (q < 0 || !GRID.free[q]) return false; } return true; };
const astar = (a, b) => {
  if (a < 0 || b < 0) return null; const N = GRID.free.length, nx = GRID.nx, gs = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const [bx, bz] = gPos(b), hh = (q) => { const [x, z] = gPos(q), dx = Math.abs(x - bx), dz = Math.abs(z - bz); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
  const heap = [[hh(a), a]], push = (v) => { heap.push(v); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  gs[a] = 0;
  while (heap.length) {
    const [, q] = pop(); if (closed[q]) continue; closed[q] = 1; if (q === b) break;
    const i = q % nx, j = (q - i) / nx;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= GRID.nz) continue;
      const n = jj * nx + ii; if (!GRID.free[n] || closed[n]) continue;
      if (di && dj && (!GRID.free[j * nx + ii] || !GRID.free[jj * nx + i])) continue; // keine Ecken schneiden
      const g2 = gs[q] + (di && dj ? 1.414 : 1) * GRID.s; if (g2 < gs[n]) { gs[n] = g2; from[n] = q; push([g2 + hh(n), n]); }
    }
  }
  if (!closed[b]) return null;
  const raw = []; for (let q = b; q >= 0; q = from[q]) raw.push(q); raw.reverse();
  // Weg glätten: nur Punkte behalten, zwischen denen keine freie Sichtlinie besteht
  const out = [raw[0]]; let k = 0; while (k < raw.length - 1) { let m = raw.length - 1; while (m > k + 1 && !losFree(raw[k], raw[m])) m--; out.push(raw[m]); k = m; }
  return out.map(gPos);
};
// Ziel: der freie Platz am Beetrand, der dem Feld am nächsten liegt
const walkTo = (x, z, look) => {
  buildGrid(); FIG.slow = false;
  let a = gIdx(FIG.x, FIG.z); if (a < 0 || !GRID.free[a]) { a = nearestFree(FIG.x, FIG.z); if (a >= 0) [FIG.x, FIG.z] = gPos(a); }
  // an Beeten lieber auf der Seite zur Kamera stehen, damit die Figur nicht hinter den Pflanzen verschwindet
  const cd = camDir(st.az, st.el), front = look ? 1.6 : 0;
  const b = nearestFree(x, z, (px, pz) => 0.12 * Math.hypot(px - FIG.x, pz - FIG.z) - front * Math.max(-0.9, Math.min(0.9, (px - x) * cd.x + (pz - z) * cd.z)));
  const p = astar(a, b); FIG.path = p ? p.slice(1) : []; FIG.look = look || null;
  return !!p;
};
const figToCell = (c) => walkTo(c.x, c.z, c);
const figPlace = (c) => { buildGrid(); const q = nearestFree(c ? c.x : SHED.x - 0.18, c ? c.z : SHED.z + 0.9); if (q >= 0) [FIG.x, FIG.z] = gPos(q); FIG.path = []; FIG.look = c || null; };
// in jedem Bild: laufen, zur Pflanze drehen, Bild wählen
const figTick = (t, dt) => {
  if (!isCozy()) { chr.visible = false; return; }
  chr.visible = true;
  const goal = st.lvl === 'garden' ? '' : 'c' + st.sel;
  if (goal && goal !== FIG.goal) figToCell(cells[st.sel]);
  FIG.goal = goal;
  const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), fwd = new THREE.Vector3(-camDir(st.az, st.el).x, 0, -camDir(st.az, st.el).z).normalize();
  let moving = false;
  if (FIG.path.length) {
    const [tx, tz] = FIG.path[0], dx = tx - FIG.x, dz = tz - FIG.z, dist = Math.hypot(dx, dz), step = (FIG.slow ? 0.55 : 1.15) * dt;
    if (dist <= step) { FIG.x = tx; FIG.z = tz; FIG.path.shift(); } else { FIG.x += dx / dist * step; FIG.z += dz / dist * step; }
    const sx = dx * right.x + dz * right.z, sz = dx * fwd.x + dz * fwd.z;
    if (Math.abs(sx) > 0.02) FIG.face = sx > 0 ? 1 : -1; FIG.back = sz > Math.abs(sx) * 0.6; moving = true;
  } else if (FIG.look) {
    const dx = FIG.look.x - FIG.x, dz = FIG.look.z - FIG.z, sx = dx * right.x + dz * right.z, sz = dx * fwd.x + dz * fwd.z;
    if (Math.abs(sx) > 0.05) FIG.face = sx > 0 ? 1 : -1; FIG.back = sz > Math.abs(sx) * 1.2;
  }
  if (!moving && FIG.queue) { FIG.act = { pose: FIG.queue.pose, until: t + 2200 }; if (FIG.queue.line) say(FIG.queue.line); if (FIG.queue.fx) popFx(FIG.x, FIG.z, FIG.queue.fx); FIG.queue = null; }
  // nichts zu tun: ab und zu durch den Garten schlendern und bei einer Pflanze stehen bleiben
  if (moving || FIG.act || FIG.queue) FIG.idle = t; else if (!FIG.idle) FIG.idle = t;
  if (st.lvl === 'garden' && !moving && !FIG.act && t - FIG.idle > 9000 + (FIG.x * 997 % 1) * 6000 && tourI < 0 && !dlg.open) { FIG.idle = t; const grow = cells.filter((c) => phaseOf(c, st.day)), c = grow.length ? grow[Math.floor(Math.random() * grow.length)] : null; if (c && figToCell(c)) FIG.slow = true; }
  // reife Pflanze vor sich: ab und zu etwas in den Korb
  if (!moving && !FIG.act && FIG.look && FIG.look.plan && t > FIG.ripeT) { FIG.ripeT = t + 6500; if (moodOf(FIG.look, st.day).k === 'ripe') { FIG.act = { pose: 'basket', until: t + 1700 }; } }
  const act = FIG.act && t < FIG.act.until ? FIG.act.pose : null; if (FIG.act && !act) FIG.act = null;
  const pose = moving ? 'walk' : act || 'idle', f = moving ? Math.floor((t / (FIG.slow ? 190 : 130))) % 4 : pose === 'idle' && t % 3900 < 140 ? 1 : 0;
  const tx = texChr(pose, f, FIG.back); if (chrM.map !== tx) { chrM.map = tx; chrM.needsUpdate = true; }
  const sc = CHRH * (st.lvl === 'garden' ? 1 : 1);
  const breathe = pose === 'idle' ? 1 + 0.012 * Math.sin(t / 650) : 1;
  chr.scale.set(FIG.face * sc * CW / CH, breathe * sc / Math.max(0.5, Math.cos(st.el * Math.PI / 180)), 1);
  chr.position.set(FIG.x, 0.004, FIG.z);
  const cd = camDir(st.az, st.el); chr.rotation.set(0, Math.atan2(cd.x, cd.z), 0);
  // Kamera folgt sanft, wenn im Garten nah herangezoomt
  if (moving && st.lvl === 'garden' && !anim && curPPM() > fitGarden() * 1.25) { const k = Math.min(1, dt * 1.8); st.tx += (FIG.x - st.tx) * k; st.tz += (FIG.z - st.tz) * k; applyCam(); }
};

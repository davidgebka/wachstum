// ---------- Hund (eigener Haushalt, Roadmap Phase 4) ----------
// Aussehen und Name im Charaktermenü (Reiter „Haustiere“), gespeichert als Tier der Art hund in GARD.pets (16-haustiere.js);
// GARD.dog spiegelt diesen Hund (false = kein Hund); mehr als einen Hund gibt es je Garten nicht.
// Was er im Modell bewirkt, steht in 41-schaeden.js: Katzen kommen seltener ins Beet, er gräbt ab und zu ein Loch
// (mit Buddelecke dort statt im Beet), gelbe Flecken im Rasen verschwinden, wenn man gleich nachgießt.
// Hier: Zeichnung, Laufen, Katzen verjagen, Graben, Flecken, Buddelecke.
// 128 × 96, Boden unten, Blick nach rechts
const drawDog = (g, o, pose, f) => {
  if (typeof NATIV_TIER_AN !== 'undefined' && NATIV_TIER_AN) { NATIV_TIER.drawDog(g, o, pose, f); return; }
  const [fur, dark, light, spots] = DOGFUR[o.fur] || DOGFUR.braun, ink = HAUSC.hundTinte;
  const leg = (x, y0, dx, col) => { fL(g, col, 7, [[x, y0], [x + dx * 0.5, y0 + 11], [x + dx, 88]]); fE(g, x + dx + 2, 89.5, 4.6, 2.6, col === fur ? light : dark); };
  const ear = (x, y, up) => (o.ears === 'steh' || up ? fP(g, dark, [[x - 6, y + 2], [x - 2, y - 15], [x + 4, y + 1]]) : fE(g, x - 4, y + 7, 4.6, 10, dark, 0.35));
  const head = (x, y, mood) => {
    if (o.ears !== 'steh') ear(x - 2, y - 6);
    fE(g, x, y, 13, 11.5, fur); if (spots && spots[0] === light) fE(g, x + 6, y - 5, 2.6, 6, light); fE(g, x + 12, y + 5, 9.5, 6.5, light); fE(g, x + 20, y + 2.5, 3.2, 2.6, ink);
    if (o.ears === 'steh') ear(x - 2, y - 6, true);
    if (mood === 'closed') { g.strokeStyle = ink; g.lineWidth = 1.6; g.beginPath(); g.arc(x + 4, y - 2, 2.6, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    else { fE(g, x + 4, y - 2.5, 2.2, 2.7, ink); fE(g, x + 4.8, y - 3.4, 0.8, 0.8, HAUSC.hundGlanz); }
    if (mood === 'bark') fP(g, HAUSC.hundZunge, [[x + 13, y + 8], [x + 22, y + 7], [x + 15, y + 13]]);
    else { g.strokeStyle = ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 20, y + 5); g.quadraticCurveTo(x + 17, y + 9, x + 12, y + 8); g.stroke(); }
    if (mood === 'happy') fP(g, HAUSC.hundZungeFroh, [[x + 13, y + 8], [x + 17, y + 8], [x + 15, y + 15]]);
  };
  const body = (x, y, a, b, r) => { fE(g, x, y, a, b, fur, r || 0); fE(g, x + 3, y + b * 0.55, a * 0.7, b * 0.35, light, r || 0); if (spots) { fE(g, x - a * 0.35, y - b * 0.2, 7, 5, spots[0]); fE(g, x + a * 0.3, y - b * 0.35, 5, 4, spots[1]); } };
  const tail = (x, y, up) => {
    const k = o.tail || 'rute';
    if (k === 'stummel') return fE(g, x - 3, y - (up ? 3 : 0), 4.5, 3.4, fur, up ? -0.7 : 0);
    if (k === 'ringel') { g.strokeStyle = fur; g.lineWidth = 5; g.beginPath(); g.arc(x - 2, y - 8, 6, Math.PI * 0.55, Math.PI * 2.25); g.stroke(); return; }
    const ex = x - 14 + (up ? 4 : 0), ey = y - (up ? 26 : -6);
    if (k === 'buschig') { fQ(g, fur, 9, x, y, x - 11, y - (up ? 12 : 3), ex, ey); fE(g, ex, ey, 4.5, 3.5, light); return; }
    fQ(g, fur, 5, x, y, x - 10, y - (up ? 14 : 4), ex, ey);
  };
  if (pose === 'walk' || pose === 'pee') {
    const ph = f / 4 * Math.PI * 2, s = pose === 'pee' ? 0 : Math.sin(ph), by = 58 - Math.abs(Math.cos(ph)) * 1.2;
    tail(36, by - 6, true);
    leg(42, by + 6, -s * 7, dark); leg(76, by + 6, s * 7, dark);
    body(58, by, 28, 13);
    if (pose === 'pee') fL(g, fur, 7, [[44, by + 6], [30, by - 2], [24, by - 6]]); else leg(48, by + 6, s * 7, fur);
    leg(82, by + 6, -s * 7, fur);
    head(92, by - 18, 'open');
  } else if (pose === 'sit' || pose === 'bark') {
    tail(42, 84, false);
    body(56, 68, 18, 17, -0.5); leg(66, 66, 0, fur); leg(74, 66, 0, fur);
    fE(g, 50, 84, 12, 5, fur);
    fE(g, 68, 52, 11, 13, fur, -0.55); // Hals: Kopf und Rumpf hängen zusammen (vorher klaffte beim Sitzen eine Lücke)
    head(78, 38, pose === 'bark' ? 'bark' : f ? 'closed' : 'open');
  } else if (pose === 'lie' || pose === 'belly') {
    tail(30, 76, pose === 'belly');
    body(60, 76, 32, 11); fL(g, fur, 6.5, [[84, 82], [106, 86]]); fE(g, 108, 87, 4.6, 2.6, light);
    head(96, 64, pose === 'belly' ? 'happy' : f ? 'closed' : 'open');
  } else if (pose === 'dig') {
    tail(34, 44, true);
    leg(40, 52, -4, dark); leg(46, 52, 4, fur);
    body(60, 56, 26, 13, 0.35);
    fL(g, fur, 7, [[78, 66], [88 + (f ? 6 : -2), f ? 78 : 86]]); fL(g, dark, 7, [[74, 68], [84 + (f ? -2 : 6), f ? 86 : 78]]);
    head(92, 70, 'open');
    [[106, 76], [112, 70], [101, 68]].forEach(([x, y], i) => fE(g, x + (f ? i * 2 : -i), y - (f ? 4 : 0), 2.2, 2, HAUSC.hundKruemel));
  }
};
const DOG = { m: mkFlat(0.42, 0.315), x: 0, z: 0, st: 'idle', path: [], walk: 0, t0: 0, next: 0, key: '', tex: {}, day: -1, done: {}, chaseT: 0, barkT: 0, upT: 0, low: false };
const dogTexFor = (pose) => {
  const o = DOG.test && DOG.test.fur ? Object.assign({}, GARD.dog, { fur: DOG.test.fur }) : GARD.dog, key = o.fur + o.ears + o.tail + (o.rasse || '') + halsband(); if (DOG.key !== key) { DOG.key = key; DOG.tex = {}; }
  if (!DOG.tex[pose]) { const p = pose.replace(/\d+$/, ''), f = +(pose.match(/\d+$/) || [0])[0]; DOG.tex[pose] = (!(typeof NATIV_TIER_AN !== 'undefined' && NATIV_TIER_AN) && HUND.an && HUND.tex(pose, o)) || hiTex(128, 96, (g) => drawDog(g, o, p, f)); }
  return DOG.tex[pose];
};
const dogGo = (x, z) => { buildGrid(); let a = gIdx(DOG.x, DOG.z); if (a < 0 || !GRID.free[a]) a = nearestFree(DOG.x, DOG.z); const b = nearestFree(x, z), p = astar(a, b); DOG.path = p ? p.slice(1) : []; return !!p; };
const dogStep = (dt, sp) => {
  if (!DOG.path.length) return false; if (performance.now() < DOG.upT) return true; const [tx, tz] = DOG.path[0], dx = tx - DOG.x, dz = tz - DOG.z, dist = Math.hypot(dx, dz), step = sp * dt;
  faceTo(DOG.m, dx, dz); if (typeof tierWinkel === 'function') DOG.ang = tierWinkel(dx, dz).angle; DOG.walk += Math.min(step, dist);
  if (dist <= step) { DOG.x = tx; DOG.z = tz; DOG.path.shift(); } else { DOG.x += dx / dist * step; DOG.z += dz / dist * step; }
  return true;
};
// Buddelecke: Sandfleck in der Rasenecke beim Komposthaufen
const dogCornerSpot = () => { buildGrid(); const L = LAWN, x0 = gRect().x0 + 0.7, q = nearestFree(x0, L.z + L.d / 2 - 0.7); return q >= 0 ? gPos(q) : [x0, L.z + L.d / 2 - 0.9]; };
const dogG = new THREE.Group(); scene.add(dogG);
const sandM = new THREE.MeshLambertMaterial({ color: HAUSC.sand }), holeM = new THREE.MeshBasicMaterial({ color: HAUSC.loch, transparent: true, opacity: 0.85, depthWrite: false });
let dogKey = '';
// Löcher im Beet (zehn Tage sichtbar) und die Buddelecke
const updDog = (d) => {
  const holes = SIM && SIM.dog ? SIM.dog.filter((e) => e.d <= d && d - e.d < 10) : [], key = holes.map((e) => e.k).join() + '|' + JSON.stringify(GARD.dogCorner || 0) + st.roots;
  if (key === dogKey) return; dogKey = key; dogG.children.slice().forEach((m) => dogG.remove(m)); if (st.roots) return;
  holes.forEach((e) => { const c = cells[e.k]; if (!c) return; const m = new THREE.Mesh(STG.disc, holeM); m.scale.set(0.09, 0.07, 1); m.rotation.x = -Math.PI / 2; m.position.set(c.x + 0.04, c.h + 0.006, c.z); m.userData.hole = e.k; dogG.add(m); });
  if (GARD.dogCorner) { const m = new THREE.Mesh(STG.disc, sandM); m.scale.set(0.42, 0.42, 1); m.rotation.x = -Math.PI / 2; m.position.set(GARD.dogCorner.x, 0.01, GARD.dogCorner.z); m.userData.corner = 1; dogG.add(m); }
};
const peeX = (e) => { const r = gRect(); return r.x0 + 0.6 + e.x * ((GEL.bach ? bachMitte() - BACHZ : r.x1) - r.x0 - 1.2); };
// gelbe Flecken: drei Wochen, außer es wurde am selben oder nächsten Tag nachgegossen (Eingriff „rinse“ am Rasen)
const dogSpots = (d) => {
  if (!dogOn()) return []; const L = LAWN, rn = actsOf('rinse', 'lawn', st.year).map((e) => e.d);
  return dogDays().pee.filter((e) => e.d <= d && d - e.d < 21 && !rn.some((r) => r >= e.d && r <= e.d + 1)).map((e) => [peeX(e), L.z - L.d / 2 + 0.6 + e.z * (L.d - 1.2), 0.12 * e.s, 1 - (d - e.d) / 24]).filter((p) => !imWasser(p[0], p[1], 0.1));
};
const dogFresh = (d) => dogOn() && dogDays().pee.some((e) => e.d <= d && d - e.d <= 1) && !actsOf('rinse', 'lawn', st.year).some((r) => r.d >= d - 1);
// Tagesplan: graben (Beet oder Buddelecke), pinkeln, sonst in der Nähe der Figur herumlaufen
const dogPlanDay = (d) => {
  DOG.day = d; DOG.todo = [];
  const dg = dogDays().dig.find((e) => e.d === d);
  if (dg) { if (GARD.dogCorner) DOG.todo.push(['dig', GARD.dogCorner.x, GARD.dogCorner.z]); else { const e = SIM.dog.find((x) => x.d === d), c = e && cells[e.k]; if (c) DOG.todo.push(['dig', c.x, c.z + c.b.d / 2 + 0.1]); } }
  const mk = (SIM.mark || []).find((e) => e.d === d), mc = mk && cells[mk.k]; if (mc) DOG.todo.push(['pee', mc.x + (mc.x > mc.b.x ? 0.22 : -0.22), mc.z + (mc.z > mc.b.z ? 0.22 : -0.22)]);
  if (GEL.bach && WX.tmax[dI(d)] >= 25) { const z = LAWN.z + LAWN.d / 2 - 1.6, q = Math.abs(z - wegZ()) < 1 ? wegZ() + 1.2 : z; DOG.todo.push(['bad', bachX(q) - BACHZ * 0.7, q]); } // an heißen Tagen kurz in den Bach
  const pe = dogDays().pee.find((e) => e.d === d); if (pe) { const L = LAWN; DOG.todo.push(['pee', peeX(pe), L.z - L.d / 2 + 0.6 + pe.z * (L.d - 1.2)]); }
};
const DOGUP = 550; // so lange (ms) dauert das Aufstehen aus dem Liegen, erst danach läuft er los
const animDog = (t, dt) => {
  const on = dogOn() && tierDa();
  if (!on) { DOG.m.visible = false; return; }
  const s = DOGM; if (DOG.test) { DOG.m.userData.w = (HUND.an ? HUND.W : 0.42) * s; DOG.m.userData.h = DOG.m.userData.w * (HUND.an ? HUND.ASP : 0.75); showFlat(DOG.m, DOG.test.x, 0.004, DOG.test.z, dogTexFor(DOG.test.pose)); return; } // Prüfhaken __api.hund
  DOG.m.userData.w = (HUND.an ? HUND.W : 0.42) * s; DOG.m.userData.h = DOG.m.userData.w * (HUND.an ? HUND.ASP : 0.75);
  const d = Math.floor(st.day), fast = st.speed >= 0.9 || !!czSkip;
  if (!DOG.m.visible || DOG.day < 0) { const q = nearestFree(LAWN.x + 0.6, LAWN.z + LAWN.d * 0.3); [DOG.x, DOG.z] = q >= 0 ? gPos(q) : [LAWN.x, LAWN.z]; DOG.st = 'idle'; }
  if (DOG.day !== d) dogPlanDay(d);
  let pose = 'sit0', tief = 0;
  if (fast) { DOG.path = []; DOG.st = 'idle'; pose = 'lie' + (REDUCE ? 0 : Math.floor(t / 1600) % 2); showFlat(DOG.m, DOG.x, (typeof terraceY === 'function' ? terraceY(DOG.x, DOG.z) : 0) + 0.004, DOG.z, dogTexFor(pose)); return; }
  // eine Katze im Garten: hinterher, bellen, sie läuft weg
  if (CAT.m.visible && !['out', 'gone', 'off', 'pet', 'wait'].includes(CAT.st) && DOG.st !== 'pet' && t > DOG.chaseT) {
    if (DOG.st !== 'chase') { DOG.st = 'chase'; dogGo(CAT.x, CAT.z); DOG.t0 = t; }
    if (Math.hypot(CAT.x - DOG.x, CAT.z - DOG.z) < 0.9 || t - DOG.t0 > 9000) { catAway(true); DOG.st = 'bark'; DOG.t0 = t; DOG.chaseT = t + 20000; popAt(DOG.x, 0.45 * s, DOG.z, '<b class="wuff">Wuff!</b>'); }
  }
  // Lag er eben noch (auf dem Rücken oder auf dem Bauch), setzt er sich erst auf; dogStep wartet so lange
  if (DOG.low && !['pet', 'lie'].includes(DOG.st)) { DOG.low = false; DOG.upT = t + DOGUP; }
  if (DOG.st === 'chase') { if (t - DOG.t0 > 600 && !DOG.path.length) dogGo(CAT.x, CAT.z); dogStep(dt, 1.3); pose = (HUND.an ? 'run' : 'walk') + (Math.floor(DOG.walk / 0.07) % 4); }
  else if (DOG.st === 'go') { if (!dogStep(dt, 0.75)) { const a = DOG.act; DOG.st = a || 'sit'; DOG.t0 = t; DOG.act = null; } pose = 'walk' + (DOG.ang && DOG.ang !== 's' ? '_' + DOG.ang : '') + (Math.floor(DOG.walk / 0.07) % 4); }
  else if (DOG.st === 'dig') { pose = 'dig' + (Math.floor((t - DOG.t0) / 200) % 2); if (t - DOG.t0 > 3500) { DOG.st = 'sit'; DOG.t0 = t; } }
  else if (DOG.st === 'bad') { const el = t - DOG.t0, xb = bachX(DOG.z); if (el < 60) DOG.ufer = DOG.x; const u = Math.min(1, el / 500) * Math.min(1, Math.max(0, 5600 - el) / 500); DOG.x = DOG.ufer + (xb - DOG.ufer) * u; tief = -0.1 * u; pose = u < 1 ? 'walk' + (Math.floor(t / 90) % 4) : (el % 1400 < 700 ? 'sit0' : 'bark0'); if (u === 1 && t > DOG.heartT) { DOG.heartT = t + 900; popAt(DOG.x, 0.2, DOG.z, drop); } if (el > 5600) { DOG.x = DOG.ufer; DOG.st = 'sit'; DOG.t0 = t; DOG.next = t + 2500; } }
  else if (DOG.st === 'pee') { pose = 'pee0'; if (t - DOG.t0 > 1800) { DOG.st = 'sit'; DOG.t0 = t; } }
  else if (DOG.st === 'beg') { // Pause der Figur: setzt sich daneben und bettelt (Bild)
    pose = (t - DOG.t0) % 2600 < 500 ? 'bark0' : HUND.an ? 'beg0' : (t % 3800) < 160 ? 'sit_q1' : 'sit_q0'; if ((t - DOG.t0) % 2600 < 30 && !DOG.begP) { DOG.begP = 1; popAt(DOG.x, 0.45 * s, DOG.z, '<b class="wuff">Wuff!</b>'); } else if ((t - DOG.t0) % 2600 > 60) DOG.begP = 0;
    if (!RAST.on) { DOG.st = 'sit'; DOG.t0 = t; DOG.next = t + 2500; }
  }
  else if (DOG.st === 'bark') { pose = (t - DOG.t0) % 500 < 250 ? 'bark0' : 'sit0'; if (t - DOG.t0 > 1500) { DOG.st = 'sit'; DOG.t0 = t; } }
  else if (DOG.st === 'pet') { pose = 'belly0'; if (t > DOG.heartT) { DOG.heartT = t + 700; popAt(DOG.x, 0.3 * s, DOG.z, heartSm); } if (t - DOG.t0 > 3200) { DOG.st = 'lie'; DOG.t0 = t; } }
  else {
    const nah = chr.visible && Math.hypot(FIG.x - DOG.x, FIG.z - DOG.z) < 2.1;
    pose = DOG.st === 'lie' ? 'lie' + (REDUCE ? 0 : Math.floor(t / 1600) % 2) : (t % 3800) < 160 ? (nah ? 'sit_q1' : 'sit1') : (nah ? 'sit_q0' : 'sit0');
    const rp = rastPetAt('dog'); if (rp) { dogGo(rp[0], rp[1]); DOG.st = 'go'; DOG.act = 'beg'; DOG.next = t + 6000; } // Vesper: hingehen und betteln
    else if (t > DOG.next) {
      DOG.next = t + 5000 + Math.random() * 7000;
      const job = DOG.todo && DOG.todo.shift();
      if (job) { dogGo(job[1], job[2]); DOG.st = 'go'; DOG.act = job[0]; }
      else if (!chr.visible) { dogGo(LAWN.x + (Math.random() - 0.5) * LAWN.w * 0.7, LAWN.z + (Math.random() - 0.5) * LAWN.d * 0.7); DOG.st = 'go'; DOG.act = Math.random() < 0.4 ? 'lie' : 'sit'; } // beim Planen ist die Figur nicht da: Er streift allein herum
      else if (Math.hypot(FIG.x - DOG.x, FIG.z - DOG.z) > 1.6 || Math.random() < 0.4) { dogGo(FIG.x + (Math.random() - 0.5) * 1.6, FIG.z + 0.4 + Math.random() * 0.8); DOG.st = 'go'; DOG.act = Math.random() < 0.4 ? 'lie' : 'sit'; }
    }
  }
  if (pose === 'belly0' || pose.startsWith('lie')) DOG.low = true; else if (t < DOG.upT) pose = 'sit0';
  showFlat(DOG.m, DOG.x, (typeof terraceY === 'function' ? terraceY(DOG.x, DOG.z) : 0) + 0.004 + tief, DOG.z, dogTexFor(pose));
};
const petDog = () => {
  if (isCozy() && chr.visible) { const dx = FIG.x - DOG.x, dz = FIG.z - DOG.z, L = Math.hypot(dx, dz) || 1; walkTo(DOG.x + dx / L * 0.4, DOG.z + dz / L * 0.4); FIG.look = { x: DOG.x, z: DOG.z }; FIG.queue = { pose: 'kneel', line: sayV('pet_dog', GARD.dog.n), fx: heartSm }; }
  DOG.path = []; DOG.st = 'pet'; DOG.t0 = performance.now(); DOG.heartT = 0;
};
const callDog = () => { dogGo(FIG.x + 0.4, FIG.z + 0.2); DOG.st = 'go'; DOG.act = 'sit'; popAt(DOG.x, 0.4, DOG.z, '<b class="wuff">Wuff!</b>'); };
PETSP.hund.draw = (g, p) => { if (!(!(typeof NATIV_TIER_AN !== 'undefined' && NATIV_TIER_AN) && HUND.an && HUND.vorschau(g, p))) drawDog(g, p, 'sit', 0); };

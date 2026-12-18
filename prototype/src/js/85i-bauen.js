// ---------- Bauen braucht Zeit und Wetter, Ausbaustufen (Roadmap Phase 6.4) ----------
// Der Baukasten plant nur; gebaut wird Schritt für Schritt an Tagen, deren Wetter passt. Fertig gilt das Neue.
CMD.build = (o) => { GARD.build = sanBuild(Object.assign({}, o, { y: st.year, d: today() })); if (!GARD.build) delete GARD.build; buildKey = ''; resim(); };
CMD.buildStop = () => { delete GARD.build; buildKey = ''; resim(); };
// Ausbau sofort (Editor, Tests): ohne Baustelle
CMD.ups = (u) => { const o = sanUps(u); if (Object.keys(o).length) GARD.ups = o; else delete GARD.ups; placeProps(); resim(); };
// Schlauch am Wasserhahn: 'hahn' (Standard, Leitungswasser) oder 'tonne' (erst die Tonne leeren)
CMD.hose = (v) => { if (v === 'tonne' && hahnOn()) GARD.hose = 'tonne'; else delete GARD.hose; resim(); };
const buildName = (B) => (B.k === 'kit' ? 'Umbau am Schuppen' : (B.on ? '' : 'Abbau: ') + UPS[B.up].n);
const buildFinish = () => {
  const B = GARD.build; if (!B) return; delete GARD.build;
  if (B.k === 'kit') GARD.shed.kit = B.kit;
  else { const u = Object.assign({}, GARD.ups || {}); if (B.on) u[B.up] = true; else delete u[B.up]; if (Object.keys(u).length) GARD.ups = u; else delete GARD.ups; }
  shedTick(); placeProps(); buildGrid(); resim();
  const t = B.k === 'kit' ? 'Der Umbau am Schuppen ist fertig.' : B.on ? UPS[B.up].n + ' ist fertig.' : UPS[B.up].n + ' ist abgebaut.';
  if (isCozy()) say(t, 4200); else toast(t);
};
// einmal am Tag nachsehen, ob die Baustelle fertig ist; in Cozy arbeitet die Figur dann am Schuppen
let buildKey = '', buildSt = null;
const buildNow = () => { const B = GARD.build; if (!B) return null; const k = JSON.stringify(B) + '|' + today() + '|' + st.year; if (k !== buildKey) { buildKey = k; buildSt = buildAt(B, today()); } return buildSt; };
let buildWorkD = -1;
const buildTick = () => {
  const r = buildNow(); if (!r) return;
  if (r.done) { buildFinish(); return; }
  const d = today();
  if (isCozy() && st.speed > 0 && st.speed < 1 && d !== buildWorkD && d > GARD.build.d && !FIG.queue && !FIG.act && !FIG.path.length) {
    buildWorkD = d; const s = GARD.build.steps[r.step];
    figDo(shedSpot(), 'kneel', r.wait ? r.wait : s ? s[2] + ': weiter geht’s.' : 'Weiter geht’s am Schuppen.');
  }
};
// Text für Menü und Baukasten
const buildLine = (B) => {
  const r = buildNow() || buildAt(B, today()), s = B.steps[r.step], eta = buildEta(B), n = B.steps.length;
  return buildName(B) + ': Schritt ' + Math.min(n, r.step + 1) + ' von ' + n + (s ? ' (' + s[2] + (BRULE[s[0]] ? ', ' + BRULE[s[0]] : '') + ')' : '') + '. '
    + (r.wait ? r.wait + ' ' : '') + (eta ? 'Fertig voraussichtlich am ' + fmt(eta) + '.' : 'Dieses Jahr wird es nicht mehr fertig.');
};
const stepsHtml = (steps) => '<ol class="bSteps">' + steps.map(([r, n, t]) => '<li>' + esc(t) + ' <small>' + n + (n === 1 ? ' Tag' : ' Tage') + (BRULE[r] ? ', ' + BRULE[r] : '') + '</small></li>').join('') + '</ol>';
// voraussichtliches Ende eines Plans, als hätte man ihn heute begonnen
const planEta = (o) => buildEta(sanBuild(Object.assign({}, o, { y: st.year, d: today() })));
// ---------- Gerüst, Material, Werkbank, Werkzeugwand ----------
const buildG = new THREE.Group(); propsG.add(buildG);
const upsG = new THREE.Group(); propsG.add(upsG);
const woodM = lam(0xb88a5a), woodD = lam(0x8a6440), metM = lam(0x7d8789), tarpM = lam(0x4f8a6a);
let buildVis = '';
const gAdd = (G, geo, m, x, y, z, ry) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (ry) o.rotation.y = ry; G.add(o); return o; };
const gClear = (G) => { G.children.slice().forEach((o) => { G.remove(o); o.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); }); };
// Platz des Sprenklers: am Beetrand auf der Seite zum Schuppen (der Schlauch muss nicht über das Beet), Strahl zeigt zur Beetmitte
const sprSpot = (b) => {
  const dx = SHED.x - b.x, dz = SHED.z - b.z, cl = (v, m) => Math.max(-m, Math.min(m, v));
  return Math.abs(dx) / (b.w / 2) > Math.abs(dz) / (b.d / 2) ? [b.x + Math.sign(dx) * (b.w / 2 + 0.16), b.z + cl(dz, b.d / 4)] : [b.x + cl(dx, b.w / 4), b.z + Math.sign(dz) * (b.d / 2 + 0.16)];
};
const visTick = () => {
  const B = GARD.build, k = JSON.stringify([B ? [B.k, B.steps.length] : 0, GARD.ups || 0, SHED.x, SHED.z, SHED.w, SHED.d, SHED.h, (GARD.shed && GARD.shed.rot) || 0, GARD.ups && GARD.ups.sprinkler ? BEDS.map((b) => [b.x, b.z, b.d, b.h]) : 0]);
  if (k === buildVis) return; buildVis = k; gClear(buildG); gClear(upsG);
  const x = SHED.x, z = SHED.z, W = SHED.w, D = SHED.d, H = SHED.h;
  if (B) {
    // Bretter und Ziegel vor der linken Ecke
    const px = x - W / 2 - 0.18, pz = z + D / 2 + 0.25;
    for (let i = 0; i < 4; i++) gAdd(buildG, new THREE.BoxGeometry(0.5, 0.03, 0.09), i % 2 ? woodD : woodM, px, 0.02 + i * 0.032, pz + (i % 2) * 0.01, 0.12 * (i % 3 - 1));
    gAdd(buildG, new THREE.BoxGeometry(0.16, 0.12, 0.12), lam(0xb46a4e), px + 0.12, 0.06, pz - 0.16);
    if (B.k === 'kit') {
      // Gerüst: vier Stangen an den Ecken, Bretter rundum, eine Plane über dem Dach
      const ox = W / 2 + 0.07, oz = D / 2 + 0.07, top = Math.max(H + 0.45, SHED.top + 0.12);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => gAdd(buildG, new THREE.CylinderGeometry(0.012, 0.012, top, 6), metM, x + a * ox, top / 2, z + b * oz));
      [H * 0.5, H + 0.08].forEach((y) => {
        gAdd(buildG, new THREE.BoxGeometry(2 * ox, 0.02, 0.08), woodM, x, y, z + oz);
        gAdd(buildG, new THREE.BoxGeometry(0.08, 0.02, 2 * oz), woodM, x + ox, y, z);
        gAdd(buildG, new THREE.BoxGeometry(2 * ox, 0.012, 0.012), metM, x, y + 0.2, z + oz);
      });
      const tp = gAdd(buildG, new THREE.BoxGeometry(2 * ox - 0.1, 0.01, 2 * oz - 0.1), tarpM, x, top - 0.02, z); tp.rotation.z = 0.04;
    }
  }
  const U = GARD.ups || {};
  if (U.bench) { // Werkbank an der linken Wand, mit Schraubstock und Kiste
    const bx = x - W / 2 - 0.17, bz = z - 0.02, bh = 0.34;
    gAdd(upsG, new THREE.BoxGeometry(0.24, 0.04, 0.52), woodM, bx, bh, bz);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => gAdd(upsG, new THREE.BoxGeometry(0.03, bh, 0.03), woodD, bx + a * 0.09, bh / 2, bz + b * 0.22));
    gAdd(upsG, new THREE.BoxGeometry(0.2, 0.02, 0.46), woodD, bx, 0.08, bz);
    gAdd(upsG, new THREE.BoxGeometry(0.06, 0.06, 0.07), lam(0x4a6a8a), bx + 0.05, bh + 0.05, bz + 0.18);
    gAdd(upsG, new THREE.BoxGeometry(0.12, 0.07, 0.1), lam(0xc0392b), bx - 0.02, bh + 0.055, bz - 0.15);
  }
  if (U.hahn) { // Wasserhahn an der Vorderwand (Befestigungspunkt hn, wandert mit dem Schuppen), Schlauch zum nächsten Sprenkler
    const G = new THREE.Group(), p = shedPt('hn'); G.position.copy(p); G.rotation.y = shedAngle(); upsG.add(G);
    const brass = lam(0xc9a24a), red = lam(0xc0392b), hoseM = lam(0x3f8a5a);
    gAdd(G, new THREE.BoxGeometry(0.08, 0.1, 0.012), metM, 0, 0, 0.006);
    const body = gAdd(G, new THREE.CylinderGeometry(0.013, 0.013, 0.08, 10), brass, 0, 0, 0.05); body.rotation.x = Math.PI / 2;
    gAdd(G, new THREE.CylinderGeometry(0.011, 0.011, 0.045, 10), brass, 0, -0.022, 0.083);
    gAdd(G, new THREE.CylinderGeometry(0.004, 0.004, 0.03, 6), brass, 0, 0.025, 0.04); gAdd(G, new THREE.BoxGeometry(0.06, 0.01, 0.016), red, 0, 0.042, 0.04);
    gAdd(G, new THREE.CylinderGeometry(0.05, 0.05, 0.002, 14), lam(0x5a4a3a), 0, -p.y + 0.003, 0.14);
    if (!U.sprinkler) { const c = gAdd(G, new THREE.TorusGeometry(0.055, 0.011, 6, 16), hoseM, -0.17, 0.1, 0.03); c.scale.set(1, 1, 1); gAdd(G, new THREE.BoxGeometry(0.02, 0.02, 0.03), metM, -0.17, 0.165, 0.015); }
    else if (BEDS.length) { // Schlauch über den Rasen zum nächsten Sprenkler
      const nb = BEDS.slice().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0], [tx, tz] = sprSpot(nb);
      const a = new THREE.Vector3(p.x + Math.sin(shedAngle()) * 0.0, 0.2, p.z), b = new THREE.Vector3(p.x, 0.012, p.z + 0.35), c2 = new THREE.Vector3((p.x + tx) / 2, 0.012, (p.z + 0.35 + tz) / 2), e = new THREE.Vector3(tx, 0.025, tz);
      gAdd(upsG, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, b, c2, e]), 24, 0.008, 6), hoseM, 0, 0, 0);
    }
  }
  if (U.sprinkler) BEDS.forEach((b) => { // Sprenkler vorn am Beetrand: Fuß, Rohr, drehender Kopf
    const [sx, sz] = sprSpot(b), G = new THREE.Group(); G.position.set(sx, 0, sz); upsG.add(G); G.userData.dir = Math.atan2(b.x - sx, -(b.z - sz));
    gAdd(G, new THREE.CylinderGeometry(0.05, 0.065, 0.02, 12), lam(0x3f8a5a), 0, 0.01, 0); gAdd(G, new THREE.CylinderGeometry(0.011, 0.011, 0.11, 8), metM, 0, 0.075, 0);
    const hd = gAdd(G, new THREE.BoxGeometry(0.09, 0.022, 0.022), lam(0xd9b43a), 0, 0.14, 0); hd.userData.head = 1;
    G.userData.spr = b;
  });
  if (U.tools) { // Werkzeugwand vorn rechts neben der Tür
    const tx = x + W / 2 - 0.1, tz = z + D / 2 + 0.025;
    gAdd(upsG, new THREE.BoxGeometry(0.15, 0.32, 0.015), lam(0xd9c39a), tx, 0.62, tz);
    [[-0.045, 0x6b6b6b, 0.2], [0, 0x9a6b3c, 0.24], [0.045, 0x5a7d5a, 0.16]].forEach(([dx, c, l]) => gAdd(upsG, new THREE.BoxGeometry(0.014, l, 0.014), lam(c), tx + dx, 0.62 - (0.24 - l) / 2, tz + 0.015));
  }
};
OBJRUN.buildStop = () => CMD.buildStop();
ACT.buildStop = () => CMD.buildStop();
// ---------- Sprenkler in Betrieb: Wasserbogen an Tagen, an denen das Modell ihn laufen lässt (SIM.spr) ----------
// Morgens im Lauf des Tages (Spielzeit steht still: immer), je Beet ein Fächer aus Tropfen, der Kopf dreht sich.
const sprDrops = [], sprDropM = new THREE.MeshBasicMaterial({ color: 0xcfeaf6, transparent: true, opacity: 0.85 });
const sprRun = (b) => { const d = Math.floor(st.day), q = dI(d); if (!SIM || !SIM.spr || st.roots) return false; const a = SIM.spr[BEDS.indexOf(b)]; if (!a || !a[q]) return false; if (st.speed <= 0) return true; const f = st.day - d; return f >= 0.2 && f < 0.5; };
const sprTick = (t) => {
  const run = [];
  if (GARD.ups && GARD.ups.sprinkler) upsG.children.forEach((G) => { if (!G.userData.spr) return; const on = sprRun(G.userData.spr); G.children.forEach((o) => { if (o.userData.head) o.rotation.y = on ? t / 140 : 0.6; }); if (on) run.push(G); });
  const need = run.length * 18; while (sprDrops.length < need) { const m = new THREE.Mesh(blosGeo, sprDropM); m.scale.setScalar(0.013); m.visible = false; scene.add(m); sprDrops.push(m); }
  sprDrops.forEach((m, i) => {
    const G = run[Math.floor(i / 18)]; if (!G || REDUCE) { m.visible = false; return; }
    const u = ((t / 700) + (i % 18) / 18) % 1, a = G.userData.dir + Math.sin(t / 1300 + i % 3 * 0.1) * 0.9 + ((i % 18) - 8.5) * 0.03, r = 0.08 + 0.55 * u;
    m.visible = true; m.position.set(G.position.x + Math.sin(a) * r, 0.14 + 0.3 * 4 * u * (1 - u), G.position.z - Math.cos(a) * r);
  });
};

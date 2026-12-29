// ---------- Aktualisieren ----------
const SZAC = STYLE.g('szene'); // Farben der Szene im Stil-Paket (00d-stil-bauten.js)
const setVis = (c) => { const elOn = st.el > 60 ? Math.min(1, (st.el - 60) / 15) : 0, fd = c.b.fade; const on = !!c.look && c.show; c.spr.material.opacity = (1 - elOn) * fd; c.topm.material.opacity = elOn * fd; if (c.stake) { c.stake.material.transparent = fd < 1; c.stake.material.opacity = fd; } c.topm.visible = elOn > 0.01 && on; c.spr.visible = elOn < 0.99 && on; c.blob.material.opacity = 1 - elOn * 0.6; };
let lastDay = -1, lastKey = '', lastSelKey = '';
const domeOf = () => (st.lvl === 'garden' ? { c: new THREE.Vector3(0, 0, LAWN.z), r: Math.max(LAWN.w, LAWN.d) * 0.55, s: 0.62 } : { c: new THREE.Vector3(BEDS[st.bed].x, BEDS[st.bed].h, BEDS[st.bed].z), r: 2.4, s: 0.34 });
// keepPanel: Bild wiederherstellen, Panel stehen lassen (es zeigt schon den richtigen Stand)
const refresh = (force, quiet, keepPanel) => {
  const d = st.day, big = st.lvl !== 'garden' && curPPM() > 280;
  const key = Math.floor(d) + '|' + cutVer + '|' + st.sun + '|' + st.soil + '|' + st.water + '|' + st.health + '|' + planVer + '|' + st.year + '|' + simVer + '|' + st.hour + '|' + (st.roots ? 'r' + st.bed : '') + '|' + big;
  const selKey = st.sel + '|' + st.bed + '|' + st.lvl + '|' + (quiet ? 1 : 0);
  if (!force && key === lastKey) {
    if (selKey === lastSelKey) return;
    lastSelKey = selKey;
    const sc = cells[st.sel]; selRing.position.set(sc.x, sc.h + 0.006, sc.z); selRing.visible = !quiet && sc.show;
    { const p = phaseOf(sc, Math.floor(d)), pi = p ? sc.plan.indexOf(p) : -1, y = pi >= 0 && sc.ys && sc.ys[pi]; spaceRing.visible = !quiet && sc.show && st.lvl !== 'garden' && !!p && !!SPC[p.k];
      if (spaceRing.visible) { const r = Math.sqrt(SPC[p.k] * CELL * CELL / Math.PI); spaceRing.scale.set(r, r, 1); spaceRing.position.set(sc.x, sc.h + 0.008, sc.z); const a = y && y.room != null ? platzArt(sc, p, y.room) : ''; spaceRing.geometry = a === 'eng' ? ringStrich : ringGanz; spaceRing.material.color.set(a === 'eng' ? SZAC.ringEng : a ? SZAC.ringRand : SZAC.ringGut); } }
    if (!quiet && !keepPanel) { renderPanel(); updTitle(); }
    return;
  }
  lastKey = key; lastSelKey = selKey;
  const solo = st.roots ? BEDS[st.bed] : null;
  cells.forEach((c) => {
    const lk = lookOf(c, d); c.look = lk; c.show = !solo || c.b === solo;
    if (!lk || !c.show) { c.spr.visible = c.topm.visible = c.blob.visible = false; c.shadow.visible = false; if (c.stake) c.stake.visible = false; return; }
    const tx = texFor(lk, false), tt = texFor(lk, true);
    if (c.spr.material.map !== tx.t) { c.spr.material.map = tx.t; c.spr.material.needsUpdate = true; }
    if (c.topm.material.map !== tt.t) { c.topm.material.map = tt.t; c.topm.material.needsUpdate = true; }
    c.spr.scale.set(tx.vb[2] / 100 * lk.wx, tx.vb[3] / 100 * lk.sc * (lk.droop || 1), 1);
    c.spr.center.set(0.5, (tx.vb[1] + tx.vb[3]) / tx.vb[3]);
    const tw = (lk.k === 'T' || lk.k === 'U' || istKletter(lk.k) ? 0.56 * lk.wx : 0.56 * lk.sc) * 0.9 * (lk.k === 'Q' || lk.k === 'W' || lk.k === 'h' || lk.k === 'j' ? 68 / 56 : lk.k === 'Y' ? 64 / 56 : 1);
    c.topm.scale.set(tw, tw, 1);
    c.blob.scale.set(tw * 0.8, tw * 0.8, 1);
    if (c.stake) c.stake.visible = lk.k === 'T' && c.show && !c.b.rank;
    c.blob.visible = true; setVis(c);
  });
  // Obstbäume je Tag: Form aus den Astgruppen, Laub, Blüte, Früchte
  treeNow = GARD.trees.map((t) => { buildTree3(t, groupsAt(t, d)); return treeLook3(t, d); }).filter(Boolean).concat(waldZeigen(d));
  // Sonne und Schatten
  const s = sunAt(d, st.sun ? st.hour : mittag() + 5 / 3), v = sunVec(s); sunL.userData.hoch = s.el;
  const mond = dunkelK(); // wo es im Bild dunkel wird, kommt das Licht vom Mond hoch oben statt flach über den Boden
  sunL.position.copy((mond ? v.clone().lerp(sunVec({ az: s.az, el: 0.75 }), mond).normalize() : v.clone()).multiplyScalar(LIC.sonneAbstand)); sunL.userData.base = s.el > 0 ? STYLE.c('sonneStaerke') : STYLE.c('sonneStaerkeNacht'); sunL.intensity = sunL.userData.base * (1 - STYLE.c('sonneAbendMinus') * eveL);
  sunG.visible = st.sun && !quiet;
  if (st.sun) {
    const dm0 = domeOf(), pts = [];
    const hm = mittag(); for (let h = hm - 12; h <= hm + 12; h += 0.25) { const q = sunAt(d, h); if (q.el > -0.02) pts.push(sunVec(q).multiplyScalar(dm0.r).add(dm0.c)); }
    arcLine.geometry.dispose(); arcLine.geometry = new THREE.BufferGeometry().setFromPoints(pts);
    sunDisc.position.copy(v.clone().multiplyScalar(dm0.r)).add(dm0.c); sunDisc.visible = s.el > 0; sunDisc.scale.set(dm0.s, dm0.s, 1);
    const dx = -Math.sin(s.az), dz = Math.cos(s.az);
    const usePolySh = LIC.schattenArt !== 'karte';
    if (usePolySh) {
      cells.forEach((c) => {
        const lk = c.look, h = heightOf(lk);
        if (!lk || !c.show || s.el <= 0.02 || h < 0.06) { c.shadow.visible = false; return; }
        const L = Math.min(4, h / Math.tan(s.el)), r0 = 0.06 + 0.05 * lk.wx, r1 = 0.08 + 0.07 * lk.wx, px = -dz, pz = dx;
        const q = (a, b) => new THREE.Vector2(c.x + dx * a + px * b, -(c.z + dz * a + pz * b));
        c.shadow.geometry.dispose(); c.shadow.geometry = new THREE.ShapeGeometry(new THREE.Shape([q(0, r0), q(L, r1), q(L + r1 * 0.8, 0), q(L, -r1), q(0, -r0), q(-r0 * 0.7, 0)])); c.shadow.rotation.x = -Math.PI / 2; c.shadow.position.y = c.h + 0.003; c.shadow.visible = true;
      });
      // Baumschatten auf dem Rasen
      treeNow.forEach((tr) => {
        const sh = tr.T.shadow; if (tr.r <= 0 || s.el <= 0.1 || solo) { sh.visible = false; return; }
        const r = tr.r, gx = tr.x + dx * tr.cy / Math.tan(s.el), gz = tr.z + dz * tr.cy / Math.tan(s.el), along = r / Math.sin(s.el), px = -dz, pz = dx, pts2 = [];
        for (let q = 0; q < 28; q++) { const a = q / 28 * Math.PI * 2; pts2.push(new THREE.Vector2(gx + dx * Math.cos(a) * along + px * Math.sin(a) * r, -(gz + dz * Math.cos(a) * along + pz * Math.sin(a) * r))); }
        const tl = (tr.cy - r * 0.6) / Math.tan(s.el), tq = (a, b) => new THREE.Vector2(tr.x + dx * a + px * b, -(tr.z + dz * a + pz * b));
        const shp = [clipLawn(pts2), clipLawn([tq(0, 0.1), tq(tl, 0.07), tq(tl, -0.07), tq(0, -0.1)])].filter((q) => q.length > 2).map((q) => new THREE.Shape(q)); sh.geometry.dispose(); sh.geometry = new THREE.ShapeGeometry(shp); sh.visible = shp.length > 0;
      });
    } else {
      cells.forEach((c) => { c.shadow.visible = false; });
      Object.values(TREES3).forEach((T) => { T.shadow.visible = false; });
    }
    // Sonnenstunden je Feld: Nachbarpflanzen im selben Beet und die Obstbäume
    // Schatten von Hecken und Schuppen als Fläche auf dem Rasen: je Wand ein Viereck bis zur Spitze des Schattens
    const HSn = shadeAt(st.year, d);
    if (usePolySh && s.el > 0.1 && !solo) {
      const k = 1 / Math.tan(s.el), shp = [], hull = (P) => { P.sort((a, b) => a.x - b.x || a.y - b.y); const cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), lo = [], up = []; P.forEach((p) => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }); P.slice().reverse().forEach((p) => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }); return lo.slice(0, -1).concat(up.slice(0, -1)); };
      const wq = ([ax, az, bx, bz, h]) => { const ox = dx * h * k, oz = dz * h * k; return [new THREE.Vector2(ax, -az), new THREE.Vector2(bx, -bz), new THREE.Vector2(bx + ox, -(bz + oz)), new THREE.Vector2(ax + ox, -(az + oz))]; };
      hedgeAt(st.year, d).forEach((q) => shp.push(hull(wq(q))));
      const sw = shedWalls(); if (sw.length) shp.push(hull([].concat(...sw.map(wq))));
      const cs = shp.map(clipLawn).filter((q) => q.length > 2).map((q) => new THREE.Shape(q)); wallShadow.geometry.dispose(); wallShadow.geometry = new THREE.ShapeGeometry(cs); wallShadow.visible = cs.length > 0;
    } else wallShadow.visible = false;
    sunHours = cells.map((c) => {
      let n = 0;
      for (let [v, z] = sonnTag(), h = mittag() + v, h1 = mittag() + z; h <= h1 + 1e-6; h += 0.25) {
        const q = sunAt(d, h); if (q.el < 0.09) continue;
        const ex = -Math.sin(q.az), ez = Math.cos(q.az), sv = sunVec(q);
        if (treeBlocks(c.x, c.h, c.z, sv.x, sv.y, sv.z) || (HSn.length && hedgeHit(HSn, c.x, c.h, c.z, sv.x, sv.y, sv.z))) continue;
        const sh = c.b.cells.some((o) => { if (o === c || !o.look) return false; const hh = heightOf(o.look); if (hh < 0.2) return false; const L = hh / Math.tan(q.el), vx = c.x - o.x, vz = c.z - o.z, al = vx * ex + vz * ez, pe = Math.abs(vx * ez - vz * ex); return al > 0 && al < L + 0.05 && pe < 0.06 + 0.06 * o.look.wx; });
        if (!sh) n += 0.25;
      }
      return n;
    });
    shadeNow = cells.map((c) => s.el > 0.02 && (treeBlocks(c.x, c.h, c.z, v.x, v.y, v.z) || (HSn.length > 0 && hedgeHit(HSn, c.x, c.h, c.z, v.x, v.y, v.z))));
  } else { wallShadow.visible = false; cells.forEach((c) => { c.shadow.visible = false; }); Object.values(TREES3).forEach((T) => { T.shadow.visible = false; }); sunHours = null; shadeNow = null; }
  if (LIC.schattenArt === 'karte') { cells.forEach((c) => { c.shadow.visible = false; }); Object.values(TREES3).forEach((T) => { T.shadow.visible = false; }); wallShadow.visible = false; }
  BEDS.forEach((b) => drawSoil(b, big));
  if (solo) drawRoots(solo, d);
  BEDS.forEach((b) => { const vis = !solo || b === solo; b.box.visible = vis && !solo; b.top.visible = vis; if (b.rootBox) b.rootBox.visible = b === solo; b.formM.visible = vis && !solo; b.roofM.visible = b.roof && !solo; b.collarRing.visible = b.collar && !solo; });
  updCritters(d); updFauna(d); updPilze(d); updNeuTiere(d); updWeather(d); updStates(d, solo);
  groundG.visible = propsG.visible = !solo;
  const sc = cells[st.sel]; selRing.position.set(sc.x, sc.h + 0.006, sc.z); selRing.visible = !quiet && sc.show;
  { const p = phaseOf(sc, Math.floor(d)), pi = p ? sc.plan.indexOf(p) : -1, y = pi >= 0 && sc.ys && sc.ys[pi]; spaceRing.visible = !quiet && sc.show && st.lvl !== 'garden' && !!p && !!SPC[p.k];
    if (spaceRing.visible) { const r = Math.sqrt(SPC[p.k] * CELL * CELL / Math.PI); spaceRing.scale.set(r, r, 1); spaceRing.position.set(sc.x, sc.h + 0.008, sc.z); const a = y && y.room != null ? platzArt(sc, p, y.room) : ''; spaceRing.geometry = a === 'eng' ? ringStrich : ringGanz; spaceRing.material.color.set(a === 'eng' ? SZAC.ringEng : a ? SZAC.ringRand : SZAC.ringGut); } }
  if (!quiet && !keepPanel) { renderPanel(); updTitle(); }
};

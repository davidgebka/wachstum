// ---------- Aktualisieren ----------
const setVis = (c) => { const elOn = st.el > 60 ? Math.min(1, (st.el - 60) / 15) : 0, fd = c.b.fade; const on = !!c.look && c.show; c.spr.material.opacity = (1 - elOn) * fd; c.topm.material.opacity = elOn * fd; if (c.stake) { c.stake.material.transparent = fd < 1; c.stake.material.opacity = fd; } c.topm.visible = elOn > 0.01 && on; c.spr.visible = elOn < 0.99 && on; c.blob.material.opacity = 1 - elOn * 0.6; };
let lastDay = -1, lastKey = '';
const domeOf = () => (st.lvl === 'garden' ? { c: new THREE.Vector3(0, 0, LAWN.z), r: Math.max(LAWN.w, LAWN.d) * 0.55, s: 0.62 } : { c: new THREE.Vector3(BEDS[st.bed].x, BEDS[st.bed].h, BEDS[st.bed].z), r: 2.4, s: 0.34 });
const refresh = (force, quiet) => {
  const d = st.day, big = st.lvl !== 'garden' && curPPM() > 280;
  const key = Math.floor(d) + '|' + cutVer + '|' + st.sun + '|' + st.soil + '|' + st.water + '|' + st.health + '|' + planVer + '|' + st.year + '|' + simVer + '|' + st.hour + '|' + st.roots + '|' + st.sel + '|' + st.bed + '|' + st.lvl + '|' + big;
  if (!force && key === lastKey) return; lastKey = key;
  const solo = st.roots ? BEDS[st.bed] : null;
  cells.forEach((c) => {
    const lk = lookOf(c, d); c.look = lk; c.show = !solo || c.b === solo;
    if (!lk || !c.show) { c.spr.visible = c.topm.visible = c.blob.visible = false; c.shadow.visible = false; if (c.stake) c.stake.visible = false; return; }
    const tx = texFor(lk, false), tt = texFor(lk, true);
    if (c.spr.material.map !== tx.t) { c.spr.material.map = tx.t; c.spr.material.needsUpdate = true; }
    if (c.topm.material.map !== tt.t) { c.topm.material.map = tt.t; c.topm.material.needsUpdate = true; }
    c.spr.scale.set(tx.vb[2] / 100 * lk.wx, tx.vb[3] / 100 * lk.sc * (lk.droop || 1), 1);
    c.spr.center.set(0.5, (tx.vb[1] + tx.vb[3]) / tx.vb[3]);
    const tw = (lk.k === 'T' ? 0.56 * lk.wx : 0.56 * lk.sc) * 0.9 * (lk.k === 'Q' ? 68 / 56 : 1);
    c.topm.scale.set(tw, tw, 1);
    c.blob.scale.set(tw * 0.8, tw * 0.8, 1);
    if (c.stake) c.stake.visible = lk.k === 'T' && c.show;
    c.blob.visible = true; setVis(c);
  });
  // Baum je Jahreszeit
  treeNow = GARD.tree.on ? treeLook(d) : null;
  crown.visible = !!treeNow; branches.visible = !treeNow;
  if (treeNow) { crownM.color.set(treeNow.col); crown.scale.setScalar(treeNow.sc); apples.visible = treeNow.apples; }
  // Sonne und Schatten
  const s = sunAt(d, st.sun ? st.hour : 15), v = sunVec(s);
  sunL.position.copy(v.clone().multiplyScalar(8)); sunL.intensity = s.el > 0 ? 0.5 : 0.1;
  sunG.visible = st.sun && !quiet;
  if (st.sun) {
    const dm0 = domeOf(), pts = [];
    for (let h = 4; h <= 22; h += 0.25) { const q = sunAt(d, h); if (q.el > -0.02) pts.push(sunVec(q).multiplyScalar(dm0.r).add(dm0.c)); }
    arcLine.geometry.dispose(); arcLine.geometry = new THREE.BufferGeometry().setFromPoints(pts);
    sunDisc.position.copy(v.clone().multiplyScalar(dm0.r)).add(dm0.c); sunDisc.visible = s.el > 0; sunDisc.scale.set(dm0.s, dm0.s, 1);
    const dx = -Math.sin(s.az), dz = Math.cos(s.az);
    cells.forEach((c) => {
      const lk = c.look, h = heightOf(lk);
      if (!lk || !c.show || s.el <= 0.02 || h < 0.06) { c.shadow.visible = false; return; }
      const L = Math.min(4, h / Math.tan(s.el)), r0 = 0.06 + 0.05 * lk.wx, r1 = 0.08 + 0.07 * lk.wx, px = -dz, pz = dx;
      const q = (a, b) => new THREE.Vector2(c.x + dx * a + px * b, -(c.z + dz * a + pz * b));
      c.shadow.geometry.dispose(); c.shadow.geometry = new THREE.ShapeGeometry(new THREE.Shape([q(0, r0), q(L, r1), q(L + r1 * 0.8, 0), q(L, -r1), q(0, -r0), q(-r0 * 0.7, 0)])); c.shadow.rotation.x = -Math.PI / 2; c.shadow.position.y = c.b.h + 0.003; c.shadow.visible = true;
    });
    // Baumschatten auf dem Rasen
    if (treeNow && s.el > 0.1 && !solo) {
      const r = TREE.r * treeNow.sc, gx = TREE.x + dx * TREE.cy / Math.tan(s.el), gz = TREE.z + dz * TREE.cy / Math.tan(s.el), along = r / Math.sin(s.el), px = -dz, pz = dx, pts2 = [];
      for (let q = 0; q < 28; q++) { const a = q / 28 * Math.PI * 2; pts2.push(new THREE.Vector2(gx + dx * Math.cos(a) * along + px * Math.sin(a) * r, -(gz + dz * Math.cos(a) * along + pz * Math.sin(a) * r))); }
      const tl = 1.6 / Math.tan(s.el), tq = (a, b) => new THREE.Vector2(TREE.x + dx * a + px * b, -(TREE.z + dz * a + pz * b));
      const shp = [clipLawn(pts2), clipLawn([tq(0, 0.1), tq(tl, 0.07), tq(tl, -0.07), tq(0, -0.1)])].filter((q) => q.length > 2).map((q) => new THREE.Shape(q)); treeShadow.geometry.dispose(); treeShadow.geometry = new THREE.ShapeGeometry(shp); treeShadow.visible = shp.length > 0;
    } else treeShadow.visible = false;
    // Sonnenstunden je Feld: Nachbarpflanzen im selben Beet und der Apfelbaum
    sunHours = cells.map((c) => {
      let n = 0;
      for (let h = 4.5; h <= 21.75; h += 0.25) {
        const q = sunAt(d, h); if (q.el < 0.09) continue;
        const ex = -Math.sin(q.az), ez = Math.cos(q.az), sv = sunVec(q);
        if (treeBlocks(c.x, c.b.h, c.z, sv.x, sv.y, sv.z)) continue;
        const sh = c.b.cells.some((o) => { if (o === c || !o.look) return false; const hh = heightOf(o.look); if (hh < 0.2) return false; const L = hh / Math.tan(q.el), vx = c.x - o.x, vz = c.z - o.z, al = vx * ex + vz * ez, pe = Math.abs(vx * ez - vz * ex); return al > 0 && al < L + 0.05 && pe < 0.06 + 0.06 * o.look.wx; });
        if (!sh) n += 0.25;
      }
      return n;
    });
    shadeNow = cells.map((c) => s.el > 0.02 && treeBlocks(c.x, c.b.h, c.z, v.x, v.y, v.z));
  } else { cells.forEach((c) => { c.shadow.visible = false; }); treeShadow.visible = false; sunHours = null; shadeNow = null; }
  BEDS.forEach((b) => drawSoil(b, big));
  if (solo) drawRoots(solo, d);
  BEDS.forEach((b) => { const vis = !solo || b === solo; b.box.visible = vis && !solo; b.top.visible = vis; b.rootBox.visible = b === solo; b.roofM.visible = b.roof && !solo; b.collarRing.visible = b.collar && !solo; });
  updCritters(d); updFauna(d); updWeather(d);
  groundG.visible = propsG.visible = !solo;
  const sc = cells[st.sel]; selRing.position.set(sc.x, sc.b.h + 0.006, sc.z); selRing.visible = !quiet && sc.show;
  { const p = phaseOf(sc, Math.floor(d)), pi = p ? sc.plan.indexOf(p) : -1, y = pi >= 0 && sc.ys && sc.ys[pi]; spaceRing.visible = !quiet && sc.show && st.lvl !== 'garden' && !!p && !!SPC[p.k];
    if (spaceRing.visible) { const r = Math.sqrt(SPC[p.k] * CELL * CELL / Math.PI); spaceRing.scale.set(r, r, 1); spaceRing.position.set(sc.x, sc.b.h + 0.008, sc.z); spaceRing.material.color.set(y && y.room < 0.85 ? 0xd9761f : 0x2f7a3f); } }
  if (!quiet) { renderPanel(); updTitle(); }
};

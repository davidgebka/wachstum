// ---------- Sturm am Obstbaum: Stützen und heruntergefallenes Obst (Etappe V, I4) ----------
// Gerechnet wird in 45-baum.js (sturmObst, stuetzAm). Hier: Stangen unter den schweren Ästen, nach einem Bruch liegen sie zerbrochen da, und Früchte im Gras.
const sturmG = new THREE.Group(); scene.add(sturmG); let sturmKey = '';
const STURMTXT = { steht: 'Stützen unter den schweren Ästen. Bei Sturm fallen so weniger Früchte.', bruch: 'Der Sturm hat die Stützen zerbrochen. Vor dem nächsten braucht der Baum neue.', obst: 'Vom Sturm abgeworfen. Aufsammeln, was noch gut ist.' };
const sturmTaps = () => sturmG.children.filter((m) => m.userData.txt).map((m) => [m, 0, 0.12, () => STURMTXT[m.userData.txt]]);
// Unterseite der Krone über einem Punkt (dort greift die Gabel); kahle Krone: null
const kronenUnten = (T, x, z) => { let y = null; T.balls.forEach((b) => { if (!b.visible) return; b.updateWorldMatrix(true, false); const h = new THREE.Raycaster(new THREE.Vector3(x, 0.05, z), new THREE.Vector3(0, 1, 0)); const alt = b.material.side; b.material.side = THREE.DoubleSide; const q = h.intersectObject(b, false)[0]; b.material.side = alt; if (q && (y == null || q.point.y < y)) y = q.point.y; }); return y; };
const stuetzM = lam(STYLE.topf.holz), stuetzB = lam(STYLE.topf.stroh), sturmFM = {};
const sturmTick = (d) => {
  const L = st.roots ? [] : GARD.trees.map((t) => { const r = TSIM[t.id]; if (!r) return null; const q = Math.floor(d), ev = tactsOf(t.id, st.year), hat = ev.filter((e) => e.t === 'stuetz' && e.d <= q).pop(), hEnd = r.grp.length ? Math.max(...r.grp.map((g) => g.hw[1])) : 0;
    let bruch = 0; if (hat) for (let x = hat.d; x <= q && !bruch; x++) if (sturmTag(WX, x) && stuetzBricht(x, st.year)) bruch = x;
    const f = r.sturm.find((s) => q >= s.d && q - s.d <= STURMOBST.liegt && s.kg > 0.02 && !ev.some((e) => e.t === 'sturmobst' && e.d >= s.d && e.d <= q));
    return { t, st: !hat || q > hEnd + 5 ? '' : !bruch ? 'steht' : q - bruch < 14 ? 'bruch' : '', f: f ? Math.min(16, Math.max(3, Math.round(f.kg / 0.12))) : 0, reif: f ? f.reif : 0 }; }).filter((o) => o && (o.st || o.f));
  const key = JSON.stringify([L.map((o) => [o.t.id, o.t.x, o.t.z, o.st, o.f]), Math.floor(d), simVer]); if (key === sturmKey) return; sturmKey = key;
  sturmG.children.slice().forEach((m) => { sturmG.remove(m); if (m.geometry !== unitFruit) m.geometry.dispose(); });
  L.forEach(({ t, st: s, f, reif }) => {
    const g = treeGeoAt(t, d), y0 = terraceY(t.x, t.z), h = Math.max(0.7, g.cy - 0.1), R = Math.max(0.35, g.R * 0.62), up = new THREE.Vector3(0, 1, 0);
    const stange = (a, b, r) => { const v = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, v.length(), 6), stuetzM); m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(up, v.normalize()); m.castShadow = true; m.userData.txt = s; sturmG.add(m); };
    if (s) for (let i = 0; i < 3; i++) { const w = 0.5 + i * 2.09, c = Math.cos(w), z = Math.sin(w);
      if (s === 'steht') { const x = t.x + c * R, zz = t.z + z * R, u = TREES3[t.id] ? kronenUnten(TREES3[t.id], x, zz) : null, kopf = new THREE.Vector3(x, u == null ? y0 + h : Math.max(y0 + 0.5, u - 0.16), zz), fuss = new THREE.Vector3(t.x + c * (R + 0.3), y0, t.z + z * (R + 0.3)); stange(fuss, kopf, 0.03); // oben eine Gabel mit Strohseil, gut sichtbar unter der Krone
        [1, -1].forEach((q) => stange(kopf, new THREE.Vector3(kopf.x - z * q * 0.13, kopf.y + 0.22, kopf.z + c * q * 0.13), 0.022)); const seil = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.07, 8), stuetzB); seil.position.copy(kopf).lerp(fuss, 0.03); seil.userData.txt = s; sturmG.add(seil); }
      else { const p = new THREE.Vector3(t.x + c * (R + 0.2), y0 + 0.025, t.z + z * (R + 0.2)), e = new THREE.Vector3(p.x - z * 0.5, y0 + 0.025, p.z + c * 0.5); stange(p, e, 0.024); const stumpf = new THREE.Vector3(p.x + c * 0.12, y0 + 0.3, p.z + z * 0.12); stange(new THREE.Vector3(p.x + c * 0.18, y0, p.z + z * 0.18), stumpf, 0.024); const m = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.07, 5), stuetzB); m.position.copy(stumpf); m.position.y += 0.03; sturmG.add(m); } }
    if (f) { const sp = OBST[t.art], M = sturmFM[t.art] || (sturmFM[t.art] = lam(sp.col)); M.color.set(lerpC(sp.unripe, sp.col, reif)); const gr = sp.fruitS || 0.05; for (let i = 0; i < f; i++) { const w = i * 2.4 + t.x, r = 0.25 + (g.R + 0.15) * Math.sqrt((i + 0.5) / f), m = new THREE.Mesh(unitFruit, M); m.scale.setScalar(gr); m.position.set(t.x + Math.cos(w) * r, y0 + gr * 0.8, t.z + Math.sin(w) * r); m.castShadow = true; m.userData.txt = 'obst'; sturmG.add(m); } }
  });
};

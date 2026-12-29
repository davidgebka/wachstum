// ---------- Wildpilze im Gartenbild (28p-pilze.js) ----------
const pilzG = new THREE.Group(); scene.add(pilzG);
const PILZMESH = [];
const pilzBau = (p) => {
  const g = new THREE.Group();
  const hutCol = STYLE.topf[p.hut] || TOPF.bronze, stielCol = STYLE.topf[p.stiel] || TOPF.creme;
  const hutM = new THREE.MeshLambertMaterial({ color: hutCol });
  const stielM = new THREE.MeshLambertMaterial({ color: stielCol });
  if (p.form === 'kugel') {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), hutM);
    ball.scale.set(1, 0.86, 1); ball.position.y = 0.085; g.add(ball);
  } else if (p.form === 'kegel') {
    const stiel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.14, 7), stielM);
    stiel.position.y = 0.07; g.add(stiel);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.048, 0.11, 8), hutM);
    cap.position.y = 0.15; g.add(cap);
  } else {
    const stiel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.11, 7), stielM);
    stiel.position.y = 0.055; g.add(stiel);
    if (p.ring) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.01, 8), stielM);
      r.position.y = 0.085; g.add(r);
    }
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.58), hutM);
    cap.scale.set(1, 0.72, 1); cap.position.y = 0.1; g.add(cap);
    if (p.tupf) {
      const tm = new THREE.MeshLambertMaterial({ color: STYLE.topf[p.tupf] || TOPF.schnee });
      [[-0.032, 0.142, 0.015], [0.028, 0.14, -0.02], [0.0, 0.152, 0.02], [0.036, 0.128, 0.026], [-0.03, 0.128, -0.028]].forEach(([x, y, z]) => {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), tm);
        dot.position.set(x, y, z); g.add(dot);
      });
    }
  }
  g.userData.pilzId = p.id;
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
};
const updPilze = (d) => {
  PILZMESH.slice().forEach((m) => pilzG.remove(m)); PILZMESH.length = 0;
  if (st.roots) return;
  pilzFuerRegion().forEach((p, i) => {
    if (!pilzAktiv(p, d)) return;
    const pos = pilzBaumOrt(p, i);
    const gr = pilzBau(p);
    gr.position.set(pos.x, typeof terraceY === 'function' ? terraceY(pos.x, pos.z) : 0, pos.z);
    pilzG.add(gr); PILZMESH.push(gr);
    // zweiter kleinerer Fruchtkörper als Grüppchen
    const kl = pilzBau(p); kl.scale.setScalar(0.68);
    kl.position.set(pos.x + 0.15, typeof terraceY === 'function' ? terraceY(pos.x + 0.15, pos.z + 0.1) : 0, pos.z + 0.1);
    pilzG.add(kl); PILZMESH.push(kl);
  });
};
const pilzTaps = () => PILZMESH.filter((m) => m.visible && m.userData.pilzId).map((m) => [m, 0.08, 0.18, () => pilzEntdeckt(m.userData.pilzId)]);

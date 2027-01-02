// ---------- Ereignisse im Bild (E49, L4): Händler am Zugang, Besuch im Garten, Zugvögel am Himmel (Regeln: 88e-ereignisse.js) ----------
const hdG = new THREE.Group(); hdG.visible = false; scene.add(hdG);
const HAENDLER = { m: null, p: null, tag: -1, rufT: 0, x: 0, z: 0 };
// Womit er kommt: Handkarren, Lastenrad oder Rückentrage
const HDBILD = {
  karren: (T) => {
    T.kasten(0.95, 0.05, 0.55, TOPF.holz, 0, 0.42, 0); [-0.27, 0.27].forEach((z) => T.kasten(0.95, 0.14, 0.03, TOPF.holz, 0, 0.5, z)); [-0.47, 0.47].forEach((x) => T.kasten(0.03, 0.14, 0.55, TOPF.dunkelholz, x, 0.5, 0));
    [-0.33, 0.33].forEach((z) => { T.rund(0.25, 0.25, 0.04, 18, TOPF.dunkelholz, 0.05, 0.25, z, Math.PI / 2, 0, 0); T.rund(0.17, 0.17, 0.045, 14, TOPF.sand, 0.05, 0.25, z, Math.PI / 2, 0, 0); T.rund(0.04, 0.04, 0.06, 8, TOPF.dunkelholz, 0.05, 0.25, z, Math.PI / 2, 0, 0); });
    [-0.2, 0.2].forEach((z) => T.stab([0.47, 0.44, z], [0.95, 0.55, z], 0.018, TOPF.holz)); T.stab([-0.4, 0.42, 0], [-0.4, 0, 0], 0.02, TOPF.dunkelholz);
    T.kasten(0.3, 0.2, 0.24, TOPF.bronze, -0.25, 0.58, -0.08); T.rund(0.13, 0.1, 0.17, 12, TOPF.lehm, 0.1, 0.56, 0.08); T.rund(0.11, 0.11, 0.05, 12, TOPF.blattgruen, 0.1, 0.66, 0.08); T.kasten(0.2, 0.12, 0.2, TOPF.zinnober, 0.33, 0.53, -0.1); T.rund(0.05, 0.06, 0.13, 10, TOPF.terrakotta, -0.2, 0.74, -0.08);
  },
  rad: (T) => {
    [[-0.72, 0], [0.62, 0]].forEach(([x, z]) => { T.geo(new THREE.TorusGeometry(0.24, 0.022, 6, 22), TOPF.tinte, x, 0.26, z); for (let i = 0; i < 4; i++) T.stab([x - 0.23 * Math.cos(i * 0.785), 0.26 - 0.23 * Math.sin(i * 0.785), 0], [x + 0.23 * Math.cos(i * 0.785), 0.26 + 0.23 * Math.sin(i * 0.785), 0], 0.005, TOPF.sand, 4); });
    T.stab([-0.72, 0.26, 0], [-0.1, 0.24, 0], 0.02, TOPF.meer); T.stab([-0.4, 0.66, 0], [-0.3, 0.24, 0], 0.02, TOPF.meer); T.stab([-0.38, 0.55, 0], [0.04, 0.6, 0], 0.02, TOPF.meer); T.stab([-0.1, 0.24, 0], [0.62, 0.26, 0], 0.02, TOPF.meer); T.stab([-0.02, 0.24, 0], [0.06, 0.82, 0], 0.02, TOPF.meer); T.stab([0.06, 0.84, -0.22], [0.06, 0.84, 0.22], 0.014, TOPF.tinte); T.kasten(0.2, 0.05, 0.12, TOPF.tinte, -0.41, 0.7, 0);
    T.kasten(0.58, 0.3, 0.44, TOPF.holz, 0.3, 0.42, 0); T.kasten(0.6, 0.03, 0.46, TOPF.dunkelholz, 0.3, 0.57, 0); [[-0.14, 'blattgruen'], [0.04, 'zinnober'], [0.2, 'ocker']].forEach(([x, c], i) => T.kasten(0.14, 0.13, 0.3, TOPF[c], 0.28 + x, 0.64, 0, 0, i * 0.1, 0)); T.stab([-0.3, 0.22, 0.02], [-0.34, 0, 0.14], 0.012, TOPF.tinte);
  },
  kiepe: (T) => {
    [-0.17, 0.17].forEach((z) => { T.stab([0, 0, z], [-0.06, 0.95, z], 0.018, TOPF.dunkelholz); T.stab([0.24, 0, z], [0, 0.5, z], 0.014, TOPF.dunkelholz); }); [0.2, 0.55, 0.88].forEach((y) => T.stab([-0.06 * y, y, -0.19], [-0.06 * y, y, 0.19], 0.014, TOPF.holz));
    T.rund(0.22, 0.16, 0.42, 14, TOPF.lehm, 0.15, 0.4, 0); T.rund(0.225, 0.225, 0.04, 14, TOPF.bronze, 0.15, 0.6, 0); T.rund(0.19, 0.19, 0.03, 14, TOPF.dunkelholz, 0.15, 0.61, 0); T.geo(new THREE.SphereGeometry(0.15, 10, 7), TOPF.papier, 0.15, 0.68, 0); T.kasten(0.25, 0.12, 0.22, TOPF.zinnober, 0.13, 0.84, 0, 0, 0.3, 0);
    T.rund(0.11, 0.08, 0.14, 12, TOPF.terrakotta, 0.5, 0.07, 0.12); T.rund(0.09, 0.09, 0.02, 12, TOPF.ocker, 0.5, 0.145, 0.12);
  },
  // Kleiner Pritschenwagen (Kei-Truck um 1980), 3,2 m lang, Front bei +x; er fährt selbst vor (hdFahr)
  laster: (T, G) => {
    const W = TOPF.schnee, W2 = W + '|0.86', D = TOPF.kohle, flach = (P, d, c) => { const s = new THREE.Shape(); P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); T.geo(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), c, 0, 0, -d / 2); };
    flach([[0.34, 0.3], [1.57, 0.3], [1.6, 0.9], [1.24, 1.58], [1.1, 1.62], [0.4, 1.62], [0.34, 1.54]], 1.28, W); flach([[0.34, 0.26], [1.58, 0.26], [1.59, 0.42], [0.34, 0.42]], 1.285, W2); flach([[0.5, 0.96], [1.44, 0.96], [1.18, 1.48], [0.5, 1.48]], 1.295, TOPF.schieferblau); flach([[0.96, 0.96], [1.0, 0.96], [1.0, 1.48], [0.96, 1.48]], 1.3, W);
    T.kasten(0.02, 0.58, 1.12, TOPF.schieferblau, 1.43, 1.24, 0, 0, 0, 0.487); T.kasten(0.022, 0.02, 1.0, D, 1.585, 0.965, 0); [-0.3, 0.25].forEach((z) => T.kasten(0.012, 0.014, 0.42, D, 1.565, 1.02, z, 0.16, 0, 0.487)); // Scheibe und Wischer
    T.kasten(0.02, 0.13, 0.72, D, 1.595, 0.7, 0); [0.665, 0.7, 0.735].forEach((y) => T.kasten(0.024, 0.01, 0.7, TOPF.schiefer, 1.597, y, 0)); [-0.47, 0.47].forEach((z) => { T.kasten(0.02, 0.24, 0.25, D, 1.595, 0.7, z); T.rund(0.09, 0.09, 0.03, 16, TOPF.papier, 1.603, 0.7, z, 0, 0, Math.PI / 2); });
    T.kasten(0.12, 0.13, 1.32, D, 1.6, 0.37, 0); [-0.46, 0.46].forEach((z) => T.kasten(0.02, 0.055, 0.19, TOPF.terrakotta, 1.665, 0.38, z)); T.kasten(0.02, 0.11, 0.24, TOPF.ocker, 1.668, 0.38, 0); // gelbes Schild wie bei allen Kleinwagen
    [-1, 1].forEach((s) => { T.kasten(0.13, 0.025, 0.015, D, 0.47, 0.84, s * 0.648); T.kasten(0.015, 0.62, 0.012, W2, 0.42, 0.66, s * 0.64); T.stab([1.38, 1.05, s * 0.64], [1.46, 1.12, s * 0.78], 0.01, D, 5); T.kasten(0.03, 0.15, 0.1, D, 1.46, 1.16, s * 0.8); T.kasten(0.04, 0.08, 0.02, TOPF.terrakotta, 0.38, 1.44, s * 0.645); T.kasten(0.02, 0.09, 0.16, TOPF.zinnober, -1.61, 0.44, s * 0.5); });
    T.kasten(1.9, 0.12, 0.62, D, -0.65, 0.38, 0); T.kasten(0.34, 0.2, 0.3, D, -0.1, 0.38, 0.4); T.kasten(1.92, 0.06, 1.34, W2, -0.65, 0.54, 0); // Rahmen, Tank, Ladefläche
    [-0.66, 0.66].forEach((z) => { T.kasten(1.92, 0.27, 0.035, W, -0.65, 0.7, z); T.kasten(1.94, 0.03, 0.05, W2, -0.65, 0.84, z); for (let i = 0; i < 4; i++) T.kasten(0.03, 0.25, 0.05, W2, -1.5 + i * 0.57, 0.69, z); }); T.kasten(0.035, 0.27, 1.34, W, -1.6, 0.7, 0); T.kasten(0.05, 0.03, 1.36, W2, -1.6, 0.84, 0); T.kasten(0.035, 0.3, 1.34, W, 0.29, 0.7, 0);
    [-0.55, 0.55].forEach((z) => T.stab([0.28, 0.55, z], [0.28, 1.5, z], 0.018, W2)); [1.15, 1.5].forEach((y) => T.stab([0.28, y, -0.55], [0.28, y, 0.55], 0.018, W2)); // Gestell hinter dem Fahrerhaus
    [[0.98, 0.33], [-0.86, 0.33]].forEach(([x, r]) => T.rund(r, r, x > 0 ? 1.292 : 0.9, 18, D, x, 0.27, 0, Math.PI / 2, 0, 0));
    // Ladung: Gemüsekisten, Reissäcke, Setzlinge
    const kiste = (x, z, c, n) => { T.kasten(0.46, 0.2, 0.36, TOPF.holz, x, 0.67, z); T.kasten(0.42, 0.03, 0.32, TOPF.dunkelholz, x, 0.765, z); for (let i = 0; i < 6; i++) T.geo(new THREE.SphereGeometry(0.068, 7, 5), TOPF[i % 3 ? c : n], x - 0.14 + (i % 3) * 0.14, 0.81, z - 0.08 + Math.floor(i / 3) * 0.16); };
    kiste(-1.3, -0.4, 'zinnober', 'terrakotta'); kiste(-1.3, 0.02, 'ocker', 'terrakotta'); kiste(-1.3, 0.42, 'maigruen', 'blattgruen'); kiste(-0.76, 0.42, 'papier', 'maigruen');
    [[-0.1, -0.3, 0.66], [-0.1, 0.2, 0.66], [-0.1, -0.05, 0.86]].forEach(([x, z, y]) => T.geo(new THREE.SphereGeometry(1, 9, 6).scale(0.3, 0.13, 0.23), TOPF.stroh, x, y, z)); for (let i = 0; i < 6; i++) { const x = -0.9 + (i % 3) * 0.19, z = -0.42 + Math.floor(i / 3) * 0.22; T.rund(0.07, 0.05, 0.12, 9, TOPF.terrakotta, x, 0.63, z); T.geo(new THREE.ConeGeometry(0.075, 0.2, 6), TOPF[i % 2 ? 'blattgruen' : 'waldgruen'], x, 0.79, z); }
    G.userData.rad = [0.98, -0.86].map((x) => { const A = new THREE.Group(), R = bauTeile(A); [-0.6, 0.6].forEach((z) => { const s = Math.sign(z); R.rund(0.265, 0.265, 0.15, 20, TOPF.tinte, 0, 0, z, Math.PI / 2, 0, 0); R.rund(0.165, 0.165, 0.155, 16, TOPF.sand, 0, 0, z, Math.PI / 2, 0, 0); for (let i = 0; i < 6; i++) R.rund(0.02, 0.02, 0.01, 6, D, 0.12 * Math.cos(i * 1.05), 0.12 * Math.sin(i * 1.05), z + s * 0.08, Math.PI / 2, 0, 0); R.rund(0.06, 0.06, 0.17, 12, TOPF.schiefer, 0, 0, z, Math.PI / 2, 0, 0); }); R.fertig(); A.position.set(x, 0.265, 0); G.add(A); return A; });
  }
};
// Wer mit dem Wagen kommt, fährt den Feldweg entlang (60d-bach.js): von Westen heran, hält neben dem Weg zum Garten und fährt nach Osten weiter
const HDF = { st: 'weg', x: 0, v: 0, da: false, t: 0 };
const mitWagen = () => !!REG.haendler && REG.haendler.bild === 'laster';
const hdFahr = (t, da) => {
  const F = HDF, dt = Math.min(0.1, Math.max(0, (t - F.t) / 1000)), neu = !F.t; F.t = t; const [a, e] = bachRandX(), x0 = a + 1.9, x1 = e - 1.9, halt = haendlerOrt()[2], ruhig = neu || REDUCE || st.speed >= 1 || st.lvl !== 'garden' || eveL >= 0.1;
  if (da !== F.da) { F.da = da; if (da) { if (F.st === 'weg') F.x = x0; F.st = 'kommt'; } else if (F.st !== 'weg') F.st = 'geht'; } if (da && F.st === 'da') F.x = halt;
  if (ruhig || st.roots) { F.st = da ? 'da' : 'weg'; F.x = halt; F.v = 0; }
  if (F.st === 'kommt' || F.st === 'geht') { const rest = (F.st === 'kommt' ? halt : x1) - F.x, ziel = F.st === 'kommt' ? Math.min(2.2, 0.12 + rest * 0.9) : 2.2; F.v += Math.max(-4 * dt, Math.min(1.6 * dt, ziel - F.v)); F.x += F.v * dt; if (rest < 0.03) { F.st = F.st === 'kommt' ? 'da' : 'weg'; F.v = 0; } }
  const an = F.st !== 'weg'; hdG.visible = an; if (!an) return false; const o = haendlerOrt(), op = F.st === 'da' ? 1 : Math.max(0, Math.min(1, (F.x - x0) / 0.9, (x1 - F.x) / 0.9)); hdG.position.set(F.x, 0.02 + (F.v ? Math.sin(t * 0.03) * 0.006 : 0), o[3]); hdG.userData.rad.forEach((r) => { r.rotation.z = -F.x / 0.265; });
  if (hdG.userData.op !== op) { hdG.userData.op = op; hdG.traverse((m) => { if (!m.material) return; if (m.material.transparent !== op < 1) { m.material.transparent = op < 1; m.material.needsUpdate = true; } m.material.opacity = op; m.castShadow = op > 0.5; }); } return F.st === 'da';
};
// Platz neben dem Weg: Der Zugang selbst bleibt frei. [x, z] der Figur, dann des Gepäcks
const haendlerOrt = () => {
  if (mitWagen() && zugang()) { const o = zugOrt(0.45); return [o.x + 0.62, o.z, Math.min(o.x + 2.65, bachRandX()[1] - 2), zugOrt(FELDW.m).z]; }
  const w = hofWeg(), ax = anlegerX(); if (ax != null) { const u = kanalPlan().u; return [ax - 0.3, u - 0.35, ax + 0.35, u - 0.5]; }
  if (STR) return [strX('tor') + 1.05, strZ() + 0.5, strX('tor') + 1.9, strZ() + 0.55]; if (w) return [w.x + w.hw + 0.35, w.z1 - 0.3, w.x + w.hw + 1.2, w.z1 - 0.4];
  const q = zugang(); if (!q) return [-LAWN.w / 2 - 0.62, LAWN.z + 0.9, -LAWN.w / 2 - 0.62, LAWN.z + 1.6]; const v = Math.max(0.15, ZUG.aus - 0.55), o = zugOrt(v); return q.s === 'W' ? [zugOrt(-0.75).x, o.z + 0.5, zugOrt(-0.75).x + 0.15, o.z + 1.15] : [o.x + 0.75, o.z + 0.1, o.x + 1.7, o.z + 0.05];
};
const haendlerDa = () => !!REG.haendler && !!ereigAn('haendler') && !st.roots && eveL < 0.1;
const haendlerTick = (t) => {
  const H = HAENDLER, da = haendlerDa(), W = mitWagen(); hdG.visible = da; if (!da && !(W && HDF.st !== 'weg')) { if (H.m) H.m.visible = false; HDF.t = W ? t : 0; HDF.da = false; return; }
  if (!H.m) { H.m = mkFlat(1, 1); const T = bauTeile(hdG); HDBILD[REG.haendler.bild](T, hdG); T.fertig(); H.rufT = t + 2500; H.p = { tex: {}, bas: nbChr(REG.haendler) }; }
  const tag = tagNr(st.year, st.day); if (H.tag !== tag) { H.tag = tag; Object.values(H.p.tex).forEach((x) => x.dispose()); H.p.tex = {}; H.p.ch = passantKleid(Object.assign(H.p, { bas: H.p.bas })); }
  const [x, z, gx, gz] = haendlerOrt(); H.x = x; H.z = z; if (!W) hdG.position.set(gx, terraceY(gx, gz), gz); else if (!hdFahr(t, da)) { H.m.visible = false; H.rufT = t + 1200; return; } const cd = camDir(st.az, st.el), h = CHRH * 0.98; H.m.userData.w = h * CW / CH; H.m.userData.h = h; H.m.userData.face = (LAWN.x - x) * cd.z - (LAWN.z - z) * cd.x > 0 ? 1 : -1;
  showFlat(H.m, x, terraceY(x, z), z, passantTex(H.p, 'idle', Math.floor(t / 520) % 2, 'q')); if (t > H.rufT) { ruf(H.m, wahl(REG.haendler.say), 4200); H.rufT = t + 16000 + Math.random() * 12000; }
};
const haendlerZu = () => { const [x, z] = haendlerOrt(), T = torWeg(), a = nearestFree(x, z); return T ? { x: T[0][0], z: T[0][1], look: { x, z } } : a < 0 ? null : { x: gPos(a)[0], z: gPos(a)[1], look: { x, z } }; };
const haendlerDialog = () => {
  const e = ereigAn('haendler'), H = REG.haendler; if (!e) { toast('Der Händler ist schon weitergezogen.'); return; }
  modal('<div class="kicker">' + (KAN ? 'Am Ufer' : NBW.am) + '</div><h2 id="dlgT">' + esc(H.n) + '</h2><div class="act nbK"><canvas data-hdb width="180" height="216"></canvas><p>' + esc(H.t) + '</p></div>'
    + e.a.map((o, i) => { const p = warePreis(i); return '<div class="act"><p><b>' + esc(wareName(o)) + '</b><br>' + (o.w ? 'Getauscht.' : p ? 'Für ' + nbKg(p.kg) + ' ' + esc(nmK(p.k)) + ' aus deiner Ernte.' : 'Dafür brauchst du etwas aus eigener Ernte.') + '</p>' + (o.w ? '' : '<button class="btn" data-tau="' + i + '"' + (p ? '' : ' disabled') + '>Tauschen</button>') + '</div>'; }).join('')
    + '<div class="note">Wer nichts tauschen mag, lässt es. Bald kommt wieder jemand vorbei.</div>',
  (el) => {
    const c = el.querySelector('[data-hdb]'), g = c.getContext('2d'); g.scale(2.1, 2.1); g.translate(43 - CW / 2, -34); drawChr(g, nbChr(H), 'idle', 0, false, false, { angle: 'q' });
    el.querySelectorAll('[data-tau]').forEach((b) => { b.onclick = () => { const r = CMD.tausch(+b.dataset.tau); if (!r) return; zuDlg(); buildGrid(); const o = haendlerZu(); if (isCozy() && o) figDo(o, 'basket', sayV('nb_dank'), heart, 'nb'); toast('Getauscht: ' + wareName(r.o) + '.', null, null, 6000); renderPanel(); }; });
  });
};
OBJX.push({ k: 'haendler', mesh: () => (haendlerDa() && HAENDLER.m && HAENDLER.m.visible ? HAENDLER.m : null), def: () => null, tipp: () => { haendlerDialog(); return true; } });
OBJX.push({ k: 'haendlerG', mesh: () => (haendlerDa() && hdG.children.length ? hdG : null), def: () => null, tipp: () => { haendlerDialog(); return true; } });

// ---- Besuch im Garten: durch den Zugang herein, an zwei Beeten stehen bleiben, wieder hinaus ----
const GARTENGAST = { st: '', m: null, p: null, P: [], x: 0, z: 0, walk: 0, t0: 0, halt: 0, next: 0, dir: 0 };
const ggAussen = () => { const ax = anlegerX(), w = hofWeg(); return ax != null ? [[ax, kanalPlan().u - 0.2]] : STR ? [torWeg()[1], torWeg()[0]] : w ? [[w.x, w.z1 - 0.3], [w.x, w.z0]] : zugang() ? [[zugOrt(0.5).x, zugOrt(0.5).z], [zugOrt(-0.3).x, zugOrt(-0.3).z]] : null; };
// Wer im Garten unterwegs ist (G: x, z, dir, walk, Weg P aus [x, z, Ziel?], Figur p, Bild m): s Meter weitergehen, liefert das Ziel, an dem er ankommt; und das Bild dazu
const gastGeh = (G, s) => { while (s > 0 && G.P.length) { const q = G.P[0], dx = q[0] - G.x, dz = q[1] - G.z, l = Math.hypot(dx, dz); if (l > 0.001) G.dir = Math.atan2(dx, dz); if (l > s) { G.x += dx / l * s; G.z += dz / l * s; G.walk += s; return null; } G.x = q[0]; G.z = q[1]; G.walk += l; s -= l; G.P.shift(); if (q[2]) return q[2]; } return null; };
const gastBild = (G, t, pose, gr) => {
  const cd = camDir(st.az, st.el), dx = Math.sin(G.dir), dz = Math.cos(G.dir), re = dx * cd.z - dz * cd.x, vor = dx * cd.x + dz * cd.z, geht = pose === 'walk', back = vor < -0.25, f = geht ? Math.floor(G.walk / 0.17) % 4 : pose === 'idle' ? Math.floor(t / 520) % 2 : Math.floor(t / (WORKF[pose] || 420)) % (WORKF[pose] ? 4 : 2), h = CHRH * gr;
  G.m.userData.w = h * CW / CH; G.m.userData.h = h; G.m.userData.face = re > 0 ? 1 : -1;
  showFlat(G.m, G.x, terraceY(G.x, G.z), G.z, geht || pose === 'idle' ? passantTex(G.p, pose, f, back ? 'qb' : Math.abs(vor) < 0.62 && geht ? 's' : 'q', back) : passantTex(G.p, pose, f, 's'));
};
const ggWeg = () => { const G = GARTENGAST; G.st = ''; if (G.m) G.m.visible = false; if (G.p) Object.values(G.p.tex).forEach((x) => x.dispose()); G.p = null; };
const ggStart = (e, t) => {
  const A = ggAussen(), nb = nbVon(e.q); if (!A || !nb || !BEDS.length) return false; buildGrid(); const i0 = nearestFree(...A[A.length - 1]); let v = i0; const P = A.slice();
  const n = tagNr(e.y, e.d), B = BEDS.map((b, i) => [(i * 7 + n) % BEDS.length, b]).sort((a, b) => a[0] - b[0]).slice(0, 2).map((q) => q[1]);
  B.forEach((b) => { const c = nearestFree(b.x, b.z + b.d / 2 + 0.25), w = astar(v, c); if (w) { P.push(...w); const q = P.length - 1; P[q] = [P[q][0], P[q][1], b]; v = c; } }); const r = astar(v, i0); if (v === i0 || !r) return false; P.push(...r, ...A.slice().reverse());
  const G = GARTENGAST; if (!G.m) G.m = mkFlat(1, 1); G.p = { tex: {}, bas: nbChr(nb), nb }; G.p.ch = passantKleid(G.p); Object.assign(G, { st: 'geh', P, x: P[0][0], z: P[0][1], walk: 0, t0: t }); return true;
};
const ggTick = (t, dt) => {
  const G = GARTENGAST; if (!G.st) { const e = ereigAn('besuch'); if (!e || t < G.next || st.roots || eveL > 0.1 || !isCozy() || st.lvl !== 'garden' || REDUCE || (wxNow && wxNow.rain > 0.6)) return; if (!ggStart(e, t)) { G.next = t + 8000; } return; }
  if (st.roots || eveL > 0.1 || !nbVon(G.p.nb.id)) { ggWeg(); return; } let geht = G.st === 'geh';
  if (!geht && t > G.halt) { G.st = 'geh'; geht = true; }
  if (geht && st.speed < 1) { const q = gastGeh(G, 0.75 * dt); if (q) { G.st = 'schau'; G.halt = t + 6500; G.dir = Math.atan2(q.x - G.x, q.z - G.z); ruf(G.m, wahl(nbErinnert(G.p.nb) ? [nbErinnert(G.p.nb)] : G.p.nb.say.gruss), 4600); } }
  if (!G.P.length && G.st === 'geh') { if (st.ereig && st.ereig.id === 'besuch') st.ereig.f = 1; ggWeg(); save(); return; }
  gastBild(G, t, geht ? 'walk' : 'idle', G.p.nb.klein ? 0.76 : 0.98);
};
OBJX.push({ k: 'gartengast', mesh: () => (GARTENGAST.st && GARTENGAST.m && GARTENGAST.m.visible ? GARTENGAST.m : null), def: () => null, tipp: () => { nbDialog(GARTENGAST.p.nb.id); return true; } });

// ---- Zugvögel: ein Keil zieht hoch über den Garten, der Schatten läuft auf dem Boden mit ----
const ZUGN = 9, zugG = new THREE.Group(); zugG.visible = false; scene.add(zugG);
const ZUGV = { V: [], M: [], t0: -1, next: 0, dx: 0, dz: 0, s: null };
const zugMalt = (g, f) => { // Blick von schräg oben, Schnabel rechts: langer Hals, Schlagflügel
  const Z = REG.zug, [k, w, s] = Z.farben.map((n) => TOPF[n]), lang = Z.hals, poly = (c, P) => { g.fillStyle = c; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const fl = (u, c) => { const d = f ? -1 : 1; poly(c, [[26, 16], [38, 16], [31 - 4 * u, 16 - d * 9], [20 - 3 * u, 16 - d * 15], [17, 16 - d * 13], [22, 16 - d * 6]]); poly(s, [[24 - 3 * u, 16 - d * 12.4], [20 - 3 * u, 16 - d * 15], [17, 16 - d * 13], [19.4, 16 - d * 9.6]]); };
  fl(1, w); if (Z.beine) { g.strokeStyle = s; g.lineWidth = 1.4; g.beginPath(); g.moveTo(20, 17); g.lineTo(7, 18); g.stroke(); } else poly(w, [[21, 16], [12, 13.5], [12, 18.5]]);
  fE(g, 30, 16.5, 10, 3.6, k); poly(k, [[37, 14.2], [37 + lang, 14.6], [37 + lang, 17], [37, 18.4]]); fE(g, 38 + lang, 15.6, 2.3, 1.9, Z.kopf ? TOPF[Z.kopf] : k); poly(TOPF.ocker, [[39.6 + lang, 14.6], [(Z.schnabel || 3.4) + 40 + lang, 15.9], [39.6 + lang, 16.7]]); fl(0, w);
};
const zugBauV = () => {
  const geo = new THREE.PlaneGeometry(1, 0.5); ZUGV.M = [0, 1].map((f) => { const x = hiTex(64, 32, (g) => zugMalt(g, f)); return new THREE.MeshBasicMaterial({ map: x, transparent: true, side: THREE.DoubleSide, depthWrite: false }); });
  const sg = new THREE.CircleGeometry(0.5, 12); sg.rotateX(-Math.PI / 2); ZUGV.S = new THREE.MeshBasicMaterial({ color: TOPF.tinte, transparent: true, opacity: 0.12, depthWrite: false });
  for (let i = 0; i < ZUGN; i++) { const m = new THREE.Mesh(geo, ZUGV.M[0]), s = new THREE.Mesh(sg, ZUGV.S); m.renderOrder = 6; s.renderOrder = 2; zugG.add(m, s); ZUGV.V.push({ m, s, r: Math.ceil(i / 2), q: i % 2 ? 1 : -1 }); }
};
const ZUGH = 4.6, ZUGTEMPO = 1.15;
const zugBild = () => zugHeute(st.year, Math.floor(st.day));
const zugvTick = (t) => {
  const Z = ZUGV, z = REG.zug && !st.roots && eveL < 0.1 && st.lvl === 'garden' && !REDUCE && st.speed < 1 ? zugBild() : null; if (!z) { zugG.visible = false; Z.t0 = -1; Z.next = 0; return; }
  if (!Z.V.length) zugBauV(); const R0 = Math.hypot(LAWN.w, LAWN.d) / 2 + 3.5;
  if (Z.t0 < 0) { zugG.visible = false; if (!Z.next) Z.next = t + 1500; if (t < Z.next) return; Z.t0 = t; Z.s = z; const a = (z.nord ? 1 : -1) * 0.35; Z.dx = Math.sin(a) * (z.nord ? 1 : 1); Z.dz = z.nord ? -Math.cos(a) : Math.cos(a); Z.off = (Math.random() - 0.5) * LAWN.w * 0.4; }
  const u = (t - Z.t0) / 1000 * ZUGTEMPO - R0; if (u > R0 + 3) { Z.t0 = -1; Z.next = t + 14000; zugG.visible = false; return; }
  const cd = camDir(st.az, st.el), ry = Math.atan2(cd.x, cd.z), face = Z.dx * cd.z - Z.dz * cd.x > 0 ? 1 : -1, hell = Math.max(0, Math.min(1, (u + R0) / 1.5, (R0 + 3 - u) / 1.5)); zugG.visible = true; Z.M.forEach((m) => { m.opacity = hell; }); Z.S.opacity = 0.12 * hell;
  Z.V.forEach((v, i) => { const b = u - v.r * 0.56, c = Z.off + v.q * v.r * 0.6, x = LAWN.x + Z.dx * b - Z.dz * c, zz = LAWN.z + Z.dz * b + Z.dx * c, y = ZUGH + 0.05 * Math.sin(t / 700 + i * 1.9), g = REG.zug.g || 0.8; v.m.position.set(x, y, zz); v.m.rotation.set(0, ry, 0); v.m.scale.set(face * g, g * 1.1, 1); v.m.material = Z.M[Math.floor(t / 330 + i * 0.37) % 2]; v.s.position.set(x, 0.05, zz); v.s.scale.set(g * 0.5, 1, g * 0.22); v.s.visible = Math.abs(x - LAWN.x) < LAWN.w / 2 && Math.abs(zz - LAWN.z) < LAWN.d / 2; });
};
OBJX.push({ k: 'zugvogel', mesh: () => (zugG.visible && ZUGV.V.length ? ZUGV.V[0].m : null), def: () => null, tipp: () => { const z = ZUGV.s, t = z && zugText(z); if (!t) return false; toast(REG.zug.vogel ? sawBird(REG.zug.vogel, t) : t); return true; } });
const ereigBildTick = (t, dt) => { haendlerTick(t); ggTick(t, dt); mithTick(t, dt); zugvTick(t); };

// ---------- Leben auf der Straße: Blockfest, Fahrrad, Skateboard, Leute auf der Motorhaube, Schild am Tor, eingepackte Feige ----------
// Bei Regen feiert niemand auf der Straße: Das Fest rutscht auf den ersten trockenen Tag, höchstens eine Woche
const festD = (f) => { if (f.bild === 'block') for (let i = 0; i < 7; i++) if (!(WX.rain[dI(f.d + i)] > 0.6)) return f.d + i; return f.d; };
const FESTTAG = (REG.feste || []).find((f) => f.bild === 'block'), blockfest = () => !!STR && !!FESTTAG && Math.floor(st.day) === festD(FESTTAG) && !st.roots;
const festG = new THREE.Group(); scene.add(festG); let festK = '', haubeP = null;
const festTisch = () => { const z = strZ() + STR.gehweg + 0.16 + STR.fahrbahn * 0.42; return { x: 0.4, z, l: Math.min(6.4, GARD.lawn.w * 0.55), y: -0.12 }; };
const festBau = () => {
  const T = bauTeile(festG), F = festTisch(), L = GARD.lawn, y = F.y, C = [TOPF.zinnober, TOPF.ocker, TOPF.meer, TOPF.maigruen, TOPF.schnee];
  T.kasten(F.l, 0.04, 0.8, TOPF.schnee, F.x, y + 0.74, F.z); [-1, 1].forEach((s) => T.kasten(F.l, 0.2, 0.012, C[s > 0 ? 0 : 1], F.x, y + 0.64, F.z + s * 0.4)); for (let i = 0; i < 4; i++) [-1, 1].forEach((s) => T.kasten(0.05, 0.72, 0.05, TOPF.holz, F.x - F.l / 2 + 0.2 + i * (F.l - 0.4) / 3, y + 0.36, F.z + s * 0.3));
  const n = Math.floor(F.l / 0.42); for (let i = 0; i < n; i++) { const x = F.x - F.l / 2 + 0.25 + i * 0.42, k = i % 6, z = F.z + (i % 2 ? 0.13 : -0.13), h = y + 0.76; if (k === 0) { T.rund(0.17, 0.11, 0.08, 14, TOPF.meer, x, h + 0.04, z); T.geo(new THREE.SphereGeometry(0.15, 10, 5, 0, 6.3, 0, 1.57), TOPF.maigruen, x, h + 0.06, z); } else if (k === 1) { T.geo(new THREE.SphereGeometry(0.16, 12, 8).scale(1.3, 1, 1), TOPF.waldgruen, x, h + 0.13, z); } else if (k === 2) { T.rund(0.15, 0.15, 0.05, 14, TOPF.schiefer, x, h + 0.025, z); T.rund(0.13, 0.13, 0.05, 14, TOPF.ocker, x, h + 0.05, z); } else if (k === 3) { T.rund(0.07, 0.06, 0.24, 10, TOPF.stroh, x, h + 0.12, z); T.rund(0.03, 0.03, 0.09, 8, TOPF.zinnober, x + 0.17, h + 0.045, z); } else if (k === 4) { T.rund(0.16, 0.12, 0.1, 14, TOPF.terrakotta, x, h + 0.05, z); for (let q = 0; q < 5; q++) T.geo(new THREE.DodecahedronGeometry(0.05, 0), TOPF.zinnober, x + Math.cos(q * 1.26) * 0.08, h + 0.12, z + Math.sin(q * 1.26) * 0.08); } else { T.kasten(0.26, 0.05, 0.2, TOPF.papier, x, h + 0.025, z); T.kasten(0.22, 0.04, 0.16, TOPF.bronze, x, h + 0.06, z); } }
  // Wimpelketten quer über Bürgersteig und Straße, an Stangen
  const zh = strZ() + 0.2, zv = strZ() + STR.gehweg + 0.16 + STR.fahrbahn - 0.3, X = [-L.w / 2 + 0.4, -L.w * 0.17, L.w * 0.17, L.w / 2 - 0.4]; X.forEach((x) => [zh, zv].forEach((z) => T.rund(0.03, 0.035, 2.6, 6, TOPF.papier, x, 1.2, z)));
  const kette = (a, b) => { const N = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.27), P = (u) => [a[0] + (b[0] - a[0]) * u, 2.45 - 0.42 * Math.sin(Math.PI * u), a[1] + (b[1] - a[1]) * u], rot = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i < N; i++) { T.stab(P(i / N), P((i + 1) / N), 0.007, TOPF.papier, 3); const [x, yy, z] = P((i + 0.5) / N), s = new THREE.Shape(); s.moveTo(-0.09, 0); s.lineTo(0.09, 0); s.lineTo(0, -0.22); s.closePath(); T.geo(new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false }), C[i % 5], x, yy, z, 0, rot, 0); } };
  for (let i = 0; i < 3; i++) { kette([X[i], zh], [X[i + 1], zv]); kette([X[i], zv], [X[i + 1], zv]); } [-1, 1].forEach((s) => { const x = s * (L.w / 2 + 0.2), z = strZ() + STR.gehweg + 0.16 + STR.fahrbahn / 2; T.kasten(0.06, 0.2, STR.fahrbahn * 0.8, TOPF.schnee, x, 0.55, z); for (let i = -2; i < 3; i++) T.kasten(0.065, 0.2, 0.16, TOPF.zinnober, x, 0.55, z + i * STR.fahrbahn * 0.16); [-1, 1].forEach((q) => T.kasten(0.05, 0.75, 0.3, TOPF.schiefer, x, 0.24, z + q * STR.fahrbahn * 0.33)); });
  T.fertig();
};
// Fahrrad mit Bananensattel und hohem Lenker, lehnt an der Laterne
const radBau = () => { const T = bauTeile(festG), x0 = -GARD.lawn.w / 2 + 1.5, z = strZ() + STR.gehweg - 0.42, c = TOPF.zinnober, m = TOPF.schnee, y = -0.02, P = (x, h) => [x0 + x, y + h, z]; [[-0.4], [0.4]].forEach(([x]) => { T.geo(new THREE.TorusGeometry(0.23, 0.018, 5, 18), TOPF.tinte, x0 + x, y + 0.25, z); for (let i = 0; i < 4; i++) T.stab([x0 + x - Math.cos(i * 0.785) * 0.22, y + 0.25 - Math.sin(i * 0.785) * 0.22, z], [x0 + x + Math.cos(i * 0.785) * 0.22, y + 0.25 + Math.sin(i * 0.785) * 0.22, z], 0.003, m, 3); });
  [[[-0.4, 0.25], [-0.05, 0.27]], [[-0.4, 0.25], [-0.17, 0.52]], [[-0.17, 0.52], [-0.05, 0.27]], [[-0.17, 0.52], [0.27, 0.56]], [[-0.05, 0.27], [0.27, 0.52]], [[0.4, 0.25], [0.24, 0.66]]].forEach(([a, b]) => T.stab(P(...a), P(...b), 0.017, c, 6)); [-1, 1].forEach((s) => { T.stab(P(0.24, 0.66), [x0 + 0.2, y + 0.94, z + s * 0.14], 0.01, m, 5); T.stab([x0 + 0.2, y + 0.94, z + s * 0.14], [x0 + 0.05, y + 0.92, z + s * 0.17], 0.014, TOPF.tinte, 5); }); T.kasten(0.5, 0.05, 0.1, TOPF.ocker, x0 - 0.28, y + 0.66, z, 0, 0, 0.06); T.stab(P(-0.17, 0.52), P(-0.17, 0.65), 0.012, m, 5); T.stab(P(-0.5, 0.66), P(-0.44, 0.25), 0.01, m, 5); T.stab(P(-0.52, 0.66), P(-0.54, 0.98), 0.008, m, 5); T.fertig(); };
// Nach dem Pachtvertrag hängt am Zaun neben dem Tor ein Schild mit dem Namen des Gartens
const pachtBau = () => { const T = bauTeile(festG), x = strX('tor') + 1.5, z = -0.2 + GARD.lawn.d / 2 + 0.36; T.kasten(1.5, 0.52, 0.03, TOPF.waldgruen, x, 0.82, z); T.fertig(); [[0.94, 0.3, (GARD.name || 'The Lot').slice(0, 20), TOPF.schnee], [0.7, 0.16, 'community garden', TOPF.ocker]].forEach(([y, h, t, c]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, h), nySchrift(1.4, h, TOPF.waldgruen, t, c)); m.position.set(x, y - (h < 0.2 ? 0.05 : 0.02), z + 0.018); festG.add(m); }); };
const festTick = () => {
  if (!STR) return; const f = blockfest(), key = [GARD.lawn.w, GARD.lawn.d, st.roots, f, !!GARD.pacht, GARD.name].join(); if (key === festK) return; festK = key; teileWeg(festG); festG.children.slice().forEach((m) => { festG.remove(m); m.geometry.dispose(); }); if (st.roots) return; if (f) festBau(); else radBau(); if (GARD.pacht) pachtBau();
};
// Bei warmem Wetter sitzt manchmal jemand auf der Motorhaube des parkenden Autos
const haubeTick = (t) => {
  const d = Math.floor(st.day), an = STR && !st.roots && !eveL && autoG.children.length && autoArt === 'limo' && WX.tmax[dI(d)] > 16 && WX.rain[dI(d)] < 0.6 && (d * 7) % 3 < 2;
  if (!an) { if (haubeP && haubeP.da) passantWeg(haubeP); return; } if (!haubeP) haubeP = { m: mkFlat(1, 1), tex: {} }; const p = haubeP;
  if (!p.da || p.tag !== d) { passantWeg(p); p.da = true; p.tag = d; p.bas = passantChr(zufall(d * 31 + 7)); p.ch = passantKleid(p); }
  const h = CHRH; p.m.userData.w = h * CW / CH; p.m.userData.h = h; p.m.userData.face = 1; showFlat(p.m, autoG.position.x + 1.42, -0.14 + 0.62 - 0.42, autoG.position.z + 0.42, passantTex(p, 'sit', Math.floor(t / 900) % 2, 'q'));
};
// ---- Pachtvertrag: Ist der Schutt weg und kennt der Block den Garten, verpachtet die Stadt das Grundstück ----
const PACHT = { nachbarn: 4, beete: 4 };
const pachtTag = () => {
  if (GARD.pacht || !REG.pacht || schuttRest() || GARD.beds.length < PACHT.beete || nbListe().filter((q) => nbSt(q.id).f > 0).length < PACHT.nachbarn) return;
  GARD.pacht = true; goal('pacht'); JOUR.push({ t: 'note', y: st.year, d: today(), txt: 'Der Pachtvertrag ist da: ' + REG.pacht.kurz }); save(); toast('Post von der Stadt: Der Garten hat einen Pachtvertrag.', () => pachtDialog(), 'Lesen', 12000);
};
const pachtDialog = () => modal('<div class="kicker">Post von der Stadt</div><h2 id="dlgT">Der Pachtvertrag</h2><div class="note">' + esc(REG.pacht.t) + '</div>');

// ---------- Bild der Baulücke: Bürgersteig, Hydrant, Passanten, Schutt (29s-strasse.js) ----------
// Passanten sind gewürfelte Figuren mit derselben Zeichnung wie die eigene. Sie gehen über den Bürgersteig, bleiben manchmal am Zaun stehen und schauen.
// ---- Bürgersteig und Fahrbahn ----
const strG = new THREE.Group(); scene.add(strG); let strK = '';
const strBau = () => {
  const L = GARD.lawn, E = typeof landAktiv === 'function' ? landAktiv() : null, ostBau = E && E.seite === 'O' ? E.m : 0;
  const key = [L.w, L.d, ostBau, st.roots].join(); if (key === strK) return; strK = key; while (strG.children.length) { const m = strG.children.pop(); m.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); } if (st.roots) return;
  const T = bauTeile(strG), z0 = strZ(), x0 = -L.w / 2, x1 = L.w / 2, B = STR.gehweg, F = STR.fahrbahn, y = -0.02;
  const px0 = x0 - 3.6, px1 = x1 + ostBau + 2.0, ins = 0.35, sx0 = px0 + ins, sx1 = px1 - ins, tot = sx1 - sx0, cx = (sx0 + sx1) / 2;
  // Durchgehender Bürgersteig sauber innerhalb des abgerundeten Sockels mit gleichmäßigen Plattenfugen
  T.kasten(tot, 0.24, B, TOPF.sand, cx, y - 0.12, z0 + B / 2);
  const n = Math.max(2, Math.round(tot / 1.5));
  for (let i = 1; i < n; i++) T.kasten(0.025, 0.004, B, TOPF.schiefer, sx0 + tot * i / n, y + 0.001, z0 + B / 2);
  T.kasten(tot, 0.004, 0.025, TOPF.schiefer, cx, y + 0.001, z0 + B / 2);
  // Durchgehender Bordstein & Asphaltfahrbahn (bündig innerhalb des Sockels)
  T.kasten(tot, 0.26, 0.16, TOPF.schiefer, cx, y - 0.11, z0 + B + 0.08);
  T.kasten(tot, 0.14, F, TOPF.kohle, cx, y - 0.17, z0 + B + 0.16 + F / 2);
  // Gelbe Straßenlinie durchgehend + weiße gestrichelte Mittellinie + Zebrastreifen-Andeutung
  T.kasten(tot - 0.4, 0.005, 0.07, TOPF.ocker, cx, y - 0.098, z0 + B + 0.16 + F - 0.22);
  for (let x = sx0 + 0.9; x < sx1 - 0.6; x += 2.2) T.kasten(0.95, 0.005, 0.05, TOPF.papier + '|0.85', x, y - 0.098, z0 + B + 0.16 + F * 0.42);
  const cxW = sx0 + 1.55;
  for (let i = 0; i < 4; i++) T.kasten(1.1, 0.006, 0.28, TOPF.papier + '|0.82', cxW, y - 0.097, z0 + B + 0.48 + i * 0.56);
  // Kanaldeckel auf der Fahrbahn
  T.rund(0.28, 0.28, 0.014, 14, TOPF.schiefer + '|0.9', L.w * 0.18, y - 0.096, z0 + B + 0.16 + F * 0.56);
  // Gully, Hydrant
  const hx = strX('hydrant'), hz = z0 + B - 0.32; T.kasten(0.6, 0.01, 0.26, TOPF.tinte, hx + 1.4, y - 0.096, z0 + B + 0.34);
  T.rund(0.13, 0.16, 0.08, 12, TOPF.kohle, hx, y + 0.04, hz); T.rund(0.105, 0.115, 0.46, 12, TOPF.zinnober, hx, y + 0.3, hz); T.rund(0.135, 0.135, 0.05, 12, TOPF.zinnober, hx, y + 0.52, hz); T.geo(new THREE.SphereGeometry(0.11, 12, 6, 0, 6.3, 0, 1.6), TOPF.zinnober, hx, y + 0.54, hz); T.rund(0.03, 0.03, 0.07, 6, TOPF.schnee, hx, y + 0.67, hz);
  [[0, 1], [1, 0], [-1, 0]].forEach(([a, b]) => T.rund(0.05, 0.05, 0.1, 10, TOPF.schnee, hx + a * 0.13, y + 0.38, hz + b * 0.13, b ? Math.PI / 2 : 0, 0, a ? Math.PI / 2 : 0));
  // Laterne
  const lx = -L.w / 2 + 0.9; T.rund(0.045, 0.07, 3.4, 8, TOPF.waldgruen, lx, 1.7, hz); T.stab([lx, 3.35, hz], [lx, 3.62, hz - 0.7], 0.03, TOPF.waldgruen, 6); T.kasten(0.16, 0.08, 0.34, TOPF.waldgruen, lx, 3.6, hz - 0.8);
  // Lokaler Flair auf dem westlichen Bürgersteig: Baumscheibe mit jungem Straßenbaum + kleiner Mülleimer (sauber im Sockel)
  const tx = sx0 + 0.78, tz = z0 + B - 0.52;
  T.kasten(0.86, 0.025, 0.68, TOPF.dunkelholz + '|0.9', tx, y + 0.005, tz);
  T.rund(0.05, 0.07, 1.65, 7, TOPF.holz + '|0.88', tx, y + 0.82, tz);
  T.geo(new THREE.DodecahedronGeometry(0.58, 0).scale(1.1, 0.95, 1.0), TOPF.waldgruen + '|0.88', tx, y + 1.85, tz, 0, 0.4, 0);
  T.rund(0.16, 0.14, 0.56, 10, TOPF.schiefer + '|0.9', sx0 + 1.68, y + 0.28, tz);
  T.rund(0.17, 0.17, 0.04, 10, TOPF.tinte, sx0 + 1.68, y + 0.56, tz);
  // Gegenüberliegender schmaler Bürgersteigstreifen (bündig innerhalb der abgerundeten Südecke)
  T.kasten(tot - 1.1, 0.16, 0.95, TOPF.sand + '|0.92', cx, y - 0.14, z0 + B + 0.16 + F + 0.48);
  T.fertig();
};
// ---- Parkende Autos: alle paar Tage steht ein anderes da, manchmal keins ----
const AUTOS = [['limo', 'schieferblau', 'papier'], ['limo', 'waldgruen', 'waldgruen'], ['bus', 'schieferblau', 'papier'], null, ['limo', 'terrakotta', 'terrakotta'], ['limo', 'ocker', 'ocker'], ['bus', 'zinnober', 'papier'], ['limo', 'meer', 'papier']];
const autoG = new THREE.Group(); scene.add(autoG); let autoK = '', autoArt = '';
// Seitenansicht ausgeschnitten und in die Breite gezogen; x längs, Mitte am Boden im Ursprung
const autoBild = (T, art, c, dach) => {
  const quer = (P, b) => { const s = new THREE.Shape(); P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new THREE.ExtrudeGeometry(s, { depth: b, bevelEnabled: false }).translate(0, 0, -b / 2); }, C = TOPF[c], D = TOPF[dach], B = 1.34, bus = art === 'bus', l = bus ? 1.65 : 1.95;
  if (bus) { T.geo(quer([[-l, 0.2], [l, 0.2], [l + 0.03, 0.72], [-l, 0.72]], B), C, 0, 0, 0); T.geo(quer([[-l, 0.72], [l + 0.03, 0.72], [l - 0.16, 1.36], [l - 0.3, 1.42], [-l + 0.08, 1.42], [-l, 1.36]], B), D, 0, 0, 0); [-1, 1].forEach((s) => [-1.24, -0.62, 0, 0.62, 1.18].forEach((x, i) => T.kasten(i > 3 ? 0.4 : 0.5, 0.36, 0.012, TOPF.kohle, x, 1.03, s * B / 2))); T.kasten(0.02, 0.4, B * 0.84, TOPF.kohle, l - 0.05, 1.04, 0, 0, 0, 0.28); }
  else { T.geo(quer([[-l, 0.26], [l, 0.24], [l + 0.02, 0.56], [0.9, 0.66], [-1.05, 0.68], [-l, 0.6]], B), C, 0, 0, 0); T.geo(quer([[-1.12, 0.66], [0.78, 0.65], [0.36, 1.04], [-0.72, 1.06]], B * 0.88), TOPF.kohle, 0, 0, 0); T.kasten(1.14, 0.05, B * 0.9, D, -0.18, 1.06, 0); [-1, 1].forEach((s) => [[-0.18, 0.05], [0.38, 0.05], [-0.74, 0.06]].forEach(([x, w]) => T.kasten(w, 0.4, 0.02, D, x, 0.86, s * B * 0.44))); }
  [-1, 1].forEach((s) => { [-0.62, 0.62].forEach((f) => { T.rund(0.25, 0.25, 0.16, 16, TOPF.tinte, f * l, 0.25, s * (B / 2 - 0.06), Math.PI / 2); T.rund(0.13, 0.13, 0.17, 12, TOPF.schnee, f * l, 0.25, s * (B / 2 - 0.05), Math.PI / 2); }); T.kasten(l * 1.9, 0.03, 0.014, TOPF.schnee, 0, 0.47, s * B / 2); [[l + 0.02, TOPF.papier], [-l, TOPF.zinnober]].forEach(([x, q]) => T.kasten(0.03, 0.11, 0.2, q, x, 0.46, s * B * 0.36)); });
  [-1, 1].forEach((s) => T.kasten(0.1, 0.09, B + 0.06, TOPF.schiefer + '|1.2', s * (l + 0.05), 0.28, 0));
};
// Abends leuchtet die Laterne: Schein an der Lampe und ein heller Fleck auf dem Gehweg
const latG = new THREE.Group(); scene.add(latG);
const latTick = () => {
  latG.visible = !!STR && !st.roots && eveK > 0.05; if (!latG.visible) return;
  if (!latG.children.length) {
    const mat = () => ({ map: glowTex, color: MOESC.lichtWarm, transparent: true, depthWrite: false, opacity: 0 }), s = new THREE.Sprite(new THREE.SpriteMaterial(mat())), b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial(mat()));
    s.scale.setScalar(1.7); b.rotation.x = -Math.PI / 2; b.scale.set(4.6, 3, 1); b.renderOrder = 2; latG.add(s, b);
  }
  const x = -GARD.lawn.w / 2 + 0.9, z = strZ() + STR.gehweg - 1.12, [s, b] = latG.children; s.position.set(x, 3.52, z); b.position.set(x, 0.03, z); s.material.opacity = 0.9 * eveK; b.material.opacity = 0.5 * eveK;
};
const autoTick = () => {
  latTick();
  const L = GARD.lawn, i = Math.floor((st.year * 365 + Math.floor(st.day)) / 3), A = st.roots || festHeute() ? null : AUTOS[(i * 5) % AUTOS.length], key = [L.w, L.d, A].join(); if (key === autoK) return; autoK = key; autoArt = A ? A[0] : ''; teileWeg(autoG); while (autoG.children.length) autoG.children.pop(); if (!A) return;
  const T = bauTeile(autoG); autoBild(T, ...A); T.fertig(); autoG.position.set(-L.w / 2 + 3.6, -0.14, strZ() + STR.gehweg + 0.16 + 0.8);
};

// ---- Passanten ----
const PASSANT = { max: 3, fest: 8, L: [], next: 0 };
const passantTex = (p, pose, f, ang, back) => { const k = pose + f + ang; if (p.tex[k]) return p.tex[k]; const t = spriteTex(CW * 2, CH * 2, (g) => { g.scale(2, 2); drawChr(g, p.ch, pose, f, !!back, false, { angle: ang, hold: p.ch.hold, tool: p.tool }); if (p.kost) kostuem(g, p.kost, ang); if (p.ch.hold) drawTool(g, p.ch.hold, '', TOPF[p.ch.mantel]); }); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return (p.tex[k] = t); };
// Bei Regen und Kälte zieht jeder etwas Eigenes an: Mantel und Stiefel in anderen Farben als die eigene Figur, bei Regen spannt etwa jeder Dritte nur einen Schirm auf
const MANTEL = ['schieferblau', 'zinnober', 'meer', 'waldgruen', 'terrakotta', 'schiefer', 'ocker'], STIEFEL = ['tinte', 'holz', 'schieferblau', 'waldgruen', 'zinnober'];
const passantKleid = (p) => {
  const b = p.bas, w = wearOf(st.day), n = b.los != null ? b.los : (b.los = p.nb ? nbListe().indexOf(p.nb) * 8 + 1 : Math.floor(Math.random() * 105)), o = dressFor(b, w.w, w.wet); if (o === b) return o;
  const x = Object.assign({}, o, { mantel: MANTEL[n % 7], stiefel: STIEFEL[n % 5], muetze: MANTEL[(n * 3 + 2) % 7] }); return w.w === 'regen' && n % 3 === 0 ? Object.assign(x, { wear: '', hat: b.hat, hold: 'schirm' }) : x;
};
const passantWeg = (p) => { p.da = false; if (p.b) p.b.visible = false; p.m.visible = false; Object.values(p.tex).forEach((t) => t.dispose()); p.tex = {}; };
// Leute aus der Stadt, keine Gärtner: Schuhe statt Gummistiefel, selten ein Hut, bei Regen und Kälte wie die eigene Figur angezogen
const passantChr = (r) => {
  const c = sanChr(chrRandom('')); if (wxNow && wxNow.tmax > 17) c.over = 'keins'; Object.assign(c, { wetter: true, bootArt: 'stiefel', hat: r() < 0.2 ? 'basecap' : 'keiner', extra: 'keins' }); if (c.pants === 'latz') c.pants = 'hose';
  return c;
};
const passantNeu = (t) => {
  let p = PASSANT.L.find((q) => !q.da); if (!p) { if (PASSANT.L.length >= (festVoll() ? PASSANT.fest : PASSANT.max)) return null; p = { m: mkFlat(1, 1), tex: {} }; PASSANT.L.push(p); }
  const r = Math.random, kost = festKostuem(), kind = r() < (kost ? 0.75 : 0.22), s = r() < 0.5 ? 1 : -1, W = GARD.lawn.w / 2 + 0.4; const wu = nbWunsch(), frei = nbListe().filter((q) => nbDa(q) && !hilftGerade(q) && !PASSANT.L.some((x) => x.da && x.nb === q)); p.nb = wu && frei.includes(wu.q) ? wu.q : frei.length && r() < 0.15 ? frei[Math.floor(r() * frei.length)] : null; p.bas = p.nb ? nbChr(p.nb) : passantChr(r); p.tag = -1; p.warte = 0;
  const brett = kind && !p.nb && !kost && !(wxNow && wxNow.rain > 0.6) && r() < 0.5; Object.assign(p, { kost: kost && kind && !p.nb ? 1 + Math.floor(r() * 3) : 0, isst: false, brett, da: true, s, x: -s * W, z: strZ() + 0.45 + r() * (STR.gehweg - 1.15), v: (0.7 + 0.5 * r()) * (kind ? 1.15 : 1), h: kind ? 0.68 + 0.1 * r() : 0.94 + 0.12 * r(), walk: 0, st: 'geh', halt: r() < 0.35 ? (r() - 0.5) * W * 1.3 : null, t0: t }); if (p.nb) { p.h = p.nb.klein ? 0.76 : 0.98; p.halt = strX('tor') + 0.35; p.z = strZ() + 0.4; p.warte = wu && wu.q === p.nb ? 26000 : 8000; }
  if (brett) { p.v = 2 + 0.5 * r(); p.halt = null; if (!p.b) { p.b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.025, 0.15), lam(TOPF.zinnober)); scene.add(p.b); } }
  else if (festTafel() && !p.nb) { const F = festTafel(); p.z = F.z + (blockfest() && r() < 0.5 ? -0.62 : 0.66); p.halt = F.x + (r() - 0.5) * F.l * 0.9; p.warte = 20000 + 30000 * r(); } // sucht sich einen Platz am Tisch
  else if (tischDa()) { p.z = Math.max(p.z, tischZ() + 0.62); if (GARD.tisch.L.length && !brett && (p.nb || r() < 0.65)) { p.halt = tischX() + (r() - 0.5) * tischG().l; p.warte = Math.max(p.warte, 7000 + 6000 * r()); p.isst = true; } } // am Tisch vorbei, mancher bleibt und nimmt sich etwas
  return p;
};
// ---- Nachbarn auf der Treppe (Stoop): sitzen je nach Wetter & Tageszeit, und gehen gelegentlich durch die Tür ----
const STOOP = { L: [], tag: -1, rufT: 0, door: null, doorT: 0 };
const stoopWeg = () => STOOP.L.forEach((s) => { s.da = false; if (s.m) s.m.visible = false; Object.values(s.tex || {}).forEach((x) => x.dispose()); s.tex = {}; });
const stoopTick = (t) => {
  const G = BRANDS.W, std = typeof st.day === 'number' ? (st.day % 1) * 24 : 12;
  const gutWetter = !(wxNow && (wxNow.rain > 0.35 || wxNow.tmax < 10));
  const zeitOk = !eveL && (std >= 9 && std <= 20 || std < 0.01); // 0.01 = Tagesanfang ohne Uhrzeit
  const an = !!STR && !st.roots && !!G && G.userData.zier && G.userData.zier.visible && gutWetter && zeitOk;
  if (!an) {
    STOOP.L.forEach((s) => { if (s.m) s.m.visible = false; });
    if (STOOP.door && STOOP.door.m) STOOP.door.m.visible = false;
    return;
  }
  const tag = st.year * 400 + Math.floor(st.day);
  if (STOOP.tag !== tag) {
    STOOP.tag = tag; stoopWeg();
    const wu = nbWunsch();
    const pool = nbListe().filter((q) => nbDa(q) && !PASSANT.L.some((p) => p.da && p.nb === q));
    if (wu && pool.includes(wu.q)) { pool.splice(pool.indexOf(wu.q), 1); pool.unshift(wu.q); }
    const pick = pool.slice(0, Math.min(2, pool.length));
    pick.forEach((nb, i) => {
      let s = STOOP.L[i]; if (!s) { s = { m: mkFlat(1, 1), tex: {} }; STOOP.L.push(s); }
      const bas = nbChr(nb); Object.assign(s, { nb, bas, ch: passantKleid({ bas, nb }), da: true, tex: {} });
    });
  }
  // Nachmittags/abends (15–20 Uhr) bei Wärme sitzen bis zu 2 da, sonst meist 0–1 (wechselt sanft)
  const warm = wxNow && wxNow.tmax >= 18, peak = std >= 15 && std <= 20;
  const soll = warm && peak ? 2 : (Math.floor(t / 45000 + tag) % 3 === 0 ? 0 : 1);
  const L = GARD.lawn, bz = -0.2 + L.d / 2 + 0.4, doorX = -L.w / 2 - 1.98;
  STOOP.L.forEach((s, i) => {
    if (!s.da || !s.nb || i >= soll) { if (s.m) s.m.visible = false; return; }
    if (hilftGerade(s.nb) || PASSANT.L.some((p) => p.da && p.nb === s.nb)) { s.m.visible = false; return; }
    const f = Math.floor(t / 1200 + i) % 2, tex = passantTex(s, 'sit', f, 'q'), h = CHRH * (s.nb.klein ? 0.76 : 0.96);
    s.m.userData.w = h * CW / CH; s.m.userData.h = h; s.m.userData.face = 1;
    // Zwei Plätze sauber auf den Stufen der außen liegenden Haustreppe
    const sx = doorX + 0.24 - i * 0.46, sy = 0.48 - i * 0.16, sz = bz + 1.05 + i * 0.28;
    showFlat(s.m, sx, sy, sz, tex);
  });
  // Gelegentlich nutzt jemand die Haustür (kommt heraus oder geht hinein)
  if (!STOOP.door && t > STOOP.doorT && Math.random() < 0.02) {
    const out = Math.random() < 0.5, nb = nbListe().find((q) => nbDa(q) && !hilftGerade(q));
    const bas = nb ? nbChr(nb) : passantChr(Math.random);
    STOOP.door = { m: mkFlat(1, 1), tex: {}, bas, ch: passantKleid({ bas }), out, t0: t, dur: 4200, h: 0.94 };
    STOOP.doorT = t + 24000 + Math.random() * 20000;
  }
  if (STOOP.door) {
    const d = STOOP.door, u = Math.max(0, Math.min(1, (t - d.t0) / d.dur));
    if (u >= 1) { if (d.m) { scene.remove(d.m); d.m.visible = false; } Object.values(d.tex).forEach((x) => x.dispose()); STOOP.door = null; }
    else {
      const k = d.out ? u : 1 - u, sz = bz + 0.22 + k * 1.95, sy = k < 0.35 ? 0.72 : k < 0.85 ? 0.72 * (1 - (k - 0.35) / 0.5) : 0;
      const f = Math.floor(u * 10) % 4, tex = passantTex(d, 'walk', f, 'q'), h = CHRH * d.h;
      d.m.userData.w = h * CW / CH; d.m.userData.h = h; d.m.userData.face = d.out ? 1 : -1;
      showFlat(d.m, doorX, sy, sz, tex);
    }
  }
  if (t > STOOP.rufT && STOOP.L.some((s) => s.da && s.m.visible)) {
    const da = STOOP.L.filter((s) => s.da && s.m.visible), s = da[Math.floor(Math.random() * da.length)];
    if (s) { const w = nbWunsch(); ruf(s.m, satz(w && w.q === s.nb ? s.nb.say.wunsch : nbErinnert(s.nb) || s.nb.say.gruss), 4200); }
    STOOP.rufT = t + 18000 + Math.random() * 14000;
  }
};
// ---- Nachbarn am Zaun (ohne Straße/Kanal, z. B. Süddeutschland, Ligurien, Tōhoku, Südisland) ----
const ZAUNGAST = { da: false, nb: null, tag: -1, wunsch: false, m: null, tex: {}, bas: null, ch: null, rufT: 0, x: 0, z: 0 };
const zaunGastOrt = (atFence) => {
  const L = typeof LAWN !== 'undefined' ? LAWN : { w: GARD.lawn.w, z: -0.2 }, x0 = -L.w / 2;
  if (GEL.umgebung === 'bahn') { if (!atFence || !zugang()) return { x: x0 - 0.85, z: L.z - 0.1 }; } // ohne Wunsch bleibt der Nachbar in seinem Garten
  if (zugang()) return zugOrt(Math.min(0.5, ZUG.aus - 0.1)); // Besuch steht vor dem Tor
  const w = hofWeg(); if (w) return { x: w.x + 0.1, z: w.z1 - 0.5 }; // Besuch kommt den Weg zur Tür herauf
  return { x: x0 - 0.62, z: L.z + 0.25 };
};
const zaunGastWeg = () => {
  ZAUNGAST.da = false; ZAUNGAST.nb = null; ZAUNGAST.wunsch = false;
  if (ZAUNGAST.m) ZAUNGAST.m.visible = false;
  Object.values(ZAUNGAST.tex || {}).forEach((x) => x.dispose());
  ZAUNGAST.tex = {};
};
// An welchen Tagen jemand vorbeischaut: REG.besuch.zaun sagt, wie oft in vier Wochen. Ausgelost je vier Wochen, einer mehr oder weniger, für denselben Tag immer gleich.
// Dazu kommt der Tag, an dem ein Wunsch aufkommt: Da steht der Nachbar sicher da
const BLOCK = 28, zaunLos = (n) => { const r = zufall((n * 48271 + 977) % 2147483646 + 1); r(); r(); r(); return r; };
const zaunTag = (y, d) => { const n = tagNr(y, d), w = Math.floor(n / BLOCK), r = zaunLos(w), T = Array.from({ length: BLOCK }, (_, i) => i), k = REG.besuch.zaun - 1 + Math.floor(r() * 3); for (let i = BLOCK - 1; i > 0; i--) { const q = Math.floor(r() * (i + 1)); [T[i], T[q]] = [T[q], T[i]]; } return T.indexOf(n - w * BLOCK) < k; };
const zaunGastTick = (t) => {
  if (STR || KAN || !nbListe().length || st.roots || eveL) { if (ZAUNGAST.da || (ZAUNGAST.m && ZAUNGAST.m.visible)) zaunGastWeg(); return; }
  const wu = nbWunsch(), frei = nbListe().filter((q) => (nbDa(q) || nbSt(q.id).w) && !(GARTENGAST.st && GARTENGAST.p.nb === q) && (!haendlerDa() || nbSt(q.id).w)); // wer gerade im Garten ist, steht nicht am Zaun
  if (!frei.length) { if (ZAUNGAST.da) zaunGastWeg(); return; }
  const std = typeof st.hour === 'number' ? st.hour : 12;
  const tag = st.year * 400 + Math.floor(st.day);
  const rain = !!(wxNow && wxNow.rain > 0.35);
  const d = Math.floor(st.day), neuW = wu && wu.y === st.year && wu.d === d; if (!neuW && !zaunTag(st.year, d)) { if (ZAUNGAST.da) zaunGastWeg(); return; }
  // Wer einen Wunsch hat, kommt vor allen anderen; sonst schaut abwechselnd jemand vorbei
  const nb = wu && frei.includes(wu.q) ? wu.q : (std >= 8 && std < 20 && !rain ? frei[Math.floor(zaunLos(tag)() * frei.length)] : null);
  const da = !!nb && (wu && nb === wu.q ? (std >= 7 && std < 21) : true);
  if (!da) { if (ZAUNGAST.da) zaunGastWeg(); return; }
  const isWunsch = !!(wu && wu.q === nb);
  if (!ZAUNGAST.m) ZAUNGAST.m = mkFlat(1, 1);
  if (ZAUNGAST.nb !== nb || ZAUNGAST.tag !== tag || ZAUNGAST.wunsch !== isWunsch) {
    Object.values(ZAUNGAST.tex).forEach((x) => x.dispose());
    ZAUNGAST.tex = {};
    ZAUNGAST.nb = nb; ZAUNGAST.tag = tag; ZAUNGAST.wunsch = isWunsch;
    ZAUNGAST.bas = nbChr(nb); ZAUNGAST.ch = passantKleid({ bas: ZAUNGAST.bas, nb });
    if (isWunsch) ZAUNGAST.rufT = t + 2600;
    else ZAUNGAST.rufT = t + 18000 + Math.random() * 14000;
  }
  ZAUNGAST.da = true;
  const ort = zaunGastOrt(isWunsch); ZAUNGAST.x = ort.x; ZAUNGAST.z = ort.z;
  const cd = camDir(st.az, st.el), flip = cd.z > 0 ? 1 : -1;
  const f = Math.floor(t / 520) % 2, tex = passantTex(ZAUNGAST, 'idle', f, 'q'), h = CHRH * (nb.klein ? 0.76 : 0.98);
  ZAUNGAST.m.userData.w = h * CW / CH; ZAUNGAST.m.userData.h = h; ZAUNGAST.m.userData.face = flip;
  showFlat(ZAUNGAST.m, ort.x, 0, ort.z, tex);
  if (t > ZAUNGAST.rufT && ZAUNGAST.m.visible) {
    ruf(ZAUNGAST.m, satz(isWunsch ? nb.say.wunsch : nbErinnert(nb) || nb.say.gruss), 4200);
    ZAUNGAST.rufT = t + (isWunsch ? 22000 : 28000) + Math.random() * 14000;
  }
};
const animStrasse = (t, dt) => {
  schuttTick(); bombTick(); rufTick(t); hydTick(t); if (!STR) { zaunGastTick(t); if (Object.keys(BRANDS).length) brandTick(); return; } strBau(); brandTick(); wandTick(); autoTick(); festTick(); haubeTick(t); nhTick(t, dt); stoopTick(t);
  const an = !st.roots && !eveL, fest = festVoll(), voll = wxNow && wxNow.rain > 0.6 ? 1 : fest ? PASSANT.fest : PASSANT.max;
  if (an && t > PASSANT.next) { if (PASSANT.L.filter((p) => p.da).length < voll) passantNeu(t); PASSANT.next = t + (fest ? 500 : 2500) + Math.random() * 6500; }
  const cd = camDir(st.az, st.el), rx = cd.z; // Bildrichtung rechts in Weltkoordinaten (x-Anteil)
  PASSANT.L.forEach((p) => {
    if (!p.da) return; if (st.roots) { passantWeg(p); return; }
    const tag = st.year * 400 + Math.floor(st.day); if (p.tag !== tag) { p.tag = tag; if (!festKostuem()) p.kost = 0; p.ch = passantKleid(p); Object.values(p.tex).forEach((x) => x.dispose()); p.tex = {}; } // zieht sich um, wenn der Tag wechselt
    let pose = p.brett ? 'idle' : 'walk', f = Math.floor(p.walk / 0.17) % 4, ang = 's', flip = p.s * rx > 0 ? 1 : -1;
    if (p.st === 'geh') { p.x += p.s * p.v * dt; p.walk += p.v * dt; if (p.halt != null && (p.x - p.halt) * p.s > 0) { p.st = 'schau'; p.t0 = t; p.halt = null; if (p.nb || Math.random() < (p.isst ? 0.7 : 0.4)) passantRuf(p); } if (Math.abs(p.x) > GARD.lawn.w / 2 + 0.5) { passantWeg(p); return; } }
    else { pose = 'idle'; f = Math.floor(t / 520) % 2; ang = 'q'; if (t - p.t0 > (p.warte || 5200)) { p.st = 'geh'; p.warte = 0; } }
    const tex = passantTex(p, pose, f, ang), h = CHRH * p.h; p.m.userData.w = h * CW / CH; p.m.userData.h = h; p.m.userData.face = flip; const hoch = p.brett ? 0.055 : 0, y = p.z > strZ() + STR.gehweg ? -0.12 : -0.016; showFlat(p.m, p.x, y + hoch, p.z, tex); if (p.b) { p.b.visible = !!p.brett; p.b.position.set(p.x, 0.035, p.z); }
  });
};

// ---- Schutt: Haufen aus Ziegeln, Brocken und Brettern (GARD.schutt: { x, z, n }, n = Karren, die noch darin stecken) ----
const schuttG = new THREE.Group(); scene.add(schuttG); let schuttK = '';
const schuttHaufen = (T, o, r) => {
  const R0 = 0.42 + 0.1 * o.n; T.geo(new THREE.SphereGeometry(1, 9, 5, 0, 6.3, 0, 1.57).scale(R0, 0.12 + 0.05 * o.n, R0 * 0.8), TOPF.bronze, o.x, -0.01, o.z, 0, r() * 3, 0);
  for (let i = 0; i < 7 + o.n * 6; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * R0 * 1.12, y = Math.max(0.03, (0.14 + 0.055 * o.n) * (1 - (d / R0) ** 2)); const k = r(); if (k < 0.72) T.kasten(0.2, 0.065, 0.095, k < 0.5 ? TOPF.terrakotta : TOPF.holz, o.x + Math.cos(a) * d, y, o.z + Math.sin(a) * d * 0.8, (r() - 0.5) * 0.7, r() * 6, (r() - 0.5) * 0.7); else T.geo(new THREE.DodecahedronGeometry(0.06 + 0.06 * r(), 0), TOPF.schiefer, o.x + Math.cos(a) * d, y, o.z + Math.sin(a) * d * 0.8, r() * 3, r() * 3, 0); }
  if (o.n > 1) for (let i = 0; i < o.n - 1; i++) T.kasten(0.9 + r() * 0.4, 0.035, 0.12, i % 2 ? TOPF.meer : TOPF.lehm, o.x + (r() - 0.5) * 0.4, 0.2 + 0.05 * i + 0.02 * o.n, o.z + (r() - 0.5) * 0.4, 0, r() * 3, 0.16 + 0.2 * r());
};
const schuttTick = () => {
  const L = GARD.schutt || [], key = st.roots + JSON.stringify(L); if (key === schuttK) return; schuttK = key; while (schuttG.children.length) schuttG.children.pop().geometry.dispose(); if (st.roots || !L.length) return;
  const T = bauTeile(schuttG); L.forEach((o) => schuttHaufen(T, o, zufall(Math.round(Math.abs(o.x * 371 + o.z * 917)) + 13))); T.fertig();
};

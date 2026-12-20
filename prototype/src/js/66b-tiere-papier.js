// ---------- Tiere in Papierschnitt (C3-4): Kleintiere und Hund ----------
// Nur in Stilen mit `tierAn` (papier). In klassisch bleibt alles beim Alten (KT.an = HUND.an = false, die Sprites aus 62-tiere.js und 66-getier.js unverändert).
// Daten: 00k-tier-daten.js (erzeugt aus dem Mockup, tests/stil/tier-export.py): KLEIN_SPEC (Variante 26) und TIER_DACKEL (Variante 25), Farben als Rollen (Gruppe `tierpapier`).
// KT = Kleintiere (Falter, Hummel, Biene, Marienkäfer, Schnecke, Wurm) als Flächen-Gelenkfiguren nach dem Mockup (`KLEIN` in varianten.html), je Tier ein „Zwilling“ neben dem
//   bestehenden Sprite/Tafel-Objekt: das Spiel bewegt weiter sein Objekt (Ort, Sichtbarkeit, Antippen), dessen Material wird unsichtbar, der Zwilling wird jedes Bild an dessen Platz gestellt.
//   Detailstufen nach Gerätepixeln: voll > PX_EINFACH, einfach > PX_PUNKT, sonst einfarbiger Punkt (mindestens PX_MIN, Hysterese HYS).
// HUND = Dackel-Daumenkino: die Bilder (Pfade der Vektorisierung) werden mit Fellfarben aus dem Charaktermenü auf eine Tafel gemalt; dieselbe Tafel (DOG.m) wie vorher,
//   darum gelten Licht, Schatten und Antippen unverändert. Pose des Spiels -> Bild: POSE2BILD.
const TIER_AN = !!(STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].tierAn);
const KT = (() => {
  if (!TIER_AN || !R || typeof KLEIN_SPEC === 'undefined') return { an: false, add() {}, tick() {}, info: () => null };
  const TAU = Math.PI * 2, D = Math.PI / 180, ZS = 0.012;
  // Körperlänge im Spiel (Weltmaß). Die Mockup-Maße (echte Größe mal 1,5) wären hier winzig: die Spielfigur ist 0,6 hoch für 1,6 m, der höchste Zoom (2400 Pixel je Meter)
  // machte einen Marienkäfer nur 11 Pixel lang. Darum bleiben es die bisherigen Spielgrößen der Sprites (nicht größer als vorher), Verhältnisse wie im Mockup.
  const GROESSE = { marienkaefer: 0.05, biene: 0.065, hummel: 0.07, schnecke: 0.1, wurm: 0.11, zitronenfalter: 0.085, pfau: 0.09, kohl: 0.085 };
  const PX_PUNKT = 5, PX_EINFACH = 16, HYS = 1.15, PX_MIN = 2.5;
  const PC = STYLE.g('tierpapier'), SPEC = KLEIN_SPEC;
  let RM = null; // Farbmaterial des Tiers, das gerade gebaut wird
  // ---- Formen
  const sup = (a, b, e, halb, n = 40) => { const o = [], t1 = halb ? Math.PI : TAU; for (let k = 0; k <= n; k++) { const t = t1 * k / n, c = Math.cos(t), s = Math.sin(t); o.push([a * Math.sign(c) * Math.abs(c) ** (2 / e), b * Math.sign(s) * Math.abs(s) ** (2 / e)]); } return o; };
  const hy = (S, u) => S.b * Math.max(0, 1 - Math.abs(u) ** S.e) ** (1 / S.e);
  const ge = (pts, top) => { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])))); if (!top) { const nn = g.attributes.normal; for (let k = 0; k < nn.count; k++) nn.setXYZ(k, 0, 1, 0); } return g; };
  const quad = (l, w0, w1) => [[0, -w0 / 2], [l, -w1 / 2], [l, w1 / 2], [0, w0 / 2]];
  const leaf = (l, w, a, b, n = 20) => { const f = (s) => s ** a * (1 - s) ** b, m = f(a / (a + b)), u = [], d = []; for (let k = 0; k <= n; k++) { const s = k / n, y = w / 2 * f(s) / m; u.push([s * l, y]); d.unshift([s * l, -y]); } return u.concat(d); };
  const ell = (cx, cy, rx, ry, n = 20) => { const o = []; for (let k = 0; k < n; k++) o.push([cx + Math.cos(k / n * TAU) * rx, cy + Math.sin(k / n * TAU) * ry]); return o; };
  const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  // Tupfenlage (u, v) auf der Fläche: n und seed, sym = gespiegelte Paare (ungerade Zahl: einer vorn auf der Naht), oder feste Liste pos
  const tupfen = (m) => { if (m.pos) return m.pos; const R = rng((m.seed || 1) * 7919), o = [], np = Math.floor(m.n / 2); if (m.n % 2) o.push([0.55, 0]);
    if (m.sym) for (let k = 0; k < np; k++) { const u = 0.2 - k * 0.95 / Math.max(1, np - 1) * 0.95, v = (k % 2 ? 0.62 : 0.4) + (R() - 0.5) * 0.14; o.push([u, v], [u, -v]); }
    else while (o.length < m.n) { const u = R() * 1.6 - 0.8, v = R() * 1.6 - 0.8; if (u * u + v * v < 0.7 && o.every((p) => Math.hypot(p[0] - u, p[1] - v) > m.gr * 3)) o.push([u, v]); } return o; };
  // ---- Aufbau einer Ansicht ('seite' oder 'oben'); schatten = unsichtbares Material, wirft nur Schatten
  const build = (sp, view, shadow, einf) => { const top = view === 'oben', E = einf ? sp.einfach : null, root = new THREE.Group(), P = { root, wings: [], legs: [], stalks: [], flaps: [], dehn: {}, shell: null };
    const mk = (pts, r, z, par) => { const m = new THREE.Mesh(ge(pts, top), shadow ? null : RM(r)); m.position.z = z * ZS; m.castShadow = false; m.userData.stilSchatten = 1; par.add(m); return m; };
    const gp = (x, y, par) => { const g = new THREE.Group(); g.position.set(x, y, 0); par.add(g); return g; };
    const dh = sp.dehn, D0 = dh ? { fuss: gp(dh.rear, 0, root), vorn: gp(0, 0, root), mitte: gp(0, 0, root) } : null; P.dehn = D0 || {};
    const parOf = (n) => !dh ? root : dh.segs.includes(n) ? D0.fuss : dh.vorn.includes(n) ? D0.vorn : dh.mitte.includes(n) ? D0.mitte : root;
    const ox = (n) => dh && dh.segs.includes(n) ? -dh.rear : 0;
    const S = {};
    sp.seg.forEach((s0) => { const s = E ? Object.assign({}, s0, { r: s0.r === E.akzent ? s0.r : E.r, decke: 0 }) : s0; if (s.ansicht && s.ansicht !== (top ? 'oben' : 'seite')) return; const a = s.l / 2, b = top ? (s.b != null ? s.b : s.h) / 2 : (s.halb ? s.h : s.h / 2), y = top ? 0 : s.y; S[s.n] = { a, b, x: s.x, y, e: s.e || 2, dome: !top && !!s.halb, s };
      const pts = sup(a, b, S[s.n].e, !top && s.halb);
      if (s.decke) { const hx = s.decke, hy0 = y;
        const half = (sg) => { const g = gp(hx, hy0, root), q = sup(a, b, S[s.n].e, true).map((p) => [p[0] + s.x - hx, p[1] * sg]); mk(q, s.r, s.z, g); if (s.naht) mk([[-a + s.x - hx, 0], [a + s.x - hx, 0], [a + s.x - hx, sg * 0.016], [-a + s.x - hx, sg * 0.016]], s.naht, s.z + 0.1, g); return g; };
        if (top) { S[s.n].flaps = [half(1), half(-1)]; P.flaps.push(...S[s.n].flaps); } else { const g = gp(hx, hy0, root); mk(pts.map((p) => [p[0] + s.x - hx, p[1]]), s.r, s.z, g); S[s.n].flaps = [g]; P.flaps.push(g); S[s.n].g = g; S[s.n].hx = hx; return; }
        S[s.n].hx = hx; return; }
      mk(pts.map((p) => [p[0] + s.x + ox(s.n), p[1] + y]), s.r, s.z, parOf(s.n)); });
    // Flügel: Blattform um den Ansatz gedreht. Seite: einer nah, einer fern; oben: links und rechts
    (E && !E.fluegel ? [] : sp.fluegel || []).forEach((w) => { const pts = leaf(w.l, w.w, w.a, w.b), W = { w, gs: [], gf: [], sg: [] };
      if (top) [1, -1].forEach((sg) => { const g = gp(w.x, sg * w.q, root); mk(pts, w.r, w.z, g); W.gs.push(g); W.sg.push(sg); });
      else { const gF = gp(w.x, w.y, root); mk(pts, w.rf || w.r, w.z - 4, gF); const g = gp(w.x, w.y, root); mk(pts, w.r, w.z, g); W.gs.push(g); W.gf.push(gF); }
      P.wings.push(W); });
    // Muster: Tupfen auf Kuppel oder Fläche (Kugelabbildung mit Verkürzung zur Kamera), Streifen entlang der Körperform
    (E ? (sp.muster || []).filter((m, i) => m.art === 'streifen' && i === 0).map((m) => Object.assign({}, m, { n: 2, breite: m.breite * 2 })) : sp.muster || []).forEach((m) => { const T = S[m.auf], Wg = P.wings.find((q) => q.w.n === m.auf);
      if (m.art === 'streifen' && T) { for (let k = 0; k < m.n; k++) { const uc = m.n > 1 ? m.von + (m.bis - m.von) * k / (m.n - 1) : m.von, u0 = Math.max(-0.98, uc - m.breite), u1 = Math.min(0.98, uc + m.breite), up = [], dn = [];
          for (let j = 0; j <= 8; j++) { const u = u0 + (u1 - u0) * j / 8, yy = hy(T, u); up.push([T.x + u * T.a, T.y + yy]); dn.unshift([T.x + u * T.a, T.y - yy]); } mk(up.concat(dn), m.r, T.s.z + 0.2, parOf(m.auf)); } return; }
      if (m.art !== 'punkte') return;
      tupfen(m).forEach(([u, v]) => {
        if (Wg) { Wg.w.nur !== 'offen' && Wg.gs.forEach((g) => mk(ell(u * Wg.w.l, v * Wg.w.w * 0.25, m.gr, m.gr), m.r, Wg.w.z + 0.4, g)); return; }
        if (!T || u * u + v * v > 0.97) return; const w = Math.sqrt(1 - u * u - v * v), a = T.a, hh = T.b; let cx, cy, nx, ny, f;
        if (top) { cx = u * a; cy = v * hh; nx = u; ny = v; f = Math.max(0.3, w); } else { if (v < 0) return; cx = u * a; cy = w * hh; nx = u * hh / a; ny = w; f = Math.max(0.3, v); }
        const nl = Math.hypot(nx, ny) || 1, dx = nx / nl, dy = ny / nl, o = [];
        for (let k = 0; k < 18; k++) { const t = k / 18 * TAU, p = m.gr * f * Math.cos(t), q = m.gr * Math.sin(t); o.push([cx + dx * p - dy * q, cy + dy * p + dx * q]); }
        const off = T.flaps ? [T.x - T.hx, 0] : [T.x + ox(m.auf), T.y], tgt = T.flaps ? (top ? T.flaps[v > 0 ? 0 : 1] : T.flaps[0]) : parOf(m.auf);
        mk(o.map((p) => [p[0] + off[0], p[1] + off[1]]), m.r, T.s.z + 0.4, tgt); }); });
    // Beine: zwei Glieder, gedrehte Dreiecksflächen
    if (sp.beine && !E) { const B = sp.beine; B.x.forEach((bx, i) => { const mkLeg = (par, r, z, x0, y0) => { const g = gp(x0, y0, par); mk(quad(B.l1, B.w, B.w * 0.7), r, z, g); const g2 = gp(B.l1, 0, g); mk(quad(B.l2, B.w * 0.7, B.w * 0.35), r, z, g2); return [g, g2]; };
        if (top) [1, -1].forEach((sg) => P.legs.push({ i, sg, gg: mkLeg(root, B.r, -1, bx, sg * B.q) })); else { P.legs.push({ i, far: 0, gg: mkLeg(root, B.r, 1.5, bx, B.y) }); P.legs.push({ i, far: 1, gg: mkLeg(root, B.rf || B.r, -2, bx + 0.025, B.y) }); } }); }
    // Fühler und Augenstiele: Stiel (skaliert beim Einfahren) und Kugel an der Spitze
    if (sp.fuehler && !E) { const F = sp.fuehler, par = parOf('fuehler'); for (let j = 0; j < F.n; j++) { const sg = j ? -1 : 1, g = gp(F.x, top ? sg * F.q : F.y, par), st = mk(quad(F.l, F.w, F.w * 0.6), j && !top ? (F.rf || F.r) : F.r, j && !top ? -2 : 1.2, g), ball = F.ball ? mk(ell(0, 0, F.ball, F.ball), F.rb || F.r, 1.3, g) : null;
        P.stalks.push({ g, st, ball, a: (top ? F.winkelT[j] : F.winkel[j]) * D * (top ? 1 : 1), l: F.l }); } }
    // Schneckenhaus: Scheibe mit Spirale (Aufsicht gestaucht)
    if (sp.schale) { const H = sp.schale, g = gp(H.x, top ? 0 : H.y, parOf('schale')), sy = top ? 0.85 : 1, T = H.windungen * TAU, hw = H.R / H.windungen * 0.28;
      mk(ell(0, 0, H.R, H.R * sy, 36), E ? E.akzent : H.r1, H.z, g); const up = [], dn = []; for (let k = 0; k <= 80; k++) { const t = 0.5 + (T - 0.5) * k / 80, r = H.R * t / T * 0.98; up.push([Math.cos(t) * (r + hw), Math.sin(t) * (r + hw) * sy]); dn.unshift([Math.cos(t) * (r - hw * 0.4), Math.sin(t) * (r - hw * 0.4) * sy]); }
      if (!E) mk(up.concat(dn), H.r2, H.z + 0.3, g); P.shell = g; }
    return P; };
  // ---- Pose anwenden (nur Verformung)
  const apply = (P, sp, st, top, t) => { const ofen = st.ofen || 0, s = st.s || 0;
    P.wings.forEach((W) => { const w = W.w, A = top ? w.winkelT : w.winkel, ang = A[0] + (A[1] + (A[2] - A[1]) * s - A[0]) * ofen, vis = !w.nur || ofen > 0.04;
      W.gs.forEach((g, i) => { g.visible = vis; if (top) { g.rotation.z = W.sg[i] * (180 - ang) * D; g.scale.set(1 - 0.28 * s * ofen, 1, 1); } else g.rotation.z = ang * D; }); W.gf.forEach((g) => { g.visible = vis; g.rotation.z = (ang + (w.fern || 10)) * D; }); });
    P.flaps.forEach((g, i) => { g.rotation.z = top ? (i ? 1 : -1) * ofen * 65 * D : -ofen * 70 * D; });
    P.legs.forEach((L) => { const ph = st.gang + (L.i % 2) * Math.PI + (L.far ? Math.PI : 0) + (L.sg < 0 ? Math.PI : 0), sw = st.amp * 0.55 * Math.sin(ph) - (st.hang || 0) * 0.7, lift = st.amp * 0.5 * Math.max(0, Math.cos(ph)), hang = st.hang || 0;
      if (top) { L.gg[0].rotation.z = L.sg * (Math.PI / 2) - L.sg * sw; L.gg[1].rotation.z = L.sg * (-0.5 - hang * 0.4); } else { L.gg[0].rotation.z = -Math.PI / 2 + sw - hang * 0.15; L.gg[1].rotation.z = -sw * 0.6 + 0.35 + lift * 0.8 + hang * 0.9; } });
    const ein = st.ein != null ? st.ein : 1, ew = st.wiggle || 0;
    P.stalks.forEach((q, j) => { q.g.rotation.z = q.a + Math.sin(t * 5 + j * 1.7) * 0.12 * ew * (top ? 1 : 0.6); q.st.scale.x = Math.max(0.1, ein); if (q.ball) q.ball.position.x = q.l * Math.max(0.1, ein); });
    if (P.dehn.fuss) { const k = st.st || 1, L = 1; P.dehn.fuss.scale.x = k; P.dehn.vorn.position.x = (k - 1) * L; P.dehn.mitte.position.x = (k - 1) * L * 0.45; }
    if (P.shell) P.shell.rotation.z = (st.bob || 0) * (top ? 0 : 1); };

  const dotMake = (sp, top, k) => { const P = build(sp, top ? 'oben' : 'seite', false, true); P.root.updateMatrixWorld(true); const bx = new THREE.Box3().setFromObject(P.root), w = bx.max.x - bx.min.x, h = bx.max.y - bx.min.y;
    const m = new THREE.Mesh(ge(ell(0, 0, 0.5, 0.5, 24), top), RM(sp.punkt)); m.userData = { cx: (bx.max.x + bx.min.x) / 2, cy: (bx.max.y + bx.min.y) / 2, w: Math.min(1, w), h: Math.max(0.2, Math.min(h, 0.6)) }; m.position.z = 2; return m; };
  const dotSet = (m, k, fl) => { const u = m.userData; m.position.set(u.cx, u.cy, 2); m.scale.set(u.w * k, u.h * k * fl, 1); };

  const es = (x) => x * x * (3 - 2 * x), flap = (t, hz) => (Math.floor(t * hz * 2) & 1);
  const pxProWelt = (p) => R.domElement.height * cam.zoom / (cam.top - cam.bottom);
  const stufeVon = (px, alt) => { let l = alt; if (l == null) return px < PX_PUNKT ? 0 : px < PX_EINFACH ? 1 : 2; const T = [PX_PUNKT, PX_EINFACH]; while (l < 2 && px > T[l] * HYS) l++; while (l > 0 && px < T[l - 1] / HYS) l--; return l; };
  const ZU = { zitron: 'zitronenfalter', pfau: 'pfau', kohl: 'kohl' }; // Spielname -> Vorlage
  const BASE = { amp: 0, gang: 0, hang: 0, ofen: 0, s: 0, ein: 1, st: 1, bob: 0, wiggle: 0 };
  // Verformung je Art aus dem Spielzustand (t in ms, i = Nummer des Tiers, o = Zustand des Spielobjekts)
  const ZUST = (kind, t, i, o) => {
    if (kind === 'wurm') return { st: 1 + 0.22 * Math.sin(t / 420 + i), wiggle: 0 };
    if (kind === 'schnecke') return { st: 1 + 0.07 * Math.sin(t / 2200 * TAU + i), bob: 0.03 * Math.sin(t / 2200 * TAU + 1), wiggle: 0.5 };
    if (kind === 'marienkaefer') return { wiggle: 1 };
    if (kind === 'biene' || kind === 'hummel') return { ofen: 1, s: Math.floor(t / 45 + i) % 2, hang: 1, wiggle: 1 };
    return o.sit ? { ofen: Math.floor(t / 900 + i) % 3 === 0 ? 1 : 0, s: 0.4, wiggle: 1 } : { ofen: 1, s: Math.floor(t / 120 + i) % 2 };
  };
  const faltS = { zitron: 1, pfau: 1, kohl: 1 };
  const E = []; // Zwillinge: { src, ins: { Vorlage: Zustand }, i, ... }
  const kg = new THREE.Group(); faunaG.add(kg); let KT0 = null;
  const mkInst = (kind) => { const sp = SPEC[kind], g = new THREE.Group(), fuss = { value: new THREE.Vector3() }, mats = {};
    const rm = (r) => mats[r] || (mats[r] = STYLE.brettMat(new THREE.MeshLambertMaterial({ color: PC[r] || '#ff00ff', side: THREE.DoubleSide }), fuss));
    g.visible = false; kg.add(g); return { sp, g, fuss, rm, st: [null, null, null], lv: null, px: 0, W: GROESSE[kind] || 0.07 }; };
  const stage = (n, lv) => { if (n.st[lv]) return n.st[lv]; RM = n.rm; let o;
    if (lv === 0) o = { root: dotMake(n.sp, false) }; else { const P = build(n.sp, 'seite', false, lv === 1); o = { root: P.root, P }; }
    n.g.add(o.root); n.st[lv] = o; return o; };
  // src: Spielobjekt (Mesh der Tafel oder Sprite); kindOf(src) liefert den Namen der Vorlage; flat = Tafel mit Fußpunkt unten (sonst Mitte), flieg = Körpermitte statt Fuß
  const add = (src, kindOf, o) => { const e = { src, kindOf, ins: {}, o: o || {}, i: E.length, lx: 0, lz: 0, sg: 1, vis: false }; E.push(e); return e; };
  const camR = new THREE.Vector3(); let nPunkt = 0;
  const tick = (t) => {
    camR.setFromMatrixColumn(cam.matrixWorld, 0); const el = st.el, kk = 1 / Math.max(0.5, Math.cos(el * D)), yaw = Math.atan2(-camR.z, camR.x);
    E.forEach((e) => { const s = e.src, kind = e.kindOf(s); let n = e.ins[kind]; const was = e.cur;
      if (was && was !== kind && e.ins[was]) e.ins[was].g.visible = false;
      if (!s.visible || !kind || !SPEC[kind]) { if (e.cur && e.ins[e.cur]) e.ins[e.cur].g.visible = false; e.vis = false; return; }
      if (!e.vis) { s.material.visible = false; }
      e.vis = true; e.cur = kind; if (!n) n = e.ins[kind] = mkInst(kind);
      const W = n.W, flat = !!s.userData.w; let sg, rot, k;
      if (flat) { sg = s.scale.x < 0 ? -1 : 1; rot = s.rotation.y; k = s.scale.y / s.userData.h; }
      else { const dx = s.position.x - e.lx, dz = s.position.z - e.lz, v = dx * camR.x + dz * camR.z; if (Math.abs(v) > 0.0004) e.sg = v > 0 ? 1 : -1; sg = e.fixSg || e.sg; rot = yaw; k = kk; }
      e.lx = s.position.x; e.lz = s.position.z; n.px = W * pxProWelt(); n.lv = e.force != null ? e.force : stufeVon(n.px, n.lv); const lv = n.lv;
      let y = s.position.y; if (e.o.flieg) y += (flat ? 0.5 * s.userData.h * k : 0) - 0.35 * W * k;
      n.g.position.set(s.position.x, y, s.position.z); n.g.rotation.y = rot; n.g.scale.set(sg * W, W * k, W); n.fuss.value.copy(s.position); n.g.visible = true;
      for (let q = 0; q < 3; q++) if (n.st[q]) n.st[q].root.visible = q === lv;
      const so = stage(n, lv), z = ZUST(kind, t, e.i, s.userData); const stt = Object.assign({}, BASE, z, e.zust || {});
      if (lv === 0) { const m = so.root, u = m.userData, kd = Math.max(1, PX_MIN / n.px), fl = n.sp.flimmer && stt.ofen > 0.5 ? (flap(t / 1000, 12) ? 1 : 0.55) : 1; m.position.set(u.cx, u.cy, 2); m.scale.set(u.w * kd, u.h * kd * fl, 1); }
      else apply(so.P, n.sp, stt, false, t / 1000);
    });
  };
  // Prüfhaken (nur __api.tier): Tiere in fester Stufe und Verformung zeigen, ohne Spielobjekt
  const demoWeg = () => { for (let q = E.length - 1; q >= 0; q--) if (E[q].demo) { Object.values(E[q].ins).forEach((n) => kg.remove(n.g)); E.splice(q, 1); } };
  const demo = (list) => { demoWeg(); list.forEach((q) => { const src = { visible: true, position: new THREE.Vector3(q.x, q.y || 0, q.z), userData: { sit: !!q.sit }, material: { visible: true } };
    const e = add(src, () => q.kind, {}); e.demo = true; e.force = q.lv; e.zust = q.zust; e.fixSg = q.sg || 1; }); };
  const aus = () => { KT0.an = false; E.forEach((e) => { e.src.material.visible = true; Object.values(e.ins).forEach((n) => { n.g.visible = false; }); }); }; // Fehler: zurück zu den Sprites
  KT0 = { an: true, add, tick, aus, demo, demoWeg, ZU, SPEC, GROESSE, E, info: () => E.filter((e) => e.vis).map((e) => { const n = e.ins[e.cur]; return [e.cur, +n.px.toFixed(1), n.lv]; }) };
  return KT0;
})();

const HUND = (() => {
  if (!TIER_AN || typeof TIER_DACKEL === 'undefined') return { an: false };
  const T = TIER_DACKEL, PC = STYLE.g('tierpapier'), W0 = 800, H0 = 560, SK = 0.83; // Tafel 800 × 560, Maßstab SK gegen die Bilder des Daumenkinos (die Bilder sind verschieden groß, Boden = unterer Rand, Anker in der Mitte)
  // Pose des Spiels (Name ohne Zahl) -> Bilder des Daumenkinos (je Bildnummer eines). Kein eigenes Bild gibt es für graben, pinkeln, Bauch kraulen, Blinzeln:
  // graben = Schnuppern mit kleinem Wippen, pinkeln = Schnuppern, kraulen = Wedeln, Blinzeln = Sitzen, Atmen beim Liegen = leichtes Dehnen.
  const POSE2BILD = { walk: ['gehen1', 'gehen2', 'gehen3', 'gehen4'], run: ['traben1', 'traben2', 'traben3', 'traben4'], pee: ['schnuppern'], sit: ['sitzen', 'sitzen'], bark: ['bellen'],
    lie: ['liegen', 'liegen'], belly: ['wedeln'], dig: ['schnuppern', 'schnuppern'], beg: ['betteln'], sleep: ['schlafen'] };
  const PD = {}, pathsOf = (name) => PD[name] || (PD[name] = T.frames[name].paths.map(([r, d]) => [r, new Path2D(d)]));
  const lum = (c) => { const q = new THREE.Color(c); return 0.3 * q.r + 0.59 * q.g + 0.11 * q.b; };
  const mixC = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
  // Farbrollen des Dackels: B Fell, Bd dunkel (Ohr, ferne Beine), Bh hell (Schnauze, Pfoten); der Rest (C K P R Y) aus der Palette
  const farben = (o) => { const F = (HAUSC.hundFell[o.fur] || HAUSC.hundFell.braun).slice(0, 3); let dk = F[1];
    if (new THREE.Color(dk).getHex() === new THREE.Color(F[0]).getHex()) dk = lum(F[0]) < 0.3 ? mixC(F[0], '#ffffff', 0.16) : mixC(F[0], '#000000', 0.2); // gleiche Töne: fernes Bein und Ohr sollen sich abheben
    return { B: F[0], Bd: dk, Bh: F[2] }; };
  const tex = (pose, o) => {
    try {
      const base = pose.replace(/\d+$/, ''), n = +(pose.match(/\d+$/) || [0])[0], L = POSE2BILD[base]; if (!L) return null;
      const name = L[n % L.length], fr = T.frames[name], c = document.createElement('canvas'); c.width = W0; c.height = H0; const g = c.getContext('2d'), col = farben(o);
      g.save(); if (base === 'dig' && n) { g.translate(W0 / 2, H0); g.rotate(-0.05); g.translate(-W0 / 2, -H0 + 4); }
      if (base === 'lie' && n) { g.translate(W0 / 2, H0); g.scale(1, 1.02); g.translate(-W0 / 2, -H0); }
      g.translate(W0 / 2 - fr.ax * SK, H0 - fr.h * SK); g.scale(SK, SK);
      pathsOf(name).forEach(([r, p]) => { g.fillStyle = col[r] || PC[r] || '#ff00ff'; g.fill(p); });
      g.restore(); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
    } catch (e) { console.error(e); return null; }
  };
  // Vorschau im Charaktermenü (Reiter Haustiere): das Bild „sitzen“ in die 128 × 96 große Fläche
  const vorschau = (g, o) => { const c = tex('sit0', o); if (!c) return false; g.drawImage(c.image, 4, 2, 120, 84); return true; };
  return { an: true, tex, vorschau, POSE2BILD, W: 0.54, ASP: H0 / W0 };
})();

// Kleintiere an die Spielobjekte hängen (Falter, Hummeln, Bienen, Marienkäfer, Schnecken, Würmer)
if (KT.an) {
  BFL.forEach((m) => KT.add(m, (q) => KT.ZU[q.userData.kind], { flieg: 1 }));
  HUM.forEach((m) => KT.add(m, () => 'hummel', { flieg: 1 }));
  BEES.forEach((m) => KT.add(m, () => 'biene', { flieg: 1 }));
  LADY.forEach((m) => KT.add(m, () => 'marienkaefer', { flieg: 1 }));
  SLUGM.forEach((m) => KT.add(m, () => 'schnecke'));
  WORMM.forEach((m) => KT.add(m, () => 'wurm'));
}
let ktErr = 0;
const ktStep = (t) => { if (!KT.an) return; try { KT.tick(t); } catch (e) { if (!ktErr++) console.error(e); KT.aus(); } };

// ---------- Gärtnerin als Vektorpuppe (C3-3) ----------
// Nur in Stilen mit `puppeAn` (papier): die Gärtnerin ist eine Gliederpuppe aus Vektorflächen statt eines Pixelbilds. In klassisch läuft nichts davon (PUPPE.an = false),
// die Sprite-Figur aus 64-figur.js bleibt Pixel für Pixel gleich. Daten (Teile, Gelenke, Kleidung) kommen aus 00j-puppe-daten.js (erzeugt aus dem Mockup,
// tests/stil/puppe-export.py), die Farben als Rollen aus der Palette (STYLE.g('puppe')). Aufbau wie `VPUP` im Mockup (docs/stil/c1-varianten/varianten.html):
//   - je Ansicht (f, q, s, qb, b) ein Gelenkbaum aus Netzen, je Teil und Farbrolle ein Netz; es ist immer nur die Ansicht sichtbar, die zur Kamera passt
//   - Licht wie bei Bildtafeln (STYLE.brett: Normale oben, Schatten vom Fußpunkt), Schatten über eine unsichtbare Schattenpuppe auf Ebene 1, zur Sonne gedreht
//   - Bewegungen: Tabelle POSEN (Gelenkwinkel als Schlüsselbilder) plus Abbildung Spielzustand -> Pose (POSEAUS). Neue Handlung = ein Eintrag in POSEN
//     und ggf. einer in AKTION (siehe docs/auftraege/README.md, C3-3).
const PUPPE = (() => {
  if (!PUP_AN || !R || typeof PUPPE_D === 'undefined') return { an: false };
  const D = PUPPE_D, PUP = D.PUP, FIG = D.FIG, GROUND = D.GROUND, CXV = D.CX, DZ = 0.0025, CURVE = 5, PC = STYLE.g('puppe');
  R.localClippingEnabled = true;
  const VIEWS = ['f', 'q', 's', 'qb', 'b'], TAU = Math.PI * 2;
  const HEIGHT = 0.6; // Höhe der Puppe in Metern (Sprite-Figur: etwa 0,58 m vom Scheitel bis zur Sohle)

  // ---------- Materialien: je Farbrolle eines (Tafel-Licht), Hautton und Haar folgen der gewählten Figur ----------
  const RM = {}, FUSS = { value: new THREE.Vector3() }, brettMat = (m) => STYLE.brettMat(m, FUSS); // Schatten am Fußpunkt der Puppe lesen
  const rmat = (r) => RM[r] || (RM[r] = brettMat(new THREE.MeshLambertMaterial({ color: PC[r] || '#ff00ff', side: THREE.DoubleSide })));
  const shMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); // Schattenpuppe: nie sichtbar (Ebene 1), nur Tiefe
  // Papierschnitt (C3-6): Kante (Linien in der Zeichenreihenfolge der Teile) und versetzter Papierschatten (dieselbe Silhouette wie die Schattenpuppe, aber sichtbar,
  // dunkel, mit Schablone: je Bildpunkt nur einmal gezeichnet, sonst addierte sich die Deckkraft, wo sich Teile überlappen). Werte aus PSC (53-papierschnitt.js).
  const PSP = PSC.g && PSC.g.puppe || null;
  const EDGE_SKIP = { K: 1, C: 1, P: 1, Cl: 1 }; // Tinte, Weiß, Rosa, Kleinteile: nur die großen Flächen bekommen die Kante
  const EDGE = new THREE.LineBasicMaterial({ color: PSP ? PSP.kante : '#ffffff', transparent: true, opacity: 0, depthWrite: false });
  const SCH = new THREE.MeshBasicMaterial({ color: PSP ? PSP.schatten : '#000000', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide,
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp });

  // ---------- Pfadleser für die vtracer-Ausgabe (M m C c L l Z), Zeichen-API wie canvas ----------
  const parse = (d, sp, T) => { const tk = d.match(/[MmCcLlZz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g); let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0; const n = () => +tk[i++];
    const P = (a, b) => T(a, b); while (i < tk.length) { if (/[A-Za-z]/.test(tk[i])) cmd = tk[i++];
      if (cmd === 'M' || cmd === 'm') { const a = n(), b = n(); x = cmd === 'm' ? x + a : a; y = cmd === 'm' ? y + b : b; sx = x; sy = y; sp.moveTo(...P(x, y)); cmd = cmd === 'm' ? 'l' : 'L'; }
      else if (cmd === 'L' || cmd === 'l') { const a = n(), b = n(); x = cmd === 'l' ? x + a : a; y = cmd === 'l' ? y + b : b; sp.lineTo(...P(x, y)); }
      else if (cmd === 'C' || cmd === 'c') { const r = cmd === 'c', v = [n(), n(), n(), n(), n(), n()]; if (r) { v[0] += x; v[1] += y; v[2] += x; v[3] += y; v[4] += x; v[5] += y; } sp.bezierCurveTo(...P(v[0], v[1]), ...P(v[2], v[3]), ...P(v[4], v[5])); x = v[4]; y = v[5]; }
      else if (cmd === 'Z' || cmd === 'z') { x = sx; y = sy; cmd = ''; } else i++; } };
  const M2 = (a, b, c, d, e, f) => (x, y) => [a * x + c * y + e, b * x + d * y + f]; // wie canvas setTransform
  const mul = (m1, m2) => [m1[0] * m2[0] + m1[2] * m2[1], m1[1] * m2[0] + m1[3] * m2[1], m1[0] * m2[2] + m1[2] * m2[3], m1[1] * m2[2] + m1[3] * m2[3], m1[0] * m2[4] + m1[2] * m2[5] + m1[4], m1[1] * m2[4] + m1[3] * m2[5] + m1[5]];
  // Netz aus einem Pfad; y ist gespiegelt, deshalb toShapes(true). Alle Normalen nach oben (Tafel: gleichmäßig beleuchtet)
  const geoOf = (sp) => { const g = new THREE.ShapeGeometry(sp.toShapes(true), CURVE); const nn = g.attributes.normal; for (let k = 0; k < nn.count; k++) nn.setXYZ(k, 0, 1, 0); return g; };
  const mergeGeos = (gs) => { const pos = [], idx = []; let o = 0;
    gs.forEach((g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) pos.push(p.getX(i), p.getY(i), p.getZ(i)); const ix = g.index; if (ix) for (let i = 0; i < ix.count; i++) idx.push(ix.getX(i) + o); else for (let i = 0; i < p.count; i++) idx.push(i + o); o += p.count; g.dispose(); });
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setIndex(idx); return m; };
  // Blatt-Koordinaten (y nach unten, Pixel) in Figurenkoordinaten (y nach oben, Figurenhöhe 1) einer Ansicht
  const toFig = (v) => [1 / FIG, 0, 0, -1 / FIG, -CXV[v] / FIG, GROUND / FIG];
  const pathsOf = (body) => [...body.matchAll(/<path fill='\{(\w+)\}'(?: transform='translate\(([-\d.]+),([-\d.]+)\)')? d='([^']+)'\/>/g)].map((m) => ({ r: m[1], tx: +(m[2] || 0), ty: +(m[3] || 0), d: m[4] }));
  const centroid = (d) => { const nums = (d.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number); const m = d.match(/^M(-?[\d.]+),(-?[\d.]+)/); return m ? [+m[1], +m[2]] : [nums[0], nums[1]]; };

  // ---------- Gesichter: eigene kleine Flächen über dem Kopf (Blattkoordinaten wie im Mockup) ----------
  const exprShapes = (v, ex) => { const F = D.FACE[v], mw = F.mw, out = []; const add = (r, fn) => out.push([r, fn]);
    const el = (x, y, rx, ry) => (sp) => { sp.moveTo(x + rx, y); for (let k = 1; k <= 24; k++) { const a = k / 24 * TAU; sp.lineTo(x + Math.cos(a) * rx, y + Math.sin(a) * ry); } };
    const arc = (x, y, w, h, t) => (sp) => { sp.moveTo(x - w, y); sp.quadraticCurveTo(x, y + h, x + w, y); sp.quadraticCurveTo(x, y + h - t * Math.sign(h || 1), x - w, y); };
    const bar = (x0, y0, x1, y1, t) => (sp) => { sp.moveTo(x0, y0); sp.lineTo(x1, y1); sp.lineTo(x1, y1 + t); sp.lineTo(x0, y0 + t); };
    if (ex === 'blink') F.eyes.forEach(([x, y]) => add('K', arc(x, y + 3, 9, 4, 3.4)));
    if (ex === 'happy') F.eyes.forEach(([x, y]) => add('K', arc(x, y + 4, 9, -9, 3.6)));
    if (ex === 'tired') F.eyes.forEach(([x, y]) => { add('K', el(x, y + 4, 7, 5)); add('Sd', (sp) => { sp.moveTo(x - 10, y - 4); sp.lineTo(x + 10, y - 4); sp.lineTo(x + 10, y + 2); sp.lineTo(x - 10, y + 2); }); });
    if (ex === 'o') F.eyes.forEach(([x, y]) => { add('C', el(x, y, 10, 11)); add('K', el(x, y + 1, 5, 6)); });
    if (ex === 'konz') F.eyes.forEach(([x, y], i) => { add('K', el(x, y + 2, 9, 8)); add('C', el(x + 3, y - 1, 2.6, 2.6)); const s = F.eyes.length > 1 && i === 0 ? 1 : -1; add('K', bar(x - 12, y - 17 - 3 * s, x + 12, y - 17 + 3 * s, 4)); });
    const [mx, my] = F.mouth;
    if (ex === 'happy') { add('K', (sp) => { sp.moveTo(mx - 20 * mw, my - 6); sp.quadraticCurveTo(mx, my + 26, mx + 20 * mw, my - 6); }); add('C', (sp) => { sp.moveTo(mx - 16 * mw, my - 6); sp.lineTo(mx + 16 * mw, my - 6); sp.lineTo(mx + 16 * mw, my - 1); sp.lineTo(mx - 16 * mw, my - 1); }); }
    if (ex === 'o') add('K', el(mx, my + 2, 7 * Math.max(mw, 0.7), 9));
    if (ex === 'tired') add('K', arc(mx, my + 6, 16 * mw, -8, 3.6));
    if (ex === 'konz') add('K', arc(mx, my + 3, 9 * mw, 3, 3));
    return out; };
  const EXPR = ['blink', 'happy', 'tired', 'o', 'konz']; // Ausdrücke, die die gemalten Augen verdecken (neutral = keiner)
  const shapeMesh = (fn, r, T) => { const sp = new THREE.ShapePath(); const S = { moveTo: (x, y) => sp.moveTo(...T(x, y)), lineTo: (x, y) => sp.lineTo(...T(x, y)), quadraticCurveTo: (a, b, x, y) => sp.quadraticCurveTo(...T(a, b), ...T(x, y)) }; fn(S); return new THREE.Mesh(geoOf(sp), rmat(r)); };

  // ---------- Requisiten aus einfachen Regelformen (Hand-Koordinaten in Blatt-Pixeln, y nach unten, Griff im Ursprung) ----------
  // { r: Rolle, p: [[x, y], …] } Vieleck | { r, e: [x, y, rx, ry, drehung] } Ellipse | { r, ring: [x, y, R, r, von, bis] } Bogen mit Dicke. Reihenfolge = Tiefe.
  const STIEL = { qb: [190, -70], b: [190, -70] }; // Stielwerkzeuge von hinten: Griff in der Hand, Blatt am Boden statt in der Luft (Versatz in Blatt-Pixeln)
  const PROPS = {
    kanne: { s: [{ r: 'G', p: [[-50, -10], [50, -10], [42, 70], [-42, 70]] }, { r: 'Gd', p: [[40, 10], [120, -40], [128, -30], [44, 34]] }, { r: 'Gd', e: [126, -38, 12, 7, -0.6] },
      { r: 'G', ring: [-20, -22, 34, 22, Math.PI, 2 * Math.PI] }, { r: 'Gl', p: [[-46, 14], [42, 14], [42, 24], [-46, 24]] }], off: [20, 44], sk: [1.1, 1.45] },
    spaten: { s: [{ r: 'Ho', p: [[-5, -190], [5, -190], [5, 70], [-5, 70]] }, { r: 'Hod', p: [[-24, -198], [24, -198], [24, -184], [-24, -184]] },
      { r: 'Me', p: [[-24, 62], [24, 62], [22, 128], [0, 152], [-22, 128]] }, { r: 'Med', p: [[-24, 62], [24, 62], [24, 72], [-24, 72]] }], off: [0, 0], sk: [1, 1] },
    gabel: { s: [{ r: 'Ho', p: [[-5, -190], [5, -190], [5, 70], [-5, 70]] }, { r: 'Hod', p: [[-24, -198], [24, -198], [24, -184], [-24, -184]] },
      { r: 'Me', p: [[-26, 62], [26, 62], [26, 76], [-26, 76]] }, { r: 'Me', p: [[-26, 74], [-20, 74], [-20, 140], [-26, 140]] }, { r: 'Me', p: [[-9, 74], [-3, 74], [-3, 140], [-9, 140]] },
      { r: 'Me', p: [[3, 74], [9, 74], [9, 140], [3, 140]] }, { r: 'Me', p: [[20, 74], [26, 74], [26, 140], [20, 140]] }], off: [0, 0], sk: [1, 1] },
    rechen: { s: [{ r: 'Ho', p: [[-4, -190], [4, -190], [4, 80], [-4, 80]] }, { r: 'Me', p: [[-40, 78], [40, 78], [40, 90], [-40, 90]] },
      ...[-36, -24, -12, 0, 12, 24, 36].map((x) => ({ r: 'Med', p: [[x - 3, 88], [x + 3, 88], [x + 3, 116], [x - 3, 116]] }))], off: [0, 0], sk: [1, 1] },
    korb: { s: [{ r: 'Ho', ring: [0, -10, 56, 50, Math.PI, 2 * Math.PI] }, { r: 'Ho', p: [[-64, 0], [64, 0], [48, 86], [-48, 86]] }, { r: 'Hod', p: [[-60, 22], [60, 22], [58, 32], [-58, 32]] },
      { r: 'Hod', p: [[-54, 52], [54, 52], [52, 62], [-52, 62]] }, { r: 'Hol', p: [[-64, -6], [64, -6], [64, 4], [-64, 4]] }], off: [0, 30], sk: [1, 1] },
    samen: { s: [{ r: 'Hol', p: [[-36, -10], [36, -10], [46, 70], [-46, 70]] }, { r: 'Hod', p: [[-24, -34], [24, -34], [36, -10], [-36, -10]] }, { r: 'R', p: [[-24, 14], [24, 14], [26, 44], [-26, 44]] }, { r: 'C', e: [0, 29, 10, 8, 0] }], off: [0, 30], sk: [1, 1] },
    handy: { s: [{ r: 'K', p: [[-22, -34], [22, -34], [22, 34], [-22, 34]] }, { r: 'Bul', p: [[-17, -28], [17, -28], [17, 26], [-17, 26]] }], off: [0, 0], sk: [1, 1] },
    becher: { s: [{ r: 'Cl', p: [[-22, -26], [22, -26], [18, 30], [-18, 30]] }, { r: 'Hod', p: [[-22, -26], [22, -26], [22, -16], [-22, -16]] }, { r: 'Wa', p: [[-20, -14], [20, -14], [19, -4], [-19, -4]] }], off: [0, 0], sk: [1, 1] },
    brot: { s: [{ r: 'Y', e: [0, 0, 36, 22, 0] }, { r: 'Yd', p: [[-24, -10], [-16, -10], [-10, 12], [-18, 12]] }, { r: 'Yd', p: [[0, -16], [8, -16], [14, 16], [6, 16]] }], off: [0, 0], sk: [1, 1] },
    duese: { s: [{ r: 'Med', p: [[-10, -40], [10, -40], [10, 40], [-10, 40]] }, { r: 'Me', p: [[-16, 36], [16, 36], [12, 62], [-12, 62]] }, { r: 'Gd', p: [[-6, -120], [6, -120], [6, -40], [-6, -40]] }], off: [0, 0], sk: [1, 1] },
  };
  // Vieleck/Ellipse/Bogen -> Netz (y gespiegelt, Umlaufrichtung gegen den Uhrzeigersinn für toShapes(true))
  const propShape = (sh, off, mats) => {
    const T = (x, y) => [(x + off[0]) / FIG, -(y + off[1]) / FIG];
    let pts;
    if (sh.p) pts = sh.p.map(([x, y]) => T(x, y));
    else if (sh.e) { const [cx, cy, rx, ry, rot] = sh.e; pts = []; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, px = Math.cos(a) * rx, py = Math.sin(a) * ry; pts.push(T(cx + px * Math.cos(rot) - py * Math.sin(rot), cy + px * Math.sin(rot) + py * Math.cos(rot))); } }
    else { const [cx, cy, R0, R1, a0, a1] = sh.ring; pts = []; for (let k = 0; k <= 16; k++) { const a = a0 + (a1 - a0) * k / 16; pts.push(T(cx + Math.cos(a) * R0, cy + Math.sin(a) * R0)); } for (let k = 16; k >= 0; k--) { const a = a0 + (a1 - a0) * k / 16; pts.push(T(cx + Math.cos(a) * R1, cy + Math.sin(a) * R1)); } }
    let ar = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; ar += p[0] * q[1] - q[0] * p[1]; }); if (ar < 0) pts.reverse();
    const sp = new THREE.ShapePath(); sp.moveTo(...pts[0]); pts.slice(1).forEach((p) => sp.lineTo(...p)); sp.lineTo(...pts[0]);
    return new THREE.Mesh(geoOf(sp), mats || rmat(sh.r));
  };

  // ---------- Kleidung: Stücke aus tests/stil/kleidung.json (PUPPE_D.KLEID), je Ansicht Pfade in Blattkoordinaten ----------
  // Ein Satz ist eine Liste von Stücknamen; verdeckt werden die Teile, die das Stück nennt (Shorts unter der Latzhose, Dutt unter dem Hut).

  // ---------- Eine Puppe je Ansicht: Gelenkknoten, Teile als Netze (je Teil und Rolle eins), Gesicht, Requisiten ----------
  const build = (v, shadow) => {
    const OFF = D.OFF[v], PIV = Object.assign({ slL: D.PIV[v].shL, slR: D.PIV[v].shR }, D.PIV[v]), F2 = toFig(v), Tf = M2(...F2);
    const JP = Object.assign({ slL: 'waist', slR: 'waist' }, D.JP), J = { root: new THREE.Group() }, root = J.root;
    const jpos = (j) => PIV[j] ? Tf(...PIV[j]) : [0, 0];
    const joint = (j) => { if (J[j]) return J[j]; const g = new THREE.Group(), p = jpos(j), q = jpos(JP[j]); g.position.set(p[0] - q[0], p[1] - q[1], 0); g.userData.p = p; g.userData.y0 = g.position.y; joint(JP[j]).add(g); return (J[j] = g); };
    const off = (j) => (j === 'root' ? [0, 0] : jpos(j));
    const clips = [], tags = { eye: [], mouth: [] }, pm = {}, garm = [], SKIP = shadow ? { K: 1, C: 1, P: 1, Cl: 1 } : {};
    const finish = (jo, o2, z, by, n, clip) => {
      const roles = Object.values(by).filter((b) => !SKIP[b.r]);
      if (shadow) { // Schattenpuppe: alles eines Teils in einem Netz
        if (!roles.length) return; const m = new THREE.Mesh(mergeGeos(roles.map((b) => geoOf(b.sp))), shMat); m.position.set(-o2[0], -o2[1], z); m.castShadow = true; m.userData.brettP = 1; m.layers.set(1); jo.add(m); (pm[n] = pm[n] || []).push(m); return;
      }
      roles.forEach(({ r, tag, sp }) => { let mat = rmat(r);
        if (clip) { const pl = new THREE.Plane(); mat = brettMat(new THREE.MeshLambertMaterial({ color: PC[r], side: THREE.DoubleSide, clippingPlanes: [pl] })); (mat.userData.rolle = r); clips.push([pl, jo, clip]); }
        const m = new THREE.Mesh(geoOf(sp), mat); m.position.set(-o2[0], -o2[1], z); m.userData.stilSchatten = 1; m.userData.rolle = r; jo.add(m); (pm[n] = pm[n] || []).push(m); if (tag) tags[tag].push(m); });
      // Papierschnitt (C3-6): helle Schnittkante als Linien um jede Form des Teils, ein Netz je Teil (bei geteilten Armen nur einmal)
      if (!(clip && clip[1] < 0)) { const seg = []; roles.filter((b) => !EDGE_SKIP[b.r]).forEach(({ sp }) => sp.toShapes(true).forEach((shp) => { const ex = shp.extractPoints(CURVE); [ex.shape].concat(ex.holes).forEach((pts) => { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; seg.push(a.x, a.y, 0, b.x, b.y, 0); } }); }));
        if (seg.length) { const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3)); const ln = new THREE.LineSegments(gg, EDGE); ln.position.set(-o2[0], -o2[1], z + DZ * 0.45); ln.renderOrder = 1; jo.add(ln); (pm[n] = pm[n] || []).push(ln); } }
    };
    const addPart = (n, j, z, clip) => { const p = PUP[v][n]; if (!p) return; const o = OFF[n] || [0, 0], sx = o[2] || 1, ox = p[0] + o[0] + p[2] * (1 - sx) / 2, oy = p[1] + o[1];
      const by = {}; pathsOf(p[4]).forEach((q) => { let tag = null;
        if (n === 'head' && D.FACE[v]) { const c = centroid(q.d), cx = c[0] + q.tx + p[0], cy = c[1] + q.ty + p[1], F = D.FACE[v];
          if ((q.r === 'K' || q.r === 'C') && F.eyes.some(([x, y]) => Math.abs(cx - x) < 14 && Math.abs(cy - y) < 16)) tag = 'eye';
          else if (q.r === 'K' && Math.abs(cx - F.mouth[0]) < 34 && Math.abs(cy - F.mouth[1]) < 12) tag = 'mouth'; }
        const k = q.r + (tag || ''); (by[k] = by[k] || { r: q.r, tag, sp: new THREE.ShapePath() }); parse(q.d, by[k].sp, M2(...mul(F2, [sx, 0, 0, 1, ox + q.tx * sx, oy + q.ty]))); });
      finish(joint(j), off(j), z, by, n, clip); };
    D.ORD[v].forEach((n, i) => { const z = i * DZ;
      if (!PUP[v].foreL && (n === 'armL' || n === 'armR')) { const s = n.slice(-1), e = jpos('el' + s); addPart(n, 'sh' + s, z, [e, +1]); addPart(n, 'el' + s, z, [e, -1]); return; }
      if (n === 'glasses' && v === 's') { if (shadow) return; const [ex0, ey0] = D.FACE.s.eyes[0], y0 = ey0 + 45, jo = joint('neck'), o2 = off('neck'), T = (x, y) => { const a = Tf(x, y); return [a[0] - o2[0], a[1] - o2[1]]; };
        const g1 = shapeMesh((sp) => { sp.moveTo(2088, y0 - 6); sp.lineTo(ex0 - 5, y0 - 6); sp.lineTo(ex0 - 5, y0 - 1); sp.lineTo(2088, y0 - 1); }, 'K', T); g1.position.z = z; jo.add(g1);
        const ring = new THREE.ShapePath(); const S = (x, y) => T(x, y); ring.moveTo(...S(ex0 + 9, y0)); for (let k = 1; k <= 24; k++) { const a = k / 24 * TAU; ring.lineTo(...S(ex0 + 2 + Math.cos(a) * 7, y0 + Math.sin(a) * 17)); }
        ring.moveTo(...S(ex0 + 5.5, y0)); for (let k = 23; k >= 0; k--) { const a = k / 24 * TAU; ring.lineTo(...S(ex0 + 2 + Math.cos(a) * 3.5, y0 + Math.sin(a) * 13)); }
        const g2 = new THREE.Mesh(geoOf(ring), rmat('K')); g2.position.z = z; jo.add(g2); return; }
      if (n === 'propL' || n === 'trowel' || n === 'scissors' || n === 'spool') return; addPart(n, D.PJ[n], z); });
    // Kleidung: je Stück ein Netz am Gelenk seines Teils, Platz knapp über dem Teil (o) in der Zeichenreihenfolge; am Arm geteilt wie der Arm selbst
    Object.entries(D.KLEID).forEach(([kn, k]) => (k[v] || []).forEach((e) => {
      const sp = new THREE.ShapePath(); parse(e.d, sp, M2(...F2)); const armT = (e.t === 'armL' || e.t === 'armR') && !PUP[v].foreL, z = (D.ORD[v].indexOf(e.o) + 0.5) * DZ + e.k * 0.0003;
      const one = (j, clip) => { const jo = joint(j), o2 = off(j); let m;
        if (shadow) { m = new THREE.Mesh(geoOf(sp), shMat); m.castShadow = true; m.userData.brettP = 1; m.layers.set(1); }
        else { let mat = rmat(e.r); if (clip) { const pl = new THREE.Plane(); mat = brettMat(new THREE.MeshLambertMaterial({ color: PC[e.r], side: THREE.DoubleSide, clippingPlanes: [pl] })); mat.userData.rolle = e.r; clips.push([pl, jo, clip]); }
          m = new THREE.Mesh(geoOf(sp), mat); m.userData.stilSchatten = 1; m.userData.rolle = e.r; }
        m.position.set(-o2[0], -o2[1], z); m.visible = false; jo.add(m); garm.push([kn, m, e]); };
      if (armT) { const ep = jpos('el' + e.t.slice(-1)); one(D.PJ[e.t], [ep, +1]); one('el' + e.t.slice(-1), [ep, -1]); } else one(e.j);
    }));
    // Gesichter: je Ausdruck eine Gruppe am Hals über dem Kopf
    const faces = {}; if (!shadow && D.FACE[v]) { const jo = joint('neck'), o2 = off('neck'), zf = (D.ORD[v].indexOf('head') + 0.5) * DZ, T = (x, y) => { const a = Tf(x, y + 45); return [a[0] - o2[0], a[1] - o2[1]]; };
      EXPR.forEach((ex) => { const g = new THREE.Group(); g.visible = false; exprShapes(v, ex).forEach(([r, fn]) => { const m = shapeMesh(fn, r, T); m.position.z = zf; m.userData.stilSchatten = 1; g.add(m); }); jo.add(g); faces[ex] = g; }); }
    // Requisiten an der linken Hand (Gelenk elL), jede als Gruppe mit Netzen je Regelform; nur eine sichtbar
    const props = {}; { const hd = jpos('hdL'), el = jpos('elL'), gp = new THREE.Group(); gp.position.set(hd[0] - el[0], hd[1] - el[1], D.ORD[v].indexOf('propL') * DZ + 0.001); joint('elL').add(gp); props.g = gp;
      Object.entries(PROPS).forEach(([name, P]) => { const g = new THREE.Group(); P.s.forEach((sh, i) => { const m = propShape(sh, P.off, shadow ? shMat : null); m.position.z = i * 0.0004; if (shadow) { m.castShadow = true; m.userData.brettP = 1; m.layers.set(1); } else m.userData.stilSchatten = 1; g.add(m); });
        g.visible = false; g.scale.set(P.sk[0], P.sk[1], 1); if (STIEL[v] && /^(spaten|gabel)$/.test(name)) g.position.set(STIEL[v][0] / FIG, STIEL[v][1] / FIG, 0); gp.add(g); props[name] = g; });
      props.drops = []; if (!shadow) for (let k = 0; k < 6; k++) { const m = shapeMesh((sp) => { sp.moveTo(3, 0); for (let a = 1; a <= 12; a++) sp.lineTo(Math.cos(a / 12 * TAU) * 3, Math.sin(a / 12 * TAU) * 5); }, 'Cl', M2(1 / FIG, 0, 0, -1 / FIG, 0, 0)); m.visible = false; m.userData.stilSchatten = 1; gp.add(m); props.drops.push(m); } }
    root.visible = false; return { root, J, clips, tags, faces, props, pm, garm };
  };
  const grp = new THREE.Group(), vis = new THREE.Group(), sh = new THREE.Group(); grp.add(vis); scene.add(grp); scene.add(sh); sh.userData.brettP = 1;
  const psh = new THREE.Group(); scene.add(psh); // Papierschatten: Silhouette hinter der Puppe, in der Bildebene versetzt
  const RIG = {}, SRIG = {}, PRIG = {}; VIEWS.forEach((v) => { RIG[v] = build(v, false); vis.add(RIG[v].root); SRIG[v] = build(v, true); sh.add(SRIG[v].root); PRIG[v] = build(v, true); psh.add(PRIG[v].root); });
  sh.traverse((o) => { if (o.isMesh) o.layers.set(1); });
  psh.traverse((o) => { if (o.isMesh) { o.material = SCH; o.castShadow = false; o.layers.set(0); o.userData.brettP = 0; o.renderOrder = -1; } });
  grp.visible = false; sh.visible = false; psh.visible = false;
  let dreiecke = 0; vis.traverse((m) => { if (m.isMesh) dreiecke += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; });

  // ---------- Bewegungen: Gelenkwinkel als Schlüsselbilder ----------
  // Winkel im Bogenmaß, positiv im Uhrzeigersinn auf dem Schirm (Seitenansicht: Arm oder Bein nach vorn negativ, Oberkörper nach vorn positiv, Knie beugen positiv).
  // Gelenke: waist neck shL shR elL elR hipL hipR knL knR anL anR; dy = Becken senken (Blatt-Pixel), pour = Gießkanne kippen, pr = Winkel des Requisits,
  // wende = Drehung der ganzen Figur gegen die Blickrichtung (Umschauen). Fehlende Gelenke in einem Schlüsselbild sind 0.
  // Eintrag: T Dauer in s (Schleife) · loop 0/1 (0 = hält das letzte Bild) · k [[Zeit 0..1, {Winkel}], …] · ex Ausdruck (n, happy, o, tired, konz) · prop Requisit ·
  //   beine 'hocke' (Beine für f/b spreizen, Boden: Becken so tief, dass die Füße stehen) · neg Gelenke, die von hinten (b, qb) das Vorzeichen wechseln ·
  //   ans { b: { set: {…} } } feste Werte je Ansicht · frei: Blickrichtung zur Kamera (Gefühle) statt zum Ziel.
  const KNIE = { kau: 0, e1: 128, e2: 142 }; // Oberschenkel 128, Unterschenkel 142 Blatt-Pixel; Beine gerade: Hüfte bis Knöchel 270
  const HOCKE = { hipL: -1.1, hipR: -1.1, knL: 2.0, knR: 2.0, anL: -0.9, anR: -0.9 };
  const POSEN = {
    idle: { T: 3.2, loop: 1, ex: 'n', k: [[0, { shL: 0.05, shR: -0.05 }], [0.25, { shL: 0.05, shR: -0.05, dy: 1.6 }], [0.75, { shL: 0.05, shR: -0.05, dy: -1.2 }], [1, { shL: 0.05, shR: -0.05 }]] },
    // Gehen: Funktion von Phase und Ansicht (gehen), hier nur die Hülle
    gehen: { loop: 1, ex: 'n', fn: 'gehen' },
    // Gießen: Kanne heben, kippen, wiegen
    water: { T: 2.4, loop: 0, ex: 'konz', prop: 'kanne', neg: ['shL', 'elL', 'neck', 'waist'], k: [[0, {}], [0.2, { shL: -1.25, elL: -0.3, neck: 0.12, waist: 0.05 }], [0.34, { shL: -1.25, elL: -0.3, neck: 0.12, waist: 0.05, pour: 0.55 }], [0.7, { shL: -1.3, elL: -0.3, neck: 0.12, waist: 0.05, pour: 0.6 }], [1, { shL: -1.25, elL: -0.3, neck: 0.12, waist: 0.05, pour: 0.5 }]] },
    // Graben mit Spaten oder Gabel: beugen, stoßen, heben (Schleife); von hinten Beine gerade und tiefer
    dig: { T: 1.2, loop: 1, ex: 'konz', prop: 'spaten', neg: ['shL', 'elL', 'shR', 'elR'], ans: { b: { set: { hipL: 0, hipR: 0, knL: 0, knR: 0, neck: 0, waist: -0.1, dy: 26 } }, qb: { set: { neck: 0, waist: 0.1, dy: 22 } } },
      k: [[0, { waist: 0.42, neck: -0.25, shL: -0.55, elL: -0.75, shR: -0.35, elR: -0.6, hipL: -0.28, hipR: -0.28, knL: 0.3, knR: 0.3, dy: 14, pr: 0.15 }], [0.25, { waist: 0.48, neck: -0.25, shL: -0.25, elL: -0.75, shR: -0.35, elR: -0.6, hipL: -0.28, hipR: -0.28, knL: 0.3, knR: 0.3, dy: 14, pr: 0.15 }],
        [0.5, { waist: 0.42, neck: -0.25, shL: -0.55, elL: -0.75, shR: -0.35, elR: -0.6, hipL: -0.28, hipR: -0.28, knL: 0.3, knR: 0.3, dy: 14, pr: 0.15 }], [0.75, { waist: 0.36, neck: -0.25, shL: -0.85, elL: -0.75, shR: -0.35, elR: -0.6, hipL: -0.28, hipR: -0.28, knL: 0.3, knR: 0.3, dy: 14, pr: 0.15 }], [1, { waist: 0.42, neck: -0.25, shL: -0.55, elL: -0.75, shR: -0.35, elR: -0.6, hipL: -0.28, hipR: -0.28, knL: 0.3, knR: 0.3, dy: 14, pr: 0.15 }]] },
    // Rechen: Arme vor und zurück
    rake: { T: 0.8, loop: 1, ex: 'konz', prop: 'rechen', neg: ['shL', 'elL', 'shR', 'elR'], k: [[0, { waist: 0.22, shL: -1.0, elL: -0.2, shR: -0.8, elR: -0.3, hipL: -0.1, hipR: 0.1, knL: 0.15, knR: 0.1, dy: 6, pr: 0.2 }], [0.5, { waist: 0.3, shL: -1.3, elL: -0.2, shR: -1.1, elR: -0.3, hipL: -0.2, hipR: 0.2, knL: 0.2, knR: 0.1, dy: 8, pr: 0.5 }], [1, { waist: 0.22, shL: -1.0, elL: -0.2, shR: -0.8, elR: -0.3, hipL: -0.1, hipR: 0.1, knL: 0.15, knR: 0.1, dy: 6, pr: 0.2 }]] },
    // Hocke: allgemeine Arbeit am Boden (Netz, Vlies, Kompost …), Hände arbeiten vor den Füßen
    hocke: { T: 2.0, loop: 1, ex: 'konz', beine: 'hocke', ans: { f: { set: { waist: 0.05, neck: 0, shL: 0.3, shR: -0.3, elL: 0, elR: 0 } }, b: { set: { waist: 0.05, neck: 0, shL: 0.3, shR: -0.3, elL: 0, elR: 0 } }, qb: { set: { waist: -0.3, neck: 0 } } }, neg: ['shL', 'shR', 'elL', 'elR', 'waist'], k: [[0, { ...HOCKE, waist: 0.55, neck: -0.2, shL: -0.6, shR: -0.6, elL: -0.6, elR: -0.6 }], [0.5, { ...HOCKE, waist: 0.6, neck: -0.2, shL: -0.8, shR: -0.7, elL: -0.7, elR: -0.7 }], [1, { ...HOCKE, waist: 0.55, neck: -0.2, shL: -0.6, shR: -0.6, elL: -0.6, elR: -0.6 }]] },
    // Säen: Samenbeutel in der linken Hand, die rechte streut mit einer Wischbewegung
    saeen: { T: 1.6, loop: 1, ex: 'konz', beine: 'hocke', prop: 'samen', ans: { f: { set: { waist: 0.05, neck: 0, shR: -0.45 } }, b: { set: { waist: 0.05, neck: 0, shL: 0.3, elL: 0, shR: -0.45 } }, qb: { set: { waist: -0.3, neck: 0 } } }, neg: ['shL', 'shR', 'elL', 'elR', 'waist'], k: [[0, { ...HOCKE, waist: 0.5, neck: -0.2, shL: -0.7, elL: -0.9, shR: -0.5, elR: -0.4, pr: -0.1 }], [0.4, { ...HOCKE, waist: 0.55, neck: -0.2, shL: -0.7, elL: -0.9, shR: -1.0, elR: -0.2, pr: -0.1 }], [0.7, { ...HOCKE, waist: 0.55, neck: -0.2, shL: -0.7, elL: -0.9, shR: -0.7, elR: -0.3, pr: -0.1 }], [1, { ...HOCKE, waist: 0.5, neck: -0.2, shL: -0.7, elL: -0.9, shR: -0.5, elR: -0.4, pr: -0.1 }]] },
    // Jäten: Hocke, eine Hand zieht (Rucken)
    jaeten: { T: 1.8, loop: 1, ex: 'konz', beine: 'hocke', ans: { f: { set: { waist: 0.05, neck: 0, shL: 0.3, shR: -0.3, elL: 0, elR: 0 } }, b: { set: { waist: 0.05, neck: 0, shL: 0.3, shR: -0.3, elL: 0, elR: 0 } }, qb: { set: { waist: -0.3, neck: 0 } } }, neg: ['shL', 'shR', 'elL', 'elR', 'waist'], k: [[0, { ...HOCKE, waist: 0.6, neck: -0.25, shL: -0.9, elL: -0.5, shR: -0.5, elR: -0.3 }], [0.45, { ...HOCKE, waist: 0.68, neck: -0.25, shL: -1.0, elL: -0.9, shR: -0.5, elR: -0.3 }], [0.6, { ...HOCKE, waist: 0.4, neck: -0.2, shL: -0.4, elL: -0.9, shR: -0.5, elR: -0.3 }], [1, { ...HOCKE, waist: 0.6, neck: -0.25, shL: -0.9, elL: -0.5, shR: -0.5, elR: -0.3 }]] },
    // Ernten: Korb in der Hand, Beugen zur Pflanze, Heben, Freude am Ende
    ernte: { T: 1.7, loop: 0, ex: 'n', prop: 'korb', beine: 'hocke', neg: ['shL', 'shR', 'elL', 'elR', 'waist'], k: [[0, { hipL: -0.3, hipR: -0.3, knL: 0.5, knR: 0.5, waist: 0.35, shL: 0.35, elL: -1.2, shR: -0.5, elR: -0.9, dy: 0, pr: 0 }], [0.4, { hipL: -0.5, hipR: -0.5, knL: 0.9, knR: 0.9, waist: 0.5, shL: 0.35, elL: -1.2, shR: -0.8, elR: -1.0, dy: 10, pr: 0 }], [0.7, { hipL: -0.3, hipR: -0.3, knL: 0.5, knR: 0.5, waist: 0.3, shL: 0.35, elL: -1.2, shR: -0.5, elR: -1.0, pr: 0 }], [1, { hipL: -0.1, hipR: -0.1, knL: 0.1, knR: 0.1, waist: 0.05, shL: 0.35, elL: -1.2, shR: -0.3, elR: -0.5, pr: 0 }]], exk: [[0, 'n'], [0.75, 'happy']] },
    // Leiter: abwechselnd Hand und Fuß hoch (von hinten)
    climb: { T: 0.9, loop: 1, ex: 'n', neg: [], k: [[0, { shL: 2.45, elL: 0.4, shR: 2.1, elR: 0.4, hipL: -0.6, hipR: -0.1, knL: 0.9, knR: 0.2, waist: -0.05 }], [0.5, { shL: 2.1, elL: 0.4, shR: 2.45, elR: 0.4, hipL: -0.1, hipR: -0.6, knL: 0.2, knR: 0.9, waist: -0.05 }], [1, { shL: 2.45, elL: 0.4, shR: 2.1, elR: 0.4, hipL: -0.6, hipR: -0.1, knL: 0.9, knR: 0.2, waist: -0.05 }]] },
    // Obst pflücken in der Krone: Arm hoch, Kopf in den Nacken
    reach: { T: 1.2, loop: 1, ex: 'konz', neg: [], k: [[0, { shL: 2.8, elL: -0.2, shR: 0.3, neck: -0.2, waist: -0.08, hipL: -0.1, knL: 0.2 }], [0.5, { shL: 2.5, elL: -0.6, shR: 0.3, neck: -0.25, waist: -0.1, hipL: -0.1, knL: 0.2 }], [1, { shL: 2.8, elL: -0.2, shR: 0.3, neck: -0.2, waist: -0.08, hipL: -0.1, knL: 0.2 }]] },
    // Pause: sitzt mit nach vorn gestreckten Beinen, Getränk und Essen in der Hand
    sit: { T: 6, loop: 1, ex: 'n', beine: 'sitz', ans: { qb: { set: { shL: 0.3, elL: -0.2, shR: -0.3, elR: -0.2 } }, b: { set: { shL: 0.3, elL: -0.2, shR: -0.3, elR: -0.2 } } }, propk: [[0, null], [0.38, 'rast'], [0.62, null]], neg: ['shL', 'shR', 'elL', 'elR'], k: [[0, { hipL: -1.5, hipR: -1.5, knL: 0.3, knR: 0.3, anL: 1.2, anR: 1.2, waist: 0.08, shL: -0.5, elL: -0.9, shR: -0.3, elR: -0.3, dy: 248 }], [0.4, { hipL: -1.5, hipR: -1.5, knL: 0.3, knR: 0.3, anL: 1.2, anR: 1.2, waist: 0.08, shL: -1.3, elL: -1.5, shR: -0.3, elR: -0.3, dy: 248, neck: -0.1 }], [0.6, { hipL: -1.5, hipR: -1.5, knL: 0.3, knR: 0.3, anL: 1.2, anR: 1.2, waist: 0.08, shL: -1.3, elL: -1.5, shR: -0.3, elR: -0.3, dy: 248, neck: -0.1 }], [1, { hipL: -1.5, hipR: -1.5, knL: 0.3, knR: 0.3, anL: 1.2, anR: 1.2, waist: 0.08, shL: -0.5, elL: -0.9, shR: -0.3, elR: -0.3, dy: 248 }]] },
    // Umschauen: dreht sich zur Seite und zurück, staunt in der Mitte
    look: { T: 2.4, loop: 0, ex: 'n', neg: [], k: [[0, { wende: 0 }], [0.3, { wende: 0.9, neck: -0.1 }], [0.5, { wende: 0.9, neck: -0.1 }], [0.75, { wende: -0.7 }], [1, { wende: 0 }]], exk: [[0, 'n'], [0.28, 'o'], [0.55, 'n']] },
    // Handy: Gerät vor der Brust, Kopf gesenkt
    phone: { T: 1.4, loop: 1, ex: 'n', prop: 'handy', neg: ['shL', 'elL'], k: [[0, { shL: -0.9, elL: -1.1, neck: 0.18, pr: 0.1 }], [0.5, { shL: -0.95, elL: -1.1, neck: 0.22, pr: 0.1 }], [1, { shL: -0.9, elL: -1.1, neck: 0.18, pr: 0.1 }]], frei: 1 },
    // Scharren: Fuß schleift hin und her
    scrape: { T: 0.5, loop: 1, ex: 'n', neg: [], k: [[0, { hipR: -0.1, knR: 0.1 }], [0.5, { hipR: 0.35, knR: 0.5 }], [1, { hipR: -0.1, knR: 0.1 }]], frei: 1 },
    // Strecken: beide Arme hoch, müde Augen
    stretch: { T: 1.8, loop: 0, ex: 'tired', neg: [], k: [[0, {}], [0.4, { shL: 2.5, elL: 0.5, shR: -2.5, elR: -0.5, waist: -0.08 }], [0.8, { shL: 2.5, elL: 0.55, shR: -2.5, elR: -0.55, waist: -0.1 }], [1, { shL: 0.1, shR: -0.1 }]], frei: 1 },
    // Winken und Freude
    winken: { T: 1.0, loop: 1, ex: 'happy', neg: [], k: [[0, { shL: 2.5, elL: 0.5, dy: 0 }], [0.5, { shL: 2.5, elL: -0.5, dy: 2 }], [1, { shL: 2.5, elL: 0.5, dy: 0 }]], frei: 1 },
    // Erschrecken: Arme hoch, Sprung, runder Mund
    ueberrascht: { T: 0.9, loop: 0, ex: 'o', neg: [], k: [[0, {}], [0.2, { shL: -1.9, shR: 1.9, dy: -12, hipL: 0.1, hipR: -0.1 }], [1, { shL: -0.6, shR: 0.6, elL: -0.3, elR: -0.3, dy: 0 }]], frei: 1 },
    // Stirn wischen (Mockup): Arm hoch, müde
    wischen: { T: 2.4, loop: 1, ex: 'tired', neg: [], k: [[0, { shL: 2.6, elL: 1.6, neck: 0.06 }], [0.5, { shL: 2.7, elL: 1.7, neck: 0.06 }], [1, { shL: 2.6, elL: 1.6, neck: 0.06 }]], frei: 1 },
  };
  // Handlung des Spiels (FIG.act.what) -> Pose; fehlt der Eintrag, gilt die Pose der Spielhaltung (kneel -> hocke)
  const AKTION = { plant: 'saeen', clear: 'jaeten', poop: 'jaeten', leaf: 'jaeten', slug: 'jaeten', pile: 'jaeten', harvest: 'ernte' };
  const HALT = { idle: 'idle', walk: 'gehen', kneel: 'hocke', water: 'water', basket: 'ernte', dig: 'dig', rake: 'rake', climb: 'climb', reach: 'reach', sit: 'sit', look: 'look', phone: 'phone', scrape: 'scrape', stretch: 'stretch' };

  // Gehen (Mockup walkA): Seite schwingt die Beine, Dreiviertel halb, vorn/hinten nur Heben
  const gehen = (ph, v) => { const s = Math.sin(ph), g = v === 's' ? 1 : v === 'q' || v === 'qb' ? 0.55 : 0;
    return { hipL: -0.45 * s * g, hipR: 0.45 * s * g, knL: 0.55 * Math.max(0, Math.cos(ph)) * g, knR: 0.55 * Math.max(0, -Math.cos(ph)) * g, shL: 0.35 * s * (g || 0.25), shR: -0.35 * s * (g || 0.25), elL: -0.15, elR: -0.15,
      dy: 9 * Math.abs(s) - 4, ty: g < 1 ? { knL: -12 * Math.max(0, s) * (1 - g), knR: -12 * Math.max(0, -s) * (1 - g) } : {} }; };
  const ease = (u) => u * u * (3 - 2 * u);
  // Schlüsselbilder auswerten: u in 0..1 (Schleife: Rest, sonst gehalten)
  const keyAt = (P, te) => {
    const k = P.k, T = P.T || 1; let u = te / T; u = P.loop ? u - Math.floor(u) : Math.min(1, Math.max(0, u));
    let i = 0; while (i < k.length - 2 && u > k[i + 1][0]) i++;
    const a = k[i], b = k[i + 1], w = b[0] > a[0] ? ease(Math.min(1, Math.max(0, (u - a[0]) / (b[0] - a[0])))) : 1, A = {};
    new Set([...Object.keys(a[1]), ...Object.keys(b[1])]).forEach((j) => { const x = a[1][j] || 0, y = b[1][j] || 0; A[j] = x + (y - x) * w; });
    let ex = P.ex || 'n'; if (P.exk) P.exk.forEach(([t0, e]) => { if (u >= t0) ex = e; });
    let prop = P.prop || null; if (P.propk) P.propk.forEach(([t0, e]) => { if (u >= t0) prop = e; });
    return { A, ex, u, prop };
  };
  const lerpA = (a, b, w) => { const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((j) => { if (j === 'ty') return; o[j] = (a[j] || 0) + ((b[j] || 0) - (a[j] || 0)) * w; }); o.ty = b.ty || a.ty || {}; return o; };
  // Beine einer Pose auf die Ansicht abbilden und das Becken auf den Boden setzen
  const beine = (A, v, art) => {
    const s = { s: 1, q: 0.75, qb: 0.75, f: 0, b: 0 }[v], o = Object.assign({}, A);
    if (art === 'hocke' || art === 'sitz') {
      if (s === 0) { // von vorn und hinten: Beine spreizen statt beugen
        if (art === 'sitz') { o.hipL = 1.1; o.hipR = -1.1; o.knL = -2.3; o.knR = 2.3; o.anL = 0; o.anR = 0; o.dy = 232; return o; } // Schneidersitz von vorn und hinten
        const k = Math.min(1, Math.abs(A.hipL || 0) / 1.2); o.hipL = 0.9 * k; o.hipR = -0.9 * k; o.knL = -1.0 * k; o.knR = 1.0 * k; o.anL = 0; o.anR = 0;
      } else ['hipL', 'hipR', 'knL', 'knR', 'anL', 'anR'].forEach((j) => { o[j] = (A[j] || 0) * s; });
      if (art === 'hocke') { const drop = (h, kn) => KNIE.e1 * Math.cos(h) + KNIE.e2 * Math.cos(h + kn); o.dy = (A.dy || 0) + 270 - Math.max(drop(o.hipL || 0, o.knL || 0), drop(o.hipR || 0, o.knR || 0)); }
    }
    return o;
  };

  // ---------- Zustand ----------
  const S = { hd: null, ph: 0, a0: null, p0: '', tp: 0, key: '', sat: '', setK: null, prop: '', vsh: '', ex: 'n', info: null };
  const MV = (h, A) => { const a = Math.atan2(Math.cos(h + A), Math.sin(h + A)), b = Math.abs(a); return [b < 0.39 ? 'f' : b < 1.18 ? 'q' : b < 1.95 ? 's' : b < 2.75 ? 'qb' : 'b', a < 0 ? -1 : 1]; }; // wie MVPICK im Mockup
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const tmpV = new THREE.Vector3(), tmpN = new THREE.Vector3(), nm = new THREE.Matrix3();

  // Gelenke setzen (sichtbare Puppe und Schattenpuppe)
  const applyPose = (rig, o, isVis) => {
    const A = Object.assign({ slL: (o.A.shL || 0) * 0.25, slR: (o.A.shR || 0) * 0.25 }, o.A);
    Object.entries(rig.J).forEach(([j, g]) => { if (j === 'root') { g.position.y = -(A.dy || 0) / FIG; return; } g.rotation.z = -(A[j] || 0); g.position.y = g.userData.y0 - ((A.ty || {})[j] || 0) / FIG; });
    if (rig.J.elL) rig.J.elL.position.z = o.ex === 'tired' && !o.prop ? 0.06 : 0; // Hand beim Stirnwischen vor den Kopf
    const P = rig.props; PROP_NAMES.forEach((n) => { P[n].visible = o.prop === n; });
    if (o.prop) { const sg = o.v === 'b' ? -1 : 1, pour = o.prop === 'kanne' ? (A.pour || 0) : 0, r = -((A.shL || 0) + (A.elL || 0)) + sg * pour + sg * (A.pr != null ? A.pr : PROPS[o.prop].pr || 0), g = P[o.prop];
      g.rotation.z = -r; const base = PROPS[o.prop].sk; g.scale.set(base[0] * (o.prop === 'kanne' ? (o.v === 's' ? 1.45 / 1.1 : o.v === 'b' ? -1 : 1) : (o.v === 'b' ? -1 : 1)), base[1], 1);
      if (isVis) { const tip = o.prop === 'kanne' ? [(146) * 1.1 * (o.v === 's' ? 1.32 : o.v === 'b' ? -1 : 1), 8.7] : [0, 0], cr = Math.cos(r), sr = Math.sin(r), tx = tip[0] * cr - tip[1] * sr, ty = tip[0] * sr + tip[1] * cr;
        P.drops.forEach((m, i) => { const u = (o.t * 1.6 + i / 6) % 1; m.visible = pour > 0.25; m.position.set(tx / FIG + (i % 2 ? 0.004 : -0.004), -(ty + 8 + u * 140) / FIG, 0.003); }); }
    } else if (isVis) P.drops.forEach((m) => { m.visible = false; });
    if (isVis) { rig.tags.eye.forEach((m) => { m.visible = !EXPR.includes(o.ex); }); rig.tags.mouth.forEach((m) => { m.visible = !['happy', 'o', 'tired'].includes(o.ex); }); Object.entries(rig.faces).forEach(([k, g]) => { g.visible = k === o.ex; }); }
  };
  const PROP_NAMES = Object.keys(PROPS);

  // Kleidungssatz: Liste von Stücknamen (null/leer = ohne)
  const setK = (list) => { const on = list || [], key = on.join(','); if (key === S.sat) return; S.sat = key;
    const verd = new Set(on.flatMap((kn) => (D.KLEID[kn] ? D.KLEID[kn].verdeckt : [])));
    [RIG, SRIG, PRIG].forEach((SS) => Object.values(SS).forEach((rg) => { rg.garm.forEach(([kn, m]) => { m.visible = on.includes(kn); }); Object.entries(rg.pm).forEach(([n, ms]) => ms.forEach((m) => { m.visible = !verd.has(n); })); })); };
  // Hautton und Haarfarbe der gewählten Figur auf die Rollenmaterialien (Teile am Ellbogen haben eigene Materialien wegen der Schnittebene)
  const clipMats = []; vis.traverse((o) => { if (o.isMesh && o.material.clippingPlanes && o.material.clippingPlanes.length) clipMats.push(o.material); });
  const farben = (ch) => { const sk = CHR.skin[ch.skin], hc = CHR.hairC[ch.hairC], mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
    const set = (r, c) => { if (RM[r]) RM[r].color.set(c); clipMats.forEach((m) => { if (m.userData.rolle === r) m.color.set(c); }); };
    set('S', sk); set('Sd', mix(sk, '#b8704a', 0.45)); set('B', hc); set('Bd', mix(hc, '#2a1a16', 0.4)); set('Bl', mix(hc, '#ffffff', 0.22)); };
  // Welche Stücke trägt sie? Aus Figur und Wetter (chrWorn in 64-figur.js): Latzhose (nicht bei Hitze), Hut nach Wahl, Mantel und Schal bei Kälte, Regenjacke bei Regen
  const kleidFuer = (ch, jacke) => { const w = ch.wear || '', L = [];
    if (ch.pants === 'latz' && w !== 'heiss') L.push('hose');
    if (ch.hat === 'stroh' || ch.hat === 'sonne') L.push('hut'); else if (ch.hat === 'muetze') L.push('muetze'); else if (ch.hat === 'kappe') L.push('kappe'); else if (ch.hat === 'kapuze') L.push('kapuze');
    if (w === 'regen' || (jacke && !w)) L.push('regenjacke'); else if (w === 'kalt' || w === 'schnee') L.push('mantel', 'schal');
    if (ch.feet === 'gummi') L.push('stiefel');
    return L.filter((n) => D.KLEID[n]); };
  const HAND = { kanne: 'kanne', spaten: 'spaten', gabel: 'gabel', rechen: 'rechen' }; // große Werkzeuge, die die Puppe selbst in der Hand hält (der Rest bleibt Sprite)

  // Pose bestimmen aus dem Spielzustand (s: { moving, speed, haltung, was, carry, rast, jacke, kleid }) und die Puppe setzen
  const tick = (t, dt, s) => {
    const cdv = camDir(st.az, st.el), azr = Math.atan2(cdv.x, cdv.z); // wie die Karte der Sprite-Figur: Blickwinkel der Kamera
    if (S.hd == null) S.hd = Math.atan2(Math.cos(azr), Math.sin(azr));
    // Blickrichtung: beim Gehen in Laufrichtung, mit Ziel zum Ziel, sonst zur Kamera (Gefühle immer zur Kamera)
    let ziel = Math.atan2(Math.cos(azr), Math.sin(azr));
    const pn = s.pose, P0 = POSEN[pn] || POSEN.idle, nah = s.moving ? s.dir : s.look ? Math.atan2(s.look.z - s.z, s.look.x - s.x) : null;
    if (nah != null && !P0.frei) ziel = nah;
    if (s.a != null) S.hd = Math.PI / 2 - azr - s.a * Math.PI / 180; else { const dh = angDiff(ziel, S.hd), stp = (s.moving ? 9 : 5) * dt; S.hd += Math.abs(dh) < stp ? dh : Math.sign(dh) * stp; }
    // Phase des Gehens folgt der Strecke (Schrittlänge), nicht der Zeit
    if (s.phase != null) S.ph = s.phase; else if (s.moving) S.ph += s.speed * dt * 6.5;
    // Pose berechnen; te = Sekunden seit Beginn dieser Pose (neu bei anderem Namen oder neuer Handlung s.id)
    if (s.teFix != null) { S.a0 = null; S.p0 = pn; S.id = s.id; }
    if (pn !== S.p0 || s.id !== S.id) { S.a0 = S.cur || null; S.tp = 0; S.p0 = pn; S.id = s.id; S.start = t; }
    s.te = s.teFix != null ? s.teFix : (t - S.start) / 1000;
    // Gelenkwinkel: Gehen als Funktion von Phase und Ansicht, sonst Schlüsselbilder; danach je Ansicht angepasst (Beine, Rückansicht)
    let A0 = null, ex = 'n', kprop = null; if (P0.fn !== 'gehen') { const kn = keyAt(P0, s.te); A0 = kn.A; ex = kn.ex; kprop = kn.prop; }
    const conv = (vw) => { let B;
      if (P0.fn === 'gehen') { B = gehen(S.ph, vw); if (s.prop) { B.shL = -0.3; B.elL = -0.5; } if (vw === 'b') { B.shL = -B.shL; B.shR = -B.shR; } return B; }
      B = A0; if (P0.beine) B = beine(B, vw, P0.beine);
      if (vw === 'b' || vw === 'qb') { B = Object.assign({}, B); (P0.neg || []).forEach((k) => { if (B[k]) B[k] = -B[k]; }); }
      const an = P0.ans && P0.ans[vw]; if (an && an.set) B = Object.assign({}, B, an.set); return B; };
    const wende = A0 ? A0.wende || 0 : 0; let [v, fl] = MV(S.hd - wende, azr);
    S.tp += dt; // Übergang zwischen Posen (0,25 s)
    let A = conv(v); if (S.a0 && S.tp < 0.25) A = lerpA(S.a0, A, ease(S.tp / 0.25)); S.cur = A;
    // Mantel und Hände: Kleidung und Figur
    S.v = v;
    const o = { A, ex: s.ex || (s.blink && ex === 'n' ? 'blink' : ex), prop: (s.prop != null ? s.prop : kprop === 'rast' ? s.rast : kprop) || null, v, t: t / 1000 };
    if (o.prop === 'kanne' && P0 !== POSEN.water && !A.pour) A.pour = 0;
    // Verdeckung durch Pose 'schirm' usw. bleibt den Sprites
    const sun = sunL.position, sa = Math.atan2(sun.x, sun.z), [sv, sfl] = MV(S.hd - wende, sa);
    VIEWS.forEach((w) => { RIG[w].root.visible = w === v; SRIG[w].root.visible = w === sv; });
    applyPose(RIG[v], o, true); applyPose(SRIG[sv], Object.assign({}, o, { v: sv, A: conv(sv) }), false);
    const fs = PSC.f(); psh.visible = fs > 0; EDGE.opacity = Math.min(1, (PSP ? PSP.kanteA : 0) * fs); SCH.opacity = PSP ? PSC.sA(PSP.schattenA) : 0; // Papierschnitt-Regler
    if (fs > 0 && PSP) { VIEWS.forEach((w) => { PRIG[w].root.visible = w === v; }); applyPose(PRIG[v], o, false); }
    // Platz und Größe
    const comp = 1 / Math.max(0.5, Math.cos(st.el * Math.PI / 180));
    grp.position.set(s.x, s.y, s.z); grp.rotation.set(0, azr, 0); grp.scale.set(HEIGHT * fl, HEIGHT * comp, HEIGHT); grp.visible = true;
    if (fs > 0 && PSP) { cam.updateMatrixWorld(); const ce = cam.matrixWorld.elements, cb = camDir(st.az, st.el), dx = PSP.versatz[0] * HEIGHT, dy = PSP.versatz[1] * HEIGHT, bk = 0.03;
      psh.position.set(s.x + ce[0] * dx - cb.x * bk, s.y + ce[1] * dx + dy - cb.y * bk, s.z + ce[2] * dx - cb.z * bk); psh.rotation.set(0, azr, 0); psh.scale.set(HEIGHT * fl, HEIGHT * comp, HEIGHT); }
    sh.position.set(s.x, s.y, s.z); sh.rotation.set(0, sa, 0); sh.scale.set(HEIGHT * sfl, HEIGHT, HEIGHT); sh.visible = true;
    FUSS.value.set(s.x, s.y, s.z);
    grp.updateMatrixWorld(true);
    RIG[v].clips.forEach(([pl, jo, [e, sg]]) => { nm.getNormalMatrix(jo.matrixWorld); tmpN.set(0, sg, 0).applyMatrix3(nm).normalize();
      const o2 = jo.userData.p || [0, 0]; tmpV.set(e[0] - o2[0], e[1] - o2[1] - sg * 6 / FIG, 0).applyMatrix4(jo.matrixWorld); pl.setFromNormalAndCoplanarPoint(tmpN, tmpV); });
    // Schattenkarte neu zeichnen lassen, solange sich die Puppe bewegt
    if (STYLE.karte && (s.moving || pn !== 'idle' || S.tp < 0.5)) STYLE.karte.offen = true;
    S.info = { v, sv, pose: pn, ex: o.ex };
  };
  const aus = () => { grp.visible = false; sh.visible = false; psh.visible = false; };
  return { an: true, dreiecke, farbe: (r) => (RM[r] ? '#' + RM[r].color.getHexString() : null), grp, sh, tick, aus, setK, farben, kleidFuer, hand: HAND, POSEN, AKTION, HALT, PROPS, S, RIG, SRIG, MV, KLEID: D.KLEID, info: () => S.info };
})();

// ---------- Spielzustand -> Puppe (je Bild aus figTick) ----------
// g: { pose: Haltung der Sprite-Figur (idle, walk, kneel, water …), moving, blink }; Platz kommt aus chr.position (Leiter, Versatz zur Kamera).
let puppeKey = '';
const puppeStep = (t, dt, g) => {
  const T = PUPPE.test; // Prüfhaken __api.puppe: feste Pose, Zeit und Ansicht, eigene Figurenwahl und Kleidung
  const ch = T && T.ch ? Object.assign({}, chrNow(), T.ch) : chrWorn(), key = JSON.stringify([ch, FIG.jacket, T && T.kleid]);
  if (key !== puppeKey) { puppeKey = key; PUPPE.farben(ch); PUPPE.setK(T && T.kleid ? T.kleid.filter((n) => PUPPE.KLEID[n]) : PUPPE.kleidFuer(ch, FIG.jacket)); }
  let pn = g.moving ? 'gehen' : PUPPE.HALT[g.pose] || 'idle'; const c = FIG.carry;
  if (!g.moving && g.pose === 'kneel' && FIG.act && FIG.act.what) pn = PUPPE.AKTION[FIG.act.what] || 'hocke';
  if (T && T.pose) pn = T.pose;
  const own = PUPPE.POSEN[pn].prop; let prop; // Requisit: die Pose bringt ihres mit; sonst das getragene große Werkzeug
  if (pn === 'dig') prop = c === 'gabel' ? 'gabel' : 'spaten'; else if (pn === 'water') prop = c === 'schlauch' ? 'duese' : 'kanne'; else if (!own) prop = PUPPE.hand[c] || null;
  if (T && T.prop !== undefined) prop = T.prop;
  const s = { x: chr.position.x, y: chr.position.y, z: chr.position.z, moving: g.moving, speed: FIG.slow ? 0.55 : FIG.mow && c === 'maeher' ? 1.6 : 1.15, dir: FIG.dir || 0, look: FIG.look,
    pose: pn, id: FIG.act ? FIG.act.t0 || FIG.act.until : FIG.ia ? FIG.ia.t0 : 0, prop, blink: g.blink, rast: RAST && RAST.kit && /Essen/.test(RAST.kit) ? 'brot' : 'becher' };
  if (T) { s.teFix = T.te != null ? T.te : T.u != null ? T.u * (PUPPE.POSEN[pn].T || 1) : 0; s.a = T.a != null ? T.a : 0; s.ex = T.ex; s.moving = pn === 'gehen'; if (T.phase != null) s.phase = T.phase; s.blink = false; s.look = null; }
  PUPPE.tick(t, dt, s);
};

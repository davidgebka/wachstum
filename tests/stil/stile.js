// Stil-Mockups für Etappe 3, Schritt C1: Laufzeit-Überzug auf das echte Spiel (das Spiel selbst bleibt unverändert).
// Stellt window.__stil bereit: szene(), apply(stil, tz), messen(), frozen.
//   stil: 'heute' | 'A' (Papier und Gouache) | 'B' (Comic, Kantenlinien) | 'C' (Ebenen-Diorama mit Nebel)
//   tz:   'mittag' | 'abend'
// Die Stil-Schicht greift in R.render ein: vor jedem Bild werden Licht, Farben, Schatten und neue Materialien gesetzt,
// weil das Spiel Lichtfarben jeden Frame neu setzt und Meshes bei Bedarf neu baut.
(() => {
  'use strict';
  if (window.__stil) return;
  const T = window.THREE;
  let O = null;
  window.__api.tx((o) => { O = o; });
  const { scene, R, cam, st } = O;
  const stage = document.querySelector('#stage');
  const hemi = scene.children.find((c) => c.isHemisphereLight), sunL = scene.children.find((c) => c.isDirectionalLight);
  const col = (h) => new T.Color(h);
  const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  // ---------- Testszene: Rahmen (Platte), Ausschnitt, Kamera ----------
  const CORE = { x0: -1.35, x1: 3.6, z0: -3.3, z1: 1.6 }; // alles darin bleibt sichtbar (Beet III, Schuppen, Tonne)
  const PLATE = { x0: -2.6, x1: 3.9, z0: -3.7, z1: 1.45 };  // Rasenplatte für A, B und heute
  const DISC = { cx: 0.6, cz: -1.0, R: 5.6 }; // C: runde Scheibe, der Nebel nimmt den Rand
  const PLATE_C = { x0: -50, x1: 50, z0: -50, z1: 50 };
  const S = { style: 'heute', tz: 'mittag', ready: false, cam: null, plate: null, plateKey: '', hideRefs: new Set(), keepRefs: new Set() };
  const clipOf = (P) => { const e = 0.03; return [new T.Plane(new T.Vector3(1, 0, 0), -P.x0 + e), new T.Plane(new T.Vector3(-1, 0, 0), P.x1 + e), new T.Plane(new T.Vector3(0, 0, 1), -P.z0 + e), new T.Plane(new T.Vector3(0, 0, -1), P.z1 + e)]; };
  const rrect = (P, r) => { const s = new T.Shape(), w = P.x1 - P.x0, d = P.z1 - P.z0, x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const findLawn = () => { let m = null; scene.traverse((o) => { if (!m && o.isMesh && o.geometry.type === 'ExtrudeGeometry' && Array.isArray(o.material) && o.material.length === 2 && o.userData.stil !== 'plate') m = o; }); return m; };
  const fogDisc = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(0.68, 'rgba(255,255,255,0.5)'); gr.addColorStop(0.86, 'rgba(255,255,255,0.96)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); })();
  const FOGP = new T.Mesh(new T.CircleGeometry(DISC.R + 0.2, 48), new T.MeshBasicMaterial({ map: fogDisc, transparent: true, depthWrite: false, fog: false, color: 0xffffff }));
  FOGP.rotation.x = -Math.PI / 2; FOGP.position.set(DISC.cx, 0.02, DISC.cz); FOGP.userData.stilFx = true; FOGP.visible = false; FOGP.renderOrder = 5; scene.add(FOGP);
  const buildPlate = (style) => {
    const key = style === 'C' ? 'C' : 'R';
    if (S.plate && S.plateKey === key) return;
    const lawn = S.lawn || findLawn();
    S.lawn = lawn;
    if (S.plate) { scene.remove(S.plate); S.plate.geometry.dispose(); }
    let g, x, z, y;
    if (key === 'C') { const sh = new T.Shape(); sh.absarc(0, 0, DISC.R, 0, Math.PI * 2, false); g = new T.ShapeGeometry(sh, 64); x = DISC.cx; z = DISC.cz; y = 0; } // flach, ohne Seitenwand
    else { const P = PLATE; g = new T.ExtrudeGeometry(rrect(P, 0.45), { depth: 0.3, bevelEnabled: false, curveSegments: 10 }); x = (P.x0 + P.x1) / 2; z = (P.z0 + P.z1) / 2; y = -0.3; }
    const m = new T.Mesh(g, key === 'C' ? lawn.material[0] : lawn.material); // dieselben Materialien wie der echte Rasen: Farbe und Jahreszeit bleiben die des Spiels
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.userData.stil = 'plate';
    scene.add(m); S.plate = m; S.plateKey = key;
  };
  // Sichtbarkeit: alles außerhalb des Ausschnitts aus; Figur und Tiere aus. Läuft jeden Frame, weil das Spiel Dinge wieder zeigt.
  const inCore = (p) => p.x > CORE.x0 && p.x < CORE.x1 && p.z > CORE.z0 && p.z < CORE.z1;
  const wp = new T.Vector3();
  const filterScene = () => {
    if (!S.ready) return;
    S.hideRefs.forEach((o) => { o.visible = false; });
    O.chr.visible = false; O.faunaG.visible = false;
    if (S.lawn) S.lawn.visible = false;
    const walk = (o, depth) => {
      o.children.forEach((c) => {
        if (c === S.plate || c.userData.stilFx || c.userData.stilHull || S.keepRefs.has(c) || c.isLight || c === O.chr || c === O.faunaG) return;
        if (c.userData.ant) { c.visible = false; return; }
        if (c.isGroup && c.children.length && c.position.lengthSq() < 1e-8 && c.rotation.y === 0 && depth < 2) { walk(c, depth + 1); return; }
        c.getWorldPosition(wp);
        if (!inCore(wp)) c.visible = false;
      });
    };
    scene.children.forEach((c) => {
      if (c === S.plate || c.userData.stilFx || S.keepRefs.has(c) || c.isLight) return;
      if (S.lawn && c === S.lawn.parent) { c.children.forEach((q) => { if (q.isMesh && [].concat(q.material).some((m) => m.isMeshBasicMaterial)) q.visible = false; }); return; } // Kompassbuchstaben aus
      if (c.isGroup && c.children.length > 3) { walk(c, 0); return; }
      c.getWorldPosition(wp); if (!inCore(wp)) c.visible = false;
    });
  };

  // Kamera so, dass Platte, Baumkrone und Schuppen das Bild füllen (rechnet mit einer eigenen Kopie der Spielkamera)
  const camAt = (ppm, tx, tz) => {
    const c = new T.OrthographicCamera(-1, 1, 1, -1, -60, 60), t = new T.Vector3(tx, 0, tz), vp = O.vp;
    const oy = (vp.t - vp.b) / 2, w = vp.w, h = vp.h, a = 45 * Math.PI / 180, e = 30 * Math.PI / 180;
    c.left = -w / 2 / ppm; c.right = w / 2 / ppm; c.top = (h / 2 + oy) / ppm; c.bottom = -(h / 2 - oy) / ppm;
    c.position.copy(t).add(new T.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).multiplyScalar(25)); c.up.set(0, 1, 0); c.lookAt(t); c.updateProjectionMatrix(); c.updateMatrixWorld();
    return (x, y, z) => { const v = new T.Vector3(x, y, z).project(c); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
  };
  const fitPts = () => {
    const P = PLATE, pts = [[P.x0, -0.3, P.z0], [P.x1, -0.3, P.z0], [P.x0, -0.3, P.z1], [P.x1, -0.3, P.z1], [-1.4, 2.7, -0.35], [2.1, 1.7, 0.35]];
    return pts;
  };
  const fitCam = () => {
    const vp = O.vp, pts = fitPts();
    let ppm = 100, tx = 0.5, tz = -1.0;
    for (let it = 0; it < 8; it++) {
      const f = camAt(ppm, tx, tz), xs = pts.map((p) => f(...p)), bx0 = Math.min(...xs.map((q) => q[0])), bx1 = Math.max(...xs.map((q) => q[0])), by0 = Math.min(...xs.map((q) => q[1])), by1 = Math.max(...xs.map((q) => q[1]));
      const k = Math.min(vp.w * 0.93 / (bx1 - bx0), vp.h * 0.91 / (by1 - by0)); ppm *= k;
      const g = camAt(ppm, tx, tz), ys = pts.map((p) => g(...p)), cx = (Math.min(...ys.map((q) => q[0])) + Math.max(...ys.map((q) => q[0]))) / 2, cy = (Math.min(...ys.map((q) => q[1])) + Math.max(...ys.map((q) => q[1]))) / 2;
      const dx = cx - vp.w / 2, dy = cy - vp.h / 2, e = 0.1, p0 = g(tx, 0, tz), px = camAt(ppm, tx + e, tz)(tx, 0, tz), pz = camAt(ppm, tx, tz + e)(tx, 0, tz);
      // Zielverschiebung: tx, tz so ändern, dass der Punkt (tx, 0, tz) um (dx, dy) wandert
      const a11 = (p0[0] - px[0]) / e, a12 = (p0[0] - pz[0]) / e, a21 = (p0[1] - px[1]) / e, a22 = (p0[1] - pz[1]) / e, det = a11 * a22 - a12 * a21;
      const sx = (a22 * dx - a12 * dy) / det, sz = (-a21 * dx + a11 * dy) / det; tx += sx; tz += sz;
    }
    return { ppm, tx, tz };
  };
  const camSet = () => { const c = S.cam; window.__anim({ az: 45, el: 30, ppm: c.ppm, tx: c.tx, tz: c.tz, ty: 0 }); };

  // ---------- Paletten ----------
  // Albedo-Farben je Rolle. Quelle: Stilblatt Abschnitt 3 (Mittag/Abend). Geändert gegenüber dem Stilblatt: siehe README (Kontrast Erde/Rasen).
  const PAL = {
    A: {
      mittag: { erde: '#5c4333', rasen: '#9dc265', rasenS: '#6f9a55', weg: '#f1e4c6', laub: '#4b7d4a', laubH: '#86b266', rinde: '#7d5842', holz: '#c08e62', holzH: '#f4e2b8', dach: '#bd583b', stein: '#d8d0c1', wasser: '#4e9bab', putz: '#f4ead2', blob: '#4a3550' },
      abend: { erde: '#4a342c', rasen: '#9cc06a', rasenS: '#6e8a50', weg: '#f0d6b8', laub: '#557a52', laubH: '#8fae68', rinde: '#7a503c', holz: '#b98260', holzH: '#f0cfa4', dach: '#b6523c', stein: '#c9b2a4', wasser: '#557a8c', putz: '#f0dcc0', blob: '#3b2845' }
    },
    B: {
      mittag: { erde: '#583b2a', rasen: '#a2cc5c', rasenS: '#76a043', weg: '#f4e6c0', laub: '#3f7c3c', laubH: '#88c25a', rinde: '#7a4f36', holz: '#c98d5b', holzH: '#fbe6b0', dach: '#d4472c', stein: '#d9d1c0', wasser: '#2f93ab', putz: '#f6ecd6', blob: '#3b2a44' },
      abend: { erde: '#43302a', rasen: '#7fcc78', rasenS: '#5f8a42', weg: '#f0cda8', laub: '#477a48', laubH: '#8bb858', rinde: '#704530', holz: '#c07f55', holzH: '#f5cf98', dach: '#cc4430', stein: '#cdb3a4', wasser: '#3d7a96', putz: '#f2dbbc', blob: '#32203f' }
    },
    C: {
      mittag: { erde: '#54443a', rasen: '#9db57a', rasenS: '#708a64', weg: '#e3dcc6', laub: '#4b6e58', laubH: '#7d9f78', rinde: '#6f5646', holz: '#a98669', holzH: '#e8dcc0', dach: '#9d5a47', stein: '#cfc9bb', wasser: '#5d8f9c', putz: '#ece5d2', blob: '#43425a' },
      abend: { erde: '#3a2d30', rasen: '#93b583', rasenS: '#5a6a58', weg: '#d4bba8', laub: '#587562', laubH: '#86a387', rinde: '#5a4540', holz: '#94705c', holzH: '#d9bfa2', dach: '#85505a', stein: '#b09c9a', wasser: '#4d6e86', putz: '#dccbb8', blob: '#2c2848' }
    }
  };
  // Licht, Grading, Hintergrund je Stil und Tageszeit. hemi: [Himmel, Boden, Stärke]; sun: [Farbe, Stärke, Höhe °, Richtung °]
  const LOOK = {
    A: {
      mittag: { hemi: ['#fff1dc', '#c9b49a', 0.62], sun: ['#fff4dc', 0.52, 50, 50], sat: 0.93, tint: [1.0, 0.985, 0.95], shade: '#6a5878', shadeAmt: 0.35, con: 1.0, grain: 0.085, gpx: 1.0, basic: [1.28, 1.3, 1.18], shadow: 'soft', fog: null, vig: 'rgba(196,140,90,0.30)', glow: 0 },
      abend: { hemi: ['#f2d6d0', '#9a7a78', 0.72], sun: ['#ffd09a', 0.6, 24, 40], sat: 0.95, tint: [1.0, 0.97, 0.94], shade: '#5a4268', shadeAmt: 0.3, con: 1.0, grain: 0.09, gpx: 1.0, basic: [1.1, 1.0, 0.98], shadow: 'soft', fog: null, vig: 'rgba(176,96,76,0.38)', glow: 1 }
    },
    B: {
      mittag: { hemi: ['#f3f1ff', '#bba98c', 0.48], sun: ['#fff6e2', 0.5, 54, 50], sat: 1.12, tint: [1.0, 1.0, 0.98], shade: '#5a3f78', shadeAmt: 0.3, con: 1.06, grain: 0.022, gpx: 1.0, basic: [1.25, 1.3, 1.15], shadow: 'hard', fog: null, vig: null, glow: 0 },
      abend: { hemi: ['#e0c0dc', '#8a6478', 0.55], sun: ['#ffc084', 0.55, 24, 40], sat: 1.15, tint: [1.02, 0.96, 0.92], shade: '#4a2f6a', shadeAmt: 0.3, con: 1.08, grain: 0.025, gpx: 1.0, basic: [1.1, 1.0, 1.0], shadow: 'hard', fog: null, vig: null, glow: 1 }
    },
    C: {
      mittag: { hemi: ['#e6eef0', '#a8a690', 0.68], sun: ['#fff0d6', 0.42, 46, 50], sat: 0.8, tint: [0.99, 1.0, 1.01], shade: '#5a5f7a', shadeAmt: 0.35, con: 0.98, grain: 0.04, gpx: 1.0, basic: [1.2, 1.28, 1.25], shadow: 'soft', fog: ['#d6e1dc', 2.6, 7.0], vig: 'rgba(80,96,120,0.30)', glow: 0 },
      abend: { hemi: ['#dccade', '#7a6a80', 0.8], sun: ['#ffcc9c', 0.4, 18, 40], sat: 0.85, tint: [1.0, 0.96, 0.97], shade: '#4a3e72', shadeAmt: 0.3, con: 1.0, grain: 0.045, gpx: 1.0, basic: [1.0, 0.95, 1.05], shadow: 'soft', fog: ['#7c6584', 2.4, 6.6], vig: 'rgba(30,24,60,0.5)', glow: 1 }
    }
  };
  const look = () => LOOK[S.style] && LOOK[S.style][S.tz], pal = () => PAL[S.style] && PAL[S.style][S.tz];

  // ---------- Shader-Schicht ----------
  const U = { uOn: { value: 0 }, uSat: { value: 1 }, uTint: { value: new T.Vector3(1, 1, 1) }, uShade: { value: new T.Vector3(0.4, 0.4, 0.5) }, uShadeAmt: { value: 0 }, uCon: { value: 1 }, uGrain: { value: 0 }, uGrainPx: { value: 1 }, uBasic: { value: new T.Vector3(1, 1, 1) } };
  const GLSL = (basic) => `#include <fog_fragment>
if (uOn > 0.5) {
  vec3 c = gl_FragColor.rgb;
  ${basic ? 'c *= uBasic;' : ''}
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, uSat);
  c *= uTint;
  float k = (1.0 - smoothstep(0.10, 0.52, l)) * uShadeAmt;
  c = mix(c, uShade * (0.32 + l * 1.4), k);
  c = (c - 0.45) * uCon + 0.45;
  vec2 q = floor(gl_FragCoord.xy / uGrainPx);
  float n1 = fract(52.9829189 * fract(dot(q, vec2(0.06711056, 0.00583715))));
  float n2 = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy / (uGrainPx * 3.0)), vec2(0.0671, 0.0058)) + 0.37));
  c *= 1.0 + ((n1 - 0.5) * 0.7 + (n2 - 0.5) * 0.6) * uGrain;
  gl_FragColor.rgb = clamp(c, 0.0, 1.0);
}`;
  const patched = new WeakSet();
  const patch = (m) => {
    if (!m || patched.has(m) || (m.blending === T.AdditiveBlending)) return;
    patched.add(m);
    const basic = !!(m.isMeshBasicMaterial || m.isSpriteMaterial);
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.fragmentShader = 'uniform float uOn, uSat, uShadeAmt, uCon, uGrain, uGrainPx; uniform vec3 uTint, uShade, uBasic;\n' + sh.fragmentShader.replace('#include <fog_fragment>', GLSL(basic)); };
    m.customProgramCacheKey = () => 'stil1' + (basic ? 'b' : 'l');
    m.needsUpdate = true;
  };

  // ---------- Rollen ----------
  const ORIG = new WeakMap(); // Material -> { hex, emissive }
  const meanOf = new WeakMap();
  const meanColor = (map) => {
    if (meanOf.has(map)) return meanOf.get(map);
    let r = [0.6, 0.5, 0.4];
    try { const im = map.image, c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; let s = [0, 0, 0], n = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; } if (n) r = s.map((v) => v / n / 255); } catch (e) { /* bleibt Standard */ }
    meanOf.set(map, r); return r;
  };
  const ROLEMATS = []; // { m, role, mean }
  const roleSeen = new WeakSet();
  let pkgPath = null;
  const roleOf = (m, mesh, idx) => {
    if (!(m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshBasicMaterial)) return null;
    const hex = ORIG.get(m).hex, g = mesh.geometry && mesh.geometry.type;
    if (mesh === S.plate) return Array.isArray(mesh.material) ? (idx === 0 ? 'rasen' : 'rasenS') : 'rasen';
    if (m.isMeshBasicMaterial) return hex === '2a2620' && m.transparent ? 'blob' : null;
    if (hex === pkgPath && !m.map) return 'weg';
    if (m.map && g === 'PlaneGeometry' && mesh.position.y > 0.05 && mesh.position.y < 0.3) return 'erde';
    if (m.map && g === 'BoxGeometry') return 'holz';
    if (m.map && g === 'BoxGeometry') return 'holz';
    return ({ '8a6a4e': 'rinde', '6e9e58': 'laub', '81ba67': 'laubH', '9c9a52': 'laub', '9a968c': 'stein', 'd8c4a0': 'holzH', 'd9b88a': 'holzH', '7d5a3c': 'rinde', '5f8790': 'wasser', '3f5f68': 'wasser', '3c6c8a': 'wasser', 'f1ead8': 'putz', '9c5b45': 'dach', '6e3a2c': 'dach' })[hex] || (m.map && g === 'BoxGeometry' ? 'dach' : null);
  };
  const register = (m, mesh, idx) => {
    if (!m || roleSeen.has(m)) return;
    roleSeen.add(m);
    ORIG.set(m, { hex: m.color ? m.color.getHexString() : '', em: m.emissive ? m.emissive.getHex() : 0 });
    patch(m);
    let role = roleOf(m, mesh, idx);
    if (m.map && mesh.geometry && mesh.geometry.type === 'BoxGeometry' && ORIG.get(m).hex === '9c5b45') role = 'dach';
    if (m.map && !role && mesh.geometry && mesh.geometry.type === 'BoxGeometry') role = 'holz';
    if (role) ROLEMATS.push({ m, role, mean: m.map ? meanColor(m.map) : null, hex: ORIG.get(m).hex });
    if (ORIG.get(m).hex === '9cc4cf') ROLEMATS.push({ m, role: 'glas', mean: null, hex: '9cc4cf' });
  };
  const tmpC = new T.Color();
  const setRoleColors = () => {
    const P = pal(), restore = !P;
    ROLEMATS.forEach((r) => {
      const m = r.m;
      if (restore) { m.color.set('#' + r.hex); if (m.emissive) m.emissive.setHex(ORIG.get(m).em); return; }
      if (r.role === 'glas') { m.color.set('#9cc4cf'); if (m.emissive) { if (S.tz === 'abend') { m.emissive.set('#f5b04c'); m.emissiveIntensity = 1.1; } else m.emissive.setHex(0); } return; }
      const v = P[r.role]; if (!v) return;
      tmpC.set(v);
      if (r.mean) m.color.setRGB(Math.min(1.7, tmpC.r / Math.max(0.05, r.mean[0])), Math.min(1.7, tmpC.g / Math.max(0.05, r.mean[1])), Math.min(1.7, tmpC.b / Math.max(0.05, r.mean[2])));
      else m.color.copy(tmpC);
    });
  };

  // ---------- Toon (B), Kantenlinien (B) ----------
  const GRAD = (() => { const t = new T.DataTexture(new Uint8Array([86, 255]), 2, 1, T.LuminanceFormat); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; })();
  const TOONOF = new WeakMap(), TOONS = [];
  const toonOf = (m) => {
    if (!(m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return m;
    let t = TOONOF.get(m); if (t) return t;
    t = new T.MeshToonMaterial({ gradientMap: GRAD, map: m.map, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side });
    t.color = m.color; t.emissive = m.emissive; t.flatShading = !!m.flatShading; t.depthWrite = m.depthWrite;
    t.userData.stilSrc = m; TOONOF.set(m, t); TOONS.push([t, m]); patch(t); return t;
  };
  const HULLGEO = new WeakMap();
  const smoothGeo = (g) => {
    let h = HULLGEO.get(g); if (h) return h;
    const pos = g.attributes.position, nor = g.attributes.normal, idx = g.index, n = pos.count, key = (i) => Math.round(pos.getX(i) * 1e4) + ',' + Math.round(pos.getY(i) * 1e4) + ',' + Math.round(pos.getZ(i) * 1e4);
    const sum = new Map();
    for (let i = 0; i < n; i++) { const k = key(i), s = sum.get(k) || [0, 0, 0]; s[0] += nor.getX(i); s[1] += nor.getY(i); s[2] += nor.getZ(i); sum.set(k, s); }
    const sm = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const s = sum.get(key(i)), l = Math.hypot(s[0], s[1], s[2]) || 1; sm[i * 3] = s[0] / l; sm[i * 3 + 1] = s[1] / l; sm[i * 3 + 2] = s[2] / l; }
    h = new T.BufferGeometry(); h.setAttribute('position', pos); if (idx) h.setIndex(idx); h.setAttribute('aSmooth', new T.BufferAttribute(sm, 3));
    HULLGEO.set(g, h); return h;
  };
  const HULLU = { uThick: { value: 0.02 }, uLine: { value: new T.Color('#3b2a33') } };
  const hullMat = new T.MeshBasicMaterial({ side: T.BackSide, color: 0xffffff });
  hullMat.onBeforeCompile = (sh) => {
    sh.uniforms.uThick = HULLU.uThick; sh.uniforms.uLine = HULLU.uLine;
    sh.vertexShader = 'attribute vec3 aSmooth; uniform float uThick;\n' + sh.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
vec3 nrm = normalize(normalMatrix * aSmooth); vec2 dd = nrm.xy; dd = length(dd) > 1e-3 ? normalize(dd) : vec2(0.0);
mvPosition.xy += dd * uThick; gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = 'uniform vec3 uLine;\n' + sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( uLine, 1.0 );');
  };
  hullMat.customProgramCacheKey = () => 'stilhull';
  const hullOK = (mesh) => {
    const g = mesh.geometry && mesh.geometry.type, mats = [].concat(mesh.material);
    if (!['BoxGeometry', 'CylinderGeometry', 'ExtrudeGeometry'].includes(g)) return false;
    const src = mats.map((m) => (m.userData && m.userData.stilSrc) || m)[0];
    if (!(src.isMeshLambertMaterial) || (ORIG.get(src) && ORIG.get(src).hex === 'd3ab7c')) return false;
    if (g === 'CylinderGeometry' && mesh.geometry.parameters.radiusTop < 0.02 && mesh.scale.y < 0.3) return false;
    mesh.geometry.computeBoundingBox(); const b = mesh.geometry.boundingBox, s = new T.Vector3(); b.getSize(s); s.multiply(mesh.scale);
    if (Math.max(s.x, s.y, s.z) < 0.22) return false;
    wp.setFromMatrixPosition(mesh.matrixWorld);
    return true;
  };

  // ---------- Pro Mesh: Schatten, Toon, Kantenlinien ----------
  const SEEN = new WeakSet();
  const meshStyle = (mesh) => {
    if (mesh.userData.stilHull || mesh.userData.stilFx) return;
    const mats = [].concat(mesh.userData.stilO || mesh.material);
    mats.forEach((m, i) => register(m, mesh, i));
    const lit = mats.some((m) => m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial), gt = mesh.geometry && mesh.geometry.type;
    const flat = gt === 'PlaneGeometry' || gt === 'CircleGeometry';
    mesh.castShadow = lit && !flat && mesh !== S.plate; mesh.receiveShadow = lit;
    // Toon in B
    const wantToon = S.style === 'B';
    if (wantToon && !mesh.userData.stilO && mats.some((m) => m.isMeshLambertMaterial || m.isMeshPhongMaterial)) { mesh.userData.stilO = mesh.material; mesh.material = Array.isArray(mesh.material) ? mesh.material.map(toonOf) : toonOf(mesh.material); }
    else if (!wantToon && mesh.userData.stilO) { mesh.material = mesh.userData.stilO; delete mesh.userData.stilO; }
    // Kantenlinien (B): nur an Schuppen, Beeteinfassung, Stamm und Ästen, Tonne, Topf
    if (mesh.userData.stilHullM === undefined) {
      mesh.userData.stilHullM = null;
      const o = mesh.userData.stilO || mesh.material;
      if (!mesh.userData.stilHullMesh && mesh.visible) {
        const src = [].concat(o)[0];
        if (src && hullOK(mesh)) { const h = new T.Mesh(smoothGeo(mesh.geometry), hullMat); h.userData.stilHull = true; h.castShadow = h.receiveShadow = false; h.visible = false; h.frustumCulled = false; mesh.add(h); mesh.userData.stilHullMesh = h; }
      }
    }
    if (mesh.userData.stilHullMesh) mesh.userData.stilHullMesh.visible = S.style === 'B';
  };
  let sweepN = -1;
  const sweep = (force) => {
    let n = 0; scene.traverse((o) => { n++; });
    if (!force && n === sweepN) return; sweepN = n;
    scene.traverse((o) => { if (o.isMesh && !o.userData.stilHull) { if (force || !SEEN.has(o)) { SEEN.add(o); meshStyle(o); } } else if (o.isSprite && !o.userData.stilFx) { [].concat(o.material).forEach((m) => patch(m)); } });
  };

  // ---------- Hintergrund ----------
  let bgEl = null, vigEl = null;
  const css = document.createElement('style'); css.id = 'stilCss';
  css.textContent = '#stage.stil>*:not(#gl):not(#stilBg):not(#stilVig):not(#eveSky){display:none!important}#stage.stil.nsH>#eveSky{display:none!important}#stilBg,#stilVig{position:absolute;inset:0;pointer-events:none}#stilVig{z-index:1}';
  document.head.appendChild(css);
  const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const hills = (w, h, y0, amp, seed, col, fogC, id, fade) => { let d = 'M0 ' + (y0 + fade); for (let x = 0; x <= w; x += w / 40) { const y = y0 - amp * (0.55 * Math.sin(x / w * 5.2 + seed) + 0.3 * Math.sin(x / w * 11 + seed * 2.1) + 0.15 * Math.sin(x / w * 23 + seed * 3.7)); d += ' L' + x.toFixed(1) + ' ' + y.toFixed(1); } return '<linearGradient id="hg' + id + '" x1="0" y1="' + (y0 - amp) + '" x2="0" y2="' + (y0 + fade) + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + col + '"/><stop offset="1" stop-color="' + fogC + '"/></linearGradient><path d="' + d + ' L' + w + ' ' + (y0 + fade) + ' Z" fill="url(#hg' + id + ')"/>'; };
  const paperSvg = (a) => "url(\"data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 ' + a + ' 0"/></filter><rect width="300" height="300" filter="url(#n)"/></svg>') + '")';
  const setBg = () => {
    if (!bgEl) { bgEl = document.createElement('div'); bgEl.id = 'stilBg'; stage.insertBefore(bgEl, stage.firstChild); vigEl = document.createElement('div'); vigEl.id = 'stilVig'; gl().after(vigEl); }
    const k = S.style, a = S.tz === 'abend', w = O.vp.w, h = O.vp.h, L = look();
    stage.classList.add('stil'); stage.classList.toggle('nsH', k !== 'heute');
    FOGP.visible = k === 'C'; if (k === 'C') FOGP.material.color.set(L.fog[0]);
    if (k === 'heute') { bgEl.style.display = 'none'; vigEl.style.display = 'none'; return; }
    bgEl.style.display = ''; bgEl.style.backgroundImage = ''; bgEl.innerHTML = '';
    const f = camAt(S.cam.ppm, S.cam.tx, S.cam.tz), P = PLATE;
    const corner = [[P.x0, P.z0], [P.x1, P.z0], [P.x1, P.z1], [P.x0, P.z1]].map(([x, z]) => f(x, -0.3, z));
    if (k === 'A') {
      const mid = a ? '#f6d6b4' : '#f4e8d0', edge = a ? '#e0a98a' : '#e7d3ac';
      bgEl.style.background = 'radial-gradient(ellipse at 50% 46%, ' + mid + ' 0%, ' + mid + ' 40%, ' + edge + ' 100%)';
      const pts = corner.map(([x, y]) => (x + 6) + ',' + (y + 12)).join(' ');
      bgEl.innerHTML = '<svg width="' + w + '" height="' + h + '" style="position:absolute;inset:0"><defs><filter id="bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="13"/></filter></defs><polygon points="' + pts + '" fill="' + (a ? 'rgba(110,60,50,0.40)' : 'rgba(120,84,50,0.32)') + '" filter="url(#bl)"/></svg><div style="position:absolute;inset:0;background-image:' + paperSvg(a ? 0.22 : 0.2) + ';opacity:0.55;mix-blend-mode:multiply"></div>';
    } else if (k === 'B') {
      bgEl.style.background = a ? 'linear-gradient(#3b3680 0%, #7a4a96 38%, #e0745f 72%, #f9c878 100%)' : 'linear-gradient(#69b7e2 0%, #a9dbee 55%, #e9f3e6 100%)';
      const cl = (x, y, s, c) => '<g fill="' + c + '"><ellipse cx="' + x + '" cy="' + y + '" rx="' + 70 * s + '" ry="' + 20 * s + '"/><ellipse cx="' + (x + 36 * s) + '" cy="' + (y - 14 * s) + '" rx="' + 40 * s + '" ry="' + 20 * s + '"/><ellipse cx="' + (x - 34 * s) + '" cy="' + (y - 8 * s) + '" rx="' + 32 * s + '" ry="' + 15 * s + '"/></g>';
      const cc = a ? 'rgba(255,170,140,0.75)' : 'rgba(255,255,255,0.92)';
      bgEl.innerHTML = '<svg width="' + w + '" height="' + h + '" style="position:absolute;inset:0">' + cl(w * 0.18, h * 0.12, w / 700, cc) + cl(w * 0.8, h * 0.2, w / 850, cc) + cl(w * 0.62, h * 0.07, w / 1100, cc) + '</svg>';
    } else if (k === 'C') {
      const top = f(DISC.cx - DISC.R * 0.707, 0, DISC.cz + DISC.R * 0.707)[1], fogC = L.fog[0], hy = Math.max(h * 0.3, top + 24);
      const sky = a ? 'linear-gradient(#262d5a 0%, #5b4a86 ' + Math.round(hy / h * 55) + '%, #c58a8c ' + Math.round(hy / h * 100) + '%)' : 'linear-gradient(#a9c6d4 0%, #cfe0e2 ' + Math.round(hy / h * 70) + '%, ' + fogC + ' ' + Math.round(hy / h * 100) + '%)';
      bgEl.style.background = sky;
      const c3 = a ? ['#6b5a8e', '#52507a', '#3f4470'] : ['#b9cdd0', '#9fb9b4', '#86a49a'];
      bgEl.innerHTML = '<svg width="' + w + '" height="' + h + '" style="position:absolute;inset:0">' + hills(w, h, hy - h * 0.27, h * 0.07, 1.3, c3[0], fogC, 0, h * 0.2) + hills(w, h, hy - h * 0.15, h * 0.07, 3.1, c3[1], fogC, 1, h * 0.15) + hills(w, h, hy - h * 0.05, h * 0.05, 5.4, c3[2], fogC, 2, h * 0.1) + '<rect x="0" y="' + hy + '" width="' + w + '" height="' + (h - hy) + '" fill="' + fogC + '"/></svg>';
    }
    vigEl.style.display = L.vig ? '' : 'none';
    if (L.vig) vigEl.style.background = 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 52%, ' + L.vig + ' 100%)';
  };
  const gl = () => R.domElement;

  // ---------- Lichtpunkte (C: Pollen und Glühwürmchen; alle: Fensterschein am Abend) ----------
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const FX = new T.Group(); FX.userData.stilFx = true; FX.visible = false; scene.add(FX);
  const mkSpr = (color, size, o) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: o })); s.scale.setScalar(size); s.userData.stilFx = true; return s; };
  const POLLEN = [], FIRE = [];
  for (let i = 0; i < 30; i++) { const s = mkSpr('#fff2b0', 0.07 + hash(i + 40) * 0.06, 0.7); s.userData.b = [-2.2 + hash(i) * 5.4, 0.3 + hash(i + 9) * 2.1, -3.0 + hash(i + 17) * 4.4, hash(i + 3) * 6.28]; FX.add(s); POLLEN.push(s); }
  for (let i = 0; i < 40; i++) { const s = mkSpr('#d6ff7a', 0.13 + hash(i + 70) * 0.09, 0.9); s.userData.b = [-2.3 + hash(i + 100) * 5.6, 0.15 + hash(i + 109) * 1.8, -3.1 + hash(i + 117) * 4.6, hash(i + 103) * 6.28]; FX.add(s); FIRE.push(s); }
  const WIN = mkSpr('#ffb54a', 0.55, 0.0); FX.add(WIN);
  const WIN2 = mkSpr('#ffd08a', 0.22, 0.0); FX.add(WIN2);
  const findGlass = () => { let p = null; scene.traverse((o) => { if (!p && o.isMesh && [].concat(o.material).some((m) => ORIG.get(m) && ORIG.get(m).hex === '9cc4cf')) { p = new T.Vector3(); o.getWorldPosition(p); } }); return p; };
  const fxTick = (t) => {
    const k = S.style, a = S.tz === 'abend', L = look();
    FX.visible = k !== 'heute';
    POLLEN.forEach((s) => { const b = s.userData.b, tt = S.frozen ? 0 : t / 1000; s.visible = k === 'C' && !a; s.position.set(b[0] + Math.sin(tt * 0.3 + b[3]) * 0.15, b[1] + Math.sin(tt * 0.5 + b[3] * 2) * 0.1, b[2] + Math.cos(tt * 0.25 + b[3]) * 0.15); s.material.opacity = 0.55 + 0.25 * Math.sin(tt * 1.3 + b[3]); });
    FIRE.forEach((s) => { const b = s.userData.b, tt = S.frozen ? 0 : t / 1000; s.visible = k === 'C' && a; s.position.set(b[0] + Math.sin(tt * 0.4 + b[3]) * 0.25, b[1] + Math.sin(tt * 0.7 + b[3] * 3) * 0.12, b[2] + Math.cos(tt * 0.35 + b[3]) * 0.25); s.material.opacity = 0.55 + 0.45 * Math.sin(tt * 2.1 + b[3] * 5); });
    if (!S.glass) S.glass = findGlass();
    const on = k !== 'heute' && a && S.glass; WIN.visible = WIN2.visible = !!on;
    if (on) { WIN.position.copy(S.glass).add(new T.Vector3(0.1, 0, 0.0)); WIN2.position.copy(WIN.position); WIN.material.opacity = k === 'C' ? 0.8 : 0.6; WIN2.material.opacity = 0.9; }
  };

  // ---------- Vor jedem Bild ----------
  const orig = R.render.bind(R);
  const sunDir = (el, az) => { const e = el * Math.PI / 180, a = az * Math.PI / 180; return new T.Vector3(Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)); }; // az: von +x Richtung +z
  let lastKey = '';
  const vor = (t) => {
    filterScene();
    if (S.style === 'heute') return;
    const L = look();
    hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2];
    sunL.color.set(L.sun[0]); sunL.intensity = L.sun[1];
    const tg = sunL.target.position.set(0.6, 0, -0.9); sunL.position.copy(tg).add(sunDir(L.sun[2], L.sun[3]).multiplyScalar(14)); sunL.target.updateMatrixWorld();
    sweep(false);
    setRoleColors();
    TOONS.forEach(([tm, m]) => { tm.opacity = m.opacity; tm.transparent = m.transparent; tm.depthWrite = m.depthWrite; });
    U.uOn.value = 1; U.uSat.value = L.sat; U.uTint.value.set(...L.tint); const sc = col(L.shade); U.uShade.value.set(sc.r, sc.g, sc.b); U.uShadeAmt.value = L.shadeAmt; U.uCon.value = L.con; U.uGrain.value = L.grain; U.uGrainPx.value = L.gpx * Math.min(window.devicePixelRatio || 1, 2); U.uBasic.value.set(...L.basic);
    const ppm = O.vp.w / (cam.right - cam.left); HULLU.uThick.value = 1.7 / ppm; HULLU.uLine.value.set(S.tz === 'abend' ? '#34223e' : '#3b2a33');
    // Pflanzen-Blobschatten: bleiben als Kontaktschatten; der Baumschatten (Kreis) weicht dem echten Schatten
    const T3 = Object.values(O.TREES3); T3.forEach((q) => { q.shadow.visible = false; });
    if (S.style === 'C') { if (!scene.fog) scene.fog = new T.Fog(L.fog[0], 20, 40); scene.fog.color.set(L.fog[0]); scene.fog.near = 25 + L.fog[1]; scene.fog.far = 25 + L.fog[2]; }
    fxTick(t);
  };
  R.render = (s, c) => {
    if (S.ready && c === cam && s === scene) { vor(performance.now()); }
    orig(s, c);
  };

  // ---------- Stilwechsel ----------
  const setShadowMode = () => {
    const k = S.style, L = look();
    if (k === 'heute') { R.shadowMap.enabled = false; sunL.castShadow = false; scene.fog = null; U.uOn.value = 0; hemi.groundColor.set('#a89878'); return; }
    R.shadowMap.enabled = true; R.shadowMap.type = L.shadow === 'hard' ? T.PCFShadowMap : T.PCFSoftShadowMap;
    sunL.castShadow = true; const sh = sunL.shadow; sh.mapSize.set(1024, 1024); const c = sh.camera; c.left = -6; c.right = 6; c.top = 6; c.bottom = -6; c.near = 0.5; c.far = 40; c.updateProjectionMatrix(); sh.bias = -0.0005; sh.normalBias = 0.025;
    if (sh.map) { sh.map.dispose(); sh.map = null; }
    if (k !== 'C') scene.fog = null;
  };
  const allMatsDirty = () => { scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.needsUpdate = true; }); }); };
  const apply = async (stil, tz) => {
    if (!S.ready) throw new Error('erst szene() aufrufen');
    S.style = stil; S.tz = tz;
    buildPlate(stil);
    S.plate.visible = true;
    R.clippingPlanes = clipOf(stil === 'C' ? PLATE_C : PLATE);
    if (tz === 'abend') O.eveSet(true); else O.eveSet(false);
    setShadowMode();
    sweep(true); allMatsDirty();
    camSet(); setBg();
    for (let i = 0; i < 12; i++) await frame();
    for (let i = 0; i < 120 && (tz === 'abend' ? O.eveK < 0.997 : O.eveK > 0.003); i++) await frame();
    camSet(); for (let i = 0; i < 6; i++) await frame();
  };

  const szene = async () => {
    window.__api.uiMode('plan');
    O.st.speed = 0; O.st.day = 197; O.st.follow = false; O.st.lvl = 'garden'; O.st.gedit = false;
    const tour = document.querySelector('#tour'); if (tour && !tour.hidden) { const s = document.querySelector('#tourSkip'); if (s) s.click(); }
    pkgPath = window.__api.pkg().path;
    S.hideRefs.clear(); S.keepRefs.clear();
    scene.traverse((o) => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width > 8 && o.material.map) S.hideRefs.add(o); }); // Wiesenbild über dem ganzen Rasen
    const trees = Object.values(O.TREES3);
    trees.forEach((q) => { if (q.t.art === 'zwetschge') S.keepRefs.add(q.g); else S.hideRefs.add(q.g); });
    S.ready = true;
    buildPlate('R');
    S.cam = fitCam(); camSet();
    await frame(); await frame();
    R.clippingPlanes = clipOf(PLATE);
    stage.classList.add('stil');
    return S.cam;
  };
  const sizeChanged = async () => { S.cam = fitCam(); camSet(); setBg(); await frame(); };

  // ---------- Messen ----------
  const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const x = lum(...a), y = lum(...b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const grab = () => { R.render(scene, cam); const c = document.createElement('canvas'); c.width = gl().width; c.height = gl().height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(gl(), 0, 0); return g; };
  const median = (g, x, y, n) => { const r = [], gg = [], b = [], h = Math.floor(n / 2), d = g.getImageData(Math.round(x) - h, Math.round(y) - h, n, n).data; for (let i = 0; i < d.length; i += 4) { r.push(d[i]); gg.push(d[i + 1]); b.push(d[i + 2]); } const m = (a) => a.sort((p, q) => p - q)[a.length >> 1]; return [m(r), m(gg), m(b)]; };
  const MPT = { soil: [-0.05, 0.16, -2.45], lawn: [[-0.2, 0, -1.3], [1.6, 0, -1.35], [0.9, 0, -0.9]] };
  const toPx = (x, y, z) => { const [sx, sy] = O.proj(x, y, z), k = gl().width / O.vp.w; return [sx * k, sy * k]; };
  const hidePlants = (on) => { const v = []; scene.traverse((o) => { if (o.userData.stilFx || o.userData.stilHull) return; if (o.isSprite && !o.userData.stilFx) v.push(o); else if (o.isMesh && [].concat(o.material).every((m) => m.isMeshBasicMaterial)) v.push(o); }); return v; };
  const messen = async () => {
    const out = { stil: S.style, tz: S.tz };
    // Erde gegen Rasen: ohne Pflanzen
    const pl = hidePlants(); const vis = pl.map((o) => o.visible);
    const hideAll = () => pl.forEach((o) => { o.visible = false; });
    hideAll(); const g0 = grab();
    const soil = median(g0, ...toPx(...MPT.soil), 7), lawn = MPT.lawn.map((p) => median(g0, ...toPx(...p), 7)).sort((a, b) => lum(...b) - lum(...a))[0]; // Rasen: die hellste (besonnte) von drei Stellen
    out.erde = soil; out.rasen = lawn; out.erdeRasen = +ratio(soil, lawn).toFixed(2);
    pl.forEach((o, i) => { o.visible = vis[i]; });
    // Pflanze gegen Erde: ein Blatt (Mitte einer sichtbaren Pflanzenfläche im Beet III)
    await frame();
    const g1 = grab(); let best = null;
    scene.traverse((o) => { if (best || !(o.isMesh || o.isSprite) || o.userData.stilFx) return; if (!o.visible) return; const m = [].concat(o.material)[0]; if (!m.map || !(m.isMeshBasicMaterial || m.isSpriteMaterial) || m.color.getHex() !== 0xffffff) return; o.getWorldPosition(wp); if (wp.x > -1.0 && wp.x < 0.9 && wp.z > -2.9 && wp.z < -2.0 && o.userData.cell !== undefined) { const sc = o.scale; if (sc.y > 0.3) best = { x: wp.x, y: wp.y, z: wp.z, sy: sc.y }; } });
    out.pflanze = null; out.pflanzeErde = null;
    if (best) { const p = median(g1, ...toPx(best.x, best.y, best.z), 5); out.pflanze = p; out.pflanzeErde = +ratio(p, soil).toFixed(2); }
    // Renderzeit
    const gx = R.getContext(), px = new Uint8Array(4), ts = [];
    orig(scene, cam); for (let i = 0; i < 4; i++) { orig(scene, cam); gx.readPixels(0, 0, 1, 1, gx.RGBA, gx.UNSIGNED_BYTE, px); }
    for (let i = 0; i < 60; i++) { const a = performance.now(); orig(scene, cam); gx.readPixels(0, 0, 1, 1, gx.RGBA, gx.UNSIGNED_BYTE, px); ts.push(performance.now() - a); }
    ts.sort((a, b) => a - b); out.ms = +ts[30].toFixed(2); out.calls = R.info.render.calls; out.tris = R.info.render.triangles;
    return out;
  };

  window.__stil = { szene, apply, messen, sizeChanged, get S() { return S; }, set frozen(v) { S.frozen = v; }, get frozen() { return S.frozen; }, PAL, LOOK, camAt, fitCam };
})();

// ---------- Schuppen aus dem Baukasten (Roadmap Phase 6.3): Bild ----------
// Baut den Schuppen aus GARD.shed.kit in eine Gruppe: Sockel, Wände (Holz, Blech, Mauerwerk), Tür, Fenster,
// Dach (Flach-, Pult-, Satteldach) mit Eindeckung, Regenrinne mit Fallrohr zur Tonne und Solarmodule.
// Dieselbe Funktion baut die Vorschau im Baukasten. Die Tür zeigt nach +z (Süden), die Tonne steht im Osten (+x).
const SHBC = STYLE.g('bauten'); // Farben und Texturtöne der Schuppen im Stil-Paket (00d-stil-bauten.js)
const shedCv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const SHEDTEX = {
  blech: shedCv(256, 64, (g, w, h) => { for (let x = 0; x < w; x++) { const v = 200 + 45 * Math.sin(x / w * Math.PI * 2 * 12); g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.fillRect(x, 0, 1, h); } }),
  stein: shedCv(256, 128, (g, w, h) => { g.fillStyle = SHBC.texSteinGrund; g.fillRect(0, 0, w, h); g.fillStyle = SHBC.texSteinFuge; for (let r = 0; r < 8; r++) { g.fillRect(0, r * 16, w, 2); for (let x = (r % 2) * 16; x < w; x += 32) g.fillRect(x, r * 16, 2, 16); } }),
  well: shedCv(64, 256, (g, w, h) => { for (let x = 0; x < w; x++) { const v = 190 + 60 * Math.sin(x / w * Math.PI * 2 * 4); g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.fillRect(x, 0, 1, h); } }),
  trapez: shedCv(64, 256, (g, w, h) => { g.fillStyle = SHBC.texTrapezGrund; g.fillRect(0, 0, w, h); g.fillStyle = SHBC.texTrapezRippe; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 5, h); g.fillStyle = SHBC.texTrapezTal; for (let x = 5; x < w; x += 16) g.fillRect(x, 0, 2, h); }),
  holz: shedCv(128, 128, (g, w, h) => { g.fillStyle = SHBC.texHolzGrund; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) { g.fillStyle = SHBC.texHolzFuge; g.fillRect(0, r * 16 + 14, w, 2); for (let x = (r % 2) * 10; x < w; x += 20) g.fillRect(x, r * 16, 1.5, 16); } }),
  bitumen: shedCv(128, 128, (g, w, h) => { g.fillStyle = SHBC.texBitumenGrund; g.fillRect(0, 0, w, h); for (let r = 0; r < 6; r++) { g.fillStyle = SHBC.texBitumenFuge; g.fillRect(0, r * 21 + 19, w, 2); for (let x = (r % 2) * 16; x < w; x += 32) { g.beginPath(); g.moveTo(x, r * 21 + 21); g.lineTo(x + 3, r * 21 + 12); g.lineTo(x + 6, r * 21 + 21); g.fill(); } } }),
  faser: shedCv(128, 128, (g, w, h) => { g.fillStyle = SHBC.texFaserGrund; g.fillRect(0, 0, w, h); g.fillStyle = SHBC.texFaserFuge; for (let r = 0; r < 4; r++) g.fillRect(0, r * 32 + 30, w, 2); for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 2, h); }),
  ziegel: shedCv(128, 128, (g, w, h) => { g.fillStyle = SHBC.texZiegelGrund; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = SHBC.texZiegelRille; g.fillRect(x, 0, 2, h); g.fillStyle = SHBC.texZiegelLicht; g.fillRect(x + 8, 0, 6, h); } for (let r = 1; r < 6; r++) { g.fillStyle = SHBC.texZiegelFuge; g.fillRect(0, r * 21, w, 1.5); } }),
  kawara: shedCv(128, 128, (g, w, h) => { g.fillStyle = SHBC.texKawaraGrund; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) { g.fillStyle = SHBC.texKawaraFuge; g.fillRect(0, r * 16 + 14, w, 2); for (let x = (r % 2) * 8; x < w; x += 16) g.fillRect(x, r * 16, 1.5, 16); } }),
  ardesia: shedCv(128, 128, (g, w, h) => { g.fillStyle = '#5c6266'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) { g.fillStyle = '#3f4448'; g.fillRect(0, r * 16 + 14, w, 2); for (let x = (r % 2) * 16; x < w; x += 32) g.fillRect(x, r * 16, 1.5, 16); } }),
  solar: shedCv(96, 64, (g, w, h) => { g.fillStyle = SHBC.texSolarGrund; g.fillRect(0, 0, w, h); g.strokeStyle = SHBC.texSolarGitter; g.lineWidth = 1.2; for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } })
};
// Gruppe leeren: Geometrien, Materialien und kopierte Texturen freigeben (die Vorlagen in SHEDTEX und woodT bleiben)
const shedFree = (G) => {
  const keep = Object.values(SHEDTEX).concat([woodT]);
  G.traverse((o) => { if (!o.userData.own) return; if (o.geometry) o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (!m) return; if (m.map && !keep.includes(m.map)) m.map.dispose(); m.dispose(); }); });
  while (G.children.length) G.remove(G.children[0]);
};
// Die Einzelteile (Leisten, Beschläge, Rinnen) sind für ein Modell in Bastelgröße bemaßt; SHBM streckt es auf die echten Meter aus
// 28-schuppen.js. Gruppe neu befüllen; gibt die echten Maße zurück. fein: so viel kleiner für die Vorschau im Baukasten.
const SHBM = { xz: 3, y: 1.8 };
const shedBuild = (G, kit, fein) => {
  shedFree(G); G.scale.set(SHBM.xz, SHBM.y, SHBM.xz).multiplyScalar(fein || 1);
  const S = shedDim(kit), W = S.w / SHBM.xz, D = S.d / SHBM.xz, H = S.h / SHBM.y, C = SHEDCOVER[kit.cover];
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.userData.own = 1; G.add(o); return o; };
  const box = (w, h, d, m, x, y, z) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  if (typeof REG !== 'undefined' && REG && REG.shedStyle === 'jp' && kit.wall === 'holz' && kit.cover === 'kawara' && kit.roof === 'sattel') {
    const cedarM = lam(kit.col.wall || '#b58250'), cedarDarkM = lam('#8e6036'), plasterM = lam(kit.col.frame || '#ece7dc');
    const doorM = lam(kit.col.door || '#9c6d42');
    const kawaraM = lam(kit.col.roof || '#5a6369'), kawaraDarkM = lam('#41484e'), ridgeM = lam('#6e767c');
    const glassM = lam('#d6dfd9'), copperM = lam('#8f5f42'), pebbleM = lam('#3d4042'), stoneM = lam('#8e897f');
    const solarM = lam(SHBC.solarPlatte, { map: SHEDTEX.solar }), alM = lam(SHBC.alu);
    const deckH = 0.08, deckPad = 0.24, y0 = deckH;
    // Schwebendes Zedern-Podest (Mini-Engawa) mit Punktfundamenten
    box(W + deckPad * 2, 0.045, D + deckPad * 2, cedarDarkM, 0, deckH - 0.022, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      box(0.08, 0.045, 0.08, stoneM, sx * (W / 2 + deckPad - 0.08), 0.022, sz * (D / 2 + deckPad - 0.08));
    });
    // Unterer Sockel: vertikale Zedern-Schalung, oben: weißer Shikkui-Putz
    const hLow = H * 0.46, hUp = H - hLow;
    box(W, hLow, D, cedarM, 0, y0 + hLow / 2, 0);
    box(W - 0.015, hUp, D - 0.015, plasterM, 0, y0 + hLow + hUp / 2, 0);
    // Feine senkrechte Lattenfugen an der Zedern-Schalung (vorne/hinten)
    for (let i = -3; i <= 3; i++) {
      const fx = i * (W / 7);
      box(0.012, hLow - 0.04, 0.012, cedarDarkM, fx, y0 + hLow / 2, D / 2 + 0.004);
      box(0.012, hLow - 0.04, 0.012, cedarDarkM, fx, y0 + hLow / 2, -D / 2 - 0.004);
    }
    // Sichtbares Fachwerk: Eckpfosten, Mittelpfosten & Riegel in warmem Zedernholz
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      box(0.068, H + 0.02, 0.068, cedarM, sx * (W / 2), y0 + H / 2, sz * (D / 2));
    });
    [0, hLow, hLow + hUp * 0.56, H].forEach((yy) => {
      box(W + 0.04, 0.045, D + 0.04, cedarM, 0, y0 + yy, 0);
    });
    // Schiebetüren (Shoji-/Sprossenglastüren) an der Vorderseite (+z)
    const dw = Math.min(0.68, W * 0.64), dh = Math.min(0.92, H - 0.14), fz = D / 2 + 0.016, dy = y0 + dh / 2;
    box(dw + 0.05, dh + 0.04, 0.03, cedarDarkM, 0, dy, fz - 0.008);
    [-1, 1].forEach((sx) => {
      const px = sx * (dw / 4);
      box(dw / 2 - 0.015, dh * 0.36, 0.024, doorM, px, y0 + dh * 0.18, fz + 0.006);
      const gl = box(dw / 2 - 0.04, dh * 0.58, 0.018, glassM, px, y0 + dh * 0.67, fz + 0.004);
      gl.userData.winGlow = 1;
      // Sprossen (Kumiko-Gitter)
      box(0.016, dh * 0.58, 0.022, doorM, px, y0 + dh * 0.67, fz + 0.012);
      [0.52, 0.67, 0.82].forEach((f) => box(dw / 2 - 0.03, 0.016, 0.022, doorM, px, y0 + dh * f, fz + 0.012));
    });
    // Seitliches Kōshi-Gitterfenster mit kleinem Mini-Vordach (Ostseite +x)
    const wx = W / 2 + 0.015, wy = y0 + hLow + hUp * 0.32, wfW = Math.min(0.32, D * 0.42), wfH = 0.34;
    if (kit.win !== 'kein') {
      box(0.03, wfH, wfW, cedarDarkM, wx, wy, -D * 0.08);
      for (let i = -2; i <= 2; i++) box(0.025, wfH - 0.03, 0.014, cedarM, wx + 0.012, wy, -D * 0.08 + i * (wfW / 6));
      const hood = box(0.14, 0.026, wfW + 0.1, kawaraM, wx + 0.055, wy + wfH / 2 + 0.035, -D * 0.08);
      hood.rotation.z = -0.34;
    }
    // Zweistufiges Kawara-Ziegeldach mit tiefem Überstand
    const a = W / 2 + 0.24, r = 0.36 * W, sl = Math.hypot(a, r), ang = Math.atan2(r, a), ry = y0 + H;
    const gs = new THREE.Shape([new THREE.Vector2(-a + 0.12, 0), new THREE.Vector2(a - 0.12, 0), new THREE.Vector2(0, r - 0.02)]);
    const gg = new THREE.ExtrudeGeometry(gs, { depth: D, bevelEnabled: false }); gg.translate(0, ry, -D / 2); add(gg, plasterM, 0, 0, 0);
    [-1, 1].forEach((sx) => {
      const p = box(sl + 0.08, 0.048, D + 0.34, kawaraM, sx * a / 2, ry + r / 2 + 0.02, 0);
      p.rotation.z = -sx * ang;
      for (let k = -2; k <= 2; k++) {
        const rib = box(sl + 0.06, 0.022, 0.03, kawaraDarkM, sx * a / 2, ry + r / 2 + 0.045, k * (D / 5.2));
        rib.rotation.z = -sx * ang;
      }
      box(0.05, 0.06, D + 0.36, cedarDarkM, sx * (a + 0.02), ry - 0.01, 0);
    });
    const ridge = add(new THREE.CylinderGeometry(0.045, 0.045, D + 0.4, 8), ridgeM, 0, ry + r + 0.04, 0);
    ridge.rotation.x = Math.PI / 2;
    // Unteres kleines Eingangs-Vordach (Hisashi) vorn über den Shoji-Schiebetüren
    const hRoof = box(W + 0.32, 0.042, 0.46, kawaraM, 0, y0 + H - 0.05, D / 2 + 0.22);
    hRoof.rotation.x = 0.28;
    for (let k = -3; k <= 3; k++) {
      const tile = box(0.032, 0.026, 0.44, kawaraDarkM, k * (W / 6.5), y0 + H - 0.028, D / 2 + 0.22);
      tile.rotation.x = 0.28;
    }
    // Solarmodule (wenn im Baukasten gewählt)
    const solar = [];
    for (let q = 0; q < (kit.solar || 0); q++) {
      const sx = q % 2 ? -1 : 1, k = Math.floor(q / 2), ns = sx > 0 ? Math.ceil(kit.solar / 2) : Math.floor(kit.solar / 2), z = (k - (ns - 1) / 2) * 0.24, u = 0.5;
      const p = box(0.26, 0.022, 0.2, [alM, alM, solarM, alM, alM, alM], sx * a * (1 - u), ry + r * u + 0.068, z);
      p.rotation.set(0, 0, -sx * ang);
      solar.push(p);
    }
    // Kupfer-Regenkette (Kusari-doi) vorn rechts am Vordach + kleiner Kiesfang
    const cx = W / 2 + 0.08, cz = D / 2 + 0.38;
    for (let i = 0; i < 9; i++) {
      const cup = add(new THREE.CylinderGeometry(0.024, 0.01, 0.045, 7), copperM, cx, y0 + H - 0.14 - i * 0.105, cz);
      cup.userData.own = 1;
    }
    const basin = add(new THREE.CylinderGeometry(0.09, 0.08, 0.04, 8), pebbleM, cx, 0.02, cz);
    basin.userData.own = 1;
    const top = (ry + r + 0.08) * SHBM.y;
    G.userData.top = top; G.userData.solar = solar;
    return { W: S.w, D: S.d, H: y0 * SHBM.y + S.h, top };
  }
  const trimM = lam(kit.wall === 'blech' ? SHBC.leisteBlech : SHBC.leisteSonst), darkM = lam(SHBC.holzDunkel), stoneM = lam(SHBC.stein), zincM = lam(SHBC.zink), glassM = lam(SHBC.glas), frameM = lam(kit.col.frame), doorM = lam(kit.col.door);
  // Wände (flach ohne verrauschte Texturen im Siebdruck-Stil)
  let wallM;
  if (FLACH_TEX) {
    wallM = lam(kit.col.wall || (kit.wall === 'holz' ? SHBC.wandHolz : kit.wall === 'blech' ? SHBC.wandBlech : SHBC.wandPutz));
  } else if (kit.wall === 'holz') { const t = woodT.clone(); t.needsUpdate = true; t.repeat.set(W, H / 1.15); wallM = lam(kit.col.wall || SHBC.wandStein, { map: t }); }
  else if (kit.wall === 'blech') { const t = SHEDTEX.blech.clone(); t.needsUpdate = true; t.repeat.set(W * 1.5, 1); wallM = lam(kit.col.wall || SHBC.wandBlech, { map: t }); }
  else { const t = SHEDTEX.stein.clone(); t.needsUpdate = true; t.repeat.set(W * 1.5, H * 1.3); wallM = lam(kit.col.wall || SHBC.wandPutz, { map: t }); }
  box(W + 0.06, 0.07, D + 0.06, stoneM, 0, 0.035, 0);
  box(W, H, D, wallM, 0, H / 2, 0);
  if (kit.wall !== 'stein') [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => box(0.06, H - 0.03, 0.06, trimM, sx * W / 2, H / 2 + 0.03, sz * D / 2));
  // Tür: einfach links, doppelt mittig; Rahmen in Fensterrahmenfarbe
  const dw = kit.door === 'doppel' ? Math.min(0.62, W - 0.2) : 0.4, dx = kit.door === 'doppel' ? -W * 0.06 : -W * 0.18, dh = Math.min(0.98, H - 0.1), fz = D / 2 + 0.01;
  box(dw, dh, 0.02, doorM, dx, dh / 2 + 0.01, fz);
  box(dw + 0.08, 0.05, 0.03, frameM, dx, dh + 0.035, fz); box(0.04, dh, 0.03, frameM, dx - dw / 2 - 0.02, dh / 2 + 0.01, fz); box(0.04, dh, 0.03, frameM, dx + dw / 2 + 0.02, dh / 2 + 0.01, fz);
  if (kit.door === 'doppel') { box(0.015, dh - 0.02, 0.025, darkM, dx, dh / 2 + 0.01, fz + 0.01); [-1, 1].forEach((s) => add(new THREE.SphereGeometry(0.02, 8, 6), lam(SHBC.knauf), dx + s * 0.05, dh * 0.53, fz + 0.03)); }
  else { [0.2, 0.68].forEach((y) => box(dw - 0.04, 0.06, 0.015, darkM, dx, y * dh / 0.85, fz + 0.015)); const br = box(0.05, dh * 0.66, 0.015, darkM, dx, dh * 0.52, fz + 0.015); br.rotation.z = -0.62; add(new THREE.SphereGeometry(0.022, 8, 6), lam(SHBC.knauf), dx + dw * 0.37, dh * 0.53, fz + 0.03); }
  // Fenster an der Tonnenseite (Osten) – leuchtet am Abend/Nacht warm
  if (kit.win !== 'kein') { const big = kit.win === 'gross', fh = big ? 0.3 : 0.19, fw = Math.min(big ? 0.44 : 0.27, D - 0.18), wy = H - 0.1 - fh / 2, maxOff = Math.max(0, D / 2 - (fw + 0.09) / 2 - 0.02), wz = Math.max(-maxOff, Math.min(maxOff, -D * 0.25)), ex = W / 2;
    box(0.02, fh + 0.05, fw + 0.05, frameM, ex + 0.005, wy, wz);
    const wm = box(0.02, fh, fw, glassM, ex + 0.012, wy, wz); wm.userData.winGlow = 1;
    box(0.015, fh, 0.02, frameM, ex + 0.02, wy, wz); box(0.015, 0.02, fw, frameM, ex + 0.02, wy, wz); box(0.06, 0.03, fw + 0.09, frameM, ex + 0.02, wy - fh / 2 - 0.03, wz); }
  // Dach
  const t = SHEDTEX[kit.cover].clone(); t.needsUpdate = true; const roofM = FLACH_TEX ? lam(kit.col.roof || C.c) : lam(kit.col.roof || C.c, { map: t }); const solarM = lam(SHBC.solarPlatte, { map: SHEDTEX.solar }), alM = lam(SHBC.alu);
  const gutM = new THREE.MeshLambertMaterial({ color: SHBC.dachrinne, side: THREE.DoubleSide }); gutM.userData = {}; const gut = (len) => new THREE.CylinderGeometry(0.035, 0.035, len, 10, 1, true, 0, Math.PI);
  const solar = [], gx = W / 2 + 0.155; let top = H + 0.4;
  const pipe = (x1, y1, z1, x2, y2, z2) => { const v = new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1), L = v.length(); const o = add(new THREE.CylinderGeometry(0.022, 0.022, L + 0.02, 8), zincM, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); return o; };
  const panel = (x, y, z, rx, rz, ry) => { const p = box(0.26, 0.022, 0.2, [alM, alM, solarM, alM, alM, alM], x, y, z); p.rotation.set(rx || 0, ry || 0, rz || 0); solar.push(p); };
  if (kit.roof === 'sattel') {
    const a = W / 2 + 0.12, r = 0.42 * W, sl = Math.hypot(a, r), ang = Math.atan2(r, a);
    const gs = new THREE.Shape([new THREE.Vector2(-a, 0), new THREE.Vector2(a, 0), new THREE.Vector2(0, r)]); const gg = new THREE.ExtrudeGeometry(gs, { depth: D, bevelEnabled: false }); gg.translate(0, H, -D / 2); add(gg, kit.wall === 'holz' ? lam(kit.col.wall || SHBC.wandHolz) : wallM, 0, 0, 0);
    t.repeat.set(1, 1);
    [-1, 1].forEach((sx) => { const p = box(sl + 0.04, 0.03, D + 0.16, roofM, sx * a / 2, H + r / 2 + 0.015, 0); p.rotation.z = -sx * ang;
      [-1, 1].forEach((sz) => { const o = box(sl + 0.04, 0.05, 0.025, trimM, sx * a / 2, H + r / 2 + 0.03, sz * (D / 2 + 0.085)); o.rotation.z = -sx * ang; });
      const g = add(gut(D + 0.2), gutM, sx * (a + 0.035), H - 0.01, 0); g.rotation.x = Math.PI / 2; g.rotation.y = sx > 0 ? 0 : Math.PI; });
    box(0.06, 0.04, D + 0.2, lam(SHBC.firstBalken), 0, H + r + 0.025, 0); top = H + r + 0.04;
    for (let q = 0; q < kit.solar; q++) { const sx = q % 2 ? -1 : 1, k = Math.floor(q / 2), ns = sx > 0 ? Math.ceil(kit.solar / 2) : Math.floor(kit.solar / 2), z = (k - (ns - 1) / 2) * 0.24, u = 0.5; panel(sx * a * (1 - u), H + r * u + 0.04, z, 0, -sx * ang); }
    add(new THREE.CylinderGeometry(0.022, 0.022, 1.0 * H / 1.15, 8), zincM, -(a + 0.04), H * 0.52, -D * 0.38);
  } else if (kit.roof === 'pult') {
    const rp = 0.3 * D + 0.1, lo = 0.04, len = Math.hypot(D + 0.16, rp - lo), ang = Math.atan2(rp - lo, D + 0.16);
    const ws = new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(D / 2, rp), new THREE.Vector2(-D / 2, lo)]); const wg = new THREE.ExtrudeGeometry(ws, { depth: W, bevelEnabled: false }); wg.rotateY(Math.PI / 2); wg.translate(-W / 2, H, 0);
    // rotateY: Die Form liegt danach in der z-y-Ebene, ihr +x zeigt nach −z (hinten hoch, vorn niedrig)
    add(wg, kit.wall === 'holz' ? lam(kit.col.wall || SHBC.wandHolz) : wallM, 0, 0, 0);
    const p = box(W + 0.16, 0.03, len, roofM, 0, H + (rp + lo) / 2 + 0.02, 0); p.rotation.x = ang;
    const g = add(gut(W + 0.2), gutM, 0, H + lo - 0.03, D / 2 + 0.11); g.rotation.z = -Math.PI / 2;
    top = H + rp + 0.03;
    for (let q = 0; q < kit.solar; q++) { const x = (q - (kit.solar - 1) / 2) * 0.28, u = 0.45; panel(Math.max(-W / 2 + 0.1, Math.min(W / 2 - 0.1, x)), H + lo + (rp - lo) * u + 0.045, D / 2 + 0.08 - (D + 0.16) * u, ang); }
    pipe(W / 2 + 0.08, H + lo - 0.03, D / 2 + 0.11, W / 2 + 0.08, 0.74, D / 2 + 0.11); pipe(W / 2 + 0.08, 0.74, D / 2 + 0.11, W / 2 + 0.215, 0.57, 0.12);
  } else {
    const p = box(W + 0.16, 0.05, D + 0.16, roofM, 0, H + 0.05, 0); p.rotation.z = -0.03; t.repeat.set(1, 1);
    box(W + 0.18, 0.06, 0.03, trimM, 0, H + 0.07, D / 2 + 0.09); box(W + 0.18, 0.06, 0.03, trimM, 0, H + 0.07, -D / 2 - 0.09);
    const g = add(gut(D + 0.2), gutM, W / 2 + 0.115, H + 0.01, 0); g.rotation.x = Math.PI / 2;
    top = H + 0.1;
    for (let q = 0; q < kit.solar; q++) { const x = (q - (kit.solar - 1) / 2) * 0.27; panel(Math.max(-W / 2 + 0.12, Math.min(W / 2 - 0.12, x)), H + 0.13, 0, 0.45); }
  }
  if (kit.roof !== 'pult') { pipe(gx - 0.035, H - 0.02, 0.1, gx - 0.035, 0.68, 0.1); pipe(gx - 0.035, 0.68, 0.1, gx + 0.06, 0.57, 0.1); }
  top *= SHBM.y; G.userData.top = top; G.userData.solar = solar;
  return { W: S.w, D: S.d, H: S.h, top };
};
const shedBody = new THREE.Group(); shedG.add(shedBody);
const shedApply = () => {
  const k = kitOf(), r = shedBuild(shedBody, k); Object.assign(SHED, { w: r.W, d: r.D, h: r.H, top: r.top });
  potG.position.set(-r.W / 2 + 0.12, 0, r.D / 2 + 0.28);
  FADERS[3].mats = fadeMats(shedG); FADERS[3].fade = 1;
  return r;
};
// Befestigungspunkte (Sockel) im Koordinatensystem des Schuppens: Ursprung in der Mitte am Boden, x nach rechts, z zur Tür.
// shedPt rechnet sie mit Position (GARD.shed.x, z) und Drehung (GARD.shed.rot in Grad, Standard 0) in die Welt um. Die Lichterkette
// (85h-strom.js) und der Wasserhahn (85i-bauen.js) fragen bei jedem Aufbau neu, damit sie dem Schuppen folgen, wenn er versetzt wird.
const shedSock = (k) => ({ kl: [-SHED.w / 2 - 0.12, SHED.h - 0.04, SHED.d / 2 + 0.34], kr: [SHED.w / 2 + 0.12, SHED.h - 0.04, SHED.d / 2 + 0.34], kb: [-SHED.w / 2, SHED.h, SHED.d / 2 + 0.34], hl: [-SHED.w / 2, SHED.h, -SHED.d / 2 - 0.1], hr: [SHED.w / 2, SHED.h, -SHED.d / 2 - 0.1], hn: [SHED.w / 2 - 0.8, 0.55, SHED.d / 2] })[k]; // hn: Wasserhahn an der Vorderwand rechts, unter der Werkzeugwand
const shedPt = (k) => { const [lx, ly, lz] = shedSock(k); return new THREE.Vector3(lx, ly, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), shedAngle()).add(new THREE.Vector3(SHED.x, 0, SHED.z)); };
let shedKey = '';
const shedTick = () => { const key = JSON.stringify(kitOf()); if (key === shedKey) return; shedKey = key; shedApply(); if (typeof placeProps === 'function') placeProps(); };
shedTick();

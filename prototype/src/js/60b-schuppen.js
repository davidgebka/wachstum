// ---------- Schuppen aus dem Baukasten: Bild ----------
// Jede Region hat ihre eigene Bauart (REG.shedStyle, Katalog SHEDSTIL in 28-schuppen.js): Gartenhaus, Rustico, Naya. Größe, Wand, Dachform, Eindeckung,
// Tür, Fenster und Farben aus GARD.shed.kit gelten in jeder Bauart. Dieselbe Funktion baut die Vorschau im Baukasten.
// Alle Maße in echten Metern. Die Tür zeigt nach +z (Süden), der Regenspeicher steht im Osten (+x).
const SHBC = STYLE.g('bauten'); // Farben der Schuppen im Stil-Paket (00d-stil-bauten.js)
const solarTex = (() => { const c = document.createElement('canvas'); c.width = 96; c.height = 64; const g = c.getContext('2d'); g.fillStyle = SHBC.texSolarGrund; g.fillRect(0, 0, 96, 64); g.strokeStyle = SHBC.texSolarGitter; g.lineWidth = 1.2; for (let x = 0; x <= 96; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke(); } for (let y = 0; y <= 64; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(96, y); g.stroke(); } return new THREE.CanvasTexture(c); })();
// Dachfläche: x läuft vom First (0) zur Traufe (L), y zeigt nach außen, z quer (Breite B). Die Eindeckung bestimmt das Relief.
const dachDecke = (T, M, L, B, cover, c) => {
  T.vor = M; const reihen = (d, n2) => { const n = Math.max(2, Math.round(L / d)), r = L / n; for (let i = 0; i < n; i++) { T.kasten(r * 1.06, 0.025, B, i % 2 ? c : c + '|0.9', (i + 0.5) * r, 0.04, 0, 0, 0, -0.05); if (n2) for (let k = 0; k * n2 < B; k++) T.kasten(r, 0.006, 0.014, c + '|0.72', (i + 0.5) * r, 0.056, Math.min(B / 2 - 0.02, -B / 2 + (k + (i % 2) / 2 + 0.25) * n2), 0, 0, -0.05); } };
  T.kasten(L, 0.05, B, c + '|0.86', L / 2, 0.01, 0);
  if (cover === 'ziegel') { const n = Math.round(B / 0.21), w = B / n; for (let k = 0; k < n; k++) T.rund(0.08, 0.092, L * 1.015, 6, k % 3 === 1 ? c + '|0.92' : c, L / 2, 0.028, -B / 2 + (k + 0.5) * w, 0, 0, Math.PI / 2); }
  else if (cover === 'kawara') { const n = Math.round(B / 0.27), w = B / n; for (let k = 0; k <= n; k++) { const z = -B / 2 + k * w; T.rund(0.032, 0.032, L, 6, c + '|0.82', L / 2, 0.045, z, 0, 0, Math.PI / 2); T.rund(0.05, 0.05, 0.035, 8, c + '|0.7', L, 0.045, z, 0, 0, Math.PI / 2); } for (let x = 0.3; x < L; x += 0.3) T.kasten(0.02, 0.012, B, c + '|0.92', x, 0.04, 0); }
  else if (cover === 'well') { const n = Math.round(B / 0.15), w = B / n; for (let k = 0; k < n; k++) T.rund(0.032, 0.032, L, 6, c, L / 2, 0.03, -B / 2 + (k + 0.5) * w, 0, 0, Math.PI / 2); }
  else if (cover === 'trapez') { const n = Math.round(B / 0.25), w = B / n; for (let k = 0; k < n; k++) T.kasten(L, 0.035, w * 0.42, c, L / 2, 0.045, -B / 2 + (k + 0.5) * w); }
  else if (cover === 'faser') reihen(0.55, 0.9); else if (cover === 'ardesia') reihen(0.26, 0.34); else if (cover === 'holz') reihen(0.2, 0.17); else reihen(0.21, 0.33); // Platten, Schiefer, Holz- und Bitumenschindeln
  T.vor = null;
};
// Regenkette (Kusari-doi) aus Kupferkelchen: vom Rinnenende tr zum Speicher; steht der Speicher frei, endet sie über einem Stein
const regenkette = (T, W, tr, rinne) => {
  const Tk = tankMass(), zz = 0.3, kx = Tk.frei ? tr[0] : W / 2 + Tk.off, zy = Tk.frei ? 0.02 : Tk.h + 0.03;
  if (Math.abs(tr[0] - kx) + Math.abs(tr[2] - zz) > 0.02) T.stab(tr, [kx, tr[1] - 0.04, zz], 0.035, rinne); for (let y = tr[1] - 0.14; y > zy; y -= 0.13) T.rund(0.05, 0.022, 0.08, 8, y % 0.26 > 0.13 ? FT.lehm : FT.bronze, kx, y, zz);
  T.stab([kx, tr[1], zz], [kx, zy, zz], 0.007, FT.dunkelholz, 4); if (Tk.frei) T.rund(0.2, 0.17, 0.08, 10, FT.schiefer, kx, 0.04, zz);
};
// Schneelage auf einer Dachfläche: unsichtbar, bis Schnee liegt (schneeTick, 63-wetter.js)
const dachSchnee = (G, M, L, B) => { const m = new THREE.Mesh(new THREE.BoxGeometry(L * 0.98, 0.07, B * 0.98), new THREE.MeshLambertMaterial({ color: FT.schnee })); m.applyMatrix4(M.clone().multiply(new THREE.Matrix4().makeTranslation(L / 2, 0.1, 0))); m.userData.own = 1; m.userData.schnee = 1; m.material.userData.schnee = 1; m.renderOrder = -1; m.visible = false; G.add(m); };
// Veranda (Engawa) am Haus: Dielen auf Steinen, Pfosten, Vordach, Schiebetüren an der Hauswand, Schrank für das Werkzeug. Hinten (-z) steht das Haus.
const engawaBuild = (G, kit, S) => {
  const W = S.w, D = S.d, T = bauTeile(G), solar = [], hx = (c) => (typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c), pY = 0.32, fz = D / 2, yE = S.h, yW = yE + 0.42;
  const holz = kit.col.wall || FT.bronze, dach = kit.col.roof || SHEDCOVER[kit.cover].c, tuer = kit.col.door, pf = kit.col.frame || FT.holz, stein = FT.schiefer, uz = 0.42, ue = 0.25;
  const glas = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matFarbe(FT.papier)); m.position.set(x, y, z); m.userData.own = 1; m.userData.winGlow = 1; G.add(m); };
  const n = Math.max(2, Math.round(W / 2)), px = (i) => -W / 2 + 0.08 + i * (W - 0.16) / n, V = veranda(), stufe = V ? V.stufen.map((z) => (V.z0 + V.z1) / 2 - z) : [0], frei = (x) => stufe.some((s) => Math.abs(s - x) < 0.62);
  // Dielen, Rahmen, Fundamentsteine, Trittsteine
  const nd = 9, b = D / nd; for (let i = 0; i < nd; i++) T.kasten(W, 0.05, b - 0.014, i % 3 === 1 ? holz + '|0.92' : holz, 0, pY - 0.025, -fz + (i + 0.5) * b);
  T.kasten(W, 0.1, 0.09, pf, 0, pY - 0.1, fz - 0.06); T.kasten(W - 0.1, 0.02, D - 0.1, FT.tinte, 0, 0.01, 0);
  for (let i = 0; i <= n; i++) { T.rund(0.12, 0.14, 0.1, 8, stein, px(i), 0.05, fz - 0.08); T.kasten(0.1, pY - 0.12, 0.1, pf, px(i), pY / 2, fz - 0.08); }
  stufe.forEach((x) => { T.geo(new THREE.DodecahedronGeometry(0.36, 0).scale(1.05, 0.25, 0.62), stein, x, pY / 2 - 0.08, fz + 0.24); T.kasten(0.62, 0.05, 0.36, stein + '|1.08', x, pY / 2 - 0.015, fz + 0.24); });
  // Pfosten, Balken, Sparren
  for (let i = 0; i <= n; i++) { if (i === 0 || i === n || !frei(px(i))) T.kasten(0.11, yE - pY, 0.11, pf, px(i), pY + (yE - pY) / 2, fz - 0.08); }
  T.kasten(W + 0.1, 0.13, 0.1, pf, 0, yE - 0.03, fz - 0.08); T.kasten(W, 0.1, 0.08, pf, 0, yW - 0.1, -fz + 0.05);
  // Vordach mit Rinne und Regenkette zum Speicher
  const lauf = D + uz, ang = Math.atan2(yW - yE, D), L = lauf / Math.cos(ang), B = W + 2 * ue, M = new THREE.Matrix4().compose(new THREE.Vector3(0, yW + 0.04, -fz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, -ang, 'YXZ')), new THREE.Vector3(1, 1, 1));
  T.vor = M; for (let i = 0; i <= n * 2; i++) T.kasten(L, 0.07, 0.06, pf, L / 2, -0.06, -W / 2 + 0.05 + i * (W - 0.1) / (n * 2)); T.vor = null; dachDecke(T, M, L, B, kit.cover, dach); dachSchnee(G, M, L, B);
  T.vor = M; [-1, 1].forEach((s) => T.kasten(L, 0.12, 0.035, pf, L / 2, -0.01, s * B / 2)); T.vor = null;
  const yT = yW + 0.04 - lauf * Math.tan(ang), rz = fz + uz + 0.04; T.rund(0.055, 0.055, B + 0.1, 8, FT.holz, 0, yT - 0.03, rz, 0, 0, Math.PI / 2); regenkette(T, W, [B / 2 + 0.05, yT - 0.03, rz], FT.holz);
  for (let q = 0; q < kit.solar; q++) { const al = matFarbe(hx(SHBC.alu)), m = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 0.78), [al, al, new THREE.MeshLambertMaterial({ color: SHBC.solarPlatte, map: solarTex }), al, al, al]); m.applyMatrix4(M.clone().multiply(new THREE.Matrix4().makeTranslation(L * 0.52, 0.12, (q - (kit.solar - 1) / 2) * 0.92))); m.userData.own = 1; G.add(m); solar.push(m); }
  // Schiebetüren an der Hauswand: Papier (Shoji) oder Holzläden (Amado), einer steht offen
  const tb = Math.min(W - 2.3, 5.2), th = 1.78, np = Math.max(2, Math.round(tb / 0.9)), tw = tb / np, tx = Math.min(0.45, (W - tb) / 2 - 0.2), zt = -fz + 0.05;
  T.kasten(tb + 0.14, 0.09, 0.12, pf, tx, pY + th + 0.05, zt); T.kasten(tb + 0.14, 0.04, 0.12, pf, tx, pY + 0.02, zt); T.kasten(tb, th, 0.02, FT.tinte, tx, pY + th / 2, zt - 0.05);
  for (let i = 0; i < np; i++) { const offen = i === 1, x = tx - tb / 2 + (i + 0.5 - (offen ? 0.72 : 0)) * tw, z = zt + (i % 2 ? 0.03 : 0), y = pY + 0.04;
    if (kit.door === 'doppel') { if (offen) glas(tw, th, 0.014, tx - tb / 2 + 1.5 * tw, y + th / 2, zt - 0.03); /* hinter dem offenen Laden das Papierfenster */ T.kasten(tw, th, 0.03, tuer, x, y + th / 2, z); [0.15, 0.5, 0.85].forEach((f) => T.kasten(tw, 0.06, 0.04, tuer + '|0.78', x, y + th * f, z)); for (let q = 1; q < 5; q++) T.kasten(0.012, th, 0.034, tuer + '|0.7', x - tw / 2 + q * tw / 5, y + th / 2, z); continue; }
    T.kasten(tw, th * 0.24, 0.03, tuer, x, y + th * 0.12, z); glas(tw - 0.04, th * 0.76, 0.014, x, y + th * 0.62, z);
    [-1, 1].forEach((s) => T.kasten(0.045, th, 0.036, tuer, x + s * (tw / 2 - 0.022), y + th / 2, z)); [-1 / 6, 1 / 6].forEach((s) => T.kasten(0.014, th * 0.76, 0.03, tuer, x + s * tw, y + th * 0.62, z)); [0.24, 0.43, 0.62, 0.81, 0.985].forEach((f) => T.kasten(tw, f > 0.9 || f < 0.3 ? 0.045 : 0.014, 0.03, tuer, x, y + th * f, z)); }
  // Werkzeugschrank am linken Ende
  { const cx = -W / 2 + 0.45, cz = -fz + 0.35, ch = 1.62; T.kasten(0.8, ch, 0.55, holz + '|0.86', cx, pY + ch / 2, cz); T.kasten(0.88, 0.05, 0.63, pf, cx, pY + ch + 0.02, cz); [-1, 1].forEach((s) => { T.kasten(0.37, ch - 0.12, 0.03, tuer, cx + s * 0.19, pY + ch / 2, cz + 0.285); T.kasten(0.03, 0.12, 0.03, FT.tinte, cx + s * 0.05, pY + ch * 0.52, cz + 0.31); }); }
  // Geländer: an den Seiten oder rundum, mit Lücken an den Trittsteinen
  const gel = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(l / 0.3)); T.stab([ax, pY + 0.68, az], [bx, pY + 0.68, bz], 0.035, pf); T.stab([ax, pY + 0.16, az], [bx, pY + 0.16, bz], 0.022, pf); for (let i = 0; i <= m; i++) T.kasten(0.03, 0.66, 0.03, pf, ax + (bx - ax) * i / m, pY + 0.34, az + (bz - az) * i / m); };
  if (kit.win !== 'kein') [-1, 1].forEach((s) => gel(s * (W / 2 - 0.05), s < 0 ? -fz + 0.7 : -fz + 0.1, s * (W / 2 - 0.05), fz - 0.08));
  if (kit.win === 'gross') { const gr = [-W / 2 + 0.05].concat(stufe.slice().sort((a, c) => a - c).flatMap((s) => [s - 0.55, s + 0.55]), [W / 2 - 0.05]); for (let i = 0; i < gr.length; i += 2) if (gr[i + 1] - gr[i] > 0.25) gel(gr[i], fz - 0.08, gr[i + 1], fz - 0.08); }
  T.fertig(); G.userData.top = yW + 0.1; G.userData.solar = solar; return { W, D, H: yE, top: yW + 0.1 };
};
// Werkzeugkiste: Bretter, Beschläge, leicht schräger Deckel
const kisteBuild = (G) => {
  // Rot gestrichen, Deckel offen, Werkzeug schaut heraus: Sie ist der Zugang zum Bauen und soll auffallen
  const { w: W, d: D, h: H } = KISTE, T = bauTeile(G), holz = FT.zinnober, dunkel = FT.dunkelholz;
  T.kasten(W, H - 0.1, D, holz, 0, 0.05 + (H - 0.1) / 2, 0); T.kasten(W - 0.12, 0.02, D - 0.12, FT.tinte, 0, H - 0.045, 0); for (let i = 1; i < 4; i++) T.kasten(W + 0.012, 0.014, D + 0.012, holz + '|0.72', 0, 0.05 + i * (H - 0.1) / 4, 0);
  [-1, 1].forEach((s) => { T.kasten(0.07, H - 0.04, D + 0.03, dunkel, s * (W / 2 - 0.12), H / 2, 0); T.kasten(0.12, 0.06, D * 0.9, dunkel, s * W * 0.36, 0.03, 0); });
  { const a = 1.95, lz = -D / 2 - 0.02, u = (v) => [0, H + Math.sin(a) * v, lz + Math.cos(a) * v]; T.kasten(W + 0.06, 0.05, D, holz, ...u(D / 2), -a); T.kasten(W - 0.16, 0.052, 0.05, FT.papier, ...u(D * 0.72), -a); } // Deckel, nach hinten gelehnt
  T.kasten(0.3, 0.2, 0.02, FT.papier, 0, H * 0.55, D / 2 + 0.02); T.kasten(0.035, 0.13, 0.025, FT.tinte, 0, H * 0.53, D / 2 + 0.025); T.kasten(0.13, 0.05, 0.025, FT.tinte, 0, H * 0.53 + 0.07, D / 2 + 0.025); // Schild mit Hammer
  T.stab([-0.34, H - 0.1, 0], [-0.5, H + 0.62, -0.06], 0.02, FT.holz); T.kasten(0.17, 0.035, 0.035, FT.holz, -0.505, H + 0.63, -0.06, 0, 0, 0.2); T.stab([-0.08, H - 0.1, -0.05], [-0.02, H + 0.5, -0.1], 0.02, FT.ocker); T.kasten(0.2, 0.09, 0.07, FT.schiefer, -0.02, H + 0.5, -0.1, 0, 0, -0.1);
  T.stab([0.2, H - 0.1, 0.05], [0.3, H + 0.3, 0.02], 0.018, FT.ocker); T.rund(0.07, 0.07, 0.16, 10, FT.maigruen, 0.4, H, 0.05, Math.PI / 2, 0, 0.3);
  T.fertig(); G.userData.top = H + 0.04; G.userData.solar = []; return { W, D, H, top: H + 0.04 };
};
// Hinter der Tür: Werkbank mit Töpfen und Saatgut, Regal mit Gläsern, Werkzeug an den Seiten, Erdsack. f = Höhe des Bodens
const innenRaum = (T, W, D, f, H) => {
  const zr = -D / 2 + 0.1, bw = W - 0.24, yb = f + 0.78, bt = Math.min(0.45, D * 0.32);
  T.kasten(W - 0.2, 0.02, D - 0.2, FT.lehm + '|1.2', 0, f, 0); T.kasten(W - 0.19, H - 0.1, 0.02, FT.papier + '|1.25', 0, f + (H - 0.1) / 2, zr + 0.005); [-1, 1].forEach((s) => T.kasten(0.02, H - 0.1, D - 0.2, FT.papier + '|1.25', s * (W / 2 - 0.1), f + (H - 0.1) / 2, 0)); // hell gestrichen, sonst sieht man im Schatten nichts
  T.kasten(bw, 0.06, bt, FT.holz, 0, yb, zr + bt / 2); [-1, 1].forEach((s) => T.kasten(0.07, yb - f, bt - 0.05, FT.dunkelholz, s * (bw / 2 - 0.06), (yb + f) / 2, zr + bt / 2)); T.kasten(bw - 0.1, 0.04, bt - 0.08, FT.dunkelholz, 0, f + 0.25, zr + bt / 2);
  [[-0.4, 0.09, FT.zinnober], [-0.27, 0.065, FT.lehm], [-0.13, 0.09, FT.zinnober], [0.4, 0.09, FT.lehm]].forEach(([a, r, c], i) => { const x = a * bw, z = zr + bt * 0.55; T.rund(r, r * 0.75, r * 1.7, 10, c, x, yb + 0.03 + r * 0.85, z); if (i !== 1) T.geo(new THREE.IcosahedronGeometry(r * 1.25, 0), i ? FT.maigruen : FT.blattgruen, x, yb + 0.05 + r * 2.5, z); });
  [FT.ocker, FT.papier, FT.maigruen, FT.zinnober].forEach((c, i) => T.kasten(0.085, 0.14, 0.015, c, bw * 0.04 + i * 0.1, yb + 0.095, zr + bt * 0.6, -0.25)); // Saatguttüten
  const ys = f + 1.24; T.kasten(bw, 0.035, 0.18, FT.dunkelholz, 0, ys, zr + 0.1); [FT.meer, FT.ocker, FT.papier, FT.zinnober, FT.meer].forEach((c, i) => T.rund(0.045, 0.045, 0.11, 8, c, (i - 2) * bw * 0.19, ys + 0.075, zr + 0.1)); // Gläser im Regal
  [-1, 1].forEach((s) => { const x = s * (W / 2 - 0.13), sp = s > 0; [0.02, 0.3].forEach((v, i) => { const z = v, l = 1.15 - i * 0.12; T.stab([x, f + 0.14, z], [x, f + 0.14 + l, z], 0.017, FT.bronze); if ((i === 0) === sp) T.kasten(0.02, 0.27, 0.18, FT.schiefer, x, f + 0.24, z); else { T.kasten(0.03, 0.035, 0.27, FT.schiefer, x, f + 0.16 + l, z); [-2, -1, 0, 1, 2].forEach((q) => T.kasten(0.014, 0.08, 0.014, FT.schiefer, x, f + 0.21 + l, z + q * 0.058)); } }); T.kasten(0.03, 0.05, 0.5, FT.dunkelholz, s * (W / 2 - 0.105), f + 1.0, 0.16); }); // Werkzeug an beiden Seitenwänden, damit man es von links und rechts sieht
  T.geo(new THREE.DodecahedronGeometry(0.17, 0).scale(1, 1.25, 0.7), FT.ocker, -bw * 0.3, f + 0.45, zr + bt * 0.55); T.kasten(0.32, 0.18, 0.26, FT.lehm, bw * 0.3, f + 0.36, zr + bt * 0.55);
};
// ---------- Türen, die sich bewegen: Schuppen und Glashaus ----------
// Reines Bild. Ein Blatt dreht sich um seine Angel (dreh, Bogenmaß) oder schiebt sich zur Seite (schieb, m); auf = 0 zu bis 1 offen.
const tuerSetz = (L, auf) => (L || []).forEach((g) => { const t = g.userData.tuer; if (t.dreh) g.rotation.y = t.dreh * auf; if (t.schieb) g.position.x = t.x + t.schieb * auf; });
const hofT = { g: null }, TUERST = { hof: 0, shed: 0 };
const tuerTick = (dt) => {
  const F = freiWx(), tx = WX.tmax[dI(st.day)], trocken = !F.rain && !F.snow && !eveOn, nah = (x, z, r) => [FIG].concat(DOG.m.visible ? [DOG] : [], CAT.m.visible ? [CAT] : []).some((o) => Math.hypot(o.x - x, o.z - z) < r), zu = (k, L, soll) => { const v = TUERST[k] || 0; if (Math.abs(v - soll) < 0.002 && L[0] && L[0].userData.auf === v) return; TUERST[k] = Math.abs(v - soll) < 0.01 || REDUCE ? soll : v + (soll - v) * Math.min(1, dt * 4); tuerSetz(L, TUERST[k]); if (L[0]) L[0].userData.auf = TUERST[k]; };
  nutzTore(zu, nah);
  if (hofT.g) zu('hof', [hofT.g], nah(hofTuer(), hofZ(), 1.15) || (trocken && tx >= 13 && dunkelK() === 0) ? 1 : 0); // Glashaus: offen, wenn jemand hindurchgeht oder zum Lüften an warmen Tagen
  const L = shedBody.userData.tueren; if (L && L.length && shedBody.visible) { const t = L[0].userData.tuer, [px, pz] = shedW(t.x, SHED.d / 2 + 0.3); zu('shed', L, nah(px, pz, 1) || (trocken && tx >= 8) ? 1 : 0); }
};
const shedBuild = (G, kit, fein) => {
  teileWeg(G); G.scale.setScalar(fein || 1); if (stilOf(kit) === 'engawa') return engawaBuild(G, kit, shedDim(kit)); if (stilOf(kit) === 'kiste') return kisteBuild(G); if (stilOf(kit) === 'xacalli') return xacalliBuild(G, kit, shedDim(kit));
  const S = shedDim(kit), W = S.w, D = S.d, H = S.h, stil = stilOf(kit), T = bauTeile(G), solar = [], fz = D / 2;
  const rust = stil === 'rustico', naya = stil === 'naya', holzTon = FT.bronze;
  const hx = (c) => (typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c), wand = kit.col.wall || hx({ holz: SHBC.wandHolz, blech: SHBC.wandBlech, stein: SHBC.wandPutz }[kit.wall]), dach = kit.col.roof || SHEDCOVER[kit.cover].c, rahmen = kit.col.frame, tuer = kit.col.door;
  const y0 = naya ? 0.14 : 0, stein = FT.schiefer, balken = naya ? FT.dunkelholz : FT.creme;
  const glas = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matFarbe(hx(SHBC.glas))); m.position.set(x, y, z); m.userData.own = 1; m.userData.winGlow = 1; G.add(m); };
  // ---- Wände ----
  const relief = (h0, h1, art, c) => { // Fugen und Rippen rund um den Baukörper zwischen den Höhen h0 und h1
    const h = h1 - h0, m = y0 + (h0 + h1) / 2;
    if (art === 'waagrecht') for (let y = h0 + 0.17; y < h1 - 0.03; y += 0.17) T.kasten(W + 0.014, 0.02, D + 0.014, c + '|0.72', 0, y0 + y, 0);
    if (art === 'senkrecht') { const n = Math.round(W / 0.2), k = Math.round(D / 0.2); for (let i = 1; i < n; i++) T.kasten(0.022, h, D + 0.014, c + '|0.74', -W / 2 + i * W / n, m, 0); for (let i = 1; i < k; i++) T.kasten(W + 0.014, h, 0.022, c + '|0.74', 0, m, -D / 2 + i * D / k); }
    if (art === 'rippen') { const n = Math.round(W / 0.17), k = Math.round(D / 0.17); for (let i = 0; i < n; i++) T.kasten(0.07, h, D + 0.03, c + '|0.92', -W / 2 + (i + 0.5) * W / n, m, 0); for (let i = 0; i < k; i++) T.kasten(W + 0.03, h, 0.07, c + '|0.92', 0, m, -D / 2 + (i + 0.5) * D / k); }
    if (art === 'steine') { let r = 0; for (let y = h0 + 0.26; y < h1 - 0.03; y += 0.26) { T.kasten(W + 0.012, 0.016, D + 0.012, c + '|0.82', 0, y0 + y, 0); for (let x = -W / 2 + 0.3 + (r++ % 2) * 0.28; x < W / 2 - 0.1; x += 0.56) T.kasten(0.016, 0.25, D + 0.012, c + '|0.82', x, y0 + y - 0.13, 0); } }
  };
  // Der Baukörper ist hohl und hat an der Tür ein Loch: Was über die ganze Breite oder Tiefe geht, wird in Rückwand, Seiten und Vorderwand zerlegt.
  const dop = kit.door === 'doppel', tb = dop ? Math.min(1.55, W - 0.75) : 0.95, th = Math.min(1.76, H - 0.17), tx = dop ? -W * 0.06 : -W * 0.18, zt = fz + 0.03, tm = y0 + th / 2 + 0.02;
  const b2 = Math.max(tb, 1.3), xx = Math.max(-W / 2 + b2 / 2 + 0.12, tx), loch = naya ? [xx + 0.03, xx + b2 / 2 - 0.02, y0 + th] : [tx - tb / 2 + 0.02, tx + tb / 2 - 0.02, y0 + th], voll = T.kasten;
  const vornStueck = (x0, x1, h, d, c, y, z) => { const [a, b, o] = loch, u = y - h / 2, v = y + h / 2, teil = (p, q, r, s) => { if (q - p > 0.004 && s - r > 0.004) voll(q - p, s - r, d, c, (p + q) / 2, (r + s) / 2, z); }; if (x1 <= a || x0 >= b || u >= o) return teil(x0, x1, u, v); teil(x0, Math.max(x0, a), u, v); teil(Math.min(x1, b), x1, u, v); teil(Math.max(x0, a), Math.min(x1, b), o, v); };
  T.kasten = (w, h, d, c, x, y, z, ...r) => { const quer = w > W * 0.95, tief = d > D * 0.95, t = 0.09; if (r.length || (!quer && !tief) || y + h / 2 < y0 + 0.13) return voll(w, h, d, c, x, y, z, ...r);
    if (tief) { voll(w, h, t, c, x, y, z - d / 2 + t / 2); vornStueck(x - w / 2, x + w / 2, h, t, c, y, z + d / 2 - t / 2); }
    if (quer) { const l = tief ? d - 2 * t : d; [-1, 1].forEach((s) => voll(t, h, l, c, x + s * (w / 2 - t / 2), y, z)); } };
  T.kasten(W, H, D, wand, 0, y0 + H / 2, 0);
  if (rust) { // Bruchstein mit Putz: Sockel, Ecksteine und Stellen, an denen der Putz fehlt
    T.kasten(W + 0.1, 0.3, D + 0.1, stein, 0, 0.15, 0); const rnd = kroneRnd(41);
    for (let q = 0; 0.3 + q * 0.23 < H - 0.05; q++) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], e) => { const lang = (q + e) % 2, a = lang ? 0.42 : 0.24, b = lang ? 0.24 : 0.42, hh = Math.min(0.21, H - 0.3 - q * 0.23); T.kasten(a, hh, b, (q + e) % 3 ? FT.sand : FT.sand + '|0.86', sx * (W / 2 + 0.02 - a / 2), 0.3 + q * 0.23 + hh / 2, sz * (D / 2 + 0.02 - b / 2)); });
    const fleck = (x, y, z, quer) => { for (let i = 0; i < 5; i++) { const w = 0.16 + rnd() * 0.14, u = (i % 3 - 1) * 0.24 + rnd() * 0.05, v = Math.floor(i / 3) * 0.13; T.kasten(quer ? 0.02 : w, 0.115, quer ? w : 0.02, i % 2 ? FT.sand : FT.schiefer, x + (quer ? 0 : u), y + v, z + (quer ? u : 0)); } };
    fleck(W * 0.27, 0.55, fz + 0.004); fleck(W * 0.1, H - 0.3, -fz - 0.004); fleck(-W * 0.2, 0.7, -fz - 0.004); fleck(-W / 2 - 0.004, 0.8, D * 0.12, 1);
    T.kasten(W + 0.12, 0.05, D + 0.12, FT.sand + '|0.9', 0, H - 0.02, 0); // Traufgesims
  } else if (naya) { // Naya: Zedernschalung unten, Putz oben, sichtbares Fachwerk, Steg vor der Tür
    const hU = H * 0.5; if (kit.wall === 'holz') { relief(0, hU, 'senkrecht', wand); T.kasten(W + 0.012, H - hU, D + 0.012, rahmen, 0, y0 + hU + (H - hU) / 2, 0); } else relief(0, H, kit.wall === 'blech' ? 'rippen' : 'steine', wand);
    [[-1, -1], [1, -1], [-1, 1], [1, 1], [0.34, 1], [0, -1]].forEach(([sx, sz]) => T.kasten(0.13, H + 0.02, 0.13, balken, sx * W / 2, y0 + H / 2, sz * D / 2)); [-1, 1].forEach((sx) => T.kasten(0.13, H, 0.13, balken, sx * W / 2, y0 + H / 2, 0));
    [0.03, hU, H - 0.05].forEach((y) => T.kasten(W + 0.09, 0.09, D + 0.09, balken, 0, y0 + y, 0));
    T.kasten(W + 0.3, 0.06, D + 0.3, FT.holz, 0, y0 - 0.03, 0); for (let i = 0; i < 4; i++) T.kasten(W + 0.1, 0.045, 0.115, i % 2 ? FT.bronze : FT.bronze + '|0.9', 0, y0 - 0.025, fz + 0.2 + i * 0.125);
    [-1, 0, 1].forEach((sx) => { T.rund(0.09, 0.1, 0.1, 8, stein, sx * W * 0.44, 0.04, fz + 0.55); T.rund(0.09, 0.1, 0.1, 8, stein, sx * W * 0.44, 0.04, -fz - 0.05); });
  } else { // Gartenhaus: Bretter mit Schattenfuge, helle Eckleisten, Sockel
    relief(0.1, H, { holz: 'waagrecht', blech: 'rippen', stein: 'steine' }[kit.wall], wand); T.kasten(W + 0.12, 0.12, D + 0.12, stein, 0, 0.06, 0);
    if (kit.wall !== 'stein') [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => T.kasten(0.13, H - 0.1, 0.13, rahmen, sx * (W / 2 - 0.03), 0.1 + (H - 0.1) / 2, sz * (D / 2 - 0.03)));
    T.kasten(0.95, 0.08, 0.34, stein + '|1.1', kit.door === 'doppel' ? -W * 0.06 : -W * 0.18, 0.04, fz + 0.2);
  }
  // ---- Tür ----
  T.kasten = voll; innenRaum(T, W, D, y0 + (naya ? 0.02 : rust ? 0.05 : 0.13), H);
  const TL = [], blatt = (ax, m) => { const g = new THREE.Group(), Q = bauTeile(g, new THREE.Matrix4().makeTranslation(-ax, 0, -zt)); g.position.set(ax, 0, zt); g.userData.tuer = { ...m, x: ax }; G.add(g); TL.push([g, Q]); return Q; }; // Türblatt mit eigener Angel
  if (naya) { // Schiebetüren mit Gitter, die rechte läuft hinter die linke
    T.kasten(b2 + 0.12, 0.08, 0.09, balken, xx, y0 + th + 0.05, zt); T.kasten(b2 + 0.12, 0.04, 0.09, balken, xx, y0 + 0.02, zt);
    [-1, 1].forEach((s) => { const px = xx + s * b2 / 4, pz = zt + (s > 0 ? 0.022 : 0), w = b2 / 2 + 0.02, Q = s > 0 ? blatt(px, { schieb: -b2 / 2 }) : T; Q.kasten(w, th * 0.36, 0.03, tuer, px, y0 + 0.04 + th * 0.18, pz); glas(w - 0.06, th * 0.6, 0.015, px, y0 + 0.04 + th * 0.67, pz); if (s > 0) { const m = G.children[G.children.length - 1], g = TL[0][0]; m.position.x -= px; m.position.z -= zt; g.add(m); }
      [-1, 0, 1].forEach((q) => Q.kasten(q ? 0.05 : 0.022, th * 0.62, 0.035, tuer + '|0.85', px + q * (w / 2 - 0.025), y0 + 0.04 + th * 0.67, pz)); [0.37, 0.52, 0.67, 0.82, 0.97].forEach((f) => Q.kasten(w, f > 0.9 || f < 0.4 ? 0.05 : 0.02, 0.035, tuer + '|0.85', px, y0 + 0.04 + th * f, pz)); });
  } else {
    const fl = (dop ? [-1, 1] : [-1]).map((s) => ({ s, b: dop ? tb / 2 : tb, m: dop ? tx + s * tb / 4 : tx, Q: blatt(tx + s * tb / 2, { dreh: s * 1.5 }) }));
    fl.forEach(({ b, m, Q }) => { Q.kasten(b - 0.006, th, 0.04, tuer, m, tm, zt - 0.01); const nb = Math.round(b / 0.16); for (let i = 1; i < nb; i++) Q.kasten(0.014, th - 0.03, 0.045, tuer + '|0.74', m - b / 2 + i * b / nb, tm, zt - 0.008); });
    if (rust) { T.kasten(tb + 0.5, 0.2, 0.09, FT.sand, tx, th + 0.12, zt - 0.01); for (let q = 0; q * 0.29 < th; q++) [-1, 1].forEach((s) => T.kasten(q % 2 ? 0.24 : 0.16, 0.27, 0.07, q % 2 ? FT.sand : FT.sand + '|0.88', tx + s * (tb / 2 + (q % 2 ? 0.12 : 0.08)), q * 0.29 + 0.14, zt - 0.015)); T.kasten(tb + 0.3, 0.07, 0.42, FT.schiefer, tx, 0.035, fz + 0.2);
      [0.3, th - 0.32].forEach((y) => fl.forEach(({ s, Q }) => Q.kasten(tb * (dop ? 0.36 : 0.72), 0.045, 0.02, FT.kohle, tx + s * tb * (dop ? 0.3 : 0.12), y, zt + 0.018))); // Beschläge
    } else { [-1, 1].forEach((s) => T.kasten(0.09, th + 0.03, 0.06, rahmen, tx + s * (tb / 2 + 0.045), tm, zt)); T.kasten(tb + 0.3, 0.11, 0.07, rahmen, tx, th + 0.07, zt);
      fl.forEach(({ s, b, m, Q }) => { [0.28, th - 0.25].forEach((y) => Q.kasten(b - 0.1, 0.1, 0.03, rahmen, m, y, zt + 0.02)); const dy = th - 0.63, L = Math.hypot(b - 0.18, dy); Q.kasten(0.09, L, 0.028, rahmen, m, 0.02 + th / 2, zt + 0.02, 0, 0, (s > 0 ? 1 : -1) * Math.atan2(b - 0.18, dy)); }); /* Druckstrebe: unten am Scharnier, oben zur Öffnung */ }
    fl[fl.length - 1].Q.rund(0.028, 0.028, 0.05, 8, FT.kohle, tx + (dop ? 0.09 : tb * 0.38), th * 0.55, zt + 0.045, Math.PI / 2);
  }
  // ---- Fenster nach Osten, über dem Regenspeicher ----
  if (kit.win !== 'kein') { const gr = kit.win === 'gross', fh = gr ? 0.72 : 0.5, fb = Math.min(gr ? 0.72 : 0.5, D * 0.3), wz = -D * 0.22, wy = y0 + H - 0.24 - fh / 2, ex = W / 2;
    glas(0.03, fh, fb, ex + 0.015, wy, wz);
    if (naya) { [-1, 1].forEach((s) => { T.kasten(0.06, 0.06, fb + 0.12, balken, ex + 0.03, wy + s * (fh / 2 + 0.03), wz); T.kasten(0.06, fh, 0.06, balken, ex + 0.03, wy, wz + s * (fb / 2 + 0.03)); }); const n = gr ? 8 : 6; for (let i = 1; i < n; i++) T.kasten(0.03, fh, 0.028, balken, ex + 0.045, wy, wz - fb / 2 + i * fb / n); T.kasten(0.34, 0.03, fb + 0.3, dach, ex + 0.17, wy + fh / 2 + 0.12, wz, 0, 0, -0.35); }
    else {
      [-1, 1].forEach((s) => { T.kasten(0.06, 0.06, fb + 0.12, rahmen, ex + 0.025, wy + s * (fh / 2 + 0.03), wz); T.kasten(0.06, fh, 0.06, rahmen, ex + 0.025, wy, wz + s * (fb / 2 + 0.03)); }); T.kasten(0.045, 0.025, fb, rahmen, ex + 0.025, wy, wz); T.kasten(0.045, fh, 0.025, rahmen, ex + 0.025, wy, wz);
      if (rust) [-1, 1].forEach((s) => { const b = Math.min(fb / 2, 0.36), z = wz + s * (fb / 2 + 0.08 + b / 2); T.kasten(0.035, fh + 0.08, b, tuer, ex + 0.03, wy, z); for (let y = -fh / 2 + 0.06; y < fh / 2; y += 0.085) T.kasten(0.03, 0.03, b - 0.07, tuer + '|0.72', ex + 0.042, wy + y, z, 0, 0, 0.5); }); // Klappläden mit Lamellen
      if (rust) T.kasten(0.16, 0.06, fb + 0.2, FT.schiefer, ex + 0.06, wy - fh / 2 - 0.08, wz);
      else { T.kasten(0.2, 0.15, fb + 0.1, FT.holz, ex + 0.13, wy - fh / 2 - 0.13, wz); for (let i = 0; i < 7; i++) { const z = wz - fb / 2 + (i + 0.5) * fb / 7; T.geo(new THREE.IcosahedronGeometry(0.075, 0), i % 2 ? FT.waldgruen : FT.blattgruen, ex + 0.13 + (i % 2) * 0.03, wy - fh / 2 - 0.03, z, i, i * 2, 0); if (i % 2 === 0) T.geo(new THREE.IcosahedronGeometry(0.042, 0), i % 4 ? FT.altrosa : FT.zinnober, ex + 0.16, wy - fh / 2 + 0.035, z); } } // Blumenkasten
    } }
  // ---- Dach ---- ue, uz = Überstand seitlich und vorn; steig = Firsthöhe je Meter Breite
  const F = rust ? { ue: 0.2, uz: 0.16, steig: STEIG.rustico } : naya ? { ue: 0.62, uz: 0.5, steig: STEIG.naya } : { ue: 0.32, uz: 0.3, steig: STEIG.gartenhaus }, oy = y0 + H, Mx = (x, y, z, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1));
  const modul = (M, x, z, kipp) => { const al = matFarbe(hx(SHBC.alu)), m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.62), [al, al, new THREE.MeshLambertMaterial({ color: SHBC.solarPlatte, map: solarTex }), al, al, al]); m.applyMatrix4(M.clone().multiply(Mx(x, kipp ? 0.24 : 0.12, z, 0, kipp || 0))); m.userData.own = 1; G.add(m); solar.push(m); };
  const rinne = rust || naya ? FT.holz : FT.schiefer; let top, trx, tr_y, trz = 0.3; // Traufe, an der das Wasser abläuft
  if (kit.roof === 'sattel') {
    const a = W / 2 + F.ue, r = F.steig * W * a / (W / 2), L = Math.hypot(a, r) + 0.03, ang = Math.atan2(r, a), B = D + 2 * F.uz, yE = oy - F.ue * Math.tan(ang), yF = yE + r;
    const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-W / 2, 0), new THREE.Vector2(W / 2, 0), new THREE.Vector2(0, yF - oy)]), { depth: D, bevelEnabled: false }); T.geo(g, naya && kit.wall === 'holz' ? rahmen : wand, 0, oy, -D / 2);
    [1, -1].forEach((s) => { dachDecke(T, Mx(0, yF, 0, s > 0 ? 0 : Math.PI, -ang), L, B, kit.cover, dach); dachSchnee(G, Mx(0, yF, 0, s > 0 ? 0 : Math.PI, -ang), L, B);
      if (!rust) [-1, 1].forEach((q) => T.kasten(L, 0.13, 0.035, naya ? balken : rahmen, s * a / 2, (yE + yF) / 2 - 0.02, q * B / 2, 0, 0, -s * ang)); // Ortgang
      T.rund(0.055, 0.055, B, 8, rinne, s * (a + 0.05), yE - 0.02, 0, Math.PI / 2); });
    if (naya) { T.kasten(0.2, 0.12, B + 0.04, dach + '|0.8', 0, yF + 0.07, 0); T.rund(0.07, 0.07, B + 0.1, 8, dach + '|0.65', 0, yF + 0.15, 0, Math.PI / 2); [-1, 1].forEach((q) => T.kasten(0.26, 0.24, 0.06, dach + '|0.6', 0, yF + 0.12, q * (B / 2 + 0.05))); [-1, 1].forEach((q) => T.kasten(0.12, yF - oy - 0.05, 0.05, balken, 0, oy + (yF - oy) / 2, q * (D / 2 + 0.02))); }
    else if (rust) for (let z = -B / 2 + 0.2; z < B / 2; z += 0.38) T.rund(0.095, 0.11, 0.42, 7, dach + '|0.94', 0, yF + 0.03, z, Math.PI / 2);
    else { T.kasten(0.16, 0.07, B + 0.02, dach + '|0.78', 0, yF + 0.05, 0); [-1, 1].forEach((q) => T.rund(0.11, 0.11, 0.05, 12, rahmen, 0, oy + (yF - oy) * 0.4, q * (D / 2 + 0.012), Math.PI / 2)); } // Giebelauge
    for (let q = 0; q < kit.solar; q++) { const s = (q % 2 ? -1 : 1) * (GARD.shed.rot === 90 || GARD.shed.rot === 180 ? -1 : 1), k = Math.floor(q / 2), n = q % 2 ? Math.floor(kit.solar / 2) : Math.ceil(kit.solar / 2); modul(Mx(0, yF, 0, s > 0 ? 0 : Math.PI, -ang), L * 0.5, (k - (n - 1) / 2) * 0.72); }
    top = yF + (naya ? 0.2 : 0.09); trx = a + 0.05; tr_y = yE - 0.02;
  } else {
    const flach = kit.roof === 'flach', hi = flach ? 0.09 : 0.3 * D * (rust ? 0.75 : 1) + 0.05, uz = flach ? 0.12 : F.uz, ux = flach ? 0.12 : Math.min(F.ue, 0.4), lauf = D + 2 * uz, stg = hi / D, ang = Math.atan(stg), yF = oy + hi + uz * stg, L = Math.hypot(lauf, lauf * stg), M = Mx(0, yF + 0.02, -D / 2 - uz, -Math.PI / 2, -ang), B = W + 2 * ux;
    const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(D / 2, hi), new THREE.Vector2(-D / 2, 0.005)]), { depth: W, bevelEnabled: false }); g.rotateY(Math.PI / 2); T.geo(g, naya && kit.wall === 'holz' ? rahmen : wand, -W / 2, oy, 0);
    dachDecke(T, M, L, B, kit.cover, dach); dachSchnee(G, M, L, B); [-1, 1].forEach((s) => { T.vor = M; T.kasten(L, 0.12, 0.035, naya ? balken : rust ? FT.sand : rahmen, L / 2, -0.01, s * B / 2); T.vor = null; });
    const yT = yF - lauf * stg; T.rund(0.055, 0.055, B, 8, rinne, 0, yT - 0.02, D / 2 + uz + 0.05, 0, 0, Math.PI / 2);
    for (let q = 0; q < kit.solar; q++) modul(M.clone().multiply(Mx(L * 0.5, 0, 0, 0, flach ? ang - PVFLACH : 0)).multiply(Mx(0, 0, 0, Math.PI / 2, 0)), Math.max(-W / 2 + 0.4, Math.min(W / 2 - 0.4, (q - (kit.solar - 1) / 2) * 0.86)), 0, 0);
    top = yF + 0.08; trx = W / 2 + 0.06; tr_y = yT - 0.02; trz = D / 2 + uz + 0.05;
  }
  // ---- Fallrohr zum Speicher (Japan: Regenkette aus Kupferkelchen); steht der Speicher frei, geht es in die Erde ----
  const Tk = tankMass(), zx = Tk.frei ? W / 2 + 0.3 : W / 2 + Tk.off, zy = Tk.frei ? 0.02 : Tk.h + 0.03, zz = 0.3;
  if (naya) regenkette(T, W, [trx, tr_y, trz], rinne);
  else { const px = W / 2 + 0.07, c = FT.schiefer, ym = tr_y - 0.32; T.stab([trx, tr_y, trz], [px, ym, trz], 0.036, c); if (trz !== zz) T.stab([px, ym, trz], [px, ym - 0.05, zz], 0.036, c); const yk = Math.min(ym - 0.08, zy + 0.22); T.stab([px, ym, zz], [px, Tk.frei ? 0 : yk, zz], 0.036, c); if (!Tk.frei) T.stab([px, yk, zz], [zx - Math.max(0, Tk.hw - 0.24), zy - 0.02, zz], 0.036, c); }
  T.fertig(); TL.forEach(([, Q]) => Q.fertig()); G.userData.tueren = TL.map(([g]) => g); tuerSetz(G.userData.tueren, fein ? 1 : 0); G.userData.top = top; G.userData.solar = solar; // in der Vorschau steht die Tür offen
  return { W, D, H: y0 + H, top };
};
let schneeLiegt = () => false; // ab 63-wetter.js
const shedBody = new THREE.Group(); shedG.add(shedBody);
const shedApply = () => {
  const k = kitOf(), r = shedBuild(shedBody, k); Object.assign(SHED, { w: r.W, d: r.D, h: r.H, top: r.top });
  if (amHaus()) potG.position.set(-r.W / 2 + 0.2, 0, r.D / 2 + 0.3); else potG.position.set(-r.W / 2 + 0.12, 0, r.D / 2 + (stilOf(k) === 'naya' ? 0.75 : 0.28));
  FADERS[3].mats = fadeMats(shedG); FADERS[3].fade = 1; FADERS[3].shown = null;
  shedBody.children.forEach((m) => { if (m.userData.schnee) m.visible = schneeLiegt(); }); // neu gebaut mitten im Winter: Der Schnee liegt gleich wieder da
  return r;
};
// Befestigungspunkte (Sockel) im Koordinatensystem des Schuppens: Ursprung in der Mitte am Boden, x nach rechts, z zur Tür.
// shedPt rechnet sie mit Position (GARD.shed.x, z) und Drehung (GARD.shed.rot in Grad, Standard 0) in die Welt um. Die Lichterkette
// (85h-strom.js) und der Wasserhahn (85i-bauen.js) fragen bei jedem Aufbau neu, damit sie dem Schuppen folgen, wenn er versetzt wird.
const shedSock = (k) => ({ kl: [-SHED.w / 2 - 0.12, SHED.h - 0.04, SHED.d / 2 + 0.34], kr: [SHED.w / 2 + 0.12, SHED.h - 0.04, SHED.d / 2 + 0.34], kb: [-SHED.w / 2, SHED.h, SHED.d / 2 + 0.34], hl: [-SHED.w / 2, SHED.h, -SHED.d / 2 - 0.1], hr: [SHED.w / 2, SHED.h, -SHED.d / 2 - 0.1], hn: [SHED.w / 2 - 0.8, 0.55, SHED.d / 2] })[k]; // hn: Wasserhahn an der Vorderwand rechts, unter der Werkzeugwand
const shedPt = (k) => { const [lx, ly, lz] = shedSock(k); return new THREE.Vector3(lx, ly, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), shedAngle()).add(new THREE.Vector3(SHED.x, 0, SHED.z)); };
let shedKey = '';
const shedTick = () => {
  const k = kitOf(), c = k.col, S = shedDim(k), v = amHaus() ? veranda().stufen : '';
  const key = (k.stil || '') + '|' + k.size + '|' + k.wall + '|' + k.roof + '|' + k.cover + '|' + k.door + '|' + k.win + '|' + (k.solar || 0) + '|' + (c.wall || '') + ',' + (c.roof || '') + ',' + (c.door || '') + ',' + (c.frame || '') + '|' + S.w + ',' + S.d + ',' + S.h + '|' + v + '|' + tankArtK() + '|' + (GARD.ups && GARD.ups.tank500 ? 1 : 0);
  if (key === shedKey) return; shedKey = key; shedApply(); if (typeof placeProps === 'function') placeProps();
};
shedTick();

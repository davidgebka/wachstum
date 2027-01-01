// ---------- Baukasten für Modelle (Etappe F4): Hütten, Speicher, Kompost, Möbel, Baumkronen ----------
// Alle Maße in echten Metern. Teile gleicher Farbe werden zu einem Mesh zusammengefasst: viele Latten, wenige Zeichenaufrufe.
// Farbe: Hex aus dem Farbtopf, wahlweise mit Helligkeit dahinter („#8c5432|0.8“), für Fugen und Schattenkanten.
const FT = STYLE.topf;
// 'wiese': kein fester Ton, sondern das Material der Gartenwiese selbst (im Glashaus das des Hofs). So stimmen Umland und Garten an jedem Tag überein
const matFarbe = (c) => { if (c === 'wiese') return GEL.hof ? hofBodenM : lawnMats[0]; if (c === 'wieseRand') return lawnMats[1]; const [hex, ...f] = String(c).split('|'), m = lam(/^#/.test(hex) ? hex : +hex); m.userData.ton = m.color.getHex(); f.forEach((q) => m.color.multiplyScalar(+q)); return m; };
const bauTeile = (G, vor) => {
  const by = new Map(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S1 = new THREE.Vector3(1, 1, 1), UPV = new THREE.Vector3(0, 1, 0);
  const T = {
    vor: vor || null, // Matrix vor allen Teilen, z. B. die Lage einer Dachfläche
    geo(geo, c, x, y, z, rx, ry, rz) { const M = new THREE.Matrix4().compose(P.set(x || 0, y || 0, z || 0), Q.setFromEuler(E.set(rx || 0, ry || 0, rz || 0)), S1); if (T.vor) M.premultiply(T.vor); if (!by.has(c)) by.set(c, []); by.get(c).push([geo, M]); },
    kasten(w, h, d, c, x, y, z, rx, ry, rz) { T.geo(new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz); },
    rund(r1, r2, h, n, c, x, y, z, rx, ry, rz) { T.geo(new THREE.CylinderGeometry(r1, r2, h, n), c, x, y, z, rx, ry, rz); },
    stab(a, b, r, c, n) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UPV, d.normalize())), m = A.add(B).multiplyScalar(0.5); T.geo(new THREE.CylinderGeometry(r, r, L, n || 6), c, m.x, m.y, m.z, e.x, e.y, e.z); },
    fertig() {
      by.forEach((parts, c) => {
        const pos = [], nor = [];
        parts.forEach(([geo, M]) => { const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(M); const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); } g.dispose(); if (g !== geo) geo.dispose(); });
        const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
        const m = new THREE.Mesh(out, matFarbe(c)); m.userData.own = 1; m.userData.c = c; G.add(m);
      });
      by.clear(); return G;
    }
  };
  return T;
};
// Innenwand für alles, was oben offen ist: eine Röhre, deren Flächen nach innen zeigen (sonst schaut man hindurch)
const innenRund = (r, h, n) => { const g = new THREE.CylinderGeometry(r, r, h, n || 20, 1, true).toNonIndexed(), p = g.attributes.position.array, q = g.attributes.normal.array; for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const a = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = a; const b = q[i + 3 + k]; q[i + 3 + k] = q[i + 6 + k]; q[i + 6 + k] = b; } for (let i = 0; i < q.length; i++) q[i] = -q[i]; return g; };
// Gruppe leeren und die eigenen Geometrien, Materialien und Texturen freigeben
const teileWeg = (G) => { G.traverse((o) => { if (!o.userData.own) return; if (o.geometry) o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (!m) return; if (m.map && m.map !== solarTex) m.map.dispose(); m.dispose(); }); }); while (G.children.length) G.remove(G.children[0]); };

// ---------- Regenspeicher (Katalog TANKART, 28b-speicher.js) ----------
// Füllt G mit dem Modell, Mitte am Boden im Ursprung. G.userData.stand(f) zeigt den Füllstand (0–1), wo er zu sehen ist.
const tankModell = (G, art) => {
  teileWeg(G); const M = tankMass(art), T = bauTeile(G), pr = regF('props') || {}, { hw, hd, h } = M;
  let stand = null;
  const wasser = (geo) => { const m = new THREE.Mesh(geo, matFarbe(FT.meer)); m.userData.own = 1; G.add(m); return m; };
  if (M.k === 'tonne') {
    const c = pr.barrel || FT.schieferblau;
    T.rund(hw * 0.93, hw * 0.86, h * 0.94, 20, c, 0, h * 0.47, 0); [0.1, 0.36, 0.66].forEach((y) => T.rund(hw * 0.97, hw * 0.96, 0.03, 20, c + '|0.82', 0, h * y, 0)); // Sicken
    T.rund(hw, hw, 0.045, 20, c + '|0.7', 0, h * 0.95, 0); T.rund(hw * 0.92, hw, 0.03, 20, c + '|0.88', 0, h * 0.985, 0); // Deckelrand und Deckel
    T.rund(0.02, 0.02, 0.09, 8, FT.ocker, 0, 0.14, hw * 0.88 + 0.03, Math.PI / 2); T.kasten(0.07, 0.02, 0.02, FT.ocker, 0, 0.17, hw * 0.88 + 0.05); // Hahn
  } else if (M.k === 'fass') {
    const n = 16, c = FT.bronze; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = 2 * Math.PI * hw * 0.94 / n; T.kasten(b * 1.02, h * 0.94, 0.05, i % 2 ? c : c + '|0.9', Math.sin(a) * hw * 0.93, h * 0.47, Math.cos(a) * hw * 0.93, 0, a, 0); }
    [0.12, 0.5, 0.84].forEach((y) => T.rund(hw * 1.045, hw * 1.045, 0.045, 16, FT.kohle, 0, h * y, 0, 0, Math.PI / 16));
    T.rund(hw * 0.88, hw * 0.88, 0.03, 16, FT.dunkelholz, 0, h * 0.9, 0);
    T.kasten(hw * 1.5, 0.035, 0.1, c + '|0.8', 0, h * 0.94, 0); // Griffleiste auf dem Deckel
  } else if (M.k === 'zisterne') {
    const c = FT.sand; T.kasten(hw * 1.9, h * 0.86, hd * 1.9, c, 0, h * 0.43, 0); T.kasten(hw * 2, 0.12, hd * 2, FT.schiefer, 0, 0.06, 0); T.kasten(hw * 2, 0.08, hd * 2, FT.schiefer, 0, h * 0.9, 0);
    [[-0.5, 0.35], [0.35, 0.6], [-0.1, 0.72], [0.45, 0.25]].forEach(([u, v], i) => { T.kasten(0.2, 0.11, 0.02, i % 2 ? FT.schiefer + '|1.05' : c + '|0.86', u * hw, v * h, hd * 0.95); T.kasten(0.02, 0.11, 0.2, i % 2 ? c + '|0.86' : FT.schiefer + '|1.05', hw * 0.95, v * h * 0.95, u * hd); });
    T.rund(hw * 0.62, hw * 0.62, 0.04, 16, FT.holz, 0, h * 0.96, 0); T.kasten(0.2, 0.03, 0.04, FT.kohle, 0, h * 0.99, 0); // Holzdeckel mit Griff
  } else if (M.k === 'ibc') {
    T.kasten(hw * 2, 0.12, hd * 2, FT.holz, 0, 0.07, 0); [-0.4, 0, 0.4].forEach((x) => T.kasten(0.1, 0.1, hd * 2.01, FT.dunkelholz, x, 0.05, 0)); // Palette
    const y0 = 0.14, H = h - y0 - 0.05;
    T.kasten(hw * 1.92, H, hd * 1.92, FT.schnee, 0, y0 + H / 2, 0); T.rund(0.09, 0.09, 0.05, 12, FT.kohle, 0, h - 0.02, 0); T.kasten(0.12, 0.09, 0.1, FT.kohle, 0, y0 + 0.08, hd);
    [0, 1 / 3, 2 / 3, 1].forEach((f) => { const y = y0 + 0.02 + f * (H - 0.02); [-1, 1].forEach((s) => { T.kasten(hw * 2, 0.022, 0.022, FT.schiefer, 0, y, s * hd); T.kasten(0.022, 0.022, hd * 2, FT.schiefer, s * hw, y, 0); }); }); // Gitterkorb
    for (let i = 0; i <= 6; i++) [-1, 1].forEach((s) => { T.kasten(0.02, H, 0.02, FT.schiefer, -hw + i * hw / 3, y0 + H / 2, s * hd); if (i <= 5) T.kasten(0.02, H, 0.02, FT.schiefer, s * hw, y0 + H / 2, -hd + i * hd / 2.5); });
    const w = wasser(new THREE.BoxGeometry(hw * 1.94, 1, hd * 1.94)); stand = (f) => { const v = Math.max(0.001, f * H * 0.93); w.visible = f > 0.01; w.scale.y = v; w.position.y = y0 + v / 2; };
  } else if (M.k === 'amamizu') {
    const c = FT.sand; T.kasten(hw * 2, h * 0.9, hd * 2, c, 0, 0.06 + h * 0.45, 0); T.kasten(hw * 1.7, 0.06, hd * 1.8, FT.schiefer, 0, 0.03, 0); T.kasten(hw * 2.12, 0.05, hd * 2.08, FT.dunkelholz, 0, h - 0.025, 0);
    for (let i = -3; i <= 3; i++) T.kasten(0.02, h * 0.86, 0.05, FT.holz, hw + 0.005, 0.06 + h * 0.45, i * hd / 3.4); // Holzleisten auf der Schauseite
    T.rund(0.018, 0.018, 0.08, 8, FT.ocker, 0, 0.2, hd + 0.03, Math.PI / 2);
    const w = wasser(new THREE.BoxGeometry(0.03, 1, 0.035)); w.position.set(hw * 0.4, 0, hd + 0.012); T.kasten(0.05, h * 0.8, 0.012, FT.schnee, hw * 0.4, 0.1 + h * 0.4, hd + 0.004); stand = (f) => { const v = Math.max(0.001, f * h * 0.78); w.scale.y = v; w.position.y = 0.11 + v / 2; }; // Schauglas
  } else if (M.k === 'oelfass') { // zwei Stahlfässer mit Sicken, dahinter das Fallrohr
    const r = hd * 0.96, WS = []; [-1, 1].forEach((s) => { const x = s * hw * 0.5, c = s < 0 ? FT.schieferblau : FT.zinnober; T.geo(new THREE.CylinderGeometry(r, r, h, 20, 1, true), c, x, h / 2, 0); T.geo(innenRund(r - 0.02, h), c + '|0.6', x, h / 2, 0); T.geo(new THREE.RingGeometry(r - 0.022, r, 20), c, x, h - 0.002, 0, -Math.PI / 2); T.rund(r * 0.97, r * 0.97, 0.03, 20, FT.dunkelholz, x, 0.03, 0); [0.02, 0.34, 0.66, 0.99].forEach((v) => T.geo(new THREE.TorusGeometry(r, 0.014, 6, 20), c + '|0.85', x, h * v, 0, Math.PI / 2)); T.rund(r * 0.94, r * 0.94, 0.02, 20, FT.kohle, x, h * 0.3, 0); const w = wasser(new THREE.CylinderGeometry(r * 0.95, r * 0.95, 0.02, 20)); w.position.x = x; WS.push(w); });
    T.stab([0, 3.3, -hd - 0.02], [0, 1.15, -hd - 0.02], 0.045, FT.schiefer, 8); T.stab([0, 1.17, -hd - 0.02], [-hw * 0.4, 0.95, 0], 0.045, FT.schiefer, 8);
    stand = (f) => WS.forEach((w) => { w.visible = f > 0.01; w.position.y = 0.05 + f * (h - 0.13); });
  } else { // ring: zwei Betonringe übereinander, offen
    const n = 28; [0, 1].forEach((q) => { const y0 = q * h / 2, H = h / 2; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2, b = 2 * Math.PI / n; T.kasten(b * (hw - 0.05) * 1.03, H - 0.012, 0.1, q ? FT.sand : FT.sand + '|0.93', Math.sin(a) * (hw - 0.05), y0 + H / 2, Math.cos(a) * (hw - 0.05), 0, a, 0); } });
    T.rund(hw - 0.09, hw - 0.09, 0.03, 28, FT.schiefer + '|0.6', 0, 0.015, 0);
    T.kasten(0.08, 0.05, 0.42, FT.schiefer, -0.3, h + 0.02, -hd + 0.14); T.stab([-0.3, 0, -hd - 0.06], [-0.3, h + 0.02, -hd - 0.06], 0.035, FT.schiefer); // Zulauf aus der Erde
    T.kasten(0.16, 0.025, 1.7, FT.holz, 0.55, h + 0.012, 0, 0, 0.25); // Brett als Ausstieg für Tiere
    const w = wasser(new THREE.CylinderGeometry(hw - 0.1, hw - 0.1, 0.02, 28)); stand = (f) => { w.visible = f > 0.01; w.position.y = 0.05 + f * (h - 0.13); };
  }
  if (['tonne', 'fass', 'zisterne'].includes(M.k)) { // Schauglas neben dem Hahn: zeigt den Füllstand
    const x = hw * 0.42, z = (M.rund ? Math.sqrt(hw * hw - x * x) * (M.k === 'fass' ? 1.02 : 0.95) : hd * 0.96) + 0.012; T.kasten(0.055, h * 0.72, 0.014, FT.schnee, x, h * 0.46, z); const w = wasser(new THREE.BoxGeometry(0.034, 1, 0.012)); w.position.set(x, 0, z + 0.006); stand = (f) => { const v = Math.max(0.001, f * h * 0.7); w.scale.y = v; w.position.y = h * 0.11 + v / 2; };
  }
  T.fertig(); if (stand) stand(0.5); G.userData.stand = stand; return M;
};

// ---------- Kompost (Katalog KOMPART) ----------
// Gibt zurück, wo der Haufen liegt: { y, r }; r = 0 heißt geschlossen, der Inhalt ist nicht zu sehen.
const kompostModell = (G, art) => {
  teileWeg(G); const T = bauTeile(G), holz = FT.holz, erde = FT.dunkelholz; let mound = { y: 0.42, r: 0.36 };
  if (art === 'latten') {
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => T.kasten(0.07, 0.82, 0.07, FT.dunkelholz, x * 0.4, 0.41, z * 0.4));
    for (let i = 0; i < 5; i++) { const y = 0.1 + i * 0.155; [-1, 1].forEach((s) => { if (s < 0 || i < 3) T.kasten(0.88, 0.1, 0.025, i % 2 ? holz : holz + '|0.92', 0, y, s * 0.43); T.kasten(0.025, 0.1, 0.88, i % 2 ? holz + '|0.92' : holz, s * 0.43, y, 0); }); } // vorn fehlen oben zwei Latten: hier wird entnommen
    T.kasten(0.74, 0.44, 0.74, erde, 0, 0.22, 0);
  } else if (art === 'draht') {
    const n = 14, R = 0.43, c = FT.schiefer; T.rund(R * 0.94, R * 0.97, 0.46, 14, erde, 0, 0.23, 0);
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, X = (q, r) => Math.sin(q) * r, Z = (q, r) => Math.cos(q) * r; T.rund(0.009, 0.009, 0.8, 4, c, X(a, R), 0.4, Z(a, R)); [0.02, 0.2, 0.4, 0.6, 0.79].forEach((y) => T.stab([X(a, R), y, Z(a, R)], [X(b, R), y, Z(b, R)], y > 0.7 ? 0.014 : 0.008, c, 4)); }
    [0.8, 2.4, 4, 5.6].forEach((a) => T.rund(0.022, 0.022, 0.92, 6, FT.holz, Math.sin(a) * (R + 0.02), 0.46, Math.cos(a) * (R + 0.02)));
  } else if (art === 'thermo') {
    const c = FT.waldgruen; T.geo(new THREE.CylinderGeometry(0.44, 0.58, 0.78, 4, 1), c, 0, 0.41, 0, 0, Math.PI / 4); T.geo(new THREE.CylinderGeometry(0.4, 0.49, 0.09, 4, 1), c + '|0.75', 0, 0.84, 0, 0, Math.PI / 4); T.kasten(0.2, 0.03, 0.05, FT.kohle, 0, 0.9, 0);
    [0.2, 0.36, 0.52, 0.68].forEach((y) => { const w = 2 * (0.41 - 0.099 * (y - 0.02) / 0.78) + 0.02; T.kasten(w, 0.02, w, c + '|0.82', 0, y, 0); }); T.kasten(0.42, 0.2, 0.03, FT.kohle, 0, 0.13, 0.4, -0.12); mound = { y: 0.4, r: 0 };
  } else if (art === 'miete') {
    T.geo(new THREE.CylinderGeometry(0.34, 0.5, 0.26, 10), erde, 0, 0.13, 0); [[-0.32, 0.34], [0.36, 0.3], [0.3, -0.36], [-0.38, -0.28]].forEach(([x, z], i) => T.rund(0.02, 0.025, 0.34, 6, FT.bronze, x, 0.17, z));
    // Strohmatte über der Nordhälfte, hängt an beiden Seiten herunter
    const P = [[-0.52, 0.02], [-0.45, 0.16], [-0.36, 0.29], [-0.23, 0.38], [-0.08, 0.43], [0.08, 0.43], [0.23, 0.38], [0.36, 0.29], [0.45, 0.16], [0.52, 0.02]];
    P.slice(1).forEach((b, i) => { const a = P[i]; T.kasten(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.06, 0.03, 0.56, i % 2 ? FT.stroh : FT.stroh + '|0.88', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -0.18, 0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])); });
    [-0.36, 0].forEach((z) => T.kasten(0.5, 0.025, 0.03, FT.holz, 0, 0.455, z)); mound = { y: 0.24, r: 0.36 };
  } else if (art === 'bokashi') {
    [[-0.2, -0.16, FT.schnee], [0.2, -0.1, FT.sand]].forEach(([x, z, c]) => { T.rund(0.17, 0.14, 0.4, 14, c, x, 0.24, z); T.rund(0.185, 0.185, 0.045, 14, FT.waldgruen, x, 0.46, z); T.rund(0.018, 0.018, 0.07, 6, FT.kohle, x, 0.1, z + 0.17, Math.PI / 2); T.kasten(0.1, 0.02, 0.03, FT.waldgruen + '|0.7', x, 0.495, z); });
    T.kasten(0.86, 0.04, 0.42, FT.holz, 0, 0.02, -0.14); T.geo(new THREE.CylinderGeometry(0.28, 0.4, 0.12, 9), erde, 0.02, 0.06, 0.26); T.rund(0.012, 0.012, 0.5, 5, FT.bronze, 0.2, 0.3, 0.28, 0, 0, -0.2); mound = { y: 0.1, r: 0 };
  } else { // wurm
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => T.kasten(0.06, 0.74, 0.06, FT.dunkelholz, x * 0.3, 0.37, z * 0.24)); [0.26, 0.45, 0.64].forEach((y, i) => { T.kasten(0.7, 0.165, 0.56, i % 2 ? FT.bronze : FT.bronze + '|0.9', 0, y, 0); T.kasten(0.16, 0.03, 0.02, FT.kohle, 0, y + 0.03, 0.29); });
    T.kasten(0.76, 0.04, 0.62, FT.holz, 0, 0.75, 0); T.rund(0.02, 0.02, 0.1, 6, FT.ocker, 0.2, 0.2, 0.3, Math.PI / 2); T.rund(0.09, 0.07, 0.13, 10, FT.schieferblau, 0.2, 0.065, 0.36); mound = { y: 0.4, r: 0 };
  }
  T.fertig(); return mound;
};

// ---------- Baumkronen je Art (Katalog KRONE, OBST[k].krone) ----------
// Statt vieler Kugeln ein facettierter Körper mit klarem Umriss. „huelle“: ein Körper um die ganze Krone; er folgt den Leitästen, ein Schnitt
// auf einer Seite ist also zu sehen. „polster“: je Ast ein Laubpolster (Olive, Ume, Feige). profil: [Höhe 0–1, Breite 0–1] von unten nach oben.
const KRONE = kat('KRONE', {
  rund: { art: 'huelle', profil: [[0, 0.42], [0.2, 0.86], [0.45, 1], [0.72, 0.8], [0.92, 0.42]], lappen: 5, tiefe: 0.09 }, // Apfel: breit und rund
  kegel: { art: 'huelle', profil: [[0, 0.55], [0.12, 0.95], [0.34, 0.86], [0.62, 0.54], [0.86, 0.24]], lappen: 4, tiefe: 0.06, breit: 0.86, hoch: 0.25 }, // Birne: schmal und spitz
  oval: { art: 'huelle', profil: [[0, 0.3], [0.2, 0.74], [0.5, 1], [0.78, 0.82], [0.94, 0.4]], lappen: 4, tiefe: 0.07, breit: 0.9, hoch: 0.12 }, // Zwetschge
  haenge: { art: 'huelle', profil: [[0, 0.8], [0.1, 0.98], [0.42, 1], [0.72, 0.76], [0.93, 0.36]], lappen: 7, tiefe: 0.12, breit: 1.05, tief: 0.3, zacken: 0.12 }, // Sauerkirsche: überhängende Zweige
  schirm: { art: 'huelle', profil: [[0, 0.62], [0.22, 1], [0.5, 0.96], [0.78, 0.7], [0.95, 0.34]], lappen: 6, tiefe: 0.08, breit: 1.12 }, // Kaki: breit und flach gewölbt
  kugel: { art: 'huelle', profil: [[0, 0.55], [0.18, 0.88], [0.46, 1], [0.74, 0.84], [0.93, 0.44]], lappen: 3, tiefe: 0.035, breit: 0.95, tief: 0.12 }, // Zitrone: dicht und fast glatt
  busch: { art: 'huelle', profil: [[0, 0.7], [0.2, 0.96], [0.5, 1], [0.76, 0.76], [0.92, 0.5]], lappen: 6, tiefe: 0.11, breit: 0.95, tief: 0.2, hoch: 0.1 }, // Yuzu: dicht verzweigt, bis unten belaubt
  glocke: { art: 'huelle', profil: [[0, 0.92], [0.14, 1], [0.4, 0.94], [0.7, 0.74], [0.93, 0.36]], lappen: 5, tiefe: 0.05, breit: 1.02, tief: 0.22 }, // Avocado: dichte Glocke, unten am breitesten
  luftig: { art: 'huelle', profil: [[0, 0.34], [0.16, 0.66], [0.38, 0.9], [0.62, 1], [0.86, 0.6]], lappen: 6, tiefe: 0.07, breit: 0.92, hoch: 0.16 }, // Kapulin: locker, oben am breitesten
  wolken: { art: 'polster', orte: [[0.92, 1.15], [0.5, 0.8]], flach: 0.72, profil: [[0, 0.62], [0.22, 0.98], [0.52, 1], [0.82, 0.66]] }, // Olive: lockere, silbrige Polster
  etagen: { art: 'polster', orte: [[0.96, 1.25], [0.52, 0.95]], flach: 0.4, profil: [[0, 0.85], [0.3, 1], [0.7, 0.78]] }, // Ume: flache Etagen
  schalen: { art: 'polster', orte: [[0.95, 1.35]], flach: 0.62, profil: [[0, 0.9], [0.25, 1], [0.6, 0.86], [0.88, 0.5]] } // Feige: wenige breite Schirme
});
// Staude (Banane): n Blattfahnen aus einem Punkt, dazu ein hängender Fruchtstand. Liefert dasselbe wie kroneKoerper: Geometrie (Seite, Licht) und Punkte
const blattKrone = (F, stem, r, rnd) => {
  const pos = [[], []], nor = [[], []], N = F.n || 9, n = new THREE.Vector3(), u = new THREE.Vector3(), mid = stem + r * 0.25, s = r * 1.25;
  const tri = (a, b, c) => { n.copy(b).sub(a).cross(u.copy(c).sub(a)).normalize(); if (n.y < 0) { const q = b; b = c; c = q; n.negate(); } [[a, b, c, 1], [a, c, b, -1]].forEach(([p, q, w, v]) => { const g = v > 0 && n.y > 0.55 ? 1 : 0; [p, q, w].forEach((e) => { pos[g].push(e.x / s, (e.y - mid) / s, e.z / s); nor[g].push(n.x * v, n.y * v, n.z * v); }); }); };
  for (let i = 0; i < N; i++) {
    const a = i * 2.4 + rnd() * 0.3, jung = i / (N - 1), L = r * (1.15 - 0.3 * jung) * (0.92 + 0.16 * rnd()), hoch = r * (0.25 + 0.85 * jung), b = r * 0.2, sx = Math.sin(a), cz = Math.cos(a), M = 6, R = [];
    for (let j = 0; j <= M; j++) { const f = j / M, aus = L * (0.08 + 0.92 * f) * (1 - 0.45 * jung), y = stem - 0.05 + hoch * Math.sin(f * 2.1) - L * 0.42 * f * f * (1 - 0.7 * jung), w = b * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + f * 0.95)), 0.55) * (j ? 1 : 0.15) * (j % 2 ? 0.94 : 1.05); R.push([1, 0, -1].map((k) => new THREE.Vector3(sx * aus + cz * w * k, y - Math.abs(k) * w * 0.35, cz * aus - sx * w * k))); }
    for (let j = 0; j < M; j++) for (let k = 0; k < 2; k++) { tri(R[j][k], R[j][k + 1], R[j + 1][k]); tri(R[j][k + 1], R[j + 1][k + 1], R[j + 1][k]); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos[0].concat(pos[1]), 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor[0].concat(nor[1]), 3)); geo.addGroup(0, pos[0].length / 3, 0); geo.addGroup(pos[0].length / 3, pos[1].length / 3, 1);
  // Fruchtstand: Hände rund um einen hängenden Stiel, die Blüte ganz unten
  let q = 0; const bx = r * 0.3, by = stem + r * 0.02, punkt = (v0, v1) => { if (v1 > 0.9) return [(bx + (rnd() - 0.5) * 0.09) / s, (by - r * 0.52 + (rnd() - 0.5) * 0.12 - mid) / s, (bx + (rnd() - 0.5) * 0.09) / s]; const i = q++, a = i * 0.9, e = Math.floor(i / 7); return [(bx + Math.cos(a) * (0.1 - e * 0.008)) / s, (by - 0.02 - e * 0.075 - mid) / s, (bx + Math.sin(a) * (0.1 - e * 0.008)) / s]; };
  return { geo, s, mid, punkt };
};
const kroneRnd = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
// Körper aus Ringen: breite(φ) = Radius nach Richtung, unten/oben = Höhen. Liefert Geometrie (Maßstab 1, zwei Gruppen: Seite, Licht) und Punkte für Blüten und Früchte.
const kroneKoerper = (F, breite, yb, yt, rnd, N) => {
  const ring = F.profil.map(([t, b], j) => Array.from({ length: N }, (_, i) => { const a = (i + (j % 2) / 2) / N * Math.PI * 2, w = breite(a) * b * (1 + (F.tiefe || 0.05) * Math.cos(a * (F.lappen || 5) + j * 0.9)) * (0.95 + 0.1 * rnd()), z = F.zacken && j === 0 ? -(i % 2) * F.zacken : 0; return new THREE.Vector3(Math.sin(a) * w, yb + (t + z) * (yt - yb) * (j ? 0.98 + 0.04 * rnd() : 1), Math.cos(a) * w); }));
  const oben = new THREE.Vector3(0, yt, 0), unten = new THREE.Vector3(0, yb + 0.06 * (yt - yb), 0), tri = [], mid = (yb + yt) / 2;
  ring[0].forEach((p, i) => tri.push([unten, ring[0][(i + 1) % N], p])); for (let j = 0; j + 1 < ring.length; j++) for (let i = 0; i < N; i++) { const k = (i + 1) % N, A = ring[j], B = ring[j + 1]; if (j % 2) tri.push([A[i], A[k], B[k]], [A[i], B[k], B[i]]); else tri.push([A[i], A[k], B[i]], [A[k], B[k], B[i]]); }
  const E = ring[ring.length - 1]; E.forEach((p, i) => tri.push([p, E[(i + 1) % N], oben]));
  let s = 0; ring.forEach((R) => R.forEach((p) => { s = Math.max(s, Math.hypot(p.x, p.y - mid, p.z)); })); s = Math.max(s, (yt - yb) / 2, 0.02);
  const pos = [[], []], nor = [[], []], n = new THREE.Vector3(), u = new THREE.Vector3();
  tri.forEach(([a, b, c]) => { n.copy(b).sub(a).cross(u.copy(c).sub(a)).normalize(); const g = n.y > 0.42 ? 1 : 0; [a, b, c].forEach((p) => { pos[g].push(p.x / s, (p.y - mid) / s, p.z / s); nor[g].push(n.x, n.y, n.z); }); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos[0].concat(pos[1]), 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor[0].concat(nor[1]), 3)); geo.addGroup(0, pos[0].length / 3, 0); geo.addGroup(pos[0].length / 3, pos[1].length / 3, 1);
  const punkt = (v0, v1) => { const f = v0 + rnd() * (v1 - v0), j = Math.min(ring.length - 2, Math.floor(f * (ring.length - 1))), t = f * (ring.length - 1) - j, i = Math.floor(rnd() * N), p = ring[j][i].clone().lerp(ring[j + 1][i], t); return [p.x / s, (p.y - mid) / s, p.z / s]; };
  return { geo, s, mid, punkt };
};

// ---------- Möbel in echten Metern (85m-deko.js), Sitzfläche zeigt nach +z ----------
// Körper mit Trapezfuß: unten b0×d0 um (x0, z0), oben b1×d1 um (x1, z1) – für konische und ausgestellte Beine
const keil = (T, c, y0, x0, z0, b0, d0, y1, x1, z1, b1, d1) => {
  const g = new THREE.BoxGeometry(1, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const o = p.getY(i) > 0, sx = p.getX(i) * 2, sz = p.getZ(i) * 2; p.setXYZ(i, o ? x1 + sx * b1 / 2 : x0 + sx * b0 / 2, o ? y1 : y0, o ? z1 + sz * d1 / 2 : z0 + sz * d0 / 2); }
  g.computeVertexNormals(); T.geo(g, c);
};
const MOEBEL = kat('MOEBEL', {
  // Monobloc: ein Guss aus weißem Kunststoff. Geschwungene Lehne mit Schlitzen, Armlehnen gehen in die Vorderbeine über, alle Beine konisch und ausgestellt.
  monobloc(T, c) {
    const d = c + '|0.9'; T.kasten(0.44, 0.022, 0.36, c, 0, 0.449, 0.03); T.kasten(0.42, 0.022, 0.09, c, 0, 0.436, 0.245, 0.42); T.kasten(0.4, 0.022, 0.1, c, 0, 0.452, -0.18, 0.16); // Sitz, vorn heruntergezogen
    [-0.2, 0, 0.2].forEach((z) => T.kasten(0.3, 0.003, 0.012, c + '|0.72', 0, 0.4615, z * 0.55 + 0.02)); // Ablaufrillen
    [-1, 1].forEach((s) => { T.kasten(0.02, 0.05, 0.4, d, s * 0.215, 0.425, 0.02);
      keil(T, c, 0, s * 0.285, 0.27, 0.035, 0.045, 0.66, s * 0.262, 0.2, 0.05, 0.075); keil(T, d, 0, s * 0.255, -0.3, 0.04, 0.045, 0.46, s * 0.2, -0.2, 0.05, 0.08); // Beine
      T.kasten(0.062, 0.02, 0.3, c, s * 0.265, 0.665, 0.08, 0.05); T.kasten(0.055, 0.02, 0.17, c, s * 0.245, 0.688, -0.13, 0.12, s * 0.28); }); // Armlehnen
    const N = 7; for (let i = 0; i < N; i++) { const a = (i - 3) / 3, x = a * 0.19, z = -0.235 + 0.055 * a * a; T.stab([x * 0.92, 0.46, z + 0.03], [x * 1.12, 0.79 - 0.03 * a * a, z - 0.055], 0.0165, c, 4); } // Lehnenstreben mit Schlitzen
    for (let i = 0; i < 8; i++) { const a = (i - 4) / 4, b = (i - 3) / 4, P = (q) => [q * 0.245, 0.82 - 0.05 * q * q, -0.295 + 0.075 * q * q]; T.stab(P(a), P(b), 0.026, c, 5); }
    [-1, 1].forEach((s) => { T.stab([s * 0.245, 0.77, -0.22], [s * 0.235, 0.46, -0.17], 0.022, c, 5); });
  },
  // Klappstuhl: gekreuzte Beine aus Flachstahl, Latten in Sitz und Lehne
  klappstuhl(T, c, c2) {
    [-1, 1].forEach((s) => { T.stab([s * 0.2, 0, 0.23], [s * 0.2, 0.84, -0.26], 0.012, c2); T.stab([s * 0.175, 0, -0.24], [s * 0.175, 0.44, 0.17], 0.012, c2); T.kasten(0.015, 0.02, 0.4, c2, s * 0.185, 0.435, 0); });
    [-0.16, -0.08, 0, 0.08, 0.16].forEach((z) => T.kasten(0.42, 0.018, 0.062, c, 0, 0.45, z)); [0.64, 0.75].forEach((y) => T.kasten(0.42, 0.075, 0.016, c, 0, y, 0.23 - 0.49 * y / 0.84, -0.53)); T.stab([-0.2, 0.05, 0.2], [0.2, 0.05, 0.2], 0.009, c2);
  },
  // Gelbe Bank (Entwurf und Maße von David, Vorlage ist sein Foto): 160 cm lang, 25 cm tief, Sitzhöhe 48 cm. Das Sitzbrett liegt bündig zwischen zwei
  // 12 cm hohen Schürzen, die Stirnseiten sind offen. Die Beine sind volle Bretter zwischen den Schürzen, nach außen gestellt, unten bodengleich geschnitten.
  // Brettstärke 3,5 cm (etwas dicker als in echt), damit die Kanten im Spiel zu sehen sind.
  gelbebank(T, c) {
    const L = 1.6, B = 0.25, H = 0.48, S = 0.12, D = 0.035, i = B - 2 * D, roh = FT.stroh, ein = 0.09; // ein: so weit steht das Bein an der Unterkante der Schürze zurück; der Fuß endet unter dem Bankende
    T.kasten(L, D, i, c, 0, H - D / 2, 0);
    [-1, 1].forEach((s) => { T.kasten(L, S, D, c + '|0.95', 0, H - S / 2, s * (B - D) / 2); T.kasten(L, 0.002, 0.005, c + '|0.66', 0, H + 0.0005, s * i / 2); /* Fuge zwischen Brett und Schürze */ [-1, 1].forEach((e) => T.kasten(0.004, S, D, roh, e * L / 2, H - S / 2, s * (B - D) / 2)); }); // Schnittkanten ohne Farbe
    const k = ein / (H - S), oben = H - D, w = D * 1.04, x = (y) => L / 2 - w / 2 - k * y;
    [-1, 1].forEach((e) => { keil(T, c + '|0.94', 0, e * x(0), 0, w, i, oben, e * x(oben), 0, w, i); if (e > 0) [-1, 1].forEach((s) => keil(T, roh, 0, x(0), s * i / 2, w, 0.004, H - S, x(H - S), s * i / 2, w, 0.004)); }); // rechts ist auch die Beinkante roh, wie auf dem Foto
    [-1, 1].forEach((s) => { const z = s * (B / 2 + 0.001), kopf = (px, y) => T.rund(0.0075, 0.0075, 0.004, 8, FT.schiefer, px, y, z, Math.PI / 2); kopf(0, H - D / 2); [-1, 1].forEach((e) => { kopf(e * (L / 2 - 0.035), H - D / 2); kopf(e * x(H - 0.05), H - 0.05); kopf(e * x(H - S + 0.018), H - S + 0.018); }); }); // Schrauben
  }
});

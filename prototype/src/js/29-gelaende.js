// ---------- Gelände (Etappe F5): Terrassen in Ligurien, Veranda und Bach in Japan ----------
// REG.house beschreibt das Gelände der Region. Hier steht, wie hoch der Boden an einer Stelle liegt (terraceY), was die Figur nicht betreten
// kann (gelSperre), wo Beete stehen dürfen (gRect, gelBeet) und wie Gärten aus älteren Versionen umgebaut werden (umbauF5).
// Süddeutschland ist eben: alle Funktionen geben dort 0, null oder false zurück, die Rechnung bleibt gleich.
const TERR = { st: 1.1, tief: 0.72 }; // Treppe in Ligurien: Breite und Länge in Metern
const HAUSREST = { w: 0.3, bach: 5 }; // Japan: Streifen vor der Veranda, Streifen mit Bach und dem Ufer dahinter im Osten
// Der Bach liegt GARD.ost Meter vom Ostrand entfernt; dahinter ist Platz für Beete und Bäume. Wächst das Grundstück, wächst dieses Ufer.
const OST0 = 4.2, landMax = () => (jpHof() ? 24 : LAWNMAX), bachMitte = (g) => (g || GARD).lawn.w / 2 - ((g || GARD).ost || OST0);
const BACHZ = 0.8; // so weit bleibt links und rechts der Bachmitte alles frei
const jpHof = () => (REG.house && REG.house.kind === 'jp' ? REG.house : null);
const ligTerrace = () => {
  const h = REG.house; if (!h || h.kind !== 'lig') return null;
  // t3: Tiefe der dritten Terrasse, die nach der Erweiterung im Norden dazukommt (29b-land.js), sonst 0. Dann ist z0 die Kante zur dritten Terrasse.
  const t3 = t3Tiefe(), zN = -0.2 - GARD.lawn.d / 2, ty = h.terraceY || 0.34; return { ty, t3, ty3: ty + T3H, zN, z0: zN + t3, zEdge: zN + t3 + h.terraceD, stX: -0.15, stW: TERR.st };
};
// Hauptweg von West nach Ost: an ihm liegen der Trittstein der Veranda und die Brücke
const wegZ = () => { const p = (GARD.paths || []).filter((q) => q[2] >= q[3] && !q[4]).sort((a, b) => b[2] - a[2])[0]; return p ? p[1] : 1.3; };
const veranda = () => {
  const h = jpHof(); if (!h) return null;
  const L = GARD.lawn, len = shedDim().w, m = Math.max(-0.2, -0.2 - L.d / 2 + 1.35 + len / 2), x0 = -L.w / 2, z0 = m - len / 2, z1 = m + len / 2, a = Math.max(z0 + 0.6, Math.min(z1 - 0.6, wegZ()));
  return { x0, x1: x0 + h.porchD, z0, z1, y: h.porchY, len, stufen: [a, a > m ? z0 + 1.7 : z1 - 0.8] };
};
const bachX = (z) => bachMitte() + 0.15 * Math.sin(z * 1.05 + 0.6) + 0.05 * Math.sin(z * 2.7);
const BACHB = 0.34, BRUECKE = 0.5; // halbe Breite von Bach und Brücke
const aufBruecke = (x, z) => !!jpHof() && Math.abs(z - wegZ()) < BRUECKE && Math.abs(x - bachX(z)) < BACHB + 0.45;
const imBach = (x, z, m) => !!jpHof() && Math.abs(x - bachX(z)) < BACHB + (m || 0);
const terraceY = (x, z) => {
  const tr = ligTerrace();
  if (tr) {
    if (tr.t3 && z <= tr.z0) return tr.ty3;
    if (tr.t3 && z <= tr.z0 + T3TIEF && Math.abs(x - tr.stX) <= tr.stW / 2 + 0.06) return tr.ty3 - T3H * (z - tr.z0) / T3TIEF;
    if (z <= tr.zEdge) return tr.ty;
    return Math.abs(x - tr.stX) <= tr.stW / 2 + 0.06 && z <= tr.zEdge + TERR.tief ? tr.ty * (1 - (z - tr.zEdge) / TERR.tief) : 0;
  }
  const v = veranda(); if (!v) return 0;
  if (x <= v.x1) return z >= v.z0 && z <= v.z1 ? v.y : 0;
  if (x <= v.x1 + 0.45 && v.stufen.some((s) => Math.abs(z - s) < 0.45)) return v.y / 2;
  return aufBruecke(x, z) ? 0.14 * Math.max(0, 1 - Math.pow((x - bachX(z)) / (BACHB + 0.45), 2)) : 0;
};
const aufTreppe = (x, z) => { const tr = ligTerrace(); return !!tr && Math.abs(x - tr.stX) < tr.stW / 2 + 0.12 && ((z > tr.zEdge - 0.35 && z < tr.zEdge + TERR.tief + 0.1) || (tr.t3 > 0 && z > tr.z0 - 0.35 && z < tr.z0 + T3TIEF + 0.1)); };
// feste Dinge des Geländes, um die herum gelaufen wird: [Art, x, z, halbe Breite oder Radius, halbe Tiefe]
const gelFest = () => {
  const tr = ligTerrace(); if (!tr) return [];
  const kx = GARD.lawn.w / 10.2, z = tr.z0 + 0.27;
  return [['r', -2.95 * kx, tr.z0 + 0.37, 0.88, 0.52], ['c', -1.75 * kx, z, 0.3], ['c', 0.72, z, 0.3], ['c', tr.stX - tr.stW / 2 - 0.26, tr.zEdge - 0.16, 0.24], ['c', tr.stX + tr.stW / 2 + 0.26, tr.zEdge - 0.16, 0.24]];
};
// Kanten, über die niemand läuft: Mauer neben der Treppe, Rand der Veranda neben den Trittsteinen, der Bach neben der Brücke
const gelSperre = (() => { let k = null, tr, v, b; return (x, z, key) => {
  if (key !== k) { k = key; tr = ligTerrace(); v = veranda(); b = v && wegZ(); }
  if (tr) return (Math.abs(z - tr.zEdge) < 0.2 || (tr.t3 > 0 && Math.abs(z - tr.z0) < 0.2)) && Math.abs(x - tr.stX) > tr.stW / 2 - 0.04;
  if (!v) return false;
  if (Math.abs(x - v.x1) < 0.12 && z > v.z0 - 0.12 && z < v.z1 + 0.12 && !v.stufen.some((s) => Math.abs(z - s) < 0.38)) return true;
  if (x < v.x1 + 0.12 && (Math.abs(z - v.z0) < 0.12 || Math.abs(z - v.z1) < 0.12)) return true;
  if (x < v.x0 + 0.45 && z > v.z0 && z < v.z1) return true; // direkt an der Hauswand
  return Math.abs(x - bachX(z)) < BACHB + 0.12 && Math.abs(z - b) > BRUECKE - 0.12;
}; })();
const gelKey = () => { const v = veranda(); return v ? JSON.stringify([v, wegZ(), GARD.lawn.w, GARD.ost]) : JSON.stringify(ligTerrace()); };
// Fläche, auf der Beete, Bäume und Kompost stehen dürfen (Japan: ab der Veranda, der Bach ist in vonMauer und nurUnten ausgenommen)
const gRect = () => { const L = GARD.lawn, h = jpHof(); return { x0: -L.w / 2 + (h ? h.porchD + HAUSREST.w : 0), x1: L.w / 2, z0: -0.2 - L.d / 2, z1: -0.2 + L.d / 2 }; };
// Bäume, Teich, Kompost und Schuppen stehen in Ligurien unten: oben ist der Boden dafür zu flach, und Wurzeln drücken die Trockenmauer heraus
const nurUnten = (x, z, m) => { const r = gRect(), tr = ligTerrace(); return x - m >= r.x0 && x + m <= r.x1 && !(jpHof() && Math.abs(x - bachMitte()) < BACHZ + m) && (!tr || (z - m >= tr.zEdge + 0.15 && !(Math.abs(x - tr.stX) < tr.stW / 2 + m && z - m < tr.zEdge + 0.95))); };
// Beet (halbe Maße hw, hd) von der Mauerkante und der Treppe oder vom Bach wegschieben, dorthin, wo es näher und Platz ist
const vonMauer = (o, hw, hd) => {
  if (jpHof()) { const m = bachMitte(), r = BACHZ + hw; if (Math.abs(o.x - m) < r) o.x = o.x > m && m + r + hw <= GARD.lawn.w / 2 ? m + r : m - r; return o; }
  const tr = ligTerrace(); if (!tr) return o; const oben = o.z < tr.zEdge, stufe = Math.abs(o.x - tr.stX) < tr.stW / 2 + 0.08 + hw;
  if (tr.t3 && o.z < tr.z0) o.z = Math.min(o.z, tr.z0 - hd - (stufe ? 0.55 : 0.2));
  else if (oben) { o.z = Math.min(o.z, tr.zEdge - hd - (stufe ? 0.55 : 0.2)); if (tr.t3) o.z = Math.max(o.z, tr.z0 + hd + 0.2); } else o.z = Math.max(o.z, tr.zEdge + hd + (stufe ? 0.95 : 0.2));
  return o;
};
const gelBeet = (x, z, hw, hd) => { const r = gRect(), o = vonMauer({ x, z }, hw, hd); return o.z === z && o.x === x && x - hw >= r.x0 && x + hw <= r.x1 && !gelFest().some(([t, fx, fz, a, b]) => Math.abs(x - fx) < hw + a && Math.abs(z - fz) < hd + (t === 'r' ? b : a)); };

// ---- Wirkung der Terrassen in der Rechnung ----
// Oben ist der Boden durchlässig und windoffen: er verdunstet etwas mehr (HANGET). Was ein Beet oben nicht halten kann, sickert durch die
// Trockenmauer: gut die Hälfte (SICKER) kommt bei den Beeten am Mauerfuß an. Die Steine speichern Tageswärme und Kaltluft fließt nach unten ab,
// deshalb ist es in Frostnächten oben 1 bis 1,5 Grad milder und am Mauerfuß ein halbes. Alles Größenordnungen, geschätzt.
const HANGET = 1.1, SICKER = 0.55, SICKERWEIT = 2;
const mauerWarm = (b) => mauerW(b) + formWarm(b);
const mauerW = (b) => { const tr = ligTerrace(); if (!tr) return 0; if (b.y0 > 0) return b.z - b.d / 2 - (b.y0 > tr.ty ? tr.zN : tr.z0) < 1.5 ? 1.5 : 1; return b.z - b.d / 2 - tr.zEdge < 0.8 ? 0.5 : 0; };
const sickerZiel = (b) => { const tr = ligTerrace(); if (!tr || !(b.y0 > 0)) return []; const k = b.y0 > tr.ty ? tr.z0 : tr.zEdge; return BEDS.filter((o) => (o.y0 || 0) < b.y0 && o.z - o.d / 2 >= k - 0.01 && o.z - o.d / 2 - k < SICKERWEIT && Math.abs(o.x - b.x) < (o.w + b.w) / 2 + 0.3); };
const hangText = (b) => { const w = mauerW(b); return b.y0 > 0 ? 'Obere Terrasse: in Frostnächten etwa ' + String(w).replace('.', ',') + ' Grad milder, trocknet aber schneller aus.' + (sickerZiel(b).length ? ' Überschüssiges Wasser sickert zu ' + beetQs(sickerZiel(b)) + '.' : '') : w ? 'Am Mauerfuß: Die Steine geben nachts Wärme ab' + (BEDS.some((o) => sickerZiel(o).includes(b)) ? ', und Wasser von der oberen Terrasse sickert hierher.' : '.') : ''; };

// ---- Umbau von Gärten bis v0.36 (GARD.mass 2 → 3) ----
// Es kommt Land dazu, nichts rückt zusammen: Ligurien bekommt eine tiefere obere Terrasse (2,4 → 3,4 m), Japan im Westen einen Streifen
// für Haus und Veranda und im Osten einen für den Bach und das Ufer dahinter. Nur wenn ein Garten dabei an die Grenze von 24 m stößt, rückt alles etwas zusammen.
const umbauF5 = (g) => {
  const lig = REG.house && REG.house.kind === 'lig', jp = jpHof(); if (!lig && !jp) return;
  const r2 = (v) => Math.round(v * 20) / 20, W0 = g.lawn.w, D0 = g.lawn.d, deko = Array.isArray(g.deko) ? g.deko.filter((o) => o && Number.isFinite(o.x) && Number.isFinite(o.z)) : [];
  const alle = g.beds.concat(g.trees, [g.heap, g.heap2, g.pond, g.bath, g.dogCorner, g.scare, g.tankAt], jp ? [] : [g.shed]).filter(Boolean);
  if (lig) {
    const D = Math.min(LAWNMAX, D0 + 1), t0 = 2.4, t1 = REG.house.terraceD, n0 = -0.2 - D0 / 2, n1 = -0.2 - D / 2;
    const mz = (z) => { const u = z - n0; return r2(u <= t0 ? n1 + u : n1 + t1 + (u - t0) * (D - t1) / (D0 - t0)); };
    alle.concat(deko).forEach((o) => { o.z = mz(o.z); }); if (g.paths) g.paths = g.paths.map((p) => [p[0], mz(p[1])].concat(p.slice(2)));
    g.lawn = { w: W0, d: D };
    const P = platzFinder(g, W0, D, n1, n1 + t1), oben = (o) => o && o.z < n1 + t1 + 0.3, S = SHEDSIZE[(g.shed.kit || {}).size] || SHEDSIZE.mittel;
    if (oben(g.shed)) P.setzen(g.shed, [-S.w / 2 - 0.75, S.w / 2 + 1.15, -S.d / 2 - 0.15, S.d / 2 + 0.7], 0.2, true, true);
    g.trees.forEach((t) => { if (oben(t)) { P.weg(t); P.setzen(t, [-0.5, 0.5, -0.5, 0.5], 0.2, true, true); } });
    [[g.heap, 0.45], [g.heap2, 0.45], [g.pond, 1.3]].forEach(([o, r]) => { if (oben(o)) P.setzen(o, [-r, r, -r, r], 0.2, true, true); });
    return;
  }
  const plus = jp.porchD + HAUSREST.w + HAUSREST.bach, W = Math.min(landMax(), W0 + plus), f = (W - plus) / W0, x0 = -W / 2 + jp.porchD + HAUSREST.w, mx = (x) => r2(x0 + (x + W0 / 2) * f);
  const drauf = deko.filter((o) => o.y > 0), n0 = -0.2 - D0 / 2;
  alle.concat(deko.filter((o) => !(o.y > 0))).forEach((o) => { o.x = mx(o.x); });
  g.lawn = { w: W, d: D0 };
  const lang = (g.paths || []).filter((p) => p[2] >= p[3] && !p[4]).sort((a, b) => b[2] - a[2])[0], xe = W / 2 - 0.3, xa = -W / 2 + jp.porchD;
  if (g.paths) g.paths = g.paths.map((p) => (p === lang ? [r2((xa + xe) / 2), p[1], r2(xe - xa), p[3]] : [mx(p[0])].concat(p.slice(1))));
  // Der freistehende Schuppen geht in der Veranda auf: Ausbauten, Solarmodule und Wasser bleiben. Die Möbel der alten Veranda ziehen mit um.
  g.shed = { x: 0, z: 0, kit: sanKit({ solar: (g.shed.kit && g.shed.kit.solar) || 0, size: (g.shed.kit && g.shed.kit.size) || 'mittel' }) }; delete g.build;
  drauf.forEach((o, i) => { o.x = r2(-W / 2 + 0.95 + (i % 2) * 0.05); o.z = r2(-0.2 + 0.2 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 1.15); o.y = jp.porchY; if (o.k === 'holzbank' || SITZE.includes(o.k)) o.r = 1; });
  // liegt nach dem Zusammenrücken etwas übereinander, nimmt es den nächsten freien Platz
  if (f < 0.999) { const P = platzFinder(g, W, D0, n0, null, true); const bx = (b) => { const w = (b.nx || (b.rows ? b.rows[0].length : 4)) * 0.15, d = (b.nz || (b.rows ? b.rows.length : 3)) * 0.15; return [-w, w, -d, d]; };
    g.trees.forEach((t) => P.setzen(t, [-0.3, 0.3, -0.3, 0.3], 0.1)); g.beds.forEach((b) => P.setzen(b, bx(b), 0.15)); [[g.pond, 1], [g.heap, 0.45], [g.heap2, 0.45]].forEach(([o, r]) => P.setzen(o, [-r, r, -r, r], 0.1)); }
};
const SITZE = ['gelbebank', 'plastikstuhl', 'monobloc'];
// Grundstück vergrößern oder verkleinern: Haus, Terrasse und Beete behalten ihren Abstand zum Nord- und Westrand, gewachsen wird im Süden und Osten
const landRuecken = (dw, dd) => {
  if (!REG.house || (!ligTerrace() && !jpHof())) return; if (jpHof()) GARD.ost = Math.max(1.1, (GARD.ost || OST0) + dw); const dx = jpHof() ? -dw / 2 : 0, dz = ligTerrace() ? -dd / 2 : 0; if (!dx && !dz) return;
  const zw = wegZ();
  schieben(dx, dz, (p) => (jpHof() && p[2] >= p[3] && !p[4] && p[1] === zw ? [-(HAUSREST.w - jpHof().porchD) / 2, p[1], GARD.lawn.w - jpHof().porchD - HAUSREST.w, p[3]] : [p[0] + dx, p[1] + dz].concat(p.slice(2))));
};

// ---- Schuppen am Haus (Japan) und Lage gedrehter Schuppen ----
// Die Veranda (Engawa) ist der Schuppen der Region: fest am Haus, um 90 Grad gedreht (vorn ist Osten), auf ihr stehen Schrank und Werkbank.
const amHaus = () => !!jpHof();
const schuppenAnsHaus = () => { const s = GARD.shed, L = GARD.lawn, len = shedDim().w; s.x = -L.w / 2 + jpHof().porchD / 2; s.z = Math.round(Math.max(-0.2, -0.2 - L.d / 2 + 1.35 + len / 2) * 100) / 100; s.rot = 90; };
// Punkt aus dem Koordinatensystem des Schuppens (x nach rechts, z zur Tür) in den Garten
const shedW = (lx, lz) => { const a = (GARD.shed.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [GARD.shed.x + lx * c + lz * s, GARD.shed.z - lx * s + lz * c]; };
// halbe Grundfläche in Gartenrichtung, gedreht vertauscht
const shedHalb = (k) => { const S = shedDim(k); return GARD.shed.rot === 90 ? [S.d / 2, S.w / 2] : [S.w / 2, S.d / 2]; };
// Orte am Schuppen, örtlich: Platz vor Tür oder Schrank, Werkbank, Bodenhöhe
const shedVorn = () => { const S = shedDim(), [x, z] = amHaus() ? shedW(-S.w / 2 + 0.45, 0.35) : shedW(-0.18 * S.w, S.d / 2 + 0.6); return { x, z }; };
const rostLok = (n) => { const S = shedDim(); return [S.w * 0.24 + n * 0.86, S.d / 2 + 0.75]; }; // Platz des n-ten Trockenrosts vor der Hütte
const werkbankLok = () => { const S = shedDim(); return amHaus() ? [S.w / 2 - 1.05, -S.d / 2 + 0.42] : [-S.w / 2 - 0.42, 0]; };
const bodenY = () => (amHaus() ? jpHof().porchY : 0);
const SHN = () => (amHaus() ? { n: 'Veranda', am: 'an der Veranda', dach: 'Verandadach' } : { n: 'Schuppen', am: 'am Schuppen', dach: 'Schuppendach' });

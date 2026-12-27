// ---------- Gelände aus Bausteinen (Etappen F5 und Y4) ----------
// REG.gelaende nennt die Bausteine der Region, jeder für sich und frei kombinierbar; was fehlt, gibt es nicht:
//   terrasse: { y, d, becken, toepfe }  obere Ebene am Nordrand mit Stützmauer und Treppe: Höhe, Tiefe, Steinbecken und Kübel darauf
//   mauer: { N, W, O, S }               Mauer je Seite (Katalog MAUERART in 60c-einfassung.js)
//   veranda: { y, d }                   Veranda am Westrand vor dem Haus, sie ersetzt den Schuppen (shedStyle 'engawa')
//   bach: { ost }                       Bach von Nord nach Süd mit Brücke; ost: Abstand vom Ostrand im neuen Garten
//   kanal: { ufer, streifen, kanal, rand }  Ufer im Norden, davor Beetstreifen im Wasser mit Stegen (29k-, 59e-kanal.js)
//   innen: Bauart aus HUELLE            der Garten liegt unter Glas (hRaum in 28h-huelle.js), beheizt mit REG.treibhaus (29t-treibhaus.js)
//   hof: { d, tuer, topf, boden }       Streifen im Freien am Südrand, außerhalb des Glases (29t-treibhaus.js)
//   strasse: { gehweg, fahrbahn, hydrant, tor }  Bürgersteig und Straße außerhalb des Südrands mit Passanten (29s-, 67s-strasse.js)
// Das Wohnhaus steht in REG.house, die Einfassung in REG.edge, das Land zum Erweitern in REG.erweiterung.
// Hier steht, wie hoch der Boden an einer Stelle liegt (terraceY), was die Figur nicht betreten kann (gelSperre), wo Beete stehen dürfen
// (gRect, gelBeet) und wie Gärten aus älteren Versionen umgebaut werden (umbauF5).
// Ohne Bausteine ist der Garten eben (Süddeutschland): alle Funktionen geben dort 0, null oder false zurück.
const GEL = REG.gelaende || {};
const TERR = { st: 1.1, tief: 0.72 }; // Treppe der Terrasse: Breite und Länge in Metern
const HAUSREST = { w: 0.3, bach: 5 }; // Streifen vor der Veranda, Streifen mit Bach und dem Ufer dahinter im Osten
// Der Bach liegt GARD.ost Meter vom Ostrand entfernt; dahinter ist Platz für Beete und Bäume. Wächst das Grundstück, wächst dieses Ufer.
const OST0 = (GEL.bach && GEL.bach.ost) || 4.2, bachMitte = (g) => (g || GARD).lawn.w / 2 - ((g || GARD).ost || OST0);
const BREIT = !!(GEL.veranda || GEL.bach || GEL.kanal), landMax = () => (BREIT ? 24 : LAWNMAX); // Veranda und Bach nehmen Platz weg: das Grundstück darf breiter sein
const LANDMIN = BREIT ? 11 : GEL.terrasse ? 8 : 6;
const BACHZ = 0.8; // so weit bleibt links und rechts der Bachmitte alles frei
const westRand = () => (GEL.veranda ? GEL.veranda.d + HAUSREST.w : 0); // so viel fehlt den Beeten im Westen
const terrasse = () => {
  const h = GEL.terrasse; if (!h) return null;
  // t3: Tiefe der dritten Terrasse, die nach der Erweiterung im Norden dazukommt (29b-land.js), sonst 0. Dann ist z0 die Kante zur dritten Terrasse.
  const t3 = t3Tiefe(), zN = -0.2 - GARD.lawn.d / 2, ty = h.y; return { ty, t3, ty3: ty + T3H, zN, z0: zN + t3, zEdge: zN + t3 + h.d, stX: -0.15, stW: TERR.st };
};
const oberes = () => (GEL.terrasse ? GEL.terrasse.d + t3Tiefe() : 0); // so tief ist alles, was höher liegt
const nordKante = () => { const tr = terrasse(); return tr ? tr.zEdge : -0.2 - GARD.lawn.d / 2; }; // Nordrand der unteren Ebene
// Hauptweg von West nach Ost: an ihm liegen der Trittstein der Veranda und die Brücke
const wegZ = () => { const p = (GARD.paths || []).filter((q) => q[2] >= q[3] && !q[4]).sort((a, b) => b[2] - a[2])[0]; return p ? p[1] : 1.3; };
const veranda = () => {
  const h = GEL.veranda; if (!h) return null;
  const L = GARD.lawn, len = shedDim().w, m = Math.max(-0.2, nordKante() + 1.35 + len / 2), x0 = -L.w / 2, z0 = m - len / 2, z1 = m + len / 2, a = Math.max(z0 + 0.6, Math.min(z1 - 0.6, wegZ()));
  return { x0, x1: x0 + h.d, z0, z1, y: h.y, len, stufen: [a, a > m ? z0 + 1.7 : z1 - 0.8] };
};
const bachX = (z) => bachMitte() + 0.15 * Math.sin(z * 1.05 + 0.6) + 0.05 * Math.sin(z * 2.7);
const BACHB = 0.34, BRUECKE = 0.5; // halbe Breite von Bach und Brücke
// Mit einer Terrasse entspringt der Bach am Fuß ihrer Mauer, sonst kommt er vom Nordrand
const bachDa = (z) => !!GEL.bach && !(GEL.terrasse && z < nordKante());
// Bei einer Erweiterung über den Bach nach Osten entsteht die Holzbrücke erst mit dem ersten Bauschritt
const brueckeDa = () => { if (!GEL.bach) return false; if (typeof landDef !== 'function' || typeof landStand !== 'function') return true; const E = landDef(); if (!E || E.seite !== 'O') return true; return (typeof landFertig === 'function' && landFertig()) || landStand() >= 1; };
const aufBruecke = (x, z) => brueckeDa() && bachDa(z) && Math.abs(z - wegZ()) < BRUECKE && Math.abs(x - bachX(z)) < BACHB + 0.45;
const imBach = (x, z, m) => imWasser(x, z, m) || bachDa(z) && Math.abs(x - bachX(z)) < BACHB + (m || 0);
const terraceY = (x, z) => {
  const tr = terrasse();
  if (tr) {
    if (tr.t3 && z <= tr.z0) return tr.ty3;
    if (tr.t3 && z <= tr.z0 + T3TIEF && Math.abs(x - tr.stX) <= tr.stW / 2 + 0.06) return tr.ty3 - T3H * (z - tr.z0) / T3TIEF;
    if (z <= tr.zEdge) return tr.ty;
    if (Math.abs(x - tr.stX) <= tr.stW / 2 + 0.06 && z <= tr.zEdge + TERR.tief) return tr.ty * (1 - (z - tr.zEdge) / TERR.tief);
  }
  const v = veranda();
  if (v && x <= v.x1) return z >= v.z0 && z <= v.z1 ? v.y : 0;
  if (v && x <= v.x1 + 0.45 && v.stufen.some((s) => Math.abs(z - s) < 0.45)) return v.y / 2;
  if (KAN) return aufSteg(x, z) && !landStueck(x, z, 0.12) ? 0.07 : 0;
  return aufBruecke(x, z) ? 0.14 * Math.max(0, 1 - Math.pow((x - bachX(z)) / (BACHB + 0.45), 2)) : 0;
};
const aufTreppe = (x, z) => { const tr = terrasse(); return !!tr && Math.abs(x - tr.stX) < tr.stW / 2 + 0.12 && ((z > tr.zEdge - 0.35 && z < tr.zEdge + TERR.tief + 0.1) || (tr.t3 > 0 && z > tr.z0 - 0.35 && z < tr.z0 + T3TIEF + 0.1)); };
// feste Dinge des Geländes, um die herum gelaufen wird: [Art, x, z, halbe Breite oder Radius, halbe Tiefe]
const gelFest = () => {
  const tr = terrasse(); if (!tr) return hofFest();
  const kx = GARD.lawn.w / 10.2, z = tr.z0 + 0.27;
  return (GEL.terrasse.becken ? [['r', -2.95 * kx, tr.z0 + 0.37, 0.88, 0.52]] : []).concat(!GEL.terrasse.toepfe ? [] : [['c', -1.75 * kx, z, 0.3], ['c', 0.72, z, 0.3], ['c', tr.stX - tr.stW / 2 - 0.26, tr.zEdge - 0.16, 0.24], ['c', tr.stX + tr.stW / 2 + 0.26, tr.zEdge - 0.16, 0.24]]);
};
// Kanten, über die niemand läuft: Mauer neben der Treppe, Rand der Veranda neben den Trittsteinen, der Bach neben der Brücke
const gelSperre = (() => { let k = null, tr, v, b; return (x, z, key) => {
  if (key !== k) { k = key; tr = terrasse(); v = veranda(); b = GEL.bach && wegZ(); }
  if (tr && (Math.abs(z - tr.zEdge) < 0.2 || (tr.t3 > 0 && Math.abs(z - tr.z0) < 0.2)) && Math.abs(x - tr.stX) > tr.stW / 2 - 0.04) return true;
  if (v) {
    if (Math.abs(x - v.x1) < 0.12 && z > v.z0 - 0.12 && z < v.z1 + 0.12 && !v.stufen.some((s) => Math.abs(z - s) < 0.38)) return true;
    if (x < v.x1 + 0.12 && (Math.abs(z - v.z0) < 0.12 || Math.abs(z - v.z1) < 0.12)) return true;
    if (x < v.x0 + 0.45 && z > v.z0 && z < v.z1) return true; // direkt an der Hauswand
  }
  if (hofWand(x, z) || (KAN && !landStueck(x, z, 0.16) && !aufSteg(x, z))) return true;
  return !!GEL.bach && !(tr && z < tr.zEdge) && Math.abs(x - bachX(z)) < BACHB + 0.12 && (!brueckeDa() || Math.abs(z - b) > BRUECKE - 0.12);
}; })();
const gelKey = () => (GEL.hof ? JSON.stringify([hofZ(), hofTuer()]) : GEL.terrasse || BREIT ? JSON.stringify([terrasse(), veranda(), BREIT && wegZ(), GARD.lawn.w, GARD.ost].concat(KAN ? [GARD.lawn.d, GARD.stege] : [])) : '');
// Fläche, auf der Beete, Bäume und Kompost stehen dürfen (ab der Veranda; der Bach ist in vonMauer und nurUnten ausgenommen)
const gRect = () => { const L = GARD.lawn; return { x0: -L.w / 2 + westRand(), x1: L.w / 2, z0: -0.2 - L.d / 2, z1: -0.2 + L.d / 2 }; };
// Bäume, Teich, Kompost und Schuppen stehen unterhalb der Terrasse: oben ist der Boden dafür zu flach, und Wurzeln drücken die Trockenmauer heraus
const nurUnten = (x, z, m) => { const r = gRect(), tr = terrasse(); return !imWasser(x, z, Math.min(m, 0.5)) && !(GEL.hof && (Math.abs(z - hofZ()) < m + 0.12 || (Math.abs(x - hofTuer()) < 0.5 + m && Math.abs(z - hofZ()) < 0.8 + m) || hofFest().some(([, a, b, r2]) => Math.hypot(x - a, z - b) < r2 + m))) && x - m >= r.x0 && x + m <= r.x1 && !(GEL.bach && Math.abs(x - bachMitte()) < BACHZ + m) && (!tr || (z - m >= tr.zEdge + 0.15 && !(Math.abs(x - tr.stX) < tr.stW / 2 + m && z - m < tr.zEdge + 0.95))); };
// Beet (halbe Maße hw, hd) von der Mauerkante, der Treppe und dem Bach wegschieben, dorthin, wo es näher und Platz ist
const vonBach = (o, hw) => { const m = bachMitte(), r = BACHZ + hw; if (GEL.bach && Math.abs(o.x - m) < r) o.x = o.x > m && m + r + hw <= GARD.lawn.w / 2 ? m + r : m - r; return o; };
const vonMauer = (o, hw, hd) => {
  const tr = terrasse(); if (!tr) return vonKanal(vonWand(vonBach(o, hw), hd), hw, hd);
  if (o.z >= tr.zEdge) vonBach(o, hw); const oben = o.z < tr.zEdge, stufe = Math.abs(o.x - tr.stX) < tr.stW / 2 + 0.08 + hw;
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
const mauerWarm = (b) => mauerW(b) + formWarm(b) + (amKanal(b) ? VONUNTEN.frost : 0);
const mauerW = (b) => { const tr = terrasse(); if (!tr) return 0; if (b.y0 > 0) return b.z - b.d / 2 - (b.y0 > tr.ty ? tr.zN : tr.z0) < 1.5 ? 1.5 : 1; return b.z - b.d / 2 - tr.zEdge < 0.8 ? 0.5 : 0; };
const sickerZiel = (b) => { const tr = terrasse(); if (!tr || !(b.y0 > 0)) return []; const k = b.y0 > tr.ty ? tr.z0 : tr.zEdge; return BEDS.filter((o) => (o.y0 || 0) < b.y0 && o.z - o.d / 2 >= k - 0.01 && o.z - o.d / 2 - k < SICKERWEIT && Math.abs(o.x - b.x) < (o.w + b.w) / 2 + 0.3); };
const hangText = (b) => { const w = mauerW(b); return b.y0 > 0 ? 'Obere Terrasse: in Frostnächten etwa ' + String(w).replace('.', ',') + ' Grad milder, trocknet aber schneller aus.' + (sickerZiel(b).length ? ' Überschüssiges Wasser sickert zu ' + beetQs(sickerZiel(b)) + '.' : '') : w ? 'Am Mauerfuß: Die Steine geben nachts Wärme ab' + (BEDS.some((o) => sickerZiel(o).includes(b)) ? ', und Wasser von der oberen Terrasse sickert hierher.' : '.') : ''; };

// ---- Umbau von Gärten bis v0.36 (GARD.mass 2 → 3) ----
// Es kommt Land dazu, nichts rückt zusammen: Ligurien bekommt eine tiefere obere Terrasse (2,4 → 3,4 m), Japan im Westen einen Streifen
// für Haus und Veranda und im Osten einen für den Bach und das Ufer dahinter. Nur wenn ein Garten dabei an die Grenze von 24 m stößt, rückt alles etwas zusammen.
const umbauF5 = (g) => {
  const lig = GEL.terrasse, jp = GEL.veranda; if (!lig && !(jp && GEL.bach)) return;
  const r2 = (v) => Math.round(v * 20) / 20, W0 = g.lawn.w, D0 = g.lawn.d, deko = Array.isArray(g.deko) ? g.deko.filter((o) => o && Number.isFinite(o.x) && Number.isFinite(o.z)) : [];
  const alle = g.beds.concat(g.trees, [g.heap, g.heap2, g.pond, g.bath, g.dogCorner, g.scare, g.tankAt], jp ? [] : [g.shed]).filter(Boolean);
  if (lig) {
    const D = Math.min(LAWNMAX, D0 + 1), t0 = 2.4, t1 = lig.d, n0 = -0.2 - D0 / 2, n1 = -0.2 - D / 2;
    const mz = (z) => { const u = z - n0; return r2(u <= t0 ? n1 + u : n1 + t1 + (u - t0) * (D - t1) / (D0 - t0)); };
    alle.concat(deko).forEach((o) => { o.z = mz(o.z); }); if (g.paths) g.paths = g.paths.map((p) => [p[0], mz(p[1])].concat(p.slice(2)));
    g.lawn = { w: W0, d: D };
    const P = platzFinder(g, W0, D, n1, n1 + t1), oben = (o) => o && o.z < n1 + t1 + 0.3, S = SHEDSIZE[(g.shed.kit || {}).size] || SHEDSIZE.mittel;
    if (oben(g.shed)) P.setzen(g.shed, [-S.w / 2 - 0.75, S.w / 2 + 1.15, -S.d / 2 - 0.15, S.d / 2 + 0.7], 0.2, true, true);
    g.trees.forEach((t) => { if (oben(t)) { P.weg(t); P.setzen(t, [-0.5, 0.5, -0.5, 0.5], 0.2, true, true); } });
    [[g.heap, 0.45], [g.heap2, 0.45], [g.pond, 1.3]].forEach(([o, r]) => { if (oben(o)) P.setzen(o, [-r, r, -r, r], 0.2, true, true); });
    return;
  }
  const plus = jp.d + HAUSREST.w + HAUSREST.bach, W = Math.min(landMax(), W0 + plus), f = (W - plus) / W0, x0 = -W / 2 + jp.d + HAUSREST.w, mx = (x) => r2(x0 + (x + W0 / 2) * f);
  const drauf = deko.filter((o) => o.y > 0), n0 = -0.2 - D0 / 2;
  alle.concat(deko.filter((o) => !(o.y > 0))).forEach((o) => { o.x = mx(o.x); });
  g.lawn = { w: W, d: D0 };
  const lang = (g.paths || []).filter((p) => p[2] >= p[3] && !p[4]).sort((a, b) => b[2] - a[2])[0], xe = W / 2 - 0.3, xa = -W / 2 + jp.d;
  if (g.paths) g.paths = g.paths.map((p) => (p === lang ? [r2((xa + xe) / 2), p[1], r2(xe - xa), p[3]] : [mx(p[0])].concat(p.slice(1))));
  // Der freistehende Schuppen geht in der Veranda auf: Ausbauten, Solarmodule und Wasser bleiben. Die Möbel der alten Veranda ziehen mit um.
  g.shed = { x: 0, z: 0, kit: sanKit({ solar: (g.shed.kit && g.shed.kit.solar) || 0, size: (g.shed.kit && g.shed.kit.size) || 'mittel' }) }; delete g.build;
  drauf.forEach((o, i) => { o.x = r2(-W / 2 + 0.95 + (i % 2) * 0.05); o.z = r2(-0.2 + 0.2 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 1.15); o.y = jp.y; if (o.k === 'holzbank' || SITZE.includes(o.k)) o.r = 1; });
  // liegt nach dem Zusammenrücken etwas übereinander, nimmt es den nächsten freien Platz
  if (f < 0.999) { const P = platzFinder(g, W, D0, n0, null, true); const bx = (b) => { const w = (b.nx || (b.rows ? b.rows[0].length : 4)) * 0.15, d = (b.nz || (b.rows ? b.rows.length : 3)) * 0.15; return [-w, w, -d, d]; };
    g.trees.forEach((t) => P.setzen(t, [-0.3, 0.3, -0.3, 0.3], 0.1)); g.beds.forEach((b) => P.setzen(b, bx(b), 0.15)); [[g.pond, 1], [g.heap, 0.45], [g.heap2, 0.45]].forEach(([o, r]) => P.setzen(o, [-r, r, -r, r], 0.1)); }
};
const SITZE = ['gelbebank', 'plastikstuhl', 'monobloc'];
// Grundstück vergrößern oder verkleinern: Haus, Terrasse und Beete behalten ihren Abstand zum Nord- und Westrand, gewachsen wird im Süden und Osten
const landRuecken = (dw, dd) => {
  if (!GEL.terrasse && !BREIT) return; if (GEL.bach) GARD.ost = Math.max(1.1, (GARD.ost || OST0) + dw); const dx = BREIT ? -dw / 2 : 0, dz = GEL.terrasse || KAN ? -dd / 2 : 0; if (!dx && !dz) return;
  landSchieben(dx, dz);
};
// Alles um dx, dz verschieben; vor einer Veranda reicht der Hauptweg weiter vom Haus bis an den Ostrand
const landSchieben = (dx, dz) => { const zw = wegZ(), v = GEL.veranda; schieben(dx, dz, (p) => (v && p[2] >= p[3] && !p[4] && p[1] === zw ? [-(HAUSREST.w - v.d) / 2, p[1] + dz, GARD.lawn.w - v.d - HAUSREST.w, p[3]] : [p[0] + dx, p[1] + dz].concat(p.slice(2)))); };

// ---- Wohnhaus am Rand (REG.house, Bild in 60c-einfassung.js) ----
const HOUSEM = 1.75, HAUSH = 4; // Bastelgröße in Meter, Höhe für den Schatten
const hausSeite = () => (REG.house ? REG.house.seite : null);
// Schatten des Hauses im Lichtmodell: eine Wand am Gartenrand [x0, z0, x1, z1, Höhe]
const hausWand = () => {
  const h = REG.house; if (!h) return brandWand(); const r2 = (v) => Math.round(v * 100) / 100, l = h.w * HOUSEM / 2 - 0.1, x = GARD.lawn.w / 2, z = -0.2 - GARD.lawn.d / 2;
  return h.seite === 'N' ? [[r2(-l), z, r2(l), z, HAUSH + (GEL.terrasse ? GEL.terrasse.y : 0)]] : [[h.seite === 'O' ? x : -x, r2(-0.2 - l), h.seite === 'O' ? x : -x, r2(-0.2 + l), HAUSH]];
};

// ---- Schuppen am Haus und Lage gedrehter Schuppen ----
// Die Veranda (Engawa) ist, wo es sie gibt, der Schuppen der Region: fest am Haus, um 90 Grad gedreht (vorn ist Osten), auf ihr stehen Schrank und Werkbank.
const amHaus = () => !!GEL.veranda;
const schuppenAnsHaus = () => { const s = GARD.shed, L = GARD.lawn, len = shedDim().w; s.x = -L.w / 2 + GEL.veranda.d / 2; s.z = Math.round(Math.max(-0.2, nordKante() + 1.35 + len / 2) * 100) / 100; s.rot = 90; };
// Punkt aus dem Koordinatensystem des Schuppens (x nach rechts, z zur Tür) in den Garten
const shedW = (lx, lz) => { const a = (GARD.shed.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [GARD.shed.x + lx * c + lz * s, GARD.shed.z - lx * s + lz * c]; };
// halbe Grundfläche in Gartenrichtung, gedreht vertauscht
// Rechteck um die Hütte in ihren eigenen Richtungen (links, rechts, hinten, vorn; vorn ist die Tür) als Fläche im Garten
const shedRect = (l, r, h, v, x, z, rot) => {
  const n = ((rot == null ? GARD.shed.rot || 0 : rot) / 90 % 4 + 4) % 4, dreh = (a, b) => (n === 0 ? [a, b] : n === 1 ? [b, -a] : n === 2 ? [-a, -b] : [-b, a]), [ax, az] = dreh(l, h), [bx, bz] = dreh(r, v);
  return { x0: x + Math.min(ax, bx), x1: x + Math.max(ax, bx), z0: z + Math.min(az, bz), z1: z + Math.max(az, bz) };
};
const TUERNACH = { 0: 'Süden', 90: 'Osten', 180: 'Norden', 270: 'Westen' };
const shedHalb = (k) => { const S = shedDim(k); return GARD.shed.rot % 180 ? [S.d / 2, S.w / 2] : [S.w / 2, S.d / 2]; };
// Orte am Schuppen, örtlich: Platz vor Tür oder Schrank, Werkbank, Bodenhöhe
const shedVorn = () => { const S = shedDim(), [x, z] = amHaus() ? shedW(-S.w / 2 + 0.45, 0.35) : shedW(-0.18 * S.w, S.d / 2 + 0.6); return { x, z }; };
const rostLok = (n) => { const S = shedDim(); return [S.w * 0.24 + n * 0.86, S.d / 2 + 0.75]; }; // Platz des n-ten Trockenrosts vor der Hütte
const werkbankLok = () => { const S = shedDim(); return amHaus() ? [S.w / 2 - 1.05, -S.d / 2 + 0.42] : [-S.w / 2 - 0.42, 0]; };
const bodenY = () => (amHaus() ? GEL.veranda.y : 0);
const SHN = () => (amHaus() ? { n: 'Veranda', am: 'an der Veranda', dach: 'Verandadach' } : GIBT.huette ? (REG.labels || {}).huette ? { n: 'Hütte', den: 'die Hütte', am: 'an der Hütte', dach: 'Hüttendach' } : { n: 'Schuppen', den: 'den Schuppen', am: 'am Schuppen', dach: 'Schuppendach' } : { n: 'Werkzeugkiste', am: 'an der Werkzeugkiste', dach: 'Werkzeugkiste' });

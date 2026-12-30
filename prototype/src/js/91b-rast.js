// ---------- Pause (A5, Etappe 1b): die Figur setzt sich hin und macht Rast ----------
// Reine Darstellung und Verhalten: Simulation und Vergleichsstand bleiben unberührt. Im Code heißt die Figuren-Pause durchgehend rast
// (die angehaltene Zeit ist st.speed === 0, Knopf #tempoBtn in 83-cozy.js); das Paketfeld heißt pause wie in der Roadmap.
// Mechanik für alle Regionen gleich, Inhalt aus REG.pause (Vesper in 15-region-sued.js): Orte, Essen, Trinken, Dauer, Sprüche.
// Ablauf: Platz suchen (rastSpot) → hingehen (FIG.queue mit rast) → sitzen (FIG.act, Haltung sit in 64-figur.js) → aufstehen.
// Beendet wird sie sofort durch einen Befehl (jeder neue Weg, jede Arbeit, Mähen), Gewitter oder neuen dringenden Gießbedarf (rastGuard).
// Auf dem Platz bleiben Tasse und Krümel bis zum nächsten Tag; Hund, eigene Katze und Spatzen kommen dazu (nur Bild).
const SZRC = STYLE.g('szene'); // Farben im Stil-Paket (00d-stil-bauten.js)
const RAST = { on: false, phase: '', q: null, spot: null, t0: 0, until: 0, kit: '', chk: 0, chk2: 0, next: 0, p: 0.4, ign: null, said: 0, trace: null, birdsUntil: 0, n: 0 };
// Zeit-Pause ist etwas anderes: hier gilt nur, ob die Figur gerade nichts Wichtiges tut
const rastOk = (t) => isCozy() && chr.visible && tourI < 0 && !dlg.open && st.speed < 1 && st.lvl === 'garden' && !FIG.mow && !document.hidden;
const rastUrgent = () => czTasks(Math.floor(st.day)).filter(czUrgent).map((x) => x.key);
const rastStorm = (d) => { const q = dI(d); return !!(WX.storm && WX.storm[q]) || (WX.rain[q] >= 15 && WX.tmax[q] >= 20); }; // Gewitter: Sturmtag oder Starkregen im warmen Wetter
// Welt aus Schuppen-Koordinaten (x nach rechts, z zur Tür), mit Drehung des Schuppens
const rastShed = (lx, lz) => { const a = shedAngle(), c = Math.cos(a), s = Math.sin(a); return [SHED.x + lx * c + lz * s, SHED.z - lx * s + lz * c]; };
// Sitzmöbel: Sitzpunkt auf der Vorderkante, gedreht wie das Möbel (dk.r in Vierteldrehungen, vorn ist +z), Sitzhöhe je Möbel und Region.
// Die Figur geht zu einem freien Feld davor und setzt sich erst dort hin. Ist davor kein Platz (Bank dicht am Beet), gilt der Sitz als unerreichbar.
const TISCHE = ['metalltisch', 'kabelrolle'];
const SITZBANK = ['holzbank', 'gelbebank', 'fliesenbank', 'haengematte'], SEATH = { get holzbank() { return bankArt().h; }, gelbebank: 0.48, fliesenbank: 0.46, haengematte: 0.5, stuhl: 0.46 }, SEATHIP = 0.42; // Oberkante der Sitzfläche; Gesäß über den Füßen im Bild „sit“
const seatDir = (dk) => { const a = (dk.r || 0) * Math.PI / 2; return [Math.sin(a), Math.cos(a)]; };
const seatOf = (dk) => {
  const [fx0, fz0] = seatDir(dk), bk = SITZBANK.includes(dk.k), sh = bk ? SEATH[dk.k] : SEATH.stuhl, vor = dk.k === 'gelbebank' ? 0.05 : 0.16; // schmales Brett: weiter hinten sitzen
  const beide = dk.k === 'gelbebank' || (dk.k === 'holzbank' && (typeof bankArt === 'function' && (bankArt().form === 'stein' || bankArt().form === 'flach')));
  buildGrid();
  for (const sgn of beide ? [1, -1] : [1]) {
    const fx = fx0 * sgn, fz = fz0 * sgn, q = nearestFree(dk.x + fx * 0.7, dk.z + fz * 0.7); if (q < 0) continue;
    const [ax, az] = gPos(q); if ((ax - dk.x) * fx + (az - dk.z) * fz < 0.15 || Math.hypot(ax - dk.x, az - dk.z) > 1.25) continue;
    return { x: dk.x + fx * vor, z: dk.z + fz * vor, y: Math.max(0, sh - SEATHIP) + Math.max(0, (dk.y || 0) - terraceY(dk.x, dk.z)), h: sh, fx, fz, ax, az };
  }
  return null;
};
const tableAt = (tables, dk) => { const t = tables.slice().sort((u, v) => Math.hypot(u.x - dk.x, u.z - dk.z) - Math.hypot(v.x - dk.x, v.z - dk.z))[0]; return t && Math.hypot(t.x - dk.x, t.z - dk.z) < 2.2 ? t : null; };
// Tasse und Brotzeit: auf dem Tisch, sonst neben der Figur auf der Bank, beim Stuhl auf dem Boden daneben
const unterDach = (x, z) => {
  if ((typeof amHaus === 'function' && amHaus()) || (typeof GIBT !== 'undefined' && GIBT.huette)) {
    const [cx, cz] = rastShed(0, SHED.d / 2 + 0.6);
    if (Math.hypot(x - cx, z - cz) < Math.max(SHED.w * 0.65, 2.2)) return 1;
  }
  return (GARD.deko || []).some((q) => q.k === 'casita' && Math.hypot(x - q.x, z - q.z) < 2.2) ? 1 : 0;
};
const seatSpot = (k, dk, s, t) => {
  const bank = k === 'bank', side = bank ? 0.48 : 0.5, near = GARD.trees.some((T) => Math.hypot(T.x - dk.x, T.z - dk.z) < 1.8 && schattenBaum(T));
  return { k, x: s.ax, z: s.az, seat: s, tx: t ? t.x : dk.x + s.fz * side, tz: t ? t.z : dk.z - s.fx * side, ty: t ? 0.74 : bank ? s.h : 0, roof: unterDach(dk.x, dk.z), shade: near ? 1 : 0, hasTable: !!t };
};
// Pausenplätze: x, z = wo die Figur sitzt; tx, tz, ty = wo Tasse und Brotzeit stehen; roof = unter dem Dach; shade = im Schatten
const RASTSPOT = {
  werkbank: () => (GARD.ups && GARD.ups.bench ? amHaus() ? (([x, z], [tx, tz]) => ({ k: 'werkbank', x, z, tx, tz, ty: 0.92 + bodenY(), roof: 1, shade: 1 }))(shedW(SHED.w / 2 - 1.05, 0.3), shedW(...werkbankLok())) : (([x, z], [tx, tz]) => ({ k: 'werkbank', x, z, tx, tz, ty: 0.92, roof: 1, shade: 1 }))(shedW(-SHED.w / 2 - 1.1, 0.04), shedW(-SHED.w / 2 - WERKB.x, 0)) : null),
  schwelle: () => { if (amHaus()) { const [x, z] = shedW(0.9, 0.3), [tx, tz] = shedW(1.4, 0.35); return { k: 'schwelle', x, z, tx, tz, ty: bodenY(), roof: 1, shade: 1 }; } const [x, z] = rastShed(-0.18 * SHED.w, SHED.d / 2 + 0.4), [tx, tz] = rastShed(-0.18 * SHED.w + 0.5, SHED.d / 2 + 0.45); return { k: 'schwelle', x, z, tx, tz, ty: 0, roof: +GIBT.huette, shade: +GIBT.huette }; },
  rasenrand: () => ({ k: 'rasenrand', x: LAWN.x + LAWN.w * 0.12, z: LAWN.z + LAWN.d / 2 - 0.45, tx: LAWN.x + LAWN.w * 0.12 + 0.32, tz: LAWN.z + LAWN.d / 2 - 0.4, ty: 0, roof: 0, shade: 0 }),
  mauer: () => (edgeSeiten('trockenmauer').some((s) => s === 'S' || s === 'W') ? { k: 'mauer', x: LAWN.x - LAWN.w / 2 + 0.6, z: LAWN.z + LAWN.d / 2 - 0.5, tx: LAWN.x - LAWN.w / 2 + 0.9, tz: LAWN.z + LAWN.d / 2 - 0.45, ty: 0, roof: 0, shade: 0 } : null),
  baum: () => { const T = GARD.trees.slice().sort((a, b) => schattenBaum(b) - schattenBaum(a) || Math.hypot(a.x - SHED.x, a.z - SHED.z) - Math.hypot(b.x - SHED.x, b.z - SHED.z))[0]; return T ? { k: 'baum', x: T.x + 0.1, z: T.z + 0.6, tx: T.x + 0.6, tz: T.z + 0.65, ty: 0, roof: 0, shade: 1 } : null; },
  casita: () => { const o = (GARD.deko || []).find((q) => q.k === 'casita'); if (!o) return null; const [fx, fz] = seatDir(o), v = dekoHalb({ k: 'casita', r: 0 })[1] + 0.18; return { k: 'casita', x: o.x + fx * v, z: o.z + fz * v, tx: o.x + fx * v + fz * 0.5, tz: o.z + fz * v - fx * 0.5, ty: 0, roof: 1, shade: 1 }; },
  bank: () => sitze(['holzbank', 'gelbebank'])[0] || null,
  stuhl: () => sitze(['plastikstuhl', 'monobloc'])[0] || null
};
// Baum, unter dem man wirklich sitzt: breite Krone, belaubt und mit Platz darunter; eine junge Staude zählt nicht
const schattenBaum = (T) => { const g = treeGeoAt(T, Math.floor(st.day)); return g.R >= 0.9 && g.leaf > 0.3 && 2 * g.cy - g.H > 0.5; };
// Alle erreichbaren Sitzmöbel, das beste zuerst: mit Tisch daneben, sonst mit Tisch in der Nähe. Der Schatten entscheidet nur zwischen mehreren (bei Hitze zuerst)
const sitze = (arten, sonne, heiss) => {
  const ds = GARD.deko || [], tables = ds.filter((d) => TISCHE.includes(d.k));
  return ds.filter((d) => arten.includes(d.k)).map((b) => { const s = seatOf(b); return s && seatSpot(SITZBANK.includes(b.k) ? 'bank' : 'stuhl', b, s, tableAt(tables, b)); }).filter(Boolean).map((sp) => {
    const td = Math.min(9, ...tables.map((t) => Math.hypot(t.x - sp.seat.x, t.z - sp.seat.z)));
    return [sp, (sp.hasTable ? 3 : td < 3.5 ? 2 : 0) + (sp.k === 'bank' ? 0.5 : 0) + (sp.shade ? heiss ? 9 : sonne ? 1 : 0 : 0) - td * 0.01]; }).sort((a, b) => b[1] - a[1]).map((q) => q[0]);
};
// Wo die Pause hingeht, in dieser Reihenfolge (Spieletest 6, 93): Bank oder Stuhl; der Platz der Region (Schwelle, Mauer, Casita); erst dann der Boden,
// unter einen Baum nur bei Wärme und wenn er groß genug ist. Bei Regen zuerst ein Dach, bei richtiger Hitze (3 °C über pause.schatten) zuerst Schatten. rastStart nimmt den ersten, zu dem ein Weg führt.
const rastListe = (d) => {
  const P = REG.pause, q = dI(d), hot = WX.tmax[q] >= P.schatten + 3, nass = wxNow.rain > 0 || wxNow.snow > 0, sunny = !nass && (WX.sun ? WX.sun[q] >= 4 : WX.rain[q] < 1);
  const get = (list) => list.filter((k) => k !== 'bank' && k !== 'stuhl' && RASTSPOT[k]).map((k) => RASTSPOT[k]()).filter(Boolean), dach = (L) => L.filter((x) => x.roof);
  const sitz = sitze([...SITZBANK, 'plastikstuhl', 'monobloc'], sunny, hot), ort = get(P.ort), eigen = ort.filter((x) => x.k !== 'rasenrand' && (x.k !== 'schwelle' || x.roof)), boden = ort.filter((x) => !eigen.includes(x)), baum = GARD.trees.some(schattenBaum) ? RASTSPOT.baum() : null, B = baum ? [baum] : [];
  if (wxNow.snow > 0 || schneeDa()) return sitz.concat(dach(eigen), dach(get(['casita', 'werkbank', 'schwelle'])), ort);
  if (nass) return dach(sitz).concat(dach(get(['casita'].concat(P.regen, ['werkbank', 'schwelle']))), B, sitz, ort);
  if (hot) return sitz.filter((x) => x.shade).concat(get(P.heiss.filter((k) => k !== 'baum' || baum)).filter((x) => x.shade), B, sitz, eigen, boden);
  return sitz.concat(eigen, WX.tmax[q] >= 18 && sunny ? B : [], boden, B);
};
const rastSpot = (d) => rastListe(d)[0] || null;
// Dauer in Millisekunden: am Wochenende oder bei Regen unter dem Dach die lange (zweite) Zahl
const rastMs = (d, sp) => { const P = REG.pause, wd = wdOf(st.year, d), long = wd === 'Sa' || wd === 'So' || (wxNow.rain > 0 && sp.roof); return P.dauer[long ? 1 : 0] * 1000 * (0.85 + 0.3 * Math.random()); };
// Beim Start: Getränk und zwei Sachen zum Essen aus dem Paket (nach Tag gemischt, damit es nicht jedes Mal dasselbe ist)
const rastKitOf = (d) => { const P = REG.pause, e = P.essen, dr = P.trinken; return dr[(d + RAST.n) % dr.length] + '|' + e[(d * 3 + RAST.n) % e.length] + '|' + e[(d * 3 + RAST.n + 2) % e.length]; };
// Sitzplatz auf ein freies Rasterfeld legen; Tasse und Brotzeit auf ein freies Feld daneben (nicht hinter Haufen, Tonne oder Beet)
const rastFit = (sp) => {
  buildGrid(); const free = (x, z) => { const q = gIdx(x, z); return q >= 0 && !!GRID.free[q]; }, q = nearestFree(sp.x, sp.z); if (q >= 0) [sp.x, sp.z] = gPos(q);
  if (sp.k === 'werkbank' || sp.hasTable || sp.seat) return;
  const bl = blockers(), clear = (x, z) => Math.min(0.6, ...bl.map(([t, bx, bz, a, b2]) => (t === 'r' ? Math.hypot(Math.max(0, Math.abs(x - bx) - a), Math.max(0, Math.abs(z - bz) - b2)) : Math.max(0, Math.hypot(x - bx, z - bz) - a))));
  const c = [[0.32, 0.04], [-0.32, 0.04], [0.04, 0.32], [0.04, -0.32], [0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]].filter(([a, b]) => free(sp.x + a, sp.z + b) && free(sp.x + a * 0.5, sp.z + b * 0.5)).sort((u, v) => clear(sp.x + v[0], sp.z + v[1]) - clear(sp.x + u[0], sp.z + u[1]));
  const o = c[0] || [0.32, 0.04];
  sp.tx = sp.x + o[0]; sp.tz = sp.z + o[1];
};
// Spruch zum Platz: pause.nur nennt je Spruch (Nummer ab 0), wann er passt: schatten, warm oder ein Platz wie schwelle
const rastSpruch = () => { const P = REG.pause, N = P.nur || {}, s = RAST.spot || {}, ok = (w) => !w || (w === 'schatten' ? !!s.shade : w === 'warm' ? WX.tmax[dI(st.day)] >= P.schatten : s.k === w); let x = ''; for (let i = 0; i < 12; i++) { x = sayV('rast'); if (ok(N[P.sprueche.indexOf(x)])) return x; } return x; };
// wahl: ein bestimmter Platz („Hier hinsetzen“ an Bank und Stuhl), sonst sucht sie selbst
const rastStart = (t, manual, wahl) => {
  if (wahl && RAST.on) rastEnd(t);
  if (RAST.on || !REG.pause) return false;
  if (!isCozy() || !chr.visible || tourI >= 0 || st.speed >= 1) return false;
  const d = Math.floor(st.day); let sp = null; const L = wahl ? [wahl] : rastListe(d); if (!L.length) return false;
  FIG.ia = null; FIG.mow = null; FIG.carry = null; FIG.slow = false;
  for (const q of L) { rastFit(q); if (walkTo(q.x, q.z)) { sp = q; break; } } if (!sp) return false; // der erste Platz, zu dem ein Weg führt
  FIG.look = { x: sp.tx, z: sp.tz };
  RAST.n++; RAST.on = true; RAST.phase = 'go'; RAST.spot = sp; RAST.t0 = t; RAST.kit = rastKitOf(d); RAST.ign = new Set(manual ? rastUrgent() : []); RAST.said = 0; RAST.said2 = 0; RAST.chk2 = t + 1500;
  RAST.q = FIG.queue = { pose: 'sit', ms: rastMs(d, sp), rast: true };
  RAST.until = 0;
  return true;
};
// Platz erreicht: Tasse und Brotzeit stellen, etwas sagen
const rastSat = (t) => {
  if (!RAST.on) return; const sp = RAST.spot; RAST.phase = 'sit';
  if (sp.seat) { const s = sp.seat; FIG.seat = s; FIG.x = s.x; FIG.z = s.z; FIG.look = { x: s.x + s.fx, z: s.z + s.fz }; } // auf das Möbel, Blick nach vorn
  RAST.t0 = t; RAST.until = FIG.act.until;
  RAST.trace = { y: st.year, d: Math.floor(st.day), x: sp.tx, z: sp.tz, h: sp.ty, kit: RAST.kit };
  say(rastSpruch(), 3400); RAST.said = 1; RAST.birdsUntil = t + (RAST.until - t) + 14000;
};
// Wer ein Möbel bewegt, auf dem die Figur sitzt (oder zu dem sie geht), lässt sie vorher aufstehen
const sitzFrei = (o) => { const s = o && RAST.on && RAST.spot && RAST.spot.seat; if (s && Math.hypot(s.x - o.x, s.z - o.z) < 1) rastEnd(performance.now()); };
const rastEnd = (t, why) => {
  if (FIG.seat) { FIG.x = FIG.seat.ax; FIG.z = FIG.seat.az; FIG.seat = null; } // aufstehen: wieder vor das Möbel
  if (!RAST.on) return; RAST.on = false; RAST.next = t + 80000 + Math.random() * 60000;
  if (RAST.phase === 'sit') { FIG.act = null; FIG.idle = t; } else if (FIG.queue === RAST.q) FIG.queue = null;
  RAST.phase = ''; RAST.q = null; if (why) say(why, 2600);
};
// Jeden Frame aus figTick: was die Pause beendet
const rastGuard = (t) => {
  if (!RAST.on) return;
  if (RAST.phase === 'go') { if (FIG.queue !== RAST.q || FIG.mow || st.speed >= 1 || tourI >= 0) rastEnd(t); return; } // ein anderer Befehl hat die Warteschlange ersetzt
  const own = FIG.act && FIG.act.pose === 'sit';
  if (!own || FIG.path.length || FIG.queue || FIG.mow || st.speed >= 1 || tourI >= 0) { rastEnd(t); return; } // Befehl: aufstehen
  if (t > RAST.chk2) {
    RAST.chk2 = t + 1500; const d = Math.floor(st.day);
    if (rastStorm(d)) { rastEnd(t, sayV('rast_ende') || 'Gewitter! Ab ins Trockene.'); return; }
    const nu = rastUrgent().find((k) => !RAST.ign.has(k)); if (nu) { rastEnd(t, sayV('rast_durst') || 'Da hat jemand Durst, ich muss los.'); return; }
    if (!RAST.said2 && t - RAST.t0 > (RAST.until - RAST.t0) * 0.5 && t > sayUntil + 1500) { RAST.said2 = 1; say(rastSpruch(), 3000); }
  }
};
// Von selbst: wenn nichts zu tun ist, ab und zu, nicht gleich nach der letzten Arbeit und nie zu oft
const rastAuto = (t) => {
  if (RAST.on || t < RAST.chk) return false; RAST.chk = t + 3500;
  if (!rastOk(t) || st.tut != null || FIG.carry || t < RAST.next || t - FIG.idle < 7000 || Math.random() > RAST.p) return false; // im Tutorial macht sie nicht von selbst Pause: „Vesper machen“ ist ein eigener Schritt
  if (rastUrgent().length || rastStorm(Math.floor(st.day))) return false;
  return rastStart(t, false);
};
// ---------- Spuren und Tiere (Bild) ----------
const RASTDRAW = kat('RASTDRAW', {
  brot: (g, x, y) => { fE(g, x, y, 7, 4.5, SZRC.brot); fE(g, x, y - 1.2, 7, 2.6, SZRC.brotKruste); fE(g, x - 2, y, 1, 0.8, SZRC.brotKorn); fE(g, x + 2, y + 0.8, 1, 0.8, SZRC.brotKorn); },
  radi: (g, x, y) => { fE(g, x, y, 4.2, 3.6, SZRC.radi); fE(g, x + 3.8, y + 0.4, 2.2, 1.2, SZRC.radiWeiss); fL(g, SZRC.radiGruen, 1.4, [[x - 3.6, y - 1], [x - 7, y - 4]]); },
  brezel: (g, x, y) => { g.strokeStyle = SZRC.brezel; g.lineWidth = 2.2; g.beginPath(); g.ellipse(x, y, 5.2, 3.4, 0, 0, 7); g.stroke(); fL(g, SZRC.brezel, 2, [[x - 3, y + 1], [x + 3, y - 1]]); fE(g, x - 4, y - 2.4, 0.8, 0.6, SZRC.brezelSalz); fE(g, x + 3, y + 2.5, 0.8, 0.6, SZRC.brezelSalz); },
  speck: (g, x, y) => { fE(g, x, y, 6.5, 2.8, SZRC.speck); fL(g, SZRC.speckRand, 1.5, [[x - 5, y - 0.6], [x + 5, y + 0.6]]); fL(g, SZRC.speckFett, 1, [[x - 5, y + 1.4], [x + 5, y + 1.4]]); },
  kaese: (g, x, y) => { fP(g, SZRC.kaese, [[x - 6, y + 3], [x + 6, y + 3], [x + 5, y - 3], [x - 4, y - 3]]); fE(g, x - 2, y, 0.9, 0.9, SZRC.kaeseLoch); fE(g, x + 2, y - 0.4, 0.7, 0.7, SZRC.kaeseLoch); },
  most: (g, x, y) => { fP(g, SZRC.becher, [[x - 5, y - 9], [x + 5, y - 9], [x + 5.5, y], [x - 5.5, y]]); fE(g, x, y - 9, 5, 1.6, SZRC.becherSchaum); fL(g, SZRC.becherRand, 1.8, [[x + 5.5, y - 7], [x + 9, y - 5], [x + 5.5, y - 2]]); },
  apfelsaft: (g, x, y) => { fP(g, SZRC.glas, [[x - 4.6, y - 10], [x + 4.6, y - 10], [x + 4, y], [x - 4, y]]); fP(g, SZRC.saft, [[x - 4.2, y - 7], [x + 4.2, y - 7], [x + 3.8, y - 0.4], [x - 3.8, y - 0.4]]); },
  focaccia: (g, x, y) => { fE(g, x, y, 8, 4.2, TOPF.lehm); fE(g, x, y - 1.2, 7.6, 2.4, TOPF.stroh); [[-3.5, -1.6], [0, -0.8], [3.5, -1.5], [-1.6, 0.8], [2.4, 0.7]].forEach(([a, b]) => fE(g, x + a, y + b, 1.0, 0.55, TOPF.bronze)); fL(g, TOPF.oliv, 1.1, [[x - 2, y - 1.8], [x - 0.2, y - 2.6]]); fL(g, TOPF.oliv, 1.1, [[x + 2.2, y - 1.1], [x + 4, y - 2]]); },
  moka: (g, x, y) => { fE(g, x, y + 0.5, 6.2, 1.8, TOPF.sand); fP(g, TOPF.papier, [[x - 4.2, y - 7.5], [x + 4.2, y - 7.5], [x + 3.1, y], [x - 3.1, y]]); fE(g, x, y - 7.2, 3.8, 1.1, TOPF.dunkelholz); fL(g, TOPF.sand, 1.6, [[x + 4.1, y - 6], [x + 6.8, y - 4.2], [x + 3.6, y - 1.6]]); },
  onigiri: (g, x, y) => { fP(g, TOPF.schnee, [[x, y - 8], [x + 7.2, y + 2.6], [x - 7.2, y + 2.6]]); fP(g, TOPF.kohle, [[x - 3.2, y - 1.6], [x + 3.2, y - 1.6], [x + 4.2, y + 2.6], [x - 4.2, y + 2.6]]); },
  hoshigaki: (g, x, y) => { fE(g, x, y, 5.8, 4.2, TOPF.terrakotta); fE(g, x, y - 0.8, 4.8, 2.8, TOPF.ocker); fL(g, TOPF.papier, 0.9, [[x - 2.5, y - 0.2], [x + 2.5, y - 0.2]]); fL(g, TOPF.dunkelholz, 1.2, [[x, y - 4], [x, y - 6.8]]); },
  ocha: (g, x, y) => { fE(g, x, y + 0.6, 5.8, 1.6, TOPF.sand); fP(g, TOPF.schiefer, [[x - 4.6, y - 7.4], [x + 4.6, y - 7.4], [x + 3.6, y + 0.2], [x - 3.6, y + 0.2]]); fE(g, x, y - 7.2, 4.2, 1.2, TOPF.oliv); }
});
const rastTraceTex = {};
const rastTex = (kit) => rastTraceTex[kit] || (rastTraceTex[kit] = hiTex(56, 34, (g) => {
  const [dr, f1, f2] = kit.split('|');
  fE(g, 24, 29, 20, 4, SZRC.brettSchatten); fP(g, SZRC.brett, [[6, 22], [42, 22], [44, 28], [4, 28]]); fP(g, SZRC.brettKante, [[4, 28], [44, 28], [44, 30], [4, 30]]); // Brett
  if (RASTDRAW[f1]) RASTDRAW[f1](g, 16, 19); if (RASTDRAW[f2]) RASTDRAW[f2](g, 31, 19);
  if (RASTDRAW[dr]) RASTDRAW[dr](g, 49, 29); // Tasse oder Glas
  [[10, 31], [22, 32], [37, 31], [42, 32], [28, 33], [52, 33]].forEach(([x, y], i) => fE(g, x, y, 0.9, 0.6, i % 2 ? SZRC.kruemelA : SZRC.kruemelB)); // Krümel
}));
const rastTraceM = mkFlat(0.3, 0.182);
const rastBird = [0, 1].map(() => ({ m: mkFlat(0.1, 0.083), x: 0, z: 0, t0: 0 }));
// Spatzen picken die Krümel: erst während der Pause in der Nähe, danach noch ein paar Sekunden
const rastBirdKey = () => (BIRDT['spatzpeck0'] ? 'spatz' : Object.keys(BIRD)[0]);
const animRast = (t, dt) => {
  const d = Math.floor(st.day), tr = RAST.trace, show = !!tr && isCozy() && !st.roots && tr.y === st.year && tr.d === d;
  if (!show) { rastTraceM.visible = false; rastBird.forEach((B) => { B.m.visible = false; }); return; }
  const ky = rastBirdKey(); rastTraceM.userData.w = 0.3; rastTraceM.userData.h = 0.182;
  showFlat(rastTraceM, tr.x, tr.h + 0.004, tr.z, rastTex(tr.kit)); rastTraceM.userData.face = 1;
  const nb = t < RAST.birdsUntil && (!RAST.on || t - RAST.t0 > 7000) && !(RAST.on && FIG.path.length) && !REDUCE ? 2 : 0;
  rastBird.forEach((B, i) => {
    if (i >= nb || st.speed >= 1) { B.m.visible = false; return; }
    const k = (t / 900 + i * 0.5) % 1, hop = Math.sin(((t / 650) + i) % 6.28) * 0.06;
    B.m.userData.w = BIRD[ky].w || 0.12; B.m.userData.h = B.m.userData.w * 40 / 48; B.m.userData.face = i ? -1 : 1;
    showFlat(B.m, tr.x + (i ? 0.22 : -0.2) + hop, tr.h + 0.004, tr.z + 0.12 + i * 0.04, BIRDT[ky + (k < 0.5 ? 'peck' : 'stand') + (Math.floor(t / 250 + i) % 2)] || BIRDT[ky + 'stand0']);
  });
};
// Wohin Hund und eigene Katze zur Pause kommen (null: keine Pause oder noch nicht gesessen)
const rastPetAt = (who) => { if (!RAST.on || RAST.phase !== 'sit' || !RAST.spot) return null; const s = RAST.spot; return who === 'dog' ? [s.x + 0.75, s.z + 0.55] : [s.x - 0.7, s.z + 0.55]; };
// ---------- Befehl und Menü ----------
CMD.rast = () => { if (st.speed >= 1) setSpeed(0.05); if (st.lvl !== 'garden') goGarden(); return rastStart(performance.now(), true); }; // im Zeitraffer erst langsam, sonst ginge der Befehl ins Leere; aus dem Beet zurück in den Garten, dort sitzt die Figur
// Sitzmöbel antippen: „Hier hinsetzen“ (R2-5.2); null, wenn davor kein Platz ist
const dekoSitz = (dk) => { const s = ['holzbank', 'gelbebank', 'fliesenbank', 'haengematte', 'plastikstuhl', 'monobloc', 'milchkiste'].includes(dk.k) ? seatOf(dk) : null; return s && seatSpot(SITZBANK.includes(dk.k) ? 'bank' : 'stuhl', dk, s, tableAt((GARD.deko || []).filter((d) => TISCHE.includes(d.k)), dk)); };
CMD.sitz = (id) => { const dk = dekoById(id), sp = dk && dekoSitz(dk); if (!sp) return false; if (st.speed >= 1) setSpeed(0.05); return rastStart(performance.now(), true, sp); };
CMD.rastEnd = () => rastEnd(performance.now());
OBJX.push({
  k: 'fig', mesh: () => (isCozy() && chr.visible ? (PUPPE.an && !PUPPE.fehler ? PUPPE.grp : chr) : null),
  def: () => ({ t: chrNow().name || 'Gärtnerin', i: RAST.on ? (REG.pause.n || 'Pause') + ': Die Figur ruht sich aus. Jeder neue Auftrag beendet die Pause.' : 'Gärtnern macht hungrig. Wenn nichts zu tun ist, setzt sie sich auch von selbst ab und zu hin.',
    a: [['chr', 'Aussehen ändern', true], RAST.on ? ['rastEnd', 'Weiter geht’s', true] : ['rast', REG.pause.kopf || 'Pause machen', true]].concat(RAST.on ? [] : spassMenue()) }),
  run: (a) => { objClose(); if (a === 'chr') chrEdit(false); else if (a === 'schneemann' || WASSER[a]) { if (!CMD.spass(a)) toast('Gerade ist dafür kein Platz frei.'); } else if (a === 'rast') { if (!CMD.rast()) toast('Gerade ist keine Pause möglich.'); } else CMD.rastEnd(); }
});

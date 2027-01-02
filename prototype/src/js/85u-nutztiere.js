// ---------- Nutztiere: anschaffen, Platz wählen, Stallrunde und Menüs ----------
// Neue Arten hängen sich mit NMENU[k] ein: { knoepfe(o, d) → [[Aktion, Text, an]], tun(a, o), lage(o, d) → Text, aufgaben(o, d) → Aufgaben, herde(o) → HTML, nachRunde }.
const NMENU = {};
const nutzMenge = (id) => NWARE[id].z(nutzVorrat(id));
const nutzZeile = () => { const L = Object.keys(NWARE).filter((id) => nutzVon(NWARE[id].art) && nutzVorrat(id) > 0); return L.length ? '<div class="note"><b>Von deinen Tieren:</b> ' + L.map((id) => esc(nutzMenge(id))).join(', ') + '</div>' : ''; };
const nutzWarum = (k) => { // Grund, warum es gerade nicht geht, sonst ''
  const S = NUTZ[k]; if (nutzVon(k)) return 'schon da'; if (!abStufe(S.jahr + 1)) return stufWort(S.jahr + 1);
  if (nutzBau() && nutzBau().k === k) return 'wird gerade gebaut';
  if (bqList().some((q) => q.k === 'stall' && q.nutz && q.nutz.k === k)) return 'steht in der Bauliste';
  if (GARD.build && bqList().length >= BQUEUE_MAX) return bauFrei();
  if (nutzAlle().length >= nutzMax()) return nutzMax() < 3 && landDef() ? 'Platz für zwei Arten; mit dem neuen Land passt eine dritte' : 'mehr Arten passen nicht in den Garten';
  return S.braucht ? S.braucht() : '';
};
CMD.stall = (o) => { const q = sanNutzEins(o); if (!q || (GARD.build && bqList().length >= BQUEUE_MAX) || nutzVon(q.k) || (nutzBau() && nutzBau().k === q.k) || bqList().some((x) => x.k === 'stall' && x.nutz && x.nutz.k === q.k) || nutzAlle().length >= nutzMax()) return false; pushUndo(); const ok = CMD.build({ k: 'stall', nutz: q, steps: NUTZ[q.k].schritte }); buildGrid(); return ok; };
CMD.nutzSet = (k, patch) => { const o = nutzVon(k); if (!o) return false; GARD.nutz = GARD.nutz.map((q) => (q.k === k ? sanNutzEins(Object.assign({}, q, patch)) : q)); buildGrid(); resim(); return true; };
CMD.nutzWeg = (k) => { if (!nutzVon(k)) return; pushUndo(); GARD.nutz = GARD.nutz.filter((o) => o.k !== k); if (!GARD.nutz.length) { delete GARD.nutz; } if (!nutzVon('huhn') && !nutzVon('ziege') && !(wildArt() && wildArt().beet)) { GARD.beds.forEach((b) => { delete b.schutz; }); BEDS.forEach((b) => { b.schutz = b.spec.schutz = false; }); } buildGrid(); resim(); };
CMD.schutz = (bedN, an) => { const b = BEDS[bedN]; b.spec.schutz = b.schutz = an == null ? !b.schutz : !!an; resim(); };
CMD.nutzSchalter = (t, b, an) => { const d = today(); ACTS = ACTS.filter((e) => !(e.t === t && e.b === b && e.d === d && (e.y || Y0) === st.year)); CMD.act(t, b, { mm: an ? 1 : 2 }); };
// Einzug, wenn die Baustelle fertig ist (85i-bauen.js)
const nutzEinzug = (q) => {
  const o = sanNutzEins(Object.assign({}, q, { y: st.year, d: today() })); if (!o) return; if (o.tiere) o.tiere.forEach((a) => { a.y = st.year; });
  GARD.nutz = (GARD.nutz || []).concat([o]); sanNutz(GARD); buildGrid(); resim();
  goal('nt_' + o.k); toast(NUTZ[o.k].einzug ? NUTZ[o.k].einzug(o) : NUTZ[o.k].n + ' sind eingezogen' + (o.tiere ? ': ' + listK(o.tiere.map((a) => a.n)) : '') + '.', () => nutzHerdeDialog(o.k), 'Ansehen', 9000); if (isCozy()) say(sayV('nt_da'), 3600);
};
// ---- Stallrunde: ein Tipp für alle Tiere ----
const nutzRunde = (still) => {
  const d = today(); if (hasAct('nrunde', 'alle', d)) return null;
  const vor = {}; Object.keys(NWARE).forEach((id) => { vor[id] = nutzVorrat(id); });
  if (still) { ACTS.push({ t: 'nrunde', b: 'alle', d, y: st.year, l: 1 }); SIM.nutz = nutzSim(); } else CMD.act('nrunde', 'alle');
  const got = {}; Object.keys(NWARE).forEach((id) => { const n = nutzVorrat(id) - vor[id]; if (n > 0) got[id] = n; });
  nutzWarenZiele(); rcpCheck(); return got;
};
const nutzWarenZiele = () => Object.keys(NWARE).forEach((id) => { if (nutzVorrat(id) > 0) goal('nt_w_' + id); });
const nutzGot = (got) => Object.keys(got || {}).map((id) => NWARE[id].z(got[id]));
const nutzRundeZeigen = () => {
  const got = nutzRunde(); if (!got) return; const L = nutzGot(got);
  toast(L.length ? 'Stallrunde: ' + listK(L) + ' geholt, alle sind versorgt.' : 'Stallrunde: Alle haben frisches Futter und Wasser.');
  if (!isCozy()) return;
  const akt = nutzRunden().filter((o) => !(NUTZ[o.k].ruht && NUTZ[o.k].ruht(o, today()))), eiI = akt.findIndex((o) => (got.ei && (o.k === 'huhn' || o.k === 'ente')) || (got.putenei && o.k === 'pute'));
  akt.forEach((o, i) => { const T = nTor(o), hatEi = i === eiI, line = hatEi ? sayV('nt_ei') : i === 0 && eiI < 0 ? sayV('nt_runde') : null, a = [{ x: T.x, z: T.z }, hatEi ? 'basket' : 'kneel', line, heart, 'nrunde']; if (figRec || !i) figDo(...a); else rgQ.push(a); });
};
// Von allein: in Planen, beim schnellen Vorspulen, wenn die Figur selbst arbeitet, und für übersprungene Tage
const nutzFuell = (d0, d1) => { // eine Runde alle drei Tage von d0 bis d1, dazu die festen Termine der Arten
  let n = nutzAuto(d0, d1); const L = nutzRunden(); if (!L.length) return n; const an = Math.min(...L.map((o) => (o.y === st.year ? o.d : o.y < st.year ? 1 : 999))); let last = Math.max(an, ...nutzTage('nrunde', 'alle').filter((q) => q <= d0), 1);
  const ruhig = (q) => L.every((o) => NUTZ[o.k].ruht && NUTZ[o.k].ruht(o, q));
  for (let q = d0; q <= d1; q++) { if (hasAct('nrunde', 'alle', q)) { last = q; continue; } if (!ruhig(q) && q - last >= nutzFaellig(q)) { ACTS.push({ t: 'nrunde', b: 'alle', d: q, y: st.year, l: 1 }); last = q; n++; } }
  return n;
};
// Termine (NUTZ[k].kalender): [Tag, Handgriff, zählt als erledigt von … bis]
const nutzAuto = (d0, d1) => { let n = 0; for (let i = 0; i < 2; i++) n += nutzTermine(d0, d1); return n; }; // zweimal: Kokons gibt es erst, wenn Raupen geholt sind
const nutzTermine = (d0, d1) => { let n = 0; nutzAlle().forEach((o) => { if (!NUTZ[o.k].kalender) return; NUTZ[o.k].kalender(o).forEach(([q, t, von, bis]) => { const d = Math.max(q, d0); if (d > Math.min(bis, d1) || !nutzDa(o, d) || nutzTage(t, o.k).some((x) => x >= von && x <= bis)) return; ACTS.push({ t, b: o.k, d, y: st.year, l: 1 }); n++; }); }); return n; };
let nutzD = null;
const nutzTorPruef = () => {
  if (!nutzAlle().length || typeof blockers !== 'function' || typeof inLawn !== 'function' || typeof nTor !== 'function') return;
  let chg = false;
  GARD.nutz.forEach((o) => {
    const bl = blockers().filter((w) => !(Math.abs(w[1] - o.x) < 1e-6 && Math.abs(w[2] - o.z) < 1e-6));
    const zu = (px, pz) => !inLawn(px, pz, 0.1) || bl.some(([w, bx, bz, a, c]) => (w === 'r' ? Math.abs(px - bx) < a + 0.1 && Math.abs(pz - bz) < c + 0.1 : Math.hypot(px - bx, pz - bz) < a + 0.1));
    const cur = nTor(o);
    if (!zu(cur.x, cur.z)) return;
    for (const [ex, ez] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      if (ex === o.ex && ez === o.ez) continue;
      const cand = nTor(Object.assign({}, o, { ex, ez }));
      if (!zu(cand.x, cand.z)) { o.ex = ex; o.ez = ez; chg = true; break; }
    }
  });
  if (chg && typeof buildGrid === 'function') { buildGrid(); if (typeof save === 'function') save(); }
};
const nutzTag = (d, zog) => {
  nutzTorPruef();
  const vor = nutzD; nutzD = [st.year, d]; if (!nutzAlle().length || !SIM) return;
  const auto = !isCozy() || st.speed >= 0.9 || !!czSkip || st.watch || st.hilf; let neu = 0;
  if (vor && vor[0] === st.year && d > vor[1] + 1 && !zog) neu = nutzFuell(vor[1] + 1, d - 1);
  if (auto) neu += nutzAuto(d, d);
  if (neu) { runSim(); rcpCheck(); nutzWarenZiele(); } else SIM.nutz = nutzSim();
  if (auto && nutzLucke(d) >= nutzFaellig(d) + (nutzFaellig(d) < RUNDE.faellig ? 0 : (st.watch || st.hilf) && st.speed < 0.9 ? 1 : 0)) nutzRunde(true);
  nutzAlle().forEach((o) => { const M = NMENU[o.k]; if (M && M.tag) M.tag(o, d); });
};
// ---- Aufgaben ----
const nutzTasks = (d) => {
  if (!nutzAlle().length || !SIM || !SIM.nutz) return []; const out = [], l = nutzLucke(d);
  if (l >= nutzFaellig(d) && !hasAct('nrunde', 'alle', d)) out.push({ key: 'nrunde|' + st.year + '|' + d, b: -1, act: 'nrunde', icon: 'hungry', btn: 'Versorgen', w: l > RUNDE.satt ? 7 : 5, sig: 'nrunde', line: 'Stallrunde: ' + listK(nutzRunden().filter((o) => nutzDa(o, d) && !(NUTZ[o.k].ruht && NUTZ[o.k].ruht(o, d))).map((o) => NUTZ[o.k].n)) + ' versorgen' });
  nutzAlle().forEach((o) => { const M = NMENU[o.k]; if (M && M.aufgaben && nutzDa(o, d)) out.push(...M.aufgaben(o, d)); });
  return out;
};
const nutzTun = (t) => { if (t.act === 'nrunde') { nutzRundeZeigen(); return; } const k = Object.keys(NMENU).find((q) => NMENU[q].acts && NMENU[q].acts.includes(t.act)); if (k) NMENU[k].tun(t.act, nutzVon(k), t); };
// ---- Platz wählen (84c-platz.js): Das Gehege liegt schon als Vorschlag da, ziehen verschiebt es, die Griffe an den Ecken ändern die Größe ----
const nutzFrei = (k, x, z, b, t, self) => {
  if (hofWegIn(x, z, b / 2, t / 2)) return null; // der Weg von draußen bleibt frei
  const hw = b / 2, hd = t / 2, baum = (q) => NUTZ[k].baumOk && q[0] === 'c' && GARD.trees.some((w) => w.x === q[1] && w.z === q[2]), bl = blockers().filter((q) => !(self && q[0] === 'r' && Math.abs(q[1] - self.x) < 1e-6 && Math.abs(q[2] - self.z) < 1e-6) && !baum(q));
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) { const px = x - hw + b * i / 6, pz = z - hd + t * j / 6; if (!inLawn(px, pz, 0.08) || (GEL.hof && z - hd < hofZ() + 0.12) || !nurUnten(px, pz, 0.12) || onPath(px, pz)) return false; }
  if (bl.some(([q, bx, bz, a, c]) => (q === 'r' ? Math.abs(x - bx) < hw + a + 0.08 && Math.abs(z - bz) < hd + c + 0.08 : Math.hypot(Math.max(0, Math.abs(x - bx) - hw), Math.max(0, Math.abs(z - bz) - hd)) < a + 0.1))) return false;
  return !NUTZ[k].platzOk || NUTZ[k].platzOk(x, z, b, t);
};
const NUTZ_ECKEN = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const nutzPlatz = (k, x, z, b, t, self, wunsch) => { // dazu die Stallecke: hinten (oder Wunsch), und das Tor braucht freien Platz davor
  const r = (v) => Math.round(v * 20) / 20, q = { x: r(x), z: r(z), b: r(b), t: r(t) }; if (!nutzFrei(k, q.x, q.z, q.b, q.t, self)) return null;
  const bl = blockers().filter((w) => !(self && Math.abs(w[1] - self.x) < 1e-6 && Math.abs(w[2] - self.z) < 1e-6));
  const zu = (px, pz, pad) => { const m = pad || 0; return !inLawn(px, pz, 0.1 + m) || bl.some(([w, bx, bz, a, c]) => (w === 'r' ? Math.abs(px - bx) < a + m && Math.abs(pz - bz) < c + m : Math.hypot(px - bx, pz - bz) < a + m)); };
  const fern = NUTZ_ECKEN.map(([ex, ez]) => [ex, ez, proj(q.x + ex * q.b / 2, 0, q.z + ez * q.t / 2)[1]]).sort((a, c) => a[2] - c[2]); // von der Kamera aus hinten zuerst
  const folge = wunsch ? [wunsch].concat(fern.filter(([a, c]) => a !== wunsch[0] || c !== wunsch[1])) : fern;
  for (const [ex, ez] of folge) {
    const T = nTor(Object.assign({ ex, ez }, q)), S = nStallOrt(Object.assign({ k, ex, ez }, q));
    if (!zu(T.x, T.z, 0.15) && !(NUTZ[k].baumOk && GARD.trees.some((w) => Math.abs(w.x - S[0]) < 0.85 && Math.abs(w.z - S[1]) < 0.75))) return Object.assign(q, { ex, ez });
  }
  return null;
};
const nutzNahe = (k, x, z, self, jetzt, wunsch) => { // passt das Gehege am Tipp nicht genau, einen Platz ganz in der Nähe suchen, zur Not kleiner
  const S = NUTZ[k], G = jetzt ? [jetzt] : self ? [[self.b, self.t]] : [S.start, [S.start[0], S.mass[1]], [S.mass[0], S.start[1]], [S.mass[0], S.mass[1]]];
  for (const [b, t] of G) { let best = null; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const e = Math.hypot(i, j) * 0.1; if (e > 0.95 || (best && e >= best.e)) continue; const q = nutzPlatz(k, x + i * 0.1, z + j * 0.1, b, t, self, wunsch); if (q) best = { e, q }; } if (best) return best.q; }
  return null;
};
const nutzZieh = (k, p, x, z, self, ecke, wunsch) => { // die Ecke (ohne Angabe die nächste) dorthin ziehen, so weit es geht; die Ecke gegenüber bleibt liegen
  const M = NUTZ[k].mass, sx = ecke ? ecke[0] : x >= p.x ? 1 : -1, sz = ecke ? ecke[1] : z >= p.z ? 1 : -1, fx = p.x - sx * p.b / 2, fz = p.z - sz * p.t / 2, B = Math.max(M[0], Math.min(M[2], sx * (x - fx))), T = Math.max(M[1], Math.min(M[3], sz * (z - fz)));
  const geht = (b, t) => nutzPlatz(k, fx + sx * b / 2, fz + sz * t / 2, b, t, self, wunsch), teil = (a, c, i) => a + (c - a) * i / 6;
  for (let f = 6; f >= 0; f--) { let q = geht(teil(p.b, B, f), teil(p.t, T, f)); if (!q) continue; if (f < 6) { let i = f, j = f, w; while (i < 6 && (w = geht(teil(p.b, B, i + 1), teil(p.t, T, j)))) { q = w; i++; } while (j < 6 && (w = geht(teil(p.b, B, i), teil(p.t, T, j + 1)))) { q = w; j++; } } return q; }
  return null;
};
const nutzFindet = (k) => { const L = GARD.lawn, [b, t] = NUTZ[k].mass; for (let x = -L.w / 2 + b / 2; x <= L.w / 2 - b / 2; x += 0.2) for (let z = -0.2 - L.d / 2 + t / 2; z <= -0.2 + L.d / 2 - t / 2; z += 0.2) if (nutzPlatz(k, x, z, b, t)) return true; return false; };
const nutzPlaceStart = (k) => {
  const S = NUTZ[k], self = nutzVon(k), dehn = S.mass[0] !== S.mass[2] || S.mass[1] !== S.mass[3];
  if (!self && !nutzFindet(k)) { toast('Dafür ist gerade nirgends Platz: ' + m1(S.mass[0]) + ' × ' + m1(S.mass[1]) + ' m freier Rasen fehlen. Unter „Beete & Gartengröße“ kannst du etwas umstellen oder den Garten vergrößern.', null, null, 7000); return; }
  if (st.lvl !== 'garden') goGarden(); objClose();
  let cIdx = self ? Math.max(0, NUTZ_ECKEN.findIndex(([a, c]) => a === self.ex && c === self.ez)) : -1;
  const wunsch = () => (cIdx >= 0 ? NUTZ_ECKEN[cIdx] : null);
  treePlace = { pick: null, heim: self ? { n: S.bau || 'Gehege', o: self } : null, gen: {
    dreh: () => { cIdx = (cIdx + 1) % NUTZ_ECKEN.length; },
    spotAt: (x, z, halt) => { const p = treePlace.pick; return (p && nutzNahe(k, x, z, self, [p.b, p.t], wunsch())) || (halt ? null : nutzNahe(k, x, z, self, null, wunsch())); },
    frei: (x, z) => nutzPlatz(k, x, z, S.mass[0], S.mass[1], self, wunsch()), rect: (p) => [p.x - p.b / 2, p.x + p.b / 2, p.z - p.t / 2, p.z + p.t / 2], zieh: dehn ? (p, x, z, ecke) => nutzZieh(k, p, x, z, self, ecke, wunsch()) : null,
    start: (L) => { if (self) return nutzPlatz(k, self.x, self.z, self.b, self.t, self, wunsch()); let best = null; const D = pzDinge(), w = new Map(L.map((p) => [p, Math.hypot(p.x, p.z) - 6 * pzLuft(pzMitte(S.start[0] / 2, S.start[1] / 2)(p), D)])); for (const m of L.slice().sort((a, b) => w.get(a) - w.get(b))) { const q = nutzPlatz(k, m.x, m.z, S.start[0], S.start[1], null, wunsch()); if (q) return q; best = best || m; } return best; },
    draw: (G, p) => { if (!p) return; const y = terraceY(p.x, p.z), f = new THREE.Mesh(TPG.plane, pondPrevM), set = (m, x, z, w, d, h) => { m.scale.set(w, d, 1); m.rotation.x = -Math.PI / 2; m.position.set(x, y + h, z); m.renderOrder = 3; G.add(m); }; set(f, p.x, p.z, p.b, p.t, 0.03);
      [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([a, b]) => set(new THREE.Mesh(TPG.plane, tpRingM), p.x + a * p.b / 2, p.z + b * p.t / 2, a ? 0.05 : p.b, a ? p.t : 0.05, 0.034));
      if (S.stall) { const [sx, sz] = nStallOrt(Object.assign({ k }, p)); set(new THREE.Mesh(TPG.plane, tpRingM), sx, sz, S.stall[0], S.stall[1], 0.036); }
      const T = nTor(p); set(new THREE.Mesh(TPG.plane, pzFreiM), T.x, T.z, 0.5, 0.3, 0.038);
      if (S.vorschau) S.vorschau(G, p, set); },
    text: (p) => (!p ? S.n + ': Platz im Rasen antippen' : (S.platzText ? S.platzText(p) : m1(p.b) + ' × ' + m1(p.t) + ' m, Platz für ' + S.platz(p) + ' ' + S.n) + (dehn ? '. Ziehen verschiebt, die Ecken ändern die Größe' : '')),
    go: self ? 'Hierher verschieben' : 'Hier bauen', no: S.platzNein || 'Dort ist zu wenig Platz: Das Gehege braucht freien Rasen, Abstand zu Beeten, Bäumen und Wegen und ein Tor, an das du herankommst.',
    done: (p) => {
      if (self) { pushUndo(); const n = S.zahl ? Math.min(self.tiere.length, S.platz(p)) : 0; CMD.nutzSet(k, Object.assign({}, p, n ? { tiere: self.tiere.slice(0, n) } : {})); undoToast((S.bau || 'Gehege') + ' verschoben'); return; }
      const n = S.zahl ? Math.min(S.platz(p), S.zahl[2] || 9) : 0, o = Object.assign({ k, y: st.year, d: today() }, p); if (n) { const F = (nutzDef(k).farben || [0]).length; o.tiere = nutzNamen(k, Math.min(n, S.zahl[2] || n)).map((nm, i) => ({ n: nm, f: i % F, y: st.year })); }
      if (CMD.stall(o)) { if (GARD.build && GARD.build.k === 'stall' && GARD.build.nutz && GARD.build.nutz.k === k) { const eta = buildEta(GARD.build); toast('Die Baustelle ist abgesteckt.' + (eta ? ' Fertig etwa am ' + fmt(eta) + '.' : '')); if (isCozy()) figDo(nTor(nutzBau()), 'kneel', sayV('nt_bau'), heart); } renderPanel(); }
    }
  } };
  holdTime(); tpBuild(); tpBar();
};
// ---- Dialoge ----
const nutzBild = (k, px) => '<canvas class="nBild" data-nb="' + k + '" width="' + (px || 128) + '" height="' + Math.round((px || 128) * 0.875) + '" aria-hidden="true"></canvas>';
const nutzMale = (el) => el.querySelectorAll('[data-nb]').forEach((c) => { const [k, f] = c.dataset.nb.split(':'), g = c.getContext('2d'); g.scale(c.width / 128, c.width / 128); g.lineCap = g.lineJoin = 'round'; (NBILD[k].bild || NBILD[k].zeichne)(g, +(f || 0), 'steh', 0, nutzDef(k)); });
const nutzInfo = (k) => {
  const S = NUTZ[k], D = nutzDef(k), w = nutzWarum(k), eta = w ? 0 : planEta({ k: 'stall', nutz: { k, x: 0, z: 0, b: S.start[0], t: S.start[1] }, steps: S.schritte });
  modal('<div class="kicker">Nutztiere</div><h2 id="dlgT">' + esc(D.rasse || S.n) + '</h2><div class="nKopf">' + nutzBild(k, 192) + '<p>' + esc(D.t) + '</p></div>' + S.regeln.map(([a, t]) => '<div class="act"><p><b>' + esc(a) + '</b><br>' + esc(t) + '</p></div>').join('') + '<h3>Bauen</h3>' + stepsHtml(S.schritte)
    + '<div class="note">' + (w ? esc(w.charAt(0).toUpperCase() + w.slice(1)) + '.' : GARD.build ? esc(buildName(GARD.build)) + ' wird gerade gebaut. Du kannst den Stall mit „Danach bauen“ einreihen.' : eta ? 'Heute begonnen, fertig etwa am ' + fmt(eta) + '.' : 'Dieses Jahr wird der Bau nicht mehr fertig, er geht im neuen Jahr weiter.') + '</div><div class="btnrow"><button class="btn" data-x="go"' + (w ? ' disabled' : '') + '>' + (w ? 'Platz wählen' : bauKnopf('Platz wählen')) + '</button>' + (w && /Teich/i.test(w) && typeof pondDialog === 'function' ? '<button class="btn ghost" data-x="teich">Teich bauen</button>' : '') + '<button class="btn ghost" data-x="zur">Zurück</button></div>',
  (el) => { nutzMale(el); el.querySelector('[data-x=go]').onclick = () => { dlgClose = null; dlg.close(); nutzPlaceStart(k); }; const tb = el.querySelector('[data-x=teich]'); if (tb) tb.onclick = () => { dlgClose = null; dlg.close(); pondDialog(); }; el.querySelector('[data-x=zur]').onclick = () => nutzDialog(); });
};
const nutzDialog = () => {
  const A = nutzArten(), n = nutzAlle().length;
  modal('<div class="kicker">' + esc(REG.n) + ' · ' + n + ' von ' + nutzMax() + ' Arten</div><h2 id="dlgT">Nutztiere</h2><div class="note">' + (A.length ? 'Du baust den Stall, dann ziehen die Tiere ein. Alle zusammen brauchen höchstens eine Stallrunde am Tag. Keinem Tier passiert etwas, wenn du einmal nicht kommst: Es gibt nur weniger.' : 'In dieser Region gibt es keine Nutztiere.') + '</div><div class="dekoGrid">'
    + A.map((k) => { const o = nutzVon(k), w = nutzWarum(k); return '<div class="dekoCard artCard' + (w && !o ? ' lock"' + (/^Ab Stufe/.test(w) ? ' data-sperr="' + esc(w[0].toUpperCase() + w.slice(1)) + '"' : '') : '"') + '>' + nutzBild(k, 84) + '<div><b>' + esc(NUTZ[k].n) + '</b><small>' + esc(o ? (NMENU[k].lage(o, today())) : NUTZ[k].kurz + (w ? ' · ' + w : '')) + '</small></div><button class="btn' + (o ? ' ghost' : '') + '" data-nt="' + k + '">' + (o ? 'Ansehen' : 'Mehr dazu') + '</button></div>'; }).join('') + '</div>',
  (el) => { nutzMale(el); el.querySelectorAll('[data-nt]').forEach((b) => { b.onclick = () => (nutzVon(b.dataset.nt) ? nutzHerdeDialog(b.dataset.nt) : nutzInfo(b.dataset.nt)); }); });
};
ACT.nutz = () => nutzDialog();
OBJRUN.nutz = () => nutzDialog();
const nutzJahr = (id) => Object.keys(st.yrs || {}).filter((y) => st.yrs[y].nutz && st.yrs[y].nutz[id]).slice(-3).map((y) => y + ': ' + NWARE[id].z(st.yrs[y].nutz[id])).join(' · ');
const nutzHerdeDialog = (k) => {
  const o = nutzVon(k); if (!o) { nutzDialog(); return; } const S = NUTZ[k], D = nutzDef(k), M = NMENU[k], d = today(), W = Object.keys(NWARE).filter((id) => NWARE[id].art === k), neu = () => nutzHerdeDialog(k);
  let h = '<div class="kicker">' + esc(S.n) + ' · seit ' + fmt(o.d) + ' ' + jahrZ(o.y) + '</div><h2 id="dlgT">' + esc(D.rasse || S.n) + '</h2><div class="note">' + esc(M.lage(o, d)) + '</div>';
  h += W.map((id) => { const l = nutzLiegt(id), j = nutzJahr(id); return '<div class="act"><p><b>' + esc(NWARE[id].n) + '</b><br>' + (NWARE[id].rest ? 'Im Vorrat: ' : 'Dieses Jahr geholt: ') + esc(nutzMenge(id)) + (l > 0 ? '. Es wartet noch: ' + esc(NWARE[id].z(l)) : '') + (j ? '.<br>' + esc(j) : '') + '</p></div>'; }).join('');
  if (!S.ohneRunde) { const da = hasAct('nrunde', 'alle', d), w = W.some((id) => nutzLiegt(id) > 0); h += '<div class="btnrow"><button class="btn' + (da ? ' ghost' : '') + '" data-nr="1"' + (da ? ' disabled' : '') + '>' + (da ? 'Heute schon versorgt' : w ? 'Versorgen und einsammeln' : 'Stallrunde machen') + '</button></div>'; }
  h += '<div class="btnrow nKn">' + M.knoepfe(o, d).filter(Boolean).map(([a, t, an, warum]) => '<button class="btn ghost" data-na="' + a + '"' + (an ? '' : ' disabled') + '>' + esc(t) + (!an && warum ? '<small>' + esc(warum) + '</small>' : '') + '</button>').join('') + '</div>';
  if (o.tiere) h += '<h3>' + o.tiere.length + ' von ' + S.platz(o) + ' Plätzen</h3>' + o.tiere.map((a, i) => { const alt = st.year - a.y; return '<label class="nTier">' + nutzBild(k + ':' + a.f, 56) + '<input type="text" maxlength="18" value="' + esc(a.n) + '" data-nn="' + i + '" aria-label="Name"><small>' + (alt < 1 ? 'dieses Jahr eingezogen' : alt === 1 ? 'seit einem Jahr da' : 'seit ' + alt + ' Jahren da') + '</small>' + (o.tiere.length > S.zahl[0] ? '<button class="mini" data-nx="' + i + '" aria-label="' + esc(a.n) + ' abgeben">Abgeben</button>' : '') + '</label>'; }).join('') + (o.tiere.length < Math.min(S.platz(o), S.zahl[1]) ? '<div class="btnrow"><button class="btn ghost" data-np="1">' + esc(S.dazu || S.ein + ' dazuholen') + '</button></div>' : '');
  if (M.herde) h += M.herde(o, d);
  h += '<div class="btnrow"><button class="btn ghost" data-nm="1">' + esc(S.bau || 'Gehege') + ' verschieben' + (S.mass[0] !== S.mass[2] ? ' oder ändern' : '') + '</button><button class="btn weg" data-nw="1">Abschaffen</button></div>';
  modal(h, (el) => {
    nutzMale(el);
    { const r = el.querySelector('[data-nr]'); if (r) r.onclick = () => { zuDlg(); nutzRundeZeigen(); renderPanel(); }; }
    el.querySelectorAll('[data-na]').forEach((b) => { b.onclick = () => { dlgClose = null; dlg.close(); M.tun(b.dataset.na, nutzVon(k)); renderPanel(); }; });
    el.querySelectorAll('[data-nn]').forEach((q) => { q.onchange = () => { const T = nutzVon(k).tiere.map((a) => Object.assign({}, a)); T[+q.dataset.nn].n = q.value; CMD.nutzSet(k, { tiere: T }); }; });
    el.querySelectorAll('[data-nx]').forEach((b) => { b.onclick = (e) => { e.preventDefault(); pushUndo(); const T = nutzVon(k).tiere, a = T[+b.dataset.nx]; CMD.nutzSet(k, { tiere: T.filter((x) => x !== a) }); neu(); toast(a.n + ' zieht zu einem Hof in der Nachbarschaft.', () => { undo(); renderPanel(); if (dlg.open) neu(); }); }; });
    const p = el.querySelector('[data-np]'); if (p) p.onclick = () => { const T = nutzVon(k).tiere, F = (D.farben || [0]).length, nm = nutzNamen(k, 1, T.map((a) => a.n))[0]; CMD.nutzSet(k, { tiere: T.concat([{ n: nm, f: T.length % F, y: st.year }]) }); neu(); toast(nm + ' ist eingezogen.'); };
    el.querySelector('[data-nm]').onclick = () => { dlgClose = null; dlg.close(); nutzPlaceStart(k); };
    const nw = el.querySelector('[data-nw]'); let nwArm = false; nw.onclick = () => { if (!nwArm) { nwArm = true; nw.textContent = 'Wirklich abgeben?'; return; } dlgClose = null; dlg.close(); CMD.nutzWeg(k); undoToast((S.weg || 'Die Tiere ziehen auf einen Hof in der Nachbarschaft.') + ' ' + (S.bau || 'Das Gehege') + ' ist abgebaut.'); renderPanel(); };
    if (M.bind) M.bind(el, o, neu);
  });
};
// ---- Menüs im Garten: Gehege und einzelnes Tier ----
const nutzHitM = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
Object.keys(NUTZ).forEach((k) => {
  OBJX.push({ k: 'nutz_' + k, mesh: () => (nutzVon(k) ? nutzG.children.find((G) => G.userData.nutz === k) || null : null),
    def: () => { const o = nutzVon(k), d = today(); return o ? { t: NUTZ[k].n, i: NMENU[k].lage(o, d), a: (NUTZ[k].ohneRunde ? [] : [['nrunde', hasAct('nrunde', 'alle', d) ? 'Heute schon versorgt' : 'Stallrunde machen', !hasAct('nrunde', 'alle', d)]]).concat(NMENU[k].knoepfe(o, d).filter(Boolean), [['nmove', 'Verschieben', true], ['nherde', NUTZ[k].herdeN || 'Herde ansehen', true]]) } : null; },
    run: (a) => { objClose(); if (a === 'nrunde') nutzRundeZeigen(); else if (a === 'nmove') nutzPlaceStart(k); else if (a === 'nherde') nutzHerdeDialog(k); else NMENU[k].tun(a, nutzVon(k)); renderPanel(); } });
  if (NUTZ[k].zahl) for (let i = 0; i < NUTZ[k].zahl[1]; i++) OBJX.push({ k: 'ntier_' + k + '_' + i, mesh: () => { const P = NHERDE[k] && NHERDE[k].t[i]; return P && P.m.visible ? P.m : null; },
    def: () => { const o = nutzVon(k), a = o && o.tiere[i]; if (!a) return null; const alt = st.year - a.y; return { t: a.n, i: nutzDef(k).rasse + (alt < 1 ? ', dieses Jahr eingezogen.' : alt === 1 ? ', seit einem Jahr da.' : ', seit ' + alt + ' Jahren da.') + ' ' + (nutzLucke(today()) > RUNDE.satt ? 'Schaut ein bisschen vorwurfsvoll.' : 'Gut gelaunt.'), a: [['nstr', 'Streicheln', true], ['nherde', NUTZ[k].herdeN || 'Herde ansehen', true]] }; },
    run: (a) => { objClose(); if (a === 'nstr') nutzStreicheln(k, i); else nutzHerdeDialog(k); } });
});
// Bauen-Katalog
const nutzItems = (run) => nutzArten().map((k) => { const o = nutzVon(k), w = nutzWarum(k); return [NUTZ[k].n, o ? 'Im Garten · ' + NMENU[k].lage(o, today()) : /^Ab Stufe/.test(w) ? 'Gesperrt: ' + w : NUTZ[k].kurz + (w ? ' · ' + w : ''), run(() => (o ? nutzHerdeDialog(k) : nutzInfo(k))), !o && /^Ab Stufe/.test(w), nutzBild(k)]; });

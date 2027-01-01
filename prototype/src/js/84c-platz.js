// ---------- Platzwahl für alles, was man in den Garten stellt: Schattierung, Verschieben und Größe ----------
// Grün: dort passt es hin. Dunkel: dort nicht. Die Fläche ist die Summe aller Grundrisse, die erlaubt sind, nicht nur ihrer Mitten.
// Die Vorschau lässt sich ziehen; was seine Größe ändern kann (gen.zieh), hat dazu Griffe an den Ecken.
const PLATZS = 0.25; // Raster der Schattierung in Metern
const pzFreiM = new THREE.MeshBasicMaterial({ color: SZPC.platzOk, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
const pzWarnM = new THREE.MeshBasicMaterial({ color: SZPC.platzRot, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
const pzNeinM = new THREE.MeshBasicMaterial({ color: SZPC.platzSchatten, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
const pzRandM = new THREE.MeshBasicMaterial({ color: SZPC.platzRand, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
const pzG = new THREE.Group(); pzG.visible = false; scene.add(pzG);
// Womit wird geprüft und wie groß ist der Grundriss? { frei(x, z) → Platz oder null, rect(p) → [x0, x1, z0, z1] }
const pzMitte = (hw, hd) => (p) => [p.x - hw, p.x + hw, p.z - (hd || hw), p.z + (hd || hw)];
const pzArt = (tp) => {
  if (tp.gen) return tp.gen.spotAt ? { frei: tp.gen.frei || tp.gen.spotAt, rect: tp.gen.rect } : null;
  if (tp.scare) return { frei: scareSpotAt, rect: pzMitte(0.3) };
  return { frei: (x, z) => treeSpotAt(x, z, tp.art, tp.ul), rect: pzMitte(0.3) };
};
// Alle erlaubten Mitten im Raster
const pzListe = (frei) => {
  const L = GARD.lawn, o = [];
  for (let x = -L.w / 2; x <= L.w / 2 + 1e-6; x += PLATZS) for (let z = -0.2 - L.d / 2; z <= -0.2 + L.d / 2 + 1e-6; z += PLATZS) { const s = frei(x, z); if (s) o.push(s); }
  return o;
};
// Handy: der ganze Garten im Bild und steiler von oben, damit alle Plätze zu sehen sind
const pzBlick = () => animTo({ tx: 0, tz: LAWN.z, ty: 0, el: 48, ppm: fitGarden() }, 650);
const pzWeg = () => { pzG.children.slice().forEach((m) => { pzG.remove(m); m.geometry.dispose(); }); pzG.visible = false; };
const pzZeichne = (liste, rect) => {
  pzWeg(); const L = GARD.lawn, s = 0.125, nx = Math.round(L.w / s), nz = Math.round(L.d / s), x0 = -L.w / 2, z0 = -0.2 - L.d / 2, F = new Uint8Array(nx * nz);
  liste.forEach((p) => { const [a, b, c, d] = rect(p), v = p.shade && p.shade.length ? 1 : 2; for (let j = Math.max(0, Math.round((c - z0) / s)); j < Math.min(nz, Math.round((d - z0) / s)); j++) for (let i = Math.max(0, Math.round((a - x0) / s)); i < Math.min(nx, Math.round((b - x0) / s)); i++) if (F[j * nx + i] < v) F[j * nx + i] = v; });
  const G = [[], [], [], []], quad = (g, a, b, c, d, y) => G[g].push(a, y, c, a, y, d, b, y, d, a, y, c, b, y, d, b, y, c), at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= nz ? -1 : F[j * nx + i]);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx;) { // gleiche Felder einer Reihe zu einem Streifen
    const z = z0 + j * s, zm = z + s / 2, inn = (q) => inLawn(x0 + (q + 0.5) * s, zm, 0), v = at(i, j), y = terraceY(x0 + (i + 0.5) * s, zm); if (!inn(i)) { i++; continue; }
    let e = i + 1; while (e < nx && at(e, j) === v && inn(e) && terraceY(x0 + (e + 0.5) * s, zm) === y) e++;
    quad(v, x0 + i * s, x0 + e * s, z, z + s, y + 0.018); i = e;
  }
  const r = 0.02; // helle Linie zwischen „passt“ und „passt nicht“
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (at(i, j) <= 0) continue; const x = x0 + i * s, z = z0 + j * s, y = terraceY(x + s / 2, z + s / 2) + 0.021;
    if (at(i - 1, j) <= 0) quad(3, x - r, x + r, z - r, z + s + r, y); if (at(i + 1, j) <= 0) quad(3, x + s - r, x + s + r, z - r, z + s + r, y); if (at(i, j - 1) <= 0) quad(3, x - r, x + s + r, z - r, z + r, y); if (at(i, j + 1) <= 0) quad(3, x - r, x + s + r, z + s - r, z + s + r, y); }
  [pzNeinM, pzWarnM, pzFreiM, pzRandM].forEach((m, k) => { if (!G[k].length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G[k], 3)); const o = new THREE.Mesh(g, m); o.renderOrder = k === 3 ? 2 : 1; pzG.add(o); });
  pzG.visible = true;
};
// Verschieben (Spieletest 8, Punkt 133): Das Stück liegt zuerst da, wo es steht. Ziehen und loslassen setzt es hin, ein Tipp auf einen anderen Platz auch, dann mit Knopf.
// Die Startfunktionen setzen treePlace.heim = { n: Name, o: das Stück }
const heimPick = (tp) => { const { o } = tp.heim, A = pzArt(tp), am = tp.gen ? tp.gen.spotAt : A.frei; return (tp.gen && tp.gen.start && tp.gen.start(tp.liste)) || am(o.x, o.z) || Object.assign({ shade: [] }, o, { x: o.x, z: o.z }); };
const daheim = () => { const tp = treePlace, h = tp && tp.heim, p = tp && tp.pick; return !!h && !tp.gedreht && !!p && Math.hypot(p.x - h.o.x, p.z - h.o.z) < 0.04 && (p.b == null || h.o.b == null || (p.b === h.o.b && p.t === h.o.t)); };
let ctxOrt = null; // gemerkter Rechtsklick-/Langdruck-Ort für „Hier bauen“
const ctxOrtNeu = (x, z) => { ctxOrt = x != null && z != null ? { x, z, bis: Date.now() + 120000 } : null; };
const ctxOrtNimm = () => { const o = ctxOrt; ctxOrt = null; return o && Date.now() <= o.bis ? o : null; };
const ctxPickFuer = (tp, A, ort) => {
  if (!ort || !A) return null;
  const am = tp.gen ? tp.gen.spotAt : A.frei;
  const hit = am && am(ort.x, ort.z);
  if (hit) return hit;
  if (!tp.liste || !tp.liste.length) return null;
  const best = tp.liste.reduce((a, b) => (Math.hypot(b.x - ort.x, b.z - ort.z) < Math.hypot(a.x - ort.x, a.z - ort.z) ? b : a));
  return Math.hypot(best.x - ort.x, best.z - ort.z) <= 3.2 ? ((am && am(best.x, best.z)) || best) : null;
};
// Beginn der Platzwahl: einmal rechnen, dann bleibt die Schattierung stehen
const pzStart = () => {
  const tp = treePlace, A = tp && pzArt(tp);
  tp.liste = A ? pzListe(A.frei) : null;
  if (A) pzZeichne(tp.liste, A.rect);
  if (tp.heim) { tp.pick = heimPick(tp); return; }
  const ort = !tp.pick ? ctxOrtNimm() : null;
  if (ort && tp.gen && tp.gen.startCtx) { tp.pick = tp.gen.startCtx(ort); return; }
  if (ort) { const p = ctxPickFuer(tp, A, ort); if (p) { tp.pick = p; return; } }
  if (tp.gen && tp.gen.start) tp.pick = tp.gen.start(tp.liste);
  else if (!tp.pick && tp.liste) tp.pick = pzVorschlag(tp.liste, A);
};
// Luft um das neue Stück: Abstand zu Beeten, Ställen, Bäumen und großer Deko, mehr als ein Meter zählt nicht. Sonst klebt alles in der Mitte aneinander.
const pzDinge = () => BEDS.map((b) => [b.x, b.z, b.w / 2, b.d / 2]).concat(nutzAlle().map((o) => [o.x, o.z, (o.b || 1) / 2, (o.t || 1) / 2]), GARD.trees.map((t) => [t.x, t.z, 0.6, 0.6]), dekoList().filter((o) => DEKO_KAT[o.k] && DEKO_KAT[o.k].schritte).map((o) => [o.x, o.z, ...dekoHalb(o)]));
const pzLuft = ([x0, x1, z0, z1], D) => D.reduce((m, [x, z, w, d]) => Math.min(m, Math.max(x0 - x - w, x - w - x1, z0 - z - d, z - d - z1)), 1);
// Vorschlag: ein Platz ohne Schatten auf Beete, nah an der Gartenmitte, aber mit etwas Luft zum Rand des Erlaubten. Danach reicht ein Tipp auf den Knopf.
const pzVorschlag = (L, A) => {
  if (!L.length) return null; const D = pzDinge(), aufWeg = (p) => { const [x0, x1, z0, z1] = A.rect(p); return [[p.x, p.z], [x0, z0], [x1, z0], [x0, z1], [x1, z1]].some(([x, z]) => onPath(x, z)); }, R = L.map((p) => ({ p, w: Math.hypot(p.x, p.z - LAWN.z) - 6 * pzLuft(A.rect(p), D) + (p.shade && p.shade.length ? 100 : 0) + (aufWeg(p) ? 20 : 0) - Math.min(3, L.filter((q) => Math.abs(q.x - p.x) < 0.3 && Math.abs(q.z - p.z) < 0.3).length * 0.33) })).sort((a, b) => a.w - b.w), W = treePlace.gen && treePlace.gen.wert;
  const m = (W ? R.filter((q, i) => i % Math.ceil(R.length / 24) === 0).map((q) => ({ p: q.p, w: q.w + W(q.p) })).sort((a, b) => a.w - b.w) : R)[0].p; // teure Wertung nur für eine Auswahl
  return (treePlace.gen ? treePlace.gen.spotAt : A.frei)(m.x, m.z) || m;
};
// Vor dem Hinstellen drehen (gen.dreh): Die Schattierung gilt danach für den gedrehten Grundriss, die Vorschau bleibt möglichst liegen
const pzDreh = () => {
  const tp = treePlace, g = tp && tp.gen; if (!g || !g.dreh) return; tp.gedreht = 1; const p = tp.pick, A = pzArt(tp), vor = p && A.rect(p).map((v, i) => v - (i < 2 ? p.x : p.z)); let n = 0; do { g.dreh(); tp.liste = pzListe(A.frei); n++; } while (!tp.liste.length && n < 4); /* Richtungen ohne Platz überspringen */ pzZeichne(tp.liste, A.rect);
  tp.pick = p && tp.liste.length ? pzNahe(p.x, p.z) || tp.liste.reduce((a, q) => (Math.hypot(q.x - p.x, q.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? q : a)) : pzVorschlag(tp.liste, A); tpBuild(); tpBar(); if (n === 4) toast(vor ? 'Gedreht ist hier nirgends genug Platz.' : g.no || 'Hier ist kein Platz.');
};
// Platz am Punkt oder der nächste erlaubte daneben: Wer in die grüne Fläche tippt, bekommt immer einen Platz
const pzNahe = (x, z, halt) => { // halt: beim Verschieben bleibt die Größe, notfalls bleibt es liegen
  const tp = treePlace, A = pzArt(tp), am = tp.gen ? tp.gen.spotAt : A.frei, s = am(x, z, halt); if (s || !tp.liste || (halt && tp.gen && tp.gen.zieh)) return s;
  if (!tp.gen || !tp.gen.zieh) for (let r = 0.05; r < 0.46; r += 0.05) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = am(x + Math.cos(a) * r, z + Math.sin(a) * r, halt); if (q) return q; } // so nah am Finger wie möglich
  const b = tp.liste.map((p) => { const [x0, x1, z0, z1] = A.rect(p); return { p, d: Math.hypot(p.x - x, p.z - z), in: x > x0 - 0.2 && x < x1 + 0.2 && z > z0 - 0.2 && z < z1 + 0.2 }; }).filter((q) => q.in || q.d < 0.45).sort((q, w) => q.d - w.d)[0];
  return b ? am(b.p.x, b.p.z) || b.p : null;
};
// ---- Ziehen ----
let pzZug = null;
const pzRect = () => (treePlace && treePlace.pick && pzArt(treePlace) ? pzArt(treePlace).rect(treePlace.pick) : null);
const pzPunkt = (e) => { const r = stageEl.getBoundingClientRect(); return groundAt(e.clientX - r.left, e.clientY - r.top); };
// Mit dem Finger oder der Maus malen (gen.mal, für Wege): jeder Strich beginnt, wo man drückt. Ein zweiter Finger heißt immer: den Garten bewegen
const pzZwei = () => { if (!pzZug || pzZug.ecke) return; const z = pzZug; if (z.hand) handZurueck(); else { pzZug = null; if (z.mal && treePlace) treePlace.gen.zurueck(z.vor); } ptrs.set(z.id, { x: z.ox, y: z.oy }); };
const pzGreif = (e) => { // Finger auf der Vorschau: sie wandert mit, sonst bewegt sich wie immer der Garten
  if (treePlace.gen && treePlace.gen.mal) { const g = pzPunkt(e); if (!g || e.button === 2 || e.shiftKey) return false; pzZug = { id: e.pointerId, mal: g, vor: treePlace.pick, weit: 0, x: e.clientX, y: e.clientY, ox: e.offsetX, oy: e.offsetY }; return true; }
  const R = pzRect(), g = R && pzPunkt(e); if (!g) return false; const m = 14 / curPPM(); if (g.x < R[0] - m || g.x > R[1] + m || g.z < R[2] - m || g.z > R[3] + m) return false;
  const p = treePlace.pick; pzZug = { id: e.pointerId, p0: p, dx: p.x - g.x, dz: p.z - g.z, weit: 0, x: e.clientX, y: e.clientY, ox: e.offsetX, oy: e.offsetY }; return true;
};
const pzZieh = (e) => {
  if (!pzZug || e.pointerId !== pzZug.id) return false; if (!treePlace) { pzZug = null; return true; }
  pzZug.weit = Math.max(pzZug.weit, Math.hypot(e.clientX - pzZug.x, e.clientY - pzZug.y)); if (pzZug.weit < 6) return true;
  if (pzZug.mal) { const g = pzPunkt(e); pzZug.ox = e.offsetX; pzZug.oy = e.offsetY; if (g) { treePlace.gen.mal(pzZug.mal, g); pzZug.mal = g; } return true; }
  const g = pzPunkt(e), z = pzZug; if (!g) return true; if (!z.ecke) { z.ox = e.offsetX; z.oy = e.offsetY; } const q = z.ecke ? treePlace.gen.zieh(z.p0, g.x + z.dx, g.z + z.dz, z.ecke) : pzNahe(g.x + z.dx, g.z + z.dz, true); if (q) { treePlace.pick = q; tpBuild(); tpBar(); }
  // Weit weg vom letzten erlaubten Platz: Dort passt es nicht. Loslassen legt es dann zurück, statt es irgendwo fallen zu lassen
  const p = treePlace.pick; z.nein = !z.ecke && !!treePlace.heim && !!p && Math.hypot(g.x + z.dx - p.x, g.z + z.dz - p.z) > 0.9; canvas.classList.toggle('nein', z.nein); return true;
};
// ein Tipp auf den Vorschlag selbst (ohne Ziehen) rückt ihn dorthin, wie ein Tipp daneben
const pzNein = () => toast((treePlace.gen && treePlace.gen.no) || (treePlace.scare ? 'Dort geht es nicht: Die Vogelscheuche steht im Rasen, nicht auf dem Weg oder am Schuppen.' : 'Dort ist kein Platz: Abstand zu Beeten, Bäumen und Schuppen fehlt.'));
const pzEnde = (e) => {
  if (!pzZug || e.pointerId !== pzZug.id) return false; const z = pzZug, los = e.type === 'pointerup'; canvas.classList.remove('nein');
  if (treePlace && z.nein) { if (los) pzNein(); if (z.hand) handZurueck(); else { pzZug = null; treePlace.pick = z.p0; tpBuild(); tpBar(); } return true; }
  if (z.hand && treePlace && !(los && z.weit >= 6 && !daheim())) { handZurueck(); return true; } pzZug = null;
  if (treePlace && treePlace.heim && !z.ecke && (z.hand || (z.weit >= 6 && !(treePlace.gen && treePlace.gen.zieh)))) { handZug = !!z.hand; if (los && !daheim()) treePlaceGo(); handZug = false; return true; }
  if (los && z.weit < 6 && !z.ecke && treePlace && treePlace.gen && !treePlace.gen.zieh) tpTap(e.offsetX, e.offsetY); return true;
};
// ---- Griffe an den Ecken ----
const grBox = $('#griffe'), GRECK = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
grBox.innerHTML = GRECK.map((q, i) => '<button class="griff" data-g="' + i + '" aria-label="Ecke ziehen: Größe ändern"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M9 7.5l-4.5 4.5L9 16.5M15 7.5l4.5 4.5-4.5 4.5"/></svg></button>').join('');
grBox.querySelectorAll('.griff').forEach((b, i) => {
  b.onpointerdown = (e) => { const p = treePlace && treePlace.pick, g = p && pzPunkt(e); if (!g) return; e.preventDefault(); b.setPointerCapture(e.pointerId); const [a, c] = GRECK[i]; pzZug = { id: e.pointerId, ecke: GRECK[i], p0: p, dx: p.x + a * p.b / 2 - g.x, dz: p.z + c * p.t / 2 - g.z, weit: 0, x: e.clientX, y: e.clientY }; };
  b.onpointermove = pzZieh; b.onpointerup = b.onpointercancel = pzEnde;
  b.onkeydown = (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], p = treePlace && treePlace.pick; if (!d || !p) return; e.preventDefault(); e.stopPropagation(); const [a, c] = GRECK[i], q = treePlace.gen.zieh(p, p.x + a * p.b / 2 + d[0] * 0.25, p.z + c * p.t / 2 + d[1] * 0.25, GRECK[i]); if (q) { treePlace.pick = q; tpBuild(); tpBar(); } };
});
const updGriffe = () => {
  const p = treePlace && treePlace.gen && treePlace.gen.zieh && treePlace.pick; grBox.hidden = !p; if (!p) return; const y = terraceY(p.x, p.z), M = proj(p.x, y, p.z);
  const L = GRECK.map(([a, c]) => { const [px, pz] = proj(p.x + a * p.b / 2, y, p.z + c * p.t / 2), l = Math.hypot(px - M[0], pz - M[1]) || 1; return [px - M[0] + (px - M[0]) / l * 14, pz - M[1] + (pz - M[1]) / l * 14]; }); // knapp neben der Ecke: der Griff verdeckt sie nicht
  const eng = Math.min(...L.map((q, i) => Math.hypot(q[0] - L[(i + 1) % 4][0], q[1] - L[(i + 1) % 4][1]))), f = Math.min(2.4, Math.max(1, 46 / eng)); // kleine Stücke: Griffe weiter hinaus, damit sie sich nicht überdecken
  [...grBox.children].forEach((b, i) => { const x = M[0] + L[i][0] * f, z = M[1] + L[i][1] * f; b.style.transform = 'translate(' + (x - 22).toFixed(1) + 'px,' + (z - 22).toFixed(1) + 'px)'; b.firstChild.style.transform = 'rotate(' + Math.round(Math.atan2(L[i][1], L[i][0]) * 180 / Math.PI) + 'deg)'; });
};
// Kommt die Figur noch überall hin, wenn hier ein Beet steht (Grundriss hw × hd um x, z)? Ist der Weg ringsum frei, schneidet es nichts ab;
// sonst wird vom Schuppen aus nachgesehen, ob ein Platz neben einem Beet verloren geht.
let wegK = '', wegV = null;
const wegBasis = (self) => {
  buildGrid(); const key = GRID.key + (self ? self.id : ''); if (key === wegK) return wegV; const N = GRID.nx, F = GRID.free.slice(), nah = new Uint8Array(F.length);
  if (self) for (let q = 0; q < F.length; q++) { const [px, pz] = gPos(q); if (Math.abs(px - self.x) < self.nx * CELL / 2 + 0.18 && Math.abs(pz - self.z) < self.nz * CELL / 2 + 0.18) F[q] = 1; }
  BEDS.forEach((b) => { if (self && b.id === self.id) return; for (let q = 0; q < F.length; q++) if (F[q]) { const [px, pz] = gPos(q); if (Math.abs(px - b.x) < b.w / 2 + 0.45 && Math.abs(pz - b.z) < b.d / 2 + 0.45) nah[q] = 1; } });
  const v = shedVorn(), a = nearestFree(v.x, v.z), flut = (zu) => { const S = new Uint8Array(F.length), L = [a]; if (a < 0) return S; let st0 = a; if (zu(a)) { st0 = F.findIndex((f, q) => f && !zu(q) && Math.abs(q % N - a % N) + Math.abs(Math.floor(q / N) - Math.floor(a / N)) < 12); if (st0 < 0) return S; L[0] = st0; } S[st0] = 1;
    while (L.length) { const q = L.pop(), i = q % N; for (const n of [i ? q - 1 : -1, i < N - 1 ? q + 1 : -1, q - N, q + N]) if (n >= 0 && n < F.length && F[n] && !S[n] && !zu(n)) { S[n] = 1; L.push(n); } } return S; };
  wegK = key; return (wegV = { F, nah, flut, alt: flut(() => false) });
};
const wegFrei = (x, z, hw, hd, self) => {
  const V = wegBasis(self), s = GRID.s, w = hw + 0.18, d = hd + 0.18, i0 = Math.floor((x - w - GRID.x0) / s), i1 = Math.ceil((x + w - GRID.x0) / s), j0 = Math.floor((z - d - GRID.z0) / s), j1 = Math.ceil((z + d - GRID.z0) / s), an = (i, j) => i >= 0 && j >= 0 && i < GRID.nx && j < GRID.nz && V.F[j * GRID.nx + i];
  let rund = true; for (let i = i0; i <= i1 && rund; i++) rund = an(i, j0) && an(i, j1); for (let j = j0; j <= j1 && rund; j++) rund = an(i0, j) && an(i1, j); if (rund) return true;
  const zu = (q) => { const i = q % GRID.nx, j = (q - i) / GRID.nx; return i > i0 && i < i1 && j > j0 && j < j1; }, S = V.flut(zu); let am = false;
  for (let q = 0; q < S.length; q++) { if (V.nah[q] && V.alt[q] && !S[q] && !zu(q)) return false; if (S[q] && !am) { const [px, pz] = gPos(q); am = Math.abs(px - x) < hw + 0.4 && Math.abs(pz - z) < hd + 0.4; } }
  return am;
};
// ---- Garten bearbeiten: beim Ziehen eines Beets, Baums, Komposts oder Schuppens dieselbe Schattierung ----
const pzFuer = (w) => {
  packGarden(); // frische Gärten beschreiben ihre Beete noch als Zeilen: erst danach stimmen nx und nz
  const fest = (o, cl) => { const x = o.x, z = o.z; cl(o); return Math.abs(o.x - x) < 1e-6 && Math.abs(o.z - z) < 1e-6; };
  if (w === 'shed') return amHaus() ? null : { frei: shedSpotAt, rect: (p) => { const f = shedFoot(p.x, p.z); return [f.x0, f.x1, f.z0, f.z1]; } };
  if (typeof w === 'string') return { frei: (x, z) => (fest({ x, z }, (o) => clampPt(o, 0.5)) && !onPath(x, z) && !nearShed(x, z, 0.5) && !GARD.beds.some((b) => Math.abs(b.x - x) < (b.nx || 4) * CELL / 2 + 0.55 && Math.abs(b.z - z) < (b.nz || 3) * CELL / 2 + 0.55) && !GARD.trees.some((t) => Math.hypot(t.x - x, t.z - z) < 0.7) && !['heap', 'heap2'].some((k) => k !== w && GARD[k] && Math.hypot(GARD[k].x - x, GARD[k].z - z) < 1) && !extraBlocked(x, z, 0.5) ? { x, z } : null), rect: pzMitte(0.5) };
  if (w.tree) { const t = w.tree; return { frei: (x, z) => (fest({ x, z }, (o) => clampPt(o, 0.5)) && !GARD.beds.some((b) => Math.abs(b.x - x) < (b.nx || 4) * CELL / 2 + 0.3 && Math.abs(b.z - z) < (b.nz || 3) * CELL / 2 + 0.3) && !hSperrt(x, z, 0.2) && !wegIn(x, z, 0.3, 0.3) && !GARD.trees.some((o) => o !== t && Math.hypot(o.x - x, o.z - z) < 0.7) ? { x, z } : null), rect: pzMitte(0.3) }; }
  const s = w.spec; return { frei: (x, z) => { const o = { id: s.id, x, z, nx: w.nx, nz: w.nz }; return fest(o, clampBed) && !bedBlocked(o, s, w.gang) && (!w.gang || wegFrei(x, z, w.nx * CELL / 2, w.nz * CELL / 2, s.id ? s : null)) ? { x, z } : null; }, rect: pzMitte(w.nx * CELL / 2, w.nz * CELL / 2) };
};

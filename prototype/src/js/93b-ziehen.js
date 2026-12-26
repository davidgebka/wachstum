// ---------- Verschieben direkt mit der Maus: gedrückt halten, ziehen, loslassen (Spieletest 8, Punkt 133) ----------
// Dieselben Wege wie „Verschieben“ im Menü am Ding; was fest steht, sagt es
const schiebFuer = (h) => {
  if (!h) return null;
  if (h.k === 'beet' || h.k === 'pflanze') return () => bedPlaceStart(h.ref.b.id);
  if (h.k === 'baum') { const w = waldById(h.ref); return () => (w ? waldPlaceStart(w.k, w.id) : treeMoveStart(h.ref)); }
  if (h.k === 'deko') { const o = dekoById(h.ref); return o ? () => dekoPlaceStart(o.k, o.id) : null; }
  if (h.k !== 'obj') return null; const k = h.ref.k, n = /^(?:nutz|ntier)_([a-z]+)/.exec(k);
  if (k === 'heap') return () => heapPlaceStart(h.ref.o === heap2 ? 'heap2' : 'heap'); if (k === 'heap2') return () => heapPlaceStart('heap2');
  if (k === 'shed') return !GARD.build && !amHaus() ? () => shedPlaceStart() : null;
  if (k === 'tonne') return tankMass().frei ? () => tankPlaceStart(tankArtK()) : THAUS ? null : () => toast(tankFest(), null, null, 6000, true);
  if (k === 'robo' || k === 'robost') return GARD.robo ? () => roboPlatz(GARD.robo.k, true) : null;
  if (k === 'weg') { wegNimm(); return () => wegSchieb(); }
  return n && nutzVon(n[1]) ? () => nutzPlaceStart(n[1]) : { scare: () => scarePlaceStart(), pond: () => teichZieh(k), pond2: () => teichZieh(k), pond3: () => teichZieh(k), bath: () => bathPlaceStart() }[k] || null;
};
const handGreif = (e) => {
  const f = schiebFuer(hitAt(e.offsetX, e.offsetY)); if (!f) return; const g = groundAt(e.offsetX, e.offsetY); if (!g) return;
  handZug = true; try { f(); } finally { handZug = false; }
  ptrs.delete(e.pointerId); gest = null; moved = 9; // was jetzt kommt, ist kein Tipp und kein Schwenk mehr
  if (!treePlace || !treePlace.pick) return; canvas.setPointerCapture(e.pointerId); // der Zug gehört dem Garten, auch über Leisten und Schildern
  const p = treePlace.pick; pzZug = { id: e.pointerId, hand: 1, dx: p.x - g.x, dz: p.z - g.z, weit: 0, x: e.clientX, y: e.clientY };
};

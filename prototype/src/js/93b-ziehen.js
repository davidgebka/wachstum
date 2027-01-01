// ---------- Halten, Ziehen, Loslassen: eine Regel für Maus und Finger (Spieletest 8, Punkt 133; Spieletest 17, Punkt 231) ----------
// Tippen: auswählen oder hingehen. Sofort ziehen: Ansicht bewegen, nur Ausgewähltes wandert gleich mit. Kurz halten, dann ziehen: verschieben.
// Halten und loslassen: Kontextmenü (70b-pie.js). Verschoben wird auf denselben Wegen wie mit „Verschieben“ im Menü am Ding.
const HALT = 400; // ms, bis etwas in der Hand liegt; so lange füllt sich der Ring (#ctxRing in shell.html)
const schiebFuer = (h) => { // die eine Liste für alles Verschiebbare: Startfunktion, oder null, wenn es fest steht
  if (!h) return null;
  if (h.k === 'beet' || h.k === 'pflanze') return () => bedPlaceStart(h.ref.b.id);
  if (h.k === 'baum') { const w = waldById(h.ref); return w ? (st.year - w.y < WALDFEST ? () => waldPlaceStart(w.k, w.id) : null) : () => treeMoveStart(h.ref); }
  if (h.k === 'deko') { const o = dekoById(h.ref); return o ? () => dekoPlaceStart(o.k, o.id) : null; }
  if (h.k !== 'obj') return null; const k = h.ref.k, n = /^(?:nutz|ntier)_([a-z]+)/.exec(k);
  if (k === 'heap') return () => heapPlaceStart(h.ref.o === heap2 ? 'heap2' : 'heap'); if (k === 'heap2') return () => heapPlaceStart('heap2');
  if (k === 'shed') return !GARD.build && !amHaus() ? () => shedPlaceStart() : null;
  if (k === 'tonne') return tankMass().frei ? () => tankPlaceStart(tankArtK()) : null;
  if (k === 'robo' || k === 'robost') return GARD.robo ? () => roboPlatz(GARD.robo.k, true) : null;
  if (k === 'weg') return () => { wegNimm(); wegSchieb(); };
  return n && nutzVon(n[1]) ? () => nutzPlaceStart(n[1]) : { scare: () => scarePlaceStart(), pond: () => teichZieh(k), pond2: () => teichZieh(k), pond3: () => teichZieh(k), bath: () => bathPlaceStart() }[k] || null;
};
// Warum etwas fest steht. Menschen und Tiere stehen nicht fest, sie gehen selbst: kein Hinweis
const festGrund = (h) => {
  if (!h) return ''; if (h.k === 'baum') return 'Zum Verschieben ist der Baum zu groß.'; if (h.k !== 'obj') return '';
  const k = h.ref.k, x = OBJX.find((o) => o.k === k); if (k === 'tonne') return tankFest();
  if (k === 'shed') return GARD.build ? 'Hier wird gerade gebaut. Danach lässt es sich wieder verschieben.' : 'Die Veranda gehört zum Haus und bleibt hier.';
  const d = x && !x.lebt && !/^(cat|dog|pcat|fig|schwarm|axolotl|boot|trajinera)/.test(k) && x.def(); return d ? d.t + ': steht fest und lässt sich nicht verschieben.' : '';
};
// Die Körper, die sich beim Halten anheben oder wackeln
const hebTeile = (h) => (h.k === 'beet' || h.k === 'pflanze' ? [h.ref.b.box, h.ref.b.top].concat(h.ref.b.cells.map((c) => c.spr)) : h.k === 'deko' ? [dekoMeshes.get(h.ref)] : h.k === 'baum' ? [TREES3[h.ref] && TREES3[h.ref].g] : h.k === 'obj' ? [h.ref.o] : []).filter((o) => o && o.position);
let halt = null, fingerDa = false; const ctxRingEl = $('#ctxRing');
const ringAus = () => { if (ctxRingEl) { ctxRingEl.classList.remove('run'); ctxRingEl.hidden = true; } };
const haltAus = () => { if (!halt) return; clearTimeout(halt.tmr); if (halt.hoch) halt.hoch.forEach((o) => { o.position.y -= 0.07; }); halt = null; ringAus(); canvas.classList.remove('greif'); };
const wackeln = (h) => { if (REDUCE) return; const L = hebTeile(h); let n = 0; const t = setInterval(() => { const v = n % 2 ? -0.04 : 0.04; L.forEach((o) => { o.position.x += v; }); if (++n >= 6) clearInterval(t); }, 45); };
// Was gerade ausgewählt ist (offenes Menü am Ding, gewählter Baum), lässt sich ohne Warten ziehen
const gewaehlt = (h) => !!h && (h.k === 'baum' ? st.tsel === h.ref : !!objAt && objAt.k === (h.k === 'deko' ? 'deko:' + h.ref : h.k === 'obj' ? h.ref.k : ''));
const haltAn = (e) => {
  fingerDa = e.pointerType === 'touch' || e.pointerType === 'pen'; haltAus();
  if (e.button > 0 || e.shiftKey || ptrs.size || treePlace || st.brush || st.gedit || st.watch || toolArm || st.roots) return;
  const h = st.lvl === 'garden' && (objAt || treeSel()) ? hitAt(e.offsetX, e.offsetY) : null;
  halt = { id: e.pointerId, x: e.offsetX, y: e.offsetY, h, f: gewaehlt(h) ? schiebFuer(h) : null, da: false, t: e.timeStamp };
  if (ctxRingEl) { ctxRingEl.style.left = e.clientX + 'px'; ctxRingEl.style.top = e.clientY + 'px'; ctxRingEl.hidden = false; void ctxRingEl.offsetWidth; ctxRingEl.classList.add('run'); }
  halt.tmr = setTimeout(haltReif, HALT);
};
const haltReif = () => {
  if (!halt || !ptrs.has(halt.id) || treePlace) { haltAus(); return; }
  halt.da = true; halt.h = st.lvl === 'garden' ? hitAt(halt.x, halt.y) : null; halt.f = schiebFuer(halt.h); ringAus();
  try { if (fingerDa && navigator.vibrate) navigator.vibrate(18); } catch (_) { /* manche Browser verbieten es */ }
  if (halt.f) { halt.hoch = hebTeile(halt.h); halt.hoch.forEach((o) => { o.position.y += 0.07; }); canvas.classList.add('greif'); }
};
// true: Die Bewegung gehört dem Ding in der Hand, der Garten bleibt stehen
const haltZieh = (e) => {
  if (!halt || e.pointerId !== halt.id) return false; const H = halt, weit = Math.hypot(e.offsetX - H.x, e.offsetY - H.y);
  if (weit < (fingerDa ? 10 : 6)) return H.da || !!H.f;
  haltAus(); if (H.f) { handGreif(e, H); return pzZieh(e) || true; }
  const g = H.da && festGrund(H.h); if (g) { toast(g, null, null, 6000); wackeln(H.h); } return false;
};
const haltEnde = (e) => {
  if (!halt || e.pointerId !== halt.id) return false;
  if (!halt.da && e.timeStamp - halt.t > HALT && Math.hypot(e.offsetX - halt.x, e.offsetY - halt.y) < 10) haltReif(); // stockt das Bild, kommt das Loslassen vor dem Zeitgeber an
  const H = halt; haltAus(); if (!H || !H.da || e.type !== 'pointerup') return false;
  ptrs.delete(H.id); gest = null; ctxZeig(H.x, H.y, H.h); return true;
};
const handGreif = (e, H) => {
  const g = groundAt(H.x, H.y); ptrs.delete(H.id); gest = null; moved = 9; if (!g) return; // was jetzt kommt, ist kein Tipp und kein Schwenk mehr
  handZug = true; try { H.f(); } finally { handZug = false; }
  if (!treePlace || !treePlace.pick) return; canvas.setPointerCapture(H.id); canvas.classList.add('zieht'); // der Zug gehört dem Garten, auch über Leisten und Schildern
  const p = treePlace.pick; tpG.position.y = 0.07; pzZug = { id: H.id, hand: 1, p0: p, dx: p.x - g.x, dz: p.z - g.z, weit: 0, x: e.clientX - e.offsetX + H.x, y: e.clientY - e.offsetY + H.y, ox: H.x, oy: H.y };
};
// Abgebrochen (Escape, zweiter Finger, kein Platz): Es steht wieder, wo es war, und die Kamera bleibt, wo sie ist
const handZurueck = () => { pzZug = null; handZug = true; try { treePlaceEnd(); } finally { handZug = false; } };

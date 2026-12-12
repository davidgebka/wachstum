// ---------- Befehle ----------
// Alles, was Pflanzpläne, Eingriffe, Beete oder Aufgaben verändert, läuft über diese Befehle.
// Planungs- und Cozy-Modus rufen dieselben Befehle mit denselben Argumenten auf:
// so rechnet die Simulation in beiden Modi mit genau denselben Eingaben.
const today = () => Math.floor(st.day);
const hasAct = (t, b, d) => ACTS.some((e) => e.t === t && e.b === b && e.d === d && (e.y || Y0) === st.year);
const CMD = {
  // Eingriff an einem Beet: comp, water, leaf, slug, fleece, spray
  act(t, bedId, extra) { const d = today(); if (!hasAct(t, bedId, d)) ACTS.push(Object.assign({ t, b: bedId, d, y: st.year }, t === 'water' ? { mm: 10 } : {}, extra || {})); resim(); },
  unact(t, bedId, d) { ACTS = ACTS.filter((e) => !(e.b === bedId && e.t === t && e.d === d && (e.y || Y0) === st.year)); resim(); },
  turnHeap() { if (!ACTS.some((e) => e.t === 'turn' && e.y === st.year)) ACTS.push({ t: 'turn', b: 'heap', d: today(), y: st.year }); resim(); },
  roof(bedN) { const b = BEDS[bedN]; b.spec.roof = b.roof = !b.roof; resim(); },
  collar(bedN) { const b = BEDS[bedN]; b.spec.collar = b.collar = !b.collar; resim(); },
  pile() { GARD.pile = true; placeProps(); resim(); goal('igel0'); },
  autoWater(on) { autoWater = on == null ? !autoWater : !!on; resim(); },
  // Tomate ausgeizen
  cut(k) { const c = cells[k]; [0, 1, 2].forEach((q) => { if (c.look.mask[q] > 0) c.cut[q] = today(); }); cutVer++; refresh(true); scheduleThumbs(); save(); goal('geiz'); },
  // Feld neu belegen (ab heute oder ganze Saison)
  plant(k, x, mode) { const c = cells[k], m = mode || edMode(), pl = c && newPlanFor(c, x, m, today()); if (!pl) return false; pushUndo(); setPlan(c, pl, x, m); afterPlan(); goal('plan'); return true; },
  // Folgekultur anhängen
  follow(k, x) { const c = cells[k], pl = c && followFor(c, x, today()); if (!pl) return false; pushUndo(); c.plan = pl; c.ch = mainK(c); afterPlan(); goal('folge'); return true; },
  shift(k, i, dl) { const c = cells[k], p = c.plan[i]; if (!p) return; pushUndo(); c.plan[i] = mkPhase(p.k, p.a + dl, { n: p.n, v: p.v }); afterPlan(); },
  // laufende Pflanzung abräumen, geplante streichen
  unplant(k, i) { const c = cells[k], p = c.plan[i], d = today(); if (!p) return; pushUndo(); if (p.a <= d) c.plan[i] = Object.assign({}, p, { stop: d }); else c.plan.splice(i, 1); c.ch = mainK(c); afterPlan(); },
  variety(k, i, v) { const c = cells[k], p = c.plan[i]; if (!p || (v && !st.seeds[p.k])) return; pushUndo(); c.plan[i] = mkPhase(p.k, p.a, { v, stop: p.stop != null ? p.stop : undefined }); if (v) st.vpick[p.k] = v; else delete st.vpick[p.k]; fixOverlap(c.plan); afterPlan(); },
  // Aufgabe abhaken oder zurücknehmen; Pflegeaufgaben wirken wie der Eingriff im Feld-Menü
  task(key, text, bedId, a) {
    const d = today(), txt = 'Erledigt: ' + text, b = bedId || undefined;
    if (st.done[key] != null) { const d0 = st.done[key]; delete st.done[key]; const i = JOUR.findIndex((j) => j.t === 'work' && j.y === st.year && j.d === d0 && j.txt === txt); if (i >= 0) JOUR.splice(i, 1); }
    else {
      st.done[key] = d; goal('abhaken');
      const bb = b || (a === 'turn' ? 'heap' : null);
      if (a && bb && !hasAct(a, bb, d)) { ACTS.push(Object.assign({ t: a, b: bb, d, y: st.year }, a === 'water' ? { mm: 10 } : {})); runSim(); scheduleThumbs(); }
      JOUR.push({ t: 'work', d, y: st.year, b, txt });
    }
    refresh(true); save();
  }
};

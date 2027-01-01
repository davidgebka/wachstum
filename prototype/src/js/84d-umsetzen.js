// ---------- Beete und Obstbäume verschieben, neue Beete anlegen: erst der Platz mit Vorschau, dann „Hierher verschieben“ ----------
const umRest = () => { holdTime(); tpBuild(); tpBar(); };
// Neues Beet an der Ecke größer oder kleiner ziehen: Die Ecke gegenüber bleibt liegen, gerechnet wird in ganzen Feldern; Grenzen wie resizeBed
const bedZieh = (p, x, z, [a, c]) => {
  const fx = p.x - a * p.b / 2, fz = p.z - c * p.t / 2, n = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v / CELL))), nx = n(a * (x - fx), 2, 20), nz = n(c * (z - fz), 1, 10), x0 = Math.round(p.b / CELL), z0 = Math.round(p.t / CELL);
  const geht = (i, j) => { const q = { x: fx + a * i * CELL / 2, z: fz + c * j * CELL / 2 }; return pzFuer({ id: '', spec: { id: '' }, nx: i, nz: j, gang: GANG }).frei(q.x, q.z) ? Object.assign(q, { b: i * CELL, t: j * CELL }) : null; };
  let i = x0, j = z0, q = p; for (let weiter = true; weiter;) { weiter = false; const si = i + Math.sign(nx - i), sj = j + Math.sign(nz - j); let w; if (si !== i && (w = geht(si, j))) { i = si; q = w; weiter = true; } if (sj !== j && (w = geht(i, sj))) { j = sj; q = w; weiter = true; } }
  return Object.assign(q, { eng: i !== nx || j !== nz });
};
// ohne id: ein neues Beet (4 × 2 Felder, drehbar, an den Ecken in der Größe zu ziehen), sonst das vorhandene
const bedPlaceStart = (id, hoch) => { // hoch: danach gleich die Bauanleitung zum Hochbeet (85z3-schutt.js)
  packGarden(); const s = id && GARD.beds.find((q) => q.id === id); if (id && !s) return;
  if (!s && GARD.beds.length >= MAXBEDS) { toast('Mehr als ' + MAXBEDS + ' Beete passen nicht in den Garten.'); return; }
  if (st.lvl !== 'garden' || treeSel()) goGarden(); objClose();
  let r = 0, nx = s ? s.nx : 4, nz = s ? s.nz : 2; const n = s ? BEDS.find((b) => b.id === id) : null, A = () => pzFuer({ id: s ? id : '', spec: s || { id: '' }, nx, nz, gang: GANG }), nm = s ? beetQ(id) : 'Neues Beet';
  treePlace = { pick: null, heim: s ? { n: beetN(n), o: s } : null, gen: {
    ...(s && (s.huelle || (s.form && FORM[s.form.k].haus)) ? {} : { dreh: () => { [nx, nz] = [nz, nx]; r = (r + 1) % 4; } }),
    ...(s ? {} : { zieh: (p, x, z, ecke) => {
      const q = bedZieh(p, x, z, ecke), i = Math.round(q.b / CELL), j = Math.round(q.t / CELL); if (i === nx && j === nz) { if (treePlace.pick && treePlace.pick.eng !== q.eng) { treePlace.pick.eng = q.eng; tpBar(); } return null; } [nx, nz] = [i, j];
      treePlace.liste = pzListe(A().frei); pzZeichne(treePlace.liste, A().rect); return q; } }),
    spotAt: (x, z) => { const q = A().frei(Math.round(x * 20) / 20, Math.round(z * 20) / 20); return q && Object.assign(q, { b: nx * CELL, t: nz * CELL }); }, rect: (p) => A().rect(p),
    wert: s ? (p) => (Math.hypot(p.x - s.x, p.z - s.z) < 0.6 ? 100 : 0) + Math.hypot(p.x - s.x, p.z - s.z) : null,
    draw: (G, p) => { if (!p) return; const y = terraceY(p.x, p.z), w = nx * CELL, d = nz * CELL, h = Math.max(0.1, n ? n.hh : 0.1), k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), n && !n.form ? n.box.material : BEDS[0].top.material); k.position.set(p.x, y + h / 2, p.z); G.add(k); },
    text: (p) => (p ? nm + (s ? ' hierher verschieben?' : ', ' + m1t(nx * CELL) + '\u00a0×\u00a0' + m1t(nz * CELL) + '\u00a0m. ' + (p.eng ? 'Hier braucht es Platz zum Laufen.' : REG.altboden ? 'Alter Boden: gut für Tomaten und Bohnen, Salat braucht ein Hochbeet.' : 'An den Ecken ziehen ändert die Größe.')) : nm + ': freien Platz antippen'),
    go: s ? 'Hierher verschieben' : 'Hier anlegen', no: 'Dort passt das Beet nicht hin: Es braucht Abstand zu Beeten, Bäumen und Wegen.',
    done: (p) => {
      if (s) { CMD.bedMove(id, p.x, p.z, r); undoToast(nm + ' verschoben'); } else { const neu = CMD.bedNew(p.x, p.z, nx, nz); if (!neu) { toast('Mehr als ' + MAXBEDS + ' Beete passen nicht in den Garten.'); return; } st.gsel = neu; undoToast('Neues Beet angelegt'); }
      if (isCozy()) figDo({ x: p.x, z: p.z + nz * CELL / 2 + 0.4 }, 'kneel', sayV('deko'), heart); renderPanel(); if (hoch) { const b = BEDS.find((q) => q.id === st.gsel); if (b) hochDialog(b); }
    }
  } };
  umRest();
};
// Komposthaufen verschieben, mit derselben Prüfung wie in „Garten bearbeiten“
const heapPlaceStart = (k) => {
  const o = GARD[k]; if (!o) return; if (st.lvl !== 'garden') goGarden(); objClose(); const A = pzFuer(k), mesh = k === 'heap2' ? heap2 : heap;
  treePlace = { pick: null, heim: { n: 'Kompost', o }, gen: { spotAt: (x, z) => A.frei(Math.round(x * 20) / 20, Math.round(z * 20) / 20), rect: A.rect, go: 'Hierher verschieben', no: 'Dort ist kein Platz: nicht auf dem Weg und mit etwas Abstand zu Beeten, Bäumen und Schuppen.',
    draw: (G, p) => { mesh.visible = !p; if (!p) return; const c = mesh.clone(); c.visible = true; c.position.set(p.x, terraceY(p.x, p.z), p.z); G.add(c); }, ende: () => { mesh.visible = true; }, text: () => 'Kompost hierher verschieben?',
    done: (p) => { pushUndo(); o.x = p.x; o.z = p.z; applyGarden(false); undoToast('Kompost verschoben'); if (isCozy()) figDo({ x: p.x, z: p.z + 0.8 }, 'kneel', sayV('deko'), heart); renderPanel(); } } };
  umRest();
};
const treeMoveStart = (id) => {
  const t = treeById(id); if (!t) return; if (handZug && treeSel()) { st.tsel = null; refresh(true); } if (st.lvl !== 'garden' || treeSel()) goGarden(); objClose();
  const ohne = (f) => { const alt = GARD.trees; GARD.trees = alt.filter((o) => o !== t); try { return f(); } finally { GARD.trees = alt; } };
  treePlace = { pick: null, heim: { n: treeName(t), o: t }, gen: {
    spotAt: (x, z) => ohne(() => treeSpotAt(x, z, t.art, t.ul)), rect: pzMitte(0.3), wert: (p) => (Math.hypot(p.x - t.x, p.z - t.z) < 0.6 ? 100 : 0),
    draw: (G, p) => { if (p) kronenBild(G, p); const T = TREES3[id]; if (T) { T.g.visible = !p; if (p) { const c = T.g.clone(); c.visible = true; c.position.set(p.x, terraceY(p.x, p.z), p.z); G.add(c); } } },
    ende: () => { const T = TREES3[id]; if (T) T.g.visible = true; },
    text: (p) => (p ? treeName(t) + ' hierher verschieben?' + (p.shade.length ? '. Schatten auf ' + beetQs(p.shade) : '. Kein Schatten auf Beete') : treeName(t) + ': Platz antippen'),
    go: 'Hierher verschieben', no: 'Dort ist kein Platz: Abstand zu Beeten, Bäumen und Schuppen fehlt.',
    done: (p) => { CMD.treeMove(id, p.x, p.z); undoToast(treeName(t) + ' verschoben'); if (isCozy()) figDo(treeSpot(t), 'kneel', sayV('wald_pflanz'), null, 'plant'); renderPanel(); }
  } };
  umRest();
};

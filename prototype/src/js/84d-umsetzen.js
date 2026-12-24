// ---------- Beete und Obstbäume versetzen, neue Beete anlegen: erst der Platz mit Vorschau, dann „Hierher umsetzen“ ----------
const umRest = () => { holdTime(); tpBuild(); tpBar(); };
// ohne id: ein neues Beet (4 × 2 Felder, drehbar), sonst das vorhandene
const bedPlaceStart = (id, hoch) => { // hoch: danach gleich die Bauanleitung zum Hochbeet (85z3-schutt.js)
  packGarden(); const s = id && GARD.beds.find((q) => q.id === id); if (id && !s) return;
  if (!s && GARD.beds.length >= MAXBEDS) { toast('Mehr als ' + MAXBEDS + ' Beete passen nicht in den Garten.'); return; }
  if (st.lvl !== 'garden' || treeSel()) goGarden(); objClose();
  let nx = s ? s.nx : 4, nz = s ? s.nz : 2; const n = s ? BEDS.find((b) => b.id === id) : null, A = () => pzFuer({ id: s ? id : '', spec: s || { id: '' }, nx, nz }), nm = s ? beetQ(id) : 'Neues Beet';
  treePlace = { pick: null, gen: {
    ...(s ? {} : { dreh: () => { [nx, nz] = [nz, nx]; } }),
    spotAt: (x, z) => A().frei(Math.round(x * 20) / 20, Math.round(z * 20) / 20), rect: (p) => A().rect(p),
    wert: s ? (p) => (Math.hypot(p.x - s.x, p.z - s.z) < 0.6 ? 100 : 0) + Math.hypot(p.x - s.x, p.z - s.z) : null,
    draw: (G, p) => { if (!p) return; const y = terraceY(p.x, p.z), w = nx * CELL, d = nz * CELL, h = Math.max(0.1, n ? n.hh : 0.1), k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), n && !n.form ? n.box.material : BEDS[0].top.material); k.position.set(p.x, y + h / 2, p.z); G.add(k); },
    text: (p) => (p ? nm + (s ? ' hierher umsetzen?' : ', ' + m1t(nx * CELL) + '\u00a0×\u00a0' + m1t(nz * CELL) + '\u00a0m. Die Größe änderst du danach.') : nm + ': freien Platz antippen'),
    go: s ? 'Hierher umsetzen' : 'Hier anlegen', no: 'Dort passt das Beet nicht hin: Es braucht Abstand zu Beeten, Bäumen und Wegen.',
    done: (p) => {
      if (s) { CMD.bedMove(id, p.x, p.z); undoToast(nm + ' umgesetzt'); } else { const neu = CMD.bedNew(p.x, p.z, nx, nz); if (!neu) return; st.gsel = neu; undoToast('Neues Beet angelegt' + (REG.altboden ? '. Es liegt im alten Boden: für Tomaten und Bohnen gut, für Salat und Wurzeln erst als Hochbeet' : '')); }
      if (isCozy()) figDo({ x: p.x, z: p.z + nz * CELL / 2 + 0.4 }, 'kneel', sayV('deko'), heart); renderPanel(); if (hoch) { const b = BEDS.find((q) => q.id === st.gsel); if (b) hochDialog(b); }
    }
  } };
  umRest();
};
const treeMoveStart = (id) => {
  const t = treeById(id); if (!t) return; if (st.lvl !== 'garden' || treeSel()) goGarden(); objClose();
  const ohne = (f) => { const alt = GARD.trees; GARD.trees = alt.filter((o) => o !== t); try { return f(); } finally { GARD.trees = alt; } };
  treePlace = { pick: null, gen: {
    spotAt: (x, z) => ohne(() => treeSpotAt(x, z, t.art, t.ul)), rect: pzMitte(0.3), wert: (p) => (Math.hypot(p.x - t.x, p.z - t.z) < 0.6 ? 100 : 0),
    draw: (G, p) => { if (p) kronenBild(G, p); const T = TREES3[id]; if (T) { T.g.visible = !p; if (p) { const c = T.g.clone(); c.visible = true; c.position.set(p.x, terraceY(p.x, p.z), p.z); G.add(c); } } },
    ende: () => { const T = TREES3[id]; if (T) T.g.visible = true; },
    text: (p) => (p ? treeName(t) + ' hierher umsetzen?' + (p.shade.length ? '. Schatten auf ' + beetQs(p.shade) : '. Kein Schatten auf Beete') : treeName(t) + ': Platz antippen'),
    go: 'Hierher umsetzen', no: 'Dort ist kein Platz: Abstand zu Beeten, Bäumen und Schuppen fehlt.',
    done: (p) => { CMD.treeMove(id, p.x, p.z); undoToast(treeName(t) + ' umgesetzt'); if (isCozy()) figDo(treeSpot(t), 'kneel', sayV('wald_pflanz'), null, 'plant'); renderPanel(); }
  } };
  umRest();
};

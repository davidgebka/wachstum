// ---------- Bäume ohne Obst: aussuchen, Platz wählen, ansehen, verschieben, fällen (Rechnung: 28m-wald.js) ----------
CMD.waldPflanz = (k, x, z, von) => {
  if (!WALD[k] || (!von && waldListe().length >= WALDMAX)) return null; pushUndo(); GARD.wald = waldListe().slice(); let t = von && waldById(von);
  if (t) { GARD.wald = GARD.wald.map((q) => (q.id === von ? (t = Object.assign({}, q, { x, z })) : q)); } else { let n = 1; while (waldById('W' + n)) n++; t = { id: 'W' + n, k, x, z, y: st.year, d: today() }; GARD.wald.push(t); }
  applyGarden(false); return t.id;
};
CMD.waldWeg = (id) => { if (!waldById(id)) return false; pushUndo(); GARD.wald = waldListe().filter((t) => t.id !== id); if (!GARD.wald.length) delete GARD.wald; applyGarden(false); return true; };
const waldPlatz = (x, z, k, von) => {
  const L = GARD.lawn, W = WALD[k], H = waldH(k, 10), R = Math.max(0.4, W.breit * H), t0 = von && waldById(von);
  if (Math.abs(x) > L.w / 2 - 0.6 || Math.abs(z + 0.2) > L.d / 2 - 0.6 || !nurUnten(x, z, 0.5) || onPath(x, z)) return null;
  if (BEDS.some((b) => Math.abs(b.x - x) < b.w / 2 + 0.55 && Math.abs(b.z - z) < b.d / 2 + 0.55) || nearShed(x, z, 1) || tankNah(x, z, 0.5) || [GARD.heap, GARD.heap2].some((h) => h && Math.hypot(x - h.x, z - h.z) < 1)) return null;
  if (GARD.trees.some((t) => Math.hypot(x - t.x, z - t.z) < Math.max(1.3, 0.6 * (ulOf(t.art, t.ul).R + R))) || waldListe().some((t) => t !== t0 && Math.hypot(x - t.x, z - t.z) < Math.max(1.2, 0.6 * (WALD[t.k].breit * waldH(t.k, 10) + R)))) return null;
  if (gardenThings().some((o) => !(t0 && o.w === t0.id) && Math.hypot(x - o.x, z - o.z) < 0.7 + o.r) || nutzIn(x, z, 0.7) || hBeetNah(x, z, 0.7) || dekoList().some((o) => Math.hypot(x - o.x, z - o.z) < DEKO_KAT[o.k].r + 0.4)) return null;
  const weit = 0.7 * H + 0.3 * R, shade = BEDS.filter((b) => { const zs = b.z + b.d / 2; return zs < z + 0.3 && z - zs < weit && Math.abs(b.x - x) < b.w / 2 + 0.7 * R; }).map((b) => b.id);
  return { x: Math.round(x * 20) / 20, z: Math.round(z * 20) / 20, R, H, shade };
};
// Vorschlag: der Platz, der am wenigsten Beete beschattet und am weitesten hinten liegt
const waldFrei = (k) => { let b = null, bs = 1e9; const L = GARD.lawn; for (let x = 0.7 - L.w / 2; x < L.w / 2; x += 0.35) for (let z = 0.5 - L.d / 2; z < L.d / 2; z += 0.35) { const p = waldPlatz(x, z, k), s = p && p.shade.length * 20 + p.z; if (p && s < bs) { bs = s; b = p; } } return b; };
const waldPlaceStart = (k, von) => {
  if (st.lvl !== 'garden') goGarden(); objClose(); buildGrid();
  treePlace = { pick: von ? null : waldFrei(k), heim: von && waldPlatz(waldById(von).x, waldById(von).z, k, von) ? { n: waldName(k), o: waldById(von) } : null, gen: {
    spotAt: (x, z) => waldPlatz(x, z, k, von), rect: (p) => [p.x - p.R, p.x + p.R, p.z - p.R, p.z + p.R],
    draw: (G, p) => { if (!p) return; const y = terraceY(p.x, p.z), set = (g, M, sx, sy, dy, dz) => { const m = new THREE.Mesh(g, M); m.scale.set(sx, sy, 1); m.rotation.x = -Math.PI / 2; m.position.set(p.x, y + dy, p.z + dz); G.add(m); }; const l = 0.7 * p.H; set(TPG.plane, tpShadeM, 2 * p.R, l, 0.022, -l / 2); set(TPG.circ, tpCrownM, p.R, p.R, 0.025, 0); set(TPG.ring, tpRingM, p.R, p.R, 0.03, 0); set(TPG.dot, tpOkM, 1, 1, 0.034, 0); },
    text: (p) => (p ? (p.shade.length ? 'In 10 Jahren Schatten auf ' + beetQs(p.shade) : 'Auch in 10 Jahren kein Schatten auf Beete') + '. Der Kreis zeigt die Krone in 10 Jahren, etwa ' + m1t(p.H) + ' m hoch.' : waldName(k) + ': Platz antippen'),
    go: von ? 'Hierher verschieben' : 'Hier pflanzen', no: 'Dort ist kein Platz: Abstand zu Beeten, Wegen, Bäumen und Schuppen fehlt.',
    done: (p) => { const id = CMD.waldPflanz(k, p.x, p.z, von); if (!id) return; if (von) undoToast(waldName(k) + ' verschoben'); else toast(waldName(k) + ' gepflanzt. Bis zum großen Baum dauert es Jahre.'); if (isCozy()) figDo({ x: p.x, z: p.z + 0.55 }, 'kneel', sayV('wald_pflanz'), null, 'plant'); renderPanel(); }
  } };
  holdTime(); tpBuild(); tpBar();
};
const waldDialog = () => {
  const ks = waldArten(), voll = waldListe().length >= WALDMAX, bild = artBilder(ks, (G, k) => G.add(waldModell(k)));
  modal('<div class="kicker">Bäume & Natur</div><h2 id="dlgT">Bäume ohne Obst</h2><div class="note">Sie geben Schatten, Laub und Platz für Tiere. Du pflanzt einen jungen Baum, groß wird er erst über viele Jahre.' + (treePlantTime(today()) ? ' Jetzt ist Pflanzzeit.' : mj(' Am besten pflanzt man von Oktober bis April.')) + '</div>' + (voll ? '<div class="note"><b>Mehr als ' + WALDMAX + ' passen nicht in den Garten.</b></div>' : '') + '<div class="dekoGrid">'
    + ks.map((k) => '<div class="dekoCard artCard">' + (bild[k] ? '<img src="' + bild[k] + '" width="84" height="66" alt="">' : '') + '<div><b>' + esc(waldName(k)) + '</b><small>' + esc(((REG.wald || {})[k] || {}).t || WALD[k].t) + ' In 10 Jahren etwa ' + m1t(waldH(k, 10)) + ' m hoch.</small></div><button class="btn" data-wa="' + k + '"' + (voll ? ' disabled' : '') + '>Platz wählen</button></div>').join('') + '</div>',
  (el) => el.querySelectorAll('[data-wa]').forEach((q) => { q.onclick = () => { dlgClose = null; dlg.close(); waldPlaceStart(q.dataset.wa); }; }));
};
const waldZeile = (t, d) => { const g = waldGeo(t, d), a = st.year - t.y; return 'Etwa ' + m1t(g.H) + ' m hoch, ' + (a < 1 ? 'dieses Jahr gepflanzt' : a === 1 ? 'seit einem Jahr hier' : 'seit ' + a + ' Jahren hier'); };
const waldInfo = (t) => {
  const d = today(), W = WALD[t.k], a = st.year - t.y, jung = a < WALDFEST, brut = !jung && d >= seas('heckeSchnittBis') && d < seas('heckeWildVon'), hemm = W.hemmt ? BEDS.filter((b) => b.cells.some((c) => waldWurzel(t, c) > 0.1)).map((b) => b.id) : [], trink = BEDS.filter((b) => b.cells.some((c) => waldWurzel(t, c) > 0.15)).map((b) => b.id);
  modal('<div class="kicker">Baum ohne Obst</div><h2 id="dlgT">' + esc(waldName(t.k)) + '</h2><div class="note">' + waldZeile(t, d) + '. ' + esc(((REG.wald || {})[t.k] || {}).t || W.t) + '</div>'
    + (hemm.length ? '<div class="note"><b>' + beetQs(hemm) + '</b>: Tomaten, Kartoffeln und Paprika bringen hier weniger.' + ok('schwach') + '</div>' : trink.length ? '<div class="note">Die Wurzeln reichen bis ' + beetQs(trink) + ' und trinken dort mit.</div>' : '')
    + (jung ? '' : '<div class="note">Zum Verschieben ist der Baum zu groß.' + (brut ? mj(' Fällen geht erst ab Oktober, bis dahin können Vögel in ihm brüten.') : '') + '</div>')
    + '<div class="btnrow">' + (jung ? '<button class="btn" data-wx="um">Verschieben</button>' : '') + '<button class="btn weg" data-wx="weg"' + (brut ? ' disabled' : '') + '>' + (jung ? 'Ausgraben' : 'Fällen') + '</button></div>',
  (el) => el.querySelectorAll('[data-wx]').forEach((q) => { q.onclick = () => { dlgClose = null; dlg.close(); if (q.dataset.wx === 'um') waldPlaceStart(t.k, t.id); else if (CMD.waldWeg(t.id)) { undoToast(waldName(t.k) + (jung ? ' ausgegraben' : ' gefällt')); renderPanel(); } }; }));
};
ACT.wald = () => waldDialog(); ACT.waldInfo = (el) => { const t = waldById(el.dataset.id); if (t) waldInfo(t); };
const waldKarten = (d) => (waldListe().length ? '<h3>Bäume ohne Obst</h3>' + waldListe().map((t) => actRow(waldName(t.k), waldZeile(t, d) + '.', 'waldInfo" data-id="' + t.id, 'Ansehen')).join('') : '');

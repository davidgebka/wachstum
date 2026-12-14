// ---------- Baum pflanzen: freie Plätze im Garten zeigen, den Platz selbst wählen ----------
// Grün: wirft keinen Schatten auf Beete. Gelb: beschattet grob ein Beet (der Schatten fällt nach Norden, also zu −z).
// Erst antippen zeigt Kronengröße und Schatten, „Hier pflanzen“ setzt den Baum. Beide Modi gehen über CMD.plantTree.
let treePlace = null; // { art, v, ul, pick: {x, z, shade} }
// weitere Dinge im Garten, die Platz brauchen (Vogelscheuche …): Liste von { x, z, r }
const gardenThings = () => (GARD.scare ? [{ x: GARD.scare.x, z: GARD.scare.z, r: 0.3 }] : []).concat(GARD.pond ? [{ x: GARD.pond.x, z: GARD.pond.z, r: Math.max(...pondWD()) / 2 }] : []);
const extraBlocked = (x, z, r) => gardenThings().some((o) => Math.hypot(x - o.x, z - o.z) < r + o.r);
const tpG = new THREE.Group(); tpG.visible = false; scene.add(tpG);
const tpOkM = new THREE.MeshBasicMaterial({ color: 0x2f8a5a, depthTest: false });
const tpShM = new THREE.MeshBasicMaterial({ color: 0xc8662f, depthTest: false });
const tpEdgeM = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false });
// feste Formen, nur skaliert: nie freigeben, solange sie noch gezeichnet werden könnten
const TPG = { dot: new THREE.CircleGeometry(0.1, 20), edge: new THREE.CircleGeometry(0.14, 20), circ: new THREE.CircleGeometry(1, 40), ring: new THREE.RingGeometry(0.96, 1, 48), plane: new THREE.PlaneGeometry(1, 1) };
const tpRingM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
const tpCrownM = new THREE.MeshBasicMaterial({ color: 0x3f9a6a, transparent: true, opacity: 0.22, depthWrite: false });
const tpShadeM = new THREE.MeshBasicMaterial({ color: 0x26302a, transparent: true, opacity: 0.16, depthWrite: false });
const treeSpotAt = (x, z, art, ul) => {
  const L = GARD.lawn;
  if (Math.abs(x) > L.w / 2 - 0.8 || Math.abs(z + 0.2) > L.d / 2 - 0.8) return null;
  if (GARD.beds.some((b) => { const nx = b.nx || b.rows[0].length, nz = b.nz || b.rows.length; return Math.abs(b.x - x) < nx * CELL / 2 + 0.5 && Math.abs(b.z - z) < nz * CELL / 2 + 0.5; })) return null;
  if (Math.hypot(x - GARD.shed.x, z - GARD.shed.z) < 1.4 || [GARD.heap, GARD.heap2].some((h) => h && Math.hypot(x - h.x, z - h.z) < 1)) return null;
  // Pflanzabstand: die ausgewachsenen Kronen dürfen sich nur wenig überlappen
  const u = ulOf(art, ul);
  if (GARD.trees.some((t) => Math.hypot(x - t.x, z - t.z) < Math.max(1.2, 0.8 * (ulOf(t.art, t.ul).R + u.R)))) return null;
  if (extraBlocked(x, z, 0.9)) return null;
  // Schatten grob: Mittagssonne April bis August (Sonnenhöhe 50–64°) wirft ihn 0,5–0,85 × Höhe nach Norden (−z), dazu die Krone
  const reach = 0.7 * u.H + 0.3 * u.R;
  const shade = BEDS.filter((b) => { const zs = b.z + b.d / 2; return zs < z + 0.3 && z - zs < reach && Math.abs(b.x - x) < b.w / 2 + 0.7 * u.R; }).map((b) => b.id);
  return { x: Math.round(x * 20) / 20, z: Math.round(z * 20) / 20, shade, R: u.R, H: u.H };
};
const treeSpots = (art, ul) => { const L = GARD.lawn, o = []; for (let x = -L.w / 2 + 0.8; x <= L.w / 2 - 0.8 + 1e-6; x += 0.5) for (let z = -0.2 - L.d / 2 + 0.8; z <= -0.2 + L.d / 2 - 0.8 + 1e-6; z += 0.5) { const s = treeSpotAt(x, z, art, ul); if (s) o.push(s); } return o; };
const tpBuild = () => {
  tpG.children.slice().forEach((m) => tpG.remove(m));
  if (!treePlace) { tpG.visible = false; return; }
  if (treePlace.gen) { treePlace.gen.draw(tpG, treePlace.pick); tpG.visible = true; return; }
  if (treePlace.scare) { const p = treePlace.pick; if (p) { const r = new THREE.Mesh(TPG.ring, tpRingM), f = new THREE.Mesh(TPG.circ, tpCrownM); [f, r].forEach((m, i) => { m.scale.set(SCARER, SCARER, 1); m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.025 + i * 0.003, p.z); tpG.add(m); }); const dt = new THREE.Mesh(TPG.dot, tpOkM); dt.rotation.x = -Math.PI / 2; dt.position.set(p.x, 0.03, p.z); dt.renderOrder = 4; tpG.add(dt); } tpG.visible = true; return; }
  const dot = TPG.dot, edge = TPG.edge;
  treeSpots(treePlace.art, treePlace.ul).forEach((s) => { [[edge, tpEdgeM, 0.02, 3], [dot, s.shade.length ? tpShM : tpOkM, 0.021, 4]].forEach(([g, mt, y, o]) => { const m = new THREE.Mesh(g, mt); m.rotation.x = -Math.PI / 2; m.position.set(s.x, y, s.z); m.renderOrder = o; tpG.add(m); }); });
  const p = treePlace.pick;
  if (p) {
    const cr = new THREE.Mesh(TPG.circ, tpCrownM); cr.scale.set(p.R, p.R, 1); cr.rotation.x = -Math.PI / 2; cr.position.set(p.x, 0.025, p.z); tpG.add(cr);
    const rg = new THREE.Mesh(TPG.ring, tpRingM); rg.scale.set(p.R, p.R, 1); rg.rotation.x = -Math.PI / 2; rg.position.set(p.x, 0.03, p.z); tpG.add(rg);
    const len = 0.7 * p.H, sh = new THREE.Mesh(TPG.plane, tpShadeM); sh.scale.set(2 * p.R, len, 1); sh.rotation.x = -Math.PI / 2; sh.position.set(p.x, 0.022, p.z - len / 2); tpG.add(sh);
  }
  tpG.visible = true;
};
const tpBar = () => {
  const el = $('#placeBar'); el.style.display = treePlace ? 'flex' : 'none'; if (!treePlace) return;
  const p = treePlace.pick;
  if (treePlace.gen) { $('#placeT').textContent = treePlace.gen.text(p); $('#placeGo').textContent = treePlace.gen.go; $('#placeGo').hidden = !p; return; }
  if (treePlace.scare) { const cov = p ? scareCovers(p.x, p.z) : []; $('#placeT').textContent = !p ? 'Vogelscheuche: Platz im Rasen antippen' : cov.length ? 'Schützt ' + cov.join(', ') : 'Im Kreis sind keine Erdbeeren oder Kirschen'; $('#placeGo').textContent = 'Hier aufstellen'; $('#placeGo').hidden = !p; return; }
  $('#placeGo').textContent = 'Hier pflanzen';
  const nm = OBST[treePlace.art].baum;
  $('#placeT').textContent = p ? (p.shade.length ? 'Schatten auf Beet ' + p.shade.join(', ') : 'Kein Schatten auf Beete') : nm + ': Platz antippen';
  $('#placeGo').hidden = !p;
};
const treePlaceStart = (art, v, ul) => {
  if (GARD.trees.length >= 6) { toast('Mehr als sechs Bäume passen nicht in den Garten.'); return; }
  treePlace = { art, v, ul: ul || ulOf(art).id, pick: null };
  if (!treeSpots(art, treePlace.ul).length) { treePlace = null; toast('Für diesen Baum ist kein Platz mehr frei.'); return; }
  if (st.lvl !== 'garden' || treeSel()) goGarden();
  holdTime(); tpBuild(); tpBar();
};
const treePlaceEnd = () => { treePlace = null; tpBuild(); tpBar(); };
// Tipp in den Garten: nächsten freien Platz wählen (höchstens 0,45 m daneben)
const tpTap = (x, y) => {
  if (!treePlace) return false; const g = groundAt(x, y); if (!g) return true;
  if (treePlace.gen) { const s = treePlace.gen.spotAt(g.x, g.z); if (!s) { toast(treePlace.gen.no); return true; } treePlace.pick = s; tpBuild(); tpBar(); return true; }
  if (treePlace.scare) { const s = scareSpotAt(g.x, g.z); if (!s) { toast('Dort geht es nicht: Die Vogelscheuche steht im Rasen, nicht auf dem Weg oder am Schuppen.'); return true; } treePlace.pick = s; tpBuild(); tpBar(); return true; }
  let s = treeSpotAt(g.x, g.z, treePlace.art, treePlace.ul);
  if (!s) { let best = null; treeSpots(treePlace.art, treePlace.ul).forEach((q) => { const dd = Math.hypot(q.x - g.x, q.z - g.z); if (dd < 0.45 && (!best || dd < best.d)) best = { d: dd, q }; }); s = best && best.q; }
  if (!s) { toast('Dort ist kein Platz: Abstand zu Beeten, Bäumen und Schuppen fehlt.'); return true; }
  treePlace.pick = s; tpBuild(); tpBar(); return true;
};
const treePlaceGo = () => {
  const tp = treePlace; if (!tp || !tp.pick) return; treePlaceEnd();
  if (tp.gen) { tp.gen.done(tp.pick); return; }
  if (tp.scare) { scareGo(tp.pick); return; }
  const id = CMD.plantTree(tp.art, tp.v, tp.ul, tp.pick.x, tp.pick.z);
  if (id) { const t = treeById(id); toast('Gepflanzt: ' + treeName(t)); if (isCozy()) figDo(treeSpot(t), 'kneel', null, null, 'plant'); }
};
// Cozy: Obstart wählen (erste Sorte, gartentaugliche Unterlage: die schwächste ab 3 m Höhe), dann den Platz
const czUl = (k) => OUL[k].slice().sort((a, b) => a.H - b.H).find((u) => u.H >= 3) || OUL[k][0];
const czTreeShop = () => modal('<div class="kicker">Obstbaum pflanzen</div><h2 id="dlgT">Welcher Baum soll es sein?</h2><div class="note">' + (treePlantTime(today()) ? 'Jetzt ist Pflanzzeit.' : 'Am besten pflanzt man im Herbst (Oktober, November) oder im zeitigen Frühjahr, solange der Baum noch ruht.') + ' Danach wählst du den Platz im Garten.</div><div class="tourPick">'
  + Object.keys(OBST).map((k) => { const v = OSORT[k][0], u = czUl(k); return '<button data-art="' + k + '"><b>' + esc(OBST[k].baum) + '</b><span>' + esc(v.n) + ' · wird etwa ' + m1t(u.H) + ' m hoch</span></button>'; }).join('') + '</div>',
(el) => el.querySelectorAll('[data-art]').forEach((b) => { b.onclick = () => { const k = b.dataset.art; dlgClose = null; dlg.close(); treePlaceStart(k, OSORT[k][0].id, czUl(k).id); }; }));
// Pflanzzeit für wurzelnackte Obstbäume: Mitte Oktober bis Anfang Dezember und März bis Mitte April
const treePlantTime = (d) => (d >= seas('pflanzHerbstVon') && d <= seas('pflanzHerbstBis')) || (d >= seas('pflanzFruehVon') && d <= seas('pflanzFruehBis'));
ACT.czTreeShop = () => czTreeShop();
const czTreePlantCard = (d) => (GARD.trees.length >= 6 ? '' : treePlantTime(d)
  ? '<div class="czCard"><span class="czIco"><svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true"><rect x="11" y="12" width="2.4" height="9" rx="1" fill="#8a6a4e"/><circle cx="12" cy="9" r="6.5" fill="#6e9e58"/><circle cx="9.5" cy="8" r="1.2" fill="#c8452f"/><circle cx="14.5" cy="10.5" r="1.2" fill="#c8452f"/></svg></span><p>Pflanzzeit für Obstbäume<small>Einen Baum aussuchen und den Platz im Garten wählen</small></p><button class="czGo" data-act="czTreeShop">Baum pflanzen</button></div>'
  : '<button class="btn ghost czTreeAdd" data-act="czTreeShop">Obstbaum pflanzen</button>');

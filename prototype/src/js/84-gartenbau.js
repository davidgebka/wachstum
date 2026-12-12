// ---------- Garten bearbeiten: Grundstück, Standort, Beete, Baum, Schuppen ----------
const m1 = (v) => v.toFixed(1).replace('.', ',');
const stepper = (lbl, act, val, unit, id) => '<div class="stp"><span>' + lbl + '</span><button class="mini" data-act="' + act + '" data-id="' + id + '" data-dl="-1" aria-label="' + lbl + ' kleiner">−</button><b>' + val + (unit ? ' ' + unit : '') + '</b><button class="mini" data-act="' + act + '" data-id="' + id + '" data-dl="1" aria-label="' + lbl + ' größer">+</button></div>';
const gardenEditor = () => {
  const L = GARD.lawn, gs = st.gsel;
  let h = '<div class="note">Beete, Baum, Schuppen und Kompost lassen sich im Bild mit dem Finger oder der Maus verschieben.</div>';
  h += '<label class="fld"><span>Name des Gartens</span><input id="gName" maxlength="40" value="' + esc(GARD.name || 'Unser Garten') + '"></label>';
  h += '<label class="fld"><span>Standort (Sonnenbahn und Klima)</span><select id="gLoc">' + Object.entries(LOCS).map(([k, l]) => '<option value="' + k + '"' + (k === GARD.loc ? ' selected' : '') + '>' + l.n + ' · ' + m1(l.lat) + '° N</option>').join('') + '</select></label>';
  h += '<div class="act" style="background:var(--soft)"><p><strong>Echtes Wetter</strong> · ' + (WX.real ? 'Wetterdaten für ' + locNow().n + ' ' + st.year + ' bis ' + fmt(WX.realTo) + ' geladen, danach Klimamittel.' : 'lädt gemessene Tageswerte (Regen, Höchsttemperatur, Verdunstung) von Open-Meteo. Gesendet wird nur die Lage des Standorts.') + '<br><span id="wxMsg" class="jl"></span></p><button class="btn ghost" data-act="realwx">' + (WX.real ? 'Neu laden' : 'Laden') + '</button></div>';
  h += '<h3>Grundstück</h3>' + stepper('Breite', 'lawn', m1(L.w), 'm', 'w') + stepper('Länge', 'lawn', m1(L.d), 'm', 'd');
  h += '<div class="stp"><span>Apfelbaum</span><button class="btn ghost tog" data-act="treeOn" aria-pressed="' + GARD.tree.on + '">' + (GARD.tree.on ? 'steht' : 'kein Baum') + '</button></div>';
  h += '<h3>Beete</h3>';
  BEDS.forEach((b) => {
    h += '<div class="bedEd' + (gs === b.id ? ' sel' : '') + '"><div class="bh"><b>Beet ' + b.id + '</b><input data-bid="' + b.id + '" class="bName" maxlength="30" value="' + esc(b.title) + '" aria-label="Name von Beet ' + b.id + '"><button class="mini" data-act="delBed" data-id="' + b.id + '" aria-label="Beet ' + b.id + ' entfernen">×</button></div>';
    h += '<div class="seg" role="group" aria-label="Art"><button data-act="bedType" data-id="' + b.id + '" data-v="hoch" aria-pressed="' + (b.type === 'hoch') + '">Hochbeet</button><button data-act="bedType" data-id="' + b.id + '" data-v="boden" aria-pressed="' + (b.type === 'boden') + '">Bodenbeet</button></div>';
    h += stepper('Breite', 'bedW', m1(b.w), 'm', b.id) + stepper('Tiefe', 'bedD', m1(b.d), 'm', b.id) + (b.type === 'hoch' ? stepper('Höhe', 'bedH', Math.round(b.h * 100), 'cm', b.id) : '');
    h += '<div class="note" style="margin:0">' + SOIL[b.type].note + '.</div></div>';
  });
  h += '<div class="btnrow"><button class="btn ghost" data-act="addBed">Beet hinzufügen</button><button class="btn ghost" data-act="undo"' + (undoStack.length ? '' : ' disabled') + '>Rückgängig</button><button class="btn" data-act="gedit">Fertig</button></div>';
  return h;
};
const bindGardenEditor = () => {
  const n = $('#gName'); if (n) n.onchange = () => { GARD.name = n.value.trim().slice(0, 40) || 'Unser Garten'; updTitle(); save(); };
  const l = $('#gLoc'); if (l) l.onchange = () => { pushUndo(); GARD.loc = l.value; applyGarden(false); };
  document.querySelectorAll('.bName').forEach((el) => { el.onchange = () => { const b = bedById(el.dataset.bid); b.spec.name = el.value.trim().slice(0, 30) || 'Beet'; pushUndo(); applyGarden(false); }; });
};
const specOf = (id) => GARD.beds.find((s) => s.id === id);
const resizeBed = (id, nx, nz) => {
  packGarden(); const s = specOf(id); if (!s) return; nx = Math.max(2, Math.min(20, nx)); nz = Math.max(1, Math.min(10, nz));
  const old = s.cells, ox = s.nx, cellsN = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) cellsN.push(i < ox && j < s.nz ? old[j * ox + i] : ['.', 0, []]);
  s.nx = nx; s.nz = nz; s.cells = cellsN; clampBed(s);
};
const clampBed = (s) => { const w = s.nx * CELL, d = s.nz * CELL, L = GARD.lawn; s.x = Math.max(-L.w / 2 + w / 2 + 0.12, Math.min(L.w / 2 - w / 2 - 0.12, s.x)); s.z = Math.max(-0.2 - L.d / 2 + d / 2 + 0.12, Math.min(-0.2 + L.d / 2 - d / 2 - 0.12, s.z)); };
const clampPt = (o, m) => { const L = GARD.lawn; o.x = Math.max(-L.w / 2 + m, Math.min(L.w / 2 - m, o.x)); o.z = Math.max(-0.2 - L.d / 2 + m, Math.min(-0.2 + L.d / 2 - m, o.z)); };
const gchange = (f) => { pushUndo(); f(); applyGarden(false); goal('bauen'); };
ACT.gedit = () => { st.gedit = !st.gedit; st.gsel = null; if (st.gedit) { if (st.lvl !== 'garden') goGarden(); animTo({ el: Math.max(st.el, 50) }, 500); } refresh(true); };
ACT.lawn = (el) => gchange(() => { const k = el.dataset.id; GARD.lawn[k] = Math.max(4, Math.min(16, GARD.lawn[k] + 0.5 * +el.dataset.dl)); packGarden(); GARD.beds.forEach(clampBed); clampPt(GARD.tree, 0.6); clampPt(GARD.shed, 0.7); clampPt(GARD.heap, 0.5); LAWN.w = GARD.lawn.w; LAWN.d = GARD.lawn.d; });
ACT.treeOn = () => gchange(() => { GARD.tree.on = !GARD.tree.on; });
ACT.bedW = (el) => gchange(() => { const s = specOf(el.dataset.id); resizeBed(el.dataset.id, (s.nx || s.rows[0].length) + +el.dataset.dl, s.nz || s.rows.length); });
ACT.bedD = (el) => gchange(() => { const s = specOf(el.dataset.id); resizeBed(el.dataset.id, s.nx || s.rows[0].length, (s.nz || s.rows.length) + +el.dataset.dl); });
ACT.bedH = (el) => gchange(() => { const s = specOf(el.dataset.id); s.h = Math.max(0.2, Math.min(0.9, (s.h || 0.4) + 0.05 * +el.dataset.dl)); });
ACT.bedType = (el) => gchange(() => { const s = specOf(el.dataset.id); s.type = el.dataset.v; delete s.wc; delete s.n0; delete s.minr; s.h = SOIL[s.type].h; });
ACT.delBed = (el) => {
  if (GARD.beds.length <= 1) return;
  if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = 'sicher?'; el.style.width = 'auto'; return; }
  gchange(() => { packGarden(); GARD.beds = GARD.beds.filter((s) => s.id !== el.dataset.id); st.bed = 0; st.sel = 0; });
};
ACT.addBed = () => gchange(() => {
  packGarden(); const id = ROMAN.find((r) => !GARD.beds.some((s) => s.id === r)) || 'N' + GARD.beds.length, L = GARD.lawn;
  const s = { id, name: 'Neues Beet', x: 0, z: -0.2, type: 'boden', h: 0.1, nx: 4, nz: 2, cells: Array.from({ length: 8 }, () => ['.', 0, []]) };
  // freien Platz suchen
  let best = null; for (let z = -0.2 - L.d / 2 + 0.6; z <= -0.2 + L.d / 2 - 0.6; z += 0.3) for (let x = -L.w / 2 + 0.9; x <= L.w / 2 - 0.9; x += 0.3) {
    const free = !BEDS.some((b) => Math.abs(b.x - x) < b.w / 2 + 0.75 && Math.abs(b.z - z) < b.d / 2 + 0.45) && Math.hypot(x - GARD.tree.x, z - GARD.tree.z) > 0.8 && Math.hypot(x - GARD.shed.x, z - GARD.shed.z) > 1.1 && Math.hypot(x - GARD.heap.x, z - GARD.heap.z) > 0.9;
    if (free && (!best || Math.abs(x) + Math.abs(z) < Math.abs(best[0]) + Math.abs(best[1]))) best = [x, z];
  }
  if (best) { s.x = best[0]; s.z = best[1]; }
  GARD.beds.push(s); st.gsel = id;
});
ACT.realwx = async () => {
  const msg = $('#wxMsg'), L = locNow(), y = st.year, now = new Date(), end = new Date(Math.min(new Date(y, 11, 31).getTime(), now.getTime() - 5 * 864e5));
  if (end.getFullYear() < y) { if (msg) msg.textContent = 'Für ' + y + ' gibt es noch keine Messwerte.'; return; }
  const iso = (t) => t.toISOString().slice(0, 10);
  if (msg) msg.textContent = 'lädt …';
  try {
    const url = 'https://archive-api.open-meteo.com/v1/archive?latitude=' + L.lat + '&longitude=' + L.lon + '&start_date=' + y + '-01-01&end_date=' + iso(end) + '&daily=precipitation_sum,temperature_2m_max,et0_fao_evapotranspiration&timezone=Europe%2FBerlin';
    const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json(), dly = j.daily;
    REALWX[GARD.loc + y] = { rain: dly.precipitation_sum.map((v) => (v == null ? null : +v)), tmax: dly.temperature_2m_max.map((v) => (v == null ? null : +v)), et0: dly.et0_fao_evapotranspiration.map((v) => (v == null ? null : +v)), to: dly.time.length };
    WX = genWX(st.year, GARD.loc); runSim(); refresh(true); save(); goal('wetter');
  } catch (e) { if (msg) msg.textContent = 'Wetterdienst nicht erreichbar (in dieser Ansicht vermutlich gesperrt). Es bleibt beim Klimamittel.'; }
};
// Verschieben im Bild
const gselect = (w) => { st.gsel = typeof w === 'string' ? w : w.id; refresh(true); };
const moveThing = (dr, x, z) => {
  x = Math.round(x * 20) / 20; z = Math.round(z * 20) / 20;
  if (typeof dr.w === 'string') { const o = GARD[dr.w]; o.x = x; o.z = z; clampPt(o, dr.w === 'shed' ? 0.7 : 0.5); placeProps(); return; }
  const b = dr.w, s = b.spec, ox = s.x, oz = s.z; s.x = x; s.z = z; s.nx = b.nx; s.nz = b.nz; clampBed(s);
  const dx = s.x - ox, dz = s.z - oz; if (!dx && !dz) return;
  [b.box, b.top, b.rootBox, b.collarRing, b.roofM].forEach((o) => { o.position.x += dx; o.position.z += dz; });
  b.cells.forEach((c) => [c.spr, c.topm, c.blob, c.stake].forEach((o) => { o.position.x += dx; o.position.z += dz; }));
  b.x = s.x; b.z = s.z;
};
const moveDone = (dr) => { const o = typeof dr.w === 'string' ? GARD[dr.w] : dr.w.spec; const nx = o.x, nz = o.z; o.x = dr.x0; o.z = dr.z0; pushUndo(); o.x = nx; o.z = nz; applyGarden(false); goal('bauen'); };

// ---------- Garten bearbeiten: Grundstück, Standort, Beete, Baum, Schuppen ----------
const MAXBEDS = 12; // so viele Beete behält auch die Prüfung beim Laden (sanGard)
const m1 = (v) => v.toFixed(1).replace('.', ',');
const stepper = (lbl, act, val, unit, id) => '<div class="stp"><span>' + lbl + '</span><button class="mini" data-act="' + act + '" data-id="' + id + '" data-dl="-1" aria-label="' + lbl + ' kleiner">−</button><b>' + val + (unit ? ' ' + unit : '') + '</b><button class="mini" data-act="' + act + '" data-id="' + id + '" data-dl="1" aria-label="' + lbl + ' größer">+</button></div>';
const gardenEditor = () => {
  const L = GARD.lawn, gs = st.gsel;
  let h = '<div class="note">' + listK(['Beete', GIBT.baeume && 'Baum', !amHaus() && SHN().n, GIBT.kompost && 'Kompost'].filter(Boolean)) + ' lassen sich im Bild mit dem Finger oder der Maus verschieben.</div>';
  h += '<label class="fld"><span>Name des Gartens</span><input id="gName" maxlength="40" value="' + esc(GARD.name || 'Unser Garten') + '"></label>';
  if (!isCozy()) { const L0 = locNow(); h += '<div class="fld"><span>Standort</span><div class="ro">' + esc(L0.n) + ' · ' + m1(Math.abs(L0.lat)) + '° ' + (L0.lat < 0 ? 'S' : 'N') + '</div></div>'; }
  h += '<div class="act" style="background:var(--soft)"><p><strong>Echtes Wetter</strong> · ' + (WX.real ? 'Messwerte für ' + locNow().n + ' ' + st.year + ' bis ' + fmt(WX.realTo) + (WX.fcTo > WX.realTo ? ', Wetterbericht bis ' + fmt(WX.fcTo) : '') + ' geladen, danach Klimamittel.' : 'lädt gemessene Tageswerte (Regen, Temperatur, Luftfeuchte, Verdunstung) und im laufenden Jahr den 7-Tage-Wetterbericht von Open-Meteo. Gesendet wird nur die Lage des Standorts.') + '<br><span id="wxMsg" class="jl"></span></p><button class="btn ghost" data-act="realwx">' + (WX.real ? 'Neu laden' : 'Laden') + '</button></div>';
  { const [ry, rd] = realNow(); h += '<button class="switch" data-act="realCal" aria-pressed="' + st.realCal + '"><span>Echter Kalender<br><span class="note">' + (st.realCal ? 'Heute ist der ' + fmt(rd) + ' ' + jahrVon(ry, dm(rd)[1]) + '. Die Zeit läuft wie in echt, beim Wiederkommen zeigt der Rückblick, was passiert ist.' : 'Aus: Beispieljahr ab ' + fmt(141) + ' 2026. An: Heute ist der ' + fmt(rd) + ' ' + jahrVon(ry, dm(rd)[1]) + '.') + '</span></span><i></i></button>'; }
  h += '<h3>Grundstück</h3>' + stepper('Breite', 'lawn', m1(L.w), 'm', 'w') + stepper('Länge', 'lawn', m1(L.d), 'm', 'd')
    + (landDef() ? '<div class="note">' + (landFertig() ? 'Mehr Land gibt es hier nicht.' : 'Größer als ' + m1(GARD.land.w) + ' × ' + m1(GARD.land.d) + ' m wird es mit neuem Land: ' + esc(landDef().n) + '. ' + esc(landZeile()) + '.') + '</div><div class="btnrow"><button class="btn ghost" data-act="land">Grundstück erweitern</button></div>' : '');
  if (baumArten().length) h += treeEditor();
  { const k = kitOf(), S = shedDim(k); h += '<h3>' + SHN().n + '</h3><div class="note">' + (!GIBT.huette ? S.real + '. Darin liegt das Werkzeug.' : (amHaus() ? 'Vordach mit ' + SHEDCOVER[k.cover].n + ' am Haus, ' : SHEDROOF[k.roof] + ' mit ' + SHEDCOVER[k.cover].n + ', Wand aus ' + SHEDWALL[k.wall] + ', ') + S.real + (GIBT.speicher ? '. Das Dach füllt die Tonne mit ' + roofCatch(k).toFixed(1).replace('.', ',') + ' l je mm Regen' : '') + (k.solar ? '; ' + k.solar + ' Solarmodule' : '') + '.' + (Object.keys(GARD.ups || {}).length ? ' Ausbau: ' + Object.keys(GARD.ups).map((u) => UPS[u].n).join(', ') + '.' : '')) + '</div>' + (GARD.build ? '<div class="note bNow">' + esc(buildLine(GARD.build)) + '</div>' : '') + '<div class="btnrow">' + (GIBT.huette ? '<button class="btn ghost" data-act="shedKit">' + SHN().n + ' gestalten</button>' : '') + (regCan('power') ? '<button class="btn ghost" data-act="power">Stromkarte</button>' : '') + '</div>'; }
  h += '<h3>Teich</h3><div class="note">' + (GARD.pond ? (GARD.pond.kind === 'fisch' ? 'Fischteich' : 'Naturteich') + ', ' + TEICHGR[GARD.pond.size] + '. Antippen im Garten zeigt, wer darin lebt.' : 'Ein Naturteich holt Frösche und Molche in den Garten, die Schnecken fressen. Ein Fischteich hat Goldfische zum Füttern.') + '</div><div class="btnrow"><button class="btn ghost" data-act="pondNew">' + (GARD.pond ? 'Teich ändern oder umsetzen' : 'Teich anlegen') + '</button>' + (GARD.pond ? '<button class="btn weg" data-act="pondDel">Zuschütten</button>' : '') + '</div>';
  { const hs = GARD.hedges || []; h += '<h3>Hecke und Wasserschale</h3><div class="note">' + (hs.length ? hs.map((H) => HEDGE[H.k].n + ' im ' + HSIDE[H.s] + ', ' + m1(hedgeH(H, st.year, Math.floor(st.day))) + ' m').join('; ') + '. ' : 'Eine Hecke am Rand gibt Vögeln Nistplätze und Beeren. Im Westen oder Osten nimmt sie den Beeten etwas Sonne. ') + (GARD.bath ? 'Die Wasserschale steht.' : 'Eine Wasserschale lockt im Sommer badende Vögel an.') + '</div><div class="btnrow">' + (hs.length < 4 ? '<button class="btn ghost" data-act="hedgeNew">Hecke pflanzen</button>' : '') + '<button class="btn ghost" data-act="bathNew">' + (GARD.bath ? 'Wasserschale umsetzen' : 'Wasserschale aufstellen') + '</button></div>'; }
  h += zaunHtml() + '<h3>Beete</h3>';
  BEDS.forEach((b) => {
    h += '<div class="bedEd' + (gs === b.id ? ' sel' : '') + '"><div class="bh"><b>' + b.id + '</b><input data-bid="' + b.id + '" class="bName" maxlength="30" value="' + esc(b.title) + '" aria-label="Name von ' + beetQ(b.id) + '"><button class="mini" data-act="delBed" data-id="' + b.id + '" aria-label="' + beetQ(b.id) + ' entfernen">×</button></div>';
    if (b.form) { h += '<div class="note" style="margin:0">' + formZeile(b) + '</div><div class="btnrow"><button class="btn ghost" data-act="formInfo" data-id="' + b.id + '">Ansehen</button></div></div>'; return; }
    h += '<div class="seg" role="group" aria-label="Art"><button data-act="bedType" data-id="' + b.id + '" data-v="hoch" aria-pressed="' + (b.type === 'hoch') + '">Hochbeet</button><button data-act="bedType" data-id="' + b.id + '" data-v="boden" aria-pressed="' + (b.type === 'boden') + '">Bodenbeet</button></div>';
    h += stepper('Breite', 'bedW', m1(b.w), 'm', b.id) + stepper('Tiefe', 'bedD', m1(b.d), 'm', b.id) + (b.type === 'hoch' ? stepper('Höhe', 'bedH', Math.round(b.hh * 100), 'cm', b.id) : '');
    h += '<div class="note" style="margin:0">' + SOIL[b.type].note + '.' + (hangText(b) ? ' ' + hangText(b) : '') + '</div></div>';
  });
  h += '<div class="btnrow"><button class="btn ghost" data-act="addBed"' + (GARD.beds.length >= MAXBEDS ? ' disabled' : '') + '>' + (GARD.beds.length >= MAXBEDS ? 'Höchstens ' + MAXBEDS + ' Beete' : 'Beet hinzufügen') + '</button><button class="btn ghost" data-act="undo"' + (undoStack.length ? '' : ' disabled') + '>Rückgängig</button><button class="btn" data-act="gedit">Fertig</button></div>';
  return h;
};
const bindGardenEditor = () => {
  const n = $('#gName'); if (n) n.onchange = () => { GARD.name = n.value.trim().slice(0, 40) || 'Unser Garten'; updTitle(); save(); };
  const l = $('#gLoc'); if (l) l.onchange = () => { pushUndo(); GARD.loc = l.value; applyGarden(false); };
  document.querySelectorAll('.bName').forEach((el) => { el.onchange = () => { const b = bedById(el.dataset.bid); pushUndo(); b.spec.name = el.value.trim().slice(0, 30) || 'Beet'; applyGarden(false); }; });
};
const specOf = (id) => GARD.beds.find((s) => s.id === id);
const resizeBed = (id, nx, nz) => {
  packGarden(); const s = specOf(id); if (!s) return; nx = Math.max(2, Math.min(20, nx)); nz = Math.max(1, Math.min(10, nz));
  const old = s.cells, ox = s.nx, cellsN = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) cellsN.push(i < ox && j < s.nz ? old[j * ox + i] : ['.', 1, []]);
  s.nx = nx; s.nz = nz; s.cells = cellsN; clampBed(s);
};
const clampBed = (s) => { const w = s.nx * CELL, d = s.nz * CELL, L = GARD.lawn, r = gRect(); s.x = Math.max(r.x0 + w / 2 + 0.12, Math.min(r.x1 - w / 2 - 0.12, s.x)); s.z = Math.max(-0.2 - L.d / 2 + d / 2 + 0.12, Math.min(-0.2 + L.d / 2 - d / 2 - 0.12, s.z)); vonMauer(s, w / 2, d / 2); };
const clampPt = (o, m) => { const r = gRect(), tr = terrasse(); o.x = Math.max(r.x0 + m, Math.min(r.x1 - m, o.x)); o.z = Math.max(tr ? tr.zEdge + 0.15 + m : r.z0 + m, Math.min(r.z1 - m, o.z)); if (tr && !nurUnten(o.x, o.z, m)) o.z = tr.zEdge + 0.95 + m; vonBach(o, m); };
const clampShed = (o) => { if (amHaus()) { schuppenAnsHaus(); return; } const L = GARD.lawn, tr = terrasse(), S = shedDim(); o.x = Math.max(-L.w / 2 + S.w / 2 + 0.2, Math.min(L.w / 2 - S.w / 2 - 1.05, o.x)); o.z = Math.max((tr ? tr.zEdge : -0.2 - L.d / 2) + S.d / 2 + 0.2, Math.min(-0.2 + L.d / 2 - S.d / 2 - 0.5, o.z)); };
const gchange = (f) => { pushUndo(); f(); applyGarden(false); goal('bauen'); };
ACT.gedit = () => { st.gedit = !st.gedit; st.gsel = null; st.tsel = null; if (st.gedit) { if (st.lvl !== 'garden') goGarden(); animTo({ el: Math.max(st.el, 50) }, 500); } refresh(true); };
ACT.lawn = (el) => gchange(() => { const k = el.dataset.id, alt = GARD.lawn[k]; GARD.lawn[k] = Math.max(LANDMIN, Math.min(GARD.land[k], alt + 0.5 * +el.dataset.dl)); packGarden(); landRuecken(k === 'w' ? GARD.lawn.w - alt : 0, k === 'd' ? GARD.lawn.d - alt : 0); GARD.beds.forEach(clampBed); GARD.trees.forEach((t) => clampPt(t, 0.6)); clampShed(GARD.shed); clampPt(GARD.heap, 0.5); if (GARD.heap2) clampPt(GARD.heap2, 0.5); LAWN.w = GARD.lawn.w; LAWN.d = GARD.lawn.d; });
const REALSPEED = 0.0000115741; // ein Tag je Tag
ACT.realCal = () => {
  st.realCal = !st.realCal; setCalendar(st.realCal);
  if (st.realCal) { catchUpYears(); if (st.year === NOWY) st.day = TODAY; setSpeed(REALSPEED); }
  else { if (st.year === NOWY) st.day = TODAY; if (st.speed === REALSPEED) setSpeed(0.05); } // ohne echten Kalender wieder das übliche Tempo
  WX = genWX(st.year, GARD.loc); planVer++; runSim(); drawWheel(); updWheel(); refresh(true); scheduleThumbs(); save();
};
// mit echtem Kalender: verpasste Gartenjahre nachholen (Bilanz nur für das letzte zeigen)
const catchUpYears = () => { while (st.realCal && st.year < NOWY) newYear(st.year < NOWY - 1); if (st.realCal && st.year === NOWY) st.day = TODAY; };
// echter Kalender bei offener Seite: über Mitternacht und Silvester das Datum nachführen.
// jump: Spieltag auf heute setzen (nach einer Pause im Hintergrund), sonst nur „heute“ verschieben
const syncCal = (jump) => {
  if (!st.realCal) return false;
  const [y, d] = realNow(), from = st.day; if (y === NOWY && d === TODAY && !jump) return false;
  setCalendar(true);
  if (st.year < NOWY) { catchUpYears(); return true; }
  if (jump && st.year === NOWY && TODAY > Math.floor(st.day)) { st.day = TODAY; if (TODAY - Math.floor(from) >= 2) setTimeout(() => showAway(from, true), 50); }
  drawWheel(); updWheel(); refresh(true); scheduleThumbs(); return true;
};
ACT.bedW = (el) => gchange(() => { const s = specOf(el.dataset.id); resizeBed(el.dataset.id, (s.nx || s.rows[0].length) + +el.dataset.dl, s.nz || s.rows.length); });
ACT.bedD = (el) => gchange(() => { const s = specOf(el.dataset.id); resizeBed(el.dataset.id, s.nx || s.rows[0].length, (s.nz || s.rows.length) + +el.dataset.dl); });
ACT.bedH = (el) => gchange(() => { const s = specOf(el.dataset.id); s.h = Math.max(0.2, Math.min(0.9, (s.h || 0.4) + 0.05 * +el.dataset.dl)); });
ACT.bedType = (el) => gchange(() => { const s = specOf(el.dataset.id); s.type = el.dataset.v; delete s.wc; delete s.n0; delete s.minr; s.h = SOIL[s.type].h; });
ACT.delBed = (el) => {
  if (GARD.beds.length <= 1) return;
  if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = 'sicher?'; el.style.width = 'auto'; return; }
  gchange(() => { packGarden(); GARD.beds = GARD.beds.filter((s) => s.id !== el.dataset.id); st.bed = 0; st.sel = 0; });
};
ACT.addBed = () => { if (GARD.beds.length >= MAXBEDS) return; gchange(() => {
  packGarden(); const id = ROMAN.find((r) => !GARD.beds.some((s) => s.id === r)) || 'N' + GARD.beds.length, L = GARD.lawn;
  const s = { id, name: 'Neues Beet', x: 0, z: -0.2, type: 'boden', h: 0.1, nx: 4, nz: 2, cells: Array.from({ length: 8 }, () => ['.', 1, []]) };
  // freien Platz suchen
  let best = null; for (let z = -0.2 - L.d / 2 + 0.6; z <= -0.2 + L.d / 2 - 0.6; z += 0.3) for (let x = -L.w / 2 + 0.9; x <= L.w / 2 - 0.9; x += 0.3) {
    const free = gelBeet(x, z, 0.72, 0.42) && !BEDS.some((b) => Math.abs(b.x - x) < b.w / 2 + 0.75 && Math.abs(b.z - z) < b.d / 2 + 0.45) && GARD.trees.concat(waldListe()).every((t) => Math.hypot(x - t.x, z - t.z) > 0.8) && !(nearShed(x, z, 0.9) || tankNah(x, z, 0.5)) && [GARD.heap, GARD.heap2].every((h) => !h || Math.hypot(x - h.x, z - h.z) > 0.9);
    if (free && (!best || Math.abs(x) + Math.abs(z) < Math.abs(best[0]) + Math.abs(best[1]))) best = [x, z];
  }
  if (best) { s.x = best[0]; s.z = best[1]; }
  GARD.beds.push(s); st.gsel = id;
}); };
// Echtes Wetter: Messwerte (Archiv) und, im laufenden Jahr, der 7-Tage-Wetterbericht. Gesendet wird nur die Lage des Standorts.
const doyIso = (t) => { const m = +t.slice(5, 7) - 1, d = +t.slice(8, 10); return m === 1 && d === 29 ? 0 : tagInJahr(m, d); };
const wxPut = (o, dly, hum) => dly.time.forEach((t, i) => { const d = doyIso(t); if (!d) return; const v = (a) => (a && a[i] != null ? +a[i] : null); o.rain[d - 1] = v(dly.precipitation_sum); o.tmax[d - 1] = v(dly.temperature_2m_max); o.tmin[d - 1] = v(dly.temperature_2m_min); o.et0[d - 1] = v(dly.et0_fao_evapotranspiration); if (hum[t] != null) o.hum[d - 1] = hum[t]; });
const humHours = (hr) => { const h = {}; if (hr && hr.time) hr.time.forEach((t, i) => { const k = t.slice(0, 10), v = hr.relative_humidity_2m[i]; if (v == null) return; h[k] = (h[k] || 0) + (v >= 90 ? 1 : 0); }); return h; };
ACT.realwx = async () => {
  const msg = $('#wxMsg'), L = locNow(), loc = GARD.loc, y = st.year, now = new Date(), end = new Date(Math.min(Date.UTC(y, 12 + MVOR, 0), Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - 5 * 864e5));
  const von = y + '-' + String(MVOR + 1).padStart(2, '0') + '-01', bis = jahrVon(y, (MVOR + 11) % 12) + '-' + String((MVOR + 11) % 12 + 1).padStart(2, '0') + '-31'; // Anfang und Ende des Gartenjahrs
  if (end.toISOString() < von) { if (msg) msg.textContent = 'Für ' + jahrT(y) + ' gibt es noch keine Messwerte.'; return; }
  const iso = (t) => t.toISOString().slice(0, 10), q = 'latitude=' + L.lat + '&longitude=' + L.lon + '&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,et0_fao_evapotranspiration&hourly=relative_humidity_2m&timezone=auto';
  if (msg) msg.textContent = 'lädt …';
  try {
    const r = await fetch('https://archive-api.open-meteo.com/v1/archive?' + q + '&start_date=' + von + '&end_date=' + iso(end)); if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json(), o = { rain: [], tmax: [], tmin: [], et0: [], hum: [], to: 0, fc: 0 };
    wxPut(o, j.daily, humHours(j.hourly)); o.to = Math.min(365, o.rain.length);
    if (y === realNow()[0]) {
      try { // Wetterbericht: die letzten Tage und die nächsten 7
        const f = await fetch('https://api.open-meteo.com/v1/forecast?' + q + '&past_days=7&forecast_days=8'); if (!f.ok) throw new Error();
        const fj = await f.json(); wxPut(o, fj.daily, humHours(fj.hourly)); const last = fj.daily.time.filter((t) => t >= von && t <= bis).pop();
        if (last) { o.fc = doyIso(last); o.to = Math.max(o.to, Math.min(o.fc, realNow()[1])); }
      } catch (e) { /* ohne Wetterbericht weiter */ }
    }
    REALWX[loc + y] = o; // unter dem Ort und Jahr, für die geladen wurde, auch wenn inzwischen gewechselt
    if (GARD.loc === loc && st.year === y) { WX = genWX(st.year, GARD.loc); planVer++; runSim(); drawWheel(); updWheel(); refresh(true); scheduleThumbs(); }
    save(); goal('wetter'); if (msg) msg.textContent = '';
  } catch (e) { if (msg) msg.textContent = 'Wetterdienst nicht erreichbar (in dieser Ansicht vermutlich gesperrt). Es bleibt beim Klimamittel.'; }
};
// Verschieben im Bild
const gselect = (w) => { st.gsel = typeof w === 'string' ? w : w.id; refresh(true); };
// Beet darf keine anderen Beete, den Stamm oder den Schuppen überdecken
const bedBlocked = (s, self) => {
  const m = hRand(self || s), w = s.nx * CELL / 2 + m, d = s.nz * CELL / 2 + m; // mit Folientunnel oder Gewächshaus darüber braucht es ringsum Platz
  if (GARD.beds.some((o) => o !== self && o.id !== s.id && Math.abs(o.x - s.x) < w + (o.nx || 4) * CELL / 2 + 0.15 + hRand(o) && Math.abs(o.z - s.z) < d + (o.nz || 3) * CELL / 2 + 0.15 + hRand(o))) return true;
  if (GARD.trees.concat(waldListe()).some((t) => Math.abs(t.x - s.x) < w + 0.3 && Math.abs(t.z - s.z) < d + 0.3)) return true;
  if (!amHaus() && Math.abs(GARD.shed.x - s.x) < w + shedDim().w / 2 + 0.25 && Math.abs(GARD.shed.z - s.z) < d + shedDim().d / 2 + 0.25) return true;
  if (!gelBeet(s.x, s.z, w, d) || (m > 0.1 && [[-1, -1], [1, -1], [-1, 1], [1, 1]].some(([a, b]) => !inLawn(s.x + a * w, s.z + b * d, 0)))) return true;
  return false;
};
const moveThing = (dr, x, z) => {
  x = Math.round(x * 20) / 20; z = Math.round(z * 20) / 20;
  if (dr.w.tree) { const t = dr.w.tree, ox = t.x, oz = t.z; t.x = x; t.z = z; clampPt(t, 0.5); if (GARD.beds.some((b) => Math.abs(b.x - t.x) < (b.nx || 4) * CELL / 2 + 0.3 && Math.abs(b.z - t.z) < (b.nz || 3) * CELL / 2 + 0.3) || hSperrt(t.x, t.z, 0.2) || GARD.trees.some((o) => o !== t && Math.hypot(o.x - t.x, o.z - t.z) < 0.7)) { t.x = ox; t.z = oz; } if (TREES3[t.id]) TREES3[t.id].g.position.set(t.x, 0, t.z); return; }
  if (typeof dr.w === 'string') { const o = GARD[dr.w]; if (dr.A && !dr.A.frei(x, z)) return; o.x = x; o.z = z; if (dr.w === 'shed') clampShed(o); else clampPt(o, 0.5); placeProps(); return; }
  const b = dr.w, s = b.spec, ox = s.x, oz = s.z; s.x = x; s.z = z; s.nx = b.nx; s.nz = b.nz; clampBed(s);
  if (bedBlocked(s, s)) { s.x = ox; s.z = oz; return; }
  const dx = s.x - ox, dz = s.z - oz; if (!dx && !dz) return; const dy = terraceY(s.x, s.z) - b.y0; b.y0 += dy; b.h += dy; // über die Terrassenkante hinweg
  [b.box, b.top, b.rootBox, b.collarRing, b.roofM, b.formM].forEach((o) => { o.position.x += dx; o.position.y += dy; o.position.z += dz; });
  b.cells.forEach((c) => [c.spr, c.topm, c.blob, c.stake].forEach((o) => { o.position.x += dx; o.position.y += dy; o.position.z += dz; }));
  b.x = s.x; b.z = s.z;
};
const moveDone = (dr) => { const o = typeof dr.w === 'string' ? GARD[dr.w] : dr.w.spec; const nx = o.x, nz = o.z; if (nx === dr.x0 && nz === dr.z0) return; /* nur angetippt */ o.x = dr.x0; o.z = dr.z0; pushUndo(); o.x = nx; o.z = nz; applyGarden(false); goal('bauen'); };

// ---- Zaun gegen wilde Gäste (41-schaeden.js): bauen und abbauen; Bild in 67b-wildschwein.js ----
CMD.zaun = (an) => { pushUndo(); if (an) GARD.zaun = { y: st.year, d: today() }; else delete GARD.zaun; resim(); };
ACT.zaun = () => { const an = !GARD.zaun; CMD.zaun(an); toast(an ? wildArt().steht : 'Der Zaun ist abgebaut.'); if (an && isCozy()) figDo({ x: 0, z: LAWN.z + LAWN.d / 2 - 0.5 }, 'kneel', sayV('boar_zaun'), heart); renderPanel(); };
const zaunHtml = () => (REG.wild ? '<h3>' + wildArt().zaun + '</h3><div class="note">' + (GARD.zaun ? wildArt().haelt : REG.wild.n + ': ' + REG.wild.t + ' ' + wildArt().hilft) + '</div><div class="btnrow"><button class="btn ' + (GARD.zaun ? 'weg' : 'ghost') + '" data-act="zaun">' + (GARD.zaun ? 'Zaun abbauen' : 'Zaun bauen') + '</button></div>' : '');

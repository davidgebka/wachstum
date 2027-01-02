// ---------- Garten bearbeiten: Grundstück, Standort, Beete, Baum, Schuppen ----------
const MAXBEDS = 12; // so viele Beete behält auch die Prüfung beim Laden (sanGard)
const m1 = (v) => v.toFixed(1).replace('.', ',');
const stepper = (lbl, act, val, unit, id) => '<div class="stp"><span>' + lbl + '</span><button class="mini" data-act="' + act + '" data-id="' + id + '" data-dl="-1" aria-label="' + lbl + ' kleiner">' + zeichen('minus', { g: 18 }) + '</button><b>' + val + (unit ? ' ' + unit : '') + '</b><button class="mini" data-act="' + act + '" data-id="' + id + '" data-dl="1" aria-label="' + lbl + ' größer">' + zeichen('plus', { g: 18 }) + '</button></div>';
const gardenEditor = () => {
  const L = GARD.lawn, gs = st.gsel;
  let h = '<div class="note">' + listK(['Beete', GIBT.baeume && 'Baum', !amHaus() && SHN().n, GIBT.kompost && 'Kompost'].filter(Boolean)) + ' lassen sich im Bild mit dem Finger oder der Maus verschieben.</div>';
  h += '<label class="fld"><span>Name des Gartens</span><input id="gName" maxlength="40" value="' + esc(GARD.name || 'Unser Garten') + '"></label>';
  if (!isCozy()) { const L0 = locNow(); h += '<div class="fld"><span>Standort</span><div class="ro">' + esc(L0.n) + ' · ' + m1(Math.abs(L0.lat)) + '° ' + (L0.lat < 0 ? 'S' : 'N') + '</div></div>'; }
  h += '<h3>Grundstück</h3>' + stepper('Breite', 'lawn', m1(L.w), 'm', 'w') + stepper('Länge', 'lawn', m1(L.d), 'm', 'd')
    + (landDef() ? '<div class="note">' + (landFertig() ? 'Mehr Land gibt es hier nicht.' : 'Größer als ' + m1(GARD.land.w) + ' × ' + m1(GARD.land.d) + ' m wird es mit neuem Land: ' + esc(landDef().n) + '. ' + esc(landZeile()) + '.') + '</div><div class="btnrow"><button class="btn ghost" data-act="land">Grundstück erweitern</button></div>' : '');
  if (baumArten().length) h += treeEditor();
  { const k = kitOf(), S = shedDim(k); h += '<h3>' + SHN().n + '</h3><div class="note">' + (!GIBT.huette ? S.real + '. Darin liegt das Werkzeug.' : (amHaus() ? 'Vordach mit ' + SHEDCOVER[k.cover].n + ' am Haus, ' : SHEDROOF[k.roof] + ' mit ' + SHEDCOVER[k.cover].n + ', Wand aus ' + SHEDWALL[k.wall] + ', ') + S.real + (GIBT.speicher ? '. Das Dach füllt die Tonne mit ' + roofCatch(k).toFixed(1).replace('.', ',') + ' l je mm Regen' : '') + (k.solar ? '; ' + k.solar + ' Solarmodule' : '') + '.' + (Object.keys(GARD.ups || {}).length ? ' Ausbau: ' + Object.keys(GARD.ups).map((u) => UPS[u].n).join(', ') + '.' : '')) + '</div>' + (GARD.build ? '<div class="note bNow">' + esc(buildLine(GARD.build)) + '</div>' : '') + '<div class="btnrow">' + (GIBT.huette ? '<button class="btn ghost" data-act="shedKit">' + SHN().n + ' gestalten</button>' : '') + (regCan('power') ? '<button class="btn ghost" data-act="power">Stromkarte</button>' : '') + '</div>'; }
  if (GIBT.teich || GARD.pond) h += '<h3>Teich</h3><div class="note">' + (GARD.pond ? teiche().map((p) => teichName(p) + ', ' + TEICHGR[p.size]).join(' · ') + '. Antippen im Garten zeigt, wer darin lebt, dort lässt er sich auch ändern.' : 'Ein Naturteich holt Frösche und Molche in den Garten, die Schnecken fressen. Ein Fischteich hat Goldfische zum Füttern.') + '</div><div class="btnrow">' + (teiche().length < TEICHMAX ? '<button class="btn ghost" data-act="pondNew">' + (GARD.pond ? 'Weiteren Teich anlegen' : 'Teich anlegen') + '</button>' : '') + (teiche().length === 1 ? '<button class="btn weg" data-act="pondDel">Zuschütten</button>' : '') + '</div>';
  { const hs = GARD.hedges || []; h += '<h3>Hecke und Wasserschale</h3><div class="note">' + (hs.length ? hs.map((H) => HEDGE[H.k].n + ' im ' + HSIDE[H.s] + ', ' + m1(hedgeH(H, st.year, Math.floor(st.day))) + ' m').join('; ') + '. ' : 'Eine Hecke am Rand gibt Vögeln Nistplätze und Beeren. Im Westen oder Osten nimmt sie den Beeten etwas Sonne. ') + (GARD.bath ? 'Die Wasserschale steht.' : 'Eine Wasserschale lockt im Sommer badende Vögel an.') + '</div><div class="btnrow">' + (hs.length < 4 ? '<button class="btn ghost" data-act="hedgeNew">Hecke pflanzen</button>' : '') + '<button class="btn ghost" data-act="bathNew">' + (GARD.bath ? 'Wasserschale verschieben' : 'Wasserschale aufstellen') + '</button></div>'; }
  h += zaunHtml() + '<h3>Beete</h3>';
  BEDS.forEach((b) => {
    h += '<div class="bedEd' + (gs === b.id ? ' sel' : '') + '"><div class="bh"><b>' + b.id + '</b><input data-bid="' + b.id + '" class="bName" maxlength="30" value="' + esc(b.title) + '" aria-label="Name von ' + beetQ(b.id) + '"><button class="omX" data-act="delBed" data-id="' + b.id + '" aria-label="' + beetQ(b.id) + ' entfernen">' + zeichen('tonne', { g: 20 }) + '</button></div>';
    if (b.form) { h += '<div class="note" style="margin:0">' + formZeile(b) + '</div><div class="btnrow"><button class="btn ghost" data-act="formInfo" data-id="' + b.id + '">Ansehen</button><button class="btn ghost" data-act="bedMove" data-id="' + b.id + '">Verschieben</button></div></div>'; return; }
    if (REG.altboden) h += altBoden(b) ? '<div class="btnrow"><button class="btn ghost" data-act="hochbau" data-id="' + b.id + '">Hochbeet bauen</button></div>' : ''; else h += '<div class="seg" role="group" aria-label="Art"><button data-act="bedType" data-id="' + b.id + '" data-v="hoch" aria-pressed="' + (b.type === 'hoch') + '">Hochbeet</button><button data-act="bedType" data-id="' + b.id + '" data-v="boden" aria-pressed="' + (b.type === 'boden') + '">Bodenbeet</button></div>';
    h += stepper('Breite', 'bedW', m1(b.w), 'm', b.id) + stepper('Tiefe', 'bedD', m1(b.d), 'm', b.id) + (b.type === 'hoch' ? stepper('Höhe', 'bedH', Math.round(b.hh * 100), 'cm', b.id) : '');
    h += '<div class="note" style="margin:0">' + SOIL[b.type].note + '.' + (hangText(b) ? ' ' + hangText(b) : '') + '</div><div class="btnrow"><button class="btn ghost" data-act="bedMove" data-id="' + b.id + '">Verschieben</button></div></div>';
  });
  h += '<div class="btnrow"><button class="btn ghost" data-act="addBed"' + (GARD.beds.length >= MAXBEDS ? ' disabled' : '') + '>' + (GARD.beds.length >= MAXBEDS ? 'Höchstens ' + MAXBEDS + ' Beete' : 'Beet hinzufügen') + '</button><button class="btn ghost" data-act="undo"' + (undoStack.length ? '' : ' disabled') + '>Rückgängig</button></div>';
  return h + '<div class="btnrow geditF"><button class="btn" data-act="geditEnde">Fertig</button></div>';
};
const bindGardenEditor = () => {
  const n = $('#gName'); if (n) n.onchange = () => { GARD.name = n.value.trim().slice(0, 40) || 'Unser Garten'; updTitle(); save(); };
  const l = $('#gLoc'); if (l) l.onchange = () => { pushUndo(); GARD.loc = l.value; applyGarden(false); };
  document.querySelectorAll('.bName').forEach((el) => { el.onchange = () => { const b = bedById(el.dataset.bid); pushUndo(); b.spec.name = el.value.trim().slice(0, 30); applyGarden(false); }; });
};
const specOf = (id) => GARD.beds.find((s) => s.id === id);
// Ein Beet um 90 Grad drehen: Die Felder wandern mit, bei Spirale und Schlüsselloch auch die Seite, zu der sie sich öffnen
const bedDreh = (s) => {
  const c = s.cells, a = s.nx, b = s.nz, n = []; for (let j = 0; j < a; j++) for (let i = 0; i < b; i++) n.push(c[(b - 1 - i) * a + j]);
  s.cells = n; s.nx = b; s.nz = a; if (s.form && FORM[s.form.k].dreh) s.form = sanForm(Object.assign({}, s.form, { r: (s.form.r || 0) + 1 }));
};
const resizeBed = (id, nx, nz) => {
  packGarden(); const s = specOf(id); if (!s) return; nx = Math.max(2, Math.min(20, nx)); nz = Math.max(1, Math.min(10, nz));
  const old = s.cells, ox = s.nx, cellsN = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) cellsN.push(i < ox && j < s.nz ? old[j * ox + i] : ['.', 1, []]);
  s.nx = nx; s.nz = nz; s.cells = cellsN; clampBed(s);
};
const clampBed = (s) => { const w = s.nx * CELL, d = s.nz * CELL, L = GARD.lawn, r = gRect(); s.x = Math.max(r.x0 + w / 2 + 0.12, Math.min(r.x1 - w / 2 - 0.12, s.x)); s.z = Math.max(-0.2 - L.d / 2 + d / 2 + 0.12, Math.min(-0.2 + L.d / 2 - d / 2 - 0.12, s.z)); vonMauer(s, w / 2, d / 2); };
const clampPt = (o, m) => { const r = gRect(), tr = terrasse(); o.x = Math.max(r.x0 + m, Math.min(r.x1 - m, o.x)); o.z = Math.max(tr ? tr.zEdge + 0.15 + m : r.z0 + m, Math.min(r.z1 - m, o.z)); if (tr && !nurUnten(o.x, o.z, m)) o.z = tr.zEdge + 0.95 + m; vonBach(o, m); };
const clampShed = (o) => { if (amHaus()) { schuppenAnsHaus(); return; } const L = GARD.lawn, tr = terrasse(), S = shedDim(), f = shedRect(-S.w / 2 - 0.2, S.w / 2 + 1.05, -S.d / 2 - 0.2, S.d / 2 + 0.5, 0, 0, o.rot || 0); o.x = Math.max(-L.w / 2 - f.x0, Math.min(L.w / 2 - f.x1, o.x)); o.z = Math.max((tr ? tr.zEdge : -0.2 - L.d / 2) - f.z0, Math.min(-0.2 + L.d / 2 - f.z1, o.z)); };
const gchange = (f) => { pushUndo(); f(); applyGarden(false); goal('bauen'); };
// immer einschalten, nie umschalten; am Handy geht das Blatt mit auf, sonst sähe man vom Editor nichts
ACT.gedit = () => { st.gedit = true; st.gsel = null; st.tsel = null; if (st.lvl !== 'garden') goGarden(); refresh(true); $('#secPlant').scrollTop = 0; setSheet(SH_HALF); blattMess(); const el = Math.max(st.el, 50); animTo(Object.assign({ el }, homeView(st.az, el, true)), 500); };
ACT.geditEnde = () => { if (!st.gedit) return; st.gedit = false; st.gsel = null; if (isCozy()) animTo({ el: 30 }, 500); setSheet(SH_MIN); refresh(true); };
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
// Größer wird ein Hochbeet im alten Boden nur mit dem Material für die längere Kante
const bedGroesse = (el, dx, dz) => {
  packGarden(); const s = specOf(el.dataset.id); if (!s) return;
  if (REG.altboden && s.type === 'hoch' && !s.form && dx + dz > 0) { const a = hochPreis(s.nx, s.nz), n = hochPreis(s.nx + dx, s.nz + dz), P = { z: n.z - a.z, b: n.b - a.b }; if (!hochReicht(P)) { toast('Dafür fehlt Material: ' + matTxt(P) + '. Räum erst Schutt.'); return; } matMinus(P); }
  gchange(() => resizeBed(el.dataset.id, s.nx + dx, s.nz + dz));
};
ACT.bedW = (el) => bedGroesse(el, +el.dataset.dl, 0);
ACT.bedD = (el) => bedGroesse(el, 0, +el.dataset.dl);
ACT.bedH = (el) => gchange(() => { const s = specOf(el.dataset.id); s.h = Math.max(0.2, Math.min(0.9, (s.h || 0.4) + 0.05 * +el.dataset.dl)); });
ACT.bedType = (el) => gchange(() => { const s = specOf(el.dataset.id); s.type = el.dataset.v; delete s.wc; delete s.n0; delete s.minr; s.h = SOIL[s.type].h; });
ACT.delBed = (el) => {
  if (GARD.beds.length <= 1) return;
  const n = beetQ(el.dataset.id);
  gchange(() => { packGarden(); GARD.beds = GARD.beds.filter((s) => s.id !== el.dataset.id); st.bed = 0; st.sel = 0; });
  undoToast(n + ' entfernt');
};
ACT.addBed = () => bedPlaceStart(); // erst der Platz, dann das Beet (84d-verschieben.js)
ACT.bedMove = (el) => bedPlaceStart(el.dataset.id);
ACT.bedSize = (el) => {
  const id = el.dataset.id, b0 = bedById(id); if (!b0) return;
  const draw = (d) => {
    const b = bedById(id), box = d.querySelector('#bsBody'); if (!b || !box) { zuDlg(); return; }
    const hu = b.spec && b.spec.huelle;
    box.innerHTML = b.form ? '<div class="note">' + esc(formZeile(b)) + ' Diese Beetform hat eine feste Größe.</div>'
      : hu ? '<div class="note">Über dem Beet steht ' + esc(HUELLE[hu.k].a.replace('den ', 'der ')) + '. Zum Ändern der Größe erst abbauen.</div>'
      : stepper('Breite', 'bedW', m1(b.w), 'm', b.id) + stepper('Tiefe', 'bedD', m1(b.d), 'm', b.id) + (b.type === 'hoch' ? stepper('Höhe', 'bedH', Math.round(b.hh * 100), 'cm', b.id) : '')
        + '<div class="note">' + b.nx + ' × ' + b.nz + ' Felder (' + m1(b.w) + ' × ' + m1(b.d) + ' m). Neue Felder bleiben frei, beim Verkleinern fallen die äußeren Reihen weg.</div>';
    box.querySelectorAll('[data-act]').forEach((btn) => { btn.onclick = () => { if (ACT[btn.dataset.act]) ACT[btn.dataset.act](btn); draw(d); }; });
  };
  modal('<div class="kicker">' + esc(beetN(b0)) + '</div><h2 id="dlgT">Größe ändern</h2><div id="bsBody"></div><div class="btnrow"><button class="btn" id="bsOk">Fertig</button></div>', (d) => { d.querySelector('#bsOk').onclick = () => zuDlg(); draw(d); });
};
ACT.treeMove = (el) => treeMoveStart(el.dataset.id);
// Echtes Wetter: Messwerte (Archiv) und, im laufenden Jahr, der 7-Tage-Wetterbericht. Gesendet wird nur die Lage des Standorts.
const doyIso = (t) => { const m = +t.slice(5, 7) - 1, d = +t.slice(8, 10); return m === 1 && d === 29 ? 0 : tagInJahr(m, d); };
const wxPut = (o, dly, hum) => dly.time.forEach((t, i) => { const d = doyIso(t); if (!d) return; const v = (a) => (a && a[i] != null ? +a[i] : null); o.rain[d - 1] = v(dly.precipitation_sum); o.tmax[d - 1] = v(dly.temperature_2m_max); o.tmin[d - 1] = v(dly.temperature_2m_min); o.et0[d - 1] = v(dly.et0_fao_evapotranspiration); if (hum[t] != null) o.hum[d - 1] = hum[t]; });
const humHours = (hr) => { const h = {}; if (hr && hr.time) hr.time.forEach((t, i) => { const k = t.slice(0, 10), v = hr.relative_humidity_2m[i]; if (v == null) return; h[k] = (h[k] || 0) + (v >= 90 ? 1 : 0); }); return h; };
ACT.realwx = async () => {
  const L = locNow(), loc = GARD.loc, y = st.year, now = new Date(), end = new Date(Math.min(Date.UTC(y, 12 + MVOR, 0), Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - 5 * 864e5));
  const von = y + '-' + String(MVOR + 1).padStart(2, '0') + '-01', bis = jahrVon(y, (MVOR + 11) % 12) + '-' + String((MVOR + 11) % 12 + 1).padStart(2, '0') + '-31'; // Anfang und Ende des Gartenjahrs
  if (end.toISOString() < von) { toast('Für ' + jahrT(y) + ' gibt es noch keine Messwerte.'); return; }
  const iso = (t) => t.toISOString().slice(0, 10), q = 'latitude=' + L.lat + '&longitude=' + L.lon + '&daily=precipitation_sum,temperature_2m_max,temperature_2m_min,et0_fao_evapotranspiration&hourly=relative_humidity_2m&timezone=auto';
  toast('Das Wetter wird geladen …', null, null, 0);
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
    save(); toast('Echtes Wetter für ' + L.n + ' ist geladen, mit Messwerten bis ' + fmt(WX.realTo) + '.'); goal('wetter'); // erst die Antwort, dann das Ziel
  } catch (e) { toast('Der Wetterdienst ist gerade nicht erreichbar. Es bleibt beim üblichen Klima.'); }
};
// Verschieben im Bild
const gselect = (w) => { st.gsel = typeof w === 'string' ? w : w.id; refresh(true); };
// Beet darf keine anderen Beete, den Stamm oder den Schuppen überdecken
// gang: beim Hinstellen bleibt rundum ein Weg frei, auf dem die Figur läuft (Spieletest 7, Punkt 124)
const GANG = 0.42;
const bedBlocked = (s, self, gang) => { const g = gang || 0.15;
  const m = hRand(self || s), w = s.nx * CELL / 2 + m, d = s.nz * CELL / 2 + m; // mit Folientunnel oder Gewächshaus darüber braucht es ringsum Platz
  if (GARD.beds.some((o) => o !== self && o.id !== s.id && Math.abs(o.x - s.x) < w + (o.nx || 4) * CELL / 2 + g + hRand(o) && Math.abs(o.z - s.z) < d + (o.nz || 3) * CELL / 2 + g + hRand(o))) return true;
  if (GARD.trees.concat(waldListe()).some((t) => Math.abs(t.x - s.x) < w + 0.3 && Math.abs(t.z - s.z) < d + 0.3)) return true;
  { const [hw, hd] = shedHalb(); if (!amHaus() && Math.abs(GARD.shed.x - s.x) < w + hw + Math.max(0.25, gang || 0) && Math.abs(GARD.shed.z - s.z) < d + hd + Math.max(0.25, gang || 0)) return true; }
  if (wegIn(s.x, s.z, w, d)) return true;
  if (gang && GEL.hof && Math.abs(s.z - hofZ()) < d + gang) return true; // Glaswand
  if (schuttListe().some((o) => Math.abs(o.x - s.x) < w + schuttR(o) && Math.abs(o.z - s.z) < d + schuttR(o))) return true;
  if (typeof nutzStellen === 'function' && nutzStellen().some((o) => Math.abs(o.x - s.x) < w + o.b / 2 + g && Math.abs(o.z - s.z) < d + o.t / 2 + g)) return true;
  if (!gelBeet(s.x, s.z, w, d) || (m > 0.1 && [[-1, -1], [1, -1], [-1, 1], [1, 1]].some(([a, b]) => !inLawn(s.x + a * w, s.z + b * d, 0)))) return true;
  return false;
};
const moveThing = (dr, x, z) => {
  x = Math.round(x * 20) / 20; z = Math.round(z * 20) / 20;
  if (dr.w.tree) { const t = dr.w.tree, ox = t.x, oz = t.z; t.x = x; t.z = z; clampPt(t, 0.5); if (GARD.beds.some((b) => Math.abs(b.x - t.x) < (b.nx || 4) * CELL / 2 + 0.3 && Math.abs(b.z - t.z) < (b.nz || 3) * CELL / 2 + 0.3) || hSperrt(t.x, t.z, 0.2) || (typeof nutzIn === 'function' && nutzIn(t.x, t.z, 0.3)) || GARD.trees.some((o) => o !== t && Math.hypot(o.x - t.x, o.z - t.z) < 0.7)) { t.x = ox; t.z = oz; } if (TREES3[t.id]) TREES3[t.id].g.position.set(t.x, 0, t.z); return; }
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
// Umbenennen direkt am Beet: auf den Namen tippen (Spieletest 2, Punkt 52)
ACT.bedNm = (el) => { const b = bedById(el.dataset.id); if (!b) return; const eig = beetEigen(b), auto = eig ? beetInhalt(b) : beetN(b);
  modal('<h2 id="dlgT">Beet umbenennen</h2><label class="fld"><span>Name</span><input id="bnN" maxlength="30" enterkeyhint="done" value="' + esc(eig ? b.title : '') + '" placeholder="' + esc(auto || 'nach der Bepflanzung') + '"></label><div class="note">Ohne eigenen Namen passt sich der Name automatisch an, was im Beet wächst.</div><div class="btnrow"><button class="btn" id="bnOk">Fertig</button>' + (eig ? '<button class="btn ghost" id="bnAuto">Automatisch benennen</button>' : '') + '</div>', (d) => {
    const i = d.querySelector('#bnN'), fertig = () => { const v = i.value.trim().slice(0, 30); if (v !== (eig ? b.title : '')) { pushUndo(); b.spec.name = v; applyGarden(false); } zuDlg(); renderPanel(); };
    i.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); fertig(); } }; d.querySelector('#bnOk').onclick = fertig;
    const ba = d.querySelector('#bnAuto'); if (ba) ba.onclick = () => { pushUndo(); b.spec.name = ''; applyGarden(false); zuDlg(); renderPanel(); };
  }); };

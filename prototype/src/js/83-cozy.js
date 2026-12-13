// ---------- Cozy-Modus: Panel, Stimmungen, Samentüten, Jahreszeiten ----------
// Alles hier ist Darstellung. Wirkungen auf das Modell laufen über CMD, genau wie im Planungsmodus.
const MOODS = {
  ok: ['zufrieden', '#5a9a4e'], dry: ['durstig', '#3f7fae'], hungry: ['hungrig', '#c99a27'], sick: ['krank', '#8a6a3c'],
  tight: ['zu eng', '#b0546e'], aphid: ['Läuse', '#6f8a2e'], ripe: ['erntereif', '#d9773a'], young: ['keimt', '#7fae6a'], hurt: ['angeschlagen', '#9a7a5a'], free: ['frei', '#a89a7a'], cold: ['friert', '#6f8aa0']
};
// Eine einzige Stelle bewertet die Pflanze, mit festen Schwellen aus denselben Modellwerten wie im Planungsmodus
const moodOf = (c, d) => {
  const p = phaseOf(c, d); if (!p) return { k: 'free', why: stageText(c, d) };
  const dd = dI(d), b = c.b, pi = c.plan.indexOf(p);
  if (c.hs[dd] > 0.02) return { k: 'sick', why: 'Krautfäule an ' + pct(c.hs[dd]) + ' der Blätter' };
  if (c.sd[dd] > 0.2 && d - p.a < 35) return { k: 'hurt', why: 'Schnecken oder Frost haben ' + pct(c.sd[dd]) + ' geschädigt' };
  if (WX.tmin[dd] < 0.5 && d - p.a < 40 && !fleeceOnAt(b, d) && !isPerennial(p.k)) return { k: 'cold', why: 'Nachtfrost ' + Math.round(WX.tmin[dd]).toString().replace('-', '−') + ' °C' };
  if (b._ap && b._ap[dd] > 0.3 && APH[p.k] >= 0.5) return { k: 'aphid', why: 'Blattläuse im Beet, ' + (b._ld[dd] > 0.2 ? 'Marienkäfer helfen schon' : 'noch kaum Marienkäfer') };
  const sw = wstressAt(c, d, 3); if (sw < 0.6) return { k: 'dry', why: 'bekommt ' + pct(sw) + ' des Wassers, das sie braucht' };
  if (p.k !== 'B' && YLD[p.k]) { const s = stressAt(c, d, 7); if (s < 0.72) return { k: 'hungry', why: 'bekommt ' + pct(s) + ' des Stickstoffs, den sie braucht' }; }
  const y = c.ys && c.ys[pi]; if (SPC[p.k] && y && y.room != null && y.room < 0.85) return { k: 'tight', why: 'hat ' + (y.room * SPC[p.k]).toFixed(1).replace('.', ',') + ' von ' + SPC[p.k] + ' Feldern Platz' };
  if (YLD[p.k]) { const [h0, h1] = p.hw || [p.m, p.e]; if (d >= h0 && d <= Math.min(h1, endOf(p))) return { k: 'ripe', why: 'Erntezeit bis ' + fmt(Math.min(h1, endOf(p))) }; }
  if (d - p.a < 14 && !isPerennial(p.k)) return { k: 'young', why: (SOWN[p.k] ? 'gesät' : 'gesetzt') + ' am ' + fmt(p.a) };
  return { k: 'ok', why: stageText(c, d).replace(/ · BBCH.*$/, '') };
};
// flaches Gesicht mit kleinem Zeichen, passend zu den Pflanzenbildern
const moodSVG = (k, s) => {
  const [t, col] = MOODS[k] || MOODS.ok, sad = ['dry', 'hungry', 'sick', 'cold', 'aphid', 'hurt'].includes(k), flat = ['tight', 'free'].includes(k);
  const mouth = sad ? '<path d="M8.5 16.2q3.5-2.6 7 0" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>' : flat ? '<path d="M8.8 15.4h6.4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>' : '<path d="M8.3 14.2q3.7 3.4 7.4 0" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  const glyph = { dry: '<path d="M20 1.5c1.6 2.2 2.6 3.6 2.6 5a2.6 2.6 0 0 1-5.2 0c0-1.4 1-2.8 2.6-5z" fill="#3f7fae" stroke="#fff" stroke-width="1"/>', hungry: '<path d="M17.5 7.5c0-3.5 2.4-5.6 5.5-5.6 0 3.2-2.3 5.6-5.5 5.6z" fill="#d9b23a" stroke="#fff" stroke-width="1"/>', sick: '<circle cx="20" cy="4.5" r="3.2" fill="#6b4a2a" stroke="#fff" stroke-width="1"/>', aphid: '<ellipse cx="20" cy="4.6" rx="3.3" ry="2.6" fill="#8fbf3a" stroke="#fff" stroke-width="1"/>', tight: '<path d="M16.5 4.5h7M16.5 4.5l2-2M16.5 4.5l2 2M23.5 4.5l-2-2M23.5 4.5l-2 2" stroke="#b0546e" stroke-width="1.6" stroke-linecap="round"/>', hurt: '<path d="M17 2.5a3.6 3.6 0 1 0 6 3.8 2.2 2.2 0 1 1-2.6-3.2" fill="#c8ad74" stroke="#fff" stroke-width="1"/>', ripe: '<circle cx="20" cy="4.5" r="3.4" fill="#e0603f" stroke="#fff" stroke-width="1"/>', cold: '<path d="M20 1v7M17 2.8l6 3.4M23 2.8l-6 3.4" stroke="#6f8aa0" stroke-width="1.5" stroke-linecap="round"/>', young: '<path d="M20 8V4.5M20 5.5c-1.8 0-2.8-1-2.8-2.6 1.8 0 2.8 1 2.8 2.6zM20 4.8c1.6 0 2.6-.9 2.6-2.4-1.6 0-2.6.9-2.6 2.4z" stroke="#5a9a4e" stroke-width="1.2" fill="#7fae6a"/>' }[k] || '';
  return '<svg class="mood" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" role="img" aria-label="' + t + '"><circle cx="12" cy="13" r="9.5" fill="' + col + '"/><circle cx="9" cy="11.3" r="1.25" fill="#fff"/><circle cx="15" cy="11.3" r="1.25" fill="#fff"/>' + mouth + glyph + '</svg>';
};
// Sterne statt Prozent: dieselbe Ertragsvorschau (evalPlan) wie im Planungsmodus
const starsN = (yf) => (yf == null ? -1 : yf >= 0.75 ? 3 : yf >= 0.5 ? 2 : yf > 0.15 ? 1 : 0);
const starSVG = (n) => { if (n < 0) return ''; let s = '<span class="stars" role="img" aria-label="' + n + ' von 3 Sternen">'; for (let i = 0; i < 3; i++) s += '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 2.5l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20l1.4-6.4-4.9-4.4 6.5-.7z" fill="' + (i < n ? '#e8a83a' : 'none') + '" stroke="#d29529" stroke-width="1.6" stroke-linejoin="round"/></svg>'; return s + '</span>'; };
const basketSVG = (col) => '<svg viewBox="0 0 32 28" width="30" height="26" aria-hidden="true"><circle cx="11" cy="9" r="4.5" fill="' + col + '"/><circle cx="18" cy="7.5" r="4.5" fill="' + col + '"/><circle cx="23" cy="10" r="4" fill="' + col + '" opacity=".85"/><path d="M3 11h26l-3 14H6z" fill="#c8964f"/><path d="M5 15h22M6 19h20M8 11l2 14M16 11v14M24 11l-2 14" stroke="#a5763a" stroke-width="1.2"/><path d="M8 11c0-7 16-7 16 0" stroke="#a5763a" stroke-width="1.8" fill="none"/></svg>';
let czPick = false;
const czStage = (c, d) => { const p = phaseOf(c, d), nx = c.plan.find((q) => q.a > d); return p ? stageText(c, d).replace(/ · BBCH.*$/, '') : nx ? 'bald: ' + nmK(nx.k) + ' ab ' + fmt(nx.a) : 'wartet auf Samen'; };
// kurze Sätze für die Aufgabenkarten
const CZT = { comp: 'hat Hunger: Kompost geben', water: 'ist durstig: gießen', leaf: 'kranke Blätter abzupfen', slug: 'Schnecken absammeln', fleece: 'Frost droht: Vlies auflegen', spray: 'Blattläuse abspritzen', turn: 'Komposthaufen umsetzen' };
const czTasks = (d) => openTasks(d).filter((t) => t.act || t.n).sort((a, b) => (b.act ? 2 : 0) + (b.n ? 1 : 0) - (a.act ? 2 : 0) - (a.n ? 1 : 0)).slice(0, 3);
const czTaskLine = (t) => { const bn = t.b >= 0 && BEDS[t.b] ? 'Beet ' + BEDS[t.b].id : t.act === 'turn' ? 'Der Komposthaufen' : 'Der Garten'; return t.act && CZT[t.act] ? (t.act === 'turn' ? 'Komposthaufen umsetzen' : bn + ' ' + CZT[t.act]) : t.t; };
const czHead = (d) => {
  const dd = dI(d), [dn, m] = dm(d), r = WX.rain[dd];
  return '<div class="czHead"><div class="czDay"><span class="czWx">' + wxIcon(r, WX.tmax[dd]) + '</span><div><b>' + wdOf(st.year, d) + ', ' + dn + '. ' + MONL[m] + '</b><span>' + season(d) + ' · ' + Math.round(WX.tmax[dd]) + ' °C' + (r >= 0.5 ? ', Regen' : '') + '</span></div></div>'
    + '<button class="czLupe" data-act="czLupe" aria-pressed="' + !!st.lupe + '" aria-label="Lupe: Erklärungen zeigen"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M20 20l-5-5"/></svg></button></div>';
};
const czGarden = (d) => {
  let h = czHead(d);
  const ts = czTasks(d);
  h += '<h3>Was der Garten heute braucht</h3>';
  h += ts.length ? '<div class="czCards">' + ts.map((t) => '<div class="czCard"><span class="czIco">' + moodSVG({ comp: 'hungry', water: 'dry', leaf: 'sick', slug: 'hurt', fleece: 'cold', spray: 'aphid' }[t.act] || 'ok', 34) + '</span><p>' + esc(czTaskLine(t)) + (st.lupe && t.act ? '<small>' + esc(t.t) + '</small>' : '') + '</p><button class="czGo" data-act="czDo" data-k="' + esc(t.key) + '" data-t="' + esc(t.t) + '" data-b="' + (t.b >= 0 && BEDS[t.b] ? BEDS[t.b].id : '') + '" data-a="' + (t.act || '') + '" data-bn="' + t.b + '">' + (t.act ? 'Machen' : 'Erledigt') + '</button></div>').join('') + '</div>'
    : '<div class="czCalm">' + moodSVG('ok', 34) + '<p>Alles in Ordnung. Genieß den Tag im Garten.</p></div>';
  h += '<h3>Beete</h3><div class="czBeds">' + BEDS.map((b) => {
    const cnt = {}; b.cells.forEach((c) => { const k = moodOf(c, d).k; if (k !== 'free') cnt[k] = (cnt[k] || 0) + 1; });
    const ks = Object.keys(cnt).sort((x, y) => (x === 'ok') - (y === 'ok') || cnt[y] - cnt[x]).slice(0, 4);
    return '<button class="czBed" data-act="bed" data-bed="' + b.n + '"><b>Beet ' + b.id + '</b><span>' + esc(b.title || '') + '</span><i>' + (ks.length ? ks.map((k) => moodSVG(k, 22)).join('') : '<em>noch leer</em>') + '</i></button>';
  }).join('') + '</div>';
  h += czPantry(d);
  h += czQuests();
  h += '<div class="czFoot"><button class="btn ghost" data-act="coll">Samentüten und Ziele</button><button class="btn ghost" data-act="chrEdit">' + esc(chrNow().name) + ' anpassen</button></div>';
  return h;
};
// Vorratskorb: was bis heute geerntet ist, aus demselben Modell wie die Erntekurve
const czPantry = (d) => {
  const hk = harvestByK(cells, NSTART, d), ks = Object.keys(hk).filter((k) => hk[k] > 0.05).sort((a, b) => hk[b] - hk[a]);
  let h = '<h3>Vorratskorb</h3>';
  if (!ks.length) return h + '<div class="note">Noch leer. Die erste Ernte kommt bald.</div>';
  return h + '<div class="czPantry">' + ks.map((k) => { const n = Math.max(1, Math.round(hk[k] / 2)); return '<div><span>' + basketSVG(COL[k] || '#8a9a6a') + (n > 1 ? '<em>×' + n + '</em>' : '') + '</span><b>' + nmK(k) + '</b>' + (st.lupe ? '<small>' + kg(hk[k]) + ' kg</small>' : '') + '</div>'; }).join('') + '</div>';
};
const czQuests = () => {
  const open = GOALS.filter(([id]) => !st.goals[id] && !['bauen', 'wetter', 'tagebuch', 'pinsel'].includes(id)).slice(0, 2);
  if (!open.length) return '';
  return '<h3>Kleine Ziele</h3><ul class="czQ">' + open.map(([, t, ds]) => '<li><i></i><div><b>' + t + '</b><span>' + ds + '</span></div></li>').join('') + '</ul>';
};
const czBed = (c, d) => {
  const b = c.b, m = moodOf(c, d), p = phaseOf(c, d), dd = dI(d);
  let h = czHead(d);
  h += '<div class="czBack"><button class="btn ghost" data-act="garden">‹ Garten</button><b>Beet ' + b.id + ' · ' + esc(b.title || '') + '</b></div>';
  // die ausgewählte Pflanze
  const pi = p ? c.plan.indexOf(p) : -1;
  h += '<div class="czPlant">' + moodSVG(m.k, 54) + '<div><b>' + (p ? nmK(p.k) : c.mulch ? 'Freies Feld mit Mulch' : 'Freies Feld') + '</b>' + (p ? '<span class="czMood" style="color:' + MOODS[m.k][1] + '">' + MOODS[m.k][0] + '</span>' : '') + (p && YLD[p.k] ? starSVG(starsN(c.yf[pi])) : '') + '<span class="czSt">' + esc(czStage(c, d)) + '</span>' + (st.lupe ? '<small>' + esc(m.why) + '</small>' : '') + '</div></div>';
  // Pflege: große Knöpfe, nur was gerade passt
  const btn = (act, t, col, on) => '<button class="czAct" data-act="czAct" data-t="' + act + '"' + (on ? ' aria-pressed="true"' : '') + ' style="--c:' + col + '">' + t + '</button>';
  const hasT = b.cells.some((q) => phaseOf(q, d) && phaseOf(q, d).k === 'T'), sick = b.cells.some((q) => q.hs[dd] > 0.02 && phaseOf(q, d));
  const watered = actsOf('water', b.id, st.year).some((e) => e.d === Math.floor(d)), comp = actsOf('comp', b.id, st.year).some((e) => e.d === Math.floor(d));
  let acts = btn('water', watered ? 'Gegossen' : 'Gießen', '#3f7fae', watered) + btn('comp', comp ? 'Kompost liegt' : 'Kompost', '#8a6a3c', comp);
  if (frostAhead(b, d) || fleeceOnAt(b, d)) acts += btn('fleece', fleeceOnAt(b, d) ? 'Vlies liegt' : 'Vlies', '#6f8aa0', fleeceOnAt(b, d));
  if (sick) acts += btn('leaf', 'Blätter abzupfen', '#8a6a3c');
  if (b._ap && b._ap[dd] > 0.2) acts += btn('spray', 'Läuse abspritzen', '#3f7fae');
  if (SIM.sp[dd] > 1.2) acts += btn('slug', 'Schnecken sammeln', '#76806f');
  if (hasT) acts += btn('roof', b.roof ? 'Dach steht' : 'Regendach', '#5a6f7a', b.roof);
  if (p && p.k === 'T' && c.look && c.look.mask && c.look.mask.some((x) => x > 0)) acts += btn('cut', 'Ausgeizen', '#2f7d57');
  h += '<div class="czActs">' + acts + '</div>';
  // Säen und Pflanzen: Samentüten mit Sternen, Folgekulturen inklusive
  h += czSeeds(c, d);
  // alle Felder des Beets mit Stimmung
  h += '<h3>Im Beet</h3><div class="czGrid" style="grid-template-columns:repeat(' + b.nx + ',minmax(0,1fr))">' + b.cells.map((q) => { const mm = moodOf(q, d), pp = phaseOf(q, d); return '<button class="czCell' + (q.k === c.k ? ' on' : '') + '" data-act="czSel" data-k="' + q.k + '" aria-label="' + (pp ? nmK(pp.k) : 'frei') + ', ' + MOODS[mm.k][0] + '" style="--c:' + (pp ? COL[pp.k] || '#9a8' : 'transparent') + '">' + (pp ? moodSVG(mm.k, 20) : '') + '</button>'; }).join('') + '</div>';
  return h;
};
const czPacket = (x, e, act, extra) => {
  if (!e || e.late) return '';
  const ok = e.good.length && !e.bad.length && !e.rot, warn = e.bad.length || e.rot;
  return '<button class="pk" data-act="' + act + '" data-ch="' + x + '" style="--c:' + (COL[x] || '#8a9a6a') + '"><i></i><b>' + nmK(x) + '</b>' + (YLD[x] ? starSVG(starsN(e.own)) : '<span class="pkN">' + (x === 'G' ? 'Gründüngung' : x === 'M' ? 'Blüten' : 'Beere') + '</span>') + (extra ? '<span class="pkN">' + extra + '</span>' : '') + (ok ? '<span class="pkG">mag die Nachbarn</span>' : warn ? '<span class="pkB">' + (e.rot ? 'stand hier zuletzt' : 'mag ' + e.bad[0][0] + ' nicht') + '</span>' : '') + (st.lupe && e.own != null ? '<small>' + pct(e.own) + ' vom möglichen Ertrag</small>' : '') + '</button>';
};
const czSeeds = (c, d) => {
  const p = phaseOf(c, d), fut = c.plan.filter((q) => q.a > d);
  let h = '';
  if (fut.length) h += '<div class="czPlan">' + fut.map((q) => '<span>' + nmK(q.k) + ' ab ' + fmt(q.a) + '<button data-act="czUn" data-i="' + c.plan.indexOf(q) + '" aria-label="' + nmK(q.k) + ' streichen">×</button></span>').join('') + '</div>';
  if (!czPick) return h + '<div class="czRow"><button class="czBig" data-act="czPick">' + (p ? 'Was danach?' : 'Säen und pflanzen') + '</button>' + (p && !isPerennial(p.k) ? '<button class="btn ghost" data-act="czClear">Abräumen</button>' : '') + '</div>';
  const ev = evalCands(c, Math.floor(d), 'now');
  let pk = '';
  if (p) pk = Object.keys(ev.fol).map((x) => czPacket(x, ev.fol[x], 'czFollow', 'ab ' + fmt(ev.fol[x].a))).join('');
  else pk = CANDS.filter((x) => x !== '.').map((x) => czPacket(x, ev.out[x], 'czPlant')).join('');
  h += '<h3>' + (p ? 'Danach säen oder pflanzen' : 'Samentüten') + '</h3>' + (pk ? '<div class="pks">' + pk + '</div>' : '<div class="note">Für dieses Jahr passt hier nichts mehr. Im Frühjahr geht es weiter.</div>');
  return h + '<div class="czRow"><button class="btn ghost" data-act="czPick">Zuklappen</button></div>';
};
const czPanel = (d) => (st.lvl === 'garden' ? czGarden(d) : czBed(cells[st.sel], d));
// Knöpfe im Cozy-Panel: rufen dieselben Befehle wie der Planungsmodus
ACT.czLupe = () => { st.lupe = !st.lupe; renderPanel(); };
// Haltung und Satz der Figur je Arbeit
const POSE = { water: 'water', spray: 'water', comp: 'kneel', leaf: 'kneel', slug: 'kneel', fleece: 'kneel', turn: 'kneel', roof: 'kneel', cut: 'kneel', plant: 'kneel', clear: 'kneel' };
const LINE = { water: 'Schön feucht!', spray: 'Tschüss, Läuse!', comp: 'Frischer Kompost.', leaf: 'Weg mit den kranken Blättern.', slug: 'Ab mit euch, Schnecken.', fleece: 'So friert niemand.', turn: 'Einmal umsetzen, bitte.', roof: 'Trockene Blätter, gesunde Tomaten.', cut: 'Geiztriebe ab.', plant: 'Hinein mit dir!', clear: 'Platz für Neues.' };
const bedSpot = (b) => ({ x: b.x, z: b.z });
const heapSpot = () => ({ x: GARD.heap.x, z: GARD.heap.z });
// Aufgabe: erst die Wirkung über CMD (wie im Planungsmodus), dann zeigt die Figur die Arbeit
const czRunTask = (key, text, bedId, a, bn) => { const was = st.done[key] != null; CMD.task(key, text, bedId, a || undefined); if (was || !a) return; figDo(a === 'turn' ? heapSpot() : BEDS[bn] ? bedSpot(BEDS[bn]) : null, POSE[a] || 'kneel', LINE[a]); };
ACT.czDo = (el) => czRunTask(el.dataset.k, el.dataset.t, el.dataset.b, el.dataset.a, +el.dataset.bn);
ACT.czAct = (el) => { const t = el.dataset.t, c = cells[st.sel], on = el.getAttribute('aria-pressed') === 'true'; if (t === 'roof') CMD.roof(c.b.n); else if (t === 'cut') CMD.cut(c.k); else if (!on) CMD.act(t, c.b.id); else return; if (t !== 'roof' || !on) figDo(c, POSE[t], LINE[t]); };
ACT.czSel = (el) => { st.sel = +el.dataset.k; czPick = false; refresh(true); };
ACT.czPick = () => { czPick = !czPick; if (czPick) setSpeed(0); renderPanel(); };
ACT.czPlant = (el) => { if (CMD.plant(st.sel, el.dataset.ch, 'now')) { czPick = false; figDo(cells[st.sel], 'kneel', LINE.plant); renderPanel(); } };
ACT.czFollow = (el) => { if (CMD.follow(st.sel, el.dataset.ch)) { czPick = false; say('Danach kommt ' + nmK(el.dataset.ch) + '.'); renderPanel(); } };
ACT.czUn = (el) => CMD.unplant(st.sel, +el.dataset.i);
ACT.czClear = () => { const c = cells[st.sel], p = phaseOf(c, st.day); if (p) { CMD.unplant(st.sel, c.plan.indexOf(p)); figDo(c, 'kneel', LINE.clear); } };
// ---------- Jahreszeiten-Streifen ----------
const SEAS = [[1, 79, '#b9c7cf', 'Winter'], [80, 171, '#a9cf8a', 'Frühling'], [172, 265, '#e3c65a', 'Sommer'], [266, 354, '#dc9a5a', 'Herbst'], [355, 366, '#b9c7cf', '']];
const czTimeEl = $('#czTime'), czX = (d) => 6 + (d - 1) / 365 * 288;
czTimeEl.innerHTML = '<svg id="czBar" viewBox="0 0 300 54" role="slider" aria-label="Jahreszeiten: Tag wählen" aria-valuemin="1" aria-valuemax="365" tabindex="0">'
  + SEAS.map(([a, b, col]) => '<rect x="' + czX(a).toFixed(1) + '" y="22" width="' + (czX(b) - czX(a) + 0.6).toFixed(1) + '" height="14" fill="' + col + '"/>').join('')
  + SEAS.slice(0, 4).map(([a, b, , t]) => '<text x="' + czX((a + b) / 2).toFixed(1) + '" y="16" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor" opacity=".6">' + t + '</text>').join('')
  + MON.map((t, i) => '<text x="' + czX(fromM(i + 0.5)).toFixed(1) + '" y="49" text-anchor="middle" font-size="8" font-weight="700" fill="currentColor" opacity=".45">' + t[0] + '</text>').join('')
  + '<rect x="6" y="22" width="288" height="14" rx="7" fill="none" stroke="currentColor" stroke-opacity=".15"/><g id="czMark"><circle r="10" cy="29" fill="#fff" stroke="#e0603f" stroke-width="3"/><circle r="3.5" cy="29" fill="#e0603f"/></g></svg>'
  + '<div class="czTempo" role="group" aria-label="Tempo"><button data-cs="0">Pause</button><button data-cs="0.0166667">Spielen</button><button data-cs="1">Schnell</button></div>';
const setSpeed = (s) => { st.speed = s; document.querySelectorAll('.tempo button').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.s === s)); document.querySelectorAll('.czTempo button').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.cs === s)); };
const updCzTime = () => { const d = st.day; $('#czMark').setAttribute('transform', 'translate(' + czX(d).toFixed(1) + ',0)'); $('#czBar').setAttribute('aria-valuenow', Math.floor(d)); $('#czBar').setAttribute('aria-valuetext', fmt(d)); document.querySelectorAll('.czTempo button').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.cs === st.speed)); };
const czSet = (e) => { const r = $('#czBar').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 300; st.day = Math.max(1, Math.min(365, Math.round((x - 6) / 288 * 365 + 1))); updWheel(); refresh(); };
let czDrag = false;
$('#czBar').addEventListener('pointerdown', (e) => { czDrag = wDrag = true; $('#czBar').setPointerCapture(e.pointerId); czSet(e); });
$('#czBar').addEventListener('pointermove', (e) => { if (czDrag) czSet(e); });
$('#czBar').addEventListener('pointerup', () => { czDrag = wDrag = false; });
$('#czBar').addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 }[e.key]; if (k) { e.preventDefault(); st.day = Math.max(1, Math.min(365, Math.floor(st.day) + k)); updWheel(); refresh(); } });
document.querySelectorAll('.czTempo button').forEach((b) => { b.onclick = () => setSpeed(+b.dataset.cs); });
// ---------- Kamera und Umschalten ----------
const isoAz = (a) => near(a - 45, 90, 0) + 45;
const cozyRot = (dir) => { animTo({ az: isoAz(st.az) + 90 * dir, el: 30 }, 520); scheduleThumbs(600); };
const cozyEnter = () => {
  Object.keys(MODES).forEach((k) => { if (st[k]) setMode(k, false); });
  st.edit = false; st.gedit = false; st.brush = null; updBrushBar(); czPick = false;
  if (st.lvl === 'plant') { st.lvl = 'bed'; setClose(false); }
  const to = { az: isoAz(st.az), el: 30 };
  if (st.lvl === 'bed') { const b = BEDS[st.bed]; Object.assign(to, { tx: b.x, ty: b.h + 0.05, tz: b.z, ppm: fitBed(b) }); } else Object.assign(to, { ppm: Math.min(curPPM(), fitGarden() * 1.1) });
  animTo(to, 600); layoutBars(); updCzTime();
  figPlace(cells[st.sel]); FIG.goal = st.lvl === 'garden' ? '' : 'c' + st.sel;
  if (!st.chr && tourI < 0) setTimeout(() => chrEdit(true), 700);
};
const cozyLeave = () => { layoutBars(); };
$('#czL').onclick = () => cozyRot(-1); $('#czR').onclick = () => cozyRot(1);
$('#czHome').onclick = () => goGarden();
document.querySelectorAll('#modeSeg button').forEach((b) => { b.onclick = () => { if ((b.dataset.m === 'cozy') !== isCozy()) setUiMode(b.dataset.m); }; });
const updModeSeg = () => document.querySelectorAll('#modeSeg button').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.m === 'cozy') === isCozy()));
// ---------- Charakter-Editor ----------
// Aussehen und Name: gespeichert, ohne jede Wirkung auf die Simulation
const CHRL = { skin: 'Haut', hair: 'Frisur', hairC: 'Haarfarbe', top: 'Oberteil', pattern: 'Muster', pants: 'Hose', pantsC: 'Hosenfarbe', boots: 'Stiefel', hat: 'Hut', extra: 'Extra' };
const CHRN = { kurz: 'kurz', zopf: 'Zopf', locken: 'Locken', glatze: 'ohne', dutt: 'Dutt', bob: 'Bob', lang: 'lang', sonne: 'Sonnenhut', kranz: 'Kranz', kappe: 'Kappe', hose: 'Hose', latz: 'Latzhose', stroh: 'Strohhut', muetze: 'Mütze', keiner: 'keiner', uni: 'uni', streifen: 'Streifen', karo: 'Karo', keins: 'keins', sommersprossen: 'Sprossen', brille: 'Brille', halstuch: 'Halstuch' };
// Ausschnitte für die kleinen Bilder: Kopf oder Körper
const CHR_HEAD = [26, -4, 148, 118], CHR_BODY = [42, 96, 116, 116];
// Reiter: [Eigenschaft, Farbfelder oder Bilder, Ausschnitt, Reihenfolge]
const CHRTAB = [
  ['kopf', 'Kopf', [['skin', 'sw'], ['hair', 'th', CHR_HEAD, [0, 5, 6, 1, 2, 4, 3]], ['hairC', 'sw'], ['hat', 'th', CHR_HEAD]]],
  ['kleid', 'Kleidung', [['top', 'sw'], ['pattern', 'th', CHR_BODY], ['pants', 'th', CHR_BODY], ['pantsC', 'sw'], ['boots', 'sw']]],
  ['extra', 'Extras', [['extra', 'th', CHR_HEAD]]]
];
const chrIdx = (k) => ['skin', 'hair', 'hairC', 'top', 'pantsC', 'boots'].includes(k);
const hatLocked = (v) => !!(HATGOAL[v] && !st.goals[HATGOAL[v]]);
const chrCrop = (cv, fn, sx, sy, sw, sh) => { const g = cv.getContext('2d'), s = Math.min(cv.width / sw, cv.height / sh); g.clearRect(0, 0, cv.width, cv.height); g.save(); g.translate((cv.width - sw * s) / 2 - sx * s, (cv.height - sh * s) / 2 - sy * s); g.scale(s, s); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip(); fn(g); g.restore(); };
const chrEdit = (first) => {
  let ch = Object.assign({}, chrNow()), tab = 'kopf', view = 'front', raf = 0;
  const hist = [];
  // gesperrte Hüte lassen sich anprobieren; gespeichert bleibt der letzte freie Hut
  let keepHat = hatLocked(ch.hat) ? CHR0.hat : ch.hat;
  const keep = () => { const o = Object.assign({}, ch); if (hatLocked(o.hat)) o.hat = keepHat; else keepHat = o.hat; st.chr = sanChr(o); save(); };
  const seg = (id, items, cur, lab) => '<div class="cseg" id="' + id + '" role="group" aria-label="' + lab + '">' + items.map(([v, t]) => '<button data-v="' + v + '" aria-pressed="' + (v === cur) + '">' + t + '</button>').join('') + '</div>';
  const h = '<div class="kicker">' + (first ? 'Willkommen im Garten' : 'Deine Figur') + '</div><h2 id="dlgT">' + (first ? 'Wer gärtnert hier?' : 'Figur anpassen') + '</h2>'
    + '<div class="chrEd"><div class="chrStage"><canvas id="chrPrev" width="' + CW * 2 + '" height="' + CH * 2 + '" aria-label="Vorschau der Figur"></canvas>'
    + seg('chrView', [['front', 'Vorn'], ['back', 'Hinten'], ['walk', 'Laufen'], ['water', 'Gießen']], view, 'Ansicht')
    + '<div class="chrBtns"><button class="btn ghost" id="chrDice">Würfeln</button><button class="btn ghost" id="chrUndo" disabled>Zurück</button></div></div>'
    + '<div class="chrSet"><label class="chrRow"><span>Name</span><input id="chrName" maxlength="18" value="' + esc(ch.name) + '"></label>'
    + seg('chrTabs', CHRTAB.map(([v, t]) => [v, t]), tab, 'Bereiche') + '<div id="chrOptsBox"></div><div class="chrHint" id="chrHint" aria-live="polite"></div></div></div>'
    + '<div class="note">Die Figur ist nur zum Ansehen. Sie läuft dorthin, wo du hinschaust, und hilft bei der Arbeit; die Rechnung des Gartens bleibt dieselbe.</div>';
  const opts = () => {
    const box = $('#chrOptsBox'); if (!box) return;
    const rows = CHRTAB.find((x) => x[0] === tab)[2];
    box.innerHTML = rows.map(([k, kind, crop, ord]) => '<div class="chrRow"><span>' + CHRL[k] + '</span><div class="chrOpts">' + (ord || CHR[k].map((v, i) => i)).map((i) => {
      const v = CHR[k][i], val = chrIdx(k) ? i : v, on = ch[k] === val;
      if (kind === 'sw') return '<button class="sw" data-k="' + k + '" data-v="' + val + '" aria-pressed="' + on + '" aria-label="' + CHRL[k] + ' ' + (i + 1) + '" style="--c:' + v + '"></button>';
      const lock = k === 'hat' && hatLocked(v);
      return '<button class="th' + (lock ? ' lock' : '') + '" data-k="' + k + '" data-v="' + val + '" aria-pressed="' + on + '"' + (lock ? ' title="Kommt mit dem Ziel ' + GOALS.find((x) => x[0] === HATGOAL[v])[1] + '"' : '') + '><canvas width="128" height="104" aria-hidden="true"></canvas>' + CHRN[v] + '</button>';
    }).join('') + '</div></div>').join('');
    box.querySelectorAll('.th').forEach((b) => { const k = b.dataset.k, row = rows.find((r) => r[0] === k), v = chrIdx(k) ? +b.dataset.v : b.dataset.v;
      // Körperbilder ohne Haar und Extras, damit Muster und Hose zu sehen sind
      const c2 = Object.assign({}, ch, { [k]: v }, row[2] === CHR_BODY ? { hair: 3, extra: 'keins' } : {});
      chrCrop(b.querySelector('canvas'), (g) => drawChr(g, c2, 'idle', 0, false), ...row[2]); });
    box.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { const k = b.dataset.k; hist.push(Object.assign({}, ch)); ch[k] = chrIdx(k) ? +b.dataset.v : b.dataset.v; keep(); opts(); const n = box.querySelector('[data-k="' + k + '"][data-v="' + b.dataset.v + '"]'); if (n) n.focus(); }; });
    const gl = hatLocked(ch.hat) ? GOALS.find((x) => x[0] === HATGOAL[ch.hat]) : null;
    $('#chrHint').textContent = gl ? CHRN[ch.hat] + ' kommt mit dem Ziel „' + gl[1] + '“. Zum Anprobieren; gespeichert bleibt ' + CHRN[keepHat] + '.' : '';
    $('#chrUndo').disabled = !hist.length;
  };
  // Vorschau: Zwinkern, Atmen, Laufzyklus; endet, sobald der Dialog zu ist
  const loop = (t) => {
    const cv = $('#chrPrev'); if (!cv || !dlg.open) return;
    const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.save(); g.scale(2, 2);
    g.fillStyle = '#b9d69c'; g.beginPath(); g.ellipse(CW / 2, 231, 70, 11, 0, 0, 7); g.fill();
    const blink = !REDUCE && t % 3400 < 150, br = REDUCE ? 0 : Math.floor(t / 800) % 2;
    if (view === 'walk') drawChr(g, ch, 'walk', REDUCE ? 1 : Math.floor(t / 130) % 4, false);
    else if (view === 'water') drawChr(g, ch, 'water', 0, false, blink);
    else drawChr(g, ch, 'idle', br, view === 'back', blink);
    g.restore(); raf = requestAnimationFrame(loop);
  };
  const segBind = (id, fn) => document.querySelectorAll('#' + id + ' button').forEach((b) => { b.onclick = () => { document.querySelectorAll('#' + id + ' button').forEach((x) => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v); }; });
  const pick = (a) => a[Math.floor(Math.random() * a.length)], rnd = (k) => Math.floor(Math.random() * CHR[k].length);
  modal(h, () => {
    dlg.classList.add('wide');
    segBind('chrView', (v) => { view = v; });
    segBind('chrTabs', (v) => { tab = v; opts(); });
    $('#chrName').oninput = (e) => { ch.name = e.target.value; keep(); };
    $('#chrDice').onclick = () => { hist.push(Object.assign({}, ch));
      ch = { name: ch.name, skin: rnd('skin'), hair: rnd('hair'), hairC: rnd('hairC'), top: rnd('top'), pattern: pick(['uni', 'uni', 'streifen', 'karo']), pants: pick(CHR.pants), pantsC: rnd('pantsC'), boots: rnd('boots'), hat: pick(CHR.hat.filter((x) => !hatLocked(x))), extra: pick(['keins', 'keins', 'sommersprossen', 'brille', 'halstuch']) };
      keep(); opts(); };
    $('#chrUndo').onclick = () => { if (hist.length) { ch = hist.pop(); $('#chrName').value = ch.name; keep(); opts(); } };
    opts(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }, () => { cancelAnimationFrame(raf); dlg.classList.remove('wide'); keep(); if (isCozy()) renderPanel(); });
};
ACT.chrEdit = () => chrEdit(false);
// ---------- Sprechblase über der Figur ----------
const bubble = $('#bubble'); let sayTxt = '', sayUntil = 0, bubKey = '', bubTask = null, bubTxt = '';
const say = (t, ms) => { sayTxt = t; sayUntil = performance.now() + (ms || 2800); };
const MOODLINE = { dry: 'hat Durst.', hungry: 'hat Hunger.', sick: 'sieht krank aus.', aphid: 'hat Läuse.', cold: 'friert.', hurt: 'ist angeknabbert.', tight: 'hat zu wenig Platz.', ripe: 'ist reif!' };
const bubbleTick = (t) => {
  if (!isCozy() || tourI >= 0 || dlg.open || !chr.visible) { bubble.hidden = true; return; }
  const d = Math.floor(st.day);
  // Inhalt nur neu, wenn sich etwas geändert hat; Aufgaben kommen aus derselben Liste wie im Panel
  const key = d + '|' + simVer + '|' + planVer + '|' + st.lvl + '|' + st.sel + '|' + Object.keys(st.done).length;
  if (key !== bubKey) { bubKey = key; bubTask = null; bubTxt = '';
    if (st.lvl === 'garden') { bubTask = czTasks(d)[0] || null; if (bubTask) bubTxt = czTaskLine(bubTask); }
    else { const c = cells[st.sel], p = phaseOf(c, d), m = moodOf(c, d); if (p && MOODLINE[m.k]) bubTxt = nmK(p.k) + ' ' + MOODLINE[m.k]; } }
  const talk = t < sayUntil, txt = talk ? sayTxt : FIG.path.length || FIG.act ? '' : bubTxt;
  if (!txt) { bubble.hidden = true; return; }
  const task = !talk && st.lvl === 'garden' ? bubTask : null;
  const html = '<p>' + esc(txt) + '</p>' + (task ? '<button>' + (task.act ? 'Machen' : 'Erledigt') + '</button>' : '');
  if (bubble.dataset.h !== html) { bubble.innerHTML = html; bubble.dataset.h = html; }
  const [sx, sy] = proj(FIG.x, CHRH * 1.18 / Math.max(0.5, Math.cos(st.el * Math.PI / 180)), FIG.z);
  bubble.hidden = sy < vp.t + 30 || sx < 0 || sx > vp.w; bubble.style.left = sx + 'px'; bubble.style.top = sy + 'px';
};
bubble.addEventListener('click', (e) => { if (!e.target.closest('button') || !bubTask) return; const tk = bubTask; czRunTask(tk.key, tk.t, tk.b >= 0 && BEDS[tk.b] ? BEDS[tk.b].id : '', tk.act, tk.b); bubKey = ''; });

// ---------- Cozy: Einstieg, Werkzeuge im Garten, Ernte, Rezepte, Kapitel-Ziele ----------
// Alles hier ist Darstellung. Was im Modell wirkt, läuft über CMD, genau wie in der Planung.

// ---------- Figur: zufällig zum Start, anpassen später ----------
const chrRandom = (name) => {
  const pick = (a) => a[Math.floor(Math.random() * a.length)], rnd = (k) => Math.floor(Math.random() * CHR[k].length);
  return { name: name || CHR0.name, skin: rnd('skin'), hair: rnd('hair'), hairC: rnd('hairC'), top: rnd('top'), pattern: pick(['uni', 'uni', 'streifen', 'karo']), pants: pick(CHR.pants), pantsC: rnd('pantsC'), boots: rnd('boots'), hat: pick(CHR.hat.filter((x) => !hatLocked(x))), extra: pick(['keins', 'keins', 'sommersprossen', 'brille', 'halstuch']) };
};
// nach der ersten Arbeit (oder am Ende der Anleitung) einmal fragen; eine Meldung mit Knopf wird nicht verdrängt
const chrOffer = () => {
  if (!st.chrAuto || !isCozy() || st.guide != null) return;
  const el = $('#toast'); if (dlg.open || (el.classList.contains('on') && el.classList.contains('act'))) { setTimeout(chrOffer, 3000); return; }
  st.chrAuto = 0; save(); toast('Deine Figur hilft dir im Garten. Willst du ihr Aussehen ändern?', () => chrEdit(false), 'Anpassen', 9000);
};

// ---------- Begriffe: beim ersten Auftauchen kurz erklärt ----------
const GLOSS = [
  ['geiz', /ausgeiz|geiztrieb/i, 'Ausgeizen: die kleinen Seitentriebe in den Blattachseln der Tomate ausbrechen. Dann geht die Kraft in die Früchte.'],
  ['komp', /kompost/i, 'Kompost: verrottete Pflanzenreste aus dem Komposthaufen. Er bringt Nährstoffe, vor allem Stickstoff, in den Boden.'],
  ['vlies', /vlies|frost/i, 'Vlies: ein dünnes, helles Tuch über den Pflanzen. Es hält ein paar Grad Frost ab.'],
  ['fenster', /fensterbank/i, 'Fensterbank: Manche Pflanzen zieht man drinnen vor, weil es draußen noch zu kalt ist. Später kommen sie ins Beet.'],
  ['nach', /platz frei|folgekultur|nachkultur/i, 'Nachkultur: Wird ein Feld früh frei, passt oft noch etwas Schnelles hinein, zum Beispiel Salat oder Feldsalat.'],
  ['haeufel', /anhäufel/i, 'Anhäufeln: Erde um die Stängel ziehen. Kartoffeln bilden dann mehr Knollen, und die bleiben im Dunkeln.'],
  ['laub', /laubhaufen/i, 'Laubhaufen: ein Unterschlupf für Igel. Die fressen nachts Schnecken.'],
  ['duenn', /ausdünn|trägt zu viel/i, 'Ausdünnen: Hängen zu viele Früchte am Baum, bleiben alle klein, und im nächsten Jahr trägt er kaum. Ein Teil kommt deshalb früh ab.'],
  ['wickler', /gürtel|wickler/i, 'Gürtel gegen Raupen: Die Raupen des Apfelwicklers suchen am Stamm ein Versteck zum Verpuppen. In der Wellpappe fängt man sie.'],
  ['krank', /kranke blätter|krautfäule/i, 'Krautfäule: ein Pilz, der bei nassem Wetter Tomaten und Kartoffeln befällt. Kranke Blätter früh abzupfen bremst ihn.'],
  ['mumien', /mumien|faule früchte/i, 'Fruchtmumien: eingetrocknete, faule Früchte am Baum. Aus ihnen kommt im Frühjahr der Pilz zurück.'],
  ['laeuse', /läuse/i, 'Blattläuse: Ein Wasserstrahl spült sie ab. Marienkäfer und Meisen fressen sie auch.']
];
const glossOf = (txt) => GLOSS.find((g) => g[1].test(txt));
// zwei Tage lang steht die Erklärung als „Neu:“ direkt an der Aufgabe
const glossNew = (txt) => {
  const g = glossOf(txt); if (!g) return '';
  const d = Math.floor(st.day), s0 = st.gloss[g[0]];
  if (!s0) { st.gloss[g[0]] = [st.year, d]; return '<small class="czNew"><b>Neu:</b> ' + esc(g[2]) + '</small>'; }
  return s0[0] === st.year && d - s0[1] <= 2 && d >= s0[1] ? '<small class="czNew"><b>Neu:</b> ' + esc(g[2]) + '</small>' : '';
};
// „Warum?“ an jeder Aufgabe: der genaue Text aus der Planung und die Erklärung des Begriffs
let czWhyK = '';
const czWhy = (t) => {
  if (t.act === 'harvest') return 'Reifes Gemüse bleibt nur ein paar Tage gut, danach verdirbt es. Du kannst auch direkt auf eine reife Pflanze im Garten tippen.';
  const g = glossOf(t.line + ' ' + (t.t || '')), full = t.t && t.t !== t.line ? esc(t.t) : '';
  return [full, g ? esc(g[2]) : ''].filter(Boolean).join('<br>');
};
ACT.czWhy = (el) => { czWhyK = czWhyK === el.dataset.k ? '' : el.dataset.k; renderPanel(); };
// Baumaufgaben kurz: der genaue Text steht hinter „Warum?“
const TSHORT = { cut: 'schneiden', thin: 'Früchte ausdünnen', waterT: 'gießen', fleeceT: 'Blüten vor Frost schützen', band: 'Gürtel gegen Raupen', fall: 'Fallobst aufsammeln', rake: 'krankes Laub rechen', mumien: 'faule Früchte abnehmen', monilia: 'welke Triebe schneiden', graft: 'veredeln', reiser: 'Edelreiser holen' };
const czTreeLine = (t) => {
  if (/^T:(hotel|nest)/.test(t.act)) return t.t.replace(/: .*$/, '');
  const ta = t.act.split(':')[1], tr = treeById(t.tr);
  if (TSHORT[ta]) return (tr ? treeShort(tr) : t.t.split(/:| trägt| hat/)[0]) + ': ' + TSHORT[ta];
  const f = t.t.split('. ')[0]; return f.length > 48 ? f.replace(/: .*$/, '') : f;
};

// ---------- Erste Schritte: mitmachen statt lesen ----------
const guideSow = () => st.lvl === 'bed' && !BEDS[st.bed].cells.some((c) => { const p = phaseOf(c, st.day); return p && !isPerennial(p.k); });
let gBase = null, gTxt = '';
const GUIDE = [
  ['Tippe auf ein Beet', () => 'Die Gesichter zeigen, wie es den Pflanzen geht. Tippe auf ein Beet, hier in der Liste oder direkt im Garten.', () => st.lvl === 'bed'],
  ['Hilf deinen Pflanzen', () => (guideSow() ? 'Hier wächst noch nichts. Wähle unten ein freies Feld, tippe auf „Säen und pflanzen“ und dann auf eine Samentüte. Die Sterne zeigen, wie gut sie hier gedeiht.' : 'Leuchtende Knöpfe zeigen, was gerade hilft. Tippe auf einen: Deine Figur geht hin und macht die Arbeit.'),
    () => workCount() > gBase.w || planVer !== gBase.pv || ownPicks().length > gBase.pk],
  ['Zurück in den Garten', () => '„‹ Garten“ oder das Haus oben rechts zeigen wieder den ganzen Garten.', () => st.lvl === 'garden'],
  ['Lass die Zeit laufen', () => '„Vorspulen“ lässt die Tage vergehen und hält an, sobald im Garten etwas Wichtiges ansteht.', () => Math.floor(st.day) > gBase.d && !czSkip]
];
const coachEl = $('#coach');
const guideCls = () => { GUIDE.forEach((g, i) => document.body.classList.toggle('g' + i, isCozy() && st.guide === i)); };
const guideShow = () => {
  const g = st.guide, on = g != null && isCozy(); coachEl.hidden = !on; document.body.classList.toggle('gsow', on && g === 1 && guideSow()); if (!on) { gTxt = ''; return; }
  const [t, x] = GUIDE[g], txt = t + '|' + x() + '|' + g; if (txt === gTxt) return; gTxt = txt;
  coachEl.innerHTML = '<span>Erste Schritte · ' + (g + 1) + ' von ' + GUIDE.length + '</span><b>' + esc(t) + '</b><p>' + esc(x()) + '</p><button id="coachX">Überspringen</button>';
  $('#coachX').onclick = guideDone;
};
const guideBegin = (fresh) => {
  if (fresh) { CMD.fresh(); st.day = 80; st.seen = 80; lastDay = 80; lbls.forEach((el, n) => { const b = BEDS[n]; if (b) el.innerHTML = 'Beet ' + b.id + '<small>' + esc(b.title) + '</small>'; }); }
  st.guide = 0; st.t0 = [st.year, Math.floor(st.day)]; gBase = null; czSkip = null; setSpeed(0);
  if (st.lvl !== 'garden') goGarden();
  updWheel(); refresh(true); guideCls(); guideShow(); save(); if (mq.matches) tab('plant');
};
const guideNext = () => {
  st.guide++; gBase = null;
  if (st.guide >= GUIDE.length) { guideDone(); return; }
  if (mq.matches) tab(st.guide === 3 ? 'time' : 'plant');
  guideCls(); guideShow(); renderPanel(); save();
};
const guideDone = () => {
  const was = st.guide; st.guide = null; gBase = null; guideCls(); guideShow(); renderPanel(); save(); if (mq.matches) tab('plant');
  if (was != null && was >= GUIDE.length - 1) toast('Geschafft! Die Lupe oben im Panel erklärt jederzeit, warum.');
  if (st.chrAuto) setTimeout(chrOffer, 3800);
};
ACT.guide = () => { st.guide = 0; gBase = null; if (st.lvl !== 'garden') goGarden(); guideCls(); guideShow(); renderPanel(); save(); };

// ---------- Gießen fragen, wenn es zum ersten Mal trocken ist ----------
const czNewDay = (d) => {
  if (st.wAsk || !autoWater || st.guide != null || dlg.open || d <= NSTART + 1 || !SIM) return;
  const a = dI(d), b = dI(d - 1);
  if (SIM.tap[a] + SIM.from[a] - SIM.tap[b] - SIM.from[b] > 0.5) { st.wAsk = 1; save(); czSkip = null; setSpeed(0); czWaterAsk(true); }
};

// ---------- Werkzeuge im Garten: Gießkanne und Kompost auf ein Beet ziehen oder antippen ----------
let toolArm = null, toolDrag = null;
const toolsEl = $('#czTools'), ghost = $('#toolGhost');
const toolMark = () => toolsEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tool === toolArm));
const toolUse = (t, b) => {
  const d = today();
  if (!b) { say(t === 'water' ? 'Zieh die Gießkanne auf ein Beet.' : 'Zieh den Kompost auf ein Beet.'); return false; }
  if (hasAct(t, b.id, d)) { say(t === 'water' ? 'Beet ' + b.id + ' ist heute schon gegossen.' : 'In Beet ' + b.id + ' liegt schon frischer Kompost.'); return false; }
  if (t === 'comp' && heapLeft(d) < compNeed(b)) { say('Der Komposthaufen ist leer. Im Herbst gibt es neuen.'); return false; }
  CMD.act(t, b.id); figDo(bedSpot(b), POSE[t], LINE[t], FX[t], t); return true;
};
const toolBedAt = (cx, cy) => { const r = stageEl.getBoundingClientRect(), c = pick(cx - r.left, cy - r.top); return c ? c.b : null; };
const toolHL = (b) => lbls.forEach((el, n) => el.classList.toggle('drop', !!b && b.n === n));
toolsEl.querySelectorAll('button').forEach((bt) => {
  bt.addEventListener('pointerdown', (e) => { e.preventDefault(); bt.setPointerCapture(e.pointerId); toolDrag = { t: bt.dataset.tool, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false }; });
  bt.addEventListener('pointermove', (e) => {
    if (!toolDrag || e.pointerId !== toolDrag.id) return;
    if (!toolDrag.moved && Math.hypot(e.clientX - toolDrag.x0, e.clientY - toolDrag.y0) > 8) { toolDrag.moved = true; ghost.innerHTML = bt.innerHTML; ghost.hidden = false; toolArm = null; toolMark(); }
    if (toolDrag.moved) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; toolHL(toolBedAt(e.clientX, e.clientY)); }
  });
  const end = (e) => {
    if (!toolDrag || e.pointerId !== toolDrag.id) return; const td = toolDrag; toolDrag = null; ghost.hidden = true; toolHL(null);
    if (td.moved) { if (e.type === 'pointerup') toolUse(td.t, toolBedAt(e.clientX, e.clientY)); return; }
    toolArm = toolArm === td.t ? null : td.t; toolMark(); if (toolArm) say(toolArm === 'water' ? 'Welches Beet soll Wasser bekommen? Tippe darauf.' : 'Welches Beet bekommt Kompost? Tippe darauf.');
  };
  bt.addEventListener('pointerup', end); bt.addEventListener('pointercancel', end);
  bt.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); const b = st.lvl !== 'garden' ? BEDS[st.bed] : null; if (b) toolUse(bt.dataset.tool, b); else { toolArm = bt.dataset.tool; toolMark(); } });
});
// Antippen im Garten mit gewähltem Werkzeug (aus der Kamera-Eingabe)
const toolTap = (c) => { if (!toolArm) return false; const t = toolArm; toolArm = null; toolMark(); toolUse(t, c ? c.b : null); return true; };

// ---------- Ernte: Früchte fliegen in den Korb, Rekorde, Kiste am Schuppen ----------
const korbEl = $('#czKorb');
korbEl.onclick = () => ACT.coll();
let korbKey = '';
const updKorb = () => { const k = st.pick.length + '|' + st.year; if (k === korbKey) return; korbKey = k; $('#czKorbN').textContent = kg(pickedKg()) + ' kg'; updCrate(); };
const flyFruit = (x, y, z, cols, n) => {
  const [sx, sy] = proj(x, y, z), kr = korbEl.getBoundingClientRect(), sr = stageEl.getBoundingClientRect(), tx = kr.left - sr.left + kr.width / 2, ty = kr.top - sr.top + kr.height / 2;
  if (REDUCE || sx < -40 || sx > vp.w + 40 || sy < -40 || sy > vp.h + 40) { korbEl.classList.remove('bump'); void korbEl.offsetWidth; korbEl.classList.add('bump'); return; }
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i'); el.className = 'fly'; el.style.background = cols[i % cols.length]; el.style.left = (sx + (Math.random() - 0.5) * 30) + 'px'; el.style.top = (sy + (Math.random() - 0.5) * 16) + 'px';
    stageEl.appendChild(el);
    const dx = tx - parseFloat(el.style.left), dy = ty - parseFloat(el.style.top), hop = -40 - Math.random() * 40;
    el.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: 'translate(calc(-50% + ' + dx * 0.3 + 'px),calc(-50% + ' + hop + 'px)) scale(1.15)', opacity: 1, offset: 0.35 }, { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(.7)', opacity: 1 }], { duration: 750 + i * 70, easing: 'cubic-bezier(.5,0,.6,1)', delay: i * 60 }).onfinish = () => { el.remove(); korbEl.classList.remove('bump'); void korbEl.offsetWidth; korbEl.classList.add('bump'); };
  }
};
// kleines Glockenspiel, nur mit eingeschalteten Geräuschen
const pling = () => {
  if (!st.sound || !AC) return; const t0 = AC.currentTime;
  [784, 1047, 1319].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), t = t0 + i * 0.08; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.35); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.4); });
};
// Ernte einsammeln und zeigen: aus dem Beet oder von einer angetippten Pflanze
const czPickShow = (b, k, from) => {
  const n0 = st.pick.length, r = ripeIn(b, today()).map(([x]) => x).filter((x) => !k || x === k), kg0 = CMD.harvest(b.id, k);
  if (!kg0) return 0;
  const got = {}; st.pick.slice(n0).forEach((p) => { got[p.k] = (got[p.k] || 0) + p.kg; });
  const pos = from || { x: b.x, z: b.z }, cols = Object.keys(got).map((x) => COL[x] || '#e0603f');
  flyFruit(pos.x, b.h + 0.15, pos.z, cols, Math.min(9, 3 + Math.round(kg0 * 1.5))); pling();
  figDo(from || bedSpot(b), 'basket', pickSay(kg0, r), '<span class="fxB">' + basketSVG(cols[0]) + '</span>');
  // Rekord: die größte Ernte einer Sorte auf einmal (erst ab der zweiten Ernte)
  Object.entries(got).forEach(([x, v]) => { const pr = st.rec[x]; if (pr && v > pr + 0.05) toast('Rekord: ' + kg(v) + ' kg ' + nmK(x) + ' auf einmal!'); if (!pr || v > pr) st.rec[x] = +v.toFixed(2); });
  updKorb(); save(); return kg0;
};
const czTapRipe = (c) => {
  const p = phaseOf(c, st.day); if (!p || moodOf(c, st.day).k !== 'ripe') return false;
  if (st.lvl !== 'garden' && c.b.n === st.bed) st.sel = c.k;
  return czPickShow(c.b, p.k, c) > 0;
};
// Kiste vor dem Schuppen: füllt sich mit dem, was im Korb ist
const crate = new THREE.Group(); crate.visible = false; propsG.add(crate);
{ const wood = lam(0xffffff, { map: woodT }), dark = lam(0x8a6a44);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.32), dark); base.position.y = 0.02; crate.add(base);
  [[0, 0.16, 0.24, 0.46, 0.02], [0, -0.16, 0.24, 0.46, 0.02], [0.23, 0, 0.24, 0.02, 0.32], [-0.23, 0, 0.24, 0.02, 0.32]].forEach(([x, z, h, w, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); m.position.set(x, h / 2, z); crate.add(m); }); }
const crateFruit = []; { const g = new THREE.SphereGeometry(0.055, 10, 8); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(g, lam(0xe0603f)); m.position.set(-0.15 + (i % 4) * 0.1, 0.1 + Math.floor(i / 8) * 0.07, -0.08 + (Math.floor(i / 4) % 2) * 0.13 + (i >= 8 ? 0.06 : 0)); m.visible = false; crate.add(m); crateFruit.push(m); } }
const updCrate = () => {
  const hk = {}; st.pick.forEach((p) => { if (p.y === st.year) hk[p.k] = (hk[p.k] || 0) + p.kg; });
  const tot = Object.values(hk).reduce((s, v) => s + v, 0), n = tot > 0.01 ? Math.min(12, Math.max(1, Math.round(tot * 1.2))) : 0, ks = Object.keys(hk).sort((a, b) => hk[b] - hk[a]);
  crate.position.set(SHED.x + 0.32, 0, SHED.z + 0.66);
  crateFruit.forEach((m, i) => { m.visible = i < n; if (i < n) m.material.color.set(COL[ks[i % ks.length]] || '#e0603f'); });
};
let crateCoz = null, czErr = 0;
// in jedem Bild (nur im Cozy-Modus): Anleitung prüfen, Korb und Kiste nachführen
const czFrame = () => {
  const cz = isCozy(); if (cz !== crateCoz) { crateCoz = cz; crate.visible = cz; guideCls(); guideShow(); }
  if (!cz) return;
  updKorb();
  if (st.guide == null) return;
  if (!gBase || gBase.g !== st.guide) gBase = { g: st.guide, w: workCount(), pv: planVer, pk: ownPicks().length, d: Math.floor(st.day) };
  guideShow();
  if (!dlg.open && GUIDE[st.guide][2]()) guideNext();
};

// ---------- Rezepte: Geerntetes schaltet Rezeptkarten frei ----------
// [id, Name, Zutaten {Kultur: kg selbst geerntet in diesem Jahr}]
const RCP = [
  ['erdbeer', 'Erdbeeren mit Sahne', { R: 0.3 }],
  ['salat', 'Grüner Salat mit Kräutern', { S: 0.3, b: 0.03 }],
  ['tomsal', 'Tomatensalat mit Basilikum', { T: 0.5, b: 0.05 }],
  ['kohlrabi', 'Kohlrabi in Rahmsoße', { K: 0.4 }],
  ['bohnen', 'Bohnensalat mit Zwiebeln', { B: 0.3, Z: 0.05 }],
  ['kartsal', 'Kartoffelsalat', { P: 1, Z: 0.1 }],
  ['suppe', 'Gemüsesuppe', { C: 0.2, L: 0.3, P: 0.3 }],
  ['kuerbis', 'Kürbissuppe', { Q: 1, Z: 0.05 }],
  ['ofen', 'Ofengemüse', { P: 0.5, C: 0.2, Q: 0.5 }],
  ['lauch', 'Lauchkuchen', { L: 0.4, Z: 0.1 }],
  ['endiv', 'Endiviensalat', { E: 0.3 }],
  ['feld', 'Feldsalat mit Kartoffeldressing', { F: 0.1, P: 0.2 }]
];
const yearPick = (own) => { const o = {}; (own ? ownPicks() : st.pick).forEach((p) => { if (p.y === st.year) o[p.k] = (o[p.k] || 0) + p.kg; }); return o; };
const rcpCheck = () => {
  const hk = yearPick(true); let n = 0;
  RCP.forEach(([id, nm, z]) => { if (st.rcp[id]) return; if (Object.entries(z).every(([k, q]) => (hk[k] || 0) >= q)) { st.rcp[id] = st.year; n++; toast('Neues Rezept: ' + nm); } });
  if (n) { goal('rezept1'); if (Object.keys(st.rcp).length >= 5) goal('rezepte'); }
};
// Hinweis an der Samentüte: diese Kultur fehlt noch für ein Rezept, für das schon etwas im Korb liegt oder wächst
const rcpHint = (x) => {
  const hk = yearPick(true), grow = new Set(); cells.forEach((c) => c.plan.forEach((p) => grow.add(p.k)));
  const r = RCP.find(([id, , z]) => !st.rcp[id] && z[x] != null && (hk[x] || 0) < z[x] && !grow.has(x) && Object.keys(z).some((k) => k !== x && ((hk[k] || 0) > 0 || grow.has(k))));
  return r ? 'für ' + r[1] : '';
};

// ---------- Ziele im Cozy-Modus: eine kleine Geschichte durchs Jahr ----------
const CZCH = [['Frühling', ['plan', 'korb', 'nest', 'katze', 'geiz']], ['Sommer', ['korbT', 'folge', 'rezept1', 'bienen', 'fleiss']], ['Herbst', ['vorrat', 'igel0', 'rezepte', 'folgefrei', 'jahr2']]];
const CZNAME = { plan: ['Erste eigene Aussaat', 'Selbst etwas gesät oder gepflanzt'] };
const czGoal = (id) => { const g = GOALS.find((x) => x[0] === id); return CZNAME[id] ? [id, ...CZNAME[id]] : g; };
const czChapter = (d) => (d < 172 ? 0 : d < 266 ? 1 : 2);
const czGoalLi = (id) => { const [, t, ds] = czGoal(id), hat = Object.values(HATGOAL).includes(id), ok = !!st.goals[id]; return '<li class="' + (ok ? 'yes' : '') + '"><i></i><div><b>' + t + '</b><span>' + ds + (hat ? (ok ? ' · neuer Hut' : ' · bringt einen neuen Hut') : '') + '</span></div></li>'; };
const czQuests = () => {
  const c = czChapter(st.day), [nm, ids] = CZCH[c], done = ids.filter((id) => st.goals[id]).length;
  let h = '<h3>' + nm + ' im Garten · ' + done + ' von ' + ids.length + '</h3>';
  if (done === ids.length) { const [n2, i2] = CZCH[(c + 1) % 3]; return h + '<div class="note">Alles geschafft! Weiter geht es im ' + n2 + '.</div><ul class="czQ">' + i2.filter((id) => !st.goals[id]).slice(0, 2).map(czGoalLi).join('') + '</ul>'; }
  // offene zuerst, erledigte abgehakt darunter
  return h + '<ul class="czQ ch">' + ids.filter((id) => !st.goals[id]).concat(ids.filter((id) => st.goals[id])).map(czGoalLi).join('') + '</ul>';
};
// Sammlung im Cozy-Modus: Vorratskorb, Rezepte, Kapitel; Samentüten wie in der Planung dahinter
const czColl = () => {
  const hk = yearPick(), own = yearPick(true), ks = Object.keys(hk).filter((k) => hk[k] > 0.01).sort((a, b) => hk[b] - hk[a]), nr = Object.keys(st.rcp).length;
  let h = '<div class="kicker">' + kg(pickedKg()) + ' kg im Korb · ' + nr + ' von ' + RCP.length + ' Rezepten</div><h2 id="dlgT">Vorratskorb und Rezepte</h2>';
  h += ks.length ? '<div class="czPantry big">' + ks.map((k) => '<div><span>' + basketSVG(COL[k] || '#8a9a6a') + '</span><b>' + nmK(k) + '</b><small>' + kg(hk[k]) + ' kg' + (st.rec[k] ? ' · Rekord ' + kg(st.rec[k]) + ' kg' : '') + '</small></div>').join('') + '</div>' : '<div class="note">Noch leer. Tippe im Garten auf eine reife Pflanze oder nimm „Ernten“.</div>';
  h += '<h3>Rezepte</h3><div class="rcps">' + RCP.map(([id, nm, z]) => { const ok = !!st.rcp[id]; return '<div class="rcp' + (ok ? ' yes' : '') + '"><b>' + (ok ? nm : '???') + '</b><span>' + Object.entries(z).map(([k, q]) => '<em class="' + ((own[k] || 0) >= q || ok ? 'ok' : '') + '" style="--c:' + (COL[k] || '#8a9a6a') + '">' + nmK(k) + '</em>').join('') + '</span></div>'; }).join('') + '</div>';
  h += '<div class="note">Rezepte kommen mit der eigenen Ernte eines Jahres. Fehlt eine Zutat, steht das an der Samentüte.</div>';
  CZCH.forEach(([nm, ids]) => { h += '<h3>' + nm + '</h3><ul class="czQ ch">' + ids.map(czGoalLi).join('') + '</ul>'; });
  h += '<div class="btnrow"><button class="btn ghost" id="collAll">Samentüten und alle Ziele</button></div>';
  modal(h, (el) => { el.querySelector('#collAll').onclick = () => collAll(); });
};

// ---------- Während du weg warst: die Nachbarin erntet, was sonst verdorben wäre ----------
const nbPick = (d0, d1) => {
  const got = {}, pickable = (b, k, d) => b.cells.some((c) => c.plan.some((p) => p.k === k && d >= p.a && d <= endOf(p) + 5));
  for (let d = Math.max(NSTART, d0 + 1); d <= d1; d++) BEDS.forEach((b) => ripeIn(b, d).forEach(([k]) => {
    if (pickable(b, k, d1)) return; const n0 = st.pick.length;
    if (CMD.harvest(b.id, k, d, true)) st.pick.slice(n0).forEach((p) => { got[p.k] = (got[p.k] || 0) + p.kg; });
  }));
  if (Object.keys(got).length) { refresh(true); save(); }
  return got;
};

// ---------- Cozy: Einstieg, Werkzeuge im Garten, Ernte, Rezepte, Kapitel-Ziele ----------
// Alles hier ist Darstellung. Was im Modell wirkt, läuft über CMD, genau wie in der Planung.
const MOEBS = STYLE.g('moebel'); // Farben im Stil-Paket (00e-stil-moebel.js)

// ---------- Figur: zufällig zum Start, anpassen später ----------
const chrRandom = (name, keepDef) => {
  const pick = (a) => a[Math.floor(Math.random() * a.length)], rnd = (k) => Math.floor(Math.random() * CHR[k].length);
  const o = { name: name || CHR0.name, skin: rnd('skin'), hair: rnd('hair'), hairC: rnd('hairC'), beard: pick(['keiner', 'keiner', 'keiner', ...CHR.beard]), glasses: pick(['keine', 'keine', 'keine', ...zeitKleid('glasses', CHR.glasses)]), top: rnd('top'), topArt: pick(zeitKleid('topArt', ['tee', 'hemd', 'pulli', 'jacke'])), over: pick(['keins', 'keins', ...zeitKleid('over', chrOverNow())]), overC: rnd('overC'), face: pick(CHR.face), pattern: pick(['uni', 'uni', 'streifen', 'karo']), pants: pick(zeitKleid('pants', ['hose', 'latz', 'shorts', 'rock'])), pantsC: rnd('pantsC'), boots: rnd('boots'), hat: pick(zeitKleid('hat', CHR.hat).filter((x) => !hatLocked(x))), extra: pick(['keins', 'keins', 'keins', 'halstuch', 'guertel']), ...(Math.random() < 0.2 ? { freckles: true } : {}) };
  overKontrast(o);
  if (keepDef && typeof REG !== 'undefined' && REG && REG.chr && REG.chr.def) Object.assign(o, { over: 'keins' }, REG.chr.def);
  return o;
};
// nach der ersten Arbeit (oder am Ende der Anleitung) einmal fragen; eine Meldung mit Knopf wird nicht verdrängt
const chrOffer = () => {
  if (!st.chrAuto || !isCozy() || st.tut != null) return;
  if (introI >= 0 || karteEl.open) { setTimeout(chrOffer, 3000); return; } // eins nach dem anderen
  const el = $('#toast'); if (czSkip || dlg.open || (el.classList.contains('on') && el.classList.contains('act'))) { setTimeout(chrOffer, 3000); return; }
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
  ['leim', /leimring|ameisen/i, 'Leimring: ein Klebeband um den Stamm. Ameisen kommen nicht mehr hoch und können die Läuse nicht mehr gegen Marienkäfer verteidigen.'],
  ['schutt', /schutt/i, 'Schutt: Reste eines abgerissenen Hauses. Ganze Ziegel und Bretter kommen zur Seite, daraus werden Beetkanten.'],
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
const czWhy = (t) => {
  if (t.act === 'harvest') return 'Reifes Gemüse bleibt nur ein paar Tage gut, danach verdirbt es. Du kannst auch direkt auf eine reife Pflanze im Garten tippen.';
  const g = glossOf(t.line + ' ' + (t.t || '')), full = t.t && t.t !== t.line ? esc(t.t) : '';
  return [full, g ? esc(g[2]) : ''].filter(Boolean).join('<br>');
};
ACT.czWhy = (el) => { const k = el.dataset.k, t = czTasks(Math.floor(st.day)).find((x) => x.key === k); if (t && tipZuletzt !== k) tipAuf(el, czWhy(t), k); tipZuletzt = ''; };
// Baumaufgaben kurz: der genaue Text steht hinter „Warum?“
const TSHORT = { cut: 'schneiden', thin: 'Früchte ausdünnen', waterT: 'gießen', fleeceT: 'Blüten vor Frost schützen', band: 'Gürtel gegen Raupen', fall: 'Fallobst aufsammeln', rake: 'krankes Laub rechen', mumien: 'faule Früchte abnehmen', monilia: 'welke Triebe schneiden', graft: 'veredeln', reiser: 'Edelreiser holen', leim: 'Leimring gegen Ameisen', stuetz: 'Äste vor dem Sturm stützen', sturmobst: 'Obst nach dem Sturm aufsammeln' };
const czTreeLine = (t) => {
  if (/^T:(hotel|nest)/.test(t.act)) return t.t.replace(/: .*$/, '');
  const ta = t.act.split(':')[1], tr = treeById(t.tr);
  // Schnitt: welcher, sonst stehen zwei gleiche Zeilen untereinander
  if (ta === 'cut') { const ck = t.act.split(':')[3]; if (CUTK[ck]) return (tr ? treeShort(tr) : t.t.split(':')[0]) + ': ' + CUTK[ck][0]; }
  if (TSHORT[ta]) return (tr ? treeShort(tr) : t.t.split(/:| trägt| hat/)[0]) + ': ' + TSHORT[ta];
  const f = t.t.split('. ')[0]; return f.length > 48 ? f.replace(/: .*$/, '') : f;
};

// ---------- Gießen fragen, wenn es zum ersten Mal trocken ist ----------
const czNewDay = (d) => { czMoments(d); czWishDay(d); czWaterNew(d); };
// ---------- Schöne Momente: gute Nachrichten aus dem Modell; Vorspulen hält dafür nicht an, sondern erzählt sie danach ----------
const MOMBLOOM = kat('MOMBLOOM', Object.assign({ T: 'Die Tomaten blühen.', R: 'Die Erdbeeren blühen.', Q: 'Der Kürbis blüht.', U: 'Die Gurken blühen.', Y: 'Die Zucchini blühen.', W: 'Die Melone blüht.', X: 'Der Dill blüht gelb.', P: 'Die Kartoffeln blühen.', c: 'Der Schnittlauch blüht lila, die Hummeln kommen.', t: 'Der Thymian blüht.', s: 'Der Salbei blüht blau.', m: 'Die Minze blüht.', u: 'Der Topinambur blüht wie kleine Sonnenblumen.', j: 'Die Johannisbeeren blühen, die ersten Bienen sind da.', q: 'Die Himbeeren blühen.', l: 'Der Mais schiebt seine Fahnen.' }, (typeof REG !== 'undefined' && REG.bloomMsg) || {}));
let momD = -1;
const momentsOf = (d) => {
  const out = [], seen = new Set();
  BEDS.forEach((b) => b.cells.forEach((c) => {
    const p = phaseOf(c, d); if (!p || seen.has(b.id + p.k)) return;
    const up = SOWN[p.k] ? EMERGE[p.k] || 8 : 10;
    if (!isPerennial(p.k) && d - p.a === up) { seen.add(b.id + p.k); out.push(beetN(b) + ': ' + nmK(p.k) + (SOWN[p.k] ? ' ist aufgelaufen.' : ' ist gut angewachsen.')); return; }
    if (MOMBLOOM[p.k] && /Blüte/.test(stageText(c, d)) && !/Blüte/.test(stageText(c, d - 1))) { seen.add(b.id + p.k); out.push(MOMBLOOM[p.k]); }
  }));
  GARD.trees.forEach((t) => { const r = TSIM[t.id]; if (r && Math.round(r.bloom) === d) out.push('Der ' + OBST[t.art].baum + ' blüht!'); });
  return [...new Set(out)];
};
const czMoments = (d) => {
  if (d === momD || !SIM || d <= NSTART) return; momD = d;
  const m = momentsOf(d); if (!m.length) return;
  if (czSkip) { czSkip.mom = (czSkip.mom || []).concat(m); return; }
  toast(m.slice(0, 2).join(' ')); if (chr.visible && !FIG.path.length) popFx(FIG.x, FIG.z, '<span class="fxB">' + heart + '</span>');
};
// nach dem Vorspulen: was unterwegs Schönes passiert ist
const momTell = (m) => { if (m && m.length) setTimeout(() => czSkip || toast('Inzwischen: ' + m.slice(0, 3).join(' ') + (m.length > 3 ? ' Und noch mehr.' : '')), 600); };
const czWaterNew = (d) => {
  if (st.wAsk || !GIBT.wasser || !autoWater || st.tut != null || dlg.open || d <= NSTART + 1 || !SIM) return;
  const a = dI(d), b = dI(d - 1);
  if (st.watch) return; // beim Zuschauen entscheidet die Figur: die Frage kommt, wenn man selbst gärtnert
  if (!st.hilf && SIM.tap[a] + SIM.from[a] - SIM.tap[b] - SIM.from[b] > 0.5) { st.wAsk = 1; save(); holdTime(); czWaterAsk(true); }
};

// ---------- Werkzeuge im Garten: Gießkanne und Kompost auf ein Beet ziehen oder antippen ----------
let toolArm = null, toolDrag = null;
const toolsEl = $('#czTools'), ghost = $('#toolGhost');
if (!GIBT.kompost) toolsEl.querySelectorAll('[data-tool=comp]').forEach((b) => b.remove()); if (!GIBT.wasser) toolsEl.querySelectorAll('[data-tool=water]').forEach((b) => b.remove());
const toolMark = () => toolsEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tool === toolArm));
const toolUse = (t, b) => {
  const d = today();
  if (!b) { toast('Das war kein Beet.'); return false; }
  if (!bedKann(b, t)) { toast(bedFeld(b, 'boden') || 'Das geht an diesem Beet nicht.'); return false; }
  if (hasAct(t, b.id, d)) { toast(t === 'water' ? beetQ(b.id) + ' ist heute schon gegossen.' : 'In ' + beetQ(b.id) + ' liegt schon frischer Kompost.'); return false; }
  if (t === 'comp' && heapLeft(d) < compNeed(b)) { say(sayV('comp_empty') || 'Der Komposthaufen ist leer. Im Herbst gibt es neuen.'); return false; }
  CMD.act(t, b.id); figDo(bedSpot(b), POSE[t], LINE[t], FX[t], t); return true;
};
// Beet wählen (Spieletest 2, Punkt 53): Was geht, bleibt kräftig, alles andere verblasst (selTarget). Ein Tipp daneben ändert nichts, beendet wird mit „Abbrechen“.
const toolGeht = (t, b) => bedKann(b, t) && !hasAct(t, b.id, today()) && !(t === 'comp' && heapLeft(today()) < compNeed(b));
const toolSetz = (t) => {
  if (t && !BEDS.some((b) => toolGeht(t, b))) { toolArm = null; toolMark(); if (BEDS.length === 1) toolUse(t, BEDS[0]); else if (t === 'comp' && heapLeft(today()) < Math.min(...BEDS.map(compNeed))) toolUse(t, BEDS.find((b) => bedKann(b, t)) || BEDS[0]); else toast(t === 'water' ? 'Alle Beete sind heute schon gegossen.' : 'In allen Beeten liegt schon frischer Kompost.'); return; }
  if (t && treePlace) treePlaceEnd(); if (t && st.lvl !== 'garden') goGarden();
  toolArm = t || null; toolMark(); document.body.classList.toggle('beetwahl', !!toolArm); const el = $('#placeBar'); if (!treePlace) el.style.display = toolArm ? 'flex' : 'none';
  if (toolArm) { $('#placeDreh').hidden = $('#placeGo').hidden = true; $('#placeT').textContent = t === 'water' ? 'Welches Beet soll Wasser bekommen?' : 'Welches Beet bekommt Kompost?'; bubble.hidden = true; } applyCam();
};
const toolBedAt = (cx, cy) => { const r = stageEl.getBoundingClientRect(), c = pick(cx - r.left, cy - r.top); return c ? c.b : null; };
const toolHL = (b) => lbls.forEach((el, n) => el.classList.toggle('drop', !!b && b.n === n));
toolsEl.querySelectorAll('button').forEach((bt) => {
  bt.addEventListener('pointerdown', (e) => { e.preventDefault(); bt.setPointerCapture(e.pointerId); toolDrag = { t: bt.dataset.tool, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false }; });
  bt.addEventListener('pointermove', (e) => {
    if (!toolDrag || e.pointerId !== toolDrag.id) return;
    if (!toolDrag.moved && Math.hypot(e.clientX - toolDrag.x0, e.clientY - toolDrag.y0) > 8) { toolDrag.moved = true; ghost.innerHTML = bt.innerHTML; ghost.hidden = false; if (toolArm) toolSetz(null); }
    if (toolDrag.moved) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; toolHL(toolBedAt(e.clientX, e.clientY)); }
  });
  const end = (e) => {
    if (!toolDrag || e.pointerId !== toolDrag.id) return; const td = toolDrag; toolDrag = null; ghost.hidden = true; toolHL(null);
    if (tipLangBis === Infinity) return; // langes Drücken zeigt nur, was das Werkzeug ist
    if (td.moved) { if (e.type === 'pointerup') toolUse(td.t, toolBedAt(e.clientX, e.clientY)); return; }
    toolSetz(toolArm === td.t ? null : td.t);
  };
  bt.addEventListener('pointerup', end); bt.addEventListener('pointercancel', end);
  bt.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); const b = st.lvl !== 'garden' ? BEDS[st.bed] : null; if (b) toolUse(bt.dataset.tool, b); else toolSetz(bt.dataset.tool); });
});
$('#schnell').addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) ACT[b.dataset.act](); });
// Antippen im Garten mit gewähltem Werkzeug (aus der Kamera-Eingabe)
const toolTap = (c) => { if (!toolArm) return false; const t = toolArm; if (c && toolUse(t, c.b)) toolSetz(null); return true; };

// ---------- Ernte: Früchte fliegen in den Korb, Rekorde, Kiste am Schuppen ----------
const korbEl = $('#czKorb');
korbEl.onclick = () => ACT.coll();
let korbKey = '';
const updKorb = () => { const k = st.pick.length + '|' + st.year; if (k === korbKey) return; korbKey = k; $('#czKorbN').textContent = kg(pickedKg()) + ' kg'; updCrate(); };
const flyFruit = (x, y, z, cols, n) => {
  const [sx, sy] = proj(x, y, z), kr = korbEl.getBoundingClientRect(), sr = stageEl.getBoundingClientRect(), tx = kr.left - sr.left + kr.width / 2, ty = kr.top - sr.top + kr.height / 2;
  if (REDUCE || !isCozy() || sx < -40 || sx > vp.w + 40 || sy < -40 || sy > vp.h + 40) { korbEl.classList.remove('bump'); void korbEl.offsetWidth; korbEl.classList.add('bump'); return; }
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
  [784, 1047, 1319].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), t = t0 + i * 0.08; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.35); o.connect(g); g.connect(AMB); o.start(t); o.stop(t + 0.4); });
};
// Ernte einsammeln und zeigen: aus dem Beet oder von einer angetippten Pflanze
const czPickShow = (b, k, from) => {
  // b: Beet oder Obstbaum (Bäume pflückt die Figur von der Leiter)
  const isT = !b.cells, n0 = st.pick.length, r = ripeOf(b, today()).map(([x]) => x).filter((x) => !k || x === k), kg0 = CMD.harvest(b.id, k);
  if (!kg0) return 0;
  const got = {}; st.pick.slice(n0).forEach((p) => { got[p.k] = (got[p.k] || 0) + p.kg; });
  const pos = from || { x: b.x, z: b.z }, cols = Object.keys(got).map((x) => COL[x] || MOEBS.ballStandard);
  flyFruit(pos.x, isT ? 1.4 : b.h + 0.15, pos.z, cols, Math.min(9, 3 + Math.round(kg0 * (isT ? 0.6 : 1.5)))); pling();
  figDo(from || (isT ? treeSpot(b) : bedSpot(b)), 'basket', pickSay(kg0, r), '<span class="fxB">' + basketSVG(cols[0]) + '</span>', isT ? 'Tpick' : undefined);
  // Rekord: die größte Ernte einer Sorte auf einmal (erst ab der zweiten Ernte)
  wishHarvest(got);
  Object.entries(got).forEach(([x, v]) => { const pr = st.rec[x]; if (pr && pr >= 0.3 && v > pr + 0.1) toast('Rekord: ' + kg(v) + ' kg ' + nmK(x) + ' auf einmal!'); if (!pr || v > pr) st.rec[x] = +v.toFixed(2); });
  updKorb(); save(); return kg0;
};
const czTapRipe = (c) => {
  const p = phaseOf(c, st.day); if (!p || moodOf(c, st.day).k !== 'ripe') return false;
  if (st.lvl !== 'garden' && c.b.n === st.bed) st.sel = c.k;
  return czPickShow(c.b, p.k, c) > 0;
};
// Kiste vor dem Schuppen: füllt sich mit dem, was im Korb ist
const crate = new THREE.Group(); crate.visible = false; propsG.add(crate);
{ const wood = lam(MOEBS.holzTon, { map: woodT }), dark = lam(MOEBS.holzDunkel);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.32), dark); base.position.y = 0.02; crate.add(base);
  [[0, 0.16, 0.24, 0.46, 0.02], [0, -0.16, 0.24, 0.46, 0.02], [0.23, 0, 0.24, 0.02, 0.32], [-0.23, 0, 0.24, 0.02, 0.32]].forEach(([x, z, h, w, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); m.position.set(x, h / 2, z); crate.add(m); }); }
const crateFruit = []; { const g = new THREE.SphereGeometry(0.055, 10, 8); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(g, lam(MOEBS.ball)); m.position.set(-0.15 + (i % 4) * 0.1, 0.1 + Math.floor(i / 8) * 0.07, -0.08 + (Math.floor(i / 4) % 2) * 0.13 + (i >= 8 ? 0.06 : 0)); m.visible = false; crate.add(m); crateFruit.push(m); } }
const updCrate = () => {
  const hk = {}; st.pick.forEach((p) => { if (p.y === st.year) hk[p.k] = (hk[p.k] || 0) + p.kg; });
  const tot = Object.values(hk).reduce((s, v) => s + v, 0), n = tot > 0.01 ? Math.min(12, Math.max(1, Math.round(tot * 1.2))) : 0, ks = Object.keys(hk).sort((a, b) => hk[b] - hk[a]);
  crateFruit.forEach((m, i) => { m.visible = i < n; if (i < n) m.material.color.set(COL[ks[i % ks.length]] || MOEBS.ballStandard); });
};
let crateCoz = null, czErr = 0;
// in jedem Bild (nur im Cozy-Modus): Anleitung prüfen, Korb und Kiste nachführen
const czFrame = () => {
  const cz = isCozy(); if (cz !== crateCoz) { crateCoz = cz; crate.visible = cz; tutShow(); }
  if (!cz) return;
  const [kx, kz] = amHaus() ? shedW(-SHED.w / 2 + 1.15, -SHED.d / 2 + 0.4) : rastShed(0.36 * SHED.w, SHED.d / 2 + 0.36); crate.position.set(kx, bodenY(), kz); crate.rotation.y = shedAngle(); // wandert mit dem Schuppen
  updKorb(); rgTick(); tutTick(); einmalTick(performance.now()); zeitAnst();
};

// ---------- Rezepte: Geerntetes schaltet Rezeptkarten frei ----------
// [id, Name, Zutaten {Kultur: kg selbst geerntet in diesem Jahr}] (regional offen überschreibbar über REG.recipes, E18)
const RCP = (typeof REG !== 'undefined' && Array.isArray(REG.recipes) && REG.recipes.length) ? REG.recipes : [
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
  ['gurke', 'Gurkensalat mit Dill', { U: 1, X: 0.03 }],
  ['zucchini', 'Zucchinipfanne', { Y: 1.5, Z: 0.1 }],
  ['radies', 'Radieschenbrot', { D: 0.2 }],
  ['spinat', 'Spinat mit Kartoffeln', { N: 0.4, P: 0.5 }],
  ['mangold', 'Mangold-Quiche', { A: 0.6, Z: 0.05 }],
  ['erbsen', 'Erbsen mit Minze', { H: 0.4, m: 0.02 }],
  ['bete', 'Rote-Bete-Salat', { V: 0.5 }],
  ['paprika', 'Gefüllte Paprika', { I: 0.6, T: 0.3 }],
  ['quark', 'Kartoffeln mit Kräuterquark', { P: 0.6, c: 0.05 }],
  ['salbei', 'Salbeibutter zu Nudeln', { s: 0.02 }],
  ['tee', 'Frischer Minztee', { m: 0.05 }],
  ['endiv', 'Endiviensalat', { E: 0.3 }],
  ['feld', 'Feldsalat mit Kartoffeldressing', { F: 0.1, P: 0.2 }],
  ['apfelmus', 'Apfelmus', { Ap: 1 }],
  ['datschi', 'Zwetschgendatschi', { Zw: 1 }],
  ['kirsch', 'Kirschkuchen', { Ki: 0.5 }],
  ['birne', 'Birnenkompott', { Bi: 0.8 }],
  ['pfann', 'Pfannkuchen mit Apfelmus', { 'n:ei': 3, Ap: 0.4 }],
  ['spinatei', 'Spinat mit Spiegelei', { N: 0.3, P: 0.4, 'n:ei': 2 }],
  ['honigerd', 'Erdbeeren mit Honig', { R: 0.3, 'n:honig': 0.1 }],
  ['honigkuchen', 'Honigkuchen', { 'n:honig': 0.5, 'n:ei': 2 }],
  ['hutzelbrot', 'Hutzelbrot', { 'h:hutzeln': 1, 'h:apfelringe': 1 }],
  ['krautspatz', 'Krautspätzle', { 'h:kohlrabikraut': 1, Z: 0.05 }],
  ['vesper', 'Vesperbrett mit Salzgurken', { 'h:salzgurken': 1, D: 0.1 }],
  ['griess', 'Grießbrei mit Zwetschgen', { 'h:zwetschgenglas': 1 }],
  ['nudeln', 'Nudeln mit Tomatensoße', { 'h:tomatenglas': 1 }],
  ['rhabarber', 'Rhabarberkuchen', { h: 0.8, 'n:ei': 3 }],
  ['rhabkomp', 'Rhabarberkompott', { h: 0.6 }],
  ['traeuble', 'Träubleskuchen', { j: 0.5, 'n:ei': 3 }],
  ['gruetze', 'Rote Grütze', { j: 0.3, q: 0.3 }],
  ['polenta', 'Gebratene Maiskolben', { l: 0.5 }],
  ['topisuppe', 'Topinambursuppe', { u: 0.6, L: 0.1 }]
];
const yearPick = (own) => { const o = {}; (own ? ownPicks() : st.pick).forEach((p) => { if (p.y === st.year) o[p.k] = (o[p.k] || 0) + p.kg; }); return o; };
// Zutat vorhanden? „h:id“ meint etwas Getrocknetes aus dem Vorrat (28f-haltbar.js)
const zutatDa = (hk, k, q) => (k.slice(0, 2) === 'n:' ? nutzVorrat(k.slice(2)) : k.slice(0, 2) === 'h:' ? (st.glas && st.glas[k.slice(2)]) || 0 : hk[k] || 0) >= q;
const rcpCheck = () => {
  const hk = yearPick(true); let n = 0;
  RCP.forEach(([id, nm, z]) => { if (st.rcp[id]) return; if (Object.entries(z).every(([k, q]) => zutatDa(hk, k, q))) { st.rcp[id] = st.year; n++; toast('Neues Rezept: ' + nm); } });
  if (Object.keys(hk).filter((k) => hk[k] > 0.01).length >= 10) goal('bunt');
  if (n) { goal('rezept1'); if (Object.keys(st.rcp).length >= 5) goal('rezepte'); }
};
// Hinweis an der Samentüte: diese Kultur fehlt noch für ein Rezept, für das schon etwas im Korb liegt oder wächst
const rcpHint = (x) => {
  const hk = yearPick(true), grow = new Set(); cells.forEach((c) => c.plan.forEach((p) => grow.add(p.k)));
  const r = RCP.find(([id, , z]) => !st.rcp[id] && z[x] != null && (hk[x] || 0) < z[x] && !grow.has(x) && Object.keys(z).some((k) => k !== x && ((hk[k] || 0) > 0 || grow.has(k))));
  return r ? 'fehlt für ' + r[1] : '';
};

// ---------- Ziele im Cozy-Modus: eine kleine Geschichte durchs Jahr ----------
const CZCH = (typeof REG !== 'undefined' && Array.isArray(REG.chapters) && REG.chapters.length) ? REG.chapters : [['Frühling', ['plan', 'korb', 'nest', 'katze', 'geiz']], ['Sommer', ['korbT', 'folge', 'rezept1', 'bienen', 'fleiss']], ['Herbst', ['vorrat', 'igel0', 'rezepte', 'folgefrei', 'jahr2']], ['Winter', ['futterhaus', 'winterfest', 'vogel5', 'wintergast', 'vogel12']]];
const CZNAME = { plan: ['Erste eigene Aussaat', 'Selbst etwas gesät oder gepflanzt'] };
const czGoal = (id) => { const g = GOALS.find((x) => x[0] === id); return CZNAME[id] ? [id, ...CZNAME[id]] : g; };
// kapitelFolge: Die Kapitel sind eine Geschichte und keine Jahreszeiten. Es geht weiter, sobald höchstens ein Ziel offen ist
const kapFolge = () => { const offen = CZCH.map(([, ids]) => ids.filter((id) => czGoal(id) && !st.goals[id]).length), i = offen.findIndex((n) => n > 1); return i >= 0 ? i : Math.max(0, offen.findIndex((n) => n > 0)); };
const czChapter = (d) => (REG.kapitelFolge ? kapFolge() : jahrlos() ? Math.min(3, Math.floor((d - 1) / 91.5)) : d < seas('winterEnde') || d >= seas('kapitelWinterVon') ? 3 : d < seas('fruehlingEnde') ? 0 : d < seas('sommerEnde') ? 1 : 2);
const czGoalLi = (id) => { const g = czGoal(id); if (!g) return ''; const [, t, ds] = g, hat = Object.values(HATGOAL).includes(id), ok = !!st.goals[id]; return '<li class="' + (ok ? 'yes' : '') + '" data-ziel="' + id + '"><i></i><div><b><button class="zielB" aria-expanded="' + (zielAuf === id) + '">' + t + '</button></b><span>' + ds + (hat ? (ok ? ' · neuer Hut' : ' · bringt einen neuen Hut') : '') + '</span>' + zielWie(id) + '</div></li>'; };
const czQuests = () => {
  const c = czChapter(st.day), [nm, rawIds] = CZCH[c], ids = rawIds.filter((id) => !!czGoal(id)), done = ids.filter((id) => st.goals[id]).length;
  let h = '<h3>Ziele: ' + nm + ' · ' + done + ' von ' + ids.length + '</h3>';
  if (done === ids.length) { const [, i2] = CZCH[(c + 1) % CZCH.length], rest = [...new Set(i2.concat(GOALS.map((g) => g[0])))].filter((id) => czGoal(id) && !st.goals[id] && !NZIELE.includes(id)).slice(0, 3); return h + '<div class="note">Alles geschafft!' + (rest.length ? ' Das wartet noch auf dich:' : '') + '</div><ul class="czQ">' + rest.map(czGoalLi).join('') + '</ul>'; }
  // offene zuerst, erledigte abgehakt darunter
  return h + '<ul class="czQ ch">' + ids.filter((id) => !st.goals[id]).concat(ids.filter((id) => st.goals[id])).map(czGoalLi).join('') + '</ul>';
};
// Sammlung im Cozy-Modus: Vorratskorb, Rezepte, Kapitel; Samentüten wie in der Planung dahinter
const czColl = () => {
  const hk = yearPick(), own = yearPick(true), ks = Object.keys(hk).filter((k) => hk[k] > 0.01).sort((a, b) => hk[b] - hk[a]), nr = Object.keys(st.rcp).length;
  let h = '<div class="kicker">' + kg(pickedKg()) + ' kg im Korb · ' + nr + ' von ' + RCP.length + ' Rezepten</div><h2 id="dlgT">Vorratskorb und Rezepte</h2>';
  h += ks.length ? '<div class="czPantry big">' + ks.map((k) => '<div><span>' + basketSVG(COL[k] || UIC.kulturStandard) + '</span><b>' + nmK(k) + '</b><small>' + kg(hk[k]) + ' kg' + (st.rec[k] ? ' · Rekord ' + kg(st.rec[k]) + ' kg' : '') + '</small></div>').join('') + '</div>' : '<div class="note">Noch leer. Tippe im Garten auf eine reife Pflanze oder nimm „Ernten“.</div>';
  h += glasZeile() + nutzZeile() + haltHinweis();
  h += '<h3>Rezepte</h3><div class="rcps">' + RCP.map(([id, nm, z]) => { const ok = !!st.rcp[id]; return '<div class="rcp' + (ok ? ' yes' : '') + '"><b>' + (ok ? nm : '???') + '</b><span>' + Object.entries(z).map(([k, q]) => '<em class="' + (zutatDa(own, k, q) || ok ? 'ok' : '') + '" style="--c:' + (COL[k] || UIC.kulturStandard) + '">' + nmK(k) + '</em>').join('') + '</span></div>'; }).join('') + '</div>';
  h += '<div class="note">Rezepte kommen mit der eigenen Ernte eines Jahres. Fehlt eine Zutat, steht das an der Samentüte.</div>';
  CZCH.forEach(([nm, rawIds]) => { const ids = rawIds.filter((id) => !!czGoal(id)); if (ids.length) h += '<h3>' + nm + '</h3><ul class="czQ ch">' + ids.map(czGoalLi).join('') + '</ul>'; });
  h += nutzQuests();
  h += '<div class="btnrow"><button class="btn ghost" id="collAll">Samensammlung und alle Ziele</button></div>';
  modal(h, (el) => { el.querySelector('#collAll').onclick = () => collAll(); });
};

// ---------- Während du weg warst: die Nachbarin erntet, was sonst verdorben wäre ----------
const nbPick = (d0, d1) => {
  const got = {}, pickable = (b, k, d) => b.cells.some((c) => c.plan.some((p) => p.k === k && d >= p.a && d <= endOf(p) + 5));
  for (let d = Math.max(NSTART, d0 + 1); d <= d1; d++) BEDS.forEach((b) => ripeIn(b, d).forEach(([k]) => {
    if (pickable(b, k, d1)) return; const n0 = st.pick.length;
    if (CMD.harvest(b.id, k, d, true)) st.pick.slice(n0).forEach((p) => { got[p.k] = (got[p.k] || 0) + p.kg; });
  }));
  // Obst, dessen Pflückzeit vorbei ist
  for (let d = Math.max(NSTART, d0 + 1); d <= d1; d++) GARD.trees.forEach((t) => { if (!ripeTree(t, d).length || ripeTree(t, d1).length) return; const n0 = st.pick.length; if (CMD.harvest(t.id, null, d, true)) st.pick.slice(n0).forEach((p) => { got[p.k] = (got[p.k] || 0) + p.kg; }); });
  if (Object.keys(got).length) { refresh(true); save(); }
  return got;
};
// ---------- Rundgang: alle kleinen Pflichten auf einmal ----------
// Jeder Handgriff läuft über denselben Weg wie sein eigener Knopf (czRun → CMD); die Figur zeigt danach die Stationen nacheinander.
// Ausgelassen wird, was eine Entscheidung braucht: säen, Bäume schneiden oder veredeln, reine Hinweise.
// Mit Figur (Gärtnern, Mithilfe) bleiben auch Ernten und geplante Saaten beim Spieler (E30); dafür mäht der Rundgang die hohe Wiese mit.
const rgIcon = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M5 19c3-1 4-5 7-5s3 3 7 2" stroke="' + UIC.ertragMit + '" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-dasharray="1 3.4"/><circle cx="5" cy="19" r="2.4" fill="' + UIC.ertragMit + '"/><path d="M19 4l1.6 3.4L24 8l-2.6 2.4.7 3.6L19 12.3 15.9 14l.7-3.6L14 8l3.4-.6z" fill="' + UIC.stern + '"/></svg>';
const rgList = (d) => czTasksAll(d).filter((t) => t.act !== 'follow' && !t.gut && !(t.act && /^T:(cut|graft|reiser)/.test(t.act)) && !(isCozy() && (/^harvest/.test(t.act || '') || t.saat)));
const rgMaeht = () => isCozy() && !!mowCard();
let rgQ = [], rgMow = false;
ACT.czRund = () => {
  const d = Math.floor(st.day), list = rgList(d), mow = rgMaeht(); if (!list.length && !mow) return;
  figRec = []; let n = 0; const n0 = list.length;
  // manche Aufgaben rücken erst nach, wenn andere erledigt sind: bis zu drei Durchgänge
  try { const done = new Set(); let l = list; for (let pass = 0; pass < 3 && l.length; pass++) { l.forEach((t) => { done.add(t.key); czRun(t); n++; }); l = rgList(d).filter((t) => !done.has(t.key)); } } finally { const an = figRec; figRec = null;
    // gleiche Stelle nur einmal, höchstens sechs Stationen; Werkzeuge holt sie trotzdem
    const seen = new Set(); rgQ = an.filter((a) => { const k = a[0] ? Math.round(a[0].x * 2) + ',' + Math.round(a[0].z * 2) : '-'; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 6); }
  rgMow = mow; // gemäht wird zum Schluss
  toast('Rundgang: ' + (n ? n + (n === 1 ? ' Handgriff' : ' Handgriffe') + ' erledigt' + (n > n0 ? ', ' + (n - n0) + (n - n0 === 1 ? ' kam' : ' kamen') + ' unterwegs dazu' : '') : '') + (mow ? (n ? ', zum Schluss' : 'Jetzt') + ' wird gemäht' : '') + '.', null, null, 7000, true); // vor den Ziel- und Rezept-Meldungen, die der Rundgang auslöst
  refresh(true);
};
const rgTick = () => { if ((!rgQ.length && !rgMow) || FIG.path.length || FIG.act || FIG.queue || !isCozy()) return; if (rgQ.length) vonSelbst(() => figDo(...rgQ.shift())); /* ein weiterer Schritt ist kein neuer Auftrag: die Kamera bleibt, wo man sie hingeschoben hat */ else { rgMow = false; if (rgMaeht()) startMow(); } };
// ---------- Wunschgemüse: drei Wünsche fürs Jahr, Erinnerung zur Säzeit, Feier bei der ersten Ernte ----------
const WISHK = kat('WISHK', ['T', 'S', 'C', 'K', 'B', 'P', 'Q', 'Z', 'L', 'E', 'F', 'b', 'U', 'Y', 'D', 'N', 'A', 'H', 'V', 'I']);
const wishOn = () => st.wish && st.wish.y === st.year ? st.wish : null;
const wPlanned = (k) => cells.some((c) => c.plan.some((p) => p.k === k));
// noch zu säen: gewünscht, nicht im Plan und die Säzeit läuft
const wishDue = (d) => { const w = wishOn(); return w ? w.k.filter((k) => !wPlanned(k) && d >= WIN[k][0] - 3 && d <= WIN[k][1]) : []; };
const wishCard = (d) => {
  if (d > seas('fuehrungBis')) return '';
  const w = wishOn();
  if (!w) return '<div class="czCard wish"><span class="czIco">' + basketSVG(UIC.wunschKorb) + '</span><p>Was möchtest du dieses Jahr ernten?<small>Such dir bis zu drei Wunschgemüse aus. Ich erinnere dich, wenn Säzeit ist.</small></p><button class="czGo" data-act="czWish">Wünschen</button></div>';
  const due = wishDue(d)[0];
  return due ? '<div class="czCard wish"><span class="czIco">' + moodSVG('young', 34) + '</span><p>Dein Wunsch: ' + esc(nmK(due)) + '<small>Jetzt ist ' + (SOWN[due] ? 'Säzeit' : 'Pflanzzeit') + '. Ich suche dir ein gutes freies Feld.</small></p><button class="czGo" data-act="czWishGo" data-ch="' + due + '">' + (SOWN[due] ? 'Säen' : 'Pflanzen') + '</button></div>' : '';
};
const wishLine = () => { const w = wishOn(); return w && w.k.length ? '<div class="note czWishL">Deine Wünsche: ' + w.k.map((k) => esc(nmK(k)) + (w.got.includes(k) ? ' ✓' : '')).join(', ') + '</div>' : ''; };
ACT.czWish = () => {
  const d = Math.floor(st.day), w = wishOn(), sel = new Set(w ? w.k : []);
  const list = WISHK.filter((k) => WIN[k] && (WIN[k][1] >= d || wPlanned(k)));
  const html = () => '<div class="kicker">Gartenjahr ' + jahrT(st.year) + '</div><h2 id="dlgT">Deine Wunschgemüse</h2><div class="note">Such dir bis zu drei aus. Pflanzen musst du jetzt noch nichts: Zur Säzeit erinnere ich dich, und die erste Ernte feiern wir.</div><div class="wishes">'
    + list.map((k) => '<button class="wishB" data-w="' + k + '" aria-pressed="' + sel.has(k) + '" style="--c:' + (COL[k] || UIC.kulturStandard) + '"><i></i><b>' + nmK(k) + '</b><small>' + (cells.some((c) => { const p = phaseOf(c, d); return p && p.k === k; }) ? 'wächst schon' : wPlanned(k) ? 'schon vorgemerkt' : (SOWN[k] ? 'säen' : 'pflanzen') + ' ' + fmt(Math.max(d, WIN[k][0])) + '–' + fmt(WIN[k][1])) + '</small></button>').join('') + '</div><div class="btnrow"><button class="btn" data-x="close">Fertig</button></div>';
  const bind = (el) => el.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { const k = b.dataset.w; if (sel.has(k)) sel.delete(k); else if (sel.size < 3) sel.add(k); else return; b.setAttribute('aria-pressed', sel.has(k)); }; });
  modal(html(), bind, () => { if (!sel.size) return; st.wish = { y: st.year, k: [...sel], got: w ? w.got.filter((k) => sel.has(k)) : [] }; save(); renderPanel(); });
};
// ein freies Feld ohne Fruchtfolge-Konflikt suchen, sonst irgendein freies
const rotFree = (x, d, not) => { let any = null; for (const b of BEDS) { if (b === not) continue; for (const c of b.cells) { if (!czFree(c, d)) continue; if (!rotOf(c, x, st.year)[1]) return c; if (!any) any = c; } } return not ? null : any; };
let czWant = null;
ACT.czWishGo = (el) => { const d = Math.floor(st.day), k = el.dataset.ch, c = rotFree(k, d); if (!c) { say(sayV('no_free_bed') || 'Gerade ist kein Feld frei. Räum ein Beet ab oder warte auf die nächste Ernte.'); return; } czWant = k; czPick = true; czAll = true; focusBed(c.b.n, c.k); renderPanel(); };
ACT.czGoAlt = (el) => { st.brush = null; updBrushBar(); czWant = el.dataset.ch; czPick = true; czAll = true; focusBed(+el.dataset.b, +el.dataset.k); renderPanel(); };
// Selbst angelegt: Im ersten Jahr sind viele Felder leer. Eine Karte zeigt, was jetzt gesät werden kann, und Vorspulen hält an, wenn eine Säzeit beginnt.
const selbstJahr = () => Array.isArray(st.t0) && st.t0[0] === st.year && st.t0[1] === 80;
const leereFelder = (d) => cells.filter((c) => czFree(c, d) && !c.plan.some((p) => p.a > d)).length;
const saatJetzt = (d) => WISHK.filter((k) => WIN[k] && CROP[k] && d >= WIN[k][0] && d <= WIN[k][1] - 3 && !wPlanned(k));
const saatKarte = (d) => {
  const fd = Math.floor(d); if (!selbstJahr() || (st.tut != null && !st.tut.fr.includes('wuenschen')) || fd > seas('fuehrungBis') || wishDue(fd).length) return '';
  const n = leereFelder(fd), L = n >= 3 ? saatJetzt(fd) : []; if (!L.length) return '';
  return '<div class="czCard wish"><span class="czIco">' + moodSVG('young', 34) + '</span><p>Noch ' + n + ' Felder frei<small>Jetzt passen ' + esc(listK(L.slice(0, 3).map(nmK))) + '.</small></p><button class="czGo" data-act="czWishGo" data-ch="' + L[0] + '">Säen</button></div>';
};
let saatHaltD = 0;
const saatHalt = (d) => {
  if (!selbstJahr() || leereFelder(d) < 4 || (saatHaltD && d - saatHaltD < 10 && d > saatHaltD)) return '';
  const k = WISHK.find((x) => WIN[x] && CROP[x] && WIN[x][0] === d && !wPlanned(x)); if (!k) return '';
  saatHaltD = d; return 'Jetzt beginnt die ' + (SOWN[k] ? 'Säzeit' : 'Pflanzzeit') + ' für ' + nmK(k) + '. ' + leereFelder(d) + ' Felder sind noch frei.';
};
const czWishDay = (d) => {
  const w = wishOn(); if (!w) return;
  w.k.forEach((k) => {
    if (wPlanned(k) || !WIN[k]) return;
    if (d === WIN[k][0]) { const t = (SOWN[k] ? 'Säzeit' : 'Pflanzzeit') + ' für deinen Wunsch: ' + nmK(k) + '.'; if (czSkip) czSkipStop(t); else toast(t); }
    if (d === WIN[k][1] + 1) toast('Für ' + nmK(k) + ' ist die Säzeit vorbei. Vielleicht nächstes Jahr früher.');
  });
};
const wishHarvest = (got) => {
  const w = wishOn(); if (!w) return;
  Object.keys(got).forEach((k) => { if (w.k.includes(k) && !w.got.includes(k)) { w.got.push(k); goal('wunsch'); setTimeout(() => toast('Wunsch erfüllt: ' + nmK(k) + ' aus dem eigenen Garten!'), 900); } });
};

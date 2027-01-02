// ---------- Cozy: Einstieg, Werkzeuge im Garten, Ernte, Rezepte, Kapitel-Ziele ----------
// Alles hier ist Darstellung. Was im Modell wirkt, läuft über CMD, genau wie in der Planung.
const MOEBS = STYLE.g('moebel'); // Farben im Stil (00i-papier-gruppen.js)

// ---------- Figur: zufällig zum Start, anpassen später ----------
const chrRandom = (name, keepDef, R = REG) => {
  const pick = (a) => a[Math.floor(Math.random() * a.length)], rnd = (k) => Math.floor(Math.random() * CHR[k].length);
  const o = { name: name || CHR0.name, skin: rnd('skin'), hair: rnd('hair'), hairC: rnd('hairC'), beard: (name || CHR0.name) === CHR0.name ? 'keiner' : pick(['keiner', 'keiner', 'keiner', ...CHR.beard]), glasses: pick(['keine', 'keine', 'keine', ...zeitKleid('glasses', CHR.glasses, R)]), top: rnd('top'), topArt: pick(zeitKleid('topArt', ['tee', 'hemd', 'pulli', 'jacke'], R)), over: pick(['keins', 'keins', ...zeitKleid('over', chrOverNow(), R)]), overC: rnd('overC'), face: pick(CHR.face), pattern: pick(zeitKleid('pattern', ['uni', 'uni', 'streifen', 'karo'], R)), pants: pick(zeitKleid('pants', ['hose', 'latz', 'shorts', 'rock'], R)), pantsC: rnd('pantsC'), boots: rnd('boots'), hat: pick(zeitKleid('hat', CHR.hat, R).filter((x) => !hatLocked(x))), extra: pick(zeitKleid('extra', ['keins', 'keins', 'keins', 'halstuch', 'guertel'], R)), ...(Math.random() < 0.2 ? { freckles: true } : {}), ...(Math.random() < 0.3 ? { wangen: false } : {}) };
  if (!gabEs('bootArt:stiefel', R)) o.bootArt = 'sandale';
  overKontrast(o);
  if (keepDef && R && R.chr) {
    const P = R.chr.pool;
    if (P) {
      const nm = name || CHR0.name;
      const isM = Array.isArray(P.m) && P.m.includes(nm);
      const isNB = Array.isArray(P.nb) && P.nb.includes(nm);
      const isF = (Array.isArray(P.f) && P.f.includes(nm)) || (Array.isArray(P.m) && !isM && !isNB);
      const from = (k, pool, ok) => {
        if (!Array.isArray(pool) || !pool.length) return;
        let L = ok ? pool.filter(ok) : pool;
        if (!L.length) return;
        o[k] = pick(L);
      };
      ['skin', 'hair', 'hairC', 'top', 'overC', 'pantsC', 'boots'].forEach((k) => from(k, isM && P['m' + k[0].toUpperCase() + k.slice(1)] || isNB && P['nb' + k[0].toUpperCase() + k.slice(1)] || P[k]));
      ['topArt', 'over', 'pattern', 'pants', 'bootArt', 'extra', 'beard', 'glasses'].forEach((k) => {
        const raw = isM && P['m' + k[0].toUpperCase() + k.slice(1)] || isNB && P['nb' + k[0].toUpperCase() + k.slice(1)] || P[k];
        if (!Array.isArray(raw) || !raw.length) return;
        const allowed = k === 'beard' ? CHR.beard : k === 'glasses' ? zeitKleid('glasses', CHR.glasses, R) : zeitKleid(k, CHR[k], R);
        from(k, raw, (x) => allowed.includes(x) && (k !== 'over' || chrOverNow().includes(x)));
      });
      const hRaw = isM && P.mHat || isNB && P.nbHat || P.hat;
      if (Array.isArray(hRaw) && hRaw.length) from('hat', hRaw, (x) => zeitKleid('hat', chrHatsNow(R), R).includes(x) && !hatLocked(x));
      if (isM) {
        if (Array.isArray(P.mBeard)) from('beard', P.mBeard, (x) => CHR.beard.includes(x));
        else if (!Array.isArray(P.beard)) o.beard = pick(['keiner', 'keiner', 'keiner', ...CHR.beard]);
        if (!Array.isArray(P.mPants) && o.pants === 'rock' && Array.isArray(P.pants) && P.pants.some((p) => p !== 'rock')) from('pants', P.pants, (x) => x !== 'rock' && zeitKleid('pants', CHR.pants, R).includes(x));
      } else if (isF) {
        o.beard = 'keiner';
      } else if (isNB) {
        o.beard = Array.isArray(P.nbBeard) ? pick(P.nbBeard.filter((x) => CHR.beard.includes(x))) || 'keiner' : 'keiner';
      }
      overKontrast(o);
    } else if (R.chr.def) {
      Object.assign(o, { over: 'keins' }, R.chr.def);
    }
  }
  return o;
};

// ---------- Begriffe: beim ersten Auftauchen kurz erklärt ----------
const GLOSS = [
  ['geiz', /ausgeiz|geiztrieb/i, 'Ausgeizen: die kleinen Seitentriebe in den Blattachseln ausbrechen. Bei Tomaten geht die Kraft dann in die Früchte, Gurken trocknen unten schneller ab.'],
  ['koenig', /königsblüte/i, 'Königsblüte: die allererste Blüte der Paprika, genau in der Gabel des Stängels. Ohne sie wächst die Pflanze kräftiger und trägt danach mehr.'],
  ['komp', /kompost/i, 'Kompost: verrottete Pflanzenreste aus dem Komposthaufen. Er bringt Nährstoffe, vor allem Stickstoff, in den Boden.'],
  ['vlies', /vlies|frost/i, VLIES + ': ' + (VLIES === 'Vlies' ? 'ein dünnes, helles Tuch' : 'eine Matte aus Schilfrohr') + ' über den Pflanzen. Es hält ein paar Grad Frost ab.'],
  ['fenster', new RegExp(ANZ.n, 'i'), ANZ.n + ': ' + (ANZ.t || 'Manche Pflanzen zieht man drinnen vor, weil es draußen noch zu kalt ist. Später kommen sie ins Beet.')],
  ['nach', /platz frei|folgekultur|nachkultur/i, 'Nachkultur: Wird ein Feld früh frei, passt oft noch etwas Schnelles hinein, zum Beispiel Salat oder Feldsalat.'],
  ['haeufel', /anhäufel/i, 'Anhäufeln: Erde um die Stängel ziehen. Kartoffeln bilden dann mehr Knollen, und die bleiben im Dunkeln.'],
  ['laub', /laubhaufen/i, 'Laubhaufen: ein Unterschlupf für Igel. Die fressen nachts Schnecken.'],
  ['duenn', /ausdünn|trägt zu viel/i, 'Ausdünnen: Hängen zu viele Früchte am Baum, bleiben alle klein, und im nächsten Jahr trägt er kaum. Ein Teil kommt deshalb früh ab.'],
  ['wickler', /gürtel|wickler/i, 'Gürtel gegen Raupen: Die Raupen des Apfelwicklers suchen am Stamm ein Versteck zum Verpuppen. In der Wellpappe fängt man sie.'],
  ['krank', /kranke blätter|krautfäule/i, 'Krautfäule: ein Pilz, der bei nassem Wetter Tomaten und Kartoffeln befällt. Kranke Blätter früh abzupfen bremst ihn.'],
  ['mumien', /mumien|faule früchte/i, 'Fruchtmumien: eingetrocknete, faule Früchte am Baum. Aus ihnen kommt im Frühjahr der Pilz zurück.'],
  ['leim', /leimring|ameisen/i, 'Leimring: ein Klebeband um den Stamm. Ameisen kommen nicht mehr hoch und können die Läuse nicht mehr gegen Marienkäfer verteidigen.'],
  ['schutt', /schutt/i, 'Schutt: Reste eines abgerissenen Hauses. Ganze Ziegel und Bretter kommen zur Seite, daraus werden Beetkanten.'],
  REG.wind ? ['wind', new RegExp(REG.wind.n, 'i'), REG.wind.t] : null,
  ['laeuse', /läuse/i, 'Blattläuse: Ein Wasserstrahl spült sie ab. Marienkäfer und Meisen fressen sie auch.']
].filter(Boolean);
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

// ---------- Gießkanne und Kompost: an Tonne oder Haufen gewählt, dann ein Beet antippen ----------
let toolArm = null;
const toolUse = (t, b) => {
  const d = today();
  if (!b) { toast('Das war kein Beet.'); return false; }
  if (t === 'harvest') { if (!ripeIn(b, d).length) { toast('In ' + beetQ(b.id) + ' ist gerade nichts reif.'); return false; } return !!czPickShow(b); }
  if (!bedKann(b, t)) { toast(bedFeld(b, 'boden') || 'Das geht an diesem Beet nicht.'); return false; }
  if (hasAct(t, b.id, d)) { toast(t === 'water' ? beetQ(b.id) + ' ist heute schon gegossen.' : 'In ' + beetQ(b.id) + ' liegt schon frischer Kompost.'); return false; }
  if (t === 'comp' && heapLeft(d) < compNeed(b)) { say(sayV('comp_empty') || DW.leerS); return false; }
  CMD.act(t, b.id); figDo(bedSpot(b), POSE[t], LINE[t], FX[t], t); return true;
};
// Beet wählen (Spieletest 2, Punkt 53): Was geht, bleibt kräftig, alles andere verblasst (selTarget). Ein Tipp daneben ändert nichts, beendet wird mit „Abbrechen“.
const toolGeht = (t, b) => t === 'harvest' ? ripeIn(b, today()).length > 0 : bedKann(b, t) && !hasAct(t, b.id, today()) && !(t === 'comp' && heapLeft(today()) < compNeed(b));
const toolSetz = (t) => {
  if (t && !BEDS.some((b) => toolGeht(t, b))) { toolArm = null; if (t === 'harvest') toast('Gerade ist in keinem Beet etwas reif.'); else if (BEDS.length === 1) toolUse(t, BEDS[0]); else if (t === 'comp' && heapLeft(today()) < Math.min(...BEDS.map(compNeed))) toolUse(t, BEDS.find((b) => bedKann(b, t)) || BEDS[0]); else toast(t === 'water' ? 'Alle Beete sind heute schon gegossen.' : DW.alle); return; }
  if (t && treePlace) treePlaceEnd(); if (t && st.lvl !== 'garden') goGarden();
  toolArm = t || null; toolZug = null; document.body.classList.toggle('beetwahl', !!toolArm); const el = $('#placeBar'); if (!treePlace) el.style.display = toolArm ? 'flex' : 'none'; $('#placeAlle').hidden = !toolArm; $('#placeOff').textContent = toolArm ? 'Fertig' : 'Abbrechen';
  if (toolArm) { $('#placeDreh').hidden = $('#placeGo').hidden = true; toolSatz(); bubble.hidden = true; } applyCam();
};
// Über mehrere Beete ziehen (Spieletest 7, Punkt 95): Jedes berührte kommt dazu, beim Loslassen wird gearbeitet. Das Werkzeug bleibt in der Hand bis „Fertig“.
let toolZug = null; // { id, bs, x, y }
const toolSatz = () => {
  const n = toolZug ? toolZug.bs.length : 0, l = n ? toolZug.bs.reduce((s, b) => s + compNeed(b), 0) : 0, da = Math.floor(heapLeft(today()));
  const lbl = toolArm === 'harvest' ? 'Ernten' : toolArm === 'water' ? 'Gießen' : 'Düngen';
  const sub = toolArm === 'harvest' ? 'Reife Beete antippen oder darüberziehen' : 'Beete antippen oder darüberziehen';
  $('#placeT').innerHTML = n ? (n === 1 ? 'Ein Beet' : n + ' Beete') + (toolArm === 'comp' ? '<small>' + Math.round(l) + ' von ' + da + ' l</small>' : '') : lbl + '<small>' + sub + '</small>';
};
// Passt das Beet noch dazu? Kompost reicht nur für das, was im Haufen liegt
const toolDazu = (bs, b) => { if (!b || bs.includes(b) || !toolGeht(toolArm, b) || (toolArm === 'comp' && bs.concat(b).reduce((s, q) => s + compNeed(q), 0) > heapLeft(today()))) return false; bs.push(b); return true; };
const zugAn = (e) => { if (!toolArm || !isCozy() || st.lvl !== 'garden' || ptrs.size || toolZug || e.button === 2 || e.shiftKey) return false; toolZug = { id: e.pointerId, bs: [], x: e.offsetX, y: e.offsetY }; zugWeiter(e); return true; };
const zugWeiter = (e) => { if (!toolZug || e.pointerId !== toolZug.id) return false; const { x, y } = toolZug, dx = e.offsetX - x, dy = e.offsetY - y, n = Math.max(1, Math.min(16, Math.ceil(Math.hypot(dx, dy) / 14))); let neu = false; // auch, was ein schneller Wisch überspringt
  for (let i = 1; i <= n; i++) { const c = pick(x + dx * i / n, y + dy * i / n); if (c && toolDazu(toolZug.bs, c.b)) neu = true; } toolZug.x = e.offsetX; toolZug.y = e.offsetY; if (neu) { toolSatz(); applyCam(); } return true; };
// Ein zweiter Finger heißt: den Garten verschieben oder zoomen, nicht auswählen
const zugZwei = () => { if (!toolZug) return; ptrs.set(toolZug.id, { x: toolZug.x, y: toolZug.y }); toolZug = null; toolSatz(); applyCam(); };
const zugEnde = (e) => { if (!toolZug || e.pointerId !== toolZug.id) return false; const bs = toolZug.bs; toolZug = null; if (bs.length) toolViele(bs); else { const c = pick(e.offsetX, e.offsetY); toolUse(toolArm, c && c.b); toolSatz(); applyCam(); } return true; };
const toolViele = (bs) => {
  const t = toolArm;
  if (t === 'harvest') {
    let tot = 0, n = 0; bs.forEach((b) => { const g = czPickShow(b); if (g) { tot += g; n++; } });
    if (n > 1) toast(n + ' Beete geerntet (' + kg(tot) + ' kg)');
    if (BEDS.some((b) => toolGeht(t, b))) { toolSatz(); applyCam(); } else toolSetz(null);
    return;
  }
  const n = CMD.actAlle(t, bs.map((b) => b.id)); if (!n) return; figReihe(bs.map((b) => [bedSpot(b), POSE[t], LINE[t], FX[t], t]));
  undoToast((n === 1 ? beetN(bs[0]) : n + ' Beete') + (t === 'water' ? ' gegossen' : ' gedüngt')); if (BEDS.some((b) => toolGeht(t, b))) { toolSatz(); applyCam(); } else toolSetz(null);
};
CMD.actAlle = (t, ids) => { const d = today(), L = ids.filter((id) => beetGeht(id, t) && !hasAct(t, id, d)); if (!L.length) return 0; pushUndo(); L.forEach((b) => ACTS.push(Object.assign({ t, b, d, y: st.year }, t === 'water' ? { mm: 10 } : {}))); resim(); workGoal(); return L.length; };
// Die Figur geht die Beete nacheinander ab
let figNach = [];
const figReihe = (L) => { figNach = L.slice(1); figDo(...L[0]); if (figNach.length) setTimeout(figNaechst, 300); };
const figNaechst = () => { if (!figNach.length) return; if (st.speed >= 1 || !isCozy()) { figNach = []; return; } if (FIG.path.length || FIG.queue || FIG.act) { setTimeout(figNaechst, 300); return; } figDo(...figNach.shift()); setTimeout(figNaechst, 300); };
// „Alle, die es brauchen“: die mit dem größten Mangel zuerst, solange der Vorrat reicht
const toolAlle = () => {
  const t = toolArm;
  if (t === 'harvest') { const bs = BEDS.filter((b) => toolGeht(t, b)); if (!bs.length) { toast('Gerade ist in keinem Beet etwas reif.'); return; } toolViele(bs); return; }
  const d = today(), not = (b) => Math.min(...b.cells.map((c) => { const p = phaseOf(c, d); return !p ? 1 : t === 'water' ? wstressAt(c, d, 3) : YLD[p.k] && !LEGUM[p.k] ? nNeed(c, d) : 1; })), L = BEDS.filter((b) => toolGeht(t, b) && not(b) < 0.9).sort((p, q) => not(p) - not(q)), bs = []; L.forEach((b) => toolDazu(bs, b));
  if (!bs.length) { toast(t === 'water' ? 'Gerade hat kein Beet Durst.' : 'Gerade braucht kein Beet Dünger.'); return; } toolViele(bs);
  if (bs.length < L.length) toast('Der Kompost reicht für ' + bs.length + ' von ' + L.length + ' Beeten.');
};
// Antippen am Beetschild mit gewähltem Werkzeug
const toolTap = (c) => { if (!toolArm) return false; const bs = []; if (c && toolDazu(bs, c.b)) toolViele(bs); else toolUse(toolArm, c && c.b); return true; };
ACT.ernteWisch = () => toolSetz('harvest');

// ---------- Ernte: Früchte fliegen in den Korb, Rekorde, Kiste am Schuppen ----------
let korbKey = '';
const updKorb = () => { const k = st.pick.length + '|' + st.year; if (k === korbKey) return; korbKey = k; updCrate(); };
const flyFruit = (x, y, z, cols, n) => {
  const [sx, sy] = proj(x, y, z), ziel = $('#tBuecher'), kr = ziel.getBoundingClientRect(), sr = stageEl.getBoundingClientRect(), tx = kr.left - sr.left + kr.width / 2, ty = kr.top - sr.top + kr.height / 2;
  if (!kr.width || REDUCE || !isCozy() || sx < -40 || sx > vp.w + 40 || sy < -40 || sy > vp.h + 40) return;
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i'); el.className = 'fly'; el.style.background = cols[i % cols.length]; el.style.left = (sx + (Math.random() - 0.5) * 30) + 'px'; el.style.top = (sy + (Math.random() - 0.5) * 16) + 'px';
    stageEl.appendChild(el);
    const dx = tx - parseFloat(el.style.left), dy = ty - parseFloat(el.style.top), hop = -40 - Math.random() * 40;
    el.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: 'translate(calc(-50% + ' + dx * 0.3 + 'px),calc(-50% + ' + hop + 'px)) scale(1.15)', opacity: 1, offset: 0.35 }, { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(.7)', opacity: 1 }], { duration: 750 + i * 70, easing: 'cubic-bezier(.5,0,.6,1)', delay: i * 60 }).onfinish = () => { el.remove(); ziel.classList.remove('bump'); void ziel.offsetWidth; ziel.classList.add('bump'); };
  }
};
// kleines Glockenspiel, nur mit eingeschalteten Geräuschen
const pling = () => {
  if (!st.sound || !AC) return; const t0 = AC.currentTime;
  [784, 1047, 1319].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), t = t0 + i * 0.08; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.35); o.connect(g); g.connect(AMB); o.start(t); o.stop(t + 0.4); });
};
const bedPop = (b) => {
  if (!b || !b.cells || REDUCE || !isCozy()) return;
  const el = typeof lbls !== 'undefined' && lbls[b.n];
  if (el && el.animate) el.animate([{ transform: 'translate(-50%,-100%) scale(1)' }, { transform: 'translate(-50%,-112%) scale(1.12)' }, { transform: 'translate(-50%,-100%) scale(1)' }], { duration: 280, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
};
// Ernte einsammeln und zeigen: aus dem Beet oder von einer angetippten Pflanze
const czPickShow = (b, k, from) => {
  // b: Beet oder Obstbaum (Bäume pflückt die Figur von der Leiter)
  const isT = !b.cells, n0 = st.pick.length, r = ripeOf(b, today()).map(([x]) => x).filter((x) => !k || x === k), kg0 = CMD.harvest(b.id, k);
  if (!kg0) return 0;
  const got = {}; st.pick.slice(n0).forEach((p) => { got[p.k] = (got[p.k] || 0) + p.kg; });
  const pos = from || { x: b.x, z: b.z }, cols = Object.keys(got).map((x) => COL[x] || MOEBS.ballStandard);
  if (!isT) bedPop(b);
  flyFruit(pos.x, isT ? 1.4 : b.h + 0.15, pos.z, cols, Math.min(9, 3 + Math.round(kg0 * (isT ? 0.6 : 1.5)))); pling();
  figDo(from || (isT ? treeSpot(b) : bedSpot(b)), 'basket', pickSay(kg0, r), '<span class="fxB">' + basketSVG(cols[0], isT, Object.keys(got)[0]) + '</span>' + fxWort(Object.keys(got).length === 1 ? kg(kg0) + ' kg ' + nmK(Object.keys(got)[0]) : kg(kg0) + ' kg geerntet'), isT ? 'Tpick' : undefined);
  // Rekord: die größte Ernte einer Sorte auf einmal (erst ab der zweiten Ernte)
  wishHarvest(got);
  Object.entries(got).forEach(([x, v]) => { const pr = st.rec[x]; if (pr && pr >= 0.3 && v > pr + 0.1) toast('Rekord: ' + kg(v) + ' kg ' + nmK(x) + ' auf einmal!'); if (!pr || v > pr) st.rec[x] = +v.toFixed(2); });
  updKorb(); save();
  if (isCozy() && st.tut == null && !st.watch && !isT) ernteGrund(b, got);
  const firstK = Object.keys(got).find((x) => !ewSeen.has(st.year + '|' + x));
  if (isCozy() && st.tut == null && !st.watch && firstK) { ewSeen.add(st.year + '|' + firstK); ernteWahl(firstK, kg0); }
  return kg0;
};
const ewSeen = new Set(), egSeen = new Set(); let ewTimer = null, ewEl = null;
const ernteGrund = (b, got) => {
  if (!b || !b.cells) return;
  for (const k of Object.keys(got)) {
    const key = st.year + '|' + k; if (egSeen.has(key)) continue;
    let best = null;
    for (const c of b.cells) {
      const pi = c.plan.findIndex((p) => p.k === k && c.ys && c.ys[c.plan.indexOf(p)]);
      if (pi < 0) continue; const y = c.ys[pi]; if (!y) continue;
      const prev = typeof HIST !== 'undefined' && HIST[cellKey(c)] && HIST[cellKey(c)].find((e) => e[0] === st.year - 1);
      const nm = nmK(k);
      if (prev && /Hülsenfrüchte/.test(prev[1]) && !LEGUM[k]) { best = 'Gute ' + nm + ': hier standen letztes Jahr Hülsenfrüchte.'; break; }
      if (y.jf > 1.04) { best = 'Kräftige ' + nm + ': die Jauche hat geholfen.'; break; }
      if (y.gf > 1.04) { best = 'Frühe ' + nm + ': das Ausgeizen hat sich gelohnt.'; break; }
      if (y.he > 1.04) { best = 'Lange Ernte bei ' + nm + ': Schutz durch Glas oder Folie wirkt.'; break; }
      if (y.vy > 1.05) { best = 'Reiche ' + nm + ': diese Sorte passt gut hierher.'; break; }
      if (y.w < 0.82 && !best) best = 'Etwas kleinere ' + nm + ': bei Trockenheit öfter gießen.';
      else if (y.r < 0.88 && !best) best = 'Weniger ' + nm + ': diese Familie stand hier zuletzt schon.';
    }
    if (best) {
      egSeen.add(key);
      if (typeof JOUR !== 'undefined') JOUR.push({ t: 'note', y: st.year, d: today(), txt: best });
      setTimeout(() => toast(best, null, null, 6000), 1200);
      return;
    }
  }
};
const ewClose = () => { if (ewTimer) { clearTimeout(ewTimer); ewTimer = null; } if (ewEl) { ewEl.remove(); ewEl = null; } };
const ernteWahl = (k, kg0) => {
  ewClose();
  const opts = [];
  const hasCook = typeof RCP !== 'undefined' && RCP.find(([id, , ing]) => ing && ing[k] && st.rcp[id] && !rcpFehlt(id).length);
  const isErb = typeof erbTueten === 'function' && erbTueten(k).length > 0;
  const hi = isErb ? 'samen' : hasCook ? 'koch' : 'korb';
  opts.push(['korb', 'Korb', () => {}]);
  const echtesKochen = typeof tischDialog === 'function' && tischAn();
  if (hasCook) opts.push(['koch', echtesKochen ? 'Kochen' : 'Rezept ansehen', () => (echtesKochen ? tischDialog() : rezeptDialog(hasCook[0]))]);
  if (REG.haltbar && typeof haltDialog === 'function' && (REG.haltbar.sachen || []).some((s) => s.k === k)) opts.push(['halt', 'Haltbar', () => haltDialog(k)]);
  if (typeof sortenAn === 'function' && sortenAn() && typeof samDialog === 'function') opts.push(['samen', 'Samen', () => samDialog()]);
  if (opts.length < 2) return;
  ewEl = document.createElement('div'); ewEl.id = 'ernteWahl'; ewEl.setAttribute('role', 'status');
  ewEl.innerHTML = '<span><b>' + esc(nmK(k)) + '</b> (' + kg(kg0) + ' kg) · Standard: Korb</span><div class="ewB">' + opts.slice(0, 4).map(([id, lbl]) => '<button data-ew="' + id + '"' + (id === hi ? ' class="hi"' : '') + '>' + lbl + '</button>').join('') + '</div><i class="ewBar"></i>';
  document.body.appendChild(ewEl);
  ewEl.querySelectorAll('[data-ew]').forEach((b) => { b.onclick = () => { const f = opts.find(([id]) => id === b.dataset.ew); ewClose(); if (f) f[2](); }; });
  ewTimer = setTimeout(ewClose, 5000);
};
const czTapRipe = (c) => {
  const p = phaseOf(c, st.day); if (!p || moodOf(c, st.day).k !== 'ripe') return false;
  if (st.lvl !== 'garden' && c.b.n === st.bed) st.sel = c.k;
  return czPickShow(c.b, p.k, c) > 0;
};
// Kiste vor dem Schuppen: füllt sich mit dem, was im Korb ist
const crate = new THREE.Group(); crate.visible = false; propsG.add(crate);
gefaessBau(crate, gefaessArt());
const crateFruit = []; { const g = new THREE.SphereGeometry(0.055, 10, 8); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(g, lam(MOEBS.ball)); m.position.set(-0.15 + (i % 4) * 0.1, 0.1 + Math.floor(i / 8) * 0.07, -0.08 + (Math.floor(i / 4) % 2) * 0.13 + (i >= 8 ? 0.06 : 0)); if (['korb', 'sack'].includes(GEFAESS[gefaessArt()].form)) { m.position.multiplyScalar(0.72); m.position.y += 0.1; } m.visible = false; crate.add(m); crateFruit.push(m); } }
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
  updKorb(); rgTick(); tutTick(); fundTick(performance.now()); einmalTick(performance.now()); zeitAnst(); zeitFest();
};

// ---------- Rezepte: Geerntetes schaltet Rezeptkarten frei ----------
// [id, Name, Zutaten {Kultur: kg selbst geerntet in diesem Jahr}], je Region im Paket (`recipes`)
const RCP = REG.recipes || [];
Object.keys(st.rcp).forEach((id) => { if (!RCP.some((r) => r[0] === id)) delete st.rcp[id]; }); // ältere Spielstände kennen Rezepte, die es nicht mehr gibt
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
const czGoal = (id) => { const g = zielDa(id) && GOALS.find((x) => x[0] === id); return !g ? undefined : CZNAME[id] ? [id, ...CZNAME[id]] : g; };
// kapitelFolge: Die Kapitel sind eine Geschichte und keine Jahreszeiten. Es geht weiter, sobald höchstens ein Ziel offen ist
const kapFolge = () => { const offen = CZCH.map(([, ids]) => ids.filter((id) => czGoal(id) && !st.goals[id]).length), i = offen.findIndex((n) => n > 1); return i >= 0 ? i : Math.max(0, offen.findIndex((n) => n > 0)); };
const czChapter = (d) => (REG.kapitelFolge ? (REG.geschichte ? kapAuf() : kapFolge()) : jahrlos() ? Math.min(3, Math.floor((d - 1) / 91.5)) : d < seas('winterEnde') || d >= seas('kapitelWinterVon') ? 3 : d < seas('fruehlingEnde') ? 0 : d < seas('sommerEnde') ? 1 : 2);
const czGoalLi = (id) => { const g = czGoal(id); if (!g) return ''; const [, t, ds] = g, hat = Object.values(HATGOAL).includes(id), ok = !!st.goals[id]; return '<li class="' + (ok ? 'yes' : '') + '" data-ziel="' + id + '"><i></i><div><b><button class="zielB" aria-expanded="' + (zielAuf === id) + '">' + t + '</button></b><span>' + ds + (hat ? (ok ? ' · neuer Hut' : ' · bringt einen neuen Hut') : '') + '</span>' + zielWie(id) + '</div></li>'; };
const czQuests = () => {
  const c = czChapter(st.day), [nm, rawIds] = CZCH[c], ids = rawIds.filter((id) => !!czGoal(id)), done = ids.filter((id) => st.goals[id]).length;
  let h = (GESCH ? '<div class="czKopf">' : '') + '<h3>Ziele: ' + nm + ' · ' + done + ' von ' + ids.length + '</h3>' + (GESCH ? '<button class="btn ghost sm" data-act="gesch">Geschichte</button></div>' : '');
  if (done === ids.length) { const [, i2] = CZCH[(c + 1) % CZCH.length], rest = [...new Set(i2.concat(GOALS.map((g) => g[0])))].filter((id) => czGoal(id) && !st.goals[id] && !NZIELE.includes(id)).slice(0, 3); return h + '<div class="note">Alles geschafft!' + (rest.length ? ' Das wartet noch auf dich:' : '') + '</div><ul class="czQ">' + rest.map(czGoalLi).join('') + '</ul>'; }
  // offene zuerst, erledigte abgehakt darunter
  return h + '<ul class="czQ ch">' + ids.filter((id) => !st.goals[id]).concat(ids.filter((id) => st.goals[id])).map(czGoalLi).join('') + '</ul>';
};
// Sammlung im Cozy-Modus: Vorratskorb, Rezepte, Kapitel; Samentüten wie in der Planung dahinter
const czColl = () => {
  benutzt('rezepte');
  const hk = yearPick(), own = yearPick(true), ks = Object.keys(hk).filter((k) => hk[k] > 0.01).sort((a, b) => hk[b] - hk[a]), nr = Object.keys(st.rcp).length;
  let h = '<div class="kicker">' + kg(pickedKg()) + ' kg im Korb · ' + nr + ' von ' + RCP.length + ' Rezepten</div><h2 id="dlgT">Vorratskorb und Rezepte</h2>';
  h += ks.length ? '<div class="czPantry big">' + ks.map((k) => '<div><span>' + basketSVG(COL[k] || UIC.kulturStandard) + '</span><b>' + nmK(k) + '</b><small>' + kg(hk[k]) + ' kg</small>' + (st.rec[k] ? '<small>Rekord ' + kg(st.rec[k]) + ' kg</small>' : '') + '</div>').join('') + '</div>' : '<div class="note">Noch leer. Tippe im Garten auf eine reife Pflanze oder nimm „Ernten“.</div>';
  h += glasZeile() + nutzZeile() + haltHinweis();
  h += '<h3>Rezepte</h3><div class="rcps">' + RCP.map((r) => rcpKarte(own, r)).join('') + '</div>';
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
// ---------- Rundgang („Alles pflegen“): alle kleinen Pflichten auf einmal ----------
// Jeder Handgriff läuft über denselben Weg wie sein eigener Knopf (czRun → CMD); die Figur zeigt danach die Stationen nacheinander.
// Ausgelassen wird, was eine Entscheidung braucht: säen, Bäume schneiden oder veredeln, reine Hinweise.
// Mit Figur (Gärtnern, Mithilfe) bleiben auch Ernten und geplante Saaten beim Spieler (E30); dafür mäht der Rundgang die hohe Wiese mit.
const rgIcon = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M5 19c3-1 4-5 7-5s3 3 7 2" stroke="' + UIC.ertragMit + '" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-dasharray="1 3.4"/><circle cx="5" cy="19" r="2.4" fill="' + UIC.ertragMit + '"/><path d="M19 4l1.6 3.4L24 8l-2.6 2.4.7 3.6L19 12.3 15.9 14l.7-3.6L14 8l3.4-.6z" fill="' + UIC.stern + '"/></svg>';
// D8: Ökologische Gabelungen bleiben beim Spieler — die Runde entscheidet sie nie still im Hintergrund
const FORK_RE = /^(T:thin|duenn|cut|fleece|sam)/;
const rgList = (d) => czTasksAll(d).filter((t) => t.act !== 'follow' && t.act !== 'land' && !zweckAkt(t.act) && !t.gut && !FORK_RE.test(t.act || '') && !(t.act && /^T:(cut|graft|reiser)/.test(t.act)) && !(isCozy() && (/^harvest/.test(t.act || '') || t.saat)));
const rgKurz = (t) => (/^harvest/.test(t.act || '') ? listK(t.ks.slice(0, 2).map(nmK)) + ' ernten' : t.line); // so heißt die Aufgabe in der Meldung danach
const rgMaeht = () => isCozy() && !!mowCard();
let rgQ = [], rgTasks = [], rgMow = false, rgDone = 0;
ACT.czRund = () => {
  const d = Math.floor(st.day), list = rgList(d), mow = rgMaeht(); if (!list.length && !mow) return;
  rgQ = []; rgTasks = list.slice(0, 6); rgDone = 0; rgMow = mow;
  const bleibt = czTasksAll(d).filter((t) => !t.gut && !rgList(d).some((x) => x.key === t.key)).map(rgKurz);
  toast(list.length ? ('Runde gestartet (' + rgTasks.length + ' ' + (rgTasks.length === 1 ? 'Station' : 'Stationen') + ').' + (bleibt.length ? ' Für dich bleibt: ' + listK(bleibt.slice(0, 2)) + '.' : '')) : 'Jetzt wird gemäht.', () => { rgTasks = []; rgQ = []; rgMow = false; toast('Runde angehalten.'); }, 'Stopp', 5000, true);
  rgTick();
};
const rgTick = () => {
  if ((!rgTasks.length && !rgQ.length && !rgMow) || FIG.path.length || FIG.act || FIG.queue || !isCozy()) return;
  if (rgTasks.length) { const tk = rgTasks.shift(); vonSelbst(() => { figRec = []; try { czRun(tk); rgDone++; } finally { const an = figRec; figRec = null; if (an && an.length) figDo(...an[0]); } }); refresh(true); return; }
  if (rgQ.length) { vonSelbst(() => figDo(...rgQ.shift())); return; }
  rgMow = false; if (rgMaeht()) startMow(); else if (rgDone) { toast('Runde fertig: ' + rgDone + (rgDone === 1 ? ' Handgriff.' : ' Handgriffe.')); rgDone = 0; }
};
// D8: Sechs ehrliche Gabelungen ohne „falsche“ Antwort
const FORKS = {
  thin: ['Früchte ausdünnen', 'Weniger, aber größere Früchte — oder viele kleinere?', 'Ausdünnen', 'Weniger Stück, größer & süßer', 'Dranlassen', 'Mehr Gewicht, kleinere Früchte'],
  cut: ['Ausgeizen', 'Seitentriebe brechen für frühere Ernte — oder dichteres Laub?', 'Ausgeizen', 'Früher reif, mehr Luft', 'Wachsen lassen', 'Mehr Schatten & Blattwerk'],
  bolt: ['Salat ernten oder blühen lassen', 'Heute zarte Blätter oder bald Blüten? Blühen kann ein Feld, der Rest bleibt für die Küche.', 'Ernten', 'Heute frischer Salat im Korb', 'Ein Feld blühen lassen', 'Keine Ernte mehr auf diesem Feld, dafür Nahrung für Bienen und, wenn die Zeit reicht, eigene Samen'],
  fleece: ['Nachtfrost im Blick', 'Mit Vlies schützen für längere Saison — oder heute schon ernten?', 'Abdecken', 'Bleibt geschützt im Beet', 'Jetzt ernten', 'Sofort in den Korb'],
  mow: ['Wiese mähen', 'Kurz für Mulch und Wege — oder Wildblumen stehen lassen?', 'Mähen', 'Schnittgut & ordentliche Wege', 'Stehen lassen', 'Blüten & Insekten profitieren'],
  sam: ['Saatgut oder Ernte', 'Eine Pflanze für eigene Saat stehen lassen — oder alles essen?', 'Samen ziehen', 'Eigene Sorte für nächstes Jahr', 'Alles ernten', 'Volle Schüssel heute']
};
const bluLassen = (b) => {
  const d = today(), c = bluFeld(b, d); if (!c) { const q = b.cells.find((x) => { const p = phaseOf(x, d); return p && BLUEHT[p.k] && !p.blu; }); toast(q ? bluNein(q, d) : 'Hier steht kein reifer Salat.'); return; }
  const r = CMD.bluehen(c.k); if (!r) return; st.sel = c.k; /* das Feld zeigt, was jetzt geschieht */ figDo(c, 'kneel', '', heart);
  undoToast('Der Salat blüht ab etwa ' + fmt(r.ab) + ' und lockt Bienen und Schwebfliegen an.' + (r.reif ? ' Samen reift bis ' + fmt(r.reif) + '.' : '')); renderPanel();
};
const forkDialog = (kind, onA, onB) => {
  const F = FORKS[kind]; if (!F) return;
  modal('<div class="kicker">Deine Entscheidung</div><h2 id="dlgT">' + esc(F[0]) + '</h2><p class="note">' + esc(F[1]) + '</p><div class="tourPick"><button data-fk="a"><b>' + esc(F[2]) + '</b><span>' + esc(F[3]) + '</span></button><button data-fk="b"><b>' + esc(F[4]) + '</b><span>' + esc(F[5]) + '</span></button></div>', (el) => {
    const ba = el.querySelector('[data-fk=a]'), bb = el.querySelector('[data-fk=b]');
    if (ba) ba.onclick = () => { zuDlg(); if (onA) onA(); };
    if (bb) bb.onclick = () => { zuDlg(); if (onB) onB(); };
  });
};
ACT.fork = (el) => {
  const k = el && el.dataset ? el.dataset.k : '';
  const b = BEDS[st.bed];
  if (k === 'mow') forkDialog('mow', () => startMow(), () => toast('Die Wiese bleibt wild und blüht weiter.'));
  else if (k === 'bolt' && b) forkDialog('bolt', () => czPickShow(b, 'S'), () => bluLassen(b));
  else if (FORKS[k]) forkDialog(k);
};
// E45 #8 / D14: Ruhiger Winterabend am Tisch mit Abendlicht, Vorräten, Saatgut, Rückblick und Wünschen
ACT.winterAbend = () => {
  holdTime();
  const wasEve = typeof eveL !== 'undefined' && !!eveL;
  let keepEve = false;
  if (typeof eveSet === 'function') eveSet(true);
  const w = wishOn(), wTxt = w && w.k.length ? listK(w.k.map(nmK)) : 'noch keine gewählt';
  const gN = st.glas ? Object.values(st.glas).reduce((s, v) => s + (v || 0), 0) : 0;
  const sN = Object.keys(st.seeds || {}).length;
  let h = '<div class="kicker">' + jahrT(st.year) + '</div><h2 id="dlgT">Winterabend am Tisch</h2>';
  h += '<p class="note">Draußen ruht der Garten. Eine gute Zeit für Tee, ein Blick ins Vorratsregal und drei Wünsche für den nächsten Frühling.</p>';
  h += '<div class="act"><p><b>Wünsche fürs neue Jahr</b><br>' + esc(wTxt) + '</p><button class="btn ghost" id="waWish">Wünsche wählen</button></div>';
  if (REG.haltbar && typeof haltDialog === 'function') h += '<div class="act"><p><b>Vorräte & Eingemachtes</b><br>' + (gN ? gN + ' Gläser und Bündel im Regal' : 'Noch nichts eingemacht') + '</p><button class="btn ghost" id="waHalt">Ansehen</button></div>';
  h += '<div class="act"><p><b>Samensammlung</b><br>' + sN + ' Kulturen entdeckt</p><button class="btn ghost" id="waSam">' + (typeof sortenAn === 'function' && sortenAn() ? 'Samenkasten' : 'Sammlung') + '</button></div>';
  if (typeof jahrPaar === 'function') h += jahrPaar(st.year);
  h += '<div class="btnrow"><button class="btn" id="waSpring">Bis zum Frühling</button><button class="btn ghost" data-x="close">Noch etwas bleiben</button></div>';
  modal(h, (el) => {
    const bw = el.querySelector('#waWish'), bh = el.querySelector('#waHalt'), bs = el.querySelector('#waSam'), bsp = el.querySelector('#waSpring');
    if (bw) bw.onclick = () => { keepEve = true; zuDlg(); ACT.czWish(); };
    if (bh) bh.onclick = () => { keepEve = true; zuDlg(); haltDialog(); };
    if (bs) bs.onclick = () => { keepEve = true; zuDlg(); if (typeof sortenAn === 'function' && sortenAn() && typeof samDialog === 'function') samDialog(); else collAll(); };
    if (bsp) bsp.onclick = () => { keepEve = true; zuDlg(); if (typeof eveSet === 'function') eveSet(false); ACT.czYear(); };
  }, () => { if (!keepEve && typeof eveSet === 'function') eveSet(wasEve); });
};
// ---------- Wunschgemüse: drei Wünsche fürs Jahr, Erinnerung zur Säzeit, Feier bei der ersten Ernte ----------
const WISHK = kat('WISHK', ['T', 'S', 'C', 'K', 'B', 'P', 'Q', 'Z', 'L', 'E', 'F', 'b', 'U', 'Y', 'D', 'N', 'A', 'H', 'V', 'I']);
const wishOn = () => st.wish && st.wish.y === st.year ? st.wish : null;
const wPlanned = (k) => cells.some((c) => c.plan.some((p) => p.k === k));
// noch zu säen: gewünscht, nicht im Plan und die Säzeit läuft
const wishDue = (d) => { const w = wishOn(); return w ? w.k.filter((k) => !wPlanned(k) && d >= WIN[k][0] - 3 && d <= WIN[k][1]) : []; };
const wishCard = (d) => {
  if (d > seas('fuehrungBis')) return '';
  const w = wishOn();
  if (!w) return '<div class="czCard wish"><span class="czIco">' + basketSVG(UIC.wunschKorb) + '</span><p>Was möchtest du dieses Jahr ernten?<small>Such dir bis zu drei Wunschgemüse aus. Ich erinnere dich, wenn Säzeit ist.</small></p>' + tunKnopf('Wünschen', 'data-act="czWish"') + '</div>';
  const due = wishDue(d)[0];
  return due ? '<div class="czCard wish"><span class="czIco">' + moodSVG('young', 34) + '</span><p>Dein Wunsch: ' + esc(nmK(due)) + '<small>Jetzt ist ' + (SOWN[due] ? 'Säzeit' : 'Pflanzzeit') + '. Ich suche dir ein gutes freies Feld.</small></p>' + tunKnopf(SOWN[due] ? 'Säen' : 'Pflanzen', 'data-act="czWishGo" data-ch="' + due + '"') + '</div>' : '';
};
const wishLine = () => { const w = wishOn(); return w && w.k.length ? '<div class="note czWishL">Deine Wünsche: ' + w.k.map((k) => esc(nmK(k)) + (w.got.includes(k) ? ' ✓' : '')).join(', ') + '</div>' : ''; };
ACT.czWish = () => {
  const d = Math.floor(st.day), w = wishOn(), sel = new Set(w ? w.k : []);
  const list = WISHK.filter((k) => WIN[k] && (WIN[k][1] >= d || wPlanned(k)));
  const html = () => '<div class="kicker">Gartenjahr ' + jahrT(st.year) + '</div><h2 id="dlgT">Deine Wunschgemüse</h2><div class="note">Such dir bis zu drei aus. Pflanzen musst du jetzt noch nichts: Zur Säzeit erinnere ich dich, und die erste Ernte feiern wir.</div><div class="wishes">'
    + list.map((k) => '<button class="wishB" data-w="' + k + '" aria-pressed="' + sel.has(k) + '" style="--c:' + (COL[k] || UIC.kulturStandard) + '"><i></i><b>' + nmK(k) + '</b><small>' + (cells.some((c) => { const p = phaseOf(c, d); return p && p.k === k; }) ? 'wächst schon' : wPlanned(k) ? 'schon vorgemerkt' : (SOWN[k] ? 'säen' : 'pflanzen') + ' ' + fmt(Math.max(d, WIN[k][0])) + '–' + fmt(WIN[k][1])) + '</small></button>').join('') + '</div><div class="btnrow"><button class="btn" data-x="close">Fertig</button><button class="btn ghost" id="wishPlanAll">Im Garten verteilen</button></div>';
  const bind = (el) => {
    el.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { const k = b.dataset.w; if (sel.has(k)) sel.delete(k); else if (sel.size < 3) sel.add(k); else return; b.setAttribute('aria-pressed', sel.has(k)); }; });
    const pa = el.querySelector('#wishPlanAll');
    if (pa) pa.onclick = () => {
      if (!sel.size) { toast('Wähle zuerst mindestens ein Wunschgemüse aus.', null, null, undefined, true); return; }
      st.wish = { y: st.year, k: [...sel], got: w ? w.got.filter((k) => sel.has(k)) : [] };
      let n = 0;
      [...sel].forEach((k) => { if (WIN[k] && d >= WIN[k][0] - 3 && d <= WIN[k][1] && !wPlanned(k)) { const q = rotFree(k, d); if (q && CMD.plant(q.k, k, 'now')) n++; } });
      save(); zuDlg(); renderPanel();
      toast(n ? n + ' Wunschgemüse auf freie Felder verteilt.' : 'Gerade war kein passendes freies Feld frei oder alles ist schon gepflanzt.', null, null, undefined, true);
    };
  };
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
  return '<div class="czCard wish"><span class="czIco">' + moodSVG('young', 34) + '</span><p>Noch ' + n + ' Felder frei<small>Jetzt passen ' + esc(listK(L.slice(0, 3).map(nmK))) + '.</small></p>' + tunKnopf('Säen', 'data-act="czWishGo" data-ch="' + L[0] + '"') + '</div>';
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

// ---------- Leben im Garten: Gesten im Stand, Regenkleidung, Gedanken, Kamera folgt, Zuschauen ----------
// Alles reine Darstellung; nur im Zuschau-Modus erledigt die Figur Aufgaben, und zwar über dieselben Wege (czRun → CMD) wie ein Knopfdruck.
// Regen: an manchen Tagen holt die Figur den Schirm, an anderen zieht sie die Regenjacke an; bei Kälte trägt sie die Jacke ohnehin
const rainWear = () => { if (!isCozy() || drinnen(FIG.x, FIG.z)) return ''; const d = Math.floor(st.day), W = freiWx(); if (W.rain) return (d * 7919) % 5 < 3 ? 'schirm' : 'jacke'; return W.snow || WX.tmax[dI(d)] < 4 ? 'jacke' : ''; };
SAYS.jacke_an = ['Ich zieh mir die Regenjacke an.', 'Kapuze auf, los geht es.', 'Regenjacke, wo bist du?', 'Mit Jacke ist Regen gar nicht schlimm.', 'Schnell die Jacke holen.', 'Gegen Regen hilft nur die gelbe Jacke.'];
SAYS.jacke_kalt = ['Brr, ich hol mir die Jacke.', 'Ohne Jacke ist es zu frisch.', 'Jacke an, dann geht es.', 'Kalte Finger, warme Jacke.', 'Erst mal was Warmes anziehen.', 'Heute bleibt die Jacke an.'];
SAYS.jacke_aus = ['Die Jacke kann wieder in den Schuppen.', 'Ah, es ist wieder angenehm.', 'Jacke aus, Ärmel hoch.', 'So, das war genug Regen.', 'Wieder trocken, schön.', 'Die Sonne kommt raus.'];
const wpick = (c) => { const sum = c.reduce((s, x) => s + x[1], 0); let r = Math.random() * sum; for (const x of c) { r -= x[1]; if (r <= 0) return x[0]; } return c[0][0]; };
// Gesten im Stand: umschauen, mit dem Fuß scharren, strecken und gähnen, kurz aufs Handy schauen
// Buch, Notizblock, Werkzeug prüfen und Blick in die Ferne seit Etappe F4; was wann vorkommt, sagt REG.gesten
const IA = { look: 2600, scrape: 1500, stretch: 2000, phone: 3600, buch: 6400, notiz: 4200, werkzeug: 3200, ferne: 3400, rauch: 9000 };
// Rauchen (23): nur ein Bild, von Haus aus aus. Was es wann wo gab, sagt ZEIT; vor den Spaniern ein Rohr mit Tabak statt der Zigarette
const RAUCH = { zigarette: { n: 'Zigarette', tool: () => (REG.welt === 'mesoamerika' && REG.jahr < 1525 ? 'rohr' : 'zigarette') }, joint: { n: 'Joint', tool: () => 'joint' } };
const rauchWahl = () => ['aus'].concat(zeitListe('rauch:', Object.keys(RAUCH))), rauchAn = () => rauchWahl().indexOf(st.rauch) > 0;
const rauchN = () => (!rauchAn() ? 'aus' : RAUCH[st.rauch].tool() === 'rohr' ? 'Tabakrohr' : RAUCH[st.rauch].n);
ACT.rauch = () => { const L = rauchWahl(); st.rauch = L[(Math.max(0, L.indexOf(st.rauch)) + 1) % L.length]; if (rauchAn()) { FIG.ia = null; FIG.iaT = 0; } save(); ACT.sysMenu(); };
const GESTE0 = [{ k: 'look', p: 1 }, { k: 'scrape', p: 0.6 }, { k: 'stretch', p: 0.4 }];
// Wetter und Ort der Figur, danach die passenden Gesten [Art, Gewicht]; was getragen wird, sperrt Gesten mit den Händen
const gesteWo = () => (FIG.look && FIG.look.plan ? 'beet' : GARD.trees.some((T) => Math.hypot(T.x - FIG.x, T.z - FIG.z) < 1.6) ? 'baum' : Math.hypot(SHED.x - FIG.x, SHED.z - FIG.z) < SHED.w ? 'schuppen' : '');
const gestenJetzt = (std = new Date().getHours()) => {
  const tx = WX.tmax[dI(Math.floor(st.day))], nass = wxNow.rain > 0 || wxNow.snow > 0, wo = gesteWo(), wt = { regen: nass, trocken: !nass, heiss: !nass && tx > 26, kalt: tx < 5 };
  const frei = (g) => (!g.wetter || wt[g.wetter]) && (!g.ort || g.ort === wo) && (g.von == null || std >= g.von) && (g.bis == null || std < g.bis) && !(nass && (g.k === 'buch' || g.k === 'notiz')) && !(FIG.carry && !['look', 'scrape'].includes(g.k));
  const c = (REG.gesten || GESTE0).filter((g) => gabEs('geste:' + g.k) && frei(g)).map((g) => [g.k, g.p != null ? g.p : 1]); if (rauchAn() && !nass && !FIG.carry) c.push(['rauch', 1.2]); return c.length ? c : [['look', 1]];
};
const idleFrame = (t) => {
  const a = FIG.ia, el = t - a.t0; if (el > IA[a.k]) { FIG.ia = null; return null; }
  if (a.k === 'look') return ['look', el < 800 ? 0 : el < 1500 ? 2 : el < 2300 ? 1 : 3];
  if (a.k === 'scrape') return ['scrape', Math.floor(el / 125) % 4];
  if (a.k === 'stretch') return ['stretch', el < 1100 ? 0 : 1];
  if (a.k === 'rauch') { const q = el % 3000; return ['rauch', q < 900 ? 0 : q < 1700 ? 1 : q < 2300 ? 2 : 3]; }
  return [a.k, Math.floor(el / (a.k === 'buch' ? 1600 : a.k === 'notiz' ? 260 : 700)) % 2];
};
const toShed = (t, q, line) => { if (st.lvl !== 'garden') return false; // in der Beet-Ansicht nicht aus dem Bild laufen: gleich umziehen
  const at = toolSpot('x'); FIG.ia = null; if (walkTo(at.x, at.z)) { FIG.queue = q; if (line) say(line, 2600); return true; } return false; };
// wird aus figTick gerufen, wenn die Figur steht und nichts zu tun hat
const lifeFig = (t) => {
  if (!isCozy() || tourI >= 0) return;
  const w = rainWear();
  if (st.speed >= 1) { FIG.mow = null; FIG.ia = null; FIG.jacket = w !== ''; if (FIG.carry === 'schirm' || FIG.carry === 'maeher') FIG.carry = null; return; }
  // Mähen: erst den Mäher holen, dann Bahn für Bahn
  if (FIG.mow) {
    if (FIG.carry !== 'maeher') { if (!toShed(t, { fetch: 'maeher' }, sayV('tool_maeher'))) FIG.carry = 'maeher'; return; }
    if (st.lvl !== 'garden') return; // im Beet: Pause, im Garten geht es weiter
    if (FIG.mow.length) { const [x, z] = FIG.mow.shift(); walkTo(x, z); return; }
    const g = FIG.mowFix < 40 ? mowNext() : null; // Reste nachmähen
    if (g != null) { FIG.mowFix++; const [x, z] = gPos(g); if (!walkTo(x, z) || Math.hypot(x - FIG.x, z - FIG.z) < 0.02) { FIG.mowSkip.add(g); mAround(x, z, MOWR, (q) => { MEAD.cut[q] = absDay(); }); MEAD.dirty = true; } return; }
    mowEdges(); FIG.mow = null; FIG.idle = t; say(sayV('th_mowed'), 3000); renderPanel(); grassDone(FIG.mowH0 || 0); FIG.mowH0 = 0; return;
  }
  // Regenkleidung (nicht öfter als alle paar Sekunden neu entscheiden)
  if (t > (FIG.rainT || 0)) {
    FIG.rainT = t + 6000;
    if (w === 'schirm' && !FIG.carry) { if (!toShed(t, { fetch: 'schirm' }, sayV('tool_schirm'))) FIG.carry = 'schirm'; return; }
    if (w === 'jacke' && !FIG.jacket) { if (!toShed(t, { dress: true }, sayV(wxNow.rain ? 'jacke_an' : 'jacke_kalt'))) FIG.jacket = true; return; }
    if (!w && FIG.jacket && t - FIG.idle > 3000) { if (!toShed(t, { dress: false }, sayV('jacke_aus'))) FIG.jacket = false; return; }
  }
  // kleine Gesten
  if (!FIG.iaT) FIG.iaT = t + 3500;
  if (!FIG.ia && !REDUCE && t > FIG.iaT && t - FIG.idle > 2500) {
    FIG.iaT = t + 6000 + Math.random() * 8000;
    const k = wpick(gestenJetzt()); FIG.ia = { k, t0: t };
    if (k === 'phone' && t > sayUntil && !dlg.open) say(sayV('th_phone'), 3200);
  }
};
// Gedanken zwischendurch: passend zu Wetter, Jahreszeit, Tageszeit und den Tieren, die gerade da sind
let thinkT = 0, lastThought = '';
const thinkTick = (t) => {
  if (!isCozy() || !chr.visible || tourI >= 0 || dlg.open || st.speed >= 1 || document.hidden || czSkip) return;
  if (!thinkT) { thinkT = t + 14000; return; }
  if (t < thinkT || t < sayUntil + 3000 || FIG.act || FIG.queue) return;
  thinkT = t + 24000 + Math.random() * 24000;
  const d = Math.floor(st.day), tx = WX.tmax[dI(d)], hr = new Date().getHours(), c = [['gen', 2]];
  if (wxNow.rain) c.push(['rain', 3]); if (wxNow.rain && (FIG.jacket || FIG.carry === 'schirm')) c.push(['wet', 2]);
  if (tx > 26) c.push(['hot', 3]); if (tx < 5) c.push(['cold', 3]);
  c.push([seasonAt(d), 2.5]);
  if (CAT.m.visible) c.push(['cat', 3]); if (HUM.some((m) => m.visible)) c.push(['bee', 2]); if (BIRDS.some((B) => B.m.visible)) c.push(['bird', 1.5]);
  if (hr >= 5 && hr < 10) c.push(['mor', 1.2]); if (hr >= 19) c.push(['eve', 1.2]);
  if (meadowAvg() > MOWH) c.push(['tall', 2.5]);
  if (windAm(d)) c.push(['wind', 4]);
  { const k = wpick(c); lastThought = k === 'wind' ? REG.wind.say[Math.floor(Math.random() * REG.wind.say.length)] : sayV('th_' + k); } say(lastThought, 4200);
};
// Kamera folgt der Figur nur, wenn der Folgen-Knopf aktiv ist (F1)
const following = () => isCozy() && !eveOn && !!st.follow && !folgeP;
const followTick = (t, dt) => {
  if (!following() || st.lvl !== 'garden' || anim || ptrs.size || drag || paintS || tourI >= 0) return;
  // steht die Figur am Rand, bleibt trotzdem der Garten im Bild
  const im = (v, m, l, r) => Math.max(m - l / 2 + r, Math.min(m + l / 2 - r, v)), zx = im(FIG.x, LAWN.x, LAWN.w, 2), zz = im(FIG.z, LAWN.z, LAWN.d, 1.3);
  const k = Math.min(1, dt * 2.2), dx = zx - st.tx, dz = zz - st.tz; if (Math.abs(dx) + Math.abs(dz) < 0.004) return;
  st.tx += dx * k; st.tz += dz * k; applyCam();
};
const followZoom = () => { if (st.lvl === 'garden') animTo({ tx: FIG.x, ty: 0.15, tz: FIG.z, ppm: Math.max(curPPM(), fitGarden() * 2.4) }, 700); };
// Zuschauen: die Figur erledigt, was ansteht, mäht die Wiese, wenn sie hoch ist, und die Zeit läuft weiter
let watchT = 0, watchD = -1; const wTried = new Set();
const watchTick = (t) => {
  if (!isCozy() || !st.watch || dlg.open || tourI >= 0 || st.tut != null || czSkip || (st.speed === 0 && holdSp == null)) return; // wer die Zeit anhält, will Ruhe
  if (FIG.path.length || FIG.act || FIG.queue || FIG.mow || t < watchT) return;
  watchT = t + 3200 + Math.random() * 2400;
  const d = today(); if (d !== watchD) { watchD = d; wTried.clear(); }
  const tk = czTasksAll(d).find((x) => x.act !== 'follow' && !wTried.has(x.key));
  if (tk) { wTried.add(tk.key); if (st.lvl !== 'garden') goGarden(); vonSelbst(() => czRun(tk)); renderPanel(); return; }
  if (!wTried.has('saat')) { wTried.add('saat'); if (watchSaat(d)) { renderPanel(); return; } }
  if (!introDa() && vorhTick(d)) { renderPanel(); return; }
  if (meadowAvg() > MOWH + 0.08 && !wTried.has('mow')) { wTried.add('mow'); startMow(); renderPanel(); return; }
};
// Eigener Antrieb. Zuschauen (volle Autonomie): pflegt, erntet, mäht und sät leere Felder mit dem, was dort am besten passt. Umstellen und bauen: 91c-vorhaben.js. Gefällt und abgerissen wird nie von allein.
const vonSelbst = (fn) => { selbst = true; try { return fn(); } finally { selbst = false; } };
// Eine Reihe zu prüfen kostet Rechenzeit (für jede Kultur eine Proberechnung). Deshalb nur, was gerade Saatzeit hat, und nur eine Reihe am Tag. Passt dort nichts, fragt sie erst nach einer Woche wieder.
const saatNein = {};
const watchSaatBonus = (k, d) => {
  let b = 0;
  // Vielfalt: Kulturen bevorzugen, die gerade noch wenig oder gar nicht im Garten wachsen
  const aktiv = cells.filter((q) => q.plan.some((p) => p.k === k && p.a <= d && p.e >= d)).length;
  if (aktiv === 0) b += 2.2;
  else if (aktiv <= 4) b += 0.6;
  else b -= Math.min(2.5, (aktiv - 4) * 0.2);
  // Rezepte & Ziele: Zutaten für noch nicht freigeschaltete oder noch nicht gekochte Rezepte priorisieren
  if (typeof RCP !== 'undefined' && Array.isArray(RCP)) {
    const koch = GARD.koch || {};
    RCP.forEach(([id, , zut]) => {
      if (!zut || !zut[k]) return;
      const offen = !st.rcp || !st.rcp[id], ungekocht = !koch[id];
      if (!offen && !ungekocht) return;
      const fehlt = Object.entries(zut).filter(([rk, rq]) => rk.indexOf(':') < 0 && (typeof vorratVon === 'function' ? vorratVon(rk) < rq - 0.001 : true)).length;
      const w = (ungekocht ? 1.0 : 0.6) + (fehlt === 1 ? 1.2 : fehlt === 2 ? 0.5 : 0);
      if (typeof vorratVon !== 'function' || vorratVon(k) < zut[k] - 0.001) b += w;
    });
  }
  return b;
};
const watchSaat = (d) => {
  const R = new Map(); for (const c of cells) if (Math.abs(tagNr(st.year, d) - (saatNein[c.b.id + '|' + c.j] ?? -99)) >= 7 && czFree(c, d) && !c.plan.some((p) => p.a > d) && !R.has(c.b.id + '|' + c.j)) R.set(c.b.id + '|' + c.j, c); const c = [...R.values()][0], ev = {}; if (!c) return null;
  CANDS.forEach((k) => { if (k === '.' || SPC[k] || isPerennial(k)) return; const w = winIn(k, c.b); if (!w || w[0] > d || w[1] < d) return; const pl = newPlanFor(c, k, 'now', d); if (pl) ev[k] = evalPlan(c, pl, k); });
  const score = (k) => pkScore(k, ev[k]) + watchSaatBonus(k, d);
  const x = Object.keys(ev).filter((k) => !ev[k].late && !ev[k].rot && !ev[k].bad.length && ev[k].own > 0.5).sort((a, b) => score(b) - score(a))[0]; const nein = () => { saatNein[c.b.id + '|' + c.j] = tagNr(st.year, d); return null; }; if (!x) return nein();
  if (!c.b.cells.filter((q) => q.j === c.j && czFree(q, d) && !q.plan.some((p) => p.a > d)).slice(0, 4).map((q) => CMD.plant(q.k, x, 'now')).some(Boolean)) return nein();
  if (st.lvl !== 'garden') goGarden(); vonSelbst(() => figDo(c, 'kneel', LINE.plant, FX.plant, 'plant')); return x;
};
// Mithilfe (Instandhaltung): sie gießt, düngt und pflegt, sobald man ein paar Sekunden nichts tut. Säen, ernten und schneiden bleiben bei dir. Zum Bauen und Umstellen macht sie Vorschläge (91c-vorhaben.js).
const HILFT = /^(schutt|hydrant|nrunde|nhusch|nraum|nmilben|nfutter|nschwarm|nfuehr|nweide|nschur|nrinde|nlock|nkaese|nlaub|nkokon|weed|water|comp|leaf|slug|fleece|tie|spray|turn|braun|kwasser|poop|cover|rute|jauche|wurm|hauf|hzu|empty|mend|feed|hummel|naehr|thw|thl|T:(waterT|fleeceT|band|fall|rake|mumien|leim))(:|$)/;
let hilfT = 0, tippT = 0; const hTried = new Set(); let hTag = -1;
['pointerdown', 'keydown', 'wheel'].forEach((n) => addEventListener(n, () => { tippT = performance.now(); }, { capture: true, passive: true }));
const hilfTick = (t) => {
  if (!isCozy() || !st.hilf || st.watch || st.speed === 0 || dlg.open || tourI >= 0 || st.tut != null || czSkip || czPick || toolArm || objAt || t < hilfT || t < tippT + 6000) return;
  if (FIG.path.length || FIG.act || FIG.queue || FIG.mow) return;
  hilfT = t + 4000; const d = today(); if (d !== hTag) { hTag = d; hTried.clear(); }
  const tk = czTasksAll(d).find((x) => HILFT.test(x.act || '') && !hTried.has(x.key)); if (!tk) { if (!introDa() && vorhTick(d)) renderPanel(); return; }
  hTried.add(tk.key); vonSelbst(() => czRun(tk)); renderPanel();
};
// Bei „Schnell“ vergeht ein Tag in einer Sekunde, viel zu kurz für jeden einzelnen Gang. Dann erledigt sie die Handgriffe des Tages gebündelt
// (höchstens RAFFMAX) und zeigt nur den letzten. Sonst verwildert der Garten umso mehr, je schneller man zuschaut.
const RAFFMAX = 4;
const raffTag = (d) => {
  if (!isCozy() || !(st.watch || st.hilf) || st.speed < 1 || czSkip || dlg.open || st.tut != null || figRec) return;
  const T = st.watch ? wTried : hTried; T.clear(); if (st.watch) watchD = d; else { hTag = d; if (czPick || toolArm || objAt || performance.now() < tippT + 6000) return; }
  const frei = (x) => !T.has(x.key) && (st.watch ? x.act !== 'follow' : HILFT.test(x.act || '')); let an = figRec = [];
  try { for (let n = 0; n < RAFFMAX; n++) { const tk = czTasksAll(d).find(frei); if (!tk) break; T.add(tk.key); vonSelbst(() => czRun(tk)); }
    if (st.watch) { T.add('saat'); watchSaat(d); } vorhTick(d); } finally { an = figRec; figRec = null; }
  if (an.length && !FIG.path.length && !FIG.act && !FIG.queue) vonSelbst(() => figDo(...an[an.length - 1])); renderPanel();
};
const navBtns = () => {
  const f = $('#czFollow'), s = $('#czSnd'), ev = $('#czEve'); if (!f) return;
  f.setAttribute('aria-pressed', !!st.follow); s.setAttribute('aria-pressed', !!(st.music || st.sound));
  if (ev) { const on = typeof eveOn !== 'undefined' && !!eveOn; ev.setAttribute('aria-pressed', on); ev.setAttribute('aria-label', on ? 'Zurück zum Tag' : 'Abend im Garten ansehen'); const sp = ev.querySelector('span'); if (sp) sp.textContent = on ? 'Tag' : 'Abend'; }
  $('#sndMusic').checked = !!st.music; $('#sndAmb').checked = !!st.sound; $('#volM').value = st.vol.m; $('#volS').value = st.vol.s;
};
$('#czFollow').onclick = () => { if (folgeP && st.follow) folgeAn(); else { st.follow = !st.follow; folgeP = false; folgeBild(); } if (st.follow) followZoom(); navBtns(); save(); };
// Wo ist die Figur? Liegt sie außerhalb des Bildes, zeigt am Rand ein Pfeil zu ihr (Spieletest 2, Punkt 37)
let pfeilT = 0;
const pfeilTick = (t) => { if (t < pfeilT) return; pfeilT = t + 150; const el = $('#figPfeil'), an = isCozy() && chr.visible && !nahDran() && !blattAuf() && !anim && !following() && !drinnen(FIG.x, FIG.z) && tourI < 0; if (!an) { el.hidden = true; return; }
  const [x, y] = proj(FIG.x, CHRH / 2, FIG.z), o = 116, u = vp.h - vp.zb - 8, re = vp.w - vp.zs; if (x > 6 && x < re - 6 && y > 20 && y < vp.h - vp.zb + 40) { el.hidden = true; return; }
  const px = Math.max(30, Math.min(re - 30, x)), py = Math.max(o + 22, Math.min(u - 22, y)); el.hidden = false; el.style.transform = 'translate(' + r1(px - 22) + 'px,' + r1(py - 22) + 'px)'; el.firstElementChild.style.transform = 'rotate(' + Math.round(Math.atan2(y - py, x - px) * 180 / Math.PI) + 'deg)'; };
$('#figPfeil').onclick = () => animTo({ tx: FIG.x, ty: 0.15, tz: FIG.z }, 500);
$('#zentr').onclick = () => { folgeAn(); if (st.lvl !== 'garden') goGarden(); followZoom(); };
if ($('#czEve')) $('#czEve').onclick = () => { if (typeof eveSet === 'function') eveSet(!eveOn); };
// Zuschauen folgt der Figur. Danach gilt wieder, was man vorher eingestellt hatte, sonst liefe die Kamera beim Gärtnern ungefragt mit
let folgeVor = false; const folgeVorher = () => { st.follow = folgeVor; };
const watchSet = (on) => {
  if (on && !st.watch) folgeVor = !!st.follow; else if (!on && st.watch) folgeVorher();
  st.watch = on; if (on) { st.follow = true; st.hilf = false; if (karteEl.open && karteEl.querySelector('[data-w]')) { karteZu(); st.wAsk = 0; } /* wer gießt, fragt das Spiel erst wieder, wenn man selbst gärtnert */ } folgeP = false; folgeBild(); navBtns(); updMode(); vorhZeig(); save();
  if (st.watch && GARD.vorh && GARD.vorh.frage) { const V = GARD.vorh; V.now = V.now || V.frage; V.frage = null; vorhZeig(); }
  if (st.watch) { if (st.lvl !== 'garden') goGarden(); followZoom(); if (st.speed === 0) setSpeed(0.05); say(sayV('th_watch'), 2600); watchT = performance.now() + 2600; }
};
$('#czSnd').onclick = (e) => { e.stopPropagation(); const p = $('#czSndPop'), open = p.hidden; p.hidden = !open; $('#czSnd').setAttribute('aria-expanded', open); navBtns(); };
// Schalter und Regler für Musik und Geräusche (Lautsprecher oben, Mehr-Menü): ein Regler über 0 schaltet den Ton ein
const tonRegler = (mus, ger, vm, vs) => {
  mus.onchange = (e) => { setMusic(e.target.checked); navBtns(); }; ger.onchange = (e) => { setAmb(e.target.checked); navBtns(); };
  vm.oninput = (e) => { st.vol.m = +e.target.value; if (!st.music && st.vol.m > 0) setMusic(true); klVol(); navBtns(); };
  vs.oninput = (e) => { st.vol.s = +e.target.value; if (!st.sound && st.vol.s > 0) setAmb(true); klVol(); navBtns(); };
  vm.onchange = vs.onchange = () => save();
};
tonRegler($('#sndMusic'), $('#sndAmb'), $('#volM'), $('#volS'));
document.addEventListener('pointerdown', (e) => { const p = $('#czSndPop'); if (!p.hidden && !e.target.closest('#czSndPop,#czSnd')) { p.hidden = true; $('#czSnd').setAttribute('aria-expanded', 'false'); } });
document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; const p = $('#czSndPop'); if (p && !p.hidden) { p.hidden = true; const b = $('#czSnd'); b.setAttribute('aria-expanded', 'false'); b.focus(); } });
navBtns();
// in jedem Bild (aus der Hauptschleife)
const lifeTick = (t, dt) => { pfeilTick(t); meadowTick(t); thinkTick(t); followTick(t, dt); watchTick(t); hilfTick(t); klangTick(t); };

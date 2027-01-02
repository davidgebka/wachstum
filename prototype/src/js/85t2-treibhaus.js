// ---------- Beheiztes Glashaus bedienen: Anzeige an der Wand, Hummelkasten, Hydroponik, Roboterarm, heißer Topf (Rechnung: 29t-treibhaus.js) ----------
SAYS.gh_waerme = ['Ein bisschen mehr hierhin.', 'Das heiße Wasser reicht nicht für alles.', 'So wird es gemütlich.'];
SAYS.gh_licht = ['Mehr Licht für die Kleinen.', 'Das sieht aus wie Disko.', 'Draußen dunkel, hier drin Sommer.'];
SAYS.gh_hummel = ['Willkommen, ihr Brummer!', 'Vorsichtig aufmachen.', 'Jetzt summt es wieder.'];
SAYS.gh_pinsel = ['Blüte für Blüte, wie eine Hummel.', 'Mit ruhiger Hand.', 'Das kitzelt bestimmt.'];
SAYS.gh_naehr = ['Einmal nachfüllen, bitte.', 'Frische Nährlösung, zum Wohl!', 'Die Pumpe gluckert wieder.'];
SAYS.gh_arm = ['Na, hilfst du mir?', 'Der Arm macht das von allein.', 'Fleißig, der Kleine.'];
SAYS.gh_aus = ['Oh, der Strom ist weg.', 'Kerzen an, das geht vorbei.', 'Gut, dass das Wasser von allein heiß ist.'];
SAYS.gh_topf = ['Ah, so ein heißes Bad!', 'Hier bleibe ich eine Weile.', 'Nur die Nase wird kalt.'];
const ARMBAU = [['any', 1, 'Schiene ans Beet schrauben'], ['any', 2, 'Arm zusammenbauen'], ['any', 1, 'Steuerung einrichten']];
const thGrad = (v) => String(Math.round(v)).replace('-', '−') + ' °C', thMol = (v) => (Math.round(v * 10) / 10).toString().replace('.', ',');
// Einstellen: der Eingriff von heute wird ersetzt, damit Probieren nichts anhäuft
const thSetz = (t, id, l) => { const d = today(); ACTS = ACTS.filter((e) => !(e.t === t && e.b === id && e.d === d && (e.y || Y0) === st.year)); ACTS.push({ t, b: id, d, y: st.year, l }); };
CMD.waerme = (v) => { if (!THAUS) return false; const w = v.map((x, i) => Math.max(0, Math.min(THW.max[i], Math.round(+x || 0)))); if (w[0] + w[1] + w[2] > thEinheiten()) return false; thSetz('thw', 'haus', w[0] * 100 + w[1] * 10 + w[2]); resim(); return true; };
CMD.lampe = (id, l) => { const b = BEDS.find((q) => q.id === id); if (!THAUS || !b || !b.huelle || !b.huelle.raum) return false; thSetz('thl', id, Math.max(0, Math.min(3, Math.round(+l || 0)))); resim(); return true; };
// Wie hell es ein Beet hat: 1 = genug für die hungrigste Pflanze, die gerade darin steht; null ohne Pflanzen
const thBedarf = (b, d) => b.cells.reduce((m, c) => { const p = phaseOf(c, d); return p ? Math.max(m, thSoll(p.k)) : m; }, 0);
const thHelligkeit = (b, d) => { const s = thBedarf(b, d); return s && b._hk && b._hk.th ? Math.min(1, b._hk.mol[dI(d)] / s) : null; };
const thHellW = (h) => (h == null ? 'nichts gepflanzt' : h >= 0.9 ? 'hell genug' : h >= 0.65 ? 'etwas dunkel' : 'zu dunkel');
// ---- Vorschlag für den Tag: beim Zuschauen und in Mithilfe stellt die Figur es so ein ----
const thVorschlag = (d) => {
  const n = thEinheiten(); let tn = 0; for (let q = 0; q < 10; q++) tn += WX.tmin[dI(d + q)] / 10; const pflanzt = thHaus().some((b) => thBedarf(b, d) > 0);
  const luft = Math.min(THW.max[0], n, Math.max(0, Math.ceil((THW.nacht - 3 - tn) / THW.grad - 0.25))); let rest = n - luft; const topf = topfOrt() && rest > 0 ? 1 : 0; rest -= topf; const boden = pflanzt && tn < 8 ? Math.min(THW.max[1], rest) : 0;
  const L = thHaus(), S = L.map((b) => { let nat = 0; for (let q = 0; q < 10; q++) nat += thSonne(dI(d + q)) / 10; return Math.max(0, (thBedarf(b, d) - nat) / THL.mol); }), l = L.map(() => 0), h = (i) => Math.min(S[i], THL.max[l[i]]); let frei = Math.max(4, thStunden() - 2 * L.filter((b) => b.arm).length);
  for (let z = 0; z < 30; z++) { let best = -1; L.forEach((b, i) => { if (l[i] < 3 && S[i] - h(i) > 1 && (best < 0 || S[i] - h(i) > S[best] - h(best))) best = i; }); if (best < 0) break; const alt = h(best); l[best]++; frei -= h(best) - alt; if (frei < 0) break; }
  return { w: [luft, boden, topf], l: L.map((b, i) => [b.id, l[i]]) };
};
const thRegeln = (d) => { const V = thVorschlag(d), w = thWaermeAt(d); if (V.w.join() !== w.join()) thSetz('thw', 'haus', V.w[0] * 100 + V.w[1] * 10 + V.w[2]); V.l.forEach(([id, l]) => { const b = BEDS.find((q) => q.id === id); if (thLampeAt(b, d) !== l) thSetz('thl', id, l); }); resim(); };
// ---- Aufgaben ----
const thRinnen = () => BEDS.filter((b) => bedStatt(b, 'water') === 'naehr');
const thTasks = (d) => {
  if (!THAUS) return []; const out = [], dd = dI(d), q = thWarnung(d), L = thHaus(), neu = (t, id, n) => ACTS.some((e) => e.t === t && (!id || e.b === id) && (e.y || Y0) === st.year && d - e.d >= 0 && d - e.d < n);
  if (q) out.push({ b: -1, t: 'Sturm am ' + fmt(q) + ': Der Strom fällt wahrscheinlich aus. Lampen, Pumpen und Roboterarme stehen dann still, geheizt wird weiter', n: true });
  thRinnen().forEach((b) => { if (thAus(d)) { if (!hasAct('naehr', b.id, d)) out.push({ b: b.n, act: 'naehr', n: true, t: 'Der Strom ist weg: Rinnen von Hand gießen' }); } else if (naehrBis(b, d) - d < 2 && !b.arm && b.cells.some((c) => phaseOf(c, d + 7))) out.push({ b: b.n, act: 'naehr', n: true, t: 'Nährlösung nachfüllen' }); });
  if (hummelBis(d) < d) { const B = L.filter((b) => thBlueht(b, d) && !neu('pinsel', b.id, PINSELT)); if (B.length) out.push({ b: -1, act: 'hummel', n: true, t: 'Es blüht in ' + beetQs(B) + ', aber nichts bestäubt: neuen Hummelkasten aufstellen' }); }
  if (!neu('thl', '', 6) && THL.max.length) { const LI = thLicht(), frei = LI.ganz - LI.sum[dd], b = L.filter((x) => thLampeAt(x, d) < 3 && thHelligkeit(x, d) != null && thHelligkeit(x, d) < 0.7).sort((x, y) => thHelligkeit(x, d) - thHelligkeit(y, d))[0]; if (b && frei > 5) out.push({ b: b.n, act: 'thl', n: false, t: 'Zu dunkel, die Pflanzen wachsen kaum: Lampe heller stellen' }); }
  if (!neu('thw', '', 6)) { const w = thWaermeAt(d), frei = thEinheiten() - w[0] - w[1] - w[2], K = L.length && L[0]._hk; if (K && K.th && !K.kuehl && frei > 0 && w[0] < THW.max[0] && K.tn[dd] < 13 && L.some((b) => thBedarf(b, d) > 0)) out.push({ b: -1, act: 'thw', n: false, t: 'Nachts nur ' + thGrad(K.tn[dd]) + ' im Glashaus: Es ist noch heißes Wasser übrig' }); }
  return out;
};
const thOrt = (t) => (t.act === 'hummel' ? hummelOrt().vor : anzeigeOrt().vor);
// ---- jeder gelebte Tag: abgelaufenes neu rechnen, Roboterarm, Stromausfall ----
const ARMTUT = {}; // je Beet: was der Arm gerade zeigt { k, t0 }
const armTut = (b, d) => {
  const T = []; if (ukBeet(b, d) > 0.15 && !recent('weed', b, d, 3)) T.push('weed');
  if (bedStatt(b, 'water') === 'naehr') { if (naehrBis(b, d) - d < 1 && b.cells.some((c) => phaseOf(c, d))) T.push('naehr'); } else if (bedKann(b, 'water') && !hasAct('water', b.id, d) && b.cells.some((c) => phaseOf(c, d) && Math.min(wstressAt(c, Math.min(366, d + 3), 3), wstressAt(c, d, 2)) < 0.8)) T.push('water'); return T;
};
const thTag = (d) => {
  if (!THAUS) return; let neu = BEDS.some((b) => thBlueht(b, d)) && hummelBis(d) === d - 1 || thRinnen().some((b) => naehrBis(b, d) === d - 1);
  if (thAus(d) && !thAus(d - 1)) { const t = 'Stromausfall im Sturm: Lampen und Pumpen stehen still. Das heiße Wasser kommt weiter aus der Erde.'; toast(t, null, null, 8000); JOUR.push({ t: 'note', y: st.year, d, txt: t }); if (isCozy() && !st.roots) say(sayV('gh_aus'), 3600); } else if (!thAus(d) && thAus(d - 1)) toast('Der Strom ist wieder da.');
  if (!thAus(d)) BEDS.forEach((b) => { if (!b.arm) return; const T = armTut(b, d); T.forEach((t) => { ACTS.push(Object.assign({ t, b: b.id, d, y: st.year, arm: 1 }, t === 'water' ? { mm: 10 } : {})); neu = true; });
    const kg0 = CMD.harvest(b.id, null, d); if (kg0) T.push('harvest'); if (T.length) ARMTUT[b.id] = { k: T[T.length - 1], t0: performance.now() }; });
  if (neu) { runSim(); scheduleThumbs(); } if (neu || BEDS.some((b) => ARMTUT[b.id])) updKorb();
};
// Während man weg war, hat jemand nachgefüllt und den Kasten erneuert
const thFuell = (d0, d1) => {
  if (!THAUS) return 0; let n = 0; for (let d = d0; d <= d1; d++) { thRinnen().forEach((b) => { if ((b.form.y < st.year || b.form.d <= d) && naehrBis(b, d) < d) { ACTS.push({ t: 'naehr', b: b.id, d, y: st.year }); n++; } }); if (hummelBis(d) < d && thHaus().some((b) => thBlueht(b, d))) { ACTS.push({ t: 'hummel', b: 'haus', d, y: st.year }); n++; } } return n;
};
// ---- Anzeige an der Wand ----
// Zuerst ein Satz und ein Knopf (Spieletest 7, Punkt 119); Lampen und Hummeln stehen hinter „Mehr einstellen“
const thSatz = (d, luft, L) => {
  const pfl = L.some((b) => thBedarf(b, d) > 0), dunkel = L.filter((b) => thHelligkeit(b, d) != null && thHelligkeit(b, d) < 0.7);
  return (!pfl ? 'Noch wächst hier nichts.' : luft[1] < 13 ? 'Deinen Pflanzen ist es nachts zu kalt.' : dunkel.length ? 'Deine Pflanzen haben zu wenig Licht.' : thBluehtOhne(d) ? 'Es blüht, aber nichts bestäubt.' : 'Deinen Pflanzen geht es gut.') + ' <small>Drinnen heute ' + thGrad(luft[0]) + ', nachts ' + thGrad(luft[1]) + '. Draußen ' + thGrad(WX.tmax[dI(d)]) + '.</small>';
};
const thBluehtOhne = (d) => hummelBis(d) < d && thHaus().some((b) => thBlueht(b, d));
const thDialog = (mehr) => {
  if (!THAUS) return; let auf = mehr === true;
  const draw = (el) => {
    const d = today(), dd = dI(d), w = thWaermeAt(d), n = thEinheiten(), frei = n - w[0] - w[1] - w[2], L = thHaus(), LI = thLicht(), K = (L.find((b) => !thKuehl(b)) || {})._hk, luft = K ? [K.tx[dd], K.tn[dd]] : thLuft(WX, dd, w, false), std = LI.sum[dd], knapp = LI.will[dd] > LI.ganz + 0.5, q = thWarnung(d);
    const V = thVorschlag(d), gleich = V.w.join() === w.join() && V.l.every(([id, l]) => thLampeAt(BEDS.find((x) => x.id === id), d) === l);
    const wt = ['Tagsüber bis ' + thGrad(luft[0]) + ', nachts ' + thGrad(luft[1]), w[1] ? 'Warme Wurzeln: schnelleres Wachstum, solange es draußen kalt ist' : 'Rohre in den Beeten, hilft vor allem im Winter', topfOrt() ? (w[2] ? 'Das Wasser hat ' + topfGrad(d) + ' °C' : 'Kalt, zum Baden braucht er eine Einheit') : ''];
    el.querySelector('#thBox').innerHTML = (thAus(d) ? '<div class="note"><b>Stromausfall.</b> Lampen, Pumpen und Roboterarme stehen still. Das heiße Wasser kommt von allein aus der Erde.</div>' : q ? '<div class="note"><b>Sturm am ' + fmt(q) + '.</b> Der Strom fällt wahrscheinlich aus.</div>' : '')
      + '<p class="thSatz">' + thSatz(d, luft, L) + '</p>' + (gleich ? '<div class="note">So würde es deine Figur auch einteilen.</div>' : '<div class="btnrow"><button class="btn" data-th="ein">Für mich einteilen</button></div>')
      + '<h3>Heißes Wasser</h3><div class="note">' + n + ' Einheiten am Tag aus der Erde. ' + (frei > 0 ? 'Noch frei: ' + frei + '.' : 'Alles ist verteilt.') + '</div><div class="pwrList">'
      + THW.n.map((t, i) => (i === 2 && !topfOrt() ? '' : '<div class="pwrRow"><div class="pwrTx"><b>' + t + '</b><small>' + w[i] + ' von ' + THW.max[i] + '</small><span>' + wt[i] + '</span></div><div class="thPm"><button data-tw="' + i + '" data-v="-1" aria-label="' + t + ' weniger"' + (w[i] > 0 ? '' : ' disabled') + '>' + zeichen('minus', { g: 18 }) + '</button><button data-tw="' + i + '" data-v="1" aria-label="' + t + ' mehr"' + (w[i] < THW.max[i] && frei > 0 ? '' : ' disabled') + '>' + zeichen('plus', { g: 18 }) + '</button></div></div>')).join('') + '</div>'
      + (frei > 0 || !ausbau('schirm') ? '' : ausbauWarum() + ausbau('schirm')) + '<button class="btn ghost czMehr" data-th="mehr" aria-expanded="' + auf + '">' + (auf ? 'Weniger' : 'Mehr einstellen') + '</button>' + (!auf ? '' : '<h3>Pflanzenlampen</h3><div class="note">' + (thSonne(dd) < 8 ? 'Draußen ist es zu dunkel zum Wachsen. ' : 'Die Sonne hilft mit, die Lampen gehen von allein aus, wenn sie reicht. ') + (knapp ? '<b>Die Stunden reichen nicht für alle:</b> Jedes Beet bekommt weniger, als eingestellt ist.' : Math.round(std) + ' von ' + LI.ganz + ' Lampenstunden sind verteilt.') + '</div>'
      + L.map((b) => { const s = thLampeAt(b, d), ks = [...new Set(b.cells.map((c) => phaseOf(c, d)).filter(Boolean).map((p) => nmK(p.k)))]; return '<div class="chrRow"><span>' + beetN(b) + (ks.length ? ': ' + esc(ks.slice(0, 3).join(', ')) : '') + ' · ' + thHellW(thHelligkeit(b, d)) + '</span><div class="chrOpts">' + THL.n.map((t, i) => '<button class="chipb" data-tl="' + b.id + '" data-v="' + i + '" aria-pressed="' + (s === i) + '">' + t + '</button>').join('') + '</div></div>'; }).join('') + (knapp || std > LI.ganz * 0.85 ? ausbau('stromkreis') : '')
      + '<h3>Hummeln</h3><div class="act"><p>' + (hummelBis(d) >= d ? '<b>Der Kasten summt</b><br>Das Volk bestäubt noch etwa ' + Math.max(1, Math.round((hummelBis(d) - d) / 7)) + ' Wochen.' : '<b>Kein Kasten im Haus</b><br>Tomaten, Paprika, Gurken und Erdbeeren tragen ohne Bestäubung wenig. Ein Volk lebt etwa zehn Wochen, ein Pinsel hilft ein paar Tage.') + '</p>' + (hummelBis(d) >= d ? '' : '<button class="btn" data-th="hummel">Aufstellen</button>') + '</div>');
    el.querySelectorAll('[data-tw]').forEach((b) => { b.onclick = () => { const v = thWaermeAt(d); v[+b.dataset.tw] += +b.dataset.v; CMD.waerme(v); draw(el); }; });
    el.querySelectorAll('[data-tl]').forEach((b) => { b.onclick = () => { CMD.lampe(b.dataset.tl, +b.dataset.v); draw(el); }; });
    ausbauKlick(el, () => draw(el));
    const e = el.querySelector('[data-th=ein]'); if (e) e.onclick = () => { thRegeln(d); draw(el); }; el.querySelector('[data-th=mehr]').onclick = () => { auf = !auf; draw(el); }; const h = el.querySelector('[data-th=hummel]'); if (h) h.onclick = () => { zuDlg(); hummelNeu(); };
  };
  modal('<div class="kicker">Glashaus</div><h2 id="dlgT">Wärme und Licht</h2><div id="thBox"></div>', (el) => { draw(el); dlgFertig(); });
};
const hummelNeu = () => { CMD.act('hummel', 'haus'); figDo(hummelOrt().vor, POSE.hummel, LINE.hummel, FX.hummel, 'hummel'); toast('Der neue Kasten steht. Die Hummeln bestäuben etwa zehn Wochen lang.'); renderPanel(); };
ACT.thlicht = OBJRUN.thlicht = () => thDialog();
ACT.pinsel = () => { const b = cells[st.sel].b; CMD.act('pinsel', b.id); figDo(bedSpot(b), POSE.pinsel, LINE.pinsel, FX.pinsel, 'pinsel'); renderPanel(); };
ACT.naehr = () => { const b = cells[st.sel].b; CMD.act('naehr', b.id); figDo(bedSpot(b), POSE.naehr, LINE.naehr, FX.naehr, 'naehr'); renderPanel(); };
// ---- Roboterarm ----
const armWas = (b) => listK([bedStatt(b, 'water') === 'naehr' ? 'füllt die Nährlösung nach' : bedKann(b, 'water') ? 'gießt' : '', bedKann(b, 'weed') ? 'jätet' : '', 'erntet'].filter(Boolean));
const armNein = (b) => (b.arm ? 'Hier arbeitet schon einer.' : !(b.huelle && b.huelle.raum) && bedStatt(b, 'water') !== 'naehr' ? 'Nur drinnen im Glashaus oder bei Hydroponik.' : '');
CMD.armBau = (id) => { const b = BEDS.find((q) => q.id === id); if (!THAUS || !THAUS.arm || !b || armNein(b) || (GARD.build && bqList().length >= BQUEUE_MAX) || (GARD.build && GARD.build.k === 'arm' && GARD.build.bed === id) || bqList().some((q) => q.k === 'arm' && q.bed === id)) return false; CMD.build({ k: 'arm', bed: id, steps: ARMBAU }); return true; };
CMD.arm = (id, an) => { packGarden(); const s = specOf(id); if (!s) return false; if (an) s.arm = true; else delete s.arm; applyGarden(false); save(); return true; };
const armBauOrt = (B) => { const b = BEDS.find((q) => q.id === B.bed); return b ? { x: b.x, z: b.z + b.d / 2 + 0.4 } : shedSpot(); };
const armBauName = (B) => 'Roboterarm' + (BEDS.find((b) => b.id === B.bed) ? ' für ' + beetQ(B.bed) : '');
const armBauFertig = (B) => { if (!BEDS.some((b) => b.id === B.bed)) return; CMD.arm(B.bed, true); toast('Der Roboterarm läuft. Er ' + armWas(BEDS.find((b) => b.id === B.bed)) + ' ' + beetQ(B.bed) + '. Säen und planen bleibt bei dir.', null, null, 8000); if (isCozy()) say(sayV('build_done'), 3200); };
const armInfo = (b) => modal('<div class="kicker">' + beetN(b) + '</div><h2 id="dlgT">Roboterarm</h2><div class="note">Er fährt auf einer Schiene am Beet entlang und ' + armWas(b) + ', sobald es nötig ist. Er braucht am Tag so viel Strom wie zwei Lampenstunden. Bei Stromausfall steht er still.</div><div class="btnrow"><button class="btn weg" data-ax="1">Abbauen</button></div>', (el) => { el.querySelector('[data-ax]').onclick = () => { zuDlg(); pushUndo(); CMD.arm(b.id, false); undoToast('Roboterarm abgebaut'); renderPanel(); }; });
const armDialog = (nur) => {
  if (nur && nur.arm) { armInfo(nur); return; } const B = GARD.build;
  modal('<div class="kicker">Glashaus</div><h2 id="dlgT">Roboterarm bauen</h2><div class="note">Ein kleiner Arm auf einer Schiene. Er gießt, jätet und erntet ein Beet, in der Hydroponik füllt er die Nährlösung nach. Säen und planen bleibt bei dir. Er kostet zwei Lampenstunden Strom am Tag. ' + buildDays(ARMBAU) + ' Arbeitstage.</div>' + bauNotiz() + stepsHtml(ARMBAU)
    + (nur ? [nur] : thHaus()).map((b) => { const nein = armNein(b); return '<div class="act"><p><b>' + beetN(b) + '</b>' + (nein ? '<br>' + nein : '') + '</p><button class="btn" data-ab="' + b.id + '"' + (nein || (B && bqList().length >= BQUEUE_MAX) ? ' disabled' : '') + '>' + bauKnopf('Hier bauen') + '</button></div>'; }).join(''),
  (el) => el.querySelectorAll('[data-ab]').forEach((q) => { q.onclick = () => { zuDlg(); if (!CMD.armBau(q.dataset.ab)) return; const eta = buildEta(GARD.build); toast('Die Teile liegen bereit.' + (eta ? ' Fertig etwa am ' + fmt(eta) + '.' : '')); if (isCozy()) figDo(armBauOrt(GARD.build), 'kneel', sayV('build_go'), heart); renderPanel(); }; }));
};
ACT.armbau = () => armDialog(cells[st.sel].b);
// ---- Menüs ----
const thItems = (run) => (!THAUS ? null : ['Glashaus', [
  ['Wärme und Licht', 'Heißes Wasser und Pflanzenlampen einteilen', run(() => thDialog()), false, bauBild('waerme')],
  THAUS.arm ? ['Roboterarm', 'Gießt, jätet und erntet ein Beet', run(() => armDialog()), false, bauBild('arm')] : null,
  THAUS.rinne ? ['Hydroponik', 'Salat und Kräuter in Rinnen mit Nährlösung', run(() => formDialog()), false, bauBild('hydro')] : null,
  hummelBis(today()) < today() ? ['Hummelkasten', 'Bestäubt etwa zehn Wochen lang alles, was blüht', run(() => hummelNeu()), false, bauBild('hummel')] : null
].filter(Boolean)]);
// ---- Anschluss an Aufgaben und Handgriffe (83-cozy.js) ----
if (THAUS) {
  Object.assign(AVERB, { hummel: 'Aufstellen', pinsel: 'Bestäuben', naehr: 'Nachfüllen', thl: 'Einstellen', thw: 'Einteilen' }); Object.assign(POSE, { hummel: 'kneel', pinsel: 'reach', naehr: 'water', thl: 'reach', thw: 'reach' }); Object.assign(FX, { hummel: heart, pinsel: heart, naehr: drop, thl: heart, thw: heart });
  [['hummel', 'gh_hummel'], ['pinsel', 'gh_pinsel'], ['naehr', 'gh_naehr'], ['thl', 'gh_licht'], ['thw', 'gh_waerme']].forEach(([k, s]) => Object.defineProperty(LINE, k, { enumerable: true, get: () => sayV(s) }));
  MODEL_ACTS.push('hummel', 'pinsel', 'naehr'); URGENT.push('hummel', 'naehr');
}
// Knöpfe im Beet: Lampe, Bestäuben, Nährlösung, Roboterarm
const thKnoepfe = (b, d, need, btn) => {
  const drin = b.huelle && b.huelle.raum, rinne = bedStatt(b, 'water') === 'naehr';
  if (!THAUS || (!drin && !rinne)) return ''; let h = drin ? btn('thlicht', 'Lampe: ' + THL.n[thLampeAt(b, d)], UIC.vlies, false, false, thHellW(thHelligkeit(b, d))) : '';
  if (drin && thBlueht(b, d)) { const p = actsOf('pinsel', b.id, st.year).some((e) => e.d <= d && d - e.d < PINSELT); h += hummelBis(d) >= d ? btn('thsumm', 'Hummeln da', UIC.vlies, true, true, '') : btn('pinsel', p ? 'Bestäubt' : 'Bestäuben', UIC.vlies, p, false, p ? '' : 'mit dem Pinsel'); }
  if (rinne) h += btn('naehr', 'Nährlösung', UIC.wasser, hasAct('naehr', b.id, d), false, thAus(d) ? 'von Hand gießen' : naehrBis(b, d) < d ? 'ist leer' : 'reicht noch ' + (naehrBis(b, d) - d + 1) + ' Tage');
  if (THAUS.arm) h += btn('armbau', 'Roboterarm', UIC.erde, false, false, b.arm ? (thAus(d) ? 'ohne Strom' : 'arbeitet') : 'bauen');
  return h;
};
// dasselbe in der Planung
const thZeilen = (P, b, d) => {
  const drin = b.huelle && b.huelle.raum, rinne = bedStatt(b, 'water') === 'naehr';
  if (!THAUS || (!drin && !rinne)) return ''; let h = drin ? massRow(P, 'Lampe: ' + THL.n[thLampeAt(b, d)], 'Das Beet hat heute ' + thMol(b._hk && b._hk.th ? b._hk.mol[dI(d)] : 0) + ' mol Licht je m², die Pflanzen brauchen ' + thMol(thBedarf(b, d)) + '. Drinnen sind es ' + thGrad(b._hk && b._hk.th ? b._hk.tx[dI(d)] : 0) + '.' + ok('plausibel'), 'thlicht', 'Einteilen', UIC.vlies) : '';
  if (drin && thBlueht(b, d) && hummelBis(d) < d) h += massRow(P, 'Bestäuben', 'Ohne Hummeln fällt unter Glas viel Ernte aus. Der Pinsel hilft etwa ' + PINSELT + ' Tage.' + ok('belegt'), 'pinsel', 'Mit dem Pinsel', UIC.vlies);
  if (rinne) h += massRow(P, 'Nährlösung', 'Reicht zwei Wochen.', 'naehr', 'Nachfüllen', UIC.wasser);
  if (THAUS.arm) h += massRow(P, 'Roboterarm', 'Er ' + armWas(b) + ' dieses Beet.', 'armbau', b.arm ? 'Ansehen' : 'Bauen', UIC.erde);
  return h;
};

// ---------- Der Tisch am Zaun (S4): bauen, decken, kochen, Hände einsetzen, Rezepte nachkochen (Regeln: 28u-tisch.js) ----------
const rcpVon = (id) => RCP.find((r) => r[0] === id), rcpName = (id) => (rcpVon(id) || ['', id])[1];
// Was gerade da ist: eigene Ernte dieses Jahres, Waren der Tiere, Gläser. Verbrauchtes steht in st.verbr
const vorratVon = (k) => (k.slice(0, 2) === 'h:' ? st.glas[k.slice(2)] || 0 : k.slice(0, 2) === 'n:' ? Math.max(0, nutzVorrat(k.slice(2)) - ((st.verbr && st.verbr.y === st.year && st.verbr.k[k]) || 0)) : haltDa(k));
const verbrauch = (k, q) => { if (k.slice(0, 2) === 'h:') { st.glas[k.slice(2)] -= q; if (st.glas[k.slice(2)] < 1) delete st.glas[k.slice(2)]; return; } if (!st.verbr || st.verbr.y !== st.year) st.verbr = { y: st.year, k: {} }; st.verbr.k[k] = +((st.verbr.k[k] || 0) + q).toFixed(3); };
const zutatKg = (k, q) => (k.slice(0, 2) === 'n:' ? 0.06 * q : k.slice(0, 2) === 'h:' ? (haltDef(k.slice(2)) || {}).kg * q || 0.3 : q);
const rcpTeller = (id) => Math.max(4, Math.round(Object.entries(rcpVon(id)[2]).reduce((s, [k, q]) => s + zutatKg(k, q), 0) * 2 / TELLERKG));
const mengeTxt = (k, q) => (k.slice(0, 2) === 'n:' || k.slice(0, 2) === 'h:' ? Math.floor(q) + ' ' + nmK(k) : nbKg(q) + ' ' + nmK(k));
const rcpFehlt = (id) => Object.entries(rcpVon(id)[2]).filter(([k, q]) => vorratVon(k) < q - 0.001).map(([k, q]) => mengeTxt(k, q - (k[1] === ':' ? Math.floor(vorratVon(k)) : vorratVon(k))));
// Warum geht es gerade nicht? Leer heißt: Es geht. gast: Der erste Teller geht an einen Nachbarn
const kochNein = (id, gast) => { if (!tafel()) return 'Zum Kochen braucht es erst einen Tisch.'; if (!st.rcp[id]) return 'Dieses Rezept kennst du noch nicht.'; const f = rcpFehlt(id); return f.length ? 'Es fehlt: ' + listK(f) + '.' : tischFrei() < rcpTeller(id) - (gast ? 1 : 0) ? 'Dafür ist gerade kein Platz mehr.' : ''; };
const tischDazu = (k, n) => { const L = tafel().L, e = L.find((x) => x[0] === k); if (e) e[1] += n; else L.push([k, n]); };
CMD.kochen = (id, gast) => {
  if (!rcpVon(id) || kochNein(id, gast)) return 0; Object.entries(rcpVon(id)[2]).forEach(([k, q]) => verbrauch(k, q)); const n = rcpTeller(id); tischDazu('r:' + id, n - (gast ? 1 : 0));
  GARD.koch = Object.assign({}, GARD.koch); GARD.koch[id] = (GARD.koch[id] || 0) + 1; goal('topf1'); if (Object.keys(GARD.koch).length >= 8) goal('koch8');
  JOUR.push({ t: 'work', d: today(), y: st.year, txt: 'Gekocht: ' + rcpName(id) + ', ' + n + ' Teller' }); save(); return n;
};
// Roh dazustellen: ein Kilo oder was da ist. Kräuter und Gewürze machen allein niemanden satt
const rohPortion = (k) => { if (!tafel()) return 0; if (k.slice(0, 2) === 'h:') return Math.min(2, tischFrei()); return Math.min(4, tischFrei(), Math.floor((vorratVon(k) + 0.001) / (k.slice(0, 2) === 'n:' ? 2 : TELLERKG))); };
const rohListe = () => Object.keys(yearPick(true)).concat(Object.keys(NWARE).filter((i) => i === 'ei').map((i) => 'n:' + i), Object.keys(st.glas || {}).filter((i) => haltDef(i)).map((i) => 'h:' + i)).filter((k) => essbar(k) && !WUERZE[k] && (k.slice(0, 2) === 'n:' ? vorratVon(k) >= 2 : k.slice(0, 2) === 'h:' ? vorratVon(k) >= 1 : vorratVon(k) >= TELLERKG - 0.001));
CMD.auftischen = (k) => { const n = tafel() && rohListe().includes(k) ? rohPortion(k) : 0; if (n < 1) return 0; verbrauch(k, k.slice(0, 2) === 'h:' ? 1 : k.slice(0, 2) === 'n:' ? n * 2 : n * TELLERKG); tischDazu(k, n); save(); return n; };
// ---- Bauen ----
const tischX = () => strX('tor') + (strX('tor') < 0 ? 1.7 : -1.7);
const tischOrt = () => ({ x: tischX(), z: GARD.lawn.d / 2 - 0.65, look: { x: tischX(), z: strZ() + 0.45 } });
const tischBauNein = (s) => { const G = TISCHG[s]; if (!tischAn() || !G) return 'Mehr geht nicht.'; if (GARD.build) return bauGrund(); if (tischDa() && GARD.tisch.h < G.h) { const f = G.h - GARD.tisch.h; return f === 1 ? 'Dir fehlt noch eine helfende Hand.' : 'Dir fehlen noch ' + f + ' helfende Hände.'; } return hochReicht(G.mat) ? '' : 'Es fehlt Material: ' + (schuttRest() ? 'noch ' + karrenFehlt(G.mat) + (karrenFehlt(G.mat) === 1 ? ' Karre' : ' Karren') + ' Schutt räumen.' : 'Sperrmüll kommt alle zwei Wochen.'); };
CMD.tisch = () => { const s = tischDa() ? GARD.tisch.s + 1 : 1; if (!TISCHG[s] || tischBauNein(s)) return false; matMinus(TISCHG[s].mat); if (tischDa()) GARD.tisch.h -= TISCHG[s].h; CMD.build({ k: 'tisch', s, mat: TISCHG[s].mat, steps: [['dry', TISCHG[s].tage, s > 1 ? 'Platte verlängern und Böcke zimmern' : 'Bretter sägen und zusammenschrauben']] }); return true; };
const tischSetz = (s) => { GARD.tisch = Object.assign({ L: [], j: {}, h: 0, r: 0 }, GARD.tisch, { s }); goal('tisch'); };
const tischFertig = (B) => { tischSetz(B.s); toast(B.s > 1 ? 'Jetzt passen ' + TISCHG[B.s].voll + ' Teller auf den Tisch.' : 'Der Tisch steht am Zaun. Koch etwas oder stell Ernte darauf.', () => tischDialog(), 'Decken', 9000); if (isCozy()) say(sayV('build_done'), 3200); save(); };
const tischBauen = () => { if (!CMD.tisch()) return; const eta = buildEta(GARD.build); toast('Die Bretter liegen bereit.' + (eta ? ' Fertig etwa am ' + fmt(eta) + '.' : '')); if (isCozy()) figDo(tischOrt(), 'kneel', sayV('build_go'), heart); renderPanel(); };
// ---- Jeder gelebte Tag: Leute essen, reihum von allem; die Teller zählen, und wer satt ist, hilft ----
const tischTag = (d) => {
  if (!tischDa()) return; const T = GARD.tisch; if (!T.L.length) return; const n = Math.min(tischLeute(d), tischVoll()); if (n < 1) return; const vor = blockStufe(), gab = n;
  T.L = tafelIss(T.L, n, d);
  T.j[st.year] = tellerJahr() + gab; T.r += gab; if (T.r >= HANDTELLER) { T.r -= HANDTELLER; if (T.h < HANDMAX) { T.h++; if (st.speed < 1 && !st.watch) toast('Am Tisch fragt jemand, ob du Hilfe brauchst.', () => tischDialog(), 'Ansehen', 8000); } }
  const S = REG.tisch.stufen; if (tellerJahr() >= S[1][0]) goal('satt2'); if (tellerJahr() >= S[S.length - 1][0]) goal('satt4');
  const s = blockStufe(); if (s > vor) { const E = S[s - 1]; JOUR.push({ t: 'note', y: st.year, d, txt: 'Der Garten versorgt jetzt ' + E[1] + '. ' + E[2] }); if (!geschDank(s)) zweckDank('Dein Garten versorgt jetzt ' + E[1], E[2], () => tischDialog()); }
  else if (!T.L.length && st.speed < 1 && !st.watch) toast('Der Tisch ist leer gegessen.', () => tischDialog(), 'Decken');
};
// ---- Helfende Hände ----
const HAND = {
  karren: ['Schutt räumen', 'Drei Karren auf einmal.', () => schuttRest() > 0, () => nbKarren(3) + ' Karren Schutt sind weg.'],
  mat: ['Baustoff bringen', '12 Ziegel und 4 Bretter.', () => schuttAn(), () => { const m = matVon(); GARD.mat = Object.assign({}, m, { z: m.z + 12, b: m.b + 4 }); return '12 Ziegel und 4 Bretter liegen am Tor.'; }],
  beete: ['In den Beeten helfen', 'Jäten, gießen, Schnecken und Kompost, was heute ansteht.', () => handArbeit().length > 0, () => { let n = 0; for (let i = 0; i < 3; i++) handArbeit().forEach((t) => { const b = t.b >= 0 ? BEDS[t.b] : null; CMD.task(t.key, t.t, t.bs ? t.bs.join(',') : b ? b.id : '', t.act); n++; }); return n + (n === 1 ? ' Handgriff ist' : ' Handgriffe sind') + ' erledigt.'; }]
};
const handArbeit = () => rgList(Math.floor(st.day)).filter((t) => ['weed', 'water', 'slug', 'comp'].includes(t.act) && (t.b >= 0 || t.bs));
CMD.hand = (k) => { const H = HAND[k]; if (!tischDa() || !H || GARD.tisch.h < 1 || !H[2]()) return ''; const r = H[3](); GARD.tisch.h--; JOUR.push({ t: 'note', y: st.year, d: today(), txt: 'Hilfe vom Block: ' + r }); save(); return r; };
// ---- Wünsche der Nachbarn, die gekocht sein sollen: Kennung 'r:Rezept' ----
const istKoch = (k) => k.slice(0, 2) === 'r:';
const nbKochWunsch = (q) => (tischDa() ? (q.isst || []).filter((id) => st.rcp[id] && Object.keys(rcpVon(id)[2]).every((k) => vorratVon(k) > 0)) : []);
const nbWas = (w) => (istKoch(w.k) ? 'einen Teller ' + rcpName(w.k.slice(2)) : nbKg(w.kg) + ' ' + nmK(w.k));
const nbFehlt = (w) => (istKoch(w.k) ? kochNein(w.k.slice(2), true) : 'Im Korb: ' + nbKg(haltDa(w.k)) + '.');
// ---- Aufgabe und Zuschauen ----
const kochbar = () => RCP.filter(([id]) => st.rcp[id] && !kochNein(id)).map(([id]) => id);
const tischTasks = (d) => { if (!tischDa() || tischVoll() >= tischLeute(d) || !(kochbar().length || rohListe().length)) return []; return [{ key: 'decken|' + st.year + '|' + d, b: -1, act: 'decken', icon: 'bloom', btn: 'Decken', w: 1.4, sig: 'decken', line: tischVoll() ? 'Der Tisch am Zaun wird leer: wieder decken' : 'Den Tisch am Zaun decken' }]; };
// beim Zuschauen: erst kochen, was am seltensten dran war, sonst das, wovon am meisten da ist
const tafelFuell = (ziel) => {
  const n0 = tischVoll(); for (let i = 0; i < 3 && tischVoll() < ziel; i++) { const id = kochbar().sort((a, b) => ((GARD.koch || {})[a] || 0) - ((GARD.koch || {})[b] || 0))[0], k = rohListe().sort((a, b) => vorratVon(b) - vorratVon(a))[0]; if (!(id ? CMD.kochen(id) : k && CMD.auftischen(k))) break; }
  return tischVoll() > n0;
};
const tischSelbst = () => {
  const neu = tafelFuell(2 * tischLeute(today())), G = TISCHG[GARD.tisch.s + 1]; if (GARD.tisch.h > (G ? G.h : 0)) CMD.hand(HAND.karren[2]() ? 'karren' : HAND.beete[2]() ? 'beete' : 'mat'); if (neu) tischGeste(); };
const tischGeste = () => { if (isCozy()) figDo(tischOrt(), 'basket', satz(REG.tisch.decken), heart); };
const tischTun = () => { if (selbst) tischSelbst(); else tischDialog(); };
// ---- Fenster ----
const TISCHT = () => { const n = blockStufe(), S = REG.tisch.stufen, E = S[Math.min(S.length - 1, S.findIndex((e) => tellerJahr() < e[0]) < 0 ? S.length - 1 : S.findIndex((e) => tellerJahr() < e[0]))], von = S[S.indexOf(E) - 1] ? S[S.indexOf(E) - 1][0] : 0, j = tellerJahr(), voll = j >= S[S.length - 1][0];
  const G = geschMass(); if (G) return Object.assign({ p: voll ? 1 : Math.min(1, Math.max(0.03, (j - von) / (E[0] - von))) }, G(voll, E, j));
  return { kopf: n ? 'Der Garten versorgt ' + S[n - 1][1] : 'Noch isst niemand mit', rest: voll ? j + ' Teller in diesem Jahr' : 'Noch ' + (E[0] - j) + ' Teller, dann versorgt er ' + E[1], p: voll ? 1 : Math.min(1, Math.max(0.03, (j - von) / (E[0] - von))) }; };
const tischZeile = () => { if (!tischAn()) return ''; if (tischDa()) return zweckMass(TISCHT(), 'tisch'); const B = GARD.build; return zweckMass({ kopf: 'Noch steht kein Tisch am Zaun', rest: B && B.k === 'tisch' ? buildLine(B) : tischBauNein(1) || 'Du hast alles beisammen und kannst ihn bauen', p: 0.03 }, 'tisch'); };
const tischNm = (k) => (istKoch(k) ? rcpName(k.slice(2)) : nmK(k)), tellerTxt = (n) => n + ' Teller';
const zeileB = (n, t, attr, knopf, zu) => '<div class="act"><p><b>' + esc(n) + '</b><br>' + esc(t) + '</p><button class="btn" ' + attr + (zu ? ' disabled' : '') + '>' + (zu && GARD.build ? bauFrei() : knopf) + '</button></div>';
const tischBauK = () => { const s = tischDa() ? GARD.tisch.s + 1 : 1, G = TISCHG[s]; if (!G) return ''; const B = GARD.build && GARD.build.k === 'tisch', nein = B ? buildLine(GARD.build) : tischBauNein(s); return '<h3>' + (s > 1 ? 'Größerer Tisch' : 'Bauen') + '</h3>' + zeileB(G.n, 'Platz für ' + G.voll + ' Teller. ' + (nein || 'Kostet ' + (G.mat.z ? matTxt(G.mat) : G.mat.b + ' Bretter') + (G.h ? ' und ' + (G.h === 1 ? 'eine helfende Hand' : G.h + ' helfende Hände') : '') + '. Vorrat: ' + matTxt(matVon()) + '.'), 'data-tb="1"', 'Bauen', !!nein); };
// Was steht, was sich kochen und was sich frisch dazulegen lässt: gleich am Tisch am Zaun und im Vesperkorb
const tafelTeil = (kopf, wer) => {
  const L = tafel().L, an = RCP.filter(([id]) => st.rcp[id]), kann = an.filter(([id]) => !kochNein(id)), nicht = an.filter(([id]) => rcpFehlt(id).length), eng = an.length - kann.length - nicht.length, roh = rohListe().sort((a, b) => vorratVon(b) - vorratVon(a));
  return '<h3>' + kopf + ': ' + tischVoll() + ' von ' + tafelGross() + ' Tellern</h3>' + (L.length ? '<div class="best">' + L.map(([k, n]) => '<div><b>' + n + '</b><small>' + esc(tischNm(k)) + '</small></div>').join('') + '</div>' : '')
    + '<h3>Kochen</h3>' + (an.length ? kann.map(([id, nm, z]) => zeileB(nm, Object.entries(z).map(([k, q]) => mengeTxt(k, q)).join(', ') + '. Ergibt ' + tellerTxt(rcpTeller(id)) + '.', 'data-tk="' + id + '"', 'Kochen')).join('') + (eng ? '<div class="note">' + (eng === 1 ? 'Für ein weiteres Gericht' : 'Für ' + eng + ' weitere Gerichte') + ' hast du alles da, aber es ist gerade zu voll.</div>' : '') + (nicht.length ? '<details class="tischD"' + (kann.length ? '' : ' open') + '><summary>Dafür fehlt noch etwas (' + nicht.length + ')</summary>' + nicht.map(([id, nm]) => '<div class="act"><p><b>' + esc(nm) + '</b><br>' + esc(kochNein(id)) + '</p></div>').join('') + '</details>' : '') : '<div class="note">Rezepte kommen mit deiner Ernte. Gekocht reicht sie doppelt so weit.</div>')
    + '<h3>Frisch dazustellen</h3>' + (roh.length ? roh.map((k) => { const n = rohPortion(k); return zeileB(nmK(k), 'Im Korb: ' + mengeTxt(k, vorratVon(k)).replace(' ' + nmK(k), '') + '. ' + (n ? 'Gibt ' + tellerTxt(n) + '.' : wer + ' ist voll.'), 'data-tr="' + esc(k) + '"', 'Dazu', !n); }).join('') : '<div class="note">Im Korb liegt gerade nichts, was satt macht.</div>');
};
const tafelKnoepfe = (el, nach) => {
  el.querySelectorAll('[data-tk]').forEach((b) => { b.onclick = () => { const n = CMD.kochen(b.dataset.tk); nach(n, rcpName(b.dataset.tk) + ': ' + tellerTxt(n) + ' sind fertig.'); }; });
  el.querySelectorAll('[data-tr]').forEach((b) => { b.onclick = () => nach(CMD.auftischen(b.dataset.tr)); });
};
const tischDialog = () => {
  if (!tischAn()) return; const da = tischDa(), T = da && TISCHT(), d = Math.floor(st.day), sc = dlg.open && $('#dlgIn').querySelector('[data-tischd]') ? dlg.scrollTop + $('#dlgIn').scrollTop : 0;
  modal('<div class="kicker" data-tischd="1">Am Zaun</div><h2 id="dlgT">' + esc(REG.tisch.n) + '</h2><div class="note">' + esc(REG.tisch.t) + '</div>'
    + (!da ? tischBauK() : '<div class="stufZ steht"><span><b>' + esc(T.kopf) + '</b><small>' + esc(T.rest) + '</small></span><i class="stufB"><i style="width:' + Math.round(T.p * 100) + '%"></i></i></div>'
      + '<div class="note">Heute kommen etwa ' + tischLeute(d) + ' Leute. Mehr werden es mit jedem verschiedenen Gericht und jedem beschenkten Nachbarn.</div>'
      + tafelTeil('Auf dem Tisch', 'Der Tisch')
      + '<h3>Helfende Hände: ' + GARD.tisch.h + '</h3><div class="note">Wer satt ist, packt mit an. Noch ' + (HANDTELLER - GARD.tisch.r) + ' Teller bis zur nächsten Hand.</div>' + (GARD.tisch.h ? Object.entries(HAND).filter(([, H]) => H[2]()).map(([k, H]) => zeileB(H[0], H[1], 'data-th="' + k + '"', 'Bitten')).join('') : '')
      + tischBauK()) + '<div class="btnrow"><button class="btn ghost" data-act="coll" data-swap>Vorratskorb und Rezepte</button></div>',
  (el) => { const nach = (r, txt) => { if (!r) return; tischGeste(); tischDialog(); if (txt) toast(txt); renderPanel(); };
    tafelKnoepfe(el, nach);
    el.querySelectorAll('[data-th]').forEach((b) => { b.onclick = () => { const r = CMD.hand(b.dataset.th); nach(r, r); }; });
    const tb = el.querySelector('[data-tb]'); if (tb) tb.onclick = () => { zuDlg(); tischBauen(); }; });
  if (sc) { dlg.scrollTop = sc; $('#dlgIn').scrollTop = sc; }
};
ACT.tisch = () => tischDialog();
// ---- Rezeptkarte (Vorratskorb und Gartenbuch) und das Rezept zum Nachkochen zu Hause ----
const rcpKarte = (own, [id, nm, z]) => {
  const ok = !!st.rcp[id], K = ok && REG.kueche && REG.kueche[id], n = (GARD.koch || {})[id];
  const missE = Object.entries(z).filter(([k, q]) => !zutatDa(own, k, q));
  const miss = missE.map(([k]) => nmK(k));
  const missCrop = missE.map(([k]) => k).find((k) => CROP[k] && WIN[k] && !isPerennial(k));
  return '<div class="rcp' + (ok ? ' yes' : '') + '"><b>' + (ok ? nm : '???') + '</b><span>' + Object.entries(z).map(([k, q]) => '<em class="' + (zutatDa(own, k, q) || ok ? 'ok' : '') + '" style="--c:' + (COL[k] || UIC.kulturStandard) + '">' + nmK(k) + '</em>').join('') + '</span>' + (miss.length === 1 ? '<small class="eineFehlt">Nur 1 Zutat fehlt: ' + esc(miss[0]) + '</small>' : '') + (n ? '<small>' + n + '-mal gekocht</small>' : '') + (missCrop && isCozy() ? '<button class="btn ghost" data-act="rcpBau" data-ch="' + esc(missCrop) + '">Dafür anbauen</button>' : '') + (K ? '<button class="btn ghost" data-act="rezept" data-swap data-id="' + id + '">Nachkochen</button>' : '') + '</div>';
};
const rezeptDialog = (id) => {
  const K = REG.kueche && REG.kueche[id], R0 = rcpVon(id); if (!K) return;
  const planK = R0 ? Object.keys(R0[2] || {}).find((k) => CROP[k] && !isPerennial(k) && vorratVon(k) < (R0[2][k] || 0) - 0.001) : null;
  modal('<div class="kicker">Zum Nachkochen, für vier Personen</div><h2 id="dlgT">' + esc(rcpName(id)) + '</h2><h3>Zutaten</h3><ul class="rezL">' + K[0].map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul><h3>So geht es</h3><ol class="rezL">' + K[1].map((t) => '<li>' + esc(t) + '</li>').join('') + '</ol><div class="btnrow">' + (planK && isCozy() ? '<button class="btn" data-plan="' + esc(planK) + '">' + esc(nmK(planK)) + ' im nächsten Beet einplanen</button>' : '') + '<button class="btn ghost" data-act="coll" data-swap>Alle Rezepte</button></div>', (el) => {
    const bp = el.querySelector('[data-plan]'); if (bp) bp.onclick = () => { zuDlg(); ACT.czWishGo({ dataset: { ch: bp.dataset.plan } }); };
  });
};
ACT.rezept = (el) => rezeptDialog(el.dataset.id);
ACT.rcpBau = (el) => { zuDlg(); ACT.czWishGo(el); };
OBJX.push({ k: 'tisch', mesh: () => (tischDa() && !st.roots && tischB.children.length ? tischB : null), def: () => (tischDa() ? { t: REG.tisch.n, i: tischVoll() ? tellerTxt(tischVoll()) + ' stehen bereit.' : 'Gerade leer.', a: [['auf', 'Decken', true]] } : null), tipp: () => tischDialog() });

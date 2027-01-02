// ---------- Leben am Zaun: Nachbarn besuchen und beschenken, Passanten grüßen, Hydrant, Samenbomben (Regeln: 28t-nachbarn.js) ----------
SAYS.hydrant = ['Wasser marsch!', 'So, die Fässer sind wieder voll.', 'Der große Schlüssel ist Gold wert.'];
SAYS.hyd_kuehl = ['Aaah, ist das kalt!', 'Bei der Hitze gibt es nichts Besseres.', 'Kommt alle her!'];
SAYS.nb_gruss = ['Hallo! Kommt ruhig rein.', 'Schönen Tag noch!', 'Schaut euch gern um.'];
SAYS.nb_dank = ['Für dich, frisch vom Beet.', 'Lass es dir schmecken!', 'Komm bald wieder vorbei.'];
SAYS.bombe = ['Flieg, kleine Kugel!', 'Im Sommer blüht es hier.', 'Den kahlen Streifen kriegen wir bunt.'];
const wahl = (L) => (L && L.length ? L[Math.floor(Math.random() * L.length)] : '');
// ---- Sprechblasen für andere: dieselbe Blase wie bei der Figur, über einem Bild in der Szene ----
const RUF = { L: [] };
const ruf = (m, txt, ms = 3600) => {
  if (!m || !txt || !isCozy() || st.lvl !== 'garden') return; let r = RUF.L.find((q) => q.m === m || q.bis < performance.now());
  if (!r) { if (RUF.L.length >= 2) return; r = { el: document.createElement('div') }; r.el.className = 'blase ruf'; bubble.parentNode.appendChild(r.el); RUF.L.push(r); }
  r.m = m; r.bis = performance.now() + ms; r.el.innerHTML = '<p>' + esc(txt) + '</p>';
};
const rufP = new THREE.Vector3();
const rufTick = (t) => RUF.L.forEach((r) => {
  let an = r.bis > t && r.m.visible && st.lvl === 'garden' && !dlg.open && isCozy(); if (an) { r.m.getWorldPosition(rufP); const h = (r.m.userData.h || CHRH) * (r.m.userData.h ? 1.02 : 0.32), [sx, sy] = proj(rufP.x, rufP.y + h, rufP.z);
    r.el.hidden = false; const w = r.el.offsetWidth || 160, hh = r.el.offsetHeight || 40; an = sx > 10 && sx < vp.w - 10 && sy - hh > 56 && sy < vp.h - 10; const bx = Math.max(8 + w / 2, Math.min(vp.w - 8 - w / 2, sx));
    r.el.style.left = bx + 'px'; r.el.style.top = sy + 'px'; r.el.style.setProperty('--ax', Math.max(14 - w / 2, Math.min(w / 2 - 14, sx - bx)) + 'px'); }
  r.el.hidden = !an;
});
// ---- Tor: Wege zwischen Garten und Bürgersteig (walkTo in 64-figur.js) ----
const torWeg = () => (STR ? [[strX('tor'), GARD.lawn.d / 2 - 0.2 - 0.45], [strX('tor'), strZ() + 0.45]] : null);
// ---- Passanten: antippen, dann grüßen beide; wer am Zaun stehen bleibt, sagt manchmal von selbst etwas ----
// Bekannte erinnern sich, was sie im Vorjahr aus dem Garten bekommen haben (REG.erinnern)
const nbErinnert = (q) => { const R = REG.erinnern, g = nbSt(q.id).g; if (!R || !g || g.y >= st.year || Math.random() > 0.5) return null; const w = istKoch(g.k) ? R.gericht : R.wort[g.k]; return w ? R.satz.map((s) => s.replace('{k}', w)) : null; };
const passantRuf = (p) => { const w = p.nb && nbWunsch(); ruf(p.m, p.nb ? satz(w && w.q === p.nb ? p.nb.say.wunsch : nbErinnert(p.nb) || p.nb.say.gruss) : satz(p.isst && tischDa() ? REG.tisch.say : REG.passanten)); };
const passantTipp = (p, t = performance.now()) => { if (p.nb) { nbDialog(p.nb.id); return; } p.st = 'schau'; p.t0 = t; passantRuf(p); if (!FIG.act && !FIG.path.length && !FIG.queue) { FIG.look = { x: p.x, z: p.z }; FIG.act = { pose: 'reach', until: t + 1200, t0: t }; say(sayV('nb_gruss'), 2600); } };
const fensterTipp = (q) => { const n = nbListe().find((x) => x.fenster != null && FENS.L[x.fenster === 'oma' ? FENS.oma : x.fenster] === q); if (n && nbDa(n)) { nbDialog(n.id); return; } if (q.wer < performance.now()) { nhRuf(q, performance.now(), 6000); return; } ruf(q.m, satz(REG.passanten)); };
[0, 1, 2, 3].forEach((i) => OBJX.push({ k: 'leute' + i, mesh: () => { const p = PASSANT.L[i]; return p && p.da ? p.m : null; }, def: () => null, tipp: () => passantTipp(PASSANT.L[i]) }));
[0, 1].forEach((i) => OBJX.push({ k: 'stoop' + i, mesh: () => { const s = typeof STOOP !== 'undefined' && STOOP.L[i]; return s && s.da && s.m && s.m.visible ? s.m : null; }, def: () => null, tipp: () => { const s = STOOP.L[i]; if (s && s.nb) nbDialog(s.nb.id); return true; } }));
OBJX.push({ k: 'haube', mesh: () => (haubeP && haubeP.da ? haubeP.m : null), def: () => null, tipp: () => ruf(haubeP.m, satz(REG.passanten)) });
OBJX.push({ k: 'fenster', mesh: () => (FENS.G && FENS.G.visible && FENS.G.parent ? FENS.G : null), def: () => null, tipp: () => { const p = tippPkt, N = FENS.G.getWorldPosition(new THREE.Vector3()); if (!p) return false; const q = FENS.L.find((f) => f.m && Math.abs(p.x - N.x - f.x) < FENB * 0.65 && p.y > f.y - 0.1 && p.y < f.y + FENH + 0.1); if (!q) return false; fensterTipp(q); return true; } });
// ---- Nachbarn: Wunsch, Geschenk, Dank ----
// Wo man sich trifft: am Zaun zur Straße oder am Kanal, wo die Nachbarn im Boot vorbeikommen (67zb-boot.js)
const NBW = KAN ? { am: 'Am Kanal', kommt: 'kommt mit dem Boot und hat einen Wunsch.', reich: 'ins Boot reichen', schau: 'Fährt manchmal mit dem Boot vorbei.', da: 'Wer etwas aus dem Garten bekommt, bringt beim nächsten Mal etwas mit.' }
  : { am: 'Am Zaun', kommt: 'steht am Zaun und hat einen Wunsch.', reich: 'über den Zaun reichen', schau: 'Schaut manchmal über den Zaun.', da: 'Mit jedem Beet trauen sich mehr Leute ans Tor. Wer etwas aus dem Garten bekommt, bringt beim nächsten Mal etwas mit.' };
const nbHat = (w) => (istKoch(w.k) ? !kochNein(w.k.slice(2), true) : haltDa(w.k) >= w.kg - 0.001);
const nbKg = (v) => (v < 1 ? Math.round(v * 1000) + ' g' : kg(v).replace(',0', '') + ' kg');
const nbDankTxt = (g) => (g.art === 'mat' ? matTxt(g) : g.art === 'karren' ? 'hilft beim Schutt: ' + g.n + ' Karren sind weg' : g.art === 'samen' ? 'Samen: ' + nmK(g.k) + (st.seeds[g.k] ? ' (schon in deiner Sammlung)' : ' (neu: Sorten jetzt wählbar)') : g.art === 'schlamm' ? 'bringt ' + g.n * REG.schlamm.fahrt + ' l Schlamm vom Kanal' : 'ein Verlängerungskabel aus dem Küchenfenster');
const nbDanke = (g) => {
  if (g.art === 'mat') { const m = matVon(); GARD.mat = Object.assign({}, m, { z: m.z + g.z, b: m.b + g.b }); }
  else if (g.art === 'karren') nbKarren(g.n);
  else if (g.art === 'schlamm') { for (let i = 0; i < g.n; i++) ACTS.push({ t: 'schoepf', b: 'gabe', d: today(), y: st.year }); resim(); }
  else if (g.art === 'samen') { if (!st.seeds[g.k]) st.seeds[g.k] = st.year; } else if (g.art === 'kabel') GARD.kabel = true;
};
const nbKarren = (n) => { let i = 0; for (; i < n && schuttRest(); i++) { const o = schuttNext(), [z, b] = REG.schutt.karre, m = matVon(); GARD.mat = Object.assign({}, m, { z: m.z + z, b: m.b + b }); if (--o.n < 1) GARD.schutt = GARD.schutt.filter((q) => q !== o); } if (i) { buildGrid(); if (!schuttRest()) goal('schuttweg'); } return i; };
CMD.schenken = (id) => {
  const w = nbWunsch(); if (!w || w.q.id !== id || !nbHat(w)) return null;
  if (istKoch(w.k)) CMD.kochen(w.k.slice(2), true); else verbrauch(w.k, w.kg);
  const f = nbSt(id).f + 1; st.nb = Object.assign({}, st.nb, { [id]: { f, l: tagNr(st.year, today()) + (REG.nbPause || NBPAUSE), w: null, g: { k: w.k, y: st.year } } });
  const i = NBDANK.indexOf(f), g = i >= 0 && w.q.dank[i]; if (g) nbDanke(g); goal('nachbar1'); if (nbListe().every((q) => nbSt(q.id).f > 0)) goal('nachbarn');
  JOUR.push({ t: 'note', y: st.year, d: today(), txt: w.q.n + ' bekam ' + nbWas(w) + (g ? ' und bedankt sich: ' + nbDankTxt(g) : '') + '.' }); save(); return { q: w.q, f, g: g || null };
};
const nbSchenken = (id) => {
  const r = CMD.schenken(id); if (!r) return false;
  const stp = typeof STOOP !== 'undefined' ? STOOP.L.find((x) => x.da && x.nb === r.q && x.m && x.m.visible) : null;
  const zg = typeof ZAUNGAST !== 'undefined' && ZAUNGAST.da && ZAUNGAST.nb === r.q && ZAUNGAST.m && ZAUNGAST.m.visible ? ZAUNGAST : null;
  const T = torWeg(); if (isCozy()) figDo(zg ? (zugang() && zg.wunsch ? zugOrt(-0.45) : { x: -GARD.lawn.w / 2 + 0.65, z: zg.z }) : stp ? { x: -GARD.lawn.w / 2 + 0.9, z: strZ() + 0.45 } : T ? { x: T[0][0], z: T[0][1] } : besuchPlatz(), 'basket', sayV('nb_dank'), heart, 'nb');
  const p = zg || stp || PASSANT.L.find((x) => x.da && x.nb === r.q) || (BESUCH.st && BESUCH.p.nb === r.q ? BESUCH.p : null); if (p) ruf(p.m, satz(r.q.say.danke), 5000); toast(r.q.n + (r.g ? ' bedankt sich: ' + nbDankTxt(r.g) + '.' : ' freut sich.'), null, null, 7000); renderPanel(); return true;
};
// jeder gelebte Tag: Wünsche kommen und vergehen, gute Freunde packen mit an; beim Zuschauen verschenkt die Figur selbst
const nbTag = (d) => {
  if (!nbListe().length) return; const t = tagNr(st.year, d), w = nbWunsch(); pachtTag();
  if (schuttAn() && !schuttRest() && t % SPERR === 0) { const m = matVon(); GARD.mat = Object.assign({}, m, { z: m.z + 10, b: m.b + 3 }); if (st.speed < 1) toast('Sperrmüll am Bordstein: 10 Ziegel und 3 Bretter sind noch gut.'); }
  if (w) { if (t - tagNr(w.y, w.d) > NBWUNSCH) st.nb[w.q.id] = Object.assign({}, nbSt(w.q.id), { l: t + (REG.nbPause || NBPAUSE), w: null }); }
  else if (d >= jt(120, 's') && d <= (REG.nbPause >= 20 && typeof kistenAn === 'function' && kistenAn() ? jt(250, 'm') : jt(310, 'a'))) {
    const L = nbListe().filter((q) => nbDa(q) && nbSt(q.id).l <= t).map((q) => ({ q, k: nbKann(q, d), r: nbKochWunsch(q) })).filter((e) => e.k.length || e.r.length).sort((a, b) => nbSt(a.q.id).f - nbSt(b.q.id).f || nbSt(a.q.id).l - nbSt(b.q.id).l)[0];
    if (L) { const W = L.r.length && (t % 2 || !L.k.length) ? L.r.map((id) => 'r:' + id) : L.k, k = W[t % W.length]; st.nb = Object.assign({}, st.nb, { [L.q.id]: { ...nbSt(L.q.id), l: 0, w: { k, kg: istKoch(k) ? 1 : nbMenge(k), y: st.year, d } } }); if (Object.values(st.nb).every((e) => e.l === 0 || e.l > t + 1)) nbKommt(L.q); }
  }
  const fr = nbListe().filter((q) => nbSt(q.id).f >= NBDANK[1]); if (fr.length && t % NBHILF === 0 && WX.rain[dI(d)] < 4 && schuttAn() && schuttRest()) { nbKarren(1); if (st.speed < 1) toast(fr[t % fr.length].n + ' war da und hat eine Karre Schutt weggeräumt.'); }
};
const nbKommt = (q) => { if (st.speed < 1) toast(q.n + ' ' + NBW.kommt, () => nbDialog(q.id), 'Ansehen'); };
const nbTasks = (d) => { const w = nbWunsch(); return w && nbHat(w) ? [{ key: 'schenk|' + w.q.id + '|' + w.y + '|' + w.d, b: -1, act: 'schenk', icon: 'bloom', btn: istKoch(w.k) ? 'Kochen' : 'Schenken', w: 3.5, sig: 'schenk|' + w.q.id, line: w.q.n + ' hätte gern ' + nbWas(w), nb: w.q.id }] : []; };
// Ein Wunsch, für den noch etwas fehlt, steht unter den Aufgaben. Die Meldung allein ist schnell verpasst.
const nbWunschK = () => { const w = nbWunsch(); return w && !nbHat(w) ? '<div class="czCard wish"><span class="czIco">' + basketSVG(UIC.wunschKorb) + '</span><p>' + esc(w.q.n) + ' hätte gern ' + esc(nbWas(w)) + '<small>' + esc(nbFehlt(w)) + (istKoch(w.k) ? '' : ' Ernte mehr davon, dann kannst du es ' + NBW.reich + '.') + '</small></p>' + tunKnopf('Ansehen', 'data-act="nachbarn"') + '</div>' : ''; };
const nbBild = (q) => '<canvas data-nbb="' + q.id + '" width="180" height="216"></canvas>'; // Brustbild
const nbLage = (q) => { const s = nbSt(q.id), n = NBDANK.find((v) => v > s.f); return !nbDa(q) ? 'Kommt, wenn der Garten ' + q.ab + ' Beete hat.' : s.w ? 'Wünscht sich ' + nbWas(s.w) + '. ' + nbFehlt(s.w) : s.f ? s.f + '-mal beschenkt.' + (n ? ' Noch ' + (n - s.f) + ' bis zum nächsten Dankeschön.' : ' Ein guter Freund des Gartens.') : NBW.schau; };
const nbDialog = (nur) => modal('<div class="kicker">' + NBW.am + '</div><h2 id="dlgT">' + (nur ? esc(nbVon(nur).n) : 'Nachbarn') + '</h2>' + (nur ? '' : '<div class="note">' + NBW.da + '</div>')
  + (nur ? [nbVon(nur)] : nbListe()).map((q) => { const w = nbSt(q.id).w; return '<div class="act nbK">' + nbBild(q) + '<p><b>' + esc(nur ? q.wer : q.n) + '</b><br>' + (nur ? esc(q.t) + '<br>' : esc(q.wer) + '. ') + nbLage(q) + '</p>' + (w ? '<button class="btn" data-nbs="' + q.id + '"' + (nbHat(w) ? '' : ' disabled') + '>' + (istKoch(w.k) ? 'Kochen' : 'Schenken') + '</button>' : '') + '</div>'; }).join(''),
(el) => { el.querySelectorAll('[data-nbb]').forEach((c) => { const g = c.getContext('2d'); const q = nbVon(c.dataset.nbb); g.scale(2.1, 2.1); g.translate(43 - CW / 2, -34); drawChr(g, nbChr(q), 'idle', 0, false, false, { angle: 'q' }); }); el.querySelectorAll('[data-nbs]').forEach((b) => { b.onclick = () => { zuDlg(); nbSchenken(b.dataset.nbs); }; }); });
const nbChr = (q) => Object.assign(sanChr(CHR0), { hat: 'keiner', extra: 'keins', over: 'keins', wetter: true, bootArt: 'stiefel' }, q.chr || {});
ACT.nachbarn = () => nbDialog();
OBJX.push({ k: 'besuch', mesh: () => (BESUCH.st && BESUCH.m && BESUCH.m.visible ? BESUCH.m : null), def: () => null, tipp: () => { nbDialog(BESUCH.p.nb.id); return true; } });
OBJX.push({ k: 'zaungast', mesh: () => (typeof ZAUNGAST !== 'undefined' && ZAUNGAST.da && ZAUNGAST.m && ZAUNGAST.m.visible ? ZAUNGAST.m : null), def: () => null, tipp: () => { if (ZAUNGAST.nb) { nbDialog(ZAUNGAST.nb.id); return true; } return false; } });
// ---- Hydrant ----
const hydOrt = () => (STR && STR.hydrant != null ? { x: strX('hydrant') - 0.42, z: strZ() + STR.gehweg - 0.36, look: { x: strX('hydrant'), z: strZ() + STR.gehweg - 0.32 } } : null);
CMD.hydrant = () => { const d = today(); if (!hydOk(d) || hasAct('hydrant', 'tonne', d)) return false; ACTS.push({ t: 'hydrant', b: 'tonne', d, y: st.year }); resim(); workGoal(); goal('hydrant'); return true; };
const hydFuellen = () => { if (!CMD.hydrant()) { toast(hydOk(today()) ? 'Die Fässer sind heute schon gefüllt.' : 'Bei Frost ist der Hydrant abgestellt.'); return; } const o = hydOrt(); if (isCozy()) figDo(o, 'kneel', sayV('hydrant'), drop, 'water'); if (!selbst) toast('Die Fässer sind voll.'); };
const hydTasks = (d) => (hydOk(d) && GIBT.speicher && !hasAct('hydrant', 'tonne', d) && d >= seas('tropfVon') && d <= seas('giessBis') && SIM.tank[dI(d)] < 0.12 * TANK && WX.rain[dI(d)] < 3 ? [{ key: 'hydrant|' + st.year + '|' + d, b: -1, act: 'hydrant', icon: 'dry', btn: 'Füllen', w: 6, sig: 'hydrant', line: 'Die Fässer sind fast leer: am Hydranten füllen' }] : []);
// Wasserstrahl, solange gefüllt oder gekühlt wird: ein Bogen vom Stutzen auf den Gehweg
const hydStrahl = new THREE.Group(); hydStrahl.visible = false; scene.add(hydStrahl);
const hydTick = (t) => {
  const o = hydOrt(), an = !!o && !st.roots && !!FIG.act && Math.hypot(FIG.x - o.x, FIG.z - o.z) < 0.4; hydStrahl.visible = an; if (!an) return;
  if (!hydStrahl.children.length) { const g = new THREE.SphereGeometry(0.05, 6, 5), m = [new THREE.MeshBasicMaterial({ color: STYLE.c('regen') }), new THREE.MeshBasicMaterial({ color: TOPF.schnee })]; for (let i = 0; i < 46; i++) hydStrahl.add(new THREE.Mesh(g, m[i % 3 ? 0 : 1])); }
  hydStrahl.children.forEach((q, i) => { const u = REDUCE ? (i + 0.5) / 46 : (t / 700 + i * 0.618) % 1, s = ((i * 7) % 11 - 5) / 5; q.position.set(o.look.x - 0.1 - 1.7 * u, 0.42 + 1.9 * u - 2.3 * u * u, o.look.z + s * 0.32 * u); q.scale.setScalar(0.7 + 0.8 * u); });
};
const hydZeig = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.75, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); scene.add(hydZeig);
OBJX.push({ k: 'hydrant', mesh: () => { const o = hydOrt(); hydZeig.visible = !!o && !st.roots; if (!o) return null; hydZeig.position.set(o.look.x, 0.36, o.look.z); hydZeig.updateMatrixWorld(); return hydZeig; },
  def: () => { const d = today(), da = hasAct('hydrant', 'tonne', d); return { t: 'Hydrant', i: hydOk(d) ? 'Mit dem großen Schlüssel aufdrehen: Das Wasser reicht für alle Fässer.' : 'Bei Frost ist er abgestellt.', a: [['hyd', da ? 'Fässer sind heute gefüllt' : 'Fässer füllen', hydOk(d) && !da, da ? '' : 'Bei Frost ist er abgestellt.'], isCozy() && heissJetzt(24) && ['hydk', 'Abkühlen', true]].filter(Boolean) }; },
  run: (a) => { objClose(); if (a === 'hyd') hydFuellen(); else CMD.spass('hydrant'); renderPanel(); } });
// ---- Samenbomben ----
const bombNein = (d) => (!STR ? 'Hier gibt es keinen kahlen Streifen.' : bombListe().length >= BOMBMAX ? 'Am Zaun blüht es schon überall.' : !bombZeit(d) ? 'Geworfen wird im Frühling oder im Herbst.' : !Object.keys(st.seeds).length ? 'Dafür brauchst du erst eigene Samen.' : bombListe().some((o) => o.y === st.year && Math.abs(o.d - d) < 20) ? 'Die letzte ist noch frisch. In ein paar Wochen geht es weiter.' : '');
CMD.bombe = () => {
  const d = today(); if (bombNein(d)) return null; const L = bombListe(), W = GARD.lawn.w - 1.6, frei = Array.from({ length: BOMBMAX }, (_, i) => -W / 2 + W * i / (BOMBMAX - 1)).filter((x) => !L.some((o) => Math.abs(o.x - x) < 0.6) && Math.abs(x - strX('tor')) > 0.7); if (!frei.length) return null;
  const o = { x: Math.round(frei[(d * 7 + L.length) % frei.length] * 100) / 100, z: Math.round((strZ() - 0.26) * 100) / 100, y: st.year, d }; GARD.bomben = L.concat([o]); goal('bombe'); resim(); save(); return o;
};
const bombWerfen = () => { const n = bombNein(today()), o = CMD.bombe(); if (!o) { toast(n || 'Hier ist kein Platz mehr.'); return; } if (isCozy()) figDo({ x: o.x, z: strZ() - 1.1 }, 'reach', sayV('bombe'), sprout); if (!selbst) toast('Erde, Lehm und Samen, zur Kugel gerollt. Nach sechs Wochen wird es dort bunt.'); renderPanel(); };
const bombG = new THREE.Group(); scene.add(bombG); let bombK = '';
const bombTick = () => {
  const d = today(), L = st.roots ? [] : bombListe(), key = JSON.stringify(L.map((o) => [o.x, GARD.lawn.d, bombBlueht(o, d) ? 2 : (st.year - o.y) * 365 + d - o.d >= 14 && d > jt(80, 's') && d < jt(320, 'a') ? 1 : 0])); if (key === bombK) return; bombK = key; teileWeg(bombG); while (bombG.children.length) bombG.children.pop(); if (!L.length) return;
  const T = bauTeile(bombG); JSON.parse(key).forEach(([x, , s], n) => { const z = strZ() - 0.26;  const r = zufall(n * 977 + Math.round(x * 100) + 5000); if (!s) { T.geo(new THREE.SphereGeometry(0.05, 7, 5), TOPF.bronze, x, 0.03, z); return; }
    for (let i = 0; i < 13; i++) { const a = r() * 6.3, q = 0.5 * Math.sqrt(r()), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q * 0.4, h = s < 2 ? 0.08 + 0.06 * r() : 0.2 + 0.22 * r(); T.stab([px, 0, pz], [px + 0.03, h, pz], 0.012, TOPF.waldgruen, 4); if (s > 1) T.geo(new THREE.DodecahedronGeometry(0.05 + 0.02 * r(), 0), TOPF[['zinnober', 'ocker', 'papier', 'altrosa'][i % 4]], px + 0.03, h, pz); else T.geo(new THREE.DodecahedronGeometry(0.045, 0), TOPF.maigruen, px, h, pz); } }); T.fertig();
};
const strTasks = (d) => hydTasks(d).concat(nbTasks(d));
const strTun = (t) => { if (t.act === 'hydrant') hydFuellen(); else nbSchenken(t.nb); };

// ---------- Bauen braucht Zeit und Wetter, Ausbaustufen (Roadmap Phase 6.4) ----------
// Der Baukasten plant nur; gebaut wird Schritt für Schritt an Tagen, deren Wetter passt. Fertig gilt das Neue.
const BAUC = STYLE.g('bauten'); // Farben der Bauteile im Stil-Paket (00d-stil-bauten.js)
const BQUEUE_MAX = 4;
const bqList = () => (Array.isArray(GARD.bqueue) ? GARD.bqueue : []);
CMD.build = (o) => {
  const rec = sanBuild(Object.assign({}, o, { y: st.year, d: today() }));
  if (!rec) { if (!GARD.build) delete GARD.build; buildKey = ''; resim(); return false; }
  if (GARD.build) {
    if (bqList().length >= BQUEUE_MAX) { toast('Die Bauliste ist voll (höchstens ' + BQUEUE_MAX + ' vorgemerkte Bauten).'); return false; }
    GARD.bqueue = bqList().concat([rec]);
    toast('Als Nächstes vorgemerkt: ' + buildName(rec) + '. ' + bauFrei() + '.');
    resim(); return true;
  }
  GARD.build = rec; buildKey = ''; resim(); return true;
};
// an der Werkbank bauen: mit Werkbank; läuft eine Baustelle, wird es eingereiht
CMD.craft = (item) => { if (!CRAFT[item] || !(GARD.ups && GARD.ups.bench)) return; CMD.build({ k: 'craft', item, steps: CRAFT[item].steps }); };
CMD.buildStop = () => { if (GARD.build && GARD.build.mat) matMinus(GARD.build.mat, -1); /* das Material kommt zurück */ delete GARD.build; buildKey = ''; bqStartNext(); resim(); };
CMD.bqDel = (i) => { const L = bqList(); if (i < 0 || i >= L.length) return; const [rem] = L.splice(i, 1); if (rem && rem.mat) matMinus(rem.mat, -1); if (!L.length) delete GARD.bqueue; toast('Aus der Bauliste gestrichen: ' + buildName(rem)); resim(); };
CMD.bqUp = (i) => { const L = bqList(); if (i <= 0 || i >= L.length) return; const [it] = L.splice(i, 1); L.unshift(it); resim(); };
// Ausbau sofort (Editor, Tests): ohne Baustelle
CMD.ups = (u) => { const o = sanUps(u); if (Object.keys(o).length) GARD.ups = o; else delete GARD.ups; placeProps(); resim(); };
// Schlauch am Wasserhahn: 'hahn' (Standard, Leitungswasser) oder 'tonne' (erst die Tonne leeren)
CMD.hose = (v) => { if (v === 'tonne' && hahnOn()) GARD.hose = 'tonne'; else delete GARD.hose; resim(); };
const buildName = (B) => (B.k === 'steg' ? 'Brücke über den Kanal' : B.k === 'platz' ? REG.vorrat.platz[B.art][0] : B.k === 'tisch' ? TISCHG[B.s].n + ' am Zaun' : B.k === 'deko' ? dekoBauName(B) : B.k === 'wand' ? 'Wandbild' : B.k === 'hoch' ? hochBauName(B) : B.k === 'robo' ? ROBO[B.robo.k].n : B.k === 'arm' ? armBauName(B) : B.k === 'form' ? formBauName(B) : B.k === 'huelle' ? hBauName(B) : B.k === 'stall' ? NUTZ[B.nutz.k].bau || 'Stall für ' + NUTZ[B.nutz.k].n : B.k === 'land' ? landDef().n : B.k === 'kit' ? 'Umbau ' + SHN().am : B.k === 'craft' ? CRAFT[B.item].n + ' an der Werkbank' : (B.on ? '' : 'Abbau: ') + UPS[B.up].n);
const bqStartNext = () => {
  const L = bqList(); if (!L.length || GARD.build) return;
  const nx = L.shift(); if (!L.length) delete GARD.bqueue;
  const rec = sanBuild(Object.assign({}, nx, { y: st.year, d: today() }));
  if (rec) { GARD.build = rec; buildKey = ''; toast('Nächster Bau gestartet: ' + buildName(rec) + '.'); }
};
const buildFinish = () => {
  const B = GARD.build; if (!B) return; const was = buildName(B); delete GARD.build;
  if (B.k !== 'up' || B.on) jourBau(figN() + ' hat gebaut: ' + was + '.', B.k === 'land' ? { x: LAWN.x, z: LAWN.z, w: LAWN.w * 0.8 } : bauOrt(B));
  const fin = () => { bqStartNext(); };
  if (B.k === 'steg') { buildKey = ''; stegFertig(B); fin(); return; }
  if (B.k === 'deko') { buildKey = ''; dekoFertig(B); fin(); return; }
  if (B.k === 'platz') { buildKey = ''; platzFertig(B); fin(); return; }
  if (B.k === 'tisch') { buildKey = ''; tischFertig(B); fin(); return; }
  if (B.k === 'wand') { buildKey = ''; wandFertig(B); fin(); return; }
  if (B.k === 'hoch') { buildKey = ''; hochFertig(B); fin(); return; }
  if (B.k === 'robo') { buildKey = ''; roboFertig(B.robo); fin(); return; }
  if (B.k === 'arm') { buildKey = ''; armBauFertig(B); fin(); return; }
  if (B.k === 'form') { buildKey = ''; formBauFertig(B); fin(); return; }
  if (B.k === 'huelle') { buildKey = ''; hBauFertig(B); fin(); return; }
  if (B.k === 'stall') { buildKey = ''; nutzEinzug(B.nutz); fin(); return; }
  if (B.k === 'land') { buildKey = ''; landSchritt(); if (isCozy()) say(sayV('build_done'), 3200); fin(); return; }
  if (B.k === 'craft') { const t = B.item === 'nest' ? 'Der Nistkasten ist fertig und hängt am Baum.' : 'Die Vogelscheuche ist fertig. Unter „Bauen“ kannst du sie aufstellen.'; if (B.item === 'nest') CMD.nest(); else { GARD.made = { scare: true }; resim(); } toast(t); if (isCozy()) say(sayV('build_done'), 3200); buildKey = ''; fin(); return; }
  if (B.k === 'kit') GARD.shed.kit = B.kit;
  else { const u = Object.assign({}, GARD.ups || {}); if (B.on) u[B.up] = true; else delete u[B.up]; if (Object.keys(u).length) GARD.ups = u; else delete GARD.ups; }
  shedTick(); placeProps(); buildGrid(); resim();
  const t = B.k === 'kit' ? 'Der Umbau ' + SHN().am + ' ist fertig.' : B.on ? UPS[B.up].n + ' ist fertig.' : UPS[B.up].n + ' ist abgebaut.';
  toast(t); if (isCozy()) say(sayV('build_done'), 3200); fin();
};
// einmal am Tag nachsehen, ob die Baustelle fertig ist; in Cozy arbeitet die Figur dann am Schuppen
let buildKey = '', buildSt = null;
const buildNow = () => { const B = GARD.build; if (!B) return null; const k = JSON.stringify(B) + '|' + today() + '|' + st.year; if (k !== buildKey) { buildKey = k; buildSt = buildAt(B, today()); } return buildSt; };
let buildWorkD = -1;
const buildTick = () => {
  const r = buildNow(); if (!r) return;
  if (r.done) { buildFinish(); return; }
  const d = today();
  if (isCozy() && st.speed > 0 && st.speed < 1 && d !== buildWorkD && d > GARD.build.d && !FIG.queue && !FIG.act && !FIG.path.length) {
    buildWorkD = d;
    figDo(GARD.build.k === 'steg' ? stegOrt(GARD.build.steg) : GARD.build.k === 'platz' ? shedVorn() : GARD.build.k === 'tisch' ? tischOrt() : GARD.build.k === 'deko' ? dekoBauOrt(GARD.build) : GARD.build.k === 'wand' ? wandOrt() : GARD.build.k === 'hoch' ? hochBauOrt(GARD.build) : GARD.build.k === 'robo' ? { x: GARD.build.robo.x, z: GARD.build.robo.z + 0.5 } : GARD.build.k === 'arm' ? armBauOrt(GARD.build) : GARD.build.k === 'form' ? formBauOrt(GARD.build) : GARD.build.k === 'huelle' ? hBauOrt(GARD.build) : GARD.build.k === 'stall' ? nTor(GARD.build.nutz) : GARD.build.k === 'land' ? landPlatz() : shedSpot(), 'kneel', sayV(r.wait ? 'build_wait' : GARD.build.k === 'form' ? 'form_bau' : GARD.build.k === 'huelle' ? 'huelle_bau' : 'build_go'));
  }
};
// 149: Läuft eine Baustelle, lassen sich bis zu vier weitere einreihen („Danach bauen“).
const bauFrei = () => { const e = GARD.build ? bauStand().eta : 0; return e ? 'Frei ab ' + fmt(Math.min(366, e + 1)) : 'Frei im neuen Jahr'; };
const bauKnopf = (wort) => (GARD.build ? (bqList().length < BQUEUE_MAX ? 'Danach bauen' : bauFrei()) : wort);
const bauGrund = () => 'Erst wird die andere Baustelle fertig: ' + buildName(GARD.build) + '. ' + bauFrei() + '.';
let bauDlgFn = null, bauRueck = null, bauDlgBound = false;
const bauDlgMerke = (fn) => { bauDlgFn = fn || null; if (!bauDlgBound && typeof dlg !== 'undefined' && dlg && dlg.addEventListener) { bauDlgBound = true; dlg.addEventListener('close', () => { bauDlgFn = null; }); } };
const bauKnopfOk = (btn, wasBau, platz) => {
  if (!btn) return;
  const txt = wasBau ? 'In der Bauliste, Platz ' + platz : 'Gestartet';
  btn.textContent = txt; btn.disabled = true;
  setTimeout(() => { if (btn.isConnected && btn.textContent === txt) btn.textContent = txt; }, 1600);
};
const bauPlatzStart = (reopenFn, startFn) => {
  const y = dlg.open ? $('#dlgIn').scrollTop || dlg.scrollTop : 0;
  bauRueck = reopenFn ? { fn: reopenFn, y } : null;
  if (dlg && dlg.open) zuDlg();
  startFn();
};
const bauPlatzZurueck = () => {
  if (!bauRueck) return;
  const r = bauRueck; bauRueck = null;
  setTimeout(() => {
    if ((dlg && dlg.open) || treePlace) return;
    r.fn();
    if (r.y) { $('#dlgIn').scrollTop = r.y; dlg.scrollTop = r.y; } // je nach Breite scrollt das Fenster oder sein Inhalt
  }, 60);
};
const bauNotiz = () => {
  if (!GARD.build) return '';
  const L = bqList(), qh = L.length ? '<div class="note bauListe"><b>Bauliste (' + L.length + '):</b> ' + L.map((q, i) => '<span class="bauItem">' + (i + 1) + '. ' + esc(buildName(q)) + (i > 0 ? ' <button class="omX" data-act="bqUp" data-i="' + i + '" aria-label="Nach oben">↑</button>' : '') + ' <button class="omX" data-act="bqDel" data-i="' + i + '" aria-label="Aus der Bauliste streichen">×</button></span>').join(' · ') + '</div>' : '';
  return '<div class="bauNotiz"><div class="note"><b>Gerade wird gebaut.</b> ' + esc(buildLine(GARD.build)) + '</div>' + qh + '<button class="btn ghost" data-act="baustelle">Zur Baustelle</button></div>';
};
const bauNotizBind = (el) => {
  if (!el) return;
  el.querySelectorAll('.bauNotiz [data-act]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const a = btn.dataset.act;
      if (a === 'bqDel' || a === 'bqUp' || a === 'baustelle') ACT[a](btn);
    };
  });
};
ACT.bqDel = (el) => { CMD.bqDel(+(el && el.dataset ? el.dataset.i : -1)); renderPanel(); if (bauDlgFn && dlg && dlg.open) bauDlgFn(); };
ACT.bqUp = (el) => { CMD.bqUp(+(el && el.dataset ? el.dataset.i : -1)); renderPanel(); if (bauDlgFn && dlg && dlg.open) bauDlgFn(); };
const bauOrt = (B) => (B.k === 'steg' ? stegOrt(B.steg) : B.k === 'platz' ? shedVorn() : B.k === 'tisch' ? tischOrt() : B.k === 'deko' ? dekoBauOrt(B) : B.k === 'wand' ? wandOrt() : B.k === 'hoch' ? hochBauOrt(B) : B.k === 'robo' ? B.robo : B.k === 'arm' ? armBauOrt(B) : B.k === 'form' ? formBauOrt(B) : B.k === 'huelle' ? hBauOrt(B) : B.k === 'stall' ? B.nutz : B.k === 'land' ? landPlatz() : GARD.shed || shedVorn());
ACT.baustelle = () => { const B = GARD.build; if (dlg.open) zuDlg(); if (!B) return; if (st.lvl !== 'garden') goGarden(); const o = bauOrt(B); folgePause(); animTo({ tx: o.x, tz: o.z, ppm: fitGarden() * 1.7 }, 700); toast(buildLine(B), null, null, 6000, true); };
// Text für Menü und Baukasten
const buildLine = (B) => {
  const r = buildNow() || buildAt(B, today()), s = B.steps[r.step], eta = buildEta(B), n = B.steps.length;
  return buildName(B) + ': Schritt ' + (B.k === 'land' ? landStand() + 1 : Math.min(n, r.step + 1)) + ' von ' + (B.k === 'land' ? LANDZAHL : n) + (s ? ' (' + s[2] + (BRULE[s[0]] ? ', ' + BRULE[s[0]] : '') + ')' : '') + '. '
    + (r.wait ? r.wait + ' ' : '') + (eta ? 'Fertig voraussichtlich am ' + fmt(eta) + '.' : 'Dieses Jahr wird es nicht mehr fertig.');
};
const stepsHtml = (steps) => '<ol class="bSteps">' + steps.map(([r, n, t]) => '<li>' + esc(t) + ' <small>' + n + (n === 1 ? ' Tag' : ' Tage') + (BRULE[r] ? ', ' + BRULE[r] : '') + '</small></li>').join('') + '</ol>';
// voraussichtliches Ende eines Plans, als hätte man ihn heute begonnen
const planEta = (o) => buildEta(sanBuild(Object.assign({}, o, { y: st.year, d: today() })));
// ---------- Gerüst, Material, Werkbank, Werkzeugwand ----------
const buildG = new THREE.Group(); propsG.add(buildG);
const upsG = new THREE.Group(); propsG.add(upsG);
const woodM = lam(BAUC.holz), woodD = lam(BAUC.holzD), metM = lam(BAUC.metall), tarpM = lam(BAUC.plane);
let buildVis = '';
const GERUEST = 0.55; // Abstand der Stangen zur Wand: weiter außen als der Dachüberstand
const gAdd = (G, geo, m, x, y, z, ry) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (ry) o.rotation.y = ry; G.add(o); return o; };
const gGrp = (G, x, z, s) => { const o = new THREE.Group(); o.position.set(x, 0, z); o.scale.set(...s); G.add(o); return o; };
const WERKB = { x: 0.42, s: [2.4, 2.55, 2.5] }; // Werkbank: 1,3 m lang, 0,9 m hoch; Mitte 0,42 m neben der linken Wand
const gClear = (G) => { G.children.slice().forEach((o) => { G.remove(o); o.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); }); };
// Platz des Sprenklers: am Beetrand auf der Seite zum Schuppen (der Schlauch muss nicht über das Beet), Strahl zeigt zur Beetmitte
const sprSpot = (b) => {
  const dx = SHED.x - b.x, dz = SHED.z - b.z, cl = (v, m) => Math.max(-m, Math.min(m, v));
  return Math.abs(dx) / (b.w / 2) > Math.abs(dz) / (b.d / 2) ? [b.x + Math.sign(dx) * (b.w / 2 + 0.16), b.z + cl(dz, b.d / 4)] : [b.x + cl(dx, b.w / 4), b.z + Math.sign(dz) * (b.d / 2 + 0.16)];
};
const visTick = () => {
  const B = GARD.build, U0 = GARD.ups;
  let uk = ''; if (U0) for (const key0 in U0) if (U0[key0]) uk += key0 + ',';
  let bk = ''; if (U0 && U0.sprinkler) for (let i = 0; i < BEDS.length; i++) { const b = BEDS[i]; bk += b.x + ',' + b.z + ',' + b.d + ',' + b.h + ';'; }
  const k = (B ? B.k + ',' + B.steps.length + ',' + (B.kit ? B.kit.size + ',' + B.kit.roof : '') : '0') + '|' + uk + '|' + SHED.x + ',' + SHED.z + ',' + SHED.w + ',' + SHED.d + ',' + SHED.h + ',' + ((GARD.shed && GARD.shed.rot) || 0) + '|' + bk + '|' + gelKey();
  if (k === buildVis) return; buildVis = k; gClear(buildG); gClear(upsG);
  const x = SHED.x, z = SHED.z, W = SHED.w, D = SHED.d, H = SHED.h, wbl = werkbankLok();
  const an = (G, lx, lz, s, ry) => { const [px, pz] = shedW(lx, lz), o = gGrp(G, px, pz, s); o.rotation.y = shedAngle() + (ry || 0); return o; }, bankAn = (G) => { const o = an(G, wbl[0], wbl[1], WERKB.s, amHaus() ? -Math.PI / 2 : 0); o.position.y = bodenY(); return o; };
  if (B && B.k === 'craft') { // auf der Werkbank: Latten im Kreuz oder ein halber Kasten
    const wb = bankAn(buildG), bx = 0, bz = 0, by = 0.37;
    if (B.item === 'nest') { gAdd(wb, new THREE.BoxGeometry(0.09, 0.11, 0.08), woodM, bx, by + 0.055, bz + 0.05); gAdd(wb, new THREE.BoxGeometry(0.1, 0.012, 0.1), woodD, bx, by + 0.006, bz - 0.12); }
    else { gAdd(wb, new THREE.BoxGeometry(0.03, 0.02, 0.46), woodM, bx, by + 0.01, bz); gAdd(wb, new THREE.BoxGeometry(0.22, 0.02, 0.03), woodM, bx, by + 0.03, bz + 0.12); gAdd(wb, new THREE.BoxGeometry(0.1, 0.04, 0.1), lam(BAUC.nistBrett), bx, by + 0.02, bz - 0.18); }
  } else if (B && B.k !== 'steg' && B.k !== 'land' && B.k !== 'stall' && B.k !== 'form' && B.k !== 'huelle' && B.k !== 'arm' && B.k !== 'robo' && B.k !== 'hoch' && B.k !== 'deko' && B.k !== 'wand' && B.k !== 'tisch') {
    // Bretter und Ziegel vor der linken Ecke
    const st0 = an(buildG, -W / 2 - 0.3, D / 2 + 0.75, [2.4, 2, 2.4]), px = 0, pz = 0;
    for (let i = 0; i < 4; i++) gAdd(st0, new THREE.BoxGeometry(0.5, 0.03, 0.09), i % 2 ? woodD : woodM, px, 0.02 + i * 0.032, pz + (i % 2) * 0.01, 0.12 * (i % 3 - 1));
    gAdd(st0, new THREE.BoxGeometry(0.16, 0.12, 0.12), lam(BAUC.ziegel), px + 0.12, 0.06, pz - 0.16);
    if (B.k === 'kit') {
      // Gerüst um Wand und Dachüberstand, so groß wie der größere von altem und geplantem Schuppen, gedreht wie er
      const P = shedDim(B.kit), gw = Math.max(W, P.w), gd = Math.max(D, P.d), gh = Math.max(H, P.h), ox = gw / 2 + GERUEST, oz = gd / 2 + GERUEST, top = Math.max(SHED.top + gh - H, gh + 0.85) + 0.2;
      const Q = new THREE.Group(); Q.position.set(x, 0, z); Q.rotation.y = shedAngle(); Q.userData.geruest = 1; buildG.add(Q);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => gAdd(Q, new THREE.CylinderGeometry(0.025, 0.025, top, 6), metM, a * ox, top / 2, b * oz));
      [gh * 0.5, gh + 0.08].forEach((y) => {
        gAdd(Q, new THREE.BoxGeometry(2 * ox, 0.04, 0.3), woodM, 0, y, oz);
        gAdd(Q, new THREE.BoxGeometry(0.3, 0.04, 2 * oz), woodM, ox, y, 0);
        gAdd(Q, new THREE.BoxGeometry(2 * ox, 0.025, 0.025), metM, 0, y + 0.5, oz);
      });
      const tp = gAdd(Q, new THREE.BoxGeometry(2 * ox, 0.01, 2 * oz), tarpM, 0, top, 0); tp.rotation.z = 0.04;
    }
  }
  const U = GARD.ups || {};
  if (U.bench) { // Werkbank an der linken Wand, mit Schraubstock und Kiste
    const wb = bankAn(upsG), bx = 0, bz = 0, bh = 0.34;
    gAdd(wb, new THREE.BoxGeometry(0.24, 0.04, 0.52), woodM, bx, bh, bz);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => gAdd(wb, new THREE.BoxGeometry(0.03, bh, 0.03), woodD, bx + a * 0.09, bh / 2, bz + b * 0.22));
    gAdd(wb, new THREE.BoxGeometry(0.2, 0.02, 0.46), woodD, bx, 0.08, bz);
    gAdd(wb, new THREE.BoxGeometry(0.06, 0.06, 0.07), lam(BAUC.nutzBlau), bx + 0.05, bh + 0.05, bz + 0.18);
    gAdd(wb, new THREE.BoxGeometry(0.12, 0.07, 0.1), lam(BAUC.rot), bx - 0.02, bh + 0.055, bz - 0.15);
  }
  if (U.hahn) { // Wasserhahn an der Vorderwand (Befestigungspunkt hn, wandert mit dem Schuppen), Schlauch zum nächsten Sprenkler
    const G = new THREE.Group(), p = shedPt('hn'); G.position.copy(p); G.rotation.y = shedAngle(); G.scale.setScalar(1.8); upsG.add(G);
    const brass = lam(BAUC.messing), red = lam(BAUC.rot), hoseM = lam(BAUC.schlauch);
    gAdd(G, new THREE.BoxGeometry(0.08, 0.1, 0.012), metM, 0, 0, 0.006);
    const body = gAdd(G, new THREE.CylinderGeometry(0.013, 0.013, 0.08, 10), brass, 0, 0, 0.05); body.rotation.x = Math.PI / 2;
    gAdd(G, new THREE.CylinderGeometry(0.011, 0.011, 0.045, 10), brass, 0, -0.022, 0.083);
    gAdd(G, new THREE.CylinderGeometry(0.004, 0.004, 0.03, 6), brass, 0, 0.025, 0.04); gAdd(G, new THREE.BoxGeometry(0.06, 0.01, 0.016), red, 0, 0.042, 0.04);
    gAdd(G, new THREE.CylinderGeometry(0.05, 0.05, 0.002, 14), lam(BAUC.hahnFleck), 0, -p.y / 1.8 + 0.003, 0.14);
    if (!U.sprinkler) { const c = gAdd(G, new THREE.TorusGeometry(0.055, 0.011, 6, 16), hoseM, -0.17, 0.1, 0.03); c.scale.set(1, 1, 1); gAdd(G, new THREE.BoxGeometry(0.02, 0.02, 0.03), metM, -0.17, 0.165, 0.015); }
    else if (BEDS.length) { // Schlauch über den Rasen zum nächsten Sprenkler
      const nb = BEDS.slice().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0], [tx, tz] = sprSpot(nb);
      const a = new THREE.Vector3(p.x + Math.sin(shedAngle()) * 0.0, 0.2, p.z), b = new THREE.Vector3(p.x, 0.012, p.z + 0.35), c2 = new THREE.Vector3((p.x + tx) / 2, 0.012, (p.z + 0.35 + tz) / 2), e = new THREE.Vector3(tx, 0.025, tz);
      gAdd(upsG, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, b, c2, e]), 24, 0.008, 6), hoseM, 0, 0, 0);
    }
  }
  if (U.sprinkler) BEDS.forEach((b) => { // Sprenkler vorn am Beetrand: Fuß, Rohr, drehender Kopf
    const [sx, sz] = sprSpot(b), G = new THREE.Group(); G.position.set(sx, b.y0, sz); upsG.add(G); G.userData.dir = Math.atan2(b.x - sx, -(b.z - sz));
    gAdd(G, new THREE.CylinderGeometry(0.05, 0.065, 0.02, 12), lam(BAUC.schlauch), 0, 0.01, 0); gAdd(G, new THREE.CylinderGeometry(0.011, 0.011, 0.11, 8), metM, 0, 0.075, 0);
    const hd = gAdd(G, new THREE.BoxGeometry(0.09, 0.022, 0.022), lam(BAUC.sprenkler), 0, 0.14, 0); hd.userData.head = 1;
    G.userData.spr = b;
  });
  if (U.pump) { // Schlauchtrommel neben der Tonne, Schlauch hängt über den Rand
    const TM = tankMass(), rx = BARREL.x + tankHalb()[0] + 0.155, rz = BARREL.z + 0.34, hoseM = lam(BAUC.schlauchTonne);
    const reel = gAdd(upsG, new THREE.TorusGeometry(0.1, 0.035, 8, 18), hoseM, rx, 0.16, rz); reel.rotation.y = Math.PI / 2;
    gAdd(upsG, new THREE.BoxGeometry(0.03, 0.26, 0.03), metM, rx, 0.13, rz - 0.13); gAdd(upsG, new THREE.BoxGeometry(0.03, 0.26, 0.03), metM, rx, 0.13, rz + 0.13);
    const arc = gAdd(upsG, new THREE.TorusGeometry(0.16, 0.012, 6, 14, Math.PI), hoseM, rx - 0.24, TM.h * 0.86, BARREL.z + 0.17); arc.rotation.y = 0.5;
  }
  if (U.tools) { // Werkzeugwand vorn rechts neben der Tür
    const wz = amHaus() ? an(upsG, -W / 2 + 1.75, -D / 2 + 0.1, [2.2, 2.1, 2.2]) : an(upsG, W / 2 - 0.35, D / 2 + 0.05, [2.2, 2.1, 2.2]), tx = 0, tz = 0; wz.position.y = bodenY();
    gAdd(wz, new THREE.BoxGeometry(0.15, 0.32, 0.015), lam(BAUC.werkzeugBrett), tx, 0.62, tz);
    [[-0.045, BAUC.werkzeugGrau, 0.2], [0, BAUC.werkzeugBraun, 0.24], [0.045, BAUC.werkzeugGruen, 0.16]].forEach(([dx, c, l]) => gAdd(wz, new THREE.BoxGeometry(0.014, l, 0.014), lam(c), tx + dx, 0.62 - (0.24 - l) / 2, tz + 0.015));
  }
};
OBJRUN.buildStop = () => CMD.buildStop();
ACT.buildStop = () => CMD.buildStop();
// ---------- Sprenkler in Betrieb: Wasserbogen an Tagen, an denen das Modell ihn laufen lässt (SIM.spr) ----------
// Morgens im Lauf des Tages (Spielzeit steht still: immer), je Beet ein Fächer aus Tropfen, der Kopf dreht sich.
const sprDrops = [], sprDropM = new THREE.MeshBasicMaterial({ color: BAUC.spritzer, transparent: true, opacity: 0.85 });
const sprRun = (b) => { const d = Math.floor(st.day), q = dI(d); if (!SIM || !SIM.spr || st.roots) return false; const a = SIM.spr[BEDS.indexOf(b)]; if (!a || !a[q]) return false; if (st.speed <= 0) return true; const f = st.day - d; return f >= 0.2 && f < 0.5; };
const sprTick = (t) => {
  const run = [];
  if (GARD.ups && GARD.ups.sprinkler) upsG.children.forEach((G) => { if (!G.userData.spr) return; const on = sprRun(G.userData.spr); G.children.forEach((o) => { if (o.userData.head) o.rotation.y = on ? t / 140 : 0.6; }); if (on) run.push(G); });
  const need = run.length * 18; while (sprDrops.length < need) { const m = new THREE.Mesh(blosGeo, sprDropM); m.scale.setScalar(0.013); m.visible = false; scene.add(m); sprDrops.push(m); }
  sprDrops.forEach((m, i) => {
    const G = run[Math.floor(i / 18)]; if (!G || REDUCE) { m.visible = false; return; }
    const u = ((t / 700) + (i % 18) / 18) % 1, a = G.userData.dir + Math.sin(t / 1300 + i % 3 * 0.1) * 0.9 + ((i % 18) - 8.5) * 0.03, r = 0.08 + 0.55 * u;
    m.visible = true; m.position.set(G.position.x + Math.sin(a) * r, G.position.y + 0.14 + 0.3 * 4 * u * (1 - u), G.position.z - Math.cos(a) * r);
  });
};
// ---------- Schuppen verschieben (Cozy, Objektmenü) ----------
// Der Schuppen mit Tonnen und Werkbank braucht Rasen, mit Abstand zu Beeten, Bäumen, Kompost und Teich.
// Die Vorschau sagt, wie viele Felder dort im Juni eine Stunde Sonne oder mehr verlieren (dasselbe Lichtmodell wie die Hecke).
const shedFoot = (x, z, rot) => shedRect(-SHED.w / 2 - (GARD.ups && GARD.ups.bench ? 0.75 : 0.15), SHED.w / 2 + tankRaum(), -SHED.d / 2 - 0.15, SHED.d / 2 + 0.4, x, z, rot);
const shedSpotAt = (x, z, rot) => {
  x = Math.round(x * 20) / 20; z = Math.round(z * 20) / 20; const f = shedFoot(x, z, rot);
  for (const [px, pz] of [[f.x0, f.z0], [f.x1, f.z0], [f.x0, f.z1], [f.x1, f.z1]]) if (!inLawn(px, pz, -0.1)) return null;
  // Ein Weg darf unter dem Schuppen enden: mit den echten Maßen bliebe zwischen den Wegen sonst kaum ein Platz (Etappe F2)
  const S0 = shedFoot(SHED.x, SHED.z), mine = ([t, bx, bz]) => bx >= S0.x0 - 0.05 && bx <= S0.x1 + 0.05 && bz >= S0.z0 - 0.05 && bz <= S0.z1 + 0.05 && !GARD.trees.some((q) => q.x === bx && q.z === bz) && !BEDS.some((b) => b.x === bx && b.z === bz);
  if (blockers().filter((b) => !mine(b)).some(([t, bx, bz, a, b]) => { const hw = a, hd = t === 'r' ? b : a; return bx + hw > f.x0 - 0.15 && bx - hw < f.x1 + 0.15 && bz + hd > f.z0 - 0.15 && bz - hd < f.z1 + 0.15; })) return null;
  if (wegIn((f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2, (f.x1 - f.x0) / 2, (f.z1 - f.z0) / 2)) return null;
  return { x, z };
};
const shedShadeEst = (x, z, rot) => { const sun = sunSamples(172), HS = shedWalls(x, z, rot); return cells.filter((c) => sun.filter(([, , sx, sy, sz]) => hedgeHit(HS, c.x, c.h, c.z, sx, sy, sz)).length >= 2); };
const shedPrevG = new THREE.PlaneGeometry(1, 1);
const shedPlaceStart = () => {
  if (st.lvl !== 'garden') goGarden(); objClose();
  let rot = GARD.shed.rot || 0; const teile = [shedG].concat(tankMass().frei ? [] : [barrel, barrel2, hose2]).filter((m) => m.visible); // Vorschau: das Haus selbst mit Tonne
  treePlace = { pick: null, heim: { n: SHN().n, o: GARD.shed }, gen: {
    dreh: () => { rot = (rot + 90) % 360; }, ende: () => teile.forEach((m) => { m.visible = true; }),
    spotAt: (x, z) => shedSpotAt(x, z, rot), rect: (p) => { const f = shedFoot(p.x, p.z, rot); return [f.x0, f.x1, f.z0, f.z1]; },
    draw: (G, p) => { teile.forEach((m) => { m.visible = !p; }); if (!p) return; const W = new THREE.Group(), I = new THREE.Group(); W.position.set(p.x, 0, p.z); W.rotation.y = (rot - (GARD.shed.rot || 0)) * Math.PI / 180; I.position.set(-SHED.x, 0, -SHED.z); teile.forEach((m) => { const c = m.clone(); c.visible = true; I.add(c); }); W.add(I); G.add(W);
      const f = shedFoot(p.x, p.z, rot), m = new THREE.Mesh(shedPrevG, pondPrevM); m.scale.set(f.x1 - f.x0, f.z1 - f.z0, 1); m.rotation.x = -Math.PI / 2; m.position.set((f.x0 + f.x1) / 2, 0.03, (f.z0 + f.z1) / 2); m.renderOrder = 3; G.add(m); },
    text: (p) => { if (!p) return 'Schuppen: neuen Platz im Rasen antippen'; const h = shedShadeEst(p.x, p.z, rot), b = [...new Set(h.map((c) => c.b.id))]; return (h.length ? 'Hier nimmt er ' + h.length + ' Feldern (' + beetQs(b) + mj(') im Juni eine Stunde Sonne oder mehr') : 'Hier wirft er keinen Schatten auf die Beete') + '. Tür nach ' + TUERNACH[rot]; },
    wert: (p) => shedShadeEst(p.x, p.z, rot).length + (Math.hypot(p.x - SHED.x, p.z - SHED.z) < 1.2 ? 100 : 0) /* nicht dort, wo er schon steht */, go: 'Hierher verschieben', no: 'Dort ist kein Platz: Der Schuppen mit Tonne braucht Rasen und Abstand zu Beeten, Bäumen, Kompost und Teich.',
    done: (p) => { CMD.shedMove({ x: p.x, z: p.z, rot }); undoToast(SHN().n + ' verschoben, was daran hängt, ist mitgekommen'); if (isCozy()) figDo(shedVorn(), 'kneel', sayV('done'), heart, 'clear'); }
  } };
  holdTime(); tpBuild(); tpBar();
};
OBJRUN.shedMove = () => shedPlaceStart();
OBJRUN.craftScare = () => { CMD.craft('scare'); toast('An der Werkbank entsteht eine Vogelscheuche: zwei Tage, unter dem Dachüberstand bei jedem Wetter.'); if (isCozy()) figDo(shedSpot(), 'kneel', sayV('craft_scare') || 'Ein Kreuz aus Latten, dann alte Kleider drüber.'); };
OBJRUN.craftNest = () => { CMD.craft('nest'); toast('An der Werkbank entsteht ein Nistkasten für ' + rolePl('laus') + ': zwei Tage. Fertig hängt er am Obstbaum.'); if (isCozy()) figDo(shedSpot(), 'kneel', sayV('craft_nest') || 'Flugloch 28 mm, dann passt keine Spatzenfamilie rein.'); };

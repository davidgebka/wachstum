// ---------- Hecke und Wasserschale (Roadmap Phase 6.1): Bild, Anlegen, Menüs ----------
// Die Hecke steht auf einem Pflanzstreifen außen am Rasen: viele kleine eckige Laubklumpen wie die Baumkronen,
// im Frühjahr mit Blüten, im Herbst mit Beeren. Die Wasserschale ist eine flache Tonschale auf einem kurzen Fuß.
const MOEHC = STYLE.g('moebel'); // Farben im Stil-Paket (00e-stil-moebel.js)
const hedgeMs = {
  soil: lam(MOEHC.erde),
  leaf: new THREE.MeshPhongMaterial({ color: MOEHC.laub, flatShading: true, shininess: 0, specular: 0 }),
  top: new THREE.MeshPhongMaterial({ color: MOEHC.laubOben, flatShading: true, shininess: 0, specular: 0 }),
  dot: lam(MOEHC.punkt)
};
const HEDGE3 = { N: null, W: null, O: null, S: null };
const hedgeLook = (H, d) => {
  const K = HEDGE[H.k], lf = hedgeLeaf(H, d);
  if (lf >= 1) { const aut = d > heckTag(K.leaf, 1) - 25; return { leaf: aut ? (H.k === 'liguster' ? MOEHC.ligusterHerbstBlatt : MOEHC.herbstBlatt) : d < heckTag(K.leaf, 0) + 20 ? MOEHC.fruehBlatt : MOEHC.normalBlatt, top: aut ? (H.k === 'liguster' ? MOEHC.ligusterHerbstOben : MOEHC.herbstOben) : d < heckTag(K.leaf, 0) + 20 ? MOEHC.fruehOben : MOEHC.normalOben, thin: 1 }; }
  if (H.k === 'hainbuche') return { leaf: MOEHC.hainbucheBlatt, top: MOEHC.hainbucheOben, thin: 0.95 };
  if (H.k === 'liguster') return { leaf: MOEHC.ligusterBlatt, top: MOEHC.ligusterOben, thin: 0.8 };
  return { leaf: MOEHC.kahlBlatt, top: MOEHC.kahlOben, thin: 0.55 }; // kahle Zweige
};
const buildHedge = (H, d) => {
  const g = hedgeSeg(H.s), G = new THREE.Group(), L = Math.hypot(g.bx - g.ax, g.bz - g.az), h = Math.max(0.15, hedgeH(H, st.year, d)), K = HEDGE[H.k];
  const lk = hedgeLook(H, d), wide = 0.32 + 0.12 * h + (h > K.cut + 0.1 ? 0.12 * (h - K.cut) : 0), ux = (g.bx - g.ax) / L, uz = (g.bz - g.az) / L;
  const soil = new THREE.Mesh(new THREE.BoxGeometry(g.dir === 'x' ? L + 0.5 : 0.6, 0.14, g.dir === 'x' ? 0.6 : L + 0.5), hedgeMs.soil); soil.position.set((g.ax + g.bx) / 2, -0.07, (g.az + g.bz) / 2); G.add(soil);
  let s = 77 + H.s.charCodeAt(0); const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  if (K.tot) { const T = totModell(L, h); T.position.set((g.ax + g.bx) / 2, 0, (g.az + g.bz) / 2); if (g.dir !== 'x') T.rotation.y = Math.PI / 2; const f = new THREE.Mesh(new THREE.BoxGeometry(L, h + 0.1, 0.5), new THREE.MeshBasicMaterial()); f.material.visible = false; f.position.y = h / 2; f.userData.hedge = H.s; T.add(f); G.add(T); G.userData.mats = T.children.map((o) => o.material); return G; }
  const parts = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), n = Math.max(3, Math.ceil(L / 0.3)), shaggy = h > K.cut + 0.1 || H.k === 'wild';
  for (let i = 0; i <= n; i++) {
    const u = i / n, cx = g.ax + (g.bx - g.ax) * u, cz = g.az + (g.bz - g.az) * u;
    for (let k = 0; k < 2; k++) {
      const top = k === 1, hh = top ? h * (0.16 + r() * 0.06) * (shaggy ? 1.4 : 1) : h * 0.5, yy = top ? h - hh * 0.6 + (shaggy ? (r() - 0.3) * 0.18 : 0) : h * 0.48, side = (r() - 0.5) * wide * 0.25;
      E.set(r() * 3, r() * 3, r() * 3); Q.setFromEuler(E);
      M.compose(new THREE.Vector3(cx + uz * side + ux * (r() - 0.5) * 0.1, yy, cz - ux * side + uz * (r() - 0.5) * 0.1), Q, new THREE.Vector3((0.22 + r() * 0.06) * (g.dir === 'x' ? 1 : wide / 0.44) * lk.thin, hh, (0.22 + r() * 0.06) * (g.dir === 'x' ? wide / 0.44 : 1) * lk.thin));
      parts.push([lowBall, M.clone(), top ? 1 : 0]);
    }
  }
  const leafM = hedgeMs.leaf.clone(), topM = hedgeMs.top.clone(); leafM.color.set(lk.leaf); topM.color.set(lk.top);
  if (lk.thin < 0.7) { leafM.transparent = topM.transparent = true; leafM.opacity = topM.opacity = 0.75; }
  const body = new THREE.Mesh(mergeGeo(parts), [leafM, topM]); body.userData.hedge = H.s; G.add(body);
  const bloom = hedgeBloom(H, d), berry = hedgeBerry(H, d);
  if (bloom || berry) {
    const nD = Math.min(320, Math.round(L * (bloom ? 32 : 24))), dm = bloom ? new THREE.MeshBasicMaterial() : hedgeMs.dot.clone(); dm.color.set(bloom ? (H.k === 'wild' ? MOEHC.wildBluete : MOEHC.weissBluete) : H.k === 'liguster' ? MOEHC.ligusterBeere : MOEHC.wildBeere);
    const im = new THREE.InstancedMesh(blosGeo, dm, nD); im.frustumCulled = false;
    for (let q = 0; q < nD; q++) { const u = r(), sd = r() < 0.5 ? -1 : 1; E.set(r() * 3, r() * 3, 0); Q.setFromEuler(E); const sc = bloom ? 0.032 : 0.026; M.compose(new THREE.Vector3(g.ax + (g.bx - g.ax) * u + uz * sd * wide * (0.3 + r() * 0.12), h * (0.3 + r() * 0.62), g.az + (g.bz - g.az) * u - ux * sd * wide * (0.3 + r() * 0.12)), Q, new THREE.Vector3(sc, sc, sc)); im.setMatrixAt(q, M); }
    G.add(im);
  }
  const hecke3d = STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].hecke3d;
  if (kAn() && !hecke3d) { body.layers.set(1); G.children.forEach((o) => { if (o.isInstancedMesh) o.layers.set(1); }); heckeKarte(H, d, G, lk, h, wide, g, L, K, bloom, berry); }
  G.userData.mats = [leafM, topM].concat(G.children.filter((o) => o.isInstancedMesh).map((o) => o.material));
  return G;
};
const hedgeKey = (d) => JSON.stringify(GARD.hedges || []) + st.roots + (GARD.hedges || []).map((H) => hedgeH(H, st.year, d).toFixed(2) + JSON.stringify(hedgeLook(H, d)) + hedgeBloom(H, d) + hedgeBerry(H, d)).join('|');
let hedgeK = '';
const hedgeTick = () => {
  const d = Math.floor(st.day), key = hedgeKey(d); if (key === hedgeK) return; hedgeK = key;
  Object.keys(HEDGE3).forEach((s) => { const G = HEDGE3[s]; if (!G) return; if (G.userData.gr) kGrWeg('hecke:' + s); scene.remove(G); G.traverse((o) => { if (o.geometry && o.geometry !== blosGeo && o.geometry !== lowBall) o.geometry.dispose(); }); (G.userData.mats || []).forEach((m) => m.dispose()); HEDGE3[s] = null; });
  if (st.roots) return;
  (GARD.hedges || []).forEach((H) => { const G = buildHedge(H, d); scene.add(G); HEDGE3[H.s] = G; });
};
// ---------- Wasserschale ----------
const bathG = new THREE.Group(); scene.add(bathG);
const bathMs = { clay: new THREE.MeshPhongMaterial({ color: MOEHC.badTon, flatShading: true, shininess: 0, specular: 0 }), water: new THREE.MeshPhongMaterial({ color: MOEHC.badWasser, transparent: true, opacity: 0.85, shininess: 40, specular: MOEHC.badGlanz }), drop: new THREE.MeshBasicMaterial({ color: MOEHC.badTropfen, transparent: true, opacity: 0.9 }) };
{
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.4, 8), bathMs.clay); foot.position.y = 0.2;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.08, 0.07, 14, 1, true), bathMs.clay); bowl.position.y = 0.435; bowl.material.side = THREE.DoubleSide;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.03, 10), bathMs.clay); base.position.y = 0.015;
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.18, 18), bathMs.water); water.rotation.x = -Math.PI / 2; water.position.y = 0.455; water.userData.water = 1;
  bathG.add(foot, bowl, base, water); bathG.visible = false;
}
const bathDrops = [0, 1, 2, 3, 4].map(() => { const m = new THREE.Mesh(blosGeo, bathMs.drop); m.scale.setScalar(0.012); m.visible = false; bathG.add(m); return m; });
const animBath = (t) => {
  const b = GARD.bath; bathG.visible = !!b && !st.roots; if (!bathG.visible) return;
  const d = Math.floor(st.day), q = dI(d), full = bathFull(q), ice = bathFrozen(q);
  bathG.position.set(b.x, terraceY(b.x, b.z), b.z);
  const w = bathG.children.find((o) => o.userData.water); w.visible = full || ice; bathMs.water.color.set(ice ? MOEHC.badEis : MOEHC.badWasserStr);
  const bather = !REDUCE && full && typeof BIRDS !== 'undefined' && BIRDS.some((B) => B.st === 'perch' && B.at === 'bath' && B.m.visible);
  bathDrops.forEach((m, i) => { if (!bather) { m.visible = false; return; } const k = ((t / 600 + i * 0.37) % 1), a = i * 1.3 + Math.floor(t / 600 + i * 0.37); m.visible = true; m.position.set(Math.cos(a) * (0.08 + 0.12 * k), 0.46 + Math.sin(k * Math.PI) * 0.1, Math.sin(a) * (0.08 + 0.12 * k)); });
};
// Hecken zwischen Kamera und Garten werden durchscheinend, damit sie den Blick nicht verstellen
const hedgeFade = () => {
  const cd = camDir(st.az, st.el), L = Math.hypot(cd.x, cd.z) || 1;
  Object.keys(HEDGE3).forEach((s) => { const G = HEDGE3[s]; if (!G) return; const f = (HNORM[s][0] * cd.x + HNORM[s][1] * cd.z) / L, op = f > 0.3 && st.el < 70 ? 0.28 : 1;
    if (G.userData.op === op) return; G.userData.op = op; (G.userData.mats || []).forEach((m) => { if (m.userData.op0 == null) m.userData.op0 = m.transparent ? m.opacity : 1; m.transparent = op < 1 || m.userData.op0 < 1; m.opacity = op < 1 ? op : m.userData.op0; m.depthWrite = op >= 1; m.needsUpdate = true; }); });
};
const animHedgeBath = (t) => { hedgeTick(); hedgeFade(); animBath(t); };
// ---------- Hecke anlegen ----------
// Wie viel Sonne kostet eine Hecke die Beete im Juni, wenn sie auf Schnitthöhe gewachsen ist?
const hedgeShadeEst = (side, kind) => {
  const sun = sunSamples(172), HS = hedgeAt(st.year, 172, [{ s: side, fix: HEDGE[kind].cut }]).filter((q) => q[4] === HEDGE[kind].cut); if (!HS.length) return { n: 0, beds: [] };
  const hit = cells.filter((c) => sun.filter(([, , sx, sy, sz]) => hedgeHit(HS, c.x, c.h, c.z, sx, sy, sz)).length >= 2);
  return { n: hit.length, beds: [...new Set(hit.map((c) => c.b.id))] };
};
const hedgeSideTxt = (s, kind) => {
  const hab = LAT < 0 ? ['S', 'Süden'] : ['N', 'Norden'], e = hedgeShadeEst(s, kind), when = s === 'W' ? 'abends' : s === 'O' ? 'morgens' : s === hab[0] ? 'früh und spät, wenn die Sonne im ' + HSIDE[s] + ' steht,' : 'den ganzen Tag über';
  return e.n ? 'Bei ' + m1(HEDGE[kind].cut) + ' m Höhe verlieren ' + e.n + ' Felder (' + beetQs(e.beds) + mj(') im Juni ') + when + ' eine Stunde Sonne oder mehr.' : s === hab[0] ? 'Ihr Schatten fällt nach ' + hab[1] + ' aus dem Garten: Die Beete bleiben in der Sonne.' : 'Die Beete bleiben in der Sonne, sie stehen weit genug weg.';
};
const hedgeDialog = (side0) => {
  if (!GIBT.hecken) return;
  const free = ['N', 'W', 'O', 'S'].filter((s) => !hedgeOf(s));
  let kind = 'wild', side = side0 && free.includes(side0) ? side0 : free[0];
  if (!side) { toast('An allen Seiten wächst schon eine Hecke.'); return; }
  const draw = (el) => {
    const hOk = (REG && Array.isArray(REG.hedges) && REG.hedges.length) ? REG.hedges : Object.keys(HEDGE);
    if (!hOk.includes(kind)) kind = hOk[0];
    el.querySelector('#hedgeOpts').innerHTML = '<div class="pondKinds">' + Object.entries(HEDGE).filter(([k]) => hOk.includes(k)).map(([k, K]) => '<button data-hk="' + k + '" aria-pressed="' + (kind === k) + '"><b>' + K.n + '</b><span>' + K.t + '</span></button>').join('') + '</div>'
      + '<div class="chrRow"><span>Seite</span><div class="chrOpts">' + free.map((s) => '<button class="chipb" data-hs="' + s + '" aria-pressed="' + (side === s) + '">' + HSIDE[s] + '</button>').join('') + '</div></div>'
      + '<div class="note" id="hedgeShade">' + esc(hedgeSideTxt(side, kind)) + '</div><div class="note">' + (kind === 'tot' ? 'Aufgeschichtet wird auf einem Streifen außen am Rasen, aus Ästen vom Schnitt. Sie steht sofort in voller Höhe.' : mj('Gepflanzt wird auf einem Streifen außen am Rasen, als junge Pflanzen von 60 bis 80 cm. Sie wachsen jedes Jahr 40 bis 50 cm, vor allem im Mai und Juni.')) + '</div>'; const go = el.querySelector('[data-x=hedgeGo]'); if (go) go.textContent = kind === 'tot' ? 'Aufschichten' : 'Pflanzen';
    el.querySelectorAll('[data-hk]').forEach((b) => { b.onclick = () => { kind = b.dataset.hk; draw(el); }; });
    el.querySelectorAll('[data-hs]').forEach((b) => { b.onclick = () => { side = b.dataset.hs; draw(el); }; });
  };
  modal('<div class="kicker">Hecke pflanzen</div><h2 id="dlgT">Welche Hecke, an welcher Seite?</h2><div id="hedgeOpts"></div><div class="btnrow"><button class="btn" data-x="hedgeGo">Pflanzen</button></div>',
    (el) => { draw(el); el.querySelector('[data-x=hedgeGo]').onclick = () => { dlgClose = null; dlg.close(); CMD.hedge(side, kind); hedgeK = ''; toast(HEDGE[kind].n + ' im ' + HSIDE[side] + (kind === 'tot' ? ' aufgeschichtet.' : ' gepflanzt.') + (side !== 'N' ? ' ' + hedgeSideTxt(side, kind) : '')); const g = hedgeSeg(side); if (isCozy()) figDo({ x: Math.max(-GARD.lawn.w / 2 + 0.4, Math.min(GARD.lawn.w / 2 - 0.4, (g.ax + g.bx) / 2)), z: Math.max(-0.2 - GARD.lawn.d / 2 + 0.4, Math.min(-0.2 + GARD.lawn.d / 2 - 0.4, (g.az + g.bz) / 2)) }, 'dig', sayV('hedge_plant') || 'Eine Hecke für die Vögel.', heart, 'hedge'); }; });
};
ACT.hedgeNew = () => hedgeDialog();
OBJRUN.hedgeNew = () => hedgeDialog();
const hedgeWord = (H, d) => {
  const K = HEDGE[H.k], h = hedgeH(H, st.year, d), cut = hedgeCuts(H, st.year).length;
  let t = K.n + ', ' + m1(h) + ' m hoch. '; if (K.tot) return t + (hedgeNest(d) ? 'Zaunkönig und Rotkehlchen brüten darin, bitte jetzt nicht stören.' : d > jt(300, 'a') || d < jt(60, 's') ? 'Igel, Kröten und Käfer überwintern unten im Laub.' : h < 0.85 ? 'Das Holz unten ist schon morsch und sackt zusammen. Im Herbst Äste nachlegen.' : 'Unten wohnen Kröten und Laufkäfer, in den Ästen Wildbienen.') + (cut ? ' Dieses Jahr sind schon Äste dazugekommen.' : '');
  if (h < 1) t += 'Noch jung: In ein, zwei Jahren ist sie dicht genug für Nester. ';
  else if (hedgeNest(d)) t += 'Jetzt brüten Vögel darin: Amsel, Rotkehlchen und Grasmücke. Bitte nicht schneiden. ';
  if (hedgeBloom(H, d)) t += 'Sie blüht, Wildbienen und Hummeln sind unterwegs. ';
  if (hedgeBerry(H, d)) t += 'Die Beeren locken Stare, Gimpel und Grasmücken. ';
  if (h > K.cut + 0.15) t += H.k === 'wild' ? 'Sie ist hoch geworden: Im Winter auslichten hält sie dicht. ' : 'Sie wächst über die Form hinaus: Ein Formschnitt hält sie auf ' + m1(K.cut) + ' m. ';
  if (cut) t += 'Dieses Jahr schon geschnitten. ';
  return t.trim();
};
['N', 'W', 'O', 'S'].forEach((s) => OBJX.push({
  k: 'hedge' + s, mesh: () => HEDGE3[s],
  def: () => {
    const H = hedgeOf(s); if (!H) return null; const d = today(), ok = hedgeCutOk(H, d), done = hasAct('hedgecut', 'h' + s, d), tall = hedgeH(H, st.year, d) > 0.9;
    if (H.k === 'tot') return { t: HEDGE.tot.n + ' im ' + HSIDE[s], i: hedgeWord(H, d), a: [['hcut', done ? 'Heute nachgelegt' : ok ? 'Äste nachlegen' : mj('Äste nachlegen erst ab Oktober'), ok && !done], ['hdel', 'Hecke abbauen', true]] };
    return { t: HEDGE[H.k].n + ' im ' + HSIDE[s], i: hedgeWord(H, d),
      a: [['hcut', done ? 'Heute geschnitten' : !tall ? 'Noch zu klein zum Schneiden' : ok ? (H.k === 'wild' ? 'Auslichten' : 'Formschnitt') : H.k === 'wild' ? mj('Auslichten erst ab Oktober') : mj('Schneiden erst ab Ende Juni (Brutzeit)'), ok && !done && tall], ['hdel', 'Hecke roden', true]] };
  },
  run: (a) => {
    const H = hedgeOf(s); if (!H) return;
    if (a === 'hcut') { CMD.act('hedgecut', 'h' + s); hedgeK = ''; const g = hedgeSeg(s); toast(H.k === 'tot' ? 'Neue Äste liegen obenauf, die Hecke ist wieder ' + m1(HEDGE.tot.h0) + ' m hoch.' : H.k === 'wild' ? 'Ausgelichtet: Die ältesten Triebe sind raus, die Hecke bleibt dicht.' : 'Formschnitt: Die Hecke ist wieder auf ' + m1(HEDGE[H.k].cut) + ' m.'); if (isCozy()) figDo({ x: Math.max(-GARD.lawn.w / 2 + 0.4, Math.min(GARD.lawn.w / 2 - 0.4, (g.ax + g.bx) / 2)), z: Math.max(-0.2 - GARD.lawn.d / 2 + 0.4, Math.min(-0.2 + GARD.lawn.d / 2 - 0.4, (g.az + g.bz) / 2)) }, 'reach', sayV('hedge_cut') || 'Schön gerade.', heartSm); return; }
    if (a === 'hdel') { objClose(); pushUndo(); CMD.hedge(s, null); hedgeK = ''; undoToast(H.k === 'tot' ? 'Die Hecke ist abgebaut.' : 'Die Hecke ist gerodet.'); }
  }
}));
// ---------- Wasserschale aufstellen ----------
const bathSpotAt = (x, z) => {
  if (!inLawn(x, z, 0.3) || onPath(x, z)) return null;
  const self = GARD.bath, bl = blockers().filter((b) => !(self && b[0] === 'c' && Math.abs(b[1] - self.x) < 1e-6 && Math.abs(b[2] - self.z) < 1e-6));
  if (bl.some(([t, bx, bz, a, b]) => (t === 'c' ? Math.hypot(x - bx, z - bz) < a + 0.22 : Math.abs(x - bx) < a + 0.22 && Math.abs(z - bz) < b + 0.22))) return null;
  return { x: Math.round(x * 20) / 20, z: Math.round(z * 20) / 20 };
};
const bathPlaceStart = () => {
  if (st.lvl !== 'garden') goGarden(); const moving = !!GARD.bath;
  treePlace = { pick: null, heim: moving ? { n: 'Wasserschale', o: GARD.bath } : null, gen: {
    spotAt: (x, z) => bathSpotAt(x, z), rect: pzMitte(0.25),
    draw: (G, p) => { if (!p) return; const f = new THREE.Mesh(TPG.circ, pondPrevM), r = new THREE.Mesh(TPG.ring, tpRingM); [f, r].forEach((m, i) => { m.scale.set(0.22, 0.22, 1); m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.03 + i * 0.003, p.z); m.renderOrder = 3; G.add(m); }); },
    text: (p) => (p ? 'Wasserschale hier' : 'Wasserschale: Platz im Rasen antippen, gern mit Blick ins Freie'),
    go: moving ? 'Hierher verschieben' : 'Hier aufstellen', no: 'Dort ist kein Platz: nicht auf dem Weg und mit etwas Abstand zu Beeten, Bäumen und Schuppen.',
    done: (p) => { if (moving) pushUndo(); CMD.bath({ x: p.x, z: p.z }); if (!moving) CMD.act('bathfill', 'bath'); if (moving) undoToast('Wasserschale verschoben'); else toast('Die Wasserschale steht und ist gefüllt. Im Sommer jeden Tag frisch machen, dann baden die Vögel darin.'); if (isCozy()) figDo({ x: p.x, z: p.z + 0.35 }, 'water', moving ? sayV('bath_move') : sayV('bath'), heart, 'water'); }
  } };
  holdTime(); tpBuild(); tpBar();
};
ACT.bathNew = () => bathPlaceStart();
OBJRUN.bathNew = () => bathPlaceStart();
OBJX.push({
  k: 'bath', mesh: () => (GARD.bath ? bathG : null),
  def: () => {
    const d = today(), full = bathFull(d), fr = bathFrozen(d), done = hasAct('bathfill', 'bath', d);
    return { t: 'Wasserschale', i: fr ? 'Das Wasser ist gefroren. Bei Frost brauchen Vögel trotzdem Wasser: morgens lauwarmes Wasser nachgießen.' : full ? (bathSeason(d) ? 'Frisches Wasser: Amseln, Spatzen und Meisen trinken und baden hier. ' : 'Frisches Wasser. ') + 'Im Sommer jeden Tag wechseln, sonst verbreiten sich Krankheiten unter den Vögeln.' : 'Die Schale ist leer oder das Wasser ist alt. Ausspülen und frisch füllen.',
      a: [['bfill', done ? 'Heute schon frisch' : 'Ausspülen und frisch füllen', !done], ['bmove', 'Verschieben', true], ['bdel', 'Wegräumen', true]] };
  },
  run: (a) => {
    const b = GARD.bath;
    if (a === 'bfill') { CMD.act('bathfill', 'bath'); if (isCozy()) figDo({ x: b.x, z: b.z + 0.35 }, 'water', sayV('bath'), heartSm, 'water'); return; }
    if (a === 'bmove') { objClose(); bathPlaceStart(); return; }
    if (a === 'bdel') { objClose(); pushUndo(); CMD.bath(null); undoToast('Die Wasserschale ist weggeräumt.'); }
  }
});

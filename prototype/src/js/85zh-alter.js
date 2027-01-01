// ---------- Langes Gedächtnis im Garten (E49, L7): welches Modell altert, und was sich dagegen tun lässt ----------
// Regeln: 29z-alter.js, Bild: 59e-alter-bild.js. Jede Zeile: Modelle, Ziel der Pflege, was altert. Neu gezeichnet wird nur, wenn ein Modell neu gebaut wurde oder eine Stufe (5 %) älter ist.
const alterZiele = () => {
  const shed = alterDa().find((z) => z.startsWith('shed:')), L = [
    [shed, GIBT.huette ? [shedBody] : [], { holz: 1, farbig: 1, moos: 1, je: 15, max: 260, fade: (m) => { if (FADERS[3].mats !== undefined) FADERS[3].mats.push(m); FADERS[3].shown = null; } }],
    ['haus', [houseG], { holz: 1, moos: 1, je: 9, gross: 1.2 }], ['hang', [mauerG], { moos: 1, je: 12, gross: 1.3 }], ['laube', [pergolaG], { holz: 1 }],
    ['kompost', [heap, heap2], { holz: 1 }], ['tonne', [barrelB, barrelB2], { holz: 1 }],
    ['wege', KAN ? [wegG] : [wegG, groundG], { nur: (m) => m.userData.own, moos: 1, je: 46, dicht: (x, z) => 1 - 1.5 * trittAt(x, z) }]
  ];
  L.push(['rand', [umgG, groundG], { holz: 1, nur: zaunTeil }]); // Zaun zum Nachbarn und Gartentor
  Object.keys(EDGE3).forEach((s) => { const G = EDGE3[s]; if (G) L.push(['rand', [G], { holz: 1, moos: 1, je: 40, fade: (m) => { G.userData.mats.push(m); G.userData.op = null; } }]); });
  BEDS.forEach((b) => L.push(['beet:' + b.id, [b.randG, b.formM].filter(Boolean), { holz: 1, moos: 1, je: 40 }, b]));
  dekoMeshes.forEach((m, id) => { const o = dekoById(id); if (o) L.push(['deko:' + id, [m], { holz: o.k === 'kuebel' ? 0 : 1, moos: DEKO_KAT[o.k].moos ? 1 : 0, je: 60 }]); });
  return L.filter((r) => r[0]);
};
let alterT = 0, alterTag = null, trittSig = '';
const alterTick = (t) => {
  if (t < alterT) return; alterT = t + 700; if (st.roots) return; const n = jetztNr(); if (n !== alterTag) { alterTag = n; pflegeMerk(); }
  { const s = [Math.round(trittDeckel() * 12)].concat(MEAD.alt ? wegTritt() : []).join(); if (s !== trittSig) { const neu = trittSig !== ''; trittSig = s; if (neu || trittDeckel() > 0) { wegVon = undefined; wegBild(); buildGround(); } } }
  alterZiele().forEach(([z, GG, o, bed]) => {
    const h = o.holz ? altK(z, 'holz') : 0, m = o.moos ? altK(z, 'moos') : 0;
    GG.forEach((G, i) => { const erst = G.children.find((c) => !c.userData.alt), key = (erst ? erst.id : 0) + '|' + G.children.filter((c) => !c.userData.alt).length + '|' + h + '|' + m + (z === 'wege' ? trittSig : ''), ak = 'alt_' + z; if (!erst || G.userData[ak] === key) return; if (!G.userData[ak] && !h && !m) return; G.userData[ak] = key; altern(G, { holz: o.holz ? h : null, farbig: o.farbig, moos: o.moos ? m : null, je: o.je, max: o.max, gross: o.gross, dicht: o.dicht, nur: o.nur, fade: o.fade, seed: 3 + i + z.length * 7 + (z.charCodeAt(z.length - 1) || 0) }); });
    if (bed && bed.box && bed.border !== 'stein' && !bed.form && bed.altB !== h) { bed.altB = h; const [q, w] = bed.fadeMats; if (q.map) { q.map = woodAlt(h); q.needsUpdate = true; } silbern(w, h); }
  });
};
// Wie ausgetreten die Wege sind, in groben Stufen: eigene Platten und die Wege von Anfang an
const wegTritt = () => (GARD.wege || []).map((w) => Math.round(trittAt(w[1], w[2]) * 3)).concat(PATHR.map((p) => Math.round(trittWeg(p) * 4)));
// ---- Moos abbürsten, Holz neu streichen: Knöpfe im Menü des Stücks ----
const PFLEGEZ = { shed: () => alterDa().find((z) => z.startsWith('shed:')), heap: () => 'kompost', heap2: () => 'kompost', tonne: () => 'tonne', weg: () => 'wege', mauern: () => 'hang', alterRand: () => 'rand', alterHaus: () => 'haus' };
const pflegeZiel = (k) => (PFLEGEZ[k] ? PFLEGEZ[k]() : /^deko:/.test(k) ? k : null);
const pflegeWas = (z) => { const R = z ? alterZiele().filter((r) => r[0] === z) : [], da = (f) => R.some(([, GG, o]) => GG.some((G) => f(G, o))); return {
  holz: altK(z, 'holz') >= 0.1 && da((G, o) => { let j = false; if (o.holz) G.traverse((m) => { [].concat(m.material || []).forEach((q) => { if (q.userData && q.userData.neu != null && q.userData.neu !== q.color.getHex()) j = true; }); }); return j; }),
  moos: altK(z, 'moos') >= 0.1 && da((G) => G.children.some((c) => c.userData.alt && c.count > 3)) }; };
const pflegeActs = (k) => { const z = pflegeZiel(k), w = z ? pflegeWas(z) : {}; return [w.moos && ['moosAb', 'Moos abbürsten', true], w.holz && ['holzNeu', 'Holz neu streichen', true], k === 'shed' && pflegeWas('wege').moos && ['moosWeg', 'Moos von den Wegen bürsten', true]].filter(Boolean); };
CMD.pflege = (z, w) => { if (!alterDa().includes(z)) return false; pflegeMerk(); const e = st.pflege[z]; e[w === 'moos' ? 1 : 0] = jetztNr(); alterT = 0; alterTick(1e12); alterT = 0; save(); return true; };
const alterPflege = (k, w) => { const z = pflegeZiel(k), p = tippPkt && tippPkt.clone(); if (!z || !CMD.pflege(z, w)) return; toast(w === 'moos' ? 'Abgebürstet. Das Moos kommt mit den Jahren wieder.' : 'Frisch gestrichen. Mit den Jahren wird das Holz wieder silbern.'); if (isCozy()) figDo(p ? { x: p.x, z: p.z } : { x: GARD.shed.x, z: GARD.shed.z }, 'kneel', sayV('deko')); };
OBJRUN.moosWeg = () => alterPflege('weg', 'moos'); OBJRUN.moosAb = (k) => alterPflege(k, 'moos'); OBJRUN.holzNeu = (k) => alterPflege(k, 'holz');
// Zaun, Mauer und Haus lassen sich erst antippen, wenn es dort etwas zu tun gibt
const alterMarke = { rand: new THREE.Group() }, alterText = (z) => { const a = Math.floor((jetztNr() - pflegeTag(z, 'moos')) / 365); return a < 1 ? 'Noch fast wie neu.' : 'Seit ' + (a === 1 ? 'einem Jahr' : a + ' Jahren') + ' steht hier alles in Wind und Regen, und man darf es sehen.'; };
['N', 'W', 'O', 'S'].forEach((s) => OBJX.push({ k: 'alterRand' + s, mesh: () => (EDGE3[s] && !st.roots && altK('rand', 'moos') + altK('rand', 'holz') >= 0.1 && pflegeActs('alterRand' + s).length ? EDGE3[s] : null), def: () => ({ t: EINFASSUNG[REG.edge[s]].n, i: alterText('rand'), a: [] }) })); ['N', 'W', 'O', 'S'].forEach((s) => { PFLEGEZ['alterRand' + s] = () => 'rand'; });
OBJX.push({ k: 'alterHaus', mesh: () => (houseG.children.length && houseG.visible && altK('haus', 'moos') + altK('haus', 'holz') >= 0.1 && pflegeActs('alterHaus').length ? houseG : null), def: () => ({ t: 'Das Haus', i: alterText('haus'), a: [] }) });

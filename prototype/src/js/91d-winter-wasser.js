// ---------- Winter und Wasser (Etappe Z5): Schneemann, Schneebälle, Duschen, Baden, Abkühlen ----------
// Reines Bild und Verhalten, die Rechnung bleibt unberührt. Die Figur kommt von selbst darauf (spassAuto, höchstens einmal am Tag je Einfall),
// und jedes davon steht im Menü an der Figur, an der Dusche oder am Regenspeicher. Sprüche je Region in REG.say.
SAYS.schneemann = ['Der Schnee klebt, das wird ein Schneemann!', 'Erst mal eine große Kugel rollen.', 'Bei dem Schnee muss einer gebaut werden.'];
SAYS.schneemann_da = ['Na, der kann sich sehen lassen.', 'Fertig! Er passt jetzt auf die Beete auf.', 'Eine Möhre hatte ich noch übrig.'];
SAYS.schneeball = ['Husch, hier gibt es nichts!', 'Der war nur zum Erschrecken.', 'Knapp daneben, so war es gedacht.'];
SAYS.dusche = ['Ah, das tut gut!', 'Huh, ist das kalt!', 'Nach der Arbeit gibt es nichts Besseres.'];
SAYS.baden = ['Herrlich, das kühle Wasser!', 'Einmal bis zu den Knien, mindestens.', 'So lässt sich der Sommer aushalten.'];
SAYS.abkuehl = ['Einmal kaltes Wasser ins Gesicht.', 'Puh, das war nötig.', 'Regenwasser kühlt am besten.'];
const SPASS = { k: '', t0: 0, bis: 0, n: 0, tag: {}, next: 0, ort: null, warf: 0 };
const schneeDa = () => !st.roots && freiWx().cover > 0.12; // Schnee, wo die Figur hin kann: im Garten oder im Hof vor dem Glas
const heissJetzt = (ab) => WX.tmax[dI(st.day)] >= ab && !wxNow.rain && !wxNow.snow;

// ---- Schneemann: st.sm = { x, z, y, d }, schmilzt mit der Schneedecke ----
const smG = new THREE.Group(); smG.visible = false; scene.add(smG); let smK = '';
const smDa = () => st.sm && tagNr(st.sm.y, st.sm.d) <= tagNr(st.year, today());
const smTeile = () => { // zwei oder drei Kugeln, Gesicht und Hut; in der Reihenfolge, in der die Figur baut
  const zwei = (REG.schneemann || {}).kugeln === 2, F = TOPF, k = (r, y) => [new THREE.SphereGeometry(r, 18, 14), F.schnee, 0, y, 0, 0], oben = zwei ? 0.56 : 0.78, r = zwei ? 0.2 : 0.15;
  const auge = (x, y, z, q) => [new THREE.SphereGeometry(q, 6, 5), F.dunkelholz, x, y, z, 2];
  return [k(zwei ? 0.3 : 0.27, 0.25)].concat(zwei ? [] : [Object.assign(k(0.2, 0.55), { 5: 1 })], [Object.assign(k(r, oben), { 5: 1 }),
    auge(-0.05, oben + 0.05, r - 0.015, 0.018), auge(0.05, oben + 0.05, r - 0.015, 0.018), [new THREE.ConeGeometry(0.022, 0.13, 7).rotateX(Math.PI / 2), F.zinnober, 0, oben, r + 0.05, 2],
    [new THREE.CylinderGeometry(0.1, 0.13, 0.13, 12), F.schieferblau, 0, oben + r + 0.03, 0, 2], [new THREE.CylinderGeometry(0.135, 0.135, 0.02, 12), F.schieferblau, 0, oben + r - 0.03, 0, 2]],
    (zwei ? [0.33] : [0.5, 0.58]).map((y) => auge(0, y, zwei ? 0.3 : 0.2, 0.016)), [-1, 1].map((s) => [new THREE.CylinderGeometry(0.01, 0.014, 0.36, 5).rotateZ(-s * 1.05), F.holz, s * (zwei ? 0.38 : 0.31), zwei ? 0.42 : 0.62, 0, 2]));
};
const smTick = (t) => {
  const an = smDa() && schneeDa() && isCozy(); smG.visible = !!an;
  if (st.sm && smDa() && !st.roots && freiWx().cover <= 0.02) { st.sm = null; save(); return; } if (!an) return; // weggetaut
  const key = [st.sm.x, st.sm.z, REGK].join(); if (key !== smK) { smK = key; smG.children.slice().forEach((m) => { smG.remove(m); m.geometry.dispose(); });
    smTeile().forEach(([g, c, x, y, z, s]) => { const m = new THREE.Mesh(g, lam(c)); m.position.set(x, y, z); m.castShadow = true; m.userData.stufe = s; smG.add(m); }); smG.position.set(st.sm.x, terraceY(st.sm.x, st.sm.z), st.sm.z); smG.rotation.y = Math.PI / 5; }
  const baut = SPASS.k === 'schneemann' ? SPASS.n : 9; smG.children.forEach((m) => { m.visible = m.userData.stufe < baut; }); smG.scale.setScalar(0.62 + 0.53 * Math.min(1, freiWx().cover / 0.35));
};
const smPlatz = () => { buildGrid(); const frei = (x, z) => { const q = gIdx(x, z); return q >= 0 && !!GRID.free[q]; }, L = [];
  for (let q = 0; q < (GEL.hof ? 500 : 160) && L.length < 6; q++) { const [x, z] = gPos(Math.floor(Math.random() * GRID.free.length)); if ([[0, 0], [0.45, 0], [-0.45, 0], [0, 0.55], [0, -0.45]].every(([a, b]) => frei(x + a, z + b)) && !onPath(x, z) && !drinnen(x, z) && seenFromCam(x, z)) L.push([x, z]); }
  return L.sort((a, b) => Math.hypot(a[0] - FIG.x, a[1] - FIG.z) - Math.hypot(b[0] - FIG.x, b[1] - FIG.z))[0] || null; };

// ---- Wasser: Orte und Tropfen ----
const WASSER = {
  dusche: () => { const o = (GARD.deko || []).find((q) => q.k === 'dusche'); if (!o) return null; const a = (o.r || 0) * Math.PI / 2, p = [Math.sin(a), Math.cos(a)]; return { x: o.x + p[0] * 0.06, z: o.z + p[1] * 0.06, ax: o.x + p[0] * 0.8, az: o.z + p[1] * 0.8, y: 0.07, pose: 'stretch', bade: true, ms: 7000, tropf: 'fall' }; },
  bach: () => { if (!GEL.bach || (wxNow.cover > 0.1)) return null; const z = LAWN.z + LAWN.d / 2 - 1.1, zz = Math.abs(z - wegZ()) < 1 ? wegZ() - 1.3 : z, x = bachX(zz); return { x, z: zz, ax: x - BACHZ, az: zz, y: -0.2, pose: 'scrape', bade: true, ms: 8000, tropf: 'spritz' }; },
  tonne: () => { if (!GIBT.speicher || SIM.tank[dI(st.day)] < 20) return null; const p = tankVor(); return { ax: p.x, az: p.z, pose: 'kneel', ms: 3200, tropf: 'spritz', look: BARREL }; }
};
// im Kanal baden (28zb-schlamm.js), zwischen dem zweiten und dritten Steg vor dem Ufer; Wärme im Dampfbad: Die Figur ist drinnen nicht zu sehen
WASSER.teich = () => { const p = GARD.pond; if (!p || wxNow.cover > 0.1 || WX.tmax[dI(st.day)] < 0) return null; const [w, dd] = pondWD(p); return { x: p.x, z: p.z, ax: p.x, az: p.z + dd / 2 + 0.4, y: -0.22, pose: 'scrape', bade: true, ms: 8000, tropf: 'spritz', look: p }; };
WASSER.ring = () => { if (!GIBT.speicher || tankArtK() !== 'ring' || SIM.tank[dI(st.day)] < 300 || wxNow.cover > 0.1 || WX.tmax[dI(st.day)] < 0) return null; const p = tankVor(); return { x: BARREL.x, z: BARREL.z, ax: p.x, az: p.z, y: -0.28, pose: 'stretch', bade: true, ms: 9000, tropf: 'spritz', look: BARREL }; };
WASSER.kanal = () => { if (!KAN) return null; const K = kanalPlan(), S = K.stege, i = S.length > 2 ? 1 : 0, x = S.length > 1 ? (S[i].x + S[i + 1].x) / 2 : S[0].x - 1.2; return { x, z: K.u + 0.5, ax: x, az: K.u - 0.4, y: -0.62, pose: 'scrape', bade: true, ms: 9000, tropf: 'spritz' }; };
WASSER.dampf = () => { const o = dampfOrt(); return o && kaltJetzt() ? { x: o.x, z: o.z, ax: o.ax, az: o.az, y: 0, pose: 'sit', weg: true, ms: 12000, tropf: '' } : null; };
const WASSERSATZ = { teich: 'baden', ring: 'baden', kanal: 'baden', dampf: 'dampf', dusche: 'dusche', bach: 'baden', tonne: 'abkuehl' };
const TROPF = [], tropfG = new THREE.Group(); scene.add(tropfG);
const tropfTick = (t, art, x, y, z) => {
  if (!TROPF.length) { if (!art) return; const g = new THREE.SphereGeometry(0.026, 6, 5), m = new THREE.MeshBasicMaterial({ color: STYLE.c('regen') }); for (let i = 0; i < 22; i++) { const q = new THREE.Mesh(g, m); tropfG.add(q); TROPF.push(q); } }
  tropfG.visible = !!art; if (!art) return;
  TROPF.forEach((q, i) => { const u = REDUCE ? (i + 0.5) / 22 : ((t / (art === 'fall' ? 620 : 900)) + i * 0.618) % 1, a = i * 2.4;
    if (art === 'fall') q.position.set(x + Math.cos(a) * (0.05 + 0.13 * u), y + 1.95 * (1 - u), z + Math.sin(a) * (0.05 + 0.13 * u)); else { const r = 0.12 + 0.34 * u; q.position.set(x + Math.cos(a) * r, y + 0.12 + 1.5 * u * (1 - u), z + Math.sin(a) * r); } });
};

// ---- Ablauf: hingehen (FIG.queue mit tun), tun, zurück ----
const spassEnde = (t, sauber) => { const S = SPASS, o = S.ort; if (!S.k) return; if (sauber && o && o.x != null) { FIG.x = o.ax; FIG.z = o.az; } if (S.k === 'schneemann' && S.n && S.n < 3) { S.n = 9; } S.k = ''; S.ort = null; S.q = null; FIG.bade = false; FIG.weg = false; FIG.tief = 0; FIG.idle = t; S.next = t + 45000 + Math.random() * 45000; };
const spassGeh = (k, x, z, q) => { FIG.ia = null; FIG.carry = null; FIG.slow = false; if (!walkTo(x, z)) return false; SPASS.k = k; SPASS.t0 = performance.now(); SPASS.n = 0; SPASS.act = null; SPASS.q = FIG.queue = q; return true; };
const baueSchneemann = () => {
  if (!schneeDa() || (smDa() && st.sm)) return false; const p = smPlatz(); if (!p) return false;
  const stufe = (t) => { SPASS.n++; if (SPASS.n === 1) { st.sm = { x: Math.round(p[0] * 100) / 100, z: Math.round(p[1] * 100) / 100, y: st.year, d: today() }; } SPASS.act = FIG.act; };
  const q = { pose: 'kneel', ms: 2400, tun: stufe }; if (!spassGeh('schneemann', p[0], p[1] + 0.5, Object.assign({ line: sayV('schneemann') }, q))) return false;
  SPASS.weiter = (t) => { if (SPASS.n >= 3) { say(sayV('schneemann_da'), 3200); save(); return false; } FIG.look = { x: p[0], z: p[1] }; SPASS.q = FIG.queue = q; return true; }; FIG.look = { x: p[0], z: p[1] }; return true;
};
const insWasser = (k) => {
  const o = WASSER[k] && WASSER[k](); if (!o) return false;
  if (!spassGeh(k, o.ax, o.az, { pose: o.pose, ms: o.ms, what: 'water', line: sayV(WASSERSATZ[k]), fx: drop, tun: () => { SPASS.act = FIG.act; FIG.bade = !!o.bade; FIG.weg = !!o.weg; if (o.x != null) { FIG.x = o.x; FIG.z = o.z; FIG.tief = o.y; } } })) return false;
  if (k === 'topf') goal('gh_topf'); if (k === 'dampf') goal('dampfbad'); if (k === 'kanal') goal('kanalbad');
  SPASS.ort = o; SPASS.weiter = null; FIG.look = o.look || null; return true;
};
const spassMenue = () => [schneeDa() && !smDa() ? ['schneemann', 'Schneemann bauen', true] : null].concat(WASSER.topf && WASSER.topf() ? [['topf', 'Im heißen Topf baden', true]] : []).concat(WASSER.dampf() ? [['dampf', 'Ins Dampfbad gehen', true]] : []).concat([['teich', 'Im Teich baden'], ['ring', 'In der Zisterne baden'], ['kanal', 'Im Kanal baden'], ['dusche', 'Duschen'], ['bach', 'Im Bach baden'], ['tonne', 'Am Regenspeicher abkühlen'], ['hydrant', 'Unter dem Hydranten abkühlen']].filter(([k]) => WASSER[k] && WASSER[k]()).map((q) => q.concat(true))).filter(Boolean);
CMD.spass = (k) => { if (st.speed >= 1) setSpeed(0.05); if (st.lvl !== 'garden') goGarden(); if (RAST.on) rastEnd(performance.now()); return k === 'schneemann' ? baueSchneemann() : insWasser(k); };
// Von selbst: jeder Einfall höchstens einmal am Spieltag; wer gerade dringend gießen müsste, spielt nicht
const spassAuto = (t) => {
  const S = SPASS; if (S.k || t < S.next || !rastOk(t) || RAST.on || st.tut != null || FIG.carry || t - FIG.idle < 4500) return false; S.next = t + 6000;
  const tag = tagNr(st.year, today()), neu = (k) => S.tag[k] !== tag, los = (k, f) => { S.tag[k] = tag; return f(); };
  if (freiWx().cover >= 0.35 && !smDa() && neu('sm')) return los('sm', baueSchneemann);
  if (WASSER.topf && WASSER.topf() && neu('topf') && !rastUrgent().length && Math.random() < 0.12) return los('topf', () => insWasser('topf'));
  if (WASSER.dampf() && neu('dampf') && !rastUrgent().length && Math.random() < 0.15) return los('dampf', () => insWasser('dampf'));
  if (heissJetzt(KAN ? 24 : 26) && !rastUrgent().length) { const L = Object.keys(WASSER).filter((k) => k !== 'topf' && k !== 'dampf' && neu(k) && WASSER[k]()); if (L.length && Math.random() < 0.5) { const k = L[Math.floor(Math.random() * L.length)]; return los(k, () => insWasser(k)); } }
  return false;
};

// ---- Schneebälle: im Schnee schaut ab und zu der wilde Gast vorbei (nur Bild, er frisst nichts). Der Ball landet neben ihm, er trollt sich. ----
const winterGast = (d) => (REG.wild && wxNow.cover > 0.3 && !wildHalt({ d, hund: 1 }) && (st.year * 31 + d * 7919) % 4 === 0 ? { d, dig: [], ab: '', schnee: true } : null);
const ballM = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), lam(TOPF.schnee)); ballM.visible = false; scene.add(ballM); let ball = null;
const wirfBall = (t) => { // aus animBoar: true, sobald der Ball neben dem Gast aufschlägt
  if (ball) { const u = Math.min(1, (t - ball.t0) / 620); ballM.visible = u < 1; ballM.position.set(ball.x + (ball.zx - ball.x) * u, ball.y + 0.75 * (1 - u) + 1.4 * u * (1 - u), ball.z + (ball.zz - ball.z) * u); if (u < 1) return false; popAt(ball.zx, 0.15, ball.zz, '<b class="wuff">Plumps!</b>'); ball = null; return true; }
  if (t < SPASS.warf || SPASS.k || RAST.on || FIG.act || FIG.queue || FIG.mow || st.lvl !== 'garden' || !chr.visible || dlg.open || st.tut != null) return false;
  const dx = FIG.x - BOAR.x, dz = FIG.z - BOAR.z, L = Math.hypot(dx, dz) || 1; if (L > 3.2) { if (!FIG.path.length) { FIG.slow = false; walkTo(BOAR.x + dx / L * 2.4, BOAR.z + dz / L * 2.4); } return false; }
  FIG.path = []; FIG.ia = null; FIG.look = { x: BOAR.x, z: BOAR.z }; FIG.act = { pose: 'reach', until: t + 900, t0: t }; say(sayV('schneeball'), 2800); SPASS.warf = t + 9000;
  ball = { t0: t + 260, x: FIG.x, y: terraceY(FIG.x, FIG.z) + 0.4, z: FIG.z, zx: BOAR.x + dx / L * 0.45, zz: BOAR.z + dz / L * 0.45 }; return false;
};
const animSpass = (t) => {
  smTick(t); const S = SPASS; if (!S.k) { tropfTick(t, ''); return; }
  const o = S.ort;
  if (FIG.queue !== S.q && !(FIG.act && FIG.act === S.act) && !(S.act && !FIG.act && !FIG.queue && !FIG.path.length) || FIG.mow || st.speed >= 1 || !isCozy() || st.lvl !== 'garden') { const an = !!FIG.path.length || !!FIG.queue; spassEnde(t, !an); tropfTick(t, ''); return; } // ein Auftrag geht vor
  if (S.act && (FIG.path.length || (FIG.queue && FIG.queue !== S.q))) { spassEnde(t); tropfTick(t, ''); return; }
  if (S.act && !FIG.act && !FIG.queue) { S.act = null; if (!(S.weiter && S.weiter(t))) { spassEnde(t, true); tropfTick(t, ''); return; } }
  if (o && S.act) tropfTick(t, o.tropf, o.x != null ? FIG.x : (FIG.x + BARREL.x) / 2, terraceY(FIG.x, FIG.z) + (o.tropf === 'fall' ? 0 : o.x != null ? 0 : 0.5), o.x != null ? FIG.z : (FIG.z + BARREL.z) / 2); else tropfTick(t, '');
};
OBJX.push({ k: 'schneemann', mesh: () => (smG.visible ? smG : null), def: () => ({ t: 'Schneemann', i: 'Er bleibt stehen, bis der Schnee taut.', a: [['smweg', 'Wegräumen', true]] }), run: () => { objClose(); st.sm = null; save(); } });
OBJX.push({ k: 'bach', mesh: () => (typeof GEL !== 'undefined' && GEL.bach && typeof bachG !== 'undefined' && bachG.children.length ? bachG : null),
  def: () => ({ t: 'Bach', i: WASSER.bach() ? 'Klares, kühles Wasser fließt durch den Garten.' : 'Bei Schnee ist das Wasser zu kalt zum Baden.', a: WASSER.bach() && isCozy() ? [['bbad', 'Im Bach baden', true]] : [] }),
  run: (a) => { objClose(); if (a === 'bbad' && !CMD.spass('bach')) toast('Gerade kommt die Figur dort nicht hin.'); } });
OBJRUN.kuehl = () => { CMD.spass('tonne'); };
OBJRUN.rbad = () => { CMD.spass('ring'); };
// Baden im heißen Topf geht das ganze Jahr, am schönsten bei Schnee
WASSER.topf = () => { const T = topfOrt(); if (!T || topfGrad(today()) < 35) return null; return { x: T.x, z: T.z, ax: T.x + T.r + 0.35, az: T.z, y: -0.38, pose: 'stretch', bade: true, ms: 14000, tropf: 'spritz' }; };
WASSERSATZ.topf = 'gh_topf';
// Unter dem Hydranten: nur, wo es einen gibt (85z4-nachbarn.js)
WASSER.hydrant = () => { const o = hydOrt(); return o && hydOk(today()) ? { x: o.x + 0.02, z: o.z, ax: o.x, az: o.z, y: 0, pose: 'stretch', ms: 11000, tropf: 'fall' } : null; };
WASSERSATZ.hydrant = 'hyd_kuehl';

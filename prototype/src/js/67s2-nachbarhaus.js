// ---------- Leben im Nachbarhaus: Fenster, Bewohner, Wäsche, die Katze auf der Feuerleiter ----------
// Reines Bild. Jedes Fenster gehört jemandem mit festem Aussehen; ab und zu geht es auf und jemand schaut herunter. Abends brennt Licht.
const NHAUS = { G: null, W: [], L: [], next: 0, licht: null, dunkel: null, F: {} };
const NH_VORHANG = ['ocker', 'papier', 'zinnober', 'maigruen', 'meer', 'lehm'], NH_AUS = 0.6; // Anteil der Figur, der über der Fensterbank zu sehen ist
const nhWer = (q) => { // Aussehen je Fenster aus fester Zahl, die Großmutter wohnt an der Feuerleiter
  const r = zufall(q.k * 104729 + 7717), P = (k) => Math.floor(r() * CHR[k].length), c = Object.assign(sanChr(CHR0), { skin: P('skin'), hair: CHR.hair[P('hair')] === 'glatze' ? 0 : P('hair'), hairC: P('hairC'), top: P('top'), topArt: r() < 0.5 ? 'hemd' : 'tee', hat: 'keiner', extra: 'keins', over: CHR0.over, pants: 'hose' });
  if (q.k === FENS.oma) { const oma = (REG.nachbarn || []).find((n) => n.fenster === 'oma'); if (oma && oma.chr) return Object.assign(sanChr(CHR0), { hat: 'keiner', extra: 'keins', over: CHR0.over, beard: 'keiner' }, oma.chr); Object.assign(c, { hair: CHR.hair.indexOf('dutt'), hairC: hellstesHaar(), glasses: 'rund', beard: 'keiner', topArt: 'hemd' }); } return c;
};
const hellstesHaar = () => { let b = 0, v = -1; CHR.hairC.forEach((c, i) => { const k = new THREE.Color(c), s = Math.min(k.r, k.g, k.b); if (s > v) { v = s; b = i; } }); return b; };
// Von vorn gemalt und flach in der Flucht der Wand (Spieletest 6, 88): schräg oder im Profil wirken die Leute im Fenster schief
const nhTex = (q, f) => { const id = q.k + '.' + f; if (NHAUS.F[id]) return NHAUS.F[id]; const ch = q.ch || (q.ch = nhWer(q)), t = spriteTex(CW * 2, CH * 2, (g) => { g.scale(2, 2); drawChr(g, ch, 'idle', f, false, false, { angle: 'f' }); }); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.repeat.set(1, NH_AUS); t.offset.set(0, 1 - NH_AUS); return (NHAUS.F[id] = t); };
const nhBau = () => {
  const G = FENS.G; NHAUS.G = G; NHAUS.W = []; NHAUS.L = []; NHAUS.next = 0; if (!G) return;
  NHAUS.dunkel = lam(TOPF.schieferblau); NHAUS.licht = new THREE.MeshBasicMaterial({ color: TOPF.ocker }); const T = bauTeile(G), M = (w, h, m, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); G.add(o); return o; };
  FENS.L.forEach((q) => {
    const r = zufall(q.k * 7919 + 40503), c = TOPF[NH_VORHANG[(q.k * 5 + (q.k >> 1)) % NH_VORHANG.length]], { x, y, z } = q, zu = q.o === 0 && q.i === 0; q.zu = zu;
    q.glas = M(FENB, FENH, NHAUS.dunkel, x, y + FENH / 2, z + 0.002); if (zu) { T.kasten(FENB, FENH, 0.03, TOPF.meer, x, y + FENH / 2, z + 0.02); [0.3, 0.75].forEach((v) => T.kasten(FENB + 0.1, 0.09, 0.03, TOPF.holz, x, y + v, z + 0.045, 0, 0, 0.12)); return; } // zugenagelt
    [-1, 1].forEach((s) => T.kasten(FENB * 0.2, FENH, 0.012, c, x + s * FENB * 0.38, y + FENH / 2, z + 0.034)); T.kasten(FENB, 0.12, 0.014, c, x, y + FENH - 0.06, z + 0.036);
    // Schiebefenster: die untere Hälfte fährt hoch, wenn jemand herausschaut
    const R = new THREE.Group(), TR = bauTeile(R); TR.kasten(FENB, 0.045, 0.03, TOPF.papier, 0, FENH / 2, 0); TR.kasten(FENB, 0.045, 0.03, TOPF.papier, 0, 0.03, 0); TR.kasten(0.03, FENH / 2, 0.02, TOPF.papier, 0, FENH / 4, 0); TR.fertig(); R.position.set(x, y, z + 0.05); G.add(R); q.R = R;
    const w = CHRH * CW / CH * 0.86, h = CHRH * NH_AUS * 0.86; q.m = M(w, h, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.3 }), x, y + h / 2 - 0.01, z + 0.075); q.m.visible = false; q.auf = 0; q.wer = 0;
    if (r() < 0.45 || q.k === FENS.oma) [-0.26, 0, 0.24].slice(0, q.k === FENS.oma ? 1 : 3).forEach((a, i) => { T.rund(0.06, 0.045, 0.11, 10, TOPF.terrakotta, x + a, y + 0.055, z + 0.1); T.geo(new THREE.DodecahedronGeometry(0.085, 0), i % 2 ? TOPF.waldgruen : TOPF.maigruen, x + a, y + 0.17, z + 0.1); T.geo(new THREE.DodecahedronGeometry(0.035, 0), [TOPF.zinnober, TOPF.ocker, TOPF.papier][(q.k + i) % 3], x + a + 0.03, y + 0.24, z + 0.13); });
  });
  // Wäscheleine vom linken Fenster über die Gasse zum Nachbarhaus
  const n = FENS.L.length / 2, a = FENS.L[n], gw = gasse('W'); if (gw) { const x0 = a.x - 0.5, x1 = a.x - (FENS.L[1].x - FENS.L[0].x) / 2 - gw, y = a.y + 0.25, z = a.z + 0.22, Y = (u) => y - 0.16 * Math.sin(Math.PI * u); for (let i = 0; i < 6; i++) T.stab([x0 + (x1 - x0) * i / 6, Y(i / 6), z], [x0 + (x1 - x0) * (i + 1) / 6, Y((i + 1) / 6), z], 0.008, TOPF.kohle, 4);
    [['papier', 0.3, 0.42], ['meer', 0.24, 0.3], ['ocker', 0.26, 0.5], ['zinnober', 0.22, 0.3], ['papier', 0.34, 0.36]].forEach(([c, w, h], i) => { const u = (i + 0.7) / 5.6, o = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, -h / 2, 0), new THREE.MeshLambertMaterial({ color: TOPF[c], side: THREE.DoubleSide })); o.position.set(x0 + (x1 - x0) * u, Y(u), z); G.add(o); NHAUS.W.push(o); }); }
  T.fertig();
};
const nhRuf = (q, t, ms) => { if (!q || !q.m || q.wer > t) return; q.wer = t + ms; };
const nhTick = (t, dt) => {
  if (!FENS.G) return; if (NHAUS.G !== FENS.G) nhBau(); if (!FENS.G.visible || !BRANDS.N || !FENS.G.parent) return;
  const nass = wxNow && wxNow.rain > 0.6, kalt = wxNow && wxNow.tmax < 4, abend = eveL > 0.2; NHAUS.W.forEach((o, i) => { o.visible = !nass && !kalt; if (!REDUCE) o.rotation.x = 0.12 * Math.sin(t / 700 + i * 1.3) + 0.05 * Math.sin(t / 310 + i); });
  if (t > NHAUS.next) { const L = FENS.L.filter((q) => q.m && q.wer < t), n = FENS.L.filter((q) => q.wer > t).length; NHAUS.next = t + 4000 + Math.random() * 9000; if (L.length && n < 2 && !nass && !kalt) nhRuf(Math.random() < 0.35 ? FENS.L[FENS.oma] : L[Math.floor(Math.random() * L.length)], t, 7000 + Math.random() * 9000); }
  if (CAT.st === 'oben') nhRuf(FENS.L[FENS.oma], t, 5000);
  FENS.L.forEach((q) => {
    const m = abend && !q.zu && (q.k * 5) % 7 < 5 ? NHAUS.licht : NHAUS.dunkel; if (q.glas.material !== m) q.glas.material = m; if (!q.m) return;
    const da = q.wer > t; q.auf += ((da ? 1 : 0) - q.auf) * Math.min(1, dt * 5); q.R.position.y = q.y + q.auf * FENH * 0.42; q.m.visible = q.auf > 0.75; if (!q.m.visible) return;
    const tex = nhTex(q, Math.floor(t / 520) % 2); if (q.m.material.map !== tex) { q.m.material.map = tex; q.m.material.needsUpdate = true; }
  });
};
// ---- Die Katze steigt an manchen Tagen über die Feuerleiter zur Großmutter hinauf (Zustände leiter, oben; Ablauf: animCat in 66-getier.js) ----
const catStiege = () => { const N = BRANDS.N; return N && FENS.leiter && N.scale.y === 1 ? FENS.leiter.map(([x, y, z]) => [x + N.position.x, y, z + N.position.z]) : null; };
const catHoch = (d) => FENS.leiter && (d * 7) % 5 < 2;

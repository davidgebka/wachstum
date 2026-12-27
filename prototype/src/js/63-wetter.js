// ---------- Sichtbares Wetter: Regen, Schnee, Jahreszeit und Geräusche ----------
const NDROP = 720;
const rainPos = new Float32Array(NDROP * 6), rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainL = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: STYLE.c('regen'), transparent: true, opacity: 0.78, depthWrite: false })); rainL.frustumCulled = false; rainL.visible = false; scene.add(rainL);
// Schnee: drei Sorten Flocken (fein, mittel, groß), jede mit eigenem gemalten Bild. Die Größe geht mit dem Zoom mit: weit weg feine Punkte, nah etwa 5 Bildpunkte
const flockeBild = (n) => { const N = 32, t = spriteTex(N, N, (g) => { g.fillStyle = TOPF.schnee; g.globalAlpha = 0.012; g.fillRect(0, 0, N, N); g.globalAlpha = 1; /* Hauch von Weiß, sonst bekommt die verkleinerte Flocke einen grauen Rand */ g.translate(N / 2, N / 2); g.beginPath();
  if (n < 2) g.arc(0, 0, 14, 0, 7); else for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, r = i % 2 ? 12 : 15; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } // groß: wie mit der Schere geschnitten
  g.fill(); }); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
const FLOCKEN = [[0.72, 0.75], [1, 0.88], [1.35, 0.98]], snowP = new THREE.Group(); scene.add(snowP); snowP.visible = false; // [Größe, Deckkraft]
FLOCKEN.forEach(([, o], n) => { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NDROP), 3)); const p = new THREE.Points(G, new THREE.PointsMaterial({ map: flockeBild(n), size: 3, sizeAttenuation: false, transparent: true, opacity: o, depthWrite: false })); p.frustumCulled = false; snowP.add(p); });
const flockeMass = () => Math.max(1.8, Math.min(5, 1.2 + 0.016 * curPPM()));
const NSAK = 130, sakGeo = new THREE.BufferGeometry(); sakGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NSAK * 3), 3));
const sakBild = spriteTex(24, 24, (g) => { g.fillStyle = TOPF.kirschbluete; g.translate(12, 12); g.rotate(0.4); g.beginPath(); g.ellipse(0, 0, 8, 4.5, 0, 0, Math.PI * 2); g.fill(); });
const sakuraP = new THREE.Points(sakGeo, new THREE.PointsMaterial({ map: sakBild, size: 6, sizeAttenuation: false, transparent: true, opacity: 0.9, depthWrite: false })); sakuraP.frustumCulled = false; sakuraP.visible = false; scene.add(sakuraP);
const sakAn = (d) => { const s = REG.scene && REG.scene.sakura; return !!s && d >= s[0] && d <= s[1]; };
const DROPS = []; { let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let q = 0; q < NDROP; q++) DROPS.push({ u: r(), v: r(), y: r() * 3, p: r() }); }
// rain, snow, cover gelten im Garten; aus: dasselbe draußen. Beides ist nur in einem Garten unter Glas verschieden (GEL.innen):
// Dort fällt nichts herein, Licht, Hügel, Klang und Scheiben (glasTick) richten sich trotzdem nach draußen.
const wxNow = { rain: 0, snow: 0, cover: 0, n: 0, aus: { rain: 0, snow: 0, cover: 0 } };
schneeLiegt = () => !st.roots && wxNow.cover > 0.12;
// Draußen im Garten: überall, wo kein Glas ist; vor einem Glashaus der Hof (gelaende.hof), dort fällt das Wetter von wxNow.aus
const freiWx = () => (GEL.hof ? wxNow.aus : wxNow);
// Schneedecke: Schnee fällt bei Höchstwerten unter 2 °C, taut ab 3 °C mit etwa 4 mm Wasser je Grad und Tag
const snowCover = (d) => { let c = 0; for (let q = Math.max(1, d - 40); q <= d; q++) { const tx = WX.tmax[q]; if (tx < 2 && WX.rain[q] > 0.3) c += WX.rain[q]; else if (tx > 3) c = Math.max(0, c - 4 * (tx - 3)); } return Math.min(1, c / 12); };
// Rasenfarbe: Frühjahr frisch, Hochsommer bei Trockenheit strohig, Herbst matt, Winter grau
const NACHTBLAU = new THREE.Color(TOPF.schieferblau);
const LAWNC = { win: new THREE.Color(GRD.lawn.win || STYLE.c('rasenWinter')), spr: new THREE.Color(GRD.lawn.spr || STYLE.c('rasenFruehling')), sum: new THREE.Color(GRD.lawn.sum || STYLE.c('rasenSommer')), dry: new THREE.Color(GRD.lawn.dry || STYLE.c('rasenDuerr')), aut: new THREE.Color(GRD.lawn.aut || STYLE.c('rasenHerbst')) }, SIDEC = new THREE.Color(GRD.lawn.side || STYLE.c('rasenRand')), WHITE = new THREE.Color(STYLE.c('schnee')), tmpC = new THREE.Color();
const updWeather = (d) => {
  const dd = dI(d), r = WX.rain[dd], tx = WX.tmax[dd];
  wxNow.snow = tx < 2 && r > 0.3 ? Math.min(1, r / 6) : 0; wxNow.rain = !wxNow.snow && r >= 1 ? Math.min(1, r / 12) : 0; wxNow.cover = snowCover(dd);
  wxNow.aus = { rain: wxNow.rain, snow: wxNow.snow, cover: wxNow.cover }; if (GEL.innen) wxNow.rain = wxNow.snow = wxNow.cover = 0;
  let r14 = 0, e14 = 0; for (let q = Math.max(1, dd - 13); q <= dd; q++) { r14 += WX.rain[q]; e14 += WX.et0[q]; }
  const drought = cl01((e14 - r14 - 25) / 35), u = (a, b) => SS(a, b, dd);
  const S = SEAS(); tmpC.copy(LAWNC.win).lerp(LAWNC.spr, u(S.rasenGruenVon, S.rasenGruenBis)); if (dd > S.rasenSommerVon) tmpC.lerp(LAWNC.sum, u(S.rasenSommerVon, S.rasenSommerBis)); if (dd > S.rasenSommerVon && dd < S.rasenTrockenBis) tmpC.lerp(LAWNC.dry, drought * 0.85); if (dd > S.rasenHerbstVon) tmpC.lerp(LAWNC.aut, u(S.rasenHerbstVon, S.rasenHerbstBis)); if (dd > S.rasenWinterVon) tmpC.lerp(LAWNC.win, u(S.rasenWinterVon, S.rasenWinterBis));
  tmpC.lerp(WHITE, wxNow.cover * 0.9); lawnMats[0].color.copy(tmpC); lawnMats[1].color.copy(SIDEC).lerp(WHITE, wxNow.cover * 0.3);
  const solo = st.roots; rainL.visible = !!freiWx().rain && !solo; snowP.visible = !!freiWx().snow && !solo; sakuraP.visible = !rainL.visible && !snowP.visible && !solo && sakAn(dd); if (hofBodenC) { hofBodenM.color.copy(hofBodenC).lerp(tmpC.copy(WHITE).lerp(NACHTBLAU, eveK * 0.3), wxNow.aus.cover * 0.95); } // Schnee im Dunkeln bläulich
  if (GEL.hof) hofTick(Math.floor(st.day), wxNow.aus.cover);
  { const F = freiWx(); wxNow.n = Math.round((NDROP * Math.max(F.rain, F.snow * 0.8) + (F.rain || F.snow ? 60 : 0)) * (GEL.hof ? 0.6 : 1)); } wxNow.n = Math.min(NDROP, wxNow.n);
  rainGeo.setDrawRange(0, wxNow.n * 2); snowP.children.forEach((p, k) => p.geometry.setDrawRange(0, Math.floor((wxNow.n + 2 - k) / 3)));
  if (SIM && SIM.beck) gelG.traverse((m) => { if (m.userData.vasca) m.visible = SIM.beck[dd] > 15; });
  sndUpd(); schneeTick();
  if (SIM && SIM.heap && GARD.heap2) { const r = SIM.heap.raw[dd], m = SIM.heap.mat[dd]; heapMound.visible = r > 10; heapMound.scale.set(1, Math.max(0.05, Math.min(0.55, r / 500)), 1); heapMound.material.color.set(STYLE.c('kompostRohNeu')); heapMound2.visible = m > 10; heapMound2.scale.set(1, Math.max(0.05, Math.min(0.55, m / 500)), 1); }
  else if (SIM && SIM.heap) { const r = SIM.heap.raw[dd], m = SIM.heap.mat[dd], v = r + m; heapMound.visible = v > 20; heapMound.scale.set(1, Math.max(0.05, Math.min(0.55, v / 900)), 1); heapMound.material.color.set(STYLE.c('kompostRohNeu')).lerp(tmpC.set(STYLE.c('kompostReif')), cl01(m / Math.max(1, v) * 1.6)); }
};
const animWeather = (t, dt) => {
  glasTick(t); if (REG.wind) animWind(t);
  if (!rainL.visible && !snowP.visible && !sakuraP.visible) return;
  const g = st.lvl === 'garden' || !!GEL.hof, uB = g && !GEL.hof && typeof UMG_BOX === 'object' && UMG_BOX.on ? UMG_BOX : null;
  const bx = uB ? (uB.x0 + uB.x1) / 2 : g ? LAWN.x : BEDS[st.bed].x, bz = GEL.hof ? hofZ() + GEL.hof.d / 2 : uB ? (uB.z0 + uB.z1) / 2 : g ? LAWN.z : BEDS[st.bed].z;
  const w = uB ? uB.x1 - uB.x0 - 0.4 : g ? LAWN.w : 3, dp = GEL.hof ? GEL.hof.d - 0.1 : uB ? uB.z1 - uB.z0 - 0.4 : g ? LAWN.d : 2.4, top = g ? 3.2 : 1.8;
  if (sakuraP.visible) {
    sakuraP.material.size = Math.max(4, Math.min(9, 3 + 0.024 * curPPM()));
    const sp = sakGeo.attributes.position;
    for (let q = 0; q < NSAK; q++) {
      const o = DROPS[q]; o.y -= (0.28 + o.p * 0.16) * dt; if (o.y < 0) { o.y += top; o.u = (o.u + 0.618) % 1; }
      const x = bx + (o.u - 0.5) * w + Math.sin(t * 0.0008 + o.p * 11) * 0.28, z = bz + (o.v - 0.5) * dp + Math.cos(t * 0.0006 + o.p * 7) * 0.14;
      sp.setXYZ(q, x, o.y, z);
    }
    sp.needsUpdate = true;
    return;
  }
  const n = wxNow.n, rain = rainL.visible, F = snowP.children; if (!rain) { const s = flockeMass(); F.forEach((p, k) => { p.material.size = s * FLOCKEN[k][0]; }); }
  for (let q = 0; q < n; q++) {
    const o = DROPS[q]; o.y -= (rain ? 5.8 + o.p * 2 : 0.45 + o.p * 0.3) * dt; if (o.y < 0) { o.y += top; o.u = (o.u + 0.618) % 1; }
    const x = bx + (o.u - 0.5) * w + (rain ? 0 : Math.sin(t * 0.001 + o.p * 9) * 0.11), z = bz + (o.v - 0.5) * dp;
    if (rain) { const i = q * 6; rainPos[i] = x; rainPos[i + 1] = o.y + 0.24; rainPos[i + 2] = z; rainPos[i + 3] = x + 0.045; rainPos[i + 4] = o.y; rainPos[i + 5] = z; }
    else F[q % 3].geometry.attributes.position.setXYZ((q - q % 3) / 3, x, o.y, z);
  }
  if (rain) rainGeo.attributes.position.needsUpdate = true; else F.forEach((p) => { p.geometry.attributes.position.needsUpdate = true; });
};
// Geräusche (aus, bis man sie einschaltet): Regenrauschen und Vogelstimmen, alles im Browser erzeugt
let AC = null, rainG = null, birdT = 0, AMB = null; // AMB: Sammelschiene aller Geräusche (Lautstärke)
const sndInit = () => {
  if (AC) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C(); AMB = AC.createGain(); AMB.gain.value = 1.6 * (st.vol ? st.vol.s : 0.7); AMB.connect(AC.destination);
  const buf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), ch = buf.getChannelData(0); let b0 = 0; for (let i = 0; i < ch.length; i++) { b0 = 0.97 * b0 + 0.03 * (Math.random() * 2 - 1); ch[i] = (Math.random() * 2 - 1) * 0.5 + b0 * 3; }
  const src = AC.createBufferSource(); src.buffer = buf; src.loop = true; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; rainG = AC.createGain(); rainG.gain.value = 0; src.connect(f); f.connect(rainG); rainG.connect(AMB); src.start();
};
const chirp = () => {
  const t0 = AC.currentTime, n = 2 + Math.floor(Math.random() * 4), base = 2600 + Math.random() * 1800;
  for (let q = 0; q < n; q++) { const o = AC.createOscillator(), g = AC.createGain(), t = t0 + q * (0.09 + Math.random() * 0.05); o.type = 'sine'; o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * (1.2 + Math.random() * 0.4), t + 0.06); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.08); o.connect(g); g.connect(AMB); o.start(t); o.stop(t + 0.1); }
};
const sndUpd = () => { if (!AC || !rainG) return; if (REG.wind) windTon(); rainG.gain.setTargetAtTime(st.sound && wxNow.rain ? 0.015 + 0.07 * wxNow.rain : 0, AC.currentTime, 0.4); };
const sndTick = (now) => {
  if (!st.sound || !AC || now < birdT) return; birdT = now + 1800 + Math.random() * 4200;
  const d = Math.floor(st.day); if (d > seas('vogelrufVon') && d < seas('vogelrufBis') && !wxNow.rain && !wxNow.snow && WX.tmax[dI(d)] > 6 && !document.hidden && st.speed < 1) birdCall(d);
};
const toggleSound = () => { st.sound = !st.sound; if (st.sound) { sndInit(); if (AC && AC.state === 'suspended') AC.resume(); } sndUpd(); renderPanel(); };

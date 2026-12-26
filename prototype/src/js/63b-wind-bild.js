// ---------- Wind im Bild (I17): Laub fliegt durch den Garten, helle Striche zeigen die Richtung, die Bäume schwanken, es rauscht ----------
const WINDB = { n: 0, G: new THREE.Group(), L: [], S: [], ton: null, stark: 0 }; scene.add(WINDB.G); WINDB.G.visible = false;
{ const g = new THREE.PlaneGeometry(0.13, 0.07), fs = [TOPF.oliv, TOPF.stroh, TOPF.waldgruen].map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
  const sg = new THREE.PlaneGeometry(0.03, 1.6); sg.rotateX(-Math.PI / 2); WINDB.sm = new THREE.MeshBasicMaterial({ color: TOPF.schnee, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide });
  let s = 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(g, fs[i % 3]); m.userData = { u: r(), p: r(), v: 1.6 + r() * 1.2, h: 0.15 + r() * 1.1 }; WINDB.L.push(m); WINDB.G.add(m); }
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(sg, WINDB.sm); m.userData = { u: r(), p: r(), v: 3 + r() * 1.2, h: 0.3 + r() * 1.3 }; WINDB.S.push(m); WINDB.G.add(m); } }
const animWind = (t) => {
  const an = windAm(Math.floor(st.day)) && !st.roots && !GEL.innen; WINDB.G.visible = an && !REDUCE;
  if (an !== WINDB.an) { WINDB.an = an; windTon(); }
  const boe = an && !REDUCE ? 0.6 + 0.4 * Math.sin(t / 900) * Math.sin(t / 2300) : 0; if (!boe && !WINDB.stark) return; WINDB.stark = boe;
  const [nx, nz] = HNORM[REG.wind.aus], dx = -nx, dz = -nz, q = boe * 0.035, sw = Math.sin(t / 420) * 0.4 + 0.6; // weht von der Windseite herein
  GARD.trees.forEach((b) => { const T = TREES3[b.id]; if (T) { T.g.rotation.x = dz * q * sw; T.g.rotation.z = -dx * q * sw; } });
  if (!boe) return; const lang = (nz ? LAWN.d : LAWN.w) + 2, breit = nz ? LAWN.w : LAWN.d, setze = (m, hub) => { const u = m.userData, k = ((t / 1000 * u.v / lang + u.p) % 1 - 0.5) * lang, b = (u.u - 0.5) * breit + (hub ? Math.sin(t / 500 + u.p * 9) * 0.25 : 0); m.position.set(LAWN.x + dx * k + (nz ? b : 0), u.h + (hub ? Math.sin(t / 340 + u.p * 20) * 0.12 : 0), LAWN.z + dz * k + (nz ? 0 : b)); };
  WINDB.L.forEach((m) => { setze(m, true); m.rotation.set(t / 170 + m.userData.p * 6, t / 260, t / 210 + m.userData.u * 6); });
  WINDB.S.forEach((m) => { setze(m); m.rotation.y = nz ? 0 : Math.PI / 2; }); WINDB.sm.opacity = 0.35 + 0.4 * boe;
};
// Rauschen, wenn die Geräusche an sind: dasselbe Rauschen wie beim Regen, tiefer gefiltert
const windTon = () => {
  if (!AC || !AMB) return; if (!WINDB.ton) { if (!WINDB.an) return; const n = AC.sampleRate * 3, buf = AC.createBuffer(1, n, AC.sampleRate), ch = buf.getChannelData(0); let b = 0; for (let i = 0; i < n; i++) { b = 0.985 * b + 0.015 * (Math.random() * 2 - 1); ch[i] = b * 6; }
    const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), lfo = AC.createOscillator(), lg = AC.createGain(); src.buffer = buf; src.loop = true; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 0.6; lfo.frequency.value = 0.13; lg.gain.value = 160; lfo.connect(lg); lg.connect(f.frequency); lfo.start(); g.gain.value = 0; src.connect(f); f.connect(g); g.connect(AMB); src.start(); WINDB.ton = g; }
  WINDB.ton.gain.setTargetAtTime(st.sound && WINDB.an ? 0.16 : 0, AC.currentTime, 0.8);
};

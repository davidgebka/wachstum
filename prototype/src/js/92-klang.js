// ---------- Klang: ruhige Hintergrundmusik, Tierstimmen und Arbeitsgeräusche, alles im Browser erzeugt ----------
// Musik und Geräusche lassen sich getrennt schalten und regeln. Im Hintergrund-Tab ist alles still,
// beim schnellen Vorspulen schweigen die Arbeitsgeräusche.
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
let MUSB = null, MUSF = null, MUSIN = null, MUSRV = null; // Musik: Eingang → (trocken + Hall) → Filter → Lautstärke
const impulse = (sec) => { const n = Math.floor(AC.sampleRate * sec), b = AC.createBuffer(2, n, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); } return b; };
const klInit = () => {
  sndInit(); if (!AC || MUSB) return;
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; comp.connect(AC.destination);
  MUSB = AC.createGain(); MUSB.gain.value = 0; MUSB.connect(comp);
  MUSF = AC.createBiquadFilter(); MUSF.type = 'lowpass'; MUSF.frequency.value = 2600; MUSF.connect(MUSB);
  MUSIN = AC.createGain(); MUSIN.gain.value = (MUSV[regMusic().voice] || MUSV.classic).laut; MUSIN.connect(MUSF); const rv = AC.createConvolver(); rv.buffer = impulse(3.2); const rg = AC.createGain(); rg.gain.value = 0.42; MUSRV = rg; MUSIN.connect(rv); rv.connect(rg); rg.connect(MUSF);
  NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const nd = NOISE.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  klLoops();
};
const klResume = () => { if (AC && AC.state === 'suspended' && !document.hidden) AC.resume(); };
const klVol = () => { if (!AC) return; const now = AC.currentTime; if (MUSB) MUSB.gain.setTargetAtTime(st.music && !document.hidden ? 1.4 * st.vol.m : 0, now, 0.8); if (AMB) AMB.gain.setTargetAtTime(1.6 * st.vol.s, now, 0.2); };
const setMusic = (on) => { st.music = on; if (on) { klInit(); klResume(); MUS.next = 0; } klVol(); save(); };
const setAmb = (on) => { st.sound = on; if (on) { klInit(); klResume(); } sndUpd(); klVol(); save(); };
// Browser erlauben Klang erst nach einer Berührung: gespeicherte Einstellung dann einschalten
addEventListener('pointerdown', () => { if (st.sound || st.music) { klInit(); klResume(); klVol(); sndUpd(); } }, { capture: true });
document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.hidden) AC.suspend(); else if (st.sound || st.music) { AC.resume(); MUS.next = 0; } });

// ---- Musik: regionale Tonarten, Akkordfolgen & Instrumentenklänge (REG.music), sonst Süddeutschland-Standard ----
const MUS = { next: 0, step: 0, ci: 0, prog: 0, mel: 7, bar: 0, weise: null, wdh: 0, letzte: -1 };
const MAJ = [0, 2, 4, 5, 7, 9, 11], PENTA = [0, 2, 4, 7, 9];
const PROGS = [[0, 4, 5, 3], [0, 5, 3, 4], [5, 3, 0, 4], [0, 3, 0, 4], [3, 0, 4, 5]];
const MUS_DEF = { scale: MAJ, penta: PENTA, progs: PROGS, rootOff: 0, bpmScale: 1, densScale: 1, voice: 'classic', takt: 8, weisen: [], zweit: 0 };
const regMusic = () => {
  const m = (typeof REG !== 'undefined' && REG && REG.music) || null;
  if (!m) return MUS_DEF;
  return {
    scale: Array.isArray(m.scale) && m.scale.length === 7 ? m.scale : MAJ,
    penta: Array.isArray(m.penta) && m.penta.length >= 4 ? m.penta : PENTA,
    progs: Array.isArray(m.progs) && m.progs.length ? m.progs : PROGS,
    rootOff: Number.isFinite(m.rootOff) ? m.rootOff : 0,
    bpmScale: Number.isFinite(m.bpmScale) && m.bpmScale > 0 ? m.bpmScale : 1,
    densScale: Number.isFinite(m.densScale) && m.densScale > 0 ? m.densScale : 1,
    voice: MUSV[m.voice] ? m.voice : 'classic',
    takt: m.takt === 6 ? 6 : 8, weisen: Array.isArray(m.weisen) ? m.weisen : [], zweit: m.zweit || 0
  };
};
// Stimmung nach Jahreszeit und Region: Grundton, Tempo, Dichte
const musMood = () => {
  const z = seasonAt(Math.floor(st.day)), rm = regMusic();
  const base = z === 'win' ? { root: 53, bpm: 58, p: 0.16 } : z === 'spr' ? { root: 62, bpm: 74, p: 0.3 } : z === 'sum' ? { root: 55, bpm: 70, p: 0.32 } : { root: 57, bpm: 64, p: 0.22 };
  return { root: base.root + rm.rootOff, bpm: Math.round(base.bpm * rm.bpmScale), p: base.p * rm.densScale };
};
const env = (g, t, a, peak, dec) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); };
const padTri = (m, t, dur, v) => { // weiche Fläche: zwei leicht verstimmte Dreiecke
  [-5, 5].forEach((cents) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = mtof(m); o.detune.value = cents;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 2.2); g.gain.setValueAtTime(v, t + Math.max(2.3, dur - 1)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 2.5);
    o.connect(g); g.connect(MUSIN); o.start(t); o.stop(t + dur + 2.6); });
};
const padWarm = (m, t, dur, v) => { // mediterrane Fläche: weicher Sinus + leichte Terz-/Quintwärme
  [0, 3].forEach((cents, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = i ? 'triangle' : 'sine'; o.frequency.value = mtof(m); o.detune.value = cents;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * (i ? 0.55 : 0.9), t + 1.8); g.gain.setValueAtTime(v * (i ? 0.55 : 0.9), t + Math.max(2.0, dur - 0.9)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 2.1);
    o.connect(g); g.connect(MUSIN); o.start(t); o.stop(t + dur + 2.2); });
};
const pluckClassic = (m, t, v, dec) => { // gezupft: Grundton und Oktave, schnell abklingend, Filter schließt sich
  t = Math.max(t, AC.currentTime); const o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter(); o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = mtof(m); o2.frequency.value = mtof(m + 12);
  f.type = 'lowpass'; f.frequency.setValueAtTime(3800, t); f.frequency.exponentialRampToValueAtTime(700, t + 0.6); const g2 = AC.createGain(); g2.gain.value = 0.25;
  env(g, t, 0.006, v, dec || 1.7); o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(MUSIN); o.start(t); o2.start(t); o.stop(t + (dec || 1.7) + 0.1); o2.stop(t + (dec || 1.7) + 0.1);
};
const pluckMed = (m, t, v, dec) => { // Nylon/Mandoline: warmer Korpus mit leichtem Doppelanschlag
  const one = (u, vol, d) => {
    u = Math.max(u, AC.currentTime); const o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter();
    o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = mtof(m); o2.frequency.value = mtof(m + 12);
    f.type = 'lowpass'; f.frequency.setValueAtTime(4200, u); f.frequency.exponentialRampToValueAtTime(880, u + 0.45);
    const g2 = AC.createGain(); g2.gain.value = 0.34;
    env(g, u, 0.004, vol, d); o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(MUSIN);
    o.start(u); o2.start(u); o.stop(u + d + 0.08); o2.stop(u + d + 0.08);
  };
  one(t, v, dec || 1.45);
  if (!dec && Math.random() < 0.28) one(t + 0.115, v * 0.52, 0.9);
};
const pluckKoto = (m, t, v, dec) => { // Koto-Anklang: heller Zupf mit minimalem Einschwing-Bend
  t = Math.max(t, AC.currentTime); const o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter(), f0 = mtof(m);
  o.type = 'triangle'; o2.type = 'sine'; o.frequency.setValueAtTime(f0 * 1.011, t); o.frequency.exponentialRampToValueAtTime(f0, t + 0.06); o2.frequency.value = f0 * 2;
  f.type = 'lowpass'; f.frequency.setValueAtTime(4800, t); f.frequency.exponentialRampToValueAtTime(620, t + 0.55);
  const g2 = AC.createGain(); g2.gain.value = 0.2;
  env(g, t, 0.003, v * 0.92, dec || 1.35); o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(MUSIN);
  o.start(t); o2.start(t); o.stop(t + (dec || 1.35) + 0.08); o2.stop(t + (dec || 1.35) + 0.08);
};
const bellClassic = (m, t, v) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = mtof(m); env(g, t, 0.01, v, 2.8); o.connect(g); g.connect(MUSIN); o.start(t); o.stop(t + 3); };
const bellMed = (m, t, v) => { const f = mtof(m); [1, 2].forEach((r, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f * r; env(g, t, 0.008, v * (i ? 0.3 : 1), i ? 1.5 : 2.6); o.connect(g); g.connect(MUSIN); o.start(t); o.stop(t + 2.8); }); };
const bellFurin = (m, t, v) => { const f = mtof(m); [1, 2.76].forEach((r, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f * r; env(g, t, 0.004, v * (i ? 0.24 : 0.9), i ? 1.1 : 2.7); o.connect(g); g.connect(MUSIN); o.start(t); o.stop(t + 2.9); }); };
// Stimme für die Weisen: lied(ton, zeit, dauer, laut). Hackbrett: zwei Saiten je Ton, lange Töne werden leise nachgeschlagen
const saite = (f, t, typ, v, dur, lp, det, an) => { t = Math.max(t, AC.currentTime); const o = AC.createOscillator(), g = AC.createGain(), b = AC.createBiquadFilter(); o.type = typ; o.frequency.setValueAtTime(f, t); if (det) o.detune.value = det; b.type = 'lowpass'; b.frequency.value = lp; env(g, t, an || 0.004, v, dur); o.connect(b); b.connect(g); g.connect(MUSIN); o.start(t); o.stop(t + dur + 0.2); return o; };
const liedHack = (m, t, dauer, v) => { const f = mtof(m), schlag = (u, w) => { [-4, 4].forEach((c) => saite(f, u, 'triangle', w * 0.55, 1.5, 4200, c)); saite(f * 3, u, 'sine', w * 0.12, 0.35, 8000); }; schlag(t, v); if (dauer > 0.9) for (let q = 1; q < 4; q++) schlag(t + dauer * 0.5 + q * 0.11, v * 0.3); };
// Mandoline: lange Töne als Tremolo
const liedMand = (m, t, dauer, v) => { const f = mtof(m), n = dauer > 0.6 ? Math.floor(dauer * 0.85 / 0.105) : 1; for (let q = 0; q < n; q++) { const u = t + q * 0.105, w = v * (q ? 0.42 + 0.1 * Math.sin(q / n * Math.PI) : 1); saite(f, u, 'triangle', w * 0.8, n > 1 ? 0.4 : 0.9, 4600); saite(f * 2, u, 'sawtooth', w * 0.1, 0.2, 3600, 5); } };
// Shamisen: harter Anschlag mit dem Plektrum, trockener Ton, gelegentlich ein Vorschlag von oben. Lange Töne übernimmt die Shakuhachi: Hauch, Anschleifen, spätes Vibrato
const liedShami = (m, t, dauer, v) => {
  const f = mtof(m);
  if (dauer < 0.95) { if (dauer > 0.5) saite(f * 1.122, t - 0.07, 'sawtooth', v * 0.25, 0.09, 2600); saite(f, t, 'sawtooth', v * 0.62, 0.55, 2300); saite(f * 2, t, 'triangle', v * 0.3, 0.22, 5000); noise(t, 0.03, 'bandpass', 1500, 1.2, v * 0.5, 0.002, MUSIN); return; }
  t = Math.max(t, AC.currentTime); const o = AC.createOscillator(), g = AC.createGain(), l = AC.createOscillator(), lg = AC.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 0.955, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.16);
  l.frequency.value = 5; lg.gain.setValueAtTime(0.0001, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + dauer); l.connect(lg); lg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.8, t + 0.18); g.gain.linearRampToValueAtTime(v * 0.55, t + dauer * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer + 0.25);
  o.connect(g); g.connect(MUSIN); o.start(t); l.start(t); o.stop(t + dauer + 0.3); l.stop(t + dauer + 0.3); noise(t, Math.min(1.6, dauer), 'bandpass', f * 2, 3, v * 0.16, 0.08, MUSIN);
};
// Begleitung: begl(achtel im Doppeltakt, zeit, länge eines Achtels, { ton(stufe), v }). Ländler: Bass, dann zweimal Gitarre; Sechsachtel: wiegende Zerlegung; Min'yō: Grundton und Quinte, dazu eine leise Trommel
const beglLaendler = (i, t, acht, h) => { if (i % 6 === 0) pluckClassic(h.ton(i ? 4 : 0) - 24, t, 0.085 * h.v, 1.6); else if (i % 2 === 0) [2, 4].forEach((k) => pluckClassic(h.ton(k) - 12, t + k * 0.006, 0.024 * h.v, 0.5)); };
const beglWiege = (i, t, acht, h) => { const k = [0, 4, 7, 9, 7, 4, -3, 4, 7, 9, 7, 4][i]; pluckClassic(h.ton(k) - (i % 6 ? 12 : 24), t, (i % 6 ? 0.03 : 0.085) * h.v, i % 6 ? 0.9 : 1.8); };
const beglMinyo = (i, t, acht, h) => { if (i === 0 || i === 8) pluckKoto(h.ton(i ? 4 : 0) - 12, t, 0.06 * h.v, 1.8); if ([0, 6, 8].includes(i)) tone(t, 105, 62, 0.3, 0.05 * h.v, 'sine', 0.004, MUSIN); if (i === 12) noise(t, 0.03, 'bandpass', 1900, 2, 0.02 * h.v, 0.002, MUSIN); };
// laut: gleicht die Stimmen an, damit jede Region gleich laut spielt (gemessen mit klangProbe, geprüft in klang.spec.js)
const MUSV = kat('MUSV', {
  classic: { pad: padTri, pluck: pluckClassic, bell: bellClassic, lied: liedHack, begl: beglLaendler, chord: 'triad', laut: 0.97 },
  med: { pad: padWarm, pluck: pluckMed, bell: bellMed, lied: liedMand, begl: beglWiege, chord: 'triad', laut: 1.07 },
  koto: { pad: padWarm, pluck: pluckKoto, bell: bellFurin, lied: liedShami, begl: beglMinyo, chord: 'quartal', laut: 1.02 }
});
// Wetter- & Tageszeit-Einfluss auf die Musik (Regen, Schnee, Wind/Sturm, Hitze, Frost, Abend/Nacht)
const musEnv = () => {
  const rain = Math.max(0, Math.min(1, (typeof wxNow !== 'undefined' && wxNow.aus.rain) || 0));
  const snow = Math.max(0, Math.min(1, (typeof wxNow !== 'undefined' && wxNow.aus.snow) || 0));
  const cover = Math.max(0, Math.min(1, (typeof wxNow !== 'undefined' && wxNow.aus.cover) || 0));
  const eve = Math.max(0, Math.min(1, typeof eveK !== 'undefined' ? eveK : 0));
  const q = typeof dI === 'function' ? dI(Math.floor(st.day)) : 0;
  const tmax = typeof WX !== 'undefined' && WX && WX.tmax ? (WX.tmax[q] ?? 18) : 18;
  const storm = windAm(Math.floor(st.day)) || !!(typeof WX !== 'undefined' && WX && WX.storm && WX.storm[q]);
  const hot = !rain && !snow && tmax >= 29;
  const frost = !rain && !snow && tmax <= 3;
  const snowAmt = Math.max(snow, cover * 0.7);
  // Filterfrequenz (dunkler bei Regen/Nacht, weich-kristallin bei Schnee, heller bei Frost/Hitze)
  let cutoff = 2600;
  if (rain > 0) cutoff -= 1450 * rain;
  else if (snow > 0) cutoff -= 650 * snow;
  if (eve > 0) cutoff = Math.min(cutoff, 2600 - 950 * eve) - 180 * eve;
  if (hot) cutoff += 280;
  if (frost) cutoff += 200;
  if (storm) cutoff += Math.sin((AC ? AC.currentTime : 0) * 0.35) * 220;
  cutoff = Math.max(950, Math.min(3100, cutoff));
  // Hallanteil: dichter bei Regen, Schnee und Nacht
  const reverb = Math.min(0.62, 0.42 + rain * 0.14 + snowAmt * 0.1 + eve * 0.1);
  // Tempo, Dichte, Lautstärke
  const bpmK = (1 - 0.1 * snowAmt) * (1 - 0.14 * eve) * (storm ? 1.08 : 1) * (hot ? 0.94 : 1);
  const densK = (1 - 0.42 * rain) * (1 - 0.28 * snow) * (1 - 0.35 * eve);
  const volK = 1 - 0.18 * eve;
  const padK = (storm ? 1.18 : 1) * (eve > 0.2 ? 0.92 : 1);
  const bassK = (hot ? 0.85 : 1) * (storm ? 1.12 : 1);
  const bellP = rain > 0.25 ? 0 : 0.025 + snowAmt * 0.032 + (frost ? 0.018 : 0) + (eve > 0.4 ? 0.01 : 0);
  const maxMel = eve > 0.45 ? 7 : snowAmt > 0.4 ? 10 : 11;
  return { rain, snow, cover, snowAmt, eve, storm, hot, frost, cutoff, reverb, bpmK, densK, volK, padK, bassK, bellP, maxMel };
};
// Weisen: kleine, selbst geschriebene Melodien je Region (REG.music.weisen), acht Takte lang, zwei Takte je Akkord.
// ak: Stufen der Akkorde · m: eine Stelle je Achtel, Zahl = Stufe der Tonleiter (7 = eine Oktave höher), „.“ = Ton hält
// Wiederkehrend, aber nicht pausenlos: Weise, Wiederholung, dann acht Takte Ruhe. Regen, Schnee und Nacht verlängern die Ruhe.
const weiseLesen = (w) => w.lies || (w.lies = w.m.replace(/\|/g, ' ').trim().split(/\s+/));
const weiseTon = (z, i) => { if (z[i] === '.' || z[i] === '-') return null; let n = 1; while (i + n < z.length && z[i + n] === '.') n++; return [+z[i], n]; };
const musHoehe = (M, sc, k) => M.root + sc[((k % 7) + 7) % 7] + 12 * Math.floor(k / 7);
const musStep = (t) => {
  const rm = regMusic(), V = MUSV[rm.voice] || MUSV.classic, sc = rm.scale, pn = rm.penta, E = musEnv(), L = rm.takt, A = L * 2, ganz = L * 8;
  const M = musMood(), s = MUS.step, acht = 30 / Math.max(36, M.bpm * E.bpmK), beat = acht * 2, q = s % ganz;
  if (q === 0) { // alle acht Takte: Weise, ihre Wiederholung oder Ruhe
    if (MUS.weise && MUS.wdh < 1) MUS.wdh++;
    else if (MUS.weise || !rm.weisen.length || (s && Math.random() > 0.45 + 0.55 * E.densK)) MUS.weise = null;
    else { const n = rm.weisen.length; let k = Math.floor(Math.random() * n); if (n > 1 && k === MUS.letzte) k = (k + 1) % n; MUS.letzte = k; MUS.weise = rm.weisen[k]; MUS.wdh = 0; }
    MUS.prog = Math.floor(Math.random() * rm.progs.length);
  }
  const W = MUS.weise, pr = W ? W.ak : rm.progs[MUS.prog % rm.progs.length];
  if (s % A === 0) { // neuer Akkord alle zwei Takte
    MUS.ci = pr[(q / A) % pr.length]; MUS.bar = s / A;
    const deg = MUS.ci, iv = V.chord === 'quartal' ? [0, 4, 7] : [0, 2, 4];
    const chNotes = iv.map((k) => musHoehe(M, sc, deg + k) - 12);
    chNotes.forEach((m, i) => V.pad(m, t, acht * A, (i === 2 && V.chord === 'quartal' ? 0.012 : 0.02) * E.padK * E.volK));
    if (!V.begl) V.pluck(chNotes[0] - 12, t, 0.09 * E.bassK * E.volK, 2.6);
  } else if (!V.begl && s % A === L && Math.random() < (E.storm ? 0.8 : 0.6)) V.pluck(M.root - 24 + sc[MUS.ci % 7], t, 0.06 * E.bassK * E.volK, 2.2);
  if (V.begl) V.begl(s % A, t, acht, { ton: (k) => musHoehe(M, sc, MUS.ci + k), v: E.volK * E.bassK * (W ? 1 : 0.7) }); // Begleitung im Rhythmus der Gegend
  if (W) {
    const n = weiseTon(weiseLesen(W), q);
    if (n) {
      const tief = E.eve > 0.55 ? 12 : 0, v = (q % L === 0 ? 0.085 : 0.068) * E.volK * (0.92 + Math.random() * 0.16), u = t + Math.random() * 0.012, lied = V.lied || ((m, z, d, w) => V.pluck(m, z, w));
      lied(musHoehe(M, sc, n[0]) - tief, u, n[1] * acht, v);
      if (rm.zweit && MUS.wdh && (n[1] > 1 || q % L === 0)) lied(musHoehe(M, sc, n[0] + rm.zweit) - tief, u + 0.01, n[1] * acht, v * 0.5); // zweite Stimme beim Wiederholen
    }
  } else { // Ruhe: einzelne Töne, die um die Pentatonik wandern
    const p = M.p * 0.6 * E.densK * (s % 2 ? 0.7 : 1.2);
    if (Math.random() < p) {
      MUS.mel = Math.max(0, Math.min(E.maxMel, MUS.mel + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)]));
      let m = M.root + pn[MUS.mel % pn.length] + 12 * Math.floor(MUS.mel / pn.length); if (E.eve > 0.55 && m > M.root + 12) m -= 12; // nachts tiefer
      V.pluck(m, t + Math.random() * 0.02, (0.05 + Math.random() * 0.03) * E.volK);
    }
  }
  if (Math.random() < E.bellP * (W ? 0.4 : 1)) {
    const oct = E.snowAmt > 0.45 && Math.random() < 0.45 ? 36 : 24;
    V.bell(M.root + oct + pn[Math.floor(Math.random() * pn.length)], t, (E.snowAmt > 0.35 ? 0.021 : 0.025) * E.volK);
  }
  MUS.step++;
  return acht;
};
const musTick = () => {
  if (!st.music || !MUSB || document.hidden || AC.state !== 'running') return;
  const now = AC.currentTime, E = musEnv(); if (MUS.next < now - 0.2) MUS.next = now + 0.1;
  MUSF.frequency.setTargetAtTime(E.cutoff, now, 1.5);
  if (MUSRV) MUSRV.gain.setTargetAtTime(E.reverb, now, 2);
  while (MUS.next < now + 0.3) MUS.next += musStep(MUS.next);
};
// Musik ohne Lautsprecher ausrechnen: für die Prüfung der Lautstärke und für Hörproben. Liefert den Klang und seine Lautheit in dB (nach dem Gehör gewichtet)
const klangProbe = async (sek, rate, reg) => { // reg: Musik einer anderen Region
  const alt = [AC, AMB, MUSB, MUSF, MUSIN, MUSRV, NOISE], merk = Object.assign({}, MUS), rm = REG.music, O = new OfflineAudioContext(2, sek * (rate || 22050), rate || 22050); let fertig;
  try {
    if (reg) REG.music = REGIONS[reg].music; AC = O; AMB = O.createGain(); MUSB = null; klInit(); MUSB.gain.value = 1.4 * 0.6; Object.assign(MUS, { next: 0, step: 0, ci: 0, prog: 0, mel: 7, bar: 0, weise: null, wdh: 0, letzte: -1 });
    const E = musEnv(); MUSF.frequency.value = E.cutoff; MUSRV.gain.value = E.reverb; let t = 0.05; while (t < sek - 0.5) t += musStep(t);
    fertig = O.startRendering();
  } finally { REG.music = rm; [AC, AMB, MUSB, MUSF, MUSIN, MUSRV, NOISE] = alt; Object.assign(MUS, merk); }
  const b = await fertig, P = new OfflineAudioContext(1, b.length, b.sampleRate), q = P.createBufferSource(), h = P.createBiquadFilter(), k = P.createBiquadFilter(); q.buffer = b; h.type = 'highpass'; h.frequency.value = 80; k.type = 'highshelf'; k.frequency.value = 1500; k.gain.value = 4; q.connect(h); h.connect(k); k.connect(P.destination); q.start();
  const d = (await P.startRendering()).getChannelData(0); let e = 0, max = 0; for (let i = 0; i < d.length; i++) { e += d[i] * d[i]; max = Math.max(max, Math.abs(d[i])); }
  return { b, db: 10 * Math.log10(e / d.length + 1e-12), spitze: max };
};

// ---- Tierstimmen ----
let NOISE = null;
const noise = (t, dur, type, freq, q, v, a, out) => { // gefiltertes Rauschen mit Hüllkurve
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = NOISE; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
  env(g, t, a || 0.005, v, dur); s.connect(f); f.connect(g); g.connect(out || AMB); s.start(t, Math.random() * 0.5); s.stop(t + dur + (a || 0.005) + 0.05); return f;
};
const tone = (t, f0, f1, dur, v, type, a, out) => { t = Math.max(t, AC.currentTime); const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8); env(g, t, a || 0.01, v, dur); o.connect(g); g.connect(out || AMB); o.start(t); o.stop(t + dur + 0.05); };
// Regionale Vogelstimmen-Bibliothek (CALLK); Regionen wählen gewichtete Einträge in REG.birdCalls
const CALLK = kat('CALLK', {
  chirp: () => chirp(),
  trill: (t) => { const r = Math.random, f = 3600 + r() * 1200, n = 6 + Math.floor(r() * 8); for (let q = 0; q < n; q++) tone(t + q * 0.055, f, f * 1.08, 0.045, 0.02); },
  amsel: (t) => { const r = Math.random; let f = 1500 + r() * 500; for (let q = 0; q < 5 + Math.floor(r() * 4); q++) { const f2 = f * (0.85 + r() * 0.35); tone(t + q * 0.16, f, f2, 0.14, 0.025); f = Math.max(1200, Math.min(2800, f2 * (0.9 + r() * 0.25))); } },
  meise: (t) => { const f = 5200 + Math.random() * 600; [0, 0.2].forEach((o) => tone(t + o, f, f * 0.96, 0.09, 0.018)); tone(t + 0.42, f * 0.62, f * 0.58, 0.16, 0.02); },
  rotk: (t) => { const r = Math.random; for (let q = 0; q < 6; q++) tone(t + q * 0.11 + r() * 0.03, 3000 + r() * 3500, 2500 + r() * 4000, 0.09, 0.016); },
  kuckuck: (t) => { [0, 0.48].forEach((o, i) => tone(t + o, i ? 560 : 680, i ? 540 : 660, 0.32, 0.03, 'sine', 0.03)); },
  // Mediterrane Arten (Ligurien)
  moewe: (t) => { [0, 0.52].forEach((o, i) => tone(t + o, 1850 - i * 140, 1080 - i * 80, 0.36, 0.016, 'triangle', 0.04)); },
  upupa: (t) => { const f = 490 + Math.random() * 35; [0, 0.28, 0.56].forEach((o) => tone(t + o, f, f * 0.95, 0.18, 0.028, 'sine', 0.02)); },
  occhiocotto: (t) => { const r = Math.random; for (let q = 0; q < 7; q++) noise(t + q * 0.065, 0.038, 'bandpass', 2800 + r() * 1400, 5, 0.018, 0.005); },
  gruccione: (t) => { const r = Math.random; [0, 0.32].forEach((o) => { const f = 1950 + r() * 250; for (let q = 0; q < 3; q++) tone(t + o + q * 0.045, f, f * 1.16, 0.055, 0.02, 'sine', 0.008); }); },
  italspatz: (t) => { const r = Math.random, f = 3300 + r() * 500; [0, 0.19].forEach((o) => tone(t + o, f, f * 0.86, 0.075, 0.02, 'triangle', 0.008)); },
  scricciolo: (t) => { const r = Math.random; for (let q = 0; q < 10; q++) tone(t + q * 0.048, 4200 + r() * 1800, 3600 + r() * 2200, 0.04, 0.015, 'sine', 0.004); },
  nebelkraehe: (t) => { [0, 0.42].forEach((o) => { noise(t + o, 0.26, 'bandpass', 720, 4, 0.018, 0.02); tone(t + o, 420, 360, 0.22, 0.012, 'sawtooth', 0.02); }); },
  // Ostasiatische Arten (Japan / Tōhoku)
  uguisu: (t) => { const f = 2750 + Math.random() * 200; tone(t, f, f * 1.02, 0.52, 0.02, 'sine', 0.08); tone(t + 0.62, f * 0.92, f * 1.18, 0.09, 0.02, 'sine', 0.01); tone(t + 0.74, f * 1.15, f * 1.48, 0.11, 0.022, 'sine', 0.01); tone(t + 0.88, f * 1.45, f * 1.12, 0.14, 0.018, 'sine', 0.01); },
  mejiro: (t) => { const r = Math.random; for (let q = 0; q < 5; q++) tone(t + q * 0.09, 4400 + r() * 900, 5200 + r() * 800, 0.07, 0.014, 'sine', 0.008); }
});
const BIRDK = ['chirp', 'chirp', 'trill', 'amsel', 'meise', 'meise', 'rotk'];
const pickBirdCall = (d) => {
  const list = typeof REG !== 'undefined' && REG && Array.isArray(REG.birdCalls) && REG.birdCalls.length ? REG.birdCalls : null;
  if (!list) return d > seas('kuckuckVon') && d < seas('kuckuckBis') && Math.random() < 0.08 ? 'kuckuck' : BIRDK[Math.floor(Math.random() * BIRDK.length)];
  const act = list.filter((e) => {
    const k = typeof e === 'string' ? e : e.k;
    if (!CALLK[k]) return false;
    if (typeof e === 'string') return true;
    const von = e.von === 'kuckuckVon' ? seas('kuckuckVon') : (e.von || 1);
    const bis = e.bis === 'kuckuckBis' ? seas('kuckuckBis') : (e.bis || 366);
    return d >= von && d <= bis;
  });
  if (!act.length) return 'chirp';
  const sum = act.reduce((s, e) => s + (typeof e === 'string' ? 1 : (e.p || 1)), 0);
  let x = Math.random() * sum;
  for (const e of act) {
    x -= typeof e === 'string' ? 1 : (e.p || 1);
    if (x <= 0) return typeof e === 'string' ? e : e.k;
  }
  const last = act[act.length - 1];
  return typeof last === 'string' ? last : last.k;
};
const birdCall = (d) => {
  if (!AC || !NOISE) { if (AC) chirp(); return; }
  const t = AC.currentTime + 0.02, k = pickBirdCall(d);
  (CALLK[k] || CALLK.chirp)(t);
};
const meow = () => { // Miau: Sägezahn durch zwei Formantfilter, die sich von „i“ nach „au“ bewegen
  const t = AC.currentTime + 0.02, dur = 0.55 + Math.random() * 0.35, f0 = 520 + Math.random() * 160, o = AC.createOscillator(), g = AC.createGain(), a = AC.createBiquadFilter(), b = AC.createBiquadFilter(), mix = AC.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * 0.85, t); o.frequency.linearRampToValueAtTime(f0 * 1.25, t + dur * 0.35); o.frequency.linearRampToValueAtTime(f0 * 0.8, t + dur);
  a.type = b.type = 'bandpass'; a.Q.value = 6; b.Q.value = 8; a.frequency.setValueAtTime(400, t); a.frequency.linearRampToValueAtTime(900, t + dur * 0.4); a.frequency.linearRampToValueAtTime(650, t + dur);
  b.frequency.setValueAtTime(2600, t); b.frequency.linearRampToValueAtTime(1300, t + dur * 0.5); b.frequency.linearRampToValueAtTime(900, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.06); g.gain.setValueAtTime(0.09, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(a); o.connect(b); a.connect(mix); b.connect(mix); mix.connect(g); g.connect(AMB); o.start(t); o.stop(t + dur + 0.05);
};
// Dauergeräusche: das Schnurren des Spindelmähers. Hummeln summen nur kurz, wenn eine vorbeifliegt (leise, weich, mit Pausen).
let BUZZ = null, MOW = null, FLUG = null, buzzT = 0, BUZO = [];
const klLoops = () => {
  const mk = (type, f, mod, depth) => { const g = AC.createGain(); g.gain.value = 0; g.connect(AMB); const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = mod; lg.gain.value = depth; lfo.connect(lg); const v = AC.createGain(); v.gain.value = 1 - depth; lg.connect(v.gain); v.connect(g); lfo.start(); return { g, v }; };
  BUZZ = mk('tri', 0, 3.2, 0.35); BUZO = [148, 153].map((f) => { const o = AC.createOscillator(), lp = AC.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 0.5; o.connect(lp); lp.connect(BUZZ.v); o.start(); return o; });
  FLUG = mk('tri', 0, 31, 0.3); [196, 203].forEach((f) => { const o = AC.createOscillator(), lp = AC.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 600; o.connect(lp); lp.connect(FLUG.v); o.start(); }); // Rotoren der Drohne
  MOW = mk('n', 0, 17, 0.6); const s = AC.createBufferSource(), bp = AC.createBiquadFilter(); s.buffer = NOISE; s.loop = true; bp.type = 'bandpass'; bp.frequency.value = 2300; bp.Q.value = 2; s.connect(bp); bp.connect(MOW.v); s.start();
};
// ---- Umgebungsgeräusche der Region (REG.amb, R7): ab und zu ein Klang aus der Umgebung, alles aus Schwingung und Rauschen ----
// Einträge im Paket: { k, von, bis (Tag im Jahr), p (Gewicht) }. Süddeutschland hat keine; dann bleibt alles wie vorher (auch der Zufall).
const AMBK = kat('AMBK', {
  glocke: () => { const t = AC.currentTime + 0.05, f = 392 * (Math.random() < 0.5 ? 1 : 0.8), n = 3 + Math.floor(Math.random() * 3); for (let q = 0; q < n; q++) { tone(t + q * 1.6, f, f, 2.4, 0.026, 'sine', 0.01); tone(t + q * 1.6, f * 2.4, f * 2.4, 1.2, 0.01, 'sine', 0.01); } },
  moewe: () => { const t = AC.currentTime + 0.05, r = Math.random; [0, 0.55, 1.0].slice(0, 2 + Math.floor(r() * 2)).forEach((o, i) => tone(t + o, 1900 - i * 150, 1000 - i * 80, 0.42, 0.02, 'triangle', 0.04)); },
  zikade: () => { const t = AC.currentTime + 0.05, f = 4700 + Math.random() * 600; for (let q = 0; q < 26; q++) noise(t + q * 0.09, 0.07, 'bandpass', f, 7, 0.016 * Math.min(1, q / 4, (26 - q) / 4), 0.01); },
  frosch: () => { const t = AC.currentTime + 0.05, n = 3 + Math.floor(Math.random() * 3); for (let q = 0; q < n; q++) tone(t + q * 0.16, 240, 190, 0.1, 0.035, 'square', 0.005); },
  grille: () => { const t = AC.currentTime + 0.05, f = 3800 + Math.random() * 400; for (let q = 0; q < 6; q++) { const u = t + q * 0.24; tone(u, f, f, 0.05, 0.012, 'sine', 0.008); tone(u + 0.06, f, f, 0.05, 0.012, 'sine', 0.008); } },
  windspiel: () => { const pn = regMusic().penta, t = AC.currentTime + 0.05, n = 2 + Math.floor(Math.random() * 3); for (let q = 0; q < n; q++) { const f = mtof(84 + pn[Math.floor(Math.random() * pn.length)]), u = t + q * (0.3 + Math.random() * 0.5); tone(u, f, f, 2.2, 0.012, 'sine', 0.004); tone(u, f * 2.76, f * 2.76, 0.8, 0.004, 'sine', 0.004); } }
});
let ambT = 0;
const ambTick = (t, on) => {
  const A = REG.amb; if (!A || !A.length || !on || st.speed >= 1 || t < ambT) return; ambT = t + 7000 + Math.random() * 9000;
  if (wxNow.rain || wxNow.snow) return;
  const d = Math.floor(st.day), act = A.filter((e) => d >= e.von && d <= e.bis && AMBK[e.k]); if (!act.length) return;
  let x = Math.random() * act.reduce((s, e) => s + (e.p || 1), 0), e = act[0]; for (const q of act) { x -= q.p || 1; if (x <= 0) { e = q; break; } }
  AMBK[e.k]();
};
// ---- Arbeitsgeräusche ----
const SFXK = { weed: 'dig', braun: 'rustle', kwasser: 'water', cut: 'snip', leaf: 'snip', Tcut: 'snip', Tthin: 'snip', Tmonilia: 'snip', Treiser: 'snip', Tgraft: 'snip', comp: 'dig', turn: 'dig', clear: 'dig', plant: 'dig', pile: 'rustle', water: 'water', spray: 'water', TwaterT: 'water', fleece: 'rustle', tie: 'rustle', roof: 'rustle', slug: 'rustle', poop: 'rustle', twigs: 'rustle', Trake: 'rustle', Tfall: 'rustle', Tmumien: 'snip', TfleeceT: 'rustle', Tband: 'rustle', Tleim: 'rustle', nest: 'knock', Tnest: 'knock', Thotel: 'knock', Tpick: 'pick', Tstuetz: 'knock', Tsturmobst: 'rustle', rute: 'rustle', hauf: 'knock', hzu: 'knock' };
const sfx = (what, pose) => {
  if (!st.sound || !AC || !NOISE || st.speed >= 1 || document.hidden || AC.state !== 'running') return;
  const k = what === 'clank' ? 'clank' : SFXK[what] || (pose === 'water' ? 'water' : pose === 'basket' ? 'pick' : '');
  const t = AC.currentTime + 0.05, r = Math.random;
  if (k === 'snip') for (let q = 0; q < 3; q++) { const u = t + q * 0.28 + r() * 0.04; noise(u, 0.03, 'highpass', 5000, 0.7, 0.09); tone(u, 3300, 2800, 0.05, 0.02, 'square'); }
  else if (k === 'dig') for (let q = 0; q < 3; q++) { const u = t + q * 0.5 + r() * 0.08; noise(u, 0.22, 'lowpass', 900, 0.8, 0.12, 0.01); tone(u, 110, 70, 0.12, 0.08); noise(u + 0.12, 0.25, 'bandpass', 2200, 0.9, 0.03, 0.05); }
  else if (k === 'water') { const f = noise(t, 1.7, 'bandpass', 1600, 0.7, 0.07, 0.15); f.frequency.linearRampToValueAtTime(1100, t + 1.8); }
  else if (k === 'rustle') for (let q = 0; q < 5; q++) noise(t + q * 0.17 + r() * 0.06, 0.12 + r() * 0.1, 'bandpass', 2800 + r() * 2000, 1.2, 0.045, 0.02);
  else if (k === 'knock') for (let q = 0; q < 3; q++) { tone(t + q * 0.22, 420, 380, 0.08, 0.12, 'triangle', 0.002); noise(t + q * 0.22, 0.04, 'bandpass', 1500, 2, 0.05); }
  else if (k === 'pick') { noise(t, 0.15, 'lowpass', 600, 0.8, 0.08); tone(t, 150, 90, 0.12, 0.06); }
  else if (k === 'clank') [523, 1361, 2207, 3011].forEach((f, i) => tone(t + (i % 2) * 0.01, f, f * 0.99, 0.5 - i * 0.08, 0.025, 'sine', 0.002));
};
// Leises Aufsetzgeräusch beim Stellen und Verschieben (A6)
const sndPlatz = () => { if (!st.sound || !AC || AC.state !== 'running') return; const t = AC.currentTime; tone(t, 145, 78, 0.09, 0.045, 'triangle', 0.003); noise(t, 0.06, 'lowpass', 480, 0.7, 0.035); };
// in jedem Bild: Musik planen, Katze, Hummeln, Mäher
let catT = 0, catVis = false;
const klangTick = (t) => {
  if (!AC) return; musTick();
  if (!NOISE || AC.state !== 'running') return;
  const on = st.sound && !document.hidden && isCozy(), now = AC.currentTime;
  const cv = CAT.m.visible; if (cv && !catVis) catT = t + 2500 + Math.random() * 4000; catVis = cv;
  if (on && cv && t > catT && st.speed < 1) { catT = t + 20000 + Math.random() * 30000; meow(); }
  // Hummel fliegt vorbei: an- und abschwellen, etwas tiefer werdend, dann 10–25 s Ruhe
  const nh = HUM.filter((m) => m.visible).length;
  if (!(on && st.speed < 1 && nh)) { BUZZ.g.gain.setTargetAtTime(0, now, 0.3); buzzT = Math.max(buzzT, t + 4000); }
  else if (t > buzzT) {
    buzzT = t + 10000 + Math.random() * 15000; const g = BUZZ.g.gain, pk = 0.009 * (st.lvl === 'garden' ? 0.6 : 1);
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(pk, now + 0.9); g.setValueAtTime(pk, now + 1.9); g.linearRampToValueAtTime(0, now + 3.2);
    BUZO.forEach((o, i) => { o.frequency.cancelScheduledValues(now); o.frequency.setValueAtTime(152 + i * 5, now); o.frequency.linearRampToValueAtTime(140 + i * 5, now + 3.2); });
  }
  ambTick(t, on);
  FLUG.g.gain.setTargetAtTime(on && st.speed < 1 && RB.G && RB.G.visible && RB.hoch > 0.05 ? 0.006 * RB.hoch : 0, now, 0.4);
  MOW.g.gain.setTargetAtTime(on && FIG.carry === 'maeher' && FIG.mow && FIG.path.length && !kraut() ? 0.05 : 0, now, 0.15);
};

// ---------- Strom vom Schuppendach (Roadmap Phase 6.5): Stromkarte, Abend, Lichterkette, Springbrunnen ----------
const MOESC = STYLE.g('moebel'); // Farben im Stil-Paket (00e-stil-moebel.js)
const kwh = (v) => (v < 0.1 ? Math.round(v * 1000) + ' Wh' : v.toFixed(1).replace('.', ',') + ' kWh');
const pwrMonths = () => {
  const P = POWER, gen = new Array(12).fill(0), need = new Array(12).fill(0); if (!P) return { gen, need };
  for (let d = 1; d <= 365; d++) { const m = monthOf(d); gen[m] += P.gen[d]; Object.keys(P.need).forEach((k) => { need[m] += P.need[k][d]; }); }
  return { gen, need };
};
const pwrChart = () => {
  const { gen, need } = pwrMonths(), mx = Math.max(1, ...gen, ...need), W = 300, H = 92, bw = W / 12;
  let s = '<svg viewBox="0 0 ' + W + ' ' + (H + 16) + '" class="pwrChart" role="img" aria-label="Strom je Monat: erzeugt und gebraucht">';
  gen.forEach((g, i) => { const h = g / mx * H, h2 = need[i] / mx * H; s += '<rect x="' + (i * bw + 3) + '" y="' + (H - h) + '" width="' + (bw * 0.5 - 2) + '" height="' + h + '" rx="2" fill="' + UIC.stromErzeugt + '"/><rect x="' + (i * bw + bw * 0.5 + 1) + '" y="' + (H - h2) + '" width="' + (bw * 0.5 - 4) + '" height="' + h2 + '" rx="2" fill="' + UIC.stromGebraucht + '"/><text x="' + (i * bw + bw / 2) + '" y="' + (H + 13) + '" text-anchor="middle" font-size="10" fill="currentColor">' + 'JFMAMJJASOND'[i] + '</text>'; });
  return s + '</svg><div class="pwrLeg"><i style="background:' + UIC.stromErzeugt + '"></i>erzeugt <i style="background:' + UIC.stromGebraucht + '"></i>gebraucht</div>';
};
const powerDialog = () => {
  const draw = (el) => {
    const P = POWER, d = today(), q = dI(d), pw = pwrOf(), n = solarN(), box = el.querySelector('#pwrBox');
    if (!n) { box.innerHTML = '<div class="note">Ohne Solarmodule gibt es keinen Strom. Module kommen im Schuppen-Baukasten aufs Dach (Bereich Dach).</div><div class="btnrow"><button class="btn" data-pw="kit">Schuppen gestalten</button></div>'; box.querySelector('[data-pw=kit]').onclick = () => { dlgClose = null; shedKitDialog(); }; return; }
    const dir = PVDIR[kitOf().roof] || PVDIR.sattel, sh = P.shade[q];
    let h = '<div class="pwrTop"><div><b>' + kwh(P.gen[q]) + '</b><span>heute erzeugt</span></div><div><b>' + Math.round(P.soc[q] / BATT * 100) + ' %</b><span>Akku am Abend</span></div><div><b>' + kwh(P.spill[q]) + '</b><span>übrig, verfällt</span></div></div>'
      + '<div class="note">' + n + (n === 1 ? ' Modul' : ' Module') + ' mit je 400 W, ' + dir[1] + (sh < 0.97 ? '. Bäume oder die Hecke beschatten das Dach: ' + Math.round((1 - sh) * 100) + ' % weniger Sonne' : '') + '. Akku 1 kWh.</div>' + pwrChart()
      + '<h3>Verbraucher, in dieser Reihenfolge versorgt</h3><div class="pwrList">';
    pw.order.forEach((k, i) => {
      const C = CONS[k], on = pw.on[k], need = P.need[k][q], got = P.got[k][q], st2 = k === 'pump' && !(GARD.ups && GARD.ups.pump) ? 'noch nicht eingebaut (Ausbau am Schuppen)' : !on ? 'aus' : need <= 0 ? 'heute nicht gebraucht' : got >= 0.95 ? kwh(need) + ', versorgt' : got > 0.05 ? kwh(need) + ', nur ' + Math.round(got * 100) + ' %' : kwh(need) + ', kein Strom';
      h += '<div class="pwrRow' + (on && need > 0 && got < 0.95 ? ' short' : '') + '"><div class="pwrOrd"><button data-up="' + k + '" aria-label="' + C.n + ' nach oben"' + (i ? '' : ' disabled') + '>▲</button><button data-dn="' + k + '" aria-label="' + C.n + ' nach unten"' + (i < pw.order.length - 1 ? '' : ' disabled') + '>▼</button></div>'
        + '<div class="pwrTx"><b>' + C.n + '</b><small>' + esc(st2) + '</small><span>' + C.t + '</span></div><button class="switch" data-on="' + k + '" aria-pressed="' + on + '" aria-label="' + C.n + ' an oder aus"><i></i></button></div>';
    });
    h += '</div><h3>Lichterkette</h3><div class="chrRow"><span>Ort</span><div class="chrOpts">' + [['schuppen', 'am Schuppen'], ['baum', 'im Baum']].map(([v, t]) => '<button class="chipb" data-lw="' + v + '" aria-pressed="' + (pw.lights.where === v) + '"' + (v === 'baum' && !GARD.trees.length ? ' disabled' : '') + '>' + t + '</button>').join('') + '</div></div>'
      + '<div class="chrRow"><span>Licht</span><div class="chrOpts">' + [['warm', 'warmweiß'], ['kalt', 'kaltweiß'], ['bunt', 'bunt']].map(([v, t]) => '<button class="chipb" data-lc="' + v + '" aria-pressed="' + (pw.lights.col === v) + '">' + t + '</button>').join('') + '</div></div>'
      + '<label class="chrRow chrWet"><input type="checkbox" id="pwrTimer"' + (pw.lights.timer ? ' checked' : '') + '><span>Zeitschaltuhr: aus um 22 Uhr. Ohne sie leuchtet die Kette, bis der Akku leer ist, und lockt die ganze Nacht Nachtfalter weg von den Blüten.</span></label>'
      + (() => { let s = 0; for (let d = 150; d <= 250; d++) s += mothLoss(d); const ml = s / 101; return '<div class="note">' + (pw.on.lights && ml > 0.01 ? 'Nachtfalter fliegen zum Licht statt zu den Blüten: Kürbis, Gurken und Erdbeeren werden im Sommer um etwa ' + Math.max(1, Math.round(NIGHTP * ml * 100)) + ' % schlechter bestäubt.' : 'Die Nachtfalter bleiben bei den Blüten.') + '</div>'; })()
      + '<div class="btnrow"><button class="btn" data-pw="eve">Abend im Garten ansehen</button></div>';
    box.innerHTML = h;
    const set = (f) => { const o = JSON.parse(JSON.stringify(pwrOf())); f(o); CMD.power(o); draw(el); };
    box.querySelectorAll('[data-up]').forEach((b) => { b.onclick = () => set((o) => { const i = o.order.indexOf(b.dataset.up); [o.order[i - 1], o.order[i]] = [o.order[i], o.order[i - 1]]; }); });
    box.querySelectorAll('[data-dn]').forEach((b) => { b.onclick = () => set((o) => { const i = o.order.indexOf(b.dataset.dn); [o.order[i + 1], o.order[i]] = [o.order[i], o.order[i + 1]]; }); });
    box.querySelectorAll('[data-on]').forEach((b) => { b.onclick = () => set((o) => { o.on[b.dataset.on] = !o.on[b.dataset.on]; }); });
    box.querySelectorAll('[data-lw]').forEach((b) => { b.onclick = () => set((o) => { o.lights.where = b.dataset.lw; }); });
    box.querySelectorAll('[data-lc]').forEach((b) => { b.onclick = () => set((o) => { o.lights.col = b.dataset.lc; }); });
    box.querySelector('#pwrTimer').onchange = (e) => set((o) => { o.lights.timer = e.target.checked; });
    box.querySelector('[data-pw=eve]').onclick = () => { dlgClose = null; dlg.close(); setTimeout(() => eveSet(true), 60); };
  };
  modal('<div class="kicker">Strom vom Schuppendach</div><h2 id="dlgT">Stromkarte</h2><div id="pwrBox"></div><div class="note">Ertrag nach Monatswerten in der Größenordnung des PVGIS-Rechners der EU für ' + esc(locNow().n) + ', dazu Wetter, Ausrichtung und Schatten.</div>', (el) => draw(el));
};
ACT.power = () => powerDialog();
OBJRUN.power = () => powerDialog();
OBJRUN.eve = () => eveSet(true); // „Abend ansehen“ im Schuppenmenü, wie in der Stromkarte
// ---------- Abendstimmung ----------
const ABEND_DEKO = !!(STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].abendHimmel);
const REGEN_SCHLEIER = !!(STYLE.stile[STYLE.akt] && STYLE.stile[STYLE.akt].regenSchleier);
const rainWash = document.createElement('div'); rainWash.id = 'rainWash';
if (REGEN_SCHLEIER) stageEl.insertBefore(rainWash, bgHills ? bgHills.nextSibling : stageEl.firstChild);
const eveSky = document.createElement('div'); eveSky.id = 'eveSky';
if (ABEND_DEKO) {
  let s = 1337, r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, stars = '';
  for (let i = 0; i < 42; i++) { const x = (20 + r() * 960).toFixed(1), y = (12 + r() * 210).toFixed(1), rr = (0.9 + r() * 1.6).toFixed(1), op = (0.4 + r() * 0.5).toFixed(2); stars += '<circle cx="' + x + '" cy="' + y + '" r="' + rr + '" fill="#f6ecd1" opacity="' + op + '"/>'; }
  eveSky.innerHTML = '<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' + stars + '<circle cx="650" cy="88" r="44" fill="#f6ecd1" opacity=".13"/><circle cx="650" cy="88" r="22" fill="#f6ecd1" opacity=".94"/></svg>';
}
// eveSky sits above bgHills base but below canvas; bgHills itself blends to eve colors smoothly
stageEl.insertBefore(eveSky, bgHills || stageEl.firstChild);
const eveBtn = document.createElement('button'); eveBtn.id = 'eveBtn'; eveBtn.className = 'btn'; eveBtn.textContent = 'Zurück zum Tag'; eveBtn.hidden = true; stageEl.appendChild(eveBtn);
eveBtn.onclick = () => eveSet(false);
let eveOn = false;
const eveSet = (on) => {
  eveOn = on; eveBtn.hidden = !on; stageEl.classList.toggle('eve', on);
  if (on) { holdTime(); st.follow = false; const [a, b] = lightsPath(pwrOf().lights.where); animTo({ tx: (a.x + b.x) / 2, tz: (a.z + b.z) / 2 + 0.3, ty: 0.7, ppm: Math.max(st.ppm, 110), az: 150, el: 22 }, 1); }
  if (typeof navBtns === 'function') navBtns();
  refresh(true);
};
const hemi0 = hemi.color.clone(), hemiEve = new THREE.Color(STYLE.c('hemiAbend')), sunEve = new THREE.Color(STYLE.c('sonneAbend')), sun0 = sunL.color.clone();
const hillTmp = new THREE.Color(), hillDay = [], hillEve = [], hillWin = [], hillRain = [];
if (typeof HILLS_DATA !== 'undefined' && HILLS_DATA) HILLS_DATA.forEach((h) => { hillDay.push(new THREE.Color(h.fill)); hillEve.push(new THREE.Color(h.eve || h.fill)); hillWin.push(new THREE.Color(h.win || h.fill)); hillRain.push(new THREE.Color(h.rain || h.fill)); });
let hillLastK = '';
// ---------- Lichterkette ----------
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, MOESC.lichtKern); gr.addColorStop(0.25, MOESC.lichtMitte); gr.addColorStop(1, MOESC.lichtAus); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const winGlowSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: MOESC.lichtWarm, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
winGlowSp.scale.setScalar(0.95); scene.add(winGlowSp);
const fireflies = ABEND_DEKO ? Array.from({ length: 14 }, (_, i) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffe57f', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
  sp.scale.setScalar(0.11 + (i % 3) * 0.03);
  sp.userData = { u: (i * 0.618) % 1, v: (i * 0.381 + 0.17) % 1, h: 0.25 + (i % 5) * 0.18, ph: i * 1.7, sp: 0.7 + (i % 4) * 0.25 };
  sp.visible = false; scene.add(sp); return sp;
}) : [];
const lightsG = new THREE.Group(); scene.add(lightsG);
const LCOL = { warm: [MOESC.lichtWarm], kalt: [MOESC.lichtKalt], bunt: [MOESC.lichtRot, MOESC.lichtGelb, MOESC.lichtGruen, MOESC.lichtBlau, MOESC.lichtLila] };
let lightsKey = '';
const lightsPath = (where) => {
  if (where === 'baum' && GARD.trees.length) { const a = shedPt('kb'), t = GARD.trees.slice().sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0], b = new THREE.Vector3(t.x, Math.max(1.2, ulOf(t.art, t.ul).stem + 0.2), t.z); return [a, b, 0.35]; }
  return [shedPt('kl'), shedPt('kr'), 0.12];
};
const buildLights = () => {
  lightsG.children.slice().forEach((o) => { lightsG.remove(o); if (o.geometry && o.geometry !== blosGeo) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  if (!solarN() || !pwrOf().on.lights) return;
  const L = pwrOf().lights, [a, b, sag] = lightsPath(L.where), n = Math.max(8, Math.round(a.distanceTo(b) / 0.09)), pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, p = a.clone().lerp(b, u); p.y -= sag * 4 * u * (1 - u); pts.push(p); }
  lightsG.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: MOESC.draht })));
  const cols = LCOL[L.col];
  pts.forEach((p, i) => { if (i % 2) return; const col = cols[(i / 2) % cols.length];
    const bulb = new THREE.Mesh(blosGeo, new THREE.MeshBasicMaterial({ color: MOESC.lampeAus })); bulb.scale.setScalar(0.016); bulb.position.copy(p).add(new THREE.Vector3(0, -0.02, 0)); bulb.userData.col = col; lightsG.add(bulb);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); gl.scale.setScalar(0.22); gl.position.copy(bulb.position); gl.userData.glow = 1; lightsG.add(gl); });
};
const mothTex = (f) => hiTex(32, 24, (g) => { g.fillStyle = MOESC.mottenFluegel; const wy = f ? 8 : 12; g.beginPath(); g.ellipse(10, wy, 8, 5, -0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(22, wy, 8, 5, 0.4, 0, 7); g.fill(); fE(g, 16, 13, 2.5, 6, MOESC.mottenLeib); });
const batTex = (f) => hiTex(64, 32, (g) => { g.fillStyle = MOESC.fledermaus; g.beginPath(); g.moveTo(32, 14); if (f) { g.quadraticCurveTo(18, 2, 2, 8); g.quadraticCurveTo(14, 14, 32, 20); g.quadraticCurveTo(50, 14, 62, 8); g.quadraticCurveTo(46, 2, 32, 14); } else { g.quadraticCurveTo(16, 18, 4, 26); g.quadraticCurveTo(16, 20, 32, 20); g.quadraticCurveTo(48, 20, 60, 26); g.quadraticCurveTo(48, 18, 32, 14); } g.fill(); fE(g, 32, 16, 4, 5, MOESC.fledermaus); });
const moths = [0, 1, 2, 3, 4, 5].map(() => mkFlat(0.06, 0.045)), bat = mkFlat(0.22, 0.11);
const LTEX = {}; const ltex = (k, mk) => LTEX[k] || (LTEX[k] = mk());
// Nachtfalter am Licht: warmweiß wenige, kaltweiß und bunt viele (mehr Blau- und UV-Anteil)
const mothsAt = (d) => { if (d < seas('mottenVon') || d > seas('mottenBis') || WX.tmin[d] < 5) return 0; return ({ warm: 2, kalt: 6, bunt: 5 })[pwrOf().lights.col] || 2; };
// ---------- Springbrunnen ----------
const jet = [0, 1, 2, 3, 4, 5, 6, 7].map(() => { const m = new THREE.Mesh(blosGeo, new THREE.MeshBasicMaterial({ color: MOESC.brunnenTropfen, transparent: true, opacity: 0.85 })); m.scale.setScalar(0.014); m.visible = false; scene.add(m); return m; });
const eveTick = (t, dt) => {
  eveK += ((eveOn ? 1 : 0) - eveK) * Math.min(1, dt * 2.5);
  hemi.intensity = STYLE.c('hemiStaerke') - STYLE.c('hemiAbendMinus') * eveK; hemi.color.copy(hemi0).lerp(hemiEve, eveK); sunL.color.copy(sun0).lerp(sunEve, eveK); sunL.intensity = (sunL.userData.base != null ? sunL.userData.base : STYLE.c('sonneStaerke')) * (1 - STYLE.c('sonneAbendMinus') * eveK);
  eveSky.style.opacity = eveK.toFixed(3);
  jahrTick(st.day, sunL.userData.hoch != null ? sunL.userData.hoch : 1);
  if (REGEN_SCHLEIER) rainWash.style.opacity = (wxNow.rain * 0.72 * (1 - eveK)).toFixed(3);
  if (typeof bgHillPaths !== 'undefined' && bgHillPaths.length) {
    const hk = eveK.toFixed(2) + '|' + wxNow.cover.toFixed(2) + '|' + wxNow.rain.toFixed(2);
    if (hk !== hillLastK) {
      hillLastK = hk;
      bgHillPaths.forEach((p, i) => {
        hillTmp.copy(hillDay[i]).lerp(hillRain[i], wxNow.rain * 0.75).lerp(hillWin[i], wxNow.cover * 0.85).lerp(hillEve[i], eveK);
        p.setAttribute('fill', '#' + hillTmp.getHexString());
      });
    }
  }
  let winWorld = null;
  if (typeof shedBody !== 'undefined') shedBody.traverse((o) => { if (o.userData.winGlow && o.material) { if (!o.userData.w0) o.userData.w0 = o.material.color.clone(); o.material.color.copy(o.userData.w0).lerp(new THREE.Color(MOESC.lichtWarm), eveK * 0.95); if (o.material.emissive) { o.material.emissive.set(MOESC.lichtWarm); o.material.emissiveIntensity = eveK * 0.9; } if (!winWorld) { winWorld = new THREE.Vector3(); o.getWorldPosition(winWorld); } } });
  if (ABEND_DEKO && winWorld && eveK > 0.04) { winGlowSp.visible = true; winGlowSp.position.copy(winWorld); winGlowSp.material.opacity = eveK * (0.55 + 0.08 * Math.sin(t / 420)); } else winGlowSp.visible = false;
  const d = Math.floor(st.day), q = dI(d), key = JSON.stringify([pwrOf(), solarN(), SHED.x, SHED.z, SHED.w, SHED.h, SHED.d, GARD.shed.rot || 0, GARD.trees.map((x) => [x.x, x.z])]);
  if (key !== lightsKey) { lightsKey = key; buildLights(); }
  const lit = eveK > 0.05 && powOk('lights', q), gk = lit ? eveK : 0;
  lightsG.children.forEach((o) => { if (o.userData.glow) o.material.opacity = 0.9 * gk * (0.85 + 0.15 * Math.sin(t / 300 + o.position.x * 9)); else if (o.userData.col != null) o.material.color.set(gk > 0.1 ? o.userData.col : MOESC.lampeAus); });
  const ffOn = ABEND_DEKO && eveK > 0.12 && d >= seas('mottenVon') && d <= seas('mottenBis') && WX.tmin[q] >= 6 && !wxNow.rain;
  fireflies.forEach((sp) => {
    if (!ffOn) { sp.visible = false; return; }
    const u = sp.userData, tt = t / 1000 * u.sp + u.ph;
    sp.visible = true;
    sp.position.set(LAWN.x + (u.u - 0.5) * LAWN.w * 0.85 + Math.sin(tt * 0.7) * 0.25, u.h + Math.sin(tt * 1.1) * 0.12, LAWN.z + (u.v - 0.5) * LAWN.d * 0.85 + Math.cos(tt * 0.55) * 0.22);
    sp.material.opacity = eveK * (0.25 + 0.65 * Math.max(0, Math.sin(tt * 2.1)));
  });
  const nm = lit && !REDUCE ? mothsAt(q) : 0, bulbs = lightsG.children.filter((o) => o.userData.glow);
  moths.forEach((m, i) => { if (i >= nm || !bulbs.length) { m.visible = false; return; } const c = bulbs[(i * 3) % bulbs.length].position, u = t / 1000 * (2.2 + i * 0.3) + i;
    showFlat(m, c.x + Math.cos(u) * 0.12, c.y + Math.sin(u * 1.7) * 0.07, c.z + Math.sin(u) * 0.1, ltex('moth' + (Math.floor(t / 70 + i) % 2), () => mothTex(Math.floor(t / 70 + i) % 2))); });
  if (nm >= 2 && d >= seas('fledermausVon') && d <= seas('fledermausBis') && bulbs.length) { const c = bulbs[Math.floor(bulbs.length / 2)].position, u = t / 1000 * 0.9; bat.userData.face = Math.cos(u) > 0 ? 1 : -1; showFlat(bat, c.x + Math.sin(u) * 0.9, c.y + 0.5 + Math.sin(u * 2.3) * 0.15, c.z + Math.cos(u) * 0.6, ltex('bat' + (Math.floor(t / 110) % 2), () => batTex(Math.floor(t / 110) % 2))); } else bat.visible = false;
  // Springbrunnen: ein kleiner Strahl in der Teichmitte
  const p = GARD.pond, fon = p && !st.roots && fountainOn(q) && WX.tmax[q] > 0 && !REDUCE;
  jet.forEach((m, i) => { if (!fon) { m.visible = false; return; } const k = ((t / 900 + i / jet.length) % 1), a = i * 2.4; m.visible = true; m.position.set(p.x + Math.cos(a) * 0.12 * k, 0.02 + 0.32 * 4 * k * (1 - k), p.z + Math.sin(a) * 0.12 * k); });
  if (fon && Math.random() < dt * 3 && typeof pondRipple === 'function') pondRipple(p.x + (Math.random() - 0.5) * 0.25, p.z + (Math.random() - 0.5) * 0.2);
};

// ---------- Eichhörnchen: Gast an großen Bäumen mit Eicheln, Nüssen oder Zapfen (28m-wald.js) ----------
// Nur Bild, keine Wirkung im Modell. Es hält keinen Winterschlaf und versteckt im Herbst Vorräte im Boden.
const EHOERN = { m: mkFlat(0.3, 0.225), x: 0, z: 0, st: 'sit', path: [], walk: 0, t0: 0, next: 0, da: -1, baum: null };
const drawEich = (g, pose, f) => {
  const F = STYLE.topf, c = F.terrakotta, dk = F.bronze, geh = pose === 'walk', b = geh ? (f % 2 ? 4 : 0) : 0, grab = pose === 'eat' && f % 2 ? 3 : 0;
  g.fillStyle = dk; g.beginPath(); // Schwanz: gebogene Fahne
  if (geh) { g.moveTo(44, 72 - b); g.bezierCurveTo(24, 70 - b, 6, 60 - b, 6, 44 - b); g.bezierCurveTo(16, 34 - b, 34, 48 - b, 50, 60 - b); } else { g.moveTo(44, 84); g.bezierCurveTo(14, 84, 14, 52, 26, 34); g.bezierCurveTo(16, 24, 34, 12, 42, 26); g.bezierCurveTo(48, 44, 38, 60, 54, 70); } g.closePath(); g.fill();
  if (geh) { fE(g, 60, 68 - b, 22, 12, c, -0.1); fL(g, dk, 6, [[46, 76 - b], [40 + b * 2, 90]]); fL(g, dk, 6, [[76, 74 - b], [84 - b * 2, 90]]); fE(g, 88, 56 - b, 11, 9, c); fP(g, dk, [[82, 50 - b], [82, 36 - b], [89, 48 - b]]); fE(g, 62, 75 - b, 14, 5, F.stroh); fE(g, 92, 54 - b, 2.2, 2.4, F.tinte); fE(g, 99, 58 - b, 2, 1.8, F.tinte); return; }
  fE(g, 58, 70, 15, 19, c, 0.15); fE(g, 65, 70, 8, 13, F.stroh, 0.1); fE(g, 54, 86, 15, 6, dk); // sitzend, Vorderpfoten an der Nuss
  fE(g, 70, 42 + grab, 12, 10.5, c); fP(g, dk, [[62, 36 + grab], [61, 19 + grab], [70, 32 + grab]]); fP(g, dk, [[70, 33 + grab], [73, 18 + grab], [78, 34 + grab]]);
  fE(g, 74, 41 + grab, 2.4, 2.6, F.tinte); fE(g, 82, 45 + grab, 2, 1.8, F.tinte); fL(g, dk, 5, [[62, 60], [76, 57 + grab]]); if (pose === 'eat') fE(g, 79, 55 + grab, 4.5, 5, F.holz);
};
const EHT = {}, ehTex = (pose, f) => EHT[pose + f] || (EHT[pose + f] = hiTex(128, 96, (g) => drawEich(g, pose, f)));
// kommt ab vier Metern Baumhöhe, im Herbst öfter; fester Zufall je Tag
const ehBaum = (d) => { const t = waldListe().find((q) => WALD[q.k].nuss && waldH(q.k, waldAlt(q, d)) >= 4); if (!t) return null; const u = ((st.year * 7919 + Math.floor(d) * 104729) % 1000) / 1000; return u < (d > 240 && d < 330 ? 0.6 : 0.3) ? t : null; };
const animEich = (t, dt) => {
  const E = EHOERN, d = Math.floor(st.day); if (E.da !== d) { E.da = d; E.baum = ehBaum(d); }
  if (!E.baum || !isCozy() || st.roots || wxNow.rain > 0) { E.m.visible = false; return; }
  const B = E.baum; if (!E.m.visible) { const q = nearestFree(B.x + 0.4, B.z + 0.5); [E.x, E.z] = q >= 0 ? gPos(q) : [B.x + 0.4, B.z + 0.5]; E.path = []; E.st = 'sit'; E.next = t + 1500; }
  let pose = 'sit', f = 0;
  if (st.speed >= 0.9 || czSkip) { E.path = []; E.st = 'sit'; }
  else if (E.st === 'go') { if (!pcatStep(E, dt, 0.55)) { E.st = 'eat'; E.t0 = t; E.next = t + 2500 + Math.random() * 3500; } pose = 'walk'; f = Math.floor(E.walk / 0.07) % 2; }
  else { if (E.st === 'eat') { pose = 'eat'; f = Math.floor(t / 180) % 2; if (t > E.t0 + 2400) E.st = 'sit'; } if (t > E.next && E.st === 'sit') { const a = Math.random() * 6.28, r = 0.4 + Math.random() * 1.5; E.next = t + 3000; if (pcatGo(E, B.x + Math.cos(a) * r, B.z + Math.sin(a) * r) && E.path.length) E.st = 'go'; } }
  showFlat(E.m, E.x, terraceY(E.x, E.z) + 0.004, E.z, ehTex(pose, f));
};

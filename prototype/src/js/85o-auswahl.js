// ---------- Regenspeicher und Kompost auswählen (Etappe F4) ----------
// Ein Fenster für beide Kataloge (28b-speicher.js), mit Bildern aus denselben Modellen wie im Garten (59-bauteile.js).
const artBilder = (arten, bau) => {
  const out = {}; let R3 = null;
  try {
    R3 = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R3.setPixelRatio(1); R3.setSize(168, 132, false); if (LIC.toneMapping) R3.toneMapping = LIC.toneMapping; if (LIC.ausgabe !== 3000) R3.outputEncoding = LIC.ausgabe;
    const sc = new THREE.Scene(), cam2 = new THREE.PerspectiveCamera(26, 168 / 132, 0.1, 30), dl = new THREE.DirectionalLight(STYLE.c('sonneLicht'), LIC.vorschauSonne); dl.position.set(...LIC.vorschauSonnePos); sc.add(dl); sc.add(new THREE.HemisphereLight(STYLE.c('hemiOben'), STYLE.c('hemiUnten'), LIC.vorschauHemi));
    arten.forEach((k) => { const G = new THREE.Group(); bau(G, k); sc.add(G); const b = new THREE.Box3().setFromObject(G), s = b.getBoundingSphere(new THREE.Sphere()); cam2.position.set(s.center.x + s.radius * 2.6, s.center.y + s.radius * 2.1, s.center.z + s.radius * 3.6); cam2.lookAt(s.center); R3.render(sc, cam2); out[k] = R3.domElement.toDataURL(); sc.remove(G); teileWeg(G); });
  } catch (e) { /* ohne Bilder geht es auch */ }
  if (R3) { R3.dispose(); R3.forceContextLoss(); }
  return out;
};
// Passt der Speicher an die Ostwand? Geprüft wird nur der Platz, den die neue Art zusätzlich braucht.
const tankPasst = (k) => {
  const M = tankMass(k); if (M.frei) return true; if (amHaus()) return SHED.w / 2 + M.off + M.hw - SHED.z - 0.2 < LAWN.d / 2 + 0.05;
  const lx = SHED.w / 2 + M.off, hw = M.hw + 0.05, hd = M.hd + 0.05, { x0, x1, z0, z1 } = shedRect(lx - hw, lx + hw, 0.3 - hd - (GARD.tank2 ? 2 * M.hd + 0.1 : 0), 0.3 + hd, SHED.x, SHED.z);
  const hit = (x, z, a, b) => x + a > x0 && x - a < x1 && z + b > z0 && z - b < z1;
  return x1 < LAWN.x + LAWN.w / 2 && z0 > LAWN.z - LAWN.d / 2 && !BEDS.some((b) => hit(b.x, b.z, b.w / 2, b.d / 2)) && !GARD.trees.some((t) => hit(t.x, t.z, 0.15, 0.15)) && ![GARD.heap, GARD.heap2].some((h) => h && hit(h.x, h.z, 0.45, 0.45)) && !teiche().some((p) => hit(p.x, p.z, pondWD(p)[0] / 2, pondWD(p)[1] / 2)) && !dekoList().some((o) => hit(o.x, o.z, 0.3, 0.3));
};
const artKarten = (kat, akt, frei, bilder, zusatz, geht) => '<div class="dekoGrid">' + Object.entries(kat).map(([k, A]) => { const ok = frei(k), da = k === akt, platz = geht(k);
  return '<div class="dekoCard artCard' + (ok ? '">' : ' lock" data-sperr="Ab Stufe Beetkenner">') + (bilder[k] ? '<img src="' + bilder[k] + '" width="84" height="66" alt="">' : '') + '<div><b>' + esc(A.n) + '</b><small>' + esc(A.t) + zusatz(k, A) + (ok ? (platz ? '' : ' · Daneben ist dafür kein Platz.') : ' · Gesperrt: Ab Stufe Beetkenner') + '</small></div><button class="btn' + (da ? ' ghost' : '') + '" data-art="' + k + '"' + (da || !ok || !platz ? ' disabled' : '') + '>' + (da ? 'Steht da' : ok ? 'Aufstellen' : 'Gesperrt') + '</button></div>'; }).join('') + '</div>';
const artKap = (k) => { const A = TANKART[k]; return A.kap || (REG.waterCap || (GARD.ups && GARD.ups.tank500 ? 500 : TANK1)); };
const tankDialog = () => {
  if (!GIBT.speicher) return;
  const b = artBilder(zeitListe('tank:', Object.keys(TANKART)), (G, k) => tankModell(G, k));
  modal('<div class="kicker">Regenwasser</div><h2 id="dlgT">Regenspeicher wählen</h2><div class="note">Was drin ist, zieht mit um, soweit es passt. Größer heißt mehr Vorrat, aber es füllt sich nur so schnell, wie das Dach Regen liefert.</div>' + artKarten(zeitKat('tank:', TANKART), tankArtK(), tankFrei, b, (k) => ' · ' + artKap(k) + ' l', tankPasst),
    (el) => el.querySelectorAll('[data-art]').forEach((q) => { q.onclick = () => { const k = q.dataset.art; dlgClose = null; dlg.close(); if (TANKART[k].frei) { tankPlaceStart(k); return; } CMD.tankArt(k); undoToast(TANKART[k].n + ' steht ' + SHN().am + '.'); }; }));
};
const kompostDialog = () => {
  if (!GIBT.kompost) return;
  const b = artBilder(zeitListe('komp:', Object.keys(KOMPART)), (G, k) => kompostModell(G, k));
  modal('<div class="kicker">Kompost</div><h2 id="dlgT">Kompost gestalten</h2><div class="note">Jede Bauart hält Luft, Regen und Wärme anders.</div>' + artKarten(zeitKat('komp:', KOMPART), kompArtK(), kompFrei, b, (k) => ' ' + KPART[k].t, () => true),
    (el) => el.querySelectorAll('[data-art]').forEach((q) => { q.onclick = () => { const k = q.dataset.art; dlgClose = null; dlg.close(); CMD.kompArt(k); undoToast(KOMPART[k].n + ' steht im Garten.'); }; }));
};
// Freier Speicher: Platz antippen. Der ganze Kreis muss begehbarer Rasen auf der unteren Ebene sein.
// Laufkarte ohne den alten Behälter: Sein Platz zählt nicht als belegt. Einmal gebaut und für alle Plätze gemerkt; für jeden Platz neu gebaut
// stand das Spiel bis zu zwanzig Sekunden (Spieletest 8, Punkt 132)
let tankK = null;
const tankKarte = () => {
  buildGrid(); if (tankK && tankK.key === GRID.key) return tankK; const key = GRID.key, x = [BARREL.x, BARREL2.x];
  BARREL.x = BARREL2.x = 1e4; try { const bl = blockers(); buildGrid(); tankK = { key, bl, frei: GRID.free }; } finally { [BARREL.x, BARREL2.x] = x; buildGrid(); } // buildGrid legt immer eine neue Liste an, die gemerkte bleibt heil
  return tankK;
};
const tankSpotAt = (x, z, k) => {
  const A = TANKART[k || tankArtK()]; if (!A) return null;
  x = Math.round(x * 20) / 20; z = Math.round(z * 20) / 20; const r = A.hw, { frei, bl } = tankKarte(); let ok = true;
  for (let i = 0; ok && i < 24; i++) for (const f of [0, 0.5, 1]) { const a = i / 24 * Math.PI * 2, px = x + Math.sin(a) * (r + 0.12) * f, pz = z + Math.cos(a) * (r + 0.12) * f, q = gIdx(px, pz); if (q < 0 || !inLawn(px, pz, 0) || terraceY(px, pz) > 0 || !frei[q]) { ok = false; break; } }
  if (ok && bl.some(([t, bx, bz, a, b]) => (t === 'r' ? Math.hypot(Math.max(0, Math.abs(x - bx) - a), Math.max(0, Math.abs(z - bz) - b)) : Math.hypot(x - bx, z - bz) - a) < r)) ok = false;
  return ok ? { x, z } : null;
};
const tankPlaceStart = (k) => {
  if (st.lvl !== 'garden') goGarden(); objClose(); const A = TANKART[k];
  const um = tankArtK() === k && GARD.tankAt;
  treePlace = { pick: null, heim: um ? { n: A.n, o: GARD.tankAt } : null, gen: {
    spotAt: (x, z) => tankSpotAt(x, z, k), rect: pzMitte(A.hw), go: um ? 'Hierher verschieben' : 'Hier aufstellen', no: 'Dort ist kein Platz: Der Ring ist zwei Meter breit und braucht freien Boden ohne Beete, Bäume und Mauern.',
    text: (p) => (p ? A.n + ' hier aufstellen?' : A.n + ': freien Platz antippen'),
    draw: (g, p) => { if (!p) return; const G = new THREE.Group(); tankModell(G, k); G.position.set(p.x, 0, p.z); g.add(G); },
    done: (p) => { CMD.tankArt(k, p); undoToast(um ? A.n + ' verschoben' : A.n + ' steht. Das Fallrohr läuft unter der Erde hin.'); }
  } };
  holdTime(); tpBuild(); tpBar();
};
OBJRUN.tankArt = () => tankDialog(); OBJRUN.tankWeg = () => tankPlaceStart(tankArtK()); OBJRUN.kompArt = () => kompostDialog();
ACT.tankArt = () => tankDialog(); ACT.kompArt = () => kompostDialog();

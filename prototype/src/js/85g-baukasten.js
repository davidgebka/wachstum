// ---------- Schuppen-Baukasten (Roadmap Phase 6.3): Dialog mit Vorschau ----------
// Aufgebaut wie das Charaktermenü: links eine drehende 3D-Vorschau, rechts Bereiche mit Wahlknöpfen.
// Gewählt wird ein Plan, zu sehen in der Vorschau; gebaut wird er erst mit „Bauen“, Schritt für Schritt (Phase 6.4).
// Die Größe muss zum Platz passen (Beete, Bäume, Teich, Weg daneben).
const BKC = STYLE.g('bauten'); // Farben der Vorschau im Stil-Paket (00d-stil-bauten.js)
const shedFits = (size) => {
  if (amHaus()) return ENGAWA[size].w <= GARD.lawn.d - oberes() - 1.6;
  const S = SHEDSIZE[size], { x0, x1, z0, z1 } = shedRect(-S.w / 2 - 0.15, S.w / 2 + tankRaum(), -S.d / 2 - 0.15, S.d / 2 + 0.15, GARD.shed.x, GARD.shed.z);
  const hit = (cx, cz, hw, hd) => cx + hw > x0 && cx - hw < x1 && cz + hd > z0 && cz - hd < z1;
  if (BEDS.some((b) => hit(b.x, b.z, b.w / 2 + 0.04, b.d / 2 + 0.04))) return false;
  if (GARD.trees.concat(waldListe()).some((t) => hit(t.x, t.z, 0.15, 0.15))) return false;
  if (teiche().some((p) => { const [w, d] = pondWD(p); return hit(p.x, p.z, w / 2 + 0.1, d / 2 + 0.1); })) return false;
  return [GARD.heap, GARD.heap2].every((h) => !h || !hit(h.x, h.z, 0.45, 0.45));
};
// Ginge die Länge in diesem Garten jemals? Das Grundstück lässt sich höchstens auf GARD.land.d verlängern; was nie geht, steht gar nicht zur Wahl
const verandaJe = (k) => ENGAWA[k].w <= GARD.land.d - oberes() - 1.6;
const KITTAB = [['form', 'Form'], ['dach', 'Dach'], ['tuer', 'Tür und Fenster'], ['farbe', 'Farben'], ['ausbau', 'Ausbau']];
const shedKitDialog = (tab0) => { // tab0: Reiter zum Öffnen, z. B. 'ausbau' (Schuppenmenü „Ausbauen“)
  if (!GIBT.huette) return;
  const B0 = GARD.build; let kit = JSON.parse(JSON.stringify(B0 && B0.k === 'kit' ? B0.kit : kitOf())), tab = KITTAB.some((q) => q[0] === tab0) ? tab0 : 'form', R2 = null, raf = 0;
  const G = new THREE.Group(), sc = new THREE.Scene(), cam2 = new THREE.PerspectiveCamera(30, 250 / 220, 0.1, 30);
  const scn = regF('scene') || {}, prp = regF('props') || {}, grdNow = regF('ground') || GRD;
  const hO = (scn.hemi && scn.hemi[0]) || STYLE.c('hemiOben'), hU = (scn.hemi && scn.hemi[1]) || STYLE.c('hemiUnten'), sL = scn.sun || STYLE.c('sonneLicht');
  sc.add(new THREE.HemisphereLight(hO, hU, LIC.vorschauHemi)); const dl = new THREE.DirectionalLight(sL, LIC.vorschauSonne); dl.position.set(...LIC.vorschauSonnePos); sc.add(dl); sc.add(G);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), lam((grdNow.lawn && grdNow.lawn.sum) || GRD.lawn.sum)); ground.rotation.x = -Math.PI / 2; sc.add(ground);
  const tank = new THREE.Group(); if (!tankMass().frei) { tankModell(tank, tankArtK()); tank.scale.setScalar(1 / 3); sc.add(tank); }
  const gebaut = () => { dlg.close(); if (GARD.build) toast(buildLine(GARD.build)); }; // Auftrag erteilt: Fenster zu, der Stand steht in der Meldung
  const redraw = () => { const r = shedBuild(G, kit, 1 / 3); tank.position.set((r.W / 2 + tankMass().off) / 3, 0, 0.1); };
  const KT = KITTAB.map(([k, t]) => [k, k === 'tuer' && amHaus() ? 'Tür und Geländer' : t]), seg = (id, items, cur) => '<div class="cseg" id="' + id + '" role="group">' + items.map(([v, t]) => '<button data-v="' + v + '" aria-pressed="' + (v === cur) + '">' + t + '</button>').join('') + '</div>';
  const row = (lab, k, items) => '<div class="chrRow"><span>' + lab + '</span><div class="chrOpts">' + items.map(([v, t, off]) => '<button class="chipb" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + ((k === 'stil' ? stilOf(kit) : kit[k]) === v) + '"' + (off ? ' disabled' : '') + '>' + t + '</button>').join('') + '</div>' + [...new Set(items.map((q) => q[2]).filter(Boolean))].map((w) => '<p class="sperr">' + esc(items.filter((q) => q[2] === w).map((q) => q[1].split(' · ')[0]).join(', ')) + ': ' + esc(w) + '</p>').join('') + '</div>';
  // Farben je Teil ohne Doppelte: verglichen wird, was zu sehen ist (nach der Palette), nicht der Eintrag im Paket
  const zeig = (k, c) => c || (k === 'wall' ? (kit.wall === 'holz' ? BKC.vorschauHolz : kit.wall === 'blech' ? BKC.vorschauBlech : BKC.vorschauPutz) : SHEDCOVER[kit.cover].c);
  const farben = (k) => { const seen = new Set(); return SHEDCOL[k].filter((c) => farbeOk(c) || c === kit.col[k]).map((c) => [c, zeig(k, c)]).filter(([, s]) => { const q = String(palSnap(s)); if (seen.has(q)) return false; seen.add(q); return true; }); };
  const cols = (lab, k) => '<div class="chrRow"><span>' + lab + '</span><div class="chrOpts">' + farben(k).map(([c, show], i) => { const v = c || ''; return '<button class="sw" data-c="' + k + '" data-v="' + v + '" aria-pressed="' + (palSnap(show) === palSnap(zeig(k, kit.col[k]))) + '" aria-label="' + lab + ' ' + (c ? i : 'natur') + '" style="--c:' + show + '"></button>'; }).join('') + '</div></div>';
  const info = () => { const S = shedDim(kit), C = SHEDCOVER[kit.cover];
    return SHEDSTIL[stilOf(kit)].n + ' ' + S.real + (amHaus() ? '. Haus- und Verandadach laufen über eine Regenkette in den Speicher (Amamizu). Zusammen fangen sie ' : '. Das Dach fängt ') + S.area + ' m² Regen auf, bei ' + C.n + ' laufen ' + Math.round(C.run * 100) + ' % davon ab: ' + (S.area * C.run).toFixed(1).replace('.', ',') + ' Liter je Millimeter Regen' + (GIBT.speicher ? ' für die Tonne.' : '.')
      + (kit.solar ? ' ' + kit.solar + (kit.solar === 1 ? ' Solarmodul' : ' Solarmodule') + ', ' + pvLage(kit).t + '.' : ''); };
  const opts = (el) => {
    const box = el.querySelector('#kitOpts'); let h = '';
    if (tab === 'form' && amHaus()) h = row('Länge', 'size', Object.entries(ENGAWA).filter(([k]) => verandaJe(k) || k === kit.size).map(([k, S]) => [k, S.n + ' · ' + S.real, !shedFits(k) && k !== kit.size ? 'Dafür ist das Grundstück gerade zu kurz' : '']));
    else if (tab === 'form') h = (SHEDSTIL[regF('shedStyle')].haus ? '' : row('Bauart', 'stil', Object.entries(SHEDSTIL).filter(([, A]) => !A.haus).filter(([k]) => stilFrei(k)).map(([k, A]) => [k, A.n])) + (() => { const z = Object.entries(SHEDSTIL).filter(([k, A]) => !A.haus && !stilFrei(k) && gabEs('stil:' + k)).map(([, A]) => A.n); return z.length ? '<p class="sperr"><b>Ab Stufe Beetkenner:</b> ' + esc(z.join(', ')) + '</p>' : ''; })()) + row('Größe', 'size', Object.entries(SHEDSIZE).map(([k, S]) => [k, S.n + ' · ' + S.real, !shedFits(k) && k !== kit.size ? 'Dafür ist neben dem Schuppen kein Platz' : ''])) + row('Wand', 'wall', Object.entries(SHEDWALL).filter(([k]) => shedOk('wall').includes(k))) + row('Dachform', 'roof', Object.entries(SHEDROOF).filter(([k]) => shedOk('roof').includes(k)));
    if (tab === 'dach') h = row('Eindeckung', 'cover', Object.entries(SHEDCOVER).filter(([k]) => shedOk('cover').includes(k)).map(([k, C]) => [k, C.n])) + (stromArt() !== 'solar' ? '' : row('Solarmodule', 'solar', Array.from({ length: solarMax(kit) + 1 }, (_, i) => [i, i ? String(i) : 'keine'])));
    if (tab === 'tuer') h = row('Tür', 'door', (amHaus() ? [['einfach', 'Papiertüren (Shōji)'], ['doppel', 'Holzläden (Amado)']] : [['einfach', 'Einfache Tür'], ['doppel', 'Doppeltür']]).filter(([k]) => shedOk('door').includes(k))) + row(amHaus() ? 'Geländer' : 'Fenster', 'win', (amHaus() ? [['kein', 'Kein Geländer'], ['klein', 'An den Seiten'], ['gross', 'Rundum']] : [['kein', 'Kein Fenster'], ['klein', 'Klein'], ['gross', 'Groß']]).filter(([k]) => shedOk('win').includes(k)));
    if (tab === 'farbe') h = cols(amHaus() ? 'Holz' : 'Wand', 'wall') + cols('Dach', 'roof') + cols('Tür', 'door') + cols(amHaus() ? 'Pfosten' : 'Fensterrahmen', 'frame');
    if (tab === 'ausbau') h = upsHtml();
    box.innerHTML = h; el.querySelector('#kitInfo').textContent = info(); plan(el);
    box.querySelectorAll('[data-up]').forEach((b) => { b.onclick = () => { const k = b.dataset.up, on = !(GARD.ups || {})[k]; CMD.build({ k: 'up', up: k, on, steps: on ? UPS[k].steps : [['any', 1, 'Abbauen']] }); opts(el); renderPanel(); }; });
    box.querySelectorAll('[data-hose]').forEach((b) => { b.onclick = () => { CMD.hose(b.dataset.hose); opts(el); }; });
    box.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { const k = b.dataset.k; kit[k] = k === 'solar' ? +b.dataset.v : b.dataset.v; kit = sanKit(kit); apply(el); }; });
    box.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { kit.col[b.dataset.c] = b.dataset.v || null; kit = sanKit(kit); apply(el); }; });
  };
  const apply = (el) => { redraw(); opts(el); };
  // Ausbau: je Stufe ein Knopf; es läuft immer nur eine Baustelle
  const upsHtml = () => { const U = GARD.ups || {}, B = GARD.build, L = bqList(), voll = B && L.length >= BQUEUE_MAX;
    return Object.entries(UPS).filter(([k]) => U[k] || upFrei(k)).map(([k, X]) => { const busy = B && B.k === 'up' && B.up === k, qIdx = L.findIndex((q) => q.k === 'up' && q.up === k), n = buildDays(X.steps);
      return '<div class="upRow"><div><b>' + X.n + '</b>' + (U[k] ? ' <small>vorhanden</small>' : '') + '<span>' + X.t + '</span></div><button class="btn' + (U[k] && !busy ? ' weg' : '') + '" data-up="' + k + '"' + (busy || qIdx >= 0 || voll ? ' disabled' : '') + '>' + (busy ? 'im Bau' : qIdx >= 0 ? 'In der Bauliste, Platz ' + (qIdx + 1) : B && voll ? bauFrei() : U[k] ? 'Abbauen' : bauKnopf('Bauen, ' + n + (n === 1 ? ' Tag' : ' Tage'))) + '</button></div>'
        + (k === 'hahn' && U.hahn ? '<div class="upRow"><div><b>Schlauch am Wasserhahn</b><span>' + (hoseTap() ? 'Gießen mit dem Schlauch nimmt Leitungswasser; die Tonne bleibt voll für trockene Wochen.' : 'Erst die Tonne leeren, dann Leitungswasser.') + '</span></div><button class="btn ghost" data-hose="' + (hoseTap() ? 'tonne' : 'hahn') + '">' + (hoseTap() ? 'Erst Tonne' : 'Nur Leitung') + '</button></div>' : ''); }).join(''); };
  // Plan und Baustelle: was zu tun ist, wann es fertig wäre
  const plan = (el) => {
    const box = el.querySelector('#kitPlan'), B = GARD.build, L = bqList(), voll = B && L.length >= BQUEUE_MAX, steps = kitSteps(kitOf(), kit), same = B && B.k === 'kit' && JSON.stringify(B.kit) === JSON.stringify(kit);
    let h = '';
    if (B) h += bauNotiz();
    if (tab !== 'ausbau') {
      if (!steps.length) h += '<div class="note">' + (amHaus() ? 'So sieht die Veranda' : 'So steht der Schuppen') + ' schon ' + (amHaus() ? 'aus' : 'da') + '.' + (B && B.k === 'kit' ? ' Mit „Abbrechen“ bleibt er so.' : '') + '</div>';
      else if (!same) { const eta = planEta({ k: 'kit', kit, steps });
        h += '<div class="note">Für diesen Plan: ' + buildDays(steps) + ' Arbeitstage. ' + (eta ? 'Fertig voraussichtlich am ' + fmt(eta) + '.' : 'Dieses Jahr wird es nicht mehr fertig.') + '</div>' + stepsHtml(steps); }
    }
    h += '<div class="btnrow">' + (tab !== 'ausbau' && steps.length && !same ? '<button class="btn" data-b="go"' + (B && B.k !== 'kit' && voll ? ' disabled' : '') + '>' + (B && B.k === 'kit' ? 'Plan ändern' : bauKnopf('Bauen')) + '</button>' : '') + (B ? '<button class="btn weg" data-b="stop">Baustelle abbrechen</button>' : '') + '<button class="btn ghost" data-bau="ok">Fertig</button></div>';
    box.innerHTML = h;
    bauNotizBind(box);
    const okB = box.querySelector('[data-bau=ok]'); if (okB) okB.onclick = () => zuDlg();
    const go = box.querySelector('[data-b=go]'); if (go) go.onclick = () => { CMD.build({ k: 'kit', kit, steps }); if (GARD.build) toast(buildLine(GARD.build)); opts(el); renderPanel(); };
    const stp = box.querySelector('[data-b=stop]'); if (stp) stp.onclick = () => { CMD.buildStop(); kit = JSON.parse(JSON.stringify(kitOf())); redraw(); opts(el); renderPanel(); };
  };
  const loop = (t) => { if (!R2) return; const a = amHaus() ? 0.5 * Math.sin(t / 4000) - 0.6 : t / 6000; /* die Veranda hat keine Rückseite */ cam2.position.set(0.2 + Math.sin(a + 0.6) * 4.8, 2.4, Math.cos(a + 0.6) * 4.8); cam2.lookAt(0.2, 0.7, 0); R2.render(sc, cam2); raf = requestAnimationFrame(loop); };
  modal('<h2 id="dlgT">' + SHN().n + ' gestalten</h2>'
    + '<div class="chrEd"><div class="chrStage"><canvas id="shedPrev" width="500" height="440" aria-label="Vorschau: ' + SHN().n + '"></canvas></div>'
    + '<div class="chrSet">' + seg('kitTabs', KT, tab) + '<div id="kitOpts"></div></div></div>'
    + '<div class="note" id="kitInfo"></div><div id="kitPlan"></div><div class="note">' + (GIBT.speicher ? 'Für die Tonne zählt die Grundfläche des Daches, nicht seine Neigung. Blech lässt fast alles ablaufen, Holzschindeln saugen etwas auf. ' : '') + 'Fundament und Mauern brauchen frostfreie Tage, Dach, ' + (gabEs('solar') ? 'Module ' : '') + 'und Farbe trockene; die Figur schafft einen Schritt-Tag am Tag, mit Werkzeugwand und Werkbank mehr.</div>',
    (el) => {
      bauDlgMerke(() => opts(el));
      // Nimmt das Handy der Vorschau die Grafik weg (zu wenig Speicher), zeigt der Browser ein kaputtes Bild: ausblenden, neue Leinwand, neu zeichnen
      let neu = 0; const start = () => { const cv = el.querySelector('#shedPrev');
      cv.addEventListener('webglcontextlost', () => { if (!R2 || R2.domElement !== cv) return; cancelAnimationFrame(raf); cv.style.visibility = 'hidden'; const alt = R2; R2 = null; alt.dispose();
        if (neu++ < 5) setTimeout(() => { if (!cv.isConnected) return; const n = cv.cloneNode(); n.style.visibility = ''; cv.replaceWith(n); start(); redraw(); raf = requestAnimationFrame(loop); }, 250 * neu); });
      try { R2 = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); R2.setPixelRatio(1); R2.setSize(250, 220, false); if (LIC.toneMapping) R2.toneMapping = LIC.toneMapping; if (LIC.ausgabe !== 3000) R2.outputEncoding = LIC.ausgabe; } catch (e) { R2 = null; cv.style.visibility = 'hidden'; } };
      start();
      redraw(); opts(el); raf = requestAnimationFrame(loop);
      el.querySelectorAll('#kitTabs [data-v]').forEach((b) => { b.onclick = () => { tab = b.dataset.v; el.querySelectorAll('#kitTabs [data-v]').forEach((q) => q.setAttribute('aria-pressed', q === b)); opts(el); }; });
    },
    () => { cancelAnimationFrame(raf); teileWeg(G); ground.geometry.dispose(); teileWeg(tank); const alt = R2; R2 = null; if (alt) { alt.dispose(); alt.forceContextLoss(); } });
  dlg.classList.add('wide');
};
ACT.shedKit = () => shedKitDialog();
OBJRUN.shedKit = () => shedKitDialog();
OBJRUN.shedUps = () => shedKitDialog('ausbau');

// ---------- Baum pflanzen: freie Plätze im Garten zeigen, den Platz selbst wählen ----------
// Schattierung und Ziehen für alle Dinge: 84c-platz.js. Bäume: Grün wirft keinen Schatten auf Beete, Orange beschattet grob ein Beet (der Schatten fällt nach Norden, also zu −z).
// Erst antippen zeigt Kronengröße und Schatten, „Hier pflanzen“ setzt den Baum. Beide Modi gehen über CMD.plantTree.
const SZPC = STYLE.g('szene'); // Farben der Szene im Stil-Paket (00d-stil-bauten.js)
let treePlace = null; // { art, v, ul, pick: {x, z, shade} }
// weitere Dinge im Garten, die Platz brauchen (Vogelscheuche …): Liste von { x, z, r }
const gardenThings = () => (GARD.scare ? [{ x: GARD.scare.x, z: GARD.scare.z, r: 0.3 }] : []).concat(teiche().map((p) => ({ x: p.x, z: p.z, r: Math.max(...pondWD(p)) / 2 }))).concat(GARD.robo ? [{ x: GARD.robo.x, z: GARD.robo.z, r: 0.45 }] : []).concat(KAN ? querStege().flatMap((s) => [{ x: s.x0, z: s.z, r: 0.4 }, { x: s.x1, z: s.z, r: 0.4 }]) : []); // vor einer Brücke bleibt der Weg frei
const extraBlocked = (x, z, r) => gardenThings().some((o) => Math.hypot(x - o.x, z - o.z) < r + o.r) || nutzIn(x, z, r) || hSperrt(x, z, r) || schuttListe().some((o) => Math.hypot(x - o.x, z - o.z) < r + schuttR(o));
const tpG = new THREE.Group(); tpG.visible = false; scene.add(tpG);
const tpOkM = new THREE.MeshBasicMaterial({ color: SZPC.platzOk, depthTest: false });
// feste Formen, nur skaliert: nie freigeben, solange sie noch gezeichnet werden könnten
const TPG = { dot: new THREE.CircleGeometry(0.1, 20), edge: new THREE.CircleGeometry(0.14, 20), circ: new THREE.CircleGeometry(1, 40), ring: new THREE.RingGeometry(0.96, 1, 48), plane: new THREE.PlaneGeometry(1, 1) };
const tpRingM = new THREE.MeshBasicMaterial({ color: SZPC.platzRing, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
const tpCrownM = new THREE.MeshBasicMaterial({ color: SZPC.platzKrone, transparent: true, opacity: 0.22, depthWrite: false });
const tpShadeM = new THREE.MeshBasicMaterial({ color: SZPC.platzSchatten, transparent: true, opacity: 0.16, depthWrite: false });
// Warum hier kein Baum passt ('' = es geht): Eine feste Höchstzahl gibt es nicht, nur der Platz entscheidet (E49)
const treeNein = (x, z, art, ul) => {
  const L = GARD.lawn;
  if (Math.abs(x) > L.w / 2 - 0.8 || Math.abs(z + 0.2) > L.d / 2 - 0.8 || !nurUnten(x, z, 0.5)) return 'Hier ist der Rand zu nah.';
  if (KAN && !(landStueck(x, z, 0) || {}).ufer) return 'Obstbäume wachsen hier nur am Ufer. Auf den Inseln halten die Weiden den Rand fest.'; // die Weiden: 85w-wald.js
  if (GARD.beds.some((b) => { const nx = b.nx || b.rows[0].length, nz = b.nz || b.rows.length; return Math.abs(b.x - x) < nx * CELL / 2 + 0.5 && Math.abs(b.z - z) < nz * CELL / 2 + 0.5; })) return 'Zu nah am Beet, die Wurzeln brauchen Abstand.';
  if (nearShed(x, z, 0.9) || tankNah(x, z, 0.5)) return GIBT.huette ? 'Zu nah an der Hütte oder am Wasser.' : 'Hier steht schon etwas.';
  if ([GARD.heap, GARD.heap2].some((h) => h && Math.hypot(x - h.x, z - h.z) < 1)) return 'Zu nah am Kompost.';
  // Pflanzabstand: die ausgewachsenen Kronen dürfen sich nur wenig überlappen
  const u = ulOf(art, ul);
  const nah = GARD.trees.find((t) => Math.hypot(x - t.x, z - t.z) < Math.max(1.2, 0.8 * (ulOf(t.art, t.ul).R + u.R)));
  if (nah) return 'Zu nah an: ' + treeName(nah) + '. Die Kronen würden sich später drücken.';
  if (extraBlocked(x, z, 0.9)) return 'Hier steht schon etwas.';
  return wegIn(x, z, 0.3, 0.3) ? 'Hier geht ein Weg lang.' : '';
};
const treeSpotAt = (x, z, art, ul) => {
  if (treeNein(x, z, art, ul)) return null; const u = ulOf(art, ul);
  // Schatten grob: Mittagssonne April bis August (Sonnenhöhe 50–64°) wirft ihn 0,5–0,85 × Höhe nach Norden (−z), auf der Südhalbkugel nach Süden, dazu die Krone
  const reach = 0.7 * u.H + 0.3 * u.R;
  const shade = BEDS.filter((b) => { const v = LAT < 0 ? -1 : 1, zs = v * b.z + b.d / 2; return zs < v * z + 0.3 && v * z - zs < reach && Math.abs(b.x - x) < b.w / 2 + 0.7 * u.R; }).map((b) => b.id);
  return { x: Math.round(x * 20) / 20, z: Math.round(z * 20) / 20, shade, R: u.R, H: u.H };
};
const treeSpots = (art, ul) => { const L = GARD.lawn, o = []; for (let x = -L.w / 2 + 0.8; x <= L.w / 2 - 0.8 + 1e-6; x += 0.5) for (let z = -0.2 - L.d / 2 + 0.8; z <= -0.2 + L.d / 2 - 0.8 + 1e-6; z += 0.5) { const s = treeSpotAt(x, z, art, ul); if (s) o.push(s); } return o; };
// Krone in voller Größe und ihr Schatten am Boden
const kronenBild = (G, p) => {
  const cr = new THREE.Mesh(TPG.circ, tpCrownM); cr.scale.set(p.R, p.R, 1); cr.rotation.x = -Math.PI / 2; cr.position.set(p.x, 0.025, p.z); G.add(cr);
  const rg = new THREE.Mesh(TPG.ring, tpRingM); rg.scale.set(p.R, p.R, 1); rg.rotation.x = -Math.PI / 2; rg.position.set(p.x, 0.03, p.z); G.add(rg);
  const len = 0.7 * p.H, sh = new THREE.Mesh(TPG.plane, tpShadeM); sh.scale.set(2 * p.R, len, 1); sh.rotation.x = -Math.PI / 2; sh.position.set(p.x, 0.022, p.z - len / 2); G.add(sh);
};
const tpBuild = () => {
  tpG.children.slice().forEach((m) => tpG.remove(m));
  if (!treePlace) { tpG.visible = false; tpG.position.y = 0; canvas.classList.remove('zieht', 'nein'); pzWeg(); return; }
  if (!('liste' in treePlace)) pzStart();
  if (treePlace.gen) { treePlace.gen.draw(tpG, treePlace.pick); tpG.visible = true; return; }
  if (treePlace.scare) { const p = treePlace.pick; if (p) { const r = new THREE.Mesh(TPG.ring, tpRingM), f = new THREE.Mesh(TPG.circ, tpCrownM); [f, r].forEach((m, i) => { m.scale.set(SCARER, SCARER, 1); m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.025 + i * 0.003, p.z); tpG.add(m); }); const dt = new THREE.Mesh(TPG.dot, tpOkM); dt.rotation.x = -Math.PI / 2; dt.position.set(p.x, 0.03, p.z); dt.renderOrder = 4; tpG.add(dt); } tpG.visible = true; return; }
  const p = treePlace.pick;
  if (p) kronenBild(tpG, p);
  tpG.visible = true;
};
let platzVor = false, handZug = false; // handZug: direkt im Garten gezogen, die Kamera bleibt stehen
// Erster Satz groß, der Rest als kleiner Hinweis darunter
const placeText = (s) => { const i = s.indexOf('. '); $('#placeT').innerHTML = i < 0 ? esc(s) : esc(s.slice(0, i)) + ' <small>' + esc(s.slice(i + 2)) + '</small>'; };
const tpBar = () => {
  const el = $('#placeBar'); el.style.display = treePlace ? 'flex' : 'none';
  // am Handy macht beim Platzwählen alles andere Platz: der ganze Garten ist frei zum Antippen
  if (document.body.classList.toggle('platzwahl', !!treePlace) !== platzVor) { platzVor = !!treePlace; if (platzVor && !dlg.open) toastWeg(); if (!handZug) { resize(); if (st.lvl === 'garden') { goGarden(); if (platzVor) pzBlick(); } } }
  if (!treePlace) return; if (objAt) objClose();
  $('#placeDreh').hidden = !(treePlace.gen && treePlace.gen.dreh);
  const p = treePlace.pick;
  if (daheim()) { placeText(treePlace.heim.n + ' verschieben. Ziehen und loslassen, oder den neuen Platz antippen.'); $('#placeGo').hidden = true; return; }
  if (treePlace.gen) { placeText(treePlace.gen.text(p)); $('#placeGo').textContent = treePlace.gen.go; $('#placeGo').hidden = !p; return; }
  if (treePlace.scare) { const cov = p ? scareCovers(p.x, p.z) : []; placeText(!p ? 'Vogelscheuche: Platz im Rasen antippen' : cov.length ? 'Schützt ' + cov.join(', ') : 'Im Kreis sind keine Erdbeeren oder Kirschen'); $('#placeGo').textContent = treePlace.heim ? 'Hierher verschieben' : 'Hier aufstellen'; $('#placeGo').hidden = !p; return; }
  $('#placeGo').textContent = 'Hier pflanzen';
  const nm = OBST[treePlace.art].baum;
  placeText(p ? (p.shade.length ? 'Schatten auf ' + beetQs(p.shade) : 'Kein Schatten auf Beete') : nm + ': Platz antippen');
  $('#placeGo').hidden = !p;
};
// Ist für die Art auf irgendeiner Unterlage noch Platz? und warum nicht: woran es am häufigsten scheitert
const baumPasst = (art) => OUL[art].some((u) => treeSpots(art, u.id).length > 0);
const baumVoll = (art, ul) => {
  const L = GARD.lawn, n = {}; for (let x = -L.w / 2 + 0.8; x <= L.w / 2 - 0.8; x += 0.5) for (let z = -L.d / 2 + 0.6; z <= L.d / 2 - 1; z += 0.5) { const w = treeNein(x, z, art, ul), k = w.startsWith('Zu nah an:') ? 'kronen' : w.startsWith('Zu nah am Beet') ? 'beete' : 'rest'; n[k] = (n[k] || 0) + 1; }
  return 'Dafür ist kein Platz mehr frei: ' + ((n.kronen || 0) >= (n.beete || 0) && n.kronen ? 'Zwischen den Kronen fehlt der Abstand.' : n.beete ? 'Zu den Beeten fehlt der Abstand.' : 'Es steht schon zu viel im Weg.') + (landDef() && darf('land') ? ' Mehr Land schafft Platz.' : ' Eine kleinere Art kann noch passen.');
};
const treePlaceStart = (art, v, ul) => {
  treePlace = { art, v, ul: ul || ulOf(art).id, pick: null };
  if (!treeSpots(art, treePlace.ul).length) { const w = baumVoll(art, treePlace.ul); treePlace = null; toast(w); return; }
  if (st.lvl !== 'garden' || treeSel()) goGarden();
  holdTime(); tpBuild(); tpBar();
};
const treePlaceEnd = () => { const g = treePlace && treePlace.gen; treePlace = null; if (g && g.ende) g.ende(); tpBuild(); tpBar(); dekoPlaceEnd(); if (typeof bauPlatzZurueck === 'function') bauPlatzZurueck(); };
// Tipp in den Garten: nächsten freien Platz wählen (höchstens 0,45 m daneben)
const tpTap = (x, y) => {
  if (!treePlace) return false; if (treePlace.gen && treePlace.gen.tap) { treePlace.gen.tap(x, y); return true; } const g = groundAt(x, y); if (!g) return true;
  if (treePlace.gen) { const s = pzNahe(g.x, g.z); if (!s) { toast(treePlace.gen.no); return true; } treePlace.pick = s; tpBuild(); tpBar(); return true; }
  if (treePlace.scare) { const s = pzNahe(g.x, g.z); if (!s) { toast('Dort geht es nicht: Die Vogelscheuche steht im Rasen, nicht auf dem Weg oder am Schuppen.'); return true; } treePlace.pick = s; tpBuild(); tpBar(); return true; }
  const s = pzNahe(g.x, g.z);
  if (!s) { toast(treeNein(g.x, g.z, treePlace.art, treePlace.ul) || 'Dort ist kein Platz.'); return true; }
  treePlace.pick = s; tpBuild(); tpBar(); return true;
};
const treePlaceGo = () => {
  const tp = treePlace; if (!tp || !tp.pick) return; treePlaceEnd();
  if (tp.gen) { tp.gen.done(tp.pick); return; }
  if (tp.scare) { scareGo(tp.pick); return; }
  const id = CMD.plantTree(tp.art, tp.v, tp.ul, tp.pick.x, tp.pick.z);
  if (id) { const t = treeById(id); toast('Gepflanzt: ' + treeName(t)); if (isCozy()) figDo(treeSpot(t), 'kneel', null, null, 'plant'); }
};
// Ein Auswahldialog für alle Wege (C6): Schuppenmenü, Gartenkarte (Gärtnern), Panelknopf (Planen) und Garten bearbeiten.
// Obstart und Sorte; in Planen zusätzlich die Unterlage. Gärtnern nimmt die Unterlage nach der Regel czUl (schwächste ab 3 m). Danach die Platzwahl.
const czUl = (k) => OUL[k].slice().sort((a, b) => a.H - b.H).find((u) => u.H >= 3) || OUL[k][0];
// Worin sich die Sorten unterscheiden (L5): wann reif, wie lange haltbar, wie krank, braucht sie eine zweite. Reife: ein gedachter erwachsener Baum in diesem Jahr
const sorteReif = (() => { const M = {}; return (art, v) => { const k = art + v + st.year + GARD.loc; if (k in M) return M[k]; try { const s = newTreeState(v); s.age = 12; s.G.forEach((g) => { g.L = 1.5; g.bud = 1; g.v = v; }); const r = treeYear({ id: 'O999', art, v, ul: OUL[art][0].id, x: 0, z: 0, py: st.year - 12, s }, { y: st.year, wx: WX, wxp: wxYear(st.year - 1, GARD.loc), ev: [], donors: [] }); M[k] = Math.round(r.grp[1].hw[0]); } catch (e) { M[k] = null; } return M[k]; }; })();
const sorteZeilen = (art, id) => {
  const v = sortOf(art, id), sp = OBST[art], krank = sp.scab ? 'Schorf' : sp.mon ? 'Monilia' : '', r = sorteReif(art, id), L = [];
  if (r) L.push(['Reif', 'etwa ab ' + fmt(r)]); if (v.lager) L.push(['Hält', v.lager]);
  if (krank) L.push([krank, v.sc < 0.2 ? 'fast nie' : v.sc < 0.4 ? 'selten' : v.sc < 0.7 ? 'manchmal' : 'oft']);
  L.push(['Befruchter', v.pl === 3 && sp.polArt !== 'partheno' ? 'braucht zwei andere Sorten' : sp.polArt === 'partheno' || v.sf >= 0.8 ? 'trägt allein' : v.sf >= 0.4 ? 'eine zweite Sorte hilft' : 'braucht eine zweite Sorte']); return L;
};
const treeChoose = () => {
  if (!baumArten().length) return;
  const cz = isCozy();
  const draw = (focus) => {
    if (!baumArten().includes(pArt)) { pArt = baumArten()[0]; pV = pUl = ''; } // der Vorschlag muss es in dieser Region geben
    const vs = OSORT[pArt], us = OUL[pArt]; if (!vs.some((x) => x.id === pV)) pV = vs[0].id;
    if (cz) pUl = czUl(pArt).id; else if (!us.some((x) => x.id === pUl)) pUl = us[Math.min(1, us.length - 1)].id;
    const u = ulOf(pArt, pUl), spot = treeSpots(pArt, pUl).length > 0;
    modal('<h2 id="dlgT">Welcher Obstbaum soll es sein?</h2><div class="note">' + (treePlantTime(today()) ? 'Jetzt ist Pflanzzeit.' : mj('Am besten pflanzt man im Herbst (Oktober, November) oder im zeitigen Frühjahr, solange der Baum noch ruht.')) + ' Danach wählst du den Platz im Garten.</div>'
      + '<div class="fld"><span>Obstart</span><div class="cseg" id="tcArt" role="group" aria-label="Obstart">' + baumArten().map((k) => '<button data-art="' + k + '" aria-pressed="' + (k === pArt) + '">' + esc(OBST[k].baum) + '</button>').join('') + '</div></div>'
      + '<label class="fld"><span>Sorte</span><select id="tcV">' + vs.map((x) => '<option value="' + x.id + '"' + (x.id === pV ? ' selected' : '') + '>' + esc(x.n) + '</option>').join('') + '</select></label>'
      + (cz ? '' : '<label class="fld"><span>Unterlage</span><select id="tcUl">' + us.map((x) => '<option value="' + x.id + '"' + (x.id === pUl ? ' selected' : '') + '>' + esc(x.n) + '</option>').join('') + '</select></label>')
      + '<dl class="sortD">' + sorteZeilen(pArt, pV).map(([k, x]) => '<dt>' + k + '</dt><dd>' + esc(x) + '</dd>').join('') + '</dl>'
      + '<div class="note">' + esc([sortOf(pArt, pV).note, cz ? '' : u.note].filter(Boolean).map((x) => x.charAt(0).toUpperCase() + x.slice(1).replace(/[.\s]*$/, '.')).join(' ')) + ' Wird etwa ' + m1t(u.H) + ' m hoch und ' + m1t(2 * u.R) + ' m breit.</div>'
      + '<button class="btn" id="treeGo"' + (spot ? '' : ' disabled') + '>' + (spot ? 'Platz wählen' : 'Kein Platz mehr frei') + '</button>' + (spot ? '' : '<div class="note">' + esc(baumVoll(pArt, pUl)) + '</div>'),
    (el) => {
      el.querySelectorAll('[data-art]').forEach((b) => { b.onclick = () => { pArt = b.dataset.art; pV = ''; pUl = ''; draw('[data-art=' + pArt + ']'); }; });
      el.querySelector('#tcV').onchange = (e) => { pV = e.target.value; draw('#tcV'); };
      const ul = el.querySelector('#tcUl'); if (ul) ul.onchange = (e) => { pUl = e.target.value; draw('#tcUl'); };
      el.querySelector('#treeGo').onclick = () => { dlgClose = null; dlg.close(); treePlaceStart(pArt, pV, pUl); };
      const f = focus && el.querySelector(focus); if (f) f.focus();
    });
  };
  draw();
};
// Pflanzzeit für wurzelnackte Obstbäume: Mitte Oktober bis Anfang Dezember und März bis Mitte April
const treePlantTime = (d) => (d >= seas('pflanzHerbstVon') && d <= seas('pflanzHerbstBis')) || (d >= seas('pflanzFruehVon') && d <= seas('pflanzFruehBis'));
ACT.czTreeShop = () => treeChoose();
ACT.addTree = () => treeChoose();
const czTreePlantCard = (d) => (!baumArten().length ? '' : treePlantTime(d)
  ? '<div class="czCard"><span class="czIco"><svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true"><rect x="11" y="12" width="2.4" height="9" rx="1" fill="' + UIC.iconStamm + '"/><circle cx="12" cy="9" r="6.5" fill="' + UIC.iconLaub + '"/><circle cx="9.5" cy="8" r="1.2" fill="' + UIC.iconApfel + '"/><circle cx="14.5" cy="10.5" r="1.2" fill="' + UIC.iconApfel + '"/></svg></span><p>Pflanzzeit für Obstbäume<small>Einen Baum aussuchen und den Platz im Garten wählen</small></p>' + tunKnopf('Baum pflanzen', 'data-act="czTreeShop"') + '</div>'
  : '<button class="btn ghost czTreeAdd" data-act="czTreeShop">Obstbaum pflanzen</button>');

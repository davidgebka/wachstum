// ---------- Frühbeet, Folientunnel, Gewächshaus: wählen, Platz zeigen, bauen, lüften (Rechnung: 28h-huelle.js) ----------
CMD.huelle = (bedN, h) => { const b = BEDS[bedN]; if (!b) return false; if (h) b.spec.huelle = b.huelle = sanHuelle(h); else { delete b.spec.huelle; b.huelle = null; ACTS = ACTS.filter((e) => !(e.b === b.id && HACTS.includes(e.t) && (e.y || Y0) === st.year && e.d >= today())); } planVer++; buildGrid(); resim(); return true; };
// Abbauen: Was nur dank der Hülle schon gepflanzt ist, bleibt stehen
CMD.huelleBau = (bedN, k) => {
  const b = BEDS[bedN]; if (!b || (GARD.build && bqList().length >= BQUEUE_MAX)) return false; if (k === 'auto') { if (!b.huelle || b.huelle.auto) return false; CMD.build({ k: 'huelle', bed: b.id, art: 'auto', steps: HAUTO.schritte }); return true; }
  const p = b.huelle ? { nein: 1 } : hPasst(b, k); if (p.nein) return false;
  if (p.weg) { packGarden(); b.spec.x = p.x; b.spec.z = p.z; applyGarden(false); } // das Beet rückt ein Stück, damit ringsum Platz ist
  CMD.build({ k: 'huelle', bed: b.id, art: k, s: p.s, steps: hSchritte(k) }); return true;
};
const hBauName = (B) => (B.art === 'auto' ? HAUTO.n : hName(B.art)) + (BEDS.find((b) => b.id === B.bed) ? ' für ' + beetQ(B.bed) : '');
const hBauOrt = (B) => { const b = BEDS.find((q) => q.id === B.bed); if (!b) return shedSpot(); const m = B.art === 'auto' ? hRand(b) : HUELLE[B.art].rand; return { x: b.x, z: b.z + b.d / 2 + m + 0.35 }; };
const hBauFertig = (B) => {
  const b = BEDS.find((q) => q.id === B.bed); if (!b) return; packGarden();
  if (B.art === 'auto') { if (b.huelle) CMD.huelle(b.n, Object.assign({}, b.huelle, { auto: 1 })); toast('Der Fensteröffner ist dran. Gelüftet wird jetzt von selbst.'); return; }
  const p = hPasst(b, B.art); if (p.nein) { toast(hName(B.art) + ' passt nicht mehr: ' + p.nein); return; }
  CMD.huelle(b.n, { k: B.art, y: st.year, d: today(), s: p.s });
  toast(hName(B.art) + ' steht. Darin kannst du früher säen. Es regnet nicht hinein, also gießen und an warmen Tagen lüften.', null, null, 8000); if (isCozy()) say(sayV('build_done'), 3200);
};
// ---- Lüften ----
const hLuft = (b) => { const t = hRegel(b, today()) === 'zu' ? 'hauf' : 'hzu', alt = t === 'hauf' ? 'hzu' : 'hauf'; if (hasAct(alt, b.id, today())) CMD.unact(alt, b.id, today()); if (hRegel(b, today()) !== (t === 'hauf' ? 'auf' : 'zu')) CMD.act(t, b.id); return t; };
const hGrad = (v) => String(Math.round(v)).replace('-', '−') + ' °C';
const hLage = (b, d) => { const K = hAn(b, d), q = dI(d); if (!K) return ''; const s = K.s[q]; return 'Heute drinnen bis ' + hGrad(K.tx[q]) + ', nachts ' + hGrad(K.tn[q]) + ' (draußen ' + hGrad(WX.tmax[q]) + ' und ' + hGrad(WX.tmin[q]) + '). ' + (s === 2 ? 'Die Fenster liegen daneben, es regnet hinein.' : s ? 'Es ist gelüftet.' : 'Es ist zu.'); };
// ---- Dialoge ----
const hVorher = (b, k) => { const p = b ? hPasst(b, k) : null; return p && p.nein ? p.nein : ''; };
const hDialog = (b, merke) => {
  if (b && b.huelle) { hInfo(b); return; }
  const B = GARD.build, ks = zeitListe('huelle:', Object.keys(HUELLE)), bild = artBilder(ks, (G, k) => G.add(huelleModell(k, { w: 1.8, d: k === 'kasten' ? 0.9 : 1.2, hb: 0.05, s: 0, tuer: k === 'haus' ? 2 : 0 })));
  modal('<div class="kicker">' + (b ? beetN(b) : 'Beete & Boden') + '</div><h2 id="dlgT">Unter Glas und Folie</h2><div class="note">Drinnen ist es wärmer: früher säen, länger ernten, und die Blätter bleiben trocken. Dafür kommt kein Regen hinein, und an warmen Tagen musst du lüften.</div>' + bauNotiz() + '<div class="dekoGrid">'
    + ks.map((k) => { const nein = hVorher(b, k), inQ = b && bqList().some((q) => q.k === 'huelle' && q.bed === b.id && q.art === k), qIdx = b ? bqList().findIndex((q) => q.k === 'huelle' && q.bed === b.id && q.art === k) : -1, active = merke && merke.k === k; return '<div class="dekoCard artCard">' + (bild[k] ? '<img src="' + bild[k] + '" width="84" height="66" alt="">' : '') + '<div><b>' + esc(hName(k)) + '</b><small>' + esc(hSatz(k)) + ' · ' + buildDays(hSchritte(k)) + ' Arbeitstage' + (nein ? ' · ' + esc(nein) : '') + '</small></div><button class="btn" data-hu="' + k + '"' + ((B && bqList().length >= BQUEUE_MAX) || nein || inQ ? ' disabled' : '') + '>' + (active ? esc(merke.txt) : inQ ? 'In der Bauliste, Platz ' + (qIdx + 1) : bauKnopf(b ? 'Bauen' : 'Platz wählen')) + '</button></div>'; }).join('') + '</div><div class="btnrow"><button class="btn" data-bau="ok">Fertig</button></div>',
  (el) => {
    bauDlgMerke(() => hDialog(b));
    bauNotizBind(el);
    const ok = el.querySelector('[data-bau=ok]'); if (ok) ok.onclick = () => zuDlg();
    el.querySelectorAll('[data-hu]').forEach((q) => { q.onclick = () => {
      const k = q.dataset.hu;
      if (!b) { bauPlatzStart(() => hDialog(null), () => hPlaceStart(k)); return; }
      const was = !!GARD.build; hBaut(b, k);
      const msg = was ? 'In der Bauliste, Platz ' + bqList().length : 'Gestartet';
      hDialog(b, { k, txt: msg });
    }; });
  });
};
const hBaut = (b, k) => { const weg = !b.huelle && hPasst(b, k).weg; if (weg) pushUndo(); if (!CMD.huelleBau(b.n, k)) return; const eta = buildEta(GARD.build); toast('Die Baustelle ist abgesteckt.' + (weg ? ' ' + beetN(b) + ' ist dafür ' + Math.round(weg * 100) + ' cm gerückt.' : '') + (eta ? ' Fertig etwa am ' + fmt(eta) + '.' : '')); if (isCozy()) figDo(hBauOrt(GARD.build), 'kneel', sayV('huelle_bau'), heart); renderPanel(); };
const hInfo = (b) => {
  const h = b.huelle, d = today(), H = HUELLE[h.k], w = ['T', 'S', 'C'].filter((k) => WIN[k] && CANDS.includes(k)).slice(0, 2), zu = () => { dlgClose = null; dlg.close(); };
  modal('<div class="kicker">' + beetN(b) + '</div><h2 id="dlgT">' + esc(hName(h.k)) + '</h2><div class="note">' + esc(hLage(b, d)) + '</div>'
    + (h.auto ? '<div class="act"><p><b>Automatischer Fensteröffner</b><br>Gelüftet wird von selbst.</p></div>' : '<div class="act"><p><b>' + (hRegel(b, d) === 'zu' ? 'Bleibt zu' : 'Wird gelüftet') + '</b><br>' + (hRegel(b, d) === 'zu' ? 'Gut an kühlen Tagen. Ab etwa 30 °C drinnen fallen Blüten ab.' : 'Am Tag offen, in kühlen Nächten zu.') + '</p><button class="btn" data-hx="luft">' + (hRegel(b, d) === 'zu' ? 'Lüften' : 'Zumachen') + '</button></div>'
      + '<div class="act"><p><b>' + HAUTO.n + '</b><br>' + HAUTO.t + '</p><button class="btn ghost" data-hx="auto"' + (GARD.build && bqList().length >= BQUEUE_MAX ? ' disabled' : '') + '>' + bauKnopf('Anbauen') + '</button></div>')
    + '<div class="note">Säen und pflanzen geht hier etwa ' + Math.round(H.frueh / 7) + ' Wochen früher' + (w.length ? ': ' + w.map((k) => nmK(k) + ' ab ' + fmt(winIn(k, b)[0])).join(', ') : '') + '. Regen, Vögel und Katzen bleiben draußen.</div>' + (h.raum ? '' : '<div class="btnrow"><button class="btn weg" data-hx="weg">Abbauen</button></div>'),
  (el) => el.querySelectorAll('[data-hx]').forEach((q) => { q.onclick = () => { zu(); const x = q.dataset.hx, n = BEDS[b.n]; if (x === 'luft') hLuftZeigen(n); else if (x === 'auto') { if (CMD.huelleBau(n.n, 'auto')) toast('Der Fensteröffner kommt morgen dran.'); } else { pushUndo(); CMD.huelle(n.n, null); undoToast(hName(h.k) + ' abgebaut'); } renderPanel(); }; }));
};
const hLuftZeigen = (b) => { const t = hLuft(b); figDo(bedSpot(b), 'kneel', LINE[t], heart, t); };
ACT.huelle = () => hDialog(cells[st.sel].b);
ACT.hluft = () => { hLuftZeigen(cells[st.sel].b); renderPanel(); };
// ---- Platz wählen: grün, wo die Bauart passt, dunkel, wo nicht; ein Tipp auf ein dunkles Beet sagt, warum ----
const hPlatzM = [new THREE.MeshBasicMaterial({ color: SZPC.platzSchatten, transparent: true, opacity: 0.6, depthTest: false, side: THREE.DoubleSide }), new THREE.MeshBasicMaterial({ color: SZPC.platzOk, transparent: true, opacity: 0.6, depthTest: false, side: THREE.DoubleSide })];
const hPlaceStart = (k) => {
  if (st.lvl !== 'garden') goGarden(); objClose(); buildGrid(); const H = HUELLE[k], m = Math.max(0.05, H.rand), P = BEDS.map((b) => (b.huelle ? { nein: 'Hier steht schon etwas darüber.' } : hPasst(b, k))); let nein = 'Tippe auf ein grünes Beet.';
  if (P.every((p) => p.nein)) { toast('Gerade passt es über kein Beet. ' + P[0].nein + ' Unter „Beete & Gartengröße“ kannst du umstellen.', null, null, 7000); return; }
  const am = (x, z) => { const b = BEDS.find((q) => Math.abs(q.x - x) < q.w / 2 + m && Math.abs(q.z - z) < q.d / 2 + m); if (!b) return null; nein = P[b.n].nein || nein; return P[b.n].nein ? null : { x: P[b.n].weg ? P[b.n].x : b.x, z: P[b.n].weg ? P[b.n].z : b.z, weg: P[b.n].weg, n: b.n, w: b.w / 2 + m, d: b.d / 2 + m }; };
  treePlace = { pick: null, gen: {
    spotAt: am, rect: (p) => [p.x - p.w, p.x + p.w, p.z - p.d, p.z + p.d],
    draw: (G, p) => { const set = (M, x, y, z, w, d, o) => { const q = new THREE.Mesh(TPG.plane, M); q.scale.set(w, d, 1); q.rotation.x = -Math.PI / 2; q.position.set(x, y, z); q.renderOrder = o; G.add(q); };
      BEDS.forEach((b) => set(hPlatzM[P[b.n].nein ? 0 : 1], b.x, b.h + 0.03, b.z, b.w, b.d, 5)); if (!p) return; const y = BEDS[p.n].y0 + 0.04; [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([a, b]) => set(tpRingM, p.x + a * p.w, y, p.z + b * p.d, a ? 0.06 : 2 * p.w, a ? 2 * p.d : 0.06, 6)); },
    text: (p) => (p ? hName(k) + ' über ' + beetQ(BEDS[p.n]) + ', ' + m1(2 * p.w) + ' × ' + m1(2 * p.d) + ' m' + (p.weg ? '. Das Beet rückt ' + Math.round(p.weg * 100) + ' cm' : '') : hName(k) + ': grünes Beet antippen'),
    go: 'Hier bauen', get no() { return nein; }, done: (p) => hBaut(BEDS[p.n], k)
  } };
  holdTime(); tpBuild(); tpBar();
};
// Wer das Beet größer oder kleiner machen will, baut die Hülle vorher ab
const hFest = (id) => { const s = specOf(id); if (!s || !s.huelle) return false; toast('Über dem Beet steht ' + HUELLE[s.huelle.k].a.replace('den ', 'der ') + '. Zum Ändern der Größe erst abbauen.'); return true; };
['bedW', 'bedD', 'bedH', 'bedType'].forEach((k) => { const alt = ACT[k]; ACT[k] = (el) => { if (!hFest(el.dataset.id)) alt(el); }; });

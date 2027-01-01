// ---------- Baustelle: Schild mit Restzeit, Karte bei den Aufgaben, Fenster mit allen Schritten (Spieletest 8, Punkte 129 und 130) ----------
// Eine Form für alle Baustellen. Beim neuen Land zählt der ganze Weg, denn die Abschnitte laufen von selbst durch.
// Fertigtag jedes noch offenen Abschnitts beim Land; 0 = dieses Jahr nicht mehr. ab: letzter Tag, an dem noch nichts geschieht
const landPlan = () => {
  const S = landDef().schritte, n = landStand(), B = GARD.build && GARD.build.k === 'land' ? GARD.build : null; let d = B ? B.d : today(), y = B ? B.y : st.year;
  return S.map((s, i) => { if (i < n || y !== st.year) return 0; const r = buildAt({ k: 'land', steps: [s], y, d }, 366); if (!r.done) { y = 0; return 0; } d = r.doneDay; return d; });
};
// { n: Tage bis fertig (-1 = nicht mehr dieses Jahr), eta, p: Anteil geschafft, i, m: Schritt i von m, name, wart: Grund }
const bauStand = () => {
  const B = GARD.build; if (!B) return null; const r = buildNow() || buildAt(B, today()), land = B.k === 'land', S = land ? landDef().schritte : B.steps, i = land ? landStand() : Math.min(r.step, S.length - 1), eta = land ? landPlan()[LANDZAHL - 1] : buildEta(B);
  const da = buildDays(S.slice(0, i)) + Math.min(r.part, S[i][1]);
  return { n: eta ? Math.max(0, eta - today()) : -1, eta, p: Math.min(1, da / buildDays(S)), i, m: S.length, name: S[i][2], wart: r.wait || '', S, land };
};
const bauRest = (o) => (o.n < 0 ? 'fertig im neuen Jahr' : o.n < 1 ? 'heute fertig' : (o.wart ? 'Pause, noch etwa ' : 'noch ') + (o.n === 1 ? (o.wart ? 'einen Tag' : '1 Tag') : o.n + ' Tage'));
const ringSvg = (p, g) => '<svg class="bauR" viewBox="0 0 24 24" width="' + g + '" height="' + g + '" fill="none" stroke-width="4" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".2"/><circle cx="12" cy="12" r="9" stroke="var(--haupt)" stroke-dasharray="' + r1(p * 56.55) + ' 57" transform="rotate(-90 12 12)"/></svg>';
const bauZeit = (o) => 'Schritt ' + (o.i + 1) + ' von ' + o.m + ': ' + o.name + (o.wart ? '. ' + o.wart : '');
const bauWann = (o) => (o.eta ? (o.land ? 'Bepflanzen kannst du das Land etwa ab ' + fmt(Math.min(366, o.eta + 1)) : 'Fertig etwa am ' + fmt(o.eta)) : 'Dieses Jahr wird es nicht mehr fertig, im neuen Jahr geht es weiter') + '.';
// Karte bei den Aufgaben, der Tipp führt zur Baustelle
const bauKarte = () => { const o = bauStand(); return o ? '<div class="czCard bauK"><span class="czIco">' + ringSvg(o.p, 34) + '</span><p>' + esc(buildName(GARD.build)) + ': ' + bauRest(o) + '<small>' + esc(bauZeit(o)) + '</small></p>' + tunKnopf('Zur Baustelle', 'data-act="baustelle"') + '</div>' : ''; };
const landListe = (P) => { const n = landStand(), an = GARD.build && GARD.build.k === 'land'; return '<ol class="bSteps">' + landDef().schritte.map(([r, t, name], i) => '<li' + (i < n ? ' style="opacity:.6"' : '') + '>' + (i === n ? '<b>' + esc(name) + '</b>' : esc(name)) + ' <small>' + (i < n ? 'geschafft' : an ? (P[i] ? 'bis ' + fmt(P[i]) : 'im neuen Jahr') : t + (t === 1 ? ' Tag' : ' Tage') + (BRULE[r] ? ', ' + BRULE[r] : '')) + '</small></li>').join('') + '</ol>'; };
const bauDialog = () => {
  const B = GARD.build, o = bauStand(); if (!o) return; if (o.land) { landDialog(); return; }
  modal('<div class="kicker">Baustelle</div><h2 id="dlgT">' + esc(buildName(B)) + '</h2><div class="bauKopf">' + ringSvg(o.p, 52) + '<p><b>' + bauRest(o)[0].toUpperCase() + bauRest(o).slice(1) + '</b><br>' + esc(bauWann(o)) + (o.wart ? '<br>' + esc(o.wart) : '') + '</p></div>'
    + '<ol class="bSteps">' + B.steps.map(([r, t, name], i) => '<li' + (i < o.i ? ' style="opacity:.6"' : '') + '>' + (i === o.i ? '<b>' + esc(name) + '</b>' : esc(name)) + ' <small>' + (i < o.i ? 'geschafft' : t + (t === 1 ? ' Tag' : ' Tage') + (BRULE[r] ? ', ' + BRULE[r] : '')) + '</small></li>').join('') + '</ol><div class="btnrow"><button class="btn ghost" data-bs="1">Baustelle abbrechen</button></div>',
  (el) => { el.querySelector('[data-bs]').onclick = () => { zuDlg(); CMD.buildStop(); refresh(true); toast('Die Baustelle ist abgebrochen.'); }; });
};
// Schild an der Baustelle, gesetzt mit den Beetschildern (90-zeit.js)
const bauSchild = document.createElement('button'); bauSchild.className = 'bedLbl bauLbl'; let bauSK = '';
bauSchild.onclick = () => bauDialog();
const bauSchildZeig = () => { const o = bauStand(), k = o ? bauRest(o) + '|' + r1(o.p * 100) : ''; if (k === bauSK) return !!o; bauSK = k; if (o) { bauSchild.innerHTML = '<span class="lbN">' + ringSvg(o.p, 18) + bauRest(o) + '</span>'; bauSchild.setAttribute('aria-label', buildName(GARD.build) + ': ' + bauRest(o)); bauSchild.dataset.tip = buildName(GARD.build); } return !!o; };
// ---- Das Grundstück nebenan ist abgesteckt: zwei Pflöcke mit Schnur. Antippen sagt, was dort geht und worauf man wartet ----
const landWarum = () => {
  if (landOffen()) return ''; const s = NEUES.land.s, z = Math.max(1, GAB[s] - stufZiele()), j = s - gartenJahr();
  return 'Frei ab Stufe ' + GSTUFE[s] + ': noch ' + zielZ(z) + ', spätestens im ' + (j <= 1 ? 'nächsten' : s + '.') + ' Gartenjahr.';
};
const steckG = new THREE.Group(); scene.add(steckG); let steckK = '';
const steckTick = () => {
  const E = landDef(), da = E && !landFertig() && !st.roots && !(landStand() > 0 || (GARD.build && GARD.build.k === 'land')), L = GARD.lawn, key = da ? [L.w, L.d, E.seite, REGK].join('|') : ''; if (key === steckK) return; steckK = key; teileWeg(steckG); if (!da) return;
  const T = bauTeile(steckG), F = STYLE.topf, p = landPlatz(), quer = E.seite === 'N' || E.seite === 'S', v = E.seite === 'W' || E.seite === 'N' ? -1 : 1;
  const vorBach = !quer && E.seite === 'O' && GEL.bach && typeof brueckeDa === 'function' && !brueckeDa();
  const z = vorBach ? wegZ() : (quer ? -0.2 + v * (L.d / 2 - 0.25) : p.z);
  const x = vorBach ? bachX(z) - BACHB - 0.55 : (quer ? p.x : v * (L.w / 2 + 0.22));
  const y = E.seite === 'N' && GEL.terrasse ? GEL.terrasse.y : 0;
  [-0.7, 0.7].forEach((q) => T.rund(0.045, 0.035, 0.95, 6, F.holz, x + (quer ? q : 0), y + 0.33, z + (quer ? 0 : q)));
  T.kasten(quer ? 1.4 : 0.03, 0.03, quer ? 0.03 : 1.4, F.papier, x, y + 0.66, z); T.kasten(quer ? 0.3 : 0.02, 0.2, quer ? 0.02 : 0.3, F.zinnober, x, y + 0.55, z); T.fertig();
};
OBJX.push({ k: 'nebenan', mesh: () => { steckTick(); return steckG.children.length ? steckG : null; }, def: () => null, tipp: () => landDialog() });

// ---------- Roboter bedienen: bauen, verschieben, einstellen, antippen (Etappe R; Katalog und Wirkung in 28r-roboter.js) ----------
SAYS.robo_neu = ['Willkommen im Garten!', 'Na, dann roll mal los.', 'Noch ein bisschen wackelig, aber läuft.'];
SAYS.robo_hallo = ['Gut gemacht, Kleiner.', 'Na, alles geladen?', 'Du bist ja ein Fleißiger.'];
const rbHalb = 0.36;
const roboSpotAt = (x, z) => {
  x = Math.round(x * 20) / 20; z = Math.round(z * 20) / 20; const alt = GARD.robo; delete GARD.robo;
  try {
    if (hofWegIn(x, z, 0.4, 0.4)) return null;
    if (GEL.innen && !drinnen(x, z)) return null; // im Glashaus steht sie trocken
    for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const px = x + a * rbHalb, pz = z + b * rbHalb; if (!inLawn(px, pz, 0.02) || gelSperre(px, pz, gelKey()) || imBach(px, pz, 0.1) || aufBruecke(px, pz) || onPath(px, pz) || terraceY(px, pz) !== terraceY(x, z)) return null; }
    if (extraBlocked(x, z, rbHalb) || nearShed(x, z, 0.1) || blockers().some(([t, bx, bz, a, b]) => (t === 'r' ? Math.abs(bx - x) < rbHalb + a - 0.12 && Math.abs(bz - z) < rbHalb + b - 0.12 : Math.hypot(bx - x, bz - z) < rbHalb + a - 0.08))) return null;
    buildGrid(); const q = gIdx(x, z + 0.5); return q >= 0 && GRID.free[q] ? { x, z } : null; // davor muss er herausfahren können
  } finally { if (alt) GARD.robo = alt; }
};
CMD.roboBau = (k, x, z, f) => { if (!roboArten().includes(k) || GARD.robo || (GARD.build && GARD.build.k === 'robo' && GARD.build.robo.k === k) || bqList().some((q) => q.k === 'robo' && q.robo && q.robo.k === k) || (GARD.build && bqList().length >= BQUEUE_MAX) || !stromDa()) return false; CMD.build({ k: 'robo', robo: { k, x, z, f, n: roboNamen(k)[0], y: st.year, d: today() }, steps: ROBO[k].schritte }); buildGrid(); return true; };
CMD.roboSet = (o) => { if (!GARD.robo) return; GARD.robo = sanRobo(Object.assign({}, GARD.robo, o)); if ('x' in o) buildGrid(); if ('ecken' in o || 'takt' in o) resim(); else save(); MEAD.dirty = true; };
CMD.roboWeg = () => { delete GARD.robo; buildGrid(); resim(); };
const roboFertig = (r) => {
  GARD.robo = sanRobo(Object.assign({}, r, { y: st.year, d: today() })); const p = JSON.parse(JSON.stringify(pwrOf())); p.on.robo = true; GARD.power = sanPower(p); buildGrid(); resim(); const o = GARD.robo;
  toast(o.k === 'maeher' ? o.n + ' ist fertig und fährt ab jetzt alle ' + o.takt + ' Tage, wenn es trocken ist.' : o.n + ' ist wach und hilft ab jetzt mit. Aussehen, Name und Eigenart änderst du im Menü unter „Tiere und Roboter“.', null, null, 8000); if (isCozy()) say(sayV('robo_neu', o.n), 3600);
};
const roboPlatz = (k, um, f) => {
  if (st.lvl !== 'garden') goGarden(); objClose(); const nm = 'Ladestation', alt = GARD.robo; let r = null;
  treePlace = { pick: null, heim: um ? { n: nm, o: alt } : null, gen: {
    spotAt: roboSpotAt, rect: pzMitte(rbHalb), go: um ? 'Hierher verschieben' : 'Hier bauen', no: 'Dort passt die Station nicht hin: Sie braucht freien Boden' + (GEL.innen ? ' unter Glas' : '') + ' und vorn Platz zum Herausfahren.',
    text: (p) => (p ? nm + ' hier ' + (um ? 'aufstellen?' : 'bauen?') + ' ' + roboNachbar(p) : nm + ': freien Platz antippen'), wert: um ? (p) => (Math.hypot(p.x - alt.x, p.z - alt.z) < 0.6 ? 100 : 0) : (p) => Math.abs(Math.hypot(p.x - st.tx, p.z - st.tz) - 1.8) - Math.hypot(p.x, p.z - LAWN.z), // neben der Bildmitte, also sicher im Bild
    draw: (G, p) => { if (!p) return; const c = um ? alt.c : ROBO[k].c; r = roboStation(k, c); r.position.set(p.x, terraceY(p.x, p.z), p.z); G.add(r); const m = roboModell(k, c, um ? alt.f : f); m.position.set(p.x, terraceY(p.x, p.z) + 0.03, p.z); G.add(m); },
    done: (p) => {
      if (um) { pushUndo(); CMD.roboSet({ x: p.x, z: p.z }); undoToast('Ladestation verschoben'); if (isCozy()) figDo({ x: p.x, z: p.z + 0.5 }, 'kneel', sayV('deko'), heart); renderPanel(); return; }
      if (!CMD.roboBau(k, p.x, p.z, f)) return; const eta = buildEta(GARD.build); toast('Die Teile liegen bereit.' + (eta ? ' Fertig etwa am ' + fmt(eta) + '.' : '')); if (isCozy()) figDo({ x: p.x, z: p.z + 0.5 }, 'kneel', sayV('build_go'), heart); renderPanel();
    }
  } };
  holdTime(); tpBuild(); tpBar();
};
const roboNachbar = (p) => { const b = BEDS.slice().sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z))[0]; return b ? 'In der Nähe von ' + beetQ(b.id) + '.' : ''; };
// ---- Was er sieht und tut ----
const roboDurst = (b, d) => bedKann(b, 'water') && !b.arm && !hasAct('water', b.id, d) && b.cells.some((c) => phaseOf(c, d) && Math.min(wstressAt(c, Math.min(366, d + 2), 2), wstressAt(c, d, 2)) < 0.8);
const roboMeldung = (d) => ({ reif: BEDS.filter((b) => !b.arm && ripeIn(b, d).length), durst: BEDS.filter((b) => roboDurst(b, d)) });
const roboWarnt = (d) => { const M = roboMeldung(d); return (M.durst.length ? 'Durst: ' + beetQs(M.durst) + '. ' : '') + (M.reif.length ? 'Reif: ' + beetQs(M.reif) + '. ' : '') || 'Alles in Ordnung in den Beeten. '; };
// jeder gelebte Tag: der Helfer gießt höchstens ein Beet, das trockenste, und zeigt sonst, wo etwas zu tun ist
const roboTag = (d) => {
  const o = roboVon('helfer'); if (!o || !roboWach(d)) return; const M = roboMeldung(d);
  if (M.durst.length) { const tr = (b) => b.cells.reduce((s, c) => (phaseOf(c, d) ? Math.min(s, wstressAt(c, d, 2)) : s), 9), b = M.durst.sort((a, c) => tr(a) - tr(c))[0]; ACTS.push({ t: 'water', b: b.id, d, y: st.year, arm: 1, mm: 10 }); runSim(); scheduleThumbs(); RB.job = { b: b.id, ico: drop }; return; }
  if (M.reif.length && d % 2 === 0) RB.job = { b: M.reif[d % M.reif.length].id, ico: basketSm };
};
const basketSm = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M7 11a5 6 0 0 1 10 0" fill="none" stroke="' + TOPF.bronze + '" stroke-width="2"/><path d="M4 11h16l-2 9H6z" fill="' + TOPF.lehm + '"/><path d="M5 14h14M9 11l1 9M15 11l-1 9" stroke="' + TOPF.bronze + '" stroke-width="1.3"/></svg>';
// Was macht er gerade? Ein Satz für Menü und Dialog
const roboSatz = (d) => {
  const o = GARD.robo; if (!pwrOf().on.robo) return 'Ausgeschaltet. Anschalten kannst du ihn in der Stromkarte.'; if (thAus(d)) return 'Stromausfall: ' + o.n + ' schläft an der Station.'; if (!roboWach(d)) return 'Der Strom reicht heute nicht, ' + o.n + ' steht still.';
  if (o.k === 'helfer') return roboWarnt(d) + (ACTS.some((e) => e.t === 'water' && e.arm && e.d === d && (e.y || Y0) === st.year && !(BEDS.find((b) => b.id === e.b) || {}).arm) ? 'Heute hat ' + o.n + ' schon ein Beet gegossen.' : '');
  if (!roboSaison(d)) return 'Winterpause: Das Gras wächst gerade nicht.'; if (roboMaeht(d)) return 'Heute ist Fahrtag. Abends steht er wieder an der Station, denn nachts sind die Igel unterwegs.';
  for (let q = d + 1; q <= Math.min(366, d + 14); q++) if (roboMaeht(q)) return (WX.rain[dI(d)] >= 3 ? 'Bei Regen bleibt er stehen. ' : '') + 'Nächste Fahrt am ' + fmt(q) + '.'; return 'Zurzeit ist es zum Fahren zu nass.';
};
// ---- Einstellen: derselbe Kasten im eigenen Dialog und (Helfer) bei den Haustieren ----
// Bilder der Formen aus denselben Modellen wie im Garten, je Farbe einmal gemacht
const RBILD = {}, roboBild = (k, c, f) => { const L = k === 'helfer' ? Object.keys(ROBOFORM) : ['maeher'], B = RBILD[k + c] || (RBILD[k + c] = artBilder(L, (G, q) => G.add(roboModell(k, c, q)))); return B[k === 'helfer' ? f || 'rollen' : 'maeher'] || ''; };
const roboFormen = (c, an) => '<div class="chrRow"><span>Form</span><div class="chrOpts">' + Object.entries(ROBOFORM).map(([f, F]) => '<button class="th" data-rk="f" data-rv="' + f + '" aria-pressed="' + (an === f) + '"><img src="' + roboBild('helfer', c, f) + '" width="84" height="66" alt="">' + F.l + '</button>').join('') + '</div></div>';
const roboFelder = (o) => {
  const zeile = (l, k, L, an) => '<div class="chrRow"><span>' + l + '</span><div class="chrOpts">' + L.map(([v, t]) => '<button class="chipb" data-rk="' + k + '" data-rv="' + v + '" aria-pressed="' + (an === v) + '">' + t + '</button>').join('') + '</div></div>';
  return (o.k === 'helfer' ? roboFormen(o.c, o.f) : '') + '<label class="chrRow"><span>Name</span><input id="roboName" maxlength="18" value="' + esc(o.n) + '"></label>' + '<div class="chrRow"><span>Vorschläge</span><div class="chrOpts">' + roboNamen(o.k).map((n) => '<button class="chipb" data-rk="n" data-rv="' + esc(n) + '" aria-pressed="' + (o.n === n) + '">' + esc(n) + '</button>').join('') + '</div></div>'
    + zeile('Farbe', 'c', ROBOFARBEN.map((c) => [c, '<i style="background:' + TOPF[c] + '"></i>' + ROBOFN[c]]), o.c)
    + (o.k === 'maeher' ? zeile('Fährt', 'takt', [[2, 'jeden zweiten Tag'], [3, 'jeden dritten Tag']], o.takt) + zeile('Wilde Ecken', 'ecken', [[0, 'keine'], [2, 'zwei'], [4, 'vier']], o.ecken)
      + '<div class="note">In wilden Ecken wächst die Wiese hoch und blüht. ' + (o.ecken === 4 ? 'So merken die Bienen vom kurzen Rasen kaum etwas.' : 'Zurzeit kommen etwa ' + Math.round(RASENBL * (1 - o.ecken / 4 * 0.85) * 100) + ' % weniger Bestäuber an deine Beete.') + '</div>' : zeile('Eigenart', 'art', Object.entries(ROBOART), o.art));
};
const roboBind = (el, neu) => {
  el.querySelectorAll('[data-rk]').forEach((b) => { b.onclick = () => { const k = b.dataset.rk, v = b.dataset.rv; CMD.roboSet({ [k]: k === 'takt' || k === 'ecken' ? +v : v }); neu(); }; });
  el.querySelectorAll('[data-ra]').forEach((b) => { b.onclick = () => { const o = GARD.robo; zuDlg(); if (b.dataset.ra === 'um') roboPlatz(o.k, true); if (b.dataset.ra === 'strom') powerDialog(); if (b.dataset.ra === 'weg') { pushUndo(); CMD.roboWeg(); undoToast(o.n + ' abgebaut'); renderPanel(); } }; });
  const n = el.querySelector('#roboName'); if (n) n.onchange = () => CMD.roboSet({ n: n.value }); const g = el.querySelector('[data-rdlg]'); if (g) g.onclick = () => { zuDlg(); roboDialog(g.dataset.rdlg); };
};
// Steht er schon, führt alles ins Fenster „Tiere und Roboter“; sonst öffnet sich hier der Bau
const roboDialog = (k) => {
  if (GARD.robo) { tierDialog('robo'); return; } let f = 'rollen';
  modal('<div class="kicker">Roboter</div><h2 id="dlgT">' + ROBO[k].n + '</h2><div id="roboBox"></div>', (el) => {
    const B = GARD.build, box = el.querySelector('#roboBox'), S = ROBO[k], ohne = !stromDa();
    const draw = () => {
      box.innerHTML = '<div class="note">' + S.text + '</div>' + (k === 'helfer' ? roboFormen(S.c, f) + '<div class="note">Die Form ändert nur das Aussehen, und du kannst sie jederzeit wechseln.</div>' : '') + '<div class="note">' + S.strom + ' ' + buildDays(S.schritte) + ' Arbeitstage.</div>' + (B ? bauNotiz() : ohne ? '<div class="note"><b>Noch kein Strom.</b> Erst müssen Solarmodule aufs Dach ' + SHN().am + '.</div>' : '') + stepsHtml(S.schritte)
        + '<div class="btnrow">' + (ohne && !B ? '<button class="btn" data-rb="solar">Solarmodule planen</button>' : '<button class="btn" data-rb="platz"' + (B && bqList().length >= BQUEUE_MAX ? ' disabled' : '') + '>' + bauKnopf('Platz für die Station wählen') + '</button>') + '</div>';
      box.querySelectorAll('[data-rk]').forEach((b) => { b.onclick = () => { f = b.dataset.rv; draw(); }; });
      box.querySelector('[data-rb]').onclick = (e) => { zuDlg(); if (e.currentTarget.dataset.rb === 'solar') shedKitDialog(); else roboPlatz(k, false, k === 'helfer' ? f : undefined); };
    }; draw();
  });
};
ACT.tiere = () => tierDialog();
const roboItems = (run) => roboArten().map((k) => { const o = roboVon(k); return [o ? ROBO[k].n + ' ' + o.n : ROBO[k].n, o ? 'Einstellen, verschieben oder abbauen' : GARD.build && GARD.build.k === 'robo' ? buildLine(GARD.build) : ROBO[k].kurz, run(() => roboDialog(k)), false, bauBild(k)]; });
// Bei den Haustieren steht nur der Helfer
const roboKasten = () => {
  const o = GARD.robo; if (!o) return darf('robo') ? roboArten().map((k) => '<div class="chrRow"><span>' + ROBO[k].n + '</span><div class="chrOpts"><button class="chipb" data-rdlg="' + k + '">Bauen</button></div></div>').join('') : '';
  return '<section class="petBox" data-sp="robo"><div class="chrRow"><span>' + roboArtN(o) + '</span></div><div class="dogEd"><img src="' + roboBild(o.k, o.c, o.f) + '" width="128" height="100" alt=""><div><div class="note"><b>' + esc(roboSatz(today())) + '</b></div></div></div>' + roboFelder(o)
    + '<div class="note">' + ROBO[o.k].strom + '</div><div class="btnrow"><button class="btn ghost" data-ra="um">Station verschieben</button><button class="btn ghost" data-ra="strom">' + (netz() ? 'Strom' : 'Stromkarte') + '</button><button class="btn weg" data-ra="weg">Abbauen</button></div></section>';
};
// ---- Antippen: Roboter und Station ----
['robo', 'robost'].forEach((key) => OBJX.push({
  k: key, mesh: () => (key === 'robo' ? RB.G : GARD.robo ? RB.S : null),
  def: () => { const o = GARD.robo; return o && { t: o.n + ' · ' + roboArtN(o), i: roboSatz(today()), a: [o.k === 'helfer' && isCozy() ? ['rhallo', 'Begrüßen', roboWach(today()), 'Er schläft, ihm fehlt Strom.'] : null, ['rset', 'Einstellen', true], ['rum', 'Station verschieben', true]].filter(Boolean) }; },
  run: (a) => {
    const o = GARD.robo; objClose(); if (!o) return; if (a === 'rset') roboDialog(o.k); if (a === 'rum') roboPlatz(o.k, true);
    if (a === 'rhallo') { const dx = FIG.x - RB.x, dz = FIG.z - RB.z, L = Math.hypot(dx, dz) || 1; walkTo(RB.x + dx / L * 0.55, RB.z + dz / L * 0.55); FIG.look = { x: RB.x, z: RB.z }; FIG.queue = { pose: 'kneel', line: sayV('robo_hallo', o.n), fx: heartSm }; RB.job = null; RB.path = []; RB.st = 'gruss'; RB.t0 = performance.now() + 1200; RB.heartT = RB.t0; }
  }
}));

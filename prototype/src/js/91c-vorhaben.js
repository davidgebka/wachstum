// ---------- Vorhaben (Etappe M): Beim Zuschauen verbessert die Figur den Garten selbst, in Mithilfe schlägt sie es vor ----------
// Immer aus einem Grund, eins nach dem anderen, danach VORHRUHE Tage Pause. Sie darf alles umstellen, auch was man selbst hingestellt hat;
// gefällt und abgerissen wird nichts. Der Platz geht durch dieselben Prüfungen wie von Hand (84c-platz.js), dazu zählen Sonne, Abstand und Wege.
const VORHRUHE = 21, VSITZ = ['plastikstuhl', 'holzbank', 'gelbebank'];
const vorhV = () => GARD.vorh || (GARD.vorh = { now: null, frage: null, log: [], nein: {}, ruhe: 0 });
// Anteil der Sonne an einem Punkt (0–1), im Mittel über Mai, Juni und August: Bäume, Hecken, Schuppen
const vorhSonne = (() => { let key = '', T = null; return (x, z, h) => {
  const k = st.year + '|' + treeVer + '|' + hedgeSig() + '|' + LAT + '|' + JSON.stringify(GARD.shed); if (k !== key) { key = k; T = [130, 172, 225].map((d) => [sunSamples(d), treeAt(d), shadeAt(st.year, d)]); }
  let s = 0; T.forEach(([sun, TL, HS]) => { let lit = 0; sun.forEach(([, , sx, sy, sz]) => { if (HS.length && hedgeHit(HS, x, h, z, sx, sy, sz)) return; if (TL.some(([tx, tz, cy, r]) => { if (r <= 0) return false; const a = tx - x, b = cy - h, c = tz - z, t = a * sx + b * sy + c * sz; return t > 0 && a * a + b * b + c * c - t * t < r * r; })) return; lit++; }); s += lit / (sun.length || 1); });
  return s / 3;
}; })();
// gröber als die Schattierung von Hand (0,4 statt 0,25 m): die Figur sucht nebenbei, das Bild darf nicht stocken
const vorhListe = (frei) => { const o = [], W = LAWN.w / 2, D = LAWN.d / 2; for (let x = -W + 0.2; x <= W; x += 0.4) for (let z = LAWN.z - D + 0.2; z <= LAWN.z + D; z += 0.4) { const p = frei(Math.round(x * 20) / 20, Math.round(z * 20) / 20); if (p) o.push(p); } return o; };
const vorhRand = (p) => Math.min(LAWN.w / 2 - Math.abs(p.x - LAWN.x), LAWN.d / 2 - Math.abs(p.z - LAWN.z)); // Abstand zum Rand des Rasens
const vorhBeste = (liste, wert) => liste.reduce((a, p) => { const w = wert(p); return !a || w > a.w ? { x: p.x, z: p.z, w } : a; }, null);
const bettNah = (x, z, m, ohne) => GARD.beds.some((b) => b.id !== ohne && Math.abs(b.x - x) < (b.nx || 4) * CELL / 2 + m && Math.abs(b.z - z) < (b.nz || 3) * CELL / 2 + m);
// Sitzplätze: nicht auf dem Weg, nicht im Beet, lieber mit Blick auf den Garten als an seinem Rand
const sitzPlatz = (k, x, z, r) => (dekoSpotAt(x, z, k, r) && !onPath(x, z) && !bettNah(x, z, DEKO_KAT[k].r + 0.35) && !extraBlocked(x, z, DEKO_KAT[k].r) && !GARD.trees.some((t) => Math.hypot(t.x - x, t.z - z) < DEKO_KAT[k].r + 0.5) ? { x: Math.round(x * 20) / 20, z: Math.round(z * 20) / 20 } : null);
const ohneDeko = (id, f) => { const alt = GARD.deko; GARD.deko = dekoList().filter((o) => o.id !== id); try { return f(); } finally { GARD.deko = alt; } };
const vorhBeetFrei = (s) => { const ref = { id: s.id, spec: s, nx: s.nx, nz: s.nz }, A = pzFuer(ref), w = s.nx * CELL / 2, d = s.nz * CELL / 2; // dazu ein Gang ringsum und Abstand zu allem, was herumsteht
  return (x, z) => { if (!A.frei(x, z)) return null; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) if (onPath(x + a * w, z + b * d)) return null; const nah = (o, r) => o && Math.abs(o.x - x) < w + r && Math.abs(o.z - z) < d + r;
    if (GARD.beds.some((o) => o.id !== s.id && Math.abs(o.x - x) < w + (o.nx || 4) * CELL / 2 + 0.5 && Math.abs(o.z - z) < d + (o.nz || 3) * CELL / 2 + 0.5)) return null;
    if ([GARD.heap, GARD.heap2, GARD.bath, GARD.scare].some((o) => nah(o, 0.8)) || teiche().some((p) => nah(p, 1.6)) || dekoList().some((o) => nah(o, DEKO_KAT[o.k].r + 0.3)) || GARD.trees.some((t) => nah(t, 0.7)) || nutzIn(x, z, Math.max(w, d) + 0.3) || tankNah(x, z, w + 0.4)) return null; return { x, z }; }; };
const neuesBeet = () => ({ id: ROMAN.find((r) => !GARD.beds.some((s) => s.id === r)) || 'N' + GARD.beds.length, name: '', x: 0, z: -0.2, type: 'boden', h: 0.1, nx: 6, nz: 3, cells: Array.from({ length: 18 }, () => ['.', 1, []]) });
const vorhSpec = (id) => GARD.beds.find((s) => s.id === id);
const beetSetz = (id, x, z) => { packGarden(); const s = vorhSpec(id); if (!s) return false; s.x = x; s.z = z; applyGarden(false); return true; };
const beetLeer = (id, d) => { const b = BEDS.find((q) => q.id === id); return !!b && b.cells.every((c) => czFree(c, d)); };
// n: Name, tage: Arbeitstage, such(d) → { x, z, g: Grund, id } oder null, ok(v): geht es am letzten Tag noch? tu(v) → altes für das Zurücknehmen, weg(e) → ob es ging
const VORH = {
  tisch: {
    n: 'Tisch am Zaun', tage: 1, fertig: 'Am Zaun steht jetzt ein Tisch für alle.',
    such: () => { const s = tischDa() ? GARD.tisch.s + 1 : 1; return tischAn() && !tischBauNein(s) ? { x: tischOrt().x, z: tischOrt().z, g: s > 1 ? 'Am Tisch wird der Platz knapp.' : 'Die Ernte reicht für mehr als einen.' } : null; },
    ok: () => !tischBauNein(tischDa() ? GARD.tisch.s + 1 : 1), tu: () => { const s = tischDa() ? GARD.tisch.s + 1 : 1; matMinus(TISCHG[s].mat); if (tischDa()) GARD.tisch.h -= TISCHG[s].h; tischSetz(s); return {}; }, weg: () => { if (!tischDa() || GARD.tisch.L.length || GARD.tisch.s > 1) return false; matMinus(TISCHG[1].mat, -1); delete GARD.tisch; return true; }
  },
  wasser: {
    n: 'Zweiter Regenspeicher', tage: 1, fertig: 'Ein zweiter Regenspeicher steht.',
    such: (d) => { if (!GIBT.speicher) return null; const t = dryDays(dI(d)); return !GARD.tank2 && !tankMass().frei && t >= 10 ? { x: BARREL.x, z: BARREL.z, g: 'Der Regenspeicher war dieses Jahr schon ' + t + ' Tage leer.' } : null; },
    ok: () => !GARD.tank2 && !tankMass().frei, tu: () => { GARD.tank2 = true; placeProps(); buildGrid(); resim(); }, weg: () => { delete GARD.tank2; placeProps(); buildGrid(); resim(); return true; }
  },
  tonne500: {
    n: 'Größere Regentonne', tage: 1, fertig: 'Die größere Tonne steht.',
    such: (d) => { const t = dryDays(dI(d)); return GARD.tank2 && !(GARD.ups && GARD.ups.tank500) && !GARD.build && !tankMass().kap && !Number.isFinite(REG.waterCap) && t >= 20 ? { x: BARREL.x, z: BARREL.z, g: 'Auch mit zwei Tonnen fehlte dieses Jahr an ' + t + ' Tagen Wasser.' } : null; },
    ok: () => !(GARD.ups && GARD.ups.tank500) && !GARD.build, tu: () => CMD.ups(Object.assign({}, GARD.ups, { tank500: true })), weg: () => { const u = Object.assign({}, GARD.ups); delete u.tank500; CMD.ups(u); return true; }
  },
  bank: {
    n: 'Sitzplatz umstellen', tage: 1, fertig: 'Der Sitzplatz hat jetzt mehr Sonne.',
    such: () => {
      const o = dekoList().filter((q) => VSITZ.includes(q.k) && !q.tree && !dekoList().some((t) => t.k === 'metalltisch' && Math.hypot(t.x - q.x, t.z - q.z) < 1.6)).map((q) => ({ q, s: vorhSonne(q.x, q.z, 0.6) })).filter((q) => q.s < 0.5).sort((a, b) => a.s - b.s)[0]; if (!o) return null;
      const p = ohneDeko(o.q.id, () => vorhBeste(vorhListe((x, z) => sitzPlatz(o.q.k, x, z, o.q.r)), (c) => Math.min(0.85, vorhSonne(c.x, c.z, 0.6)) - 0.03 * Math.hypot(c.x - o.q.x, c.z - o.q.z)));
      return p && vorhSonne(p.x, p.z, 0.6) > o.s + 0.25 ? { x: p.x, z: p.z, id: o.q.id, g: dekoVar(o.q.k).n + ': Am alten Platz ist meistens Schatten.' } : null;
    },
    ok: (v) => { const o = dekoById(v.id); return !!o && !!ohneDeko(v.id, () => sitzPlatz(o.k, v.x, v.z, o.r)); },
    tu: (v) => { const o = dekoById(v.id), r = { ox: o.x, oz: o.z }; CMD.dekoMove(v.id, v.x, v.z); buildGrid(); return r; },
    weg: (e) => { const o = dekoById(e.id); if (!o || !ohneDeko(e.id, () => dekoSpotAt(e.ox, e.oz, o.k, o.r))) return false; CMD.dekoMove(e.id, e.ox, e.oz); buildGrid(); return true; }
  },
  sitz: {
    n: 'Bank aufstellen', tage: 1, fertig: 'Jetzt gibt es einen Platz zum Sitzen.',
    such: () => { if (amHaus() || dekoList().length >= DEKO_MAX || dekoList().some((o) => VSITZ.includes(o.k))) return null; const p = vorhBeste(vorhListe((x, z) => sitzPlatz('gelbebank', x, z)), (c) => Math.min(0.8, vorhSonne(c.x, c.z, 0.6)) - 0.02 * Math.hypot(c.x, c.z)); return p ? { x: p.x, z: p.z, g: 'Im Garten gibt es noch keinen Platz zum Sitzen.' } : null; },
    ok: (v) => dekoList().length < DEKO_MAX && !!sitzPlatz('gelbebank', v.x, v.z), tu: (v) => { const id = CMD.dekoAdd('gelbebank', v.x, v.z); buildGrid(); return { id }; }, weg: (e) => { if (!dekoById(e.id)) return false; CMD.dekoDel(e.id); buildGrid(); return true; }
  },
  beet: {
    n: 'Neues Beet anlegen', tage: 3, fertig: 'Das neue Beet ist fertig.',
    such: (d) => {
      if (d < jt(100, 's') || d > jt(270, 'a') || GARD.beds.length >= MAXBEDS || cells.filter((c) => czFree(c, d)).length > 0.1 * cells.length || AREA > 0.22 * GARD.lawn.w * GARD.lawn.d) return null;
      const s = neuesBeet(), p = vorhBeste(vorhListe(vorhBeetFrei(s)), (c) => vorhSonne(c.x, c.z, 0.2) - 0.04 * Math.min(...GARD.beds.map((b) => Math.hypot(b.x - c.x, b.z - c.z))));
      return p && vorhSonne(p.x, p.z, 0.2) > 0.6 ? { x: p.x, z: p.z, g: 'Alle Beete sind voll, und hier ist noch ein sonniger Platz.' } : null;
    },
    ok: (v) => GARD.beds.length < MAXBEDS && !!vorhBeetFrei(neuesBeet())(v.x, v.z), tu: (v) => { packGarden(); const s = neuesBeet(); s.x = v.x; s.z = v.z; GARD.beds.push(s); applyGarden(false); return { id: s.id }; },
    weg: (e) => { if (GARD.beds.length < 2 || !beetLeer(e.id, today())) return false; packGarden(); GARD.beds = GARD.beds.filter((s) => s.id !== e.id); applyGarden(false); return true; }
  },
  beetUm: {
    n: 'Beet in die Sonne versetzen', tage: 3, fertig: 'Das Beet liegt jetzt sonniger.',
    such: (d) => {
      if (d > jt(70, 's') && d < jt(310, 'a')) return null;
      const o = BEDS.filter((b) => beetLeer(b.id, d) && !b.rank && !b.roof).map((b) => ({ b, s: vorhSonne(b.x, b.z, b.hh + 0.1) })).filter((q) => q.s < 0.5).sort((a, b) => a.s - b.s)[0]; if (!o) return null;
      packGarden(); const p = vorhBeste(vorhListe(vorhBeetFrei(o.b.spec)), (c) => vorhSonne(c.x, c.z, 0.3) - 0.03 * Math.hypot(c.x - o.b.x, c.z - o.b.z));
      return p && vorhSonne(p.x, p.z, 0.3) > o.s + 0.25 ? { x: p.x, z: p.z, id: o.b.id, g: beetN(o.b) + ' liegt im Schatten und ist gerade leer.' } : null;
    },
    ok: (v) => { const s = vorhSpec(v.id); return !!s && beetLeer(v.id, today()) && !!vorhBeetFrei(s)(v.x, v.z); },
    tu: (v) => { const s = vorhSpec(v.id), r = { ox: s.x, oz: s.z }; beetSetz(v.id, v.x, v.z); return r; },
    weg: (e) => { const s = vorhSpec(e.id); return !!s && beetLeer(e.id, today()) && !!pzFuer({ spec: s, nx: s.nx, nz: s.nz }).frei(e.ox, e.oz) && beetSetz(e.id, e.ox, e.oz); }
  },
  kompost: {
    n: 'Kompost näher ans Beet', tage: 2, fertig: 'Der Kompost liegt jetzt näher an den Beeten.',
    such: (d) => {
      if (WX.tmin[dI(d)] < 0 || !GIBT.kompost) return null; const weit = (x, z) => GARD.beds.reduce((s, b) => s + Math.hypot(b.x - x, b.z - z), 0) / GARD.beds.length, w0 = weit(GARD.heap.x, GARD.heap.z); if (w0 < 4) return null;
      const A = pzFuer('heap'), p = vorhBeste(vorhListe((x, z) => (kompostFrei(A, x, z) ? { x, z } : null)), (c) => -weit(c.x, c.z)); return p && weit(p.x, p.z) < 0.65 * w0 ? { x: p.x, z: p.z, g: 'Der Weg vom Kompost zu den Beeten ist im Schnitt ' + w0.toFixed(0) + ' Meter lang.' } : null;
    },
    ok: (v) => kompostFrei(pzFuer('heap'), v.x, v.z), tu: (v) => { const r = { ox: GARD.heap.x, oz: GARD.heap.z }; GARD.heap.x = v.x; GARD.heap.z = v.z; applyGarden(false); return r; },
    weg: (e) => { if (!pzFuer('heap').frei(e.ox, e.oz)) return false; GARD.heap.x = e.ox; GARD.heap.z = e.oz; applyGarden(false); return true; }
  }
};
// Kleines für Vögel und Igel, dann Großes: Teich, Tiere und Land höchstens einmal im Jahr (gross)
const schneckZahl = () => ACTS.filter((e) => e.t === 'slug' && (e.y || Y0) === st.year).length;
const vorhTiere = () => (schneckZahl() >= 4 ? ['ente'] : []).concat(GARD.trees.length >= 2 ? ['biene'] : [], nutzAlle().length ? [] : ['huhn']).filter((k) => nutzDef(k) && !nutzWarum(k));
const VORHTIER = { ente: () => 'Dieses Jahr waren schon ' + schneckZahl() + '-mal Schnecken abzusammeln. Laufenten fressen sie.', biene: () => 'Obstbäume tragen mehr, wenn ein Bienenvolk in der Nähe wohnt.', huhn: () => 'Es gibt noch keine Tiere, und Platz für ein paar Hühner ist da.' };
const heckOrt = (s) => { const g = hedgeSeg(s), L = GARD.lawn, kl = (v, m, h) => Math.max(m - h + 0.4, Math.min(m + h - 0.4, v)); return { x: kl((g.ax + g.bx) / 2, 0, L.w / 2), z: kl((g.az + g.bz) / 2, -0.2, L.d / 2) }; };
Object.assign(VORH, {
  hoch: { // aus Ziegeln und Brettern vom Schutt ein Hochbeet um ein Beet im alten Boden
    n: 'Hochbeet bauen', tage: 1, fertig: 'Ziegel und Bretter liegen bereit, das Hochbeet wird gebaut.',
    such: (d) => { if (!REG.altboden || GARD.build || d < jt(60, 's') || d > jt(310, 'a')) return null; const b = BEDS.find((q) => !hochNein(q)); return b ? { x: b.x, z: b.z, id: b.id, g: beetN(b) + ' liegt im alten Boden, und das Material reicht.' } : null; },
    ok: (v) => !GARD.build && !hochNein(hochBett(v.id)), tu: (v) => { CMD.hochBau(v.id); return { id: v.id }; },
    weg: (e) => { if (!GARD.build || GARD.build.k !== 'hoch' || GARD.build.bed !== e.id) return false; CMD.buildStop(); return true; }
  },
  glas: { // Frühbeet im Spätwinter über ein flaches Beet: Dort lohnt es sich am ehesten, und es ist schnell gebaut
    n: 'Frühbeet bauen', tage: 1, nm: () => hName('kasten') + ' bauen', fnm: () => 'Das Frühbeet ist abgesteckt, der Bau hat begonnen.',
    such: (d) => { if ((d > jt(95, 's') && d < jt(300, 'a')) || GARD.build || gartenJahr() < 2 || BEDS.some((b) => b.huelle)) return null;
      const b = BEDS.filter((q) => !q.rank && !q.roof && !q.cells.some((c) => c.plan.some((p) => isPerennial(p.k))) && q.cells.filter((c) => czFree(c, d)).length >= q.cells.length / 2 && !hPasst(q, 'kasten').nein).map((q) => ({ q, s: vorhSonne(q.x, q.z, q.hh + 0.1) })).sort((p, q) => q.s - p.s)[0];
      return b && b.s > 0.5 ? { x: b.q.x, z: b.q.z, id: b.q.id, g: 'Unter Glas lässt sich vier Wochen früher säen, und ' + beetN(b.q) + ' liegt sonnig.' } : null; },
    ok: (v) => { const b = BEDS.find((q) => q.id === v.id); return !!b && !b.huelle && !GARD.build && !hPasst(b, 'kasten').nein; }, tu: (v) => { CMD.huelleBau(BEDS.find((q) => q.id === v.id).n, 'kasten'); return { id: v.id }; },
    weg: (e) => { if (GARD.build && GARD.build.k === 'huelle' && GARD.build.bed === e.id) { CMD.buildStop(); return true; } const b = BEDS.find((q) => q.id === e.id); return !!b && !!b.huelle && CMD.huelle(b.n, null); }
  },
  schale: {
    n: 'Wasserschale aufstellen', tage: 1, fertig: 'Vögel haben jetzt eine Wasserschale.',
    such: (d) => { if (GARD.bath || GARD.pond || d < jt(120, 's') || d > jt(240, 'm')) return null; const p = vorhBeste(vorhListe((x, z) => (bettNah(x, z, 0.5) ? null : bathSpotAt(x, z))), (c) => -0.1 * vorhRand(c) + (bettNah(c.x, c.z, 1.5) ? 0.2 : 0)); return p ? { x: p.x, z: p.z, g: 'Vögel und Igel finden im Sommer kein Wasser im Garten.' } : null; },
    ok: (v) => !GARD.bath && !!bathSpotAt(v.x, v.z), tu: (v) => CMD.bath({ x: v.x, z: v.z }), weg: () => { CMD.bath(null); return true; }
  },
  nest: {
    n: 'Nistkasten aufhängen', tage: 1, fertig: 'Am Baum hängt jetzt ein Nistkasten.',
    such: (d) => { if (GARD.nest || !GIBT.nest || (d > jt(95, 's') && d < jt(250, 'm')) || !GARD.trees.length) return null; const t = GARD.trees.slice().sort((a, b) => ulOf(b.art, b.ul).H - ulOf(a.art, a.ul).H)[0]; return { x: t.x, z: t.z, g: 'Meisen holen Blattläuse und Raupen, ihnen fehlt nur ein Platz zum Brüten.' }; },
    ok: () => !GARD.nest && !!GARD.trees.length, tu: () => { GARD.nest = today() <= 105 ? st.year : st.year + 1; resim(); }, weg: () => { delete GARD.nest; resim(); return true; }
  },
  teich: {
    n: 'Kleinen Teich anlegen', tage: 4, gross: true, fertig: 'Der kleine Naturteich ist angelegt.',
    such: (d) => {
      if (GARD.pond || !GIBT.teich || d < jt(80, 's') || d > jt(290, 'a') || !(schneckZahl() >= 3 || gartenJahr() >= 2)) return null;
      const p = vorhBeste(vorhListe((x, z) => pondSpotAt(x, z, 'klein')), (c) => -Math.abs(vorhSonne(c.x, c.z, 0.1) - 0.7) - 0.25 * vorhRand(c));
      return p ? { x: p.x, z: p.z, g: schneckZahl() >= 3 ? 'Viele Schnecken dieses Jahr: Frösche und Molche fressen sie.' : 'Für Frösche, Molche und Libellen fehlt noch ein Teich.' } : null;
    },
    ok: (v) => !GARD.pond && !!pondSpotAt(v.x, v.z, 'klein'), tu: (v) => CMD.pond({ x: v.x, z: v.z, size: 'klein', kind: 'natur' }), weg: () => { if (nutzVon('ente') && !GEL.bach) return false; CMD.pond(null); return true; }
  },
  hecke: {
    n: 'Hecke pflanzen', tage: 3, fertig: 'Die junge Hecke ist gepflanzt.',
    such: (d) => { if (!GIBT.hecken || (GARD.hedges || []).length || (d > jt(85, 's') && d < jt(280, 'a'))) return null; const k = (REG.hedges || ['wild'])[0], s = (LAT < 0 ? ['S', 'O', 'W'] : ['N', 'O', 'W']).find((q) => q !== hausSeite() && !(landDef() && !landFertig() && landDef().seite === q) && !hedgeShadeEst(q, k).n) /* nicht vors Haus, nicht vor den Blick (Süden) und nicht dorthin, wo noch Land dazukommt */; return s ? Object.assign({ id: s, g: 'Im ' + HSIDE[s] + ' ist der Rand frei: Dort nimmt sie den Beeten keine Sonne und gibt Vögeln Schutz.' }, heckOrt(s)) : null; },
    ok: (v) => !!HSIDE[v.id] && !hedgeOf(v.id), tu: (v) => { CMD.hedge(v.id, (REG.hedges || ['wild'])[0]); hedgeK = ''; }, weg: (e) => { if (!hedgeOf(e.id)) return false; CMD.hedge(e.id, null); hedgeK = ''; return true; }
  },
  tier: {
    n: 'Tiere holen', tage: 1, gross: true, fertig: 'Die Tiere sind beschlossen, der Bau hat begonnen.', nm: (v) => NUTZ[v.id].n + ' holen', fnm: (v) => (GARD.build ? 'Für neue Tiere wird gebaut: ' : 'Neu im Garten: ') + NUTZ[v.id].n + '.',
    such: (d) => { if (d < 75 || d > jt(200, 'm')) return null; for (const k of vorhTiere()) { const [b, t] = NUTZ[k].start, p = vorhBeste(vorhListe((x, z) => nutzPlatz(k, x, z, b, t)), (c) => -0.05 * Math.hypot(c.x - LAWN.w * Math.sign(c.x) / 2, c.z) - (bettNah(c.x, c.z, b / 2 + 0.6) ? 0.2 : 0)); if (p) return { x: p.x, z: p.z, id: k, g: VORHTIER[k]() }; } return null; },
    ok: (v) => !!nutzDef(v.id) && !nutzWarum(v.id) && !!nutzPlatz(v.id, v.x, v.z, ...NUTZ[v.id].start), tu: (v) => { CMD.stall(Object.assign({ k: v.id }, nutzPlatz(v.id, v.x, v.z, ...NUTZ[v.id].start))); },
    weg: (e) => { if (nutzBau() && nutzBau().k === e.id) { CMD.buildStop(); buildGrid(); return true; } if (!nutzVon(e.id)) return false; CMD.nutzWeg(e.id); return true; }
  },
  land: {
    n: 'Neues Land urbar machen', tage: 1, fertig: 'Am neuen Land wird gearbeitet.', fest: true,
    such: (d) => { if (!landOffen() || d < jt(60, 's') || d > jt(300, 'a')) return null; const n = landStand(); if (!n && (GARD.beds.length < 4 || cells.filter((c) => czFree(c, d)).length > 0.1 * cells.length || VORH.beet.such(d))) return null; return Object.assign({ g: n ? 'Das neue Land ist angefangen: ' + n + ' von ' + LANDZAHL + ' Abschnitten sind geschafft.' : 'Alle Beete sind voll, und im Garten ist kein Platz mehr für ein neues.' }, landPlatz()); },
    ok: () => landOffen() && !GARD.build, tu: () => { CMD.land(); }, weg: () => false
  }
});
const vorhN = (v) => (VORH[v.k].nm ? VORH[v.k].nm(v) : VORH[v.k].n), vorhF = (e) => (VORH[e.k].fnm ? VORH[e.k].fnm(e) : VORH[e.k].fertig);
const kompostFrei = (A, x, z) => vorhRand({ x, z }) < 1.4 && !!A.frei(x, z) && !bettNah(x, z, 0.9) && !dekoList().some((o) => Math.hypot(o.x - x, o.z - z) < 1.5);
// Nächstes Vorhaben: jeden Tag eine Art prüfen, der Reihe nach, damit das Suchen nie auffällt
let vorhNr = -1;
const vorhSuch = (d) => { const V = vorhV(); if (V.now || V.frage || GARD.build || tagNr(st.year, d) < V.ruhe) return null; packGarden(); buildGrid(); const K = Object.keys(VORH), gross = V.log.some((e) => VORH[e.k].gross && e.y === st.year);
  vorhNr = (vorhNr + 1) % K.length; const k = K[vorhNr]; if ((!st.watch && !darf(VORHVON[k])) || V.nein[k] === st.year || (gross && VORH[k].gross)) return null; const p = VORH[k].such(d); return p ? Object.assign({ k, y: st.year, d, n: 0 }, p) : null; };
const vorhPause = (tage) => { vorhV().ruhe = tagNr(st.year, today()) + tage; };
const vorhStart = (v) => { vorhV().now = v; vorhZeig(); save(); };
const vorhFertig = () => {
  const V = vorhV(), v = V.now, D = VORH[v.k]; V.now = null; vorhPause(VORHRUHE); buildGrid();
  if (!D.ok(v)) { vorhPause(3); vorhZeig(); save(); return false; } // inzwischen steht dort etwas anderes
  const e = Object.assign({ k: v.k, x: v.x, z: v.z, id: v.id, y: st.year, d: today() }, D.tu(v) || {}); if (e.id == null) delete e.id; if (st.watch) e.u = 1;
  const W = vorhV(); W.log.push(e); W.log = W.log.slice(-VORHLOG); jourBau(figN() + ': ' + vorhN(e) + '. ' + (v.g || ''), e);
  vorhZeig(); save(); return true;
};
CMD.vorhHalt = () => { const V = vorhV(); if (!V.now) return; V.nein[V.now.k] = st.year; V.now = null; vorhPause(VORHRUHE); vorhZeig(); save(); };
const vorhZurueck = (e) => { const V = vorhV(), i = V.log.findIndex((q) => q === e || (q.k === e.k && q.y === e.y && q.d === e.d)); if (i < 0) return false; buildGrid(); if (!VORH[e.k].weg(e)) { toast('Das geht gerade nicht: Der alte Platz ist belegt, oder im Beet wächst etwas.'); return false; } const W = vorhV(); W.log.splice(i, 1); W.nein[e.k] = st.year; vorhPause(VORHRUHE); save(); return true; };
// Ein Arbeitstag am Vorhaben; gibt an, ob die Figur gerade etwas zu tun hat
let vorhTag = -1;
const vorhTick = (d) => {
  const t = tagNr(st.year, d); if (vorhTag === t) return false; vorhTag = t; vorhSchild();
  const V = vorhV(); if (V.frage) { if (!VORH[V.frage.k].ok(V.frage)) { V.frage = null; vorhZeig(); } return false; }
  if (!V.now) { const v = vorhSuch(d); if (!v) return false; if (!st.watch) { vorhFrag(v); return false; } vorhStart(v); vorhHin(v, 'vorh'); return true; }
  const q = dI(d), v = V.now;
  if (WX.rain[q] > 8 || WX.tmax[q] < 0) { v.wart = WX.rain[q] > 8 ? 'Wartet: Dauerregen' : 'Wartet: Frost'; say(sayV('build_wait'), 3000); vorhSchild(); save(); return false; } // bei Dauerregen und Frost ruht die Arbeit
  delete v.wart;
  v.n = (v.n || 0) + 1; if (v.n < VORH[v.k].tage) { save(); vorhHin(v, 'build_weiter'); return true; }
  if (vorhFertig()) vorhHin(v, 'build_done'); return true;
};
// 220: Abgesteckt wird erst nach dem „Ja“, und bei passendem Wetter legt die Figur sofort sichtbar los
const vorhFrag = (v) => { vorhV().frage = v; vorhZeig(); save(); renderPanel(); toast(figN() + ' schlägt vor: ' + vorhN(v) + '.', () => { if (st.lvl !== 'garden') goGarden(); sheetOpen(); tab('heute'); }, 'Ansehen', 8000); };
CMD.vorhAntwort = (a) => { // 'ja' | 'spaeter' | 'nein'
  const V = vorhV(), v = V.frage; if (!v) return false; V.frage = null; packGarden(); buildGrid();
  if (a === 'ja') {
    if (!VORH[v.k].ok(v)) { vorhPause(3); vorhZeig(); save(); return false; }
    v.y = st.year; v.d = today(); vorhTag = tagNr(st.year, today());
    const q = dI(today());
    if (WX.rain[q] > 8 || WX.tmax[q] < 0) v.wart = WX.rain[q] > 8 ? 'Wartet: Dauerregen' : 'Wartet: Frost';
    vorhStart(v);
    if (!v.wart && isCozy()) vorhHin(v, 'vorh');
    return true;
  }
  if (a === 'nein') V.nein[v.k] = st.year; vorhPause(a === 'nein' ? 7 : 14); vorhZeig(); save(); return true;
};
const vorhHin = (v, spruch) => { if (st.lvl !== 'garden') { if (!st.watch) return; goGarden(); } /* in Mithilfe niemanden aus einem Beet holen */ vonSelbst(() => figDo({ x: v.x, z: v.z + vorhMass(v)[1] / 2 + 0.35 }, 'kneel', sayV(spruch), heart)); };
// ---- Pflöcke und Schnur am Platz ----
const vorhG = new THREE.Group(); scene.add(vorhG);
const vorhMass = (v) => { const s = (v.k === 'beetUm' || v.k === 'glas' || v.k === 'hoch') && vorhSpec(v.id); return s ? [s.nx * CELL, s.nz * CELL] : v.k === 'beet' ? [1.8, 0.9] : v.k === 'teich' ? POND.klein : v.k === 'tier' ? NUTZ[v.id].start : v.k === 'schale' || v.k === 'nest' ? [0.6, 0.6] : v.k === 'hecke' ? [1.4, 0.5] : v.k === 'wasser' || v.k === 'tonne500' ? [0.8, 0.8] : [1.2, 1]; };
const vorhZeig = () => {
  vorhSchild();
  vorhG.children.slice().forEach((m) => { vorhG.remove(m); m.geometry.dispose(); m.material.dispose(); }); const v = GARD.vorh && GARD.vorh.now; if (!v || !(st.watch || st.hilf)) return;
  const [w, t] = vorhMass(v), y = terraceY(v.x, v.z), box = (a, b, c, m, x, h, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), lam(m)); o.position.set(x, y + h, z); o.castShadow = true; vorhG.add(o); };
  [-1, 1].forEach((a) => { [-1, 1].forEach((b) => box(0.05, 0.34, 0.05, TOPF.holz, v.x + a * w / 2, 0.17, v.z + b * t / 2)); box(w, 0.022, 0.022, TOPF.creme, v.x, 0.27, v.z + a * t / 2); box(0.022, 0.022, t, TOPF.creme, v.x + a * w / 2, 0.27, v.z); });
};
// ---- Anzeige: beim Zuschauen ein Schild über dem Garten (die Leiste ist dann weg), sonst die letzte Änderung als Karte unter „Aufgaben“ ----
const vorhNeu = (tage) => { const V = GARD.vorh, e = V && V.log[V.log.length - 1]; return e && tagNr(st.year, st.day) - tagNr(e.y, e.d) < tage ? e : null; };
const leerSzKey = () => { const d = today(); return st.year + '|' + (d < seas('spring') ? 'w' : d < seas('summer') ? 's' : d < seas('autumn') ? 'm' : 'a'); };
const leerBeetVorschlag = () => {
  if (!isCozy() || st.watch || (typeof PROFILE !== 'undefined' && PROFILE.leerTipps === false) || typeof BEDS === 'undefined' || typeof WIN === 'undefined') return null;
  const d = today(), sz = leerSzKey(), nein = st.leerNein || {};
  const frei = BEDS.filter((b) => !nein[sz + '|' + b.id] && b.cells.length && b.cells.every((q) => czFree(q, d) && !q.plan.some((p) => p.a > d)));
  if (!frei.length) return null;
  const kands = Object.keys(WIN).filter((k) => { const w = WIN[k]; return Array.isArray(w) && w.length >= 2 && d >= w[0] && d <= w[1] && !(typeof REG !== 'undefined' && REG.aus && REG.aus.includes(k)); });
  if (!kands.length) return null;
  const b = frei[0], h = typeof b.id === 'number' ? b.id : [...String(b.id || '')].reduce((s, c) => s + c.charCodeAt(0), 0), k = kands[Math.abs(h * 7 + st.year) % kands.length];
  return { b, k, alle: frei };
};
const vorhKarte = () => {
  if (st.watch) return ''; const V = GARD.vorh || {}, q = st.hilf && V.frage, v = V.now, e = vorhNeu(60), lb = !q && !v ? leerBeetVorschlag() : null;
  const k = (t, g, b) => '<div class="czCard vorhK"><p>' + esc(t) + (g ? '<small>' + esc(g) + '</small>' : '') + '</p><div>' + b.map(([a, n, l]) => '<button class="vkB' + (l ? '' : ' ja') + '" data-act="' + a + '">' + n + '</button>').join('') + '</div></div>';
  const vSub = v ? (st.hilf ? (v.wart ? v.wart + ' · ' : 'In Arbeit (Tag ' + ((v.n || 0) + 1) + ' von ' + VORH[v.k].tage + ') · ') + (v.g || '') : 'Pausiert — wechsle zu „Mithilfe“ oder „Zuschauen“, damit weitergebaut wird.') : '';
  const lbHtml = lb ? k(beetN(lb.b) + ' ist leer. ' + nmK(lb.k) + ' säen?', lb.alle.length > 1 ? 'Außerdem frei: ' + (lb.alle.length - 1) + ' weitere Beete.' : 'Passt gerade zur Jahreszeit.', [['leerJa', 'Ja, mach das'], ['leerAnders', 'Etwas anderes', 1], ['leerNein', 'Leer lassen', 1]]) : '';
  const h = (q ? k(vorhN(q) + '?', q.g, [['vorhJa', 'Ja'], ['vorhSpaeter', 'Später', 1], ['vorhNein', 'Nein', 1]]) : '')
    + (v ? k(vorhN(v), vSub, [['vorhHalt', 'Anhalten', 1]]) : '') + lbHtml + (e ? k(vorhF(e), chrNow().name + ', ' + fmt(e.d), VORH[e.k].fest ? [] : [['vorhWeg', 'Zurück', 1]]) : '');
  return h ? '<h3>' + (q || lb ? 'Vorschlag' : 'Idee') + '</h3><div class="czCards">' + h + '</div>' : '';
};
// Bericht, wenn man vom Zuschauen in eine andere Stufe wechselt
const vorhBericht = () => {
  const L = GARD.vorh ? GARD.vorh.log.filter((e) => e.u) : []; if (!L.length) return; L.forEach((e) => { delete e.u; }); save();
  karte('<div class="kicker">Während du zugeschaut hast</div><h2 id="awayT">Das hat sich geändert</h2>' + L.map((e, i) => '<div class="czCard vorhK"><p>' + esc(vorhF(e)) + '<small>' + fmt(e.d) + '</small></p>' + (VORH[e.k].fest ? '' : '<div><button class="vkB" data-vz="' + i + '">Zurück</button></div>') + '</div>').join(''),
    (el) => el.querySelectorAll('[data-vz]').forEach((b) => { b.onclick = () => { if (vorhZurueck(L[+b.dataset.vz])) { b.closest('.czCard').remove(); renderPanel(); } }; }));
};
const vorhEl = $('#vorhPill'); let vorhBild = '';
const vorhSchild = () => {
  const v = st.watch && isCozy() && GARD.vorh && GARD.vorh.now, e = !v && st.watch && isCozy() && vorhNeu(10), D = v ? VORH[v.k] : e && VORH[e.k];
  const h = !D || introI >= 0 || introBald ? '' : '<p><b>' + esc(v ? vorhN(v) : vorhF(e)) + '</b>' + (v ? '<small>' + esc((v.wart ? v.wart + ' · ' : '') + (v.g || '')) + '</small>' : '') + '</p>' + (!v && D.fest ? '' : '<button data-act="' + (v ? 'vorhHalt">Anhalten' : 'vorhWeg">Zurück') + '</button>');
  if (h === vorhBild) return; vorhBild = h; vorhEl.hidden = !h; vorhEl.innerHTML = h; const b = vorhEl.querySelector('button'); if (b) b.onclick = () => ACT[b.dataset.act]();
};
ACT.vorhHalt = () => { CMD.vorhHalt(); toast('Angehalten. Dieses Jahr fängt ' + figN(1) + ' damit nicht mehr an.'); renderPanel(); };
ACT.vorhJa = () => { if (!CMD.vorhAntwort('ja')) toast('Das geht gerade nicht mehr: Am Platz steht inzwischen etwas anderes.'); renderPanel(); };
ACT.vorhSpaeter = () => { CMD.vorhAntwort('spaeter'); toast('Gut, ' + figN(1) + ' fragt später noch einmal.'); renderPanel(); };
ACT.vorhNein = () => { CMD.vorhAntwort('nein'); toast('Gut, dieses Jahr nicht.'); renderPanel(); };
ACT.vorhWeg = () => { const L = vorhV().log; if (L.length && vorhZurueck(L[L.length - 1])) toast('Zurückgenommen.'); vorhSchild(); renderPanel(); };
ACT.leerJa = () => { const lb = leerBeetVorschlag(); if (!lb) return; let n = 0; lb.b.cells.forEach((q) => { if (CMD.plant(q.k, lb.k, 'now')) n++; }); toast(n ? nmK(lb.k) + ' in ' + beetN(lb.b) + ' gesät.' : 'Das hat gerade nicht geklappt.'); renderPanel(); };
ACT.leerAnders = () => { const lb = leerBeetVorschlag(); if (lb) focusBed(lb.b.n); };
ACT.leerNein = () => { const lb = leerBeetVorschlag(); if (!lb) return; st.leerNein = Object.assign({}, st.leerNein, { [leerSzKey() + '|' + lb.b.id]: 1 }); save(); toast('Gut, dieses Beet bleibt diese Jahreszeit leer.'); renderPanel(); };
vorhZeig();

// ---------- Planen im Beet: 1 Fläche, 2 Was, 3 Wann (F7) ----------
// Die drei Schritte oben zeigen, was gewählt ist, und bringen mit einem Tipp zurück. Gerechnet wird mit denselben
// Regeln wie überall (evalPlan, rotOf, compat); eingetragen wird über CMD.planen und CMD.termine.
// st.pl lebt nur, solange das Spiel offen ist: s Schritt, ks gewählte Felder, wie (feld, reihe, beet), art (kultur, mass),
// x Kultur, a Starttag, ab frühester Tag einer Nachkultur, m Maßnahme, r Wiederholung, info geöffnete Erklärung.
const PLWIE = [['feld', 'Felder'], ['reihe', 'Reihe'], ['beet', 'Ganzes Beet']];
// Maßnahmen mit Termin: w = auch wöchentlich, b = auch bei Bedarf (nach der Rechnung des Modells)
const PLMASS = { water: { n: 'Gießen', w: 1, b: 1 }, comp: { n: DW.geben }, weed: { n: 'Jäten', w: 1, b: 1 }, slug: { n: 'Schnecken absammeln', w: 1, b: 1 }, fleece: { n: VLIES + ' auflegen' }, tie: { n: 'Anbinden' } };
const plFeld = (c, wie) => { const b = c.b, long = b.nx >= b.nz; return b.cells.filter((o) => (wie === 'beet' ? true : wie === 'reihe' ? (long ? o.j === c.j : o.i === c.i) : o === c)).map((o) => o.k); };
const plNeu = (wie) => ({ s: 1, ks: [], bed: null, wie: wie || 'feld', art: 'kultur', x: null, a: null, ab: null, ed: null, m: null, r: 'einmal', alle: false, info: null, auf: {} });
const plS = () => {
  const c = cells[st.sel], id = c.b.id;
  if (!st.pl || st.pl.bed !== id) st.pl = Object.assign(plNeu(), { bed: id });
  const P = st.pl;
  if (!P.ks.includes(st.sel) || P.ks.some((k) => !cells[k] || cells[k].b !== c.b)) P.ks = plFeld(c, P.wie);
  return P;
};
const zehrerTxt = (k) => (!k || typeof ZEHR === 'undefined' || ZEHR[k] == null || typeof ZN === 'undefined' ? '' : ZN[ZEHR[k]]);
const plOrt = (P, b) => { const n = P.ks.length, z = P.x ? zehrerTxt(P.x) : ''; return beetN(b) + ', ' + (n === b.cells.length ? 'ganz' : n + (n === 1 ? ' Feld' : ' Felder')) + (z ? ' · ' + z : ''); };
// Neuer Plan für ein Feld: x ab Tag a. Was dann noch wächst, wird abgeräumt; was erst nach der neuen Kultur beginnt, bleibt.
const planAb = (c, x, a, o) => {
  const out = []; c.plan.forEach((p) => { if (endOf(p) <= a) out.push(p); else if (p.a < a) out.push(Object.assign({}, p, { stop: a })); });
  if (x === '.') return out;
  const ph = mkPhase(x, a, o); if (!ph) return null;
  out.push(ph); c.plan.forEach((p) => { if (p.a >= a && p.a >= endOf(ph)) out.push(p); });
  return out;
};
// Termine: erlaubtes Fenster (a, e), übliche Zeit (u), frei ab (f), Vorschlag (t); null = passt dieses Jahr nicht mehr
const plTermin = (c, x, d, ab, ks) => {
  if (x === '.') return { a: d, e: 365, u: d, f: d, t: ab || d };
  const w = x === 'R' ? [d, Math.max(d, 330)] : winIn(x, c.b); if (!w) return null;
  const a = Math.max(d, w[0], ab || 0), e = w[1]; if (a > e) return null;
  const frei = (ks ? ks.map((k) => cells[k]) : [c]).map((o) => phaseOf(o, d)).reduce((m, p) => Math.max(m, p ? endOf(p) + 1 : d), d), f = ab || frei, u = Math.min(e, Math.max(a, x === 'R' ? a : CROP[x].a));
  const t = f > e ? u : Math.max(u, f);
  if (!isPerennial(x) && !['L', 'F', 'G'].includes(x) && mkPhase(x, t).m > 345) { if (mkPhase(x, a).m > 345) return null; return { a, e, u: a, f, t: a }; }
  return { a, e, u, f, t };
};
const plSorte = (x) => (st.vpick[x] && sorteFrei(x, st.vpick[x]) ? { v: st.vpick[x] } : {});
// Bewertung einer Kultur auf dem Feld mit vier Kästchen: [Name, 0 gut | 1 geht, aber | 2 lieber nicht, Erklärung]
const plCache = {};
const plWert = (c, x, a, o) => {
  const key = [c.k, x, a, o && o.v, o && o.ab, simVer, planVer, st.year].join('|'); if (plCache[key]) return plCache[key];
  const e = evalPlan(c, planAb(c, x, a, o), x), r = rotOf(c, x, st.year), ch = [], pz = PAUSE[FAM[x]];
  if (x !== '.') {
    ch.push(['folge', !r[1] ? 'Folge' : FAM[x] + ' stand hier', !r[1] ? 0 : r[1].includes('letztes Jahr') ? 2 : 1, (r[1] ? r[1] + '.' : pz ? FAM[x] + ' stand hier in den letzten Jahren nicht. Empfohlen sind ' + pz[0] + ' Jahre Pause: ' + pz[2] + '.' : 'Für diese Kultur rechnet das Spiel mit keiner Anbaupause.') + ok(pz ? 'belegt' : 'Modell')]);
    if (REG.altboden && c.b.type === 'boden' && e.alt !== 1) ch.push(['boden', e.alt ? 'alter Boden' : 'nicht essbar', e.alt ? 1 : 2, REG.altboden.t + (e.alt ? ' Früchte kann man essen.' : ' Bau ein Hochbeet, dann geht es.') + ok('belegt')]);
    if (e.l != null) ch.push(['licht', e.l < 0.6 ? 'zu schattig' : e.l < 0.85 ? 'Licht knapp' : 'Licht', e.l < 0.6 ? 2 : e.l < 0.85 ? 1 : 0, 'Hier bekommt sie über ihre Zeit im Beet so viel Licht, dass ' + pct(e.l) + ' des Ertrags möglich sind. Schatten von Bäumen, Haus und hohen Nachbarn ist eingerechnet.' + ok('Modell')]);
    if (e.w != null) { const viel = (KC[x] || 1) >= 1.15; ch.push(['wasser', e.w < 0.55 ? 'zu trocken' : e.w < 0.8 ? 'oft trocken' : viel ? 'viel Wasser' : 'Wasser', e.w < 0.55 ? 2 : e.w < 0.8 || viel ? 1 : 0, 'Der Wasserbedarf ist zu ' + pct(e.w) + ' gedeckt' + (autoWater ? ', mit dem Gießen nach Plan' : ', ohne dass du zusätzlich gießt') + '.' + (viel ? ' Sie braucht mehr Wasser als die meisten anderen.' : '') + ok('Modell')]); }
    const nt = e.good.map((g) => 'Gut neben ' + g[0] + '.' + ok(g[1])).concat(e.bad.map((g) => 'Nicht neben ' + g[0] + (g[2] ? ': ' + g[2] : '') + '.' + ok(g[1])));
    ch.push(['nachbarn', e.bad.length ? 'nicht neben ' + e.bad[0][0] : 'Nachbarn', e.bad.length ? (e.bad.some((g) => g[1] === 'belegt') || e.nb < -0.05 ? 2 : 1) : 0, (nt.length ? nt.join(' ') : 'Mit den Nachbarfeldern ist nichts Besonderes bekannt.') + (Math.abs(e.nb) >= 0.01 ? ' Die Nachbarn tragen dadurch etwa ' + Math.round(Math.abs(e.nb) * 100) + ' % ' + (e.nb > 0 ? 'mehr' : 'weniger') + '.' + ok('Modell') : '')]);
    if (SPC[x]) ch.push(['platz', 'braucht Platz', 1, nmK(x) + ' braucht ' + SPCT[x] + ', das sind ' + SPC[x] + ' Felder. Lass die Felder daneben frei oder niedrig bepflanzt, sonst trägt sie weniger.' + ok('plausibel')]);
  }
  const keys = Object.keys(plCache); if (keys.length > 400) keys.slice(0, 200).forEach((k) => { delete plCache[k]; });
  return (plCache[key] = { own: e.own, ch, rot: ch.some((q) => q[2] === 2), kg: YLD[x] && e.own != null ? YLD[x] * e.own * harvFrac(mkPhase(x, a, o), 366) : null });
};
// Spanne wie bei der Ernteprognose (bandAt): je weiter weg, desto unsicherer
const plSpanne = (v, t) => { const k = Math.min(1, Math.max(0, t - tod()) / 120), lo = kg(v * (1 - 0.32 * k)), hi = kg(v * (1 + 0.22 * k)); return (lo === hi ? lo : lo + ' bis ' + hi) + ' kg'; };
const plKg = (P, w, x, t) => (w.kg ? plSpanne(w.kg * P.ks.length, t) : x === '.' ? 'Platz für die Nachbarn' : x === 'G' ? 'Gründüngung' : YLD[x] ? 'trägt erst nächstes Jahr' : 'zum Blühen');
const plListe = (c, P, d) => {
  const L = CANDS.map((x) => { const t = plTermin(c, x, d, P.ab, P.ks); if (!t) return { x, spaet: true }; const w = plWert(c, x, t.t, plSorte(x)), g = w.ch.filter((q) => q[2] === 1).length; return { x, t, w, r: x === '.' ? -1 : (w.rot ? 0 : 10) + (w.kg ? w.own + 0.3 * Math.min(1, YLD[x]) : 0.4) - 0.08 * g - (isPerennial(x) ? 0.25 : 0) }; });
  return L.filter((q) => !q.spaet).sort((p, q) => q.r - p.r).concat(L.filter((q) => q.spaet));
};
const plChips = (ch, key, P) => '<div class="plZ">' + ch.map((q) => { const id = key + '|' + q[0]; return '<button class="plC' + ['', ' w', ' x'][q[2]] + '" data-act="plInfo" data-i="' + id + '" aria-expanded="' + (P.info === id) + '">' + q[1] + (q[2] ? '' : ' ✓') + '</button>'; }).join('') + '</div>' + ch.map((q) => (P.info === key + '|' + q[0] ? '<div class="note plI">' + q[3] + '</div>' : '')).join('');
const plKarte = (P, id, t, rechts, inhalt) => '<div class="plK"><b>' + t + '</b><small>' + rechts + '</small>' + inhalt + '</div>';
const plAuf = (P, id, t, inhalt) => '<details class="plD" data-auf="' + id + '"' + (P.auf[id] ? ' open' : '') + '><summary>' + t + '</summary>' + inhalt + '</details>';

// ---------- Schritt 1: Fläche ----------
const plGitter = (c, P, d) => {
  const b = c.b, quer = b.nz > b.nx, nx = quer ? b.nz : b.nx, L = b.cells.slice().sort((p, q) => (quer ? p.i - q.i || p.j - q.j : p.j - q.j || p.i - q.i));
  return '<div class="plG' + (nx > 6 ? ' eng' : '') + '" role="grid" aria-label="Felder von ' + beetQ(b.id) + '" aria-multiselectable="true" style="grid-template-columns:repeat(' + nx + ',minmax(0,1fr))">' + L.map((o) => {
    const p = phaseOf(o, d), n = p ? nmK(p.k) : o.mulch ? 'Mulch' : 'frei', nxt = p ? null : o.plan.find((q) => q.a > d), f = p ? COL[p.k] || UIC.kulturKurz : '';
    return '<i role="gridcell" tabindex="0" data-act="plCell" data-k="' + o.k + '" aria-selected="' + P.ks.includes(o.k) + '" class="' + (p ? '' : 'f') + '"' + (f ? ' style="--k:' + f + '"' : '') + ' aria-label="Reihe ' + (o.j + 1) + ', Platz ' + (o.i + 1) + ': ' + n + (nxt ? ', geplant ' + nmK(nxt.k) : '') + '" title="' + n + (nxt ? ', ab ' + fmt(nxt.a) + ' ' + nmK(nxt.k) : '') + '"><span>' + (nx > 6 ? n.slice(0, 3) : n) + '</span></i>';
  }).join('') + '</div>';
};
const plGeplant = (c, d) => c.plan.map((p, i) => {
  const done = endOf(p) <= d, run = p.a <= d && !done, [h0, h1] = p.hw || [p.m, p.e], prev = c.plan[i - 1], next = c.plan[i + 1], w = winIn(p.k, c.b) || [p.a, p.a];
  const can = (dl) => !isPerennial(p.k) && p.a > d && p.a + dl >= w[0] && p.a + dl <= w[1] && p.a + dl > d && (!prev || endOf(prev) < p.a + dl) && (!next || Math.min(366, p.e + dl) < next.a);
  const vs = sortenWahl(p.k).length && p.a > d ? '<select class="vsel" data-act="variety" data-i="' + i + '" aria-label="Sorte">' + plSorten(p.k, p.v) + '</select>' : '', vn = varOf(p.k, p.v);
  return '<div class="prow"><i style="background:' + (COL[p.k] || UIC.kulturKurz) + '"></i><div><b>' + p.n + '</b>' + vs + (vn ? '<span class="vnote">' + vn.note + '</span>' : '') + '<span>' + (isPerennial(p.k) ? 'mehrjährig' : (SOWN[p.k] ? 'gesät ' : 'gesetzt ') + fmt(p.a)) + (YLD[p.k] && h0 < 366 ? (h1 <= h0 ? (endOf(p) >= h1 ? ' · Ernte vor Frost ' + fmt(h1) : ' · keine Ernte') : Math.min(h1, endOf(p)) > h0 ? ' · Ernte ' + fmt(h0) + '–' + fmt(Math.min(h1, endOf(p))) : ' · keine Ernte') : '') + (p.stop != null ? ' · abgeräumt ' + fmt(p.stop) : p.frost ? ' · Frost ' + fmt(p.frost) : '') + '</span></div>'
    + '<button class="mini" data-act="shift" data-i="' + i + '" data-dl="-7" aria-label="Eine Woche früher"' + (can(-7) ? '' : ' disabled') + '>−7</button><button class="mini" data-act="shift" data-i="' + i + '" data-dl="7" aria-label="Eine Woche später"' + (can(7) ? '' : ' disabled') + '>+7</button>'
    + '<button class="mini" data-act="unplant" data-i="' + i + '" aria-label="' + (run ? 'Jetzt abräumen' : 'Entfernen') + '"' + (done ? ' disabled' : '') + '>' + zeichen('tonne', { g: 18 }) + '</button></div>';
}).join('');
const plSorten = (k, v) => [{ id: '', n: CROP[k].n }].concat(sortenWahl(k)).map((q) => '<option value="' + q.id + '"' + ((v || '') === q.id ? ' selected' : '') + (q.id && !sorteFrei(k, q.id) ? ' disabled' : '') + '>' + q.n.replace(/^[^‚]*‚|‘$/g, '') + (q.id && !st.seeds[k] ? ' (Samen fehlen)' : '') + '</option>').join('');
const plVorher = (c, P, d) => {
  const alt = c.plan.filter((p) => endOf(p) <= d).map((p) => nmK(p.k) + ' bis ' + fmt(endOf(p))), H = (HIST[cellKey(c)] || []).filter((e) => e[0] < st.year).sort((p, q) => q[0] - p[0]).slice(0, 3);
  if (!alt.length && !H.length) return plKarte(P, 'vor', 'Vorher hier', 'noch nichts', '');
  return plKarte(P, 'vor', 'Vorher hier', '', '<div class="plZ">' + alt.map((t) => '<span class="plC n">' + t + '</span>').join('') + H.map((e) => '<span class="plC n">' + e[0] + ': ' + e[1].split(',').join(', ') + '</span>').join('') + '</div>');
};
const plStand = (c, P, d) => {
  const b = c.b, p = phaseOf(c, d), n = nAt(c, d), w = wAt(c, d), s = sunHours ? sunHours[c.k] : null, rl = c.rl[dI(d)], sN = p && !LEGUM[p.k] ? stressAt(c, d, 7) : null, sW = p ? wstressAt(c, d, 3) : null;
  const ch = [
    ['boden', bedArt(b), 0, bedFeld(b, 'boden') || 'Der Boden hält ' + Math.round(b.wc) + ' mm Wasser fest, das die Pflanzen nutzen können.' + ok('Modell')],
    ['sonne', s != null ? Math.round(s) + ' h Sonne' : pct(rl) + ' Sonne', rl < 0.45 ? 2 : rl < 0.7 ? 1 : 0, 'Dieses Feld bekommt heute ' + pct(rl) + ' der freien Sonne' + (treeShades(c, d) ? ', der Baum beschattet.' : '.') + ok('Modell')],
    ['n', sN != null && sN < 0.72 ? 'Stickstoff knapp' : n < 3 ? 'wenig Stickstoff' : 'Stickstoff', sN != null ? (sN < 0.72 ? 1 : 0) : n < 3 ? 1 : 0, 'Im Boden stecken ' + n.toFixed(1).replace('.', ',') + ' g Stickstoff je m²' + (sN != null ? ', der Bedarf ist zu ' + pct(sN) + ' gedeckt' : '') + '.' + ok('Modell')],
    ['f', w < 0.3 ? 'trocken' : w < 0.5 ? 'eher trocken' : 'feucht', w < 0.3 ? 2 : w < 0.5 ? 1 : 0, 'Der Wasserspeicher im Boden ist zu ' + pct(w) + ' gefüllt' + (sW != null ? ', der Bedarf der Pflanze zu ' + pct(sW) + ' gedeckt' : '') + '.' + ok('Modell')]
  ];
  return plKarte(P, 'stand', 'Stand heute', fmt(d), plChips(ch, 'stand', P));
};
const plWerte = (c, P, d) => {
  const p = phaseOf(c, d), lk = c.look; if (!p || !lk) return '';
  const root = Math.round(p.root[0] + (p.root[1] - p.root[0]) * SS(p.a, p.m + 25, d)), sun = sunHours ? sunHours[c.k].toFixed(1).replace('.', ',') + ' h' : pct(c.rl[dI(d)]) + ' frei';
  let h = '';
  if (lk.mask && (p.k === 'T' || geizOffen(c) || geizF(c, p) > 1)) { // junge Pflanzen haben noch keine Geiztriebe
    const vis = lk.mask.filter((x) => x > 0).length, G = GEIZ[p.k];
    h += '<div class="act"><p>' + (vis ? G.offen : G.fertig) + '</p><button class="btn" data-act="cut"' + (vis ? '' : ' disabled') + '>' + G.n + '</button></div>';
    if (vis > 1) h += '<div class="note">Tipp: In der Nahansicht lassen sich einzelne Triebe antippen.</div>';
  }
  return h + plAuf(P, 'werte', 'Genaue Werte der Pflanze', '<div class="grid4"><div class="m"><span>Höhe</span><b>' + Math.round(heightOf(lk) * 100) + ' cm</b></div><div class="m"><span>Wurzeltiefe</span><b>' + root + ' cm</b></div><div class="m"><span>Wärmesumme</span><b>' + gdd(p.a, d) + ' °Cd</b></div><div class="m"><span>Sonne heute</span><b>' + sun + '</b></div>' + nTiles(c, d, p) + '</div>' + nNote(c, d, p)
    + '<div class="rel">' + (REL[p.k] || REL[c.ch] || []).map(([t, e]) => '<div><span>' + t + '</span>' + (e === 'belegt' ? '' : '<em>' + (EVWORT[e] || e) + '</em>') + '</div>').join('') + '</div>' + wissenK());
};
const plSchritt1 = (c, P, d) => {
  const b = c.b, p = phaseOf(c, d), i = c.plan.indexOf(p), name = p ? p.n : (c.mulch ? 'Mulch' : 'Freies Feld');
  let h = plGitter(c, P, d);
  h += '<div class="seg" role="group" aria-label="Wie viel wählen">' + PLWIE.map(([k, n]) => '<button data-act="plWie" data-w="' + k + '" aria-pressed="' + (P.wie === k) + '">' + n + '</button>').join('') + '</div><div class="note">Antippen oder darüberwischen.</div><div><div class="kicker">' + beetN(b) + ' · Reihe ' + (c.j + 1) + ' · Platz ' + (c.i + 1) + '</div><h2>' + name + '</h2><div class="stage">' + stageText(c, d) + '</div></div>';
  h += '<div class="btnrow"><button class="btn ghost" data-act="close">' + (st.close ? 'Zurück zum Beet' : 'Nahansicht') + '</button><button class="btn ghost" data-act="jadd">Ernte eintragen</button></div>';
  h += plStand(c, P, d) + plWerte(c, P, d) + plVorher(c, P, d);
  h += plKarte(P, 'plan', 'Eingeplant', c.plan.length ? '' : 'noch nichts', c.plan.length ? planSVG(c, d) + '<div class="plist">' + plGeplant(c, d) + '</div>' + (p ? abstRow(c, i) + herkRow(c, i) : '') : '');
  if (undoStack.length) h += '<div class="btnrow"><button class="btn ghost" data-act="undo">Rückgängig</button></div>';
  return h + harvestCard(b.cells, beetQ(b.id)) + plFuss('<button class="btn" data-act="plGeh" data-s="2">Weiter: Was soll hier passieren?</button>');
};

// ---------- Schritt 2: Was ----------
const plFuss = (h, zwei) => '<div class="plF' + (zwei ? ' zwei' : '') + '">' + h + '</div>';
const plSchritt2 = (c, P, d) => {
  let h = '<div class="seg" role="group" aria-label="Kultur oder Maßnahme"><button data-act="plArt" data-w="kultur" aria-pressed="' + (P.art === 'kultur') + '">Kultur</button><button data-act="plArt" data-w="mass" aria-pressed="' + (P.art === 'mass') + '">Maßnahme</button></div>';
  if (P.art === 'mass') return h + actionsBox(c.b, d, P);
  if (P.ab) h += '<div class="note"><strong>Nachkultur</strong> ab ' + fmt(P.ab) + ': das passt danach noch in dieses Jahr.</div>';
  const L = plListe(c, P, d), gut = L.filter((q) => !q.spaet && !q.w.rot && q.x !== '.'), viel = P.alle ? L : gut.slice(0, 6).concat(L.filter((q) => q.x === P.x && !gut.slice(0, 6).includes(q)));
  if (!viel.length) h += '<div class="note">Jetzt passt nichts ohne Bedenken. Unter „Alle Kulturen“ steht, was dagegen spricht.</div>';
  h += viel.map((q) => {
    const n = q.x === '.' ? 'Frei lassen (Mulch)' : nmK(q.x), pt = '<i style="background:' + (COL[q.x] || UIC.kulturHell) + '"></i>';
    if (q.spaet) return '<div class="plK aus"><b>' + pt + n + '</b><small>zu spät, ' + (SOWN[q.x] ? 'Aussaat' : 'Pflanzung') + ' bis ' + fmt((winIn(q.x, c.b) || [0, 330])[1]) + '</small></div>';
    return '<div class="plK wahl' + (P.x === q.x ? ' on' : '') + '" data-act="plX" data-ch="' + q.x + '"><button data-act="plX" data-ch="' + q.x + '" aria-pressed="' + (P.x === q.x) + '"><b>' + pt + n + '</b><small>' + plKg(P, q.w, q.x, q.t.t + 60) + '</small></button>' + (q.w.ch.length ? plChips(q.w.ch, q.x, P) : '') + '</div>';
  }).join('');
  h += '<button class="btn ghost plAlle" data-act="plAlle" aria-expanded="' + P.alle + '">' + (P.alle ? 'Nur passende zeigen' : 'Alle ' + (CANDS.length - 1) + ' Kulturen …') + '</button><div class="note">Gelb heißt: geht, aber. Rot heißt: lieber nicht. Ein Kästchen wählt die Pflanze und erklärt sich.</div>';
  return h + plFuss('<button class="btn" data-act="plGeh" data-s="3"' + (P.x ? '' : ' disabled') + '>' + (P.x ? 'Weiter: Wann?' : 'Erst etwas wählen') + '</button>');
};

// ---------- Schritt 3: Wann ----------
const plTag = (P, c, d) => { const t = plTermin(c, P.x, d, P.ab, P.ks); if (!t) return null; if (P.a == null) P.a = t.t; P.a = Math.max(t.a, Math.min(t.e, P.a)); return t; };
const plOpt = (P) => Object.assign({}, plSorte(P.x), P.ed && !SPC[P.x] ? { ab: P.ed } : {}, plHk(P) ? { hk: plHk(P) } : {});
// gewählte Herkunft, sonst wie beim Pflanzen; Samen nur, wenn bis zum Termin noch Zeit für die Fensterbank ist
const plHk = (P) => { const w = P.x && P.x !== '.' && P.a != null ? herkWahl(P.x, P.a, today()) : null; return P.hk && w && herkArten(P.x).includes(P.hk) && (P.hk !== 's' || P.a - PRE[P.x] >= today()) ? P.hk : w; };
// Vorschlag für danach: erst die übliche Folge, sonst die beste Kultur anderer Familie, die noch reif wird
const plDanach = (c, x, ph, d) => {
  if (x === '.' || isPerennial(x)) return null; const ab = endOf(ph) + 1, fest = (PLAN[x] || []).slice(1).map((p) => p.k).filter((k) => k && k !== x);
  const k = fest.concat(['F', 'S', 'E', 'G']).find((q) => CANDS.includes(q) && FAM[q] !== FAM[x] && plTermin(c, q, d, ab)); return k ? { k, a: plTermin(c, k, d, ab).t } : null;
};
const plLeiste = (c, P, t, d) => {
  const W = 306, X = (v) => (Math.max(60, Math.min(366, v)) - 60), ph = mkPhase(P.x, P.a, plOpt(P)), pl = planAb(c, P.x, P.a, plOpt(P)), n = plDanach(c, P.x, ph || {}, d);
  const T = (x, y, s, o) => '<text x="' + r1(x) + '" y="' + y + '" ' + (o || '') + '>' + s + '</text>';
  let s = '<svg class="ptl plT" viewBox="0 0 ' + W + ' 86" role="img" aria-label="Zeitleiste: ' + (P.x === '.' ? 'frei' : nmK(P.x)) + ' ab ' + fmt(P.a) + '">';
  [60, 91, 121, 152, 182, 213, 244, 274, 305, 335].forEach((m, q) => { s += '<path d="M' + X(m) + ' 12V80" class="l"/>' + T(X(m + 15), 9, 'MAMJJASOND'[q], 'text-anchor="middle" class="m"'); });
  if (P.x !== '.') { const a = X(t.a), b = Math.max(4, X(t.e) - a); s += '<rect x="' + a + '" y="16" width="' + b + '" height="11" rx="5.5" class="g"/>' + T(b > 70 ? a + 6 : a > 200 ? a - 4 : a + b + 4, 24.5, SOWN[P.x] ? 'gute Saatzeit' : 'gute Pflanzzeit', 'class="gt"' + (b <= 70 && a > 200 ? ' text-anchor="end"' : '')); }
  pl.forEach((p) => { const neu = p.a === P.a && p.k === P.x, a = X(p.a), b = Math.max(3, X(endOf(p)) - a), y = neu ? 32 : 51, [h0, h1] = p.hw || [p.m, p.e], ha = Math.max(a, X(h0)), hb = X(Math.min(h1, endOf(p)));
    s += '<rect x="' + a + '" y="' + y + '" width="' + b + '" height="15" rx="4" fill="' + (COL[p.k] || UIC.kulturKurz) + '" opacity="' + (neu ? 0.5 : 0.35) + '"/>' + (YLD[p.k] && hb > ha ? '<rect x="' + ha + '" y="' + y + '" width="' + (hb - ha) + '" height="15" rx="4" fill="' + (COL[p.k] || UIC.kulturKurz) + '"/>' : '') + (b > 34 ? T(a + 4, y + 11, nmK(p.k), 'class="k"') : ''); });
  if (n && !pl.some((p) => p.a > P.a)) { const a = X(n.a); s += '<rect x="' + a + '" y="70" width="' + Math.max(8, 302 - a) + '" height="14" rx="4" class="n"/>' + T(a > 200 ? a - 4 : a + 5, 80.5, 'Danach: ' + nmK(n.k) + '?', 'class="gt"' + (a > 200 ? ' text-anchor="end"' : '')); }
  return s + '<path d="M' + X(P.a) + ' 12V84" class="h"/></svg>';
};
const plFolgen = (P) => { // was der Termin mit dem macht, was auf den gewählten Feldern schon steht oder geplant ist
  const weg = {}, ent = {}, je = (o) => Object.entries(o).map(([k, n]) => nmK(k) + (P.ks.length > 1 ? ' (' + n + (n === 1 ? ' Feld)' : ' Felder)') : '')).join(', ');
  P.ks.map((k) => cells[k]).forEach((c) => { const neu = planAb(c, P.x, P.a, plOpt(P)); c.plan.forEach((p) => { if (endOf(p) <= P.a || neu.includes(p)) return; const o = p.a < P.a ? weg : ent; o[p.k] = (o[p.k] || 0) + 1; }); });
  return [Object.keys(weg).length ? 'Wird dafür am ' + fmt(P.a) + ' abgeräumt: ' + je(weg) + '.' : '', Object.keys(ent).length ? 'War geplant und entfällt: ' + je(ent) + '.' : ''].filter(Boolean);
};
const plWann = (c, P, d, t) => {
  const x = P.x, ph = x === '.' ? null : mkPhase(x, P.a, plOpt(P)), w = plWert(c, x, P.a, plOpt(P)), hs = ph ? (ph.hw || [ph.m])[0] : 0, F = plFolgen(P);
  let h = (F.length ? '<div class="note plW">' + F.join(' ') + '</div>' : '');
  if (ph) h += plKarte(P, 'erw', 'Erwartet', plKg(P, w, x, hs) + (YLD[x] && hs < 366 ? ', ab ' + fmt(hs) : ''), plChips(w.ch, x, P));
  return h;
};
const plSchritt3 = (c, P, d) => {
  if (P.art === 'mass') return plMassWann(c, P, d);
  const t = plTag(P, c, d), x = P.x; if (!t) return '<div class="note">' + nmK(x) + ' passt dieses Jahr nicht mehr.</div>' + plFuss('<button class="btn" data-act="plGeh" data-s="2">Etwas anderes wählen</button>');
  const k = (n, v, l) => '<button data-act="plA" data-a="' + v + '" aria-pressed="' + (P.a === v) + '"' + (v < t.a || v > t.e ? ' disabled' : '') + '>' + l + '</button>', perl = isPerennial(x);
  let h = '<h2>' + (x === '.' ? 'Frei lassen und mulchen' : nmK(x) + (SOWN[x] ? ' säen' : ' pflanzen')) + '</h2><div id="plWann">' + plLeiste(c, P, t, d) + '</div>';
  h += '<input type="range" id="plR" class="plR" min="60" max="366" value="' + P.a + '" aria-label="Termin" aria-valuetext="' + fmt(P.a) + '">' + plWann(c, P, d, t);
  h += '<div class="seg" role="group" aria-label="Termin wählen">' + k('h', d, d === tod() ? 'Heute' : fmt(d)) + (x === '.' || t.u === d ? '' : k('u', t.u, 'Übliche Zeit')) + (t.f > d && t.f !== t.u ? k('f', t.f, 'Wenn frei') : '') + '</div>';
  h += '<label class="plDat">Datum <input type="date" id="plDatum" min="' + plIso(t.a) + '" max="' + plIso(t.e) + '" value="' + plIso(P.a) + '"></label>';
  if (sortenWahl(x).length) h += plKarte(P, 'sorte', 'Sorte', '', '<select class="vsel" data-act="plV" aria-label="Sorte">' + plSorten(x, st.vpick[x]) + '</select>' + (varOf(x, plSorte(x).v) ? '<span class="note">' + varOf(x, plSorte(x).v).note + '</span>' : ''));
  if (x !== '.' && herkArten(x).length) h += plKarte(P, 'herk', 'Herkunft', HERK[plHk(P)].n, herkSeg(x, plHk(P), (q) => 'data-act="plHerk" data-h="' + q + '"', (q) => q === 's' && !herkSaat(c, x, d)) + '<div class="note">' + HERK[plHk(P)].t + ' <button class="mini" data-act="herkInfo" data-k="' + x + '">Vergleichen</button></div>');
  if (x !== '.' && !SPC[x]) h += plKarte(P, 'abst', 'Abstand', '', '<div class="seg abst" role="group" aria-label="Pflanzabstand">' + [['weit', 'weit'], ['', 'normal'], ['eng', 'eng']].map(([v, n]) => '<button data-act="plAbst" data-v="' + v + '" aria-pressed="' + ((P.ed || '') === v) + '">' + n + '</button>').join('') + '</div>' + (P.ed ? '<div class="note">' + ABST[P.ed].t + '.</div>' : ''));
  const ph = x === '.' ? null : mkPhase(x, P.a, plOpt(P)), n = ph && !perl ? plDanach(c, x, ph, d) : null;
  return h + plFuss('<button class="btn" data-act="plGo">Einplanen</button>' + (n ? '<button class="btn ghost" data-act="plGo" data-n="1">Einplanen und Nachkultur wählen</button>' : ''), n);
};
// Tag im Gartenjahr ↔ Datumsfeld des Browsers (wie dm)
const plIso = (q) => { const [dd, m] = dm(Math.min(365, q)); return jahrZ(jahrVon(st.year, m)) + '-' + String(m + 1).padStart(2, '0') + '-' + String(dd).padStart(2, '0'); };
const plVonIso = (s) => { for (let q = 1; q <= 365; q++) if (plIso(q) === s) return q; return null; };

// Maßnahmen: einmal, jede Woche oder bei Bedarf
const plLetzter = (b, a) => { const e = b.cells.map((c) => phaseOf(c, a) || c.plan.find((p) => p.a > a)).filter(Boolean).map((p) => Math.min(endOf(p), 305)); return Math.min(a + 70, e.length ? Math.max(a, ...e) : a + 28); };
let plBedC = [null, null];
const plTage = (b, P) => {
  const a = P.a, bis = plLetzter(b, a), M = PLMASS[P.m]; if (P.r === 'einmal' || !M[P.r === 'woche' ? 'w' : 'b']) return [a];
  if (P.r === 'woche') { const o = []; for (let q = a; q <= bis; q += 7) o.push(q); return o; }
  // bei Bedarf: die Rechnung vorspulen, am ersten Tag mit Not eingreifen, neu rechnen, bis zum Ende der Ernte
  const key = [b.id, P.m, a, bis, planVer, ACTS.length, autoWater, st.year].join('|'); if (plBedC[0] === key) return plBedC[1];
  const alt = ACTS, o = [], pause = { water: 3, weed: 10, slug: 5 }[P.m];
  const not = (q) => (P.m === 'water' ? b.cells.some((c) => phaseOf(c, q) && wstressAt(c, q, 2) < 0.7) : P.m === 'weed' ? ukZeit(q) && ukBeet(b, q) > UK.aufgabe : SIM.sp[dI(q)] > 1.6 && b.cells.some((c) => { const p = phaseOf(c, q); return p && SLUG[p.k] && q - p.a < 28; }));
  try { for (let q = a; q <= bis && o.length < 16;) { if (!not(q)) { q++; continue; } o.push(q); ACTS = ACTS.concat([Object.assign({ t: P.m, b: b.id, d: q, y: st.year }, P.m === 'water' ? { mm: 10 } : {})]); runSim({ bed: b.n }); q += pause; } }
  finally { ACTS = alt; if (o.length) runSim(); }
  plBedC = [key, o]; return o;
};
const plMassWann = (c, P, d) => {
  const M = PLMASS[P.m], b = c.b; if (P.a == null || P.a < d) P.a = d;
  const T = plTage(b, P), leer = P.m === 'comp' && heapLeft(P.a) < compNeed(b), da = T.filter((q) => hasAct(P.m, b.id, q)).length;
  let h = '<h2>' + M.n + '</h2><div class="note">Gilt für das ganze ' + beetQ(b.id) + '.</div>';
  if (M.w) h += '<div class="seg" role="group" aria-label="Wie oft">' + [['einmal', 'Einmal'], ['woche', 'Jede Woche'], ['bedarf', 'Bei Bedarf']].map(([k, n]) => '<button data-act="plR" data-r="' + k + '" aria-pressed="' + (P.r === k) + '">' + n + '</button>').join('') + '</div>';
  h += '<input type="range" id="plR" class="plR" min="60" max="366" value="' + P.a + '" aria-label="Termin" aria-valuetext="' + fmt(P.a) + '"><label class="plDat">' + (P.r === 'einmal' ? 'Datum' : 'Ab') + ' <input type="date" id="plDatum" min="' + plIso(d) + '" max="' + plIso(365) + '" value="' + plIso(P.a) + '"></label>';
  h += plKarte(P, 'mt', T.length === 1 ? 'Ein Termin' : T.length ? T.length + ' Termine' : 'Kein Termin nötig', T.length > 1 ? 'bis ' + fmt(T[T.length - 1]) : '', T.length ? '<div class="plZ">' + T.map((q) => '<span class="plC n">' + fmt(q) + '</span>').join('') + '</div>' : '');
  h += '<div class="note">' + (leer ? 'Am ' + fmt(P.a) + (REG.schlamm ? ' liegt nicht genug Schlamm am Ufer.' : ' ist nicht genug reifer Kompost auf dem Haufen.') : P.r === 'bedarf' ? (T.length ? 'Die Tage kommen aus der Rechnung mit dem heutigen Wetterstand. Wird das Wetter anders, plane sie neu.' : P.m === 'water' && autoWater ? 'Das Gießen nach Plan ist an und deckt den Bedarf schon.' : 'Nach der Rechnung wird es bis dahin nicht nötig.') + ok('Modell') : 'Am Tag selbst geschieht es von allein. Unter „Maßnahme“ lässt es sich wieder streichen.') + '</div>';
  return h + plFuss('<button class="btn" data-act="plGo"' + (leer || !T.length || da === T.length ? ' disabled' : '') + '>' + (T.length && da === T.length ? 'Schon eingetragen' : 'Einplanen') + '</button>');
};

// ---------- Zusammensetzen ----------
const renderPlant = (c, d) => {
  const P = plS(); if (P.s === 3 && !(P.art === 'mass' ? P.m : P.x)) P.s = 2;
  const was = P.art === 'mass' ? (P.m ? PLMASS[P.m].n : '…') : P.x ? (P.x === '.' ? 'Mulch' : nmK(P.x)) : '…';
  const inhalt = P.s === 1 ? plSchritt1(c, P, d) : P.s === 2 ? plSchritt2(c, P, d) : plSchritt3(c, P, d);
  const S = [[1, 'Fläche', plOrt(P, c.b)], [2, 'Was', was], [3, 'Wann', P.s === 3 && P.a != null ? fmt(P.a) : '…']];
  return '<div class="plS" role="group" aria-label="Planen in drei Schritten">' + S.map(([n, t, v]) => '<button data-act="plGeh" data-s="' + n + '"' + (P.s === n ? ' aria-current="step"' : '') + (n === 3 && !(P.art === 'mass' ? P.m : P.x) ? ' disabled' : '') + '>' + n + ' ' + t + '<span>' + v + '</span></button>').join('') + '</div>' + inhalt;
};
// Handy: Was und Wann brauchen die ganze Leiste; bei der Fläche ist der Garten wieder zu sehen
const plOben = () => {
  const P = plS();
  if (mq.matches) { if (P.s > 1 && st.sheetMin !== SH_FULL) { P.halb = true; setSheet(SH_FULL); } else if (P.s === 1 && P.halb) { P.halb = false; setSheet(SH_HALF); } }
  refresh(true); $('#secPlant').scrollTop = 0;
};
ACT.plGeh = (el) => { const P = plS(); P.s = +el.dataset.s; P.info = null; if (P.s === 1) P.ab = null; plOben(); };
ACT.plWie = (el) => { const P = plS(); P.wie = el.dataset.w; P.ks = plFeld(cells[st.sel], P.wie); P.a = null; refresh(true); };
ACT.plCell = (el) => { const P = plS(), k = +el.dataset.k; st.sel = k; P.ks = plFeld(cells[k], P.wie); P.a = null; refresh(true); };
ACT.plArt = (el) => { const P = plS(); P.art = el.dataset.w; P.a = null; P.info = null; refresh(true); };
ACT.plX = (el) => { const P = plS(); P.x = el.dataset.ch; P.a = null; P.hk = null; refresh(true); };
ACT.plAlle = () => { const P = plS(); P.alle = !P.alle; refresh(true); };
ACT.plInfo = (el) => { const P = plS(); const x = el.dataset.i.split('|')[0]; if (P.s === 2 && P.x !== x) { ACT.plX({ dataset: { ch: x } }); P.info = null; } P.info = P.info === el.dataset.i ? null : el.dataset.i; refresh(true); };
ACT.plA = (el) => { plS().a = +el.dataset.a; refresh(true); };
ACT.plAbst = (el) => { plS().ed = el.dataset.v || null; refresh(true); };
ACT.plV = (el) => { const P = plS(); if (el.value) st.vpick[P.x] = el.value; else delete st.vpick[P.x]; refresh(true); };
ACT.plR = (el) => { plS().r = el.dataset.r; refresh(true); };
ACT.plM = (el) => { const P = plS(); P.m = el.dataset.m; P.art = 'mass'; P.a = null; P.r = 'einmal'; P.s = 3; plOben(); };
ACT.plGo = (el) => {
  const P = plS(), c = cells[st.sel], b = c.b, n = P.ks.length;
  if (P.art === 'mass') {
    const T = plTage(b, P), neu = CMD.termine(P.m, b.id, T); if (!neu) return;
    const m = P.m; Object.assign(P, { s: 1, m: null, a: null }); plOben(); undoToast(PLMASS[m].n + ' für ' + beetQ(b.id) + ' eingeplant: ' + (neu === 1 ? fmt(T[0]) : neu + ' Termine')); return;
  }
  const x = P.x, a = P.a, o = plOpt(P), ph = x === '.' ? null : mkPhase(x, a, o), folge = !!P.ab;
  if (!CMD.planen(P.ks, x, a, o)) return; if (folge) goal('folge');
  Object.assign(P, { x: null, a: null, ed: null, info: null, ab: null }); P.s = 1;
  if (el.dataset.n && ph) { P.s = 2; P.ab = Math.min(365, endOf(cells[st.sel].plan.find((p) => p.k === x && p.a === a) || ph) + 1); }
  plOben(); undoToast((x === '.' ? 'Mulch' : nmK(x)) + ' eingeplant: ' + (n === 1 ? '1 Feld' : n + ' Felder') + ' ab ' + fmt(a));
};
// Zeitleiste ziehen: Bild und Prognose laufen mit, der Rest folgt beim Loslassen
const plSetz = (v) => { const P = plS(), c = cells[st.sel], d = Math.floor(st.day); P.a = Math.max(d, Math.min(365, v)); return P.art === 'mass' ? null : plTag(P, c, d); };
$('#secPlant').addEventListener('input', (e) => { if (e.target.id !== 'plR') return; const t = plSetz(+e.target.value), P = plS(), w = $('#plWann'); e.target.setAttribute('aria-valuetext', fmt(P.a)); const z = document.querySelector('.plS [aria-current] span'); if (z) z.textContent = fmt(P.a); if (t && w) w.querySelector('.plT').outerHTML = plLeiste(cells[st.sel], P, t, Math.floor(st.day)); });
$('#secPlant').addEventListener('change', (e) => { if (e.target.id === 'plR') { plSetz(+e.target.value); refresh(true); } else if (e.target.id === 'plDatum') { const q = plVonIso(e.target.value); if (q != null) plSetz(q); refresh(true); } });
$('#secPlant').addEventListener('toggle', (e) => { const k = e.target.dataset && e.target.dataset.auf; if (k && st.pl) st.pl.auf[k] = e.target.open; }, true);
$('#secPlant').addEventListener('keydown', (e) => { const g = e.target.closest('[role=gridcell]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const k = g.dataset.k; ACT.plCell(g); const n = document.querySelector('.plG [data-k="' + k + '"]'); if (n) n.focus(); } });
// Über das Gitter wischen: alle Felder zwischen Anfang und Finger. Ein kurzer Tipp bleibt ein Klick.
{
  let von = null, S = null;
  const feld = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY), g = t && t.closest && t.closest('.plG [data-k]'); return g ? cells[+g.dataset.k] : null; };
  const zeig = () => document.querySelectorAll('.plG [data-k]').forEach((g) => g.setAttribute('aria-selected', String(S.includes(+g.dataset.k))));
  $('#secPlant').addEventListener('pointerdown', (e) => { const g = e.target.closest('.plG [data-k]'); von = g && e.isPrimary ? cells[+g.dataset.k] : null; S = null; if (g && g.releasePointerCapture && g.hasPointerCapture && g.hasPointerCapture(e.pointerId)) g.releasePointerCapture(e.pointerId); });
  addEventListener('pointermove', (e) => {
    if (!von) return; const z = feld(e); if (!z || z.b !== von.b || (z === von && !S)) return;
    const [i0, i1] = [von.i, z.i].sort((p, q) => p - q), [j0, j1] = [von.j, z.j].sort((p, q) => p - q);
    S = von.b.cells.filter((o) => o.i >= i0 && o.i <= i1 && o.j >= j0 && o.j <= j1).map((o) => o.k); zeig();
  });
  const aus = () => { const k = von && von.k, L = S; von = S = null; if (!L) return; const P = plS(); st.sel = k; P.wie = 'feld'; P.ks = L; P.a = null; refresh(true); };
  addEventListener('pointerup', aus); addEventListener('pointercancel', () => { von = S = null; });
}

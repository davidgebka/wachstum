// ---------- Obstbaum: Ansicht im Planungs- und im Cozy-Modus ----------
// Nur Darstellung und Knöpfe. Jede Wirkung läuft über CMD.tact, CMD.task und CMD.plantTree, wie bei den Beeten.
let tGrp = 1, tCut = null, tDel = false, tProjK = '', tProj = null, tShowProj = false, tGv = '', tGk = 'rind', tBv = '';
const treeSel = () => (st.tsel ? treeById(st.tsel) : null);
const treeSpot = (t) => { const g = treeGeoAt(t, st.day); return { x: t.x, z: t.z + Math.max(0.6, g.R * 0.8) }; };
const selectTree = (id) => {
  const t = treeById(id); if (!t) return;
  sheetNah();
  if (st.tsel !== id) { tGrp = 1; tCut = null; tDel = false; tShowProj = false; }
  st.tsel = id; if (st.roots) setMode('roots', false); st.lvl = 'garden'; setClose(false);
  const g = treeGeoAt(t, st.day);
  animTo({ tx: t.x, ty: Math.max(0.6, g.H * 0.5), tz: t.z, ppm: Math.min(vp.h * 0.5 / (g.H + 0.8), fitGarden() * 3), el: Math.max(14, Math.min(st.el, 38)) }, 650);
  if (isCozy()) walkTo(treeSpot(t).x, treeSpot(t).z, { x: t.x, z: t.z });
  drawWheel(); updWheel(); refresh(true);
};
ACT.tree = (el) => { objClose(); selectTree(el.dataset.tr); };
// Entwicklungsstand am Tag, aus derselben Rechnung wie Ertrag und Bild
const treeStage = (t, d) => {
  const r = TSIM[t.id]; if (!r) return '';
  const q = Math.floor(d), hw = r.grp.filter((g) => g.kg > 0.05), h0 = hw.length ? Math.min(...hw.map((g) => g.hw[0])) : 999, h1 = hw.length ? Math.max(...hw.map((g) => g.hw[1])) : 0;
  if (q < r.bb) return q < r.chillDay ? 'Winterruhe: die Knospen sammeln Kälte, genug ab etwa ' + fmt(r.chillDay) : 'Winterruhe: genug Kälte gesammelt, die Knospen warten auf Wärme';
  if (q < r.bloom - 2) { const s = 0.35 + 0.65 * (q - r.bb) / Math.max(1, r.bloom - r.bb); return (STAGEN.find(([v]) => s <= v) || STAGEN[4])[1]; }
  if (q <= r.bloom + 8) return 'Blüte' + (r.frost.some((f) => f[0] <= q && f[2] > 0.15) ? ', Frost hat Blüten getroffen' : '');
  if (q < r.bloom + 38) return 'Fruchtansatz: die jungen Früchte wachsen';
  if (q < r.bloom + 52) return 'Junifruchtfall: der Baum wirft ab, was er nicht ernähren kann';
  if (q < h0) return hw.length ? 'Früchte wachsen, Ernte ab ' + fmt(h0) : 'Triebe wachsen, dieses Jahr ohne Früchte';
  if (q <= h1) return 'Erntezeit bis ' + fmt(h1);
  if (r.leaf[q] > 0.9) return 'nach der Ernte: das Holz reift aus, die Knospen fürs nächste Jahr sind angelegt';
  if (r.leaf[q] > 0.02) return 'Herbstfärbung und Laubfall';
  return 'Winterruhe, das Laub ist gefallen';
};
// was den Ertrag bremst, als Anteile
const treeLoss = (t) => {
  const r = TSIM[t.id]; if (!r) return [];
  const w = (f) => r.grp.reduce((a, q) => a + q.sh * f(q), 0), out = [];
  const add = (n, v, ev) => { if (v > 0.02) out.push([n, v, ev]); };
  add('Blütenfrost', 1 - w((q) => q.surv), 'belegt');
  add('fehlender Pollenspender', 1 - w((q) => Math.min(1, q.pol / Math.max(0.01, r.pw || 1))), 'belegt');
  add('Bienenwetter in der Blüte', 1 - (r.pw || 1), 'plausibel');
  add('Schorf', w((q) => 0.45 * q.Sf), 'belegt');
  add(OBST[t.art].wick || 'Wickler', 0.8 * r.wick, 'plausibel');
  add('Blattläuse' + (r.ants > 20 ? ', von Ameisen gehütet' : ''), 0.35 * (r.lausM || 0), 'plausibel');
  add('Monilia', r.monF + w((q) => q.mon), 'plausibel');
  add('Trockenheit', 0.3 * (1 - r.wf), 'Modell');
  add('Sturm', r.sturm.reduce((a, q) => a + q.kg, 0) / Math.max(0.01, r.kg + r.sturm.concat(r.affe).reduce((a, q) => a + q.kg, 0)), 'plausibel');
  if (r.bruch) add('Ast gebrochen', r.bruch.kg / Math.max(0.01, r.kg + r.bruch.kg), 'plausibel');
  add('Makaken', r.affe.reduce((a, q) => a + q.kg, 0) / Math.max(0.01, r.kg + r.sturm.concat(r.affe).reduce((a, q) => a + q.kg, 0)), 'plausibel');
  add('Schatten in der Krone', 0.12 * (1 - r.lightIn), 'Modell');
  return out.sort((a, b) => b[1] - a[1]);
};
const budAvg = (G) => { const w = G.reduce((s, g, i) => s + grpW(g, i), 0) || 1; return G.reduce((s, g, i) => s + g.bud * grpW(g, i), 0) / w; };
const budWord = (b) => (b >= 0.9 ? 'viele' : b >= 0.55 ? 'mittel' : b >= 0.25 ? 'wenige' : 'kaum');
// Seitenansicht von Süden: Stamm, Astgruppen, Laub, Früchte, Wasserschosse; Astgruppen lassen sich antippen
const treeSVG = (t, d, sel) => {
  const r = TSIM[t.id], G = groupsAt(t, d), ul = ulOf(t.art, t.ul), sp = OBST[t.art], q = Math.max(1, Math.min(366, Math.floor(d)));
  const lf = r ? r.leaf[q] : 0, H = Math.max(ul.H, crownOf(G, ul.stem).H) + 0.4, W = 300, Hp = 190, s = Math.min((Hp - 24) / H, (W - 40) / (2 * ul.R + 0.4), 70), X = (x) => W / 2 + x * s, Y = (y) => Hp - 10 - y * s;
  const bloom = r && q >= r.bloom - 3 && q <= r.bloom + 7, crownC = bloom ? sp.blos : q > seas('laubHerbstVon') ? UIC.kroneHerbst : UIC.kroneGruen;
  let h = '<svg class="treeSvg" viewBox="0 0 ' + W + ' ' + Hp + '" role="group" aria-label="Seitenansicht von Süden">';
  h += '<rect x="0" y="' + (Hp - 10) + '" width="' + W + '" height="10" fill="' + UIC.wiese + '"/>';
  // Platz der Unterlage: so breit und hoch wird der Baum, wenn man ihn lässt
  h += '<rect x="' + X(-ul.R).toFixed(1) + '" y="' + Y(ul.H).toFixed(1) + '" width="' + (2 * ul.R * s).toFixed(1) + '" height="' + ((ul.H - ul.stem * 0.6) * s).toFixed(1) + '" rx="' + (ul.R * s * 0.6).toFixed(1) + '" fill="none" stroke="currentColor" stroke-opacity=".18" stroke-dasharray="4 4"/>';
  const rT = Math.min(0.16, 0.035 + 0.009 * t.s.age);
  h += '<rect x="' + X(-rT).toFixed(1) + '" y="' + Y(ul.stem).toFixed(1) + '" width="' + Math.max(3, 2 * rT * s).toFixed(1) + '" height="' + (ul.stem * s).toFixed(1) + '" fill="' + UIC.stamm + '"/>';
  const order = G.map((g, i) => i).sort((a, b) => -Math.cos(G[a].az * Math.PI / 180) * Math.sin(G[a].a * Math.PI / 180) * G[a].L - -Math.cos(G[b].az * Math.PI / 180) * Math.sin(G[b].a * Math.PI / 180) * G[b].L);
  let fr = 0; const nF = r ? Math.min(40, r.grp.reduce((a, g) => a + (q >= r.bloom + 25 && q <= g.hw[1] ? g.n : 0), 0)) : 0;
  order.forEach((i) => {
    const g = G[i]; if (g.L <= 0.03) return;
    const a = g.a * Math.PI / 180, az = g.az * Math.PI / 180, hx = Math.sin(a) * Math.sin(az), x1 = X(g.L * hx), y1 = Y(ul.stem + g.L * Math.cos(a)), x0 = X(0), y0 = Y(ul.stem), on = i === sel;
    const v = sortOf(t.art, g.v), other = g.v !== t.v;
    h += '<g class="tg' + (on ? ' on' : '') + '" data-act="tGrp" data-g="' + i + '" role="button" tabindex="0" aria-label="' + grpName(g, i) + (other ? ', Sorte ' + v.n : '') + '">';
    h += '<line x1="' + x0.toFixed(1) + '" y1="' + y0.toFixed(1) + '" x2="' + x1.toFixed(1) + '" y2="' + y1.toFixed(1) + '" stroke="transparent" stroke-width="22" stroke-linecap="round"/>';
    if (lf > 0.02 || bloom) [0.55, 0.98].forEach((f) => { const rr = (0.16 + 0.2 * Math.min(1.6, g.d)) * Math.min(1, 0.45 + g.L / 1.4) * s * (bloom ? 1 : 0.55 + 0.45 * lf); h += '<circle cx="' + (x0 + (x1 - x0) * f).toFixed(1) + '" cy="' + (y0 + (y1 - y0) * f).toFixed(1) + '" r="' + rr.toFixed(1) + '" fill="' + crownC + '" fill-opacity="' + (on ? 0.85 : 0.6) + '"/>'; });
    h += '<line x1="' + x0.toFixed(1) + '" y1="' + y0.toFixed(1) + '" x2="' + x1.toFixed(1) + '" y2="' + y1.toFixed(1) + '" stroke="' + (on ? 'var(--acc,' + UIC.akzent + ')' : UIC.astRuhe) + '" stroke-width="' + (on ? 5 : i === 0 ? 4.5 : i === 4 ? 2.5 : 3.5) + '" stroke-linecap="round"/>';
    for (let k = 0; k < Math.min(Math.round(g.ws), 5); k++) { const f = 0.3 + 0.13 * k, wx = x0 + (x1 - x0) * f, wy = y0 + (y1 - y0) * f; h += '<line x1="' + wx.toFixed(1) + '" y1="' + wy.toFixed(1) + '" x2="' + (wx + (k % 2 ? 2 : -2)).toFixed(1) + '" y2="' + (wy - 0.35 * s).toFixed(1) + '" stroke="' + UIC.baumTrieb + '" stroke-width="1.6"/>'; }
    const share = r ? Math.round(nF * r.grp[i].sh) : 0;
    for (let k = 0; k < share && fr < nF; k++, fr++) { const f = 0.45 + 0.5 * ((k * 37) % 11) / 11, off = ((k * 53) % 9 - 4) * 1.6; h += '<circle cx="' + (x0 + (x1 - x0) * f + off).toFixed(1) + '" cy="' + (y0 + (y1 - y0) * f + 5 + (k % 3) * 2).toFixed(1) + '" r="' + (t.art === 'kirsche' ? 1.8 : 2.6) + '" fill="' + sp.col + '"/>'; }
    if (other) h += '<text x="' + x1.toFixed(1) + '" y="' + (y1 - 6).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="800" fill="currentColor">' + esc(v.n) + '</text>';
    h += '</g>';
  });
  h += '<text x="6" y="14" font-size="10" font-weight="700" fill="currentColor" opacity=".55">von Süden · gestrichelt: Platz der Unterlage ' + esc(ul.n) + '</text></svg>';
  return h;
};
const pctD = (a, b) => { const x = Math.round((b - a) * 100); return (x > 0 ? '+' : x < 0 ? '−' : '±') + Math.abs(x); };
const m1t = (v) => v.toFixed(1).replace('.', ',');
const cutNote = (t, d) => {
  const w = !cutOk(t, 'verj', d), sm = !cutOk(t, 'inw', d);
  if (OBST[t.art].cut === 'ernte') return w ? 'Jetzt ist Schnittzeit, direkt nach der Ernte.' : cutOk(t, 'verj', d) + '.';
  return w ? 'Jetzt ist Winterschnitt: alle Schnitte gehen.' : sm ? 'Jetzt ist Sommerschnitt: Wasserschosse, Auslichten und Ableiten gehen, Verjüngen und starkes Einkürzen erst im Winter.' : cutOk(t, 'verj', d) + '.';
};
// Vorschau eines Schnitts: dieselbe Jahresrechnung mit dem zusätzlichen Eingriff
const cutPreview = (t, k, g, d) => {
  const p = treePreview(t, { t: 'cut', k, g, d }), why = treeCan('cut', t.id, { k, g }, d);
  let h = '<div class="act tprev"><p><b>' + CUTK[k][0] + (g >= 0 ? ' · ' + grpName(groupsAt(t, d)[g], g) : '') + '</b><br>' + CUTK[k][1] + '.</p></div><div class="grid4">';
  h += '<div class="m"><span>Ernte dieses Jahr</span><b>' + kg(p.kg[0]) + ' → ' + kg(p.kg[1]) + ' kg</b></div>';
  h += '<div class="m"><span>Blütenknospen nächstes Jahr</span><b>' + budWord(p.bud[0]) + ' → ' + budWord(p.bud[1]) + '</b></div>';
  h += '<div class="m"><span>Wasserschosse im Herbst</span><b>' + Math.round(p.ws[0]) + ' → ' + Math.round(p.ws[1]) + '</b></div>';
  h += '<div class="m"><span>Licht in der Krone</span><b>' + pct(p.li[0]) + ' → ' + pct(p.li[1]) + '</b></div>';
  h += '<div class="m"><span>Kronenradius im Herbst</span><b>' + m1t(p.R[0]) + ' → ' + m1t(p.R[1]) + ' m</b></div>';
  h += '<div class="m"><span>Fruchtgröße</span><b>' + pctD(p.mf[0], p.mf[1]) + ' %</b></div></div>';
  h += why ? '<div class="note">' + esc(why) + '.</div>' : '';
  h += '<div class="btnrow"><button class="btn ghost" data-act="tCutX">Abbrechen</button><button class="btn" data-act="tCutDo"' + (why ? ' disabled' : '') + '>Jetzt schneiden</button></div>';
  return h + '<div class="note">Vorschau mit demselben Modell und Wetter wie die Ernteprognose.' + ok('Modell') + '</div>';
};
const TACTN = { cut: 'Schnitt', thin: 'Ausgedünnt', waterT: 'Gegossen (100 l)', fleeceT: VLIES + ' über der Blüte', band: 'Wellpappgürtel angelegt', fall: 'Fallobst gesammelt', rake: 'Laub gerecht', mumien: 'Fruchtmumien entfernt', graft: 'Veredelt', reiser: 'Edelreiser geschnitten', monilia: 'Monilia-Triebe geschnitten', disc: 'Baumscheibe freigehalten', mulchT: 'Baumscheibe gemulcht', netT: 'Netz über die Krone', leim: 'Leimring angelegt', stuetz: 'Äste gestützt', sturmobst: 'Obst nach dem Sturm gesammelt' };
const TCARE = [['thin', 'Früchte ausdünnen', UIC.stimmungSchwer], ['waterT', 'Gießen, 100 l', UIC.wasser], ['fleeceT', VLIES + ' über die Blüte', UIC.vlies], ['band', 'Wellpappgürtel (gegen Raupen)', UIC.wellpappe], ['fall', 'Fallobst sammeln', UIC.erde], ['rake', 'Laub rechen', UIC.laub], ['mumien', 'Fruchtmumien holen', UIC.mumien], ['monilia', 'Monilia-Triebe schneiden', UIC.erde], ['disc', 'Baumscheibe freihalten', UIC.scheibe], ['mulchT', 'Baumscheibe mulchen', UIC.mulch], ['netT', wildArt() && wildArt().obst ? 'Netz über die Krone' : 'Netz gegen Stare', UIC.netz], ['stuetz', 'Äste stützen', UIC.erde], ['sturmobst', 'Sturmobst aufsammeln', UIC.erde], ['leim', 'Leimring gegen Ameisen', UIC.leim]];
const tactLine = (e, t) => TACTN[e.t] + (e.t === 'cut' ? ': ' + CUTK[e.k][0] + (e.g >= 0 && t ? ' (' + grpName(t.s.G[e.g] || {}, e.g) + ')' : '') : e.t === 'graft' ? ': ' + GRAFTM[e.k][0] + ' mit ‚' + sortOf(sortArt(e.v), e.v).n + '‘' + (t ? ' auf ' + grpName(t.s.G[e.g] || {}, e.g) : '') : e.t === 'reiser' ? ': ‚' + sortOf(sortArt(e.v), e.v).n + '‘' + (e.tr === 'boerse' ? ' von der Reiserbörse' : '') : '');
// ---------- Planungsmodus ----------
const renderTree = (t, d) => {
  const r = TSIM[t.id], sp = OBST[t.art], v = sortOf(t.art, t.v), ul = ulOf(t.art, t.ul), G = groupsAt(t, d), geo = treeGeoAt(t, d);
  if (tGrp >= G.length || G[tGrp].L <= 0.03) tGrp = G.findIndex((g) => g.L > 0.03);
  let h = '<div class="kicker">' + sp.baum + ' · ' + t.s.age + ' Jahre · Unterlage ' + esc(ul.n) + '</div><h2>' + esc(treeName(t)) + '</h2>';
  h += '<p class="tstage">' + esc(treeStage(t, d)) + '</p><div class="btnrow"><button class="btn ghost" data-act="treeMove" data-id="' + t.id + '">Verschieben</button></div>';
  if (!r) return h;
  const hk = r.grp.reduce((a, q) => a + q.kg * cl01((d - q.hw[0]) / Math.max(1, q.hw[1] - q.hw[0])), 0);
  h += '<div class="grid4"><div class="m"><span>Ernte ' + jahrT(st.year) + (isFut(d) || d < Math.max(...r.grp.map((q) => q.hw[1])) ? ' (erwartet)' : '') + '</span><b>' + kg(r.kg) + ' kg</b></div>'
    + '<div class="m"><span>davon bis ' + fmt(d) + '</span><b>' + kg(hk || 0) + ' kg</b></div>'
    + '<div class="m"><span>Höhe · Krone</span><b>' + m1t(geo.H) + ' · ' + m1t(2 * geo.R) + ' m</b></div>'
    + '<div class="m"><span>Licht in der Krone</span><b>' + pct(r.lightIn) + '</b></div>'
    + '<div class="m"><span>Blütenknospen fürs nächste Jahr</span><b>' + budWord(budAvg(r.end.G)) + '</b></div>'
    + '<div class="m"><span>Wasser im Wurzelraum</span><b>' + (r.leaf[Math.floor(d)] > 0.02 ? pct(r.ws[Math.floor(d)]) : 'Winterruhe') + '</b></div></div>';
  const loss = treeLoss(t);
  h += '<div class="note">Blüte am ' + fmt(r.bloom) + (r.bloom - sp.bloom >= 4 ? ', später als im Mittel' : r.bloom - sp.bloom <= -4 ? ', früher als im Mittel' : '') + '. ' + (loss.length ? 'Was den Ertrag bremst: ' + loss.slice(0, 4).map(([n, x, e]) => n + ' −' + Math.round(x * 100) + ' %').join(', ') + '.' : 'Nichts bremst den Ertrag nennenswert.') + ok('plausibel') + '</div>';
  // Seitenansicht und Astgruppe
  h += '<h3>Krone</h3>' + treeSVG(t, d, tGrp);
  const g = G[tGrp];
  if (g) h += '<div class="note"><b>' + grpName(g, tGrp) + '</b>: ' + m1t(g.L) + ' m lang, ' + Math.round(g.a) + '° aus der Senkrechten, Fruchtholz ' + Math.round(g.fw) + ' Jahre, ' + (g.d > 1.05 ? 'dicht' : g.d > 0.7 ? 'locker' : 'licht') + (Math.round(g.ws) ? ', ' + Math.round(g.ws) + ' Wasserschoss' + (Math.round(g.ws) > 1 ? 'e' : '') : '') + ', Sorte ‚' + esc(sortOf(t.art, g.v).n) + '‘. Blütenknospen: ' + budWord(g.bud) + '.</div>';
  // Schnitt
  const sug = pruneSuggest(t, d);
  h += '<h3>Schnitt</h3><div class="btnrow"><button class="btn" data-act="schnitt">Baum schneiden</button></div>';
  if (sug.length) h += '<ul class="tasks tsug">' + sug.slice(0, 5).map(([k, gi, why]) => '<li><span style="flex:1">' + esc(why) + '</span><button class="mini" data-act="tCut" data-k="' + k + '" data-g="' + gi + '">' + CUTK[k][0] + '</button></li>').join('') + '</ul>';
  else h += '<div class="note">Der Baum braucht gerade keinen Schnitt.</div>';
  if (tCut) h += cutPreview(t, tCut.k, tCut.g, d);
  else h += '<div class="tcuts">' + Object.keys(CUTK).map((k) => { const gi = k === 'ws' ? -1 : k === 'comp' ? 4 : tGrp; return '<button class="mini" data-act="tCut" data-k="' + k + '" data-g="' + gi + '" title="' + esc(CUTK[k][1]) + '">' + CUTK[k][0] + '</button>'; }).join('') + '</div><div class="note">' + esc(cutNote(t, d)) + ' Einen Schnitt antippen zeigt erst die Wirkung, dann schneidest du.</div>';
  // Pflege
  const care = TCARE.filter(([k]) => !treeCan(k, t.id, {}, Math.floor(d)) || hasTact(k, t.id, Math.floor(d)));
  h += '<h3>Pflege</h3>' + (care.length ? '<div class="czActs">' + care.map(([k, n, col]) => { const on = hasTact(k, t.id, Math.floor(d)); return '<button class="czAct" data-act="tAct" data-t="' + k + '"' + (on ? ' aria-pressed="true"' : '') + ' style="--c:' + col + '">' + (on ? '✓ ' : '') + n + '</button>'; }).join('') + '</div>' : '<div class="note">Gerade gibt es am Baum nichts zu tun außer Schauen.</div>');
  // Bestäubung
  h += '<h3>Bestäubung</h3>' + pollBox(t, r);
  // Veredeln und Reiser
  h += '<h3>Veredeln</h3>' + graftBox(t, d, G);
  // Zukunft
  h += '<h3>Die nächsten zehn Jahre</h3>' + (tShowProj ? projBox(t) : '<div class="btnrow"><button class="btn ghost" data-act="tProj">Wachstum und Ertrag vorausrechnen</button></div>');
  // Eingriffe dieses Jahr
  const ev = TACTS.filter((e) => e.y === st.year && (e.tr === t.id || (e.tr === 'boerse' && sortArt(e.v) === t.art))).sort((a, b) => a.d - b.d);
  if (ev.length) h += '<h3>Eingriffe ' + jahrT(st.year) + '</h3><ul class="tasks">' + ev.map((e) => '<li><span style="flex:1">' + fmt(e.d) + ': ' + esc(tactLine(e, t)) + '</span><button class="omX" data-act="tUn" data-t="' + e.t + '" data-tr="' + e.tr + '" data-d="' + e.d + '" data-g="' + (e.g == null ? '' : e.g) + '" data-k="' + (e.k || '') + '" data-v="' + (e.v || '') + '" aria-label="Zurücknehmen">×</button></li>').join('') + '</ul>';
  h += '<h3>Sorte und Unterlage</h3><div class="note"><b>' + esc(v.n) + '</b>: ' + esc(v.note) + (v.lager ? ' Lager: ' + esc(v.lager) + '.' : '') + '<br><b>' + esc(ul.n) + '</b>: ' + esc(ul.note) + ' Erste Früchte nach etwa ' + ul.ff + ' Jahren.' + ok('Überlieferung') + '</div>';
  h += '<div class="btnrow"><button class="btn ghost" data-act="garden">‹ Garten</button><button class="btn weg" data-act="tDel">' + (tDel ? 'Wirklich fällen?' : 'Baum fällen') + '</button></div>';
  return h;
};
const pollBox = (t, r) => {
  const sp = OBST[t.art], v = sortOf(t.art, t.v), dn = [...new Set([].concat(...r.donor))].map((x) => sortOf(t.art, x).n);
  let h = '<div class="note">‚' + esc(v.n) + '‘ ist ' + (v.sf >= 1 ? 'selbstfruchtbar' : v.sf >= 0.4 ? 'teilweise selbstfruchtbar' : 'selbstunfruchtbar') + (v.pl === 3 ? ' und triploid: ihr Pollen taugt nicht, sie braucht zwei andere Sorten in der Nähe' : '') + '. ';
  if (v.sf < 1) h += dn.length ? 'Pollenspender im Garten: ' + dn.map(esc).join(', ') + '. ' : 'Im Garten blüht keine passende Sorte zur selben Zeit; die Bienen bringen Pollen aus Nachbargärten mit, etwa ' + pct(sp.neigh) + ' Ansatz. ';
  h += 'In der Blüte waren ' + (r.fly || 0) + ' von ' + (r.bloomDays || 0) + ' Tagen gutes Flugwetter für Bienen (ab ' + (GARD.hotel ? '11 °C mit Mauerbienen' : '13 °C') + ').' + ok('belegt') + '</div>';
  if (!GARD.hotel && gabEs('hotel')) h += '<div class="btnrow"><button class="btn ghost" data-act="tStruct" data-k="hotel">Nisthilfe für Mauerbienen aufhängen</button></div>';
  if (!GARD.nest && GIBT.nest && sp.wick) { const voll = GARD.build && bqList().length >= BQUEUE_MAX; h += '<div class="btnrow"><button class="btn ghost" data-act="tStruct" data-k="nest"' + (voll ? ' disabled' : '') + '>' + bauKnopf('Nistkasten für ' + rolePl('laus') + ' ' + (GARD.ups && GARD.ups.bench ? 'an der Werkbank bauen' : 'aufhängen')) + '</button></div>' + (voll ? '<p class="sperr">' + esc(bauGrund()) + '</p>' : ''); }
  return h;
};
const graftBox = (t, d, G) => {
  const q = Math.floor(d), sorts = OSORT[t.art], sc = scionsFor(st.year, q), r = TSIM[t.id], gs = G[tGrp];
  if (!tGv || !sorts.some((x) => x.id === tGv)) tGv = (sorts.find((x) => !t.s.G.some((g) => g.v === x.id)) || sorts[0]).id;
  let h = '';
  (r.graft || []).forEach((x) => { h += '<div class="note">' + fmt(x.d) + ': ' + GRAFTM[x.k][0] + ' mit ‚' + esc(sortOf(t.art, x.v).n) + '‘ auf ' + grpName(t.s.G[x.g], x.g) + ' · ' + (q < x.show ? 'ob es anwächst, zeigt sich ab ' + fmt(x.show) : x.ok ? 'angewachsen' + (x.k === 'oku' ? ', das Auge treibt im Frühjahr' : '') : 'nicht angewachsen. Nächstes Jahr wieder versuchen') + '</div>'; });
  h += '<div class="tgf"><label class="fld"><span>Sorte</span><select data-act="tGv">' + sorts.map((x) => '<option value="' + x.id + '"' + (x.id === tGv ? ' selected' : '') + '>' + esc(x.n) + (sc[x.id] === 'winter' ? ' · Reiser liegen bereit' : gardenSorts()[x.id] ? ' · im Garten' : '') + '</option>').join('') + '</select></label>';
  h += '<label class="fld"><span>Methode</span><select data-act="tGk">' + Object.keys(GRAFTM).map((k) => '<option value="' + k + '"' + (k === tGk ? ' selected' : '') + '>' + GRAFTM[k][0] + '</option>').join('') + '</select></label></div>';
  let why = treeCan('graft', t.id, { g: tGrp, v: tGv, k: tGk }, q); const gw = graftWin(tGk, r.bb); if (why === GRAFTM[tGk][0] + ': ' + GRAFTM[tGk][2]) why = 'Jetzt nicht: ' + GRAFTM[tGk][0] + ' geht dieses Jahr vom ' + fmt(gw[0]) + ' bis ' + fmt(gw[1]);
  h += '<div class="note">Auf ' + (gs ? grpName(gs, tGrp) : 'den gewählten Ast') + ' (im Bild antippen). ' + esc(GRAFTM[tGk][2]) + '. Wächst in etwa ' + Math.round(GRAFTM[tGk][1] * 100) + ' % der Fälle an.' + ok('belegt') + (why ? '<br><b>' + esc(why) + '.</b>' : '') + '</div>';
  h += '<div class="btnrow"><button class="btn ghost" data-act="tGraft"' + (why ? ' disabled' : '') + '>Veredeln</button></div>';
  // Edelreiser: vom eigenen Baum oder von der Reiserbörse
  const own = [...new Set(t.s.G.filter((g) => g.L > 0.2).map((g) => g.v))];
  if (!tBv || !sorts.some((x) => x.id === tBv)) tBv = (sorts.find((x) => !own.includes(x.id)) || sorts[0]).id;
  const wOwn = treeCan('reiser', t.id, { v: own[0] }, q), wB = treeCan('reiser', 'boerse', { v: tBv }, q);
  h += '<div class="note">Edelreiser schneidet man im Winter von einjährigen Trieben und lagert sie kühl und feucht bis zum Veredeln. Okulieren geht im Sommer mit frischen Trieben aus dem Garten.</div>';
  h += '<div class="btnrow">' + own.map((x) => '<button class="btn ghost" data-act="tReiser" data-v="' + x + '"' + (wOwn || sc[x] ? ' disabled' : '') + '>Reiser von ‚' + esc(sortOf(t.art, x).n) + '‘ schneiden</button>').join('') + '</div>';
  h += '<div class="tgf"><label class="fld"><span>Reiserbörse</span><select data-act="tBv">' + sorts.map((x) => '<option value="' + x.id + '"' + (x.id === tBv ? ' selected' : '') + '>' + esc(x.n) + (x.pl === 3 ? ' (triploid)' : '') + '</option>').join('') + '</select></label><button class="btn ghost" data-act="tBoerse"' + (wB || sc[tBv] ? ' disabled' : '') + '>Reiser holen</button></div>';
  if (wB && wOwn) h += '<div class="note">' + esc(wB) + '.</div>';
  return h;
};
const projBox = (t) => {
  const key = JSON.stringify([t.id, t.s, t.art, t.v, t.ul, st.year, GARD.loc]);
  if (key !== tProjK) { tProjK = key; tProj = [treeProject(t, 10, false), treeProject(t, 10, true)]; }
  const [a, b] = tProj, W = 300, H = 120, mk = Math.max(1, ...a.map((x) => x.kg), ...b.map((x) => x.kg)), X = (i) => 26 + i * (W - 36) / 9, Y = (v) => 12 + (1 - v / mk) * (H - 34);
  const line = (p, col, dash) => '<polyline fill="none" stroke="' + col + '" stroke-width="2.4"' + (dash ? ' stroke-dasharray="5 4"' : '') + ' points="' + p.map((x, i) => X(i).toFixed(1) + ',' + Y(x.kg).toFixed(1)).join(' ') + '"/>';
  let h = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="treeSvg" role="img" aria-label="Ertrag der nächsten zehn Jahre">' + line(a, UIC.ertragOhne, true) + line(b, UIC.ertragMit);
  a.forEach((x, i) => { if (i % 3 === 0) h += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="9" fill="currentColor" opacity=".6">' + jahrZ(x.y) + '</text>'; });
  h += '<text x="4" y="' + (Y(mk) + 4).toFixed(1) + '" font-size="9" fill="currentColor" opacity=".6">' + kg(mk) + ' kg</text></svg>';
  const sum = (p) => p.reduce((s, x) => s + x.kg, 0);
  h += '<div class="note"><b style="color:' + UIC.ertragMit + '">Mit Erhaltungsschnitt und Ausdünnen</b>: ' + kg(sum(b)) + ' kg in zehn Jahren, nach zehn Jahren ' + m1t(b[9].H) + ' m hoch. <b style="color:' + UIC.ertragOhne + '">Ohne Schnitt</b>: ' + kg(sum(a)) + ' kg, ' + m1t(a[9].H) + ' m hoch, die Krone verdichtet und trägt im Wechsel. Wetter aus dem Klimamodell.' + ok('Modell') + '</div>';
  return h;
};
ACT.tGrp = (el) => { tGrp = +el.dataset.g; if (tCut && tCut.k !== 'ws' && tCut.k !== 'comp') tCut.g = tGrp; renderPanel(); };
ACT.tCut = (el) => { tCut = { k: el.dataset.k, g: +el.dataset.g }; if (tCut.g >= 0) tGrp = tCut.g; renderPanel(); };
ACT.tCutX = () => { tCut = null; renderPanel(); };
ACT.tCutDo = () => { const t = treeSel(); if (!t || !tCut) return; const c = tCut; if (CMD.tact('cut', t.id, { g: c.g, k: c.k })) { tCut = null; figDo(treeSpot(t), 'kneel', TLINE.cut, null, 'Tcut'); toast(CUTK[c.k][0] + ': erledigt'); } };
ACT.tAct = (el) => { const t = treeSel(), k = el.dataset.t; if (!t || el.getAttribute('aria-pressed') === 'true') return; const run = () => { if (CMD.tact(k, t.id, {})) figDo(treeSpot(t), POSE[k === 'waterT' ? 'water' : 'kneel'], TLINE[k], null, 'T' + k); }; if (k === 'thin' && isCozy() && typeof forkDialog === 'function') forkDialog('thin', run, () => toast('Die Früchte bleiben dran — mehr Gewicht, etwas kleiner.')); else run(); };
ACT.tUn = (el) => CMD.untact(el.dataset.t, el.dataset.tr, +el.dataset.d, el.dataset.g === '' ? null : +el.dataset.g, el.dataset.k || null, el.dataset.v || null);
ACT.tStruct = (el) => { if (el.dataset.k === 'nest' && GARD.ups && GARD.ups.bench) { CMD.craft('nest'); toast('An der Werkbank entsteht ein Nistkasten: zwei Tage, dann hängt er am Baum.'); renderPanel(); return; } CMD.structure(el.dataset.k); };
ACT.tGv = (el) => { tGv = el.value; renderPanel(); };
ACT.tGk = (el) => { tGk = el.value; renderPanel(); };
ACT.tBv = (el) => { tBv = el.value; renderPanel(); };
ACT.tGraft = () => { const t = treeSel(); if (t && CMD.tact('graft', t.id, { g: tGrp, v: tGv, k: tGk })) { figDo(treeSpot(t), 'kneel', TLINE.graft); toast('Veredelt: ' + sortOf(t.art, tGv).n); } };
ACT.tReiser = (el) => { const t = treeSel(); if (t && CMD.tact('reiser', t.id, { v: el.dataset.v })) toast('Edelreiser liegen kühl im Keller'); };
ACT.tBoerse = () => { const t = treeSel(); if (t && CMD.tact('reiser', 'boerse', { v: tBv })) toast('Reiser von der Börse: ' + sortOf(t.art, tBv).n); };
ACT.tProj = () => { tShowProj = true; renderPanel(); };
ACT.tRinde = () => { const t = treeSel(); if (!t || typeof CMD.rinde !== 'function') return; CMD.rinde(t.id, true); figDo(treeSpot(t), 'kneel', sayV('nt_bau'), heart, 'nrinde'); toast('Latten um den Stamm: Hier knabbert keiner mehr.'); renderPanel(); };
ACT.tDel = () => { const t = treeSel(); if (!t) return; if (!tDel) { tDel = true; renderPanel(); return; } tDel = false; CMD.removeTree(t.id); goGarden(); };
// Zeilen im Gartenpanel
const treeRows = (d) => GARD.trees.map((t) => { const r = TSIM[t.id]; return '<button class="bedRow" data-act="tree" data-tr="' + t.id + '"><b>' + esc(treeName(t)) + '</b><span class="crops"><span><i style="background:' + OBST[t.art].col + '"></i>' + esc(treeStage(t, d)) + '</span></span><span class="yl">' + (r ? 'Ernte ' + jahrT(st.year) + ' ' + kg(r.kg) + ' kg' + (r.kg > 0.1 ? ', ab ' + fmt(Math.min(...r.grp.map((q) => q.hw[0]))) : '') : '') + '</span></button>'; }).join('');
// ---------- Garten bearbeiten: Bäume pflanzen und roden ----------
let pArt = 'apfel', pV = '', pUl = '';
const freeTreeSpot = () => {
  const L = GARD.lawn; let best = null, bs = -1;
  for (let x = -L.w / 2 + 0.8; x <= L.w / 2 - 0.8; x += 0.25) for (let z = -0.2 - L.d / 2 + 0.8; z <= -0.2 + L.d / 2 - 0.8; z += 0.25) {
    if (GARD.beds.some((b) => Math.abs(b.x - x) < b.nx * CELL / 2 + 0.5 && Math.abs(b.z - z) < b.nz * CELL / 2 + 0.5)) continue;
    if ((nearShed(x, z, 0.9) || tankNah(x, z, 0.5)) || [GARD.heap, GARD.heap2].some((h) => h && Math.hypot(x - h.x, z - h.z) < 1)) continue;
    const dt = Math.min(4, ...GARD.trees.map((t) => Math.hypot(x - t.x, z - t.z))), sc = dt - 0.15 * Math.abs(z + (LAT < 0 ? -1 : 1) * L.d / 2); // lieber auf der Seite ohne Sonne (Norden, auf der Südhalbkugel Süden), dann beschattet er weniger
    if (dt >= 1.2 && sc > bs) { bs = sc; best = { x: Math.round(x * 20) / 20, z: Math.round(z * 20) / 20 }; }
  }
  return best;
};
const treeEditor = () => {
  let h = '<h3>Obstbäume</h3>';
  h += GARD.trees.length ? GARD.trees.map((t) => '<div class="stp"><span>' + esc(treeName(t)) + ' · ' + esc(ulOf(t.art, t.ul).n) + '</span><button class="omX" data-act="delTree" data-id="' + t.id + '" aria-label="' + esc(treeName(t)) + ' roden">×</button></div>').join('') : '<div class="note">Noch kein Obstbaum.</div>';
  const spot = freeTreeSpot();
  h += '<div class="btnrow"><button class="btn ghost" data-act="addTree"' + (GARD.trees.length >= 6 || !spot ? ' disabled' : '') + '>' + (spot ? 'Baum pflanzen' : 'Kein Platz mehr frei') + '</button></div>';
  return h;
};
ACT.delTree = (el) => CMD.removeTree(el.dataset.id);
// ---------- Cozy-Modus ----------
const TLINE = lineSet('T', ['cut', 'thin', 'waterT', 'fleeceT', 'band', 'fall', 'rake', 'mumien', 'monilia', 'graft', 'reiser', 'disc', 'mulchT', 'netT', 'leim', 'stuetz', 'sturmobst']);
const treeMood = (t, d) => {
  const r = TSIM[t.id]; if (!r) return { k: 'rest', why: '' };
  const q = Math.floor(d), dd = dI(q), lf = r.leaf[q];
  if (q < r.bb || (q > seas('laubHerbstVon') && lf < 0.3)) return { k: 'rest', why: treeStage(t, d) };
  if (q <= r.bloom + 10 && WX.tmin[dd] < -1.5) return { k: 'cold', why: 'Nachtfrost ' + Math.round(WX.tmin[dd]).toString().replace('-', '−') + ' °C in der Blüte' };
  if (q >= r.bloom - 3 && q <= r.bloom + 7) return { k: 'bloom', why: 'blüht' + (r.fly != null ? '' : ', die Bienen fliegen bei Sonne') };
  if (r.ws[q] < 0.5 && lf > 0.3) return { k: 'dry', why: 'der Wurzelraum ist zu ' + pct(1 - r.ws[q]) + ' ausgetrocknet' };
  if (!OBST[t.art].wild && r.thinned == null && q >= r.bloom + 38 && q <= r.bloom + 62 && r.grp.some((g) => g.F > 0.95)) return { k: 'heavy', why: 'hängt voller Früchte; ausdünnen macht sie größer' };
  if (r.scab[q] > 0.15 && OBST[t.art].scab) return { k: 'sick', why: OBST[t.art].scab + ' auf ' + pct(r.scab[q]) + ' der Blätter' };
  if (r.grp.some((g) => g.kg > 0.2 && q >= g.hw[0] && q <= g.hw[1])) return { k: 'ripe', why: 'Früchte sind reif' };
  if (r.lightIn < 0.55 || pruneSuggest(t, d).some(([k]) => k === 'comp' || k === 'inw')) return { k: 'dense', why: 'die Krone ist dicht, nur ' + pct(r.lightIn) + ' Licht innen' };
  return { k: 'ok', why: treeStage(t, d) };
};
const czTreeCards = (d) => (GARD.trees.length ? '<h3>Obstbäume</h3><div class="czBeds">' + GARD.trees.map((t) => { const m = treeMood(t, d); return '<button class="czBed" data-act="tree" data-tr="' + t.id + '"><b>' + esc(treeShort(t)) + '</b><span>' + esc(sortOf(t.art, t.v).n) + '</span><i>' + moodSVG(m.k, 22) + '<em>' + MOODS[m.k][0] + '</em></i></button>'; }).join('') + '</div>' : '');
// Schorf: was es ist, was heute geht und was erst später hilft (die Handgriffe selbst stehen darunter als Knöpfe)
const scabNote = (t, d, geht) => {
  const r = TSIM[t.id], sp = OBST[t.art], best = OSORT[t.art].filter((s) => s.sc <= 0.2 && s.id !== t.v)[0], hark = seas('harkeVon');
  return '<div class="note scabNote"><b>' + sp.scab + ' auf ' + pct(r.scab[Math.floor(d)]) + ' der Blätter.</b> Der Pilz schwächt den Baum, bringt ihn aber nicht um. Befallene Blätter werden nicht mehr gesund. '
    + (geht ? 'Was heute geht, steht unter diesem Hinweis. ' : 'Heute kannst du nichts dagegen tun. ')
    + (d < hark ? 'Ab dem ' + fmt(hark) + ' das Laub zusammenrechen: Darin überwintern die Sporen. Die Aufgabe kommt dann von selbst. ' : '')
    + 'Eine lichte Krone trocknet nach Regen schneller ab, deshalb hilft der Schnitt im Winter.'
    + (best ? ' Auf Dauer hilft eine widerstandsfähige Sorte wie ‚' + esc(best.n) + '‘.</div><div class="btnrow"><button class="btn ghost" data-act="czResist" data-art="' + t.art + '" data-v="' + best.id + '">Widerstandsfähige Sorte pflanzen</button></div>' : '</div>');
};
ACT.czResist = (el) => { pArt = el.dataset.art; pV = el.dataset.v; pUl = ''; treeChoose(); };
const czTree = (t, d) => {
  const r = TSIM[t.id], m = treeMood(t, d), q = Math.floor(d), sp = OBST[t.art];
  let h = czHead(d) + '<div class="czBack"><button class="btn ghost" data-act="garden">‹ Garten</button><b>' + esc(treeName(t)) + '</b><button class="btn ghost" data-act="treeMove" data-id="' + t.id + '">Verschieben</button></div>';
  const stars = r ? starsN(r.capKg > 0 ? Math.min(1, r.kg / (0.7 * r.capKg)) : 0) : -1;
  h += '<div class="czPlant">' + moodSVG(m.k, 54) + '<div><b>' + esc(treeShort(t)) + '</b><span class="czMood" style="color:' + MOODS[m.k][1] + '">' + MOODS[m.k][0] + '</span>' + (t.s.age + 1 >= ulOf(t.art, t.ul).ff ? starSVG(stars) : '') + '<span class="czSt">' + esc(treeStage(t, d)) + '</span>' + (st.lupe ? '<small>' + esc(m.why) + (r ? ' · Ernte ' + kg(r.kg) + ' kg' : '') + '</small>' : '') + '</div></div>';
  // Pflege: dieselben Prüfungen wie im Planungsmodus, nur was heute geht
  const btn = (act, txt, col, on, data) => '<button class="czAct" data-act="' + act + '"' + (data || '') + (on ? ' aria-pressed="true"' : '') + ' style="--c:' + col + '">' + txt + '</button>';
  let acts = pruneSuggest(t, q).some(([k, g]) => k !== 'bind' && !treeCan('cut', t.id, { k, g }, q)) ? btn('schnitt', 'Selbst schneiden', UIC.ertragMit, false) : '';
  pruneSuggest(t, q).filter(([k, g]) => !treeCan('cut', t.id, { k, g }, q)).filter(([k], i, a) => a.findIndex((x) => x[0] === k) === i).slice(0, 3).forEach(([k, g]) => { acts += btn('czTCut', CUTK[k][0], UIC.ertragMit, false, ' data-k="' + k + '" data-g="' + g + '"'); });
  TCARE.forEach(([k, n, col]) => { const on = hasTact(k, t.id, q); if (on || !treeCan(k, t.id, {}, q)) acts += btn('tAct', on ? '✓ ' + n : n, col, on, ' data-t="' + k + '"'); });
  const sc = scionsFor(st.year, q), sv = Object.keys(sc).find((v) => sc[v] === 'winter' && sortArt(v) === t.art && !t.s.G.some((g) => g.v === v));
  if (sv) { const G3 = groupsAt(t, q), gi = [1, 2, 3].filter((i) => G3[i].L >= 0.2).sort((a, b) => G3[b].fw - G3[a].fw)[0]; if (gi != null && !treeCan('graft', t.id, { g: gi, v: sv, k: 'rind' }, q)) acts += btn('czTGraft', '‚' + sortOf(t.art, sv).n + '‘ aufpfropfen', UIC.astRuhe, false, ' data-g="' + gi + '" data-v="' + sv + '"'); }
  if (!GARD.hotel && gabEs('hotel') && sp.neigh < 1) acts += btn('tStruct', 'Nisthilfe für Mauerbienen aufhängen', UIC.hotel, false, ' data-k="hotel"');
  if (m.k === 'sick') h += scabNote(t, q, !!acts);
  h += acts ? '<div class="czActs">' + acts + '</div>' : m.k === 'sick' ? '' : '<div class="czCalm">' + moodSVG('ok', 34) + '<p>Der Baum braucht gerade nichts.</p></div>';
  h += treeSVG(t, d, -1);
  if (r && r.graft.length) h += r.graft.map((x) => '<div class="note">' + esc(sortOf(t.art, x.v).n) + ': ' + (q < x.show ? 'wartet, ob das Reis anwächst' : x.ok ? 'angewachsen!' : 'leider nicht angewachsen') + '</div>').join('');
  if (st.lupe && r) { const loss = treeLoss(t); if (loss.length) h += '<div class="note">Was den Ertrag bremst: ' + loss.slice(0, 3).map(([n, x]) => n + ' −' + Math.round(x * 100) + ' %').join(', ') + '</div>'; }
  return h;
};
ACT.czTCut = (el) => { const t = treeSel(), k = el.dataset.k; if (t && CMD.tact('cut', t.id, { g: +el.dataset.g, k })) figDo(treeSpot(t), 'kneel', TLINE.cut, null, 'Tcut'); };
ACT.czTGraft = (el) => { const t = treeSel(); if (t && CMD.tact('graft', t.id, { g: +el.dataset.g, v: el.dataset.v, k: 'rind' })) figDo(treeSpot(t), 'kneel', TLINE.graft); };
// Reiserbank im Dialog der Samentüten
const reiserBank = () => {
  const ks = Object.keys(st.reiser || {}).filter((v) => sortArt(v));
  let h = '<h3>Reiserbank</h3>';
  if (!ks.length) return h + '<div class="note">Noch leer. Jede Sorte, die im Garten wächst oder deren Reiser du holst, kommt hierher.</div>';
  return h + '<div class="seeds">' + ks.map((v) => { const a = sortArt(v), s = sortOf(a, v); return '<div class="seed" style="--c:' + OBST[a].col + '"><b>' + esc(s.n) + '</b><span>' + OBST[a].baum + ' · seit ' + jahrZ(st.reiser[v]) + '</span><span>Blüte ' + (s.bl < 0 ? 'früh' : s.bl > 2 ? 'spät' : 'mittel') + (s.pl === 3 ? ', triploid' : '') + (OBST[a].scab ? ', ' + OBST[a].scab + ' ' + (s.sc < 0.3 ? 'kaum' : s.sc < 0.7 ? 'mittel' : 'anfällig') : '') + '</span></div>'; }).join('') + '</div>';
};

// ---------- Gartenbuch (Etappe F7, R2-3.1; vorher Naturbuch) ----------
// Das eine Buch für alles, was man nachschlägt: Pflanzen, Tiere, Rezepte, Kalender, Karte, Freunde und Ziele.
// Steckbriefe stehen in 88b2-gartenbuch-texte.js, Figuren in 28h-figuren.js. ACT.nbuch(Reiter) öffnet es.
const nbTabs = [
  ['pflanzen', 'Pflanzen'], ['pilze', 'Pilze'], ['voegel', 'Vögel'], ['tiere', 'Tiere'], ['rezepte', 'Rezepte'], ['kalender', 'Kalender'], ['karte', 'Karte'], ['freunde', 'Freunde'], ['ziele', 'Ziele']
];
const NBALT = { samen: 'pflanzen' }; // frühere Namen der Reiter
const nbName = (k) => (CROP[k] ? nmK(k) : OBST[k] ? OBST[k].baum : (typeof WALD !== 'undefined' && WALD[k]) ? WALD[k].n : k);
const nbWasser = (k) => (KC[k] >= 1.05 ? 'viel' : KC[k] >= 0.85 ? 'mittel' : 'wenig');
const nbLicht = (k) => (LD[k] >= 0.8 ? 'volle Sonne' : LD[k] >= 0.5 ? 'sonnig bis halbschattig' : 'verträgt Halbschatten');
const nbSteck = (k, zurueckTab) => {
  const b = PFLBUCH[k], istWald = !CROP[k] && !OBST[k] && typeof WALD !== 'undefined' && !!WALD[k], baum = !CROP[k] && !istWald, w = WIN[k], da = !baum && !istWald && st.seeds[k], z = [];
  if (istWald) {
    const wt = WALD[k], steht = (typeof waldListe === 'function' ? waldListe() : []).filter((t) => t.k === k).length;
    z.push(['Art', 'Garten- / Landschaftsbaum'], ['Im Garten', steht ? steht + (steht > 1 ? ' Bäume' : ' Baum') : 'noch keiner'], ['Höhe', 'bis ' + String(wt.max).replace('.', ',') + ' m']);
    if (wt.nfix) z.push(['Boden', 'bindet Stickstoff']);
  } else if (baum) {
    const steht = GARD.trees.filter((t) => t.art === k).length;
    z.push(['Im Garten', steht ? steht + (steht > 1 ? ' Bäume' : ' Baum') : 'noch keiner'], ['Sorten', OSORT[k].map((s) => s.n).join(', ')]);
  } else {
    const nb = COMPAT.filter((e) => e[0] !== e[1] && e.includes(k) && kultListe().includes(e[0] === k ? e[1] : e[0])), nn = (v) => nb.filter((e) => e[2] === v).map((e) => nmK(e[0] === k ? e[1] : e[0]) + (EVWORT[e[3]] ? ' (' + EVWORT[e[3]] + ')' : '')).join(', ');
    z.push(['Familie', FAM[k]], [isPerennial(k) ? 'Anbau' : SOWN[k] ? 'Aussaat' : 'Pflanzung', isPerennial(k) ? 'mehrjährig' : fmt(w[0]) + ' bis ' + fmt(w[1])], ['Licht', nbLicht(k)], ['Wasser', nbWasser(k)]);
    if (nn(1)) z.push(['Gute Nachbarn', nn(1)]); if (nn(-1)) z.push(['Schlechte Nachbarn', nn(-1)]); if (SEEDNOTE[k]) z.push(['Samen', SEEDNOTE[k]]); if (REIF[k]) z.push(['Reif', REIF[k]]); z.push(['Samensammlung', da ? 'dabei seit ' + da : 'kommt mit der ersten Ernte']);
  }
  const back = zurueckTab === 'pilze' ? '<button class="btn ghost" data-nbt="pilze">‹ Alle Pilze</button>' : '<button class="btn ghost" data-nbk="">‹ Alle Pflanzen</button>';
  const col = istWald ? UIC.kulturStandard : baum ? OBST[k].col : COL[k] || UIC.kulturStandard;
  return back + '<div class="nbKopf" style="--c:' + col + '"><h3>' + esc(nbName(k)) + '</h3><i>' + esc(b.l) + '</i><span>Heimat: ' + esc(b.h) + '</span></div><p class="nbText">' + esc(b.t) + '</p><dl class="nbDl">' + z.map(([a, t]) => '<dt>' + a + '</dt><dd>' + esc(t) + '</dd>').join('') + '</dl>';
};
const nbKarten = (ks, isPilz) => '<div class="seeds">' + ks.map((k) => { const da = CROP[k] ? st.seeds[k] : OBST[k] ? GARD.trees.some((t) => t.art === k) : (typeof waldListe === 'function' && waldListe().some((t) => t.k === k)); const lat = PFLBUCH[k] ? PFLBUCH[k].l : ''; const col = CROP[k] ? COL[k] || UIC.kulturStandard : OBST[k] ? OBST[k].col : UIC.kulturStandard; return '<button class="seed" ' + (isPilz ? 'data-nbp="' + k + '"' : 'data-nbk="' + k + '"') + ' style="--c:' + col + '"><b>' + esc(nbName(k)) + '</b><span>' + esc(lat || (CROP[k] ? FAM[k] : 'Baum')) + '</span>' + (da ? '<em>' + (CROP[k] ? 'Samentüte seit ' + jahrZ(da) : 'steht im Garten') + '</em>' : '') + '</button>'; }).join('') + '</div>';
const nbPflanzen = (k) => {
  if (k && PFLBUCH[k] && (CROP[k] || OBST[k] || (typeof WALD !== 'undefined' && WALD[k]))) return nbSteck(k);
  const ks = ORDALL.filter((q) => CROP[q] && kultListe().includes(q) && FAM[q] !== 'Pilze'), got = ks.filter((q) => st.seeds[q]);
  const waldKs = typeof WALD !== 'undefined' ? Object.keys(REG.wald || WALD).filter((q) => WALD[q] && PFLBUCH[q]) : [];
  return '<div class="note"><b>' + got.length + ' von ' + ks.length + '</b> Kulturen in deiner Samensammlung. Tippe eine Pflanze an, um über sie zu lesen.</div>' + nbKarten(ks) + '<h3>Obstbäume</h3>' + nbKarten(baumArten())
    + (waldKs.length ? '<h3>Laub-, Nadel- und Hofbäume</h3>' + nbKarten(waldKs) : '')
    + (REG.unkraut ? '<h3>Wildkräuter im Beet</h3><div class="nbListe">' + REG.unkraut.arten.map((a) => { const lat = typeof unkrautLat === 'function' ? unkrautLat(a.n) : ''; return '<div><b>' + esc(a.n) + (lat ? ' <small><i>' + esc(lat) + '</i></small>' : '') + '</b><span>' + esc(a.t) + '</span></div>'; }).join('') + '</div>' : '')
    + '<div class="btnrow"><button class="btn ghost" data-act="gaeste">Aus deinen anderen Gärten</button></div>' + reiserBank();
};
const nbPilze = (k) => {
  if (k && CROP[k] && PFLBUCH[k]) return nbSteck(k, 'pilze');
  const regP = typeof pilzFuerRegion === 'function' ? pilzFuerRegion() : [];
  const otherP = typeof PILZ_ARTEN !== 'undefined' ? PILZ_ARTEN.filter((p) => !regP.includes(p)) : [];
  const gotP = regP.filter((p) => st.pilze && st.pilze[p.id]).length;
  const kultAll = ORDALL.filter((q) => CROP[q] && FAM[q] === 'Pilze');
  const kultHier = kultAll.filter((q) => kultListe().includes(q)), kultSonst = kultAll.filter((q) => !kultListe().includes(q));
  const row = (p) => {
    const da = st.pilze && st.pilze[p.id];
    const badge = pilzEssbarWort(p.e);
    const baum = p.baum && typeof WALD !== 'undefined' && WALD[p.baum] ? ' · bei ' + WALD[p.baum].n : '';
    return '<div><b>' + esc(p.n) + ' <small><i>' + esc(p.l) + '</i></small></b><span>' + esc(badge + baum + ' · ' + fmt(jt(p.von, 'a')) + '–' + fmt(jt(p.bis, 'a')) + (da ? ' · entdeckt am ' + fmt(da[1]) : ' · noch nicht entdeckt') + ' — ' + p.t) + '</span></div>';
  };
  return '<div class="note"><b>' + gotP + ' von ' + regP.length + '</b> Wildpilzen dieser Region entdeckt. Tippe Pilze im Garten an, um sie einzutragen.</div>'
    + (kultHier.length ? '<h3>Zuchtpilze im Beet</h3>' + nbKarten(kultHier, true) : '')
    + '<h3>Wildpilze in ' + esc(REG.n) + '</h3><div class="nbListe">' + regP.map(row).join('') + '</div>'
    + (kultSonst.length ? '<h3>Zuchtpilze aus anderen Regionen</h3>' + nbKarten(kultSonst, true) : '')
    + (otherP.length ? '<h3>Weitere Wildpilze weltweit</h3><div class="nbListe">' + otherP.map(row).join('') + '</div>' : '');
};
// Kurze Texte zu Ort und Zeit aus dem Paket (REG.buch), je Reiter: [Titel, Text]
const nbWissen = (t) => { const L = REG.buch && REG.buch[t]; return L ? '<div class="nbListe">' + L.map(([n, x]) => '<div><b>' + esc(n) + '</b><span>' + esc(x) + '</span></div>').join('') + '</div>' : ''; };
const nbVoegel = () => {
  const y = st.year, list = REG.birds, seen = vbYear(y);
  return '<div class="note"><b>' + seen.length + ' von ' + list.length + '</b> Arten in ' + jahrT(y) + ' · ' + vbPts(y) + (vbPts(y) === 1 ? ' Punkt' : ' Punkte') + '. Tippe Vögel im Garten an, um sie einzutragen.</div><div class="vbGrid">' + list.map((b) => {
    const e = st.vb[b.k] || [], ey = e.find((q) => q[0] === y), ever = e.length > 0, lat = typeof vogelLat === 'function' ? vogelLat(b.k) : '';
    return '<div class="vb' + (ey ? ' yes' : '') + '"><canvas width="96" height="80" data-k="' + b.k + '" data-s="' + (ever ? 1 : 0) + '" aria-hidden="true"></canvas><b>' + (ever ? b.n : '?') + '</b>' + (ever && lat ? '<small><i>' + esc(lat) + '</i></small>' : '') + '<small>' + (ey ? 'gesehen am ' + fmt(ey[1]) : ever ? 'zuletzt ' + e[e.length - 1][0] : birdMonths(b)) + ' · ' + b.pt + ' P.' + (b.wg ? ' · Wintergast' : '') + '</small>' + (ever && b.t ? '<p>' + esc(b.t) + '</p>' : '') + '</div>';
  }).join('') + '</div>' + (!GARD.feeder && GIBT.futterhaus && darf('natur') ? '<div class="btnrow"><button class="btn ghost" data-act="feeder">Futterhaus aufhängen</button></div>' : '');
};
const nbTiere = () => {
  const pa = typeof petArten === 'function' ? petArten() : [];
  const tHere = typeof tierFuerRegion === 'function' ? tierFuerRegion() : [];
  const tOther = typeof TIER_ARTEN !== 'undefined' ? TIER_ARTEN.filter((a) => !tHere.includes(a)) : [];
  const tGot = tHere.filter((a) => st.tiere && st.tiere[a.id]).length;
  const latTag = (l) => (l ? ' <small><i>' + esc(l) + '</i></small>' : '');
  const tRow = (a) => {
    const da = st.tiere && st.tiere[a.id];
    const lat = typeof tierLat === 'function' ? tierLat(a) : a.l;
    return '<div><b>' + esc(a.n) + latTag(lat) + (da ? ' · entdeckt' : '') + '</b><span>' + esc(a.t) + '</span></div>';
  };
  const wildRow = REG.wild ? [[REG.wild.n, REG.wild.t, (REG.tierLat && REG.tierLat.wild) || '']] : [];
  const kleinRows = wildRow.concat(TIERBUCH.map(([n, t]) => [n, t, (typeof TIERBUCH_LAT === 'object' && TIERBUCH_LAT[n]) || '']));
  return (nutzArten().length ? '<h3>Nutztiere</h3><div class="nbListe">' + nutzArten().map((k) => '<div><b>' + esc(nutzDef(k).rasse || NUTZ[k].n) + latTag(typeof NUTZLAT === 'object' && NUTZLAT[k]) + (nutzVon(k) ? ' · im Garten' : '') + '</b><span>' + esc(nutzDef(k).t + ' ' + NUTZ[k].regeln.map((r) => r[1]).join(' ')) + '</span></div>').join('') + '</div><div class="btnrow"><button class="btn ghost" data-act="nutz">Nutztiere ansehen</button></div>' : '')
    + (pa.length ? '<h3>Haustiere</h3><div class="nbListe">' + pa.map((k) => '<div><b>' + esc(k === 'hund' ? 'Hund' : k === 'katze' ? 'Katze' : k === 'schildkroete' ? 'Landschildkröte' : k === 'kaefer' ? 'Japanischer Nashornkäfer' : k) + latTag(typeof PETLAT === 'object' && PETLAT[k]) + '</b><span>' + esc(k === 'hund' ? 'Begleitet dich durch den Garten.' : k === 'katze' ? 'Streift durch die Beete und hält Mäuse fern.' : k === 'schildkroete' ? 'Frisst im Sommer gern Löwenzahn und Klee.' : 'Kabutomushi — nachtaktiver Käfer an alten Eichen.') + '</span></div>').join('') + '</div>' : '')
    + (tHere.length ? '<div class="note"><b>' + tGot + ' von ' + tHere.length + '</b> Gartentieren dieser Region entdeckt. Tippe Tiere im Garten an, um sie einzutragen.</div><h3>Entdeckbare Gartentiere in ' + esc(REG.n) + '</h3><div class="nbListe">' + tHere.map(tRow).join('') + '</div>' : '')
    + '<h3>Kleine Tiere &amp; Wildgäste</h3><div class="nbListe">' + kleinRows.map(([n, t, l]) => '<div><b>' + esc(n) + latTag(l) + '</b><span>' + esc(t) + '</span></div>').join('') + '</div>'
    + (tOther.length ? '<h3>Gartentiere anderer Regionen</h3><div class="nbListe">' + tOther.map(tRow).join('') + '</div>' : '');
};
// Kalender: je Beet eine Zeile mit allem, was gepflanzt oder geplant ist, darunter was in diesem Monat gesät werden kann
const nbPlan = () => BEDS.map((b) => { const L = {}; b.cells.forEach((c) => c.plan.forEach((p) => { const q = L[p.k + p.a] || (L[p.k + p.a] = { k: p.k, a: p.a, e: endOf(p), hw: p.hw, n: 0 }); q.n++; q.e = Math.max(q.e, endOf(p)); })); return { b, L: Object.values(L).sort((x, y) => x.a - y.a || y.n - x.n) }; });
const nbKalender = (mon) => {
  const d = Math.floor(st.day), X = (q) => 84 + (q - 1) / 365 * 536, B = nbPlan(); let y = 22, g = '';
  const v = Array.from({ length: 12 }, (_, i) => fromM(i)).concat(366); // Monatsanfänge im Gartenjahr
  B.forEach(({ b, L }) => {
    const y0 = y; g += '<text x="6" y="' + (y + 13) + '" class="nbBeet">' + beetN(b).replace(/&/g, '&amp;') + (L.length ? '' : ' · noch leer') + '</text>'; y += 19;
    L.forEach((q) => { const x = X(q.a), w = Math.max(3, X(Math.min(366, q.e)) - x), c = COL[q.k] || UIC.kulturStandard; g += '<g><title>' + esc(nmK(q.k)) + ': ' + fmt(q.a) + ' bis ' + fmt(Math.min(366, q.e)) + '</title><rect x="' + x.toFixed(1) + '" y="' + (y + 2) + '" width="' + w.toFixed(1) + '" height="15" rx="4" fill="' + c + '" opacity=".45"/>' + (q.hw ? '<rect x="' + X(Math.max(q.a, q.hw[0])).toFixed(1) + '" y="' + (y + 2) + '" width="' + Math.max(0, X(Math.min(q.e, q.hw[1])) - X(Math.max(q.a, q.hw[0]))).toFixed(1) + '" height="15" rx="4" fill="' + c + '"/>' : '') + '<text x="' + (x > 480 ? x - 4 : x + 5).toFixed(1) + '" y="' + (y + 13) + '"' + (x > 480 ? ' text-anchor="end"' : '') + ' class="nbKult">' + esc(nmK(q.k)) + '</text></g>'; y += 19; });
    const M = ACTS.filter((e) => e.b === b.id && (e.y || Y0) === st.year && PLMASS[e.t]); // Maßnahmen als Punkte unter dem Beet
    if (M.length) { M.forEach((e) => { g += '<circle cx="' + X(e.d).toFixed(1) + '" cy="' + (y + 5) + '" r="3.2" fill="' + (e.t === 'water' ? UIC.wasser : UIC.erde) + '"' + (e.d > d ? ' opacity=".55"' : '') + '><title>' + PLMASS[e.t].n + ': ' + fmt(e.d) + '</title></circle>'; }); y += 11; }
    y += 5; g += '<line x1="0" x2="620" y1="' + (y - 2) + '" y2="' + (y - 2) + '" class="nbLin"/>';
  });
  const kopf = MONL.map((_, i) => monG(MONL, i)).map((m, i) => '<text x="' + ((X(v[i]) + X(v[i + 1])) / 2).toFixed(1) + '" y="13" text-anchor="middle" class="nbMon">' + m.slice(0, 3) + '</text><line x1="' + X(v[i]).toFixed(1) + '" x2="' + X(v[i]).toFixed(1) + '" y1="18" y2="' + (y - 2) + '" class="nbLin"/>').join('');
  const m = mon == null ? v.findIndex((q, i) => d >= q && d < (v[i + 1] || 999)) : mon, a = v[m], e = v[m + 1] - 1, saat = kultListe().filter((k) => !isPerennial(k) && WIN[k] && WIN[k][0] <= e && WIN[k][1] >= a), ernte = [...new Set(B.flatMap(({ L }) => L.filter((q) => q.hw && q.hw[0] <= e && Math.min(q.e, q.hw[1]) >= a).map((q) => q.k)))], nam = (K) => K.map((k) => '<button class="mini" data-nbz="' + k + '">' + esc(nmK(k)) + '</button>').join('') || '<span>nichts</span>';
  return '<div class="nbKal"><svg viewBox="0 0 620 ' + y + '" role="img" aria-label="Jahresplan der Beete">' + kopf + g + festMark(X) + '<line x1="' + X(d).toFixed(1) + '" x2="' + X(d).toFixed(1) + '" y1="18" y2="' + (y - 2) + '" class="nbHeute"/></svg></div><small class="nbSub">Hell: wächst. Kräftig: Erntezeit. Punkte: Maßnahmen. Rote Linie: heute. Was du planst, steht sofort hier.</small>'
    + '<div class="nbMonW"><button class="btn ghost" data-nbm="' + ((m + 11) % 12) + '" aria-label="Monat zurück">‹</button><h3>' + monG(MONL, m) + '</h3><button class="btn ghost" data-nbm="' + ((m + 1) % 12) + '" aria-label="Monat vor">›</button></div><dl class="nbDl"><dt>Säen und pflanzen</dt><dd class="nbChips">' + nam(saat) + '</dd><dt>Ernten</dt><dd class="nbChips">' + nam(ernte) + '</dd></dl>'
    + festKal() + '<div class="btnrow"><button class="btn ghost" data-act="jour">Tagebuch</button><button class="btn ghost" data-act="rot">Fruchtfolge</button><button class="btn ghost" data-act="shop">' + LISTEN + '</button></div>';
};
const nbKarte = () => {
  const m = weltListe().filter((r) => weltPlayable(r) || weltGardenMeta(r.k).saved);
  return '<div class="nbWelt">' + weltMapSVG(REGK, weltPalette(REGK)) + '</div><h3>Deine Gärten</h3><div class="nbListe">' + m.map((r) => { const g = weltGardenMeta(r.k); return '<button data-nbw="' + r.k + '"><b>' + esc(r.local) + ' <small>' + esc(weltDe(r)) + '</small></b><span>' + (g.active ? 'Hier bist du gerade, Jahr ' + g.year : g.saved ? 'Jahr ' + g.year + (g.beds ? ', ' + g.beds + ' Beete' : '') : 'Noch nicht begonnen') + '</span></button>'; }).join('') + '</div>';
};
const nbFreunde = () => {
  figSync(); return nbWissen('freunde') + '<div class="note">Alle Figuren, die hier schon gegärtnert haben. Mit „Weiterspielen“ übernimmt sie den Garten.</div><div class="nbFig">' + st.figs.map((f) => { const da = f.id === st.figId; return '<div class="nbFr' + (da ? ' yes' : '') + '"><canvas width="' + CW + '" height="' + CH + '" data-fig="' + f.id + '" aria-hidden="true"></canvas><b>' + esc(f.c.name) + '</b><small>' + esc(REGIONS[f.r].n) + ', seit ' + (f.y + (ECHTKAL ? 0 : (REGIONS[f.r].jahr || 2026) - 2026)) + '</small>' + (da ? '<button class="btn ghost" data-act="chrEdit">Aussehen</button>' : '<button class="btn" data-nbf="' + f.id + '">Weiterspielen</button><button class="btn weg" data-nbx="' + f.id + '">Entfernen</button>') + '</div>'; }).join('') + '</div>'
    + (st.figs.length < FIGMAX ? '<div class="btnrow"><button class="btn" data-nbneu>Neue Figur</button></div>' : '<div class="note">Das Buch ist voll.</div>');
};
const figWechsel = (id) => { figSync(); const f = st.figs.find((x) => x.id === id); if (!f || id === st.figId) return false; st.figId = id; st.chr = sanChr(f.c); st.chrAuto = 0; save(); return true; };
const figNeu = () => { figSync(); if (st.figs.length >= FIGMAX) return false; st.figId = 0; st.chr = sanChr(chrRandom(chrNameNeu(chrNow().name), true)); st.chrAuto = 1; figSync(); save(); return true; };
const figWeg = (id) => { const i = st.figs.findIndex((f) => f.id === id); if (i < 0 || id === st.figId) return null; const f = st.figs.splice(i, 1)[0]; save(); return () => { st.figs.splice(i, 0, f); save(); }; };
CMD.figWechsel = figWechsel; CMD.figNeu = figNeu; CMD.figWeg = (id) => !!figWeg(id);
const nbBody = (tab, x) => {
  if (tab === 'pflanzen') return nbPflanzen(x);
  if (tab === 'pilze') return nbPilze(x);
  if (tab === 'voegel') return nbVoegel();
  if (tab === 'tiere') return nbTiere();
  if (tab === 'kalender') return nbKalender(x);
  if (tab === 'karte') return nbKarte();
  if (tab === 'freunde') return nbFreunde();
  if (tab === 'rezepte') {
    const own = typeof yearPick === 'function' ? yearPick(true) : {};
    const nr = Object.keys(st.rcp).length;
    return '<div class="note">' + esc(REG.n) + ': <b>' + nr + ' von ' + RCP.length + '</b> Rezepten freigeschaltet. Rezepte entstehen durch deine eigene Ernte eines Jahres.</div>'
      + '<div class="rcps">' + RCP.map((r) => rcpKarte(own, r)).join('') + '</div>' + nbWissen('rezepte');
  }
  // Ziele nach Art gegliedert (R8): Können / Garten / Region
  const doneTot = Object.keys(st.goals).length;
  let h = stufZeile() + '<div class="note"><b>' + doneTot + ' von ' + GOALS.length + '</b> Zielen erreicht. Tippe eines an, dann steht da, wie du es schaffst.</div>';
  GOAL_CATS.forEach(([ck, label, sub]) => {
    const list = GOALS.filter((g) => goalCat(g) === ck && zielDa(g[0]));
    if (!list.length) return;
    const done = list.filter((g) => !!st.goals[g[0]]).length;
    h += '<h3>' + esc(label) + ' · ' + done + ' von ' + list.length + '</h3><small class="nbSub">' + esc(sub) + '</small><ul class="czQ ch">' + list.map((g) => czGoalLi(g[0])).join('') + '</ul>';
  });
  const bMap = [['blight', 'Krautfäule beobachtet', 'Feuchte Blätter bei 15–25 °C fördern Pilzsporen; frühes Abzupfen bremst sie.'], ['drought', 'Trockenheit beobachtet', 'Mulch hält die Feuchte länger im Boden und schützt die Wurzeln.'], ['louse', 'Blattläuse beobachtet', 'Nützlinge wie Marienkäfer folgen mit etwas Verzug; Blühpflanzen locken sie an.'], ['slug', 'Schneckenfraß beobachtet', 'Abends absammeln, trocken halten oder Igel einladen hilft dauerhaft.']];
  const bDone = bMap.filter(([k]) => st.beob && st.beob[k]);
  if (bDone.length) h += '<h3>Beobachtet im Garten · ' + bDone.length + ' von ' + bMap.length + '</h3><ul class="czQ ch">' + bDone.map(([k, t, x]) => '<li class="yes"><i></i><div><b>' + esc(t) + '</b><span>' + esc(x) + '</span></div></li>').join('') + '</ul>';
  return h;
};
const naturBuch = (tab, x) => {
  benutzt('buch'); if (tab === 'voegel') benutzt('vogelbuch');
  const q = NBALT[tab] || tab, t = nbTabs.some(([k]) => k === q) ? q : 'pflanzen';
  const pReg = typeof pilzFuerRegion === 'function' ? pilzFuerRegion() : [];
  const pGot = pReg.filter((p) => st.pilze && st.pilze[p.id]).length;
  const nav = '<div class="nbTabs" role="tablist" aria-label="Gartenbuch">' + nbTabs.map(([k, lbl]) => '<button role="tab" id="nbt-' + k + '" data-nbt="' + k + '" aria-controls="nbPane" tabindex="' + (k === t ? '0' : '-1') + '" aria-selected="' + (k === t) + '">' + lbl + (k === 'voegel' ? ' <small>' + vbYear(st.year).length + '/' + REG.birds.length + '</small>' : k === 'pilze' && pReg.length ? ' <small>' + pGot + '/' + pReg.length + '</small>' : '') + '</button>').join('') + '</div>';
  const h = '<div class="kicker">' + esc(REG.n) + ' · Jahr ' + jahrT(st.year) + '</div><h2 id="dlgT">Gartenbuch</h2>' + nav + '<div class="nbPane" id="nbPane" role="tabpanel" aria-labelledby="nbt-' + t + '">' + nbBody(t, x) + '</div>' + (t === 'pflanzen' ? wissenK() : '');
  modal(h, (el) => {
    dlg.classList.add('wide'); const auf = (s, fn) => el.querySelectorAll('[' + s + ']').forEach((b) => { b.onclick = () => fn(b.getAttribute(s)); });
    auf('data-nbt', (k) => naturBuch(k));
    const ntl = el.querySelector('.nbTabs'); if (ntl) ntl.addEventListener('keydown', (e) => {
      const B = [...ntl.querySelectorAll('[role="tab"]')], i = B.indexOf(document.activeElement); if (i < 0) return;
      let j = -1; if (e.key === 'ArrowRight') j = (i + 1) % B.length; else if (e.key === 'ArrowLeft') j = (i - 1 + B.length) % B.length; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = B.length - 1;
      if (j < 0) return; e.preventDefault(); const nk = B[j].dataset.nbt; naturBuch(nk); const nf = dlg.querySelector('#nbt-' + nk); if (nf) nf.focus();
    });
    auf('data-nbk', (k) => naturBuch('pflanzen', k)); auf('data-nbp', (k) => naturBuch('pilze', k)); auf('data-nbz', (k) => naturBuch('pflanzen', k)); auf('data-nbm', (m) => naturBuch('kalender', +m));
    el.querySelectorAll('.nbPane [data-act]').forEach((b) => { b.onclick = () => ACT[b.dataset.act](b); });
    if (t === 'kalender') festKalBind(el); if (t === 'karte') requestAnimationFrame(() => weltMitte(el, REGK));
    auf('data-nbw', (k) => weltDialog(k)); el.querySelectorAll('.nbWelt [data-wk]').forEach((b) => { b.onclick = () => weltDialog(b.dataset.wk); });
    auf('data-nbf', (id) => { if (figWechsel(+id)) { toast(figN() + ' gärtnert jetzt weiter.'); naturBuch('freunde'); } });
    auf('data-nbx', (id) => { const zu = figWeg(+id); if (zu) { toast('Aus dem Freundschaftsbuch entfernt', () => { zu(); if (dlg.open) naturBuch('freunde'); }); naturBuch('freunde'); } });
    auf('data-nbneu', () => { if (figNeu()) chrEdit(false); });
    el.querySelectorAll('canvas[data-k]').forEach((cv) => drawVb(cv, cv.dataset.k, cv.dataset.s === '1'));
    el.querySelectorAll('canvas[data-fig]').forEach((cv) => { const f = st.figs.find((q) => q.id === +cv.dataset.fig); if (f) drawChr(cv.getContext('2d'), f.id === st.figId ? chrNow() : Object.assign({}, chrBase(), f.c, f.c.own ? null : (REGIONS[f.r].chr || {}).def), 'idle', 0, false); });
  }, () => dlg.classList.remove('wide'));
};
ACT.nbuch = (tab) => naturBuch(typeof tab === 'string' ? tab : 'pflanzen');

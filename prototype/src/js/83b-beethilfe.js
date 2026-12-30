// ---------- Weniger Mühe im Beet (Spieletest 7): richtiger Abstand, Ausdünnen, auf einmal abräumen, Pflanzen nach Empfehlung ----------
// Große Pflanzen im richtigen Abstand setzen: neun Felder heißt drei Schritte weit, vier Felder zwei, zwei Felder jede zweite Reihe
const platzWeit = (b, n) => (n >= 9 ? [3, 3] : n >= 4 ? [2, 2] : n >= 2 ? (b.nx >= b.nz ? [1, 2] : [2, 1]) : [1, 1]);
// Aus den Feldern L die auswählen, auf denen die Pflanze genug Platz hat. da: [[Feld, Bedarf]] steht schon; wert: welche Felder lieber
const platzWahl = (b, L, n, da, wert) => {
  const [w, t] = platzWeit(b, n), innen = (c) => (c.i > 0) + (c.j > 0) + (c.i < b.nx - 1) + (c.j < b.nz - 1), v = wert || innen, W = (da || []).map(([o, m]) => [o, ...platzWeit(b, m)]);
  const frei = (c, G) => !W.some(([o, x, z]) => Math.abs(o.i - c.i) < Math.max(w, x) && Math.abs(o.j - c.j) < Math.max(t, z)) && !G.some((o) => Math.abs(o.i - c.i) < w && Math.abs(o.j - c.j) < t);
  let best = [], bw = -1;
  for (let x = 0; x < w; x++) for (let z = 0; z < t; z++) {
    const G = []; L.forEach((c) => { if (c.i % w === x && c.j % t === z && frei(c, G)) G.push(c); }); L.slice().sort((p, q) => v(q) - v(p)).forEach((c) => { if (frei(c, G)) G.push(c); });
    const s = G.length * 1000 + G.reduce((m, c) => m + v(c), 0); if (s > bw) { bw = s; best = G; }
  }
  return best;
};
// ---- Ausdünnen: Die kräftigsten bleiben im richtigen Abstand stehen, der Rest macht Platz ----
let duennK = '', duennC = {};
const duennPlan = (b, d) => {
  const fd = Math.floor(d), key = [fd, simVer, planVer, st.year].join('|'); if (key !== duennK) { duennK = key; duennC = {}; } if (duennC[b.id]) return duennC[b.id];
  const G = b.cells.map((c) => ({ c, p: phaseOf(c, fd), i: c.plan.indexOf(phaseOf(c, fd)) })).filter((e) => e.p && SPC[e.p.k]), eng = G.filter((e) => { const y = e.c.ys && e.c.ys[e.i]; return y && y.room != null && !isPerennial(e.p.k) && platzArt(e.c, e.p, y.room) === 'eng'; });
  if (!eng.length || G.length < 2) return (duennC[b.id] = { weg: [], bleibt: [] });
  const bed = (e) => rankPlatz(b, e.p), fest = G.filter((e) => isPerennial(e.p.k)), da = fest.map((e) => [e.c, bed(e)]), rest = G.filter((e) => !isPerennial(e.p.k)), bleibt = new Set(fest.map((e) => e.c));
  [...new Set(rest.map((e) => e.p.k))].sort((x, y) => SPC[y] - SPC[x]).forEach((k) => { const E = rest.filter((e) => e.p.k === k), kraft = new Map(E.map((e) => [e.c, e.c.yf ? e.c.yf[e.i] || 0 : 0])); platzWahl(b, E.map((e) => e.c), bed(E[0]), da, (c) => kraft.get(c)).forEach((c) => { bleibt.add(c); da.push([c, bed(E[0])]); }); });
  return (duennC[b.id] = { weg: rest.map((e) => e.c).filter((c) => !bleibt.has(c)), bleibt: [...bleibt] });
};
// Laufende Pflanzungen auf mehreren Feldern beenden, ein Schritt zum Zurücknehmen. Reifes kommt vorher in den Korb.
CMD.raeumen = (ks) => {
  const d = today(), L = ks.map((k) => cells[k]).map((c) => [c, c && phaseOf(c, d)]).filter((e) => e[1]); if (!L.length) return 0; const b = L[0][0].b, reif = ripeIn(b, d).map(([k]) => k).filter((k) => L.some((e) => e[1].k === k));
  reif.forEach((k) => CMD.harvest(b.id, k)); pushUndo(); L.forEach(([c, p]) => { c.plan[c.plan.indexOf(p)] = Object.assign({}, p, { stop: d }); c.ch = mainK(c); }); afterPlan(); updKorb(); return L.length;
};
const zeichnePflCanvas = (root) => {
  if (typeof pflBild !== 'function') return;
  root.querySelectorAll('canvas[data-pfl]').forEach((cv) => {
    const k = cv.dataset.pfl, g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
    try {
      const src = pflBild({ key: 'nb:' + k, k, o: { h: 1, fl: 1, fr: 1, st: 1 }, p: { k } }, false, 4);
      if (src && src.width && src.height) {
        const pad = cv.width <= 36 ? 2 : 6, s = Math.min((cv.width - pad) / src.width, (cv.height - pad) / src.height);
        const w = src.width * s, h = src.height * s;
        g.drawImage(src, (cv.width - w) / 2, cv.height - h - (cv.width <= 36 ? 1 : 2), w, h);
      }
    } catch (_) {}
  });
};
const beetBild = (b, f) => '<div class="czGrid beetBild" aria-hidden="true" style="grid-template-columns:repeat(' + b.nx + ',minmax(0,1fr))">' + b.cells.map((c) => {
  const k = f(c);
  if (!k) return '<i class="czCell" style="--c:transparent"></i>';
  const sp = typeof CROP !== 'undefined' && CROP[k[0]] && typeof pflBild === 'function' ? '<canvas class="empfSp" width="64" height="64" data-pfl="' + esc(k[0]) + '"></canvas>' : '';
  return '<i class="czCell' + (k[1] ? ' weg' : '') + (sp ? ' mitSp' : '') + '" style="--c:' + (COL[k[0]] || UIC.kulturKurz) + '" title="' + esc(nmK(k[0])) + '">' + sp + '</i>';
}).join('') + '</div>';
const duennDialog = (b) => {
  const d = today(), P = duennPlan(b, d), n = P.weg.length; if (!n) return; const W = new Set(P.weg);
  modal('<div class="kicker">' + beetN(b) + '</div><h2 id="dlgT">Pflanzen vereinzeln</h2><p>Die Pflanzen stehen zu eng. Mit mehr Platz tragen die übrigen besser: <b>' + (P.bleibt.length === 1 ? 'Eine bleibt' : P.bleibt.length + ' bleiben') + '</b> stehen (kräftig), <b>' + (n === 1 ? 'eine kommt' : n + ' kommen') + '</b> weg (blass).</p>' + beetBild(b, (c) => { const p = phaseOf(c, d); return p && [p.k, W.has(c)]; }) + '<div class="btnrow"><button class="btn" id="duennJa">' + (n === 1 ? '1 Pflanze herausnehmen' : n + ' Pflanzen herausnehmen') + '</button></div>', (el) => { zeichnePflCanvas(el); el.querySelector('#duennJa').onclick = () => { zuDlg(); if (CMD.raeumen(P.weg.map((c) => c.k))) { figDo(bedSpot(b), 'kneel', LINE.clear, heart, 'clear'); undoToast(beetN(b) + ' ist vereinzelt'); } }; });
};
// ---- Abräumen: dieselbe Auswahl wie beim Säen, dazu alle Pflanzen einer Art. Mehrjähriges bleibt stehen, außer man wählt es selbst ----
const raeumWahl = (c, d) => {
  const b = c.b, p = phaseOf(c, d), da = b.cells.filter((q) => phaseOf(q, d)), ein = da.filter((q) => !isPerennial(phaseOf(q, d).k)), lang = b.nx >= b.nz, O = [['Dieses Feld', [c]]], neu = (n, L) => { if (L.length > 1 && !O.some((o) => o[1].length === L.length && o[1].every((x) => L.includes(x)))) O.push([n, L]); };
  if (!isPerennial(p.k)) neu('Diese Reihe', ein.filter((q) => (lang ? q.j === c.j : q.i === c.i))); neu('Alles von: ' + nmK(p.k), da.filter((q) => phaseOf(q, d).k === p.k)); neu('Ganzes Beet', ein); return O;
};
ACT.czClear = () => {
  const c = cells[st.sel], b = c.b, d = today(), p = phaseOf(c, d); if (!p) return; const O = raeumWahl(c, d), reif = new Set(ripeIn(b, d).map(([k]) => k)), bleibt = b.cells.some((q) => { const x = phaseOf(q, d); return x && isPerennial(x.k); }) && !isPerennial(p.k);
  const los = (L) => { const n = CMD.raeumen(L.map((q) => q.k)); if (n) { figDo(L.length > 1 ? bedSpot(b) : c, 'kneel', LINE.clear, null, 'clear'); undoToast(n === 1 ? nmK(p.k) + ' abgeräumt' : n + ' Felder abgeräumt'); } };
  if (O.length === 1 || st.tut != null) { los(O[0][1]); return; } // in der Anleitung geht es um ein einzelnes Feld
  const korb = (L) => { const k = [...new Set(L.map((q) => phaseOf(q, d).k))].filter((x) => reif.has(x)); return k.length ? ', Reifes kommt vorher in den Korb: ' + esc(listK(k.map(nmK))) : ''; };
  modal('<div class="kicker">' + beetN(b) + '</div><h2 id="dlgT">Was kommt weg?</h2><div class="tourPick">' + O.map(([n, L], i) => '<button data-r="' + i + '"><b>' + esc(n) + '</b><span>' + (L.length === 1 ? nmK(p.k) : L.length + ' Felder') + korb(L) + '</span></button>').join('') + '</div>' + (bleibt ? '<div class="note">Mehrjährige Pflanzen bleiben stehen.</div>' : ''), (el) => { el.querySelectorAll('[data-r]').forEach((x) => { x.onclick = () => { zuDlg(); los(O[+x.dataset.r][1]); }; }); });
};
// ---- Pflanzen nach Empfehlung ----
const beetFreiGanz = (b, d) => b.cells.every((c) => !phaseOf(c, d) && !c.plan.some((p) => p.a > d && p.a <= d + 21));
const mischF = { key: '', C: {} };
const mischMitte = (b) => b.cells[Math.floor(b.nz / 2) * b.nx + Math.floor(b.nx / 2)];
// Was man heute hier säen kann, ohne Rechnung: in der Zeit, essbar, keine Familie vom letzten Jahr, kein Frost für Empfindliches
const mischRoh = (b, d) => {
  const c = mischMitte(b); let tn = 9; for (let q = d; q <= Math.min(366, d + frostHorizon(d)); q++) tn = Math.min(tn, WX.tmin[q]);
  return CANDS.filter((x) => x !== '.' && YLD[x] && !isPerennial(x) && WIN[x] && d <= winIn(x, b)[1] && d >= winIn(x, b)[0] - 2 && altF(b, x) !== 0 && !rotOf(c, x, st.year)[1] && !(tn < 0 && FROSTK[x] >= 0.5));
};
// Die beste zuerst: dieselbe Bewertung wie bei den Samentüten, Wünsche und Rezepte zählen mit
const mischKand = (b, d) => {
  const key = [d, planVer, st.year].join('|'); if (mischF.key !== key) { mischF.key = key; mischF.C = {}; } if (mischF.C[b.id]) return mischF.C[b.id];
  const c = mischMitte(b), w = wishOn(), W = (x) => (w && w.k.includes(x) && !w.got.includes(x) ? 2 : 0), viel = (x) => Math.min(1, YLD[x] / 0.3), E = mischRoh(b, d).sort((x, y) => W(y) + viel(y) - W(x) - viel(x)).slice(0, 12).map((x) => { const pl = newPlanFor(c, x, 'now', d); return pl && [x, evalPlan(c, pl, x)]; }).filter((e) => e && e[1].own), top = Math.max(...E.map((e) => e[1].own));
  return (mischF.C[b.id] = E.filter(([, e]) => e.own > top * 0.4).map(([x, e]) => [x, pkScore(x, Object.assign({}, e, { own: e.own / top })) + (SPC[x] ? 0.6 : 0) + W(x) + viel(x) + (rcpHint(x) ? 0.3 : 0)]).sort((p, q) => q[1] - p[1]).map((e) => e[0]));
};
// Mischung nr: eine Hauptkultur und bis zu zwei Partner, die sich vertragen. Ergebnis: { ks, L: [[Feld, Kultur]], reif } oder null
const mischung = (b, d, nr) => {
  const K = mischKand(b, d); if (!K.length) return null; const m = K[(nr || 0) % Math.min(5, K.length)], gut = (x, y) => { const r = compat(x, y); return r ? r[0] : 0; }, P = [];
  if (b.cells.length >= 6) K.filter((x) => x !== m && !SPC[x] && gut(m, x) >= 0).sort((x, y) => gut(m, y) - gut(m, x)).forEach((x) => { if (P.length < (b.cells.length >= 12 ? 2 : 1) && P.every((y) => gut(x, y) >= 0)) P.push(x); });
  const lang = b.nx >= b.nz, n = lang ? b.nx : b.nz, quer = (c) => (lang ? c.j : c.i), weit = (c) => (lang ? c.i : c.j), L = [];
  if (SPC[m]) { // Große bekommen gut die Hälfte des Beets für sich, die Partner stehen daneben
    const g = P.length ? Math.ceil(n * 0.6) : n; platzWahl(b, b.cells.filter((c) => weit(c) < g), SPC[m]).forEach((c) => L.push([c, m])); if (P.length) b.cells.filter((c) => weit(c) >= g).forEach((c) => L.push([c, P[quer(c) % P.length]]));
  } else { const R = P.length === 2 ? [m, P[0], m, P[1]] : P.length ? [m, P[0]] : [m], q = lang ? b.nz : b.nx; b.cells.forEach((c) => L.push([c, q >= R.length || q > 2 ? R[quer(c) % R.length] : [m].concat(P)[Math.min(P.length, Math.floor(weit(c) * (P.length + 1) / n))]])); }
  const S = L.map(([c, x]) => [c, x, newPlanFor(c, x, 'now', d)]).filter((e) => e[2]); if (!S.length) return null; const ks = [m].concat(P).filter((x) => S.some((e) => e[1] === x)), E = S.map(([, x, pl]) => pl.find((p) => p.k === x && p.a >= d)).filter(Boolean);
  return { ks, S, reif: Math.min(...E.map((p) => p.m)) };
};
CMD.mische = (M) => { if (!M || !M.S.length) return 0; const d = today(); pushUndo(); M.S.forEach(([c, x, pl]) => { herkSetz(pl, c.plan, d); setPlan(c, pl, x, 'now'); }); afterPlan(); goal('plan'); goal('pinsel'); SAAT.n += M.S.length; SAAT.b = M.S[0][0].b.n; return M.S.length; };
const mischSatz = (M) => { const g = M.ks.length > 1 && M.ks.slice(1).some((x) => { const r = compat(M.ks[0], x); return r && r[0] > 0; }); return '<b>' + esc(listK(M.ks.map(nmK))) + '</b>' + (M.ks.length > 1 ? (g ? ', gute Nachbarn' : ', sie vertragen sich') : '') + '. Reif ab ' + (M.reif > 366 ? 'dem nächsten Jahr' : (([, m]) => 'etwa ' + MONL[m])(dm(M.reif))) + '.'; };
const empfDialog = (b) => {
  const d = today(); let nr = 0;
  modal('<div class="kicker">' + beetN(b) + '</div><h2 id="dlgT">Empfehlung pflanzen</h2><div id="empfB"></div><label class="sysRow"><span>Für jedes freie Beet etwas vorschlagen</span><input type="checkbox" id="empfAn"' + (st.empf ? ' checked' : '') + '></label>', (el) => {
    const zeig = () => {
      const M = mischung(b, d, nr), n = Math.min(5, mischKand(b, d).length);
      el.querySelector('#empfB').innerHTML = !M ? '<p>Gerade passt hier nichts Neues hinein.</p>' : beetBild(b, (c) => { const e = M.S.find((x) => x[0] === c); return e && [e[1]]; }) + '<p class="empfL">' + M.ks.map((x) => (typeof CROP !== 'undefined' && CROP[x] && typeof pflBild === 'function' ? '<canvas class="empfDot" width="32" height="32" data-pfl="' + esc(x) + '" aria-label="' + esc(nmK(x)) + '"></canvas>' : '<i style="--c:' + (COL[x] || UIC.kulturKurz) + '"></i>')).join('') + '<span>' + mischSatz(M) + '</span></p><div class="btnrow"><button class="btn" id="empfJa">Pflanzen</button>' + (n > 1 ? '<button class="btn ghost" id="empfNeu">Andere Mischung</button>' : '') + '</div>';
      if (M) { zeichnePflCanvas(el); el.querySelector('#empfJa').onclick = () => { zuDlg(); czPick = false; if (CMD.mische(M)) { figDo(bedSpot(b), 'kneel', LINE.plant, FX.plant, 'plant'); undoToast(esc(listK(M.ks.map(nmK))) + (M.ks.length > 1 ? ' sind' : ' ist') + ' im Beet'); renderPanel(); } }; const a = el.querySelector('#empfNeu'); if (a) a.onclick = () => { nr++; zeig(); }; }
    };
    zeig(); el.querySelector('#empfAn').onchange = (e) => { st.empf = e.target.checked; save(); renderPanel(); };
  });
};
ACT.empf = () => empfDialog(cells[st.sel].b);
// Schalter an: Ein freies Beet steht mit einem Vorschlag in den Aufgaben
const empfTasks = (d) => (!st.empf || st.watch || st.tut != null ? [] : BEDS.filter((b) => beetFreiGanz(b, d) && mischRoh(b, d).length).map((b) => ({ key: 'empf|' + b.id, b: b.n, act: 'empf', icon: 'free', btn: 'Ansehen', w: 5, sig: b.n + '|empf', line: beetN(b) + ' ist frei: Ich habe einen Vorschlag' })));
// ---- Junge Pflanze in ein anderes Beet umsetzen (K3-Restpunkt) ----
CMD.umpflanzen = (fromK, toK) => {
  const d = today(), src = cells[fromK], dst = cells[toK];
  if (!src || !dst || src === dst) return false;
  const p = phaseOf(src, d);
  if (!p || isPerennial(p.k) || !czFree(dst, d)) return false;
  const pl = newPlanFor(dst, p.k, 'now', d);
  if (!pl) return false;
  pushUndo();
  src.plan[src.plan.indexOf(p)] = Object.assign({}, p, { stop: d });
  src.ch = mainK(src);
  herkSetz(pl, dst.plan, d);
  setPlan(dst, pl, p.k, 'now');
  afterPlan();
  return true;
};
ACT.czMove = () => {
  const c = cells[st.sel], d = today(), p = c && phaseOf(c, d);
  if (!p || isPerennial(p.k)) return;
  const ziele = BEDS.filter((b) => b !== c.b).map((b) => [b, b.cells.find((q) => czFree(q, d))]).filter((x) => x[1]);
  if (!ziele.length) { toast('In keinem anderen Beet ist gerade ein freies Feld.'); return; }
  modal('<div class="kicker">' + esc(beetN(c.b)) + '</div><h2 id="dlgT">' + esc(nmK(p.k)) + ' umsetzen</h2><div class="tourPick">'
    + ziele.map(([b, q], i) => '<button data-mv="' + i + '"><b>' + esc(beetN(b)) + '</b><span>Auf freies Feld umsetzen</span></button>').join('')
    + '</div>', (el) => {
    el.querySelectorAll('[data-mv]').forEach((btn) => {
      btn.onclick = () => {
        const [b, q] = ziele[+btn.dataset.mv];
        zuDlg();
        if (CMD.umpflanzen(c.k, q.k)) {
          figDo(q, 'kneel', LINE.plant, FX.plant, 'plant');
          undoToast(nmK(p.k) + ' in ' + beetN(b) + ' umgesetzt');
          focusBed(b.n, q.k);
          renderPanel();
        }
      };
    });
  });
};

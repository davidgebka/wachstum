// ---------- Durch den Schneewinter (S4): essen, einlegen, Platz schaffen (Regeln: 28y-vorrat.js, Fenster: 85s-haltbar.js) ----------
const vorratTag = (d) => {
  const w = winterVon(st.year, d); if (w == null) return; const V = vorratV(), vor = zweckStufe(REG.vorrat.stufen, V.b).i; if (V.w !== w) { V.w = w; V.n = 0; }
  if (V.r < 1) { const id = vorratNaechst(); if (!id) { if (V.o) { V.o = ''; toast('Der eigene Vorrat ist aufgegessen. Bis neuer da ist, gibt es Gekauftes.', () => haltDialog(), 'Ansehen'); } return; } st.glas[id]--; if (st.glas[id] < 1) delete st.glas[id]; V.o = id; V.r = haltDef(id).mahl; }
  V.r--; V.n++; V.b = Math.max(V.b, V.n); goal('winter1'); if (V.b >= 60) goal('winter60'); const T = zweckStufe(REG.vorrat.stufen, V.b); if (!T.E) goal('winter4');
  if (T.i > vor) { JOUR.push({ t: 'note', y: st.year, d, txt: 'Der Vorrat reicht ' + T.da[1] + '. ' + T.da[2] }); zweckDank('Dein Vorrat reicht ' + T.da[1], T.da[2], () => haltDialog()); }
};
// ---- Platz schaffen ----
const platzNein = (a) => (!vorratAn() || !REG.vorrat.platz[a] || (vorratV().p[a] || 0) >= PLATZMAX ? 'Mehr geht nicht.' : GARD.build && GARD.build.k === 'platz' && GARD.build.art === a ? 'Wird gerade gebaut.' : bqList().some((q) => q.k === 'platz' && q.art === a) ? 'Steht in der Bauliste.' : GARD.build && bqList().length >= BQUEUE_MAX ? bauGrund() : '');
CMD.platz = (a) => { if (platzNein(a)) return false; CMD.build({ k: 'platz', art: a, steps: [['any', 2, REG.vorrat.platz[a][0]]] }); return true; };
const platzFertig = (B) => { const p = vorratV().p; p[B.art] = Math.min(PLATZMAX, (p[B.art] || 0) + 1); toast(REG.vorrat.platz[B.art][0] + ' ist fertig: ' + PLATZPLUS + ' Plätze mehr.', () => haltDialog(), 'Ansehen'); if (isCozy()) say(sayV('build_done'), 3200); save(); };
// ---- Aufgaben: einlegen, was gerade geht; Platz schaffen, wenn alles voll ist ----
const vorratKann = (d) => REG.haltbar.sachen.filter((s) => s.mahl && !haltWarum(s, d)).sort((a, b) => (st.glas[a.id] || 0) - (st.glas[b.id] || 0) || b.mahl - a.mahl);
const platzWunsch = (d) => { const s = REG.haltbar.sachen.find((q) => q.mahl && haltZeit(q, d) && haltVoll(q) && haltDa(q.k) >= q.kg && !platzNein(haltArt(q))); return s ? haltArt(s) : null; };
const vorratTasks = (d) => {
  const k = vorratKann(d)[0], p = !k && platzWunsch(d), T = (act, btn, w, line) => [{ key: act + '|' + st.year + '|' + d, b: -1, act, icon: 'ripe', btn, w, sig: act, line }];
  return k ? T('vorrat', 'Einlegen', 1.4, 'Für den Winter: ' + k.n.replace(/ \(.*/, '') + ' ' + haltT(k).tun) : p ? T('platz', 'Ausbauen', 1.1, 'Kein Platz mehr für Vorrat: ' + REG.vorrat.platz[p][0] + ' bauen') : [];
};
const vorratTun = (t) => {
  const d = today(); if (t.act === 'platz') { const p = platzWunsch(d); if (p && CMD.platz(p)) { figDo(shedVorn(), 'kneel', sayV('build_go'), heart); if (!selbst) toast(REG.vorrat.platz[p][0] + ': Morgen geht es los.'); renderPanel(); } return; }
  if (!selbst) { haltDialog(); return; } const s = vorratKann(d)[0]; if (s && CMD.trocknen(s.id)) { figDo(shedVorn(), 'basket', wahl(REG.vorrat.say), heart); renderPanel(); }
};
// ---- Maß und Fensterteile ----
const vorratMass = () => {
  const V = vorratV(), d = Math.floor(st.day), w = winterVon(st.year, d), L = winterLang(), n = vorratTage(), jetzt = w != null && V.w === w ? V.n : 0, T = zweckStufe(REG.vorrat.stufen, w != null ? jetzt + n : n);
  return w != null ? { kopf: jetzt + (jetzt === 1 ? ' Wintertag' : ' Wintertage') + ' vom eigenen Vorrat', rest: n ? 'Er reicht noch ' + n + (n === 1 ? ' Tag' : ' Tage') : 'Gerade ist nichts mehr da', p: Math.max(0.03, jetzt / L) }
    : { kopf: 'Vorrat für ' + n + ' von ' + L + ' Wintertagen', rest: T.E ? 'Noch ' + (T.E[0] - n) + ', dann reicht er ' + T.E[1] : 'Er reicht den ganzen Winter', p: Math.max(0.03, Math.min(1, n / L)) };
};
const vorratKopf = () => { const R = REG.vorrat, V = vorratV(); return '<div class="note">' + esc(R.t) + ' Der Winter dauert hier vom ' + fmt(R.von) + ' bis zum ' + fmt(R.bis) + '.</div>' + zweckMass(vorratMass()) + (V.b ? '<div class="note">Bester Winter: ' + V.b + (V.b === 1 ? ' Tag' : ' Tage') + ' mit eigenem Essen.</div>' : ''); };
const platzTeil = () => '<h3>Mehr Platz</h3>' + Object.entries(REG.vorrat.platz).map(([a, [n, t]]) => { const B = GARD.build && GARD.build.k === 'platz' && GARD.build.art === a, w = B ? buildLine(GARD.build) : platzNein(a), da = (st.darre || []).filter((e) => haltArt(haltDef(e.id)) === a).length; return zeileB(n, t + ' Belegt: ' + da + ' von ' + haltMax(a) + '. ' + w, 'data-vp="' + a + '"', 'Bauen', !!w); }).join('');
const platzKnoepfe = (el) => el.querySelectorAll('[data-vp]').forEach((b) => { b.onclick = () => { if (!CMD.platz(b.dataset.vp)) return; figDo(shedVorn(), 'kneel', sayV('build_go'), heart); haltDialog(); renderPanel(); }; });
Object.assign(ZWECK.vorrat, { zeile: () => zweckMass(vorratMass(), 'trocknen'), tasks: vorratTasks, tun: vorratTun, tag: vorratTag, karte: (run) => [REG.vorrat.n, 'Vorrat für ' + vorratTage() + ' Wintertage. Einlegen, trocknen, im Schnee lagern', run(() => haltDialog())] });

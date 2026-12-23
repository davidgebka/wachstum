// ---------- Samen, Jungpflanze oder veredelt: Auswahl im Beet und beim Planen, Vergleich (Rechnung: 28k-herkunft.js) ----------
const herkAn = (p) => p.hk || (preOf(p) && p.a - PRE[p.k] >= 1 ? 's' : 'j');
const herkSeg = (k, an, attr, nein) => '<div class="seg abst" role="group" aria-label="Woher die Pflanze kommt">' + herkArten(k).map((h) => '<button ' + attr(h) + ' aria-pressed="' + (an === h) + '"' + (nein && nein(h) ? ' disabled' : '') + '>' + HERK[h].n + '</button>').join('') + '</div>';
// Zeile unter der Pflanzung i: solange sie geplant oder höchstens drei Tage alt ist, lässt sich die Herkunft ändern
const herkRow = (c, i, all) => {
  const p = c.plan[i], d = today(); if (!p || !herkArten(p.k).length) return ''; if (p.a < d - 3) return p.hk ? '<div class="note">' + HERK[p.hk].lang + '.</div>' : '';
  const an = herkAn(p); return herkSeg(p.k, an, (h) => 'data-act="herk" data-i="' + i + '" data-h="' + h + '"' + (all ? ' data-all="1"' : ''), (h) => h === 's' && an !== 's' && !herkSaat(c, p.k, d)) + '<div class="note">' + HERK[an].t + ' <button class="mini" data-act="herkInfo" data-k="' + p.k + '">Vergleichen</button></div>';
};
CMD.herkunft = (k, i, h, all) => {
  const c = cells[k], p = c && c.plan[i], d = today(); if (!p || !sanHerk(p.k, h) || p.a < d - 3) return false; const saat = h === 's' && p.a - PRE[p.k] < d ? herkSaat(c, p.k, d) : p.a; if (!saat) return false; pushUndo();
  (all ? c.b.cells : [c]).forEach((q) => { q.plan.forEach((x, n) => { if (x.k !== p.k || (all ? Math.abs(x.a - p.a) > 7 : x !== p)) return; const v = saat !== p.a ? x.a + (saat - p.a) : x.a; q.plan[n] = mkPhase(x.k, v, { v: x.v, ab: x.ab, hk: h }); }); fixOverlap(q.plan); q.ch = mainK(q); });
  st.hpick[p.k] = h; afterPlan(!!all); return saat;
};
ACT.herk = (el) => { const c = cells[st.sel], p = c.plan[+el.dataset.i], k = p && p.k, vor = p && p.a, a = CMD.herkunft(st.sel, +el.dataset.i, el.dataset.h, !!el.dataset.all); if (a && a !== vor) undoToast(nmK(k) + ' steht jetzt auf der Fensterbank und kommt am ' + fmt(a) + ' ins Beet.'); renderPanel(); };
const herkInfo = (k) => {
  const pkt = (n) => '<span class="hkP" role="img" aria-label="' + ['wenig', 'mittel', 'viel'][n - 1] + '">' + '●'.repeat(n) + '<i>' + '●'.repeat(3 - n) + '</i></span>', A = k ? herkArten(k) : ['s', 'j', 'v'];
  modal('<div class="kicker">' + (k ? esc(nmK(k)) : 'Beete & Boden') + '</div><h2 id="dlgT">Samen, Jungpflanze oder veredelt?</h2><table class="shop hkT"><thead><tr><th></th>' + A.map((h) => '<th>' + HERK[h].n + '</th>').join('') + '</tr></thead><tbody>' + [['Preis', 'preis'], ['Arbeit', 'arbeit'], ['Risiko', 'risiko'], ['Robust', 'robust']].map(([n, f]) => '<tr><td>' + n + '</td>' + A.map((h) => '<td>' + pkt(HERK[h][f]) + '</td>').join('') + '</tr>').join('') + '</tbody></table>'
    + A.map((h) => '<div class="note"><b>' + HERK[h].n + (h === 's' && k ? ', ' + PRE[k] + ' Tage Fensterbank' : '') + ':</b> ' + HERK[h].t + ok(HERK[h].beleg) + '</div>').join('') + (k ? '' : '<div class="note">Veredelt gibt es Tomate, Paprika, Aubergine, Gurke und Melone. Du wählst im Beet, direkt nach dem Pflanzen, oder beim Planen.</div>'));
};
ACT.herkInfo = (el) => herkInfo(el.dataset.k);
ACT.plHerk = (el) => { const P = plS(); P.hk = el.dataset.h; st.hpick[P.x] = P.hk; if (P.hk === 's') { const a = herkSaat(cells[st.sel], P.x, today()); if (a) P.a = Math.max(P.a, a); } refresh(true); };

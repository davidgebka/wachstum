// ---------- Gärtner-Stufen zeigen: Zeile, Fenster, Karte beim Aufstieg (Tabelle: 12d-stufen.js) ----------
const stufRest = () => { const s = gstufe(); return s > 3 ? 0 : Math.max(1, GAB[s + 1] - stufZiele()); };
const zielZ = (n) => (n === 1 ? 'ein Ziel' : n + ' Ziele');
const stufZeile = () => {
  const s = gstufe(), an = stufenAn(), von = GAB[s], bis = GAB[s + 1], p = !an || s > 3 ? 1 : Math.min(1, Math.max(0.04, (stufZiele() - von) / (bis - von)));
  return '<button class="stufZ" data-act="stufen" data-swap><span><b>' + GSTUFE[s] + '</b><small>' + (!an ? 'Alles freigeschaltet' : s > 3 ? 'Höchste Stufe erreicht' : 'Noch ' + zielZ(stufRest()) + ' bis „' + GSTUFE[s + 1] + '“') + '</small></span><i class="stufB"><i style="width:' + Math.round(p * 100) + '%"></i></i></button>';
};
// bis zu welcher Stufe die Karte schon kam: je Garten, in alten Gärten für die Person
const stufGez = (s) => { const o = st.stuf || PROFILE, k = st.stuf ? 'g' : 'gsGez'; if (s != null) o[k] = s; return o[k]; };
const stufenDialog = () => {
  const s = gstufe(), an = stufenAn(), L = []; for (let i = s; i > 0; i--) if (neuesVon(i).length) L.push(i);
  modal('<div class="kicker">' + stufZiele() + ' Ziele geschafft</div><h2 id="dlgT">' + GSTUFE[s] + '</h2>'
    + '<div class="note">' + (s > 3 ? 'Mehr geht nicht: Du hast die höchste Stufe erreicht.' : 'Noch ' + zielZ(stufRest()) + ' bis „' + GSTUFE[s + 1] + '“.') + (st.stuf ? ' Jeder neue Garten beginnt wieder bei der ersten Stufe.' : ' Ziele aus allen deinen Gärten zählen zusammen.') + '</div>'
    + (an ? L.map((i) => '<h3>Neu seit „' + GSTUFE[i] + '“</h3><div class="tourPick">' + neuesVon(i).map((k) => '<button data-neues="' + k + '"><b>' + esc(NEUES[k].n) + '</b><span>' + esc(NEUES[k].x) + '</span></button>').join('') + '</div>').join('') : '<div class="note">In diesem Spiel ist alles von Anfang an frei.</div>')
    + (an && s < 4 && neuesVon(s + 1).length ? '<h3>Als Nächstes: ' + GSTUFE[s + 1] + '</h3><p class="sperr">' + esc(neuesVon(s + 1).map((k) => NEUES[k].n).join(', ')) + '</p>' : '')
    + fundHtml()
    + '<div class="btnrow"><button class="btn ghost" data-x="ziele">Alle Ziele</button><button class="btn ghost" data-x="um">' + (an ? 'Alles freischalten' : 'Mit Stufen spielen') + '</button></div>', (el) => {
    el.querySelectorAll('[data-neues]').forEach((b) => { b.onclick = () => { dlgClose = null; dlg.close(); NEUES[b.dataset.neues].f(); }; });
    el.querySelector('[data-x=ziele]').onclick = () => naturBuch('ziele');
    el.querySelector('[data-x=um]').onclick = () => { stufenSetz(!an); dlg.close(); toast(an ? 'Alles ist frei.' : gstufe() > 3 ? 'Die Stufen sind an. Du hast schon alles frei.' : 'Die Stufen sind an. Neues kommt mit deinen Zielen dazu, Gebautes bleibt stehen.'); };
  });
};
ACT.stufen = () => stufenDialog();
const stufenSetz = (an) => { PROFILE.stufen = !!an; PROFILE.allesFrei = !an; stufGez(gstufe()); if (!darf('planen') && !isCozy()) setStufe('cozy'); stufenCss(); updModeSeg(); refresh(true); renderPanel(); save(); };
// Knöpfe, die noch nicht dran sind, verschwinden über eine einzige Stilregel: Das gilt auch für alles, was später gezeichnet wird
const stufSt = document.head.appendChild(document.createElement('style')); let stufKey = null;
const stufenCss = () => { const zu = Object.keys(NEUES).filter((k) => NEUES[k].el && !darf(k)), key = zu.join(); if (key === stufKey) return; stufKey = key; stufSt.textContent = zu.length ? zu.flatMap((k) => NEUES[k].el).join(',') + '{display:none!important}' : ''; };
// Aufstieg: eine Karte, sobald gerade nichts anderes steht. Ohne Stufen nur eine kurze Meldung
const stufenAuf = () => {
  const s = gstufe(); stufenCss(); if (stufGez() == null) stufGez(s); if (s <= stufGez()) return false;
  stufGez(s); save(); if (!stufenAn()) { toast('Du bist jetzt „' + GSTUFE[s] + '“.'); return true; }
  const N = neuesVon(s); renderPanel();
  zettel({ i: 'stufe', k: 'Neue Stufe', t: GSTUFE[s], x: N.length ? 'Neu für dich: ' + N.map((k) => NEUES[k].n).join(', ') + '.' : 'Weiter so!', b: 'Ansehen' });
  return true;
};

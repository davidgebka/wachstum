// ---------- Ausbauten dort anbieten, wo sie fehlen; Fenster „Mehr Wasser“ ----------
// ausbau(k): Zeile mit Bauen-Knopf für einen Ausbau aus UPS (28-schuppen.js); ausbauKlick verdrahtet alle Knöpfe eines Fensters.
const ausbau = (k, grund) => { if ((GARD.ups || {})[k] || !upFrei(k)) return ''; const B = GARD.build, X = UPS[k], n = buildDays(X.steps), baut = B && B.k === 'up' && B.up === k, wartet = bqList().some((q) => q.k === 'up' && q.up === k), voll = B && bqList().length >= BQUEUE_MAX; return '<div class="act"><p><b>' + X.n + '</b><br>' + (baut ? 'Wird gerade gebaut.' : wartet ? 'Steht in der Bauliste.' : (grund ? grund + ' ' : '') + X.t) + '</p>' + (baut || wartet ? '' : '<button class="btn" data-ub="' + k + '"' + (voll ? ' disabled' : '') + '>' + bauKnopf('Bauen, ' + n + (n === 1 ? ' Tag' : ' Tage')) + '</button>') + '</div>'; };
// Läuft schon eine Baustelle, reihen sich weitere in die Bauliste ein
const ausbauWarum = () => (GARD.build ? '<div class="note" data-bw="1"><b>Gerade wird gebaut: ' + esc(buildName(GARD.build)) + '.</b> ' + (bqList().length < BQUEUE_MAX ? 'Weitere Bauten kannst du mit „Danach bauen“ einreihen.' : bauFrei() + '.') + '</div>' : '');
const ausbauKlick = (el, neu) => el.querySelectorAll('[data-ub]').forEach((b) => { b.onclick = () => { const k = b.dataset.ub; if (GARD.build && bqList().length >= BQUEUE_MAX) return; CMD.build({ k: 'up', up: k, on: true, steps: UPS[k].steps }); neu(); renderPanel(); }; });
// Wasser wird knapp: der Speicher stand WLEER Tage leer, oder WHAND Mal wurde dieses Jahr von Hand gegossen
const WLEER = 10, WHAND = 12;
const wasserHand = (d) => ACTS.filter((e) => e.t === 'water' && !e.arm && (e.y || Y0) === st.year && e.d <= d && BEDS.some((b) => b.id === e.b)).length;
const tonne2Da = () => GIBT.speicher && !GARD.tank2 && !tankMass().frei;
// Was es hier überhaupt gibt und noch fehlt, das Nützlichste zuerst; ein Sprenkler braucht Hahn oder Pumpe und kommt erst danach
const wasserAlle = () => (tonne2Da() ? ['tonne2'] : []).concat(['tank500', 'gefaelle', 'hahn', 'pump', 'sprinkler'].filter((k) => !(GARD.ups || {})[k] && upFrei(k) && (k !== 'sprinkler' || hahnOn() || (GARD.ups || {}).pump)));
const wasserRat = (d) => { const leer = GIBT.speicher && dryDays(dI(d)) >= WLEER, hand = wasserHand(d) >= WHAND; return wasserAlle().filter((k) => (k === 'tonne2' || k === 'tank500' ? leer : k === 'pump' || k === 'sprinkler' ? hand : leer || hand)); };
const wasserGrund = (d) => { const l = GIBT.speicher ? dryDays(dI(d)) : 0; return l >= WLEER ? SPN() + ' war dieses Jahr ' + l + ' Tage leer.' : 'Du hast dieses Jahr schon ' + wasserHand(d) + '&#8209;mal von Hand gegossen.'; };
const SPN = () => ({ ibc: 'Der Container', fass: 'Das Holzfass', zisterne: 'Die Zisterne', ring: 'Die Zisterne', amamizu: 'Der Wandtank' }[tankArtK()] || 'Die Regentonne');
const wasserDialog = () => {
  const draw = (el) => {
    const d = today(), rat = wasserRat(d), alle = wasserAlle(), zeile = (k) => (k === 'tonne2' ? '<div class="act"><p><b>Zweiter Speicher</b><br>Steht daneben und fängt mehr Regen für trockene Wochen auf.</p><button class="btn" data-t2="1">Aufstellen</button></div>' : ausbau(k));
    el.querySelector('#waBox').innerHTML = (alle.some((k) => k !== 'tonne2') ? ausbauWarum() : '') + (rat.length ? '<div class="note"><b>' + wasserGrund(d) + '</b> Das hilft jetzt:</div>' + rat.map(zeile).join('') : '')
      + (alle.length > rat.length ? (rat.length ? '<h3>Gibt es auch</h3>' : '') + alle.filter((k) => !rat.includes(k)).map(zeile).join('') : '') + (alle.length ? '' : '<div class="note">Hier ist alles ausgebaut.</div>')
      + (GIBT.speicher ? '<div class="btnrow"><button class="btn ghost" data-ta="1">Anderer Regenspeicher</button></div>' : '');
    ausbauKlick(el, () => draw(el));
    const t2 = el.querySelector('[data-t2]'), ta = el.querySelector('[data-ta]'); if (t2) t2.onclick = () => { CMD.tank2(); draw(el); renderPanel(); }; if (ta) ta.onclick = () => { zuDlg(); tankDialog(); };
  };
  modal('<div class="kicker">Wasser</div><h2 id="dlgT">Mehr Wasser</h2><div id="waBox"></div>', (el) => draw(el));
};
OBJRUN.wasserRat = () => wasserDialog(); ACT.wasserRat = () => wasserDialog();
// Karte in Garten und Beet: nur wenn das Wasser knapp ist und es etwas zu bauen gibt
const wasserKarte = (d) => { const r = wasserRat(d); if (!r.length || (GARD.build && GARD.build.k === 'up' && r.includes(GARD.build.up))) return '';
  return '<div class="czCard"><span class="czIco"><svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true"><rect x="6" y="5" width="12" height="16" rx="3" fill="' + UIC.tonneIcon + '"/><ellipse cx="12" cy="5.6" rx="6" ry="1.8" fill="' + UIC.tonneIconHell + '"/><path d="M6 10.5h12M6 16h12" stroke="' + UIC.tonneIconStrich + '" stroke-width="1.2"/></svg></span><p>' + wasserGrund(d) + '<small>Hilft: ' + r.slice(0, 2).map((k) => (k === 'tonne2' ? 'ein zweiter Speicher' : UPS[k].n)).join(' oder ') + '</small></p>' + tunKnopf('Ansehen', 'data-act="wasserRat"') + '</div>'; };

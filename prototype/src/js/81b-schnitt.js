// ---------- Obstbaum schneiden (58-astwerk.js): Ast anzeigen, ansehen, abschneiden ----------
// Mit der Maus: Zeigen erklärt den Trieb, Klicken schneidet. Auf dem Handy: erster Tipp erklärt, zweiter schneidet. Starkes Einkürzen fragt immer nach.
let SN = null; // { id, az: Blickrichtung, n: gewähltes Stück als „k|g“, sicher }
const SNTEXT = {
  konkurrenz: ['Konkurrenztrieb', 'Er wächst steil neben der Mitte hoch und macht ihr den Platz streitig. Weg damit, direkt am Ansatz.'],
  schoss: ['Wasserschosse', 'Senkrechte Triebe ohne Früchte. Sie nehmen der Krone das Licht.'],
  innen: ['Triebe nach innen', 'Sie wachsen quer durch die Krone und reiben an anderen Ästen. Ohne sie kommt Licht hinein und das Laub trocknet schneller.'],
  alt: ['Altes Fruchtholz', 'Es hängt durch und trägt nur noch kleine Früchte. Auf einen jungen Trieb zurückschneiden.'],
  spitze: ['Spitze des Asts', 'Auf den flacheren Seitenast darunter ableiten: Die Krone wird kleiner, der Ast bleibt ruhig.'],
  leit: ['Leitast', 'Er trägt die Krone und bleibt normalerweise stehen. Wer ihn kappt, bekommt im nächsten Jahr viele Wasserschosse.'],
  seite: ['Seitenast', 'Wächst nach außen und trägt. Der darf bleiben.'], spiess: ['Junges Fruchtholz', 'Hier sitzen die Blütenknospen. Unbedingt stehen lassen.']
};
const snBild = (t, d) => {
  const G = groupsAt(t, d), A = astwerk(t, G, d), W = schnittstellen(t, G, d), z = SN.az * Math.PI / 180, c = Math.cos(z), s = Math.sin(z), stem = ulOf(t.art, t.ul).stem;
  const P0 = (p) => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c], alle = A.flatMap((q) => [P0(q.a), P0(q.b)]), b = Math.max(0.5, ...alle.map((p) => Math.abs(p[0]))) + 0.12, y0 = stem * 0.6, h = Math.max(stem + 0.5, ...alle.map((p) => p[1])) + 0.1 - y0;
  const VW = 440, VH = 330, m = Math.min(VW / (2 * b), VH / h), X = (p) => (VW / 2 + p[0] * m).toFixed(1), Y = (p) => (VH - (p[1] - y0) * m).toFixed(1), lin = (q, w, col, x) => { const a = P0(q.a), e = P0(q.b); return '<line x1="' + X(a) + '" y1="' + Y(a) + '" x2="' + X(e) + '" y2="' + Y(e) + '" stroke="' + col + '" stroke-width="' + w.toFixed(1) + '" stroke-linecap="round"' + (x || '') + '/>'; };
  const T = STYLE.topf, farbe = { konkurrenz: T.terrakotta, schoss: T.maigruen, innen: T.terrakotta, alt: T.schiefer, spitze: T.bronze, leit: T.holz, seite: T.bronze, spiess: T.waldgruen };
  const tief = (q) => (P0(q.a)[2] + P0(q.b)[2]) / 2, S = A.slice().sort((p, q) => tief(p) - tief(q)), id = (q) => (q.k || q.art) + '|' + q.g;
  let g = lin({ a: [0, 0, 0], b: [0, stem + 0.05, 0] }, Math.max(7, 2.2 * m * Math.min(0.16, 0.035 + 0.009 * t.s.age)), T.holz);
  S.forEach((q) => { const an = SN.n === id(q), w = Math.max(q.art === 'spiess' ? 2 : 2.6, 2 * q.r * m * 0.9); g += '<g class="snAst" data-sn="' + id(q) + '" data-art="' + q.art + '">' + (an ? lin(q, w + 6, q.k && q.k !== 'kopf' ? T.ocker : T.sand) : '') + lin(q, w, farbe[q.art], q.art === 'alt' ? ' stroke-dasharray="5 2"' : '') + '</g>'; });
  W.forEach((q) => { const p = P0(q.p); g += '<circle class="snWunde" cx="' + X(p) + '" cy="' + Y(p) + '" r="' + Math.max(3.6, q.r * m).toFixed(1) + '" fill="' + T.stroh + '" stroke="' + T.dunkelholz + '" stroke-width="1.4"/>'; });
  return '<svg viewBox="0 0 ' + VW + ' ' + VH + '" id="snBild" role="img" aria-label="Baum mit allen Ästen, zum Schneiden antippen">' + g + '</svg>';
};
const snInfo = (t, d) => {
  if (!SN.n) { const n = pruneSuggest(t, d).filter(([k]) => k !== 'bind').length; return '<b>' + (n ? 'Zeig auf einen Trieb' : 'Dieser Baum braucht gerade keinen Schnitt') + '</b><span>Grün: Wasserschosse. Orange: Triebe, die stören. Grau: altes Fruchtholz. Braun trägt die Krone. ' + esc(cutNote(t, d)) + '</span>'; }
  const [k, g] = SN.n.split('|'), art = SN.art, [n, txt] = SNTEXT[art] || SNTEXT.leit; if (!CUTK[k]) return '<b>' + n + '</b><span>' + txt + '</span>';
  const why = treeCan('cut', t.id, { k, g: +g }, d), schon = hasTact('cut', t.id, d, +g, k);
  return '<b>' + n + '</b><span>' + txt + (why ? ' <em>' + esc(why) + '.</em>' : schon ? ' <em>Hier hast du heute schon geschnitten.</em>' : '') + '</span>' + (why || schon ? '' : '<button class="btn" data-snx="cut">' + (k === 'kopf' ? SN.sicher ? 'Wirklich kappen' : 'Trotzdem einkürzen' : CUTK[k][0]) + '</button>');
};
const snZeig = (el, t) => {
  const d = Math.floor(st.day); el.querySelector('.snB').innerHTML = snBild(t, d); el.querySelector('.snI').innerHTML = snInfo(t, d);
  const x = el.querySelector('[data-snx]'); if (x) x.onclick = () => snCut(el, t);
};
const snCut = (el, t) => {
  const [k, g] = (SN.n || '').split('|'), d = Math.floor(st.day); if (!CUTK[k]) return; if (k === 'kopf' && !SN.sicher) { SN.sicher = true; snZeig(el, t); return; }
  if (!CMD.tact('cut', t.id, { k, g: +g })) { snZeig(el, t); return; }
  SN.n = null; SN.sicher = false; SN.liste.push([k, +g, d]); if (typeof sfx === 'function') sfx('Tcut'); el.querySelector('[data-snr]').hidden = false; snZeig(el, treeById(t.id));
};
const schnittDialog = (t) => {
  if (!t) return; SN = { id: t.id, az: SN && SN.id === t.id ? SN.az : 0, n: null, liste: [] }; const d = Math.floor(st.day);
  modal('<div class="kicker">' + esc(treeShort(t)) + '</div><h2 id="dlgT">Baum schneiden</h2><div class="snI" aria-live="polite"></div><div class="snB"></div><div class="btnrow snDreh"><button class="btn ghost" data-snd="-45" aria-label="Baum nach links drehen">‹ Drehen</button><button class="btn ghost" data-snd="45" aria-label="Baum nach rechts drehen">Drehen ›</button><button class="btn ghost" data-snr hidden>Letzten Schnitt zurück</button></div>',
    (el) => {
      const B = el.querySelector('.snB'), wahl = (e) => { // der nächste Trieb unter dem Zeiger; liegen mehrere übereinander, gewinnt der dünnere
        const svg = B.querySelector('svg'), M = svg.getScreenCTM(); if (!M) return null; const px = (e.clientX - M.e) / M.a, py = (e.clientY - M.f) / M.d; let best = null, bv = 9;
        svg.querySelectorAll('.snAst').forEach((q) => { const l = q.lastElementChild, [ax, ay, bx, by, w] = ['x1', 'y1', 'x2', 'y2', 'stroke-width'].map((k) => +l.getAttribute(k)), ux = bx - ax, uy = by - ay, f = Math.max(0, Math.min(1, ((px - ax) * ux + (py - ay) * uy) / (ux * ux + uy * uy || 1))), v = Math.max(0, Math.hypot(px - ax - f * ux, py - ay - f * uy) - w / 2) + w * 0.05; if (v < bv) { bv = v; best = [q.dataset.sn, q.dataset.art]; } });
        return best; };
      const nimm = (w) => { if (!w || (w[0] === SN.n && w[1] === SN.art)) return false; SN.n = w[0]; SN.art = w[1]; SN.sicher = false; snZeig(el, treeById(t.id)); return true; };
      let zeiger = 'mouse'; B.addEventListener('pointerdown', (e) => { zeiger = e.pointerType; }); B.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') nimm(wahl(e)); });
      B.addEventListener('click', (e) => { const w = wahl(e); if (!w) return; const neu = nimm(w); if (neu && zeiger !== 'mouse') return; if (w[0].slice(0, 4) !== 'kopf') snCut(el, treeById(t.id)); });
      el.querySelectorAll('[data-snd]').forEach((q) => { q.onclick = () => { SN.az += +q.dataset.snd; snZeig(el, treeById(t.id)); }; });
      el.querySelector('[data-snr]').onclick = (e) => { const [k, g, q] = SN.liste.pop(); CMD.untact('cut', t.id, q, g, k); e.currentTarget.hidden = !SN.liste.length; SN.n = null; snZeig(el, treeById(t.id)); };
      dlgClose = () => { const n = SN.liste.length; if (n) figDo(treeSpot(treeById(t.id)), 'kneel', TLINE.cut, null, 'Tcut'); renderPanel(); }; snZeig(el, t);
    });
};
ACT.schnitt = () => schnittDialog(treeSel());

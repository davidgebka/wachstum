// ---------- Neu anfangen: Startgarten würfeln und als Plan ansehen (Etappe F6, Modell in 29c-wuerfeln.js) ----------
let WURF = null;
const wurfPlan = (g) => {
  const W = g.lawn.w, D = g.lawn.d, k = 30, F = STYLE.topf, X = (x) => (x + W / 2) * k, Z = (z) => (z + 0.2 + D / 2) * k, v = GEL.veranda, T = GEL.terrasse, K = SHEDSIZE[(g.shed.kit || {}).size] || SHEDSIZE.mittel;
  const kasten = (x, z, w, d, c, t) => '<rect x="' + X(x - w / 2) + '" y="' + Z(z - d / 2) + '" width="' + w * k + '" height="' + d * k + '" rx="4" fill="' + c + '"/>' + (t ? '<text x="' + X(x) + '" y="' + (Z(z) + 6) + '" text-anchor="middle" font-size="17" fill="' + F.papier + '">' + t + '</text>' : '');
  let s = '<svg viewBox="0 0 ' + W * k + ' ' + D * k + '" style="width:100%;border-radius:12px;display:block" role="img" aria-label="Plan des neuen Gartens von oben"><rect width="100%" height="100%" fill="' + (regCan('lawn') ? F.blattgruen : F.lehm) + '"/>';
  if (T) s += '<rect width="100%" height="' + T.d * k + '" fill="' + F.sand + '"/><rect y="' + (T.d * k - 4) + '" width="100%" height="8" fill="' + F.schiefer + '"/>';
  if (v) s += kasten(-W / 2 + v.d / 2, Math.max(-0.2, -0.2 - D / 2 + (T ? T.d : 0) + 4.35), v.d, 6, F.holz, 'Haus');
  if (GEL.bach) s += '<rect x="' + X(W / 2 - OST0 - 0.34) + (T ? '" y="' + T.d * k : '') + '" width="' + 0.68 * k + '" height="100%" fill="' + F.schieferblau + '"/>';
  g.paths.forEach((p) => { s += kasten(p[0], p[1], p[2], p[3], F.papier); });
  if (!v) s += kasten(g.shed.x, g.shed.z, K.w, K.d, F.terrakotta, 'Schuppen');
  g.beds.forEach((b) => { s += kasten(b.x, b.z, b.rows[0].length * CELL, b.rows.length * CELL, F.dunkelholz || F.holz, b.id); }); s += kasten(g.heap.x, g.heap.z, 0.9, 0.9, F.holz, 'K');
  g.trees.forEach((t) => { s += '<circle cx="' + X(t.x) + '" cy="' + Z(t.z) + '" r="' + k + '" fill="' + F.waldgruen + '" opacity=".9"/>'; });
  return s + '</svg><div class="note">' + m1(W) + ' × ' + m1(D) + ' m, ' + g.beds.length + ' Beete, ' + g.trees.length + (g.trees.length === 1 ? ' Baum' : ' Bäume') + '. K ist ' + (GIBT.kompost ? 'der Kompost' : 'der Schlammplatz') + ', Norden ist oben.</div>';
};
const wurfDialog = () => {
  WURF = wuerfeln(Math.floor(Math.random() * 1e6));
  modal('<div class="kicker">Neu anfangen</div><h2 id="dlgT">Dein neuer Garten</h2><div id="wurfPlan"></div><div class="note bNow">Wenn du neu anfängst, gehen Garten, Pläne, Tagebuch und Jahre in dieser Region verloren.</div><div class="btnrow"><button class="btn ghost" data-w="neu">Neu würfeln</button><button class="btn weg" data-w="los">Alles löschen und hier anfangen</button></div>', (el) => {
    const zeig = () => { el.querySelector('#wurfPlan').innerHTML = WURF ? wurfPlan(WURF) : '<div class="note">Der feste Startgarten dieser Region.</div>'; }; zeig();
    el.querySelector('[data-w=neu]').onclick = () => { WURF = wuerfeln(Math.floor(Math.random() * 1e6)); zeig(); };
    el.querySelector('[data-w=los]').onclick = () => { dlgClose = null; dlg.close(); ACT.reset({ dataset: { sure: 1 } }); toast('Ein neuer Garten. Viel Freude!'); };
  });
};

// ---------- Grasschnitt: wohin mit dem Schnittgut? ----------
// Nach dem Mähen fällt Schnittgut an, je nach Höhe der Wiese: grob 0,8 l je m² bei hoher Wiese, kaum etwas bei kurzem Rasen.
// Vier Wege, alle im Modell: auf den Kompost (Rohmaterial für die Rotte, 40-simulation.js heapSim), als dünne Mulchschicht
// aufs Beet (hält vier Wochen Feuchte und gibt Stickstoff ab), auf die Baumscheibe (Eingriff mulchT, 45-baum.js) oder
// liegen lassen (Mulchmähen: die Nährstoffe bleiben im Rasen, lange Halme verfilzen aber).
// Die Wahl lässt sich merken (st.grass); im Schuppen- und Kompostmenü steht sie und lässt sich ändern.
const GRASSW = { heap: 'auf den Kompost', bed: 'als Mulch aufs Beet', tree: 'auf die Baumscheibe', lawn: 'liegen lassen' };
const grassLitres = (h0) => (MEAD.n ? Math.round(MEAD.n * MEAD.s * MEAD.s * Math.max(0, h0) * (kraut() ? 0.5 : 0.8)) : 0);
// Beet, das Mulch am meisten braucht: bepflanzt, ohne Mulch, am trockensten
const grassBed = (d) => {
  if (d < seas('maehVon') || d > seas('maehBis')) return null; let best = null, bw = 9;
  BEDS.forEach((b) => { if (!bedKann(b, 'gmulch')) return; const pl = b.cells.filter((c) => phaseOf(c, d) && !c.mulch); if (pl.length < b.cells.length / 3 || grassMulchOn(b, d)) return; const w = pl.reduce((s, c) => s + wAt(c, d), 0) / pl.length; if (w < bw) { bw = w; best = b; } });
  return best;
};
const grassTree = (d) => GARD.trees.find((t) => !treeCan('mulchT', t.id, {}, d)) || null;
const grassOpts = (d) => { const b = grassBed(d), t = grassTree(d); return { heap: GIBT.kompost, bed: b, tree: t, lawn: true }; };
let grassLawn = null; // [Tag absolut, Stärke]: feines Schnittgut liegt ein paar Tage sichtbar im Rasen
const grassApply = (w, l, h0) => {
  const d = today(), o = grassOpts(d); let txt = '';
  if (w === 'bed' && !o.bed) w = o.tree ? 'tree' : 'heap';
  if (w === 'tree' && !o.tree) w = o.bed ? 'bed' : 'heap';
  if (w === 'heap' && !o.heap) w = 'lawn';
  pushUndo();
  // frisches Gras ist nass und dicht: mehr als etwa ein Viertel des Haufens auf einmal fault statt zu rotten. Der Rest bleibt im Rasen.
  const lim = Math.max(15, Math.round(0.25 * (SIM && SIM.heap ? SIM.heap.raw[dI(d)] : 60)));
  if (w === 'heap') { const k = Math.min(l, lim); CMD.act('grass', 'heap', { l: k }); txt = k + ' l ' + WTXT().gut + ' auf dem Kompost' + (l > k ? '; mehr auf einmal würde faulen, der Rest (' + (l - k) + ' l) bleibt ' + (kraut() ? 'liegen' : 'im Rasen') + '.' : '. Dünn verteilt und mit Laub gemischt rottet er gut.'); if (isCozy()) figDo(heapSpot(), 'kneel', sayV('done'), heart, 'comp'); }
  if (w === 'bed') { CMD.act('gmulch', o.bed.id, { l }); txt = (kraut() ? 'Kräutermulch' : 'Grasmulch') + ' auf ' + beetQ(o.bed.id) + ': hält etwa vier Wochen Feuchte im Boden und gibt Stickstoff ab. Schnecken mögen es drunter feucht.'; if (isCozy()) figDo(bedSpot(o.bed), 'kneel', sayV('done'), heart, 'comp'); }
  if (w === 'tree') { CMD.tact('mulchT', o.tree.id, {}); txt = 'Die Baumscheibe am ' + OBST[o.tree.art].baum + ' ist gemulcht: weniger Konkurrenz durch Gras, mehr Wasser für den Baum.'; if (isCozy()) figDo(treeSpot(o.tree), 'kneel', sayV('done'), heart, 'comp'); }
  if (w === 'lawn') { CMD.act('grass', 'lawn', { l }); grassLawn = [absDay(), Math.min(1, l / 30)]; MEAD.ovDirty = true; txt = kraut() ? 'Liegen gelassen: Die Samen fallen aus, die Halme schützen den Boden vor der Sonne.' : h0 > 0.7 ? 'Liegen gelassen. Lange Halme verfilzen und lassen den Rasen vergilben: beim nächsten Mal früher mähen.' : 'Liegen gelassen: Mulchmähen gibt dem Rasen die Nährstoffe zurück.'; }
  toast(txt); renderPanel();
};
// Beste Wahl ohne Nachfragen: trockenstes Beet, sonst Baumscheibe, sonst Kompost
const grassBest = (o) => (o.bed ? 'bed' : o.tree ? 'tree' : o.heap ? 'heap' : 'lawn');
const GRASSCD = 12; // Sekunden, bis die beste Wahl von allein gilt
// am Ende des Mähens (91-leben.js und Schnellmähen in 93-wiese.js)
const grassDone = (h0) => {
  const l = grassLitres(h0); if (l < 4) return;
  if (st.grass) { grassApply(st.grass.t, l, h0); return; }
  const d = today(), o = grassOpts(d), best = grassBest(o); holdTime();
  const btn = (w, t, s) => '<button data-gw="' + w + '"' + (w === best ? ' class="best"' : '') + '><b>' + t + '</b><span>' + s + '</span></button>';
  modal('<div class="kicker">' + WTXT().nach + '</div><h2 id="dlgT">' + l + ' l ' + WTXT().gut + ': wohin damit?</h2><div class="tourPick grassPick">'
    + (!o.heap ? '' : btn('heap', 'Auf den Kompost', 'Rohmaterial für die Rotte, viel Stickstoff. Dünn verteilen.'))
    + (o.bed ? btn('bed', 'Als Mulch auf ' + beetQ(o.bed.id), beetQ(o.bed.id) + ' ist am trockensten. Hält vier Wochen Feuchte, gibt Stickstoff.') : '')
    + (o.tree ? btn('tree', 'Auf die Baumscheibe', OBST[o.tree.art].baum + ': weniger Gras am Stamm, mehr Wasser für den Baum.') : '')
    + btn('lawn', 'Liegen lassen', kraut() ? 'Samen für nächstes Jahr, Schatten für den Boden.' : h0 > 0.7 ? 'Die Wiese war hoch: lange Halme verfilzen.' : 'Kurzer Schnitt düngt den Rasen.')
    + '</div><label class="grassMem"><input type="checkbox" id="grassMem"> Merken, nicht mehr fragen</label><div class="note grassCd" id="grassCd" role="timer"></div>', (el) => {
    // Countdown: ohne Antwort gilt die beste Wahl. Wer „Merken“ antippt, überlegt noch: dann wartet der Dialog.
    let left = GRASSCD; const cd = el.querySelector('#grassCd');
    const show = () => { cd.textContent = 'Ohne Antwort in ' + left + ' s: ' + (best === 'bed' ? 'als Mulch auf ' + beetQ(o.bed.id) : GRASSW[best]) + '.'; };
    const stop = () => { clearInterval(tm); cd.textContent = ''; };
    const tm = setInterval(() => { if (!dlg.open || !cd.isConnected) { clearInterval(tm); return; } if (document.hidden) return; left--; if (left > 0) { show(); return; } stop(); dlg.close(); grassApply(best, l, h0); }, 1000);
    show(); el.querySelector('#grassMem').onchange = stop;
    el.querySelectorAll('[data-gw]').forEach((b) => { b.onclick = () => { const w = b.dataset.gw; if ($('#grassMem').checked) { st.grass = { t: w }; save(); } dlg.close(); grassApply(w, l, h0); }; });
  });
};
// Menüs: gemerkte Wahl anzeigen und ändern
const grassPrefAct = () => (st.grass && hasLawn() ? [['grassPref', WTXT().gut + ': ' + GRASSW[st.grass.t] + ' (gemerkt) · ändern', true]] : []);
const grassActs = (k) => grassPrefAct();
const shedActs = () => grassPrefAct();
OBJRUN.grassPref = () => { st.grass = null; save(); toast('Nach dem nächsten Mähen fragt die Figur wieder, wohin der Grasschnitt soll.'); };
// liegen gelassenes Schnittgut: helle Halme im Rasen, nach vier Tagen eingezogen
const grassClip = () => { if (!grassLawn) return 0; const a = absDay() - grassLawn[0]; if (a < 0 || a > 4) { grassLawn = null; MEAD.ovDirty = true; return 0; } return grassLawn[1] * (1 - a / 4); };

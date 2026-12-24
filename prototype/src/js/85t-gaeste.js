// ---------- Samen und Reiser aus den eigenen anderen Gärten (28g-gaeste.js) ----------
Object.keys(st.mit).forEach((k) => { if (CROP[k] && !CANDS.includes(k)) CANDS.splice(CANDS.length - 1, 0, k); });
// Was im anderen Garten schon da ist: geerntete Kulturen (Samentüte) und Bäume, die dort stehen
const gastVorrat = (r) => { try { const o = JSON.parse(store.getItem(gardKey(r)) || 'null'); return o && o.st ? { da: true, samen: o.st.seeds || {}, baum: new Set(((o.gard && o.gard.trees) || []).map((t) => t && t.art)) } : { da: false }; } catch (e) { return { da: false }; } };
const gastFehlt = (r, k, V) => { // '' = mitnehmbar
  const g = (REG.gaeste || {})[k]; if (typeof g === 'string') return g; if (!gastPasst(k)) return 'Passt nicht ins Klima hier'; if (PROFILE.unlocks.allFree) return '';
  if (!V.da) return 'Der andere Garten hat noch nicht begonnen'; return CROP[k] ? (V.samen[k] ? '' : 'Dort erst einmal ernten') : V.baum.has(k) ? '' : 'Dort erst einen Baum pflanzen';
};
const gastListe = (r) => { const R = REGIONS[r]; return (R.crops || []).filter((k) => CROP[k] && !REG.crops.includes(k) && gabEs('kult:' + k)).concat((R.trees || []).filter((k) => OBST[k] && !REG.trees.includes(k) && gabEs('obst:' + k))); };
CMD.mitnehmen = (r, k) => {
  if (!REGIONS[r] || r === REGK || !gastListe(r).includes(k) || st.mit[k] || gastFehlt(r, k, gastVorrat(r))) return false;
  st.mit[k] = r; gastEinrichten(k); if (CROP[k]) { if (!CANDS.includes(k)) CANDS.splice(CANDS.length - 1, 0, k); }
  JOUR.push({ t: 'note', y: st.year, d: Math.floor(st.day), txt: gastName(k) + ' aus ' + REGIONS[r].n + ' mitgebracht' }); save(); return true;
};
const gastName = (k) => (CROP[k] ? nmK(k) : OBST[k].baum);
const gastDialog = () => {
  const andere = Object.keys(REGIONS).filter((r) => r !== REGK && !REGIONS[r].wip);
  modal('<div class="kicker">Samen und Reiser</div><h2 id="dlgT">Aus deinen anderen Gärten</h2><div class="note">Mitnehmen kannst du, was du dort schon geerntet hast und was das Klima hier verträgt. Danach steht es hier zur Auswahl.</div>'
    + andere.map((r) => { const V = gastVorrat(r); return '<h3>' + esc(REGIONS[r].n) + '</h3><div class="dekoGrid">' + gastListe(r).map((k) => [k, st.mit[k] ? '' : gastFehlt(r, k, V)]).sort((a, b) => !!a[1] - !!b[1]).map(([k, w]) => {
      const g = REG.gaeste[k], da = !!st.mit[k]; return '<div class="dekoCard artCard' + (w ? ' lock' : '') + '"><div><b>' + esc(gastName(k)) + '</b><small>' + (w ? esc(w) + '.' : Array.isArray(g) ? (isPerennial(k) ? 'Mehrjährig.' : (SOWN[k] ? 'Aussaat ' : 'Pflanzung ') + fmt(g[0]) + ' bis ' + fmt(g[1]) + '.') : 'Obstbaum.') + '</small></div><button class="btn" data-mit="' + k + '" data-r="' + r + '"' + (w || da ? ' disabled' : '') + '>' + (da ? 'Schon hier' : 'Mitnehmen') + '</button></div>'; }).join('') + '</div>'; }).join(''),
    (el) => el.querySelectorAll('[data-mit]').forEach((q) => { q.onclick = () => { if (!CMD.mitnehmen(q.dataset.r, q.dataset.mit)) return; toast(gastName(q.dataset.mit) + ' ist jetzt auch hier zu haben.'); gastDialog(); renderPanel(); }; }));
};
ACT.gaeste = () => gastDialog();

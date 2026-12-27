// ---------- Freundschaftsbuch: alle bisherigen Figuren (Etappe F7, R2-3.2) ----------
// Liegt im Profil (gilt für alle Gärten): st.figs = [{ id, c: Aussehen und Name, r: Region, y: Gartenjahr }], st.figId = wer gerade gärtnert.
// Aussehen ändern ändert die Figur im Buch; eine neue Figur kommt nur über „Neue Figur“ dazu.
const FIGMAX = 24;
const figSync = () => {
  if (!st.chr) return; const c = Object.assign({}, st.chr); let e = st.figs.find((f) => f.id === st.figId);
  if (!e) { if (st.figs.length >= FIGMAX) return; e = { id: 1 + Math.max(0, ...st.figs.map((f) => f.id)), r: REGK, y: st.year }; st.figs.push(e); st.figId = e.id; }
  e.c = c;
};
const sanFigs = (s) => {
  const ids = new Set();
  s.figs = (Array.isArray(s.figs) ? s.figs : []).filter((f) => f && Number.isInteger(f.id) && f.id > 0 && !ids.has(f.id) && ids.add(f.id) && f.c && typeof f.c === 'object' && !Array.isArray(f.c)).slice(0, FIGMAX)
    .map((f) => ({ id: f.id, c: Object.assign(sanChr(f.c), typeof f.c.hat === 'string' && /^[a-z0-9_-]{1,24}$/i.test(f.c.hat) ? { hat: f.c.hat } : {}), r: REGIONS[f.r] ? f.r : 'sued', y: Number.isFinite(+f.y) ? Math.max(2000, Math.min(2300, Math.round(+f.y))) : s.year }));
  s.figId = s.figs.some((f) => f.id === s.figId) ? s.figId : 0;
};
// 155: Neuer Garten — örtliche Figur vorschlagen, eigene Figur bleibt immer im Freundschaftsbuch erhalten
const regFigMerken = () => { if (typeof PROFILE !== 'undefined' && st.figId) { PROFILE.regFig = PROFILE.regFig || {}; PROFILE.regFig[REGK] = st.figId; } };
const regFigDialog = () => {
  if (typeof modal !== 'function' || typeof chrRandom !== 'function') return;
  const cur = Object.assign({}, chrNow()), opts = [cur];
  const curFig = Array.isArray(st.figs) ? st.figs.find((f) => f.id === st.figId) : null;
  const isVisitor = !!(curFig && curFig.r && curFig.r !== REGK);
  for (let i = 0; i < 40 && opts.length < 3; i++) {
    const n = chrNameNeu(cur.name);
    if (i > 30 || !opts.some((f) => f.name === n)) opts.push(sanChr(chrRandom(n, true)));
  }
  const h = '<h2 id="dlgT">Wer gärtnert hier?</h2>'
    + '<p class="note">Du bist in <b>' + esc(REG.n) + '</b>. Nimm deine Figur mit oder fang mit jemandem aus der Gegend an. Alle bleiben im Freundschaftsbuch.</p>'
    + '<div class="tourF">' + opts.map((f, i) => '<button data-rf="' + i + '" aria-pressed="' + (i === 0) + '"><canvas width="208" height="208" aria-hidden="true"></canvas><small>' + esc(f.name) + (i === 0 && isVisitor ? ' (zu Besuch)' : '') + '</small></button>').join('')
    + '<button data-rf="9"><i>' + (typeof chrIc !== 'undefined' ? chrIc.hemd : '') + '</i><small>Selbst gestalten</small></button></div>';
  modal(h, (el) => {
    el.querySelectorAll('[data-rf]').forEach((b) => {
      const i = +b.dataset.rf;
      if (opts[i] && typeof chrCrop === 'function') chrCrop(b.querySelector('canvas'), (g) => drawChr(g, opts[i], 'idle', 0, false), 48, 40, 104, 104);
      b.onclick = () => {
        if (i === 9) { if (typeof figNeu === 'function') figNeu(); regFigMerken(); zuDlg(); chrEdit(false); return; }
        if (i > 0) {
          if (typeof figSync === 'function') figSync();
          st.chr = sanChr(opts[i]); st.chr.own = true; st.chrAuto = 0;
          if (st.figs.length < FIGMAX) { const id = 1 + Math.max(0, ...st.figs.map((f) => f.id)); st.figs.push({ id, c: Object.assign({}, st.chr), r: REGK, y: st.year }); st.figId = id; }
        }
        regFigMerken(); save(); zuDlg(); toast(st.chr.name + ' gärtnert jetzt in ' + REG.n + '.');
      };
    });
  });
};
const regFigMaybe = () => {
  if (typeof window === 'undefined' || typeof dlg === 'undefined' || window.__testAlles || !isCozy() || st.tour !== 1 || tourI >= 0 || dlg.open || !st.figs || !st.figs.length) return;
  PROFILE.regFig = PROFILE.regFig || {};
  if (PROFILE.regFig[REGK]) return;
  const curFig = st.figs.find((f) => f.id === st.figId);
  if (curFig && curFig.r === REGK) { PROFILE.regFig[REGK] = curFig.id; return; }
  PROFILE.regFig[REGK] = st.figId || 1;
  setTimeout(() => { if (!dlg.open && tourI < 0) regFigDialog(); }, 1600);
};
if (typeof window !== 'undefined' && typeof setTimeout === 'function') setTimeout(() => { if (typeof ACT !== 'undefined') ACT.regFig = () => regFigDialog(); regFigMaybe(); }, 200);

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
const regFigOpts = (targetK = REGK) => {
  const R = REGIONS[targetK] || REG;
  const cur = Object.assign({}, chrNow()), opts = [cur];
  const curFig = Array.isArray(st.figs) ? st.figs.find((f) => f.id === st.figId) : null;
  const isVisitor = !!(curFig && curFig.r && curFig.r !== targetK);
  for (let i = 0; i < 40 && opts.length < 3; i++) {
    const n = chrNameNeu(cur.name, R);
    if (i > 30 || !opts.some((f) => f.name === n)) opts.push(sanChr(chrRandom(n, true, R), R));
  }
  return { opts, isVisitor };
};
const regFigHtml = (opts, isVisitor, inTravel) => (inTravel
  ? '<h2 class="ls-pick-t" id="lsPickT">Wer gärtnert hier?</h2><p class="ls-pick-p">Nimm deine Figur mit oder fang mit jemandem aus der Gegend an. Alle bleiben im Freundschaftsbuch.</p>'
  : '<h2 id="dlgT">Wer gärtnert hier?</h2><p class="note">Du bist in <b>' + esc(REG.n) + '</b>. Nimm deine Figur mit oder fang mit jemandem aus der Gegend an. Alle bleiben im Freundschaftsbuch.</p>')
  + '<div class="tourF">' + opts.map((f, i) => '<button data-rf="' + i + '" aria-pressed="' + (i === 0) + '"><canvas width="208" height="208" aria-hidden="true"></canvas><small>' + esc(f.name) + (i === 0 && isVisitor ? ' (zu Besuch)' : '') + '</small></button>').join('')
  + '<button data-rf="9" aria-pressed="false"><i>' + (typeof chrIc !== 'undefined' ? chrIc.hemd : '') + '</i><small>Selbst gestalten</small></button></div>';
const regFigApply = (opts, i) => {
  if (i === 9) { if (typeof figNeu === 'function') figNeu(); regFigMerken(); save(); return true; }
  if (i > 0) {
    if (typeof figSync === 'function') figSync();
    st.chr = sanChr(opts[i]); st.chr.own = true; st.chrAuto = 0;
    if (st.figs.length < FIGMAX) { const id = 1 + Math.max(0, ...st.figs.map((f) => f.id)); st.figs.push({ id, c: Object.assign({}, st.chr), r: REGK, y: st.year }); st.figId = id; }
  }
  regFigMerken(); save();
  return false;
};
const regFigBind = (root, opts, onPick) => {
  root.querySelectorAll('[data-rf]').forEach((b) => {
    const i = +b.dataset.rf, cv = b.querySelector('canvas');
    if (cv && opts[i] && typeof chrCrop === 'function') chrCrop(cv, (g) => drawChr(g, opts[i], 'idle', 0, false), 48, 40, 104, 104);
    b.onclick = () => onPick(i);
  });
};
const regFigDialog = () => {
  if (typeof modal !== 'function' || typeof chrRandom !== 'function') return;
  const { opts, isVisitor } = regFigOpts();
  modal(regFigHtml(opts, isVisitor, false), (el) => {
    regFigBind(el, opts, (i) => {
      const edit = regFigApply(opts, i);
      zuDlg();
      if (edit) chrEdit(false);
      else toast(st.chr.name + ' gärtnert jetzt in ' + REG.n + '.');
    });
  });
};
const regFigWahlNoetig = (targetK = REGK) => {
  if (typeof window === 'undefined' || typeof chrRandom !== 'function' || window.__testAlles || !isCozy() || st.tour !== 1 || tourI >= 0 || !st.figs || !st.figs.length) return false;
  PROFILE.regFig = PROFILE.regFig || {};
  if (PROFILE.regFig[targetK]) return false;
  const curFig = st.figs.find((f) => f.id === st.figId);
  if (curFig && curFig.r === targetK) { PROFILE.regFig[targetK] = curFig.id; return false; }
  return true;
};
// Vorschau für die Reisekarte bereits vor dem Neuladen erzeugen, damit „Wer gärtnert hier?“ ab Bild 0 steht
const regFigVorbereiten = (destK) => {
  if (typeof document === 'undefined' || typeof chrCrop !== 'function' || typeof drawChr !== 'function' || !regFigWahlNoetig(destK)) return null;
  const destR = REGIONS[destK];
  if (!destR) return null;
  const { opts, isVisitor } = regFigOpts(destK);
  const cv = document.createElement('canvas'); cv.width = 208; cv.height = 208;
  const renderOne = (o) => { chrCrop(cv, (g) => drawChr(g, o, 'idle', 0, false), 48, 40, 104, 104); return cv.toDataURL('image/png'); };
  const imgs = [renderOne(opts[0])];
  const saved = { top: CHR.top, overC: CHR.overC, pantsC: CHR.pantsC, boots: CHR.boots };
  try {
    const kl = destR.farben && destR.farben.kleid, mapC = (arr, fb) => (Array.isArray(arr) && arr.length ? arr.map((n) => (typeof TOPF !== 'undefined' && TOPF[n]) ? TOPF[n] : fb[0]) : fb);
    if (kl) {
      CHR.top = mapC(kl.top, CHRC.top);
      CHR.overC = CHR.top;
      CHR.pantsC = mapC(kl.pantsC, CHRC.pantsC);
      CHR.boots = mapC(kl.boots, CHRC.boots);
    } else {
      CHR.top = CHRC.top; CHR.overC = CHRC.top; CHR.pantsC = CHRC.pantsC; CHR.boots = CHRC.boots;
    }
    imgs.push(renderOne(opts[1]), renderOne(opts[2]));
  } finally {
    CHR.top = saved.top; CHR.overC = saved.overC; CHR.pantsC = saved.pantsC; CHR.boots = saved.boots;
  }
  return { opts, isVisitor, imgs, hemd: typeof chrIc !== 'undefined' ? chrIc.hemd : '' };
};
if (typeof window !== 'undefined') window.__reisePicker = (card, el, done) => {
  const slot = card && card.querySelector('#lsPick');
  const pre = window.__reisePickData;
  if (!slot) return false;
  if (pre && Array.isArray(pre.opts) && pre.opts.length >= 3) {
    PROFILE.regFig = PROFILE.regFig || {};
    PROFILE.regFig[REGK] = st.figId || 1;
    const opts = pre.opts.map((o) => sanChr(o));
    let picked = false;
    const finish = (i) => {
      if (picked) return; picked = true;
      document.removeEventListener('keydown', onKey, true);
      window.__reiseSofort = null;
      const edit = regFigApply(opts, i);
      done();
      if (edit) setTimeout(() => chrEdit(false), navigator.webdriver ? 0 : 220);
      else toast(st.chr.name + ' gärtnert jetzt in ' + REG.n + '.');
    };
    if (window.__reiseWahl != null) { finish(window.__reiseWahl); return true; }
    const onKey = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); finish(0); } };
    document.addEventListener('keydown', onKey, true);
    window.__reiseSofort = finish;
    regFigBind(slot, opts, finish);
    return true;
  }
  if (!regFigWahlNoetig()) return false;
  PROFILE.regFig[REGK] = st.figId || 1;
  const { opts, isVisitor } = regFigOpts();
  slot.innerHTML = regFigHtml(opts, isVisitor, true);
  slot.hidden = false;
  card.classList.add('has-pick');
  card.removeAttribute('title');
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-labelledby', 'lsPickT');
  let picked = false;
  const finish = (i) => {
    if (picked) return; picked = true;
    document.removeEventListener('keydown', onKey, true);
    const edit = regFigApply(opts, i);
    done();
    if (edit) setTimeout(() => chrEdit(false), navigator.webdriver ? 0 : 220);
    else toast(st.chr.name + ' gärtnert jetzt in ' + REG.n + '.');
  };
  const onKey = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); finish(0); } };
  document.addEventListener('keydown', onKey, true);
  regFigBind(slot, opts, finish);
  requestAnimationFrame(() => requestAnimationFrame(() => slot.classList.add('open')));
  return true;
};
const regFigMaybe = () => {
  if (typeof window === 'undefined' || window.__ladeReise || typeof dlg === 'undefined' || dlg.open || !regFigWahlNoetig()) return;
  PROFILE.regFig[REGK] = st.figId || 1;
  setTimeout(() => { if (!dlg.open && tourI < 0) regFigDialog(); }, 1600);
};
if (typeof window !== 'undefined' && typeof setTimeout === 'function') setTimeout(() => { if (typeof ACT !== 'undefined') ACT.regFig = () => regFigDialog(); regFigMaybe(); }, 200);

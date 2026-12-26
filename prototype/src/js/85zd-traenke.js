// ---------- Bedienung & Aufgaben: Wasser teilen, Schläuche flicken, Mist von den Herden (Regeln: 28zd-traenke.js) ----------
const trTeilenHeute = (d = today()) => ACTS.some((e) => e.t === 'trteil' && e.d === d && (e.y || Y0) === st.year);
const trMistHeute = (d = today()) => ACTS.some((e) => e.t === 'trmist' && e.d === d && (e.y || Y0) === st.year);

CMD.trTeilen = (anteil) => {
  if (!trAn()) return false;
  const g = trV();
  g.anteil = Math.max(0, Math.min(1, +anteil || 0));
  GARD.traenke = g;
  ACTS.push({ t: 'trteil', b: 'traenke', d: today(), y: st.year, v: Math.round(g.anteil * 100) });
  resim(); workGoal(); save();
  return true;
};

CMD.trFlicken = () => {
  if (!trAn() || !trLeck(today())) return false;
  const g = trV();
  g.flickD = today();
  GARD.traenke = g;
  ACTS.push({ t: 'trflick', b: 'traenke', d: today(), y: st.year });
  resim(); workGoal(); save();
  return true;
};

CMD.trMist = () => {
  if (!trAn()) return false;
  const r = trTag(today());
  if (!r || !r.satt || trMistHeute(today())) return false;
  const g = trV();
  g.mist = Math.min(5000, (g.mist || 0) + 40);
  GARD.traenke = g;
  ACTS.push({ t: 'trmist', b: 'traenke', d: today(), y: st.year });
  resim(); workGoal(); save();
  return true;
};

const trFlickTun = () => {
  if (!CMD.trFlicken()) { toast('Die Tropfschläuche sind dicht.'); return; }
  if (isCozy()) say(sayV('mend'), 2800);
  toast('Tropfschlauch geflickt: Wirkungsgrad wieder ' + Math.round(REG.traenke.eff[1] * 100) + ' %.');
  renderPanel();
};

const trMistTun = () => {
  if (!CMD.trMist()) { toast('Heute liegt noch kein frischer Mist bereit.'); return; }
  if (isCozy()) say(sayV('poop'), 2800);
  toast('40 l Mist von der Herde geholt.');
  renderPanel();
};

const trTasks = (d = today()) => {
  if (!trAn()) return [];
  const r = trTag(d), out = [];
  if (!r) return out;
  if (r.leck) {
    out.push({ key: 'trflick|' + st.year + '|' + d, b: -1, act: 'trflick', icon: 'hurt', btn: 'Flicken', w: 5.5, sig: 'trflick', line: 'Tropfschlauch ist undicht: flicken spart Wasser' });
  }
  // E42/17.4: Das Wasser wird einmal eingeteilt und gilt bis zur nächsten Änderung.
  // Eine Aufgabe erscheint nur, wenn die Tränke bei steigender Hitze nicht mehr satt wird.
  if (r.wunsch > 0 && !r.satt && !trTeilenHeute(d)) {
    out.push({ key: 'trteil|' + st.year + '|' + d, b: -1, act: 'trteil', icon: 'dry', btn: 'Anpassen', w: 4.5, sig: 'trteil', line: 'Die Tränke wird knapp (' + r.zuTraenke + '/' + r.wunsch + ' l): Aufteilung prüfen' });
  }
  return out;
};

const trDialog = () => {
  if (!trAn()) return;
  const d = today(), r = trTag(d), stoss = trStoss(new Date().getHours());
  const pct = Math.round(r.anteil * 100);
  modal(
    '<div class="kicker">Eine Nacht Wasser</div><h2 id="dlgT">Becken und Tränke</h2>'
    + zweckMass({ kopf: r.satt ? 'Die Tränke ist satt' : r.halb ? 'Die Tränke ist halb voll' : 'Die Herde wartet auf Wasser', rest: r.zuTraenke + ' / ' + r.wunsch + ' l Tränke · ' + r.fuerBeete + ' l Beete', p: r.wunsch ? Math.min(1, r.zuTraenke / r.wunsch) : 1 })
    + '<div class="note">' + esc(REG.traenke.t) + ' Die Einstellung bleibt jeden Tag gleich, bis du sie änderst.</div>'
    + '<div class="note">Becken: ' + r.start + ' von ' + r.cap + ' l · Aktiv: <strong>' + pct + ' % Tränke</strong> · Schläuche: ' + (r.leck ? 'undicht (' + Math.round(r.eff * 100) + ' %)' : 'dicht (' + Math.round(r.eff * 100) + ' %)') + (stoss ? ' · Gerade Stoßzeit an der Tränke.' : '') + '</div>'
    + '<div class="btnrow" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">'
    + [25, 50, 75, 100].map((p) => { const on = Math.abs(pct - p) < 13; return '<button class="btn' + (on ? '' : ' ghost') + '" aria-pressed="' + on + '" data-trp="' + (p / 100) + '" style="padding:10px 6px">' + p + ' %</button>'; }).join('')
    + '</div>'
    + (r.leck || (r.satt && r.wunsch > 0 && !trMistHeute(d)) ? '<div class="btnrow">'
      + (r.leck ? '<button class="btn" data-trf="1">Schlauch flicken</button>' : '')
      + (r.satt && r.wunsch > 0 && !trMistHeute(d) ? '<button class="btn ghost" data-trm="1">Mist holen</button>' : '')
      + '</div>' : ''),
    (el) => {
      el.querySelectorAll('[data-trp]').forEach((b) => {
        b.onclick = () => {
          CMD.trTeilen(+b.dataset.trp);
          if (isCozy()) say(sayV(trTag(today()).satt ? 'water' : 'empty'), 2600);
          zuDlg(); renderPanel();
        };
      });
      const f = el.querySelector('[data-trf]');
      if (f) f.onclick = () => { zuDlg(); trFlickTun(); };
      const m = el.querySelector('[data-trm]');
      if (m) m.onclick = () => { zuDlg(); trMistTun(); };
    }
  );
};

ACT.traenke = () => trDialog();
Object.assign(ZWECK.traenke, {
  tasks: trTasks,
  tun: (t) => { const a = typeof t === 'string' ? t : t && t.act; return a === 'trflick' ? trFlickTun() : a === 'trmist' ? trMistTun() : trDialog(); },
  karte: (run) => ['Becken & Tränke', ZWECK.traenke.zeile(), run(() => trDialog())]
});

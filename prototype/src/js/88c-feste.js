// ---------- Festtage der Region (REG.feste): Kalender, Ankündigung, Mitfeiern (Spieletest 10, Punkt 137) ----------
// Am Tag selbst erscheint eine kurze Nachricht, die Figur sagt etwas dazu, und der Garten ist geschmückt (67t2-festbau.js). Vier Tage vorher kündigt es die Figur an.
// Große Feste (gross): bei „Schnell“ und beim Vorspulen wird es von selbst langsam (abschaltbar, st.festRuh), und der Tag dauert länger. Alle anderen liegen dann im Briefkasten.
// Wirkt auf nichts in der Rechnung außer: Was man mitbringt, kommt aus dem Korb und zählt als Teller. Nie Pflicht, nichts geht verloren.
const festIn = (f, d) => { const n = festD(f) - d; return n >= 0 ? n : n + 365; };
const festNaechst = (d = Math.floor(st.day)) => FESTE.map((f) => ({ f, n: festIn(f, d) })).sort((a, b) => a.n - b.n)[0] || null;
const festWann = (n) => (n === 0 ? 'heute' : n === 1 ? 'morgen' : 'in ' + n + ' Tagen');
let festHK = '', festHF = null; // je Bild gefragt, darum gemerkt
const festHeute = () => { const d = Math.floor(st.day), k = st.year + '|' + d; if (k !== festHK) { festHK = k; festHF = FESTE.find((f) => festD(f) === d) || null; } return festHF; };
// Ein großes Fest dauert länger als ein gewöhnlicher Tag, sonst ist es beim Spielen nach zwanzig Sekunden vorbei
const festTakt = () => { if (st.realCal || st.speed >= 0.5 || st.festRuh === false) return 1; const f = festHeute(); return f && f.gross ? 0.25 : 1; };
let festVorher = null; // { d, sp }: nach dem Fest geht es im alten Tempo weiter, wenn niemand etwas anderes gewählt hat
const festBrief = (f) => {
  const e = { r: REGK, i: 'fest', k: 'Fest', t: festN(f), x: f.t, b: 'Ansehen', y: st.year, d: Math.floor(st.day), n: 1 }; let n = 0; // höchstens drei Feste, sonst verdrängen sie die übrige Post
  PROFILE.brief = [e].concat(PROFILE.brief.filter((q) => !(q.r === e.r && q.i === 'fest' && (q.t === e.t || ++n > 2)))).slice(0, BRIEFMAX * 4); if (isCozy()) renderPanel();
};
const festTag = (d) => {
  if (st.tut != null || !FESTE.length) return; const f = FESTE.find((q) => festD(q) === d);
  if (festVorher && d !== festVorher.d) { if (st.speed === 0.05 && !eveOn && !dlg.open) setSpeed(festVorher.sp); festVorher = null; }
  const schnell = st.speed >= 0.5, v = festNaechst(d);
  if (!f) { if (v.n === FESTVOR && !schnell) { toast('In vier Tagen: ' + festN(v.f) + '.', () => naturBuch('kalender'), 'Kalender', 7000); if (isCozy()) say(v.f.vor || wahl(REG.say && REG.say.festVor) || v.f.say, 3600); } return; }
  if (schnell && !(f.gross && st.festRuh !== false)) { festBrief(f); return; }
  if (schnell) { const sp = czSkip ? czSkip.sp0 : st.speed; if (czSkip) czSkipStop(); else if (sp >= 0.5) festVorher = { d, sp }; setSpeed(0.05); }
  if (isCozy()) say(f.say, 3600);
  if (f.gross && isCozy() && !st.watch) zettel({ i: 'fest', k: 'Heute ist Fest', t: festN(f), x: f.t, b: 'Mitfeiern' }); else toast(festN(f) + ': ' + f.t, () => festDialog(), 'Ansehen', 9000);
};
// War das Spiel zu, liegt die Post von unterwegs im Briefkasten
const festWeg = (d0, d1) => { for (let d = Math.floor(d0) + 1; d < d1; d++) { const f = FESTE.find((q) => festD(q) === d); if (f) festBrief(f); } };
// ---- Zeile im Reiter „Zeit“ ----
const FAHNIC = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.500 5c6 4 13 4 19 0M5 6.500l1.500 6 3-4.700M10.300 8l1.700 6 1.700-6M14.500 7.800l3 4.700 1.500-6"/></svg>';
let zeitFK = '';
const zeitFest = () => {
  const el = $('#zeitFest'), v = st.sideTab === 'zeit' && st.tut == null ? festNaechst() : null, k = v ? v.f.d + '|' + v.n : ''; if (k === zeitFK) return; zeitFK = k; el.hidden = !v; if (!v) return;
  el.innerHTML = FAHNIC + '<span>' + esc(festN(v.f)) + '<small>' + festWann(v.n) + (v.n > 1 ? ', am ' + fmt(festD(v.f)) : '') + '</small></span><b>' + (v.n ? 'Kalender' : 'Mitfeiern') + '</b>';
  el.setAttribute('aria-label', 'Nächstes Fest: ' + festN(v.f) + ', ' + festWann(v.n));
};
$('#zeitFest').onclick = () => { if (festHeute()) festDialog(); else naturBuch('kalender'); };
// ---- Kalender im Gartenbuch: alle Feste des Jahres, das nächste zuerst ----
const festKal = () => {
  if (!FESTE.length) return ''; const d = Math.floor(st.day);
  return '<h3>Feste</h3><div class="tourPick nbFest">' + FESTE.map((f, i) => ({ f, i, n: festIn(f, d) })).sort((a, b) => a.n - b.n).map(({ f, i, n }) => '<button data-fest="' + i + '"><b>' + esc(f.n) + '</b><small>' + fmt(festD(f)) + ', ' + festWann(n) + '</small></button>').join('') + '</div>'
    + (FESTE.some((f) => f.gross) ? '<label class="chrRow chrWet"><input type="checkbox" id="festRuh"' + (st.festRuh === false ? '' : ' checked') + '><span>Bei großen Festen wird das Spiel von selbst langsam</span></label>' : '');
};
const festMark = (X) => FESTE.map((f) => { const x = X(festD(f)); return '<path d="M' + (x - 4).toFixed(1) + ' 17h8l-4 8z" class="nbFs"><title>' + esc(f.n) + ': ' + fmt(festD(f)) + '</title></path>'; }).join('');
const festKalBind = (el) => {
  el.querySelectorAll('[data-fest]').forEach((b) => { b.onclick = () => festDialog(FESTE[+b.dataset.fest]); });
  const r = el.querySelector('#festRuh'); if (r) r.onchange = () => { st.festRuh = r.checked; save(); };
};
// ---- Das Fest selbst: etwas mitbringen, sich umziehen, bis zum Abend bleiben ----
const festKannst = (f) => !!f.gross && festHeute() === f && st.fest[festN(f)] !== st.year;
// Mitbringen: ein gekochtes Gericht oder ein Kilo frisch aus dem Korb. Wer am Tisch isst, zählt wie jeder Teller am Zaun
CMD.mitbringen = (k) => {
  const f = festHeute(); if (!f || !festKannst(f)) return 0; let n = 0;
  if (k.slice(0, 2) === 'r:') { const id = k.slice(2); if (!st.rcp[id] || rcpFehlt(id).length) return 0; Object.entries(rcpVon(id)[2]).forEach(([z, q]) => verbrauch(z, q)); n = rcpTeller(id); GARD.koch = Object.assign({}, GARD.koch); GARD.koch[id] = (GARD.koch[id] || 0) + 1; goal('topf1'); }
  else { if (!rohListe().includes(k)) return 0; const q = k.slice(0, 2) === 'h:' ? 1 : k.slice(0, 2) === 'n:' ? Math.min(8, Math.floor(vorratVon(k))) : Math.min(1, vorratVon(k)); verbrauch(k, q); n = Math.max(1, Math.floor(k.slice(0, 2) === 'n:' ? q / 2 : k.slice(0, 2) === 'h:' ? 2 : q / TELLERKG)); }
  st.fest = Object.assign({}, st.fest, { [festN(f)]: st.year }); if (tischDa()) GARD.tisch.j[st.year] = tellerJahr() + n; save(); return n;
};
const festGaben = () => RCP.filter(([id]) => st.rcp[id] && !rcpFehlt(id).length).map(([id]) => 'r:' + id).concat(rohListe().sort((a, b) => vorratVon(b) - vorratVon(a)).slice(0, 4));
const festKleidAn = () => { const f = festHeute(); return !!(f && f.kleid && st.festK && st.festK[0] === st.year && st.festK[1] === Math.floor(st.day)); };
const festZieh = (ch) => (festKleidAn() ? Object.assign({}, ch, festHeute().kleid.an) : ch);
const festBild = (f) => JOUR.filter((j) => j.pic && j.txt && j.txt.startsWith(festN(f) + ':')).pop();
const festDialog = (f) => {
  f = f || festHeute() || (festNaechst() || {}).f; if (!f) return; const heute = festHeute() === f, n = festIn(f, Math.floor(st.day)), P = festBild(f), da = st.fest[festN(f)] === st.year, gab = heute && festKannst(f) ? festGaben() : null;
  modal('<div class="kicker">' + (heute ? 'Heute' : fmt(festD(f)) + ', ' + festWann(n)) + '</div><h2 id="dlgT">' + esc(f.n) + '</h2>' + (P ? '<img class="festP" src="' + P.pic + '" alt="Bild vom Fest"><small class="nbSub">' + esc(jahrT(P.y)) + '</small>' : '') + '<div class="note">' + esc(f.t) + '</div>'
    + (gab ? '<h3>Etwas mitbringen</h3>' + (gab.length ? gab.map((k) => zeileB(tischNm(k), istKoch(k) ? 'Frisch gekocht, ' + tellerTxt(rcpTeller(k.slice(2))) + '.' : 'Aus dem Korb.', 'data-fg="' + esc(k) + '"', 'Mitbringen')).join('') : '<div class="note">Dein Korb ist leer. Komm trotzdem, es reicht für alle.</div>') : heute && f.gross && da ? '<div class="note">Dein Essen steht mit auf dem Tisch.</div>' : '')
    + '<div class="btnrow">' + (heute && rundeGeht() ? '<button class="btn" data-fa="1">Bis zum Abend bleiben</button>' : '') + (heute && f.kleid ? '<button class="btn ghost" data-fk="1">' + (festKleidAn() ? 'Alltagskleidung' : esc(f.kleid.n) + ' anziehen') + '</button>' : '') + (heute ? '' : '<button class="btn ghost" data-kal="1">Kalender</button>') + '</div>', (el) => {
    el.querySelectorAll('[data-fg]').forEach((b) => { b.onclick = () => { const k = b.dataset.fg, m = CMD.mitbringen(k); if (!m) return; zuDlg(); festDank(f, k); }; });
    const a = el.querySelector('[data-fa]'), k = el.querySelector('[data-fk]'), c = el.querySelector('[data-kal]');
    if (a) a.onclick = () => { zuDlg(); rundeStart(f); }; if (c) c.onclick = () => naturBuch('kalender');
    if (k) k.onclick = () => { st.festK = festKleidAn() ? null : [st.year, Math.floor(st.day)]; save(); zuDlg(); if (isCozy()) say(f.say, 2600); };
  });
};
// Das Andenken: ein Bild vom Fest im Tagebuch
const festDank = (f, k) => { const o = festPlatz(); jourBau(festN(f) + ': ' + tischNm(k) + ' mitgebracht', o ? { x: o.x, z: o.z, w: 8 } : { x: 0, z: 0, w: GARD.lawn.w }); toast(tischNm(k) + ' steht mit auf dem Tisch. Ein Bild vom Fest kommt ins Tagebuch.', null, null, 6000); if (isCozy()) say(f.dank || f.say, 3200); renderPanel(); };

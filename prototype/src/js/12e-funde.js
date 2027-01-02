// ---------- Fundstücke: Deko, Kleidung, Farben und alte Sorten tauchen beim Gärtnern auf (E47, Punkte 202 und 232) ----------
// Alles, was man zum Gärtnern braucht, kommt fest mit den Stufen (12d-stufen.js). Hier steht nur, was schmückt.
// Etwa ein Fund je Gartenwoche (FUNDAB), nie doppelt, nichts verfällt. Ist einer fällig, kommt er mit der nächsten Arbeit im Garten;
// wer FUNDNETZ Tage lang nichts tut, bekommt ihn trotzdem. Gefundenes gilt in allen Gärten (PROFILE.unlocks.items), alte Sorten liegen im Kasten ihres Gartens.
// Gilt nur in Gärten, die mit Stufen begonnen haben (st.stuf = { s Stufe, g gezeigte Stufe, n Tag des nächsten Funds, p kannte „Planen“ schon }).
const FUNDAB = [4, 10], FUNDNETZ = 3;
const FUNDGRUND = ['plastikstuhl', 'monobloc', 'holzbank', 'gelbebank', 'brunnen']; // sitzen und Wasser holen geht immer
const FUNDKLEID = ['hat:sugegasa', 'hat:stirnband', 'over:walk', 'over:leinen', 'over:hanten', 'over:huipil', 'over:tilma', 'pattern:passe'];
const fundAn = () => stufenAn() && !!st.stuf;
const fundHat = (id) => !!PROFILE.unlocks.items[id];
const farbeVon = (c) => Object.keys(TOPF).find((n) => TOPF[n] === c);
// Was ein Ziel belohnt oder hier zu Hause ist, behält seinen festen Weg (UNLOCKS); alles andere Schmückende ist ein Fundstück
const fundDeko = (k) => { const D = DEKO_KAT[k], u = D && UNLOCKS['deko:' + k]; return !!D && !D.schritte && !FUNDGRUND.includes(k) && gabEs('deko:' + k) && !(u && !u.defaultFree && (u.goal || !u.year)); };
// Farben der Hütte: Der erste Ton je Teil und was schon gestrichen ist, gehört dazu
const fundFarben = () => {
  if (!GIBT.huette) return []; const T = ['wall', 'roof', 'door', 'frame'], da = T.map((k) => farbeVon(SHEDCOL[k][0])).concat(Object.values(regF('shed').col.def || {}).map(farbeVon), Object.values(kitOf().col).map(farbeVon));
  return [...new Set(T.flatMap((k) => SHEDCOL[k].map(farbeVon)).filter((n) => n && !da.includes(n)))];
};
// Alte Sorten, die weder im Startkasten liegen noch von einem Garten im Ort kommen
const fundSorten = () => (sortenAn() ? REG.sorten.liste.map((s) => s.id).filter((id) => !REG.sorten.start.includes(id) && !REG.sorten.gaerten.some((g) => g.gibt === id)) : []);
const fundAlle = () => Object.keys(DEKO_KAT).filter(fundDeko).map((k) => 'deko:' + k)
  .concat(FUNDKLEID.filter((id) => gabEs(id) && !(REG.frei && REG.frei.was.includes(id))), fundFarben().map((n) => 'farbe:' + n), fundSorten().map((id) => 'sorte:' + id));
const fundDa = (id) => (id.startsWith('sorte:') ? hatSorte(id.slice(6)) : fundHat(id) || (id.startsWith('deko:') && dekoList().some((o) => o.k === id.slice(5))));
const fundRest = () => fundAlle().filter((id) => !fundDa(id));
// Darf man das hier wählen? Außerhalb der Fundstücke immer ja
const fundOk = (id) => !fundAn() || fundDa(id) || !fundAlle().includes(id);
const farbeOk = (c) => { const n = c && farbeVon(c); return !n || fundOk('farbe:' + n); };
const fundName = (id) => { const [a, k] = id.split(':'); return a === 'deko' ? dekoVar(k).n : a === 'farbe' ? topfName(k) : a === 'sorte' ? sorteDef(k).n : UNLOCKS[id].label; };
const fundGeh = (id) => { const [a, k] = id.split(':'); if (a === 'deko') dekoPlaceStart(k); else if (a === 'farbe') shedKitDialog('farbe'); else if (a === 'sorte') samDialog(); else chrEdit(false); };
const FUNDTUN = { deko: 'Aufstellen', farbe: 'Streichen', sorte: 'Ansehen' };
const fundSatz = (id, bei) => {
  const a = id.split(':')[0], n = '„' + fundName(id) + '“';
  return a === 'farbe' ? 'Ganz hinten stand noch ein Rest Farbe: ' + n + '.' : a === 'sorte' ? 'In einer alten Dose lagen Samen: ' + n + '.' : a !== 'deko' ? 'Ein Geschenk für dich zum Anziehen: ' + n + '.'
    : (bei ? { harvest: 'Beim Ernten entdeckt: ', water: 'Beim Gießen entdeckt: ', weed: 'Beim Jäten entdeckt: ', comp: 'Unter dem Kompost entdeckt: ' }[bei] || 'Bei der Arbeit entdeckt: ' : 'Das stand heute am Gartenrand: ') + n + '.';
};
// Der nächste Fund: am liebsten eine andere Sorte Ding als zuletzt, sonst Zufall
const fundWahl = () => { const L = fundRest(), art = (id) => (/^(hat|over|pattern):/.test(id) ? 'kleid' : id.split(':')[0]), neu = L.filter((id) => art(id) !== st.stuf.a), W = neu.length && Math.random() < 0.6 ? neu : L; if (!W.length) return null; const id = W[Math.floor(Math.random() * W.length)]; st.stuf.a = art(id); return id; };
const fundWeiter = (t, a = FUNDAB) => { st.stuf.n = t + a[0] + Math.floor(Math.random() * (a[1] - a[0] + 1)); };
const fundGib = (bei) => {
  if (!fundAn()) return null; const id = fundWahl(); if (!id) return null; fundWeiter(tagNr(st.year, today()));
  if (id.startsWith('sorte:')) sortenV().p[id.slice(6)] = 1; else PROFILE.unlocks.items[id] = [st.year, today()];
  const x = fundSatz(id, bei); JOUR.push({ t: 'note', y: st.year, d: today(), txt: x }); save();
  if (st.speed < 1) { if (st.watch) toast(x); else toast(x, () => fundGeh(id), FUNDTUN[id.split(':')[0]] || 'Anprobieren', 8000); } if (isCozy()) renderPanel(); return id;
};
let fundBald = null; // Arbeit, bei der etwas aufgetaucht ist: gezeigt, sobald keine andere Meldung steht
const fundFaellig = (mehr = 0) => fundAn() && st.stuf.n != null && tagNr(st.year, today()) >= st.stuf.n + mehr;
// nach jeder Arbeit im Garten (workGoal, 78-befehle.js)
const fundBei = (art) => { if (fundFaellig() && !fundBald) fundBald = art; };
const fundTag = () => {
  if (!fundAn()) return; if (st.stuf.n == null) { fundWeiter(tagNr(st.year, today()), [2, 4]); return; }
  if (st.tut == null && (fundFaellig(FUNDNETZ) || (fundBald && st.speed >= 1))) { const b = fundBald; fundBald = null; fundGib(b); }
};
let fundT = 0;
const fundTick = (t) => {
  if (!fundBald || t < fundT) return; fundT = t + 500; if (!fundFaellig()) { fundBald = null; return; }
  if (st.tut != null || dlg.open || karteEl.open || zetAn || treePlace || FIG.act || toastUndo || $('#toast').classList.contains('on')) return;
  const b = fundBald; fundBald = null; fundGib(b);
};
const FUNDREGEL = 'Etwa einmal in der Woche taucht beim Gärtnern etwas auf. Nichts kommt doppelt, und was du findest, gilt in allen Gärten.';
const fundZeile = () => { const n = fundRest().length; return [n === 1 ? 'Noch ein Fundstück' : 'Noch ' + n + ' Fundstücke', FUNDREGEL, () => {}, true, bauBild('fund')]; };
const fundHtml = () => { if (!fundAn()) return ''; const A = fundAlle(), L = A.filter(fundDa); return A.length ? '<h3>Fundstücke: ' + L.length + ' von ' + A.length + '</h3><div class="note">' + FUNDREGEL + '</div>' + (L.length ? '<p class="fundL">' + esc(L.map(fundName).join(', ')) + '</p>' : '') : ''; };

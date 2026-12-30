// ---------- Dialoge, Ziele, Samentüten, Jahreswechsel ----------
const dlg = $('#dlg');
let dlgClose = null;
// eine Form für alle Dialoge: Titel oben, „×“ rechts oben, Inhalt, Handlung unten rechts; Esc und Tipp auf den Hintergrund schließen
// Noch Gesperrtes (data-sperr="Ab Jahr 2") steht nicht als blasse Karte in der Auswahl, sondern am Ende in einer Zeile mit Namen
// Ist der Grund ein ganzer Satz, steht er hinter dem Namen
const sperrZeile = (root) => {
  const G = new Map(); root.querySelectorAll('[data-sperr]').forEach((e) => { const k = e.parentElement, h = e.dataset.sperr; if (!G.has(k)) G.set(k, {}); (G.get(k)[h] = G.get(k)[h] || []).push(e.querySelector('b').textContent); e.remove(); });
  G.forEach((L, k) => Object.keys(L).reverse().forEach((h) => { const p = document.createElement('p'); p.className = 'sperr'; const satz = /[.!?]$/.test(h), n = L[h].join(', '); p.innerHTML = '<b>' + esc(satz ? n : h) + ':</b> ' + esc(satz ? h : n); k.after(p); }));
};
const dlgHead = (root) => {
  const h = root.querySelector('h2'), x = '<button class="dlgX" data-x="close" aria-label="Schließen">×</button>';
  if (!h) { root.insertAdjacentHTML('afterbegin', '<div class="dlgHead">' + x + '</div>'); return; }
  const wk = h.closest('.wkTop');
  if (wk) { wk.insertAdjacentHTML('beforeend', x); return; }
  const w = document.createElement('div'); w.className = 'dlgHead';
  const prev = h.previousElementSibling, wrap = document.createElement('div'); wrap.className = 'dlgTit';
  h.before(w); if (prev && prev.classList && prev.classList.contains('kicker')) wrap.append(prev);
  wrap.append(h); w.append(wrap); w.insertAdjacentHTML('beforeend', x);
};
// Das Signal „close“ kommt erst nach dem Schließen an. Öffnet sich gleich das nächste Fenster, wird das alte hier fertig aufgeräumt,
// und das verspätete Signal gilt nicht mehr (sonst hielt es zum Beispiel die Vorschau der Figur an).
const dlgZu = () => { const f = dlgClose; dlgClose = null; if (f) f(); };
const modal = (html, bind, onClose) => { if (!dlg.open) dlgZu(); dlg.classList.remove('wide', 'suche'); $('#dlgIn').innerHTML = html; dlgHead($('#dlgIn')); sperrZeile($('#dlgIn')); dlgClose = onClose || null; if (bind) bind($('#dlgIn')); if (!dlg.open) dlg.showModal(); if (document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('dlgX')) $('#dlgIn').focus({ preventScroll: true }); dlg.scrollTop = 0; $('#dlgIn').scrollTop = 0; };
// Knöpfe mit data-act wirken in jedem Fenster von selbst, wie in der Leiste; wer sich selbst verdrahtet hat, bleibt dabei
$('#dlgIn').addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && !b.onclick && ACT[b.dataset.act]) ACT[b.dataset.act](b); });
dlg.addEventListener('click', (e) => { if (e.target === dlg || (e.target.closest && e.target.closest('[data-x="close"]'))) dlg.close(); });
// Lange Erklärungen zeigen in jedem Fenster zuerst zwei Zeilen, der Rest kommt mit „Mehr dazu“ (Punkt 24)
const noteKurz = (root) => root.querySelectorAll('.note:not([data-k])').forEach((n) => {
  n.dataset.k = '1'; if (n.textContent.length < 190 || n.querySelector('button,input,select,a,details,svg,canvas') || /grid/.test(getComputedStyle(n.parentElement).display)) return;
  n.classList.add('kurz'); const b = document.createElement('button'); b.type = 'button'; b.className = 'nMehr'; b.textContent = 'Mehr dazu'; b.setAttribute('aria-expanded', 'false'); b.onclick = () => { const zu = n.classList.toggle('kurz'); b.textContent = zu ? 'Mehr dazu' : 'Weniger'; b.setAttribute('aria-expanded', String(!zu)); }; n.after(b);
});
// Fenster, in denen jede Änderung sofort gilt: oben ein Haken statt des ×; nach jeder Änderung leuchtet „Gespeichert“ dezent auf
const HAKEN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const dlgFertig = () => {
  const el = $('#dlgIn'), x = el.querySelector('.dlgX'); if (x) { x.classList.add('ok'); x.innerHTML = HAKEN; x.setAttribute('aria-label', 'Fertig, alles ist gespeichert'); }
  el.insertAdjacentHTML('beforeend', '<p class="savedHint" aria-live="polite"><span>Alles ist gespeichert</span></p>');
};
const dlgGespeichert = (e) => {
  const s = $('#dlgIn .savedHint span'); if (!s || (e.type === 'click' && !e.target.closest('button[aria-pressed],button[data-k],.thPm button,.pwrRow button,#chrDice,#chrNmDice,#chrUndo'))) return; if (e.target.closest && e.target.closest('.savedHint,.dlgX,#chrTabs')) return;
  s.textContent = 'Gespeichert'; s.classList.remove('blitz'); void s.offsetWidth; s.classList.add('blitz'); clearTimeout(dlgGespeichert.t); dlgGespeichert.t = setTimeout(() => { if (s.isConnected) { s.textContent = 'Alles ist gespeichert'; s.classList.remove('blitz'); } }, 1600);
};
['click', 'change'].forEach((t) => $('#dlgIn').addEventListener(t, dlgGespeichert, true));
// Geht es weiter unten weiter? Dann blendet der untere Rand aus und ein Pfeil zeigt hin (.mehr in shell.html)
[[dlg, $('#dlgIn')], [$('#away'), $('#awayIn')], [$('#seedSheet'), $('#seedSheet')], [$('#secPlant'), $('#secPlant')]].forEach(([wo, el]) => {
  let q = 0; const zeig = () => { q = 0; if (el.id === 'dlgIn') noteKurz(el); wo.classList.toggle('mehr', el.scrollHeight - el.scrollTop - el.clientHeight > 14); }, bald = () => { if (!q) q = requestAnimationFrame(zeig); };
  el.addEventListener('scroll', bald, { passive: true }); new ResizeObserver(bald).observe(el); new MutationObserver(bald).observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
});
// Karte: meldet sich von selbst, steht neben dem Garten und sperrt nichts (docs/stil/meldungen.md).
// ms: schließt sich nach dieser Zeit allein, außer jemand liest gerade darin (Maus darüber, angetippt oder mit Tab angesteuert)
const karteEl = $('#away'); let karteClose = null, karteT = 0;
const karteZu = () => karteEl.close();
const karte = (html, bind, onClose, ms) => {
  clearTimeout(karteT); { const f = karteClose; karteClose = null; if (f) f(); }
  $('#awayIn').innerHTML = html; dlgHead($('#awayIn')); karteClose = onClose || null; if (bind) bind($('#awayIn')); if (!karteEl.open) karteEl.show(); $('#awayIn').scrollTop = 0; toastLage(); // eine Meldung, die schon steht, macht der Karte Platz
 
  if (ms) karteT = setTimeout(karteZu, ms);
};
['pointerenter', 'pointerdown'].forEach((n) => karteEl.addEventListener(n, () => clearTimeout(karteT)));
karteEl.addEventListener('keydown', () => clearTimeout(karteT));
karteEl.addEventListener('close', () => { if (karteEl.open) return; toastLage(); clearTimeout(karteT); const f = karteClose; karteClose = null; if (f) f(); });
karteEl.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-x="close"]')) karteZu(); });
// Ein Tipp daneben schließt jede Karte, die nur informiert; mit einer Frage darin ([data-w]) bleibt sie, bis geantwortet ist
let karteSah = false; addEventListener('pointerdown', () => { karteSah = karteEl.offsetHeight > 0; }, true); // eine Karte, die hinter einem Menü wartet, schließt der Tipp daneben nicht
const karteNeben = (e) => { if (karteEl.open && karteSah && !dlg.open && !karteEl.contains(e.target) && !karteEl.querySelector('[data-w]')) karteZu(); };
addEventListener('pointerdown', karteNeben, true);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && karteEl.open && !dlg.open) karteZu(); });
dlg.addEventListener('close', () => { if (!dlg.open) document.body.appendChild($('#toast')); }); // Meldungen liegen sonst hinter dem Fenster
dlg.addEventListener('close', () => { if (!dlg.open) dlgZu(); });
// kleine Meldung: am Handy oben, sonst unten
// Meldungen ohne Knopf warten kurz, wenn gerade eine andere zu lesen ist.
// Eine Meldung mit Knopf („Rückgängig“ …) wird nicht überschrieben: was währenddessen kommt, wartet dahinter
let toastT = 0, toastUndo = false, toastAt = 0, toastHold = 0, toastQT = 0; const toastQ = [];
const toastEnd = () => { clearTimeout(toastT); $('#toast').classList.remove('on'); toastUndo = false; toastHold = 0; if (toastQ.length) { clearTimeout(toastQT); toastQT = setTimeout(toastNext, 250); } };
const toastWeg = () => { toastQ.length = 0; toastEnd(); }; // die Platzwahl beginnt frei: Was noch stand, ist gelesen
const toastLage = () => {
  const el = $('#toast'), unten = (s) => { const b = $(s); if (!b) return 0; const r = b.getBoundingClientRect(); return r.height > 1 && r.top < innerHeight / 3 && getComputedStyle(b).visibility !== 'hidden' ? r.bottom : 0; /* am Handy stehen die Ansichten unten */ };
  // Handy: Meldungen haben oben ihren festen Platz, unter Ort und Datum. Unten liegen Leiste, Menü und Knöpfe, da wären sie im Weg.
  const oben = !dlg.open, B = dlg.open ? null : stageEl.getBoundingClientRect(); el.classList.toggle('oben', oben);
  el.style.left = B ? Math.round(B.left + B.width / 2) + 'px' : ''; el.style.maxWidth = B ? Math.round(Math.min(B.width - 32, 560)) + 'px' : ''; // mittig über dem Garten, nie über der Seitenleiste
  if (oben) {
    el.style.bottom = '';
    let top = Math.round(Math.max(56, ...['.top', '#suchBtn', '#backG', '#dateLine', '#weltBtn', '#badge', '#coach', '#zettel', '#away', '.chips'].map(unten)) + 10);
    if (mq.matches) { const a = $('aside'); if (a && getComputedStyle(a).display !== 'none') { const ar = a.getBoundingClientRect(), h = el.offsetHeight || 56; if (ar.top > 120 && top + h > ar.top - 6) top = Math.max(8, Math.round(ar.top - h - 8)); } }
    el.style.top = top + 'px'; return;
  }
  el.style.top = ''; let bot = Math.round(innerHeight - dlg.getBoundingClientRect().bottom + 16); /* im Fenster, sonst schneidet sein Rand sie ab */ ['#brushBar', '#placeBar', '#legBar', '#sunBar', '#dlg .dlgFoot', '#dlg .saveBar', '#dlg .chrFoot'].forEach((q) => { const b = $(q); if (b && getComputedStyle(b).display !== 'none') { const r = b.getBoundingClientRect(); if (r.height > 1) bot = Math.max(bot, Math.round(innerHeight - r.top + 10)); } });
  el.style.bottom = bot ? bot + 'px' : '';
};
const toast = (t, fn, label, ms, vorn) => { // ms 0: nicht unter „Zuletzt gemeldet“ merken · vorn: sofort zeigen (Antwort auf den eigenen Knopf), was wartet, kommt danach
  const el = $('#toast'), now = performance.now(), wo = dlg.open ? dlg : document.body; if (el.parentNode !== wo) wo.appendChild(el);
  if (!fn && ms !== 0) { const i = toastLog.indexOf(t); if (i >= 0) toastLog.splice(i, 1); toastLog.unshift(t); toastLog.length = Math.min(toastLog.length, 12); } // gleich vermerkt, auch wenn sie noch auf ihren Platz wartet
  if (!fn && !vorn && (toastUndo || (el.classList.contains('on') && now < toastHold))) { if (toastQ.length < 8) toastQ.push(t); if (!toastUndo) { clearTimeout(toastQT); toastQT = setTimeout(toastNext, Math.max(100, toastHold - now + 100)); } return; }
  el.textContent = t; el.classList.toggle('act', !!fn); toastAt = now; toastUndo = !!fn;
  toastHold = now + (vorn && ms ? Math.min(ms, 3600) : 2600); // genug Zeit zum Lesen, auch wenn schon die nächste wartet
  if (fn) { const b = document.createElement('button'); b.textContent = label || 'Rückgängig'; b.onclick = () => { toastEnd(); fn(); }; el.appendChild(b); }
  toastLage(); setTimeout(toastLage, 380); // noch einmal, wenn das Handy-Blatt fertig gefahren ist
  el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(toastEnd, ms || (fn ? 6000 : toastQ.length ? 3000 : 3600)); // wartet mehr, geht es schneller
};
// Was sich beim Vorspulen angestaut hat, ist überholt: nur Erreichtes und Gesammeltes wird noch gezeigt
const toastFrisch = () => { for (let i = toastQ.length - 1; i >= 0; i--) if (!/^(Ziel erreicht|Neu in|Neu im|Neues Rezept)/.test(toastQ[i])) toastQ.splice(i, 1); };
// Verpasst? Die letzten Meldungen stehen im Briefkasten (85y-zettel.js)
const toastLog = [];
const toastNext = () => { const t = toastQ.shift(); if (t) toast(t); };
// Ziele (regional offen überschreibbar über REG.goals, E18)
const GOALS = (typeof REG !== 'undefined' && Array.isArray(REG.goals) && REG.goals.length) ? REG.goals : [
  ['plan', 'Erste Pläne', 'Ein Feld neu belegt'], ['folge', 'Nachkultur', 'Eine Folgekultur angehängt'], ['pinsel', 'Großzügig', 'Mehrere Felder auf einmal bepflanzt'],
  ['geiz', 'Gut gegeizt', 'Tomaten ausgegeizt'], ['ernte1', 'Erntereif', 'Das erste Gemüse ist reif'], ['tomate', 'Rot und reif', 'Die erste Tomate ist reif'],
  ['kg10', 'Zehn Kilo', '10 kg in einer Saison'], ['kg40', 'Vorratskammer', '40 kg in einer Saison'], ['tonne', 'Regenwasser', 'Mehr als die Hälfte des Gießwassers aus der Tonne'], ['tonne2', 'Zweite Tonne', 'Eine zweite Regentonne angeschlossen'],
  ['bienen', 'Bienenweide', 'Sechs Felder blühen gleichzeitig'], ['igel0', 'Laubhaufen', 'Unterschlupf für ' + fauna('schnecke').pl + ' angelegt'], ['igel', 'Stachliger Gast', fauna('schnecke').a + ' ' + fauna('schnecke').n + ' ist eingezogen'],
  ['dach', 'Trockene Füße', 'Regendach über den Tomaten'], ['bauen', 'Gartenplaner', 'Den Garten umgebaut'], ['wetter', 'Wetterfrosch', 'Echtes Wetter geladen'],
  ['tagebuch', 'Tagebuch', 'Die erste eigene Ernte eingetragen'], ['jahr2', 'Zweites Jahr', 'Ein Gartenjahr abgeschlossen'], ['folgefrei', 'Gute Fruchtfolge', 'Ein Jahr ohne Fruchtfolge-Konflikt'],
  ['samen', 'Samenbank', 'Samen von acht Kulturen gesammelt'], ['abhaken', 'Erste Aufgabe', 'Die erste Aufgabe abgehakt'],
  ['katze', 'Schmusekatze', 'Die Nachbarskatze gestreichelt'], ['nest', 'Nistkasten', 'Einen Nistkasten für ' + rolePl('laus') + ' aufgehängt'], ['meisen', rolePl('laus') + 'familie', rolePl('laus') + ' brüten im Nistkasten'],
  ['korb', 'Erste eigene Ernte', 'Selbst etwas geerntet'], ['korbT', 'Tomatenkorb', 'Tomaten selbst geerntet'], ['vorrat', 'Volle Speisekammer', '10 kg selbst geerntet'], ['fleiss', 'Fleißig', 'Vierzig Arbeiten im Garten erledigt'], ['wunsch', 'Wunsch erfüllt', 'Ein Wunschgemüse selbst geerntet'],
  ['rezept1', 'Erstes Rezept', 'Genug für ein Rezept geerntet'], ['rezepte', 'Kochbuch', 'Fünf Rezepte freigeschaltet'],
  ['baum', 'Baumpflanzer', 'Einen Obstbaum gepflanzt'], ['schnitt', 'Mit der Schere', 'Einen Obstbaum geschnitten'], ['duenn', 'Weniger ist mehr', 'Früchte ausgedünnt'],
  ['obst1', 'Eigenes Obst', 'Das erste Obst ist reif'], ['veredelt', 'Angewachsen', 'Eine Veredlung ist angewachsen'], ['familie', 'Familienbaum', 'Drei Sorten auf einem Baum'],
  ['mauerbiene', 'Mauerbienen', 'Nisthilfe für Mauerbienen aufgehängt'],
  ['futterhaus', 'Futterhaus', 'Ein Futterhaus für den Winter aufgehängt'], ['winterfest', 'Winterfest', 'Laubhaufen, Futterhaus, leere Regentonne und abgedeckte Beete'], ['vogel5', 'Fernglas', 'Fünf Vogelarten in einem Jahr gesehen'], ['vogel12', 'Vogelkunde', 'Zwölf Vogelarten in einem Jahr gesehen'],
  ['wintergast', 'Wintergast', 'Einen Wintergast im Garten entdeckt'], ['vogel25', 'Vogeljahr', '25 Punkte im Vogelbuch in einem Jahr']
];
// für alle Regionen: Ziele, die erst in späteren Jahren reifen (geprüft beim Jahreswechsel und bei der Ernte)
GOALS.push(['bunt', 'Bunter Korb', 'Zehn verschiedene Sorten Ernte in einem Jahr gesammelt', 'garten'], ['besser', 'Besser als letztes Jahr', 'In einem Jahr mehr geerntet als im Jahr davor', 'garten'], ['jahr4', 'Alter Hase', 'Drei ganze Gartenjahre abgeschlossen', 'garten']);
const zielDazu = (...L) => L.forEach((g) => { if (!GOALS.some((q) => q[0] === g[0])) GOALS.push(g); }); // das Paket darf dasselbe Ziel mit eigenen Worten nennen
if (REG.schutt) zielDazu(['schutt1', 'Erste Karre', 'Eine Karre Schutt weggeräumt', 'garten'], ['schuttweg', 'Freie Fläche', 'Den ganzen Schutt weggeräumt', 'garten']);
if (REG.sorten) zielDazu(['sam1', 'Eigene Samen', 'Samen einer alten Sorte geerntet', 'garten'], ['samgeb', 'Weitergereicht', 'Ein Tütchen im Dorf verschenkt', 'garten'], ['sicher', 'Gesichert', 'Eine alte Sorte wächst in drei anderen Gärten', 'garten'], ['dorf', 'Das ganze Dorf', 'In jedem Garten im Dorf wächst eine Sorte von dir', 'garten']);
if (REG.altboden) zielDazu(['hochbeet', 'Aus Trümmern gebaut', 'Ein Hochbeet aus Ziegeln und Brettern gebaut', 'garten']);
if (REG.nachbarn) { zielDazu(['nachbar1', 'Über den Zaun', 'Jemandem aus der Nachbarschaft Ernte geschenkt', 'garten']); if (REG.nachbarn.length >= 3) zielDazu(['nachbarn', 'Ein ganzer Block', 'Alle Nachbarn mindestens einmal beschenkt', 'garten']); }
if (((REG.gelaende || {}).strasse || {}).hydrant != null) zielDazu(['hydrant', 'Wasser marsch', 'Die Fässer am Hydranten gefüllt', 'garten'], ['bombe', 'Grüne Kugel', 'Eine Samenbombe geworfen', 'garten']);
// Ziele, für die in dieser Region etwas fehlt, gibt es nicht (28a-gibt.js); dieselbe Tabelle prüft die Pakete (check-regions.js)
const ZIELBRAUCHT = { tonne: 'speicher', tonne2: 'speicher', katze: 'katzen', baum: 'baeume', schnitt: 'baeume', duenn: 'baeume', obst1: 'baeume', veredelt: 'baeume', familie: 'baeume', mauerbiene: 'baeume', hecke: 'hecken', igel0: 'igel', igel: 'igel', winterfest: 'igel' };
for (let i = GOALS.length - 1; i >= 0; i--) { const g = ZIELBRAUCHT[GOALS[i][0]]; if (g && !GIBT[g]) GOALS.splice(i, 1); }
const goal = (id) => { if (st.goals[id]) return; const g = GOALS.find((x) => x[0] === id); if (!g) return; st.goals[id] = [st.year, Math.floor(st.day)]; toast('Ziel erreicht: ' + g[1] + (Object.keys(HATGOAL).some((h) => HATGOAL[h] === id) ? ' · neuer Hut für die Figur' : '')); save(); };
// Samentüten: jede Kultur, deren Ernte einmal begonnen hat
const SEEDNOTE = kat('SEEDNOTE', { W: 'Samen reifer Früchte waschen und trocknen', U: 'Samen aus überreifen gelben Gurken; F1-Sorten fallen nicht echt', Y: 'kreuzt sich mit Kürbis: Samen besser kaufen', D: 'einige Pflanzen blühen lassen, Schoten trocknen', N: 'Spinat ist zweihäusig: mehrere Pflanzen blühen lassen', J: 'blüht erst im zweiten Jahr', X: 'Dolden trocknen, Samen ausschütteln', T: 'Samen aus reifen Früchten, gären lassen, trocknen', B: 'Hülsen an der Pflanze trocknen lassen', M: 'Samen sammeln, wenn sie braun sind', G: 'Phacelia sät sich gern selbst aus', S: 'einige Pflanzen schossen lassen', b: 'Blütenstände trocknen', Q: 'Kerne waschen und trocknen', Z: 'Steckzwiebeln besser kaufen', R: 'Ausläufer bewurzeln statt Samen', L: 'Lauch blüht im zweiten Jahr', K: 'zweijährig, Samen erst im Folgejahr', C: 'zweijährig, Samen erst im Folgejahr', P: 'Pflanzkartoffeln aufheben', E: 'einige Pflanzen blühen lassen', F: 'sät sich gern selbst aus' , A: 'zweijährig: blüht und trägt Samen erst im zweiten Jahr', H: 'einige Hülsen am Strauch trocknen lassen', V: 'zweijährig: Samen erst im zweiten Jahr', I: 'Samen aus reifen roten Früchten, nicht von F1-Sorten', c: 'Samen nach der Blüte; leichter: Horst teilen', t: 'Stecklinge oder Teilung', s: 'Stecklinge im Frühsommer', m: 'Ausläufer abstechen und einpflanzen', h: 'alten Stock im Herbst teilen: jedes Stück mit einer Knospe', u: 'eine Knolle zurücklegen und im Frühjahr stecken', j: 'einjährige Triebe im Herbst als Steckhölzer schneiden', q: 'Ausläufer im Herbst abstechen', l: 'einen Kolben am Stängel trocknen lassen; F1-Sorten fallen nicht echt' });
// Pfefferminze wuchert: Ihre Ausläufer erobern jedes Jahr ein freies Nachbarfeld im Beet (ohne Wurzelsperre)
const WUCHERT = kat('WUCHERT', { m: 'Die Minze', u: 'Der Topinambur', q: 'Die Himbeere' });
const mintSpread = (y) => {
  const von = [];
  const add = [];
  cells.forEach((c) => { const w = c.plan.find((p) => WUCHERT[p.k] && p.stop == null && (p.k === 'm' || !p.y || p.y < y)); if (!w) return; const free = c.nb.map(([o]) => o).filter((o) => o.b === c.b && !o.plan.length && !add.includes(o)); if (free.length) { const o = free[(y + c.i * 3 + c.j) % free.length]; add.push(o); von.push(w.k); } });
  add.forEach((o, i) => { const k = von[i]; o.plan = [mkPhase(k, 1, k === 'm' ? undefined : { y })]; o.ch = k; });
  Object.keys(WUCHERT).forEach((k) => { const L = add.filter((o, i) => von[i] === k); if (L.length) JOUR.push({ t: 'note', y: y + 1, d: 1, b: L[0].b.id, txt: WUCHERT[k] + ' hat sich in ' + (L.length === 1 ? 'ein Nachbarfeld' : L.length + ' Nachbarfelder') + ' ausgebreitet. Was stört, kannst du abräumen.' }); });
  return add.length;
};
const checkDaily = (d) => {
  if (!SIM) return;
  const hk = harvestByK(cells, NSTART, d), tot = Object.values(hk).reduce((s, v) => s + v, 0);
  const ownHk = {}, ownL = typeof ownPicks === 'function' ? ownPicks().filter((p) => (p.y || Y0) === st.year) : [];
  ownL.forEach((p) => { ownHk[p.k] = (ownHk[p.k] || 0) + p.kg; });
  const ownTot = Object.values(ownHk).reduce((s, v) => s + v, 0);
  const ownAct = (ts) => ACTS.some((e) => !e.nb && ts.includes(e.t));
  const ownAny = ownTot > 0.01 || ACTS.some((e) => !e.nb && (e.y || Y0) === st.year);
  Object.keys(ownHk).forEach((k) => { if (CROP[k] && ownHk[k] > 0.02) { if (!st.seeds[k]) { st.seeds[k] = st.year; toast('Neu in deiner Samensammlung: ' + nmK(k)); } else { st.seedGen = st.seedGen && typeof st.seedGen === 'object' ? st.seedGen : {}; const g = st.seedGen[k] || [st.seeds[k], 1]; if (st.year > g[0]) st.seedGen[k] = [st.year, g[1] + 1]; } } });
  { const b0 = st.beob && typeof st.beob === 'object' ? st.beob : (st.beob = {}), di = dI(d);
    if (!b0.blight && cells.some((c) => c.hs[di] > 0.03)) b0.blight = st.year;
    if (!b0.drought && cells.some((c) => wAt(c, d) < 0.28)) b0.drought = st.year;
    if (!b0.louse && BEDS.some((b) => b._ap && b._ap[di] > 0.25)) b0.louse = st.year;
    if (!b0.slug && cells.some((c) => c.sd[di] > 0.1 && phaseOf(c, d))) b0.slug = st.year; }
  { const e0 = st.erst && st.erst.y === st.year ? st.erst : (st.erst = { y: st.year }), di = dI(d);
    if (!e0.bluete && cells.some((c) => blooms(c, d))) { e0.bluete = d; JOUR.push({ t: 'note', y: st.year, d, txt: 'Erste Blüte des Jahres im Garten.' }); }
    if (!e0.regen && WX.rain[di] >= 3) { e0.regen = d; JOUR.push({ t: 'note', y: st.year, d, txt: 'Erster kräftiger Regen des Jahres.' }); }
    if (!e0.frost && WX.tmin[di] < 0) { e0.frost = d; JOUR.push({ t: 'note', y: st.year, d, txt: 'Erster Frosttag des Jahres.' }); }
    if (!e0.beere && tot > 0.02) { e0.beere = d; JOUR.push({ t: 'note', y: st.year, d, txt: 'Erste Ernte reif im Garten.' }); }
    if (!e0.igel && st.hedgehog) { e0.igel = d; JOUR.push({ t: 'note', y: st.year, d, txt: 'Ein Igel war heute im Garten unterwegs.' }); }
    if (!e0.meisen && titsOn() && d >= seas('brutVon') && d <= seas('brutBis')) { e0.meisen = d; JOUR.push({ t: 'note', y: st.year, d, txt: 'Meisen ziehen Junge im Nistkasten auf.' }); } }
  if (ownAny) cells.forEach((c) => c.plan.forEach((p) => { if (!YLD[p.k] && d >= p.m && d < endOf(p) && !st.seeds[p.k] && ownAct(['plant', 'water', 'comp'])) st.seeds[p.k] = st.year; }));
  if (ownTot > 0.05) goal('ernte1'); if ((ownHk.T || 0) > 0.05) goal('tomate'); if (ownTot >= 10) goal('kg10'); if (ownTot >= 40) goal('kg40');
  const dd = dI(d); if (d > seas('tonneZielVon') && SIM.from[dd] > 100 && SIM.from[dd] > SIM.tap[dd] && (ownAct(['water']) || !!GARD.tank2)) goal('tonne');
  // aus dem Modell zählen, nur wenn die Person auch selbst etwas im Garten getan hat (D4)
  if (cells.filter((c) => blooms(c, d)).length >= 6 && ownAny) goal('bienen'); if (BEDS.some((b) => b.roof)) goal('dach'); if (st.hedgehog && (GARD.pile || ownAct(['pile']))) goal('igel'); if (titsOn() && d >= seas('brutVon') && d <= seas('brutBis') && (GARD.nest || ownAct(['nest']))) goal('meisen');
  if (Object.keys(st.seeds).length >= 8) goal('samen');
  if (thRinnen().length) goal('gh_rinne'); if (BEDS.some((b) => b.arm)) goal('gh_arm'); if (ACTS.some((e) => !e.nb && e.t === 'hummel')) goal('gh_hummel');
  if (d >= seas('winterfestVon') && winterList(d).every((x) => x[1]) && ownAny) goal('winterfest');
  // Obstbäume: erste eigene Ernte, angewachsene Veredlung, Familienbaum, Reiserbank
  const obstKs = typeof OBST !== 'undefined' ? new Set(Object.values(OBST).map((o) => o.k)) : null;
  if (ownL.some((p) => obstKs && obstKs.has(p.k))) goal('obst1');
  GARD.trees.forEach((t) => { const r = TSIM[t.id]; if (!r) return; const okG = r.graft.filter((q) => q.ok && q.show <= d); if (okG.length) goal('veredelt'); const vs = new Set(t.s.G.filter((g) => g.L > 0.2).map((g) => g.v)); okG.forEach((q) => vs.add(q.v)); if (vs.size >= 3) goal('familie'); vs.forEach((v) => { if (!st.reiser[v]) st.reiser[v] = st.year; }); });
};
let collShowAll = false;
const collAll = () => {
  const ks = ORDALL.filter((k) => CROP[k] && kultListe().includes(k)), got = ks.filter((k) => st.seeds[k]);
  const lay = st.year === Y0 && !collShowAll;
  const showKs = lay ? got : ks;
  const chIds = typeof CZCH !== 'undefined' && typeof czChapter === 'function' ? (CZCH[czChapter(st.day)] || ['', []])[1].filter((id) => typeof czGoal === 'function' && czGoal(id)) : [];
  const showGs = lay ? [...new Set(chIds.concat(Object.keys(st.goals)))].map((id) => GOALS.find((g) => g[0] === id)).filter(Boolean) : GOALS;
  let h = '<div class="kicker">' + got.length + ' von ' + ks.length + ' Kulturen · ' + Object.keys(st.goals).length + ' von ' + GOALS.length + ' Zielen</div><h2 id="dlgT">Samensammlung und Ziele</h2>';
  if (lay) h += '<div class="note">Im ersten Jahr zeigen wir deine entdeckten Kulturen und die Ziele dieses Abschnitts. Alles andere liegt bereit.</div>';
  h += '<div class="seeds">';
  showKs.forEach((k) => { const has = st.seeds[k], gen = has && st.seedGen && st.seedGen[k] ? st.seedGen[k][1] : 1, c = CROP[k], w = WIN[k]; h += '<div class="seed' + (has ? '' : ' no') + '" style="--c:' + (COL[k] || UIC.kulturStandard) + '"><b>' + (has ? c.n : '???') + '</b>' + (has ? '<span>' + FAM[k] + ' · ' + (isPerennial(k) ? 'mehrjährig' : (SOWN[k] ? 'Aussaat ' : 'Pflanzung ') + fmt(w[0]) + '–' + fmt(w[1])) + '</span><span>Licht: ' + (LD[k] >= 0.8 ? 'volle Sonne' : LD[k] >= 0.5 ? 'sonnig bis halbschattig' : 'verträgt Halbschatten') + '</span><span>' + (SEEDNOTE[k] || '') + '</span>' + (VAR[k] ? '<span class="vnote">Neue Sorten: ' + VAR[k].map((v) => v.n.replace(/^[^‚]*‚|‘$/g, '')).join(', ') + '</span>' : '') + '<em>' + (gen > 1 ? 'Eigene Saat · ' + gen + '. Gen.' : 'seit ' + has) + '</em>' : '<span>noch nicht geerntet</span>' + (VAR[k] ? '<span>Die Samentüte bringt ' + VAR[k].length + ' neue ' + (VAR[k].length > 1 ? 'Sorten' : 'Sorte') + '</span>' : '')) + '</div>'; });
  h += '</div>' + (lay && !showKs.length ? '<div class="note">Sobald du deine erste Pflanze erntest, erscheint sie hier.</div>' : '');
  h += '<div class="btnrow">' + (lay ? '<button class="btn ghost" id="collToggleAll">Alle ' + ks.length + ' Sorten und ' + GOALS.length + ' Ziele</button>' : '') + '<button class="btn ghost" data-act="gaeste">Aus deinen anderen Gärten</button></div>' + reiserBank() + '<h3>' + (lay ? 'Ziele dieses Abschnitts' : 'Ziele') + '</h3><ul class="czQ ch">' + showGs.map((g) => czGoalLi(g[0])).join('') + '</ul>';
  modal(h, (el) => { const b = el.querySelector('#collToggleAll'); if (b) b.onclick = () => { collShowAll = true; collAll(); }; });
};
ACT.coll = () => (isCozy() ? czColl() : collAll());
ACT.collAll = () => collAll();
// Jahreswechsel: Bilanz, Bodenvorrat und Fruchtfolge merken, neues Wetter
const newYear = (quiet) => {
  zweckJahr(st.year); const y = st.year, hk = harvestByK(cells, 1, 366), tot = Object.values(hk).reduce((s, v) => s + v, 0);
  let rain = 0; for (let d = 1; d <= 366; d++) rain += WX.rain[d];
  st.yrs[y] = { kg: +tot.toFixed(1), by: Object.fromEntries(Object.entries(hk).map(([k, v]) => [k, +v.toFixed(1)])), tap: Math.round(SIM.tap[366]), from: Math.round(SIM.from[366]), rain: Math.round(rain), loc: GARD.loc };
  { const N = {}; st.day = 366; Object.keys(NWARE).forEach((id) => { const n = nutzVorrat(id); if (n > 0.005) N[id] = Math.round(n * 100) / 100; }); if (Object.keys(N).length) st.yrs[y].nutz = N; }
  const nutzC = {}; if (SIM.nutz) nutzAlle().forEach((o) => { if (NUTZ[o.k].jahr1 && SIM.nutz[o.k]) nutzC[o.k] = NUTZ[o.k].jahr1(o, SIM.nutz[o.k]); });
  // Was die eigenen Handgriffe gebracht haben: dieselbe Rechnung einmal ohne die Eingriffe dieses Jahres (nur lesen, danach wieder wie vorher)
  // Je Art des Handgriffs noch einmal ohne genau diese, damit der Rückblick sagt, was am meisten gebracht hat
  const mine = ACTS.filter((e) => (e.y || Y0) === y), mineT = TACTS.filter((e) => e.y === y && e.t !== 'reiser');
  if (mine.length || mineT.length) {
    const keepA = ACTS, keepT = TACTS, sum = (o) => Object.values(o).reduce((s2, v) => s2 + v, 0), eff = {};
    const without = (fa, ft) => { ACTS = keepA.filter(fa); TACTS = keepT.filter(ft); runSim(); return harvestByK(cells, 1, 366); };
    try {
      st.yrs[y].kg0 = +sum(without((e) => (e.y || Y0) !== y, (e) => e.y !== y || e.t === 'reiser')).toFixed(1);
      const types = [...new Set(mine.map((e) => e.t))].filter((t) => EFFN[t]).concat(mineT.length ? ['T'] : []);
      types.forEach((t) => {
        const h = t === 'T' ? without(() => true, (e) => e.y !== y || e.t === 'reiser') : without((e) => !((e.y || Y0) === y && e.t === t), () => true);
        let bk = null, bd = 0; Object.keys(hk).forEach((k) => { const dd = hk[k] - (h[k] || 0); if (dd > bd) { bd = dd; bk = k; } });
        eff[t] = [+(tot - sum(h)).toFixed(2), bk, +bd.toFixed(2)];
      });
    } finally { ACTS = keepA; TACTS = keepT; runSim(); }
    st.yrs[y].eff = eff; st.yrs[y].n = mine.filter((e) => !e.l || e.t !== 'nrunde').length + mineT.length;
  }
  const ueb = new Map(); cells.forEach((c) => { const u = thUebertrag(c); if (u) ueb.set(c, u); });
  cells.forEach((c) => {
    const key = cellKey(c), fams = [...new Set(c.plan.map((p) => FAM[p.k]).filter(Boolean))];
    HIST[key] = (HIST[key] || []).filter((e) => e[0] > y - 5).concat([[y, fams.join(',')]]);
    CARRY[key] = [y, +c.ns[366].toFixed(2)].concat(actsOf('cover', c.b.id, y).length && !phaseOf(c, 366) ? [1] : []); // abgedeckt über den Winter
    c.cut = [null, null, null]; // Geiztriebe wachsen im neuen Jahr neu
    // junge Erdbeeren und Kräuter stehen ab jetzt das ganze Jahr: was vor ihnen im Feld stand, fällt weg
    const yR = c.plan.find((p) => isPerennial(p.k) && p.a > 1 && p.stop == null);
    const ow = !yR ? c.plan.find((p) => !isPerennial(p.k) && p.stop == null && (p.winter || (CROP[p.k] && CROP[p.k].winter)) && p.a > 240 && endOf(p) > 350) : null;
    if (yR) c.plan = [mkPhase(yR.k, 1, dauerNeu(yR, c.b, y, quiet))];
    else if (ueb.has(c)) { const u = ueb.get(c); c.plan = fixOverlap([u.p].concat(c.plan.filter((p) => p.a > Math.max(1, Math.min(u.bis, 99))).map((p) => mkPhase(p.k, p.a, Object.assign({}, p.v ? { v: p.v } : {}, p.ab ? { ab: p.ab } : {}, p.hk ? { hk: p.hk } : {}))))); } // wächst im beheizten Haus einfach weiter
    else if (ow) c.plan = [mkPhase(ow.k, 1, Object.assign({ winter: true, owFrom: ow.a }, ow.v ? { v: ow.v } : {}))];
    else c.plan = fixOverlap(c.plan.map((p) => (isPerennial(p.k) ? mkPhase(p.k, 1, dauerNeu(p, c.b, y, quiet)) : mkPhase(p.k, p.a, Object.assign(p.n !== CROP[p.k].n && !/nächstes/.test(p.n) ? { n: p.n } : {}, p.stop != null ? { stop: p.stop } : {}, p.v ? { v: p.v } : {}, p.ab ? { ab: p.ab } : {}, p.hk ? { hk: p.hk } : {})))));
  });
  mintSpread(y);
  if (st.rotNext) { const m = st.rotNext; st.rotNext = null; if (Object.entries(m).every(([a, b]) => BEDS.some((x) => x.id === a) && BEDS.some((x) => x.id === b))) { applyRot(m); packGarden(); } }
  treesNewYear(); ukJahr(); formJahr(y);
  if (SIM.cap[366] < TANK) GARD.crack = GARD.crack || y; else delete GARD.crack; // gerissene Tonne bleibt gerissen, bis sie geflickt ist
  if (GIBT.kompost) st.heap0 = [y + 1, Math.round(SIM.heap.raw[366]), Math.round(SIM.heap.mat[366]), +SIM.heap.braun[366].toFixed(2), +SIM.heap.feucht[366].toFixed(2)];
  if (GIBT.igel && hogHome()) st.hedgehog = true;
  st.pick = st.pick.filter((p) => p.y >= y - 1);
  nutzAlle().forEach((o) => { if (nutzC[o.k]) Object.assign(o, nutzC[o.k]); }); // 28n-nutztiere.js: Stand der Tiere zum Jahreswechsel
  ACTS = ACTS.filter((e) => !(NUTZACT.includes(e.t) && e.t !== 'nfrei' && e.t !== 'nputz' && (e.y || Y0) < y)); // alte Stallrunden braucht keiner mehr, die Summen stehen in st.yrs
  st.year = y + 1; st.day = 1; st.seen = 1; st.seenY = st.year; heutSetz();
  undoStack.length = 0; // Rückgängig über den Jahreswechsel würde Bäume und Boden ins alte Jahr zurücksetzen
  WX = genWX(st.year, GARD.loc); planVer++; runSim(); drawWheel(); updWheel(); refresh(true); scheduleThumbs(); goal('jahr2'); if (st.yrs[y - 1] && st.yrs[y].kg > st.yrs[y - 1].kg) goal('besser'); if (Object.keys(st.yrs).length >= 3) goal('jahr4'); save();
  if (!quiet) showYear(y);
};
// Konflikte zählen: Pflanzungen, deren Familie am Zielfeld noch pausieren müsste
const confCount = (srcCells, dstCells) => { let n = 0; srcCells.forEach((c, q) => c.plan.forEach((p) => { if (rotOf(dstCells[q], p.k, st.year)[1]) n++; })); return n; };
const swapPairs = () => { const out = []; BEDS.forEach((a, i) => BEDS.forEach((b, j) => { if (j <= i || a.nx !== b.nx || a.nz !== b.nz) return; const now = confCount(a.cells, a.cells) + confCount(b.cells, b.cells), after = confCount(a.cells, b.cells) + confCount(b.cells, a.cells); if (after < now) out.push([a, b, now, after]); })); return out; };
const rotConflicts = () => { const out = []; BEDS.forEach((b) => { const f = new Set(); b.cells.forEach((c) => c.plan.forEach((p) => { const r = rotOf(c, p.k, st.year); if (r[1]) f.add(nmK(p.k)); })); if (f.size) out.push([b, [...f]]); }); return out; };
// zwei Beete tauschen (aus dem Jahresrückblick)
const swapBeds = (a, b) => { pushUndo(); packGarden(); const A = specOf(a), B = specOf(b), t = A.cells; A.cells = B.cells; B.cells = t; applyGarden(false); dlg.close(); toast('Beet ' + a + ' und ' + b + ' getauscht'); };
const EFFN = { water: 'das Gießen', comp: 'der Kompost', slug: 'das Schneckensammeln', leaf: 'das Blätterabzupfen', spray: 'das Läuseabspritzen', fleece: 'das ' + VLIES, tie: 'das Anbinden', turn: 'das Kompostumsetzen', braun: 'das Braune im Kompost', kwasser: 'das Wasser im Kompost', weed: 'das Jäten', jauche: 'die Jauche', wurm: 'der Wurmhumus', thl: 'das Pflanzenlicht', thw: 'die Wärme', hummel: 'der Hummelkasten', pinsel: 'das Bestäuben', naehr: 'die Nährlösung', T: 'die Baumpflege' };
// Wirkung der eigenen Arbeit: Vergleich mit derselben Rechnung ohne die Eingriffe des Jahres
const effLine = (r, plain) => {
  if (!r || r.kg0 == null) return '';
  const dk = r.kg - r.kg0, n = r.n || 0, hand = n === 1 ? 'Dein Handgriff hat' : 'Deine ' + n + ' Handgriffe haben', pc = r.kg0 > 0 ? Math.round(dk / r.kg0 * 100) : 0;
  // was am meisten gebracht hat (nur bekannte Arten und Kulturen, die Werte kommen aus dem Spielstand)
  const best = Object.entries(r.eff && typeof r.eff === 'object' ? r.eff : {}).filter(([t, v]) => EFFN[t] && Array.isArray(v) && +v[0] >= 0.1).sort((a, b) => b[1][0] - a[1][0])[0];
  const bl = best ? ' Am meisten geholfen hat ' + EFFN[best[0]] + (best[1][1] && NM2[best[1][1]] && +best[1][2] >= 0.1 ? ' (' + nmK(best[1][1]) + ' +' + kg(+best[1][2]) + ' kg)' : '') + '.' : '';
  const t = dk >= 0.1 ? '<b>' + hand + ' etwa ' + kg(dk) + ' kg mehr gebracht' + (pc >= 3 ? ', ' + pc + ' % mehr als ohne Hilfe' : '') + '.</b>' + bl
    : dk <= -0.1 ? 'Ohne deine Eingriffe hätte der Garten etwas mehr getragen (' + kg(r.kg0) + ' kg). Manchmal ist weniger mehr.'
    : 'Diesmal hätte der Garten auch ohne deine Handgriffe ähnlich viel getragen. Das Wetter hat es dir leicht gemacht.';
  return plain ? t : '<div class="note czEff">' + t + '</div>';
};
// Cozy: derselbe Jahreswechsel, erzählt als Rückblick mit Korb, Zielen und einem Vorschlag für die Fruchtfolge
const czYearDlg = (y) => {
  const r = st.yrs[y], hk = {}; st.pick.forEach((p) => { if (p.y === y) hk[p.k] = (hk[p.k] || 0) + p.kg; });
  const ks = Object.keys(hk).filter((k) => hk[k] > 0.01).sort((a, b) => hk[b] - hk[a]), mine = ks.reduce((s, k) => s + hk[k], 0);
  const gs = GOALS.filter(([id]) => st.goals[id] && st.goals[id][0] === y), conf = rotConflicts(), sp = swapPairs().sort((a, b) => a[3] - b[3])[0];
  let h = '<div class="kicker">Gartenjahr ' + jahrT(y) + '</div><h2 id="dlgT">Das Jahr ist um</h2>';
  const w = st.wish && st.wish.y === y ? st.wish : null;
  if (w && w.k.length) h += '<div class="note">Deine Wünsche: ' + w.got.length + ' von ' + w.k.length + ' erfüllt' + (w.got.length ? ' (' + w.got.map(nmK).join(', ') + ')' : '') + '.</div>';
  h += ks.length ? '<div class="czPantry big">' + ks.map((k) => '<div><span>' + basketSVG(COL[k] || UIC.kulturStandard) + '</span><b>' + nmK(k) + '</b><small>' + kg(hk[k]) + ' kg</small></div>').join('') + '</div><div class="note">Selbst geerntet: <b>' + kg(mine) + ' kg</b>. Der Garten hat ' + kg(r.kg) + ' kg getragen.</div>'
    : '<div class="note">Diesmal ist nichts im Korb gelandet. Der Garten hat ' + kg(r.kg) + ' kg getragen. Nächstes Jahr: reife Beete mit „Ernten“ einsammeln.</div>';
  if (r.nutz) h += '<div class="note">Von deinen Tieren: <b>' + nutzJahrText(r) + '</b>.</div>';
  h += effLine(r);
  if (st.vorsatz) {
    const vOk = st.vorsatz === 'wasser' ? (r.from || 0) > (r.tap || 0) : st.vorsatz === 'voegel' ? vbYear(y).length >= 10 : st.vorsatz === 'sorten' ? Object.keys(st.seeds).length >= 8 : false;
    const vNm = { wasser: 'Wasserspar-Sommer', voegel: '10+ Vögel entdecken', sorten: 'Sortenretter' }[st.vorsatz] || '';
    if (vNm) h += '<div class="vorsRibbon">' + (vOk ? '✓ Jahresvorsatz geschafft: ' : 'Jahresvorsatz fürs nächste Mal: ') + esc(vNm) + '</div>';
  }
  if (gs.length) h += '<h3>Erreicht</h3><ul class="czQ done">' + gs.map(([id, t, ds]) => '<li><i></i><div><b>' + t + '</b><span>' + ds + (Object.values(HATGOAL).includes(id) ? ' · neuer Hut' : '') + '</span></div></li>').join('') + '</ul>';
  h += jahrPaar(y) + '<h3>Fürs neue Jahr</h3>';
  if (!conf.length) { h += '<div class="note">Alle Pflanzen stehen gut: Jede kommt auf einen Platz, an dem ihre Familie lange genug Pause hatte.</div>'; goal('folgefrei'); }
  else h += '<div class="note">Ein paar Pflanzen möchten umziehen, weil ihre Familie letztes Jahr schon dort stand: ' + conf.map(([b, f]) => beetQ(b.id) + ' (' + f.join(', ') + ')').join('; ') + '.</div>' + (sp ? '<div class="btnrow"><button class="btn ghost" data-swap="' + sp[0].id + '|' + sp[1].id + '">' + beetN(sp[0]) + ' und ' + beetN(sp[1]) + ' tauschen</button></div>' : '<div class="note">Im Beet über „Säen und pflanzen“ kannst du einzelne Felder neu belegen.</div>');
  h += '<div class="btnrow jahrW"><button class="btn" data-weiter>Weiter ins neue Jahr</button></div>';
  modal(h, (el) => { el.querySelector('[data-weiter]').onclick = () => dlg.close(); el.querySelectorAll('[data-swap]').forEach((bt) => { bt.onclick = () => { const [a, b] = bt.dataset.swap.split('|'); swapBeds(a, b); }; }); });
};
const nutzJahrText = (r) => Object.keys(r.nutz || {}).filter((id) => NWARE[id]).map((id) => esc(NWARE[id].z(+r.nutz[id] || 0))).join(', ');
const showYear = (y) => {
  if (isCozy()) { czYearDlg(y); return; }
  const r = st.yrs[y], best = Object.entries(r.by).sort((a, b) => b[1] - a[1]).slice(0, 3), conf = rotConflicts();
  let h = '<div class="kicker">Gartenjahr ' + jahrT(y) + ' · ' + (LOCS[r.loc] || locNow()).n + '</div><h2 id="dlgT">Das Jahr ist um</h2><div class="rows">';
  h += '<div class="row"><i style="background:' + UIC.ernteRot + '">kg</i><div>Geerntet: <strong>' + kg(r.kg) + ' kg</strong>' + (best.length ? ', vor allem ' + best.map(([k, v]) => nmK(k) + ' ' + kg(v) + ' kg').join(', ') : '') + '.</div></div>';
  h += '<div class="row"><i style="background:' + UIC.wasser + '">l</i><div>' + r.rain + ' mm Regen. ' + (r.tap + r.from > 0 ? 'Gegossen ' + (r.tap + r.from) + ' l' + (kanalQ() ? ' aus dem Kanal.' : ': ' + r.from + ' l Regenwasser aus der Tonne, ' + r.tap + ' l ' + zweitW() + '.') : 'Gießen war nicht nötig.') + '</div></div>';
  if (r.kg0 != null) h += '<div class="row"><i style="background:' + UIC.ertragMit + '">♥</i><div>' + effLine(r, true) + '</div></div>';
  if (r.nutz) h += '<div class="row"><i style="background:' + UIC.korbBraun + '">♥</i><div>Von deinen Tieren: ' + nutzJahrText(r) + '.</div></div>';
  if (st.hedgehog) h += '<div class="row"><i style="background:' + UIC.stamm + '">♥</i><div>' + fauna('schnecke').a + ' ' + fauna('schnecke').n + ' hat ' + (hogHome() || { t: 'im Laubhaufen' }).t + ' überwintert.</div></div>';
  h += '</div><h3>Fruchtfolge für ' + jahrT(st.year) + '</h3>';
  if (!conf.length) { h += '<div class="note">Keine Konflikte: Jede Kultur steht auf einem Feld, auf dem ihre Familie lange genug pausiert hat.</div>'; goal('folgefrei'); }
  else {
    h += '<div class="note">Der Plan wiederholt sich. Dabei steht dieselbe Familie wieder am selben Platz: ' + conf.map(([b, f]) => beetQ(b.id) + ' (' + f.join(', ') + ')').join('; ') + '. Das kostet Ertrag durch bodenbürtige Krankheiten.' + ok('belegt') + '</div>';
    const sp = swapPairs(); if (sp.length) h += '<div class="btnrow">' + sp.map(([a, b, n0, n1]) => '<button class="btn ghost" data-swap="' + a.id + '|' + b.id + '">' + beetN(a) + ' und ' + beetN(b) + ' tauschen (' + n0 + ' → ' + n1 + ' Konflikte)</button>').join('') + '</div>';
    h += '<div class="btnrow"><button class="btn" data-x="rotA">Fruchtfolge-Assistent</button></div><div class="note">Oder in einem Beet einzelne Felder neu belegen.</div>';
  }
  modal(h, (el) => { const ra = el.querySelector('[data-x=rotA]'); if (ra) ra.onclick = () => ACT.rot(); el.querySelectorAll('[data-swap]').forEach((bt) => { bt.onclick = () => { const [a, b] = bt.dataset.swap.split('|'); swapBeds(a, b); }; }); });
};

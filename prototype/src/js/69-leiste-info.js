// ---------- Untere Leiste einklappen (Handy) und Info-Knopf (Roadmap Phase 7) ----------
// Auf schmalen Bildschirmen liegt das Panel als Leiste unter dem Garten. Der Griff oben klappt sie auf einen schmalen
// Streifen zusammen, zum Zuschauen; Antippen oder Hochwischen holt sie zurück. Die Zeit läuft dabei weiter.
// Wer ein Beet oder einen Baum antippt, will etwas tun: Dann geht die Leiste von selbst wieder auf (focusBed, selectTree).
// Auf breiten Bildschirmen schwebt das Blatt rechts neben dem Garten: Es ist offen oder zu, der Griff ist dort ein × an der Kante.
const sheetBtn = $('#sheetTog');
// Drei Stellungen: 0 halb (Start: Aufgaben sichtbar, der Garten bekommt etwa 60 % der Höhe), 1 eingeklappt, 2 ganz offen.
const SH_HALF = 0, SH_MIN = 1, SH_FULL = 2;
const schmal = matchMedia('(max-width:820px) and (max-aspect-ratio:5/4)');
const setSheet = (v, keep) => {
  st.sheetMin = v; document.body.classList.toggle('sheetMin', v === SH_MIN); document.body.classList.toggle('sheetFull', v === SH_FULL);
  sheetBtn.setAttribute('aria-expanded', String(v !== SH_MIN));
  sheetBtn.setAttribute('aria-label', !schmal.matches ? 'Schließen' : v === SH_MIN ? 'Leiste ausklappen' : v === SH_HALF ? 'Leiste ganz öffnen' : 'Leiste verkleinern');
  sheetBtn.dataset.sheet = ['half', 'min', 'full'][v];
  if (!keep) save();
};
// wer etwas tun will (Beet, Baum, Tour), braucht mindestens die halbe Leiste
const sheetOpen = () => { if (st.sheetMin === SH_MIN) setSheet(SH_HALF); };
const blattAuf = () => st.sheetMin !== SH_MIN; // das Blatt ist offen
const nahDran = () => st.lvl !== 'garden' || !!treeSel(); // an einem Beet, einer Pflanze oder einem Baum
// Beet oder Baum angetippt: Am Handy genügt beim Gärtnern die Karte (92a-handy.js); im Tutorial und in Planen braucht man gleich alles
const sheetNah = () => { if (!isCozy() || st.tut != null) sheetOpen(); };
{
  // Antippen: halb oder eingeklappt wird ganz, ganz wird halb; Wischen nach oben zeigt mehr, nach unten weniger
  let y0 = null, swiped = false;
  sheetBtn.addEventListener('pointerdown', (e) => { y0 = e.clientY; swiped = false; try { sheetBtn.setPointerCapture(e.pointerId); } catch (err) { /* ohne Capture */ } });
  sheetBtn.addEventListener('pointerup', (e) => { if (y0 == null || !schmal.matches) return; const dy = e.clientY - y0; y0 = null; if (Math.abs(dy) > 24) { swiped = true; const o = [SH_MIN, SH_HALF, SH_FULL], i = o.indexOf(st.sheetMin) + (dy > 0 ? -1 : 1); setSheet(o[Math.max(0, Math.min(2, i))]); } });
  sheetBtn.addEventListener('click', () => { if (swiped) { swiped = false; return; } if (!schmal.matches) { setSheet(SH_MIN); return; } setSheet(st.sheetMin === SH_FULL ? SH_HALF : SH_FULL); });
}
setSheet(st.sheetMin, true);

// Info-Knopf: Version, was neu ist, was geplant ist (Inhalt aus src/info.json, beim Bauen als INFO eingesetzt).
// Ein Punkt am Knopf zeigt eine Version, die man noch nicht angesehen hat; beim allerersten Besuch gibt es keinen Punkt.
const infoBtn = $('#infoBtn');
const infoDate = (s) => { const d = new Date(s + 'T12:00:00'); return isNaN(d) ? s : d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }); };
const infoList = (a) => '<ul class="infoList">' + a.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>';
const infoDot = () => { infoBtn.classList.toggle('neu', !!st.infoSeen && st.infoSeen !== INFO.version); };
const infoOpen = () => {
  const old = (INFO.frueher || []).map((v) => '<h4>Version ' + esc(v.version) + ' · ' + esc(infoDate(v.datum)) + '</h4>' + infoList(v.neu)).join('');
  modal('<h2 id="dlgT">Wachstum ' + esc(INFO.version) + '</h2><div class="note">Version ' + esc(INFO.version) + ' vom ' + esc(infoDate(INFO.datum)) + '</div>'
    + '<h3>Neu in dieser Version</h3>' + infoList(INFO.neu)
    + (old ? '<details class="infoOld"><summary>Frühere Versionen</summary>' + old + '</details>' : '')
    + '<h3>Geplant</h3>' + infoList(INFO.geplant)
    + '<div class="note">Ein Prototyp: Wachstum ist stark vereinfacht, die Werte sind Beispiele mit Quellen.</div>');
  if (st.infoSeen !== INFO.version) { st.infoSeen = INFO.version; save(); } infoDot();
};
infoBtn.onclick = () => (typeof ACT !== 'undefined' && ACT.sysMenu ? ACT.sysMenu() : infoOpen());
// Erster Besuch: Die aktuelle Version gilt als gesehen, sonst leuchtet der Punkt schon beim Kennenlernen.
// Wer schon einen Garten gespeichert hat, aber noch keine Version kennt, hat die vorige gesehen und bekommt den Punkt.
if (!st.infoSeen) st.infoSeen = store && store.getItem(SKEY) ? ((INFO.frueher || [])[0] || {}).version || INFO.version : INFO.version;
infoDot();

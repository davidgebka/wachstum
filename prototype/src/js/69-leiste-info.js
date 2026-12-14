// ---------- Untere Leiste einklappen (Handy) und Info-Knopf (Roadmap Phase 7) ----------
// Auf schmalen Bildschirmen liegt das Panel als Leiste unter dem Garten. Der Griff oben klappt sie auf einen schmalen
// Streifen zusammen, zum Zuschauen; Antippen oder Hochwischen holt sie zurück. Die Zeit läuft dabei weiter.
// Wer ein Beet oder einen Baum antippt, will etwas tun: Dann geht die Leiste von selbst wieder auf (focusBed, selectTree).
// Auf dem Desktop ist der Griff ausgeblendet und die Einstellung ohne Wirkung (nur CSS in der Handy-Ansicht).
const sheetBtn = $('#sheetTog');
const setSheetMin = (on, keep) => {
  st.sheetMin = !!on; document.body.classList.toggle('sheetMin', st.sheetMin);
  sheetBtn.setAttribute('aria-expanded', String(!st.sheetMin));
  sheetBtn.setAttribute('aria-label', st.sheetMin ? 'Leiste ausklappen' : 'Leiste einklappen');
  if (!keep) save();
};
const sheetOpen = () => { if (st.sheetMin) setSheetMin(false); };
{
  // Antippen schaltet um; Wischen nach unten klappt ein, nach oben aus (der Klick danach zählt dann nicht)
  let y0 = null, swiped = false;
  sheetBtn.addEventListener('pointerdown', (e) => { y0 = e.clientY; swiped = false; try { sheetBtn.setPointerCapture(e.pointerId); } catch (err) { /* ohne Capture */ } });
  sheetBtn.addEventListener('pointerup', (e) => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; if (Math.abs(dy) > 24) { swiped = true; setSheetMin(dy > 0); } });
  sheetBtn.addEventListener('click', () => { if (swiped) { swiped = false; return; } setSheetMin(!st.sheetMin); });
}
setSheetMin(st.sheetMin, true);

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
infoBtn.onclick = () => infoOpen();
// Erster Besuch: Die aktuelle Version gilt als gesehen, sonst leuchtet der Punkt schon beim Kennenlernen.
// Wer schon einen Garten gespeichert hat, aber noch keine Version kennt, hat die vorige gesehen und bekommt den Punkt.
if (!st.infoSeen) st.infoSeen = store && store.getItem(SKEY) ? ((INFO.frueher || [])[0] || {}).version || INFO.version : INFO.version;
infoDot();

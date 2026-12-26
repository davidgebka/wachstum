// ---------- Zufällige Ereignisse (Etappe G4): höchstens eins im Monat, gutartig, ohne Zeitdruck ----------
// Wanderhändler, Besuch aus der Nachbarschaft, Zugvögel über dem Garten. Nie im Tutorial, nie beim Vorspulen.
const EREIGNISSE = [
  { id: 'haendler', t: 'Wanderhändler', x: 'Ein Händler schaut am Gartenzaun vorbei und lässt ein paar liebe Grüße da.' },
  { id: 'besuch', t: 'Besuch am Zaun', x: 'Jemand aus der Nachbarschaft bleibt kurz stehen, lobt den Garten und wünscht eine gute Ernte.' },
  { id: 'zugvoegel', t: 'Zugvögel', x: 'Ein Schwarm Zugvögel zieht hoch über dem Garten vorbei. Schau doch mal ins Vogelbuch.' }
];
const ereigTag = (d) => {
  if (st.tut != null || st.speed >= 0.5 || festHeute()) return;
  const mon = Math.floor((d - 1) / 30), key = st.year * 100 + mon;
  if (st.ereigM === key) return;
  // ~4 % Chance je ruhigem Tag (im Schnitt rund eins pro Monat, aber höchstens eins)
  if (((st.year * 37 + d * 17) % 100) >= 4) return;
  st.ereigM = key;
  const ev = EREIGNISSE[(st.year * 7 + mon) % EREIGNISSE.length];
  if (ev.id === 'zugvoegel') toast(ev.t + ': ' + ev.x, () => naturBuch('vogel'), 'Vogelbuch', 8000);
  else toast(ev.t + ': ' + ev.x, null, null, 7500);
  JOUR.push({ t: 'note', y: st.year, d: Math.floor(d), txt: ev.t + ': ' + ev.x });
  save();
};

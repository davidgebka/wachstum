// ---------- Festtage der Region (REG.feste) ----------
// Am Tag selbst erscheint eine kurze Nachricht, und die Figur sagt etwas dazu. Beim Vorspulen bleibt es still. d: Gartentag. Wirkt auf nichts in der Rechnung.
const festTag = (d) => { const F = (REG.feste || []).find((f) => festD(f) === d); if (!F) return; toast(F.n + ': ' + F.t, null, null, 7000); if (isCozy()) say(F.say, 3600); };

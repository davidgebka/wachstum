// ---------- Neues aus Regionen: ein Eintrag, eine Stelle (Etappe Y6) ----------
// Eine neue Pflanze, ein neuer Vogel, eine Hecke oder ein Möbel steht einmal in NEU, am besten in einer eigenen Datei 00-neu-<region>.js.
// Der Eintrag nennt die Tabellen, in die er gehört, beim Namen; jede Tabelle holt sich ihren Teil selbst (kat):
//   NEU['ä'] = { PLAN: [{ n: 'Süßkartoffel', … }], YLD: 0.9, FAM: 'Windengewächse', SHAPES: (o) => …, farben: { 'pflanzen.kultur': '@Or' } };
// Schlüssel einer Kultur: genau ein Buchstabe, auch mit Akzent, griechisch oder kyrillisch. Beete und Spielstände speichern ein Zeichen je
// Feld; a–z und A–Z sind fast vergeben. Bäume, Hecken, Tiere und Möbel haben ein kurzes Wort.
// farben: Rolle im Stil ('gruppe' oder 'gruppe.untergruppe') -> Farbe als Verweis auf die Palette ('@Rolle'), nie als Hexwert.
// In einer Liste (CANDS, WISHK …) heißt true: anhängen. Der Eintrag darf in Funktionen alles benutzen, was später geladen wird.
const NEU = {};
const KULTKEY = /^\p{L}$/u;
const kat = (name, T) => {
  for (const k of Object.keys(NEU)) { const v = NEU[k][name]; if (v === undefined) continue; if (Array.isArray(T)) { if (v && !T.includes(k)) T.push(k); } else T[k] = v; }
  return T;
};
// ein neuer Vogel: x = Bau (BIRDX), f = Farben, ruf(t) = Stimme, ohne ruf schweigt er
const neuVogel = (x, f, ruf) => Object.assign({ BIRDX: x, farben: { 'getier.voegel': f } }, ruf ? { CALLK: ruf } : {});
// für STYLE.g: Farben der neuen Einträge in eine Gruppe legen, l löst Verweise auf
const katFarben = (gruppe, T, l) => {
  for (const k of Object.keys(NEU)) for (const [ort, v] of Object.entries(NEU[k].farben || {})) { const [g, u] = ort.split('.'); if (g !== gruppe) continue; const Z = u ? (T[u] = T[u] || {}) : T; Z[k] = l(v); }
  return T;
};

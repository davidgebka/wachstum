// ---------- Tauben ----------
// Der Schlag steht auf Stelzen im Garten. Bei gutem Wetter lässt die Figur den Schwarm fliegen: Er kreist über dem Block und kommt nach einer Stunde zurück.
// Auf den Dächern von New York hielten viele Leute solche Schwärme, und wer Glück hatte, dem folgte eine fremde Taube nach Hause; sie blieb dann meistens.
// Taubenmist ist kräftiger Dünger und geht mit der Stallrunde auf den Kompost. Menge je Tier und Wahrscheinlichkeiten sind geschätzt.
const TAUBE = { max: 12, fremd: 0.14, ruhe: 2, regen: 1, kalt: 0 };
NZIEL.push(['nt_taube', 'Auf den Schlag', 'Tauben sind eingezogen', 'taube'], ['nt_flug', 'Über den Dächern', 'Den Schwarm fliegen lassen', 'taube'], ['nt_fremd', 'Zugeflogen', 'Eine fremde Taube ist dem Schwarm nach Hause gefolgt', 'taube']);
NUTZ.taube = {
  n: 'Tauben', ein: 'Taube', jahr: 2, mass: [1.4, 1.3, 1.4, 1.3], start: [1.4, 1.3], zahl: [2, TAUBE.max, 6], stall: [1.3, 1], mist: [0.03, 0.01], bau: 'Taubenschlag',
  platz: () => TAUBE.max,
  schritte: [['frost', 1, 'Pfosten setzen'], ['any', 2, 'Schlag aus Brettern zimmern'], ['any', 1, 'Nester und Anflugbrett bauen']],
  sim: (o, P) => ({ pflege: P, waren: {} })
};
const taubeNein = (d) => (hasAct('nflug', 'taube', d) ? 'Heute sind sie schon geflogen.' : WX.rain[dI(d)] > TAUBE.regen ? 'Bei Regen bleiben sie im Schlag.' : WX.tmax[dI(d)] < TAUBE.kalt || inSnow() ? 'Es ist zu kalt.' : '');
// Folgt heute eine fremde Taube? Fest aus Jahr und Tag, damit Zurücknehmen nichts neu würfelt
const taubeFremd = (o, d) => { let s = (st.year * 379 + d * 7919 + 13) % 2147483646 + 1; for (let i = 0; i < 3; i++) s = (s * 48271) % 2147483647; return o.tiere.length < TAUBE.max && s / 2147483647 < TAUBE.fremd; };

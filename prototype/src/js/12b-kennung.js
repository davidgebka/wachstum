// ---------- Kennungen: jede Funktion, die das Tutorial einführt, hat eine Kennung (docs/11-roadmap.md, D4) ----------
// Das Tutorial zeigt nie auf feste Knöpfe, sondern auf Kennungen. Dieses Verzeichnis ordnet jeder Kennung ihre Bedienelemente zu.
// Wird ein Knopf verlegt (Interface-Review), ändert sich nur der Selektor hier; Tutorial und Sperre folgen von allein.
// Selektoren hängen nie an einem Elternelement (nur an data-act, data-t, data-o oder data-kenn), damit ein verlegter Knopf gefunden bleibt.
// el: alle Bedienelemente, die gesperrt werden, solange die Kennung fehlt. ziel: worauf das Tutorial zeigt (sonst el).
// Freigeschaltete Kennungen stehen im Profil (st.tut = { i, fr }). st.tut === null heißt: alles frei (alter Spielstand, Überspringen, Stufe Planen).
const KENN = {
  saeen: { n: 'Säen', el: ['[data-act=czPick]', '[data-act=czPlant]', '.czGo[data-a=follow]'], ziel: ['[data-act=czPick]', '.czBed', '.czBeds'] },
  giessen: { n: 'Gießen', el: ['.czAct[data-t=water]', '.czGo[data-a=water]', '[data-o=water]', '[data-act=czWaterMode]'], ziel: ['.czAct[data-t=water]', '.czBed'] },
  wetter: { n: 'Wetter', el: ['.czDay > div > span'], ziel: ['.czDay'] },
  rast: { n: 'Pause', el: ['[data-o=rast]'], ziel: ['[data-o=rast]'] },
  ernten: { n: 'Ernten', el: ['[data-act=czHarvest]', '.czGo[data-a^=harvest]'], ziel: ['[data-act=czHarvest]', '.czGo[data-a^=harvest]', '.czBed'] },
  kompost: { n: 'Kompost', el: ['.czAct[data-t=comp]', '.czGo[data-a=comp]', '.czGo[data-a=turn]', '[data-o=comp]', '[data-o=turn]'], ziel: ['.czAct[data-t=comp]', '.czBed'] },
  baeume: { n: 'Bäume', el: ['[data-act=czTreeShop]', '[data-act=addTree]', '[data-o=tree]'], ziel: ['[data-act=czTreeShop]'] },
  planen: { n: 'Planen', el: ['[data-kenn=planen]'], ziel: ['[data-kenn=planen]'] },
  // Spätere Freischaltungen ohne eigenen Schritt: frei, sobald das Tutorial zu Ende ist
  zuschauen: { n: 'Zuschauen', el: ['[data-kenn=zuschauen]', '#czWatch'], ziel: ['[data-kenn=zuschauen]'] },
  wasser: { n: 'Wasserhahn und Sprenkler', el: ['[data-o=shedKit]', '[data-act=shedKit]'], ziel: ['[data-o=shedKit]'] }
};
const KENN_KEYS = Object.keys(KENN);
const frei = (k) => st.tut == null || st.tut.fr.includes(k);
// Elemente einer Kennung (nur sichtbare zuerst); das erste passende Ziel gewinnt
const kennEls = (k, ziel) => (KENN[k] ? KENN[k][ziel ? 'ziel' : 'el'].flatMap((s) => [...document.querySelectorAll(s)]) : []);
const kennZiel = (k) => { const K = KENN[k]; if (!K) return null; for (const s of K.ziel) { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); if (e) return e; } return null; };
// Tutorialfeld aus Speicher oder Datei prüfen: sonst null = alles frei
const sanTut = (t) => (t && typeof t === 'object' && Number.isInteger(t.i) && t.i >= 0 && t.i < 8 && Array.isArray(t.fr) ? { i: t.i, fr: t.fr.filter((k) => KENN[k]) } : null);

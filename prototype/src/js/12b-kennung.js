// ---------- Kennungen: jede Funktion, die das Tutorial einführt, hat eine Kennung (docs/archiv/roadmap-bis-v0.45.md, D4) ----------
// Das Tutorial zeigt nie auf feste Knöpfe, sondern auf Kennungen. Dieses Verzeichnis ordnet jeder Kennung ihre Bedienelemente zu.
// Wird ein Knopf verlegt (Interface-Review), ändert sich nur der Selektor hier; Tutorial und Sperre folgen von allein.
// Selektoren hängen nie an einem Elternelement (nur an data-act, data-t, data-o oder data-kenn), damit ein verlegter Knopf gefunden bleibt.
// el: alle Bedienelemente, die gesperrt werden, solange die Kennung fehlt. ziel: worauf das Tutorial zeigt (sonst el).
// Freigeschaltete Kennungen stehen im Profil (st.tut = { i, fr }). st.tut === null heißt: alles frei (alter Spielstand, Überspringen, Stufe Planen).
const KENN = {
  saeen: { n: 'Säen', el: ['[data-act=czPick]', '[data-act=czPlant]', '.czGo[data-a=follow]'], ziel: ['#seedSheet .pk:not([data-ab])', '#seedSheet .czMore', '#secPlant [data-act=czPick]:not([data-nach])', '.czCell[aria-label^="frei"]', '#secPlant [data-act=czClear]', '.czBed', '.czBeds'] },
  wetter: { n: 'Wetter', el: ['.czDay > div > span'], ziel: ['.czDay'] },
  giessen: { n: 'Gießen', el: ['.czAct[data-t=water]', '.czGo[data-a=water]', '[data-o=water]', '[data-act=czWaterMode]'], ziel: ['.czAct[data-t=water]', '.czBed'] },
  rast: { n: 'Pause', el: ['[data-o=rast]'], ziel: ['[data-o=rast]'] },
  ernten: { n: 'Ernten', el: ['[data-act=czHarvest]', '.czGo[data-a^=harvest]'], ziel: ['[data-act=czHarvest]', '.czGo[data-a^=harvest]'] },
  kompost: { n: 'Kompost', el: ['.czAct[data-t=comp]', '.czGo[data-a=comp]', '.czGo[data-a=turn]', '[data-o=comp]', '[data-o=turn]'], ziel: ['.czAct[data-t=comp]', '.czGo[data-a=comp]', '.czGo[data-a=turn]', '.czBed'] },
  wuenschen: { n: 'Wünschen', el: ['[data-act=czWish]', '[data-act=czWishGo]'], ziel: ['[data-act=czWish]'] },
  planen: { n: 'Planen', el: ['[data-kenn=planen]'], ziel: ['[data-kenn=planen]', '#modeBtn'] },
  // Spätere Freischaltungen ohne eigenen Schritt: frei, sobald das Tutorial zu Ende ist
  baeume: { n: 'Bäume', el: ['[data-act=czTreeShop]', '[data-act=addTree]', '[data-o=tree]', '.czGo[data-a^="T:"]:not([data-a="T:hotel"])', '.czGo[data-a=cut]'], ziel: ['[data-act=czTreeShop]'] },
  zuschauen: { n: 'Zuschauen', el: ['[data-kenn=zuschauen]'], ziel: ['[data-kenn=zuschauen]', '#modeBtn'] },
  nisthilfe: { n: 'Nisthilfe', el: ['.czGo[data-a="T:hotel"]', '[data-act=tStruct][data-k=hotel]'], ziel: ['.czGo[data-a="T:hotel"]'] },
  rundgang: { n: 'Alles pflegen', el: ['[data-act=czRund]'], ziel: ['[data-act=czRund]'] },
  jahr: { n: 'Jahr abschließen', el: ['[data-act=czYear]'], ziel: ['[data-act=czYear]'] },
  // übrige Aufgabenkarten (Schnecken, Blätter, Vlies, Netz, Futterhaus, Rasen …) und Karten ohne eigene Handlung
  pflege: { n: 'Pflege', el: ['.czGo[data-a=slug]', '.czGo[data-a=leaf]', '.czGo[data-a=spray]', '.czGo[data-a=fleece]', '.czGo[data-a=tie]', '.czGo[data-a=poop]', '.czGo[data-a=cover]', '.czGo[data-a=empty]', '.czGo[data-a=mend]', '.czGo[data-a=pile]', '.czGo[data-a=nest]', '.czGo[data-a=feed]', '.czGo[data-a=feeder]', '.czGo[data-a=""]', '[data-act=czMow]'], ziel: ['.czGo[data-a=slug]'] },
  wasser: { n: 'Wasserhahn und Sprenkler', el: ['[data-o=shedUps]', '[data-v=ausbau]'], ziel: ['[data-o=shedUps]'] } // Gestalten ist von Anfang an frei, nur der Ausbau kommt später
};
const KENN_KEYS = Object.keys(KENN);
const frei = (k) => (st.tut == null || st.tut.fr.includes(k)) && (k !== 'planen' || darf('planen'));
// Elemente einer Kennung (nur sichtbare zuerst); das erste passende Ziel gewinnt
const kennEls = (k, ziel) => (KENN[k] ? KENN[k][ziel ? 'ziel' : 'el'].flatMap((s) => [...document.querySelectorAll(s)]) : []);
const kennZiel = (k) => { const K = KENN[k]; if (!K) return null; for (const s of K.ziel) { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); if (e) return e; } return null; };
// Tutorialfeld aus Speicher oder Datei prüfen: sonst null = alles frei
const KAPV = ['fresh', 'pflegen', 'ernte', 'entdecken', 'gestalten']; // Wege des Tutorials (TUTWEG, 85j-tutorial.js); ohne Angabe „Garten übernehmen“
const sanTut = (t) => (t && typeof t === 'object' && Number.isInteger(t.i) && t.i >= 0 && t.i < 8 && Array.isArray(t.fr) ? Object.assign({ i: t.i, fr: t.fr.filter((k) => KENN[k]) }, KAPV.includes(t.v) ? { v: t.v } : {}) : null);

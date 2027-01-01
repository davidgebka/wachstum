// ---------- Gärtner-Stufen: das Spiel beginnt klein, geschaffte Ziele bringen Neues dazu (Roadmap S3) ----------
// Jeder Garten beginnt wieder bei der ersten Stufe (E47): st.stuf gehört dem Garten, gezählt werden nur seine Ziele. Überraschendes kommt dazu (12e-funde.js).
// Gärten von vor v0.171 haben kein st.stuf: Dort gilt weiter die Stufe der Person (PROFILE.gs) mit den Zielen aus allen Gärten, es wird also nichts wieder gesperrt.
// Jedes neue Gartenjahr hebt sie mindestens eine Stufe an: Wer nur zuschaut, bekommt trotzdem alles.
// „Alles freischalten“ (PROFILE.allesFrei) oder alter Spielstand ohne PROFILE.stufen: Es ist nichts gesperrt, die Stufe ist dann nur ein Titel.
// Was noch nicht frei ist, wird nicht gezeigt. Dafür gibt es genau diese Tabelle: s Stufe, n Name, x ein Satz, da: gibt es das hier überhaupt,
// eigen: macht diesen Ort aus und ist dort nie gesperrt, el: Knöpfe, akt: Aufgaben, ziel: Ziele, vorh: Vorschläge der Figur, f: dorthin springen
const GSTUFE = ['Neugierig', 'Hobbygärtner', 'Beetkenner', 'Selbstversorger', 'Gartenmeister'], GAB = [0, 4, 9, 15, 22];
const NEUES = {
  natur: { s: 1, n: 'Tiere anlocken', x: 'Nistkasten, Futterhaus, Laubhaufen und Vogelscheuche', el: ['[data-act=nest]', '[data-act=feeder]', '[data-act=pile]', '[data-k=nest]'], akt: ['nest', 'feeder', 'pile', 'T:nest', 'T:hotel'], ziel: ['nest', 'meisen', 'igel0', 'igel', 'futterhaus', 'winterfest', 'mauerbiene'], vorh: ['nest'], f: () => ACT.bauen('Bäume & Natur') },
  baeume: { s: 1, n: 'Bäume und Hecken', x: 'Obstbaum, Schattenbaum oder Hecke pflanzen', da: () => baumArten().length || waldArten().length, el: ['[data-act=addTree]', '[data-act=czTreeShop]'], ziel: ['baum', 'schnitt', 'duenn', 'obst1', 'veredelt', 'familie', 'hecke'], vorh: ['hecke'], f: () => ACT.bauen('Bäume & Natur') },
  welt: { s: 1, erst: () => !PROFILE.saison || saisonUm(), zu: 'Kommt am Ende deiner ersten Saison', n: 'Die Weltkarte', x: 'Ein zweiter Garten an einem anderen Ort. Dieser hier bleibt, wie er ist', el: ['#gdWelt', '.wkH', '.wkList', '[data-nbt=karte]'], hab: () => Object.keys(PROFILE.erf).some((r) => r !== REGK), f: () => weltDialog() },
  umbau: { s: 1, n: 'Garten umbauen', x: 'Beete umformen, Garten vergrößern', el: ['#gdBau'], ziel: ['bauen', 'wetter'], f: () => ACT.bauen('Beete & Boden') },
  stege: { s: 1, n: 'Brücken', x: 'Ein kurzer Weg von Beet zu Beet, quer über den Kanal', da: () => !!KAN, hab: () => !!GARD.stege, f: () => ACT.bauen('Beete & Boden') },
  wege: { s: 1, n: 'Eigene Wege', x: 'Mit dem Finger ziehen, wo der Weg langgehen soll', da: () => wegArten().length > 0, hab: () => !!GARD.wege, f: () => wegDialog() },
  wildnis: { s: 1, n: 'Eine wilde Ecke', x: 'Ein Stück Garten, das wachsen darf, wie es will. Tiere ziehen ein', da: () => !!REG.wildnis, hab: () => !!GARD.wildnis, f: () => ACT.bauen('Bäume & Natur') },
  tonne2: { s: 1, n: 'Mehr Regenwasser', x: 'Ein zweiter Behälter fängt doppelt so viel auf', da: () => GIBT.speicher, el: ['[data-o=tank2]', '[data-act=tank2]', '[data-t2]'], ziel: ['tonne2'], vorh: ['wasser'], hab: () => !!GARD.tank2, f: () => ACT.bauen('Beete & Boden') },
  planen: { s: 2, n: 'Der Modus „Planen“', x: 'Beetplan, erwartete Ernte und alle Zahlen', el: ['[data-kenn=planen]'], ziel: ['pinsel', 'tagebuch', 'abhaken'], f: () => setStufe('plan') },
  glas: { s: 2, n: 'Frühbeet und Gewächshaus', x: 'Früher säen, länger ernten', da: () => !THAUS, vorh: ['glas'], f: () => ACT.bauen('Beete & Boden') },
  halt: { s: 2, n: 'Haltbar machen', x: 'Aus der Ernte wird ein Wintervorrat', da: () => !!REG.haltbar, eigen: () => !!THAUS || !!REG.vorrat, el: ['[data-act=trocknen]', '[data-o=trocknen]'], f: () => haltDialog() },
  teich: { s: 2, n: 'Ein Teich', x: 'Für Frösche und Libellen', vorh: ['teich'], f: () => ACT.bauen('Bäume & Natur') },
  arten: { s: 2, n: 'Andere Bauarten', x: 'Regenspeicher, Kompost, Rankhilfen und Kleidung aus anderen Gegenden', el: ['[data-o=tankArt]', '[data-act=tankArt]', '[data-ta]', '[data-o=kompArt]'], f: () => ACT.bauen('Beete & Boden') },
  ausbau: { s: 2, n: 'Werkbank und Ausbauten', x: 'Wasserhahn, Dachrinne, Werkbank', da: () => GIBT.huette, el: ['[data-o=shedUps]', '[data-v=ausbau]', '[data-o=wasserRat]', '[data-act=wasserRat]'], vorh: ['tonne500'], f: () => shedKitDialog('ausbau') },
  nutz: { s: 2, n: 'Nutztiere', x: 'Stall bauen und Tiere einziehen lassen', da: () => nutzArten().length > 0, hab: () => nutzAlle().length > 0, vorh: ['tier'], f: () => ACT.bauen('Nutztiere') },
  perma: { s: 3, n: 'Permakultur', x: 'Hügelbeet, Kräuterspirale, Jauche, Wurmfarm und Zonen', eigen: () => !!THAUS, el: ['[data-o=jauche]', '[data-act=jauche]', '[data-o=wurm]', '[data-act=wurm]'], f: () => ACT.bauen('Beete & Boden') },
  land: { s: 3, n: 'Mehr Land', x: 'Das Grundstück wächst um ein Stück', da: () => !!landDef(), hab: () => landStand() + landDa() > 0, vorh: ['land'], f: () => landDialog() },
  solar: { s: 3, n: 'Strom vom Dach', x: 'Solarmodule und ein Akku', da: () => regCan('power') && stromArt() === 'solar', eigen: () => !!THAUS, hab: () => solarN() > 0, el: ['[data-o=power]', '[data-act=power]'], f: () => powerDialog() },
  robo: { s: 4, n: 'Ein Roboter', x: 'Er nimmt dir einen Handgriff ab', da: () => roboArten().length > 0, eigen: () => !!THAUS, hab: () => !!GARD.robo, f: () => ACT.bauen('Roboter') }
};
if (!PROFILE.erf) PROFILE.erf = {};
// Ziele der anderen Gärten einmal einsammeln, die dieses Gerät schon kennt
const erfLies = () => { if (!store) return; Object.keys(REGIONS).forEach((r) => { if (r === REGK || PROFILE.erf[r]) return; try { const g = JSON.parse(store.getItem(gardKey(r)) || 'null'); if (g && g.st && g.st.goals) PROFILE.erf[r] = Object.keys(g.st.goals); } catch (e) { /* unlesbarer Garten zählt nicht */ } }); };
const erfMerk = () => { const E = PROFILE.erf[REGK] || (PROFILE.erf[REGK] = []); Object.keys(st.goals || {}).forEach((id) => { if (!E.includes(id)) E.push(id); }); };
const erfN = () => Object.values(PROFILE.erf).reduce((s, L) => s + L.length, 0);
const stufNeu = () => ({ s: 0, g: 0, n: null, p: PROFILE.planFrei || PROFILE.gs >= 2 ? 1 : 0 });
// Ziele, die hier für die Stufe zählen
const stufZiele = () => (st.stuf ? Object.keys(st.goals || {}).length : erfN());
// Stufe 0 bis 4; einmal erreicht, bleibt sie
const gstufe = () => {
  if (typeof st === 'undefined' || !st) return PROFILE.gs || 0;
  erfMerk(); const n = stufZiele(), d = Math.floor(st.day || 0), saisonS = gartenJahr() >= 2 ? gartenJahr() : d >= 340 ? 2 : d >= 210 ? 1 : 0;
  let s = Math.min(4, Math.max(0, saisonS)); while (s < 4 && n >= GAB[s + 1]) s++;
  if (st.stuf) { s = st.stuf.s = Math.max(st.stuf.s, s); PROFILE.gs = Math.max(PROFILE.gs || 0, s); return s; }
  return (PROFILE.gs = Math.max(PROFILE.gs || 0, s));
};
const stufenAllesFrei = () => { PROFILE.stufen = false; PROFILE.allesFrei = true; PROFILE.planFrei = true; save(); if (typeof refresh === 'function') refresh(true); if (typeof renderPanel === 'function') renderPanel(); };
const stufenAn = () => (st.stuf ? !PROFILE.allesFrei && !window.__testAlles : !!PROFILE.stufen);
// Die erste Saison bleibt man an einem Ort (Spieletest 7, Punkt 106); Spielstände von vorher (ohne PROFILE.saison) behalten ihre Karte
const saisonUm = () => gartenJahr() >= 2 || st.day >= seas('jahrAbschlussVon');
const darf = (id) => { const W = NEUES[id]; return !W || !stufenAn() || (id === 'planen' && (!!PROFILE.planFrei || PROFILE.gs >= 2)) /* wer „Planen“ einmal kennt, behält es */ || (W.da && !W.da()) || (W.erst ? W.erst() : gstufe() >= W.s) || !!(W.eigen && W.eigen()) || !!(W.hab && W.hab()); };
const abStufe = (s) => !stufenAn() || gstufe() >= s, stufWort = (s) => 'Ab Stufe ' + GSTUFE[s];
const nach = (feld) => { const o = {}; Object.keys(NEUES).forEach((k) => (NEUES[k][feld] || []).forEach((x) => { o[x] = k; })); return o; };
const AKTVON = nach('akt'), ZIELVON = nach('ziel'), VORHVON = nach('vorh');
const zielDa = (id) => !!st.goals[id] || darf(ZIELVON[id]) || (ZIELVON[id] === 'baeume' && !['baum', 'hecke'].includes(id) && GARD.trees.length > 0); // wer schon einen Baum hat, darf ihn auch pflegen
// Neues einer Stufe, soweit es das in diesem Garten gibt
const neuesVon = (s) => Object.keys(NEUES).filter((k) => NEUES[k].s === s && !(k === 'planen' && st.stuf && st.stuf.p) && (!NEUES[k].da || NEUES[k].da()) && !NEUES[k].erst && !(NEUES[k].eigen && NEUES[k].eigen()));

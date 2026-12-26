// ---------- Haustiere: Rahmen und Tierarten als Daten (docs/regionen/REGELWERK.md, R6b) ----------
// Haustiere gehören zum Garten: GARD.pets ist eine Liste mit höchstens PETMAX Tieren, jedes { sp: Art, n: Name, … Aussehen }.
// Welche Arten es in einer Region gibt und wer im Standardgarten lebt, sagt das Paket (REG.pets, siehe 14-regionen.js).
// Eine Art steht in PETSP: Name, wie viele je Garten, Voreinstellung, Aussehen zum Einstellen (opts, für das Charaktermenü
// in 67-haustiere.js) und die Prüfung beim Laden (san). Zeichnung und Bewegung stehen in 67-hund.js (Hund) und
// 67-haustiere.js (Katze), die Wirkung im Modell in 41-schaeden.js, jeweils mit Begründung.
// GARD.dog bleibt als Spiegel des ersten Hundes (oder false), damit ältere Stände und Versionen ihn weiter lesen.
// Kaninchen wohnen in einem Gehege und stehen deshalb bei den Tieren mit Stall (28n9-kaninchen.js). Pflege der Haustiere: 67e-tierpflege.js.
const PETMAX = 3;
const HAUSC = STYLE.g('haustiere'); // Fellfarben im Stil-Paket (00b-stil-tiere.js)
const DOGFUR = HAUSC.hundFell;
const DOGM = 1.55; // eine Größe für alle Hunde (Etappe F2); das Feld „size“ alter Spielstände fällt beim Laden weg
const DOG0 = { n: 'Fiete', fur: 'braun', ears: 'schlapp', tail: 'rute' };
const DOGTAIL = [['rute', 'Rute'], ['ringel', 'Ringelschwanz'], ['buschig', 'buschig'], ['stummel', 'Stummel']];
// Hunderassen: form = Körperbau (00o-tier-katalog.js), muster = Zeichnung im Fell, look = so sieht die Rasse meistens aus (danach frei änderbar).
// Welche es in einer Region gibt, sagt das Paket (pets.rassen). Alte Spielstände haben keine Angabe: Mischling, sieht aus wie immer.
const HUNDRASSE = kat('HUNDRASSE', {
  mix: { n: 'Mischling' },
  dackel: { n: 'Dackel', form: 'dackel', look: { fur: 'braun', ears: 'schlapp', tail: 'rute' } },
  spitz: { n: 'Spitz', form: 'klein', muster: 'brust', look: { fur: 'schwarz', ears: 'steh', tail: 'buschig' } },
  volpino: { n: 'Volpino', form: 'klein', look: { fur: 'hell', ears: 'steh', tail: 'buschig' } },
  lagotto: { n: 'Lagotto', muster: 'locken', look: { fur: 'braun', ears: 'schlapp', tail: 'rute' } },
  shiba: { n: 'Shiba', form: 'shiba', muster: 'brust', look: { fur: 'braun', ears: 'steh', tail: 'ringel' } },
  akita: { n: 'Akita', form: 'gross', muster: 'brust', look: { fur: 'hell', ears: 'steh', tail: 'ringel' } },
  islandhund: { n: 'Islandhund', muster: 'brust', look: { fur: 'braun', ears: 'steh', tail: 'ringel' } },
  pudel: { n: 'Pudel', form: 'klein', muster: 'locken', look: { fur: 'schwarz', ears: 'schlapp', tail: 'stummel' } }
});
const hundRassen = () => { const L = (REG.pets && REG.pets.rassen) || []; return L.length ? ['mix'].concat(L.filter((k) => HUNDRASSE[k])) : []; };
const sanDog = (o) => (o && typeof o === 'object' ? { n: cleanTxt(o.n, 18) || petDef('hund').n, fur: DOGFUR[o.fur] ? o.fur : petDef('hund').fur, ears: o.ears === 'steh' ? 'steh' : 'schlapp', tail: DOGTAIL.some(([k]) => k === o.tail) ? o.tail : petDef('hund').tail, ...(o.rasse && o.rasse !== 'mix' && HUNDRASSE[o.rasse] ? { rasse: o.rasse } : {}) } : null);
// Rückfallwerte gelten nur, wenn das Paket nichts angibt: petDef(Art) und petNames(Art) lesen zuerst REG.pets.def und REG.pets.names
const petDef = (sp) => Object.assign({}, PETSP[sp].def, REG.pets && REG.pets.def && REG.pets.def[sp]);
const petNames = (sp) => (REG.pets && REG.pets.names && REG.pets.names[sp]) || PETSP[sp].names;
// Farbmuster der eigenen Katze (Farbe für den Auswahlknopf); die Zeichnung steht in 67-haustiere.js
const CATFUR = HAUSC.katzeFell;
const FELLN = { weiss: 'weiß', schwarzweiss: 'schwarz-weiß', nackt: 'haarlos' }; // Namen der Fellarten, sonst wie der Schlüssel
const CAT0 = { n: 'Minka', fur: 'weiss' };
const sanCat = (o) => (o && typeof o === 'object' ? { n: cleanTxt(o.n, 18) || petDef('katze').n, fur: CATFUR[o.fur] ? o.fur : petDef('katze').fur } : null);
// id: Namensteil für Bedienelemente (dogName, catName …), pre: Buchstabe der data-Attribute im Charaktermenü (data-dk, data-ck)
// opts: [Schlüssel, Beschriftung, 'bild' (das Tier selbst in Klein) oder 'chip' (Textknopf), Auswahl]
// Hund: nur einer je Garten, denn seine Wirkung (Katzen, Löcher, Flecken) ist je Garten einmal gerechnet. Katze: eine (Etappe F4);
// alte Spielstände mit zwei Katzen behalten beide (lade = so viele bleiben beim Laden).
const HUNDOPT = [['fur', 'Fell', 'bild', Object.keys(DOGFUR).map((k) => [k, FELLN[k] || k])], ['ears', 'Ohren', 'chip', [['schlapp', 'Schlappohren'], ['steh', 'Stehohren']]], ['tail', 'Schwanz', 'chip', DOGTAIL]];
const KAEFERC = { rot: ['terrakotta', 'zinnober'], schwarz: ['kohle', 'schiefer'] }; // Panzer und Glanz aus dem Farbtopf
const PETSP = kat('PETSP', {
  hund: {
    n: 'Hund', leer: { rasse: 'mix' }, max: 1, id: 'dog', pre: 'd', def: DOG0, san: sanDog, names: ['Fiete', 'Bello'],
    get opts() { const R = hundRassen(); return (R.length ? [['rasse', 'Rasse', 'chip', R.map((k) => [k, HUNDRASSE[k].n])]] : []).concat(HUNDOPT); },
    get note() { return (GIBT.katzen ? 'Der Hund verjagt Katzen, dann scharren sie seltener in der Saat. Er gräbt aber auch mal' : 'Der Hund gräbt ab und zu') + ' ein Loch ins Beet (eine Buddelecke hilft)' + (GIBT.rasen ? ', und gelbe Flecken im Rasen verschwinden, wenn man gleich nachgießt.' : '.'); }
  },
  katze: {
    n: 'Katze', max: 1, lade: 2, id: 'cat', pre: 'c', def: CAT0, san: sanCat, names: ['Minka', 'Findus', 'Mohrle'],
    opts: [['fur', 'Fell', 'bild', Object.keys(CATFUR).map((k) => [k, FELLN[k] || k])]],
    note: 'Die eigene Katze hält ihr Revier: Nachbarskatzen kommen etwas seltener. Sie streift herum, sonnt sich und lässt sich streicheln; in frischer Saat scharrt sie nur selten. Minuspunkte gibt es keine.'
  },
  // Landschildkröte (Etappe F4, Ligurien): Zeichnung und Bewegung in 67-schildkroete.js. Nur Bild: Sie frisst Löwenzahn und Salatreste aus der Hand.
  schildkroete: {
    n: 'Landschildkröte', max: 1, id: 'tort', pre: 'sk', def: { n: 'Tartuca', panzer: 'oliv' }, names: ['Tartuca', 'Ugo', 'Pina'],
    san: (o) => ({ n: cleanTxt(o.n, 18) || petDef('schildkroete').n, panzer: HAUSC.schildPanzer[o.panzer] ? o.panzer : petDef('schildkroete').panzer }),
    opts: [['panzer', 'Panzer', 'bild', Object.keys(HAUSC.schildPanzer).map((k) => [k, k])]],
    note: mj('Die Landschildkröte wandert gemächlich über die Wiese und frisst Löwenzahn. Von November bis März schläft sie eingegraben unter Laub. Im Beet richtet sie nichts an.')
  },
  // Nashornkäfer (I15, Japan): wohnt im Glaskasten auf der Veranda, Bild und Jahreslauf in 67f-kaefer.js. Keine Wirkung im Beet.
  kaefer: {
    n: 'Nashornkäfer', max: 1, id: 'kaef', pre: 'kf', def: { n: 'Kabuto', panzer: 'rot' }, names: ['Kabuto', 'Taiga', 'Goro'],
    san: (o) => ({ n: cleanTxt(o.n, 18) || petDef('kaefer').n, panzer: KAEFERC[o.panzer] ? o.panzer : 'rot' }),
    opts: [['panzer', 'Panzer', 'bild', [['rot', 'rotbraun'], ['schwarz', 'schwarz']]]],
    note: mj('Der Käfer krabbelt von Ende Juni bis Anfang September im Glaskasten herum, am liebsten abends. Danach wachsen in der feuchten Erde die Larven heran, und im nächsten Sommer kommt wieder einer heraus.')
  }
});
// ein Tier prüfen: bekannte Art, Name und Aussehen der Art; sonst null
const sanPet = (o) => { const sp = o && typeof o === 'object' && PETSP[o.sp] ? o.sp : null; return sp ? Object.assign({ sp }, PETSP[sp].san(o)) : null; };
// Liste prüfen: höchstens PETMAX Tiere, je Art höchstens max. Hier zählt nur der Katalog; was ein Paket anbietet, gilt nur beim Hinzufügen.
const sanPets = (list) => { const n = {}; return (Array.isArray(list) ? list : []).map(sanPet).filter((p) => p && (n[p.sp] = (n[p.sp] || 0) + 1) <= (PETSP[p.sp].lade || PETSP[p.sp].max)).slice(0, PETMAX); };
// Arten, die das Paket anbietet (ohne Angabe nur der Hund, wie vor R6b)
// dazu Arten aus anderen Regionen, sobald sie freigeschaltet sind (12c-frei.js)
const petArten = () => { const a = ((REG.pets && REG.pets.arten) || ['hund']).filter((k) => PETSP[k]); return a.concat(Object.keys(PETSP).filter((k) => !a.includes(k) && UNLOCKS['pet:' + k] && isFrei('pet:' + k))); };
const petStart = () => (REG.pets && Array.isArray(REG.pets.start) ? REG.pets.start : [Object.assign({ sp: 'hund' }, petDef('hund'))]);
// GARD.dog als Spiegel des ersten Hundes (ohne sp, wie früher) oder false; ohne Hund keine Buddelecke
const petsMirror = (g) => { const h = g.pets.find((p) => p.sp === 'hund'); g.dog = h ? sanDog(h) : false; if (!h) g.dogCorner = null; };
// Garten laden: GARD.pets, sonst der alte Stand (GARD.dog: Objekt = ein Hund, false = keiner, fehlt = Standardtier aus dem Paket)
const sanPetsGard = (g) => {
  if (Array.isArray(g.pets)) g.pets = sanPets(g.pets);
  else if (g.dog === false) g.pets = [];
  else if (g.dog && typeof g.dog === 'object') g.pets = sanPets([Object.assign({ sp: 'hund' }, g.dog)]);
  else g.pets = sanPets(petStart());
  petsMirror(g);
};

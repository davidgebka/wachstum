// ---------- Schuppen-Baukasten (Roadmap Phase 6.3): Modell ----------
// GARD.shed = { x, z, kit: { size, wall, roof, cover, door, win, col: { wall, roof, door, frame }, solar } }
// Maße in echten Metern (Etappe F2): w, d = Grundfläche, h = Wandhöhe. „mittel“ ist ein Gartenhaus von 3 × 2,4 m,
// mit Dachüberstand fängt sein Dach 9 m² Regen auf, wie das Modell schon immer rechnete.
// Für die Regentonne zählt die Grundfläche des Daches; die Dachform ändert sie nicht, nur wohin das Wasser läuft.
// Der Abflussbeiwert hängt von der Eindeckung ab: Blech lässt fast alles ablaufen, Holzschindeln saugen etwas auf.
const SHDC = STYLE.g('bauten'); // Farben der Schuppen im Stil-Paket (00d-stil-bauten.js)
const SHEDSIZE = {
  klein: { n: 'klein', w: 2.4, d: 1.95, h: 1.9, real: '2,4 × 1,9 m', area: 6 },
  mittel: { n: 'mittel', w: 3.0, d: 2.4, h: 2.07, real: '3 × 2,4 m', area: 9 },
  gross: { n: 'groß', w: 3.9, d: 3.0, h: 2.25, real: '3,9 × 3 m', area: 14 }
};
const SHEDWALL = { holz: 'Holz', blech: 'Blech', stein: 'Mauerwerk', rohr: 'Schilfrohr und Lehm' };
const SHEDROOF = { flach: 'Flachdach', pult: 'Pultdach', sattel: 'Satteldach' };
const SHEDCOVER = {
  well: { n: 'Wellblech', c: SHDC.dachWell, run: 0.95 },
  trapez: { n: 'Trapezblech', c: SHDC.dachTrapez, run: 0.95 },
  holz: { n: 'Holzschindeln', c: SHDC.dachHolz, run: 0.8 },
  bitumen: { n: 'Bitumenschindeln', c: SHDC.dachBitumen, run: 0.9 },
  faser: { n: 'Faserzementplatten', c: SHDC.dachFaser, run: 0.9 },
  ziegel: { n: 'Mönch- und Nonnenziegel', c: SHDC.dachZiegel, run: 0.9 },
  ardesia: { n: 'Schiefer (Ardesia)', c: TOPF.schieferblau, run: 0.92 },
  stroh: { n: 'Stroh', c: STYLE.topf.stroh, run: 0.4 },
  kawara: { n: 'Kawara-Ziegel', c: SHDC.dachKawara, run: 0.9 }
};
// Erlaubte Teile und Farben stehen im Paket der Region (REG.shed, R7); die Kataloge oben kennen alle Teile
const SHEDCOL = { get wall() { return regF('shed').col.wall; }, get roof() { return regF('shed').col.roof; }, get door() { return regF('shed').col.door; }, get frame() { return regF('shed').col.frame; } };
const shedOk = (k) => regF('shed')[k];
let _kit0Src = null, _kit0Base = null;
const KIT0 = () => {
  const src = regF('shed').kit;
  if (!_kit0Base || src !== _kit0Src) {
    _kit0Src = src;
    _kit0Base = Object.assign({ size: 'mittel', wall: 'holz', roof: 'sattel', cover: 'bitumen', door: 'einfach', win: 'klein', col: { wall: null, roof: null, door: SHDC.tuer, frame: SHDC.rahmen }, solar: 0 }, JSON.parse(JSON.stringify(src || {})));
  }
  return Object.assign({}, _kit0Base, { col: Object.assign({}, _kit0Base.col) });
};
const okCol = (v, list) => (list.includes(v) ? v : null);
const sanKit = (k) => {
  const d = KIT0(); if (!k || typeof k !== 'object') return d;
  const c = k.col && typeof k.col === 'object' ? k.col : {};
  // Teile, die das Paket der Region nicht erlaubt, fallen auf den Startschuppen des Pakets zurück
  const ok = (key, cat, v) => (cat[v] && shedOk(key).includes(v) ? v : d[key]);
  return { ...(SHEDSTIL[k.stil] && k.stil !== regF('shedStyle') && stilOf(k) === k.stil ? { stil: k.stil } : {}), size: SHEDSIZE[k.size] ? k.size : d.size, wall: ok('wall', SHEDWALL, k.wall), roof: ok('roof', SHEDROOF, k.roof), cover: ok('cover', SHEDCOVER, k.cover),
    door: shedOk('door').includes(k.door) ? k.door : d.door, win: shedOk('win').includes(k.win) ? k.win : d.win,
    col: { wall: okCol(c.wall, SHEDCOL.wall), roof: okCol(c.roof, SHEDCOL.roof), door: okCol(c.door, SHEDCOL.door) || d.col.door, frame: okCol(c.frame, SHEDCOL.frame) || d.col.frame },
    solar: Math.round(Math.max(0, Math.min(solarMax(k), +k.solar || 0))) };
};
// Bauarten (Etappe F4): jede Region hat ihre eigene (REG.shedStyle), die anderen gibt es ab dem zweiten Gartenjahr. kit.stil steht nur im Garten, wenn er abweicht.
// haus: gehört fest zum Haus der Region (Japan, Etappe F5) und lässt sich weder tauschen noch in andere Regionen mitnehmen.
const SHEDSTIL = kat('SHEDSTIL', { gartenhaus: { n: 'Gartenhaus' }, rustico: { n: 'Rustico' }, naya: { n: 'Naya (Bauernschuppen)' }, engawa: { n: 'Veranda (Engawa)', haus: true }, xacalli: { n: 'Strohhütte (xacalli)', haus: true }, kiste: { n: 'Werkzeugkiste', haus: true } });
// Region ohne Hütte (Etappe Y5): eine Kiste für das Werkzeug, ohne Dach, also ohne Regenwasser, Module und Werkbank
const KISTE = { n: 'Kiste', w: 1.1, d: 0.55, h: 0.55, real: '1,1 × 0,55 m', area: 0 };
// Veranda: Länge, Tiefe, Höhe der Dachkante; area: Veranda- und Hausdach, die am selben Fallrohr hängen (Amamizu)
const ENGAWA = {
  klein: { n: 'kurz', w: 4, d: 2.2, h: 2.25, real: '4 × 2,2 m', area: 10 },
  mittel: { n: 'mittel', w: 6, d: 2.2, h: 2.25, real: '6 × 2,2 m', area: 15 },
  gross: { n: 'lang', w: 8, d: 2.2, h: 2.25, real: '8 × 2,2 m', area: 20 }
};
Object.entries(SHEDSTIL).filter(([, A]) => !A.haus).forEach(([k, A]) => unlockReg('stil:' + k, { cat: 'bau', label: A.n, hint: 'Ab Stufe Beetkenner', defaultFree: false, year: 2 }));
// Firsthöhe je Meter Breite der Satteldächer (60b-schuppen.js) und die Neigung aufgeständerter Module auf dem Flachdach
const STEIG = { gartenhaus: 0.252, rustico: 0.17, naya: 0.2 }, PVFLACH = 10 * Math.PI / 180;
const stilOf = (k) => (k && SHEDSTIL[k.stil] && !SHEDSTIL[k.stil].haus && !SHEDSTIL[regF('shedStyle')].haus ? k.stil : regF('shedStyle'));
const stilFrei = (k) => k === regF('shedStyle') || isFrei('stil:' + k);
const kitOf = () => (GARD.shed && GARD.shed.kit) || KIT0();
// Liegt der Punkt höchstens m Meter neben der Grundfläche des Schuppens?
const nearShed = (x, z, m) => { const [hw, hd] = shedHalb(); return Math.abs(x - GARD.shed.x) < hw + m && Math.abs(z - GARD.shed.z) < hd + m; };
const shedDim = (k) => { k = k || kitOf(); if (stilOf(k) === 'kiste') return KISTE; if (stilOf(k) !== 'engawa') return SHEDSIZE[k.size] || SHEDSIZE.mittel; const E = ENGAWA[k.size] || ENGAWA.mittel, max = GARD.lawn.d - oberes() - 1.6; return E.w <= max ? E : { ...E, w: max }; };
// Auffangfläche × Abflussbeiwert in m²: so viele Liter je Millimeter Regen laufen in die Tonne
const roofCatch = (k) => { if (GEL.innen) return GARD.lawn.w * (GARD.lawn.d - (GEL.hof ? GEL.hof.d : 0)) * 0.45; /* Rinne an einer Dachseite des Glashauses */ k = k || kitOf(); return shedDim(k).area * SHEDCOVER[k.cover].run + dekoDach(); };
// Stücke mit eigenem Dach fangen auch Regen (m² × Abfluss)
const DEKODACH = kat('DEKODACH', {});
const dekoDach = () => (Array.isArray(GARD.deko) ? GARD.deko.reduce((s, o) => s + (DEKODACH[o.k] || 0), 0) : 0);
// Solarmodule: je nach Dachgröße 2 bis 4 Plätze; beim Satteldach nach Osten und Westen
// Strom je Region (F6): 'solar' vom Dach mit Akku, 'netz' fester Anschluss am Haus, 'ohne' gar kein Strom
const stromArt = () => (kabelDa() ? 'netz' : !regCan('power') ? 'ohne' : regF('strom') || 'solar');
const solarMax = (k) => (stromArt() !== 'solar' || !gabEs('solar') || !GIBT.huette ? 0 : ({ klein: 2, mittel: 3, gross: 4 })[(k && k.size) || 'mittel'] || 3);

// ---------- Strom (Roadmap Phase 6.5): Verbraucher und Einstellungen, das Modell steht in 46-strom.js ----------
// Verbraucher: Bedarf in kWh am Tag, aufgeteilt in Tag und Abend
const CONS = {
  vork: { n: 'Heizmatte und Pflanzenlampe', t: 'Für die Vorkultur auf der Fensterbank: 20 W Heizmatte mit Thermostat und 30 W Pflanzenlampe, 14 Stunden am Tag, zusammen etwa 0,7 kWh. Die Jungpflanzen wachsen kräftig und gedrungen statt lang und blass; kräftige Jungpflanzen überstehen Schneckenfraß nach dem Auspflanzen besser.' },
  pump: { n: 'Pumpe an der Regentonne', t: 'Gießen mit dem Schlauch statt mit der Kanne. Gleiche Wassermenge aus der Tonne, nur bequemer. Auch der Sprenkler braucht sie, wenn er nicht am Wasserhahn hängt.' },
  drip: { n: 'Tropfschlauch', t: 'Gießt durstige Beete von selbst aus der Tonne, solange Wasser und Strom da sind. Weil weniger verdunstet, reicht etwa ein Fünftel weniger Wasser als von oben gegossen.' },
  fountain: { n: 'Springbrunnen im Teich', t: 'Bewegtes Wasser nimmt mehr Sauerstoff auf: weniger Algen an heißen Tagen, und Mücken legen kaum Eier hinein.' },
  lights: { n: 'Lichterkette', t: 'Leuchtet in der Dämmerung. Licht lockt Nachtfalter an, Fledermäuse jagen dann am Licht. Warmweiß lockt deutlich weniger Insekten an als kaltweiß oder bunt; eine Zeitschaltuhr schont die Nachtfalter.' },
  robo: { n: 'Roboter', t: 'Lädt an seiner Station im Garten.' }, // Name und Text je Gerät: consTxt (85h-strom.js)
  lamp: { n: 'Lampe an der Werkbank', t: 'Damit gehen Bauarbeiten auch abends weiter.' }
};
const PWR0 = () => ({ order: ['vork', 'drip', 'pump', 'robo', 'fountain', 'lights', 'lamp'], on: { vork: true, drip: false, pump: true, robo: true, fountain: true, lights: true, lamp: false }, lights: { a: 'dach:kl', b: 'dach:kr', col: 'warm', timer: true } });
// Enden der Lichterkette: 'dach:kl', 'pergola:0', 'mauer:2', 'pfosten:1', 'baum:<id>' oder 'baum' (der nächste). Alte Stände kannten nur where = schuppen | baum.
// Mehrere Punkte (A → B → C …) stehen in pts; a und b halten Anfang und Ende für ältere Prüfungen.
const lightIdOk = (x) => typeof x === 'string' && /^(dach|pergola|mauer|pfosten|baum)(:[\w-]{1,24})?$/.test(x);
const lightPts = (L) => {
  if (Array.isArray(L.pts) && L.pts.length >= 2) {
    const clean = [];
    for (const x of L.pts.slice(0, 6)) { if (!lightIdOk(x)) break; if (clean[clean.length - 1] !== x) clean.push(x); }
    if (clean.length >= 2) return clean;
  }
  return null;
};
const lightEnds = (L) => { const p = lightPts(L); if (p) return { a: p[0], b: p[p.length - 1], pts: p }; return lightIdOk(L.a) && lightIdOk(L.b) && L.a !== L.b ? { a: L.a, b: L.b } : L.where === 'baum' ? { a: 'dach:kb', b: 'baum' } : { a: 'dach:kl', b: 'dach:kr' }; };
const sanPower = (o) => {
  const d = PWR0(); if (!o || typeof o !== 'object') return d;
  const ord = Array.isArray(o.order) ? o.order.filter((k, i, a) => CONS[k] && a.indexOf(k) === i) : []; Object.keys(CONS).forEach((k) => { if (!ord.includes(k)) ord.push(k); });
  const on = {}; Object.keys(CONS).forEach((k) => { on[k] = o.on && o.on[k] != null ? !!o.on[k] : d.on[k]; });
  const L = o.lights || {}, r = { order: ord, on, lights: { ...lightEnds(L), col: ['warm', 'kalt', 'bunt'].includes(L.col) ? L.col : 'warm', timer: L.timer !== false } };
  if (o.netz) r.netz = 1;
  return r;
};
// Gärten bis v0.38 (F6): Japan hängt am Hausstrom. Was dort ohne Module bisher stillstand, bleibt aus, bis man es einschaltet. In Ligurien gibt
// es keinen Strom mehr: aus Pumpe, Sprenkler und Tropfschlauch mit Modulen wird der Tropfschlauch mit Gefälle.
const umbauStrom = (g, kit0) => {
  if (g.kabel) return; const art = stromArt(), hatte = !!(kit0 && +kit0.solar > 0);
  if (art === 'netz' && !(g.power && g.power.netz)) { g.power = hatte ? sanPower(g.power) : Object.assign(sanPower(g.power), { on: { vork: false, drip: false, pump: true, fountain: false, lights: false, lamp: false } }); g.power.netz = 1; }
  if (art !== 'ohne') return;
  const u = g.ups || {}; if (u.pump || u.sprinkler || (hatte && g.power && g.power.on && g.power.on.drip)) { u.gefaelle = true; g.ups = u; }
  delete u.pump; delete u.sprinkler; delete g.power; if (g.build && ['pump', 'sprinkler'].includes(g.build.up)) delete g.build;
};

// ---------- Ausbau und Bauen (Roadmap Phase 6.4) ----------
// GARD.ups = { bench, tools, pump, tank500, hahn, sprinkler }: Werkbank, Werkzeugwand, Pumpe mit Schlauch, große Tonne (500 statt 300 l), Wasserhahn, Sprenkler.
// GARD.hose = 'tonne': mit Wasserhahn trotzdem erst die Tonne leeren (sonst nimmt der Schlauch das Leitungswasser).
// GARD.build = { k: 'kit' | 'up' | 'craft' | 'land' | 'stall' | 'huelle', kit, up, on, item, y, d, steps: [[Regel, Arbeitstage, Name]] }: immer nur eine Baustelle.
// 'craft': Vogelscheuche oder Nistkasten an der Werkbank (unter dem Dachüberstand, bei jedem Wetter).
// Regeln: 'frost' (Fundament und Mauern: nicht bei Frost), 'dry' (Dach, Module, Streichen: nicht bei Regen), 'any'.
// Die Figur schafft einen Arbeitstag am Tag; mit Werkzeugwand ein Viertel mehr, mit Werkbank und Licht im Schuppen
// (Lampe mit Strom) abends noch einen halben dazu. Fertig gebaut gilt die neue Form, vorher bleibt die alte.
const UPS = {
  bench: { n: 'Werkbank', t: 'Eine Werkbank unter dem Dachüberstand. Hier ' + (gabEs('garten:nest') ? 'entstehen Vogelscheuche und Nistkasten' : 'entsteht die Vogelscheuche') + '; mit Licht geht es abends weiter (Bauen schneller).', steps: [['any', 2, 'Werkbank']] },
  tools: { n: 'Werkzeugwand', t: 'Jedes Werkzeug hat seinen Platz: Die Figur arbeitet beim Bauen ein Viertel schneller.', steps: [['any', 1, 'Werkzeugwand']] },
  pump: { n: 'Pumpe mit Schlauch', t: 'Eine kleine Tauchpumpe in der Regentonne, der Schlauch auf einer Trommel daneben. Gießen ohne zu laufen, mit demselben Wasser aus der Tonne. Läuft mit Strom (Verbraucher „Pumpe“), ohne Strom bleibt es bei der Kanne.', steps: [['any', 1, 'Pumpe und Schlauch anschließen']] },
  hahn: { n: 'Wasserhahn (Wasseranschluss)', t: 'Ein Hahn an der Schuppenwand mit Leitungswasser ohne Ende. Der Gartenschlauch hängt daran: Gießen ist nicht mehr an die Tonne gebunden. Leitungswasser wird getrennt vom Regenwasser gezählt.', steps: [['frost', 1, 'Leitung legen'], ['any', 1, 'Hahn anschließen']] },
  sprinkler: { n: 'Sprenkler', t: 'Gießt durstige Beete von selbst von oben, am Wasserhahn oder aus der Tonne (mit Pumpe und Strom). Er verliert durch Verdunstung und Wind mehr Wasser als die Kanne und der Tropfschlauch und macht die Blätter nass: Die Krautfäule bei Tomate und Kartoffel kommt an Sprenklertagen etwas leichter.', steps: [['any', 1, 'Sprenkler aufstellen']] },
  gefaelle: { n: 'Tropfschlauch mit Gefälle', t: 'Gießt durstige Beete von selbst, ganz ohne Strom: Das Wasser läuft bergab, von der oberen Terrasse durch dünne Schläuche an die Wurzeln. Es verdunstet weniger, deshalb reicht etwa ein Fünftel weniger Wasser als von oben gegossen.', steps: [['any', 2, 'Schläuche verlegen']] },
  tank500: { n: 'Große Regentonne (500 l)', t: 'Mehr Vorrat für trockene Wochen. Sie füllt sich aber nur so schnell, wie das Dach Regen liefert.', steps: [['any', 1, 'Tonne tauschen']] },
  schirm: { n: 'Wärmeschirm', t: 'Ein dünnes Tuch, das sich abends unter dem Glasdach zuzieht. Weniger Wärme geht verloren: Das spart eine Einheit heißes Wasser am Tag.', haus: true, steps: [['any', 2, 'Drähte spannen'], ['any', 1, 'Tuch einhängen']] },
  stromkreis: { n: 'Zweiter Stromkreis', t: 'Eine eigene Leitung nur für die Pflanzenlampen: 24 Lampenstunden mehr am Tag für alle Beete zusammen.', haus: true, steps: [['any', 1, 'Leitung ziehen'], ['any', 1, 'Lampen anschließen']] }
};
const CRAFT = {
  scare: { n: 'Vogelscheuche', steps: [['any', 1, 'Kreuz aus Latten'], ['any', 1, 'Alte Kleider und Hut']] },
  nest: { n: 'Nistkasten', steps: [['any', 1, 'Bretter zuschneiden'], ['any', 1, 'Zusammenbauen, Flugloch bohren']] }
};
// Welche Ausbauten es in der Region gibt: ohne Strom keine Pumpe und kein Sprenkler, dafür der Tropfschlauch mit Gefälle; der Hahn braucht eine Leitung
const upFrei = (k) => gabEs('up:' + k) && (UPS[k].haus ? !!THAUS : (k === 'bench' || k === 'tools') && !GIBT.huette ? false : (k === 'tank500' || k === 'pump' || k === 'gefaelle') && !GIBT.speicher ? false : k === 'tank500' ? !tankMass().kap && !Number.isFinite(REG.waterCap) : k === 'gefaelle' ? stromArt() === 'ohne' || kabelDa() : k === 'pump' || k === 'sprinkler' ? stromArt() !== 'ohne' && !kabelDa() : k === 'hahn' ? regCan('tap') : true);
// Licht an der Werkbank: ohne Strom brennt die Petroleumlampe
const werkLicht = (d) => stromArt() === 'ohne' || powOk('lamp', d);
const BRULE = { frost: 'nicht bei Frost', dry: 'nicht bei Regen', any: '' };
const sanUps = (u) => { const o = {}; if (u && typeof u === 'object') Object.keys(UPS).forEach((k) => { if (u[k]) o[k] = true; }); return o; };
const sanBuild = (b) => {
  if (!b || typeof b !== 'object' || !['kit', 'up', 'craft', 'land', 'stall', 'huelle', 'form', 'arm', 'robo', 'hoch', 'deko', 'wand', 'tisch', 'platz', 'steg'].includes(b.k)) return null;
  const steps = (Array.isArray(b.steps) ? b.steps : []).slice(0, 8).filter((s) => Array.isArray(s) && BRULE[s[0]] != null).map((s) => [s[0], Math.max(1, Math.min(10, Math.round(+s[1] || 1))), String(s[2] || '').replace(/[<>"'`]/g, '').slice(0, 30)]);
  if (!steps.length) return null;
  const o = { k: b.k, y: Math.round(fin(b.y, 2000, 2200, 2026)), d: Math.round(fin(b.d, 1, 366, 1)), steps };
  if (b.k === 'steg') { o.steg = KAN && sanStege([b.steg])[0]; if (!o.steg) return null; return o; }
  if (b.k === 'hoch') { if (!REG.altboden || !/^[A-Za-z0-9]{1,5}$/.test(b.bed || '')) return null; o.bed = b.bed; const m = b.mat || {}; o.mat = { z: Math.round(fin(m.z, 0, 999, 0)), b: Math.round(fin(m.b, 0, 99, 0)) }; } else if (b.k === 'deko') { const q = b.deko; if (!q || typeof q.k !== 'string' || !/^[a-z]{2,16}$/.test(q.k) || !Number.isFinite(q.x) || !Number.isFinite(q.z)) return null; o.deko = { k: q.k, x: fin(q.x, -16, 16, 0), z: fin(q.z, -16, 16, 0), r: [1, 2, 3].includes(q.r) ? q.r : 0 }; const m = b.mat || {}; o.mat = { z: Math.round(fin(m.z, 0, 999, 0)), b: Math.round(fin(m.b, 0, 99, 0)) }; } else if (b.k === 'tisch') { if (!REG.tisch || !TISCHG[b.s]) return null; o.s = b.s; o.mat = Object.assign({}, TISCHG[b.s].mat); } else if (b.k === 'platz') { if (!REG.vorrat || !REG.vorrat.platz[b.art]) return null; o.art = b.art; } else if (b.k === 'wand') { o.wand = sanWand(b.wand); if (!o.wand) return null; } else if (b.k === 'robo') { o.robo = sanRobo(b.robo); if (!o.robo) return null; } else if (b.k === 'arm') { if (!THAUS || !THAUS.arm || !/^[A-Za-z0-9]{1,5}$/.test(b.bed || '')) return null; o.bed = b.bed; } else if (b.k === 'form') { if (!FORM[b.art] || !/^[A-Za-z0-9]{1,5}$/.test(b.bed || '')) return null; o.art = b.art; o.bed = b.bed; if (+b.r % 4) o.r = Math.round(+b.r) % 4; } else if (b.k === 'huelle') { if (!(HUELLE[b.art] || b.art === 'auto') || !/^[A-Za-z0-9]{1,5}$/.test(b.bed || '')) return null; o.art = b.art; o.bed = b.bed; o.s = [0, 1, 2, 3].includes(b.s) ? b.s : 0; } else if (b.k === 'stall') { o.nutz = sanNutzEins(b.nutz); if (!o.nutz) return null; } else if (b.k === 'land') { if (!REG.erweiterung) return null; } else if (b.k === 'kit') o.kit = sanKit(b.kit); else if (b.k === 'craft') { if (!CRAFT[b.item]) return null; o.item = b.item; } else { if (!UPS[b.up]) return null; o.up = b.up; o.on = !!b.on; }
  return o;
};
// Arbeitsschritte, um vom alten zum neuen Schuppen zu kommen
const kitSteps = (a, b) => {
  const s = [], st2 = b.wall === 'stein';
  if (a.size !== b.size || stilOf(a) !== stilOf(b)) s.push(['frost', 3, 'Fundament'], [st2 ? 'frost' : 'any', st2 ? 4 : 2, 'Wände'], ['dry', 2, 'Dachstuhl'], ['dry', 1, 'Eindeckung']);
  else {
    if (a.wall !== b.wall) s.push([st2 ? 'frost' : 'any', st2 ? 4 : 2, 'Wände']);
    if (a.roof !== b.roof) s.push(['dry', 2, 'Dachstuhl']);
    if (a.roof !== b.roof || a.cover !== b.cover) s.push(['dry', 1, 'Eindeckung']);
  }
  if (a.door !== b.door || a.win !== b.win) s.push(['any', 1, 'Tür und Fenster']);
  if (a.solar !== b.solar || (a.size !== b.size && b.solar) || (a.roof !== b.roof && b.solar)) s.push(['dry', 1, b.solar ? 'Solarmodule' : 'Module abbauen']);
  if (JSON.stringify(a.col) !== JSON.stringify(b.col)) s.push(['dry', 1, 'Streichen']);
  return s;
};
const buildOk = (rule, d) => (rule === 'frost' ? WX.tmin[d] > -1 && WX.tmax[d] > 3 : rule === 'dry' ? WX.rain[d] < 1 : true);
// Fortschritt einer Baustelle bis Tag d: { done, doneDay, step, part, today: Grund, warum heute nichts geht }
const buildAt = (B, d) => {
  const ups = GARD.ups || {}, out = { done: false, doneDay: 0, step: 0, part: 0, wait: '' };
  if (!B) return out;
  if (B.y < st.year) { out.done = true; out.doneDay = 1; return out; }
  if (B.y > st.year) return out;
  let i = 0, part = 0;
  for (let dd = B.d + 1; dd <= Math.min(366, d); dd++) { // angefangen wird am Tag nach dem Plan
    if (i >= B.steps.length) break;
    const [rule, days] = B.steps[i];
    if (!buildOk(rule, dd)) { if (dd === d) out.wait = B.k === 'tisch' ? 'Regen: Das Holz muss trocken bleiben.' : B.k === 'wand' ? 'Regen: Die Farbe würde verlaufen.' : B.k === 'deko' || B.k === 'land' || B.k === 'huelle' || B.k === 'form' || B.k === 'hoch' ? (rule === 'frost' ? 'Frost: Der Boden ist zu hart.' : B.k === 'huelle' ? 'Regen: Glas und Folie müssen warten.' : 'Regen: Der Boden ist zu nass.') : rule === 'frost' ? 'Frost: Fundament und Mauern müssen warten.' : 'Regen: Dach, Module und Farbe müssen warten.'; continue; }
    part += 1 * (ups.tools ? 1.25 : 1) + (ups.bench && werkLicht(dd) ? 0.5 : 0) + (B.k === 'land' && nutzVon('ziege') && nutzDa(nutzVon('ziege'), dd) ? ZIEGE.land : 0);
    while (i < B.steps.length && part >= B.steps[i][1] - 1e-6) { part -= B.steps[i][1]; i++; if (i >= B.steps.length) { out.done = true; out.doneDay = dd; break; } }
  }
  out.step = i; out.part = part;
  return out;
};
// voraussichtlicher Fertigtag nach dem Modellwetter (bis Jahresende)
const buildEta = (B) => { const r = buildAt(B, 366); return r.done ? r.doneDay : 0; };
const buildDays = (steps) => steps.reduce((s, x) => s + x[1], 0);

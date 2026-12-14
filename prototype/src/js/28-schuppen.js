// ---------- Schuppen-Baukasten (Roadmap Phase 6.3): Modell ----------
// GARD.shed = { x, z, kit: { size, wall, roof, cover, door, win, col: { wall, roof, door, frame }, solar } }
// Der Schuppen ist im Bild etwa auf ein Drittel verkleinert. „mittel“ steht für ein Gartenhaus von 3 × 2,4 m,
// mit Dachüberstand fängt sein Dach 9 m² Regen auf, wie das Modell schon immer rechnete.
// Für die Regentonne zählt die Grundfläche des Daches; die Dachform ändert sie nicht, nur wohin das Wasser läuft.
// Der Abflussbeiwert hängt von der Eindeckung ab: Blech lässt fast alles ablaufen, Holzschindeln saugen etwas auf.
const SHEDSIZE = {
  klein: { n: 'klein', w: 0.8, d: 0.65, h: 1.0, real: '2,4 × 1,9 m', area: 6 },
  mittel: { n: 'mittel', w: 1.0, d: 0.8, h: 1.15, real: '3 × 2,4 m', area: 9 },
  gross: { n: 'groß', w: 1.3, d: 1.0, h: 1.25, real: '3,9 × 3 m', area: 14 }
};
const SHEDWALL = { holz: 'Holz', blech: 'Blech', stein: 'Mauerwerk' };
const SHEDROOF = { flach: 'Flachdach', pult: 'Pultdach', sattel: 'Satteldach' };
const SHEDCOVER = {
  well: { n: 'Wellblech', c: '#9aa3a3', run: 0.95 },
  trapez: { n: 'Trapezblech', c: '#3d4245', run: 0.95 },
  holz: { n: 'Holzschindeln', c: '#8a6a4a', run: 0.8 },
  bitumen: { n: 'Bitumenschindeln', c: '#9c5b45', run: 0.9 },
  faser: { n: 'Faserzementplatten', c: '#8c8f8c', run: 0.9 }
};
const SHEDCOL = {
  wall: [null, '#7a9a6a', '#5d7f9a', '#a8423a', '#e9e1cf', '#4a4a48'],
  roof: [null, '#9c5b45', '#4c5a48', '#3d3f42', '#8c8f8c', '#7a5a3e'],
  door: ['#7d5a3c', '#3f6b52', '#2f4f6f', '#a8423a', '#e9e1cf', '#3d3f42'],
  frame: ['#f1ead8', '#3d3f42', '#7d5a3c', '#3f6b52']
};
const KIT0 = () => ({ size: 'mittel', wall: 'holz', roof: 'sattel', cover: 'bitumen', door: 'einfach', win: 'klein', col: { wall: null, roof: null, door: '#7d5a3c', frame: '#f1ead8' }, solar: 0 });
const okCol = (v, list) => (list.includes(v) ? v : null);
const sanKit = (k) => {
  const d = KIT0(); if (!k || typeof k !== 'object') return d;
  const c = k.col && typeof k.col === 'object' ? k.col : {};
  return { size: SHEDSIZE[k.size] ? k.size : d.size, wall: SHEDWALL[k.wall] ? k.wall : d.wall, roof: SHEDROOF[k.roof] ? k.roof : d.roof, cover: SHEDCOVER[k.cover] ? k.cover : d.cover,
    door: k.door === 'doppel' ? 'doppel' : 'einfach', win: ['kein', 'klein', 'gross'].includes(k.win) ? k.win : d.win,
    col: { wall: okCol(c.wall, SHEDCOL.wall), roof: okCol(c.roof, SHEDCOL.roof), door: okCol(c.door, SHEDCOL.door) || d.col.door, frame: okCol(c.frame, SHEDCOL.frame) || d.col.frame },
    solar: Math.round(Math.max(0, Math.min(solarMax(k), +k.solar || 0))) };
};
const kitOf = () => (GARD.shed && GARD.shed.kit) || KIT0();
const shedDim = (k) => SHEDSIZE[(k || kitOf()).size] || SHEDSIZE.mittel;
// Auffangfläche × Abflussbeiwert in m²: so viele Liter je Millimeter Regen laufen in die Tonne
const roofCatch = (k) => { k = k || kitOf(); return shedDim(k).area * SHEDCOVER[k.cover].run; };
// Solarmodule: je nach Dachgröße 2 bis 4 Plätze; beim Satteldach nach Osten und Westen
const solarMax = (k) => (({ klein: 2, mittel: 3, gross: 4 })[(k && k.size) || 'mittel'] || 3);

// ---------- Strom (Roadmap Phase 6.5): Verbraucher und Einstellungen, das Modell steht in 46-strom.js ----------
// Verbraucher: Bedarf in kWh am Tag, aufgeteilt in Tag und Abend
const CONS = {
  vork: { n: 'Heizmatte und Pflanzenlampe', t: 'Für die Vorkultur auf der Fensterbank: 20 W Heizmatte mit Thermostat und 30 W Pflanzenlampe, 14 Stunden am Tag, zusammen etwa 0,7 kWh. Die Jungpflanzen wachsen kräftig und gedrungen statt lang und blass; kräftige Jungpflanzen überstehen Schneckenfraß nach dem Auspflanzen besser.' },
  pump: { n: 'Pumpe an der Regentonne', t: 'Gießen mit dem Schlauch statt mit der Kanne. Gleiche Wassermenge aus der Tonne, nur bequemer.' },
  drip: { n: 'Tropfschlauch', t: 'Gießt durstige Beete von selbst aus der Tonne, solange Wasser und Strom da sind. Weil weniger verdunstet, reicht etwa ein Fünftel weniger Wasser als von oben gegossen.' },
  fountain: { n: 'Springbrunnen im Teich', t: 'Bewegtes Wasser nimmt mehr Sauerstoff auf: weniger Algen an heißen Tagen, und Mücken legen kaum Eier hinein.' },
  lights: { n: 'Lichterkette', t: 'Leuchtet in der Dämmerung. Licht lockt Nachtfalter an, Fledermäuse jagen dann am Licht. Warmweiß lockt deutlich weniger Insekten an als kaltweiß oder bunt; eine Zeitschaltuhr schont die Nachtfalter.' },
  lamp: { n: 'Lampe im Schuppen', t: 'Abends an der Werkbank arbeiten.' }
};
const PWR0 = () => ({ order: ['vork', 'drip', 'pump', 'fountain', 'lights', 'lamp'], on: { vork: true, drip: false, pump: true, fountain: true, lights: true, lamp: false }, lights: { where: 'schuppen', col: 'warm', timer: true } });
const sanPower = (o) => {
  const d = PWR0(); if (!o || typeof o !== 'object') return d;
  const ord = Array.isArray(o.order) ? o.order.filter((k, i, a) => CONS[k] && a.indexOf(k) === i) : []; Object.keys(CONS).forEach((k) => { if (!ord.includes(k)) ord.push(k); });
  const on = {}; Object.keys(CONS).forEach((k) => { on[k] = o.on && o.on[k] != null ? !!o.on[k] : d.on[k]; });
  const L = o.lights || {};
  return { order: ord, on, lights: { where: ['schuppen', 'baum'].includes(L.where) ? L.where : 'schuppen', col: ['warm', 'kalt', 'bunt'].includes(L.col) ? L.col : 'warm', timer: L.timer !== false } };
};

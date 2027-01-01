// ---------- Simulation: Stickstoff, Wasser, Licht, Gesundheit ----------
// Stark vereinfachtes Tagesmodell ab Mitte März, je Rasterzelle (0,09 m²).
// Stickstoff: Gesamtaufnahme je Saison in kg N/ha (Größenordnung aus Düngeempfehlungen), Mineralisierung nach Wärme,
// Aufnahme nach Wachstum aus dem eigenen und den Nachbarfeldern (Wurzelreichweite), Erntereste der Bohne,
// Auswaschung mit dem Sickerwasser. Rest geht teilweise ins nächste Jahr.
// Wasser: Bodenspeicher je Feld (nutzbare Feldkapazität), Regen, Verdunstung nach ET0 mal Kc (FAO-56-Größenordnung),
// Trockenstress unter 45 % Füllung, Gießen von Hand oder automatisch, Regentonne am Schuppendach.
// Licht: Sonnenstunden je Feld (Sonnenbahn, Nachbarpflanzen, Baumkrone) gegen den Lichtbedarf der Kultur.
// Gesundheit: Krautfäule nach feucht-warmen Tagen (Tomate, Kartoffel), Schnecken nach Regen an Jungpflanzen,
// Fruchtfolge (gleiche Familie zu früh auf demselben Feld).
// Gesamtaufnahme in kg N/ha. Geprüft gegen die Stickstoffbedarfswerte der DüV (Anlage 4, Tabelle 4; Kartoffel Tabelle 2).
// Die Bedarfswerte für Gemüse schließen einen Vorrat im Boden zur Ernte ein, die Aufnahme liegt darunter. Kürbis lag
// mit 190 über dem Bedarfswert (140 bei 400 dt/ha) und ist auf 130 gesenkt. Tomate, Basilikum, Ringelblume und Phacelia
// stehen nicht in der Tabelle. Vergleich je Kultur in docs/modell.md, Abschnitt 6.
const NUP = kat('NUP', { W: 120, T: 200, b: 80, M: 60, B: 110, B2: 110, B2p: 110, K: 180, E: 120, C: 110, Z: 110, S: 90, F: 50, G: 80, P: 150, Q: 130, R: 90, L: 160, U: 140, Y: 170, D: 60, N: 120, J: 110, X: 70, A: 150, H: 50, V: 160, I: 170, c: 80, t: 40, s: 60, m: 100, a: 140, f: 130, e: 190, r: 45, o: 55, p: 50, d: 135, y: 80, i: 85, n: 155, g: 110, h: 170, u: 110, j: 80, q: 80, l: 180 });
const NFIX = kat('NFIX', { B: 0.65, H: 0.6, y: 0.65 });
const SPREAD = kat('SPREAD', { W: 0.6, T: 0.45, Q: 0.7, P: 0.35, K: 0.2, B: 0.25, G: 0.3, E: 0.2, L: 0.15, R: 0.2, M: 0.2, U: 0.3, Y: 0.6, h: 0.5, u: 0.3, j: 0.4, q: 0.25, l: 0.3 });
const KC = kat('KC', { W: 1.0, T: 1.15, b: 0.9, M: 0.9, B: 1.05, K: 1.05, E: 1.0, C: 1.05, Z: 1.05, S: 1.0, F: 0.8, G: 0.9, P: 1.15, Q: 1.0, R: 0.85, L: 1.0, U: 1.0, Y: 0.95, D: 0.9, N: 1.0, J: 0.9, X: 0.9, A: 1.0, H: 1.15, V: 1.05, I: 1.05, c: 0.9, t: 0.7, s: 0.7, m: 0.95, a: 1.0, f: 1.0, e: 1.05, r: 0.65, o: 0.7, p: 0.45, d: 0.95, y: 1.05, i: 0.9, n: 1.0, g: 0.95, h: 1.0, u: 1.1, j: 0.95, q: 1.0, l: 1.15 }); // FAO-56 Tab. 12, Kc mitte (Kräuter: Schätzung; Opuntia CAM: 0.45)
const SLUG = kat('SLUG', { W: 0.7, S: 1, K: 0.9, E: 0.9, b: 0.8, B: 0.7, Q: 0.7, F: 0.6, C: 0.3, T: 0.2, M: 0.3, U: 0.8, Y: 0.6, D: 0.4, N: 0.6, J: 0.5, X: 0.3, A: 0.5, H: 0.3, V: 0.3, I: 0.4, c: 0.1, t: 0, s: 0.1, m: 0.2, a: 0.3, f: 0.4, e: 0.2, r: 0, o: 0, p: 0.05, d: 0.4, y: 0.5, i: 0.4, n: 0.15, g: 0.75, h: 0.3, u: 0.3, j: 0, q: 0.1, l: 0.5 });
// Arbeiten für den Winter, die nur Regentonne und Übergang ins nächste Jahr betreffen (siehe unten)
const WINTER_ACTS = ['cover', 'empty', 'mend'];
const NSTART = REG.startTag || 75, // unter Glas mit Heizung und Lampen beginnt die Rechnung im Januar
  CELLA = CELL * CELL, TANK1 = 300, ROOF = 9, Y0 = 2026;
// Sprenkler nässt die Blätter: Krautfäule-Druck (Schwelle 1,7) an Sprenklertagen um 0,45 höher, Ausbreitung 0,012 statt 0,004 am Tag (Größenordnung, noch zu prüfen)
const SPRKP = 0.45, SPRSEV = 0.012;
// Fassungsvermögen: eine Tonne, mit dem Ausbau zwei verbundene (GARD.tank2); wird bei jeder Rechnung neu gesetzt
let TANK = TANK1;
// Standorte: Breite, Länge, Regen- und Temperaturfaktor gegenüber Ulm (Klimamittel 1991–2020, gerundet)
// pvm: Ertrag einer 1-kWp-Anlage, 15° nach Süden (Pultdach, wie der Schuppen), 14 % Verluste, in kWh je Tag, Januar bis Dezember
// (46-strom.js). Quelle: PVGIS 5.3 der EU (re.jrc.ec.europa.eu, PVcalc, Mittel 2005–2023, abgerufen im Dezember 2026), für alle Standorte
// mit demselben Aufruf: Deutschland, Österreich, Schweiz und Ligurien mit der Strahlung SARAH3, Japan mit PVGIS-ERA5 (für Japan gibt es
// kein SARAH3; ERA5 ist eine Reanalyse und deshalb gröber). Jahressumme Ulm 1 056 kWh. Ohne eigene Werte gelten die von Ulm.
const LOCS = {
  ulm: { n: 'Ulm', lat: 48.4, lon: 9.99, r: 1, t: 0, pvm: [1.03, 1.86, 2.97, 3.98, 4.19, 4.65, 4.51, 4.0, 3.33, 2.09, 1.18, 0.91] }, hamburg: { n: 'Hamburg', lat: 53.55, lon: 10.0, r: 0.98, t: -0.8, pvm: [0.62, 1.32, 2.38, 3.79, 4.17, 4.42, 4.16, 3.58, 2.89, 1.73, 0.8, 0.51] },
  berlin: { n: 'Berlin', lat: 52.52, lon: 13.4, r: 0.75, t: 0.6, pvm: [0.76, 1.57, 2.58, 3.86, 4.3, 4.58, 4.29, 3.84, 3.1, 1.89, 0.96, 0.63] }, koeln: { n: 'Köln', lat: 50.94, lon: 6.96, r: 1.05, t: 1.2, pvm: [0.88, 1.61, 2.64, 3.75, 4.13, 4.39, 4.12, 3.64, 3.04, 1.91, 1.08, 0.72] },
  freiburg: { n: 'Freiburg', lat: 47.99, lon: 7.85, r: 1.15, t: 1.6, pvm: [1.19, 1.93, 2.92, 3.76, 3.97, 4.44, 4.39, 3.93, 3.36, 2.27, 1.33, 1.0] }, muenchen: { n: 'München', lat: 48.14, lon: 11.58, r: 1.2, t: 0.3, pvm: [1.22, 2.06, 2.99, 3.89, 4.04, 4.43, 4.37, 3.95, 3.26, 2.29, 1.39, 1.12] },
  leipzig: { n: 'Leipzig', lat: 51.34, lon: 12.37, r: 0.72, t: 0.5, pvm: [0.84, 1.59, 2.6, 3.88, 4.38, 4.57, 4.35, 3.83, 3.11, 2.0, 1.13, 0.78] }, wien: { n: 'Wien', lat: 48.21, lon: 16.37, r: 0.8, t: 1.8, pvm: [1.17, 2.02, 3.05, 4.14, 4.34, 4.72, 4.67, 4.15, 3.44, 2.25, 1.26, 0.99] },
  zuerich: { n: 'Zürich', lat: 47.37, lon: 8.54, r: 1.35, t: 0.2, pvm: [1.23, 2.06, 3.1, 4.0, 4.16, 4.58, 4.54, 4.0, 3.4, 2.26, 1.35, 0.99] },
  // ab hier mit Monatswerten (39-klima.js, R3); neue Standorte nur hinten anhängen, die Stelle bestimmt den Zufall
  genua: { n: 'Genua', lat: 44.41, lon: 8.93, reg: 'lig', clim: KLIMA.genua, pvm: [1.82, 2.5, 3.47, 4.25, 4.75, 5.22, 5.46, 4.88, 3.99, 2.74, 1.87, 1.57] }, sanremo: { n: 'Sanremo', lat: 43.82, lon: 7.78, reg: 'lig', clim: KLIMA.sanremo, pvm: [2.08, 2.82, 3.76, 4.52, 5.06, 5.46, 5.6, 5.14, 4.17, 3.1, 2.2, 1.88] },
  laspezia: { n: 'La Spezia', lat: 44.1, lon: 9.82, reg: 'lig', clim: KLIMA.laspezia, pvm: [1.68, 2.41, 3.42, 4.34, 4.87, 5.32, 5.52, 4.94, 4.0, 2.71, 1.77, 1.5] },
  tokio: { n: 'Tokio', lat: 35.68, lon: 139.69, reg: 'jp', tz: 9, clim: KLIMA.tokio, pvm: [2.99, 3.31, 3.68, 4.04, 4.11, 3.49, 3.56, 3.85, 3.12, 2.65, 2.52, 2.61] }, kyoto: { n: 'Kyōto', lat: 35.01, lon: 135.77, reg: 'jp', tz: 9, clim: KLIMA.kyoto, pvm: [2.6, 3.17, 3.83, 4.2, 4.25, 3.78, 3.57, 3.95, 3.37, 3.11, 2.69, 2.42] },
  kanazawa: { n: 'Kanazawa', lat: 36.56, lon: 136.65, reg: 'jp', tz: 9, clim: KLIMA.kanazawa, pvm: [2.56, 3.3, 4.03, 4.42, 4.54, 4.17, 3.71, 3.88, 3.4, 3.12, 2.5, 2.13] },
  imperia: { n: 'Imperia', lat: 43.88, lon: 8.02, reg: 'lig', clim: KLIMA.imperia, pvm: [2.05, 2.78, 3.72, 4.48, 5.02, 5.44, 5.58, 5.10, 4.14, 3.06, 2.16, 1.84] },
  morioka: { n: 'Morioka', lat: 39.70, lon: 141.17, reg: 'jp', tz: 9, clim: KLIMA.morioka, pvm: [2.35, 3.05, 3.95, 4.45, 4.55, 3.85, 3.55, 3.75, 3.15, 2.75, 2.2, 1.95] },
  sendai: { n: 'Sendai', lat: 38.26, lon: 140.89, reg: 'jp', tz: 9, clim: KLIMA.sendai, pvm: [2.85, 3.35, 4.05, 4.42, 4.4, 3.65, 3.45, 3.78, 3.18, 2.85, 2.48, 2.38] },
  yamagata: { n: 'Yamagata', lat: 38.25, lon: 140.35, reg: 'jp', tz: 9, clim: KLIMA.yamagata, pvm: [2.1, 2.85, 3.9, 4.52, 4.68, 4.05, 3.8, 4.02, 3.22, 2.72, 2.05, 1.75] },
  // Feste Einzelorte je Region (nur hinten angehängt, um bestehende RNG-Indizes nicht zu verschieben)
  biberach: { n: 'Biberach', lat: 48.1, lon: 9.79, r: 1.1, t: 0.1, reg: 'sued', pvm: [1.16, 1.99, 3.02, 3.96, 4.13, 4.55, 4.47, 3.98, 3.33, 2.21, 1.31, 1.01] },
  castellaro: { n: 'Castellaro', lat: 43.86, lon: 7.87, reg: 'lig', clim: KLIMA.sanremo, pvm: [2.08, 2.82, 3.76, 4.52, 5.06, 5.46, 5.6, 5.14, 4.17, 3.1, 2.2, 1.88] },
  komori: { n: 'Komori', lat: 39.14, lon: 141.15, reg: 'jp', tz: 9, clim: KLIMA.morioka, pvm: [2.42, 3.12, 4.0, 4.45, 4.52, 3.82, 3.52, 3.76, 3.16, 2.78, 2.26, 2.02] },
  hveragerdi: { n: 'Hveragerði', lat: 64.0, lon: -21.19, reg: 'is', tz: 0, clim: KLIMA.hveragerdi, pvm: [0.12, 0.75, 2.05, 3.35, 4.05, 4.0, 3.85, 3.2, 2.25, 1.15, 0.28, 0.04] },
  reykjavik: { n: 'Reykjavík', lat: 64.13, lon: -21.9, reg: 'is', tz: 0, clim: KLIMA.reykjavik, pvm: [0.13, 0.82, 2.2, 3.55, 4.25, 4.2, 4.05, 3.4, 2.4, 1.25, 0.3, 0.05] },
  akureyri: { n: 'Akureyri', lat: 65.68, lon: -18.1, reg: 'is', tz: 0, clim: KLIMA.akureyri, pvm: [0.05, 0.65, 2.1, 3.6, 4.2, 4.15, 3.75, 3.05, 2.1, 0.95, 0.15, 0.01] },
  lowereast: { n: 'Lower East Side', lat: 40.72, lon: -73.99, reg: 'nyc', tz: -5, clim: KLIMA.centralpark, pvm: [2.6, 3.4, 4.1, 4.5, 4.6, 4.7, 4.6, 4.5, 4.2, 3.5, 2.7, 2.3] }, // pvm geschätzt
  astoria: { n: 'Astoria', lat: 40.77, lon: -73.92, reg: 'nyc', tz: -5, clim: KLIMA.laguardia, pvm: [2.6, 3.4, 4.1, 4.5, 4.6, 4.7, 4.6, 4.5, 4.2, 3.5, 2.7, 2.3] },
  jamaicabay: { n: 'Jamaica Bay', lat: 40.64, lon: -73.83, reg: 'nyc', tz: -5, clim: KLIMA.jfk, pvm: [2.6, 3.4, 4.1, 4.5, 4.6, 4.7, 4.6, 4.5, 4.2, 3.5, 2.7, 2.3] },
  xochimilco: { n: 'Xochimilco', lat: 19.26, lon: -99.1, reg: 'xoc', tz: -6, clim: KLIMA.xochimilco },
  tlacopan: { n: 'Tlacopan', lat: 19.46, lon: -99.19, reg: 'xoc', tz: -6, clim: KLIMA.tlacopan },
  milpaalta: { n: 'Malacachtepec', lat: 19.19, lon: -99.02, reg: 'xoc', tz: -6, clim: KLIMA.milpaalta },
  widou: { n: 'Widou Thiengoly', lat: 15.99, lon: -15.32, reg: 'wid', tz: 0, clim: KLIMA.widou, pvm: [5.3, 5.9, 6.7, 7.1, 7.0, 6.6, 6.3, 6.1, 5.9, 5.8, 5.3, 4.9] },
  linguere: { n: 'Linguère', lat: 15.39, lon: -15.12, reg: 'wid', tz: 0, clim: KLIMA.linguere, pvm: [5.3, 5.9, 6.7, 7.1, 7.0, 6.6, 6.3, 6.1, 5.9, 5.8, 5.3, 4.9] },
  matam: { n: 'Matam', lat: 15.66, lon: -13.26, reg: 'wid', tz: 0, clim: KLIMA.matam, pvm: [5.5, 6.1, 6.9, 7.3, 7.2, 6.8, 6.4, 6.2, 6.0, 5.9, 5.4, 5.1] }
};
// Jeder Standort gehört zu einer Region (R2). Hamburg, Berlin, Köln und Leipzig ziehen um, sobald es Norddeutschland gibt.
Object.values(LOCS).forEach((l) => { l.reg = l.reg || 'sued'; });
// Zwölferlisten stehen als Januar … Dezember; beginnt das Gartenjahr der Region später, werden sie einmal gedreht
Object.values(LOCS).forEach((l) => { const n = ((REGIONS[l.reg] || {}).jahrAb || 1) - 1; if (!n) return; l.pvm = dreh12(l.pvm, n); if (l.clim) l.clim = Object.fromEntries(Object.entries(l.clim).map(([k, a]) => [k, dreh12(a, n)])); });
const locNow = () => LOCS[GARD.loc] || LOCS[REG.loc0];
let LAT = locNow().lat * Math.PI / 180;
// Tag im Kalenderjahr zum Tag im Gartenjahr: die Sonne richtet sich nach dem Datum
const TVOR = MD.slice(0, MVOR).reduce((a, b) => a + b, 0), kalTag = (d) => (d + TVOR - 1) % 365 + 1;
// Sonnenhöchststand in Ortszeit: aus Zeitzone (LOCS.tz, Stunden vor UTC, in Europa mit Sommerzeit) und Länge. Ohne tz gilt 13:20 Uhr wie in Süddeutschland und Ligurien.
const mittag = () => { const L = locNow(); return L.tz == null ? 13 + 20 / 60 : 12 + L.tz - L.lon / 15; };
const SONNV = -(8 + 50 / 60), SONNB = 8 + 25 / 60; // Lichtprobe um den Höchststand (Stunden); weit im Norden und Süden ist der Tag länger
const sonnTag = () => (Math.abs(LAT) > 1.0 ? [-11.75, 11.75] : [SONNV, SONNB]);
const sunAt = (doy, h) => { const dec = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + (MVOR ? kalTag(doy) : doy)) / 365); const Hr = (h - mittag()) * 15 * Math.PI / 180; const el = Math.asin(Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(Hr)); const az = Math.atan2(Math.sin(Hr), Math.cos(Hr) * Math.sin(LAT) - Math.tan(dec) * Math.cos(LAT)) + Math.PI; return { el, az }; };
// Wetterjahr: Beispielwetter aus Klimamittel und Zufall je Jahr und Ort; echte Daten, wenn geladen
const REALWX = HOT.realwx || {};
const genWX = (year, loc) => {
  const L = LOCS[loc] || LOCS.ulm, rw = REALWX[loc + year];
  seed = year * 7 + Object.keys(LOCS).indexOf(loc) * 131 + 1; for (let q = 0; q < 5; q++) rnd();
  const rain = new Float32Array(368), et0 = new Float32Array(368), tmax = new Float32Array(368);
  const dry0 = year === Y0 && loc === 'ulm' ? 188 : 160 + Math.floor(rnd() * 70), dryL = year === Y0 && loc === 'ulm' ? 18 : 8 + Math.floor(rnd() * 14);
  if (year === Y0 && loc === 'ulm') seed = 2026;
  if (L.clim) { const w = wxMonths(L.clim, rnd); if (L.clim.wind) windWetter(w, L.clim.wind, year * 101 + L.lat * 1000 | 0); return realOver(w, rw); } // Standort mit Monatswerten (39-klima.js)
  for (let d = 1; d <= 366; d++) {
    const s = Math.sin(2 * Math.PI * (d - 110) / 365), dry = d >= dry0 && d <= dry0 + dryL, a = rnd(), b2 = rnd(), c2 = rnd();
    rain[d] = !dry && a < 0.36 + 0.06 * s ? -Math.log(1 - b2 * 0.995) * (4.2 + 2.8 * Math.max(0, s)) * L.r : 0;
    tmax[d] = 13 + 11 * s + (dry ? 6 : 0) + (c2 - 0.5) * 5 - (rain[d] > 2 ? 3 : 0) + L.t;
    et0[d] = (0.5 + 3.7 * Math.pow(Math.max(0, Math.sin(2 * Math.PI * (d - 85) / 365)), 1.3)) * (dry ? 1.3 : 1) * (rain[d] > 2 ? 0.7 : 1) * (1 + L.t * 0.04);
  }
  // Nachttemperatur und feuchte Stunden (rF ≥ 90 %) aus einem eigenen Zufallsstrom, damit Regen und Tageshöchstwerte gleich bleiben
  let s2 = (year * 13 + Object.keys(LOCS).indexOf(loc) * 17 + 5) % 2147483646 + 1; const r2 = () => { s2 = (s2 * 48271) % 2147483647; return s2 / 2147483647; };
  const tmin = new Float32Array(368), hum = new Float32Array(368);
  for (let d = 1; d <= 366; d++) {
    const a = r2(), b2 = r2(), c2 = r2(), cloudy = rain[d] >= 1 || rain[d - 1] >= 2;
    tmin[d] = tmax[d] - (cloudy ? 5 + a * 3 : 8 + a * 5) - (d > 95 && d < 145 && !cloudy && b2 < 0.07 ? 6 : 0);
    const late = Math.max(0, Math.sin(2 * Math.PI * (d - 150) / 365)); // Spätsommer: lange, feuchte Nächte
    hum[d] = Math.min(24, rain[d] >= 0.5 ? 3 + c2 * 9 + 3 * late : rain[d - 1] >= 2 ? 3 + c2 * 7 + 3 * late : c2 * 4 + 4 * late * b2);
  }
  return realOver({ rain, et0, tmax, tmin, hum }, rw);
};
// Gemessenes Wetter (Open-Meteo) über das Beispielwetter legen, soweit es reicht
const realOver = (w, rw) => {
  const { rain, et0, tmax, tmin, hum } = w;
  if (rw && w.wind) for (let d = 1; d <= rw.to; d++) w.wind[d] = 0; // gemessene Tage bringen keinen Wind mit
  if (rw) for (let d = 1; d <= 366; d++) { const g = (a) => (a && a[d - 1] != null ? a[d - 1] : null); if (g(rw.rain) != null) rain[d] = g(rw.rain); if (g(rw.tmax) != null) tmax[d] = g(rw.tmax); if (g(rw.et0) != null) et0[d] = g(rw.et0); if (g(rw.tmin) != null) tmin[d] = g(rw.tmin); if (g(rw.hum) != null) hum[d] = g(rw.hum); }
  return Object.assign(w, { real: !!rw, realTo: rw ? rw.to : 0, fcTo: rw && rw.fc ? rw.fc : 0 });
};
let WX = genWX(st0().year, GARD.loc);
function st0() { return Object.assign({ year: Y0 }, HOT.st || {}); }
// Eingriffe: Kompost, Gießen, kranke Blätter entfernen, Schnecken absammeln (je Beet-Kennung, Tag, Jahr)
let ACTS = (HOT.acts || []).slice(), autoWater = HOT.autoWater != null ? HOT.autoWater : true, simVer = 0, SIM = null;
let CARRY = HOT.carry || {}, HIST = HOT.hist || {};
const actsOf = (t, bid, y) => ACTS.filter((e) => e.t === t && (bid == null || e.b === bid) && (e.y || Y0) === y);
const compNeed = (b) => (REG.schlamm ? REG.schlamm.beet : 3) * b.w * b.d; // Liter Kompost oder Schlamm für ein Beet; wie hasAct schon für die Rechnung beim Laden (Spieletest 9, Punkt 135)
const hasAct = (t, b, d) => ACTS.some((e) => e.t === t && e.b === b && e.d === d && (e.y || Y0) === st.year); // steht hier, weil schon die Rechnung beim Laden danach fragt (Spieletest 8, Punkt 131)
const cellKey = (c) => c.b.id + ':' + c.i + ',' + c.j;
// Fruchtfolge: gleiche Familie auf diesem Feld in den letzten Jahren
const rotOf = (c, k, y) => {
  const fam = FAM[k], pz = PAUSE[fam]; if (!pz || !YLD[k]) return [1, ''];
  const h = HIST[cellKey(c)] || [];
  for (let back = 1; back < pz[0]; back++) { const e = h.find((x) => x[0] === y - back); if (e && e[1].split(',').includes(fam)) return [back === 1 ? pz[1] : (1 + pz[1]) / 2, fam + ' stand hier ' + (back === 1 ? 'letztes Jahr' : 'vor ' + back + ' Jahren') + ': ' + pz[2] + ', ' + pz[0] + ' Jahre Pause']; }
  return [1, ''];
};
// Licht: relative Sonnenstunden je Feld und Tag, je Beet zwischengespeichert
const LDAYS = []; for (let d = NSTART < 65 ? 5 : 65; d <= 365; d += 10) LDAYS.push(d);
const sunCache = {};
const sunSamples = (d) => {
  const key = d + '|' + LAT; if (sunCache[key]) return sunCache[key];
  const o = []; const [v, z] = sonnTag(), hm = mittag(); for (let h = hm + v; h <= hm + z + 1e-6; h += 0.5) { const q = sunAt(d, h); if (q.el < 0.09) continue; o.push([-Math.sin(q.az), Math.cos(q.az), Math.sin(q.az) * Math.cos(q.el), Math.sin(q.el), -Math.cos(q.az) * Math.cos(q.el), Math.tan(q.el)]); }
  return (sunCache[key] = o);
};
const HF0 = kat('HF0', { W: 0.18, T: 0.68, P: 0.3, Q: 0.16, L: 0.3, G: 0.24, M: 0.22, R: 0.1, U: 0.68, Y: 0.35, X: 0.4, A: 0.35, H: 0.55, V: 0.25, I: 0.45, c: 0.25, t: 0.15, s: 0.35, m: 0.35, h: 0.3, u: 0.9, j: 0.62, q: 0.75, l: 0.85 });
const sizeAt = (c, d) => { const p = phaseOf(c, d); if (!p) return [0, 0]; const g = SS(p.a, p.m, d), sc = p.s0 + (p.s1 - p.s0) * g; if (ranktHoch(c.b, p)) return [0.5 * sc, 1 + (sc - 1) * 0.25]; /* am Gerüst: schmal und locker */ return [(HF0[p.k] || 0.18) * sc, p.k === 'T' ? 1 + (sc - 1) * 0.5 : sc]; };
// Baumkronen als Kugeln je Lichttag: Mitte, Radius mit Laub (kahl wirft der Baum im Modell keinen Schatten)
let tlC = [-1, null];
const treeLights = () => { if (tlC[0] === treeVer && tlC[1]) return tlC[1]; const by = {}, sig = []; LDAYS.forEach((d) => { by[d] = GARD.trees.map((t) => { const g = treeGeoAt(t, d), r = g.leaf > 0.02 ? g.r * (0.75 + 0.25 * g.leaf) : 0; return [t.x, t.z, g.cy, r]; }).concat(waldKugeln(d)); sig.push(by[d].map((q) => q.map((v) => v.toFixed(2)).join(',')).join(';')); }); tlC = [treeVer, { by, sig: sig.join('|') }]; return tlC[1]; };
const treeAt = (d) => GARD.trees.map((t) => { const g = treeGeoAt(t, d); return [t.x, t.z, g.cy, g.leaf > 0.02 ? g.r * (0.75 + 0.25 * g.leaf) : 0]; }).concat(waldKugeln(d));
const lightCache = {};
// part: { base, near } rechnet nur die Felder in near neu (Editor-Vorschau), der Rest kommt aus base
const bedLight = (b, part) => {
  const TLs = treeLights(), sig = (b.y0 ? 'y' + b.y0 : '') + (part ? 'p' + [...part.near].map((c) => c.k).join('.') + '|' : '') + b.id + '|' + b.x + ',' + b.z + '|' + TLs.sig + '|' + hedgeSig() + '|' + LAT + '|' + b.cells.map((c) => c.plan.map((p) => p.k + (p.v || '') + (ranktHoch(b, p) ? 'k' : '') + p.a + (p.stop || '') + '/' + p.m + '/' + p.e).join(',')).join(';');
  if (lightCache[sig]) return lightCache[sig];
  const n = b.cells.length, bh = b.h, samp = LDAYS.map((d) => {
    const sz = b.cells.map((c) => sizeAt(c, d)), sun = sunSamples(d), sunLen = sun.length, TL = TLs.by[d], HS = shadeAt(st.year, d);
    const tlLen = TL.length, hsLen = HS.length, tall = [];
    for (let o = 0; o < n; o++) if (sz[o][0] >= 0.2) tall.push(o);
    const tallLen = tall.length;
    return b.cells.map((c, q) => {
      if (part && !part.near.has(c)) return null;
      if (!sunLen) return 1;
      const cx0 = c.x, cz0 = c.z; let lit = 0;
      for (let si = 0; si < sunLen; si++) {
        const sp = sun[si], ex = sp[0], ez = sp[1], sx = sp[2], sy = sp[3], sz2 = sp[4], tn = sp[5];
        if (hsLen && hedgeHit(HS, cx0, bh, cz0, sx, sy, sz2)) continue;
        let hit = false;
        for (let u = 0; u < tlLen; u++) { const tr = TL[u], rr = tr[3]; if (rr <= 0) continue; const cx = tr[0] - cx0, cy = tr[2] - bh, cz = tr[1] - cz0, t = cx * sx + cy * sy + cz * sz2; if (t > 0 && cx * cx + cy * cy + cz * cz - t * t < rr * rr) { hit = true; break; } }
        if (hit) continue;
        for (let ti = 0; ti < tallLen; ti++) { const o = tall[ti]; if (o === q) continue; const szo = sz[o], oc = b.cells[o], vx = cx0 - oc.x, vz = cz0 - oc.z, al = vx * ex + vz * ez; if (al <= 0 || al > szo[0] / tn + 0.05) continue; if (Math.abs(vx * ez - vz * ex) < 0.06 + 0.06 * szo[1]) { hit = true; break; } }
        if (!hit) lit++;
      }
      return lit / sunLen;
    });
  });
  const out = b.cells.map((c, q) => { if (part && !part.near.has(c)) return part.base[q]; const a = new Float32Array(368); for (let d = 1; d <= 366; d++) { const f = (d - LDAYS[0]) / 10, i = Math.max(0, Math.min(LDAYS.length - 2, Math.floor(f))), t = cl01(f - i); a[d] = samp[i][q] * (1 - t) + samp[i + 1][q] * t; } return a; });
  const keys = Object.keys(lightCache); if (keys.length > 60) delete lightCache[keys[0]];
  return (lightCache[sig] = out);
};
const lightStress = (k, rl) => (rl >= 0.75 ? 1 : 1 - (LD[k] || 0.6) * (0.75 - rl) / 0.75 * 0.8);
// Entwicklung nach Wärmesumme: Basistemperatur je Kultur, Bezug ist das Normaljahr in Ulm.
// Wärmere Orte und Jahre bringen Reife und Ernte früher, kühle später. Herbstfrost beendet frostempfindliche Kulturen.
const BT = kat('BT', { W: 12, T: 8, b: 9, Q: 8, B: 7, P: 6, M: 6, E: 5, K: 5, R: 5, S: 4, C: 4, Z: 4, L: 4, G: 4, F: 3, U: 10, Y: 9, D: 4, N: 3, J: 4, X: 5, A: 5, H: 4, V: 5, I: 10, c: 4, t: 5, s: 5, m: 5, a: 5, f: 4, e: 11, r: 5, o: 5, d: 4, y: 8, i: 8, n: 4, g: 3, h: 3, u: 6, j: 4, q: 5, l: 9 });
const STORMK = kat('STORMK', { W: 0.5, T: 1, B: 1, Y: 1, Q: 1, U: 1, e: 0.7, y: 0.4, l: 0.6 }); // Kulturen, die ein Sturm knickt: Tomate, Bohne, Zucchini, Kürbis, Gurke
const FROSTK = kat('FROSTK', { W: 1, T: 1, b: 1, Q: 1, B: 1, P: 0.7, M: 0.4, G: 0.3, E: 0.2, U: 1, Y: 1, X: 0.3, D: 0.1, A: 0.1, H: 0.05, V: 0.2, I: 1, a: 0.1, f: 0.15, e: 1, y: 0.9, i: 0.9, d: 0.1, g: 0.05, l: 0.9 });
const age0 = (p, d) => d - p.a;
const EMERGE = kat('EMERGE', { P: 24, B: 9, G: 10, M: 10, D: 5, N: 10, J: 25, X: 14, A: 12, H: 12, V: 12, f: 14, d: 7, y: 10, i: 14, g: 6, l: 10 }); // Tage bis zum Auflaufen: vorher schützt der Boden vor Frost
// Bezug: Tagesmittel im Normaljahr des Modellwetters in Ulm (zwölf Jahre, über drei Wochen geglättet), wie bei den Obstbäumen.
// So reift in Ulm im Mittel alles zum Kalendertermin; andere Orte und Jahre weichen nur um ihren echten Unterschied ab.
let TREF = null;
const tRef = (d) => {
  if (!TREF) {
    const sd = seed, raw = new Float32Array(368); TREF = new Float32Array(368);
    for (let y = 2001; y <= 2012; y++) { const w = genWX(y, 'ulm'); for (let q = 1; q <= 366; q++) raw[q] += (w.tmax[q] + w.tmin[q]) / 24; }
    seed = sd;
    for (let q = 1; q <= 366; q++) { let s = 0, n = 0; for (let r = q - 10; r <= q + 10; r++) if (r >= 1 && r <= 366) { s += raw[r]; n++; } TREF[q] = s / n; }
  }
  return TREF[Math.max(1, Math.min(366, Math.round(d)))];
};
// Grenze zwischen Spät- und Frühfrost (R4): Mitte des wärmsten Abschnitts. Die Kurve (Süddeutschland) behält Tag 190 und 245.
const climNow = () => (LOCS[GARD.loc] || {}).clim;
const frostSplit = () => { const C = climNow(); if (!C) return 190; if (C._split == null) { let b = 1, v = -99; for (let d = 1; d <= 365; d++) { const t = monVal(C.tx, d); if (t > v) { v = t; b = d; } } C._split = b; } return C._split; };
const autumnFrom = () => (climNow() ? frostSplit() + 30 : 245);
// Hitzestress (R4): an Tagen über der Schwelle fallen Blüten ab (Fruchtgemüse) oder die Pflanze schießt und wird bitter
// (Blattgemüse). Schwellen nach Anbauhinweisen der Landesanstalten und der FAO, gerundet. Gilt vorerst nur an Standorten
// mit Monatswerten; Süddeutschland folgt, wenn es auf Monatswerte umzieht (sonst ändert sich der Vergleichsstand).
const HEAT = kat('HEAT', { W: 38, T: 34, U: 35, Y: 35, Q: 35, B: 32, b: 38, S: 29, N: 27, D: 29, K: 30, E: 30, F: 25, C: 32, X: 30, l: 35 });
const heatDmg = (k, p, d) => { const H0 = HEAT[k], H = H0 ? H0 + ((REG.hitzeplus || {})[k] || 0) : 0, tx = WX.tmax[d]; if (!H || tx <= H || !climNow() || d < p.a + 10 || d > (p.e || 366)) return 0; return 0.025 * Math.min(2, (tx - H) / 2); };
const autumnFrost = () => { if (WX._af == null) { WX._af = 367; for (let d = autumnFrom(); d <= 366; d++) if (WX.tmin[d] <= -1) { WX._af = d; break; } } return WX._af; };
// Zu kühl heißt: Es reift nicht (Y2). Verglichen wird die Wärme bis zum Ende der Pflanzung mit der, die dieselbe Kultur in Ulm braucht.
// Wärmeliebende (Basis ab 7 °C: Tomate, Kürbis, Bohne, Mais, Reis …) brauchen sie bis zur Mitte ihrer Ernte: unter 60 % bleibt alles grün, bei 100 % ist
// die Ernte voll. Die übrigen werden nur kleiner: unter 30 % lohnt es sich nicht. Grenzen gesetzt, nicht gemessen. Gilt an Standorten mit Monatswerten.
const WARMLIEB = 7, waermeF = (r, warm) => cl01(warm ? (r - 0.6) / 0.4 : (r - 0.3) / 0.7);
const waermeSoll = (a, z, b) => { let s = 0; for (let d = a; d < Math.min(366, z); d++) s += Math.max(0, tRef(d) - b); return s; };
const waermeIst = (a, z, b, hk) => { let s = 0; for (let d = a; d < Math.min(366, z); d++) s += Math.max(0, (WX.tmax[d] + WX.tmin[d]) / 2 + (hk && d >= hk.von ? hk.gm[d] : 0) - b); return s; };
const reife = (p, hk) => {
  if (hk && hk.th) return 1;
  const b = BT[p.k] || 5, warm = b >= WARMLIEB, dauer = isPerennial(p.k), h = p.hw0; if (dauer && (!h || h[0] > 366)) return 1;
  const a = dauer ? 60 : Math.floor(p.a), soll = waermeSoll(a, dauer ? h[1] : warm ? (h ? (h[0] + h[1]) / 2 : (p.m0 + Math.min(p.e0, p.m0 + 40)) / 2) : p.m0, b);
  return soll > 0 ? waermeF(waermeIst(a, dauer ? h[1] : p.eP, b, hk) / soll, warm) : 1;
};
const pheno = (c) => {
  const hk = c.b.huelle ? hKlima(c.b) : null, hs = hk ? hk.sig : ''; if (!hk) c.b._hk = null; // Klima unter Glas oder Folie (28h-huelle.js)
  const af = hk ? hk.frost : autumnFrost();
  c.plan.forEach((p) => {
    if (isPerennial(p.k) && climNow() && !(p._wx === WX && p._h === hs)) { p.wq = reife(p, hk); p._wx = WX; p._h = hs; }
    if (p.m0 == null || isPerennial(p.k) || (p._wx === WX && p._a === p.a && (p._h || '') === hs)) return;
    if (hk && hk.th) { thReife(p, hk); p.eP = p.e; p.hwP = p.hw ? p.hw.slice() : null; p._wx = WX; p._a = p.a; p._h = hs; return; }
    const b = BT[p.k] || 5, a = p.a;
    const reach = (x0) => { if (x0 >= 366) return 366; let need = 0; for (let d = a; d < x0; d++) need += Math.max(0, tRef(d) - b); if (climNow() && p.sh < 0) need = Math.max(need, waermeSoll(a - p.sh, x0 - p.sh, b)); /* früher gesät als üblich: braucht trotzdem die ganze Wärme, sonst wäre Salat vom Januar nach zwei Wochen reif */ let got = 0, d = a; while (d < 366 && got < need) { got += Math.max(0, (WX.tmax[d] + WX.tmin[d]) / 2 + (hk && d >= hk.von ? hk.gm[d] : 0) - b); d++; } const L = x0 - a, wide = !!climNow(); return Math.round(Math.max(a + (wide ? 0.4 : 0.6) * L, Math.min(wide && b >= WARMLIEB ? 366 : a + (wide ? 2 : 1.6) * L, d, 366))); }; // mit Monatswerten weiter, für heiße und kühle Gegenden (R4)
    p.m = reach(p.m0); const dm2 = p.m - p.m0;
    const lang = hk && HFRUCHT[p.k] ? Math.max(0, -(p.sh || 0)) - Math.min(0, dm2) + HUELLE[hk.k].spaet : 0; // geschützt trägt Fruchtgemüse weiter, auch wenn es früher begonnen hat
    p.e = p.e0 >= 366 ? 366 : Math.min(366, Math.max(p.m + 3, p.e0 + dm2 + lang));
    p.hw = p.hw0 ? [Math.min(366, p.hw0[0] + dm2), Math.min(p.e, p.hw0[1] + dm2 + lang)] : null;
    p.frost = null;
    if ((FROSTK[p.k] || 0) >= 0.5 && p.e > af && a < af) { p.e = Math.max(a + 1, af); p.frost = af; if (p.hw) p.hw[1] = Math.min(p.hw[1], p.e); }
    p.eP = p.e; p.wq = climNow() ? reife(p, hk) : 1; p.hwP = p.hw ? p.hw.slice() : null; p._wx = WX; p._a = p.a; p._h = hs;
  });
  // eine Pflanzung endet spätestens, wenn die nächste beginnt (jedes Mal neu, der Plan kann sich geändert haben)
  c.plan.forEach((p, i) => { if (p.eP == null) return; p.e = p.eP; p.hw = p.hwP ? p.hwP.slice() : null; const nx = c.plan[i + 1]; if (nx && p.e > nx.a && p.stop == null) { p.e = Math.max(p.a + 1, nx.a); if (p.hw) p.hw[1] = Math.min(p.hw[1], p.e); } });
};
// Hauptrechnung. o.dry: nur Ertragsfaktoren zurück; o.bed: nur dieses Beet (Beete sind bis auf die Regentonne unabhängig)
// Blattläuse: Anfälligkeit je Kultur (Schwarze Bohnenlaus, Mehlige Kohlblattlaus, Salatblattlaus …)
const APH = kat('APH', { W: 0.4, B: 1, K: 0.8, S: 0.7, E: 0.5, Q: 0.4, P: 0.4, T: 0.3, b: 0.3, F: 0.2, U: 0.4, Y: 0.3, N: 0.5, D: 0.2, J: 0.4, X: 0.3, A: 0.4, H: 0.6, V: 0.3, I: 0.5, c: 0.05, t: 0, s: 0.05, m: 0.2, l: 0.3 });
// Blüten für Nützlinge (Schwebfliegen, Marienkäfer, Florfliegen): Ringelblume, Phacelia, blühendes Basilikum
const BLUMEN = kat('BLUMEN', { X: 1 }); // blühen im Fenster BLOOMW und locken Nützlinge und Bestäuber an
const insectary = (p, d) => (PERBL[p.k] && d >= PERBL[p.k][0] && d < PERBL[p.k][1]) || (BLUMEN[p.k] && bloomX(p, d)) || (p.k === 'M' && d > p.a + 40) || (p.k === 'G' && d > p.m - 12) || (p.k === 'b' && d > p.m - 5);
// ---------- Tiere mit Wirkung ----------
// Nachbarskatze: Besuche aus einem eigenen Zufallsstrom je Jahr und Ort (wie das Wetter, unabhängig von Spiel und Ansicht),
// an trockenen Tagen, im Sommerhalbjahr öfter. Offene, lockere Erde lädt zum Scharren ein: frisch gesäte Felder
// und abgeerntete Felder ohne Mulch. Zweige zwischen den Reihen halten sie fern. Wo sie scharrt, bleibt ein Haufen liegen.
const catDays = () => {
  const rev = ownCats().length ? PETCATREV : 1; // eigene Katze: Revier (41-schaeden.js)
  if (WX._cat && WX._cat.rev === rev) return WX._cat;
  let s = (st.year * 31 + Object.keys(LOCS).indexOf(GARD.loc) * 7 + 3) % 2147483646 + 1; const r = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  const v = new Uint8Array(368), dig = new Float32Array(368), pick = new Float32Array(368), S = SEAS();
  for (let d = 1; d <= 366; d++) { const a = r(), b = r(), c = r(); v[d] = GIBT.katzen && WX.rain[d] < 1 && a < (d > S.katzeVon && d < S.katzeBis ? 0.3 : 0.12) * rev ? 1 : 0; dig[d] = b; pick[d] = c; }
  return (WX._cat = { v, dig, pick, rev });
};
const CATSEED = 18; // so lange ist eine Saat lockere Erde
const catSpot = (c, d) => { if (c.b.twigs || hDicht(c.b, d) || !bedKann(c.b, 'twigs')) return 0; const p = phaseOf(c, d); if (!p) return c.mulch || c.plan.some((q) => q.a > d && q.a <= d + 2) ? 0 : 1; return SOWN[p.k] && d - p.a < CATSEED ? 3 : 0; };
// Liste der Stellen, an denen die Katze gescharrt hat: { d, k (Feld), b (Beet-Kennung) }
const catDigs = () => {
  const cd = catDays(), out = [], shoo = new Set(actsOf('shoo', 'cat', st.year).map((e) => e.d));
  for (let d = seas('katzeGrabVon'); d <= seas('katzeBis'); d++) {
    // wer kommt, wie gern sie scharrt; mit Hund im Garten seltener; verscheucht (Eingriff „shoo“) an diesem Tag gar nicht
    if (!cd.v[d] || cd.dig[d] > 0.25 * catWho(d).dig * (dogOn() ? DOGCAT : 1) || WX.tmax[d] < 6 || shoo.has(d)) continue;
    let sum = 0; const cand = []; cells.forEach((c) => { const w = catSpot(c, d); if (w) { cand.push([c, w]); sum += w; } });
    if (!sum) continue;
    let x = cd.pick[d] * sum; const hit = cand.find(([, w]) => (x -= w) < 0) || cand[cand.length - 1];
    out.push({ d, k: hit[0].k, b: hit[0].b.id, who: catWho(d).id });
  }
  return out.concat(ownCatDigs());
};
// Haufen liegen, bis man sie wegräumt (Eingriff „poop“ am Beet), höchstens zwei Wochen
const catPoops = (d) => (SIM && SIM.cat ? SIM.cat.filter((e) => !e.own && e.d <= d && d - e.d < 14 && !actsOf('poop', e.b, st.year).some((a) => a.d >= e.d && a.d <= d)) : []);
// Meisen im Nistkasten: ab dem Jahr, in dem sie einziehen (aufgehängt bis Mitte April: dieses Jahr), füttern sie
// von April bis Anfang Juli ihre Jungen, unter anderem mit Blattläusen und Raupen.
const titsOn = () => !!GARD.nest && st.year >= GARD.nest;
// Bestäubung: Kürbis und Erdbeere brauchen Insekten. Hummeln fliegen ab etwa 8 °C, Honigbienen ab gut 12 °C,
// bei Regen kaum. Blühpflanzen im Garten (Ringelblume, Phacelia, Basilikum) locken mehr Bestäuber an.
// Gurke und Zucchini: Freilandsorten brauchen meist Insekten (parthenokarpe Sorten nicht), daher etwas weniger als beim Kürbis.
const POLL = kat('POLL', { W: 0.35, Q: 0.4, R: 0.2, U: 0.25, Y: 0.35, j: 0.3, q: 0.25 }); // Anteil des Ertrags, der an der Bestäubung hängt
// Blütezeit nach Entwicklung (Tag der Vorlage): Kürbis, Gurke, Zucchini, Dill
const BLOOMW = kat('BLOOMW', { Q: [185, 238], W: [180, 225], U: [172, 250], Y: [168, 262], X: [185, 225], j: [102, 122], q: [138, 162] });
const bloomX = (p, d) => { const w = BLOOMW[p.k]; if (!w) return false; const x = devDay(p, d); return x >= w[0] && x < w[1]; };
const pollWin = (p, d) => (BLOOMW[p.k] && p.k !== 'X' ? bloomX(p, d) : p.k === 'R' ? d >= seas('erdbBlueteVon') && d < seas('erdbBlueteBis') : false);
const blooms = (c, d) => { const p = phaseOf(c, d); if (!p) return false; const x = devDay(p, d); return (p.k === 'M' && d > p.a + 40) || (p.k === 'G' && d > p.m - 12) || (BLOOMW[p.k] && bloomX(p, d)) || (p.k === 'R' && x >= seas('erdbBlueteVon') && x < seas('erdbBlueteBis')) || (p.k === 'b' && d > p.m - 5) || (p.k === 'T' && x > 150 && x < 245) || (p.k === 'B' && x > 165 && x < 200) || (p.k === 'P' && x >= 165 && x < 194) || (PERBL[p.k] && d >= PERBL[p.k][0] && d < PERBL[p.k][1]) || (p.k === 'H' && x > 150 && x < 172) || (p.k === 'I' && x > 185 && x < 250); };
const flyDay = (d) => (WX.rain[d] >= 4 ? 0.15 : cl01((WX.tmax[d] - 8) / 8));
// ---------- Komposthaufen ----------
// Liter Erntereste je Pflanze, Küchenabfälle (~220 l im Jahr), Herbstlaub vom Apfelbaum. Rotte je nach Temperatur (Q10 = 2),
// bei 10 °C etwa 0,5 % am Tag: aus Frischmaterial wird nach 6–12 Monaten reifer Kompost mit halbem Volumen.
const RES = kat('RES', { W: 4, T: 8, Q: 10, P: 2, B: 2, K: 1.5, E: 1, S: 0.8, C: 0.5, Z: 0.3, M: 2, b: 0.5, F: 0.2, L: 0.5, U: 4, Y: 6, D: 0.3, N: 0.5, J: 0.5, X: 0.5, A: 1.5, H: 1, V: 0.8, I: 2, c: 0.2, t: 0.1, s: 0.3, m: 0.4, l: 3 });
// Sickerwasser der oberen Terrasse, je Zielbeet gesammelt (Millimeter mal Feld), am Ende des Tages verteilt
const sickB = new Map(); let sickN = 0; const sickern = (zu, ex) => { const s = ex * SICKER / zu.length; zu.forEach((b) => sickB.set(b, (sickB.get(b) || 0) + s)); sickN++; };
const simDayCells = (S, d, etTag, wet, sp, polA, NW) => {
  const { list, n, dry, W, N, sev, dmg, vs, vw, wcArr, ckArr, NB, ltArr, bixArr, warmArr, hasSlugBed, phaseAt, pMeta, pa, ukGeh, uV, ns, nst, ws, wst, ls, hs, sd, vig, SE, frostLim, hasClim, gmUntil, fleeceOn, tieOn, slugOff, apN, wat, dugDay, ddugDay, bdugDay, dmarkDay, nwDmgDay, heute } = S;
  const dugD = dugDay[d], ddugD = ddugDay[d], bdugD = bdugDay[d], dmarkD = dmarkDay[d], nwDmgD = nwDmgDay[d];
  const hasStorm = !!(WX.storm && WX.storm[d] && !WX.storm[d - 1]);
  const hasUk = d >= uV;
  const kfOn = d >= SE.krautfaeuleVon;
  const frOn = d < frostLim;
  const pondSl = pondSlug(d), mothL = mothLoss(d), hogProt = st.hedgehog ? 0.3 : 0, wk = wildKraft(st.year, d);
  const windOn = !!WX.wind;
  for (let q = 0; q < n; q++) {
    const c = list[q], b = c.b, cap = wcArr[q], pi = phaseAt[q][d];
    const hk = b._hk, KT = hk && hk.th ? hk : null;
    const et0 = KT ? KT.et[d] : (b.y0 > 0 ? etTag * HANGET : etTag) * (b._hd ? (b._hs ? 0.8 : 0.65) : windOn ? windF(b, d) : 1);
    const mu = c.mulch || gmUntil[b.id] >= d;
    if (KT && KT.rinne) thRinneTag(b, d, heute, W, N, q, cap);
    if (pi < 0) {
      if (hasUk) ukGeh(q, b, d, 0, mu);
      const ev = et0 * (mu ? 0.15 : 0.35) * Math.min(1, W[q] / (0.5 * cap));
      W[q] = Math.max(0, W[q] - ev);
      sev[q] = 0;
      continue;
    }
    const M = pMeta[q][pi], p = M.p, k = M.k, a = M.a, m = M.m;
    const g = SS(a, m, d), uw = hasUk ? ukGeh(q, b, d, g, mu) : 0;
    if (d === a) { dmg[q] = 0; sev[q] = 0; vs[q] = 0; vw[q] = 0; }
    const sw = Math.min(1, W[q] / (0.45 * cap)), kc = M.kc0 + M.kcS * g;
    W[q] = Math.max(0, W[q] - et0 * kc * Math.max(0.2, sw) * (mu ? 0.85 : 1));
    const tot = M.tot, gr = SS(a, m, d + 1) - g, dd = tot * gr + (d >= m ? tot * 0.002 : 0);
    let sN = 1;
    if (dd > 0) {
      const spr = M.spr, nbq = NB[q], nbLen = nbq.length;
      let capN = N[q];
      for (let t = 0; t < nbLen; t++) capN += spr / nbq[t][1] * N[nbq[t][0]];
      const take = Math.min(dd, capN * 0.06 * (0.5 + 0.5 * sw));
      if (capN > 0) {
        N[q] -= take * N[q] / capN;
        for (let t = 0; t < nbLen; t++) { const r = nbq[t][0]; N[r] -= take * spr / nbq[t][1] * N[r] / capN; }
      }
      sN = M.isLeg ? 1 : take / dd;
    }
    const rl = ltArr[q][d] * (b._hd ? 0.9 : 1);
    const sL = lightStress(k, rl) * (1 - UK.licht * uw * (1 - g)) * (KT ? thGuete(KT, k, d) : 1);
    if (M.isTP && kfOn) {
      const kpe = b._kp * (b._hd ? (b._hs ? 0.25 : 0.6) : M.isT && b.roof ? 0.25 : 1), dach = b._hd || (M.isT && b.roof), vb = M.vb;
      if (sev[q] === 0) {
        let hit = kpe > 1.7 / M.vbSq;
        if (!hit) { const lim = 0.15 / vb, nbq = NB[q]; for (let t = 0; t < nbq.length; t++) if (sev[nbq[t][0]] > lim) { hit = true; break; } }
        if (hit) sev[q] = 0.02;
      }
      if (sev[q] > 0) {
        sev[q] = Math.min(0.9, sev[q] * (1 + vb * (wet ? (dach ? 0.025 : 0.07) : b._spr && !dach ? SPRSEV : 0.004)));
        if (b._lf && M.isT) sev[q] *= 0.5;
      }
    }
    const age = d - a;
    if (frOn && M.frostK > 0 && age >= M.emerge) {
      const tn = (b._hs >= 0 ? hk.tn[d] : WX.tmin[d]) + warmArr[q] + (fleeceOn[b.id] != null && d - fleeceOn[b.id] < 5 ? 2.5 : 0);
      if (tn < 0) dmg[q] = Math.min(1, dmg[q] + M.frostK * Math.min(1, -tn / 2.5) * (age < 45 ? 1 : 0.4));
    }
    if (hasClim) dmg[q] = Math.min(1, dmg[q] + heatDmg(k, p, d));
    if (b._hd) dmg[q] = Math.min(1, dmg[q] + hHitze(hk, k, p, d));
    if (hasStorm && !b._hd && M.stormK > 0 && age >= 14) {
      dmg[q] = Math.min(1, dmg[q] + (0.15 + 0.2 * Math.min(1, age / 70)) * (tieOn[b.id] != null && d - tieOn[b.id] < 5 ? 0.2 : 1) * (1 - 0.4 * M.rkW));
    }
    if (age >= 0 && age < 28 && M.slugK > 0 && hasSlugBed[bixArr[q]]) {
      const prot = Math.max(b.collar ? 0.8 : 0, slugOff[b.id] != null && d - slugOff[b.id] < 6 ? 0.65 : 0, hogProt);
      dmg[q] = Math.min(1, dmg[q] + 0.012 * sp * (b._hd ? 0.4 : 1) * M.slugMul * (1 - prot) * (1 - pondSl) * (1 - WILDK.schnecke * wk) * (gmUntil[b.id] >= d ? 1.3 : 1) * (NW ? NW.slug(b, d) : 1));
    }
    if (dugD && M.isSown && age < CATSEED && dugD.has(ckArr[q])) dmg[q] = Math.min(1, dmg[q] + 0.3);
    if (ddugD && ddugD.has(ckArr[q])) dmg[q] = Math.min(1, dmg[q] + 0.4);
    if (bdugD) { const bv = bdugD.get(ckArr[q]); if (bv) dmg[q] = Math.min(1, dmg[q] + bv); }
    if (nwDmgD && !b._hd) { const nv = nwDmgD.get(ckArr[q]); if (nv) dmg[q] = Math.min(1, dmg[q] + nv); }
    if (dmarkD) {
      const mk1 = dmarkD.get(ckArr[q]);
      if (mk1) {
        const rin = (WX.rain[d] >= 5 || WX.rain[Math.min(366, d + 1)] >= 5) ? 'Regen' : (wat[d] || []).concat(wat[d + 1] || []).some((e) => e.b === b.id) ? 'abgespült' : '';
        mk1.rin = rin;
        if (!rin) dmg[q] = Math.min(1, dmg[q] + 0.12);
      }
    }
    if (!dry) { nst[q][d] = sN; wst[q][d] = sw; ls[q][d] = sL; hs[q][d] = sev[q]; sd[q][d] = dmg[q]; }
    const A = pa[q][pi];
    if (d < m + 10) {
      const w = gr + 0.002;
      if (M.aph > 0) A.ap = (A.ap || 0) + w * M.aph * apN[bixArr[q]];
      A.w += w; A.s += w * sN * sw; A.sn += w * sN; A.sw += w * sw; A.l += w * sL; A.lw += w;
      vs[q] += w * sN * sw * sL; vw[q] += w;
    }
    if (KT && pollAnteil(b, k)) { if (pollGlasWin(p, d)) { A.pw = (A.pw || 0) + 1; A.po = (A.po || 0) + thPoll(b, d, heute); } }
    else if (M.poll && pollWin(p, d)) { A.pw = (A.pw || 0) + 1; A.po = (A.po || 0) + (1 - Math.exp(-3 * polA * (b._hd ? (b._hs ? 0.8 : 0.15) : 1))) * (1 - NIGHTP * mothL); }
    if (d >= M.h0 && d <= M.h1) { A.h += 1 - (M.isP ? 0.45 : 0.85) * sev[q]; A.hw++; }
    A.est = 1 - 0.9 * dmg[q];
    if (!dry) vig[q][d] = vw[q] > 0 ? (vs[q] / vw[q]) * (1 - 0.6 * dmg[q]) : 1;
  }
};
const runSim = (o) => { try { return rechneJahr(o); } finally { hMerk = null; } };
const rechneJahr = (o) => {
  o = o || {};
  TANK = tankKap(); BEDS.forEach(formFelder);
  treesRun();
  POWER = powerSim();
  (o.bed != null ? BEDS[o.bed].cells : cells).forEach(pheno); hMerk = new Map();
  const y = st.year, list = o.bed != null ? BEDS[o.bed].cells : cells, beds = o.bed != null ? [BEDS[o.bed]] : BEDS, dry = !!o.dry, n = list.length, idx = new Map(list.map((c, q) => [c, q]));
  const VK = new Set(); list.forEach((c) => c.plan.forEach((p) => { if (vorkOk(p)) VK.add(p); })); // Jungpflanzen unter der Lampe gezogen
  const NB = list.map((c) => c.nb.map(([oc, di]) => [idx.get(oc), di]).filter((r) => r[0] != null)), NB1 = NB.map((a) => a.filter((r) => r[1] < 1.2).map((r) => r[0]));
  // Reststickstoff aus dem Vorjahr: ein Teil geht über den Winter mit dem Sickerwasser verloren. Mit Laub oder Kompost
  // abgedeckte leere Felder halten etwa ein Drittel mehr davon (weniger Auswaschung, Bodenleben bleibt aktiv; Größenordnung).
  const N = new Float64Array(n), W = new Float64Array(n), W2 = new Float64Array(n);
  const pool = new Float32Array(n), sev = new Float32Array(n), dmg = new Float32Array(n);
  const wcArr = new Float64Array(n), minrArr = new Float64Array(n), frArr = new Float64Array(n), mulchArr = new Uint8Array(n), ckArr = new Int32Array(n);
  for (let q = 0; q < n; q++) {
    const c = list[q], cv = CARRY[cellKey(c)];
    N[q] = cv != null && cv[0] === y - 1 ? 0.55 * c.b.n0 + (cv[2] ? 0.6 : 0.45) * cv[1] : c.b.n0;
    W[q] = c.wc * 0.8;
    wcArr[q] = c.wc;
    minrArr[q] = c.b.minr + c.fn;
    frArr[q] = c.fr;
    mulchArr[q] = c.mulch ? 1 : 0;
    ckArr[q] = c.k;
  }
  const TRT = list.map((c) => treeRootsOf(c)), twat = {}; // Baumwurzeln je Feld; Gießen der Bäume aus Tonne und Leitung
  TACTS.forEach((e) => { if (e.t === 'waterT' && e.y === y) twat[e.d] = (twat[e.d] || 0) + 100; });
  ACTS.forEach((e) => { if (e.t === 'kwasser' && (e.y || Y0) === y) twat[e.d] = (twat[e.d] || 0) + KP.wasserL; });
  const LT = new Map(); beds.forEach((b) => bedLight(b, o.lightPart && o.lightPart.b === b ? o.lightPart : null).forEach((a, q) => LT.set(b.cells[q], a)));
  const ltArr = list.map((c) => LT.get(c));
  const bedById = new Map(BEDS.map((b) => [b.id, b]));
  const phaseAt = new Array(n), endByDay = new Array(368), pMeta = new Array(n);
  for (let q = 0; q < n; q++) {
    const arr = new Int16Array(368); arr.fill(-1);
    const c = list[q], plan = c.plan, cb = c.b, meta = new Array(plan.length);
    for (let pi = 0; pi < plan.length; pi++) {
      const p = plan[pi], k = p.k, e = endOf(p), hw0 = p.hw;
      const a0 = p.a < NSTART ? NSTART : Math.ceil(p.a), e1 = e > 367 ? 367 : e;
      for (let dd = a0; dd < e1; dd++) if (arr[dd] === -1) arr[dd] = pi;
      if (e >= NSTART && e <= 366 && e === Math.floor(e)) {
        const eb = endByDay[e] || (endByDay[e] = []);
        eb.push([q, k]);
      }
      meta[pi] = {
        p, k, a: p.a, m: p.m, h0: hw0 ? hw0[0] : p.m, h1: hw0 ? hw0[1] : p.e,
        kc0: k === 'R' ? 0.2 : 0.3,
        kcS: (KC[k] || 0.9) * abOf(p, 'w') - 0.3,
        tot: (NUP[k] || 80) / 10 * (1 - (NFIX[k] || 0)) * abOf(p, 'n'),
        spr: SPREAD[k] != null ? SPREAD[k] : 0.12,
        isLeg: !!LEGUM[k],
        isTP: k === 'T' || k === 'P',
        isT: k === 'T',
        isP: k === 'P',
        aph: APH[k] || 0,
        frostK: FROSTK[k] || 0,
        emerge: EMERGE[k] || 0,
        stormK: STORMK[k] || 0,
        slugK: SLUG[k] || 0,
        slugMul: SLUG[k] ? SLUG[k] * abOf(p, 'kr') * (VK.has(p) ? 0.7 : 1) : 0,
        isSown: !!SOWN[k],
        poll: !!POLL[k],
        vb: p.vb || 1,
        vbSq: Math.sqrt(p.vb || 1),
        rkW: rankW(cb, p),
      };
    }
    phaseAt[q] = arr;
    pMeta[q] = meta;
  }
  const pa = list.map((c) => c.plan.map((p) => { const v = p.vor ? Math.min(1, p.vor / thDauer(p).m) : 0; return { w: v, s: v * (p.vq || 1), sn: v, sw: v, l: v, lw: v, h: 0, hw: 0, rot: rotOf(c, p.k, y)[0] }; })), heute = Math.floor(st.day); // vor: aus dem Vorjahr weitergewachsen
  const vs = new Float32Array(n), vw = new Float32Array(n);
  let ns, nst, ws, wst, ls, hs, sd, vig, tankA, capA, tapA, fromA, kpA, spA;
  const F = () => list.map(() => new Float32Array(368)), F1 = () => list.map(() => new Float32Array(368).fill(1));
  if (!dry) { ns = F(); nst = F1(); ws = F(); wst = F1(); ls = F1(); hs = F(); sd = F(); vig = F1(); tankA = new Float32Array(368); capA = new Float32Array(368); tapA = new Float32Array(368); fromA = new Float32Array(368); kpA = new Float32Array(368); spA = new Float32Array(368); }
  const cmp = {}, gml = {}, gmUntil = {}, wat = {}, leaf = {}, slug = {}, flc = {}, spr = {}, tie = {}, jaet = {}, jau = {}, wum = {};
  ACTS.forEach((e) => { if ((e.y || Y0) !== y || HEAPACT.includes(e.t) || KANACT.includes(e.t) || (NUTZACT.includes(e.t) && e.t !== 'nputz') || e.t === 'poop' || e.t === 'ppflege' || e.t === 'grass' || e.t === 'shoo' || e.t === 'rinse' || e.t === 'fishfeed' || e.t === 'hedgecut' || e.t === 'bathfill' || e.t === 'hydrant' || HACTS.includes(e.t) || THACTS.includes(e.t) || e.t === 'rute' || WINTER_ACTS.includes(e.t)) return; const m = e.t === 'jauche' ? jau : e.t === 'wurm' ? wum : e.t === 'gmulch' ? gml : e.t === 'comp' ? cmp : e.t === 'water' ? wat : e.t === 'leaf' ? leaf : e.t === 'fleece' ? flc : e.t === 'tie' ? tie : e.t === 'spray' ? spr : e.t === 'weed' || e.t === 'nputz' ? jaet : slug; (m[e.d] = m[e.d] || []).push(e); });
  const fleeceOn = {}, tieOn = {};
  // Regentonne im Winter: geleert (Fallrohr umgelegt) bleibt sie bis Jahresende leer. Steht sie in einer strengen Frostnacht
  // (unter −7 °C) noch mehr als halb voll, friert sie auf und reißt; gerissen hält sie nur noch 40 %, bis sie geflickt ist.
  // Ein Riss aus dem Vorjahr (GARD.crack) gilt ab Jahresbeginn.
  const tEmpty = Math.min(999, ...actsOf('empty', 'tonne', y).map((e) => e.d)), mends = actsOf('mend', 'tonne', y).map((e) => e.d);
  let crackD = GARD.crack != null && GARD.crack < y ? 0 : 999, crackNew = null;
  const capAt = (d) => (crackD <= d && !mends.some((m) => m >= crackD && m <= d) ? TANK - 0.6 * TANK1 : TANK); // gerissen hält eine Tonne nur noch 40 %
  const offenM = tankMass().offen || 0, dunstM = tankMass().dunst; // offener Speicher: Regen fällt direkt hinein, die Wasserfläche verdunstet mit der Referenzverdunstung
  let tank = Math.min(160, capAt(NSTART)), tapSum = 0, fromSum = 0, kp = 0, sp = 0;
  const BQ = beckenQ(), BK = BQ && BQ.becken, beckA = new Float32Array(368); let beck = 0;
  const noTap = typeof regCan !== 'undefined' && !regCan('tap') && !kanalQ();
  const vU = schlammAn() ? schlammJahr(y).v : null, cU = vU && list.map((c) => amKanal(c.b) && bedKann(c.b, 'water') && !c.b.y0); // Wasser von unten (28zb-schlamm.js)
  const regRoof = typeof REG !== 'undefined' && REG && Number.isFinite(REG.roofCatch) ? REG.roofCatch : null;
  const hydT = hydTage(y); // Hydrant: füllt die Fässer (28t-nachbarn.js)
  const useTank = noTap || !hoseTap(), sprK = waterEff('sprenkler'), dripK = waterEff('tropf'); // mit Wasserhahn nimmt der Schlauch Leitungswasser (46-strom.js)
  const give = (b, mm) => {
    let need = 0; b.cells.forEach((c) => { if (idx.get(c) != null) need += mm * CELLA; });
    if (noTap) {
      const ft = Math.min(tank, need), f = need > 0 ? ft / need : 0;
      tank -= ft; fromSum += ft;
      b.cells.forEach((c) => { const q = idx.get(c); if (q != null) W[q] += mm * f; });
      return;
    }
    let add = 0; b.cells.forEach((c) => { const q = idx.get(c); if (q == null) return; W[q] += mm; add += mm * CELLA; }); const ft = useTank ? Math.min(tank, add) : 0; tank -= ft; fromSum += ft; tapSum += add - ft;
  };
  const hosts = beds.map((b) => [b.cells.some((c) => c.plan.some((p) => p.k === 'T')), b.cells.some((c) => c.plan.some((p) => p.k === 'P'))]);
  const slugOff = {}, digs = catDigs(), ddigs = dogDigs(), tits = titsOn();
  const NW = nutzWirk(); // Nutztiere (28n-nutztiere.js), ohne Tiere null
  const boars = boarVisits();
  const dugDay = new Array(368), ddugDay = new Array(368), bdugDay = new Array(368), dmarkDay = new Array(368), nwDmgDay = new Array(368);
  for (let i = 0; i < digs.length; i++) { const e = digs[i], d = e.d; if (d >= 0 && d < 368) (dugDay[d] || (dugDay[d] = new Set())).add(e.k); }
  for (let i = 0; i < ddigs.length; i++) { const e = ddigs[i], d = e.d; if (d >= 0 && d < 368) (ddugDay[d] || (ddugDay[d] = new Set())).add(e.k); }
  for (let i = 0; i < boars.length; i++) { const dg = boars[i].dig; for (let j = 0; j < dg.length; j++) { const e = dg[j], d = e.d; if (d >= 0 && d < 368) (bdugDay[d] || (bdugDay[d] = new Map())).set(e.k, e.s); } }
  const dmarks = dogMarks();
  for (let i = 0; i < dmarks.length; i++) { const e = dmarks[i], d = e.d; if (d >= 0 && d < 368) (dmarkDay[d] || (dmarkDay[d] = new Map())).set(e.k, e); }
  if (NW && NW.dmg.size) NW.dmg.forEach((val, key) => { const bar = key.indexOf('|'); const ck = +key.slice(0, bar), d = +key.slice(bar + 1); if (d >= 0 && d < 368) (nwDmgDay[d] || (nwDmgDay[d] = new Map())).set(ck, val); });
  const warm = new Map(BEDS.map((b) => [b, mauerWarm(b)])), sickZu = new Map(beds.map((b) => [b, sickerZiel(b)])); // Terrassen (29-gelaende.js)
  const bix = new Map(beds.map((b, i) => [b, i])), apN = beds.map(() => 0), ldN = beds.map(() => (totHecke() ? 0.03 : 0.02)), apS = beds.map(() => new Float32Array(368)), ldS = beds.map(() => new Float32Array(368));
  const bixArr = new Int32Array(n), warmArr = new Float64Array(n);
  for (let q = 0; q < n; q++) { bixArr[q] = bix.get(list[q].b); warmArr[q] = warm.get(list[q].b); }
  const bedCellsIdx = beds.map((b) => { const a = []; for (let i = 0; i < b.cells.length; i++) { const q = idx.get(b.cells[i]); if (q != null) a.push(q); } return a; });
  const isAllCells = list === cells;
  const sprB = beds.map(() => new Uint8Array(368)); // Tage, an denen der Sprenkler im Beet gelaufen ist (Bild: sprTick in 85i-bauen.js)
  const SE = SEAS(); // Jahreszeiten des Standorts (R5)
  const frostLim = frostSplit();
  const hasClim = !!climNow();
  const hasSlugBed = new Uint8Array(beds.length);
  for (let bi = 0; bi < beds.length; bi++) hasSlugBed[bi] = bedKann(beds[bi], 'slug') ? 1 : 0;
  let polA = 0;
  // Unkraut (28c-unkraut.js): Bewuchs je Feld; wirkt nur an gelebten Tagen
  const uV = ukVon(y), uB = ukBis(y), uk = new Float32Array(n), us = dry ? null : list.map(() => new Float32Array(368));
  const ukGeh = (q, b, d, g, mu) => {
    uk[q] = b._jt ? UK.neu : uk[q] ? ukTag(uk[q], b, d, W[q], g, mu) : UK.neu; if (us) us[q][d] = uk[q];
    if (d > uB) return 0;
    const u = uk[q] - UK.neu; if (u <= 0) return 0; W[q] = Math.max(0, W[q] - WX.et0[d] * UK.wasser * u * Math.min(1, W[q] / (0.5 * b.wc))); N[q] -= N[q] * UK.stick * u; return u;
  };
  const S = { list, n, dry, W, N, pool, sev, dmg, vs, vw, wcArr, ckArr, NB, ltArr, bixArr, warmArr, hasSlugBed, phaseAt, pMeta, pa, ukGeh, uV, ns, nst, ws, wst, ls, hs, sd, vig, SE, frostLim, hasClim, gmUntil, fleeceOn, tieOn, slugOff, apN, wat, dugDay, ddugDay, bdugDay, dmarkDay, nwDmgDay, heute };
  for (let d = NSTART; d <= 366; d++) {
    if (d < SE.insektVon || d > SE.insektBis) polA = 0.6 * flyDay(d) * (NW && NW.po ? NW.po(d) : 1) * rasenBluete(d) * (1 + WILDK.biene * wildKraft(y, d));
    const tf = Math.max(0, Math.sin(2 * Math.PI * (d - 100) / 365)), rain = WX.rain[d], et0 = WX.et0[d], etTag = et0, tx = WX.tmax[d];
    // Krautfäule nach Hutton: Nacht ≥ 10 °C und ≥ 6 Stunden mit rF ≥ 90 %; zwei solche Tage hintereinander = Infektionsgefahr
    const tn = WX.tmin[d], hutton = tn >= 10 && WX.hum[d] >= 6, wet = WX.hum[d] >= 6 && tn >= 8 && tx <= 30;
    kp = kp * 0.5 + (hutton && d >= SE.huttonVon ? 1 : 0); sp = sp * 0.85 + (rain >= 2 && tx < 27 && d >= SE.schneckenNassVon && d <= SE.schneckenNassBis ? 1 : 0);
    if (offenM && d < tEmpty) tank = Math.max(0, tank + (dunstM == null ? (rain - et0) * offenM : rain * offenM - et0 * dunstM));
    { const zu = rain * (regRoof != null ? roofCatch() * regRoof : roofCatch()), voll = capAt(d);
      if (BK && d < tEmpty) { beck = Math.max(0, Math.min(BK.kap, beck + (rain - et0) * BK.offen + Math.max(0, tank + zu - voll))); }
      if (d >= tEmpty) tank = 0; else tank = hydT && hydT.has(d) ? voll : Math.min(voll, tank + zu);
      if (BK && d < tEmpty) { const ab = Math.min(beck, voll - tank); beck -= ab; tank += ab; } }
    if (crackD === 999 && !GEL.innen && d >= SE.frostTonneVon && d < tEmpty && tn <= -7 && tank > 0.5 * TANK) { crackD = crackNew = d; tank = Math.min(tank, capAt(d)); }
    if (wum[d]) wum[d].forEach((e) => { const b = bedById.get(e.b); if (b) b.cells.forEach((c) => { const q = idx.get(c); if (q != null) { pool[q] += WURM.pool; N[q] += WURM.stick; } }); }); // Wurmhumus (28d-kompost.js)
    if (cmp[d]) cmp[d].forEach((e) => { const b = bedById.get(e.b); if (b) b.cells.forEach((c) => { const q = idx.get(c); if (q != null) pool[q] += 6; }); });
    // Grasschnitt als Mulch: frisch etwa 0,5 % N; eine dünne Schicht (2–3 cm) hält etwa vier Wochen, bremst die Verdunstung wie Stroh
    // und gibt Stickstoff ab (ein Drittel einer Kompostgabe je Feld). Dicke Schichten faulen, daher höchstens 2 l je Feld.
    if (gml[d]) gml[d].forEach((e) => { const b = bedById.get(e.b); if (!b) return; gmUntil[b.id] = d + 28; const per = Math.min(2, (e.l || 10) / Math.max(1, b.cells.length)); b.cells.forEach((c) => { const q = idx.get(c); if (q != null) pool[q] += per; }); });
    if (slug[d]) slug[d].forEach((e) => { slugOff[e.b] = d; });
    if (flc[d]) flc[d].forEach((e) => { fleeceOn[e.b] = d; });
    if (tie[d]) tie[d].forEach((e) => { tieOn[e.b] = d; });
    for (let bi = 0; bi < beds.length; bi++) { const b = beds[bi], K = b._hk; b._hs = K && d >= K.von ? K.s[d] : -1; b._hd = b._hs === 0 || b._hs === 1; } // _hs: 0 zu, 1 gelüftet, 2 abgedeckt, −1 keine Hülle; _hd: Dach darüber
    for (let q = 0; q < n; q++) { const rel = pool[q] * 0.045, hb = list[q].b._hk; pool[q] -= rel; N[q] += minrArr[q] * (hb && hb.th ? 0.45 + 0.15 * hb.bo[d] : tf) + rel; W[q] += list[q].b._hd ? 0 : rain * frArr[q]; }
    if (jau[d]) jau[d].forEach((e) => { const b = bedById.get(e.b); if (b) b.cells.forEach((c) => { const q = idx.get(c); if (q != null) N[q] += JAUCHE[e.k === 'b' ? 'b' : 'n'].stick; }); }); // Jauche (28j-form.js): wirkt sofort
    W2.set(W); for (let q = 0; q < n; q++) { const a = NB1[q], k = a.length; if (!k) continue; let s = 0; for (let t = 0; t < k; t++) s += W2[a[t]]; W[q] += 0.18 * (s / k - W2[q]); }
    if (vU) for (let q = 0; q < n; q++) if (cU[q]) W[q] = kapillar(W[q], wcArr[q], vU[d]);
    if (wat[d]) wat[d].forEach((e) => { const b = bedById.get(e.b); if (b && beds.includes(b)) give(b, e.mm || 10); });
    if (twat[d]) { const ft = useTank ? Math.min(tank, twat[d]) : 0; tank -= ft; fromSum += ft; tapSum += twat[d] - ft; }
    // Baumwurzeln ziehen Wasser und etwas Stickstoff aus Feldern in ihrer Reichweite
    for (let q = 0; q < n; q++) { const tr = TRT[q]; for (let u = 0; u < tr.length; u++) { const lf = tr[u][1][d]; if (lf <= 0) continue; W[q] = Math.max(0, W[q] - et0 * 0.3 * tr[u][0] * lf); if (d >= SE.baumNVon && d <= SE.baumNBis) N[q] = Math.max(0, N[q] - 0.012 * tr[u][0] * lf); } }
    // Gießautomatik: der Tropfschlauch (mit Strom) nimmt Wasser nur aus der Tonne und braucht etwa ein Fünftel weniger,
    // weil kaum etwas verdunstet; was die Tonne nicht hergibt, gießt der Regner aus der Leitung (wenn eingeschaltet)
    const drip = dripOn(d), spr = sprOn(d), pumpOk = pumpOn(d);
    for (let bi = 0; bi < beds.length; bi++) beds[bi]._spr = 0;
    if (autoWater || drip || spr) for (let bi = 0; bi < beds.length; bi++) {
      const b = beds[bi];
      if (!bedKann(b, 'water')) continue;
      const bci = bedCellsIdx[bi]; let m = 0, lo = 1e9, cnt = 0;
      for (let i = 0; i < bci.length; i++) { const qi = bci[i]; if (phaseAt[qi][d] >= 0) { const v = W[qi]; m += v; if (v < lo) lo = v; cnt++; } }
      if (!cnt) continue;
      m /= cnt;
      if (!(m < 0.42 * b.wc || lo < 0.3 * b.wc)) continue;
      let mm = Math.max(0.1 * b.wc, 0.85 * b.wc - m);
      if (drip && tank > 0) { const L = mm * b.cells.length * CELLA * dripK, ft = Math.min(tank, L), f = ft / L; tank -= ft; fromSum += ft; for (let i = 0; i < bci.length; i++) W[bci[i]] += mm * f; mm *= 1 - f; }
      // Sprenkler: gießt von oben, nimmt erst Tonnenwasser (mit Pumpe), dann Leitungswasser; mehr Verlust, nasse Blätter (b._spr)
      if (spr && mm > 0.01) {
        const L = mm * b.cells.length * CELLA * sprK, tk = useTank && pumpOk ? Math.min(tank, L) : 0, lt = !noTap && hahnOn() ? L - tk : 0, f = (tk + lt) / L;
        tank -= tk; fromSum += tk; tapSum += lt; if (f > 0) { b._spr = 1; if (!dry) sprB[bi][d] = 1; for (let i = 0; i < bci.length; i++) W[bci[i]] += mm * f; mm *= 1 - f; }
      }
      if (autoWater && mm > 0.01) give(b, mm);
    }
    // Blattläuse und Nützlinge je Beet: warm und trocken vermehren sich die Läuse, Starkregen spült sie ab; Nützlinge folgen mit Verzug und brauchen Blüten
    if (d >= SE.laeuseVon && d <= SE.laeuseBis) {
      let fl = 0;
      if (isAllCells) {
        for (let q = 0; q < n; q++) { const pi0 = phaseAt[q][d]; if (pi0 >= 0 && insectary(list[q].plan[pi0], d)) fl++; }
      } else {
        for (let i = 0; i < cells.length; i++) { const p = phaseOf(cells[i], d); if (p && insectary(p, d)) fl++; }
      }
      polA = (0.6 + 0.4 * Math.min(1, fl / 3)) * flyDay(d) * (NW && NW.po ? NW.po(d) : 1) * rasenBluete(d) * (1 + WILDK.biene * wildKraft(y, d)); fl = Math.min(1, fl / 6 + WILDK.nuetz * wildKraft(y, d)); // Nützlinge aus der wilden Ecke (29y-wildnis.js)
      const tit = tits && d >= SE.brutVon && d <= SE.brutBis ? 0.07 : 0;
      const rApF = d < SE.laeuseWachsVon || d > SE.laeuseWachsBis ? -0.06 : rain >= 8 ? -0.3 : tx >= 17 && tx <= 29 && rain < 2 ? 0.17 : tx < 13 ? -0.05 : 0.05;
      for (let bi = 0; bi < beds.length; bi++) {
        const b = beds[bi], bci = bedCellsIdx[bi];
        let host = 0; for (let i = 0; i < bci.length; i++) { const qi = bci[i], pi0 = phaseAt[qi][d]; if (pi0 >= 0) host += pMeta[qi][pi0].aph; } host /= b.cells.length;
        const rAp = b._hd ? (b._hk.tx[d] >= 17 && b._hk.tx[d] <= 29 ? 0.17 : b._hk.tx[d] < 13 ? -0.05 : 0.05) : rApF; // drinnen wäscht sie kein Regen ab
        let A = apN[bi], L = ldN[bi];
        if (host <= 0) { A *= 0.8; L *= 0.97; }
        else { A += rAp * A * (1 - A) + (d >= SE.laeuseBlueteVon && d <= SE.laeuseBlueteBis ? 0.004 * host : 0); const eat = Math.min(A, 0.4 * L * A); A -= eat + tit * (A - eat); L += 0.05 * A * (0.3 + fl) - 0.035 * L + 0.0015 * fl; }
        if (spr[d] && spr[d].some((e) => e.b === b.id)) { A *= 0.35; L *= 0.85; }
        if (jau[d] && jau[d].some((e) => e.b === b.id && e.k !== 'b')) A += jaucheZart(b, d); // zu viel Stickstoff macht weiche Triebe
        apN[bi] = Math.max(0, Math.min(1, A)); ldN[bi] = Math.max(0.005, Math.min(1, L)); apS[bi][d] = apN[bi]; ldS[bi][d] = ldN[bi];
      }
    }
    for (let bi = 0; bi < beds.length; bi++) { const b = beds[bi], lf = leaf[d] && leaf[d].some((e) => e.b === b.id); b._kp = kp * (hosts[bi][0] && hosts[bi][1] ? 1.35 : 1) + (b._spr ? SPRKP : 0); b._lf = lf; b._jt = !!jaet[d] && jaet[d].some((e) => e.b === b.id); }
    simDayCells(S, d, etTag, wet, sp, polA, NW);
    for (let q = 0; q < n; q++) { const cap = wcArr[q]; if (W[q] > cap) { const ex = W[q] - cap; W[q] = cap; if (d >= 75 || GEL.innen) N[q] -= N[q] * Math.min(0.6, ex * 0.01); /* der Startvorrat gilt für Mitte März, die Auswaschung des Winters steckt schon darin */ const zu = sickZu.get(list[q].b); if (zu.length) sickern(zu, ex); } }
    if (sickN) { sickB.forEach((l, b) => { const mm = l / b.cells.length; b.cells.forEach((c) => { const q = idx.get(c); if (q != null) W[q] = Math.min(b.wc, W[q] + mm); }); }); sickB.clear(); sickN = 0; }
    const ebd = endByDay[d];
    if (ebd) for (let i = 0; i < ebd.length; i++) {
      const q = ebd[i][0], pk = ebd[i][1];
      if (LEGUM[pk]) { N[q] += pk === 'H' ? 2 : 2.5; const nbq = NB[q]; for (let t = 0; t < nbq.length; t++) N[nbq[t][0]] += 0.5; }
      if (pk === 'G') N[q] += 1.5;
    }
    if (!dry) { for (let q = 0; q < n; q++) { ns[q][d] = N[q]; ws[q][d] = W[q]; } tankA[d] = tank; beckA[d] = beck; capA[d] = capAt(d); tapA[d] = tapSum; fromA[d] = fromSum; kpA[d] = kp; spA[d] = sp; }
  }
  const yf = pa.map((arr, q) => arr.map((A, i) => {
    if (!(A.w > 0)) return 0; // nie gewachsen (z. B. von einer anderen Pflanzung verdeckt)
    A.room = roomOf(list[q], list[q].plan[i]); A.sp = Math.pow(Math.min(1, A.room), 0.6); // enger gepflanzt: weniger je Pflanze, etwas mehr je m²
    return (0.15 + 0.85 * A.s / A.w) * (A.l / A.lw) * (A.hw ? A.h / A.hw : 1) * (A.est != null ? A.est : 1) * herkRot(list[q].plan[i], A.rot) * A.sp * abOf(list[q].plan[i], 'y') * (list[q].plan[i].vy || 1) * (list[q].plan[i].wq == null ? 1 : list[q].plan[i].wq) * dauerF(list[q].plan[i]) * waldHemm(list[q], list[q].plan[i]) * formErtrag(list[q], list[q].plan[i]) * maisF(list[q], list[q].plan[i]) * altF(list[q].b, list[q].plan[i].k) * jaucheF(list[q], list[q].plan[i]) * geizF(list[q], list[q].plan[i]) * (A.rk = rankErtrag(list[q].b, list[q].plan[i])) * (A.af = 1 - 0.45 * Math.min(1, (A.ap || 0) / A.w)) * (A.pf = A.pw ? 1 - pollAnteil(list[q].b, list[q].plan[i].k) * (1 - A.po / A.pw) : 1) * (A.bf = 1 - birdBed(list[q], list[q].plan[i])) * (A.he = hErtrag(list[q].b, list[q].plan[i]));
  }));
  if (dry) { yf.pa = pa; return yf; }
  list.forEach((c, q) => {
    for (let d = 0; d < NSTART; d++) { ns[q][d] = ns[q][NSTART]; ws[q][d] = ws[q][NSTART]; }
    Object.assign(c, { ns: ns[q], nst: nst[q], ws: ws[q], wst: wst[q], ls: ls[q], hs: hs[q], sd: sd[q], us: us[q], vig: vig[q], rl: LT.get(c), yf: yf[q] });
    c.ys = pa[q].map((A, i) => (A.w > 0 ? { n: A.sn / A.w, w: A.sw / A.w, nw: 0.15 + 0.85 * A.s / A.w, l: A.l / A.lw, h: A.hw ? A.h / A.hw : 1, s: A.est != null ? A.est : 1, r: A.rot, hr: herkRot(c.plan[i], A.rot), p: A.sp, room: A.room, a: A.af, po: A.pf, bi: A.bf, wk: c.plan[i].wq ?? 1, vy: c.plan[i].vy || 1, jf: jaucheF(c, c.plan[i]), gf: geizF(c, c.plan[i]), rk: A.rk, he: A.he, al: dauerF(c.plan[i]), wa: waldHemm(c, c.plan[i]), fo: formErtrag(c, c.plan[i]), ma: maisF(c, c.plan[i]), bo: altF(c.b, c.plan[i].k) } : null));
  });
  if (!dry) beds.forEach((b, bi) => { b._ap = apS[bi]; b._ld = ldS[bi];
  });
  if (o.bed == null) {
    for (let d = 0; d < NSTART; d++) { tankA[d] = Math.min(160, capAt(NSTART)); capA[d] = capAt(NSTART); }
    const NS = NW ? nutzSim() : null; if (SIM) SIM.nutz = NS;
    SIM = { nutz: NS, nutzEv: NW ? NW.ev : null, beck: BK ? beckA : null, spr: sprB, tank: tankA, cap: capA, crack: crackNew, tap: tapA, from: fromA, kp: kpA, sp: spA, nEnd: list.map((c, q) => N[q]), heap: heapSim(), cat: digs, boar: boars, dog: ddigs, mark: dmarks, pond: pondSim(GARD.pond), teich: Object.fromEntries(teiche().map((p) => [teichId(p), pondSim(p)])) };
  }
  simVer++;
  return yf;
};
// ---------- Platzbedarf ----------
// Felder à 30 × 30 cm je Pflanze bei empfohlenem Abstand: Tomate 60 × 60 cm, Kürbis 90 × 90 cm, Kartoffel 30 × 60 cm.
// Eine große Pflanze bekommt ihr eigenes Feld und teilt sich die freien Nachbarfelder mit anderen großen Pflanzen;
// niedrige Unterpflanzung lässt ihr gut die Hälfte, der Beetrand (Überhang über den Weg) die Hälfte.
const SPC = kat('SPC', { T: 4, Q: 9, P: 2, U: 2, Y: 9, W: 9, h: 9, u: 2, j: 9, q: 2 }), SPCT = kat('SPCT', { T: '60 × 60 cm', Q: '90 × 90 cm', P: '30 × 60 cm', U: '30 × 60 cm am Rankgitter', Y: '90 × 90 cm', W: '90 × 90 cm, am Gerüst 60 × 60 cm', h: '90 × 90 cm', u: '30 × 60 cm', j: '90 × 90 cm', q: '30 × 60 cm in der Reihe' });
const LOWK = kat('LOWK', { b: 1, S: 1, F: 1, C: 1, Z: 1, E: 1, K: 1, R: 1, L: 1, D: 1, N: 1, J: 1, V: 1, c: 1, t: 1 });
const cellAt = (b, i, j) => (i < 0 || j < 0 || i >= b.nx || j >= b.nz ? null : b.cells[j * b.nx + i]);
const bigAt = (b, i, j, d) => { let m = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const o = cellAt(b, i + di, j + dj); if (!o) continue; const q = phaseOf(o, d); if (q && SPC[q.k]) m++; } return m; };
const roomOf = (c, p) => {
  const b = c.b, need = rankPlatz(b, p); if (!need) return 1;
  const d1 = Math.max(p.a + 21, Math.min(p.m, endOf(p))); let sum = 0, n = 0;
  for (let d = p.a + 21; d <= d1; d += 10) {
    let r = 1;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const i = c.i + di, j = c.j + dj, o = cellAt(b, i, j), q = o && phaseOf(o, d), base = !o ? 0.5 : !q ? 1 : SPC[q.k] ? 0 : LOWK[q.k] ? 0.6 : 0.3;
      if (base) r += base / Math.max(1, bigAt(b, i, j, d));
    }
    sum += Math.min(need, r); n++;
  }
  return n ? sum / n / need : 1;
};
// Reicht der Platz? '' = ja, 'rand' = nur der Beetrand nimmt etwas weg (in Ordnung), 'eng' = andere Pflanzen stehen zu nah. Bloß Anzeige.
const platzArt = (c, p, room) => { const need = rankPlatz(c.b, p); if (!need || room >= 0.85) return ''; let r = 1; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (di || dj) r += cellAt(c.b, c.i + di, c.j + dj) ? 1 : 0.5; return room < Math.min(need, r) / need - 0.08 ? 'eng' : 'rand'; };
const dI = (d) => Math.max(1, Math.min(366, Math.floor(d)));
const nAt = (c, d) => c.ns[dI(d)];
const wAt = (c, d) => c.ws[dI(d)] / c.wc;
const avgOf = (arr, d, w) => { let s = 0, k = 0; for (let q = Math.floor(d) - (w || 10); q <= Math.floor(d); q++) { if (q < 1 || q > 366) continue; s += arr[q]; k++; } return k ? s / k : 1; };
const stressAt = (c, d, w) => avgOf(c.nst, d, w);
const wstressAt = (c, d, w) => avgOf(c.wst, d, w);
const lstressAt = (c, d) => c.ls[dI(d)];
const PFLC = STYLE.g('pflanzen'); // Farbrollen der Pflanzenbilder und Beetkarten (00a-stil-pflanzen.js)
const nCol = (v) => (v < 7 ? lerpC(PFLC.nA, PFLC.nB, v / 7) : lerpC(PFLC.nB, PFLC.nC, (v - 7) / 8));
const wCol = (f) => (f < 0.5 ? lerpC(PFLC.wA, PFLC.wB, f / 0.5) : lerpC(PFLC.wB, PFLC.wC, (f - 0.5) / 0.5));
const hCol = (v) => (v < 0.02 ? PFLC.hLeer : v < 0.3 ? lerpC(PFLC.hA, PFLC.hB, v / 0.3) : lerpC(PFLC.hB, PFLC.hC, (v - 0.3) / 0.6));
const NPALE = PFLC.mangelN;
const DRYPAL = PFLC.mangelWasser;
// braune Blattspitzen nach Hundeurin: nur die hellen Spitzen und Ränder färben sich
const PEEPAL = PFLC.mangelUrin;
const BLIGHT = PFLC.faeule;
const mainPi = (c) => { let bi = 0, bv = -1; c.plan.forEach((p, i) => { const v = (YLD[p.k] || 0) * (p.e - p.a); if (v > bv) { bv = v; bi = i; } }); return bi; };
// Mischkultur: symmetrische Paare, Bewertung und Beleglage
const COMPAT = [
  ['T', 'P', -1, 'belegt', 'gleiche Kraut- und Braunfäule'], ['T', 'b', 1, 'Überlieferung', ''], ['T', 'C', 1, 'Überlieferung', ''], ['T', 'S', 1, 'Überlieferung', ''], ['T', 'Q', -1, 'plausibel', 'zwei Starkzehrer, Kürbis überwuchert'],
  ['B', 'Z', -1, 'Überlieferung', ''], ['B', 'L', -1, 'Überlieferung', ''], ['B', 'K', 1, 'Überlieferung', ''], ['B', 'S', 1, 'Überlieferung', ''], ['B', 'Q', 1, 'plausibel', 'Bohne bindet N, Kürbis bedeckt den Boden'], ['B', 'P', 1, 'Überlieferung', ''],
  ['C', 'Z', 1, 'schwach', 'Duft soll Möhren- und Zwiebelfliege verwirren'], ['C', 'L', 1, 'schwach', ''], ['K', 'S', 1, 'Überlieferung', ''], ['K', 'R', -1, 'Überlieferung', ''], ['K', 'K', -1, 'belegt', 'Kohl neben Kohl fördert Kohlhernie und Schädlinge'],
  ['R', 'L', 1, 'Überlieferung', ''], ['R', 'Z', 1, 'Überlieferung', ''], ['P', 'Q', -1, 'Überlieferung', ''], ['S', 'Z', 1, 'Überlieferung', ''],
  ['U', 'X', 1, 'Überlieferung', 'Dill zu Gurken'], ['U', 'B', 1, 'Überlieferung', ''], ['U', 'S', 1, 'Überlieferung', ''], ['U', 'T', -1, 'Überlieferung', 'Gurke will feuchte Luft, Tomate trockenes Laub'], ['U', 'P', -1, 'Überlieferung', ''],
  ['Y', 'Q', -1, 'plausibel', 'beide Kürbisgewächse: Mehltau und Platz'], ['Y', 'B', 1, 'plausibel', 'Bohne bindet N'], ['Y', 'U', -1, 'plausibel', 'Kürbisgewächse teilen Mehltau'],
  ['D', 'C', 1, 'plausibel', 'Radieschen markieren die Möhrenreihe'], ['D', 'S', 1, 'Überlieferung', ''], ['D', 'K', -1, 'belegt', 'Kreuzblütler teilen Kohlhernie und Erdflöhe'], ['D', 'B', 1, 'Überlieferung', ''],
  ['N', 'K', 1, 'Überlieferung', ''], ['N', 'D', 1, 'Überlieferung', ''], ['N', 'B', 1, 'Überlieferung', ''],
  ['J', 'T', 1, 'Überlieferung', ''], ['J', 'C', -1, 'plausibel', 'beide Doldenblütler: Möhrenfliege'], ['J', 'S', -1, 'Überlieferung', ''],
  ['X', 'C', 1, 'Überlieferung', ''], ['X', 'K', 1, 'Überlieferung', ''],
  ['A', 'N', -1, 'plausibel', 'beide Fuchsschwanzgewächse'], ['A', 'V', -1, 'plausibel', 'beide Fuchsschwanzgewächse'], ['A', 'K', 1, 'Überlieferung', ''], ['A', 'D', 1, 'Überlieferung', ''], ['A', 'B', 1, 'Überlieferung', ''],
  ['H', 'C', 1, 'Überlieferung', ''], ['H', 'S', 1, 'Überlieferung', ''], ['H', 'K', 1, 'Überlieferung', ''], ['H', 'D', 1, 'Überlieferung', ''], ['H', 'Z', -1, 'Überlieferung', ''], ['H', 'L', -1, 'Überlieferung', ''], ['H', 'B', -1, 'plausibel', 'beide Hülsenfrüchte'],
  ['V', 'Z', 1, 'Überlieferung', ''], ['V', 'K', 1, 'Überlieferung', ''], ['V', 'S', 1, 'Überlieferung', ''], ['V', 'N', -1, 'plausibel', 'beide Fuchsschwanzgewächse'],
  ['I', 'P', -1, 'plausibel', 'Nachtschattengewächse teilen Krankheiten'], ['I', 'b', 1, 'Überlieferung', ''], ['I', 'Q', -1, 'plausibel', 'Kürbis überwuchert'],
  ['l', 'B', 1, 'belegt', 'Die Bohne klettert am Mais hoch und bringt Stickstoff mit'], ['l', 'Q', 1, 'belegt', 'Kürbis deckt den Boden zu und hält ihn feucht'], ['l', 'Y', 1, 'plausibel', 'Zucchini deckt den Boden zu'], ['l', 'U', 1, 'Überlieferung', ''], ['l', 'T', -1, 'Überlieferung', ''],
  ['c', 'C', 1, 'Überlieferung', 'Schnittlauch gegen Möhrenfliege'], ['c', 'R', 1, 'Überlieferung', ''], ['c', 'T', 1, 'Überlieferung', ''], ['c', 'B', -1, 'Überlieferung', ''], ['c', 'H', -1, 'Überlieferung', ''],
  ['t', 'K', 1, 'Überlieferung', 'Duft soll Kohlweißlinge verwirren'], ['s', 'K', 1, 'Überlieferung', ''], ['s', 'C', 1, 'Überlieferung', '']
];
const compat = (x, y) => { if (x === '.' || y === '.') return null; if ((x === 'm') !== (y === 'm')) return [-1, 'belegt', 'Minze wuchert mit Ausläufern hinüber']; if (x === 'M' || y === 'M') return [1, 'plausibel', 'Ringelblume lockt Nützlinge an']; const e = COMPAT.find((q) => (q[0] === x && q[1] === y) || (q[0] === y && q[1] === x)); return e ? [e[2], e[3], e[4]] : null; };

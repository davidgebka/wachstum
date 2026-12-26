// ---------- Klima aus Monatswerten (docs/regionen/REGELWERK.md, R3) ----------
// Ein Standort mit clim bekommt sein Beispielwetter aus zwölf Monatswerten statt aus der Mitteleuropa-Kurve in genWX.
// Die Kurve bleibt für die bisherigen Standorte, damit Süddeutschland genau gleich rechnet (Vergleichsstand, R0).
// Monatswerte je Standort (Januar … Dezember):
//   tx, tn: mittlere Tageshöchst- und Tiefstwerte (°C); pr: Niederschlag (mm im Monat); rd: Tage mit mindestens 1 mm;
//   et: ET0 nach FAO (mm am Tag); rh: mittlere relative Feuchte (%); storm: Wahrscheinlichkeit eines Sturms mit
//   Starkregen in diesem Monat (Taifun, Herbststurm), sein Regen ist aus pr herausgerechnet;
//   wind: Windlagen im Monat (39b-wind.js), Häufigkeit geschätzt.
// Quelle: Open-Meteo-Archiv (ERA5 und ERA5-Land, Tageswerte 2011–2020), Mittel je Monat, gerundet. Wo die Klimamittel eines
// Wetterdienstes vorliegen, ersetzen sie tx, tn, pr und rd (ERA5 überschätzt Sommerregen in Genua und unterschätzt Stadtnächte
// in Tokio). Die Quelle steht je Standort. Sturmwahrscheinlichkeit: grobe Schätzung nach den Taifun-Häufigkeiten der JMA.
const KLIMA = {
  // Isländischer Wetterdienst, Reykjavík 1991–2020 (docs/regionen/island.txt); ET0 nach Makkink aus der Strahlung geschätzt, storm geschätzt
  // New York: Normalwerte 1991–2020 (Central Park, LaGuardia, JFK; National Weather Service), ET0 aus ERA5, Feuchte geschätzt; rd aus Tagen ab 0,25 mm geschätzt
  centralpark: { tx: [4.2, 5.7, 9.9, 16.6, 21.9, 26.5, 29.4, 28.5, 24.6, 18.1, 12.2, 6.8], tn: [-2.3, -1.4, 2.1, 7.5, 12.8, 18.0, 21.2, 20.5, 16.8, 10.8, 5.6, 1.0], pr: [92, 81, 109, 104, 101, 115, 117, 116, 109, 111, 91, 111], rd: [8, 7, 8, 8, 8, 8, 8, 7, 6, 7, 7, 8], et: [0.97, 1.32, 1.97, 2.94, 3.68, 4.41, 4.68, 4.05, 3.14, 2.14, 1.4, 0.97], rh: [62, 60, 59, 55, 63, 65, 64, 66, 68, 66, 65, 64] },
  laguardia: { tx: [4.6, 5.9, 9.9, 16.3, 22.1, 27.3, 30.2, 29.2, 25.1, 18.9, 12.8, 7.4], tn: [-1.9, -1.2, 2.3, 7.8, 13.2, 18.7, 22.2, 21.7, 18.0, 11.8, 6.2, 1.5], pr: [83, 74, 102, 98, 91, 102, 109, 112, 99, 97, 80, 104], rd: [8, 7, 8, 8, 8, 8, 7, 7, 6, 7, 7, 8], et: [1.0, 1.35, 2.0, 3.0, 3.75, 4.5, 4.8, 4.15, 3.2, 2.2, 1.45, 1.0], rh: [61, 59, 58, 55, 62, 64, 63, 65, 67, 65, 64, 63] },
  jfk: { tx: [4.2, 5.4, 9.3, 14.9, 20.2, 25.6, 28.7, 27.9, 24.3, 18.2, 12.1, 6.9], tn: [-3.2, -2.6, 0.9, 6.1, 11.4, 16.9, 20.4, 19.9, 16.1, 9.9, 4.3, 0.0], pr: [82, 70, 100, 90, 93, 98, 98, 104, 91, 94, 78, 101], rd: [8, 7, 8, 8, 8, 7, 7, 7, 6, 7, 7, 8], et: [0.98, 1.3, 1.92, 2.8, 3.5, 4.25, 4.55, 4.0, 3.12, 2.15, 1.4, 0.98], rh: [65, 64, 63, 63, 69, 71, 71, 71, 71, 68, 67, 66] },
  // Hochtal von Mexiko: Normalwerte 1991–2020 (SMN/CONAGUA, Stationen Desviación Alta al Pedregal, Tacubaya, Milpa Alta); ET0 nach Hargreaves, Feuchte geschätzt
  xochimilco: { tx: [22, 23, 25.3, 26, 26.2, 24.4, 23.6, 23.6, 23, 23, 22.2, 22.3], tn: [5.7, 6.4, 7.6, 8.9, 9.7, 10.3, 9.9, 10, 10.2, 9.1, 7.4, 6.4], pr: [8, 7, 10, 15, 46, 126, 167, 177, 175, 69, 9, 2], rd: [1, 1, 2, 3, 8, 15, 18, 19, 19, 8, 2, 1], et: [2.8, 3.4, 4.1, 4.5, 4.6, 4.1, 4.0, 3.9, 3.6, 3.3, 2.9, 2.7], rh: [56, 51, 46, 48, 56, 67, 71, 72, 73, 68, 62, 59] },
  tlacopan: { tx: [22.2, 24.3, 26.2, 27.5, 27.3, 25.7, 24.7, 24.6, 23.7, 23.4, 22.8, 22.4], tn: [8.3, 9.5, 11.1, 13.1, 13.7, 13.8, 13, 13.2, 13.1, 11.8, 9.9, 8.4], pr: [12, 6, 12, 24, 59, 133, 174, 176, 158, 71, 17, 5], rd: [3, 2, 4, 7, 11, 16, 22, 21, 18, 10, 4, 1], et: [2.7, 3.4, 4.0, 4.4, 4.4, 4.1, 3.9, 3.8, 3.4, 3.2, 2.8, 2.6], rh: [56, 51, 46, 48, 56, 67, 71, 72, 73, 68, 62, 59] },
  milpaalta: { tx: [18.7, 20, 21.6, 22.7, 22.4, 20.9, 19.8, 19.8, 19, 18.9, 18.8, 18.7], tn: [5.2, 6.3, 7.7, 9.3, 9.6, 9.8, 9.5, 9.6, 9.4, 8.1, 6.7, 5.7], pr: [9, 9, 18, 32, 55, 116, 125, 154, 142, 63, 17, 10], rd: [2, 2, 3, 5, 9, 15, 17, 19, 16, 8, 3, 1], et: [2.4, 2.9, 3.5, 3.8, 3.8, 3.5, 3.3, 3.2, 2.9, 2.7, 2.4, 2.3], rh: [56, 51, 46, 48, 56, 67, 71, 72, 73, 68, 62, 59] },
  reykjavik: { tx: [3.2, 3.3, 4.2, 6.9, 10.1, 13.0, 14.9, 14.1, 11.4, 7.6, 4.7, 3.3], tn: [-1.7, -1.9, -1.3, 1.0, 4.0, 7.2, 9.1, 8.6, 6.2, 2.7, -0.1, -1.6], pr: [87, 91, 81, 59, 53, 43, 50, 65, 87, 80, 87, 95], rd: [15, 15, 14, 12, 11, 9, 10, 12, 15, 13, 14, 15], et: [0.05, 0.3, 0.7, 1.4, 2.1, 2.5, 2.4, 1.9, 1.1, 0.4, 0.1, 0.02], rh: [78, 77, 76, 74, 75, 78, 80, 82, 79, 78, 78, 78] },
  // Hveragerði: Temperatur nahe an Reykjavík, durch die Berge deutlich nasser; Regen und Tage geschätzt nach Eyrarbakki und Umgebung
  hveragerdi: { tx: [2.7, 2.9, 4.0, 7.0, 10.4, 13.2, 15.0, 14.3, 11.3, 7.2, 4.2, 2.8], tn: [-2.9, -2.9, -2.2, 0.4, 3.5, 6.9, 8.8, 8.0, 5.2, 1.7, -1.1, -2.7], pr: [145, 135, 130, 100, 90, 80, 85, 115, 140, 145, 140, 150], rd: [17, 16, 16, 14, 13, 12, 13, 14, 17, 17, 16, 17], et: [0.05, 0.3, 0.7, 1.4, 2.1, 2.5, 2.4, 1.9, 1.1, 0.4, 0.1, 0.02], rh: [81, 80, 79, 77, 77, 80, 82, 84, 82, 81, 81, 81] },
  // Akureyri im Norden: trockener, kältere Winter. Belegt sind Jahr (7,8/1,4 °C, 574 mm) und Januar; die übrigen Monate sind daraus geschätzt
  akureyri: { tx: [2.7, 2.7, 3.5, 6.5, 10.2, 13.7, 15.2, 14.6, 11.0, 6.8, 3.9, 2.7], tn: [-3.5, -3.7, -3.1, -0.6, 2.7, 6.2, 8.1, 7.6, 4.6, 1.0, -1.7, -3.4], pr: [60, 55, 51, 35, 24, 26, 35, 42, 55, 68, 58, 65], rd: [12, 11, 11, 8, 6, 6, 8, 9, 10, 13, 12, 13], et: [0.05, 0.25, 0.7, 1.4, 2.2, 2.7, 2.6, 1.9, 1.0, 0.35, 0.08, 0.02], rh: [83, 82, 81, 77, 73, 74, 77, 79, 80, 82, 83, 83] },
  // ERA5, nur zum Abgleich der Kurve (R3-Test)
  ulm: { tx: [3.7, 4.9, 9.9, 14.6, 17.6, 21.5, 23.7, 23.8, 19.3, 14.1, 8.2, 5.1], tn: [-2.2, -3.1, 0.2, 4.0, 7.9, 12.1, 13.9, 14.0, 10.1, 6.2, 1.8, -0.7], pr: [74, 49, 46, 53, 87, 92, 86, 85, 65, 65, 56, 63], rd: [14.1, 9.4, 9.6, 9.9, 14.6, 14.7, 13.2, 12.8, 11.6, 11.4, 10.2, 13.2], et: [0.55, 0.93, 1.72, 2.72, 3.22, 3.77, 4.04, 3.49, 2.35, 1.3, 0.66, 0.51], rh: [84, 79, 74, 70, 72, 73, 69, 72, 77, 83, 87, 86] },
  // Wetterdienst (Hong Kong Observatory nach italienischen Messungen, über de.wikipedia „Genua“); ET0 und Feuchte ERA5
  genua: { tx: [10.9, 11.8, 14.2, 16.8, 20.5, 23.9, 27.2, 27.2, 24.3, 20.3, 15.1, 12.0], tn: [5.0, 5.7, 7.9, 10.6, 14.1, 17.5, 20.6, 20.5, 17.7, 14.0, 9.3, 6.1], pr: [106, 95, 106, 85, 76, 53, 27, 81, 99, 153, 110, 81], rd: [7.3, 6.9, 8.1, 7.5, 7.0, 4.9, 2.8, 5.6, 5.9, 7.6, 8.0, 6.1], et: [1.04, 1.35, 2.18, 2.98, 3.53, 4.23, 4.59, 4.26, 3.08, 1.86, 1.14, 0.92], rh: [77, 76, 74, 74, 76, 78, 75, 72, 75, 79, 81, 79], wind: [3, 2.5, 2, 1, 0.4, 0.2, 0.2, 0.2, 0.5, 1.5, 2.5, 3] },
  // Stazione meteorologica di Imperia (Porto Maurizio), 1961–1990 (docs/regionen/ligurien.txt); ET0/rF geschätzt nahe Sanremo
  imperia: { tx: [12.8, 13.1, 15.1, 17.8, 20.9, 24.5, 27.4, 27.3, 24.6, 20.8, 16.3, 13.8], tn: [6.9, 7.1, 8.8, 11.1, 14.1, 17.5, 20.2, 20.3, 17.9, 14.3, 10.3, 7.7], pr: [81, 76, 72, 47, 49, 33, 12, 33, 49, 80, 98, 62], rd: [6, 5, 6, 5, 6, 4, 2, 3, 4, 6, 8, 5], et: [1.28, 1.62, 2.39, 3.11, 3.72, 4.39, 4.7, 4.35, 3.31, 2.21, 1.53, 1.13], rh: [72, 72, 72, 74, 77, 79, 78, 76, 75, 76, 75, 74], wind: [2, 1.8, 1.5, 0.8, 0.3, 0.1, 0.1, 0.1, 0.4, 1.2, 1.8, 2] },
  // ERA5, ungeprüft
  sanremo: { tx: [11.4, 11.4, 14.0, 16.8, 19.5, 23.7, 26.3, 26.9, 23.8, 19.7, 15.5, 12.7], tn: [5.8, 5.3, 7.6, 10.7, 13.7, 17.8, 20.7, 21.0, 18.0, 14.3, 10.3, 7.1], pr: [68, 72, 88, 60, 58, 37, 23, 16, 42, 111, 164, 78], rd: [6.8, 8.3, 7.8, 8.5, 9.8, 7.0, 6.3, 4.5, 6.5, 8.6, 10.5, 6.2], et: [1.28, 1.62, 2.39, 3.11, 3.72, 4.39, 4.7, 4.35, 3.31, 2.21, 1.53, 1.13], rh: [72, 72, 72, 74, 77, 79, 78, 76, 75, 76, 75, 74], wind: [1.5, 1.2, 1, 0.5, 0.2, 0.1, 0.1, 0.1, 0.3, 0.8, 1.2, 1.5] },
  // ERA5; Jahresregen passt zu ENEA (1343 mm)
  laspezia: { tx: [10.8, 10.8, 13.5, 16.8, 19.5, 23.6, 26.3, 27.0, 23.6, 19.3, 15.1, 12.1], tn: [4.9, 4.9, 7.0, 10.1, 13.2, 17.2, 19.9, 20.3, 17.3, 13.5, 9.8, 6.4], pr: [123, 134, 118, 93, 108, 72, 48, 52, 113, 185, 192, 119], rd: [11.1, 12.2, 11.8, 11.3, 12.1, 10.7, 6.0, 7.1, 9.5, 12.7, 13.4, 11.9], et: [1.0, 1.35, 2.08, 2.91, 3.56, 4.27, 4.62, 4.22, 3.04, 1.86, 1.17, 0.89], rh: [76, 76, 76, 77, 78, 80, 77, 75, 77, 79, 79, 78], wind: [2.5, 2, 1.6, 0.8, 0.3, 0.2, 0.2, 0.2, 0.4, 1.3, 2, 2.5] },
  // JMA 1981–2010 (über de.wikipedia „Tokio“); ET0 und Feuchte ERA5
  tokio: { tx: [9.9, 10.4, 13.3, 18.8, 22.8, 25.5, 29.4, 31.1, 27.2, 21.8, 16.9, 12.4], tn: [2.5, 2.9, 5.6, 10.7, 15.4, 19.1, 23.0, 24.5, 21.1, 15.4, 9.9, 5.1], pr: [52, 56, 118, 124, 138, 168, 154, 168, 210, 198, 92, 51], rd: [4.5, 5.5, 9.9, 9.9, 10.3, 11.4, 10.3, 7.7, 11.0, 9.8, 6.8, 4.2], et: [1.57, 1.82, 2.43, 3.2, 3.97, 3.55, 3.81, 4.15, 3.05, 2.3, 1.74, 1.44], rh: [67, 68, 70, 72, 74, 80, 83, 80, 81, 79, 76, 71], storm: [0, 0, 0, 0, 0, 0.03, 0.1, 0.25, 0.35, 0.25, 0.03, 0] },
  // ERA5, ungeprüft: Sommerhöchstwerte vermutlich zu niedrig (JMA nennt um 33 °C im August)
  kyoto: { tx: [7.5, 8.6, 12.9, 18.0, 23.4, 26.4, 29.7, 31.5, 26.9, 21.4, 15.7, 9.8], tn: [-0.6, -0.1, 2.7, 7.2, 12.9, 17.6, 22.3, 23.4, 19.3, 13.1, 7.1, 1.5], pr: [59, 71, 118, 146, 143, 216, 266, 168, 245, 202, 84, 76], rd: [7.0, 8.5, 12.2, 12.0, 10.6, 13.9, 18.6, 12.4, 13.6, 10.5, 7.5, 7.7], et: [1.14, 1.47, 2.2, 3.0, 3.83, 3.68, 3.77, 4.19, 3.04, 2.3, 1.54, 1.12], rh: [76, 74, 73, 73, 73, 78, 83, 79, 81, 79, 79, 78], storm: [0, 0, 0, 0, 0, 0.02, 0.08, 0.15, 0.25, 0.15, 0, 0] },
  // ERA5; Jahresregen nahe JMA (rund 2 400 mm)
  kanazawa: { tx: [5.2, 6.2, 10.8, 16.0, 21.7, 25.1, 28.7, 30.1, 25.9, 20.3, 14.7, 8.5], tn: [-1.7, -1.6, 1.6, 6.2, 12.0, 16.8, 21.8, 22.9, 18.4, 12.4, 6.8, 1.4], pr: [188, 141, 161, 149, 119, 147, 244, 222, 272, 185, 167, 227], rd: [24.6, 18.6, 17.8, 14.8, 12.5, 15.3, 17.9, 18.2, 16.7, 14.3, 17.3, 24.1], et: [1.0, 1.36, 2.17, 3.0, 3.93, 3.87, 3.95, 4.07, 3.0, 2.25, 1.51, 1.03], rh: [79, 76, 73, 72, 72, 78, 82, 79, 82, 78, 78, 80], storm: [0, 0, 0, 0, 0, 0, 0.05, 0.1, 0.2, 0.1, 0, 0] },
  // JMA 1991–2020 (Tōhoku, docs/regionen/tohoku.txt); ET0/rF geschätzt nahe Nord-Honshū
  morioka: { tx: [1.8, 2.9, 7.0, 14.4, 20.3, 24.1, 27.1, 28.5, 24.2, 17.8, 10.7, 4.3], tn: [-5.6, -5.0, -1.8, 3.4, 9.2, 14.1, 18.4, 19.2, 14.6, 7.7, 1.8, -2.8], pr: [51, 52, 82, 92, 108, 118, 186, 182, 156, 116, 86, 68], rd: [10.4, 9.2, 11.1, 10.2, 10.6, 10.5, 13.4, 12.1, 11.4, 10.1, 11.6, 12.1], et: [0.6, 0.9, 1.65, 2.7, 3.55, 3.45, 3.5, 3.7, 2.65, 1.75, 1.0, 0.55], rh: [74, 71, 67, 64, 67, 75, 81, 80, 79, 76, 75, 76], storm: [0, 0, 0, 0, 0, 0, 0.04, 0.12, 0.16, 0.08, 0, 0] },
  sendai: { tx: [5.4, 6.2, 9.8, 15.5, 20.3, 23.2, 26.6, 28.1, 24.5, 19.2, 13.5, 8.0], tn: [-1.5, -1.2, 1.4, 6.4, 11.7, 16.0, 20.0, 21.4, 17.6, 11.4, 5.5, 0.7], pr: [38, 38, 72, 96, 115, 145, 174, 165, 176, 136, 65, 42], rd: [5.6, 5.4, 7.6, 8.5, 9.6, 11.2, 13.4, 11.6, 11.4, 9.2, 6.8, 5.6], et: [0.95, 1.25, 2.0, 2.95, 3.55, 3.3, 3.4, 3.75, 2.8, 2.0, 1.3, 0.9], rh: [66, 64, 64, 66, 72, 80, 84, 83, 80, 74, 70, 68], storm: [0, 0, 0, 0, 0, 0, 0.04, 0.14, 0.18, 0.1, 0, 0] },
  yamagata: { tx: [3.2, 4.3, 9.0, 16.6, 22.8, 26.2, 29.3, 30.8, 26.0, 19.5, 12.2, 5.8], tn: [-3.4, -3.1, -0.3, 4.6, 10.7, 15.7, 19.9, 20.9, 16.3, 9.5, 3.6, -0.9], pr: [84, 61, 66, 67, 81, 106, 165, 142, 126, 98, 76, 92], rd: [14.8, 11.8, 11.2, 8.8, 8.8, 9.8, 12.8, 10.6, 10.8, 10.2, 11.8, 15.4], et: [0.65, 0.95, 1.75, 2.9, 3.85, 3.75, 3.9, 4.15, 2.9, 1.85, 1.05, 0.6], rh: [80, 76, 71, 65, 66, 73, 78, 77, 79, 79, 80, 82], storm: [0, 0, 0, 0, 0, 0, 0.03, 0.1, 0.14, 0.08, 0, 0] }
};
// Tageswert aus Monatswerten: linear zwischen den Monatsmitten, über den Jahreswechsel geschlossen
const monVal = (a, d) => { const x = (d - 15.2) / 30.44, m = Math.floor(x), f = x - m, i = ((m % 12) + 12) % 12; return a[i] * (1 - f) + a[(i + 1) % 12] * f; };
const clamp01 = (v) => Math.max(0, Math.min(1, v));
// Stützwerte so verschieben, dass das Mittel jedes Monats genau den Monatswert trifft (die Linie flacht sonst Spitzen ab)
const monFit = (a, lo) => {
  let v = a.slice();
  for (let it = 0; it < 6; it++) {
    const m = Array(12).fill(0), n = Array(12).fill(0);
    for (let d = 1; d <= 365; d++) { const i = Math.min(11, Math.floor((d - 1) / 30.42)); m[i] += monVal(v, d); n[i]++; }
    v = v.map((x, i) => Math.max(lo == null ? -99 : lo, x + a[i] - m[i] / n[i]));
  }
  return v;
};
const climFit = (C) => C._fit || (C._fit = { tx: monFit(C.tx), tn: monFit(C.tn), pr: monFit(C.pr, 0), rd: monFit(C.rd, 0.3), et: monFit(C.et, 0.05), rh: monFit(C.rh, 0) });
// Beispielwetter eines Jahres aus Monatswerten; r ist der Zufallsstrom von genWX
const wxMonths = (C0, r) => {
  const C = Object.assign({}, C0, climFit(C0));
  const rain = new Float32Array(368), et0 = new Float32Array(368), tmax = new Float32Array(368), tmin = new Float32Array(368), hum = new Float32Array(368), storm = new Uint8Array(368);
  // Stürme: je Monat höchstens einer, zwei Tage mit zusammen 60 bis 180 mm
  const stormRain = 120, sDays = {};
  if (C.storm) C.storm.forEach((p, m) => { if (r() < p) { const d = Math.min(365, Math.floor(m * 30.44 + 2 + r() * 26)), mm = 60 + r() * 120; sDays[d] = mm * 0.65; sDays[d + 1] = mm * 0.35; storm[d] = storm[d + 1] = 1; } });
  let an = 0; // Temperaturabweichung, die ein paar Tage anhält (Wetterlagen)
  for (let d = 1; d <= 366; d++) {
    const m = Math.min(11, Math.floor((d - 1) / 30.5)), rd = Math.max(0.3, monVal(C.rd, d)), sp = C.storm ? C.storm[m] * stormRain : 0;
    const pr = Math.max(0, monVal(C.pr, d) - sp), pWet = Math.min(0.95, rd / 30.44), mean = pr / rd;
    const a = r(), b = r(), c = r(), e = r();
    rain[d] = a < pWet ? -Math.log(1 - b * 0.995) * mean : 0;
    if (sDays[d]) rain[d] += sDays[d];
    an = 0.75 * an + (c - 0.5) * 3.2;
    const wet = rain[d] > 2, pW2 = pWet * 0.7; // Anteil der Tage über 2 mm, grob
    tmax[d] = monVal(C.tx, d) + an + (e - 0.5) * 2 - (wet ? 3 : 0) + 3 * pW2;
    const cloudy = rain[d] >= 1 || rain[d - 1] >= 2;
    tmin[d] = Math.min(tmax[d] - 1, monVal(C.tn, d) + an * 0.6 + (cloudy ? 1.5 : -1.5 * (1 - pWet)) + (r() - 0.5) * 2);
    const ew = 0.7, edry = (1 - ew * pW2) / Math.max(0.05, 1 - pW2); // feuchte Tage verdunsten weniger, im Mittel bleibt es gleich
    et0[d] = monVal(C.et, d) * (wet ? ew : edry);
    const k = clamp01((monVal(C.rh, d) - 65) / 20), h1 = r(), h2 = r();
    hum[d] = Math.min(24, rain[d] >= 0.5 ? 3 + h1 * 9 + 3 * k : rain[d - 1] >= 2 ? 3 + h1 * 7 + 3 * k : h1 * 4 + 4 * k * h2);
  }
  return { rain, et0, tmax, tmin, hum, storm };
};

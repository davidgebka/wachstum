// ---------- Neues aus Xochimilco: Kulturen, Bäume, Vögel, Klänge, Pause (Aufbau: 00-katalog.js) ----------
// Tage für das Normaljahr; Zahlen, wo nicht anders genannt: geschätzt (docs/modell.md, Xochimilco).
// Ahuejote: schmale Weide am Rand der Chinampas. Sie wird schlank geschnitten, ihre Wurzeln halten das Ufer
NEU.ahuejote = { WALD: { n: 'Ahuejote (Weide)', rate: 0.35, max: 5.2, breit: 0.062, stamm: 0.16, dicht: 0.6, wurzel: 0.35, streu: 1, farbe: 'waldgruen', t: 'Die schlanke Weide der Chinampas. Ihre Wurzeln halten das Ufer fest, ihr Schatten ist schmal.' } };
// Dampfbad (temazcalli): niedrige Kuppel aus Stein und Lehm, der Ofen seitlich, ein Eingang zum Hineinkriechen. Maße geschätzt
NEU.temazcal = { DEKO_KAT: { n: 'Dampfbad', desc: 'Temazcalli, das Haus der Wärme. Heiße Steine, Wasser und Kräuter: An kalten Tagen kommt man wie neu wieder heraus.', unlock: 'deko:temazcal', r: 1, m: [0.92, 0.85], hoch: 1, s: 1, bau: 'temazcal', einmal: true,
  schritte: [['any', 2, 'Steine setzen'], ['any', 2, 'Kuppel aus Lehm bauen'], ['dry', 2, 'Trocknen lassen']], std: { n: 'Dampfbad', c: TOPF.altrosa, c2: TOPF.zinnober } },
  MOEBEL: (T, c, c2) => {
    T.rund(0.8, 0.84, 0.16, 16, TOPF.terrakotta, 0, 0.08, 0); T.geo(new THREE.SphereGeometry(1, 18, 9, 0, 6.3, 0, 1.57).scale(0.76, 0.92, 0.76), c, 0, 0.14, 0); T.rund(0.775, 0.785, 0.07, 18, c2, 0, 0.3, 0); T.rund(0.1, 0.13, 0.08, 10, TOPF.tinte, 0, 1.08, 0);
    T.kasten(0.6, 0.62, 0.22, c2, 0, 0.33, 0.72); T.kasten(0.4, 0.48, 0.03, TOPF.tinte, 0, 0.25, 0.825); T.kasten(0.68, 0.07, 0.28, TOPF.papier, 0, 0.66, 0.72); // Eingang
    T.kasten(0.24, 0.3, 0.34, TOPF.terrakotta, 0.8, 0.16, -0.05); T.kasten(0.02, 0.17, 0.18, TOPF.ocker, 0.925, 0.12, -0.05); // Feuerstelle
  } };
// Maisspeicher (cuezcomatl): Krug aus Lehm auf Steinen mit Strohhut
NEU.cuexcomatl = { DEKO_KAT: { n: 'Maisspeicher', desc: 'Cuezcomatl, ein Krug aus Lehm und Stroh, höher als ein Mensch. Hier bleiben Mais und Bohnen trocken, bis die nächste Ernte kommt.', unlock: 'deko:cuexcomatl', r: 0.7, m: [0.62, 0.62], hoch: 1, s: 1, bau: 'cuexcomatl', einmal: true,
  schritte: [['any', 1, 'Steine legen'], ['any', 3, 'Krug aus Lehm formen'], ['dry', 2, 'Hut aus Stroh aufsetzen']], std: { n: 'Maisspeicher', c: TOPF.papier, c2: TOPF.ocker } },
  MOEBEL: (T, c, c2) => {
    [0, 1, 2, 3, 4, 5].forEach((i) => T.rund(0.09, 0.11, 0.16, 7, TOPF.dunkelholz, 0.36 * Math.cos(i * 1.047), 0.08, 0.36 * Math.sin(i * 1.047))); const P = [[0.3, 0.16], [0.44, 0.3], [0.54, 0.62], [0.56, 0.95], [0.48, 1.25], [0.38, 1.42]].map((q) => new THREE.Vector2(q[0], q[1])); T.geo(new THREE.LatheGeometry(P, 18), c, 0, 0, 0);
    [0.62, 0.78].forEach((y) => T.rund(0.562, 0.556, 0.05, 18, TOPF.zinnober, 0, y, 0)); T.kasten(0.24, 0.22, 0.04, TOPF.tinte, 0, 1.12, 0.52); for (let i = 0; i < 4; i++) T.rund(i === 3 ? 0.02 : 0.56 - (i + 1) * 0.13, 0.6 - i * 0.13, 0.2, 14, i % 2 ? TOPF.zinnober : c2, 0, 1.46 + i * 0.17, 0);
  } };

// ---------- Neues aus Süddeutschland: Samenkasten (Aufbau: 00-katalog.js) ----------
// Kasten auf einem Pfosten mit Pultdach, Glastürchen und Tütchen darin; hier holt sich das Dorf Samen (28x-sorten.js)
NEU.samenkasten = { DEKO_KAT: { n: 'Samenkasten', desc: 'Ein Kasten mit Tütchen alter Sorten. Jede Woche holt sich jemand aus dem Dorf eins ab.', unlock: '', r: 0.35, m: [0.3, 0.17], s: 1, bau: 'samenkasten', einmal: 1, schritte: [['dry', 1, 'Kasten zimmern und aufstellen']], std: { n: 'Samenkasten', c: TOPF.waldgruen, c2: TOPF.holz } },
  MOEBEL: (T, c, c2) => {
    [-0.2, 0.2].forEach((x) => T.kasten(0.045, 0.82, 0.045, c2, x, 0.41, 0)); T.kasten(0.56, 0.035, 0.27, c2, 0, 0.8, 0); T.kasten(0.54, 0.46, 0.02, c, 0, 1.04, -0.11); [-0.26, 0.26].forEach((x) => T.kasten(0.02, 0.46, 0.24, c, x, 1.04, 0)); T.kasten(0.5, 0.014, 0.21, c2, 0, 1.03, 0);
    T.kasten(0.64, 0.025, 0.34, TOPF.lehm, 0, 1.3, 0.01, 0.16); [-0.26, 0, 0.26].forEach((x) => T.kasten(0.022, 0.46, 0.018, c, x, 1.04, 0.12)); [0.82, 1.26].forEach((y) => T.kasten(0.54, 0.024, 0.018, c, 0, y, 0.12)); T.rund(0.012, 0.012, 0.02, 8, TOPF.ocker, 0.035, 1.03, 0.135, Math.PI / 2);
    const F = [TOPF.zinnober, TOPF.ocker, TOPF.maigruen, TOPF.schnee, TOPF.kirschbluete]; [0.83, 1.05].forEach((y, j) => { for (let i = 0; i < 6; i++) { const x = -0.2 + i * 0.08; T.kasten(0.062, 0.1, 0.012, TOPF.creme, x, y + 0.055, 0.02 + (i % 2) * 0.03, -0.12); T.kasten(0.04, 0.035, 0.004, F[(i + j * 2) % 5], x, y + 0.06, 0.03 + (i % 2) * 0.03, -0.12); } });
  } };

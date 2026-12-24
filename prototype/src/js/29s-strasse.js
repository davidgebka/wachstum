// ---------- Straße vor dem Garten und Brandmauern (gelaende.strasse, gelaende.mauer: 'brand') ----------
// Eine Baulücke liegt zwischen Häusern: hohe Mauern auf einigen Seiten, vorn ein Zaun mit Tor, davor Bürgersteig und Fahrbahn. Gepflanzt wird
// nur diesseits des Zauns; die Straße liegt außerhalb des Grundstücks und wandert mit dem Südrand mit. Bild und Passanten: 67s-strasse.js.
const STR = GEL.strasse || null; // { gehweg, fahrbahn: Breiten in m, hydrant, tor: Meter vom Westrand }
const strZ = () => -0.2 + GARD.lawn.d / 2 + EDGEOFFS; // Innenkante des Bürgersteigs
const EDGEOFFS = 0.55; // so breit ist der Streifen unter dem Zaun
const strX = (k) => STR[k] - GARD.lawn.w / 2;
// Oberkanten der Nachbarhäuser, die bei der Blickrichtung a (Grad) hinter dem Garten stehen: Sie gehören ins Startbild
const hausKanten = (a) => { const M = GEL.mauer || {}, x = GARD.lawn.w / 2, n = -0.2 - GARD.lawn.d / 2, s = -n - 0.4, cx = Math.sin(a), cz = -Math.cos(a), h = BRANDH; return [].concat(M.N === 'rueck' && cz > 0 ? [[-x + 1.5, 4.7, n], [x, 4.7, n]] : [], M.W === 'brand' && cx > 0 ? [[-x, h, s]] : [], M.O === 'brand' && cx < 0 ? [[x, h, s]] : []); };
// Schatten der Brandmauern im Lichtmodell, wie das Haus eine Wand am Rand
const BRANDH = 3.6;
const HAUSW = ['brand', 'rueck'], GASSE = 1.5; // Gasse zwischen einer Brandwand und der Rückseite des nächsten Hauses
const gasse = (s) => { const M = GEL.mauer || {}; return M.N === 'rueck' && M[s] === 'brand' ? GASSE : 0; };
const brandWand = () => {
  const r2 = (v) => Math.round(v * 100) / 100, x = GARD.lawn.w / 2, z0 = -0.2 - GARD.lawn.d / 2, z1 = -0.2 + GARD.lawn.d / 2;
  return Object.entries(GEL.mauer || {}).filter(([, k]) => HAUSW.includes(k)).map(([s]) => (s === 'N' ? [r2(-x + gasse('W')), r2(z0), r2(x - gasse('O')), r2(z0), BRANDH] : s === 'W' ? [r2(-x), r2(z0), r2(-x), r2(z1), BRANDH] : [r2(x), r2(z0), r2(x), r2(z1), BRANDH]));
};

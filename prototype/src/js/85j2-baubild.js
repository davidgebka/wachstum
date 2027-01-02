// ---------- Kleine Bilder für die Liste „Bauen“ ----------
// Gleiches Feld (36 × 36) und gleiche Machart wie DEKO_ICON (85m2-deko198.js): Flächen aus dem Farbtopf, Linien nur für dünne Teile.
// bauBild('teich') gibt das <svg>. Nutztiere, Roboter und Deko haben eigene Bilder.
const BAUBILD = (() => {
  const T = TOPF, f = (c, d) => '<path d="' + d + '" fill="' + c + '"/>', k = (c, x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>', e = (c, x, y, a, b) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + c + '"/>';
  const l = (c, d, w) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"/>', um = (s, x, y, g) => '<g transform="translate(' + x + ' ' + y + ') scale(' + (g || 1) + ')">' + s + '</g>';
  // Teile, die öfter vorkommen
  const keim = (x, y) => l(T.waldgruen, 'M' + x + ' ' + y + 'v-4', 1.6) + f(T.blattgruen, 'M' + x + ' ' + (y - 3) + 'c0-4 2-5 5-5 0 3-2 5-5 5zM' + x + ' ' + (y - 2) + 'c0-3-2-4-5-4 0 3 2 4 5 4z');
  const erde = (x, y, w, h) => f(T.holz, 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'z') + f(T.dunkelholz, 'M' + (x + 2) + ' ' + y + 'h' + (w - 4) + 'v3h-' + (w - 4) + 'z');
  const huette = f(T.bronze, 'M8 16h20v15H8z') + f(T.terrakotta, 'M4 17L18 6l14 11z') + f(T.dunkelholz, 'M15 22h6v9h-6z');
  const krone = (c, h) => f(T.holz, 'M16 20h4v12h-4z') + k(c, 18, 13, 9) + k(h, 15, 10, 4);
  const fass = f(T.holz, 'M9 9h18l1.500 11L27 32H9L7.500 20z') + l(T.schiefer, 'M8.300 14h19.400M8.300 26h19.400', 2);
  const pfeil = (c, d) => l(c, d, 2.4);
  return {
    // Beete und Boden
    beet: erde(3, 20, 30, 9) + keim(10, 20) + keim(18, 20) + keim(26, 20),
    hochbeet: f(T.terrakotta, 'M4 16h28v15H4z') + l(T.creme, 'M4 21h28M4 26h28M12 16v5M22 16v5M8 21v5M18 21v5M28 21v5M12 26v5M22 26v5', 1) + f(T.dunkelholz, 'M6 14h24v3H6z') + keim(12, 14) + keim(23, 14),
    umbau: erde(4, 14, 28, 9) + keim(12, 14) + keim(24, 14) + pfeil(T.schieferblau, 'M5 30h26M8.500 26.500L5 30l3.500 3.500M27.500 26.500L31 30l-3.500 3.500'),
    glas: f(T.meer, 'M5 17L18 7l13 10v14H5z') + f(T.schnee, 'M8 18l4-3v14H8zM20 14l4 3v12h-4z') + l(T.holz, 'M5 31V17L18 7l13 10v14zM18 7v24M5 20h26', 1.6),
    form: f(T.holz, 'M2 31c4-14 28-14 32 0z') + f(T.dunkelholz, 'M8 31c3-7 17-7 20 0z') + keim(10, 23) + keim(18, 20.500) + keim(26, 23),
    schwestern: l(T.waldgruen, 'M18 31V8', 2.4) + f(T.blattgruen, 'M18 20c-7 0-9-4-10-9 6 0 9 3 10 9zM18 24c7 0 9-4 10-9-6 0-9 3-10 9z') + f(T.ocker, 'M16 4h4l1 9h-6z') + k(T.terrakotta, 9, 28, 4.5) + l(T.zinnober, 'M9 24v8', 1) + f(T.waldgruen, 'M20 31c2-6 10-6 12 0z'),
    jauche: fass + e(T.oliv, 18, 9, 9, 2.500) + f(T.blattgruen, 'M19 9c0-5 3-7 8-7 0 5-3 7-8 7zM17 9c0-4-3-5-7-5 0 4 3 5 7 5z'),
    wurm: f(T.holz, 'M5 10h26v6H5zM6 17h24v6H6zM7 24h22v6H7z') + f(T.dunkelholz, 'M5 10h26v2H5z') + l(T.altrosa, 'M11 9c0-5 5-5 5-1s5 4 5-1', 2.6),
    zonen: k(T.maigruen, 18, 20, 14) + k(T.blattgruen, 18, 20, 9.5) + k(T.waldgruen, 18, 20, 5) + um(huette, 12.400, 13.500, 0.31),
    weg: f(T.blattgruen, 'M3 5h30v26H3z') + f(T.sand, 'M10 31l2-7h9l-2 7zM13 22l1-5h8l-1 5zM15 15l1-4h7l-1 4zM17 9l1-4h5l-1 4z'),
    bruecke: f(T.meer, 'M2 23h32v9H2z') + l(T.schnee, 'M6 28h6M22 29h7', 1.6) + f(T.holz, 'M2 21c8-9 24-9 32 0v4c-8-8-24-8-32 0z') + l(T.dunkelholz, 'M6 17V9M18 14V6M30 17V9M6 10c7-5 17-5 24 0', 1.8),
    land: f(T.maigruen, 'M3 13h17v18H3z') + f(T.waldgruen, 'M20 13h13v18H20z') + l(T.papier, 'M20 13v18', 1.8) + l(T.dunkelholz, 'M26 23V6', 2) + f(T.zinnober, 'M26 5l8 3.500-8 3.500z'),
    speicher: f(T.waldgruen, 'M6 12h11v20H6z') + f(T.waldgruen, 'M20 12h11v20H20z') + f(T.maigruen, 'M5 10h13v3H5zM19 10h13v3H19z') + l(T.oliv, 'M6 19h11M6 25h11M20 19h11M20 25h11', 1.4) + f(T.meer, 'M18 1c2 2.500 2.500 3.500 2.500 5a2.500 2.500 0 0 1-5 0c0-1.500.5-2.500 2.500-5z'),
    // Bäume und Natur
    obst: krone(T.waldgruen, T.blattgruen) + k(T.zinnober, 13, 16, 2.2) + k(T.zinnober, 22, 10, 2.2) + k(T.zinnober, 21, 17, 2.2),
    wald: f(T.holz, 'M16 24h4v8h-4z') + f(T.waldgruen, 'M18 3l8 11H10zM18 9l10 16H8z') + f(T.blattgruen, 'M18 3l-4 11h-4zM18 9l-5 16H8z'),
    hecke: f(T.waldgruen, 'M3 13c2-3 5-2 6-1 2-3 6-3 8 0 2-3 6-3 8 0 2-2 6-2 8 1v17H3z') + k(T.blattgruen, 9, 18, 3) + k(T.blattgruen, 20, 17, 3) + k(T.blattgruen, 27, 23, 3) + k(T.zinnober, 14, 23, 1.6) + k(T.zinnober, 25, 16, 1.6) + k(T.zinnober, 7, 26, 1.6),
    teich: e(T.blattgruen, 18, 23, 16, 9) + e(T.schieferblau, 18, 23, 13, 6.500) + e(T.meer, 17, 22, 9, 3.800) + e(T.maigruen, 24, 24.500, 3.200, 1.600) + k(T.altrosa, 24, 23.400, 1.4) + l(T.waldgruen, 'M7 21V8M10 21V11', 1.6) + l(T.holz, 'M7 8v4M10 11v4', 3),
    bombe: k(T.holz, 13, 24, 7.5) + k(T.dunkelholz, 11, 23, 1.3) + k(T.dunkelholz, 16, 27, 1.3) + k(T.ocker, 15, 21, 1.3) + l(T.schiefer, 'M21 17l3-3M24 21l3-1', 1.6) + l(T.waldgruen, 'M29 31V13', 1.6) + k(T.zinnober, 29, 10, 4) + k(T.ocker, 29, 10, 1.6),
    wildnis: () => { // aus der eigenen Liste des Orts: Moos oder Steine unten, darüber drei seiner Blüten
      const P = REG.wildnis.p, arten = P.map((p) => p.b), B = P.filter((p) => p.bl && p.b !== 'matte').slice(0, 3), F = (q) => TOPF[q.c[1]];
      return [[9, 11], [18, 8], [27, 12]].map(([x, y], i) => { const q = B[i % B.length]; return l(TOPF[q.c[0]], 'M' + x + ' 31V' + y + 'M' + (x - 3.500) + ' 31c0-5-1-7-2-10', 1.8) + (q.b === 'gras' || q.b === 'kerze' || q.b === 'rohr' ? e(F(q), x, y, 2, 5) : q.b === 'dolde' ? e(F(q), x, y, 5, 2.400) : k(F(q), x, y, 3.6) + k(TOPF[q.c[2]] || T.ocker, x, y, 1.4)); }).join('')
        + (arten[0] === 'matte' ? e(T.maigruen, 11, 30, 9, 5) + e(T.blattgruen, 25, 30.500, 9, 4.500) : arten[0] === 'stein' ? f(T[P[0].c[0]], 'M3 32l2-7 8-1 2 8zM23 32l1-6 7-1 3 7z') + f(T[P[0].c[1]], 'M13 32l2-5 7 0 2 5z') : f(T.blattgruen, 'M3 30h30v3H3z'));
    },
    schale: e(T.schiefer, 18, 24, 15, 6) + e(T.meer, 18, 22, 12, 3.800) + f(T.holz, 'M19 20c-5 1-8-2-8-5l-4-3 5-1c1-4 7-4 8 0 1 3 4 4 7 3-1 4-4 6-8 6z') + f(T.ocker, 'M7.500 11l-3.500.8 4 1.500z') + k(T.tinte, 14.500, 11.500, 0.9),
    laub: f(T.bronze, 'M2 30c3-5 6-6 8-11 3-6 13-7 16 0 3 5 6 6 8 11z') + f(T.ocker, 'M9 25l6-3-1 6zM21 17l5 3-5 3z') + f(T.terrakotta, 'M15 17l4-3 1 5zM24 27l5-3 1 5zM15 29l5-4 2 4z') + f(T.holz, 'M5 29l4-3 1 4z'),
    nistkasten: l(T.dunkelholz, 'M18 2v6', 2.4) + f(T.bronze, 'M10 12h16v19H10z') + f(T.holz, 'M7 13l11-7 11 7v2H7z') + k(T.tinte, 18, 19, 3) + l(T.dunkelholz, 'M18 24v3', 2),
    futterhaus: l(T.dunkelholz, 'M18 24v9M12 33h12M9 15v8M27 15v8', 2.2) + f(T.terrakotta, 'M3 16L18 5l15 11z') + f(T.holz, 'M5 22h26v3H5z') + f(T.ocker, 'M11 22c2-3 5-3 7 0z') + k(T.schieferblau, 23, 19.500, 2.6) + k(T.ocker, 24.500, 20.500, 1),
    scheuche: l(T.holz, 'M18 14v19M5 17h26', 2.4) + f(T.schieferblau, 'M8 14h20v6h-5v8H13v-8H8z') + f(T.zinnober, 'M15 21h3v3h-3z') + k(T.stroh, 18, 10, 4.5) + f(T.bronze, 'M10 7.500h16L21 5V2h-6v3z') + l(T.ocker, 'M6 17l-3 2M6 17l-3-1M30 17l3 2M30 17l3-1', 1.4),
    // Schuppen, Wasser, Strom
    baustelle: f(T.zinnober, 'M3 13h30v7H3z') + f(T.papier, 'M8 13h5l-5 7H3zM18 13h5l-5 7h-5zM28 13h5l-5 7h-5z') + l(T.dunkelholz, 'M8 20v12M28 20v12M8 13V9M28 13V9', 2.4) + k(T.ocker, 8, 7, 2.6) + k(T.ocker, 28, 7, 2.6),
    huette,
    ausbau: f(T.bronze, 'M3 17h30v4H3z') + l(T.holz, 'M7 21v11M29 21v11M7 27h22', 2.6) + f(T.schiefer, 'M6 5h8v4H6z') + l(T.dunkelholz, 'M10 9v8', 2.4) + f(T.schiefer, 'M19 11h11l-2 4h-9z') + f(T.zinnober, 'M27 9h5v4h-5z'),
    hahn: f(T.schiefer, 'M4 9h17c5 0 7 3 7 8h-6c0-2-1-2-2-2H4z') + f(T.zinnober, 'M9 3h10v3h-3v4h-4V6H9z') + f(T.meer, 'M25 20c3 4 4 5.500 4 7.500a4 4 0 0 1-8 0c0-2 1-3.500 4-7.500z'),
    schieben: um(huette, 5.500, 3, 0.7) + pfeil(T.schieferblau, 'M5 31h26M8.500 27.500L5 31l3.500 3.500M27.500 27.500L31 31l-3.500 3.500'),
    kiste: f(T.zinnober, 'M5 12h26v13H5z') + f(T.terrakotta, 'M5 12h26v4H5z') + l(T.kohle, 'M13 11V7h10v4', 2.2) + f(T.ocker, 'M16 14h4v5h-4z') + pfeil(T.schieferblau, 'M5 31h26M8.500 27.500L5 31l3.500 3.500M27.500 27.500L31 31l-3.500 3.500'),
    solar: k(T.ocker, 27, 8, 4.5) + f(T.indigo, 'M8 13h20l5 14H3z') + l(T.schnee, 'M6.500 18h23M5 22.500h26M15 13l-2 14M21 13l2 14', 1.1) + l(T.schiefer, 'M18 27v5M12 32h12', 2),
    strom: k(T.ocker, 18, 13, 10) + f(T.ocker, 'M12 19h12l-2 6h-8z') + f(T.schiefer, 'M14 25h8v4h-8z') + f(T.kohle, 'M15 29h6l-1.500 3h-3z') + l(T.terrakotta, 'M15 24v-8l3 3 3-3v8', 1.4),
    abend: f(T.indigo, 'M3 4h30v28H3z') + f(T.ocker, 'M28 14a6 6 0 1 1-7-7 5 5 0 0 0 7 7z') + um(huette, 2.500, 12.500, 0.6) + k(T.ocker, 13.300, 28, 2),
    // Glashaus
    waerme: f(T.schiefer, 'M6 7h24l-3 5H9z') + l(T.schiefer, 'M12 7V2M24 7V2', 1.6) + f(T.altrosa, 'M10 12h16l5 15H5z') + f(T.ocker, 'M14 12h8l3 15H11z') + f(T.dunkelholz, 'M4 29h28v3H4z') + keim(18, 29),
    arm: f(T.schiefer, 'M4 29h28v3H4z') + f(T.kohle, 'M8 24h9v5H8z') + l(T.ocker, 'M12.500 24L10 13l13-5', 4) + k(T.kohle, 10, 13, 2.2) + l(T.kohle, 'M23 8v5M20 17v-4h6v4', 2) + keim(26, 29),
    hydro: f(T.schnee, 'M3 21h30v6H3z') + f(T.meer, 'M3 24.500h30v3H3z') + l(T.schiefer, 'M8 27v6M28 27v6', 2.2) + [9, 18, 27].map((x) => f(T.blattgruen, 'M' + (x - 5) + ' 21c0-7 3-9 5-10 2 1 5 3 5 10z') + f(T.maigruen, 'M' + (x - 2) + ' 21c0-5 1-6 2-7 1 1 2 2 2 7z')).join(''),
    hummel: f(T.bronze, 'M5 18h22v13H5z') + f(T.holz, 'M3 15h26v4H3z') + k(T.tinte, 12, 25, 2.4) + e(T.schnee, 24, 5.500, 3, 2.200) + e(T.schnee, 29, 6, 2.600, 2) + e(T.ocker, 26, 10, 6, 4) + f(T.tinte, 'M24 6.300h2.500v7.400H24zM29 7h1.800c1.600 1.500 1.600 4.500 0 6H29z'),
    maeher: f(T.blattgruen, 'M2 27h32v5H2z') + f(T.zinnober, 'M5 25c0-9 6-13 15-13 8 0 12 6 12 13z') + f(T.kohle, 'M17 16c6-2 10 1 11 4H16z') + k(T.kohle, 11, 25, 5) + k(T.schiefer, 11, 25, 2) + k(T.kohle, 27, 26, 3),
    helfer: f(T.ocker, 'M10 8h16v10H10z') + f(T.kohle, 'M12 10h12v6H12z') + k(T.meer, 15.500, 13, 1.6) + k(T.meer, 20.500, 13, 1.6) + l(T.schiefer, 'M18 8V3', 1.8) + k(T.zinnober, 18, 3, 1.8) + f(T.schnee, 'M11 19h14v8H11z') + l(T.schiefer, 'M11 21l-5 3M25 21l5-3', 2.2) + k(T.kohle, 13, 30, 3.2) + k(T.kohle, 23, 30, 3.2),
    // Was den Garten ausmacht, Deko
    tisch: f(T.schnee, 'M3 15h30v4H3z') + f(T.zinnober, 'M3 19h5v3H3zM13 19h5v3h-5zM23 19h5v3h-5z') + f(T.schnee, 'M8 19h5v3H8zM18 19h5v3h-5zM28 19h5v3h-5z') + l(T.holz, 'M8 23v9M28 23v9', 2.4) + f(T.schieferblau, 'M8 11h9c0 3-2 4-4.500 4S8 14 8 11z') + k(T.zinnober, 23, 12, 3) + k(T.ocker, 27.500, 13, 2.2),
    sorten: f(T.creme, 'M8 5h20v27H8z') + f(T.bronze, 'M8 5h20v5H8z') + k(T.papier, 18, 20, 7) + keim(18, 25) + l(T.holz, 'M12 29h12', 1.6),
    mauern: f(T.schiefer, 'M3 24h11v7H3zM15 24h9v7h-9zM25 24h8v7h-8zM8 16h10v7H8zM19 16h9v7h-9z') + f(T.sand, 'M12 9h10v6H12zM3 17h4v6H3z') + f(T.maigruen, 'M29 23c0-4 2-6 5-6 0 4-2 6-5 6z'),
    vorrat: f(T.holz, 'M10 4h16v4H10z') + f(T.schnee, 'M8 9h20v20c0 2-1 3-3 3H11c-2 0-3-1-3-3z') + f(T.maigruen, 'M10 14h16v15H10z') + k(T.zinnober, 14, 26, 2.6) + k(T.zinnober, 21, 20, 2.6) + e(T.waldgruen, 15, 18, 1.800, 3.600) + e(T.waldgruen, 22, 26.500, 1.800, 3.200),
    kisten: e(T.blattgruen, 11, 14, 5, 6) + f(T.terrakotta, 'M17 16l3-9 4 9z') + k(T.zinnober, 27, 13, 4) + f(T.waldgruen, 'M4 16h28v15H4z') + l(T.maigruen, 'M7 21h22M7 26h22', 2),
    schlamm: f(T.meer, 'M2 20h32v12H2z') + l(T.schnee, 'M5 29h7M22 30h8', 1.6) + f(T.zinnober, 'M3 17h30c-2 6-5 8-8 8H11c-3 0-6-2-8-8z') + f(T.ocker, 'M3 17h30l-.700 2H3.700z') + f(T.dunkelholz, 'M9 17c1-5 8-5 9 0z') + l(T.holz, 'M26 21L30 4', 2),
    markt: l(T.holz, 'M6 15v17M30 15v17', 2.4) + f(T.bronze, 'M5 22h26v5H5z') + k(T.zinnober, 11, 20, 2.8) + k(T.ocker, 18, 20, 2.8) + k(T.blattgruen, 25, 20, 2.8) + f(T.zinnober, 'M6 5h24l3 10H3z') + f(T.papier, 'M11 5h5l-.700 10H8.500zM20 5h5l2.500 10h-6.800z'),
    traenke: f(T.schiefer, 'M3 18h30v10c0 2-1 3-3 3H6c-2 0-3-1-3-3z') + e(T.meer, 18, 18, 13, 3.200) + l(T.holz, 'M27 16V6h-8', 2.6) + l(T.meer, 'M19 8v8', 2),
    wandbild: f(T.terrakotta, 'M3 5h30v26H3z') + f(T.meer, 'M7 8h22v18H7z') + k(T.ocker, 22, 14, 4) + f(T.blattgruen, 'M7 26v-5c6-4 13-2 22 1v4z') + l(T.zinnober, 'M11 20v-4', 1.4) + k(T.zinnober, 11, 15, 2.2),
    fund: e(T.holz, 18, 28, 14, 5) + f(T.ocker, 'M10 27c0-10 16-10 16 0z') + f(T.stroh, 'M13 25c0-5 4-6 6-6-2 1-3 3-3 6z') + l(T.ocker, 'M18 13V6M26 16l4-5M10 16l-4-5', 2.2),
    steht: f(T.blattgruen, 'M2 24h32v8H2z') + f(T.waldgruen, 'M4 24c0-7 3-9 5-9s5 2 5 9z') + f(T.terrakotta, 'M5 22h8l-1 7H6z') + f(T.zinnober, 'M17 15h15v4H17zM16 21h17v3H16z') + l(T.dunkelholz, 'M19 24v5M30 24v5M20 19v2M29 19v2', 2),
    rasen: f(T.blattgruen, 'M2 27h32v5H2z') + l(T.waldgruen, 'M4 27l-1-5M7 27v-6M10 27l1-5', 1.8) + f(T.zinnober, 'M14 17h13l3 8H13z') + l(T.schiefer, 'M27 18L33 5', 2.4) + k(T.kohle, 16.500, 26, 3.4) + k(T.kohle, 27, 26, 3.4) + k(T.schiefer, 16.500, 26, 1.3) + k(T.schiefer, 27, 26, 1.3)
  };
})();
const bauBild = (k) => { if (!BAUBILD[k]) { console.error('bauBild: kein Bild für ' + k); return ''; } return '<svg viewBox="0 0 36 36" aria-hidden="true">' + (typeof BAUBILD[k] === 'function' ? BAUBILD[k]() : BAUBILD[k]) + '</svg>'; };

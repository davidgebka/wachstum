// ---------- Spieletest 13: Punkte 178, 191 & 198 (Deko-Katalog je Region + Fortschritts-Kopplung) ----------
// 5 gemeinsame Stücke (darunter Hängematte 178 & Feuerstelle 191) + 5 streng regionale Stücke je Live-Region.
// Sichtbarkeit streng über ZEIT (Punkt 189), Freischaltung über unlockReg (12c-frei.js / 12d-stufen.js, Punkt 202).
// Alle Farben ausschließlich aus TOPF.* (Punkt 195).

const _d198 = (id, n, desc, m, r, c, c2, zeit, unl, bau) => {
  DEKO_KAT[id] = {
    n, desc, unlock: unl ? 'deko:' + id : '', r, m, s: 1, bau: id,
    std: { n, c, c2 }
  };
  ZEIT['deko:' + id] = zeit;
  if (unl) unlockReg('deko:' + id, Object.assign({ cat: 'deko', label: n }, unl));
  MOEBEL[id] = bau;
};

// ===== 5 gemeinsame Deko-Objekte (alle Regionen) =====
_d198('topfgruppe', 'Topfgruppe', 'Drei verschieden große Tontöpfe mit frischen Kräutern.', [0.36, 0.3], 0.38, TOPF.terrakotta, TOPF.blattgruen, 0,
  { defaultFree: true, hint: 'Von Anfang an verfügbar' },
  (T, c, c2) => {
    [[0, 0, 0.14, 0.1, 0.24, 0.14], [-0.18, 0.1, 0.1, 0.07, 0.17, 0.1], [0.17, 0.08, 0.085, 0.06, 0.14, 0.09]].forEach(([x, z, rt, rb, h, cr], i) => {
      T.rund(rt, rb, h, 8, i === 1 ? TOPF.ocker : c, x, h / 2, z);
      T.rund(rt + 0.016, rt + 0.01, 0.035, 8, TOPF.bronze, x, h - 0.01, z);
      T.geo(new THREE.DodecahedronGeometry(cr, 0).scale(1.1, 0.78, 1.0), i === 2 ? TOPF.maigruen : c2, x, h + cr * 0.55, z, 0, i * 1.1, 0);
    });
  }
);

_d198('holzstapel', 'Holzstapel', 'Geschützter Brennholzstapel für Igel und nützliche Insekten.', [0.58, 0.26], 0.56, TOPF.holz, TOPF.dunkelholz, 0,
  { defaultFree: true, hint: 'Von Anfang an verfügbar' },
  (T, c, c2) => {
    [-0.48, 0.48].forEach((x) => T.kasten(0.05, 0.66, 0.42, c2, x, 0.33, 0));
    T.kasten(1.06, 0.04, 0.48, TOPF.schiefer, 0, 0.67, 0, 0.08);
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 6; i++) {
        const x = -0.36 + i * 0.145 + (row % 2 ? 0.04 : -0.02);
        if (Math.abs(x) > 0.41) continue;
        T.rund(0.058, 0.06, 0.38, 6, (i + row) % 2 ? c : TOPF.sand, x, 0.08 + row * 0.125, 0, Math.PI / 2, 0, 0);
      }
    }
  }
);

_d198('vogeltraenke', 'Vogeltränke', 'Flache Schale auf einem Sockel: lockt Singvögel und Bienen an.', [0.28, 0.28], 0.32, TOPF.schiefer, TOPF.meer, 0,
  { defaultFree: false, year: 1, goal: 'ernte1', hint: 'Nach der ersten Ernte oder ab Hobbygärtner' },
  (T, c, c2) => {
    T.rund(0.18, 0.22, 0.08, 8, c, 0, 0.04, 0);
    T.rund(0.075, 0.1, 0.42, 8, c, 0, 0.28, 0);
    T.rund(0.28, 0.12, 0.1, 10, c, 0, 0.52, 0);
    T.rund(0.23, 0.21, 0.03, 10, c2, 0, 0.56, 0);
  }
);

_d198('haengematte', 'Hängematte', 'Zum Ausruhen und Lesen in der Sonne (Punkt 178).', [0.95, 0.42], 0.85, TOPF.papier, TOPF.holz, 0,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    [-0.95, 0.95].forEach((x) => {
      T.kasten(0.07, 0.98, 0.07, c2, x, 0.49, 0, 0, 0, x < 0 ? 0.28 : -0.28);
      T.kasten(0.08, 0.06, 0.62, c2, x * 0.9, 0.03, 0);
    });
    T.kasten(1.66, 0.06, 0.07, c2, 0, 0.04, 0);
    // Hängendes Tuch aus drei leicht gewölbten Segmenten
    T.kasten(0.68, 0.04, 0.56, c, 0, 0.48, 0);
    T.kasten(0.42, 0.04, 0.52, TOPF.terrakotta, -0.48, 0.58, 0, 0, 0, -0.45);
    T.kasten(0.42, 0.04, 0.52, TOPF.terrakotta, 0.48, 0.58, 0, 0, 0, 0.45);
    // Seile zu den Pfosten
    [-0.78, 0.78].forEach((x) => T.kasten(0.32, 0.025, 0.04, TOPF.stroh, x, 0.76, 0, 0, 0, x < 0 ? -0.52 : 0.52));
  }
);

_d198('feuerstelle', 'Feuerstelle', 'Wärmender Steinkreis mit Holz und sanfter Glut am Abend (Punkt 191).', [0.46, 0.46], 0.5, TOPF.schiefer, TOPF.zinnober, 0,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      T.geo(new THREE.DodecahedronGeometry(0.11 + (i % 2) * 0.02, 0).scale(1.1, 0.72, 1.0), i % 3 ? c : TOPF.sand, Math.cos(a) * 0.34, 0.07, Math.sin(a) * 0.34, 0, a, 0);
    }
    T.rund(0.27, 0.27, 0.04, 10, TOPF.kohle, 0, 0.025, 0);
    [0.5, -0.5, 1.6].forEach((r) => T.kasten(0.38, 0.055, 0.06, TOPF.dunkelholz, 0, 0.09, 0, 0.14, r, 0.1));
    T.geo(new THREE.ConeGeometry(0.08, 0.2, 6), TOPF.ocker, 0, 0.16, 0);
    T.geo(new THREE.ConeGeometry(0.05, 0.14, 5), c2, 0.02, 0.14, -0.02);
  }
);

// ===== 1. Süddeutschland (mitteleuropa) =====
const _Z_ME = { mitteleuropa: 0, alle: NIE };
_d198('milchkanne', 'Alte Milchkanne', 'Metallkanne bepflanzt mit Wiesenblumen.', [0.22, 0.22], 0.24, TOPF.schieferblau, TOPF.ocker, _Z_ME,
  { defaultFree: true, hint: 'Von Anfang an in Süddeutschland' },
  (T, c, c2) => {
    T.rund(0.1, 0.14, 0.36, 9, c, 0, 0.18, 0);
    T.rund(0.065, 0.1, 0.12, 9, c, 0, 0.42, 0);
    T.rund(0.075, 0.075, 0.03, 9, TOPF.schiefer, 0, 0.48, 0);
    [[0.05, 0.04, TOPF.zinnober], [-0.05, -0.03, c2], [0.02, -0.05, TOPF.papier]].forEach(([x, z, col]) =>
      T.geo(new THREE.DodecahedronGeometry(0.06, 0), col, x, 0.56, z)
    );
  }
);
_d198('gartenzwerg', 'Gartenzwerg', 'Kleiner Gartenklassiker mit rotem Spitzhut.', [0.18, 0.18], 0.22, TOPF.zinnober, TOPF.schieferblau, _Z_ME,
  { defaultFree: false, year: 1, hint: 'Ab Stufe Hobbygärtner' },
  (T, c, c2) => {
    T.rund(0.11, 0.13, 0.26, 7, c2, 0, 0.13, 0);
    T.geo(new THREE.SphereGeometry(0.09, 7, 6), TOPF.sand, 0, 0.33, 0);
    T.geo(new THREE.ConeGeometry(0.1, 0.24, 7), c, 0, 0.5, 0);
    T.geo(new THREE.DodecahedronGeometry(0.07, 0).scale(1.1, 0.85, 0.7), TOPF.papier, 0, 0.28, 0.07);
  }
);
_d198('rosenkugel', 'Rosenkugel', 'Glänzende Glaskugel auf einem Holzstab.', [0.16, 0.16], 0.18, TOPF.meer, TOPF.holz, _Z_ME,
  { defaultFree: false, year: 1, goal: 'ernte1', hint: 'Nach der ersten Ernte' },
  (T, c, c2) => {
    T.rund(0.02, 0.025, 0.62, 6, c2, 0, 0.31, 0);
    T.geo(new THREE.SphereGeometry(0.13, 12, 10), c, 0, 0.68, 0);
  }
);
_d198('wagenrad', 'Wagenrad aus Holz', 'Altes Speichenrad als Gartenschmuck.', [0.14, 0.42], 0.44, TOPF.holz, TOPF.dunkelholz, _Z_ME,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    T.geo(new THREE.TorusGeometry(0.36, 0.04, 6, 12), c, 0, 0.4, 0, 0, Math.PI / 2, 0);
    for (let i = 0; i < 6; i++) T.kasten(0.035, 0.68, 0.035, c2, 0, 0.4, 0, i * Math.PI / 6, 0, 0);
    T.rund(0.06, 0.06, 0.1, 8, c2, 0, 0.4, 0, 0, 0, Math.PI / 2);
  }
);
_d198('kraeuterschnecke', 'Kräuterschnecke', 'Kleine Steinspirale für Thymian, Salbei und Eidechsen.', [0.62, 0.62], 0.64, TOPF.sand, TOPF.blattgruen, _Z_ME,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    for (let i = 0; i < 14; i++) {
      const a = i * 0.55, r = 0.5 - i * 0.028, y = 0.07 + i * 0.024;
      T.geo(new THREE.DodecahedronGeometry(0.095, 0).scale(1.2, 0.85, 1.0), i % 2 ? c : TOPF.schiefer, Math.cos(a) * r, y, Math.sin(a) * r);
    }
    T.rund(0.4, 0.46, 0.14, 9, TOPF.dunkelholz, 0, 0.07, 0);
    T.rund(0.24, 0.3, 0.18, 8, TOPF.dunkelholz, 0, 0.2, 0);
    [[0.18, 0.26, 0.14], [-0.22, 0.2, -0.18], [0, 0.38, 0]].forEach(([x, y, z]) => T.geo(new THREE.DodecahedronGeometry(0.085, 0), c2, x, y, z));
  }
);

// ===== 2. Ligurien (mittelmeer) =====
const _Z_MM = { mittelmeer: 0, alle: NIE };
_d198('amphore', 'Terrakotta-Amphore', 'Bauchiger Tonkrug aus ligurischer Erde.', [0.28, 0.28], 0.3, TOPF.terrakotta, TOPF.bronze, _Z_MM,
  { defaultFree: true, hint: 'Von Anfang an in Ligurien' },
  (T, c, c2) => {
    T.rund(0.14, 0.09, 0.24, 10, c, 0, 0.12, 0);
    T.rund(0.19, 0.14, 0.26, 10, c, 0, 0.36, 0);
    T.rund(0.08, 0.14, 0.18, 10, c, 0, 0.56, 0);
    T.rund(0.105, 0.09, 0.04, 10, c2, 0, 0.65, 0);
  }
);
_d198('fliesenbank', 'Fliesenbank', 'Gemusterte Maiolica-Bank für sonnige Terrassen.', [0.68, 0.26], 0.68, TOPF.papier, TOPF.meer, _Z_MM,
  { defaultFree: false, year: 1, hint: 'Ab Stufe Hobbygärtner' },
  (T, c, c2) => {
    [-0.45, 0.45].forEach((x) => T.kasten(0.16, 0.38, 0.36, TOPF.sand, x, 0.19, 0));
    T.kasten(1.18, 0.08, 0.4, c, 0, 0.41, 0);
    [-0.36, -0.12, 0.12, 0.36].forEach((x, i) => T.kasten(0.18, 0.02, 0.32, i % 2 ? c2 : TOPF.ocker, x, 0.455, 0));
  }
);
_d198('orci', 'Zitronenkübel (Orci)', 'Großer verzierter Terrakotta-Kübel.', [0.36, 0.36], 0.38, TOPF.terrakotta, TOPF.ocker, _Z_MM,
  { defaultFree: false, year: 1, goal: 'ernte1', hint: 'Nach der ersten Ernte' },
  (T, c, c2) => {
    T.rund(0.32, 0.22, 0.48, 12, c, 0, 0.24, 0);
    T.rund(0.35, 0.33, 0.06, 12, c2, 0, 0.48, 0);
    T.rund(0.28, 0.28, 0.03, 10, TOPF.dunkelholz, 0, 0.495, 0);
    T.geo(new THREE.DodecahedronGeometry(0.18, 0), TOPF.waldgruen, 0, 0.64, 0);
  }
);
_d198('oellampe', 'Stein-Öllampe', 'Warmes Abendlicht aus Terrakotta und Naturstein (Punkt 191).', [0.22, 0.22], 0.25, TOPF.sand, TOPF.ocker, _Z_MM,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    T.rund(0.14, 0.17, 0.56, 8, c, 0, 0.28, 0);
    T.kasten(0.26, 0.06, 0.26, c, 0, 0.58, 0);
    T.rund(0.11, 0.08, 0.14, 8, TOPF.terrakotta, 0, 0.68, 0);
    T.geo(new THREE.ConeGeometry(0.045, 0.11, 5), c2, 0, 0.78, 0);
  }
);
_d198('fischernetz', 'Altes Fischernetz', 'Dekoratives Netz mit Kork-Bojen auf einem Holzgestell.', [0.56, 0.18], 0.55, TOPF.stroh, TOPF.meer, _Z_MM,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    [-0.46, 0.46].forEach((x) => T.kasten(0.06, 0.92, 0.06, TOPF.holz, x, 0.46, 0));
    T.kasten(1.04, 0.06, 0.06, TOPF.holz, 0, 0.9, 0);
    T.kasten(0.84, 0.54, 0.025, c, 0, 0.58, 0.02);
    [-0.28, 0, 0.28].forEach((x, i) => T.geo(new THREE.SphereGeometry(0.05, 6, 5), i === 1 ? TOPF.terrakotta : c2, x, 0.84, 0.04));
  }
);

// ===== 3. Tōhoku (ostasien) =====
const _Z_OA = { ostasien: 0, alle: NIE };
_d198('trittsteine', 'Trittsteine (Tobi-ishi)', 'Unregelmäßige Natursteine für den stillen Gartenpfad.', [0.62, 0.34], 0.55, TOPF.schiefer, TOPF.waldgruen, _Z_OA,
  { defaultFree: true, hint: 'Von Anfang an in Tōhoku' },
  (T, c, c2) => {
    [[-0.38, -0.06, 0.2], [0, 0.08, 0.18], [0.36, -0.04, 0.19]].forEach(([x, z, r], i) => {
      T.geo(new THREE.CylinderGeometry(r, r * 1.06, 0.055, 7), i === 1 ? TOPF.sand : c, x, 0.028, z);
    });
    T.geo(new THREE.DodecahedronGeometry(0.08, 0).scale(1.4, 0.5, 1.2), c2, -0.18, 0.03, 0.18);
  }
);
_d198('furin', 'Windglöckchen (Fūrin)', 'Glöckchen mit Papierstreifen, klingt sanft im Sommerwind.', [0.22, 0.22], 0.25, TOPF.meer, TOPF.holz, _Z_OA,
  { defaultFree: false, year: 1, hint: 'Ab Stufe Hobbygärtner' },
  (T, c, c2) => {
    T.kasten(0.05, 1.15, 0.05, c2, -0.14, 0.58, 0);
    T.kasten(0.32, 0.04, 0.04, c2, 0, 1.12, 0);
    T.geo(new THREE.SphereGeometry(0.07, 8, 6), c, 0.1, 0.98, 0);
    T.kasten(0.05, 0.22, 0.01, TOPF.papier, 0.1, 0.78, 0);
  }
);
_d198('tsukubai', 'Wasserbecken (Tsukubai)', 'Niedriges Steinbecken mit Bambuskelle.', [0.34, 0.34], 0.36, TOPF.schiefer, TOPF.stroh, _Z_OA,
  { defaultFree: false, year: 1, goal: 'ernte1', hint: 'Nach der ersten Ernte' },
  (T, c, c2) => {
    T.rund(0.26, 0.24, 0.32, 9, c, 0, 0.16, 0);
    T.rund(0.18, 0.18, 0.03, 9, TOPF.meer, 0, 0.32, 0);
    T.kasten(0.46, 0.035, 0.04, c2, 0, 0.34, 0.14);
  }
);
_d198('chochin', 'Papierlaterne (Chōchin)', 'Warmes Abendlicht aus Holz und Papier (Punkt 191).', [0.24, 0.24], 0.28, TOPF.papier, TOPF.zinnober, _Z_OA,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    T.kasten(0.05, 1.25, 0.05, TOPF.dunkelholz, -0.14, 0.62, 0);
    T.kasten(0.32, 0.045, 0.045, TOPF.dunkelholz, 0, 1.22, 0);
    T.rund(0.12, 0.12, 0.32, 10, c, 0.12, 0.98, 0);
    T.rund(0.11, 0.11, 0.04, 10, c2, 0.12, 1.14, 0);
    T.rund(0.11, 0.11, 0.04, 10, c2, 0.12, 0.82, 0);
  }
);
_d198('iwakura', 'Moos-Steininsel', 'Ruhige Ecke aus Moos und Zierfelsen.', [0.48, 0.42], 0.46, TOPF.waldgruen, TOPF.schiefer, _Z_OA,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    T.geo(new THREE.DodecahedronGeometry(0.36, 0).scale(1.25, 0.35, 1.05), c, 0, 0.08, 0);
    T.geo(new THREE.DodecahedronGeometry(0.2, 0).scale(0.95, 1.25, 0.85), c2, -0.1, 0.28, -0.04, 0, 0.5, 0);
    T.geo(new THREE.DodecahedronGeometry(0.12, 0).scale(1.2, 0.85, 1.0), TOPF.sand, 0.16, 0.2, 0.08, 0, 1.2, 0);
  }
);

// ===== 4. Südisland (nordeuropa) =====
const _Z_NE = { nordeuropa: 0, alle: NIE };
_d198('varda', 'Steinmännchen (Varða)', 'Geschichtete Basaltsteine als stiller Wegweiser.', [0.26, 0.26], 0.28, TOPF.schiefer, TOPF.kohle, _Z_NE,
  { defaultFree: true, hint: 'Von Anfang an in Südisland' },
  (T, c, c2) => {
    [[0.22, 0.06], [0.16, 0.17], [0.12, 0.27], [0.08, 0.36], [0.05, 0.43]].forEach(([r, y], i) =>
      T.geo(new THREE.DodecahedronGeometry(r, 0).scale(1.25, 0.52, 1.05), i % 2 ? c2 : c, 0, y, 0, 0, i * 0.9, 0)
    );
  }
);
_d198('treibholz', 'Treibholz-Skulptur', 'Silbergraues Strandholz von der Südküste.', [0.46, 0.26], 0.44, TOPF.sand, TOPF.schiefer, _Z_NE,
  { defaultFree: false, year: 1, hint: 'Ab Stufe Hobbygärtner' },
  (T, c, c2) => {
    T.kasten(0.82, 0.14, 0.24, c, 0, 0.22, 0, 0, 0.08, 0);
    T.kasten(0.16, 0.22, 0.2, c2, -0.26, 0.11, 0);
    T.kasten(0.16, 0.22, 0.2, c2, 0.26, 0.11, 0);
  }
);
_d198('lavafindling', 'Lava-Findling', 'Markanter vulkanischer Gartenstein mit Flechten.', [0.38, 0.36], 0.38, TOPF.kohle, TOPF.maigruen, _Z_NE,
  { defaultFree: false, year: 1, goal: 'ernte1', hint: 'Nach der ersten Ernte' },
  (T, c, c2) => {
    T.geo(new THREE.DodecahedronGeometry(0.32, 0).scale(1.15, 0.85, 1.05), c, 0, 0.22, 0, 0.2, 0.7, 0);
    T.geo(new THREE.DodecahedronGeometry(0.1, 0).scale(1.3, 0.45, 1.0), c2, 0.1, 0.42, 0.08);
  }
);
_d198('sturmlaterne', 'Sturmlaterne', 'Leuchtet warm in den langen Winterabenden (Punkt 191).', [0.22, 0.22], 0.24, TOPF.kohle, TOPF.ocker, _Z_NE,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    T.kasten(0.06, 1.08, 0.06, c, 0, 0.54, 0);
    T.kasten(0.24, 0.04, 0.24, c, 0, 1.08, 0);
    T.rund(0.09, 0.09, 0.22, 8, c2, 0, 1.2, 0);
    T.geo(new THREE.ConeGeometry(0.14, 0.1, 6), c, 0, 1.35, 0);
  }
);
_d198('alfhol', 'Elfenhaus (Álfhól)', 'Kleines buntes Häuschen mit Torfdach auf einem Fels.', [0.34, 0.3], 0.35, TOPF.zinnober, TOPF.waldgruen, _Z_NE,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    T.geo(new THREE.DodecahedronGeometry(0.28, 0).scale(1.15, 0.65, 1.0), TOPF.schiefer, 0, 0.14, 0);
    T.kasten(0.24, 0.22, 0.22, c, 0, 0.36, 0);
    T.kasten(0.07, 0.13, 0.02, TOPF.ocker, 0, 0.32, 0.115);
    T.kasten(0.3, 0.08, 0.28, c2, 0, 0.5, 0);
  }
);

// ===== 5. New York (nordamerika) =====
const _Z_NA = { nordamerika: 0, alle: NIE };
_d198('milchkiste', 'Milchkisten-Hocker', 'Stabiler Hocker aus gestapelten Milchkisten.', [0.22, 0.22], 0.24, TOPF.meer, TOPF.zinnober, _Z_NA,
  { defaultFree: true, hint: 'Von Anfang an in New York' },
  (T, c, c2) => {
    T.kasten(0.34, 0.32, 0.34, c, 0, 0.16, 0);
    T.kasten(0.3, 0.04, 0.3, c2, 0, 0.33, 0);
  }
);
_d198('reifenkuebel', 'Autoreifen-Kübel', 'Bemalter Reifen-Pflanzkübel aus den 1970ern.', [0.36, 0.36], 0.38, TOPF.zinnober, TOPF.blattgruen, _Z_NA,
  { defaultFree: false, year: 1, hint: 'Ab Stufe Hobbygärtner' },
  (T, c, c2) => {
    T.geo(new THREE.TorusGeometry(0.24, 0.11, 7, 12), c, 0, 0.12, 0, Math.PI / 2, 0, 0);
    T.rund(0.22, 0.22, 0.14, 10, TOPF.dunkelholz, 0, 0.1, 0);
    [[0.08, 0.06], [-0.08, -0.05], [0, 0.08]].forEach(([x, z]) => T.geo(new THREE.DodecahedronGeometry(0.09, 0), c2, x, 0.24, z));
  }
);
_d198('mosaikplatte', 'Scherben-Mosaik', 'Buntes DIY-Kunstwerk als Gartenweg-Platte.', [0.36, 0.36], 0.36, TOPF.papier, TOPF.meer, _Z_NA,
  { defaultFree: false, year: 1, goal: 'ernte1', hint: 'Nach der ersten Ernte' },
  (T, c, c2) => {
    T.kasten(0.64, 0.045, 0.64, c, 0, 0.022, 0);
    [[-0.14, -0.14, c2], [0.14, -0.14, TOPF.ocker], [-0.14, 0.14, TOPF.terrakotta], [0.14, 0.14, TOPF.blattgruen], [0, 0, TOPF.zinnober]].forEach(([x, z, col]) =>
      T.kasten(0.16, 0.015, 0.16, col, x, 0.048, z, 0, 0.25, 0)
    );
  }
);
_d198('laternenpfahl', 'DIY-Laternenpfahl', 'Warmes Abendlicht für den Block-Garten (Punkt 191).', [0.22, 0.22], 0.24, TOPF.schiefer, TOPF.ocker, _Z_NA,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    T.rund(0.045, 0.06, 1.55, 8, c, 0, 0.77, 0);
    T.kasten(0.42, 0.04, 0.04, c, 0.14, 1.52, 0);
    T.geo(new THREE.SphereGeometry(0.1, 8, 7), c2, 0.28, 1.44, 0);
  }
);
_d198('pinwand', 'Community-Pinwand', 'Holzrahmen mit bunten Zetteln für den Nachbarschafts-Treff.', [0.5, 0.16], 0.48, TOPF.holz, TOPF.papier, _Z_NA,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    [-0.4, 0.4].forEach((x) => T.kasten(0.06, 1.15, 0.06, c, x, 0.58, 0));
    T.kasten(0.88, 0.62, 0.05, c, 0, 0.88, 0);
    T.kasten(0.76, 0.5, 0.02, TOPF.sand, 0, 0.88, 0.03);
    [[-0.2, 0.96, c2], [0.05, 0.9, TOPF.ocker], [0.24, 0.98, TOPF.zinnober], [-0.08, 0.76, TOPF.meer]].forEach(([x, y, col]) =>
      T.kasten(0.14, 0.16, 0.012, col, x, y, 0.045)
    );
  }
);

// ===== 6. Xochimilco (mesoamerika) =====
const _Z_MA = { mesoamerika: 0, alle: NIE };
_d198('petate', 'Binsenmatte (Petate)', 'Geflochtene Matte zum Sitzen oder Saatgut trocknen.', [0.58, 0.36], 0.55, TOPF.stroh, TOPF.ocker, _Z_MA,
  { defaultFree: true, hint: 'Von Anfang an in Xochimilco' },
  (T, c, c2) => {
    T.kasten(1.06, 0.03, 0.64, c, 0, 0.015, 0);
    [-0.42, 0.42].forEach((x) => T.kasten(0.06, 0.036, 0.64, c2, x, 0.018, 0));
  }
);
_d198('tonschalen', 'Bemalte Tonschalen', 'Schlichte Schalen mit geometrischen Mustern.', [0.3, 0.28], 0.32, TOPF.terrakotta, TOPF.ocker, _Z_MA,
  { defaultFree: false, year: 1, hint: 'Ab Stufe Hobbygärtner' },
  (T, c, c2) => {
    [[0, 0, 0.18, 0.09], [-0.18, 0.14, 0.12, 0.07]].forEach(([x, z, r, h], i) => {
      T.rund(r, r * 0.62, h, 10, i ? c2 : c, x, h / 2, z);
      T.rund(r * 0.9, r * 0.9, 0.015, 10, TOPF.dunkelholz, x, h - 0.005, z);
    });
  }
);
_d198('metate', 'Metate (Reibstein)', 'Traditioneller Stein zum Mahlen von Mais.', [0.32, 0.22], 0.32, TOPF.schiefer, TOPF.kohle, _Z_MA,
  { defaultFree: false, year: 1, goal: 'ernte1', hint: 'Nach der ersten Ernte' },
  (T, c, c2) => {
    T.kasten(0.52, 0.07, 0.34, c, 0, 0.14, 0, 0, 0, 0.14);
    [-0.18, 0.18].forEach((x) => T.kasten(0.08, 0.12, 0.28, c2, x, 0.06, 0));
    T.rund(0.04, 0.04, 0.38, 7, c2, 0.04, 0.2, 0, Math.PI / 2, 0, 0);
  }
);
_d198('kienspan', 'Ton-Fackelhalter', 'Warmes Abendlicht aus gebranntem Ton (Punkt 191).', [0.22, 0.22], 0.25, TOPF.terrakotta, TOPF.ocker, _Z_MA,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    T.rund(0.14, 0.1, 0.72, 8, c, 0, 0.36, 0);
    T.rund(0.16, 0.11, 0.14, 8, TOPF.dunkelholz, 0, 0.78, 0);
    T.geo(new THREE.ConeGeometry(0.065, 0.18, 6), c2, 0, 0.92, 0);
  }
);
_d198('cempasuchil', 'Cempasúchil-Kranz', 'Leuchtender Blumenkranz aus Studentenblumen.', [0.32, 0.32], 0.34, TOPF.ocker, TOPF.blattgruen, _Z_MA,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    T.geo(new THREE.TorusGeometry(0.24, 0.065, 7, 12), c2, 0, 0.06, 0, Math.PI / 2, 0, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      T.geo(new THREE.SphereGeometry(0.055, 6, 5), i % 2 ? c : TOPF.zinnober, Math.cos(a) * 0.24, 0.11, Math.sin(a) * 0.24);
    }
  }
);

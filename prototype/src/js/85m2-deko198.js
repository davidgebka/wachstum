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

_d198('haengematte', 'Hängematte', 'Zum Ausruhen und Lesen in der Sonne.', [0.95, 0.42], 0.85, TOPF.papier, TOPF.holz, 0,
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

_d198('feuerstelle', 'Feuerstelle', 'Wärmender Steinkreis mit Holz und sanfter Glut am Abend.', [0.46, 0.46], 0.5, TOPF.schiefer, TOPF.zinnober, 0,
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
_d198('oellampe', 'Stein-Öllampe', 'Warmes Abendlicht aus Terrakotta und Naturstein.', [0.22, 0.22], 0.25, TOPF.sand, TOPF.ocker, _Z_MM,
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
_d198('chochin', 'Papierlaterne (Chōchin)', 'Warmes Abendlicht aus Holz und Papier.', [0.24, 0.24], 0.28, TOPF.papier, TOPF.zinnober, _Z_OA,
  { defaultFree: false, year: 2, hint: 'Ab Stufe Beetkenner' },
  (T, c, c2) => {
    T.kasten(0.05, 1.25, 0.05, TOPF.dunkelholz, -0.14, 0.62, 0);
    T.kasten(0.32, 0.045, 0.045, TOPF.dunkelholz, 0, 1.22, 0);
    T.rund(0.12, 0.12, 0.32, 10, c, 0.12, 0.98, 0);
    T.rund(0.11, 0.11, 0.04, 10, c2, 0.12, 1.14, 0);
    T.rund(0.11, 0.11, 0.04, 10, c2, 0.12, 0.82, 0);
  }
);
_d198('katzenschrein', 'Katzenschrein (Neko-Hokora)', 'Kleiner Schrein auf Steinsockel mit rotem Gestell, dunklem Dach, Torii und Winkekatze.', [0.38, 0.38], 0.44, TOPF.zinnober, TOPF.holz, _Z_OA,
  { defaultFree: true, hint: 'Von Anfang an in Tōhoku' },
  (T, c, c2) => {
    // Breiter bemooster Steinsockel mit Trittstufe
    T.kasten(0.68, 0.1, 0.58, TOPF.schiefer, 0, 0.05, 0.02);
    T.kasten(0.38, 0.05, 0.16, TOPF.schiefer, 0, 0.025, 0.36);
    T.kasten(0.18, 0.04, 0.14, TOPF.waldgruen, -0.24, 0.11, -0.18);
    // Rote Eckpfeiler & Zedernhäuschen (Stil Bild 4)
    T.kasten(0.42, 0.42, 0.34, c2, 0, 0.31, -0.04);
    [[-0.21, 0.12], [0.21, 0.12], [-0.21, -0.2], [0.21, -0.2]].forEach(([x, z]) => {
      T.kasten(0.045, 0.44, 0.045, c, x, 0.32, z);
    });
    // Rote Brüstung & Gitter-Akzente links/rechts
    T.kasten(0.48, 0.035, 0.4, c, 0, 0.14, -0.04);
    T.kasten(0.015, 0.24, 0.22, TOPF.waldgruen, -0.215, 0.32, -0.04);
    T.kasten(0.015, 0.24, 0.22, TOPF.waldgruen, 0.215, 0.32, -0.04);
    // Offene Nische (dunkel) + größere weiße Winkekatze (Maneki-neko)
    T.kasten(0.28, 0.28, 0.04, TOPF.kohle, 0, 0.29, 0.125);
    T.rund(0.072, 0.09, 0.13, 10, TOPF.schnee, 0, 0.215, 0.155);
    T.rund(0.068, 0.068, 0.075, 10, TOPF.schnee, 0, 0.31, 0.165);
    T.rund(0.072, 0.072, 0.022, 10, c, 0, 0.275, 0.162); // rotes Halsband
    T.rund(0.02, 0.02, 0.02, 8, TOPF.ocker, 0, 0.265, 0.232); // Glöckchen
    T.geo(new THREE.ConeGeometry(0.028, 0.055, 4), TOPF.schnee, -0.04, 0.365, 0.165);
    T.geo(new THREE.ConeGeometry(0.028, 0.055, 4), TOPF.schnee, 0.04, 0.365, 0.165);
    T.kasten(0.026, 0.09, 0.026, TOPF.schnee, 0.072, 0.305, 0.185); // winkende Pfote
    // Geschwungenes dunkles Schiefer-/Kupferdach mit First
    T.kasten(0.62, 0.055, 0.54, TOPF.schiefer, 0, 0.54, -0.03);
    T.kasten(0.5, 0.055, 0.44, TOPF.schiefer, 0, 0.59, -0.03);
    T.kasten(0.34, 0.055, 0.32, TOPF.waldgruen, 0, 0.64, -0.03);
    T.kasten(0.64, 0.045, 0.065, TOPF.dunkelholz, 0, 0.68, -0.03);
    T.kasten(0.68, 0.025, 0.05, c, -0.0, 0.51, 0.23); // rote Dachtraufe vorn
    // Kleines Torii-Tor mit dunkler Kappe (Kasagi)
    T.kasten(0.04, 0.38, 0.04, c, -0.23, 0.19, 0.28);
    T.kasten(0.04, 0.38, 0.04, c, 0.23, 0.19, 0.28);
    T.kasten(0.54, 0.036, 0.052, c, 0, 0.37, 0.28);
    T.kasten(0.58, 0.024, 0.062, TOPF.kohle, 0, 0.4, 0.28);
    T.kasten(0.45, 0.026, 0.032, c, 0, 0.3, 0.28);
    // Papier-Shide (kleine weiße Streifen) & Opfer-Schälchen
    T.kasten(0.028, 0.055, 0.01, TOPF.schnee, -0.08, 0.27, 0.295);
    T.kasten(0.028, 0.055, 0.01, TOPF.schnee, 0.08, 0.27, 0.295);
    T.rund(0.05, 0.038, 0.028, 8, TOPF.papier, 0, 0.115, 0.25);
  }
);
_d198('kotoji', 'Steinlaterne (Kotoji-tōrō)', 'Zweibeinige Steinlaterne mit weitem Schirmdach. Kann abends angezündet werden.', [0.36, 0.3], 0.42, TOPF.schiefer, TOPF.waldgruen, _Z_OA,
  { defaultFree: true, hint: 'Von Anfang an in Tōhoku' },
  (T, c, c2, g, o) => {
    const an = !!(o && o.an);
    // Zwei geschwungene Steinbeine im Bogen
    T.stab([-0.22, 0.0, 0], [-0.07, 0.46, 0], 0.048, c, 6);
    T.stab([0.22, 0.0, 0], [0.07, 0.46, 0], 0.048, c, 6);
    T.kasten(0.14, 0.05, 0.14, c, -0.22, 0.025, 0);
    T.kasten(0.14, 0.05, 0.14, c, 0.22, 0.025, 0);
    // Mittelblock + Sockelplatte
    T.kasten(0.24, 0.1, 0.24, c, 0, 0.5, 0);
    T.rund(0.22, 0.18, 0.07, 6, c, 0, 0.58, 0);
    // Laternenkammer (Feuerbox)
    T.rund(0.14, 0.14, 0.18, 6, an ? TOPF.ocker : TOPF.kohle, 0, 0.7, 0);
    [0, 1, 2, 3].forEach((i) => {
      const a = i * Math.PI / 2;
      T.kasten(0.032, 0.19, 0.032, c, Math.cos(a) * 0.125, 0.7, Math.sin(a) * 0.125);
    });
    if (an && typeof T.licht === 'function') T.licht(0, 0.7, 0, 1.0);
    // Breites geschwungenes Schirmdach + Moos + Lotusknauf (Hoju)
    T.rund(0.08, 0.34, 0.11, 6, c, 0, 0.84, 0);
    T.rund(0.12, 0.28, 0.03, 6, c2, 0, 0.88, 0);
    T.rund(0.045, 0.075, 0.08, 8, c, 0, 0.93, 0);
  }
);
_d198('steinpagode', 'Steinpagode (Sekitō)', 'Mehrstufige, bemooste Steinpagode für einen stillen Platz im Garten.', [0.32, 0.32], 0.46, TOPF.schiefer, TOPF.waldgruen, _Z_OA,
  { defaultFree: true, hint: 'Von Anfang an in Tōhoku' },
  (T, c, c2) => {
    // Steinsockel mit Moos
    T.kasten(0.46, 0.1, 0.46, c, 0, 0.05, 0);
    T.kasten(0.36, 0.08, 0.36, c, 0, 0.14, 0);
    T.kasten(0.16, 0.04, 0.12, c2, 0.15, 0.12, 0.14);
    // 4 Stufen aus Kern + auskragendem Dach + Mooskante
    let y = 0.18;
    for (let i = 0; i < 4; i++) {
      const s = 1 - i * 0.14;
      const wK = 0.2 * s, hK = 0.15 * s + 0.03;
      const wD = 0.42 * s, hD = 0.065;
      T.kasten(wK, hK, wK, c, 0, y + hK / 2, 0);
      y += hK;
      T.kasten(wD, hD, wD, c, 0, y + hD / 2, 0);
      T.kasten(wD * 0.88, 0.025, wD * 0.88, c2, 0, y + hD + 0.012, 0);
      y += hD + 0.01;
    }
    // Spitze (Sorin)
    T.rund(0.035, 0.06, 0.14, 8, c, 0, y + 0.07, 0);
    T.rund(0.018, 0.035, 0.1, 8, c, 0, y + 0.18, 0);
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
_d198('sturmlaterne', 'Sturmlaterne', 'Leuchtet warm in den langen Winterabenden.', [0.22, 0.22], 0.24, TOPF.kohle, TOPF.ocker, _Z_NE,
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
_d198('laternenpfahl', 'DIY-Laternenpfahl', 'Warmes Abendlicht für den Block-Garten.', [0.22, 0.22], 0.24, TOPF.schiefer, TOPF.ocker, _Z_NA,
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
_d198('kienspan', 'Ton-Fackelhalter', 'Warmes Abendlicht aus gebranntem Ton.', [0.22, 0.22], 0.25, TOPF.terrakotta, TOPF.ocker, _Z_MA,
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

// ===== Passende Cutout-SVG-Icons für alle 35 neuen Deko-Objekte =====
const _dSvg = (body) => '<svg viewBox="0 0 36 36" aria-hidden="true">' + body + '</svg>';
const DEKO_ICON = {
  seidenlaterne: (c, c2) => _dSvg('<path d="M18 2v5M18 28v6" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="2" stroke-linecap="round"/><ellipse cx="18" cy="17.5" rx="10" ry="10" fill="' + esc(c) + '"/><path d="M18 8v19M12.500 9.500c-2 5-2 11 0 16M23.500 9.500c2 5 2 11 0 16" fill="none" stroke="' + esc(TOPF.ocker) + '" stroke-width="1.3"/><path d="M13 6h10v3H13zM13 26h10v3H13z" fill="' + esc(c2) + '"/>'),
  krautturm: (c, c2) => _dSvg('<path d="M14 4h8v26h-8z" fill="' + esc(c) + '"/><path d="M10 30h16v3H10z" fill="' + esc(c2) + '"/><path d="M14 4h8v3h-8z" fill="' + esc(TOPF.altrosa) + '"/>' + [[12, 12], [24, 15], [12, 20], [24, 23], [12, 27]].map(([x, y]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="4.5" ry="3" fill="' + esc(TOPF.blattgruen) + '"/><ellipse cx="' + x + '" cy="' + (y - 1.200) + '" rx="2.400" ry="1.400" fill="' + esc(TOPF.maigruen) + '"/>').join('')),
  saattresor: (c, c2) => _dSvg('<path d="M6 5h24v25H6z" fill="' + esc(c2) + '"/><path d="M9 8h18v19H9z" fill="' + esc(c) + '"/><path d="M9 30v3M27 30v3" stroke="' + esc(TOPF.kohle) + '" stroke-width="2.4" stroke-linecap="round"/><path d="M18 23v-5M18 19c0-4 2-5 5-5 0 3-2 5-5 5zM18 20c0-3-2-4-5-4 0 3 2 4 5 4z" fill="' + esc(TOPF.waldgruen) + '" stroke="' + esc(TOPF.waldgruen) + '" stroke-width="1.2"/><circle cx="24.500" cy="24" r="1.6" fill="' + esc(TOPF.zinnober) + '"/>'),
  stumpf: (c, c2) => _dSvg('<path d="M9 23h18l3 10H6z" fill="' + esc(TOPF.holz) + '"/><ellipse cx="18" cy="23" rx="9" ry="2.6" fill="' + esc(TOPF.lehm) + '"/><path d="M13 14h10l-1.500 9h-7z" fill="' + esc(c) + '" stroke="' + esc(c2) + '" stroke-width="1.2" stroke-linejoin="round"/><ellipse cx="18" cy="10" rx="7" ry="5" fill="' + esc(TOPF.waldgruen) + '"/><circle cx="15" cy="9" r="1.8" fill="' + esc(TOPF.zinnober) + '"/><circle cx="21" cy="8" r="1.8" fill="' + esc(TOPF.ocker) + '"/>'),
  comal: (c, c2) => _dSvg('<path d="M5 30l2-9h5l1 9zM23 30l1-9h5l2 9z" fill="' + esc(c2) + '"/><path d="M18 18c3 4 5 6 4 9a4 4 0 0 1-8 0c-1-3 1-5 4-9z" fill="' + esc(TOPF.ocker) + '"/><path d="M18 23c1.500 2 2 3 1.500 4.500a1.600 1.600 0 0 1-3 0C16 26 16.500 25 18 23z" fill="' + esc(TOPF.zinnober) + '"/><ellipse cx="18" cy="17.500" rx="15" ry="4" fill="' + esc(c) + '"/><ellipse cx="13" cy="16.500" rx="4" ry="1.500" fill="' + esc(TOPF.creme) + '"/><ellipse cx="23" cy="17" rx="4" ry="1.500" fill="' + esc(TOPF.stroh) + '"/>'),
  erntekorb: (c, c2) => _dSvg('<path d="M8 17C8 3 28 3 28 17" fill="none" stroke="' + esc(c2) + '" stroke-width="2.2"/><circle cx="13" cy="16" r="4" fill="' + esc(TOPF.zinnober) + '"/><circle cx="20" cy="15" r="4" fill="' + esc(TOPF.ocker) + '"/><circle cx="25" cy="17" r="3.4" fill="' + esc(TOPF.blattgruen) + '"/><path d="M4 18h28l-4 13H8z" fill="' + esc(c) + '"/><path d="M6 23h24M7.500 27.500h21" stroke="' + esc(c2) + '" stroke-width="1.3"/>'),
  // 5 gemeinsame Objekte
  topfgruppe: (c, c2) => _dSvg(
    '<ellipse cx="18" cy="14" rx="5.5" ry="4.5" fill="' + esc(c2) + '"/>'
    + '<ellipse cx="10" cy="19" rx="4" ry="3.2" fill="' + esc(c2) + '"/>'
    + '<ellipse cx="26" cy="20" rx="3.8" ry="3" fill="' + esc(TOPF.maigruen) + '"/>'
    + '<path d="M13 18h10l-1.5 11h-7z" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.4" stroke-linejoin="round"/>'
    + '<path d="M6.5 22h7l-1 7h-5z" fill="' + esc(TOPF.ocker) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2" stroke-linejoin="round"/>'
    + '<path d="M22.5 23h7l-1 6h-5z" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2" stroke-linejoin="round"/>'
  ),
  holzstapel: (c, c2) => _dSvg(
    '<path d="M5 11h26v19H5z" fill="none" stroke="' + esc(c2) + '" stroke-width="2" stroke-linejoin="round"/>'
    + '<path d="M4 11l14-4 14 4" fill="none" stroke="' + esc(TOPF.schiefer) + '" stroke-width="2.4" stroke-linecap="round"/>'
    + [15, 20, 25].map((y, r) => [10, 18, 26].map((x, i) => '<circle cx="' + (x + (r % 2 ? 0 : 0)) + '" cy="' + y + '" r="2.6" fill="' + esc((i + r) % 2 ? c : TOPF.sand) + '" stroke="' + esc(c2) + '" stroke-width="1"/>').join('')).join('')
  ),
  vogeltraenke: (c, c2) => _dSvg(
    '<ellipse cx="18" cy="12" rx="11" ry="3.6" fill="' + esc(c2) + '" stroke="' + esc(c) + '" stroke-width="2"/>'
    + '<path d="M7 12c2 5 7 6 11 6s9-1 11-6" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.1"/>'
    + '<rect x="15.5" y="17" width="5" height="10" fill="' + esc(c) + '"/>'
    + '<path d="M11 29h14v-2.5H11z" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2" stroke-linejoin="round"/>'
  ),
  haengematte: (c, c2) => _dSvg(
    '<path d="M4 27L9 11M32 27L27 11M6 27h24" fill="none" stroke="' + esc(c2) + '" stroke-width="2.4" stroke-linecap="round"/>'
    + '<path d="M8 14Q18 27 28 14" fill="' + esc(c) + '" stroke="' + esc(TOPF.terrakotta) + '" stroke-width="2.2" stroke-linecap="round"/>'
    + '<path d="M11 16Q18 23.5 25 16" fill="none" stroke="' + esc(TOPF.terrakotta) + '" stroke-width="1.5"/>'
  ),
  feuerstelle: (c, c2) => _dSvg(
    '<ellipse cx="18" cy="25" rx="13" ry="5.5" fill="' + esc(TOPF.kohle) + '" stroke="' + esc(c) + '" stroke-width="2.4" stroke-dasharray="5 2.5"/>'
    + '<path d="M12 24l12-3M12 21l12 3" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="2.2" stroke-linecap="round"/>'
    + '<path d="M18 8c4 4 6 8 4 12a4.5 4.5 0 0 1-8 0c-2-4 0-8 4-12z" fill="' + esc(TOPF.ocker) + '"/>'
    + '<path d="M18 13c2 2.2 3 4.5 2 6.5a2.2 2.2 0 0 1-4 0c-1-2 0-4.3 2-6.5z" fill="' + esc(c2) + '"/>'
  ),
  // 1. Süddeutschland
  milchkanne: (c, c2) => _dSvg(
    '<circle cx="14" cy="10" r="2.8" fill="' + esc(TOPF.zinnober) + '"/><circle cx="22" cy="10" r="2.8" fill="' + esc(c2) + '"/><circle cx="18" cy="8" r="2.6" fill="' + esc(TOPF.papier) + '"/>'
    + '<path d="M14 12h8l2 5v12H12V17z" fill="' + esc(c) + '" stroke="' + esc(TOPF.schiefer) + '" stroke-width="1.4" stroke-linejoin="round"/>'
    + '<path d="M12 18h-2v6h2M24 18h2v6h-2" fill="none" stroke="' + esc(TOPF.schiefer) + '" stroke-width="1.5"/>'
  ),
  gartenzwerg: (c, c2) => _dSvg(
    '<path d="M18 5l7 11H11z" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2" stroke-linejoin="round"/>'
    + '<circle cx="18" cy="18" r="4" fill="' + esc(TOPF.sand) + '"/>'
    + '<path d="M13 19.5Q18 27 23 19.5z" fill="' + esc(TOPF.papier) + '"/>'
    + '<path d="M12 23h12l1 8H11z" fill="' + esc(c2) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2" stroke-linejoin="round"/>'
  ),
  rosenkugel: (c, c2) => _dSvg(
    '<path d="M18 16v15" stroke="' + esc(c2) + '" stroke-width="2.6" stroke-linecap="round"/>'
    + '<circle cx="18" cy="12" r="7.5" fill="' + esc(c) + '" stroke="' + esc(TOPF.tinte) + '" stroke-width="1.2"/>'
    + '<path d="M14 9a4 4 0 0 1 3-2" fill="none" stroke="' + esc(TOPF.papier) + '" stroke-width="1.8" stroke-linecap="round"/>'
  ),
  wagenrad: (c, c2) => _dSvg(
    '<circle cx="18" cy="18" r="12" fill="none" stroke="' + esc(c) + '" stroke-width="3.2"/>'
    + '<path d="M18 6v24M6 18h24M9.5 9.5l17 17M26.5 9.5l-17 17" stroke="' + esc(c2) + '" stroke-width="1.8"/>'
    + '<circle cx="18" cy="18" r="3" fill="' + esc(c2) + '"/>'
  ),
  kraeuterschnecke: (c, c2) => _dSvg(
    '<path d="M18 29c8 0 12-4.5 12-10S24 8 17 8 7 12 7 17s4 8 10 8 7-3 7-6.5-2.5-5-6-5-4.5 1.8-4.5 4" fill="none" stroke="' + esc(c) + '" stroke-width="3.2" stroke-linecap="round"/>'
    + '<circle cx="18" cy="17.5" r="2.6" fill="' + esc(c2) + '"/><circle cx="11" cy="13" r="2" fill="' + esc(c2) + '"/><circle cx="25" cy="22" r="2" fill="' + esc(c2) + '"/>'
  ),
  // 2. Ligurien
  amphore: (c, c2) => _dSvg(
    '<path d="M14 7h8v3l4 8c1.5 5-1 11-5 12h-6c-4-1-6.5-7-5-12l4-8z" fill="' + esc(c) + '" stroke="' + esc(c2) + '" stroke-width="1.5" stroke-linejoin="round"/>'
    + '<path d="M12 10c-3 0-4 3-2 6M24 10c3 0 4 3 2 6" fill="none" stroke="' + esc(c2) + '" stroke-width="1.6"/>'
  ),
  fliesenbank: (c, c2) => _dSvg(
    '<rect x="6" y="18" width="6" height="12" fill="' + esc(TOPF.sand) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2"/>'
    + '<rect x="24" y="18" width="6" height="12" fill="' + esc(TOPF.sand) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2"/>'
    + '<rect x="4" y="13" width="28" height="6" rx="1" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2"/>'
    + '<rect x="6" y="14.5" width="5" height="3" fill="' + esc(c2) + '"/><rect x="13" y="14.5" width="5" height="3" fill="' + esc(TOPF.ocker) + '"/><rect x="20" y="14.5" width="5" height="3" fill="' + esc(c2) + '"/>'
  ),
  orci: (c, c2) => _dSvg(
    '<ellipse cx="18" cy="11" rx="6" ry="5" fill="' + esc(TOPF.waldgruen) + '"/>'
    + '<path d="M9 15h18l-2.5 14h-13z" fill="' + esc(c) + '" stroke="' + esc(c2) + '" stroke-width="1.6" stroke-linejoin="round"/>'
    + '<rect x="7.5" y="13.5" width="21" height="3" rx="1" fill="' + esc(c2) + '"/>'
  ),
  oellampe: (c, c2) => _dSvg(
    '<rect x="13" y="17" width="10" height="13" rx="1" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.3"/>'
    + '<path d="M11 17h14" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="2" stroke-linecap="round"/>'
    + '<path d="M18 7c2.5 2.5 3.5 5 2 7.5a2.3 2.3 0 0 1-4 0c-1.5-2.5-.5-5 2-7.5z" fill="' + esc(c2) + '"/>'
  ),
  fischernetz: (c, c2) => _dSvg(
    '<path d="M7 30V8M29 30V8M5 9h26" fill="none" stroke="' + esc(TOPF.holz) + '" stroke-width="2.2" stroke-linecap="round"/>'
    + '<path d="M7 10Q18 22 29 10v14Q18 14 7 24z" fill="' + esc(c) + '" fill-opacity="0.7" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2"/>'
    + '<circle cx="11" cy="12" r="2.2" fill="' + esc(c2) + '"/><circle cx="18" cy="15" r="2.2" fill="' + esc(TOPF.terrakotta) + '"/><circle cx="25" cy="12" r="2.2" fill="' + esc(c2) + '"/>'
  ),
  // 3. Tōhoku
  trittsteine: (c, c2) => _dSvg(
    '<ellipse cx="10" cy="24" rx="5.5" ry="3.5" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2"/>'
    + '<ellipse cx="20" cy="17" rx="5.5" ry="3.5" fill="' + esc(TOPF.sand) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2"/>'
    + '<ellipse cx="26" cy="26" rx="5" ry="3.2" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2"/>'
    + '<circle cx="13" cy="12" r="2.6" fill="' + esc(c2) + '"/>'
  ),
  furin: (c, c2) => _dSvg(
    '<path d="M10 30V8h13" fill="none" stroke="' + esc(c2) + '" stroke-width="2.2" stroke-linecap="round"/>'
    + '<circle cx="21" cy="14" r="4.8" fill="' + esc(c) + '" stroke="' + esc(TOPF.tinte) + '" stroke-width="1.1"/>'
    + '<rect x="19" y="21" width="4" height="9" fill="' + esc(TOPF.papier) + '" stroke="' + esc(TOPF.zinnober) + '" stroke-width="1"/>'
  ),
  tsukubai: (c, c2) => _dSvg(
    '<rect x="8" y="15" width="20" height="14" rx="6" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.3"/>'
    + '<ellipse cx="18" cy="16" rx="7.5" ry="2.6" fill="' + esc(TOPF.meer) + '"/>'
    + '<path d="M9 12h18" stroke="' + esc(c2) + '" stroke-width="2.4" stroke-linecap="round"/>'
  ),
  chochin: (c, c2) => _dSvg(
    '<path d="M10 31V7h14" fill="none" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="2.2" stroke-linecap="round"/>'
    + '<ellipse cx="22" cy="18" rx="6.2" ry="7.5" fill="' + esc(c) + '" stroke="' + esc(c2) + '" stroke-width="1.6"/>'
    + '<path d="M18 11h8M18 25h8" stroke="' + esc(c2) + '" stroke-width="2.4"/>'
  ),
  katzenschrein: (c, c2) => _dSvg(
    '<rect x="6" y="28" width="24" height="3.5" rx="1" fill="' + esc(TOPF.schiefer) + '"/>'
    + '<rect x="10" y="14" width="16" height="14" rx="1" fill="' + esc(c2) + '"/>'
    + '<rect x="9" y="14" width="2.2" height="14" fill="' + esc(c) + '"/><rect x="24.8" y="14" width="2.2" height="14" fill="' + esc(c) + '"/>'
    + '<path d="M5 15.5L18 7l13 8.5z" fill="' + esc(TOPF.schiefer) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2" stroke-linejoin="round"/>'
    + '<rect x="5" y="14.5" width="26" height="1.8" rx=".7" fill="' + esc(c) + '"/>'
    + '<rect x="13" y="17" width="10" height="11" rx="1" fill="' + esc(TOPF.kohle) + '"/>'
    + '<ellipse cx="18" cy="24.5" rx="3.4" ry="2.8" fill="' + esc(TOPF.schnee) + '"/>'
    + '<circle cx="18" cy="20.6" r="2.7" fill="' + esc(TOPF.schnee) + '"/>'
    + '<path d="M15.8 19.2l-.6-2.4 2.2 1.4zM20.2 19.2l.6-2.4-2.2 1.4z" fill="' + esc(TOPF.schnee) + '"/>'
    + '<rect x="15.8" y="22.6" width="4.4" height="1.2" rx=".5" fill="' + esc(c) + '"/>'
  ),
  kotoji: (c, c2) => _dSvg(
    '<path d="M9 31l7-14M27 31l-7-14" stroke="' + esc(c) + '" stroke-width="3" stroke-linecap="round"/>'
    + '<rect x="13" y="14" width="10" height="4" rx="1" fill="' + esc(c) + '"/>'
    + '<rect x="14.5" y="9" width="7" height="5.5" rx=".8" fill="' + esc(TOPF.ocker) + '" stroke="' + esc(c) + '" stroke-width="1.3"/>'
    + '<path d="M7 10L18 4.5 29 10z" fill="' + esc(c) + '" stroke="' + esc(c2) + '" stroke-width="1.1" stroke-linejoin="round"/>'
    + '<circle cx="18" cy="4.2" r="1.7" fill="' + esc(c) + '"/>'
  ),
  steinpagode: (c, c2) => _dSvg(
    '<rect x="9" y="28" width="18" height="3.5" rx=".8" fill="' + esc(c) + '"/>'
    + '<rect x="13" y="23" width="10" height="5" fill="' + esc(c) + '"/><rect x="10" y="22" width="16" height="2.4" rx=".6" fill="' + esc(c2) + '"/>'
    + '<rect x="14" y="17.5" width="8" height="4.5" fill="' + esc(c) + '"/><rect x="11.5" y="16.5" width="13" height="2.2" rx=".6" fill="' + esc(c2) + '"/>'
    + '<rect x="15" y="12.5" width="6" height="4" fill="' + esc(c) + '"/><rect x="12.5" y="11.5" width="11" height="2.2" rx=".6" fill="' + esc(c2) + '"/>'
    + '<path d="M18 4l2.2 7.5h-4.4z" fill="' + esc(c) + '"/>'
  ),
  iwakura: (c, c2) => _dSvg(
    '<ellipse cx="18" cy="25" rx="13" ry="5" fill="' + esc(c) + '"/>'
    + '<path d="M11 24l4-14 7 2 2 12z" fill="' + esc(c2) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2" stroke-linejoin="round"/>'
    + '<ellipse cx="25" cy="22" rx="4" ry="2.8" fill="' + esc(TOPF.sand) + '"/>'
  ),
  // 4. Südisland
  varda: (c, c2) => _dSvg(
    '<ellipse cx="18" cy="27" rx="9" ry="3.2" fill="' + esc(c) + '"/>'
    + '<ellipse cx="18" cy="22" rx="6.8" ry="2.8" fill="' + esc(c2) + '"/>'
    + '<ellipse cx="18" cy="17.2" rx="4.8" ry="2.4" fill="' + esc(c) + '"/>'
    + '<ellipse cx="18" cy="13" rx="3" ry="2" fill="' + esc(c2) + '"/>'
    + '<circle cx="18" cy="9.5" r="2" fill="' + esc(c) + '"/>'
  ),
  treibholz: (c, c2) => _dSvg(
    '<path d="M6 19l24-3v5l-24 3z" fill="' + esc(c) + '" stroke="' + esc(c2) + '" stroke-width="1.3" stroke-linejoin="round"/>'
    + '<rect x="8" y="22" width="5" height="7" fill="' + esc(c2) + '"/>'
    + '<rect x="23" y="20" width="5" height="9" fill="' + esc(c2) + '"/>'
  ),
  lavafindling: (c, c2) => _dSvg(
    '<path d="M7 27l3-13 9-5 9 6 2 12z" fill="' + esc(c) + '" stroke="' + esc(TOPF.tinte) + '" stroke-width="1.2" stroke-linejoin="round"/>'
    + '<ellipse cx="20" cy="13" rx="4.5" ry="2.2" fill="' + esc(c2) + '"/>'
  ),
  sturmlaterne: (c, c2) => _dSvg(
    '<path d="M18 22v9" stroke="' + esc(c) + '" stroke-width="2.6" stroke-linecap="round"/>'
    + '<rect x="13" y="12" width="10" height="10" rx="2" fill="' + esc(c2) + '" stroke="' + esc(c) + '" stroke-width="2"/>'
    + '<path d="M11 12l7-5 7 5z" fill="' + esc(c) + '"/>'
  ),
  alfhol: (c, c2) => _dSvg(
    '<ellipse cx="18" cy="26" rx="11" ry="4.5" fill="' + esc(TOPF.schiefer) + '"/>'
    + '<rect x="11" y="15" width="14" height="10" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2"/>'
    + '<rect x="16" y="19" width="4" height="6" fill="' + esc(TOPF.ocker) + '"/>'
    + '<path d="M9 16l9-7 9 7z" fill="' + esc(c2) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.2" stroke-linejoin="round"/>'
  ),
  // 5. New York
  milchkiste: (c, c2) => _dSvg(
    '<rect x="9" y="12" width="18" height="17" rx="2" fill="' + esc(c) + '" stroke="' + esc(TOPF.tinte) + '" stroke-width="1.4"/>'
    + '<path d="M9 18h18M9 24h18M15 12v17M21 12v17" stroke="' + esc(TOPF.papier) + '" stroke-width="1.2"/>'
    + '<rect x="8" y="10" width="20" height="3.5" rx="1" fill="' + esc(c2) + '"/>'
  ),
  reifenkuebel: (c, c2) => _dSvg(
    '<ellipse cx="18" cy="14" rx="7" ry="4.5" fill="' + esc(c2) + '"/>'
    + '<ellipse cx="18" cy="23" rx="12" ry="6.5" fill="' + esc(c) + '" stroke="' + esc(TOPF.tinte) + '" stroke-width="1.5"/>'
    + '<ellipse cx="18" cy="21" rx="7.5" ry="3.2" fill="' + esc(TOPF.dunkelholz) + '"/>'
  ),
  mosaikplatte: (c, c2) => _dSvg(
    '<rect x="7" y="7" width="22" height="22" rx="2" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.4"/>'
    + '<rect x="10" y="10" width="6" height="6" fill="' + esc(c2) + '"/><rect x="20" y="10" width="6" height="6" fill="' + esc(TOPF.ocker) + '"/>'
    + '<rect x="10" y="20" width="6" height="6" fill="' + esc(TOPF.terrakotta) + '"/><rect x="20" y="20" width="6" height="6" fill="' + esc(TOPF.blattgruen) + '"/>'
    + '<circle cx="18" cy="18" r="2.6" fill="' + esc(TOPF.zinnober) + '"/>'
  ),
  laternenpfahl: (c, c2) => _dSvg(
    '<path d="M13 31V7h11v3" fill="none" stroke="' + esc(c) + '" stroke-width="2.4" stroke-linecap="round"/>'
    + '<circle cx="24" cy="13" r="4.5" fill="' + esc(c2) + '" stroke="' + esc(c) + '" stroke-width="1.4"/>'
  ),
  pinwand: (c, c2) => _dSvg(
    '<path d="M9 31V10M27 31V10" stroke="' + esc(c) + '" stroke-width="2.2" stroke-linecap="round"/>'
    + '<rect x="7" y="8" width="22" height="16" fill="' + esc(TOPF.sand) + '" stroke="' + esc(c) + '" stroke-width="2.2"/>'
    + '<rect x="10" y="11" width="5" height="6" fill="' + esc(c2) + '"/><rect x="17" y="12" width="5" height="5" fill="' + esc(TOPF.ocker) + '"/>'
    + '<rect x="13" y="18" width="6" height="4" fill="' + esc(TOPF.meer) + '"/>'
  ),
  // 6. Xochimilco
  petate: (c, c2) => _dSvg(
    '<path d="M5 24l6-12h20l-6 12z" fill="' + esc(c) + '" stroke="' + esc(c2) + '" stroke-width="1.5" stroke-linejoin="round"/>'
    + '<path d="M10 14h20M8 18h20M6 22h20M14 12l-6 12M20 12l-6 12M26 12l-6 12" stroke="' + esc(c2) + '" stroke-width="0.9"/>'
  ),
  tonschalen: (c, c2) => _dSvg(
    '<path d="M6 19h18l-3 9H9z" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.3" stroke-linejoin="round"/>'
    + '<path d="M18 14h12l-2 7h-8z" fill="' + esc(c2) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.3" stroke-linejoin="round"/>'
  ),
  metate: (c, c2) => _dSvg(
    '<path d="M6 19l24-4v5L6 24z" fill="' + esc(c) + '" stroke="' + esc(c2) + '" stroke-width="1.3" stroke-linejoin="round"/>'
    + '<rect x="9" y="23" width="4" height="6" fill="' + esc(c2) + '"/><rect x="23" y="20" width="4" height="9" fill="' + esc(c2) + '"/>'
    + '<ellipse cx="18" cy="14" rx="6" ry="2.2" fill="' + esc(c2) + '"/>'
  ),
  kienspan: (c, c2) => _dSvg(
    '<path d="M13 30l2-14h6l2 14z" fill="' + esc(c) + '" stroke="' + esc(TOPF.dunkelholz) + '" stroke-width="1.3" stroke-linejoin="round"/>'
    + '<path d="M18 5c3 3 4 6 2.5 9a2.8 2.8 0 0 1-5 0C14 11 15 8 18 5z" fill="' + esc(c2) + '"/>'
  ),
  cempasuchil: (c, c2) => _dSvg(
    '<circle cx="18" cy="18" r="10.5" fill="none" stroke="' + esc(c2) + '" stroke-width="4.5"/>'
    + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const a = (i / 8) * Math.PI * 2;
      return '<circle cx="' + (18 + Math.cos(a) * 10.5).toFixed(1) + '" cy="' + (18 + Math.sin(a) * 10.5).toFixed(1) + '" r="2.7" fill="' + esc(i % 2 ? c : TOPF.zinnober) + '"/>';
    }).join('')
  )
};
if (typeof GARD !== 'undefined' && GARD.deko != null) { const dk = sanDeko(GARD.deko); if (dk.length) GARD.deko = dk; else delete GARD.deko; }

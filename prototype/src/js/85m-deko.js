// ---------- A3 Gartenklischee-Deko & regionaler Deko-Katalog (docs/archiv/roadmap-bis-v0.45.md, A3/R8) ----------
// Datengetriebener Katalog wie der Schuppen-Baukasten: jede Region kann Name, Farben und Form überschreiben (REG.deko).
// Freigeschaltet über das gemeinsame Profil-System (12c-frei.js, isFrei('deko:<k>')).
// Alle Objekte sind mattes Low-Poly-3D im Siebdruck-Stil und liegen in GARD.deko = [{ id, k, x, z, r }].
const DEKO_MAX = 12;
// std: Name und Farben, solange das Paket nichts Eigenes nennt (REG.deko); form: Bauform, wo es mehrere gibt (BANKART, BRUNNENART)
const DEKO_KAT = kat('DEKO_KAT', {
  plastikstuhl: {
    n: 'Plastikstuhl', desc: 'Der treue Gartenklassiker für die kurze Pause in der Sonne.',
    unlock: 'deko:plastikstuhl', r: 0.42, m: [0.22, 0.27], s: 1, bau: 'klappstuhl',
    std: { n: 'Weißer Plastikstuhl', c: TOPF.schnee, c2: TOPF.sand }
  },
  holzbank: {
    n: 'Holzbank', desc: 'Zum Sitzen, Ausruhen und Schauen.',
    unlock: 'deko:holzbank', r: 0.75, m: [0.73, 0.25], s: 1.3,
    std: { n: 'Holzbank', c: TOPF.bronze, c2: TOPF.holz }
  },
  gelbebank: {
    n: 'Buchbank', desc: 'Schmale Bank aus drei Brettern mit ausgestellten Beinen. Zum Sitzen von beiden Seiten.',
    unlock: '', r: 0.8, m: [0.8, 0.14], s: 1, bau: 'gelbebank',
    std: { n: 'Buchbank', c: TOPF.ocker, c2: TOPF.stroh }
  },
  metalltisch: {
    n: 'Metalltisch', desc: 'Runder Beistelltisch für Kanne, Tasse und Samentüten.',
    unlock: 'deko:metalltisch', r: 0.55, m: [0.5, 0.5], s: 1.36,
    std: { n: 'Metalltisch', c: TOPF.schiefer, c2: TOPF.schieferblau }
  },
  seidenlaterne: {
    n: 'Seidenlaterne', desc: 'Aus eigener Seide gebaut, leuchtet abends warm.',
    unlock: 'deko:seidenlaterne', r: 0.25, m: [0.3, 0.2], s: 1.2,
    std: { n: 'Seidenlaterne', c: TOPF.schnee, c2: TOPF.dunkelholz }
  },
  dusche: {
    n: 'Außendusche', desc: 'Erfrischung nach heißer Gartenarbeit.',
    unlock: 'deko:dusche', r: 0.5, m: [0.42, 0.42], hoch: 1, s: 1.55,
    std: { n: 'Außendusche', c: TOPF.schiefer, c2: TOPF.bronze }
  },
  monobloc: {
    n: 'Monobloc-Stuhl', desc: 'Stapelbar, leicht und auf der ganzen Welt zu Hause.',
    unlock: 'deko:plastikstuhl', r: 0.42, m: [0.3, 0.32], s: 1, bau: 'monobloc',
    std: { n: 'Weißer Monobloc', c: TOPF.schnee, c2: TOPF.sand }
  },
  regal: {
    n: 'Gartenregal', desc: 'Für Töpfe, Saatgut, Kellen und kleine Schätze.',
    unlock: 'deko:holzbank', r: 0.62, m: [0.61, 0.25], s: 1.6,
    std: { n: 'Stahl-Holz-Regal', c: TOPF.schiefer, c2: TOPF.bronze }
  },
  brunnen: {
    n: 'Gartenbrunnen', desc: 'Wasserstelle zum Antippen: Hier schöpft die Figur frisches Gießwasser.',
    unlock: 'deko:dusche', r: 0.58, m: [0.6, 0.6], s: 1.25,
    std: { n: 'Schwengelpumpe', c: TOPF.dunkelholz, c2: TOPF.schiefer }
  },
  kuebel: {
    n: 'Terrakotta-Kübel', desc: 'Pflanzkübel: Setz ein kleines Obstbäumchen hinein.',
    unlock: '', r: 0.4, m: [0.31, 0.31], hoch: 1, s: 1.35,
    std: { n: 'Tonkübel', c: TOPF.bronze, c2: TOPF.holz }
  },
  krautturm: {
    n: 'LED-Kräuterturm', desc: 'Vertikaler Kräuterturm mit Pflanzenlicht – frei aufstellbar und verschiebbar.',
    unlock: '', r: 0.34, m: [0.28, 0.28], hoch: 1, s: 1.0,
    std: { n: 'LED-Kräuterturm', c: TOPF.papier, c2: TOPF.schiefer }
  },
  saattresor: {
    n: 'Saatgut-Tresor', desc: 'Isolierte Kühlbox bei 4 °C für deine gesammelten Samen und Sorten.',
    unlock: '', r: 0.38, m: [0.32, 0.24], s: 1.0,
    std: { n: 'Saatgut-Tresor', c: TOPF.papier, c2: TOPF.schiefer }
  }
});
const dekoVar = (k) => {
  const def = DEKO_KAT[k]; if (!def) return null;
  const v = (REG.deko && REG.deko[k]) || def.std;
  return Object.assign({ k, desc: def.desc + (def.kostet ? ' Kostet ' + matTxt(def.kostet) + ' und ' + buildDays(def.schritte) + ' Arbeitstage.' : ''), unlock: def.unlock, r: def.r }, v);
};
const dekoList = () => (Array.isArray(GARD.deko) ? GARD.deko : []);
const dekoById = (id) => dekoList().find((o) => o.id === id) || null;
const sanDeko = (arr) => {
  if (!Array.isArray(arr)) return [];
  return arr.filter((o) => o && typeof o === 'object' && DEKO_KAT[o.k] && Number.isFinite(o.x) && Number.isFinite(o.z))
    .slice(0, DEKO_MAX)
    .map((o, i) => {
      const r = { id: typeof o.id === 'string' && o.id ? o.id : 'dk' + (i + 1), k: o.k, x: Math.round(o.x * 20) / 20, z: Math.round(o.z * 20) / 20, r: Number.isFinite(o.r) ? ((Math.round(o.r) % 4) + 4) % 4 : 0 };
      if (Number.isFinite(o.y) && o.y > 0) r.y = Math.round(o.y * 100) / 100;
      if (typeof o.tree === 'string' && o.tree) r.tree = o.tree;
      if (o.an) r.an = true;
      return r;
    });
};
// Erstbereinigung läuft erst in 85m2-deko198.js, nachdem alle regionalen DEKO_KAT-Einträge registriert sind.

// Low-Poly Siebdruck 3D-Bauformen. DEKO_KAT.s streckt sie auf echte Maße (Sitzhöhe etwa 45 cm, Tisch 72 cm, Dusche 2,1 m);
// DEKO_KAT.r ist der echte Radius am Boden.
const dekoG = new THREE.Group(); scene.add(dekoG);
const dekoMeshes = new Map();
let dekoKey = '';
// Steinernes setzt mit den Jahren Moos an (85zh-alter.js); neue Möbel tragen moos: 1 selbst
['brunnen', 'vogeltraenke', 'kraeuterschnecke', 'amphore', 'trittsteine', 'tsukubai', 'kotoji', 'steinpagode', 'varda', 'lavafindling', 'alfhol', 'katzenschrein', 'oellampe', 'metate', 'fliesenbank', 'stumpf', 'holzstapel', 'treibholz', 'kuebel', 'orci', 'temazcal', 'gartenzwerg'].forEach((k) => { if (DEKO_KAT[k]) DEKO_KAT[k].moos = 1; });
const dkMat = (col) => new THREE.MeshLambertMaterial({ color: typeof col === 'string' && col.startsWith('#') ? palSnap(col) : col });
const dkBox = (g, w, h, d, m, x, y, z, rz) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z); if (rz) o.rotation.z = rz;
  o.castShadow = true; o.receiveShadow = true; g.add(o); return o;
};
const dkCyl = (g, rt, rb, h, seg, m, x, y, z) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o;
};
// Bauformen, die das Paket wählt: Bank über REG.deko.holzbank.form (h: Oberkante der Sitzfläche, 91b-rast.js), Brunnen über REG.well
const BANKART = kat('BANKART', {
  lehne: { h: 0.48, bau: (g, m1, m2) => {
    // Moderne Lärchenholz-Stahl-Bank
    dkBox(g, 1.06, 0.06, 0.34, m1, 0, 0.34, 0);
    dkBox(g, 1.04, 0.18, 0.04, m1, 0, 0.56, -0.15);
    dkBox(g, 0.06, 0.34, 0.28, m2, -0.44, 0.17, 0);
    dkBox(g, 0.06, 0.34, 0.28, m2, 0.44, 0.17, 0);
    dkBox(g, 0.05, 0.26, 0.04, m2, -0.44, 0.46, -0.15);
    dkBox(g, 0.05, 0.26, 0.04, m2, 0.44, 0.46, -0.15);
  } },
  stein: { h: 0.5, bau: (g, m1, m2) => {
    // Ligurische Steinbank mit massiven Sockeln
    dkBox(g, 1.12, 0.09, 0.38, m1, 0, 0.34, 0);
    dkBox(g, 0.16, 0.30, 0.30, m2, -0.38, 0.15, 0);
    dkBox(g, 0.16, 0.30, 0.30, m2, 0.38, 0.15, 0);
  } },
  flach: { h: 0.4, bau: (g, m1, m2) => {
    // Niedrige Engawa-Bank ohne Lehne
    dkBox(g, 1.12, 0.055, 0.38, m1, 0, 0.28, 0);
    [-0.44, 0.44].forEach((x) => { dkBox(g, 0.07, 0.28, 0.3, m2, x, 0.14, 0); });
    dkBox(g, 0.86, 0.04, 0.06, m2, 0, 0.12, 0);
  } }
});
const bankArt = () => BANKART[(REG.deko && REG.deko.holzbank && REG.deko.holzbank.form) || 'lehne'] || BANKART.lehne;
const BRUNNENART = kat('BRUNNENART', {
  pumpe: { bau: (g, m1, m2) => {
    // Gusseiserne Schwengelpumpe auf Steinplatte
    dkBox(g, 0.56, 0.08, 0.56, m2, 0, 0.04, 0);
    dkCyl(g, 0.065, 0.085, 0.92, 8, m1, 0, 0.52, 0);
    dkBox(g, 0.045, 0.045, 0.26, m1, 0, 0.74, 0.14);
    dkBox(g, 0.035, 0.34, 0.035, m1, 0, 0.82, -0.14, 0.35);
  } },
  pozzo: { bau: (g, m1, m2) => {
    // Runder Trockensteinbrunnen (Pozzo) mit Eisenbogen
    dkCyl(g, 0.44, 0.46, 0.56, 12, m1, 0, 0.28, 0);
    dkCyl(g, 0.33, 0.33, 0.04, 10, dkMat(TOPF.schieferblau), 0, 0.55, 0);
    dkBox(g, 0.04, 0.62, 0.04, m2, -0.36, 0.86, 0);
    dkBox(g, 0.04, 0.62, 0.04, m2, 0.36, 0.86, 0);
    dkBox(g, 0.78, 0.04, 0.04, m2, 0, 1.16, 0);
  } },
  ido: { bau: (g, m1, m2) => {
    // Überdachter Zedern-Brunnen (Ido)
    dkBox(g, 0.72, 0.52, 0.72, m1, 0, 0.26, 0);
    dkBox(g, 0.54, 0.04, 0.54, dkMat(TOPF.schieferblau), 0, 0.51, 0);
    dkBox(g, 0.05, 0.68, 0.05, m1, -0.31, 0.85, 0);
    dkBox(g, 0.05, 0.68, 0.05, m1, 0.31, 0.85, 0);
    dkBox(g, 0.96, 0.06, 0.84, m2, 0, 1.22, 0);
  } }
});
// Bäumchen im Kübel im Lauf des Jahres: Laub nach Art und Klima, Früchte zur Zeit ihrer ersten Sorte
const topfBaum = (art, d) => {
  const sp = OBST[art], so = (OSORT[art] || [{ h: 240, hl: 20 }])[0], gruen = sp.leafCol || TOPF.waldgruen, im = !!sp.evergreen, h = jt(so.h, 'm'), ende = h + Math.min(30, so.hl || 20);
  const laub = im || (d >= jt((sp.bloom || 120) - 15, 's') && d <= seas('baumLaubWeg')), herbst = !im && d > seas('laubHerbstVon');
  return { laub, farbe: herbst ? OBSTK.laubHerbst1 : gruen, frucht: laub && d > h - 70 && d < ende, reif: d >= h - 12 };
};
const buildDekoMesh = (o) => {
  const v = dekoVar(o.k); if (!v) return null;
  const g = new THREE.Group(), m1 = dkMat(v.c), m2 = dkMat(v.c2 || v.c);
  if (DEKO_KAT[o.k].bau) {
    const T = bauTeile(g); MOEBEL[DEKO_KAT[o.k].bau](T, v.c, v.c2 || v.c, g, o); T.fertig(); g.children.forEach((m) => { m.castShadow = m.receiveShadow = true; });
  } else if (o.k === 'holzbank') { bankArt().bau(g, m1, m2);
  } else if (o.k === 'metalltisch') {
    dkCyl(g, 0.38, 0.38, 0.045, 10, m1, 0, 0.52, 0);
    dkCyl(g, 0.045, 0.055, 0.5, 8, m2, 0, 0.26, 0);
    dkCyl(g, 0.24, 0.26, 0.035, 8, m2, 0, 0.02, 0);
    // kleine Tasse als Detail
    dkCyl(g, 0.04, 0.035, 0.07, 8, dkMat(TOPF.papier), 0.1, 0.58, 0.08);
  } else if (o.k === 'seidenlaterne') { // Bambuspfahl mit Laterne, der Schirm leuchtet von selbst
    dkCyl(g, 0.022, 0.026, 1.1, 7, m2, 0, 0.55, 0); dkBox(g, 0.34, 0.025, 0.025, m2, 0.13, 1.08, 0); dkCyl(g, 0.006, 0.006, 0.08, 4, m2, 0.26, 1.04, 0);
    dkCyl(g, 0.115, 0.115, 0.2, 12, new THREE.MeshLambertMaterial({ color: TOPF.schnee, emissive: TOPF.ocker, emissiveIntensity: 0.35 }), 0.26, 0.88, 0); [0.77, 0.99].forEach((y) => dkCyl(g, 0.08, 0.08, 0.025, 12, m2, 0.26, y, 0)); [0.83, 0.88, 0.93].forEach((y) => dkCyl(g, 0.118, 0.118, 0.006, 12, m2, 0.26, y, 0));
  } else if (o.k === 'dusche') {
    dkBox(g, 0.54, 0.05, 0.54, m2, 0, 0.025, 0);
    dkCyl(g, 0.035, 0.04, 1.38, 8, m1, 0, 0.71, -0.18);
    dkBox(g, 0.04, 0.04, 0.28, m1, 0, 1.38, -0.05);
    dkCyl(g, 0.09, 0.04, 0.06, 8, m2, 0, 1.33, 0.08);
  } else if (o.k === 'regal') {
    [[-0.36, -0.14], [0.36, -0.14], [-0.36, 0.14], [0.36, 0.14]].forEach(([x, z]) => dkBox(g, 0.035, 0.92, 0.035, m1, x, 0.46, z));
    [0.14, 0.46, 0.78].forEach((y) => dkBox(g, 0.76, 0.035, 0.3, m2, 0, y, 0));
    dkCyl(g, 0.055, 0.04, 0.1, 8, dkMat(TOPF.bronze), -0.18, 0.85, 0);
    dkCyl(g, 0.045, 0.035, 0.08, 8, dkMat(TOPF.bronze), 0.05, 0.52, 0.02);
  } else if (o.k === 'brunnen') { (BRUNNENART[regF('well')] || BRUNNENART.pumpe).bau(g, m1, m2);
  } else if (o.k === 'kuebel') {
    // Terrakotta-Kübel mit Wulstrand, Erde & optionalem kleinem Obstbäumchen
    dkCyl(g, 0.21, 0.14, 0.32, 12, m1, 0, 0.16, 0);
    dkCyl(g, 0.23, 0.22, 0.055, 12, m2, 0, 0.31, 0);
    dkCyl(g, 0.18, 0.18, 0.02, 10, dkMat(TOPF.dunkelholz), 0, 0.315, 0);
    if (o.tree && typeof OBST !== 'undefined' && OBST[o.tree]) {
      const sp = OBST[o.tree];
      dkCyl(g, 0.028, 0.04, 0.42, 7, dkMat(TOPF.holz), 0, 0.5, 0);
      const B = topfBaum(o.tree, Math.floor(st.day));
      if (!B.laub) [[0.2, 0.62, 0.5], [-0.16, 0.66, -0.45], [0.05, 0.72, 0.1]].forEach(([x, y, r]) => { const m = dkBox(g, 0.02, 0.3, 0.02, dkMat(TOPF.holz), x * 0.6, y, x * 0.4); m.rotation.z = -r; }); // kahl: nur die Zweige
      const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), dkMat(B.farbe));
      cr.visible = B.laub; cr.position.set(0, 0.76, 0); cr.scale.set(1.0, 0.94, 1.0); cr.castShadow = true; g.add(cr);
      const fc = B.reif ? sp.col || TOPF.ocker : sp.unripe || sp.col;
      if (B.frucht) for (let i = 0; i < 4; i++) {
        const a = i * 1.57 + 0.4;
        const fr = new THREE.Mesh(new THREE.IcosahedronGeometry(0.035, 0), dkMat(fc));
        fr.position.set(Math.cos(a) * 0.17, 0.74 + (i % 2) * 0.08, Math.sin(a) * 0.17); g.add(fr);
      }
    }
  } else if (o.k === 'krautturm') {
    dkCyl(g, 0.26, 0.3, 0.24, 16, m2, 0, 0.12, 0);
    dkCyl(g, 0.09, 0.11, 1.55, 12, m1, 0, 1.0, 0);
    [0.58, 0.98, 1.38].forEach((yy) => {
      dkCyl(g, 0.22, 0.16, 0.12, 12, dkMat(TOPF.schnee), 0, yy, 0);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3, lf = new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 6), dkMat(i % 2 ? TOPF.maigruen : TOPF.blattgruen));
        lf.scale.set(1.2, 0.75, 1); lf.position.set(Math.cos(a) * 0.18, yy + 0.08, Math.sin(a) * 0.18); g.add(lf);
      }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 18), new THREE.MeshBasicMaterial({ color: TOPF.kirschbluete }));
      ring.rotation.x = Math.PI / 2; ring.position.y = yy + 0.24; g.add(ring);
    });
    dkCyl(g, 0.24, 0.24, 0.04, 16, m2, 0, 1.79, 0);
  } else if (o.k === 'saattresor') {
    dkBox(g, 0.56, 0.68, 0.38, m1, 0, 0.34, 0);
    dkBox(g, 0.58, 0.06, 0.4, m2, 0, 0.7, 0);
    dkBox(g, 0.18, 0.03, 0.04, dkMat(TOPF.kohle), 0, 0.56, 0.2);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: TOPF.meer }));
    led.position.set(0.2, 0.56, 0.2); g.add(led);
  }
  const gy = typeof terraceY === 'function' ? terraceY(o.x, o.z) : 0;
  g.position.set(o.x, o.y != null && o.y > 0 ? Math.max(o.y, gy) : gy, o.z);
  g.rotation.y = (o.r || 0) * Math.PI / 2; g.scale.setScalar(DEKO_KAT[o.k].s || 1);
  g.userData.dekoId = o.id;
  return g;
};
// Große Stücke (DEKO_KAT: schritte, kostet) entstehen auf einer Baustelle und kosten Material aus dem Schutt (28s-schutt.js)
const dekoBauNein = (k) => { const D = DEKO_KAT[k]; return !D.schritte ? '' : (GARD.build && bqList().length >= BQUEUE_MAX) ? bauGrund() : D.einmal && (dekoList().some((o) => o.k === k) || (GARD.build && GARD.build.k === 'deko' && GARD.build.deko.k === k) || bqList().some((q) => q.k === 'deko' && q.deko.k === k)) ? 'Das steht schon im Garten oder ist schon geplant.' : D.kostet && !hochReicht(D.kostet) ? 'Es fehlt Material: ' + matTxt(D.kostet) + ' braucht es, im Vorrat sind ' + matTxt(matVon()) + '.' : ''; };
CMD.dekoBau = (k, x, z, r) => { const D = DEKO_KAT[k]; if (!D || !D.schritte || dekoBauNein(k)) return false; if (D.kostet) matMinus(D.kostet); CMD.build({ k: 'deko', deko: { k, x, z, r: r || 0 }, mat: D.kostet, steps: D.schritte }); buildGrid(); return true; };
const dekoBauName = (B) => dekoVar(B.deko.k).n, dekoBauOrt = (B) => ({ x: B.deko.x, z: B.deko.z + dekoHalb(B.deko)[1] + 0.35 });
const dekoFertig = (B) => { CMD.dekoAdd(B.deko.k, B.deko.x, B.deko.z, B.deko.r); buildGrid(); resim(); const v = dekoVar(B.deko.k); if (B.deko.k === 'casita') goal('casita'); toast(B.deko.k === 'casita' ? 'Die Casita ist fertig. Hier sitzt ihr jetzt im Trockenen.' : v.n + ' ist fertig.'); if (isCozy()) say(sayV('build_done'), 3200); };
// 150: Gemeinsames Gerüst für große Dekobauten (statt gestauchtem Modell)
const dekoBaustelle = (o, bs, B) => {
  const [hw, hd] = DEKO_KAT[o.k].m, s = DEKO_KAT[o.k].s || 1, w = hw * 2, d = hd * 2, h = o.k === 'casita' ? 2.15 : 1.7;
  const g = new THREE.Group(), gy = typeof terraceY === 'function' ? terraceY(o.x, o.z) : 0;
  g.position.set(o.x, o.y != null && o.y > 0 ? Math.max(o.y, gy) : gy, o.z);
  g.rotation.y = (o.r || 0) * Math.PI / 2;
  const n = B.steps.length || 1, stp = bs ? bs.step : 0, frac = (stp + 0.5) / n;
  const add = (geo, m, x, y, z, ry) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); if (ry) q.rotation.y = ry; g.add(q); return q; };
  const wood = typeof woodM !== 'undefined' ? woodM : dkMat(TOPF.holz), wood2 = typeof woodD !== 'undefined' ? woodD : dkMat(TOPF.dunkelholz);
  const met = typeof metM !== 'undefined' ? metM : dkMat(TOPF.schiefer), tarp = typeof tarpM !== 'undefined' ? tarpM : dkMat(TOPF.papier);
  const brick = dkMat(typeof BAUC !== 'undefined' ? BAUC.ziegel : TOPF.terrakotta);
  // Fundament / abgesteckter Platz (immer sichtbar)
  add(new THREE.BoxGeometry(w + 0.16, 0.16, d + 0.16), brick, 0, 0.08, 0);
  // Holzstapel seitlich
  for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(Math.min(0.9, w * 0.6), 0.06, 0.14), i % 2 ? wood2 : wood, -hw - 0.22, 0.04 + i * 0.065, 0, 0.08 * (i - 1));
  if (frac < 0.72) {
    // Rohbau: Pfosten und erste Wände / Plattform
    const ph = frac < 0.35 ? h * 0.45 : h;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => add(new THREE.BoxGeometry(0.12, ph, 0.12), wood, a * (hw - 0.08), ph / 2 + 0.16, b * (hd - 0.08)));
    if (frac >= 0.35) {
      add(new THREE.BoxGeometry(w - 0.16, h * 0.6, 0.08), wood2, 0, 0.16 + h * 0.3, -hd + 0.08);
      add(new THREE.BoxGeometry(0.08, h * 0.6, d - 0.16), wood2, -hw + 0.08, 0.16 + h * 0.3, 0);
      add(new THREE.BoxGeometry(0.08, h * 0.6, d - 0.16), wood2, hw - 0.08, 0.16 + h * 0.3, 0);
    }
  } else {
    // Fast fertig: volles Modell ungestreckt + leichtes Arbeitsgerüst
    const m = buildDekoMesh(o); if (m) { m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.setScalar(s); g.add(m); }
  }
  // Gerüststangen rundum (wie beim Schuppen)
  const ox = hw + 0.38, oz = hd + 0.38, top = h + 0.55;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => add(new THREE.CylinderGeometry(0.025, 0.025, top, 6), met, a * ox, top / 2, b * oz));
  const ly = frac < 0.35 ? h * 0.42 : h * 0.58;
  add(new THREE.BoxGeometry(2 * ox, 0.04, 0.28), wood, 0, ly, oz);
  add(new THREE.BoxGeometry(0.28, 0.04, 2 * oz), wood, ox, ly, 0);
  add(new THREE.BoxGeometry(2 * ox, 0.025, 0.025), met, 0, ly + 0.48, oz);
  if (frac >= 0.45 && frac < 0.72) {
    const tp = add(new THREE.BoxGeometry(2 * ox, 0.015, 2 * oz), tarp, 0, top, 0); tp.rotation.z = 0.04;
  }
  return g;
};
const updDeko = () => {
  const list = dekoList();
  const B = GARD.build && GARD.build.k === 'deko' ? GARD.build : null, bs = B ? buildNow() : null;
  const d = Math.floor(st.day);
  let key = list.length + '|' + (typeof st !== 'undefined' ? st.roots : 0) + '|';
  for (let i = 0; i < list.length; i++) {
    const o = list[i];
    for (const p in o) { const v = o[p]; key += p + ':' + (v && typeof v === 'object' ? JSON.stringify(v) : v) + ','; }
    if (o.k === 'kuebel' && OBST[o.tree]) { const tb = topfBaum(o.tree, d); for (const p in tb) key += tb[p] + ','; }
    key += ';';
  }
  if (B) { const bd = B.deko; key += '|B:' + bs.step + ':'; for (const p in bd) key += p + ':' + bd[p] + ','; }
  if (key === dekoKey) return;
  dekoKey = key;
  dekoG.children.slice().forEach((c) => dekoG.remove(c));
  dekoMeshes.clear();
  if (typeof st !== 'undefined' && st.roots) return;
  list.forEach((o) => {
    const m = buildDekoMesh(o);
    if (m) { dekoG.add(m); dekoMeshes.set(o.id, m); }
  });
  if (B) dekoG.add(dekoBaustelle(B.deko, bs, B));
};

// Platzwahl über treePlace.gen (84b-baumplatz.js)
// Grundriss: halbe Breite und Tiefe (m), gedreht wie das Stück. hoch: ragt über die Traufe und braucht Abstand zum Dachüberstand
const dekoHalb = (o) => { const [w, d] = DEKO_KAT[o.k].m; return (o.r || 0) % 2 ? [d, w] : [w, d]; };
const dekoSpotAt = (x, z, k, r) => {
  const def = DEKO_KAT[k]; if (!def) return null; x = Math.round(x * 20) / 20; z = Math.round(z * 20) / 20;
  const [w, d] = dekoHalb({ k, r }), rund = []; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) rund.push([x + a * w, z + b * d]);
  // Bank und Stuhl dürfen direkt an die Hauswand; der Weg der Figur hält dort weiter Abstand
  const wand = SITZE.includes(k) || k === 'holzbank', V = wand && veranda(), anWand = (a, b) => !!V && a >= V.x0 + 0.02 && a < V.x0 + 0.45 && b > V.z0 + 0.12 && b < V.z1 - 0.12;
  if (rund.some(([a, b]) => !inLawn(a, b, 0.02) || (gelSperre(a, b, gelKey()) && !(wand && anWand(a, b))) || imBach(a, b, 0.1) || aufBruecke(a, b) || hSperrt(a, b, 0.05) || (b - z && terraceY(a, b) !== terraceY(x, z)))) return null;
  if (hofWegIn(x, z, w - 0.05, d - 0.05)) return null; // der Weg zur Tür bleibt frei
  const deko = dekoList(); if (deko.some((o) => { const [ow, od] = dekoHalb(o); return Math.abs(o.x - x) < w + ow + 0.03 && Math.abs(o.z - z) < d + od + 0.03; })) return null;
  // Beete, Bäume, Schuppen, Tonne, Kompost, Teich: dieselbe Liste wie für die Wege der Figur, die dort noch 0,15 m Luft hat
  const alt = GARD.deko; let bl; GARD.deko = []; try { bl = blockers(); } finally { GARD.deko = alt; }
  if (bl.some(([t, bx, bz, a, b]) => (t === 'r' ? Math.abs(bx - x) < w + a - 0.14 && Math.abs(bz - z) < d + b - 0.14 : Math.hypot(Math.max(0, Math.abs(bx - x) - w), Math.max(0, Math.abs(bz - z) - d)) < a - 0.08))) return null;
  if (amHaus()) { if (veranda().stufen.some((s) => Math.abs(z - s) < d + 0.3 && Math.abs(x - veranda().x1) < w + 0.45)) return null; }
  else if (GIBT.huette) {
    const S = shedDim(), hit = (f) => x + w > f.x0 && x - w < f.x1 && z + d > f.z0 && z - d < f.z1, t = -0.18 * S.w;
    if (def.hoch && hit(shedRect(-S.w / 2 - 0.62, S.w / 2 + 0.62, -S.d / 2 - 0.5, S.d / 2 + 0.5, GARD.shed.x, GARD.shed.z))) return null; // nicht durch das Dach
    if (hit(shedRect(t - 0.5, t + 0.5, 0, S.d / 2 + 0.7, GARD.shed.x, GARD.shed.z))) return null; // die Tür bleibt frei
  }
  return { x, z };
};
const dekoFree = (v) => gabEs('deko:' + v.k) && fundOk('deko:' + v.k) && (!v.unlock || isFrei(v.unlock));
const dekoIcon = (k, c, c2) => {
  if (typeof DEKO_ICON === 'object' && DEKO_ICON[k]) return DEKO_ICON[k](c, c2 || c);
  const s = 'fill="' + esc(c) + '" stroke="' + esc(c2 || c) + '" stroke-width="1.6" stroke-linejoin="round"';
  if (k === 'plastikstuhl' || k === 'monobloc') return '<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="10" y="6" width="16" height="12" rx="3" ' + s + '/><rect x="8" y="18" width="20" height="4" rx="1.5" ' + s + '/><path d="M10 22l-1 9M26 22l1 9M12 18v-6M24 18v-6" fill="none" stroke="' + esc(c2 || c) + '" stroke-width="2" stroke-linecap="round"/></svg>';
  if (k === 'gelbebank') return '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M3 12l5-3h25v6l-4 3H3z" ' + s + '/><path d="M3 12h26l4-3M29 12v6" fill="none" stroke="' + esc(c2 || c) + '" stroke-width="1.2"/><path d="M6 18h4L7 29H3zM23 18h4l3 11h-4z" ' + s + '/></svg>';
  if (k === 'holzbank' && bankArt() === BANKART.matte) return '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M9 13h24l-6 11H3z" ' + s + '/><path d="M14 13l-6 11M20 13l-6 11M26 13l-6 11" fill="none" stroke="' + esc(c2 || c) + '" stroke-width="1.2"/></svg>';
  if (k === 'holzbank') return '<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="4" y="10" width="28" height="6" rx="2" ' + s + '/><rect x="3" y="19" width="30" height="4" rx="1.5" ' + s + '/><path d="M7 23v8M29 23v8M7 16v3M29 16v3" fill="none" stroke="' + esc(c2 || c) + '" stroke-width="2.4" stroke-linecap="round"/></svg>';
  if (k === 'samenkasten') return '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M10 22v11M26 22v11" stroke="' + esc(c2 || c) + '" stroke-width="2.6"/><path d="M4 10L32 6v4H4z" ' + s + '/><rect x="6" y="10" width="24" height="14" ' + s + '/><path d="M10 13h4v7h-4zM16 13h4v7h-4zM22 13h4v7h-4z" fill="' + TOPF.creme + '"/></svg>';
  if (k === 'temazcal') return '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M4 30a14 17 0 0 1 28 0z" ' + s + '/><path d="M13 30v-9h10v9z" fill="' + TOPF.tinte + '"/></svg>';
  if (k === 'cuexcomatl') return '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M11 14c-5 6-3 13 1 17h12c4-4 6-11 1-17z" ' + s + '/><path d="M18 3l12 12H6z" ' + s + '/></svg>';
  if (k === 'casita') return '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M3 17L18 6l15 11z" ' + s + '/><rect x="6" y="17" width="24" height="13" ' + s + '/><path d="M15 30v-8h6v8M9 21h3v3H9zM24 21h3v3h-3z" fill="' + TOPF.zinnober + '"/></svg>';
  if (k === 'radio') return '<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="5" y="13" width="26" height="16" rx="2" ' + s + '/><circle cx="13" cy="21" r="4.5" fill="' + TOPF.tinte + '"/><path d="M20 18h8M20 22h8M27 13V4" fill="none" stroke="' + TOPF.tinte + '" stroke-width="1.8"/></svg>';
  if (k === 'schild') return '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 20v12" stroke="' + esc(c2 || c) + '" stroke-width="3"/><rect x="4" y="8" width="28" height="13" rx="1" ' + s + '/><path d="M9 15h18" stroke="' + TOPF.schnee + '" stroke-width="2.4"/></svg>';
  if (k === 'metalltisch' || k === 'kabelrolle') return '<svg viewBox="0 0 36 36" aria-hidden="true"><ellipse cx="18" cy="12" rx="13" ry="5" ' + s + '/><path d="M18 17v12M11 29h14" fill="none" stroke="' + esc(c2 || c) + '" stroke-width="2.4" stroke-linecap="round"/></svg>';
  if (k === 'dusche') return '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M12 31V9a5 5 0 0 1 10 0v2" fill="none" stroke="' + esc(c) + '" stroke-width="2.6" stroke-linecap="round"/><path d="M19 13h6l-1 3h-4z" ' + s + '/><path d="M19 19l-1 3M22 20v3M25 19l1 3" fill="none" stroke="' + TOPF.schiefer + '" stroke-width="1.6" stroke-linecap="round"/></svg>';
  if (k === 'regal') return '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M8 6v25M28 6v25" fill="none" stroke="' + esc(c) + '" stroke-width="2.2"/><rect x="7" y="10" width="22" height="3" rx="1" ' + s + '/><rect x="7" y="19" width="22" height="3" rx="1" ' + s + '/><rect x="7" y="28" width="22" height="3" rx="1" ' + s + '/></svg>';
  if (k === 'brunnen') return '<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="7" y="19" width="22" height="12" rx="3" ' + s + '/><path d="M10 19V10h16v9" fill="none" stroke="' + esc(c2 || c) + '" stroke-width="2.2"/><path d="M18 11v7" fill="none" stroke="' + TOPF.schiefer + '" stroke-width="2"/></svg>';
  return '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M11 20h14l-2 11H13z" ' + s + '/><rect x="9" y="17" width="18" height="4" rx="1.5" ' + s + '/><circle cx="18" cy="11" r="6" fill="' + TOPF.waldgruen + '" stroke="' + TOPF.waldgruen + '" stroke-width="1.2"/></svg>';
};
// Platzwahl beendet oder abgebrochen: das Stück am alten Platz wieder zeigen
const dekoPlaceEnd = () => dekoMeshes.forEach((m) => { m.visible = true; });
const dekoPlaceStart = (k, moveId) => {
  const v = dekoVar(k); if (!v) return;
  if (!moveId && !dekoFree(v)) { toast(v.n + (fundOk('deko:' + k) ? ' ist noch gesperrt: ' + unlockHint(v.unlock) : ' hast du noch nicht gefunden.'), null, '', undefined, true); return; }
  if (!moveId && dekoList().length >= DEKO_MAX) { toast('Es stehen schon ' + DEKO_MAX + ' Stücke im Garten.', null, '', undefined, true); return; }
  if (!moveId && dekoBauNein(k)) { toast(dekoBauNein(k), null, '', undefined, true); return; }
  if (st.lvl !== 'garden') goGarden();
  let r = moveId ? dekoById(moveId).r || 0 : 0; // Vierteldrehungen, vor dem Hinstellen wählbar
  treePlace = {
    heim: moveId ? { n: v.n, o: dekoById(moveId) } : null, gen: {
      dreh: () => { r = (r + 1) % 4; }, rect: (p) => pzMitte(...dekoHalb({ k, r }))(p), go: moveId ? 'Hierher verschieben' : 'Hier aufstellen',
      no: 'Dort geht es nicht: stell es auf eine freie Stelle.',
      text: (p) => (p ? v.n + (moveId ? ' hierher verschieben?' : ' hier aufstellen?') : v.n + ': freien Platz antippen'),
      spotAt: (x, z) => {
        if (moveId) {
          const keep = GARD.deko;
          GARD.deko = dekoList().filter((o) => o.id !== moveId);
          const s = dekoSpotAt(x, z, k, r);
          GARD.deko = keep;
          return s;
        }
        return dekoSpotAt(x, z, k, r);
      },
      draw: (g, p) => {
        if (!p) return;
        const gy = typeof terraceY === 'function' ? terraceY(p.x, p.z) : 0;
        // das Stück selbst am gewählten Platz auf seinem Grundriss
        const cur = moveId && dekoById(moveId), m = buildDekoMesh(Object.assign({}, cur || { k }, { r, x: p.x, z: p.z, y: 0 })); if (m) g.add(m);
        const [hw, hd] = dekoHalb({ k, r }), fl = new THREE.Mesh(TPG.plane, tpCrownM); fl.scale.set(2 * hw + 0.06, 2 * hd + 0.06, 1); fl.rotation.x = -Math.PI / 2; fl.position.set(p.x, gy + 0.026, p.z); g.add(fl);
        const alt = moveId && dekoMeshes.get(moveId); if (alt) alt.visible = false;
      },
      done: (p) => {
        if (moveId) { pushUndo(); CMD.dekoMove(moveId, p.x, p.z, r); if (typeof sndPlatz === 'function') sndPlatz(); undoToast(v.n + ' verschoben'); }
        else if (DEKO_KAT[k].schritte) { if (!CMD.dekoBau(k, p.x, p.z, r)) return; const eta = buildEta(GARD.build); toast('Der Platz ist abgesteckt.' + (eta ? ' Fertig etwa am ' + fmt(eta) + '.' : '')); renderPanel(); }
        else { CMD.dekoAdd(k, p.x, p.z, r); if (typeof sndPlatz === 'function') sndPlatz(); toast(v.n + ' steht im Garten.'); }
        if (isCozy()) figDo({ x: p.x, z: p.z + dekoHalb({ k, r })[1] + 0.35 }, 'kneel', sayV('deko'), heart);
      }
    },
    pick: null
  };
  holdTime(); tpBuild(); tpBar();
};

// Antippen eines Ausstattungs-Teils im Garten (OBJX)
const dekoPickAt = (sx, sy) => {
  if (!dekoG.children.length) return null;
  const ndc = new THREE.Vector2(sx / vp.w * 2 - 1, -(sy / vp.h) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(ndc, cam);
  let best = null;
  dekoMeshes.forEach((m, id) => {
    const h = rayHit(rc, m);
    if (h && (!best || h.distance < best.d)) best = { d: h.distance, k: 'deko:' + id, o: m };
  });
  return best;
};
const ensureDekoObj = (id) => {
  const o = dekoById(id), v = o && dekoVar(o.k), m = dekoMeshes.get(id);
  if (!o || !v || !m) return null;
  const key = 'deko:' + id;
  if (!OBJX.some((x) => x.k === key)) {
    OBJX.push({
      k: key, mesh: () => dekoMeshes.get(id) || null,
      def: () => {
        const cur = dekoById(id), cv = cur && dekoVar(cur.k);
        if (!cur || !cv) return null;
        const acts = [];
        if (isCozy() && dekoSitz(cur)) acts.push(['dsit', 'Hier hinsetzen', true]);
        if (isCozy() && cur.k === 'dusche') acts.push(['dspass', 'Duschen', heissJetzt(15), 'Heute ist es zu kühl dafür.']);
        if (isCozy() && cur.k === 'temazcal') acts.push(['ddampf', 'Ins Dampfbad gehen', kaltJetzt(), 'Erst, wenn es kalt ist.']);
        if (cur.k === 'cuexcomatl') acts.push(['dvorrat', 'Haltbar machen', true]);
        if (cur.k === 'radio') acts.push(['dradio', st.music ? 'Musik aus' : 'Musik an', true]);
        if (cur.k === 'samenkasten' || cur.k === 'saattresor') acts.push(['dsamen', 'Sorten ansehen', true]);
        if (cur.k === 'brunnen') acts.push(['dpump', 'Wasser schöpfen', true]);
        if (cur.k === 'katzenschrein') acts.push(['dklatsch', 'Klatschen & wünschen', true]);
        if (cur.k === 'kotoji') acts.push(['dlaterne', cur.an ? 'Laterne löschen' : 'Laterne anzünden', true]);
        if (cur.k === 'steinpagode') acts.push(['dpagode', 'Kurz innehalten', true]);
        if (cur.k === 'kuebel') {
          const ts = baumArten();
          ts.forEach((tk) => { const sp = typeof OBST !== 'undefined' && OBST[tk]; if (sp) acts.push(['dtree:' + tk, (cur.tree === tk ? '✓ ' : '') + sp.n + ' setzen', true]); });
          if (cur.tree) acts.push(['dtree:', 'Bäumchen entfernen', true]);
        }
        if (cur.k === 'casita' && isCozy()) acts.push(['dcasita', 'Hinsetzen', true]);
        if (isCozy() && typeof TISCHE !== 'undefined' && TISCHE.includes(cur.k)) {
          const stuhl = dekoList().filter((o) => (SITZBANK.includes(o.k) || o.k === 'plastikstuhl' || o.k === 'monobloc') && Math.hypot(o.x - cur.x, o.z - cur.z) < 2.2 && dekoSitz(o)).sort((a, b) => Math.hypot(a.x - cur.x, a.z - cur.z) - Math.hypot(b.x - cur.x, b.z - cur.z))[0];
          if (stuhl) acts.push(['dtisch:' + stuhl.id, 'Hinsetzen', true]);
        }
        acts.push(['drot', 'Drehen', true], ['dmove', 'Verschieben', true], ['ddel', 'Abbauen', true], ['dcat', 'Anderes aufstellen', true]);
        const curTree = cur.tree && typeof OBST !== 'undefined' && OBST[cur.tree] ? ' · Bepflanzt mit ' + OBST[cur.tree].n + '.' : '';
        const casInfo = cur.k === 'casita' ? ' Schützt vor Regen und Sonne, das Blechdach sammelt Regenwasser für die Fässer. Abends brennt Licht auf der Veranda.' : '';
        const zugestellt = isCozy() && (SITZBANK.includes(cur.k) || cur.k === 'plastikstuhl' || cur.k === 'monobloc') && !dekoSitz(cur) ? ' Davor ist kein Platz frei, deshalb kann sich hier niemand hinsetzen.' : '';
        return { t: cv.n, i: cv.desc + casInfo + curTree + zugestellt, a: acts.filter((q) => !DEKO_KAT[cv.k].einmal || q[0] !== 'dcat') };
      },
      run: (a) => {
        const cur = dekoById(id); if (!cur) return;
        if (a.startsWith('dtisch:')) { objClose(); if (!CMD.sitz(+a.slice(7))) toast('Gerade kommt die Figur dort nicht hin.'); return; }
        if (a === 'dsit') { objClose(); if (!CMD.sitz(id)) toast('Gerade kommt die Figur dort nicht hin.'); return; }
        if (a === 'dcasita') { objClose(); const s = typeof RASTSPOT !== 'undefined' && RASTSPOT.casita ? RASTSPOT.casita() : null; if (s && typeof figDo === 'function') figDo(s, 'idle', sayV('deko'), heart); else toast('Gerade kommt die Figur dort nicht hin.'); return; }
        if (a === 'dspass') { objClose(); if (!CMD.spass('dusche')) toast('Gerade kommt die Figur dort nicht hin.'); return; }
        if (a === 'ddampf') { objClose(); if (!CMD.spass('dampf')) toast('Gerade kommt die Figur dort nicht hin.'); return; }
        if (a === 'dvorrat') { objClose(); haltDialog(); return; }
        if (a === 'dradio') { objClose(); setMusic(!st.music); navBtns(); if (isCozy() && st.music) say(sayV('deko'), 2600); return; }
        if (a === 'dsamen') { objClose(); samDialog(); return; }
        if (a === 'dklatsch') {
          objClose();
          if (isCozy() && typeof figDo === 'function') figDo({ x: cur.x, z: cur.z + 0.62 }, 'wave', 'パン、パン！', heart);
          toast('Zweimal geklatscht vor dem Katzenschrein — die Schutzkatze winkt dir zu.');
          return;
        }
        if (a === 'dlaterne') {
          cur.an = !cur.an;
          dekoKey = ''; updDeko(); save(); objClose();
          if (isCozy() && typeof figDo === 'function') figDo({ x: cur.x, z: cur.z + 0.55 }, 'reach', cur.an ? 'あかりがついたね。' : 'おやすみ。', null);
          toast(cur.an ? 'Die Steinlaterne leuchtet warm.' : 'Die Steinlaterne wurde gelöscht.');
          return;
        }
        if (a === 'dpagode') {
          objClose();
          if (isCozy() && typeof figDo === 'function') figDo({ x: cur.x, z: cur.z + 0.6 }, 'idle', '静かだね。', null);
          toast('Einen ruhigen Augenblick an der bemoosten Steinpagode verbracht.');
          return;
        }
        if (a === 'dpump') {
          objClose();
          if (isCozy()) figDo({ x: cur.x, z: cur.z + 0.5 }, 'water', sayV('tool_kanne') || 'Frisches Wasser aus dem Brunnen!', drop);
          toast('Frisches Gießwasser aus dem Brunnen geschöpft (+60 l).');
          if (typeof st !== 'undefined') { st.wellL = (st.wellL || 0) + 60; save(); }
          return;
        }
        if (a.startsWith('dtree:')) {
          const tk = a.slice(6);
          if (tk) cur.tree = tk; else delete cur.tree;
          dekoKey = ''; updDeko(); save(); objClose();
          toast(tk && typeof OBST !== 'undefined' && OBST[tk] ? OBST[tk].n + ' im Kübel gepflanzt.' : 'Kübel geleert.');
          return;
        }
        if (a === 'dcat') { objClose(); ACT.bauen('Möbel & Deko'); return; }
        if (a === 'drot') { const q = ohneDeko(id, () => [1, 2, 3].find((n) => dekoSpotAt(cur.x, cur.z, cur.k, ((cur.r || 0) + n) % 4) || n === 2)); for (let n = 0; n < q; n++) CMD.dekoRot(id); return; } // was quer nicht passt, dreht gleich um 180°
        if (a === 'dmove') { objClose(); dekoPlaceStart(cur.k, id); return; }
        if (a === 'ddel') { objClose(); pushUndo(); CMD.dekoDel(id); undoToast(v.n + ' abgebaut.'); }
      }
    });
  }
  return { key, m };
};
const openDekoObj = (id) => {
  const r = ensureDekoObj(id); if (!r) return false;
  objOpen(r.key, r.m);
  return true;
};

// Gartenausstattung (früher Deko-Katalog)
const dekoDialog = () => {
  const list = dekoList();
  let h = '<div class="kicker">' + (typeof REG !== 'undefined' ? REG.n : 'Garten') + ' · ' + list.length + ' von ' + DEKO_MAX + ' aufgestellt</div><h2 id="dlgT">Gartenausstattung</h2>';
  h += '<div class="note">Stelle Pflanzkübel, Brunnen, Sitzplätze oder Tische frei im Garten auf. Pflanzkübel nehmen kleine Obstbäume auf, und am Brunnen kannst du Wasser schöpfen.</div>';
  h += '<div class="dekoGrid">';
  zeitListe('deko:', Object.keys(DEKO_KAT)).forEach((k) => {
    const v = dekoVar(k), ok = dekoFree(v), count = list.filter((o) => o.k === k).length;
    h += '<div class="dekoCard' + (ok ? '"' : ' lock" data-sperr="' + esc(unlockHint(v.unlock)) + '"') + '><span class="dekoIco">' + dekoIcon(k, v.c, v.c2) + '</span><div><b>' + esc(v.n) + '</b><small>' + esc(v.desc) + (ok ? (count ? ' · ' + count + ' im Garten' : '') : ' · Gesperrt: ' + esc(unlockHint(v.unlock))) + '</small></div>'
      + '<button class="btn' + (ok ? '' : ' ghost') + '" data-dk="' + k + '"' + (ok ? '' : ' disabled') + '>' + (ok ? 'Aufstellen' : 'Gesperrt') + '</button></div>';
  });
  h += '</div>';
  if (list.length) {
    h += '<h3>Im Garten</h3><div class="dekoPlaced">' + list.map((o) => {
      const v = dekoVar(o.k);
      return '<button class="chip" data-dkdel="' + esc(o.id) + '" title="Abbauen">' + esc(v ? v.n : o.k) + ' ×</button>';
    }).join('') + '</div>';
  }
  modal(h, (el) => {
    el.querySelectorAll('[data-dk]').forEach((b) => { b.onclick = () => { dlgClose = null; dlg.close(); dekoPlaceStart(b.dataset.dk); }; });
    el.querySelectorAll('[data-dkdel]').forEach((b) => { b.onclick = () => { const o = dekoById(b.dataset.dkdel), v = o && dekoVar(o.k); pushUndo(); CMD.dekoDel(b.dataset.dkdel); dekoDialog(); toast((v ? v.n : 'Teil') + ' abgebaut.', () => { undo(); renderPanel(); if (dlg.open) dekoDialog(); }); }; });
  });
};
ACT.deko = () => dekoDialog();
OBJRUN.deko = () => dekoDialog();

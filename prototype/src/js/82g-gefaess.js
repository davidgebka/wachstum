// ---------- Worin geerntet wird (N10): eine Zeichnung für Figur, Zeichen und Kiste vor dem Schuppen ----------
// Die Region wählt in `gefaess`: fürs Beet und für Obst vom Baum. `teile` liegen vor den Früchten, `hinten` dahinter: [Pfad, Farbe aus TOPF, Strichstärke (ohne: Fläche)]
// im Feld 32 × 28, Oberkante bei y = 11. `form`: Körper der Kiste vor dem Schuppen, `c`: seine Farbe.
const GEFAESS = kat('GEFAESS', {
  weidenkorb: { n: 'Weidenkorb', form: 'korb', c: 'bronze', hinten: [['M8 11c0-7 16-7 16 0', 'holz', 1.8]], teile: [['M3 11h26l-3 14H6z', 'lehm'], ['M5 15h22M6 19h20M8 11l2 14M16 11v14M24 11l-2 14', 'holz', 1.1]] },
  sack: { n: 'Jutesack', form: 'sack', c: 'lehm', teile: [['M6 11c-4 6-4 13-1 16h22c3-3 3-10-1-16z', 'lehm'], ['M6 11h20l1 2.600H5z', 'stroh'], ['M10 16c-2 3-2 6-1 9M22 16c2 3 2 6 1 9M14 19h4M14 22h4', 'bronze', 1.1]] },
  holzkiste: { n: 'Holzkiste', form: 'kiste', c: 'lehm', teile: [['M3 11h26v14H3z', 'dunkelholz'], ['M2 11h28v3.800H2zM2 16h28v3.800H2zM2 21h28v3.800H2z', 'lehm'], ['M4 10h3v15H4zM25 10h3v15h-3z', 'bronze']] },
  bambuskorb: { n: 'Bambuskorb', form: 'korb', c: 'bronze', teile: [['M4 11h24l-3.500 15h-17z', 'stroh'], ['M7 12l5 14M12 12l5 14M17 12l5 14M25 12l-5 14M20 12l-5 14M15 12l-5 14', 'bronze', 1], ['M3.500 11.500h25', 'bronze', 2.4]] },
  obstkiste: { n: 'Obstkiste aus Kunststoff', form: 'voll', c: 'ocker', teile: [['M3 11h26l-1 15H4z', 'ocker'], ['M12 13.500h8v2.200h-8zM7 18.500h18M7 22h18', 'holz'], ['M7 19h18M7 22.500h18', 'bronze', 1.2], ['M2 11.200h28', 'lehm', 2.2]] },
  klappkiste: { n: 'Klappkiste', form: 'voll', c: 'meer', teile: [['M3 11h26v14H3z', 'meer'], ['M6 14.500h5v7H6zM13.500 14.500h5v7h-5zM21 14.500h5v7h-5z', 'indigo'], ['M2 11.200h28', 'schieferblau', 2.2]] },
  papiertuete: { n: 'Papiertüte', form: 'voll', c: 'lehm', teile: [['M6 9l2 1.500L10 9l2 1.500L14 9l2 1.500L18 9l2 1.500L22 9l2 1.500L26 9v18H6z', 'lehm'], ['M22 10.200l2 .3 2-1.500v18h-4z', 'bronze'], ['M6 21h16', 'bronze', 1]] },
  milchkiste: { n: 'Milchkiste', form: 'voll', c: 'schieferblau', teile: [['M3 11h26v15H3z', 'schieferblau'], ['M6 18h3v5H6zM11 18h3v5h-3zM18 18h3v5h-3zM23 18h3v5h-3zM11 13.500h10v2H11z', 'indigo'], ['M2 11.200h28', 'indigo', 1.8]] },
  palmkorb: { n: 'Palmkorb', form: 'korb', c: 'stroh', teile: [['M4 11h24c0 8-2 13-6 15H10C6 24 4 19 4 11z', 'stroh'], ['M5 17l3-2.500 3 2.500 3-2.500 3 2.500 3-2.500 3 2.500 3-2.500 1.500 1.500', 'zinnober', 1.7], ['M6.500 21.500h19', 'bronze', 1.2], ['M3.500 11.500h25', 'bronze', 2.2]] },
  tragnetz: { n: 'Tragnetz aus Agavenfaser', form: 'sack', c: 'stroh', hinten: [['M5 12C7 1 25 1 27 12', 'bronze', 1.6]], teile: [['M5 11c-3 8 2 16 11 16s14-8 11-16z', 'bronze'], ['M5 12l14 14.500M10 11l14 13M17 11l10 9M27 12L13 26.500M22 11L8 24M15 11L5 20', 'papier', 1.1], ['M5 11.300h22', 'papier', 1.8]] }
});
const gefaessArt = (baum) => { const G = REG.gefaess || {}; return GEFAESS[baum && G.baum || G.beet] ? baum && G.baum || G.beet : 'weidenkorb'; };
// 154: Gefäß richtet sich innerhalb eines Gartens nach der geernteten Kultur
const gefaessFuer = (k, baum) => {
  if (baum || !k) return gefaessArt(baum);
  const f = typeof FAM !== 'undefined' ? FAM[k] || '' : '';
  if (/^(K|G|P|SW|TA|ZW|SN)$/.test(k) || /Lauch|Kartoffel|Wurzel/.test(f)) return (REG.gefaess && REG.gefaess.baum === 'tragnetz') ? 'tragnetz' : 'sack';
  if (/^(T|A|Z|CU|SQ|ME)$/.test(k) || /Nachtschatten|Kürbis/.test(f)) return gefaessArt(true) === 'weidenkorb' ? 'holzkiste' : gefaessArt(true);
  return gefaessArt(false);
};
const gefTeil = ([d, c, w]) => '<path d="' + d + '" ' + (w ? 'fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="' + w + '" stroke="' : 'fill="') + TOPF[c] + '"/>';
const basketSVG = (col, baum, k) => { const G = GEFAESS[gefaessFuer(k, baum)]; return '<svg viewBox="0 0 32 28" width="30" height="26" aria-hidden="true">' + (G.hinten || []).map(gefTeil).join('') + '<circle cx="11" cy="9" r="4.5" fill="' + col + '"/><circle cx="18" cy="7.5" r="4.5" fill="' + col + '"/><circle cx="23" cy="10" r="4" fill="' + col + '" opacity=".85"/>' + G.teile.map(gefTeil).join('') + '</svg>'; };
// Vor dem Bauch der Figur (00n2-puppe-zeichnen.js): x = Mitte, y = Oberkante
const gefaessMalen = (g, art, x, y, s, F) => {
  const G = GEFAESS[art] || GEFAESS.weidenkorb, zug = ([d, c, w]) => { const p = new Path2D(d); if (w) { g.strokeStyle = TOPF[c]; g.lineWidth = w; g.stroke(p); } else { g.fillStyle = TOPF[c]; g.fill(p); } };
  g.save(); g.translate(x - 16 * s, y - 11 * s); g.scale(s, s); g.lineCap = g.lineJoin = 'round'; (G.hinten || []).forEach(zug);
  [[11, 10], [18.5, 9]].forEach(([a, b], i) => { g.fillStyle = F[i]; g.beginPath(); g.arc(a, b, 3.8, 0, 7); g.fill(); }); G.teile.forEach(zug); g.restore();
};
// Körper der Kiste vor dem Schuppen
const gefaessBau = (gr, art) => {
  const G = GEFAESS[art], wand = lam(TOPF[G.c], { side: THREE.DoubleSide }), dunkel = lam(MOEBS.holzDunkel), dazu = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); gr.add(o); return o; };
  if (G.form === 'korb' || G.form === 'sack') {
    const sack = G.form === 'sack', o = dazu(new THREE.CylinderGeometry(sack ? 0.21 : 0.24, sack ? 0.25 : 0.18, 0.26, 14, 1, true), wand, 0, 0.13, 0); o.scale.z = 0.8; const b = dazu(new THREE.CylinderGeometry(sack ? 0.24 : 0.18, sack ? 0.24 : 0.18, 0.03, 14), dunkel, 0, 0.02, 0); b.scale.z = 0.8;
    const r = dazu(new THREE.TorusGeometry(sack ? 0.21 : 0.24, 0.018, 6, 18), lam(TOPF[sack ? 'stroh' : 'holz']), 0, 0.26, 0); r.rotation.x = Math.PI / 2; r.scale.y = 0.8; return;
  }
  dazu(new THREE.BoxGeometry(0.46, 0.04, 0.32), dunkel, 0, 0.02, 0);
  [[0, 0.16, 0.46, 0.02], [0, -0.16, 0.46, 0.02], [0.23, 0, 0.02, 0.32], [-0.23, 0, 0.02, 0.32]].forEach(([x, z, w, d]) => { if (G.form === 'voll') dazu(new THREE.BoxGeometry(w, 0.25, d), wand, x, 0.125, z); else [0.05, 0.13, 0.21].forEach((y) => dazu(new THREE.BoxGeometry(w, 0.06, d), wand, x, y, z)); });
};

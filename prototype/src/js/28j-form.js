// ---------- Permakultur (Etappe W, I12): Hügelbeet, Kräuterspirale, Schlüssellochbeet, Mais, Jauche, Totholz, Zonen ----------
// Ein Beet mit Form trägt spec.form = { k, y, d }: Bauart und seit wann. Jedes Feld bekommt daraus seine Höhe über der Beetkante (dh),
// seinen Wasserspeicher (wc), Stickstoff aus dem Kern oder dem Korb (fn, je Tag wie minr) und den Anteil des Regens, der bleibt (fr).
// Was an einem Beet nicht geht oder anders heißt, steht hier im Katalog (oder bei der Bodenart in SOIL) und nirgends sonst; gefragt wird mit bedKann(b, 'water'):
//   ohne: Handgriffe aus BEDTUN, die es dort nicht gibt · statt: welcher Handgriff an ihre Stelle tritt · erde: false = keine Erde (Bild und Text)
//   art: Name statt der Bodenart · boden: Satz statt der Speicherzahl · tip: Rat statt „Gießen hilft“ · wc, dh: Speicher und Höhe
// Beete ohne Form rechnen genau wie vorher. Quellen und Schätzungen: docs/modell.md, Permakultur.
const FORM = kat('FORM', {
  huegel: { n: 'Hügelbeet', dat: 'einem Hügelbeet', nx: 8, nz: 5, min: 3, max: 6, lang: 5, beleg: 'belegt',
    t: 'Unten Äste, darüber Laub, Kompost und Erde. Das verrottet: Es wärmt und düngt in den ersten Jahren, sackt zusammen und braucht mehr Wasser.',
    schritte: [['frost', 1, 'Mulde ausheben'], ['any', 2, 'Holz und Laub schichten'], ['frost', 1, 'Erde auftragen']] },
  spirale: { n: 'Kräuterspirale', dat: 'einer Kräuterspirale', nx: 5, nz: 5, dreh: 1, min: 4, max: 6, lang: 4, beleg: 'belegt',
    t: 'Eine Mauer dreht sich nach oben. Oben ist es trocken für Thymian und Rosmarin, unten feucht für Minze und Schnittlauch.',
    schritte: [['frost', 1, 'Schotter auffüllen'], ['frost', 2, 'Steine setzen'], ['any', 1, 'Erde einfüllen']] },
  keyhole: { n: 'Schlüssellochbeet', dat: 'einem Schlüssellochbeet', nx: 6, nz: 6, dreh: 1, min: 4, max: 8, lang: 4, gerade: true, beleg: 'plausibel',
    t: 'In der Mitte steht ein Korb für Küchenabfälle. Von dort sickern Wasser und Nährstoffe ins Beet. Hilfsorganisationen bauen solche Beete vor allem in Afrika, wo Wasser knapp ist.',
    schritte: [['any', 1, 'Korb flechten'], ['frost', 2, 'Steine setzen'], ['any', 1, 'Erde einfüllen']] },
  rinne: { n: 'Hydroponik', dat: 'Hydroponik', nx: 8, nz: 3, min: 2, max: 4, lang: 4, haus: 'rinne', beleg: 'plausibel',
    ohne: ['water', 'comp', 'weed', 'slug', 'collar', 'twigs', 'jauche', 'wurm', 'cover', 'gmulch', 'nputz', 'nfuehr', 'nwolle', 'schutz'], statt: { water: 'naehr', comp: 'naehr' }, erde: false, art: 'Hydroponik', wc: 24, dh: 0.42,
    boden: 'Hier gibt es keine Erde: Die Wurzeln hängen in der Nährlösung.', tip: 'Nährlösung nachfüllen hilft.',
    t: 'Rinnen mit Nährlösung statt Erde, eine Pumpe hält sie in Bewegung. Salat, Kräuter und Erdbeeren wachsen schneller und brauchen wenig Wasser. Alle zwei Wochen muss Lösung nachgefüllt werden, und ohne Strom trocknen die Wurzeln schnell.',
    schritte: [['any', 1, 'Gestell aufbauen'], ['any', 1, 'Rinnen und Pumpe anschließen'], ['any', 1, 'Nährlösung ansetzen']] }
});
const formFrei = (k) => gabEs('form:' + k) && (!FORM[k].haus || !!(THAUS && THAUS[FORM[k].haus])); // haus: nur im beheizten Glashaus (29t-treibhaus.js)
// Handgriffe, die ein Beet mit Erde voraussetzen; alles andere (ernten, Vlies, anbinden, Läuse abspritzen) geht überall
const BEDTUN = { water: 'gießen', comp: 'Kompost geben', weed: 'jäten', slug: 'Schnecken', collar: 'Schneckenkragen', twigs: 'Zweige stecken', jauche: 'Jauche', wurm: 'Wurmhumus', cover: 'abdecken', gmulch: 'Grasmulch', nputz: 'Hühner', nfuehr: 'Laufenten', nwolle: 'Wollring', schutz: 'Beetzaun' };
const bedFeld = (b, f) => { if (!b) return undefined; const F = b.form && FORM[b.form.k]; return F && F[f] !== undefined ? F[f] : (SOIL[b.type] || {})[f]; };
const bedKann = (b, was) => !(bedFeld(b, 'ohne') || []).includes(was);
const bedStatt = (b, was) => (bedKann(b, was) ? was : (bedFeld(b, 'statt') || {})[was]); // undefined: hier gibt es nichts zu tun
const bedArt = (b) => bedFeld(b, 'art') || SOIL[b.type].lbl;
const RINNEH = FORM.rinne.dh; // so hoch liegen die Rinnen der Hydroponik über dem Boden
const HUEGELH = [0.5, 0.42, 0.35, 0.29, 0.24, 0.2], HUEGELN = [0.065, 0.055, 0.035, 0.022, 0.012, 0.006]; // Höhe in m und Stickstoff je Jahr seit dem Bau; danach ist es ein normales Beet
const sanForm = (f) => (f && FORM[f.k] ? { k: f.k, y: Math.round(Math.max(2000, Math.min(2200, +f.y || 2026))), d: Math.round(Math.max(1, Math.min(366, +f.d || 1))), ...(FORM[f.k].dreh && +f.r % 4 ? { r: Math.round(+f.r) % 4 } : {}) } : null); // r: Vierteldrehungen, nur bei Formen mit einer Seite zum Öffnen
const formAlter = (b, y) => Math.max(0, y - b.form.y);
// Höhe über der Beetkante am Ort (x, z), gemessen von der Beetmitte: Hügel und Schlüssellochbeet sind glatt, die Spirale hat Stufen
const RINGR = [0.36, 0.94], AUTOH = 0.42; // Halbmesser der beiden Ziegelringe als Anteil der halben Breite; Höhe der Erde im Auto
const formDh = (b, x, z, alter) => {
  const w = b.nx * CELL / 2, d = b.nz * CELL / 2;
  if (b.form.k === 'huegel') { const quer = b.nx >= b.nz, u = quer ? z / d : x / w, v = quer ? x / w : z / d; return HUEGELH[Math.min(5, alter)] * Math.max(0, 1 - u * u) * Math.max(0, 1 - Math.pow(Math.abs(v), 6)); }
  if (b.form.k === 'ring') { const r = Math.hypot(x / w, z / d); return r < RINGR[0] ? 0.36 : r < RINGR[1] ? 0.18 : 0; }
  if (b.form.k === 'auto') return AUTOH;
  if (b.form.k === 'keyhole') return 0.2 * Math.max(0, 1 - Math.hypot(x / w, z / d));
  return 0;
};
// Rang eines Feldes in der Spirale: 0 am Fuß (Nordwestecke), 1 in der Mitte ganz oben
const spiralRang = (nx, nz, r) => {
  const o = new Float32Array(nx * nz), n = nx * nz; let i0 = 0, i1 = nx - 1, j0 = 0, j1 = nz - 1, q = 0; const setz = (i, j) => { o[j * nx + i] = n > 1 ? q++ / (n - 1) : 1; };
  while (i0 <= i1 && j0 <= j1) { for (let i = i0; i <= i1; i++) setz(i, j1); for (let j = j1 - 1; j >= j0; j--) setz(i1, j); if (j0 < j1) for (let i = i1 - 1; i >= i0; i--) setz(i, j0); if (i0 < i1) for (let j = j0 + 1; j < j1; j++) setz(i0, j); i0++; i1--; j0++; j1--; }
  let e = o; if (nx === nz) for (let t = 0; t < (r || 0); t++) { const v = e; e = new Float32Array(n); for (let j = 0; j < nx; j++) for (let i = 0; i < nx; i++) e[j * nx + i] = v[(nx - 1 - i) * nx + j]; }
  return e;
};
const formFelder = (b) => {
  if (!b.form) return; let y = b.form.y; try { y = st.year; } catch (e) { /* beim ersten Aufbau gibt es den Spielstand noch nicht, runSim rechnet nach */ }
  const a = formAlter(b, y), k = b.form.k, R = k === 'spirale' ? spiralRang(b.nx, b.nz, b.form.r) : null; b.formSig = k + (k === 'huegel' ? Math.min(6, a) : b.form.r || '');
  b.cells.forEach((c, q) => {
    if (k === 'rinne') { c.dh = FORM.rinne.dh; c.wc = FORM.rinne.wc; return; }
    if (R) { c.ft = R[q]; c.dh = 0.6 * c.ft; c.wc = b.wc * (1.12 - 0.55 * c.ft); return; }
    c.dh = formDh(b, c.x - b.x, c.z - b.z, a);
    if (k === 'ring' || k === 'auto') { c.wc = b.wc * (k === 'auto' ? 0.9 : 1.05 - 0.6 * c.dh); return; }
    if (k === 'huegel') { const o = c.dh / HUEGELH[Math.min(5, a)], jung = Math.max(0, 1 - a / 6); c.wc = b.wc * (1 - 0.22 * o * jung); c.fn = HUEGELN[a] || 0; c.fr = 1 - 0.2 * o * jung; } else { const w = Math.hypot(c.x - b.x, c.z - b.z); c.wc = b.wc * 1.1; c.fn = 0.05 * Math.max(0.15, 1.15 - w); }
  });
};
const formFrueh = (b) => (b.form && b.form.k === 'huegel' ? [14, 14, 7, 7][formAlter(b, st.year)] || 0 : 0); // Tage früher säen: der Kern ist innen 5 bis 8 Grad wärmer
const formWarm = (b) => (b.form && b.form.k === 'huegel' ? [1, 1, 0.5][formAlter(b, st.year)] || 0 : b.form && (b.form.k === 'ring' || b.form.k === 'auto') ? 0.5 : 0); // Grad in Frostnächten dicht über dem Boden (geschätzt)
const formPasst = (nx, nz, k) => { if (!formFrei(k)) return false; const F = FORM[k], a = Math.min(nx, nz), l = Math.max(nx, nz); return a >= F.min && a <= F.max && l >= F.lang && (F.nx > F.max || l <= F.max) && (!F.gerade || (nx % 2 === 0 && nz % 2 === 0)); };
// Kräuter in der Spirale: Wer es trocken mag, gehört nach oben. Unten in der Feuchte wächst er weicher und schwächer.
const KTROCKEN = kat('KTROCKEN', { t: 1, s: 1, r: 1, o: 1 }), KFEUCHT = kat('KFEUCHT', { m: 1, c: 1, J: 1, b: 1, i: 1, X: 1 });
const formErtrag = (c, p) => (c.b.form && c.b.form.k === 'rinne' ? (HYDRO[p.k] ? 1.05 : 0.35) : !c.b.form || c.b.form.k !== 'spirale' ? 1 : KTROCKEN[p.k] ? 0.85 + 0.25 * Math.min(1, c.ft / 0.6) : KFEUCHT[p.k] ? 1.08 - 0.13 * c.ft : 1);
// Nach sechs Jahren ist der Hügel zusammengesackt: Er wird ein normales Beet mit gutem Boden
const formJahr = (y) => BEDS.forEach((b) => {
  if (!b.form || b.form.k !== 'huegel' || formAlter(b, y + 1) < 6) return; b.form = null; delete b.spec.form; b.formSig = ''; b.spec.minr = Math.min(0.09, b.minr + 0.008); b.minr = b.spec.minr; b.cells.forEach((c) => { c.dh = 0; c.wc = b.wc; c.fn = 0; c.fr = 1; });
  JOUR.push({ t: 'note', y: y + 1, d: 1, b: b.id, txt: 'Das Hügelbeet ' + beetQ(b).replace('Beet ', '') + ' ist zusammengesackt. Es ist jetzt ein normales Beet mit gutem Boden.' });
});
// Der Korb im Schlüssellochbeet bekommt gut die Hälfte der Küchenabfälle, den Rest der Kompost
const kuecheRest = () => (GARD.beds.some((s) => s.form && s.form.k === 'keyhole') ? 0.45 : 1);
// ---- Mais ----
// Der Wind trägt den Blütenstaub: Steht zu wenig Mais daneben, bleiben die Kolben lückig
const maisF = (c, p) => { if (p.k !== 'l') return 1; let n = 0; cells.forEach((o) => { if (o !== c && Math.hypot(o.x - c.x, o.z - c.z) < 1 && o.plan.some((q) => q.k === 'l' && Math.abs(q.a - p.a) < 15 && endOf(q) >= p.m)) n++; }); return 0.5 + 0.5 * Math.min(1, n / 4); };
// Stangenbohne neben Mais, der schon steht: Sie klettert an ihm hoch
const maisStuetze = (b, p) => { if (p.k !== 'B' || p.rk == null || !b.cells.some((c) => c.plan.some((q) => q.k === 'l'))) return 0; const c = b.cells.find((q) => q.plan.includes(p)); return c && c.nb.some(([o]) => o.plan.some((q) => q.k === 'l' && q.a <= p.a - 10 && endOf(q) > p.a + 60)) ? 0.85 : 0; };
// Drei Schwestern: Mais im Inneren, Stangenbohnen dazwischen, Kürbis an zwei Ecken. Gibt je Feld [Kultur, Tag, Sorte] oder null, wenn es zu spät ist
const dreiPlan = (b, d) => {
  if (b.nx < 4 || b.nz < 3 || !WIN.l || !WIN.Q || !WIN.B) return null; const a = Math.max(d, winIn('l', b)[0]), q = Math.max(a, winIn('Q', b)[0]), h = Math.max(a + 16, winIn('B', b)[0]); if (a > winIn('l', b)[1] || q > winIn('Q', b)[1] || h > winIn('B', b)[1]) return null;
  return b.cells.map((c) => { const ecke = (c.i === 0 && c.j === 0) || (c.i === b.nx - 1 && c.j === b.nz - 1); if (ecke) return ['Q', q]; const nahE = (c.i <= 1 && c.j <= 1) || (c.i >= b.nx - 2 && c.j >= b.nz - 2); return nahE ? null : (c.i + c.j) % 2 ? ['l', a] : ['B', h, 'k']; });
};
// ---- Jauche ----
// GARD.jauche = { k: 'n' (Brennnessel) | 'b' (Beinwell), y, d, rest }: Fass neben dem Kompost, nach JAUCHET Tagen fertig, reicht für rest Beete.
// Wie viel Stickstoff im Liter steckt, sagt keine Quelle: Die Wirkung je Gabe ist geschätzt (etwa ein Viertel einer Kompostgabe, dafür sofort).
const JAUCHET = 14, JAUCHE = {
  n: { n: 'Brennnesseljauche', stick: 1.5, rest: 6, t: 'Viel Stickstoff, wirkt schnell. Gut für Tomaten, Kohl und Kürbis, zu stark für Salat, Kräuter, Bohnen und Zwiebeln.', beleg: 'belegt' },
  b: { n: 'Beinwelljauche', stick: 0.5, rest: 6, t: 'Viel Kalium, wenig Stickstoff. Soll Tomaten, Kürbis und Mais beim Fruchten helfen.', beleg: 'Überlieferung' }
};
const sanJauche = (j) => (j && JAUCHE[j.k] && +j.rest > 0 ? { k: j.k, y: Math.round(fin(j.y, 2000, 2200, 2026)), d: Math.round(fin(j.d, 1, 366, 1)), rest: Math.round(fin(j.rest, 1, 6, 6)) } : null);
const jaucheIn = (d) => { const j = GARD.jauche; return j ? Math.max(0, (j.y - st.year) * 365 + j.d + JAUCHET - d) : null; }; // Tage, bis sie fertig ist; null ohne Fass
// Nährstoffhunger je Kultur: 0 keiner, 1 schwach, 2 mittel, 3 stark (auch Fruchtfolge, 89)
const ZEHR = kat('ZEHR', { l: 3, W: 3, T: 3, Q: 3, P: 3, L: 3, K: 2, C: 2, Z: 2, S: 2, E: 2, b: 2, B: 1, F: 1, M: 1, G: 0, U: 3, Y: 3, D: 1, N: 2, J: 2, X: 1, A: 2, H: 1, V: 2, I: 3, c: 1, t: 0, s: 1, m: 1 });
const jaucheZart = (b, d) => { const L = b.cells.map((c) => phaseOf(c, d)).filter(Boolean), s = L.filter((p) => (ZEHR[p.k] != null ? ZEHR[p.k] : 1) <= 1).length; return L.length && s >= L.length / 2 ? 0.04 : 0; };
const JFRUCHT = kat('JFRUCHT', { T: 1, U: 1, Y: 1, Q: 1, W: 1, I: 1, e: 1, l: 1 });
const jaucheF = (c, p) => { if (!JFRUCHT[p.k]) return 1; const n = actsOf('jauche', c.b.id, st.year).filter((e) => e.k === 'b' && e.d >= p.a + 21 && e.d <= endOf(p)).length; return 1 + 0.02 * Math.min(3, n); };
// ---- Totholzhecke ----
const totHecke = () => (GARD.hedges || []).some((H) => H.k === 'tot');
// ---- Zonen: Was täglich gebraucht wird, liegt nah am Weg von der Tür ----
const ZONEN = [{ bis: 4, n: 'Zone 1', t: 'Kräuter, Salat und alles, was du oft holst' }, { bis: 8, n: 'Zone 2', t: 'Gemüse, das du ein-, zweimal die Woche brauchst, Beeren' }, { bis: 99, n: 'Zone 3', t: 'Kürbis, Kartoffeln, Obst, Totholz und wilde Ecken' }];
const zoneVon = (x, z) => { const s = shedSpot(), w = Math.hypot(x - s.x, z - s.z); return ZONEN.findIndex((Z) => w <= Z.bis); };
const ZOFT = 'SDNEbcJXtsmroiTUYgFA', ZSELTEN = 'PQlZCLhujqVdnW';
const zoneRat = (b) => { const ks = b.cells.flatMap((c) => c.plan.map((p) => p.k)), n = (s) => ks.filter((k) => s.includes(k)).length, z = zoneVon(b.x, b.z); return z === 2 && n(ZOFT) > ks.length / 2 ? 'weit' : z === 0 && n(ZSELTEN) > ks.length * 0.6 ? 'nah' : ''; };
// ---- Pflanzenbild Mais ----
const SHMAIS = {
  l: (o) => {
  const m = mk(), h = -68; m.S('stem', 'M0 0C1 -20 -1 -44 0 ' + h, 2.4);
  [[-8, -158, 20], [-15, -24, 22], [-24, -152, 24], [-33, -30, 25], [-42, -150, 23], [-51, -34, 20], [-59, -140, 15]].forEach(([y, a, l], i) => { const e = pol(a, l), s = a < -90 ? -1 : 1; m.F(i % 2 ? 'leaf' : 'leaf2', 'M0 ' + y + 'Q' + P(e[0] * 0.5, y + e[1] * 1.5 - 3) + ' ' + P(e[0], y + e[1] * 0.4 + 6) + 'Q' + P(e[0] * 0.55, y + e[1] * 0.75) + ' ' + P(s * 0.6, y + 3.4) + 'Z'); });
  if (o.fl) [-22, -10, 0, 10, 22].forEach((w) => { const e = pol(-90 + w, 11); m.S('flower', 'M0 ' + h + 'l' + P(e[0], e[1]), 1.3); });
  if (o.fr) [[4, -31, 16], [-4, -40, -16]].forEach(([x, y, w]) => { m.L('leaf3', x, y + 6, -90 + w, 15, 4.6); const e = pol(-90 + w, 15); m.S('flowerC', 'M' + P(x + e[0], y + 6 + e[1]) + 'q' + (w > 0 ? '3 -2 5 1' : '-3 -2 -5 1'), 1.5); });
  return m.s;
  }
};
const TOPMAIS = {
  l: (o) => { const m = mk(); [10, 62, 118, 190, 242, 298].forEach((a, i) => m.L(i % 2 ? 'leaf' : 'leaf2', 0, 0, a, 24, 3.4)); if (o.fl) for (let q = 0; q < 6; q++) { const e = pol(q * 60, 7); m.S('flower', 'M0 0L' + P(e[0], e[1]), 1.3); } return m.s; }
};

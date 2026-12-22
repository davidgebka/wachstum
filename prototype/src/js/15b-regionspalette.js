// ---------- Regionspalette und abstrakter Modus (Etappe F3, E23) ----------
// Jede Region zieht etwa 10 Farben aus dem Farbtopf (STYLE.topf in 00l) und ist daran zu erkennen. Alle Rollen und alle festen Farben laufen über diese Auswahl.
// Rangfolge: eigene Wahl im Menü „Darstellung“ (STYLE.paletteUser) vor Region. ?bild=abstrakt oder localStorage 'wachstum-bild' schaltet den abstrakten Modus.
const FARBEN = REG.farben || REGIONS.sued.farben;
STYLE.abstrakt = (() => { try { const q = new URLSearchParams(location.search).get('bild'); if (q === 'abstrakt') localStorage.setItem('wachstum-bild', q); else if (q) localStorage.removeItem('wachstum-bild'); return localStorage.getItem('wachstum-bild') === 'abstrakt'; } catch (e) { return false; } })();
(() => {
  const a = STYLE.stile[STYLE.akt], T = STYLE.topf; if (!a || !a.palette) return; // klassisch bleibt bei Literalen
  const abs = STYLE.abstrakt, lies = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const hexOk = (h) => typeof h === 'string' && /^#[0-9a-f]{6}$/i.test(h);
  if (STYLE.paletteRegion) {
    const kN = 'wachstum-palette-n-' + REGK, kC = 'wachstum-palette-custom-' + REGK; let eigen = {};
    try { eigen = JSON.parse(lies(kC) || '{}') || {}; } catch (e) {}
    const maxN = parseInt(lies(kN) || '0', 10) || 0, namen = abs ? FARBEN.abstrakt.farben : FARBEN.liste;
    const basis = FARBEN.liste.map((n) => T[n]), hexOf = (n) => { const i = FARBEN.liste.indexOf(n); return hexOk(eigen[i]) ? eigen[i].toLowerCase() : T[n]; };
    const pool = STYLE.palReduce(namen.map(hexOf), maxN), fuer = {};
    for (const n in T) {
      const da = namen.includes(n) ? n : (STYLE.topfErsatz[n] || '').split(' ').find((x) => namen.includes(x));
      const h = hexOf(da || n); fuer[T[n]] = pool.includes(h) ? h : STYLE.palNah(h, pool);
    }
    // Rollen: die Zuordnung von basis20, durch die Regionsfarben ersetzt; Hauttöne bleiben überall gleich
    const t = {}, B = STYLE.paletten.basis20;
    for (const r in B) t[r] = /^(S|Sd|Haut\d)$/.test(r) ? B[r] : fuer[B[r]] || B[r];
    for (const r in B) if (!abs && /\.[dl]$/.test(r) && t[r] === t[r.split('.')[0]]) delete t[r]; // fällt die Stufe mit der Grundfarbe zusammen, wird sie gemischt
    const X = Object.assign({}, FARBEN.rollen, abs ? FARBEN.abstrakt.rollen : null);
    for (const k in X) k.split(' ').forEach((r) => { t[r] = fuer[T[X[k]]]; });
    t.SchattenTinte = T.tinte;
    if (abs) 'Rasen RasenFruehling RasenSommer RasenHerbst RasenDuerr RasenWinter'.split(' ').forEach((r) => { t[r] = fuer[T[FARBEN.abstrakt.rasen]]; });
    STYLE.paletten.region = t; a.palette = [].concat(a.palette, 'region'); // liegt über basis20
    STYLE.palErsatz = fuer; STYLE.paletteActiveColors = pool; STYLE.paletteBaseColors = basis; STYLE.paletteCustom = eigen; STYLE.paletteMaxN = maxN;
    STYLE.paletteKeys = { n: kN, c: kC }; STYLE.paletteName = 'region';
  } else if (abs && STYLE.paletteActiveColors.length) { // eigene Palette: höchstens 6 ihrer Farben
    const pool = STYLE.palReduce(STYLE.paletteActiveColors, 6), t = STYLE.paletten[STYLE.paletteName]; STYLE.paletteActiveColors = pool;
    for (const r in t) if (hexOk(t[r]) && !/^(S|Sd|Haut\d)$/.test(r)) t[r] = STYLE.palNah(t[r], pool);
  }
  if (abs) { // reine Druckflächen: keine Zwischentöne, kein Korn, harter Schatten
    STYLE.palette.flach = true;
    a.nach = Object.assign({}, a.nach, { korn: 0, ueberdruckStaerke: 0.7, brettSchatten: 0.6 });
  }
  STYLE._leeren();
})();
// Hintergrund (#2): eine ruhige Farbe aus der Region
const horizontFarbe = () => { const n = STYLE.abstrakt ? FARBEN.abstrakt.horizont : FARBEN.horizont; return STYLE.paletteRegion ? palSnap(STYLE.topf[n]) : palHex('Himmel', STYLE.topf[n]); };
// Kleidung: sechs Farben je Kategorie aus der Regionspalette (die Stelle in der Liste wird gespeichert)
const kleidFarben = (k, alt) => { const a = STYLE.stile[STYLE.akt]; return a && a.palette && FARBEN.kleid[k] ? FARBEN.kleid[k].map((n) => palSnap(STYLE.topf[n])) : alt; };
// ---------- Kontrast (WCAG) ----------
const kLum = (h) => { const n = parseInt(h.slice(1), 16), f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
const kontrast = (a, b) => { const x = kLum(a), y = kLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// Farbe so weit abdunkeln oder aufhellen, bis sie auf allen Gründen lesbar ist
const lesbar = (h, gruende, ziel) => { const zu = kLum(gruende[0]) > 0.3 ? '#000000' : '#ffffff'; let c = h; for (let i = 0; i <= 20; i++) { c = i ? STYLE.mische(h, zu, i / 20) : h; if (gruende.every((g) => kontrast(c, g) >= ziel)) break; } return c; };

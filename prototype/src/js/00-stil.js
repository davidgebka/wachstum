// ---------- Stil-Schicht (C2b): benannte Farben, Zahlen und Materialien je Stil ----------
// Es gibt einen Stil, „Papier“: Werte in 00h-stil-papier.js, Farbgruppen in 00i-papier-gruppen.js, 00j-stil-ui.js und 00g-stil-licht.js. Die Regionspakete tragen
// eigene Boden- und Szenenfarben (sie gewinnen); der Stil liefert, was sie offen lassen. Der erste Stil „klassisch“ liegt im Archiv (docs/archiv/README.md).
const STYLE = {
  stil: {},
  // ---------- Farbrollen und Paletten (C3-1) ----------
  // Der Stil schreibt seine Farben als Verweise auf Rollen statt als feste Werte. Palette = flache Tabelle Rolle -> Farbe.
  // Verweis (Zeichenkette, die mit @ beginnt):  @Rolle  |  @Rolle.d / @Rolle.l (dunkle / helle Stufe)  |  @Rolle/0.4 (mit Deckkraft: rgba)
  //   Endung # = Zahl 0xRRGGBB (für Materialfarben)  |  Endung % = „r,g,b“ als Text. Beispiel: '@Rasen.d/0.35', '@Holz#', '@Erde%'.
  // Stufen: ist 'Rolle.d' in keiner Palette ausdrücklich eingetragen, wird sie aus der Rolle gemischt wie in den Mockups (cmix):
  //   .d = 32 % zu MISCH.schatten, .l = 30 % zu MISCH.licht. Ein ausdrücklicher Eintrag (etwa 'Sd') gewinnt vor der Rechnung.
  // Ein Stil nennt seine Palette (`palette: 'papier'` oder eine Liste). Darüber lassen sich weitere Paletten schichten (Jahreszeit, Tageszeit, Wetter,
  // Region): STYLE.palette.ueber('herbst') oder eine Liste, die letzte gewinnt, je Rolle. Gruppen werden beim Laden der Module gelesen: Schichten vor dem Laden setzen.
  paletten: {},
  palette: {
    _ueber: [], flach: false, // flach (C3-7, Palettenlabor): .d und .l liefern die Farbe der Grundrolle (nur ausdrückliche Einträge wie 'Holz.d' weichen ab)
    ueber(namen) { this._ueber = this._ueber.concat(namen); STYLE._leeren(); }, // Schicht(en) obenauf legen
    ohne() { this._ueber = []; STYLE._leeren(); },
    liste() { return [].concat(STYLE.stil.palette || [], this._ueber); },
    rolle(r) {
      const m = /^(\w+)(?:\.([dl]))?$/.exec(r), L = this.liste(); if (!m) return '#ff00ff';
      for (let i = L.length - 1; i >= 0; i--) {
        const t = STYLE.paletten[L[i]]; if (!t) continue;
        if (t[r] !== undefined) return t[r];
        if (m[2] && t[m[1]] !== undefined) return this.flach ? t[m[1]] : STYLE.mische(t[m[1]], m[2] === 'd' ? MISCH.schatten : MISCH.licht, m[2] === 'd' ? 0.32 : 0.3);
      }
      return '#ff00ff'; // unbekannte Rolle fällt auf (Magenta)
    },
  },
  mische(a, b, t) { // ohne three.js, weil die Palette vor der Szene feststeht
    const z = (h) => { h = String(h).slice(1); return parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16); }, x = z(a), y = z(b);
    return '#' + [16, 8, 0].map((v) => { const p = (x >> v) & 255, q = (y >> v) & 255; return Math.max(0, Math.min(255, (p + (q - p) * t) | 0)).toString(16).padStart(2, '0'); }).join('');
  },
  _gc: {}, _leeren() { this._gc = {}; },
  // Verweise in einem Wert (Text, Liste, Tabelle) durch Farben ersetzen; Kopie, Eingabe bleibt unverändert
  aufl(v) {
    if (typeof v === 'string') {
      if (v[0] !== '@') return v;
      const m = /^@(\w+(?:\.[dl])?)(?:\/([\d.]+))?([#%])?$/.exec(v); if (!m) return v;
      const h = this.palette.rolle(m[1]);
      if (m[3] === '#') return parseInt(h.slice(1), 16);
      const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
      return m[3] === '%' ? r + ',' + g + ',' + b : m[2] !== undefined ? 'rgba(' + r + ',' + g + ',' + b + ',' + m[2] + ')' : h;
    }
    if (Array.isArray(v)) return v.map((x) => this.aufl(x));
    if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = this.aufl(v[k]); return o; }
    return v;
  },
  // Paket des Stils (Boden und Szene der Region überstimmen), Verweise aufgelöst
  paket() { return this._gc.paket || (this._gc.paket = this.aufl(this.stil.paket)); },
  // Rollengruppe (etwa 'pflanzen', 'tiere'), Verweise über die Palette aufgelöst und gemerkt, dazu die Farben neuer Einträge (00-katalog.js).
  // Wer das Ergebnis verändert, kopiert es vorher.
  g(gruppe) { if (!this.stil[gruppe]) console.error('STYLE.g: unbekannte Gruppe', gruppe); return this._gc['g|' + gruppe] || (this._gc['g|' + gruppe] = katFarben(gruppe, this.aufl(this.stil[gruppe]), (v) => this.aufl(v))); },
  // Farbe (oder Zahl) einer einzelnen Rolle
  c(name) {
    const v = this.stil[name]; if (v === undefined) console.error('STYLE.c: unbekannte Rolle', name);
    return typeof v === 'string' && v[0] === '@' ? (this._gc['c|' + v] !== undefined ? this._gc['c|' + v] : (this._gc['c|' + v] = this.aufl(v))) : v;
  },
  // Materialfabrik mit Zwischenspeicher je Name und Optionen. Gemeinsam genutzte Materialien nie umfärben.
  // opts: typ ('lambert' Standard, 'basic', 'phong'), color (überschreibt die Rolle), alles Übrige geht ans Material.
  _mat: {},
  mat(name, opts) {
    const o = Object.assign({}, opts || {}), key = name + '|' + JSON.stringify(o);
    if (this._mat[key]) return this._mat[key];
    const typ = o.typ || 'lambert', color = o.color !== undefined ? o.color : this.c(name); delete o.typ; delete o.color;
    const K = { lambert: THREE.MeshLambertMaterial, basic: THREE.MeshBasicMaterial, phong: THREE.MeshPhongMaterial }[typ];
    return (this._mat[key] = new K(Object.assign({ color }, o)));
  },
};

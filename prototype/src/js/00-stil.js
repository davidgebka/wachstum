// ---------- Stil-Schicht (C2b): benannte Farben, Zahlen und Materialien je Stil ----------
// Der heutige Look ist der Stil „klassisch“. Die Regionspakete tragen weiter ihre eigenen Boden- und Szenenfarben
// (sie gewinnen); der Stil liefert die Rückfallwerte und alles, was fest im Code stand. Umschalten nur intern (REG.style).
const STYLE = {
  akt: 'klassisch',
  stile: {
    klassisch: {
      // Rasen, Weg, Himmel, Licht: Rückfallwerte (gleich Süddeutschland), das Paket überschreibt sie
      rasenWinter: '#a7b597', rasenFruehling: '#b3d98a', rasenSommer: '#b9d39a', rasenDuerr: '#d2cc8c', rasenHerbst: '#b5b886', rasenRand: '#8fa970',
      weg: '#e8dcc3', himmelTag: '#e6ede0', himmelNacht: '#26302b', hemiOben: '#ffffff', hemiUnten: '#a89878', sonneLicht: '#fff3dc',
      // Lichtstärken am Tag und am Abend
      hemiStaerke: 0.62, sonneStaerke: 0.5, sonneStaerkeNacht: 0.1, hemiAbendMinus: 0.4, sonneAbendMinus: 0.75,
      hemiAbend: 0x7f8fc4, sonneAbend: 0xff9a5a,
      // Wetter
      schnee: 0xf4f6f8, regen: 0x55799a, flocke: 0xffffff, kompostRoh: 0x6b5a34, kompostReif: 0x3a2a1c, kompostRohNeu: 0x7a6a3a,
      // Sonnenbahn und Sonnenzeichen
      sonnenbahn: 0xe9a91c, sonneStrahl: '#f2b632', sonneScheibe: '#f6c13d',
      // Kompass am Rasenrand, Schatten
      kompassGrund: 'rgba(255,255,255,0.88)', kompassSchrift: '#2b3a30', schatten: 0x2a2620,
      // Zeichenfläche: Löschfarbe und Deckkraft des Renderers
      klarFarbe: 0x000000, klarAlpha: 0,
    },
  },
  // ---------- Farbrollen und Paletten (C3-1) ----------
  // Ein Stil kann seine Farben als Verweise auf Rollen schreiben statt als Literale („klassisch“ bleibt bei Literalen). Palette = flache Tabelle Rolle -> Farbe.
  // Verweis (Zeichenkette, die mit @ beginnt):  @Rolle  |  @Rolle.d / @Rolle.l (dunkle / helle Stufe)  |  @Rolle/0.4 (mit Deckkraft: rgba)
  //   Endung # = Zahl 0xRRGGBB (für Materialfarben)  |  Endung % = „r,g,b“ als Text. Beispiel: '@Rasen.d/0.35', '@Holz#', '@Erde%'.
  // Stufen: ist 'Rolle.d' in keiner Palette ausdrücklich eingetragen, wird sie aus der Rolle gemischt wie in den Mockups (cmix):
  //   .d = 32 % zu #4a2f52, .l = 30 % zu #fff6e0. Ein ausdrücklicher Eintrag (etwa 'Sd') gewinnt vor der Rechnung.
  // Ein Stil nennt seine Palette (`palette: 'papier'` oder eine Liste). Darüber lassen sich weitere Paletten schichten (Jahreszeit, Tageszeit, Wetter,
  // Region): STYLE.palette.ueber('herbst') oder eine Liste, die letzte gewinnt, je Rolle. Gruppen werden beim Laden der Module gelesen: Schichten vor dem Laden setzen.
  paletten: {},
  palette: {
    _ueber: [], flach: false, // flach (C3-7, Palettenlabor): .d und .l liefern die Farbe der Grundrolle (nur ausdrückliche Einträge wie 'Holz.d' weichen ab)
    ueber(namen) { this._ueber = this._ueber.concat(namen); STYLE._leeren(); }, // Schicht(en) obenauf legen
    ohne() { this._ueber = []; STYLE._leeren(); },
    liste() { const a = STYLE.stile[STYLE.akt], p = a && a.palette; return [].concat(p || [], this._ueber); },
    rolle(r) {
      const m = /^(\w+)(?:\.([dl]))?$/.exec(r), L = this.liste(); if (!m) return '#ff00ff';
      for (let i = L.length - 1; i >= 0; i--) {
        const t = STYLE.paletten[L[i]]; if (!t) continue;
        if (t[r] !== undefined) return t[r];
        if (m[2] && t[m[1]] !== undefined) return this.flach ? t[m[1]] : STYLE.mische(t[m[1]], m[2] === 'd' ? '#4a2f52' : '#fff6e0', m[2] === 'd' ? 0.32 : 0.3);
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
  paket() { const a = this.stile[this.akt], k = this.akt + '|paket'; return a && a.paket ? this._gc[k] || (this._gc[k] = this.aufl(a.paket)) : null; },
  // Rollengruppe (etwa 'pflanzen', 'tiere'): die Gruppe des aktiven Stils über „klassisch“ gelegt, damit ein Stil einzelne Schlüssel ändern darf; Verweise
  // werden über die Palette aufgelöst (Zwischenspeicher je Stil und Gruppe). Gruppen stehen in 00a-stil-*.js. Wer das Ergebnis verändert, kopiert es vorher.
  g(gruppe) {
    const k = this.stile.klassisch[gruppe], a = this.stile[this.akt];
    const key = this.akt + '|' + gruppe, neu = (T) => katFarben(gruppe, T, (v) => this.aufl(v)); // dazu die Farben neuer Einträge (00-katalog.js)
    if (!a || a === this.stile.klassisch || !a[gruppe]) return k && (this._gc[key] || (this._gc[key] = neu(k)));
    return this._gc[key] || (this._gc[key] = neu(this.aufl(Object.assign({}, k, a[gruppe]))));
  },
  // Farbe (oder Zahl) einer Rolle im aktiven Stil; unbekannter Stil oder fehlende Rolle fällt auf „klassisch“ zurück
  c(name) {
    const s = this.stile[this.akt], v = s && s[name] !== undefined ? s[name] : this.stile.klassisch[name];
    return typeof v === 'string' && v[0] === '@' ? (this._gc['c|' + v] !== undefined ? this._gc['c|' + v] : (this._gc['c|' + v] = this.aufl(v))) : v;
  },
  // Materialfabrik mit Zwischenspeicher je Name und Optionen. Gemeinsam genutzte Materialien nie umfärben.
  // opts: typ ('lambert' Standard, 'basic', 'phong'), color (überschreibt die Rolle), alles Übrige geht ans Material.
  // Stilwahl: ?stil=NAME in der Adresse oder der Schlüssel 'wachstum-stil' im localStorage; ohne beides gilt der Standard (C3-6: papier). Die Wahl gewinnt vor REG.style
  // der Region. ?stil=klassisch (auch ?stil=aus) wählt die alte Zeichnung und merkt sie sich; ?stil=standard löscht die Wahl (zurück zum Standard). Gewechselt wird durch
  // Neuladen (setze), nicht im laufenden Spiel. Eine Oberfläche dafür gibt es nicht.
  wahl: (() => { let q = null; try { q = new URLSearchParams(location.search).get('stil'); if (q === 'aus') q = 'klassisch';
    if (q === 'standard') localStorage.removeItem('wachstum-stil'); else if (q) localStorage.setItem('wachstum-stil', q); return localStorage.getItem('wachstum-stil') || (q && q !== 'standard' ? q : 'papier'); } catch (e) { return q && q !== 'standard' ? q : 'papier'; } })(),
  setze(name) { try { if (name) localStorage.setItem('wachstum-stil', name); else localStorage.removeItem('wachstum-stil'); } catch (e) {} location.reload(); },
  _mat: {},
  mat(name, opts) {
    const o = Object.assign({}, opts || {}), key = name + '|' + this.akt + '|' + JSON.stringify(o);
    if (this._mat[key]) return this._mat[key];
    const typ = o.typ || 'lambert', color = o.color !== undefined ? o.color : this.c(name); delete o.typ; delete o.color;
    const K = { lambert: THREE.MeshLambertMaterial, basic: THREE.MeshBasicMaterial, phong: THREE.MeshPhongMaterial }[typ];
    return (this._mat[key] = new K(Object.assign({ color }, o)));
  },
};

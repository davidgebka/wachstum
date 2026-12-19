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
  // Rollengruppe (etwa 'pflanzen', 'tiere'): die Gruppe des aktiven Stils über „klassisch“ gelegt, damit ein Stil einzelne Schlüssel ändern darf.
  // Gruppen stehen in 00a-stil-*.js (Pflanzen, Tiere). Wer das Ergebnis verändert, kopiert es vorher.
  g(gruppe) { const k = this.stile.klassisch[gruppe], a = this.stile[this.akt]; return a && a !== this.stile.klassisch && a[gruppe] ? Object.assign({}, k, a[gruppe]) : k; },
  // Farbe (oder Zahl) einer Rolle im aktiven Stil; unbekannter Stil oder fehlende Rolle fällt auf „klassisch“ zurück
  c(name) { const s = this.stile[this.akt]; return s && s[name] !== undefined ? s[name] : this.stile.klassisch[name]; },
  // Materialfabrik mit Zwischenspeicher je Name und Optionen. Gemeinsam genutzte Materialien nie umfärben.
  // opts: typ ('lambert' Standard, 'basic', 'phong'), color (überschreibt die Rolle), alles Übrige geht ans Material.
  // Stilwahl von außen (nur intern, keine Oberfläche): ?stil=NAME in der Adresse oder der Schlüssel 'wachstum-stil' im localStorage.
  // Die Wahl gewinnt vor REG.style der Region; ?stil=aus löscht sie. Gewechselt wird durch Neuladen (setze), nicht im laufenden Spiel.
  wahl: (() => { try { const q = new URLSearchParams(location.search).get('stil'); if (q === 'aus') localStorage.removeItem('wachstum-stil'); else if (q) localStorage.setItem('wachstum-stil', q); return localStorage.getItem('wachstum-stil') || null; } catch (e) { return null; } })(),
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

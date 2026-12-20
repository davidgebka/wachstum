// ---------- Papierschnitt-Regler (C3-6): ein Block für helle Schnittkante und versetzten Papierschatten ----------
// Werte stehen im Stil (Gruppe `papierschnitt` in 00h-stil-papier.js): `an`, `staerke` (Faktor 0 bis 2) und die Grundwerte für Tiere und Puppe; die Grundwerte
// der Pflanzen und Karten stehen weiter in `pflanzen.papier` (papier-zuordnung.json). Alle Maler lesen hier: `an: false` oder `staerke: 0` schaltet Kante und
// Papierschatten überall ab, `staerke: 2` verdoppelt Schattendeckkraft und Kantenbreite. In klassisch gibt es die Gruppe nicht: f() ist 0, nichts läuft.
// Zur Laufzeit: __api.papierschnitt({ an, staerke }) wirkt sofort auf Pflanzen, Karten und Puppe; die gemalten Tiertafeln (Katzen, Vögel, Schwalben, Hund)
// tragen den Wert, der beim Laden galt (`?schnitt=<Faktor>` in der Adresse überstimmt `staerke` nur für diesen Aufruf, zum Prüfen).
const PSG = STYLE.g('papierschnitt') || null;
const PSC = {
  g: PSG, an: !!(PSG && PSG.an), staerke: PSG ? PSG.staerke : 0, hooks: [],
  f() { return PSG && this.an ? Math.max(0, Math.min(2, this.staerke)) : 0; }, // wirksamer Faktor 0..2
  sA(a) { return Math.min(1, a * this.f()); }, // Schattendeckkraft
  kw(w) { return w * this.f(); }, // Kantenbreite
  // Gemalte Tiertafel (Leinwand mit fertigem Bild, Einheiten der Tafel: k Pixel je Einheit): Schatten versetzt darunter, helle Kante innen am Rand.
  // Wird einmal beim Anlegen der Tafel angewandt (kein Rohbild gemerkt: das spart Speicher auf dem Handy).
  tafel(c, k) {
    const f = this.f(), P = PSG && PSG.tiere; if (!(f > 0) || !P) return;
    const W = c.width, H = c.height, g = c.getContext('2d'), mk = () => { const o = document.createElement('canvas'); o.width = W; o.height = H; return o; };
    const raw = mk(); raw.getContext('2d').drawImage(c, 0, 0);
    const tint = (col) => { const o = mk(), h = o.getContext('2d'); h.drawImage(raw, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = col; h.fillRect(0, 0, W, H); return o; };
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    g.globalAlpha = this.sA(P.schattenA); g.drawImage(tint(P.schatten), P.versatz[0] * k, P.versatz[1] * k); g.globalAlpha = 1;
    g.drawImage(raw, 0, 0);
    const e = Math.max(1, Math.round(P.kanteBreit * f * k)); // Kante: Rand = Bild ohne das um e Pixel nach innen geschobene Bild
    const er = mk(), h = er.getContext('2d'); h.drawImage(raw, 0, 0); h.globalCompositeOperation = 'destination-in';
    [[e, 0], [-e, 0], [0, e], [0, -e]].forEach(([dx, dy]) => h.drawImage(raw, dx, dy));
    const ring = mk(), r = ring.getContext('2d'); r.drawImage(raw, 0, 0); r.globalCompositeOperation = 'destination-out'; r.drawImage(er, 0, 0);
    r.globalCompositeOperation = 'source-in'; r.fillStyle = P.kante; r.fillRect(0, 0, W, H);
    g.drawImage(ring, 0, 0); g.restore();
  },
  // Änderung zur Laufzeit melden (Pflanzen, Karten, Puppe melden sich mit einer Funktion an)
  setze(o) { if (o) { if (o.an !== undefined) this.an = !!o.an; if (o.staerke !== undefined) this.staerke = +o.staerke; } this.hooks.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } }); return { an: this.an, staerke: this.staerke, f: this.f() }; },
};
// Gespeicherte Wahl aus dem Menü „Darstellung“ (localStorage 'wachstum-schnitt' = { an, staerke }): sie gewinnt vor der Palette und dem Stil, ?schnitt= gewinnt vor ihr.
try { const w = JSON.parse(localStorage.getItem('wachstum-schnitt') || 'null'); if (w && PSG) { if (typeof w.an === 'boolean') PSC.an = w.an; if (isFinite(+w.staerke)) PSC.staerke = Math.max(0, Math.min(2, +w.staerke)); } } catch (e) { /* ohne Speicher */ }
try { const q = new URLSearchParams(location.search).get('schnitt'); if (q !== null && q !== '' && isFinite(+q)) { PSC.staerke = +q; PSC.an = true; } } catch (e) { /* ohne Adresse */ }

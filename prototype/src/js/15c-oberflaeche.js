// ---------- Oberfläche erbt die Palette (Etappe F3, #33, E17) ----------
// Setzt die CSS-Farben der Seite (Rückfallwerte in shell.html) aus der Regionspalette, hell und dunkel. Jede Schriftfarbe wird so lange verschoben, bis sie
// auf allen Flächen den Kontrast 4,5 : 1 hat (WCAG AA); geprüft in tests/farben.spec.js über UIVARS.
const UIVARS = (() => {
  const a = STYLE.stile[STYLE.akt]; if (!a || !a.palette || STYLE.paletteName === 'standard') return null;
  const reg = STYLE.paletteRegion, T = STYLE.topf, U = FARBEN.ui, mi = STYLE.mische, f = (n, rolle) => (reg ? palSnap(T[n]) : palHex(rolle, T[n]));
  let pap = f('papier', 'C'), ink = f('tinte', 'K'); if (kontrast(pap, ink) < 9 || kLum(pap) < kLum(ink)) { pap = T.papier; ink = T.tinte; }
  const ton = f(U.ton, 'P'), akz = f(U.akzent, 'R'), gut = f(U.gut, 'G'), gold = f(U.gold, 'Y'), was = f(U.wasser, 'Wasser');
  const seite = (hell) => {
    const g0 = hell ? pap : mi('#14131b', ink, 0.2), weiss = '#ffffff';
    const panel = hell ? mi(mi(pap, weiss, 0.45), ton, 0.05) : mi(mi(g0, weiss, 0.06), ton, 0.05), bg = mi(g0, ton, hell ? 0.14 : 0.04), soft = mi(g0, ton, hell ? 0.27 : 0.15), G = [soft, bg, panel];
    const o = { bg, panel, soft, line: mi(soft, hell ? ink : pap, 0.16), ink: hell ? ink : pap };
    o.tg = mi(panel, gut, 0.13); o.tw = mi(panel, gold, 0.13); o.ta = mi(panel, akz, 0.11); // getönte Karten: gut, warm, dringend
    const A = G.concat(o.tg, o.tw, o.ta);
    o.mute = lesbar(mi(o.ink, g0, 0.34), A, 4.5); o['acc-ink'] = lesbar(akz, A, 4.5); o.ok = lesbar(gut, A, 4.5); o.warn = lesbar(mi(gold, akz, 0.2), A, 4.5); o.wa = lesbar(was, A, 4.5);
    o.acc = lesbar(akz, [weiss], 4.5); o['on-ok'] = kontrast(o.ok, weiss) >= 4.5 ? weiss : ink; o['on-wa'] = kontrast(o.wa, weiss) >= 4.5 ? weiss : ink;
    const H = hell ? [horizontFarbe()].concat(STYLE.ueberdruck.jahr.map((j) => mi(horizontFarbe(), j[1], j[2]))) : [mi(horizontFarbe(), '#14121a', 0.82)]; // Schrift direkt auf dem Hintergrund der Szene
    o['mute-s'] = lesbar(mi(o.ink, H[0], 0.25), H, 4.5); o['acc-s'] = lesbar(akz, H, 4.5);
    o.gold = gold; o['on-gold'] = kontrast(gold, ink) >= 4.5 ? ink : weiss; o.frame = hell ? mi(ink, '#000000', 0) : mi(panel, pap, 0.3);
    // Rollen, die eine Region umlegen will (farben.ui.haupt, weg, eilt, wahl, fokus); ohne Angabe gelten die Rückfallwerte in shell.html
    if (U.haupt) { const h = f(U.haupt, 'R'); o.haupt = lesbar(h, [weiss], 4.5); o['haupt-text'] = lesbar(h, A, 4.5); }
    ['weg', 'eilt', 'fokus'].forEach((r) => { if (U[r]) o[r] = lesbar(f(U[r], 'R'), A, r === 'fokus' ? 3 : 4.5); });
    if (U.wahl) { o.wahl = lesbar(f(U.wahl, 'K'), A, 4.5); o['on-wahl'] = kontrast(o.wahl, pap) >= 4.5 ? pap : ink; }
    return o;
  };
  const H = seite(true), D = seite(false), el = document.documentElement;
  for (const k in H) el.style.setProperty('--' + k, H[k] === D[k] ? H[k] : 'light-dark(' + H[k] + ',' + D[k] + ')');
  // Bildchen und Balken der Oberfläche: zur nächsten Palettenfarbe gezogen; was vorher als Schrift lesbar war, bleibt es
  for (const k in UIC) {
    const c = UIC[k]; if (!/^#[0-9a-f]{6}$/i.test(c)) continue;
    const alt = kontrast(c, '#f7f2e7'), neu = mi(c, palSnap(c), 0.55);
    UIC[k] = alt >= 3 ? lesbar(neu, [H.panel], Math.min(4.5, alt)) : neu;
  }
  return { hell: H, dunkel: D };
})();

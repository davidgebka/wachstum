// ---------- Oberfläche erbt die Palette (Etappe F3, #33, E17) ----------
// Setzt die CSS-Farben der Seite (Rückfallwerte in src/css/00-rollen.css) aus der Regionspalette, hell und dunkel. Jede Schriftfarbe wird so lange verschoben, bis sie
// auf allen Flächen den Kontrast 4,5 : 1 hat (WCAG AA); geprüft in tests/farben.spec.js über UIVARS.
const UIVARS = (() => {
  const reg = STYLE.paletteRegion, T = STYLE.topf, U = FARBEN.ui, mi = STYLE.mische, f = (n, rolle) => (reg ? palSnap(T[n]) : palHex(rolle, T[n]));
  let pap = f('papier', 'C'), ink = f('tinte', 'K'); if (kontrast(pap, ink) < 9 || kLum(pap) < kLum(ink)) { pap = T.papier; ink = T.tinte; }
  const ton = f(U.ton, 'P'), akz = f(U.akzent, 'R'), gut = f(U.gut, 'G'), gold = f(U.gold, 'Y'), was = f(U.wasser, 'Wasser');
  const seite = (hell) => {
    const g0 = hell ? pap : mi(MISCH.nacht, ink, 0.2), weiss = MISCH.weiss;
    const panel = hell ? mi(mi(pap, weiss, 0.45), ton, 0.05) : mi(mi(g0, weiss, 0.06), ton, 0.05), bg = mi(g0, ton, hell ? 0.14 : 0.04), soft = mi(g0, ton, hell ? 0.27 : 0.15), G = [soft, bg, panel];
    const o = { bg, panel, soft, line: mi(soft, hell ? ink : pap, 0.16), ink: hell ? ink : pap };
    o.tg = mi(panel, gut, 0.13); o.tw = mi(panel, gold, 0.13); // getönte Karten: gut, warm
    const A = G.concat(o.tg, o.tw);
    o.mute = lesbar(mi(o.ink, g0, 0.34), A, 4.5); o['acc-ink'] = lesbar(akz, A, 4.5); o.ok = lesbar(gut, A, 4.5); o.warn = lesbar(mi(gold, akz, 0.2), A, 4.5); o.wa = lesbar(was, A, 4.5);
    o.acc = lesbar(akz, [weiss], 4.5); o['on-ok'] = kontrast(o.ok, weiss) >= 4.5 ? weiss : ink;
    o.gold = gold; o['on-gold'] = kontrast(gold, ink) >= 4.5 ? ink : weiss;
    // Rollen, die eine Region umlegen will (farben.ui.haupt, weg, eilt, wahl, fokus); ohne Angabe gelten die Rückfallwerte in src/css/00-rollen.css
    if (U.haupt) o.haupt = lesbar(f(U.haupt, 'R'), [weiss], 4.5);
    ['weg', 'eilt', 'fokus'].forEach((r) => { if (U[r]) o[r] = lesbar(f(U[r], 'R'), A, r === 'fokus' ? 3 : 4.5); });
    if (U.wahl) { o.wahl = lesbar(f(U.wahl, 'K'), A, 4.5); o['on-wahl'] = kontrast(o.wahl, pap) >= 4.5 ? pap : ink; }
    return o;
  };
  const H = seite(true), D = seite(false), el = document.documentElement;
  for (const k in H) el.style.setProperty('--' + k, H[k] === D[k] ? H[k] : 'light-dark(' + H[k] + ',' + D[k] + ')');
  document.querySelectorAll('meta[name=theme-color]').forEach((m) => { m.content = (/dark/.test(m.media) ? D : H).bg; }); // Leiste des Browsers
  // Bildchen und Balken der Oberfläche: auf die Palettenfarbe gezogen; dunkle Töne dienen auch als Schrift und bleiben auf den Karten lesbar
  // Mittlere Töne (Grau, Rosa, Sand) heben sich von der Karte ab, auch wenn die Region sie durch Papier ersetzt; was von sich aus fast Papier ist (Schnee, Creme), bleibt es
  for (const k in UIC) { if (k === 'weiss') continue; const alt = kontrast(UIC[k], T.papier), neu = palSnap(UIC[k]); UIC[k] = alt < 1.3 ? neu : lesbar(neu, [H.panel], alt >= 3 ? Math.min(4.5, alt) : Math.max(1.3, alt * 0.75)); }
  return { hell: H, dunkel: D };
})();

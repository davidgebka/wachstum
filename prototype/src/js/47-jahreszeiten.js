// ---------- Jahreszeiten-Kalender (docs/regionen/REGELWERK.md, R5) ----------
// Statt fester Tageszahlen fragt der Code einen Namen: seas('brutVon'), oder SEAS().brutVon, wo es oft gebraucht wird.
// Jeder Name steht für eine Bedeutung und hat einen Ulmer Wert (so rechnete das Spiel bisher) und eine Art:
//   s  Frühjahr: wandert mit dem Frühlingsbeginn des Standorts (Tagesmittel dauerhaft über 8 °C) gegenüber Ulm
//   m  Sommer: wandert mit der Mitte des wärmsten Abschnitts (Höchstwert der Monatswerte, wie frostSplit)
//   a  Herbst: wandert mit dem Herbstende (Tagesmittel fällt unter 8 °C) gegenüber Ulm
//   x  Brauch oder Regel (Futterhaus ab November, Heckenschnitt nach BNatSchG, Winterfest, Jahresabschluss): bleibt auf den
//      süddeutschen Zahlen, bis das Regionen-Paket sie setzt. REG.seas = { name: tag } hat bei jeder Art Vorrang.
// Ohne clim (alle bisherigen Standorte) liefert jeder Name genau den Ulmer Wert. Der Vergleichsstand (R0) bleibt so gleich.
// Die Verschiebung ist auf 60 Tage begrenzt; Werte liegen zwischen 1 und 366.
const SEASDEF = {
  // Tiere und Wiese
  igelVon: [85, 's'], igelBis: [305, 'a'], meiseVon: [85, 's'], meiseBis: [290, 'a'], amselVon: [60, 's'], amselBis: [300, 'a'],
  brutVon: [105, 's'], brutBis: [185, 's'], nistVon: [30, 's'], nistBis: [100, 's'],
  bieneVon: [65, 's'], bieneBis: [295, 'a'], falterVon: [75, 's'], falterBis: [285, 'a'], falterMitte: [150, 'm'], falterSpaetBis: [200, 'm'],
  kohlfalterVon: [120, 's'], kohlfalterBis: [265, 'a'], schneckeVon: [90, 's'], schneckeBis: [290, 'a'], wurmVon: [60, 's'], wurmBis: [330, 'a'],
  vogelrufVon: [70, 's'], vogelrufBis: [250, 'm'], kuckuckVon: [100, 's'], kuckuckBis: [170, 's'],
  katzeVon: [90, 's'], katzeBis: [300, 'a'], katzeGrabVon: [85, 's'], hundGrabVon: [100, 's'], hundGrabBis: [270, 'a'], hundMarkVon: [80, 's'], hundMarkBis: [300, 'a'], hundBeetVon: [110, 's'], hundBeetBis: [265, 'a'],
  insektVon: [90, 's'], insektBis: [300, 'a'], laeuseVon: [90, 's'], laeuseBis: [300, 'a'], laeuseWachsVon: [110, 's'], laeuseWachsBis: [270, 'a'],
  laeuseBlueteVon: [115, 's'], laeuseBlueteBis: [230, 'm'], schneckenNassVon: [90, 's'], schneckenNassBis: [260, 'a'],
  krautfaeuleVon: [160, 'm'], huttonVon: [165, 'm'], frostTonneVon: [300, 'a'], baumNVon: [100, 's'], baumNBis: [250, 'm'],
  erdbWinterBis: [95, 's'], erdbBlueteVon: [115, 's'], erdbBlueteBis: [152, 's'], erdbReifBis: [194, 'm'],
  rasenGruenVon: [60, 's'], rasenGruenBis: [110, 's'], rasenSommerVon: [150, 'm'], rasenSommerBis: [180, 'm'], rasenTrockenBis: [280, 'a'],
  rasenHerbstVon: [260, 'a'], rasenHerbstBis: [300, 'a'], rasenWinterVon: [320, 'a'], rasenWinterBis: [350, 'a'],
  rasenWachsVon: [75, 's'], rasenWachsMitte: [180, 'm'], rasenWachsEnde: [310, 'a'], wieseBlueteVon: [115, 's'], wieseBlueteBis: [265, 'a'],
  wieseTretVon: [80, 's'], wieseTretBis: [300, 'a'], maehVon: [100, 's'], maehBis: [260, 'a'],
  // Hecke und Teich
  heckeBrutVon: [60, 's'], heckeBrutBis: [176, 's'], traenkeVon: [60, 's'], traenkeBis: [330, 'a'], badVon: [121, 's'], badBis: [273, 'a'],
  teichBewuchsVon: [90, 's'], teichWarmVon: [95, 's'], teichWarmBis: [270, 'a'], seerosenblattVon: [120, 's'], seerosenblattBis: [290, 'a'],
  seerosenBlueteVon: [160, 'm'], seerosenBlueteBis: [240, 'm'], froschRufBis: [170, 's'], libelleVon: [150, 'm'], libelleBis: [250, 'm'],
  nachtfalterVon: [90, 's'], nachtfalterBis: [290, 'a'], tropfVon: [100, 's'], tropfBis: [280, 'a'], brunnenVon: [100, 's'], brunnenBis: [290, 'a'], mottenVon: [90, 's'], mottenBis: [290, 'a'],
  fledermausVon: [100, 's'], fledermausBis: [280, 'a'],
  // Bäume: Pflegefenster und Laub
  baumWinterVon: [300, 'a'], baumSommerVon: [160, 'm'], baumSommerBis: [235, 'm'], sauerSchnittVon: [150, 'm'],
  bindenVon: [100, 's'], bindenBis: [235, 'm'], tippBindenVon: [120, 's'], tippBindenBis: [200, 'm'], hotelVon: [40, 's'], hotelBis: [95, 's'],
  schnittWinterBis: [80, 's'], schnittWinterVon: [315, 'a'], wasserschossVon: [165, 'm'], wasserschossBis: [215, 'm'],
  boerseVon: [20, 's'], boerseBis: [70, 's'], boerseOffenVon: [15, 's'], reiserVon: [330, 'a'], reiserBis: [80, 's'], rindeVon: [95, 's'], rindeBis: [145, 's'],
  guertelVon: [160, 'm'], guertelBis: [190, 'm'], guertelRegelVon: [140, 'm'], guertelRegelBis: [215, 'm'],
  leimVon: [60, 's'], leimBis: [130, 's'], leimRegelVon: [45, 's'], leimRegelBis: [160, 's'], leimHerbstVon: [270, 'a'], leimGetanBis: [200, 'm'],
  fallobstVon: [185, 'm'], fallobstBis: [245, 'm'], fallobstRegelVon: [160, 'm'], fallobstRegelBis: [260, 'a'],
  baumDurstVon: [110, 's'], baumDurstBis: [270, 'a'], baumWasserVon: [80, 's'], baumWasserBis: [300, 'a'],
  harkeVon: [280, 'a'], laubVon: [300, 'a'], laubBis: [350, 'a'], mumienVon: [330, 'a'], mumienBis: [60, 's'], mumienRegelBis: [90, 's'],
  mulchBis: [300, 'a'], mulchVon: [90, 's'], mulchRegelBis: [260, 'a'], scheibeVon: [75, 's'], scheibeBis: [280, 'a'],
  pflanzFruehVon: [60, 's'], pflanzFruehBis: [105, 's'], pflanzHerbstVon: [285, 'a'], pflanzHerbstBis: [340, 'a'],
  laubJungBis: [200, 'm'], laubHerbstVon: [280, 'a'], schorfFleckVon: [160, 'm'], laubdeckeBis: [95, 's'], netzBis: [225, 'm'],
  // Jahreszeiten für Bild, Klang und Anzeige
  winterEnde: [80, 's'], fruehlingEnde: [172, 'm'], sommerEnde: [266, 'a'], winterBeginn: [340, 'a'], kapitelWinterVon: [335, 'a'], herbstEnde: [355, 'a'],
  // Brauch und Regel: bleiben auf den süddeutschen Zahlen, das Regionen-Paket setzt sie später
  futterVon: [305, 'x'], futterBis: [90, 'x'], futterAufhaengenVon: [300, 'x'], futterAufhaengenBis: [340, 'x'],
  heckeWildVon: [274, 'x'], heckeSchnittVon: [176, 'x'], heckeSchnittBis: [60, 'x'], eisVon: [128, 'x'], eisBis: [135, 'x'],
  winterfestVon: [280, 'x'], laubhaufenBis: [335, 'x'], abdeckenVon: [285, 'x'], abdeckenBis: [350, 'x'], tonneVon: [295, 'x'], giessBis: [300, 'x'],
  auswaschVon: [245, 'a'], tonneZielVon: [240, 'x'], jahrAbschlussVon: [290, 'x'], jahrAbschlussCozyVon: [320, 'x'], planungBis: [100, 'x'], fuehrungBis: [230, 'x'],
  fruchtfolgeBis: [75, 's']
};
// Mittleres Tagesmittel und Lage der Jahreszeiten aus den Monatswerten eines Standorts
const seasTm = (C, d) => (monVal(C.tx, d) + monVal(C.tn, d)) / 2;
const seasPeak = (C) => { let b = 1, v = -99; for (let d = 1; d <= 365; d++) { const t = monVal(C.tx, d); if (t > v) { v = t; b = d; } } return b; };
const seasMark = (C) => { const p = seasPeak(C); let s = p, a = p; while (s > 1 && seasTm(C, s - 1) > 8) s--; while (a < 366 && seasTm(C, a) > 8) a++; return { s, m: p, a }; };
const seasBuild = (C) => {
  const t = {}, sh = { s: 0, m: 0, a: 0, x: 0 };
  if (C) { const u = seasMark(KLIMA.ulm), c = seasMark(C), cap = (v) => Math.max(-60, Math.min(60, v)); sh.s = cap(c.s - u.s); sh.m = cap(c.m - u.m); sh.a = cap(c.a - u.a); }
  Object.keys(SEASDEF).forEach((n) => { const [v, k] = SEASDEF[n]; t[n] = Math.max(1, Math.min(366, v + sh[k])); });
  if (REG.seas) Object.keys(REG.seas).forEach((n) => { t[n] = REG.seas[n]; });
  return t;
};
// Kalender des aktiven Standorts, je Standort gemerkt (der Standort wechselt, auch in Tests)
const SEASC = {};
const SEAS = () => { const k = GARD.loc, C = locNow().clim, e = SEASC[k]; if (e && e.C === C) return e.t; const t = seasBuild(C); SEASC[k] = { C, t }; return t; };
const seas = (n) => SEAS()[n];
// Jahreszeit für Bild und Klang: 'win', 'spr', 'sum' oder 'aut'
const seasonAt = (d) => { const S = SEAS(); return d < S.winterEnde || d > S.winterBeginn ? 'win' : d < S.fruehlingEnde ? 'spr' : d < S.sommerEnde ? 'sum' : 'aut'; };

// ---------- Was es in dieser Region gibt (Etappe Y5) ----------
// Nichts ist selbstverständlich: Hütte, Regenspeicher, Kompost, Bäume, Hecken, Katzen und Haustiere dürfen fehlen, Rasen, Strom und Hahn stehen
// in REG.can. Maßgebend ist das Feld im Paket (leere Liste oder shedStyle 'kiste'). Den Grund nennt REG.grund, er steht unter „Bauen“ (85k-mehr.js).
const GIBT = {
  huette: regF('shedStyle') !== 'kiste', speicher: regF('tanks').length > 0, kompost: regF('komposte').length > 0, baeume: REG.trees.length > 0,
  hecken: !Array.isArray(REG.hedges) || REG.hedges.length > 0, katzen: !REG.cats || REG.cats.length > 0, tiere: !(REG.pets && Array.isArray(REG.pets.arten)) || REG.pets.arten.length > 0,
  igel: !REG.fauna || !!REG.fauna.schnecke, // Schneckenfresser, der im Laubhaufen überwintert
  nest: gabEs('garten:nest'), futterhaus: gabEs('garten:futterhaus'), teich: gabEs('garten:teich'), jauche: gabEs('garten:jauche'),
  rasen: regCan('lawn'), get strom() { return regCan('power'); }, hahn: regCan('tap')
};
GIBT.wasser = GIBT.speicher || GIBT.hahn || ((REG.water || {}).quellen || []).some((q) => q.art === 'kanal'); // ohne beides leben die Beete vom Regen allein, gegossen wird nicht
const FEHLTN = { rasen: 'Rasen', baeume: 'Obstbäume', hecken: 'Hecken', huette: 'Schuppen', kompost: 'Kompost', speicher: 'Regenspeicher', strom: 'Strom', hahn: 'Wasserhahn', katzen: 'Nachbarskatzen', tiere: 'Haustiere' };
const fehltHier = () => Object.keys(FEHLTN).filter((k) => !GIBT[k] && REG.grund && REG.grund[k]).map((k) => [FEHLTN[k], REG.grund[k]]);
const VLIES = gabEs('garten:vlies') ? 'Vlies' : 'Rohrgeflecht'; // gegen Frost; ohne Kunststoff eine Matte aus Rohr

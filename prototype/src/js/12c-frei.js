// ---------- R8 Gemeinsames Freischalt-System im Profil (docs/archiv/roadmap-bis-v0.45.md, D3/R8/A3) ----------
// Ein einziger Mechanismus für Kleidung (PUP_KAT), Deko (DEKO_KAT) und Regionen.
// Bestehende Standard-Einträge bleiben frei; neue Spezial-Stücke schalten sich über Ziele, Jahre oder Regionen frei.
// Alte Spielstände erhalten automatisch `PROFILE.unlocks.allFree = true`.
const UNLOCKS = {};
const unlockReg = (id, def) => {
  UNLOCKS[id] = Object.assign({ id, cat: 'deko', label: id, hint: '', defaultFree: true }, def || {});
  return UNLOCKS[id];
};
// Kleidung & Deko-Sonderstücke (offen erweiterbar durch Regionen über unlockReg)
// Stücke mit Heimat: dort von Anfang an frei (REG.frei im Paket), überall sonst ab dem zweiten Jahr
const heimatReg = (id, cat, label) => { unlockReg(id, { cat, label, defaultFree: false, year: 2, heimat: true }); Object.defineProperty(UNLOCKS[id], 'hint', { get: () => { const R = Object.values(REGIONS).find((r) => r.frei && r.frei.was.includes(id)); return (R ? R.frei.n + ' oder ab' : 'Ab') + ' Stufe Beetkenner'; } }); };
[['hat:sugegasa', 'Sugegasa (Binsenhut)'], ['over:walk', 'Walkjacke'], ['over:leinen', 'Leinenhemd'], ['over:hanten', 'Hanten (Steppjacke)'], ['pattern:passe', 'Lopapeysa (Rundpasse)'], ['over:huipil', 'Huipil (weites Hemd mit Borte)'], ['over:tilma', 'Tilma (geknoteter Umhang)'], ['hat:stirnband', 'Stirnband']].forEach(([id, n]) => heimatReg(id, 'kleid', n));
heimatReg('pet:schildkroete', 'tier', 'Landschildkröte');
unlockReg('deko:dusche', { cat: 'deko', label: 'Außendusche', hint: 'Ab Stufe Beetkenner oder nach „Zehn Kilo“', defaultFree: false, year: 2, goal: 'kg10' });
unlockReg('deko:metalltisch', { cat: 'deko', label: 'Metalltisch', hint: 'Nach der ersten Ernte', defaultFree: false, goal: 'ernte1' });
// aus eigener Wolle und Seide (28n4-schafe.js, 28n6-seide.js)
unlockReg('hat:woll', { cat: 'kleid', label: 'Wollmütze', hint: 'Aus eigener Schafwolle stricken', defaultFree: false, goal: 'nt_muetze' });
unlockReg('extra:seidentuch', { cat: 'kleid', label: 'Seidentuch', hint: 'Aus eigener Seide weben', defaultFree: false, goal: 'nt_schal' });
unlockReg('deko:seidenlaterne', { cat: 'deko', label: 'Seidenlaterne', hint: 'Aus eigener Seide bauen', defaultFree: false, goal: 'nt_laterne' });
unlockReg('deko:casita', { cat: 'deko', label: 'Casita', hint: 'Wenn der ganze Schutt weg ist', defaultFree: false, goal: 'schuttweg' });
unlockReg('deko:temazcal', { cat: 'deko', label: 'Dampfbad', hint: 'Steht in Xochimilco am Ufer', defaultFree: false, heimat: true });
unlockReg('deko:cuexcomatl', { cat: 'deko', label: 'Maisspeicher', hint: 'Steht in Xochimilco am Ufer', defaultFree: false, heimat: true });
unlockReg('deko:holzbank', { cat: 'deko', label: 'Holzbank', hint: 'Standard im Garten', defaultFree: true });
unlockReg('deko:plastikstuhl', { cat: 'deko', label: 'Plastikstuhl', hint: 'Standard im Garten', defaultFree: true });

// Das wievielte Gartenjahr läuft: st.year ist eine Jahreszahl (2026 …), der Beginn steht in st.t0
const gartenJahr = () => st.year - (Array.isArray(st.t0) ? st.t0[0] : Y0) + 1;
const unlockMet = (rule, echt) => { // echt: nur, was wirklich erreicht ist, ohne „alles frei“
  if (!rule || rule.defaultFree) return true;
  if (!echt && FUNDKLEID.includes(rule.id) && fundAn()) return fundHat(rule.id) || !!(REG.frei && REG.frei.was.includes(rule.id)); // in neuen Gärten ein Fundstück (12e-funde.js)
  if (PROFILE && PROFILE.unlocks && PROFILE.unlocks.allFree) return true;
  if (PROFILE && PROFILE.unlocks && PROFILE.unlocks.items && PROFILE.unlocks.items[rule.id]) return true;
  const g = typeof st !== 'undefined' && st && st.goals ? st.goals : {};
  if (rule.goal && g[rule.goal]) return true;
  if (rule.year && typeof st !== 'undefined' && st && !echt && abStufe(rule.year)) return true;
  if (rule.heimat && REG.frei && REG.frei.was.includes(rule.id)) return true;
  return false;
};
const isFrei = (id) => {
  if (!gabEs(id)) return false; // gab es hier und damals nicht (12a-zeit.js)
  const rule = UNLOCKS[id];
  if (!rule) return true;
  return unlockMet(rule);
};
const unlockHint = (id) => {
  const rule = UNLOCKS[id];
  if (!rule || !rule.hint) return '';
  // Ziel mit einem Tier, das es hier nicht gibt: sagen, in welchem Garten es geht
  const z = rule.goal && NZIEL.find((x) => x[0] === rule.goal); if (!z || nutzDef(z[3])) return rule.hint;
  return rule.hint + ', geht in ' + listK(Object.values(REGIONS).filter((R) => !R.wip && R.nutz && R.nutz[z[3]]).map((R) => R.n));
};
const unlockGrant = (id, quiet) => {
  if (!PROFILE || !PROFILE.unlocks) return false;
  if (PROFILE.unlocks.items[id]) return false;
  const y = typeof st !== 'undefined' && st ? st.year : 1;
  const d = typeof st !== 'undefined' && st ? Math.floor(st.day) : 1;
  PROFILE.unlocks.items[id] = [y, d];
  if (!quiet && UNLOCKS[id] && typeof toast === 'function') toast('Freigeschaltet: ' + UNLOCKS[id].label);
  if (typeof save === 'function') save();
  return true;
};
const unlockCheckAll = () => {
  let n = 0;
  Object.values(UNLOCKS).forEach((rule) => {
    if (!rule.defaultFree && !PROFILE.unlocks.items[rule.id] && unlockMet(rule, true) && !PROFILE.unlocks.allFree) {
      if (unlockGrant(rule.id, true)) n++;
    }
  });
  return n;
};

// Ziel-Kategorien (R8): Können, Garten, Region
const GOAL_CATS = [
  ['koennen', 'Können', 'Handgriffe, Planung, Sorten & Beobachtung'],
  ['garten', 'Garten', 'Ausbau, Tiere, Vorrat & Ökosystem'],
  ['region', 'Region', 'Jahreszeiten, Wetter & Besonderheiten']
];
const GOAL_CAT_MAP = {
  plan: 'koennen', folge: 'koennen', pinsel: 'koennen', geiz: 'koennen', tagebuch: 'koennen',
  folgefrei: 'koennen', samen: 'koennen', abhaken: 'koennen', schnitt: 'koennen', duenn: 'koennen',
  veredelt: 'koennen', familie: 'koennen', fleiss: 'koennen', rezept1: 'koennen', rezepte: 'koennen',
  vogel5: 'koennen', vogel12: 'koennen', vogel25: 'koennen',
  ernte1: 'garten', tomate: 'garten', kg10: 'garten', kg40: 'garten', tonne: 'garten', tonne2: 'garten',
  bienen: 'garten', igel0: 'garten', igel: 'garten', dach: 'garten', bauen: 'garten', katze: 'garten',
  nest: 'garten', meisen: 'garten', korb: 'garten', korbT: 'garten', vorrat: 'garten', wunsch: 'garten',
  baum: 'garten', obst1: 'garten', mauerbiene: 'garten', futterhaus: 'garten',
  wetter: 'region', jahr2: 'region', winterfest: 'region', wintergast: 'region'
};
const goalCat = (g) => {
  if (Array.isArray(g) && g[3]) return g[3];
  const id = Array.isArray(g) ? g[0] : g;
  return GOAL_CAT_MAP[id] || 'garten';
};

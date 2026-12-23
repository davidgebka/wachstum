// ---------- Profil: was zur Person gehört, für alle Gärten (docs/regionen/REGELWERK.md, R1) ----------
// Figur, Einstellungen, Tour und die aktive Region liegen im Profil. Alles andere gehört zum Garten einer Region.
// Der Garten von Süddeutschland bleibt unter dem alten Schlüssel, alte Spielstände laden also ohne Umweg.
// Profilfelder stehen weiter auch im Garten; so bleibt ein Spielstand mit älteren Versionen lesbar.
const PKEY = 'wachstum-profil';
const PROF = ['mode', 'chr', 'chrAuto', 'tour', 'sound', 'music', 'vol', 'follow', 'watch', 'hilf', 'sheetMin', 'wheelMin', 'infoSeen', 'wAsk', 'gloss', 'tut', 'figs', 'figId'];
const PROFILE = (() => {
  let p = null; try { p = JSON.parse(window.localStorage.getItem(PKEY) || 'null'); } catch (e) { p = null; }
  const u = p && p.unlocks && typeof p.unlocks === 'object' && !Array.isArray(p.unlocks)
    ? { allFree: !!p.unlocks.allFree, items: p.unlocks.items && typeof p.unlocks.items === 'object' && !Array.isArray(p.unlocks.items) ? p.unlocks.items : {} }
    : { allFree: !!(p && p.st && (p.st.tut === null || p.st.year > 1)), items: {} };
  return { reg: p && typeof p.reg === 'string' && /^[a-z]{2,8}$/.test(p.reg) ? p.reg : 'sued', st: p && p.st && typeof p.st === 'object' && !Array.isArray(p.st) ? p.st : null, unlocks: u };
})();
const gardKey = (r) => (r === 'sued' ? 'wachstum-prototyp-v1' : 'wachstum-garten-' + r);

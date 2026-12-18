// ---------- Profil: was zur Person gehört, für alle Gärten (docs/10-regionen-umbau.md, R1) ----------
// Figur, Einstellungen, Tour und die aktive Region liegen im Profil. Alles andere gehört zum Garten einer Region.
// Der Garten von Süddeutschland bleibt unter dem alten Schlüssel, alte Spielstände laden also ohne Umweg.
// Profilfelder stehen weiter auch im Garten; so bleibt ein Spielstand mit älteren Versionen lesbar.
const PKEY = 'wachstum-profil';
const PROF = ['mode', 'chr', 'chrAuto', 'tour', 'sound', 'music', 'vol', 'follow', 'watch', 'sheetMin', 'wheelMin', 'infoSeen', 'wAsk', 'guide', 'gloss', 'tut'];
const PROFILE = (() => {
  let p = null; try { p = JSON.parse(window.localStorage.getItem(PKEY) || 'null'); } catch (e) { p = null; }
  return { reg: p && typeof p.reg === 'string' && /^[a-z]{2,8}$/.test(p.reg) ? p.reg : 'sued', st: p && p.st && typeof p.st === 'object' && !Array.isArray(p.st) ? p.st : null };
})();
const gardKey = (r) => (r === 'sued' ? 'wachstum-prototyp-v1' : 'wachstum-garten-' + r);

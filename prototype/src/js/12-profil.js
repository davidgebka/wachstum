// ---------- Profil: was zur Person gehört, für alle Gärten (docs/regionen/REGELWERK.md, R1) ----------
// Figur, Einstellungen, Tour und die aktive Region liegen im Profil. Alles andere gehört zum Garten einer Region.
// Der Garten von Süddeutschland bleibt unter dem alten Schlüssel, alte Spielstände laden also ohne Umweg.
// Profilfelder stehen weiter auch im Garten; so bleibt ein Spielstand mit älteren Versionen lesbar.
const PKEY = 'wachstum-profil';
const PROF = ['mode', 'chr', 'chrAuto', 'tour', 'sound', 'music', 'vol', 'follow', 'watch', 'hilf', 'sheetMin', 'wheelMin', 'infoSeen', 'empf', 'wAsk', 'gloss', 'rauch', 'festRuh', 'tut', 'figs', 'figId'];
const profObj = (p, k, ok) => (p && p[k] && typeof p[k] === 'object' && !Array.isArray(p[k]) ? Object.fromEntries(Object.entries(p[k]).filter(([, v]) => ok(v)).slice(0, 80)) : {});
const PROFILE = (() => {
  let p = null; try { p = JSON.parse(window.localStorage.getItem(PKEY) || 'null'); } catch (e) { p = null; }
  const u = p && p.unlocks && typeof p.unlocks === 'object' && !Array.isArray(p.unlocks)
    ? { allFree: !!p.unlocks.allFree, items: p.unlocks.items && typeof p.unlocks.items === 'object' && !Array.isArray(p.unlocks.items) ? p.unlocks.items : {} }
    : { allFree: !!(p && p.st && (p.st.tut === null || p.st.year > 1)), items: {} };
  return { reg: p && typeof p.reg === 'string' && /^[a-z]{2,8}$/.test(p.reg) ? p.reg : 'sued', st: p && p.st && typeof p.st === 'object' && !Array.isArray(p.st) ? p.st : null, unlocks: u, stufen: !!(p && p.stufen) && !window.__testAlles, allesFrei: !!(p && p.allesFrei), planFrei: !!(p && p.planFrei), watchFrei: !!(p && p.watchFrei), gs: p && p.gs >= 0 && p.gs <= 4 ? Math.floor(p.gs) : 0, gsGez: p && Number.isInteger(p.gsGez) ? p.gsGez : null,
    nutzt: profObj(p, 'nutzt', (v) => v > 0), kap: profObj(p, 'kap', (v) => v === 1), hinw: profObj(p, 'hinw', (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)), regFig: profObj(p, 'regFig', (v) => Number.isInteger(v) && v > 0), saison: !!(p && p.saison), bedLbls: p && (p.bedLbls === 'on' || p.bedLbls === 'off') ? p.bedLbls : 'auto', leerTipps: !(p && p.leerTipps === false), // Kapitel, Benutztes, Hinweise, Beetschilder, Leer-Beet-Tipps
    brief: p && Array.isArray(p.brief) ? p.brief.filter((e) => e && ['r', 'i', 'k', 't', 'x'].every((q) => typeof e[q] === 'string') && e.y > 0 && e.d > 0).slice(0, 60) : [],
    erf: p && p.erf && typeof p.erf === 'object' && !Array.isArray(p.erf) ? Object.fromEntries(Object.entries(p.erf).filter(([, L]) => Array.isArray(L)).map(([k, L]) => [k, L.filter((x) => typeof x === 'string').slice(0, 200)])) : {} };
})();
const gardKey = (r) => (r === 'sued' ? 'wachstum-prototyp-v1' : 'wachstum-garten-' + r);

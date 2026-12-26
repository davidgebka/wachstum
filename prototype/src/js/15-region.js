// ---------- Aktive Region ----------
// Pakete, die auf Süddeutschland aufbauen (REGDEF), jetzt anlegen.
Object.keys(REGDEF).forEach((k) => { REGIONS[k] = REGDEF[k](REGIONS.sued); });
// Aus dem Profil; eine unbekannte Region (älterer oder fremder Stand) fällt auf Süddeutschland zurück.
const REGK = REGIONS[PROFILE.reg] ? PROFILE.reg : 'sued', REG = REGIONS[REGK];
ZVOR = (REG.jahr || 2026) - 2026; MVOR = (REG.jahrAb || 1) - 1; NORDJAHR = !!REG.nordjahr; if (MVOR) REG.birds = REG.birds.map((b) => Object.assign({}, b, { p: dreh12(b.p) })); // Gartenjahr der Region (10-datum.js)
// R7: fehlt ein Feld im Paket, gilt das von Süddeutschland
const regLocs = () => Object.keys(LOCS).filter((k) => LOCS[k].reg === REGK); // Standorte dieser Region
// Verlängerungskabel aus einem Nachbarfenster (28t-nachbarn.js): Strom nur für Licht. Beim ersten Laden gibt es GARD noch nicht.
const kabelDa = () => { if (!REG.nachbarn) return false; try { return !!GARD.kabel; } catch (e) { return false; } };
const regCan = (k) => !REG.can || REG.can[k] !== false || (k === 'power' && kabelDa()); // Schalter der Region: lawn, power, tap (REGELWERK.md)
const regF = (k) => { const v = REG[k] != null ? REG[k] : REGIONS.sued[k], pk = STYLE.paket(); if (k === 'ground' && STYLE.abstrakt && pk && pk[k]) return Object.assign({}, v, pk[k]); const keepReg = REG.ownLook && (k === 'ground' || k === 'scene') && REG[k] && !STYLE.paletteUser; return pk && pk[k] && !keepReg ? Object.assign({}, v, pk[k]) : v; };
// Regionale Kurztexte für UI-Objekte (REG.labels), sonst Süddeutschland-Standard
const regLbl = (k, fb) => (REG && REG.labels && REG.labels[k]) || fb;
// Stil der Region (C2b); fehlt er oder ist er unbekannt, gilt „klassisch“
STYLE.akt = STYLE.stile[STYLE.wahl] ? STYLE.wahl : STYLE.stile[REG.style] ? REG.style : 'klassisch'; // Wahl von außen (00-stil.js) vor dem Paket
const birdOf = (k) => REG.birds.find((b) => b.k === k);
// Monat (0–11) des Gartenjahrs zu einem Tag, für Zwölferlisten (sie sind schon auf das Gartenjahr gedreht)
const monthOf = (d) => Math.min(11, Math.floor((Math.max(1, d) - 1) / 30.5));
// Rollen statt Arten (R6): die Logik fragt „wer frisst Läuse?“ und das Paket antwortet. Fehlt die Rolle im Paket, gelten die
// früheren Arten (amsel, meise), damit nie ein Vogel ohne Zeichnung gesucht wird.
const roleBird = (r) => REG.birds.find((b) => (b.ro || []).includes(r));
const hasRole = (B, r) => { const b = typeof B === 'string' ? birdOf(B) : B && birdOf(B.k); return !!(b && (b.ro || []).includes(r)); };
const ROLE0 = { wurm: 'amsel', laus: 'meise' };
const roleKey = (r) => (roleBird(r) || { k: ROLE0[r] }).k;
const roleName = (r) => (roleBird(r) || { n: 'Vogel' }).n;
const rolePl = (r) => { const b = roleBird(r); return b ? b.pl || b.n : 'Vögel'; };
const rolePls = (r, n) => REG.birds.filter((b) => (b.ro || []).includes(r)).slice(0, n).map((b) => b.pl || b.n).join(' und ');
// Wildtier einer Rolle (Paket-Feld fauna); ohne Eintrag der Igel von heute
const FAUNA0 = { schnecke: { k: 'igel', n: 'Igel', pl: 'Igel', a: 'Ein', d: 'Der', t: 'Der Igel rollt sich ein. Nachts frisst er Schnecken; im Laubhaufen überwintert er.' } };
const fauna = (r) => (REG.fauna && REG.fauna[r]) || FAUNA0[r];

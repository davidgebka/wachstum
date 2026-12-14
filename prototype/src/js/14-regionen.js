// ---------- Regionen: Rahmen (docs/10-regionen-umbau.md, R2) ----------
// Alles, was an einer Gegend hängt, steht in einem Datenpaket je Region (15-region-<schlüssel>.js). Kulturen und Tiere lesen
// nur vom aktiven Paket (REG, 15-region.js). Welche Region aktiv ist, steht im Profil (12-profil.js); jeder Standort in LOCS
// gehört zu genau einer Region. Eine Region wechseln heißt: Profil speichern und die Seite neu laden.
// Pflichtfelder eines Pakets: n (Name), loc0 (Standort des Standardgartens), win (Saatfenster), birds (Vögel).

const regMon = (on, v, off) => Array.from({ length: 12 }, (_, m) => (on.includes(m + 1) ? v : off || 0));
const regYr = (s, w) => regMon([1, 2, 3, 11, 12], w, s); // Sommerwert s, Winterwert w (November bis März)
const REGIONS = {};
